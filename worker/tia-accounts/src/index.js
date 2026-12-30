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
    `SELECT u.id, u.username, u.role, u.status, u.created_at, p.display_name, p.avatar, p.email, p.email_verified_at, p.settings, p.bio, p.dm_policy, p.hide_online, p.hide_read,
       (SELECT COUNT(*) FROM user_recovery r WHERE r.user_id = u.id AND r.kind = 'code' AND r.used_at IS NULL) AS codes_left
     FROM users u JOIN user_profiles p ON p.user_id = u.id WHERE u.id = ?1`, userId);
  return {
    id: r.id, username: r.username, role: r.role, status: r.status, createdAt: r.created_at,
    displayName: r.display_name, avatar: r.avatar, email: r.email, emailVerified: !!r.email_verified_at,
    settings: JSON.parse(r.settings), bio: r.bio, dmPolicy: r.dm_policy, hideOnline: !!r.hide_online, hideRead: !!r.hide_read, recoveryCodesLeft: r.codes_left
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
const route = (method, path, handler, auth = false, options = {}) => routes.push({ method, path, handler, auth, ...options });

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
  if (body.bio !== undefined) add("bio", body.bio === "" ? "" : text(body.bio, 160));
  if (body.dmPolicy !== undefined) {
    if (!["shared", "everyone", "nobody"].includes(body.dmPolicy)) fail(400, "invalid_input");
    add("dm_policy", body.dmPolicy);
  }
  if (body.hideOnline !== undefined) add("hide_online", body.hideOnline ? 1 : 0);
  if (body.hideRead !== undefined) add("hide_read", body.hideRead ? 1 : 0);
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
    .map(q => ({ ...q, byCategory: JSON.parse(q.byCategory) })),
  days: (await all(env, "SELECT day FROM activity_days WHERE user_id = ?1 ORDER BY day DESC LIMIT 400", auth.id)).map(r => r.day)
}), true);

/* calendar day in Iran (UTC+03:30) of each uploaded timestamp */
const rememberDays = (env, userId, stamps) => run(env,
  "INSERT OR IGNORE INTO activity_days (user_id, day) SELECT ?1, date(value / 1000, 'unixepoch', '+210 minutes') FROM json_each(?2) WHERE value > 0",
  userId, JSON.stringify(stamps));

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
  if (items.length || quizzes.length) await rememberDays(env, auth.id, items.map(i => i.l).concat(quizzes.map(q => q.t)));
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

/* ================= chat ================= */
/* Not end-to-end encrypted. Files live in D1 as small chunks so every request stays cheap.
   Clients poll; "rev" is a global change counter, so edits, deletes and reactions reach them too. */
export const CHUNK = 200_000;
const MAX_FILE = 2_000_000, USER_QUOTA = 20_000_000, STORY_TTL = DAY, MAX_GROUP = 200;
const EMOJI = new Set(["❤️", "👍", "👎", "😂", "🔥", "⭐", "😮", "😢", "👏", "🎉", "🤩", "🤔", "💯", "🙏", "🚀", "🧠", "🏆", "👀"]);
const TTLS = [0, 3600, DAY / 1000, 7 * DAY / 1000], SLOWS = [0, 10, 30, 60, 300], MAX_SCHEDULED = 20;
const NEXT_REV = "(SELECT COALESCE(MAX(rev), 0) + 1 FROM messages)";

function text(value, max, code = "invalid_input") {
  const t = str(value, max, code).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  if (!t) fail(400, code);
  return t;
}
const chatId = value => (typeof value === "string" && /^[A-Za-z0-9_-]{8,40}$/.test(value) ? value : fail(404, "not_found"));

async function member(env, chat, userId) {
  const row = await one(env,
    "SELECT c.*, m.role, m.last_read_id, m.cleared_id FROM chats c JOIN chat_members m ON m.chat_id = c.id AND m.user_id = ?2 WHERE c.id = ?1",
    chatId(chat), userId);
  if (!row || row.role === "banned") fail(404, "not_found"); /* outsiders cannot tell whether a chat exists */
  return row;
}
const blockedBetween = (env, a, b) => one(env,
  "SELECT 1 AS x FROM blocks WHERE (user_id = ?1 AND blocked_id = ?2) OR (user_id = ?2 AND blocked_id = ?1)", a, b);

async function canPost(env, chat, userId) {
  if (chat.kind === "channel" && chat.role === "member") fail(403, "read_only");
  if (chat.kind === "dm") {
    const other = await one(env, "SELECT user_id FROM chat_members WHERE chat_id = ?1 AND user_id <> ?2", chat.id, userId);
    if (other && await blockedBetween(env, userId, other.user_id)) fail(403, "blocked");
  }
}

const MESSAGE_SELECT = `SELECT m.id, m.sender_id AS senderId, p.display_name AS senderName, m.kind, m.body, m.file_id AS fileId,
  f.name AS fileName, f.mime AS fileMime, f.size AS fileSize, m.reply_to AS replyTo, m.created_at AS createdAt,
  m.edited_at AS editedAt, m.deleted_at AS deletedAt, m.rev, m.client_id AS clientId, m.meta, m.forwarded, m.fwd_name AS fwdName, m.expires_at AS expiresAt,
  (SELECT COUNT(*) FROM chats c JOIN chat_members w ON w.chat_id = c.id WHERE c.id = m.chat_id AND c.kind = 'channel' AND w.last_read_id >= m.id) AS views,
  (SELECT json_group_array(json_object('u', v.user_id, 'c', v.choice)) FROM poll_votes v WHERE v.message_id = m.id) AS votes,
  (SELECT CASE WHEN r.deleted_at IS NULL THEN substr(CASE WHEN r.body <> '' THEN r.body ELSE r.kind END, 1, 80) ELSE '' END FROM messages r WHERE r.id = m.reply_to) AS replyText,
  (SELECT json_group_array(json_object('u', x.user_id, 'e', x.emoji)) FROM reactions x WHERE x.message_id = m.id) AS reactions
  FROM messages m JOIN user_profiles p ON p.user_id = m.sender_id LEFT JOIN files f ON f.id = m.file_id`;
