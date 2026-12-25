/* تبدیل یک حساب موجود به مدیر اصلی. هیچ چیزی به اینترنت نمی‌فرستد؛ فقط SQL و کلید دومرحله‌ای چاپ می‌کند.
   اجرا:  PEPPER="همان Secret ورکر" node scripts/make-admin.mjs نام_کاربری */
import { createHmac, randomBytes } from "node:crypto";

const name = (process.argv[2] || "").toLowerCase(), pepper = process.env.PEPPER || "";
if (!/^[a-z][a-z0-9_]{2,23}$/.test(name) || pepper.length < 32) {
  console.error('Usage: PEPPER="<worker secret, 32+ chars>" node scripts/make-admin.mjs <username>');
  process.exit(1);
}
const nonce = randomBytes(16).toString("base64url");
const secret = createHmac("sha256", pepper).update("totp|" + nonce).digest().subarray(0, 20);
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const base32 = [...secret].map(b => b.toString(2).padStart(8, "0")).join("").match(/.{5}/g).map(x => alphabet[parseInt(x, 2)]).join("");
const id = `(SELECT id FROM users WHERE username = '${name}')`;

console.log(`
1) در Cloudflare → D1 → tia-accounts → Console اجرا کن:

UPDATE users SET role = 'admin', totp_nonce = '${nonce}', totp_last_step = 0 WHERE username = '${name}';
DELETE FROM user_recovery WHERE user_id = ${id};
DELETE FROM user_sessions WHERE user_id = ${id};
INSERT INTO admin_audit_logs (actor_user_id, action, created_at) VALUES (${id}, 'admin_created', ${Date.now()});

2) این کلید را در برنامهٔ احراز هویت (Google Authenticator یا Aegis) دستی وارد کن (نوع: زمان‌محور):

${base32}
`);
