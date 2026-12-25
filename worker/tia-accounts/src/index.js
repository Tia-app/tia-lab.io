/* Tia Lab account API (Cloudflare Worker + D1). Single file with no imports, so it can also be
   pasted into the Cloudflare dashboard editor. All times are UTC epoch milliseconds.

   Password handling: the browser derives PBKDF2-SHA256 (600000 rounds, salt bound to the username)
   and sends only that 32-byte key. The Worker stores HMAC-SHA256(PEPPER, salt | key).
   Sessions: a 15-minute bearer access token, renewed by signing with a non-extractable
   ECDSA P-256 key that never leaves the browser. */

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const ACCESS_TTL = 15 * MIN;
const TTL_PERSISTENT = 30 * DAY, TTL_SHORT = 12 * HOUR, TTL_ADMIN = HOUR, IDLE_LIMIT = 14 * DAY;
const MAX_BODY = 64 * 1024, MAX_AVATAR = 40_000;
const LABS = ["math", "ai", "physics", "tech", "space", "data", "earth", "library", "biology", "chemistry"];
const RESERVED = new Set(["admin", "administrator", "root", "tia", "tialab", "tia_lab", "support", "system", "api", "null", "undefined"]);
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const enc = new TextEncoder();

class ApiError extends Error {
  constructor(status, code, extra) { super(code); this.status = status; this.code = code; this.extra = extra; }
}
const fail = (status, code, extra) => { throw new ApiError(status, code, extra); };

/* ---------- crypto ---------- */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const randomId = (n = 16) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async s => b64u(await crypto.subtle.digest("SHA-256", enc.encode(s)));

async function hmacBytes(secret, message, hash = "SHA-256") {
  const key = await crypto.subtle.importKey("raw", typeof secret === "string" ? enc.encode(secret) : secret, { name: "HMAC", hash }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, typeof message === "string" ? enc.encode(message) : message));
}
const hmac = async (secret, message) => b64u(await hmacBytes(secret, message));