/* what one reader may see: anonymous polls carry no voter ids, and a quiz answer appears only after voting */
function messageView(m, viewer) {
  let votes = JSON.parse(m.votes || "[]");
  const meta = m.meta ? JSON.parse(m.meta) : null;
  if (meta && meta.options) {
    if (meta.quiz !== undefined && m.senderId !== viewer && !votes.some(v => v.u === viewer)) { delete meta.quiz; delete meta.explain; meta.isQuiz = true; }
    else if (meta.quiz !== undefined) meta.isQuiz = true;
    if (meta.anon) votes = votes.map(v => ({ u: v.u === viewer ? v.u : "", c: v.c }));
  }
  return { ...m, meta, votes, reactions: JSON.parse(m.reactions || "[]") };
}
/* presence: at most one write per user per minute */
const seenNow = (env, userId) => run(env, "UPDATE user_profiles SET last_seen = ?1 WHERE user_id = ?2 AND last_seen < ?1 - 60000", Date.now(), userId);

async function ownMessage(env, id, userId) {
  const row = await one(env, "SELECT * FROM messages WHERE id = ?1", Number(id) || 0);
  if (!row) fail(404, "not_found");
  const chat = await member(env, row.chat_id, userId);
  return { row, chat };
}
const touch = (env, id) => run(env, `UPDATE messages SET rev = ${NEXT_REV} WHERE id = ?1`, id);

/* auto-delete: expired messages lose their content the next time anyone touches the chat (or by the cron trigger) */
async function purgeExpired(env, where, arg) {
  const now = Date.now(), dead = `${where} AND expires_at IS NOT NULL AND expires_at <= ?2`;
  if (!await one(env, `SELECT 1 AS x FROM messages WHERE ${dead} LIMIT 1`, arg, now)) return;
  const ids = `(SELECT id FROM messages WHERE ${dead})`;
  await db(env).batch([
    db(env).prepare(`DELETE FROM files WHERE id IN (SELECT file_id FROM messages WHERE ${dead})`).bind(arg, now),
    db(env).prepare(`DELETE FROM reactions WHERE message_id IN ${ids}`).bind(arg, now),
    db(env).prepare(`DELETE FROM poll_votes WHERE message_id IN ${ids}`).bind(arg, now),
    db(env).prepare(`UPDATE messages SET body = '', meta = '{"expired":1}', deleted_at = ?2, expires_at = NULL, rev = ${NEXT_REV} WHERE ${dead}`).bind(arg, now)
  ]);
}
const MINE = "chat_id IN (SELECT chat_id FROM chat_members WHERE user_id = ?1 AND role <> 'banned')";

async function slowMode(env, chat, userId) {
  if (chat.kind !== "group" || chat.role !== "member" || !chat.slow) return;
  const last = await one(env, "SELECT MAX(created_at) AS at FROM messages WHERE chat_id = ?1 AND sender_id = ?2", chat.id, userId);
  const wait = last.at ? last.at + chat.slow * 1000 - Date.now() : 0;
  if (wait > 0) fail(429, "slow_mode", { retryAfter: Math.ceil(wait / 1000) });
}
const mediaAllowed = chat => { if (chat.kind === "group" && chat.role === "member" && chat.no_media) fail(403, "no_media"); };

async function insertMessage(env, chat, senderId, m) {
  const now = Date.now();
  return one(env,
    `INSERT INTO messages (chat_id, sender_id, kind, body, file_id, reply_to, client_id, created_at, meta, forwarded, fwd_name, expires_at, rev)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ${NEXT_REV}) RETURNING id`,
    chat.id, senderId, m.kind || "text", m.body, m.fileId || null, m.replyTo || null, m.clientId, now, m.meta || null, m.forwarded ? 1 : 0, m.fwdName || null,
    chat.ttl ? now + chat.ttl * 1000 : null);
}

/* Scheduled messages go out when due: on the next list/sync of anyone in the chat, or by the optional cron trigger.
   The sender's right to post is checked again at that moment. */
async function deliverDue(env, userId) {
  const due = await all(env,
    `SELECT s.*, c.kind, c.ttl, m.role FROM scheduled s JOIN chats c ON c.id = s.chat_id
     LEFT JOIN chat_members m ON m.chat_id = s.chat_id AND m.user_id = s.sender_id
     WHERE s.send_at <= ?2 AND (?1 IS NULL OR s.chat_id IN (SELECT chat_id FROM chat_members WHERE user_id = ?1))
     ORDER BY s.send_at LIMIT 5`, userId, Date.now());
  for (const s of due) {
    const claimed = await one(env, "DELETE FROM scheduled WHERE id = ?1 RETURNING id", s.id);
    if (!claimed || !s.role || s.role === "banned") continue;
    const chat = { id: s.chat_id, kind: s.kind, ttl: s.ttl, role: s.role };
    try { await canPost(env, chat, s.sender_id); } catch (e) { if (e instanceof ApiError) continue; throw e; }
    await insertMessage(env, chat, s.sender_id, { body: s.body, replyTo: s.reply_to, clientId: "sched_" + s.id });
  }
}

route("GET", "/chat/list", async ({ env, auth }) => {
  await seenNow(env, auth.id);
  await deliverDue(env, auth.id);
  await purgeExpired(env, MINE, auth.id);
  return {
    me: auth.id,
    chats: await all(env,
      `SELECT c.id, c.kind, c.title, c.photo, m.role, m.pinned, m.muted, m.archived, p.user_id AS peerId, p.display_name AS peerName, p.avatar AS peerAvatar,
         CASE WHEN p.hide_online = 1 OR me.hide_online = 1 THEN 0 ELSE p.last_seen END AS peerSeen,
         lm.id AS lastId, lm.kind AS lastKind, substr(lm.body, 1, 80) AS lastBody, lm.deleted_at AS lastDeleted,
         lm.sender_id AS lastSender, COALESCE(lm.created_at, c.created_at) AS lastAt,
         (SELECT COUNT(*) FROM messages u WHERE u.chat_id = c.id AND u.id > MAX(m.last_read_id, m.cleared_id) AND u.sender_id <> ?1 AND u.deleted_at IS NULL) AS unread,
         (SELECT COUNT(*) FROM messages u WHERE u.chat_id = c.id AND u.id > MAX(m.last_read_id, m.cleared_id) AND u.sender_id <> ?1
            AND instr(lower(u.body), '@' || (SELECT username FROM users WHERE id = ?1)) > 0) AS mentions,
         EXISTS (SELECT 1 FROM blocks b WHERE b.user_id = ?1 AND b.blocked_id = p.user_id) AS blocked
       FROM chat_members m
       JOIN chats c ON c.id = m.chat_id
       JOIN user_profiles me ON me.user_id = m.user_id
       LEFT JOIN chat_members om ON c.kind = 'dm' AND om.chat_id = c.id AND om.user_id <> ?1
       LEFT JOIN user_profiles p ON p.user_id = om.user_id
       LEFT JOIN messages lm ON lm.id = (SELECT MAX(id) FROM messages WHERE chat_id = c.id AND id > m.cleared_id)
       WHERE m.user_id = ?1 AND m.role <> 'banned'
       ORDER BY m.pinned DESC, lastAt DESC LIMIT 200`, auth.id)
  };
}, true);

