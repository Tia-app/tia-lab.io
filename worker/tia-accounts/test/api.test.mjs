import assert from "node:assert/strict";
import { handle, scheduled, totpCode, totpSecret } from "../src/index.js";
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
test("only an admin can read reports and disable ordinary accounts", async () => {
  const e = env(), boss = await register(e, "boss"), user = await register(e, "sara"), bad = await register(e, "nima");
  e.DB.sqlite.prepare("INSERT INTO reports (reporter_id, reported_id, message_id, message_copy, reason, created_at) VALUES (?, ?, 1, 'text', 'spam', 1)").run(user.user.id, bad.user.id);
  assert.equal((await call(e, "GET", "/admin/reports", { token: user.token })).status, 403);
  assert.equal((await call(e, "POST", `/admin/users/${bad.user.id}/status`, { token: user.token, body: { disabled: true } })).status, 403);
  e.DB.sqlite.exec("UPDATE users SET role = 'admin', totp_nonce = 'n1' WHERE username = 'boss'");
  const list = await call(e, "GET", "/admin/reports", { token: boss.token });
  assert.equal(list.body.reports[0].reported, "nima");
  assert.equal((await call(e, "POST", `/admin/users/${boss.user.id}/status`, { token: boss.token, body: { disabled: true } })).status, 404, "admins are protected");
  assert.equal((await call(e, "POST", `/admin/users/${bad.user.id}/status`, { token: boss.token, body: { disabled: true } })).status, 200);
  assert.equal((await login(e, "nima")).body.error, "account_disabled");
  assert.equal((await call(e, "GET", "/user/progress", { token: bad.token })).status, 401);
  assert.equal((await call(e, "POST", `/admin/users/${bad.user.id}/status`, { token: boss.token, body: { disabled: false } })).status, 200);
  assert.equal((await login(e, "nima")).status, 200);
  assert.equal((await call(e, "DELETE", `/admin/reports/${list.body.reports[0].id}`, { token: boss.token })).status, 200);
  assert.equal((await call(e, "GET", "/admin/reports", { token: boss.token })).body.reports.length, 0);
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

/* ---------- chat ---------- */
const uid = () => crypto.randomUUID().replaceAll("-", "");
async function pair() {
  const e = env(), a = await register(e, "sara"), b = await register(e, "nima"), c = await register(e, "reza");
  await call(e, "PATCH", "/user/profile", { token: b.token, body: { dmPolicy: "everyone" } });
  const chat = (await call(e, "POST", "/chat/dm", { token: a.token, body: { username: "nima" } })).body.chatId;
  const say = (who, text, extra = {}, id = chat) => call(e, "POST", `/chat/${id}/messages`, { token: who.token, body: { clientId: uid(), text, ...extra } });
  const read = (who, id = chat, body = {}) => call(e, "POST", `/chat/${id}/sync`, { token: who.token, body });
  return { e, a, b, c, chat, say, read };
}
async function upload(e, who, chatId, mime, size) {
  const made = await call(e, "POST", "/files", { token: who.token, body: { chatId, name: "x.bin", mime, size } });
  if (made.status !== 201) return made;
  for (let n = 0; n * made.body.chunkSize < size; n++) {
    const res = await handle(new Request(`https://api.test/files/${made.body.fileId}/chunks/${n}`, {
      method: "PUT", headers: { Origin: ORIGIN, Authorization: "Bearer " + who.token },
      body: new Uint8Array(Math.min(made.body.chunkSize, size - n * made.body.chunkSize)).fill(n + 1)
    }), e);
    assert.equal(res.status, 200);
  }
  return made;
}
const download = (e, who, id, n = 0) => handle(new Request(`https://api.test/files/${id}/chunks/${n}`, { headers: { Origin: ORIGIN, Authorization: "Bearer " + who.token } }), e);

test("privacy: strangers cannot open a private chat unless allowed; shared group or saved messages work", async () => {
  const e = env(), a = await register(e, "sara"), b = await register(e, "nima");
  const dm = (who, username) => call(e, "POST", "/chat/dm", { token: who.token, body: { username } });
  assert.equal(b.user.dmPolicy, "shared");
  assert.equal((await dm(a, "nima")).body.error, "dm_closed");
  const self = await dm(a, "sara"); assert.equal(self.status, 200);
  assert.equal((await dm(a, "sara")).body.chatId, self.body.chatId);
  const g = (await call(e, "POST", "/chat/groups", { token: a.token, body: { kind: "group", title: "کلاس" } })).body.chatId;
  const code = (await call(e, "GET", `/chat/${g}/info`, { token: a.token })).body.inviteCode;
  await call(e, "POST", "/chat/join", { token: b.token, body: { code } });
  assert.equal((await dm(a, "nima")).status, 200);
  const c = await register(e, "mina");
  await call(e, "PATCH", "/user/profile", { token: c.token, body: { dmPolicy: "nobody", bio: "سلام" } });
  await call(e, "POST", "/chat/join", { token: c.token, body: { code } });
  assert.equal((await dm(a, "mina")).body.error, "dm_closed");
  assert.equal((await call(e, "PATCH", "/user/profile", { token: c.token, body: { dmPolicy: "x" } })).status, 400);
});
test("chat: polls, pin, typing, search, preferences and group details", async () => {
  const e = env(), a = await register(e, "sara"), b = await register(e, "nima");
  const g = (await call(e, "POST", "/chat/groups", { token: a.token, body: { kind: "group", title: "کلاس" } })).body.chatId;
  const code = (await call(e, "GET", `/chat/${g}/info`, { token: a.token })).body.inviteCode;
  await call(e, "POST", "/chat/join", { token: b.token, body: { code } });
  const post = (who, path, body) => call(e, "POST", path, { token: who.token, body });
  const sync = async who => (await post(who, `/chat/${g}/sync`, {})).body;
  const poll = await post(a, `/chat/${g}/messages`, { clientId: uid(), poll: { question: "کدام؟", options: ["الف", "ب"] } });
  assert.equal(poll.status, 201);
  assert.equal((await post(a, `/chat/${g}/messages`, { clientId: uid(), poll: { question: "q", options: ["1"] } })).status, 400);
  assert.equal((await post(b, `/chat/messages/${poll.body.id}/vote`, { choice: 2 })).status, 400);
  assert.equal((await post(b, `/chat/messages/${poll.body.id}/vote`, { choice: 1 })).status, 200);
  assert.equal((await call(e, "PATCH", `/chat/messages/${poll.body.id}`, { token: a.token, body: { text: "x" } })).status, 403);
  let s = await sync(a);
  assert.deepEqual(s.messages[0].meta.options, ["الف", "ب"]);
  assert.deepEqual(s.messages[0].votes, [{ u: b.user.id, c: 1 }]);
  assert.equal((await post(b, `/chat/${g}/pin`, { messageId: poll.body.id })).status, 403);
  await post(a, `/chat/${g}/pin`, { messageId: poll.body.id });
  await post(b, `/chat/${g}/typing`, {});
  s = await sync(a);
  assert.equal(s.pinned.id, poll.body.id);
  assert.deepEqual(s.typing, ["nima"]);
  assert.equal((await post(b, `/chat/${g}/search`, { q: "کدام" })).body.messages.length, 1);
  assert.equal((await post(b, `/chat/${g}/search`, { q: "%" })).body.messages.length, 0);
  await post(b, `/chat/${g}/prefs`, { pinned: true, muted: true });
  const row = (await call(e, "GET", "/chat/list", { token: b.token })).body.chats[0];
  assert.equal(row.pinned, 1); assert.equal(row.muted, 1);
  assert.equal((await post(b, `/chat/${g}/about`, { title: "x", about: "y" })).status, 403);
  await post(a, `/chat/${g}/about`, { title: "علوم هشتم", about: "تمرین‌ها" });
  assert.equal((await sync(b)).messages.length, 1);
  assert.equal((await call(e, "GET", `/chat/${g}/info`, { token: b.token })).body.about, "تمرین‌ها");
});
test("activity days come from real timestamps only", async () => {
  const e = env(), a = await register(e, "sara");
  const t = Date.UTC(2026, 0, 1, 21, 0); /* 00:30 next day in Iran */
  await call(e, "POST", "/user/progress", { token: a.token, body: { items: [{ key: "math/sieve", seenAt: t, lastAt: t }] } });
  await call(e, "POST", "/user/progress", { token: a.token, body: {} });
  assert.deepEqual((await call(e, "GET", "/user/progress", { token: a.token })).body.days, ["2026-01-02"]);
});

test("chat: direct messages, unread, read receipts, retry without duplicates", async () => {
  const { e, a, b, chat, say, read } = await pair();
  const body = { clientId: uid(), text: "سلام" };
  const first = await call(e, "POST", `/chat/${chat}/messages`, { token: a.token, body });
  assert.equal((await call(e, "POST", `/chat/${chat}/messages`, { token: a.token, body })).body.id, first.body.id);
  assert.equal((await call(e, "GET", "/chat/list", { token: b.token })).body.chats[0].unread, 1);
  await call(e, "POST", `/chat/${chat}/read`, { token: b.token, body: { id: first.body.id } });
  assert.equal((await read(a)).body.peerRead, first.body.id);
  assert.equal((await read(b)).body.messages.length, 1);
  assert.equal((await call(e, "POST", "/chat/dm", { token: b.token, body: { username: "sara" } })).body.chatId, chat);
});
test("chat: outsiders get nothing; only the sender edits or deletes", async () => {
  const { e, a, b, c, chat, say, read } = await pair();
  const id = (await say(a, "private")).body.id;
  assert.equal((await read(c)).status, 404);
  assert.equal((await say(c, "hi")).status, 404);
  assert.equal((await call(e, "GET", `/chat/${chat}/info`, { token: c.token })).status, 404);
  for (const [method, path, body] of [["PATCH", "", { text: "x" }], ["DELETE", ""], ["POST", "/reaction", { emoji: "❤️" }]]) {
    assert.equal((await call(e, method, `/chat/messages/${id}${path}`, { token: c.token, body })).status, 404);
  }
  assert.equal((await call(e, "PATCH", `/chat/messages/${id}`, { token: b.token, body: { text: "x" } })).status, 403);
  assert.equal((await call(e, "DELETE", `/chat/messages/${id}`, { token: b.token })).status, 403);
});
test("chat: edit, reply, reaction and delete reach the other side by rev", async () => {
  const { e, a, b, chat, say, read } = await pair();
  const id = (await say(a, "one")).body.id;
  let rev = (await read(b)).body.messages[0].rev;
  const next = async () => { const m = (await read(b, chat, { since: rev })).body.messages; rev = Math.max(rev, ...m.map(x => x.rev)); return m; };
  await call(e, "PATCH", `/chat/messages/${id}`, { token: a.token, body: { text: "two" } });
  assert.equal((await next())[0].body, "two");
  await call(e, "POST", `/chat/messages/${id}/reaction`, { token: b.token, body: { emoji: "❤️" } });
  assert.deepEqual((await next())[0].reactions, [{ u: b.user.id, e: "❤️" }]);
  await say(b, "re", { replyTo: id });
  assert.equal((await next())[0].replyText, "two");
  await call(e, "DELETE", `/chat/messages/${id}`, { token: a.token });
  const gone = (await next())[0];
  assert.equal(gone.body, ""); assert.ok(gone.deletedAt); assert.equal(gone.reactions.length, 0);
});
test("chat: blocking stops messages in both directions", async () => {
  const { e, a, b, say } = await pair();
  await call(e, "POST", "/chat/block", { token: b.token, body: { userId: a.user.id } });
  assert.equal((await say(a, "hi")).body.error, "blocked");
  assert.equal((await say(b, "hi")).body.error, "blocked");
  await call(e, "POST", "/chat/block", { token: b.token, body: { userId: a.user.id, blocked: false } });
  assert.equal((await say(a, "hi")).status, 201);
});
test("chat: groups and channels enforce roles, invite codes and bans", async () => {
  const { e, a, b, c, say } = await pair();
  const make = async kind => {
    const id = (await call(e, "POST", "/chat/groups", { token: a.token, body: { kind, title: "کلاس" } })).body.chatId;
    const code = (await call(e, "GET", `/chat/${id}/info`, { token: a.token })).body.inviteCode;
    await call(e, "POST", "/chat/join", { token: b.token, body: { code } });
    return { id, code };
  };
  const channel = await make("channel");
  assert.equal((await say(b, "x", {}, channel.id)).body.error, "read_only");
  const info = (await call(e, "GET", `/chat/${channel.id}/info`, { token: b.token })).body;
  assert.equal(info.inviteCode, null); assert.equal(info.members.length, 0);
  const group = await make("group");
  assert.equal((await say(b, "x", {}, group.id)).status, 201);
  assert.equal((await call(e, "POST", `/chat/${group.id}/members`, { token: b.token, body: { userId: a.user.id, role: "banned" } })).status, 403);
  await call(e, "POST", `/chat/${group.id}/members`, { token: a.token, body: { userId: b.user.id, role: "banned" } });
  assert.equal((await say(b, "x", {}, group.id)).status, 404);
  assert.equal((await call(e, "POST", "/chat/join", { token: b.token, body: { code: group.code } })).body.error, "banned");
  assert.equal((await call(e, "POST", "/chat/join", { token: c.token, body: { code: "WRONGCODE1" } })).status, 404);
});
const group = async (e, owner, others, kind = "group") => {
  const id = (await call(e, "POST", "/chat/groups", { token: owner.token, body: { kind, title: "کلاس" } })).body.chatId;
  const code = (await call(e, "GET", `/chat/${id}/info`, { token: owner.token })).body.inviteCode;
  for (const who of others) await call(e, "POST", "/chat/join", { token: who.token, body: { code } });
  return { id, code };
};

test("polls: anonymous voters are hidden, quiz answer only after voting, multiple answers", async () => {
  const { e, a, b, say, read } = await pair(), { id } = await group(e, a, [b]);
  const q = (await say(a, undefined, { poll: { question: "۲+۲؟", options: ["۳", "۴"], quiz: 1, explain: "چهار", anon: true } }, id)).body.id;
  let seen = (await read(b, id)).body.messages.find(m => m.id === q);
  assert.equal(seen.meta.quiz, undefined);
  assert.equal(seen.meta.explain, undefined);
  assert.equal((await call(e, "POST", `/chat/messages/${q}/vote`, { token: b.token, body: { choice: 0 } })).status, 200);
  seen = (await read(b, id)).body.messages.find(m => m.id === q);
  assert.equal(seen.meta.quiz, 1);
  assert.equal((await call(e, "POST", `/chat/messages/${q}/vote`, { token: b.token, body: { choice: 1 } })).body.error, "quiz_done");
  assert.equal((await read(a, id)).body.messages.find(m => m.id === q).votes[0].u, "");
  const many = (await say(a, undefined, { poll: { question: "؟", options: ["x", "y", "z"], multi: true } }, id)).body.id;
  await call(e, "POST", `/chat/messages/${many}/vote`, { token: b.token, body: { choices: [0, 2] } });
  assert.equal((await read(b, id)).body.messages.find(m => m.id === many).votes[0].c, 5);
});

test("dice are rolled by the server", async () => {
  const { say, read, a } = await pair();
  const id = (await say(a, undefined, { dice: 6, value: 6 })).body.id;
  const m = (await read(a)).body.messages.find(x => x.id === id);
  assert.ok(m.meta.dice >= 1 && m.meta.dice <= 6);
  assert.equal((await say(a, undefined, { dice: 100 })).status, 400);
});

test("forward copies the file and cannot reach foreign chats or messages", async () => {
  const { e, a, b, c, chat, say, read } = await pair(), { id } = await group(e, a, [b]);
  const file = await upload(e, a, chat, "image/png", 250000);
  const m = (await say(a, undefined, { fileId: file.body.fileId })).body.id;
  const fwd = (who, ids) => call(e, "POST", `/chat/messages/${m}/forward`, { token: who.token, body: { chatIds: ids } });
  assert.equal((await fwd(c, [id])).status, 404);
  assert.equal((await fwd(b, [id])).body.sent, 1);
  const copy = (await read(b, id)).body.messages.at(-1);
  assert.equal(copy.fwdName, a.user.displayName);
  assert.notEqual(copy.fileId, file.body.fileId);
  await call(e, "DELETE", `/chat/messages/${m}`, { token: a.token });
  assert.equal((await download(e, a, copy.fileId, 1)).status, 200);
  const own = (await say(c, "x", {}, id)).status;
  assert.equal(own, 404);
});

test("scheduled messages wait, then deliver once, and only if the sender may still post", async () => {
  const { e, a, b, read } = await pair(), { id } = await group(e, a, [b]);
  const at = Date.now() + 3600_000;
  const add = who => call(e, "POST", `/chat/${id}/schedule`, { token: who.token, body: { text: "بعداً " + who.user.username, at } });
  assert.equal((await add(a)).status, 201);
  assert.equal((await add(b)).status, 201);
  assert.equal((await call(e, "GET", `/chat/${id}/scheduled`, { token: b.token })).body.items.length, 1);
  assert.equal((await read(a, id)).body.messages.length, 0);
  await call(e, "POST", `/chat/${id}/members`, { token: a.token, body: { userId: b.user.id, role: "banned" } });
  e.DB.sqlite.exec("UPDATE scheduled SET send_at = 1");
  await read(a, id); await read(a, id);
  const list = (await read(a, id)).body.messages;
  assert.deepEqual(list.map(m => m.body), ["بعداً sara"]);
});

test("cron trigger delivers and expires with nobody online; slow mode cannot be bypassed", async () => {
  const { e, a, b, chat } = await pair(), { id } = await group(e, a, [b]);
  const at = Date.now() + 3600_000;
  await call(e, "POST", `/chat/${chat}/schedule`, { token: a.token, body: { text: "سر وقت", at } });
  e.DB.sqlite.exec("UPDATE scheduled SET send_at = 1");
  await scheduled({}, e);
  assert.equal(e.DB.sqlite.prepare("SELECT body FROM messages").get().body, "سر وقت");
  e.DB.sqlite.exec("UPDATE messages SET expires_at = 1");
  await scheduled({}, e);
  assert.equal(e.DB.sqlite.prepare("SELECT body FROM messages").get().body, "");
  await call(e, "POST", `/chat/${id}/settings`, { token: a.token, body: { slow: 30 } });
  assert.equal((await call(e, "POST", `/chat/${id}/schedule`, { token: b.token, body: { text: "x", at } })).body.error, "slow_no_schedule");
});

test("auto-delete removes content and files; clear history affects only one side", async () => {
  const { e, a, b, chat, say, read } = await pair();
  await say(a, "قدیمی");
  await call(e, "POST", `/chat/${chat}/clear`, { token: b.token });
  assert.equal((await read(b)).body.messages.length, 0);
  assert.equal((await read(a)).body.messages.length, 1);
  assert.equal((await call(e, "POST", `/chat/${chat}/settings`, { token: b.token, body: { ttl: 3600 } })).status, 200);
  const file = await upload(e, a, chat, "image/png", 100);
  await say(a, "راز", { fileId: file.body.fileId });
  e.DB.sqlite.exec("UPDATE messages SET expires_at = 1 WHERE expires_at IS NOT NULL");
  const gone = (await read(b)).body.messages.at(-1);
  assert.equal(gone.body, ""); assert.equal(gone.meta.expired, 1);
  assert.equal((await download(e, b, file.body.fileId)).status, 404);
});

test("slow mode, media lock, invite reset and member limits on settings", async () => {
  const { e, a, b, c, say } = await pair(), { id, code } = await group(e, a, [b]);
  const set = (who, body) => call(e, "POST", `/chat/${id}/settings`, { token: who.token, body });
  assert.equal((await set(b, { slow: 30 })).status, 403);
  assert.equal((await set(a, { slow: 30, noMedia: true })).status, 200);
  assert.equal((await say(b, "۱", {}, id)).status, 201);
  assert.equal((await say(b, "۲", {}, id)).body.error, "slow_mode");
  assert.equal((await say(a, "۳", {}, id)).status, 201);
  const file = await upload(e, b, id, "image/png", 10);
  e.DB.sqlite.exec("UPDATE chats SET slow = 0");
  assert.equal((await say(b, undefined, { fileId: file.body.fileId }, id)).body.error, "no_media");
  assert.equal((await call(e, "POST", `/chat/${id}/invite`, { token: a.token })).status, 200);
  assert.equal((await call(e, "POST", "/chat/join", { token: c.token, body: { code } })).body.error, "bad_code");
});

test("hidden last seen and read receipts are reciprocal; seen list, mentions, global search", async () => {
  const { e, a, b, c, chat, say, read } = await pair();
  const m = (await say(a, "سلام @nima کهکشان")).body.id;
  const list = async who => (await call(e, "GET", "/chat/list", { token: who.token })).body.chats;
  assert.equal((await list(b))[0].mentions, 1);
  await call(e, "POST", `/chat/${chat}/read`, { token: b.token, body: { id: m } });
  const seen = async () => (await call(e, "GET", `/chat/messages/${m}/seen`, { token: a.token })).body;
  assert.equal((await seen()).readers.length, 1);
  await call(e, "PATCH", "/user/profile", { token: b.token, body: { hideRead: true, hideOnline: true } });
  assert.equal((await seen()).readers.length, 0);
  assert.equal((await read(a)).body.peerRead, 0);
  assert.equal((await list(a))[0].peerSeen, 0);
  const find = async who => (await call(e, "POST", "/chat/search", { token: who.token, body: { q: "کهکشان" } })).body.messages.length;
  assert.equal(await find(b), 1);
  assert.equal(await find(c), 0);
});

test("files: chunked upload, private to the chat, limited, removed with the message", async () => {
  const { e, a, b, c, chat, say } = await pair();
  const made = await upload(e, a, chat, "image/png", 450_000), id = made.body.fileId;
  assert.equal((await download(e, c, id)).status, 404);
  const sent = await say(a, "", { fileId: id });
  assert.equal(sent.status, 201);
  assert.equal((await say(a, "", { fileId: id })).body.error, "invalid_file");
  const res = await download(e, b, id, 2);
  assert.equal(res.headers.get("Content-Type"), "application/octet-stream");
  assert.equal((await res.arrayBuffer()).byteLength, 50_000);
  assert.equal((await upload(e, a, chat, "image/png", 3_000_000)).body.error, "file_too_large");
  for (let i = 0; i < 9; i++) await upload(e, a, chat, "text/plain", 2_000_000);
  assert.equal((await upload(e, a, chat, "text/plain", 2_000_000)).body.error, "quota_exceeded");
  await call(e, "DELETE", `/chat/messages/${sent.body.id}`, { token: a.token });
  assert.equal((await download(e, b, id)).status, 404);
});
test("stories: only people you have written to see them, never strangers or blocked users", async () => {
  const { e, a, b, c, say } = await pair();
  const file = (await upload(e, a, null, "image/png", 1000)).body.fileId;
  await call(e, "POST", "/stories", { token: a.token, body: { fileId: file, text: "امروز" } });
  const seenBy = async who => (await call(e, "GET", "/stories", { token: who.token })).body.items;
  assert.equal((await seenBy(b)).length, 0, "no message from the author yet");
  await say(a, "hi");
  assert.equal((await seenBy(b)).length, 1);
  assert.equal((await seenBy(c)).length, 0);
  assert.equal((await download(e, b, file)).status, 200);
  assert.equal((await download(e, c, file)).status, 404);
  await call(e, "POST", `/stories/${(await seenBy(b))[0].id}/view`, { token: b.token });
  assert.equal((await seenBy(a))[0].views, 1);
  await call(e, "POST", "/chat/block", { token: a.token, body: { userId: b.user.id } });
  assert.equal((await seenBy(b)).length, 0);
  assert.equal((await download(e, b, file)).status, 404);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log("ok   " + name); }
  catch (e) { failed++; console.log("FAIL " + name + "\n     " + (e.stack || e).toString().split("\n").slice(0, 4).join("\n     ")); }
}
console.log(`${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