function sameString(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function randomCode(length) {
  let out = "";
  while (out.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
      if (byte < CODE_ALPHABET.length * 8 && out.length < length) out += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
  }
  return out;
}

/* TOTP (RFC 6238, SHA-1, 6 digits, 30 s). The secret is derived from PEPPER, so a database copy alone cannot produce codes. */
export async function totpCode(secretBytes, step) {
  const counter = new Uint8Array(8);
  new DataView(counter.buffer).setUint32(4, step);
  const mac = await hmacBytes(secretBytes, counter, "SHA-1");
  const o = mac[19] & 15;
  const n = ((mac[o] & 127) << 24 | mac[o + 1] << 16 | mac[o + 2] << 8 | mac[o + 3]) % 1_000_000;
  return String(n).padStart(6, "0");
}
export const totpSecret = async (pepper, nonce) => (await hmacBytes(pepper, "totp|" + nonce)).slice(0, 20);

/* ---------- validation ---------- */
function str(value, max, code) {
  if (typeof value !== "string" || value.length > max) fail(400, code);
  return value;
}
function username(value) {
  const u = str(value, 40, "invalid_username").trim().toLowerCase();
  if (!/^[a-z][a-z0-9_]{2,23}$/.test(u)) fail(400, "invalid_username");
  return u;
}
function passKey(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value)) fail(400, "invalid_password");
  return value;
}
function emailAddress(value) {
  const e = str(value, 254, "invalid_email").trim().toLowerCase();
  if (!/^[^\s@<>(),;:"']+@[^\s@<>(),;:"']+\.[a-z]{2,}$/.test(e)) fail(400, "invalid_email");
  return e;
}
function displayName(value) {
  const n = str(value, 80, "invalid_display_name").replace(/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]/g, "").trim();
  if (n.length < 1 || n.length > 40) fail(400, "invalid_display_name");
  return n;
}
function publicKeyJwk(value) {
  const ok = value && value.kty === "EC" && value.crv === "P-256" && /^[A-Za-z0-9_-]{43}$/.test(value.x) && /^[A-Za-z0-9_-]{43}$/.test(value.y);
  if (!ok) fail(400, "invalid_key");
  return { kty: "EC", crv: "P-256", x: value.x, y: value.y };
}
function moduleKey(value) {
  const m = typeof value === "string" && value.length <= 80 && /^([a-z]+)\/([a-z0-9-]+)$/.exec(value);
  if (!m || !LABS.includes(m[1])) fail(400, "invalid_module");
  return value;
}
function int(value, min, max, code = "invalid_input") {
  if (!Number.isSafeInteger(value) || value < min || value > max) fail(400, code);
  return value;
}
function list(value, max) {
  if (!Array.isArray(value) || value.length > max) fail(400, "invalid_input");
  return value;
}

/* ---------- database helpers ---------- */
const db = env => env.DB;
const one = (env, sql, ...args) => db(env).prepare(sql).bind(...args).first();
const all = async (env, sql, ...args) => (await db(env).prepare(sql).bind(...args).all()).results;
const run = (env, sql, ...args) => db(env).prepare(sql).bind(...args).run();

/* Fixed-window counter. Counts the attempt first, so parallel requests cannot slip past the limit. */
async function throttle(env, key, limit, windowMs) {
  const now = Date.now();
  const row = await one(env,
    `INSERT INTO auth_throttle (key, hits, window_start) VALUES (?1, 1, ?2)
     ON CONFLICT(key) DO UPDATE SET
       hits = CASE WHEN ?2 - window_start >= ?3 THEN 1 ELSE hits + 1 END,
       window_start = CASE WHEN ?2 - window_start >= ?3 THEN ?2 ELSE window_start END
     RETURNING hits, window_start`, key, now, windowMs);
  if (row.hits > limit) fail(429, "rate_limited", { retryAfter: Math.ceil((row.window_start + windowMs - now) / 1000) });
}
const clearThrottle = (env, key) => run(env, "DELETE FROM auth_throttle WHERE key = ?1", key);

async function audit(env, userId, action, ipHash) {
  await run(env, "INSERT INTO admin_audit_logs (actor_user_id, action, ip_hash, created_at) VALUES (?1, ?2, ?3, ?4)", userId, action, ipHash, Date.now());
}

/* ---------- accounts ---------- */
const passwordHash = (env, salt, key) => hmac(env.PEPPER, "pw|" + salt + "|" + key);

async function checkPassword(env, user, key) {
  await throttle(env, "pw:" + user.id, 10, 15 * MIN);
  if (!sameString(await passwordHash(env, user.pass_salt, passKey(key)), user.pass_hash)) fail(403, "wrong_password");
  await clearThrottle(env, "pw:" + user.id);
}

async function userView(env, userId) {
  const r = await one(env,
    `SELECT u.id, u.username, u.role, u.status, u.created_at, p.display_name, p.avatar, p.email, p.email_verified_at, p.settings,
       (SELECT COUNT(*) FROM user_recovery r WHERE r.user_id = u.id AND r.kind = 'code' AND r.used_at IS NULL) AS codes_left
     FROM users u JOIN user_profiles p ON p.user_id = u.id WHERE u.id = ?1`, userId);
  return {
    id: r.id, username: r.username, role: r.role, status: r.status, createdAt: r.created_at,
    displayName: r.display_name, avatar: r.avatar, email: r.email, emailVerified: !!r.email_verified_at,
    settings: JSON.parse(r.settings), recoveryCodesLeft: r.codes_left
  };
}

async function newRecoveryCodes(env, userId) {
  const now = Date.now(), codes = [], rows = [];
  for (let i = 0; i < 8; i++) {
    const code = randomCode(12);
    codes.push(code.match(/.{4}/g).join("-"));
    rows.push({ id: randomId(), hash: await hmac(env.PEPPER, "rc|" + userId + "|" + code) });
  }
  await db(env).batch([
    db(env).prepare("DELETE FROM user_recovery WHERE user_id = ?1 AND kind = 'code'").bind(userId),
    db(env).prepare(
      `INSERT INTO user_recovery (id, user_id, kind, code_hash, created_at)
       SELECT json_extract(value, '$.id'), ?1, 'code', json_extract(value, '$.hash'), ?2 FROM json_each(?3)`
    ).bind(userId, now, JSON.stringify(rows))
  ]);
  return codes;
}

async function createSession(env, req, user, jwk, remember) {
  const now = Date.now(), id = randomId(), token = randomId(32);
  const admin = user.role === "admin";
  const persistent = !admin && remember ? 1 : 0;
  const expires = now + (admin ? TTL_ADMIN : persistent ? TTL_PERSISTENT : TTL_SHORT);
  const agent = (req.headers.get("User-Agent") || "").slice(0, 200);
  await db(env).batch([
    db(env).prepare("DELETE FROM user_sessions WHERE user_id = ?1 AND expires_at < ?2").bind(user.id, now),
    db(env).prepare(
      `INSERT INTO user_sessions (id, user_id, access_hash, access_expires_at, public_key, user_agent, persistent, created_at, last_used_at, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8, ?9)`
    ).bind(id, user.id, await sha256(token), Math.min(now + ACCESS_TTL, expires), JSON.stringify(jwk), agent, persistent, now, expires),
    db(env).prepare(
      "DELETE FROM user_sessions WHERE user_id = ?1 AND id NOT IN (SELECT id FROM user_sessions WHERE user_id = ?1 ORDER BY last_used_at DESC, rowid DESC LIMIT 20)"
    ).bind(user.id)
  ]);
  return { id, accessToken: token, accessExpiresAt: Math.min(now + ACCESS_TTL, expires), expiresAt: expires, persistent: !!persistent };
}

async function requireAuth(env, req) {
  const m = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.get("Authorization") || "");
  if (!m) fail(401, "unauthorized");
  const now = Date.now();
  const row = await one(env,
    `SELECT s.id AS session_id, s.access_expires_at, s.expires_at, u.* FROM user_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.access_hash = ?1`, await sha256(m[1]));
  if (!row || row.expires_at <= now) fail(401, "session_expired");
  if (row.access_expires_at <= now) fail(401, "token_expired");
  if (row.status !== "active") fail(403, "account_disabled");
  return row;
}

