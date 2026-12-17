const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const SHOT = process.env.SHOT_DIR || "/tmp";
(async () => {
  const PORT = 4202, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  try {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 1000 }, acceptDownloads: true });
    const page = await ctx.newPage();
    const errs = []; page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/403|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.clock.install({ time: Date.now() });
    await page.goto(B + "quiz/", { waitUntil: "load" });
    ok(await page.locator("#examHub").isVisible(), "exam hub visible");
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("tia_exam_v1") || "null"));
    // adaptive: answer 10, alternate wrong/right by key choice, count classes
    await page.click("#exAdaptive");
    let wrong = 0, right = 0;
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press(i % 2 ? "1" : "2");
      const w = await page.locator(".answer.wrong").count(); if (w) wrong++; else right++;
      await page.click("#next");
    }
    await page.waitForSelector("#result.active");
    let st = await state();
    const answered = Object.values(st.th).reduce((a, t) => a + t.n, 0), boxes = Object.keys(st.box).length;
    ok(answered === 10, "engine recorded 10 answers (" + answered + ")");
    ok(boxes === wrong, `wrong answers enrolled in review boxes (${boxes} == ${wrong})`);
    ok(st.hist.length === 1 && st.hist[0].kind === "adaptive" && st.hist[0].n === 10, "history has the adaptive session");
    ok((await page.textContent("#exHist")).includes("تطبیقی"), "history shown in dashboard");
    await page.screenshot({ path: SHOT + "/exam-hub.png", fullPage: true });
    // review: advance clock 2 days -> all boxed are due
    await page.goto(B + "quiz/", { waitUntil: "load" });
    ok(await page.locator("#exReview").isDisabled(), "review disabled while nothing is due");
    await page.clock.fastForward(2 * 86400000 + 1000);
    await page.evaluate(() => 0);
    await page.reload({ waitUntil: "load" });
    // reload resets clock to real; emulate due by editing stored due dates
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("tia_exam_v1")); Object.values(s.box).forEach(b => b.due = 1); localStorage.setItem("tia_exam_v1", JSON.stringify(s)); });
    await page.reload({ waitUntil: "load" });
    ok(!(await page.locator("#exReview").isDisabled()), "review enabled when boxes are due");
    await page.click("#exReview");
    const first = await page.textContent("#counter"); ok(/۱ از/.test(first), "review session started: " + first);
    // answer all with key 1, finish
    const n = boxes; for (let i = 0; i < n; i++) { await page.keyboard.press("1"); await page.click("#next"); }
    await page.waitForSelector("#result.active"); ok(true, "review session finished");
    // mock: no feedback, advances at once
    await page.reload({ waitUntil: "load" });
    await page.click("#exMock");
    ok(await page.locator("#timer").isVisible(), "timer visible in mock");
    await page.keyboard.press("1"); await page.waitForTimeout(200);
    ok((await page.locator(".answer.correct, .answer.wrong").count()) === 0 && /۲ از ۲۰/.test(await page.textContent("#counter")), "mock: no feedback, moved to question 2");
    // time runs out
    await page.clock.fastForward(21 * 60000);
    await page.waitForSelector("#result.active", { timeout: 5000 });
    const sum = await page.textContent("#summary"); ok(/۲۰ پرسش/.test(sum), "time-up finishes the mock: " + sum);
    st = await state(); const last = st.hist[st.hist.length - 1]; ok(last.kind === "mock" && last.n === 20, "mock session recorded with 20 questions");
    // export / import
    await page.goto(B + "quiz/", { waitUntil: "load" });
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#exExport")]);
    const f = await dl.path(); const txt = require("fs").readFileSync(f, "utf8"); ok(JSON.parse(txt).app === "tia-lab-exam", "export downloads a backup file");
    await page.evaluate(() => localStorage.removeItem("tia_exam_v1")); await page.reload({ waitUntil: "load" });
    await page.setInputFiles("#exFile", f); await page.waitForTimeout(500);
    ok((await state()).hist.length >= 3, "import restores history (" + (await state()).hist.length + " sessions)");
    require("fs").writeFileSync("/tmp/bad.json", "{nope"); await page.setInputFiles("#exFile", "/tmp/bad.json"); await page.waitForTimeout(300);
    ok((await page.textContent("#exMsg")).includes("معتبر"), "bad file shows an error");
    // old quiz still works
    await page.click("#start"); await page.keyboard.press("1"); ok(await page.locator("#next").isVisible(), "classic quiz still works");
    ok(errs.length === 0, "no console errors " + errs.join(" | "));
  } catch (e) { ok(false, "exception " + e.message); }
  await browser.close(); server.kill(); console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
})();
