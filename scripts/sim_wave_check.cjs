const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const SHOT = process.env.SHOT_DIR || "/tmp";
(async () => {
  const PORT = 4200, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  const en = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g, ".").replace(/٬/g, "");
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
    const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(B + "sim/wave2d/", { waitUntil: "load" });
    await page.waitForFunction(() => window.__wave && window.__wave.st.field, null, { timeout: 30000 });
    await page.waitForTimeout(14000);
    const info = await page.textContent("#profInfo"); console.log("double slit:", info);
    const mm = /اندازه‌گیری‌شده ([۰-۹٫]+).*λL\/d ≈ ([۰-۹٫]+)/.exec(info);
    const meas = mm && parseFloat(en(mm[1])), pred = mm && parseFloat(en(mm[2]));
    ok(mm && Math.abs(meas - pred) / pred < 0.15, `fringe spacing measured ${meas} vs lambda*L/d ${pred} within 15% (near-field screen)`);
    console.log("stats:", await page.evaluate(() => ({ sps: document.getElementById("stSps").textContent, max: document.getElementById("stMax").textContent })));
    await page.screenshot({ path: SHOT + "/wave-double.png" });
    // intensity view
    await page.selectOption("#view", "avg"); await page.waitForTimeout(1500); await page.locator("#stage").screenshot({ path: SHOT + "/wave-avg.png" });
    // paint a wall, count wall pixels increases
    const before = await page.evaluate(() => window.__wave.st.wall.reduce((a, b) => a + b, 0));
    await page.selectOption("#tool", "draw"); const box = await page.locator("#cv").boundingBox();
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.2); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.4, { steps: 12 }); await page.mouse.up();
    await page.waitForTimeout(800); const after = await page.evaluate(() => window.__wave.st.wall.reduce((a, b) => a + b, 0));
    ok(after > before + 100, `brush painted walls (${before} -> ${after} wall cells)`);
    // refraction + two + single + point scenes draw something and run
    for (const sc of ["single", "two", "refraction", "point"]) {
      await page.selectOption("#scene", sc); await page.waitForTimeout(3500);
      const lit = await page.evaluate(() => { const c = document.getElementById("cv"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 150) n++; return n; });
      ok(lit > 500, sc + ": field visible (" + lit + " bright px)");
      if (sc === "refraction") await page.locator("#stage").screenshot({ path: SHOT + "/wave-refraction.png" });
    }
    // box energy
    await page.selectOption("#scene", "box"); await page.waitForTimeout(9000);
    const de = await page.textContent("#stDE"), e = await page.textContent("#stE"); console.log("box: E =", e, " drift =", de);
    ok(/٪/.test(de) && !/NaN/.test(de), "box scene reports an energy drift: " + de);
    const drift = Math.abs(parseFloat(en(de.replace("٪", "").replace("×۱۰", "e").replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => "-0123456789"["⁻⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)])) ));
    ok(isFinite(drift) ? drift < 0.01 : /×/.test(de), "box energy drift below 0.01 percent");
    await page.locator("#stage").screenshot({ path: SHOT + "/wave-box.png" });
    // 1024 grid
    await page.selectOption("#res", "1024"); await page.selectOption("#scene", "double"); await page.waitForTimeout(8000);
    const g = await page.evaluate(() => ({ grid: document.getElementById("stGrid").textContent, sps: document.getElementById("stSps").textContent }));
    console.log("1024 grid:", JSON.stringify(g)); ok(/۱۰۲۴/.test(g.grid), "1024x1024 grid runs");
    ok(errs.length === 0, "no console/page errors " + JSON.stringify(errs));
  } finally { await browser.close(); server.kill(); }
  process.exit(fail ? 1 : 0);
})();
