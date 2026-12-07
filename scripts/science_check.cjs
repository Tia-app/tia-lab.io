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
  } catch (e) { console.log("FAIL unexpected error: " + e.message); failed++; }
  await browser.close();
  server.kill();
  console.log(failed ? `\n${failed} check(s) failed` : "\nAll scientific checks passed");
  process.exit(failed ? 1 : 0);
})();