/* A new private chat needs the other person's consent setting: by default only people who share a group.
   The site is for school students, so strangers must not be able to message them out of the box. */
route("POST", "/chat/dm", async ({ env, auth, body }) => {
  const name = username(body.username);
  await throttle(env, "dm:" + auth.id, 30, HOUR);
  const other = await one(env, "SELECT u.id, p.dm_policy FROM users u JOIN user_profiles p ON p.user_id = u.id WHERE u.username = ?1 AND u.status = 'active'", name);
  if (!other) fail(404, "user_not_found");
  const self = other.id === auth.id; /* a chat with yourself is "saved messages" */
  if (!self && await blockedBetween(env, auth.id, other.id)) fail(403, "blocked");
  const key = [auth.id, other.id].sort().join("|"), now = Date.now();
  let chat = await one(env, "SELECT id FROM chats WHERE dm_key = ?1", key);
  if (!chat) {
    if (!self && other.dm_policy !== "everyone") {
      const shared = other.dm_policy === "shared" && await one(env,
        `SELECT 1 AS x FROM chats c JOIN chat_members a ON a.chat_id = c.id AND a.user_id = ?1 AND a.role <> 'banned'
         JOIN chat_members b ON b.chat_id = c.id AND b.user_id = ?2 AND b.role <> 'banned' WHERE c.kind = 'group' LIMIT 1`, auth.id, other.id);
      if (!shared) fail(403, "dm_closed");
    }
    await run(env, "INSERT OR IGNORE INTO chats (id, kind, dm_key, created_at) VALUES (?1, 'dm', ?2, ?3)", randomId(), key, now);
    chat = await one(env, "SELECT id FROM chats WHERE dm_key = ?1", key);
  }
  await run(env, "INSERT OR IGNORE INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?1, ?2, 'member', ?4), (?1, ?3, 'member', ?4)",
    chat.id, auth.id, other.id, now);
  return { chatId: chat.id };
}, true);

route("POST", "/chat/groups", async ({ env, auth, body }) => {
  const title = text(body.title, 40, "invalid_title");
  if (body.kind !== "group" && body.kind !== "channel") fail(400, "invalid_input");
  await throttle(env, "grp:" + auth.id, 5, HOUR);
  const id = randomId(), now = Date.now();
  await db(env).batch([
    db(env).prepare("INSERT INTO chats (id, kind, title, invite_code, created_at) VALUES (?1, ?2, ?3, ?4, ?5)").bind(id, body.kind, title, randomCode(10), now),
    db(env).prepare("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?1, ?2, 'owner', ?3)").bind(id, auth.id, now)
  ]);
  return { status: 201, chatId: id };
}, true);

route("POST", "/chat/join", async ({ env, auth, body }) => {
  const code = str(body.code, 40, "bad_code").toUpperCase().replace(/[^A-Z0-9]/g, "");
  await throttle(env, "join:" + auth.id, 20, HOUR);
  const chat = await one(env, "SELECT id, (SELECT COUNT(*) FROM chat_members WHERE chat_id = chats.id AND role <> 'banned') AS n FROM chats WHERE invite_code = ?1", code);
  if (!chat) fail(404, "bad_code");
  const old = await one(env, "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2", chat.id, auth.id);
  if (old && old.role === "banned") fail(403, "banned");
  if (!old) {
    if (chat.n >= MAX_GROUP) fail(409, "group_full");
    await run(env, "INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?1, ?2, 'member', ?3)", chat.id, auth.id, Date.now());
  }
  return { chatId: chat.id };
}, true);

route("GET", "/chat/:id/info", async ({ env, auth, params }) => {
  const chat = await member(env, params.id, auth.id);
  const manager = chat.role === "owner" || chat.role === "admin";
  /* a channel's subscriber list is visible to its managers only */
  const members = chat.kind === "channel" && !manager ? [] : await all(env,
    `SELECT u.id, u.username, p.display_name AS displayName, p.avatar, p.bio, m.role,
       CASE WHEN p.hide_online = 1 OR (SELECT hide_online FROM user_profiles WHERE user_id = ?2) = 1 THEN 0 ELSE p.last_seen END AS lastSeen
     FROM chat_members m JOIN users u ON u.id = m.user_id JOIN user_profiles p ON p.user_id = u.id
     WHERE m.chat_id = ?1 AND m.role <> 'banned' ORDER BY m.joined_at LIMIT 200`, chat.id, auth.id);
  return { id: chat.id, kind: chat.kind, title: chat.title, about: chat.about, role: chat.role, inviteCode: manager ? chat.invite_code : null,
    photo: chat.photo, ttl: chat.ttl, slow: chat.slow, noMedia: !!chat.no_media, members };
}, true);

route("POST", "/chat/:id/leave", async ({ env, auth, params }) => {
  const chat = await member(env, params.id, auth.id);
  if (chat.kind === "dm") fail(400, "invalid_input");
  if (chat.role === "owner") await run(env, "DELETE FROM chats WHERE id = ?1", chat.id); /* the owner leaving closes it */
  else await run(env, "DELETE FROM chat_members WHERE chat_id = ?1 AND user_id = ?2", chat.id, auth.id);
  return { ok: true };
}, true);

route("POST", "/chat/:id/members", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  const target = await one(env, "SELECT role FROM chat_members WHERE chat_id = ?1 AND user_id = ?2", chat.id, str(body.userId, 40, "invalid_input"));
  if (!target || chat.kind === "dm") fail(404, "not_found");
  const rank = { banned: 0, member: 1, admin: 2, owner: 3 };
  if (!["admin", "member", "banned"].includes(body.role)) fail(400, "invalid_input");
  if (rank[chat.role] < 2 || rank[target.role] >= rank[chat.role] || (body.role === "admin" && chat.role !== "owner")) fail(403, "forbidden");
  await run(env, "UPDATE chat_members SET role = ?1 WHERE chat_id = ?2 AND user_id = ?3", body.role, chat.id, body.userId);
  return { ok: true };
}, true);

