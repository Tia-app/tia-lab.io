const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
(async () => {
  const PORT = 4196, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0;
  const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push(e.message));
    await page.goto(B + "earth/", { waitUntil: "load" });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForSelector(".offpack", { timeout: 15000 });
    ok(true, "offline card appears on the earth lab page");
    console.log("status:", await page.textContent(".offpack .op-s"));
    await page.click(".offpack .op-go");
    await page.waitForFunction(() => /ذخیره شده است/.test(document.querySelector(".offpack .op-s")?.textContent || ""), null, { timeout: 90000 });
    ok(true, "pack finished: " + (await page.textContent(".offpack .op-s")));
    const info = await page.evaluate(async () => {
      const c = await caches.open("pack-earth"); const k = await c.keys();
      const m = await (await c.match(new URL("__pack_meta__", location.origin + "/"))).json();
      return { n: k.length, meta: m };
    });
    console.log("cache entries:", info.n, JSON.stringify(info.meta));
    ok(info.meta.failed === 0, "no failed files in pack");
    // go offline and open pages that were never visited
    await page.reload({ waitUntil: "load" });
    await ctx.setOffline(true);
    for (const u of ["earth/water-cycle/", "earth/map-scale/", "earth/mineral-formation/"]) {
      const p2 = await ctx.newPage();
      const e2 = [];
      p2.on("pageerror", e => e2.push(e.message));
      const r = await p2.goto(B + u, { waitUntil: "load" }).catch(e => ({ status: () => 0, err: e.message }));
      const title = await p2.title().catch(() => "");
      const h1 = await p2.locator("h1").first().textContent().catch(() => "");
      ok(r.status() === 200 && /آزمایشگاه تیا|زمین/.test(title) && h1.length > 0, `offline open ${u} -> "${title.slice(0, 40)}" h1="${h1.trim().slice(0, 30)}"`);
      // scripts loaded from cache -> engine rendered
      await p2.waitForTimeout(1500);
      const hasTool = await p2.evaluate(() => !!document.querySelector("#toolContent canvas, #toolContent svg, #toolContent input"));
      ok(hasTool, `offline ${u} rendered interactive content`);
      ok(e2.length === 0, `offline ${u} no page errors ${JSON.stringify(e2)}`);
      await p2.close();
    }
    await ctx.setOffline(false);
    // delete
    await page.click(".offpack .op-del");
    await page.waitForFunction(() => /^\d|صفحه/.test(document.querySelector(".offpack .op-s")?.textContent || "") && !document.querySelector(".offpack .op-del").offsetParent, null, { timeout: 8000 });
    const has = await page.evaluate(() => caches.has("pack-earth"));
    ok(!has, "pack deleted");
    ok(errs.length === 0, "no page errors " + JSON.stringify(errs));
  } finally { await browser.close(); server.kill(); }
  process.exit(fail ? 1 : 0);
})();
