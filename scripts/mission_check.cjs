const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const SHOT = process.env.SHOT_DIR || "/tmp";
(async () => {
  const PORT = 4203, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  const setCtl = (page, key, val) => page.evaluate(([key, val]) => {
    let e = document.getElementById(key);
    if (!e) e = [...document.querySelectorAll(".tool input")].find(r => { const l = r.closest("label"); return l && l.childNodes[0].textContent.includes(key); });
    if (!e) throw new Error("control not found " + key);
    e.value = val; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true }));
  }, [key, String(val)]);
  async function toExperiment(page, hyp = "اگر ولتاژ بیشتر شود جریان هم بیشتر می‌شود چون مقاومت ثابت است") {
    await page.waitForSelector(".msn", { timeout: 15000 });
    await page.evaluate(() => { document.querySelector(".msn").open = true; });
    await page.fill(".msn textarea", hyp); await page.click(".msn .mrow .mb.main");
    await page.selectOption(".msn select", "up"); await page.click(".msn .mrow .mb.main");
  }
  async function run(page, url, ctl, xs, runBtn) {
    await page.goto(B + url + "/", { waitUntil: "load" });
    await toExperiment(page);
    for (const x of xs) { await setCtl(page, ctl, x); if (runBtn) { await page.click("#" + runBtn); await page.waitForTimeout(runBtn === "sgo" ? 3500 : 600); } else await page.waitForTimeout(150); await page.click("text=برداشت از شبیه‌ساز"); await page.waitForTimeout(100); }
    return page.evaluate(() => { const s = TiaMissions.state(); return { rows: s.rows, fit: (r => ({ id: TiaMissionsCore.fit(r), best: TiaMissionsCore.candidates(r)[0] }))(s.rows) }; });
  }
  try {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 1000 } });
    const page = await ctx.newPage();
    const errs = []; page.on("pageerror", e => errs.push(url0 + ": " + e.message)); let url0 = "";
    // ---- ohm: full workflow ----
    url0 = "ohm";
    let r = await run(page, "physics/ohm-law", "ولتاژ", [2, 4, 6, 8, 10, 12]);
    console.log("ohm rows", JSON.stringify(r.rows));
    ok(r.rows.length === 6 && r.fit.id.a > 0 && Math.abs(1 / r.fit.id.a - 12) < 0.1, `ohm: auto-recorded 6 rows, slope -> R = ${(1 / r.fit.id.a).toFixed(3)} (12 expected)`);
    await page.click(".msn .mbody > .mrow .mb.main"); // next to analysis
    await page.waitForSelector(".msn canvas");
    const txt = await page.textContent(".msn"); ok(txt.includes("R²") && txt.includes("اهم"), "analysis shows fit and Ohm note");
    ok(txt.includes("پیش‌بینی با داده‌ها همخوان است"), "prediction compared with data");
    await page.locator(".msn").screenshot({ path: SHOT + "/mission-analysis.png" });
    await page.click(".msn .mbody > .mrow .mb.main"); // conclusion
    ok(await page.locator(".msn .mbody > .mrow .mb.main").isDisabled(), "next disabled until conclusion is written");
    await page.fill(".msn textarea", "فرضیه تأیید شد؛ شیب نمودار نزدیک ۱÷R بود و R² بالا بود."); await page.click(".msn .mbody > .mrow .mb.main");
    await page.evaluate(() => { window.__printed = 0; });
    const frameP = page.waitForSelector("#msnFrame", { state: "attached", timeout: 5000 }).catch(() => null);
    await page.click('button:has-text("چاپ یا ذخیره PDF")'); await frameP;
    const html = await page.evaluate(() => TiaMissions.reportHTML());
    ok(["فرضیه", "داده‌ها", "تحلیل", "نتیجه‌گیری", "فرضیه تأیید شد", "data:image/png", "اگر ولتاژ بیشتر"].every(k => html.includes(k)), "report contains all sections and the chart");
    ok(await page.evaluate(() => !!document.getElementById("msnFrame")), "print iframe created");
    // persistence
    await page.reload({ waitUntil: "load" }); await page.waitForSelector(".msn");
    const st = await page.evaluate(() => TiaMissions.state()); ok(st.rows.length === 6 && st.done && st.hyp.length > 8 && st.step === 5, "progress restored after reload (step " + st.step + ", done " + st.done + ")");
    // ---- curated auto-read checks ----
    url0 = "coulomb";
    r = await run(page, "physics/coulomb-law", "فاصله", [4, 5, 6, 8, 10, 14, 20]);
    console.log("coulomb", JSON.stringify(r.rows), JSON.stringify(r.fit.best)); ok(((r.fit.best.tx === "inv2" && r.fit.best.ty === "id") || (r.fit.best.tx === "sq" && r.fit.best.ty === "inv")) && r.fit.best.r2 > 0.999, "coulomb: best transform is F~1/r^2 (or equivalently 1/F~r^2), R2=" + r.fit.best.r2.toFixed(5));
    url0 = "power";
    r = await run(page, "physics/electric-power", "توان", [100, 200, 400, 800, 1600]);
    ok(Math.abs(r.fit.id.a - 0.12) < 0.002 && r.fit.id.r2 > 0.999, "electric power: slope " + r.fit.id.a.toFixed(4) + " (4 h x 30 d / 1000 = 0.12)");
    url0 = "solubility";
    r = await run(page, "chemistry/solubility", "دما", [0, 20, 40, 60, 80]); console.log("solubility", JSON.stringify(r.rows));
    ok(r.rows.length === 5 && r.fit.id && r.fit.id.a > 0, "solubility: recorded, slope " + (r.fit.id && r.fit.id.a.toFixed(3)));
    url0 = "pressure";
    r = await run(page, "earth/water-pressure", "h", [5, 10, 20, 30, 50]); console.log("pressure", JSON.stringify(r.rows));
    ok(r.fit.id && Math.abs(r.fit.id.a - 9810) < 50, "water pressure: slope " + (r.fit.id && r.fit.id.a.toFixed(1)) + " Pa/m");
    url0 = "mirror";
    r = await run(page, "physics/mirrors", "mo", [20, 25, 30, 40, 50, 60]); console.log("mirror", JSON.stringify(r.rows));
    const fm = await page.evaluate(() => TiaMissionsCore.fit(TiaMissions.state().rows, "inv", "inv")); ok(fm && Math.abs(1 / fm.b - 15) < 0.6, "mirror: f from intercept = " + (fm && (1 / fm.b).toFixed(2)) + " (slider 15)");
    url0 = "lens";
    r = await run(page, "physics/lenses-refraction", "lo", [20, 25, 30, 40, 50, 60]);
    const fl = await page.evaluate(() => TiaMissionsCore.fit(TiaMissions.state().rows, "inv", "inv")); ok(fl && Math.abs(1 / fl.b - 15) < 0.6, "lens: f from intercept = " + (fl && (1 / fl.b).toFixed(2)));
    url0 = "projectile";
    r = await run(page, "physics/projectile", "v", [10, 20, 30, 40, 50], "go"); console.log("projectile", JSON.stringify(r.rows));
    const fp = await page.evaluate(() => TiaMissionsCore.fit(TiaMissions.state().rows, "sq", "id")); ok(fp && fp.r2 > 0.999, "projectile: range vs v^2 linear R2=" + (fp && fp.r2.toFixed(5)));
    url0 = "sieve";
    r = await run(page, "math/sieve", "sn", [20, 40, 60, 80, 100], "sgo"); console.log("sieve", JSON.stringify(r.rows));
    ok(JSON.stringify(r.rows.map(x => x[1])) === "[8,12,17,22,25]", "sieve: pi(20..100) = 8,12,17,22,25 read from the page");
    url0 = "glucose";
    await page.goto(B + "biology/blood-glucose/", { waitUntil: "load" }); await toExperiment(page);
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(700); await page.click("text=برداشت از شبیه‌ساز"); }
    ok((await page.evaluate(() => TiaMissions.state().rows.length)) === 6, "blood glucose: 6 rows read");
    // ---- generic module, manual entry ----
    url0 = "generic";
    await page.goto(B + "ai/kmeans/", { waitUntil: "load" }); await toExperiment(page, "اگر تعداد خوشه‌ها بیشتر شود خطا کمتر می‌شود");
    await page.click("text=برداشت از شبیه‌ساز"); // may or may not read; must not throw
    for (const [a, b] of [[1, 9], [2, 6], [3, 4.5], [4, 3.9], [5, 3.5]]) { await page.fill('.msn input[type=number] >> nth=0', String(a)); await page.fill('.msn input[type=number] >> nth=1', String(b)); await page.click("text=افزودن داده"); }
    const gen = await page.evaluate(() => TiaMissions.state().rows.length); ok(gen >= 5, "generic module: manual rows (" + gen + ")");
    await page.fill('.msn input[type=number] >> nth=0', "7"); await page.click("text=افزودن داده");
    ok((await page.textContent(".msn")).includes("هر دو مقدار"), "empty y value rejected with a message");
    await page.locator(".msn").screenshot({ path: SHOT + "/mission-experiment.png" });
    // ---- light theme ----
    await page.evaluate(() => document.body.classList.add("light")); await page.waitForTimeout(100);
    ok(errs.length === 0, "no page errors " + errs.join(" | "));
  } catch (e) { ok(false, "exception " + e.message); }
  await browser.close(); server.kill(); console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
})();