async function sendMail(env, to, subject, text) {
  if (!env.MAIL_WEBHOOK_URL || !env.MAIL_WEBHOOK_SECRET) return false;
  try {
    const res = await fetch(env.MAIL_WEBHOOK_URL, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: env.MAIL_WEBHOOK_SECRET, to, subject, text })
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data && data.ok === true;
  } catch { return false; }
}
const mailEnabled = env => !!(env.MAIL_WEBHOOK_URL && env.MAIL_WEBHOOK_SECRET);

async function sendEmailCode(env, userId, email, kind) {
  const code = randomCode(8), now = Date.now();
  await db(env).batch([
    db(env).prepare("DELETE FROM user_recovery WHERE user_id = ?1 AND kind = ?2").bind(userId, kind),
    db(env).prepare("INSERT INTO user_recovery (id, user_id, kind, code_hash, expires_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
      .bind(randomId(), userId, kind, await hmac(env.PEPPER, kind + "|" + userId + "|" + email + "|" + code), now + 20 * MIN, now)
  ]);
  const purpose = kind === "email_reset" ? "بازیابی رمز عبور" : "تأیید ایمیل";
  return sendMail(env, email, "آزمایشگاه تیا: " + purpose,
    `کد ${purpose}: ${code}\n\nاین کد ۲۰ دقیقه اعتبار دارد. اگر خودت درخواست نداده‌ای، این پیام را نادیده بگیر.`);
}

/* ---------- routes ---------- */
const routes = [];
const route = (method, path, handler, auth = false) => routes.push({ method, path, handler, auth });

route("GET", "/health", async () => ({ ok: true, name: "tia-accounts" }));
route("GET", "/auth/config", async ({ env }) => ({ emailEnabled: mailEnabled(env) }));

route("POST", "/auth/register", async ({ env, req, body, ip, ctx }) => {
  const name = username(body.username);
  if (RESERVED.has(name)) fail(409, "username_taken");
  const key = passKey(body.passKey), jwk = publicKeyJwk(body.publicKey);
  const email = body.email ? emailAddress(body.email) : null;
  const shown = body.displayName ? displayName(body.displayName) : name;
  await throttle(env, "reg:" + ip, 20, HOUR);
  if (await one(env, "SELECT 1 AS x FROM users WHERE username = ?1", name)) fail(409, "username_taken");
  const id = randomId(), salt = randomId(), now = Date.now();
  try {
    await db(env).batch([
      db(env).prepare("INSERT INTO users (id, username, pass_salt, pass_hash, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5)")
        .bind(id, name, salt, await passwordHash(env, salt, key), now),
      db(env).prepare("INSERT INTO user_profiles (user_id, display_name, email, updated_at) VALUES (?1, ?2, ?3, ?4)").bind(id, shown, email, now)
    ]);
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) fail(409, "username_taken");
    throw e;
  }
  const recoveryCodes = await newRecoveryCodes(env, id);
  const session = await createSession(env, req, { id, role: "user" }, jwk, !!body.remember);
  if (email && mailEnabled(env)) ctx.waitUntil(sendEmailCode(env, id, email, "email_verify"));
  return { status: 201, user: await userView(env, id), session, recoveryCodes };
});

