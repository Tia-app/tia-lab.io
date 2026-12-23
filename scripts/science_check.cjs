// Scientific regression checks: known mathematical truths computed in the real pages.
// Usage: node scripts/science_check.cjs   (needs `playwright`; serves the repo itself)
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");

const PORT = 4300 + Math.floor(Math.random() * 400);
const norm = s => s.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٬,،\s]/g, "");
let failed = 0;
const ok = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (cond ? "" : "  -> " + extra)); if (!cond) failed++; };

(async () => {
  const server = spawn("python3", ["-m", "http.server", PORT, "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch();
  const open = async route => {
    const page = await browser.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push(e.message));
    await page.goto(`http://127.0.0.1:${PORT}/${route}/`);
    await page.waitForSelector("#view-tool.active .tool", { timeout: 15000 });
    await page.waitForTimeout(600);
    return { page, errs };
  };
  const text = (page, sel) => page.evaluate(s => document.querySelector(s).textContent, sel);
  try {
    // 1) Sieve of Eratosthenes: pi(100)=25 (cell mode), pi(10^4)=1229, pi(10^6)=78498 (segmented mode)
    {
      const { page, errs } = await open("math/sieve");
      for (const [n, pi] of [[100, 25], [10000, 1229], [1000000, 78498]]) {
        await page.fill("#sn", String(n));
        await page.click("#sgo");
        await page.waitForFunction(() => /π\(|تعداد اعداد اول/.test(document.querySelector("#so").textContent), null, { timeout: 60000 });
        await page.waitForTimeout(n <= 2500 ? 3000 : 300);
        const t = norm(await text(page, "#so"));
        ok(`sieve pi(${n}) = ${pi}`, new RegExp(`(=|:)${pi}(?!\\d)`).test(t), t.slice(0, 80));
      }
      ok("sieve: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 2) Primality: Mersenne prime 2^127-1 is prime; Carmichael number 561 is composite
    {
      const { page, errs } = await open("math/prime-test");
      await page.fill("#pn", "170141183460469231731687303715884105727"); await page.click("#pg"); await page.waitForTimeout(500);
      let t = await text(page, "#po"); ok("prime-test 2^127-1 is prime", t.includes("اول") && !/نتیجه:\s*مرکب/.test(t), t.slice(0, 120));
      await page.fill("#pn", "561"); await page.click("#pg"); await page.waitForTimeout(500);
      t = await text(page, "#po"); ok("prime-test 561 is composite", /مرکب/.test(t), t.slice(0, 120));
      ok("prime-test: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 3) Factorization: 600851475143 = 71 x 839 x 1471 x 6857, tau=16, sigma=(1+71)(1+839)(1+1471)(1+6857)
    {
      const { page, errs } = await open("math/factorization");
      await page.fill("#fn", "600851475143"); await page.click("#fg"); await page.waitForTimeout(800);
      const t = norm(await text(page, "#fo"));
      const sigma = (72n * 840n * 1472n * 6858n).toString();
      ok("factorization factors", t.includes("71×839×1471×6857"), t.slice(0, 100));
      ok("factorization tau=16", /τ:?16/.test(t), t.slice(0, 160));
      ok("factorization sigma", t.includes(sigma), t.slice(0, 200) + " expected " + sigma);
      ok("factorization: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 4) Base converter: 101101 (base 2) = 45 = 55 (base 8) = 2D (base 16)
    {
      const { page, errs } = await open("tech/base-converter");
      await page.fill("#v", "101101"); await page.selectOption("#f", "2").catch(() => {}); await page.waitForTimeout(600);
      const t = norm(await text(page, "#so"));
      ok("base-converter 101101b = 45 = 55o = 2D", t.includes("45") && t.includes("55") && t.includes("2D"), t.slice(0, 120));
      ok("base-converter: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 5) Projectile in vacuum: range = v^2 sin(2a)/g within 0.5% (time-stepped simulation, dt = 0.01 s)
    {
      const { page, errs } = await open("physics/projectile");
      await page.fill("#v", "40"); await page.fill("#a", "45"); await page.fill("#y0", "0"); await page.click("#go"); await page.waitForTimeout(600);
      const t = norm(await text(page, "#po"));
      const m = t.match(/خلأ:برد([\d.]+)m/);
      const exact = 40 * 40 * Math.sin(Math.PI / 2) / 9.81;
      ok("projectile vacuum range ~ v^2 sin2a / g", !!m && Math.abs(+m[1] - exact) / exact < 0.005, `${m && m[1]} vs ${exact.toFixed(2)}`);
      ok("projectile: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 6) Coulomb: 2 uC and 3 uC at 30 cm -> F = k q1 q2 / r^2 = 0.6 N
    {
      const { page, errs } = await open("physics/coulomb-law");
      await page.evaluate(() => { for (const [id, v] of [["cl_a", 2], ["cl_b", 3], ["cl_r", 30]]) { const r = document.getElementById(id); r.value = v; r.dispatchEvent(new Event("input")); } });
      await page.waitForTimeout(400);
      const f = parseFloat(norm(await text(page, "#cl_f")).replace("٫", "."));
      ok("coulomb 2uC,3uC,30cm = 0.6 N", Math.abs(f - 0.6) < 0.01, String(f));
      ok("coulomb: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 7) Electric field: dipole (+-1 uC at +-0.6 m) -> E at the midpoint = 2 k q / r^2 = 50 kN/C, V = 0
    {
      const { page, errs } = await open("physics/electric-field");
      const box = await (await page.$("#eng canvas")).boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(400);
      const e = parseFloat(norm(await text(page, "#ef_E")).replace("٫", "."));
      const v = parseFloat(norm(await text(page, "#ef_V")).replace("٫", "."));
      ok("electric field at dipole midpoint = 50 kN/C", Math.abs(e - 50) < 0.5, String(e));
      ok("potential at dipole midpoint = 0", Math.abs(v) < 0.01, String(v));
      ok("electric field: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 8) Equation balancer: CH4 + O2 -> CO2 + H2O
    {
      const { page, errs } = await open("chemistry/equation-balancer");
      await page.fill("#eq_i", "C3H8 + O2 -> CO2 + H2O"); await page.waitForTimeout(300);
      const t = await text(page, "#eq_r");
      ok("balancer C3H8 + 5O2 -> 3CO2 + 4H2O", /C₃H₈ \+ 5O₂ → 3CO₂ \+ 4H₂O/.test(t), t);
      ok("balancer: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 9) Ohm: slope of the fitted V-I line equals R
    {
      const { page, errs } = await open("physics/ohm-law");
      await page.click(".kdata > summary");
      for (const v of [2, 4, 6, 8, 10]) { await page.evaluate(x => { const r = document.getElementById("oh_v"); r.value = x; r.dispatchEvent(new Event("input")); }, v); await page.waitForTimeout(120); await page.click(".kd-rec"); }
      await page.selectOption(".kd-x", { label: "جریان I (A)" }); await page.selectOption(".kd-y", { label: "ولتاژ V (ولت)" }); await page.waitForTimeout(300);
      const t = norm(await text(page, ".kd-fit"));
      const m = t.match(/شیب=([\d٫.]+)/);
      ok("ohm fitted slope = R = 12", !!m && Math.abs(parseFloat(m[1].replace("٫", ".")) - 12) < 0.05, t.slice(0, 120));
      ok("ohm: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 11) Acid/base indicators: phenolphthalein is colorless in acid and pink in a strong base.
    {
      const { page, errs } = await open("chemistry/acid-base-ph");
      const color = async value => {
        await page.locator("#ph_v").evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); }, String(value));
        await page.waitForTimeout(250);
        return page.locator("#ph_d .ktag").evaluate(el => getComputedStyle(el).backgroundColor);
      };
      const acid = await color(2.2), base = await color(12.5);
      ok("phenolphthalein colorless in acid", /233, 238, 245/.test(acid), acid);
      ok("phenolphthalein pink in strong base", /226, 48, 138/.test(base), base);
      ok("acid/base indicators: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 12) Series/parallel circuit: three parallel resistors 10,20,30 ohm at 12 V.
    {
      const { page, errs } = await open("physics/series-parallel");
      await page.locator("#sp_c .kchip").filter({ hasText: "موازی" }).click();
      await page.waitForTimeout(250);
      const e = parseFloat(norm(await text(page, "#sp_e")).replace("٫", "."));
      const i = parseFloat(norm(await text(page, "#sp_i")).replace("٫", "."));
      const p = parseFloat(norm(await text(page, "#sp_p")).replace("٫", "."));
      const expectedR = 1 / (1 / 10 + 1 / 20 + 1 / 30);
      ok("parallel equivalent resistance = 5.45 ohm", Math.abs(e - expectedR) < 0.02, String(e));
      ok("parallel total current = 2.2 A", Math.abs(i - 2.2) < 0.02, String(i));
      ok("parallel total power = 26.4 W", Math.abs(p - 26.4) < 0.15, String(p));
      ok("series/parallel circuit: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 13) Electrical energy: 60 W for 4 h/day over 30 days = 7.2 kWh.
    {
      const { page, errs } = await open("physics/electric-power");
      await page.evaluate(() => { for (const [id, value] of [["pw_p", 60], ["pw_h", 4], ["pw_d", 30]]) { const input = document.getElementById(id); input.value = String(value); input.dispatchEvent(new Event("input", { bubbles: true })); input.dispatchEvent(new Event("change", { bubbles: true })); } });
      await page.waitForTimeout(250);
      const kwh = parseFloat(norm(await text(page, "#pw_e")).replace("٫", "."));
      const cost = parseFloat(norm(await text(page, "#pw_c2")).replace("٫", "."));
      ok("electric energy = 7.2 kWh", Math.abs(kwh - 7.2) < 0.01, String(kwh));
      ok("electricity cost = 7200 toman at 1000/kWh", Math.abs(cost - 7200) < 1, String(cost));
      ok("electric power: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 14) Equation balancer: iron oxidation must conserve Fe and O atoms.
    {
      const { page, errs } = await open("chemistry/equation-balancer");
      await page.fill("#eq_i", "Fe + O2 -> Fe2O3");
      await page.waitForTimeout(350);
      const t = await text(page, "#eq_r");
      ok("balancer 4Fe + 3O2 -> 2Fe2O3", /4Fe \+ 3O₂ → 2Fe₂O₃/.test(t), t);
      ok("second balancing case: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
    // 10) Blood glucose: a healthy model returns close to the baseline after a meal
    {
      const { page, errs } = await open("biology/blood-glucose");
      await page.click("#bg_m"); await page.waitForTimeout(14000);
      const g = parseFloat(norm(await text(page, "#bg_g")).replace("٫", "."));
      ok("blood glucose returns near baseline (<=105)", g <= 105 && g >= 70, String(g));
      ok("blood glucose: no page errors", errs.length === 0, errs.join("|"));
      await page.close();
    }
  } catch (e) { console.log("FAIL unexpected error: " + e.message); failed++; }
  await browser.close();
  server.kill();
  console.log(failed ? `\n${failed} check(s) failed` : "\nAll scientific checks passed");
  process.exit(failed ? 1 : 0);
})();
