/* آزمون سرتاسری حساب کاربری در مرورگر. بدون Cloudflare: همان کد Worker روی Node با SQLite اجرا می‌شود.
   برای آزمودن روی wrangler dev: API_URL=http://127.0.0.1:8787 SITE_PORT=8080 */
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const SITE_PORT = +process.env.SITE_PORT || 4391;
const SITE = `http://127.0.0.1:${SITE_PORT}/`;
const SHOTS = process.env.SHOTS;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };

async function main() {
  const site = http.createServer((req, res) => {
    let file = path.join(ROOT, path.normalize(decodeURIComponent(new URL(req.url, SITE).pathname)));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  }).listen(SITE_PORT, "127.0.0.1");

  let apiUrl = process.env.API_URL, api;
  if (!apiUrl) {
    const { handle } = await import("../worker/tia-accounts/src/index.js");
    const { createD1 } = await import("../worker/tia-accounts/test/d1.mjs");
    const env = { DB: createD1(), PEPPER: "ui-test-pepper-0123456789-0123456789", ALLOWED_ORIGINS: SITE.slice(0, -1) };
    api = http.createServer(async (req, res) => {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const out = await handle(new Request("http://api" + req.url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), env);
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(Buffer.from(await out.arrayBuffer()));
    }).listen(0, "127.0.0.1");
    await new Promise(r => api.once("listening", r));
    apiUrl = "http://127.0.0.1:" + api.address().port;
  }

  const browser = await chromium.launch();
  const errors = [];
  async function device(enabled = true, viewport = { width: 1366, height: 800 }) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block" });
    if (enabled) await context.route("**/assets/account/config.js", r => r.fulfill({ contentType: "text/javascript", body: `window.TIA_ACCOUNT_CONFIG={apiUrl:${JSON.stringify(apiUrl)}};` }));
    await context.route(u => u.hostname !== "127.0.0.1", r => r.abort());
    const page = await context.newPage();
    page.on("pageerror", e => errors.push(page.url() + " " + e.message));
    page.on("console", m => { if (m.type() === "error" && /Content Security Policy/.test(m.text())) errors.push(page.url() + " " + m.text()); });
    page.on("dialog", d => d.accept());
    return page;
  }
  const step = name => console.log("ok   " + name);
  const stored = (page, key) => page.evaluate(k => localStorage.getItem(k), key);
  const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + ".png"), fullPage: false }); };
  const noOverflow = async (page, label) => {
    const [sw, w] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    assert.ok(sw <= w + 2, `${label}: horizontal overflow ${sw} > ${w}`);
  };
  async function register(page, name) {
    await page.goto(SITE + "account/register.html");
    await page.fill("[name=username]", name);
    await page.fill("[name=password]", "correct horse 42");
    await page.fill("[name=again]", "correct horse 42");
    await page.click("button[type=submit]");
    await page.waitForSelector(".codes code", { timeout: 30000 });
    const codes = await page.locator(".codes code").allTextContents();
    await page.check("text=کدها را جای امنی ذخیره کردم.");
    await page.click("text=ادامه");
    return codes;
  }
  async function login(page, name, password = "correct horse 42") {
    await page.goto(SITE + "account/login.html");
    await page.fill("[name=username]", name);
    await page.fill("[name=password]", password);
    await page.click("button[type=submit]");
  }

  try {
    /* 1. بدون تنظیم نشانی API هیچ چیز تغییر نمی‌کند */
    const off = await device(false);
    await off.goto(SITE); await off.waitForTimeout(1500);
    assert.equal(await off.locator(".acct").count(), 0);
    await off.goto(SITE + "account/login.html");
    await off.waitForSelector("text=هنوز راه‌اندازی نشده");
    step("disabled by default: no account UI");

    /* 2. مهمان کار می‌کند، بعد حساب می‌سازد و انتقال را تأیید می‌کند */
    const one = await device();
    await one.goto(SITE); await one.waitForSelector(".acct >> text=ورود");
    await shot(one, "home-desktop-guest");
    await one.goto(SITE + "physics/ohm-law/");
    await one.click("#favBtn");
    const favs = await stored(one, "tia_favs");
    assert.ok(JSON.parse(favs).length === 1);
    await one.goto(SITE + "account/register.html");
    await one.fill("[name=username]", "sara"); await one.fill("[name=password]", "short"); await one.fill("[name=again]", "short");
    await one.click("button[type=submit]");
    await one.waitForSelector("text=دست‌کم ۱۰ نویسه باشد");
    const codes = await register(one, "sara");
    await one.waitForSelector("text=انتقال اطلاعات این دستگاه");
    assert.equal(await stored(one, "tia_favs"), favs, "nothing removed before consent");
    await one.click("text=بله، به حساب من منتقل کن");
    await one.waitForURL(/dashboard/); await one.waitForSelector("text=نشان‌شده‌ها");
    await one.waitForSelector(".list a[href='../physics/ohm-law/']");
    await shot(one, "dashboard-desktop");
    assert.equal(await stored(one, "tia_favs"), favs);
    const dump = await one.evaluate(() => JSON.stringify(localStorage));
    assert.ok(!/accessToken|correct horse/.test(dump), "no token or password in localStorage");
    step("register, password rules, consented migration, real dashboard, no token in localStorage");

    await one.goto(SITE); await one.click(".acct-user"); await one.waitForSelector(".acct-menu >> text=داشبورد من");
    await shot(one, "home-desktop-signed-in");
    step("header shows account menu");

    /* 3. دستگاه دوم */
    const two = await device(true, { width: 360, height: 740 });
    await login(two, "sara", "wrong password here");
    await two.waitForSelector("text=نام کاربری یا رمز عبور درست نیست");
    await login(two, "sara");
    await two.waitForURL(/dashboard/);
    await two.waitForSelector(".list a[href='../physics/ohm-law/']");
    await noOverflow(two, "dashboard"); await shot(two, "dashboard-mobile");
    assert.deepEqual(JSON.parse(await stored(two, "tia_favs")), JSON.parse(favs));
    for (const p of ["profile", "settings"]) {
      await two.goto(SITE + `account/${p}.html`); await two.waitForSelector(p === "settings" ? ".list li" : ".avatar");
      await noOverflow(two, p); await shot(two, p + "-mobile");
    }
    await two.goto(SITE); await two.waitForSelector(".acct-user"); await noOverflow(two, "home mobile"); await shot(two, "home-mobile");
    step("second device sees the same data; mobile has no overflow");

    /* نشان حذف‌شده روی یک دستگاه، روی دیگری هم حذف می‌شود */
    await two.goto(SITE + "physics/ohm-law/"); await two.click("#favBtn");
    await two.goto(SITE + "account/dashboard.html"); await two.waitForSelector("text=بخشی را نشان نکرده‌ای");
    await one.goto(SITE + "account/dashboard.html"); await one.waitForSelector("text=بخشی را نشان نکرده‌ای");
    assert.deepEqual(JSON.parse(await stored(one, "tia_favs")), []);
    step("bookmark removal syncs across devices");

    /* 4. توکن منقضی خودکار تمدید می‌شود */
    await one.evaluate(() => new Promise(done => {
      const open = indexedDB.open("tia-account");
      open.onsuccess = () => {
        const tx = open.result.transaction("kv", "readwrite"), s = tx.objectStore("kv"), get = s.get("session");
        get.onsuccess = () => s.put({ ...get.result, accessExpiresAt: 0, accessToken: "x".repeat(43) }, "session");
        tx.oncomplete = () => { open.result.close(); done(); };
      };
    }));
    await one.goto(SITE + "account/profile.html");
    await one.fill("[name=displayName]", "سارا"); await one.click("button[type=submit]");
    await one.waitForSelector("text=ذخیره شد.");
    step("expired access token is renewed with the device key; profile saved");

    /* 5. بستن نشست دستگاه دیگر */
    await one.goto(SITE + "account/settings.html"); await one.waitForSelector(".list li >> text=بستن");
    await one.click(".list li >> text=بستن");
    await one.waitForFunction(() => !document.querySelector(".list li button"));
    await two.goto(SITE + "account/dashboard.html"); await two.waitForURL(/login/);
    await two.goto(SITE); await two.waitForSelector(".acct >> text=ورود");
    step("revoking a session signs that device out");

    /* 6. خروج و کاربر دوم روی همان دستگاه */
    await one.goto(SITE + "physics/coulomb-law/"); await one.click("#favBtn");
    await one.goto(SITE + "account/settings.html"); await one.waitForSelector("#logout");
    await one.click("text=خروج از حساب");
    await one.waitForURL(SITE);
    await one.waitForSelector(".acct >> text=ورود");
    assert.ok(!(await stored(one, "tia_favs") || "").includes("2-"), "guest must not see the account's bookmarks");
    await register(one, "nima");
    await one.waitForURL(/dashboard/); await one.waitForSelector("text=بخشی را نشان نکرده‌ای");
    assert.equal(await one.locator(".list a[href='../physics/coulomb-law/']").count(), 0);
    await one.goto(SITE + "account/settings.html"); await one.waitForSelector("#logout");
    await one.check("#logout input[type=checkbox]"); await one.click("text=خروج از همهٔ دستگاه‌ها"); await one.waitForURL(SITE);
    await login(one, "sara"); await one.waitForURL(/dashboard/);
    await one.waitForSelector(".list a[href='../physics/coulomb-law/']");
    step("two users on one browser never mix; logout, logout-all and wipe work");

    /* 7. بازیابی */
    const three = await device();
    await three.goto(SITE + "account/recovery.html");
    await three.waitForSelector("[name=code]");
    await three.fill("[name=username]", "sara"); await three.fill("[name=code]", codes[0]);
    await three.fill("[name=password]", "brand new phrase 7"); await three.fill("[name=again]", "brand new phrase 7");
    await three.click("button[type=submit]");
    await three.waitForSelector("text=رمز عوض شد");
    await login(three, "sara", "brand new phrase 7"); await three.waitForURL(/dashboard/);
    step("recovery with a one-time code");

    assert.deepEqual(errors, []);
    step("no page errors or CSP violations");
  } finally {
    await browser.close(); site.close(); if (api) api.close();
  }
}
main().catch(e => { console.error("FAIL", e.message); process.exit(1); });