route("POST", "/auth/login", async ({ env, req, body, ip, ipHash }) => {
  const name = username(body.username), key = passKey(body.passKey), jwk = publicKeyJwk(body.publicKey);
  const pairKey = "login:" + name + ":" + ip;
  await throttle(env, "login-ip:" + ip, 60, 15 * MIN);
  await throttle(env, pairKey, 5, 15 * MIN);
  await throttle(env, "login-user:" + name, 30, HOUR);
  const user = await one(env, "SELECT * FROM users WHERE username = ?1", name);
  const hash = await passwordHash(env, user ? user.pass_salt : "none", key);
  if (!user || !sameString(hash, user.pass_hash)) {
    if (user && user.role === "admin") await audit(env, user.id, "admin_login_failed", ipHash);
    fail(401, "bad_credentials");
  }
  if (user.status !== "active") fail(403, "account_disabled");
  if (user.role === "admin") {
    if (!body.totp) { await clearThrottle(env, pairKey); fail(401, "totp_required"); }
    const secret = await totpSecret(env.PEPPER, user.totp_nonce), now = Math.floor(Date.now() / 30_000);
    let step = 0;
    for (const s of [now - 1, now, now + 1]) if (s > user.totp_last_step && sameString(await totpCode(secret, s), String(body.totp))) step = s;
    if (!step) { await audit(env, user.id, "admin_totp_failed", ipHash); fail(401, "bad_totp"); }
    const used = await run(env, "UPDATE users SET totp_last_step = ?1 WHERE id = ?2 AND totp_last_step < ?1", step, user.id);
    if (!used.meta.changes) fail(401, "bad_totp");
    await audit(env, user.id, "admin_login", ipHash);
  }
  await clearThrottle(env, pairKey);
  const session = await createSession(env, req, user, jwk, !!body.remember);
  return { user: await userView(env, user.id), session };
});

