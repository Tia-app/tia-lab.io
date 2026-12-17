const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
(async () => {
  const PORT = 4205, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  try {
    const page = await (await browser.newContext({ viewport: { width: 1100, height: 900 } })).newPage();
    const errs = []; page.on("pageerror", e => errs.push(e.message));
    const bodies = [];
    await page.route("**/tia-ai-api.ghtaha1391.workers.dev/**", async route => {
      const req = route.request(); bodies.push(req.postData());
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ success: true, answer: "پاسخ آزمایشی", sources: [] }) });
    });
    await page.goto(B + "physics/ohm-law/", { waitUntil: "load" }); await page.waitForTimeout(2500);
    await page.evaluate(() => { const r = [...document.querySelectorAll(".tool input[type=range]")].find(x => x.closest("label").textContent.includes("ولتاژ")); r.value = 9; r.dispatchEvent(new Event("input", { bubbles: true })); });
    const ctx = await page.evaluate(() => window.__tiaPageContext());
    ok(ctx && ctx.module.includes("قانون اهم") && ctx.controls.some(c => c.label.includes("ولتاژ") && c.value === "9") && ctx.readouts.some(r => r.label.includes("جریان")), "page context collects module, slider values and readouts: " + JSON.stringify(ctx).slice(0, 200));
    ok(JSON.stringify(ctx).length < 2000, "context size " + JSON.stringify(ctx).length + " chars");
    await page.locator("#tia-ai-root").locator("css=.launcher").click();
    ok(await page.locator("#tia-ai-root").locator("css=#seeRow").isVisible(), "see-page toggle visible on module page");
    const ta = page.locator("#tia-ai-root").locator("css=#input"); await ta.fill("جریان چقدر است؟"); await page.locator("#tia-ai-root").locator("css=#send").click();
    await page.waitForFunction(() => document.querySelector("#tia-ai-root").shadowRoot.textContent.includes("پاسخ آزمایشی"));
    const b1 = JSON.parse(bodies[0]); ok(b1.context && b1.context.controls.some(c => c.value === "9") && b1.message === "جریان چقدر است؟", "request carries the live context");
    await page.locator("#tia-ai-root").locator("css=#seepage").uncheck(); await ta.fill("سلام"); await page.locator("#tia-ai-root").locator("css=#send").click();
    await page.waitForFunction(() => document.querySelector("#tia-ai-root").shadowRoot.querySelectorAll(".row.bot .msg").length >= 2);
    ok(JSON.parse(bodies[1]).context === undefined, "toggle off -> no context sent");
    await page.goto(B + "quiz/", { waitUntil: "load" }); await page.waitForTimeout(500);
    ok(await page.evaluate(() => !window.__tiaPageContext || window.__tiaPageContext() === null) , "non-module page: no context");
    ok(errs.length === 0, "no page errors " + errs.join("|"));
  } catch (e) { ok(false, "exception " + e.message); }
  await browser.close(); server.kill(); console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
})();