/* since=0: newest 60. since=rev: everything changed after it. before=id: older history. */
/* POST so the URL stays the same while polling and the browser can reuse its CORS preflight */
route("POST", "/chat/:id/sync", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  await deliverDue(env, auth.id);
  await purgeExpired(env, "chat_id = ?1", chat.id);
  const since = Number(body.since) || 0, before = Number(body.before) || 0, floor = chat.cleared_id;
  let rows;
  if (since) rows = await all(env, `${MESSAGE_SELECT} WHERE m.chat_id = ?1 AND m.rev > ?2 AND m.id > ?3 ORDER BY m.rev LIMIT 100`, chat.id, since, floor);
  else if (before) rows = (await all(env, `${MESSAGE_SELECT} WHERE m.chat_id = ?1 AND m.id < ?2 AND m.id > ?3 ORDER BY m.id DESC LIMIT 60`, chat.id, before, floor)).reverse();
  else rows = (await all(env, `${MESSAGE_SELECT} WHERE m.chat_id = ?1 AND m.id > ?2 ORDER BY m.id DESC LIMIT 60`, chat.id, floor)).reverse();
  /* read receipts and last seen are reciprocal: whoever hides theirs does not see others' */
  const mine = await one(env, "SELECT hide_online, hide_read FROM user_profiles WHERE user_id = ?1", auth.id);
  const read = mine.hide_read ? { id: 0 } : await one(env,
    "SELECT MAX(m.last_read_id) AS id FROM chat_members m JOIN user_profiles p ON p.user_id = m.user_id WHERE m.chat_id = ?1 AND m.user_id <> ?2 AND p.hide_read = 0", chat.id, auth.id);
  await seenNow(env, auth.id);
  const now = Date.now();
  const typing = chat.kind === "channel" ? [] : (await all(env,
    "SELECT p.display_name AS name FROM chat_members m JOIN user_profiles p ON p.user_id = m.user_id WHERE m.chat_id = ?1 AND m.user_id <> ?2 AND m.typing_at > ?3 LIMIT 3",
    chat.id, auth.id, now - 7000)).map(r => r.name);
  const pin = chat.pinned_message ? await one(env, "SELECT id, kind, substr(body, 1, 80) AS body FROM messages WHERE id = ?1 AND deleted_at IS NULL", chat.pinned_message) : null;
  const peer = chat.kind === "dm" ? await one(env, "SELECT CASE WHEN p.hide_online = 1 OR ?3 = 1 THEN 0 ELSE p.last_seen END AS seen FROM chat_members m JOIN user_profiles p ON p.user_id = m.user_id WHERE m.chat_id = ?1 AND m.user_id <> ?2", chat.id, auth.id, mine.hide_online) : null;
  return { messages: rows.map(r => messageView(r, auth.id)), peerRead: read.id || 0, typing, pinned: pin, peerSeen: peer ? peer.seen : 0 };
}, true);

route("POST", "/chat/:id/search", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  const q = text(body.q, 40).replace(/[\\%_]/g, "\\$&");
  await throttle(env, "search:" + auth.id, 30, MIN);
  await purgeExpired(env, "chat_id = ?1", chat.id);
  return { messages: (await all(env, `${MESSAGE_SELECT} WHERE m.chat_id = ?1 AND m.id > ?3 AND m.deleted_at IS NULL AND m.body LIKE ?2 ESCAPE '\\' ORDER BY m.id DESC LIMIT 30`, chat.id, `%${q}%`, chat.cleared_id)).map(r => messageView(r, auth.id)) };
}, true);

route("POST", "/chat/search", async ({ env, auth, body }) => {
  const q = text(body.q, 40).replace(/[\\%_]/g, "\\$&");
  await throttle(env, "search:" + auth.id, 30, MIN);
  await purgeExpired(env, MINE, auth.id);
  return { messages: await all(env,
    `SELECT x.id, x.chat_id AS chatId, p.display_name AS senderName, substr(x.body, 1, 120) AS body, x.created_at AS createdAt
     FROM chat_members m JOIN messages x ON x.chat_id = m.chat_id AND x.id > m.cleared_id JOIN user_profiles p ON p.user_id = x.sender_id
     WHERE m.user_id = ?1 AND m.role <> 'banned' AND x.deleted_at IS NULL AND x.body LIKE ?2 ESCAPE '\\' ORDER BY x.id DESC LIMIT 30`, auth.id, `%${q}%`) };
}, true);

route("POST", "/chat/:id/typing", async ({ env, auth, params }) => {
  const chat = await member(env, params.id, auth.id);
  await canPost(env, chat, auth.id);
  await run(env, "UPDATE chat_members SET typing_at = ?1 WHERE chat_id = ?2 AND user_id = ?3 AND typing_at < ?1 - 3000", Date.now(), chat.id, auth.id);
  return { ok: true };
}, true);

route("POST", "/chat/:id/prefs", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  const flag = v => (v === undefined ? null : v ? 1 : 0);
  await run(env, "UPDATE chat_members SET pinned = COALESCE(?1, pinned), muted = COALESCE(?2, muted), archived = COALESCE(?5, archived) WHERE chat_id = ?3 AND user_id = ?4",
    flag(body.pinned), flag(body.muted), chat.id, auth.id, flag(body.archived));
  return { ok: true };
}, true);

const canManage = chat => chat.role === "owner" || chat.role === "admin";

route("POST", "/chat/:id/pin", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  if (chat.kind !== "dm" && !canManage(chat)) fail(403, "forbidden");
  let id = null;
  if (body.messageId) {
    const target = await one(env, "SELECT id FROM messages WHERE id = ?1 AND chat_id = ?2 AND deleted_at IS NULL", Number(body.messageId) || 0, chat.id);
    if (!target) fail(404, "not_found");
    id = target.id;
  }
  await run(env, "UPDATE chats SET pinned_message = ?1 WHERE id = ?2", id, chat.id);
  return { ok: true };
}, true);

route("POST", "/chat/:id/about", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  if (chat.kind === "dm" || !canManage(chat)) fail(403, "forbidden");
  await run(env, "UPDATE chats SET title = ?1, about = ?2 WHERE id = ?3",
    text(body.title, 40, "invalid_title"), body.about ? text(body.about, 200) : "", chat.id);
  return { ok: true };
}, true);