route("POST", "/auth/refresh", async ({ env, body, ip }) => {
  await throttle(env, "refresh:" + ip, 120, 15 * MIN);
  const sid = str(body.sessionId, 40, "unauthorized"), ts = int(body.ts, 0, Number.MAX_SAFE_INTEGER);
  const signature = str(body.signature, 120, "unauthorized");
  const s = await one(env, "SELECT s.*, u.status, u.role FROM user_sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?1", sid);
  const now = Date.now();
  if (!s || s.expires_at <= now || now - s.last_used_at > IDLE_LIMIT || s.status !== "active") fail(401, "session_expired");
  if (Math.abs(now - ts) > 5 * MIN) fail(401, "clock_skew", { serverTime: now });
  let valid = false;
  try {
    const key = await crypto.subtle.importKey("jwk", JSON.parse(s.public_key), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    valid = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, unb64u(signature), enc.encode(`tia-refresh|${sid}|${ts}`));
  } catch { valid = false; }
  if (!valid) fail(401, "unauthorized");
  const token = randomId(32), expires = Math.min(now + ACCESS_TTL, s.expires_at);
  /* each signature is accepted once: the signed time must move forward */
  const updated = await run(env,
    "UPDATE user_sessions SET access_hash = ?1, access_expires_at = ?2, last_used_at = ?3, last_signed_at = ?4 WHERE id = ?5 AND last_signed_at < ?4",
    await sha256(token), expires, now, ts, sid);
  if (!updated.meta.changes) fail(409, "stale_signature");
  return { session: { id: sid, accessToken: token, accessExpiresAt: expires, expiresAt: s.expires_at, persistent: !!s.persistent } };
});

route("GET", "/auth/me", async ({ env, auth }) => ({ user: await userView(env, auth.id), sessionId: auth.session_id }), true);

route("POST", "/auth/logout", async ({ env, auth }) => {
  await run(env, "DELETE FROM user_sessions WHERE id = ?1", auth.session_id);
  return { ok: true };
}, true);

route("POST", "/auth/logout-all", async ({ env, auth, ipHash }) => {
  await run(env, "DELETE FROM user_sessions WHERE user_id = ?1", auth.id);
  if (auth.role === "admin") await audit(env, auth.id, "admin_logout_all", ipHash);
  return { ok: true };
}, true);

route("POST", "/auth/recovery", async ({ env, body, ip, ctx }) => {
  const name = username(body.username);
  if (!mailEnabled(env)) fail(503, "email_disabled");
  await throttle(env, "rec-ip:" + ip, 10, HOUR);
  await throttle(env, "rec-user:" + name, 3, HOUR);
  const row = await one(env,
    `SELECT u.id, p.email FROM users u JOIN user_profiles p ON p.user_id = u.id
     WHERE u.username = ?1 AND u.role = 'user' AND u.status = 'active' AND p.email_verified_at IS NOT NULL`, name);
  if (row) ctx.waitUntil(sendEmailCode(env, row.id, row.email, "email_reset"));
  return { ok: true }; /* same answer whether or not the account exists */
});

route("POST", "/auth/recovery/verify", async ({ env, body, ip }) => {
  const name = username(body.username), key = passKey(body.passKey);
  const code = str(body.code, 40, "bad_code").toUpperCase().replace(/[^A-Z0-9]/g, "");
  await throttle(env, "recv-ip:" + ip, 20, 15 * MIN);
  await throttle(env, "recv-user:" + name, 6, 15 * MIN);
  const user = await one(env,
    "SELECT u.id, u.role, p.email FROM users u JOIN user_profiles p ON p.user_id = u.id WHERE u.username = ?1 AND u.status = 'active'", name);
  if (!user || user.role !== "user") fail(400, "bad_code");
  const codeHash = await hmac(env.PEPPER, "rc|" + user.id + "|" + code);
  const mailHash = await hmac(env.PEPPER, "email_reset|" + user.id + "|" + user.email + "|" + code);
  const now = Date.now();
  const used = await run(env,
    `UPDATE user_recovery SET used_at = ?1 WHERE user_id = ?2 AND used_at IS NULL
     AND ((kind = 'code' AND code_hash = ?3) OR (kind = 'email_reset' AND code_hash = ?4 AND expires_at > ?1))`,
    now, user.id, codeHash, mailHash);
  if (!used.meta.changes) fail(400, "bad_code");
  const salt = randomId();
  await db(env).batch([
    db(env).prepare("UPDATE users SET pass_salt = ?1, pass_hash = ?2, updated_at = ?3 WHERE id = ?4").bind(salt, await passwordHash(env, salt, key), now, user.id),
    db(env).prepare("DELETE FROM user_sessions WHERE user_id = ?1").bind(user.id)
  ]);
  await clearThrottle(env, "recv-user:" + name);
  return { ok: true };
});

