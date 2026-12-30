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
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

async function main() {
  const site = http.createServer((req, res) => {
    let file = path.join(ROOT, path.normalize(decodeURIComponent(new URL(req.url, SITE).pathname)));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  }).listen(SITE_PORT, "127.0.0.1");

  let apiUrl = process.env.API_URL, api, database, totpFor;
  if (!apiUrl) {
    const { handle, totpCode, totpSecret } = await import("../worker/tia-accounts/src/index.js");
    const { createD1 } = await import("../worker/tia-accounts/test/d1.mjs");
    const env = { DB: createD1(), PEPPER: "ui-test-pepper-0123456789-0123456789", ALLOWED_ORIGINS: SITE.slice(0, -1) };
    database = env.DB.sqlite;
    totpFor = async nonce => totpCode(await totpSecret(env.PEPPER, nonce), Math.floor(Date.now() / 30000));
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

  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
  const errors = [];
  async function device(enabled = true, viewport = { width: 1366, height: 800 }) {
    const context = await browser.newContext({ viewport, serviceWorkers: "block", permissions: ["microphone"], acceptDownloads: true });
    await context.route("**/assets/account/config.js", r => r.fulfill({ contentType: "text/javascript", body: `window.TIA_ACCOUNT_CONFIG={apiUrl:${JSON.stringify(enabled ? apiUrl : "")}};` }));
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
    await page.goto(SITE + "account/register/");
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
    await page.goto(SITE + "account/login/");
    await page.fill("[name=username]", name);
    await page.fill("[name=password]", password);
    await page.click("button[type=submit]");
  }

  try {
    /* 1. بدون تنظیم نشانی API هیچ چیز تغییر نمی‌کند */
    const off = await device(false);
    await off.goto(SITE); await off.waitForTimeout(1500);
    assert.equal(await off.locator(".acct").count(), 0);
    await off.goto(SITE + "account/login/");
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
    await one.goto(SITE + "account/register/");
    await one.fill("[name=username]", "sara"); await one.fill("[name=password]", "short"); await one.fill("[name=again]", "short");
    await one.click("button[type=submit]");
    await one.waitForSelector("text=دست‌کم ۱۰ نویسه باشد");
    const codes = await register(one, "sara");
    await one.waitForSelector("text=انتقال اطلاعات این دستگاه");
    assert.equal(await stored(one, "tia_favs"), favs, "nothing removed before consent");
    await one.click("text=بله، به حساب من منتقل کن");
    await one.waitForURL(/dashboard/); await one.waitForSelector("text=نشان‌شده‌ها");
    await one.waitForSelector(".list a[href='../../physics/ohm-law/']");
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
    await two.waitForSelector(".list a[href='../../physics/ohm-law/']");
    await noOverflow(two, "dashboard"); await shot(two, "dashboard-mobile");
    assert.deepEqual(JSON.parse(await stored(two, "tia_favs")), JSON.parse(favs));
    for (const p of ["profile", "settings"]) {
      await two.goto(SITE + `account/${p}/`); await two.waitForSelector(p === "settings" ? ".list li" : ".avatar");
      await noOverflow(two, p); await shot(two, p + "-mobile");
    }
    await two.goto(SITE); await two.waitForSelector(".acct-user"); await noOverflow(two, "home mobile"); await shot(two, "home-mobile");
    step("second device sees the same data; mobile has no overflow");

    /* نشان حذف‌شده روی یک دستگاه، روی دیگری هم حذف می‌شود */
    await two.goto(SITE + "physics/ohm-law/"); await two.click("#favBtn");
    await two.goto(SITE + "account/dashboard/"); await two.waitForSelector("text=بخشی را نشان نکرده‌ای");
    await one.goto(SITE + "account/dashboard/"); await one.waitForSelector("text=بخشی را نشان نکرده‌ای");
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
    await one.goto(SITE + "account/profile/");
    await one.fill("[name=displayName]", "سارا"); await one.click("button[type=submit]");
    await one.waitForSelector("text=ذخیره شد.");
    step("expired access token is renewed with the device key; profile saved");

    /* 5. بستن نشست دستگاه دیگر */
    await one.goto(SITE + "account/settings/"); await one.waitForSelector(".list li >> text=بستن");
    await one.click(".list li >> text=بستن");
    await one.waitForFunction(() => !document.querySelector(".list li button"));
    await two.goto(SITE + "account/dashboard/"); await two.waitForURL(/login/);
    await two.goto(SITE); await two.waitForSelector(".acct >> text=ورود");
    step("revoking a session signs that device out");

    /* 6. خروج و کاربر دوم روی همان دستگاه */
    await one.goto(SITE + "physics/coulomb-law/"); await one.click("#favBtn");
    await one.goto(SITE + "account/settings/"); await one.waitForSelector("#logout");
    await one.click("text=خروج از حساب");
    await one.waitForURL(SITE);
    await one.waitForSelector(".acct >> text=ورود");
    assert.ok(!(await stored(one, "tia_favs") || "").includes("2-"), "guest must not see the account's bookmarks");
    await register(one, "nima");
    await one.waitForURL(/dashboard/); await one.waitForSelector("text=بخشی را نشان نکرده‌ای");
    assert.equal(await one.locator(".list a[href='../../physics/coulomb-law/']").count(), 0);
    await one.goto(SITE + "account/settings/"); await one.waitForSelector("#logout");
    await one.check("#logout input[type=checkbox]"); await one.click("text=خروج از همهٔ دستگاه‌ها"); await one.waitForURL(SITE);
    await login(one, "sara"); await one.waitForURL(/dashboard/);
    await one.waitForSelector(".list a[href='../../physics/coulomb-law/']");
    step("two users on one browser never mix; logout, logout-all and wipe work");

    /* 7. بازیابی */
    const three = await device();
    await three.goto(SITE + "account/recovery/");
    await three.waitForSelector("[name=code]");
    await three.fill("[name=username]", "sara"); await three.fill("[name=code]", codes[0]);
    await three.fill("[name=password]", "brand new phrase 7"); await three.fill("[name=again]", "brand new phrase 7");
    await three.click("button[type=submit]");
    await three.waitForSelector("text=رمز عوض شد");
    await login(three, "sara", "brand new phrase 7"); await three.waitForURL(/dashboard/);
    step("recovery with a one-time code");

    /* 8. گفتگو: دو کاربر */
    /* دستگاه‌های مرحله‌های قبل دیگر لازم نیستند؛ بازماندنشان ماشین دوهسته‌ای CI را خفه می‌کند */
    await one.context().close(); await two.context().close();
    const phone = await device(true, { width: 360, height: 740 });
    await register(phone, "mina"); await phone.waitForURL(/dashboard/);
    await three.goto(SITE + "account/chat/"); await three.waitForSelector("#new");
    await three.click("#new"); await three.fill(".sheet input[dir=ltr]", "mina"); await three.click("text=شروع گفتگوی خصوصی");
    await three.waitForSelector("text=فقط از هم‌گروهی‌هایش");
    step("chat: strangers cannot message by default");
    await phone.goto(SITE + "account/settings/"); await phone.waitForSelector("[name=dm]");
    await phone.selectOption("[name=dm]", "everyone"); await phone.click("text=ذخیرهٔ حریم خصوصی"); await phone.waitForSelector("text=ذخیره شد.");
    await three.click("text=شروع گفتگوی خصوصی");
    await three.waitForSelector(".composer textarea");
    await three.fill(".composer textarea", "سلام مینا <img src=x onerror=alert(1)>"); await three.click(".send");
    await three.waitForSelector(".msg.mine");
    await phone.goto(SITE + "account/chat/"); await phone.click(".chats button.chat");
    await phone.waitForSelector(".msg >> text=سلام مینا <img src=x onerror=alert(1)>");
    assert.equal(await phone.locator(".log img").count(), 0, "message text is never parsed as HTML");
    await phone.fill(".composer textarea", "سلام سارا"); await phone.click(".send");
    await three.waitForSelector(".msg:not(.mine) >> text=سلام سارا", { timeout: 15000 });
    await three.waitForSelector(".msg.mine .tick.read");
    step("chat: message, live delivery, read receipt, no HTML injection");

    await three.click(".msg:not(.mine)", { button: "right" }); await three.click(".menu >> text=پاسخ");
    await three.fill(".composer textarea", "پاسخ تو"); await three.click(".send");
    await phone.waitForSelector(".msg .quote >> text=سلام سارا", { timeout: 15000 });
    await phone.click(".msg:not(.mine) >> text=پاسخ تو", { button: "right" }); await phone.click(".menu .emojis >> text=🔥");
    await three.waitForSelector(".reacts >> text=🔥", { timeout: 15000 });
    await three.click(".msg.mine >> text=پاسخ تو", { button: "right" }); await three.click(".menu >> text=ویرایش");
    await three.fill(".composer textarea", "پاسخ ویرایش‌شده"); await three.click(".send");
    await phone.waitForSelector(".msg >> text=پاسخ ویرایش‌شده", { timeout: 15000 });
    await three.click(".msg.mine >> text=پاسخ ویرایش‌شده", { button: "right" }); await three.click(".menu >> text=حذف برای همه");
    await phone.waitForSelector(".msg >> text=این پیام حذف شد", { timeout: 15000 });
    step("chat: reply, reaction, edit, delete");

    const png = await three.evaluate(() => { const c = document.createElement("canvas"); c.width = c.height = 200; const x = c.getContext("2d"); x.fillStyle = "#7b5cff"; x.fillRect(0, 0, 200, 200); return c.toDataURL().split(",")[1]; });
    await three.click("[aria-label=پیوست]");
    let chooser = three.waitForEvent("filechooser"); await three.click(".sheet >> text=عکس"); await (await chooser).setFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    await three.click(".sheet button.primary");
    await phone.waitForFunction(() => { const i = document.querySelector(".log img.pic"); return i && i.naturalWidth === 200; }, null, { timeout: 20000 });
    await three.click("[aria-label=پیوست]");
    const big = Buffer.alloc(450000, 7);
    chooser = three.waitForEvent("filechooser"); await three.click("text=فایل (تا ۲ مگابایت)"); await (await chooser).setFiles({ name: "notes.bin", mimeType: "application/octet-stream", buffer: big });
    await phone.waitForSelector(".fileb >> text=notes.bin", { timeout: 20000 });
    const [download] = await Promise.all([phone.waitForEvent("download"), phone.click(".fileb >> text=notes.bin")]);
    assert.ok(fs.readFileSync(await download.path()).equals(big));
    await three.click("[aria-label='ضبط پیام صوتی']"); await three.waitForTimeout(1500); await three.click("[aria-label='پایان ضبط و ارسال']");
    await phone.click(".voice .play", { timeout: 20000 }); await phone.waitForSelector(".voice[data-ready]");
    await noOverflow(phone, "chat room"); await shot(phone, "chat-mobile"); await shot(three, "chat-desktop");
    step("chat: photo, 450 KB file (byte exact) and voice message");

    await three.click("text=داستان تازه"); await three.fill(".sheet input[maxlength='280']", "داستان من"); await three.click(".sheet >> text=انتشار");
    await three.waitForSelector("text=داستان شما");
    await phone.goto(SITE + "account/chat/"); await phone.click(".story >> nth=1");
    await phone.waitForSelector(".viewer >> text=داستان من"); await shot(phone, "story-mobile"); await phone.click(".viewer [aria-label=بستن]");
    await noOverflow(phone, "chat list"); await shot(phone, "chats-mobile");
    step("chat: story visible to the contact");

    await three.click("#new"); await three.fill(".sheet input[maxlength='40']", "کلاس علوم"); await three.click("text=ساخت گروه");
    await three.waitForSelector(".room-head >> text=کلاس علوم"); await three.click("[aria-label='اطلاعات گفتگو']");
    const code = await three.textContent(".sheet code"); await three.click("[aria-label='بستن پنجره']");
    await phone.click("#new"); await phone.fill(".sheet input[maxlength='20']", code); await phone.click("text=پیوستن با کد");
    await phone.fill(".composer textarea", "سلام بچه‌ها"); await phone.click(".send");
    await three.waitForSelector(".msg >> text=سلام بچه‌ها", { timeout: 15000 });
    step("chat: group by invite code");

    /* 9. استیکر، نظرسنجی، سنجاق، جستجو، قالب‌بندی، ظاهر */
    await three.click("[aria-label='شکلک و استیکر']"); await three.click(".picktabs >> text=استیکر"); await three.click("[aria-label='استیکر موشک']");
    await phone.waitForSelector(".msg.bare .sticker", { timeout: 15000 });
    await three.click("[aria-label=پیوست]"); await three.click(".sheet >> text=نظرسنجی");
    await three.fill(".sheet input[maxlength='200']", "کدام آزمایش؟"); await three.fill("[aria-label='گزینهٔ ۱']", "آتشفشان"); await three.fill("[aria-label='گزینهٔ ۲']", "آهنربا");
    await three.click("text=ساخت نظرسنجی");
    await phone.click(".choice >> text=آهنربا", { timeout: 15000 });
    await three.waitForSelector(".poll >> text=۱ رأی", { timeout: 15000 });
    await three.fill(".composer textarea", "*پررنگ* و `E=mc2` و ||راز|| https://example.com 🚀"); await three.click(".send");
    await phone.waitForSelector(".msg .text b >> text=پررنگ", { timeout: 15000 });
    assert.equal(await phone.locator(".msg .text a[rel='noopener noreferrer']").count(), 1);
    await phone.click(".spoiler"); await phone.waitForSelector(".spoiler.shown");
    await three.click(".msg >> text=سلام بچه‌ها", { button: "right" }); await three.click(".menu >> text=سنجاق‌کردن");
    await phone.waitForSelector(".pinbar >> text=سلام بچه‌ها", { timeout: 15000 });
    await phone.click("[aria-label='جستجو در گفتگو']"); await phone.fill(".sheet input[type=search]", "بچه");
    await phone.click(".hit"); await phone.waitForSelector(".msg.flash");
    await shot(phone, "group-mobile"); await shot(three, "group-desktop"); await noOverflow(phone, "group");
    await three.click("[aria-label='شکلک و استیکر']"); await shot(three, "picker-desktop"); await three.click("[aria-label='شکلک و استیکر']");
    await three.click("[aria-label='اطلاعات گفتگو']"); await shot(three, "info-desktop"); await three.click("[aria-label='بستن پنجره']");
    await three.click("#look"); await three.click(".sheet >> text=سبز"); await three.click("[aria-label='بستن پنجره']");
    assert.ok(await three.evaluate(() => document.documentElement.classList.contains("accent-green")));
    step("chat: sticker, poll, rich text, pin, search, appearance");

    /* ۳ب. سه‌بعدی و امکانات تازه */
    const painted = (page, selector) => page.waitForFunction(sel => {
      const c = document.querySelector(sel);
      if (!c || !c.width) return false;
      const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < d.length; i += 400) if (d[i] > 100) return true;
      return false;
    }, selector, { timeout: 30000 });
    const attach = async name => { await three.click("[aria-label=پیوست]"); await three.click(`.tile >> text=${name}`); };
    await three.click("[aria-label='شکلک و استیکر']"); await painted(three, ".picks canvas"); await shot(three, "picker3d-desktop");
    await three.click("[aria-label='استیکر سه‌بعدی سیاره']");
    await painted(phone, ".msg .t3d-planet canvas");
    await attach("تاس سه‌بعدی"); await painted(phone, ".dice .t3d-die canvas"); await phone.waitForSelector(".dice .result >> text=تاس");
    await attach("سکه"); await painted(phone, ".t3d-coin canvas");
    await three.waitForTimeout(2300); await shot(three, "dice-desktop"); await shot(phone, "dice-mobile");
    step("3D: stickers, dice and coin render in WebGL on both sides");

    await attach("نظرسنجی");
    await three.fill(".sheet input[maxlength='200']", "آب در چند درجه می‌جوشد؟"); await three.fill("[aria-label='گزینهٔ ۱']", "۵۰"); await three.fill("[aria-label='گزینهٔ ۲']", "۱۰۰");
    await three.check(".sheet label.check >> text=آزمون"); await three.check("[aria-label='پاسخ درست گزینهٔ ۲']"); await three.click("text=ساخت نظرسنجی");
    await phone.click(".poll >> nth=-1 >> .choice >> text=۵۰", { timeout: 15000 });
    await phone.waitForSelector(".choice.wrong"); await phone.waitForSelector(".choice.right");
    step("chat: quiz hides the answer until you vote");

    await attach("پیام ویدئویی"); await three.waitForSelector("video.live"); await three.waitForTimeout(2000); await three.click("[aria-label='پایان ضبط و ارسال']");
    await phone.click(".vid.round .vplay", { timeout: 20000 }); await phone.waitForSelector(".vid.round video");
    step("chat: round video message records, uploads and plays");

    await three.fill(".composer textarea", "> نقل\n~خط‌خورده~ #فیزیک @mina"); await three.click(".send");
    await phone.waitForSelector(".msg .bq >> text=نقل", { timeout: 15000 }); await phone.waitForSelector(".msg .text s >> text=خط‌خورده"); await phone.waitForSelector(".mention >> text=@mina");
    await three.click(".msg.mine >> text=خط‌خورده", { button: "right" }); await three.click(".menu >> text=هدایت");
    await three.check(".target >> text=پیام‌های").catch(async () => three.locator(".target input").last().check());
    await three.click(".sheet .btn.primary"); await three.waitForSelector("text=هدایت شد.");
    await three.click(".chats button.chat >> text=کلاس علوم"); await three.waitForSelector(".room-head >> text=کلاس علوم");
    await three.click(".msg >> text=خط‌خورده", { button: "right" }); await three.click(".menu >> text=انتخاب چند پیام");
    await three.click(".msg >> text=سلام بچه‌ها"); await three.waitForSelector(".selbar >> text=۲ پیام"); await three.click("[aria-label='لغو انتخاب']");
    step("chat: rich text, mention, forward, multi-select");

    await attach("زمان‌بندی"); await three.fill(".sheet textarea", "یادآوری آزمایش"); await three.click(".sheet .btn.primary");
    await three.waitForSelector("text=زمان‌بندی شد");
    await attach("در صف ارسال"); await three.waitForSelector(".sheet >> text=یادآوری آزمایش"); await three.click("[aria-label='لغو پیام']"); await three.waitForSelector("text=پیامی در صف نیست");
    await three.click("[aria-label='بستن پنجره']");
    await three.click("[aria-label='پوشه‌ها']"); await three.fill(".sheet input[maxlength='20']", "مدرسه"); await three.click("text=ساخت پوشه"); await three.click("[aria-label='بستن پنجره']");
    await three.click("[aria-label='اطلاعات گفتگو']"); await three.click(".sheet >> text=پوشه"); await three.check(".sheet >> text=مدرسه"); await three.click("[aria-label='بستن پنجره']");
    await three.click(".tabs >> text=مدرسه"); assert.equal(await three.locator(".chats button.chat").count(), 1); await three.click(".tabs >> text=همه");
    await three.click("[aria-label='اطلاعات گفتگو']"); await painted(three, ".sheet .t3d canvas"); await three.click("text=تنظیمات گفتگو");
    await three.selectOption(".sheet label >> text=حذف خودکار >> select", "86400"); await three.waitForSelector("text=ذخیره شد."); await shot(three, "settings-sheet");
    const [exported] = await Promise.all([three.waitForEvent("download"), three.click(".sheet >> text=خروجی متنی")]);
    assert.ok(fs.readFileSync(await exported.path(), "utf8").includes("سلام بچه‌ها"));
    await three.click(".sheet >> text=بایگانی"); await three.waitForSelector(".chats >> text=بایگانی");
    step("chat: schedule, folders, auto-delete setting, export, archive");

    await three.click(".chats >> text=جستجو در همهٔ پیام‌ها").catch(() => {});
    await three.fill("#filter", "بچه"); await three.click(".chats >> text=جستجو در همهٔ پیام‌ها"); await three.waitForSelector(".hit"); await three.click("[aria-label='بستن پنجره']"); await three.fill("#filter", "");
    await three.goto(SITE + "account/chat/"); await painted(three, ".t3d-lab canvas"); await painted(three, ".t3d-backdrop canvas"); await three.waitForTimeout(500); await shot(three, "home-3d");
    step("chat: global search, 3D welcome scene and backdrop");

    /* 10. صفحه‌های حساب */
    await three.goto(SITE + "account/dashboard/"); await three.waitForSelector(".radar");
    await three.locator(".t3d-labs").scrollIntoViewIfNeeded(); await painted(three, ".t3d-labs canvas"); await three.waitForTimeout(400); await shot(three, "orbit-desktop");
    await three.locator(".medal3d").first().scrollIntoViewIfNeeded(); await painted(three, ".medal3d canvas"); await three.waitForTimeout(400); await shot(three, "medals-desktop"); await three.waitForTimeout(600);
    await three.evaluate(() => scrollTo(0, 0));
    if (SHOTS) await three.screenshot({ path: path.join(SHOTS, "dashboard-full.png"), fullPage: true });
    await three.goto(SITE + "account/profile/"); await three.click("[aria-label='آواتار اتم']"); await three.waitForSelector(".preview img");
    await three.click("button[type=submit]"); await three.waitForSelector("text=ذخیره شد.");
    if (SHOTS) await three.screenshot({ path: path.join(SHOTS, "profile-full.png"), fullPage: true });
    await phone.goto(SITE + "account/dashboard/"); await phone.waitForSelector(".radar"); await noOverflow(phone, "dashboard phone");
    if (SHOTS) await phone.screenshot({ path: path.join(SHOTS, "dashboard-phone-full.png"), fullPage: true });
    const fresh = await device(); await fresh.goto(SITE + "account/register/"); await fresh.waitForSelector(".welcome .hero"); await shot(fresh, "register-desktop");
    step("account pages: dashboard charts, science avatar, welcome");
    await three.evaluate(() => localStorage.setItem("tia_theme", "light"));
    await three.goto(SITE + "account/chat/"); await three.click(".chats >> text=بایگانی"); await three.click(".chats button.chat >> text=کلاس علوم"); await three.waitForSelector(".poll >> nth=0"); await three.waitForTimeout(600); await shot(three, "light-chat");
    await three.goto(SITE + "account/dashboard/"); await three.waitForSelector(".radar"); await shot(three, "light-dashboard");

    /* مدیر: ورود با کد یک‌بارمصرف، دیدن گزارش، مسدودکردن و بستن */
    if (database) {
      /* برگه‌های سه‌بعدیِ باز، ماشین کند CI را خفه می‌کنند */
      for (const context of browser.contexts()) await context.close();
      const boss = await device();
      await register(boss, "boss"); await boss.waitForURL(/dashboard/);
      const bad = await device();
      await register(bad, "troll"); await bad.waitForURL(/dashboard/);
      await boss.context().close(); await bad.context().close();
      database.exec("UPDATE users SET role = 'admin', totp_nonce = 'n1' WHERE username = 'boss'; DELETE FROM user_sessions WHERE user_id = (SELECT id FROM users WHERE username = 'boss')");
      database.exec("INSERT INTO reports (reporter_id, reported_id, message_id, message_copy, reason, created_at) SELECT (SELECT id FROM users WHERE username = 'boss'), id, 1, '<b>bad</b>', 'spam', 1 FROM users WHERE username = 'troll'");
      const admin = await device();
      await login(admin, "boss");
      await admin.waitForSelector("[name=totp]", { state: "visible" });
      await admin.fill("[name=totp]", await totpFor("n1")); await admin.click("button[type=submit]");
      await admin.waitForURL(/dashboard/); await admin.waitForSelector("text=<b>bad</b>");
      await admin.click("text=مسدودکردن حساب");
      await admin.waitForSelector("text=فعال‌کردن حساب", { timeout: 90000 }).catch(async e => {
        console.log("messages:", await admin.locator(".msg").allTextContents(), "status:", database.prepare("SELECT status FROM users WHERE username = 'troll'").get());
        throw e;
      });
      assert.equal(database.prepare("SELECT status FROM users WHERE username = 'troll'").get().status, "disabled");
      await admin.click("text=بستن گزارش"); await admin.waitForSelector("text=گزارشی در انتظار رسیدگی نیست.");
      await shot(admin, "admin-reports");
      step("admin: TOTP sign-in, reports, disable account");
    }

    assert.deepEqual(errors, []);
    step("no page errors or CSP violations");
  } finally {
    await browser.close(); site.close(); if (api) api.close();
  }
}
main().catch(e => { console.error("FAIL", e.message); process.exit(1); });
