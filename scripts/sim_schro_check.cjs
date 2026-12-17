const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const SHOT = process.env.SHOT_DIR || "/tmp";
(async () => {
  const PORT = 4201, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  const en = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g, ".").replace(/٬/g, "").replace(/٪/g, "");
  const num = async (page, id) => parseFloat(en(await page.textContent("#" + id)));
  const lit = page => page.evaluate(() => { const c = document.getElementById("cv"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 200) n++; return n; });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
    const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/403|accounts\.google|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.goto(B + "sim/schrodinger/", { waitUntil: "load" });
    await page.waitForFunction(() => window.__schro && window.__schro.st.ready, null, { timeout: 30000 });
    await page.selectOption("#spd", "40").catch(() => {});
    await page.evaluate(() => { const s = document.getElementById("spd"); s.value = 40; s.dispatchEvent(new Event("input")); });
    await page.waitForTimeout(3000);
    ok((await lit(page)) > 300, "barrier scene draws the packet");
    await page.waitForFunction(() => parseFloat(document.getElementById("stT").textContent.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g, ".")) > 560, null, { timeout: 120000 });
    await page.evaluate(() => document.getElementById("run").click());
    await page.waitForTimeout(500);
    const th = await num(page, "stTh"), tr = await num(page, "stTr"), P = await num(page, "stP");
    console.log("tunnelling measured", tr, "theory", th, "norm", P);
    ok(Math.abs(P - 1) < 1e-4, "norm stays 1 (" + P + ")");
    ok(Math.abs(tr - th) < 0.35 * th + 0.3, `T measured ${tr}% vs lattice theory ${th}%`);
    await page.locator("#stage").screenshot({ path: SHOT + "/schro-barrier.png" });
    await page.evaluate(() => document.getElementById("run").click());
    for (const sc of ["double", "single", "free", "harmonic", "draw"]) {
      await page.selectOption("#scene", sc); await page.waitForTimeout(4000);
      ok((await lit(page)) > 300, sc + ": visible");
      if (sc === "double") { await page.waitForTimeout(18000); console.log("double:", await page.textContent("#profInfo")); await page.screenshot({ path: SHOT + "/schro-double.png" }); }
      if (sc === "harmonic") { await page.waitForTimeout(6000); console.log("harmonic x:", await page.textContent("#stX")); }
      if (sc === "free") console.log("free sx:", await page.textContent("#stSx"));
    }
    await page.waitForTimeout(500);
    ok(errs.length === 0, "no console errors " + errs.join(" | "));
  } catch (e) { ok(false, "exception " + e.message); }
  await browser.close(); server.kill(); console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
})();