route("GET", "/user/profile", async ({ env, auth }) => ({ user: await userView(env, auth.id) }), true);

route("PATCH", "/user/profile", async ({ env, auth, body }) => {
  const sets = [], args = [];
  const add = (column, value) => { args.push(value); sets.push(`${column} = ?${args.length}`); };
  if (body.displayName !== undefined) add("display_name", displayName(body.displayName));
  if (body.avatar !== undefined) {
    if (body.avatar !== null && !(typeof body.avatar === "string" && body.avatar.length <= MAX_AVATAR && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(body.avatar))) fail(400, "invalid_avatar");
    add("avatar", body.avatar);
  }
  if (body.settings !== undefined) {
    const s = body.settings || {};
    add("settings", JSON.stringify({ theme: s.theme === "light" ? "light" : "dark" }));
  }
  if (!sets.length) fail(400, "invalid_input"); /* only the fields above can ever change; role and status are not writable */
  add("updated_at", Date.now());
  args.push(auth.id);
  await run(env, `UPDATE user_profiles SET ${sets.join(", ")} WHERE user_id = ?${args.length}`, ...args);
  return { user: await userView(env, auth.id) };
}, true);

route("POST", "/user/password", async ({ env, auth, body, ipHash }) => {
  await checkPassword(env, auth, body.passKey);
  const salt = randomId();
  await db(env).batch([
    db(env).prepare("UPDATE users SET pass_salt = ?1, pass_hash = ?2, updated_at = ?3 WHERE id = ?4")
      .bind(salt, await passwordHash(env, salt, passKey(body.newPassKey)), Date.now(), auth.id),
    db(env).prepare("DELETE FROM user_sessions WHERE user_id = ?1 AND id <> ?2").bind(auth.id, auth.session_id)
  ]);
  if (auth.role === "admin") await audit(env, auth.id, "admin_password_changed", ipHash);
  return { ok: true };
}, true);

route("POST", "/user/recovery-codes", async ({ env, auth, body }) => {
  if (auth.role === "admin") fail(403, "forbidden");
  await checkPassword(env, auth, body.passKey);
  return { recoveryCodes: await newRecoveryCodes(env, auth.id) };
}, true);

route("POST", "/user/email", async ({ env, auth, body }) => {
  await checkPassword(env, auth, body.passKey);
  const email = body.email ? emailAddress(body.email) : null;
  await throttle(env, "mail:" + auth.id, 3, HOUR);
  await db(env).batch([
    db(env).prepare("UPDATE user_profiles SET email = ?1, email_verified_at = NULL, updated_at = ?2 WHERE user_id = ?3").bind(email, Date.now(), auth.id),
    db(env).prepare("DELETE FROM user_recovery WHERE user_id = ?1 AND kind <> 'code'").bind(auth.id)
  ]);
  const codeSent = email && mailEnabled(env) ? await sendEmailCode(env, auth.id, email, "email_verify") : false;
  return { codeSent, user: await userView(env, auth.id) };
}, true);

route("POST", "/user/email/verify", async ({ env, auth, body }) => {
  await throttle(env, "mailv:" + auth.id, 6, 15 * MIN);
  const code = str(body.code, 40, "bad_code").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const profile = await one(env, "SELECT email FROM user_profiles WHERE user_id = ?1", auth.id);
  const now = Date.now();
  const used = await run(env,
    "UPDATE user_recovery SET used_at = ?1 WHERE user_id = ?2 AND kind = 'email_verify' AND used_at IS NULL AND expires_at > ?1 AND code_hash = ?3",
    now, auth.id, await hmac(env.PEPPER, "email_verify|" + auth.id + "|" + profile.email + "|" + code));
  if (!used.meta.changes) fail(400, "bad_code");
  try {
    await run(env, "UPDATE user_profiles SET email_verified_at = ?1 WHERE user_id = ?2", now, auth.id);
  } catch (e) {
    if (/UNIQUE/i.test(String(e && e.message))) fail(409, "email_taken");
    throw e;
  }
  return { user: await userView(env, auth.id) };
}, true);