function pollMeta(poll) {
  const options = list(poll.options, 8).map(o => text(o, 80));
  if (options.length < 2) fail(400, "invalid_input");
  const meta = { options };
  if (poll.anon) meta.anon = 1;
  if (poll.quiz !== undefined && poll.quiz !== null) {
    meta.quiz = int(poll.quiz, 0, options.length - 1);
    if (poll.explain) meta.explain = text(poll.explain, 200);
  } else if (poll.multi) meta.multi = 1;
  return meta;
}
function diceRoll(sides) {
  if (sides !== 6 && sides !== 2) fail(400, "invalid_input");
  let byte;
  do { byte = crypto.getRandomValues(new Uint8Array(1))[0]; } while (byte >= 252);
  return { dice: (byte % sides) + 1, sides };
}
async function replyTarget(env, chat, value) {
  if (!value) return null;
  const target = await one(env, "SELECT id FROM messages WHERE id = ?1 AND chat_id = ?2", Number(value) || 0, chat.id);
  return target ? target.id : null;
}

route("POST", "/chat/:id/messages", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  await canPost(env, chat, auth.id);
  const clientId = str(body.clientId, 40, "invalid_input");
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(clientId)) fail(400, "invalid_input");
  const done = await one(env, "SELECT id FROM messages WHERE sender_id = ?1 AND client_id = ?2", auth.id, clientId);
  if (done) return { id: done.id }; /* a retry after a dropped connection */
  await slowMode(env, chat, auth.id);
  await throttle(env, "msg:" + auth.id, 30, MIN);
  let kind = "text", fileId = null, content = "", meta = null;
  if (body.poll) {
    if (chat.kind === "dm") fail(400, "invalid_input");
    content = text(body.poll.question, 200);
    meta = pollMeta(body.poll);
  } else if (body.dice) {
    meta = diceRoll(body.dice); /* rolled here, so nobody can choose the result */
    content = meta.sides === 6 ? "🎲" : "🪙";
  } else if (body.fileId) {
    mediaAllowed(chat);
    const file = await one(env,
      `SELECT id, mime, size, (SELECT COALESCE(SUM(size), 0) FROM file_chunks WHERE file_id = files.id) AS have,
         EXISTS (SELECT 1 FROM messages WHERE file_id = files.id) AS used
       FROM files WHERE id = ?1 AND owner_id = ?2 AND chat_id = ?3`, str(body.fileId, 40, "invalid_input"), auth.id, chat.id);
    if (!file || file.used || file.have !== file.size) fail(400, "invalid_file");
    fileId = file.id;
    kind = /^image\/(png|jpeg|webp|gif)$/.test(file.mime) ? "image" : /^audio\//.test(file.mime) ? "voice" : "file";
    if (body.round && /^video\//.test(file.mime)) meta = { round: 1 };
    if (body.text) content = text(body.text, 1000);
  } else content = text(body.text, 4000);
  const row = await insertMessage(env, chat, auth.id, { kind, body: content, fileId, clientId, meta: meta && JSON.stringify(meta),
    replyTo: await replyTarget(env, chat, body.replyTo), forwarded: body.forwarded });
  await run(env, "UPDATE chat_members SET typing_at = 0 WHERE chat_id = ?1 AND user_id = ?2 AND typing_at > 0", chat.id, auth.id);
  return { status: 201, id: row.id };
}, true);

/* forwarding copies the file inside the database, so the new chat never depends on the old one */
route("POST", "/chat/messages/:id/forward", async ({ env, auth, params, body }) => {
  const { row, chat: from } = await ownMessage(env, params.id, auth.id);
  await purgeExpired(env, "chat_id = ?1", from.id);
  const source = await one(env, "SELECT m.*, p.display_name AS name FROM messages m JOIN user_profiles p ON p.user_id = m.sender_id WHERE m.id = ?1 AND m.deleted_at IS NULL AND m.id > ?2", row.id, from.cleared_id);
  if (!source) fail(404, "not_found");
  const targets = [...new Set(list(body.chatIds, 5))];
  if (!targets.length) fail(400, "invalid_input");
  const meta = source.meta && JSON.parse(source.meta);
  let sent = 0;
  for (const id of targets) {
    const chat = await member(env, id, auth.id);
    await canPost(env, chat, auth.id);
    await slowMode(env, chat, auth.id);
    if (meta && meta.options && chat.kind === "dm") fail(400, "invalid_input");
    await throttle(env, "msg:" + auth.id, 30, MIN);
    let fileId = null;
    if (source.file_id) {
      mediaAllowed(chat);
      const used = await one(env, "SELECT COALESCE(SUM(size), 0) AS n, (SELECT size FROM files WHERE id = ?2) AS size FROM files WHERE owner_id = ?1", auth.id, source.file_id);
      if (used.n + used.size > USER_QUOTA) fail(413, "quota_exceeded");
      fileId = randomId();
      await db(env).batch([
        db(env).prepare("INSERT INTO files (id, owner_id, chat_id, name, mime, size, created_at) SELECT ?1, ?2, ?3, name, mime, size, ?4 FROM files WHERE id = ?5").bind(fileId, auth.id, chat.id, Date.now(), source.file_id),
        db(env).prepare("INSERT INTO file_chunks (file_id, idx, size, data) SELECT ?1, idx, size, data FROM file_chunks WHERE file_id = ?2").bind(fileId, source.file_id)
      ]);
    }
    const own = source.sender_id === auth.id && !source.forwarded;
    await insertMessage(env, chat, auth.id, { kind: source.kind, body: source.body, fileId, meta: source.meta, clientId: randomId(),
      forwarded: !own, fwdName: own || body.hideName ? null : source.fwd_name || source.name });
    sent++;
  }
  return { status: 201, sent };
}, true);

route("GET", "/chat/messages/:id/seen", async ({ env, auth, params }) => {
  const { row, chat } = await ownMessage(env, params.id, auth.id);
  if (row.sender_id !== auth.id || chat.kind === "channel") fail(403, "forbidden");
  const mine = await one(env, "SELECT hide_read FROM user_profiles WHERE user_id = ?1", auth.id);
  if (mine.hide_read) return { hidden: true, readers: [] };
  return { readers: await all(env,
    `SELECT p.display_name AS displayName, p.avatar FROM chat_members m JOIN user_profiles p ON p.user_id = m.user_id
     WHERE m.chat_id = ?1 AND m.user_id <> ?2 AND m.role <> 'banned' AND m.last_read_id >= ?3 AND p.hide_read = 0 LIMIT 200`, chat.id, auth.id, row.id) };
}, true);

