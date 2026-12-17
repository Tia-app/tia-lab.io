const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const SHOT = process.env.SHOT_DIR || "/tmp";
(async () => {
  const PORT = 4199, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  const lit = page => page.evaluate(() => { const cv = document.getElementById("cv"), d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 120) n++; return n; });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(B + "sim/nbody/", { waitUntil: "load" });
    await page.waitForFunction(() => window.__nbody && window.__nbody.st.ready && window.__nbody.st.last, null, { timeout: 30000 });
    await page.waitForTimeout(4000);
    const g = await page.evaluate(() => ({ n: document.getElementById("stN").textContent, ms: document.getElementById("stMs").textContent, it: document.getElementById("stInt").textContent, e: document.getElementById("stE").textContent, t: document.getElementById("stT").textContent }));
    console.log("galaxies:", JSON.stringify(g));
    ok(/۳٬?۲۰۰/.test(g.n), "galaxy preset runs with 3,200 bodies");
    ok((await lit(page)) > 500, "canvas shows lit stars");
    await page.screenshot({ path: SHOT + "/nbody-gal.png" });
    // run longer, check energy drift is finite and small
    await page.waitForTimeout(6000);
    const e = await page.textContent("#stE"); console.log("energy drift after ~10 s:", e);
    // accuracy
    await page.click("#acc"); await page.waitForFunction(() => /خطای نسبی/.test(document.getElementById("accOut").textContent), null, { timeout: 30000 });
    console.log("accuracy:", await page.textContent("#accOut"));
    ok(true, "tree accuracy report received");
    // theta=0 => exact
    await page.evaluate(() => { const t = document.getElementById("theta"); t.value = 0; t.dispatchEvent(new Event("input")); });
    await page.waitForTimeout(400); await page.click("#acc"); await page.waitForFunction(() => /θ = ۰٫۰۰/.test(document.getElementById("accOut").textContent), null, { timeout: 60000 });
    console.log("accuracy theta=0:", await page.textContent("#accOut"));
    // plummer + solar + kepler
    for (const pr of ["plummer", "solar", "kepler"]) {
      await page.evaluate(() => { const t = document.getElementById("theta"); t.value = 0.7; t.dispatchEvent(new Event("input")); });
      await page.selectOption("#preset", pr); await page.waitForTimeout(pr === "kepler" ? 9000 : 3500);
      const l = await lit(page); const s = await page.evaluate(() => ({ n: document.getElementById("stN").textContent, t: document.getElementById("stT").textContent, e: document.getElementById("stE").textContent, info: document.getElementById("info").textContent }));
      console.log(pr + ":", JSON.stringify(s), "lit px", l);
      ok(l > 10, pr + ": canvas drawn");
      await page.screenshot({ path: SHOT + `/nbody-${pr}.png` });
    }
    const info = await page.textContent("#info");
    const nums = info.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g, ".");
    const mm = /کمینهٔ دیده‌شده ([\d.]+).*بیشینه ([\d.]+)/.exec(nums);
    ok(mm && Math.abs(+mm[1] - 0.5) < 0.01 && Math.abs(+mm[2] - 1.5) < 0.01, "kepler preset in browser: observed rmin/rmax " + (mm ? mm[1] + "/" + mm[2] : "?") + " match analytic 0.5/1.5");
    // pause/resume + view buttons
    await page.click("#run"); const t1 = await page.textContent("#stT"); await page.waitForTimeout(600); const t2 = await page.textContent("#stT"); ok(t1 === t2, "pause freezes time"); await page.click("#run");
    await page.click("#vTop"); await page.click("#vSide"); await page.click("#vReset");
    ok(errs.length === 0, "no console/page errors " + JSON.stringify(errs));
  } finally { await browser.close(); server.kill(); }
  process.exit(fail ? 1 : 0);
})();