route("GET", "/user/progress", async ({ env, auth }) => ({
  items: await all(env, "SELECT module_key AS key, seen_at AS seenAt, last_at AS lastAt, done FROM user_progress WHERE user_id = ?1 ORDER BY last_at DESC", auth.id),
  quizzes: (await all(env, "SELECT taken_at AS takenAt, kind, total, correct, seconds, by_category AS byCategory FROM quiz_attempts WHERE user_id = ?1 ORDER BY taken_at DESC LIMIT 200", auth.id))
    .map(q => ({ ...q, byCategory: JSON.parse(q.byCategory) }))
}), true);

/* Merge, never overwrite: earliest first visit, latest last visit. "done" changes only when the client sends it.
   One statement per table keeps the request inside the free plan's per-request query limit. */
route("POST", "/user/progress", async ({ env, auth, body }) => {
  const latest = Date.now() + DAY;
  const items = list(body.items || [], 400).map(i => ({
    k: moduleKey(i.key), s: int(i.seenAt, 0, latest), l: int(i.lastAt, 0, latest),
    d: i.done === undefined || i.done === null ? null : i.done ? 1 : 0
  }));
  const quizzes = list(body.quizzes || [], 100).map(q => {
    const total = int(q.total, 0, 1000), by = q.byCategory && typeof q.byCategory === "object" ? JSON.stringify(q.byCategory) : "{}";
    if (by.length > 2000) fail(400, "invalid_input");
    return { t: int(q.takenAt, 1, latest), k: str(q.kind, 12, "invalid_input"), n: total, c: int(q.correct, 0, total), s: int(q.seconds || 0, 0, 86400), b: by };
  });
  if (items.length) {
    const json = JSON.stringify(items);
    await db(env).batch([
      db(env).prepare(
        `INSERT INTO user_progress (user_id, module_key, seen_at, last_at, done)
         SELECT ?1, json_extract(value, '$.k'), json_extract(value, '$.s'), json_extract(value, '$.l'), COALESCE(json_extract(value, '$.d'), 0)
         FROM json_each(?2) WHERE true
         ON CONFLICT(user_id, module_key) DO UPDATE SET seen_at = MIN(seen_at, excluded.seen_at), last_at = MAX(last_at, excluded.last_at)`
      ).bind(auth.id, json),
      db(env).prepare(
        `UPDATE user_progress SET done = json_extract(j.value, '$.d') FROM json_each(?2) AS j
         WHERE user_progress.user_id = ?1 AND user_progress.module_key = json_extract(j.value, '$.k') AND json_extract(j.value, '$.d') IS NOT NULL`
      ).bind(auth.id, json)
    ]);
  }
  if (quizzes.length) {
    await run(env,
      `INSERT OR IGNORE INTO quiz_attempts (user_id, taken_at, kind, total, correct, seconds, by_category)
       SELECT ?1, json_extract(value, '$.t'), json_extract(value, '$.k'), json_extract(value, '$.n'), json_extract(value, '$.c'), json_extract(value, '$.s'), json_extract(value, '$.b')
       FROM json_each(?2)`, auth.id, JSON.stringify(quizzes));
  }
  return { ok: true };
}, true);

route("GET", "/user/bookmarks", async ({ env, auth }) => ({
  items: await all(env, "SELECT id, module_key AS key, created_at AS createdAt FROM user_bookmarks WHERE user_id = ?1 ORDER BY id", auth.id)
}), true);

route("POST", "/user/bookmarks", async ({ env, auth, body }) => {
  const keys = list(body.keys || [body.key], 400).map(moduleKey);
  await run(env, "INSERT OR IGNORE INTO user_bookmarks (user_id, module_key, created_at) SELECT ?1, value, ?2 FROM json_each(?3)",
    auth.id, Date.now(), JSON.stringify(keys));
  return { ok: true };
}, true);

