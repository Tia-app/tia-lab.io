const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");

(async () => {
  const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], {
    cwd: path.resolve(__dirname, ".."),
    stdio: "ignore"
  });
  let browser;
  try {
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        const response = await fetch("http://127.0.0.1:4173/");
        const body = await response.arrayBuffer();
        if (response.ok && body.byteLength > 0) { ready = true; break; }
      } catch (_) {}
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (!ready) throw new Error("Local test server did not start.");

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const pageErrors = [];
    const consoleErrors = [];
    page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("pageerror", error => pageErrors.push(error.stack || error.message));

    await page.addInitScript(() => {
      window.__scriptLoadErrors = [];
      window.addEventListener("error", event => window.__scriptLoadErrors.push({ message: event.message, source: event.filename, line: event.lineno, column: event.colno }));
      localStorage.setItem("tia_hist", "{broken-json");
      localStorage.setItem("tia_favs", JSON.stringify({ unexpected: true }));
      localStorage.setItem("tia_theme", "dark");
    });

    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    await page.waitForSelector("#view-home.active");
    const labCards = await page.locator("#homeCards .lab").count();
    if (labCards !== 10) { const scriptLoadErrors = await page.evaluate(() => window.__scriptLoadErrors || []); throw new Error(`Expected 10 home lab cards, found ${labCards}.\nPage errors: ${pageErrors.join(" | ") || "none"}\nScript errors: ${JSON.stringify(scriptLoadErrors)}\nConsole errors: ${consoleErrors.join(" | ") || "none"}`); }

    for (const view of ["labs", "favorites", "history", "dashboard"]) {
      await page.locator(`#side [data-view="${view}"]`).click();
      await page.waitForFunction(
        name => document.querySelectorAll(".view.active").length === 1 &&
          document.querySelector("#view-" + name)?.classList.contains("active"),
        view
      );
    }

    await page.locator('#side [data-view="home"]').click();
    await page.waitForSelector("#view-home.active");

    // Quick tools must return to the view from which they were opened.
    for (const view of ["home", "labs", "dashboard"]) {
      if (view !== "home") {
        await page.locator(`#side [data-view="${view}"]`).click();
        await page.waitForSelector(`#view-${view}.active`);
      }
      for (const id of ["calculator", "prime", "converter"]) {
        await page.locator(`#side [data-quick="${id}"]`).click();
        await page.waitForSelector("#view-tool.active");
        await page.locator("#toolBack").click();
        await page.waitForSelector(`#view-${view}.active`);
      }
    }
    await page.locator('#side [data-view="home"]').click();
    await page.waitForSelector("#view-home.active");
    await page.locator('#view-home [data-quick="graph"]').click();
    await page.waitForSelector("#view-tool.active");
    await page.locator("#toolBack").click();
    await page.waitForSelector("#view-home.active");

    if (pageErrors.length) {
      throw new Error("Browser JavaScript errors:\\n" + pageErrors.join("\\n"));
    }

    // The standalone learning quiz must load, accept answers, and persist its result.
    await page.goto("http://127.0.0.1:4173/quiz/", { waitUntil: "networkidle" });
    await page.locator("#start").click();
    for (let question = 0; question < 10; question++) {
      await page.locator("#answers .answer").first().click();
      await page.locator("#next").waitFor({ state: "visible" });
      await page.locator("#next").click();
    }
    await page.locator("#result.active").waitFor();
    const attempts = await page.locator("#attempts").textContent();
    if (!attempts || !attempts.trim()) throw new Error("Quiz attempt count was not saved.");

    // every module opens without a script error (catches id collisions between shared panels and module code)
    const modErrors = []; let cur = "";
    page.on("pageerror", e => { if (!/Transition was skipped|document is sandboxed/.test(e.message)) modErrors.push(cur + ": " + e.message + " @ " + String(e.stack).split("\n").slice(1, 3).join(" ; ")); });
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    const counts = await page.evaluate(() => labs.map(l => l.mods.length));
    for (let li = 0; li < counts.length; li++) {
      for (let mi = 0; mi < counts[li]; mi++) {
        cur = li + "-" + mi; await page.evaluate(([a, b]) => openModule(a, b), [li, mi]);
        await page.waitForTimeout(120);
      }
    }
    if (modErrors.length) throw new Error("Module errors: " + modErrors.slice(0, 3).join(" | "));

    console.log("PASS: home renders, invalid stored JSON is tolerated, and labs/favorites/history/dashboard navigation and the learning quiz work.");
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