route("POST", "/chat/:id/schedule", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  await canPost(env, chat, auth.id);
  /* otherwise queued messages would walk around slow mode */
  if (chat.kind === "group" && chat.role === "member" && chat.slow) fail(403, "slow_no_schedule");
  await throttle(env, "sched:" + auth.id, 30, HOUR);
  const now = Date.now(), at = int(body.at, now + 30_000, now + 60 * DAY, "invalid_time");
  const content = text(body.text, 4000);
  const n = await one(env, "SELECT COUNT(*) AS n FROM scheduled WHERE sender_id = ?1", auth.id);
  if (n.n >= MAX_SCHEDULED) fail(409, "schedule_full");
  const id = randomId();
  await run(env, "INSERT INTO scheduled (id, chat_id, sender_id, body, reply_to, send_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
    id, chat.id, auth.id, content, await replyTarget(env, chat, body.replyTo), at);
  return { status: 201, id };
}, true);

route("GET", "/chat/:id/scheduled", async ({ env, auth, params }) => {
  const chat = await member(env, params.id, auth.id);
  return { items: await all(env, "SELECT id, body, send_at AS sendAt FROM scheduled WHERE chat_id = ?1 AND sender_id = ?2 ORDER BY send_at", chat.id, auth.id) };
}, true);

route("DELETE", "/chat/scheduled/:id", async ({ env, auth, params }) => {
  const row = await one(env, "DELETE FROM scheduled WHERE id = ?1 AND sender_id = ?2 RETURNING id", params.id, auth.id);
  if (!row) fail(404, "not_found");
  return { ok: true };
}, true);

/* clears the history for this person only; others keep their copy */
route("POST", "/chat/:id/clear", async ({ env, auth, params }) => {
  const chat = await member(env, params.id, auth.id);
  await run(env, "UPDATE chat_members SET cleared_id = (SELECT COALESCE(MAX(id), 0) FROM messages WHERE chat_id = ?1) WHERE chat_id = ?1 AND user_id = ?2", chat.id, auth.id);
  return { ok: true };
}, true);

route("POST", "/chat/:id/settings", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  if (chat.kind !== "dm" && !canManage(chat)) fail(403, "forbidden");
  const sets = [], args = [];
  const add = (column, value) => { args.push(value); sets.push(`${column} = ?${args.length}`); };
  if (body.ttl !== undefined) { if (!TTLS.includes(body.ttl)) fail(400, "invalid_input"); add("ttl", body.ttl); }
  if (chat.kind !== "dm") {
    if (body.slow !== undefined) { if (!SLOWS.includes(body.slow)) fail(400, "invalid_input"); add("slow", body.slow); }
    if (body.noMedia !== undefined) add("no_media", body.noMedia ? 1 : 0);
    if (body.photo !== undefined) {
      if (body.photo !== null && !(typeof body.photo === "string" && body.photo.length <= MAX_AVATAR && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(body.photo))) fail(400, "invalid_avatar");
      add("photo", body.photo);
    }
  }
  if (!sets.length) fail(400, "invalid_input");
  args.push(chat.id);
  await run(env, `UPDATE chats SET ${sets.join(", ")} WHERE id = ?${args.length}`, ...args);
  return { ok: true };
}, true);

route("POST", "/chat/:id/invite", async ({ env, auth, params }) => {
  const chat = await member(env, params.id, auth.id);
  if (chat.kind === "dm" || !canManage(chat)) fail(403, "forbidden");
  const code = randomCode(10); /* the old code and links stop working */
  await run(env, "UPDATE chats SET invite_code = ?1 WHERE id = ?2", code, chat.id);
  return { inviteCode: code };
}, true);

route("POST", "/chat/:id/read", async ({ env, auth, params, body }) => {
  const chat = await member(env, params.id, auth.id);
  await run(env, "UPDATE chat_members SET last_read_id = MAX(last_read_id, ?1) WHERE chat_id = ?2 AND user_id = ?3",
    int(body.id, 0, Number.MAX_SAFE_INTEGER), chat.id, auth.id);
  return { ok: true };
}, true);

route("PATCH", "/chat/messages/:id", async ({ env, auth, params, body }) => {
  const { row, chat } = await ownMessage(env, params.id, auth.id);
  if (row.sender_id !== auth.id || row.deleted_at || row.meta) fail(403, "forbidden"); /* a poll cannot change under its voters */
  await canPost(env, chat, auth.id);
  await run(env, `UPDATE messages SET body = ?1, edited_at = ?2, rev = ${NEXT_REV} WHERE id = ?3`, text(body.text, 4000), Date.now(), row.id);
  return { ok: true };
}, true);

route("DELETE", "/chat/messages/:id", async ({ env, auth, params }) => {
  const { row, chat } = await ownMessage(env, params.id, auth.id);
  const manager = chat.kind !== "dm" && (chat.role === "owner" || chat.role === "admin");
  if (row.sender_id !== auth.id && !manager) fail(403, "forbidden");
  await db(env).batch([
    db(env).prepare(`UPDATE messages SET body = '', deleted_at = ?1, rev = ${NEXT_REV} WHERE id = ?2`).bind(Date.now(), row.id),
    db(env).prepare("DELETE FROM files WHERE id = ?1").bind(row.file_id),
    db(env).prepare("DELETE FROM reactions WHERE message_id = ?1").bind(row.id),
    db(env).prepare("DELETE FROM poll_votes WHERE message_id = ?1").bind(row.id)
  ]);
  return { ok: true };
}, true);

route("POST", "/chat/messages/:id/reaction", async ({ env, auth, params, body }) => {
  const { row } = await ownMessage(env, params.id, auth.id);
  if (row.deleted_at) fail(403, "forbidden");
  await throttle(env, "react:" + auth.id, 60, MIN);
  if (body.emoji === null) await run(env, "DELETE FROM reactions WHERE message_id = ?1 AND user_id = ?2", row.id, auth.id);
  else {
    if (!EMOJI.has(body.emoji)) fail(400, "invalid_input");
    await run(env, "INSERT INTO reactions (message_id, user_id, emoji) VALUES (?1, ?2, ?3) ON CONFLICT(message_id, user_id) DO UPDATE SET emoji = excluded.emoji",
      row.id, auth.id, body.emoji);
  }
  await touch(env, row.id);
  return { ok: true };
}, true);