route("DELETE", "/user/bookmarks/:id", async ({ env, auth, params }) => {
  const r = await run(env, "DELETE FROM user_bookmarks WHERE id = ?1 AND user_id = ?2", Number(params.id) || 0, auth.id);
  if (!r.meta.changes) fail(404, "not_found");
  return { ok: true };
}, true);

route("GET", "/user/sessions", async ({ env, auth }) => ({
  items: (await all(env,
    "SELECT id, user_agent AS userAgent, created_at AS createdAt, last_used_at AS lastUsedAt, expires_at AS expiresAt FROM user_sessions WHERE user_id = ?1 AND expires_at > ?2 ORDER BY last_used_at DESC",
    auth.id, Date.now())).map(s => ({ ...s, current: s.id === auth.session_id }))
}), true);

route("DELETE", "/user/sessions/:id", async ({ env, auth, params }) => {
  const r = await run(env, "DELETE FROM user_sessions WHERE id = ?1 AND user_id = ?2", params.id, auth.id);
  if (!r.meta.changes) fail(404, "not_found");
  return { ok: true };
}, true);

/* ---------- entry ---------- */
function corsHeaders(origin) {
  return origin ? {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Max-Age": "600"
  } : {};
}
function reply(status, data, origin, extra = {}) {
  return new Response(data === null ? null : JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Vary": "Origin",
      "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Strict-Transport-Security": "max-age=31536000",
      ...corsHeaders(origin), ...extra
    }
  });
}
function match(pattern, path) {
  const a = pattern.split("/"), b = path.split("/"), params = {};
  if (a.length !== b.length) return null;
  for (let i = 0; i < a.length; i++) {
    if (a[i][0] === ":" && b[i]) params[a[i].slice(1)] = b[i];
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

export async function handle(req, env, ctx) {
  const origin = req.headers.get("Origin");
  const allowed = String(env.ALLOWED_ORIGINS || "https://tia-app.github.io").split(",").map(s => s.trim());
  if (origin && !allowed.includes(origin)) return reply(403, { error: "forbidden_origin" }, null);
  if (req.method === "OPTIONS") return reply(204, null, origin);
  try {
    if (!env.DB || !env.PEPPER || env.PEPPER.length < 32) fail(500, "server_not_configured");
    const path = new URL(req.url).pathname.replace(/\/+$/, "") || "/";
    let found, params;
    for (const r of routes) {
      if (r.method === req.method && (params = match(r.path, path))) { found = r; break; }
    }
    if (!found) fail(404, "not_found");
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    const ipHash = (await hmac(env.PEPPER, "ip|" + ip)).slice(0, 22);
    let body = {};
    if (req.method === "POST" || req.method === "PATCH") {
      if (!origin) fail(403, "forbidden_origin");
      if (+req.headers.get("Content-Length") > MAX_BODY) fail(413, "too_large");
      const raw = await req.text();
      if (raw.length > MAX_BODY) fail(413, "too_large");
      try { body = raw ? JSON.parse(raw) : {}; } catch { fail(400, "invalid_input"); }
      if (!body || typeof body !== "object" || Array.isArray(body)) fail(400, "invalid_input");
    }
    const auth = found.auth ? await requireAuth(env, req) : null;
    /* the raw IP is never stored: rate-limit keys and audit rows use its keyed hash */
    const { status = 200, ...data } = await found.handler({ env, req, body, params, auth, ip: ipHash, ipHash, ctx: ctx || { waitUntil: p => p } });
    return reply(status, data, origin);
  } catch (e) {
    if (e instanceof ApiError) {
      const extra = e.extra && e.extra.retryAfter ? { "Retry-After": String(e.extra.retryAfter) } : {};
      return reply(e.status, { error: e.code, ...e.extra }, origin, extra);
    }
    console.error("internal_error", e && e.name); /* never log request bodies, tokens or codes */
    return reply(500, { error: "internal_error" }, origin);
  }
}

export default { fetch: handle };
