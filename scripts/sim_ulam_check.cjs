const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
(async () => {
  const PORT = 4197, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errs = [];
    page.on("pageerror", e => errs.push(e.message));
    page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(B + "sim/ulam-billion/", { waitUntil: "load" });
    await page.waitForFunction(() => /ms/.test(document.getElementById("stTime").textContent), null, { timeout: 30000 });
    console.log("first render:", await page.textContent("#stTime"), "primes in frame:", await page.textContent("#stPrimes"), "density:", await page.textContent("#stDens"), "pred:", await page.textContent("#stPred"));
    // pixel check: the canvas center is number 1 -> purple marker; count prime-coloured pixels
    const stats = await page.evaluate(() => {
      const cv = document.getElementById("cv"), d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
      let cyan = 0, amber = 0, white = 0, dark = 0;
      for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2];
        if (r === 81 && g === 213 && b === 232) cyan++; else if (r === 240 && g === 188 && b === 114) amber++; else if (r === 255 && g === 255 && b === 255) white++; else if (r === 12) dark++; }
      return { cyan, amber, white, dark, px: d.length / 4 };
    });
    console.log("pixels:", JSON.stringify(stats));
    ok(stats.cyan > 0 && stats.amber > 0, "both 6k+1 (cyan) and 6k-1 (amber) primes drawn");
    // every drawn prime pixel must really be prime: sample cells via page core
    const bad = await page.evaluate(() => {
      const { st, C } = window.__ulam, cv = document.getElementById("cv"), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
      const s = 3; let wrong = 0, n = 0;
      for (let t = 0; t < 4000; t++) {
        const px = Math.floor(Math.random() * W), py = Math.floor(Math.random() * H);
        const cx = st.cx + Math.floor((px - W / 2 + s / 2) / s), cy = st.cy - Math.floor((py - H / 2 + s / 2) / s);
        const num = C.numAt(cx, cy), p = ctx.getImageData(px, py, 1, 1).data, isP = C.isPrime(num);
        const colP = (p[0] === 81 && p[1] === 213) || (p[0] === 240 && p[1] === 188) || (p[0] === 255 && p[1] === 255 && p[2] === 255);
        if (num === 1) continue; n++; if (colP !== isP) wrong++;
      }
      return { wrong, n };
    });
    ok(bad.wrong === 0, `4000 random pixels: colour matches primality (${bad.wrong} wrong of ${bad.n}) at zoom 3 cells`);
    // jump to 1e9-ish, then to the 2^53 limit
    await page.selectOption("#limit", "9007199254740991");
    await page.fill("#jump", "۹۰۰۷۱۹۹۲۵۴۷۴۰۸۸۱");
    await page.click("#jumpGo");
    await page.waitForFunction(() => /اول است|مرکب/.test(document.getElementById("selInfo").textContent), null, { timeout: 20000 });
    const info = await page.textContent("#selInfo"); console.log("selInfo:", info);
    ok(/اول است/.test(info), "9007199254740881 (largest prime < 2^53) reported prime");
    await page.waitForTimeout(800);
    const cen = await page.textContent("#stCenter"); console.log("center n:", cen);
    // zoomed out whole spiral sampled
    await page.selectOption("#limit", "1000000000");
    await page.evaluate(() => { document.getElementById("zoom").value = -5; document.getElementById("zoom").dispatchEvent(new Event("change")); });
    await page.click("#home");
    await page.waitForTimeout(2500);
    console.log("zoom hint:", await page.textContent("#zoomHint"));
    // prime counting: 1e8 and 1e9 with timing
    await page.selectOption("#cntN", "100000000"); await page.click("#cntGo");
    await page.waitForFunction(() => /تعداد اول‌ها/.test(document.getElementById("cntOut").textContent), null, { timeout: 60000 });
    const o8 = await page.textContent("#cntOut"); console.log("count 1e8:", o8);
    ok(/۵٬۷۶۱٬۴۵۵/.test(o8) && /برابر است/.test(o8), "pi(1e8) = 5,761,455 matches the known value");
    await page.selectOption("#cntN", "1000000000"); await page.click("#cntGo");
    await page.waitForFunction(() => /تعداد اول‌ها/.test(document.getElementById("cntOut").textContent) && !document.getElementById("cntGo").disabled, null, { timeout: 180000 });
    const o9 = await page.textContent("#cntOut"); console.log("count 1e9:", o9);
    ok(/۵۰٬۸۴۷٬۵۳۴/.test(o9) && /برابر است/.test(o9), "pi(1e9) = 50,847,534 matches the known value");
    // cancel works
    await page.selectOption("#cntN", "10000000000"); await page.click("#cntGo"); await page.waitForTimeout(1200); await page.click("#cntStop");
    await page.waitForFunction(() => /لغو/.test(document.getElementById("cntOut").textContent), null, { timeout: 10000 });
    ok(true, "10^10 count cancelled: " + (await page.textContent("#cntOut")));
    ok(!(await page.$eval("#cntGo", b => b.disabled)), "start button re-enabled after cancel");
    await page.screenshot({ path: "/tmp/claude-0/-home-claude/d04df78c-886d-52b0-b646-3fe14fc79187/scratchpad/ulam.png" });
    ok(errs.length === 0, "no console/page errors " + JSON.stringify(errs));
  } finally { await browser.close(); server.kill(); }
  process.exit(fail ? 1 : 0);
})();