route("POST", "/chat/messages/:id/vote", async ({ env, auth, params, body }) => {
  const { row } = await ownMessage(env, params.id, auth.id);
  const meta = row.meta && JSON.parse(row.meta);
  if (row.deleted_at || !meta || !meta.options) fail(403, "forbidden");
  await throttle(env, "vote:" + auth.id, 60, MIN);
  if (meta.quiz !== undefined && await one(env, "SELECT 1 AS x FROM poll_votes WHERE message_id = ?1 AND user_id = ?2", row.id, auth.id)) fail(403, "quiz_done");
  const clear = body.choice === null || (meta.multi && Array.isArray(body.choices) && !body.choices.length);
  if (clear) await run(env, "DELETE FROM poll_votes WHERE message_id = ?1 AND user_id = ?2", row.id, auth.id);
  else {
    const last = meta.options.length - 1;
    /* a multiple-answer poll stores one bit per chosen option */
    const choice = meta.multi ? list(body.choices, meta.options.length).reduce((bits, c) => bits | 1 << int(c, 0, last), 0) : int(body.choice, 0, last);
    await run(env, "INSERT INTO poll_votes (message_id, user_id, choice) VALUES (?1, ?2, ?3) ON CONFLICT(message_id, user_id) DO UPDATE SET choice = excluded.choice", row.id, auth.id, choice);
  }
  await touch(env, row.id);
  return { ok: true };
}, true);

route("POST", "/chat/block", async ({ env, auth, body }) => {
  const id = str(body.userId, 40, "invalid_input");
  if (body.blocked === false) await run(env, "DELETE FROM blocks WHERE user_id = ?1 AND blocked_id = ?2", auth.id, id);
  else if (id !== auth.id) await run(env, "INSERT OR IGNORE INTO blocks (user_id, blocked_id) SELECT ?1, id FROM users WHERE id = ?2", auth.id, id);
  return { ok: true };
}, true);

route("POST", "/chat/report", async ({ env, auth, body }) => {
  const { row } = await ownMessage(env, body.messageId, auth.id);
  await throttle(env, "report:" + auth.id, 10, HOUR);
  await run(env, "INSERT INTO reports (reporter_id, reported_id, message_id, message_copy, reason, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
    auth.id, row.sender_id, row.id, row.body || row.kind, text(body.reason, 300), Date.now());
  return { ok: true };
}, true);

/* ---------- admin: reports ---------- */
const adminOnly = auth => { if (auth.role !== "admin") fail(403, "forbidden"); };

route("GET", "/admin/reports", async ({ env, auth }) => {
  adminOnly(auth);
  const reports = await all(env,
    `SELECT r.id, r.message_copy AS message, r.reason, r.created_at AS createdAt,
       a.username AS reporter, b.id AS reportedId, b.username AS reported, b.status AS reportedStatus
     FROM reports r LEFT JOIN users a ON a.id = r.reporter_id LEFT JOIN users b ON b.id = r.reported_id
     ORDER BY r.id DESC LIMIT 100`);
  return { reports };
}, true);

route("DELETE", "/admin/reports/:id", async ({ env, auth, params, ipHash }) => {
  adminOnly(auth);
  const done = await run(env, "DELETE FROM reports WHERE id = ?1", int(Number(params.id), 1, Number.MAX_SAFE_INTEGER));
  if (!done.meta.changes) fail(404, "not_found");
  await audit(env, auth.id, "admin_report_closed", ipHash);
  return { ok: true };
}, true);

/* only disables or re-enables ordinary accounts; roles can never be changed here */
route("POST", "/admin/users/:id/status", async ({ env, auth, params, body, ipHash }) => {
  adminOnly(auth);
  if (typeof body.disabled !== "boolean") fail(400, "invalid_input");
  const id = str(params.id, 40, "invalid_input");
  const done = await run(env, "UPDATE users SET status = ?1, updated_at = ?2 WHERE id = ?3 AND role != 'admin'", body.disabled ? "disabled" : "active", Date.now(), id);
  if (!done.meta.changes) fail(404, "not_found");
  if (body.disabled) await run(env, "DELETE FROM user_sessions WHERE user_id = ?1", id);
  await audit(env, auth.id, (body.disabled ? "admin_disabled:" : "admin_enabled:") + id, ipHash);
  return { ok: true };
}, true);

/* ---------- files ---------- */
const VISIBLE_STORY = `s.expires_at > ?2 AND (s.user_id = ?1 OR (
  EXISTS (SELECT 1 FROM chats c JOIN chat_members a ON a.chat_id = c.id AND a.user_id = ?1
          JOIN chat_members b ON b.chat_id = c.id AND b.user_id = s.user_id WHERE c.kind = 'dm'
          AND EXISTS (SELECT 1 FROM messages x WHERE x.chat_id = c.id AND x.sender_id = s.user_id))
  AND NOT EXISTS (SELECT 1 FROM blocks k WHERE (k.user_id = ?1 AND k.blocked_id = s.user_id) OR (k.user_id = s.user_id AND k.blocked_id = ?1))))`;

async function readableFile(env, id, userId) {
  const file = await one(env, "SELECT * FROM files WHERE id = ?1", str(id, 40, "not_found"));
  if (!file) fail(404, "not_found");
  if (file.owner_id === userId) return file;
  if (file.chat_id) await member(env, file.chat_id, userId);
  else if (!await one(env, `SELECT 1 AS x FROM stories s WHERE s.file_id = ?3 AND ${VISIBLE_STORY}`, userId, Date.now(), file.id)) fail(404, "not_found");
  return file;
}

route("POST", "/files", async ({ env, auth, body }) => {
  const size = int(body.size, 1, MAX_FILE, "file_too_large");
  const name = text(body.name, 120, "invalid_file").replace(/[\\/]/g, "_");
  const mime = str(body.mime, 100, "invalid_file");
  let chat = null;
  if (body.chatId) { chat = await member(env, body.chatId, auth.id); await canPost(env, chat, auth.id); }
  else if (!/^image\/(png|jpeg|webp)$/.test(mime)) fail(400, "invalid_file"); /* stories take pictures only */
  await throttle(env, "file:" + auth.id, 30, HOUR);
  const now = Date.now();
  await run(env, "DELETE FROM files WHERE id IN (SELECT file_id FROM stories WHERE user_id = ?1 AND expires_at <= ?2)", auth.id, now);
  const used = await one(env, "SELECT COALESCE(SUM(size), 0) AS n FROM files WHERE owner_id = ?1", auth.id);
  if (used.n + size > USER_QUOTA) fail(413, "quota_exceeded");
  const id = randomId();
  await run(env, "INSERT INTO files (id, owner_id, chat_id, name, mime, size, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
    id, auth.id, chat && chat.id, name, mime, size, now);
  return { status: 201, fileId: id, chunkSize: CHUNK };
}, true);

