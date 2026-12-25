import assert from "node:assert/strict";
import { handle, totpCode, totpSecret } from "../src/index.js";
import { createD1 } from "./d1.mjs";

const ORIGIN = "https://tia-app.github.io";
const enc = new TextEncoder();
const b64u = b => Buffer.from(b).toString("base64url");
const passKey = s => b64u(enc.encode(s.padEnd(32, "#")).slice(0, 32));
const env = () => ({ DB: createD1(), PEPPER: "test-pepper-0123456789-0123456789-abcdef" });

async function call(e, method, path, { body, token, ip = "1.1.1.1", origin = ORIGIN, pending } = {}) {
  const headers = { "CF-Connecting-IP": ip, "User-Agent": "test" };
  if (origin) headers.Origin = origin;
  if (token) headers.Authorization = "Bearer " + token;
  const res = await handle(new Request("https://api.test" + path, { method, headers, body: body ? JSON.stringify(body) : undefined }), e,
    { waitUntil: p => pending && pending.push(p) });
  return { status: res.status, headers: res.headers, body: res.status === 204 ? null : await res.json() };
}
async function device() {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const sign = async (sid, ts) => b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, pair.privateKey, enc.encode(`tia-refresh|${sid}|${ts}`)));
  return { jwk, sign };
}
async function register(e, name, extra = {}) {
  const d = await device();
  const r = await call(e, "POST", "/auth/register", { body: { username: name, passKey: passKey(name), publicKey: d.jwk, ...extra } });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return { ...r.body, token: r.body.session.accessToken, device: d };
}
const login = async (e, name, pass = name, extra = {}, ip) =>
  call(e, "POST", "/auth/login", { ip, body: { username: name, passKey: passKey(pass), publicKey: (await device()).jwk, ...extra } });

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test("register: success, 8 one-time codes, no secrets stored in clear", async () => {
  const e = env(), a = await register(e, "sara", { email: "Sara@Example.com" });
  assert.equal(a.user.username, "sara");
  assert.equal(a.user.role, "user");
  assert.equal(a.user.email, "sara@example.com");
  assert.equal(a.user.emailVerified, false);
  assert.equal(a.recoveryCodes.length, 8);
  const dump = JSON.stringify(["users", "user_recovery", "user_sessions"].map(t => e.DB.sqlite.prepare("SELECT * FROM " + t).all()));
  for (const secret of [passKey("sara"), a.token, a.recoveryCodes[0].replaceAll("-", "")]) assert.ok(!dump.includes(secret));
});
test("register: duplicate and reserved usernames are refused", async () => {
  const e = env(); await register(e, "sara");
  for (const name of ["SARA", "admin"]) {
    const r = await call(e, "POST", "/auth/register", { body: { username: name, passKey: passKey("x"), publicKey: (await device()).jwk } });
    assert.equal(r.status, 409); assert.equal(r.body.error, "username_taken");
  }
});
test("register: invalid username, password key, email and public key", async () => {
  const e = env(), jwk = (await device()).jwk, ok = { username: "nima", passKey: passKey("n"), publicKey: jwk };
  for (const [patch, error] of [[{ username: "a'; DROP TABLE users;--" }, "invalid_username"], [{ passKey: "123" }, "invalid_password"],
    [{ email: "nope" }, "invalid_email"], [{ publicKey: {} }, "invalid_key"]]) {
    const r = await call(e, "POST", "/auth/register", { body: { ...ok, ...patch } });
    assert.equal(r.status, 400); assert.equal(r.body.error, error);
  }
});
test("register: a role sent by the client is ignored", async () => {
  const e = env(), a = await register(e, "mina", { role: "admin", status: "active" });
  assert.equal(a.user.role, "user");
  const r = await call(e, "PATCH", "/user/profile", { token: a.token, body: { role: "admin" } });
  assert.equal(r.status, 400);
  await call(e, "PATCH", "/user/profile", { token: a.token, body: { role: "admin", displayName: "مینا" } });
  const me = await call(e, "GET", "/auth/me", { token: a.token });
  assert.equal(me.body.user.role, "user"); assert.equal(me.body.user.displayName, "مینا");
});
test("login: success, failure with one generic error", async () => {
  const e = env(); await register(e, "sara");
  assert.equal((await login(e, "sara")).status, 200);
  const wrong = await login(e, "sara", "bad"), missing = await login(e, "ghost");
  assert.equal(wrong.status, 401); assert.deepEqual(wrong.body, missing.body);
});
test("login: brute force is locked after 5 tries, another address is not", async () => {
  const e = env(); await register(e, "sara");
  for (let i = 0; i < 5; i++) assert.equal((await login(e, "sara", "bad")).status, 401);
  const locked = await login(e, "sara");
  assert.equal(locked.status, 429); assert.ok(+locked.headers.get("Retry-After") > 0);
  assert.equal((await login(e, "sara", "sara", {}, "2.2.2.2")).status, 200);
});
test("session: expired token and expired session are refused", async () => {
  const e = env(), a = await register(e, "sara");
  e.DB.sqlite.exec("UPDATE user_sessions SET access_expires_at = 1");
  assert.equal((await call(e, "GET", "/auth/me", { token: a.token })).body.error, "token_expired");
  e.DB.sqlite.exec("UPDATE user_sessions SET expires_at = 1");
  assert.equal((await call(e, "GET", "/auth/me", { token: a.token })).body.error, "session_expired");
  const ts = Date.now();
  const r = await call(e, "POST", "/auth/refresh", { body: { sessionId: a.session.id, ts, signature: await a.device.sign(a.session.id, ts) } });
  assert.equal(r.body.error, "session_expired");
});
test("session: refresh needs the device key, rotates the token, rejects replay", async () => {
  const e = env(), a = await register(e, "sara"), ts = Date.now(), other = await device();
  const forged = await call(e, "POST", "/auth/refresh", { body: { sessionId: a.session.id, ts, signature: await other.sign(a.session.id, ts) } });
  assert.equal(forged.status, 401);
  const body = { sessionId: a.session.id, ts, signature: await a.device.sign(a.session.id, ts) };
  const ok = await call(e, "POST", "/auth/refresh", { body });
  assert.equal(ok.status, 200);
  assert.equal((await call(e, "GET", "/auth/me", { token: a.token })).status, 401);
  assert.equal((await call(e, "GET", "/auth/me", { token: ok.body.session.accessToken })).status, 200);
  assert.equal((await call(e, "POST", "/auth/refresh", { body })).status, 409);
  const old = Date.now() - 3600_000;
  const skew = await call(e, "POST", "/auth/refresh", { body: { sessionId: a.session.id, ts: old, signature: await a.device.sign(a.session.id, old) } });
  assert.equal(skew.body.error, "clock_skew"); assert.ok(skew.body.serverTime);
});
test("logout and logout-all revoke immediately", async () => {
  const e = env(), a = await register(e, "sara");
  const b = (await login(e, "sara")).body.session.accessToken, c = (await login(e, "sara")).body.session.accessToken;
  await call(e, "POST", "/auth/logout", { token: a.token });
  assert.equal((await call(e, "GET", "/auth/me", { token: a.token })).status, 401);
  assert.equal((await call(e, "GET", "/auth/me", { token: b })).status, 200);
  await call(e, "POST", "/auth/logout-all", { token: b });
  for (const t of [b, c]) assert.equal((await call(e, "GET", "/auth/me", { token: t })).status, 401);
});
test("recovery code works once, sets the new password and ends sessions", async () => {
  const e = env(), a = await register(e, "sara"), code = a.recoveryCodes[0].toLowerCase();
  const body = { username: "sara", code, passKey: passKey("new") };
  assert.equal((await call(e, "POST", "/auth/recovery/verify", { body })).status, 200);
  assert.equal((await call(e, "GET", "/auth/me", { token: a.token })).status, 401);
  assert.equal((await login(e, "sara")).status, 401);
  assert.equal((await login(e, "sara", "new")).status, 200);
  assert.equal((await call(e, "POST", "/auth/recovery/verify", { body })).body.error, "bad_code");
});
test("recovery by email: disabled without a mail service; verified address only with one", async () => {
  const e = env(), a = await register(e, "sara");
  assert.equal((await call(e, "POST", "/auth/recovery", { body: { username: "sara" } })).status, 503);
  e.MAIL_WEBHOOK_URL = "https://mail.test"; e.MAIL_WEBHOOK_SECRET = "s";
  const sent = [], real = globalThis.fetch;
  globalThis.fetch = async (_, init) => { sent.push(JSON.parse(init.body)); return Response.json({ ok: true }); };
  try {
    const set = await call(e, "POST", "/user/email", { token: a.token, body: { email: "s@example.com", passKey: passKey("sara") } });
    assert.equal(set.body.codeSent, true);
    const pending = [];
    await call(e, "POST", "/auth/recovery", { body: { username: "sara" }, pending }); await Promise.all(pending);
    assert.equal(sent.length, 1, "no reset mail to an unverified address");
    const verify = await call(e, "POST", "/user/email/verify", { token: a.token, body: { code: sent[0].text.match(/: ([A-Z0-9]{8})/)[1] } });
    assert.equal(verify.body.user.emailVerified, true);
    const ghost = await call(e, "POST", "/auth/recovery", { body: { username: "ghost" }, pending });
    const real2 = await call(e, "POST", "/auth/recovery", { body: { username: "sara" }, pending }); await Promise.all(pending);
    assert.deepEqual(ghost.body, real2.body);
    const code = sent.at(-1).text.match(/: ([A-Z0-9]{8})/)[1];
    assert.equal((await call(e, "POST", "/auth/recovery/verify", { body: { username: "sara", code, passKey: passKey("n2") } })).status, 200);
  } finally { globalThis.fetch = real; }
});
test("no access without a valid token or from a foreign origin", async () => {
  const e = env();
  for (const path of ["/auth/me", "/user/profile", "/user/progress", "/user/bookmarks", "/user/sessions"]) {
    assert.equal((await call(e, "GET", path)).status, 401, path);
    assert.equal((await call(e, "GET", path, { token: "A".repeat(43) })).status, 401, path);
  }
  const r = await call(e, "GET", "/health", { origin: "https://evil.example" });
  assert.equal(r.status, 403); assert.equal(r.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal((await call(e, "OPTIONS", "/auth/login")).headers.get("Access-Control-Allow-Origin"), ORIGIN);
});
test("one user cannot read or delete another user's data", async () => {
  const e = env(), a = await register(e, "sara"), b = await register(e, "nima");
  await call(e, "POST", "/user/bookmarks", { token: a.token, body: { key: "physics/ohm-law" } });
  await call(e, "POST", "/user/progress", { token: a.token, body: { items: [{ key: "math/sieve", seenAt: 5, lastAt: 9, done: true }] } });
  const bookmark = (await call(e, "GET", "/user/bookmarks", { token: a.token })).body.items[0];
  assert.equal((await call(e, "DELETE", "/user/bookmarks/" + bookmark.id, { token: b.token })).status, 404);
  assert.equal((await call(e, "DELETE", "/user/sessions/" + a.session.id, { token: b.token })).status, 404);
  assert.equal((await call(e, "GET", "/user/bookmarks", { token: b.token })).body.items.length, 0);
  assert.equal((await call(e, "GET", "/user/progress", { token: b.token })).body.items.length, 0);
  assert.equal((await call(e, "GET", "/user/sessions", { token: b.token })).body.items.length, 1);
  assert.equal((await call(e, "GET", "/user/bookmarks", { token: a.token })).body.items.length, 1);
});
test("progress and quiz sync merges and never duplicates", async () => {
  const e = env(), a = await register(e, "sara");
  const send = body => call(e, "POST", "/user/progress", { token: a.token, body });
  const quiz = { takenAt: 1000, kind: "exam", total: 10, correct: 7, seconds: 60, byCategory: { physics: [7, 10] } };
  await send({ items: [{ key: "math/sieve", seenAt: 50, lastAt: 60, done: true }], quizzes: [quiz] });
  await send({ items: [{ key: "math/sieve", seenAt: 10, lastAt: 55 }], quizzes: [quiz] });
  const r = (await call(e, "GET", "/user/progress", { token: a.token })).body;
  assert.deepEqual(r.items.map(i => ({ ...i })), [{ key: "math/sieve", seenAt: 10, lastAt: 60, done: 1 }]);
  assert.equal(r.quizzes.length, 1);
  await send({ items: [{ key: "math/sieve", seenAt: 10, lastAt: 60, done: false }] });
  assert.equal((await call(e, "GET", "/user/progress", { token: a.token })).body.items[0].done, 0);
  assert.equal((await send({ items: [{ key: "evil/x", seenAt: 1, lastAt: 1 }] })).status, 400);
});
test("a full 204-module upload is accepted", async () => {
  const e = env(), a = await register(e, "sara");
  const items = Array.from({ length: 204 }, (_, i) => ({ key: "chemistry/m-" + i, seenAt: 1, lastAt: 2, done: false }));
  assert.equal((await call(e, "POST", "/user/progress", { token: a.token, body: { items } })).status, 200);
  assert.equal((await call(e, "GET", "/user/progress", { token: a.token })).body.items.length, 204);
});
test("password change needs the old password and ends other sessions", async () => {
  const e = env(), a = await register(e, "sara"), other = (await login(e, "sara")).body.session.accessToken;
  assert.equal((await call(e, "POST", "/user/password", { token: a.token, body: { passKey: passKey("bad"), newPassKey: passKey("new") } })).status, 403);
  assert.equal((await call(e, "POST", "/user/password", { token: a.token, body: { passKey: passKey("sara"), newPassKey: passKey("new") } })).status, 200);
  assert.equal((await call(e, "GET", "/auth/me", { token: a.token })).status, 200);
  assert.equal((await call(e, "GET", "/auth/me", { token: other })).status, 401);
});
test("admin needs TOTP, cannot use public recovery, and is audited", async () => {
  const e = env(); await register(e, "boss");
  e.DB.sqlite.exec("UPDATE users SET role = 'admin', totp_nonce = 'n1' WHERE username = 'boss'");
  assert.equal((await login(e, "boss")).body.error, "totp_required");
  assert.equal((await login(e, "boss", "boss", { totp: "000000x" })).body.error, "bad_totp");
  const step = Math.floor(Date.now() / 30000), totp = await totpCode(await totpSecret(e.PEPPER, "n1"), step);
  const ok = await login(e, "boss", "boss", { totp, remember: true });
  assert.equal(ok.status, 200); assert.equal(ok.body.session.persistent, false);
  assert.equal((await login(e, "boss", "boss", { totp })).body.error, "bad_totp", "code cannot be reused");
  assert.equal((await call(e, "POST", "/auth/recovery/verify", { body: { username: "boss", code: "AAAA", passKey: passKey("z") } })).status, 400);
  const actions = e.DB.sqlite.prepare("SELECT action FROM admin_audit_logs").all().map(r => r.action);
  assert.ok(actions.includes("admin_login") && actions.includes("admin_totp_failed"));
});
test("TOTP matches the RFC 6238 test vector", async () => {
  assert.equal(await totpCode(enc.encode("12345678901234567890"), 1), "287082");
});
test("missing secret fails closed", async () => {
  const r = await call({ DB: createD1() }, "GET", "/health");
  assert.equal(r.status, 500); assert.equal(r.body.error, "server_not_configured");
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log("ok   " + name); }
  catch (e) { failed++; console.log("FAIL " + name + "\n     " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n     ")); }
}
console.log(`${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