route("PUT", "/files/:id/chunks/:n", async ({ env, auth, params, bytes }) => {
  const file = await one(env, "SELECT size FROM files WHERE id = ?1 AND owner_id = ?2", params.id, auth.id);
  const n = Number(params.n);
  if (!file || !Number.isInteger(n) || n < 0 || n * CHUNK >= file.size) fail(404, "not_found");
  if (bytes.byteLength !== Math.min(CHUNK, file.size - n * CHUNK)) fail(400, "invalid_file");
  /* chunks are written once, so a file cannot be changed after it was sent */
  await run(env, "INSERT OR IGNORE INTO file_chunks (file_id, idx, size, data) VALUES (?1, ?2, ?3, ?4)", params.id, n, bytes.byteLength, bytes);
  return { ok: true };
}, true, { binary: true });

route("GET", "/files/:id/chunks/:n", async ({ env, auth, params }) => {
  await readableFile(env, params.id, auth.id);
  const chunk = await one(env, "SELECT data FROM file_chunks WHERE file_id = ?1 AND idx = ?2", params.id, Number(params.n) || 0);
  if (!chunk) fail(404, "not_found");
  return { raw: new Uint8Array(chunk.data) };
}, true);

/* ---------- stories: visible to people who have written to you in a direct chat ---------- */
route("GET", "/stories", async ({ env, auth }) => ({
  items: await all(env,
    `SELECT s.id, s.user_id AS userId, p.display_name AS name, p.avatar, s.file_id AS fileId, f.size AS fileSize, f.mime AS fileMime,
       s.body, s.created_at AS createdAt,
       EXISTS (SELECT 1 FROM story_views v WHERE v.story_id = s.id AND v.user_id = ?1) AS seen,
       CASE WHEN s.user_id = ?1 THEN (SELECT COUNT(*) FROM story_views v WHERE v.story_id = s.id AND v.user_id <> ?1) END AS views
     FROM stories s JOIN user_profiles p ON p.user_id = s.user_id LEFT JOIN files f ON f.id = s.file_id
     WHERE ${VISIBLE_STORY} ORDER BY s.created_at LIMIT 200`, auth.id, Date.now())
}), true);

route("POST", "/stories", async ({ env, auth, body }) => {
  await throttle(env, "story:" + auth.id, 10, HOUR);
  let fileId = null;
  if (body.fileId) {
    const file = await one(env, "SELECT id, size, (SELECT COALESCE(SUM(size), 0) FROM file_chunks WHERE file_id = files.id) AS have FROM files WHERE id = ?1 AND owner_id = ?2 AND chat_id IS NULL",
      str(body.fileId, 40, "invalid_file"), auth.id);
    if (!file || file.have !== file.size) fail(400, "invalid_file");
    fileId = file.id;
  }
  const content = body.text ? text(body.text, 300) : "";
  if (!fileId && !content) fail(400, "invalid_input");
  const now = Date.now();
  await run(env, "INSERT INTO stories (id, user_id, file_id, body, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
    randomId(), auth.id, fileId, content, now, now + STORY_TTL);
  return { status: 201, ok: true };
}, true);

route("POST", "/stories/:id/view", async ({ env, auth, params }) => {
  await run(env, `INSERT OR IGNORE INTO story_views (story_id, user_id) SELECT s.id, ?1 FROM stories s WHERE s.id = ?3 AND ${VISIBLE_STORY}`,
    auth.id, Date.now(), params.id);
  return { ok: true };
}, true);

route("GET", "/stories/:id/views", async ({ env, auth, params }) => {
  if (!await one(env, "SELECT 1 AS x FROM stories WHERE id = ?1 AND user_id = ?2", params.id, auth.id)) fail(404, "not_found");
  return { viewers: await all(env, "SELECT p.display_name AS displayName, p.avatar FROM story_views v JOIN user_profiles p ON p.user_id = v.user_id WHERE v.story_id = ?1 AND v.user_id <> ?2 LIMIT 200", params.id, auth.id) };
}, true);

route("DELETE", "/stories/:id", async ({ env, auth, params }) => {
  const story = await one(env, "SELECT file_id FROM stories WHERE id = ?1 AND user_id = ?2", params.id, auth.id);
  if (!story) fail(404, "not_found");
  await db(env).batch([
    db(env).prepare("DELETE FROM stories WHERE id = ?1").bind(params.id),
    db(env).prepare("DELETE FROM files WHERE id = ?1").bind(story.file_id)
  ]);
  return { ok: true };
}, true);

/* ---------- entry ---------- */
function corsHeaders(origin) {
  return origin ? {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Max-Age": "7200"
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
    let body = {}, bytes = null;
    const auth = found.auth ? await requireAuth(env, req) : null;
    if (found.binary) {
      if (!origin) fail(403, "forbidden_origin");
      if (+req.headers.get("Content-Length") > CHUNK) fail(413, "too_large");
      bytes = await req.arrayBuffer();
      if (bytes.byteLength > CHUNK) fail(413, "too_large");
    } else if (req.method === "POST" || req.method === "PATCH") {
      if (!origin) fail(403, "forbidden_origin");
      if (+req.headers.get("Content-Length") > MAX_BODY) fail(413, "too_large");
      const raw = await req.text();
      if (raw.length > MAX_BODY) fail(413, "too_large");
      try { body = raw ? JSON.parse(raw) : {}; } catch { fail(400, "invalid_input"); }
      if (!body || typeof body !== "object" || Array.isArray(body)) fail(400, "invalid_input");
    }
    /* the raw IP is never stored: rate-limit keys and audit rows use its keyed hash */
    const { status = 200, ...data } = await found.handler({ env, req, body, bytes, params, auth, ip: ipHash, ipHash, ctx: ctx || { waitUntil: p => p } });
    if (data.raw) {
      return new Response(data.raw, { headers: {
        "Content-Type": "application/octet-stream", "Content-Disposition": "attachment", "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store", "Vary": "Origin", ...corsHeaders(origin)
      } });
    }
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

/* optional Cron Trigger: sends due scheduled messages and removes expired ones even when nobody is online */
export async function scheduled(_event, env) {
  await deliverDue(env, null);
  await purgeExpired(env, "?1 IS NULL", null);
}

export default { fetch: handle, scheduled };
