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
    const context = await browser.newContext({ serviceWorkers: "block" });
    const page = await context.newPage();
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
    const registryStats = await page.evaluate(() => ({ labs: labs.length, modules: labs.reduce((n, lab) => n + lab.mods.length, 0), metric: document.querySelector("#modN")?.textContent || "", filter: document.querySelector("#labCount")?.textContent || "" }));
    const metricNumber = registryStats.metric.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    if (registryStats.labs !== 10 || registryStats.modules !== 204 || Number(metricNumber) !== registryStats.modules || !registryStats.filter.includes("۲۰۴")) throw new Error("Homepage counters do not match the live registry: " + JSON.stringify(registryStats));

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

    // A standalone experiment page must return to the repository home from its sidebar.
    await page.goto("http://127.0.0.1:4173/math/sieve/", { waitUntil: "networkidle" });
    await page.locator('#side [data-view="home"]').click();
    await page.waitForURL("http://127.0.0.1:4173/");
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
    const graphShortcut = page.locator('#view-home [data-quick="graph"]');
    await graphShortcut.evaluate(el => {
      el.scrollIntoView({ block: "center" });
      el.click();
    });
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
    page.on("pageerror", e => { if (!/Transition was skipped|document is sandboxed|Service worker is disabled because the context is sandboxed/.test(e.message)) modErrors.push(cur + ": " + e.message + " @ " + String(e.stack).split("\n").slice(1, 3).join(" ; ")); });
    await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
    const counts = await page.evaluate(() => labs.map(l => l.mods.length));
    for (let li = 0; li < counts.length; li++) {
      for (let mi = 0; mi < counts[li]; mi++) {
        cur = li + "-" + mi; await page.evaluate(([a, b]) => openModule(a, b), [li, mi]);
        await page.waitForTimeout(120);
      }
    }
    if (modErrors.length) throw new Error("Module errors: " + modErrors.slice(0, 3).join(" | "));

    // Reset page-level diagnostics: earlier sandboxed module frames can emit expected SecurityErrors.
    pageErrors.length = 0;
    consoleErrors.length = 0;

    // The SPA must hand its active module to Tia AI before navigation.
    await page.evaluate(() => { localStorage.removeItem("tia_ai_context"); openModule(2, 15); });
    await page.locator('#side a[href="ai-chat/"]').click();
    await page.waitForURL("http://127.0.0.1:4173/ai-chat/");
    const savedLabContext = await page.evaluate(() => JSON.parse(localStorage.getItem("tia_ai_context") || "null"));
    if (!savedLabContext || savedLabContext.lab !== "فیزیک" || savedLabContext.module !== "مدار متوالی و موازی") throw new Error("SPA did not save the active lab context before opening Tia AI.");
    // The full Tia AI workspace must render its real brand mark and custom sphere without calling the API.
    await page.waitForLoadState("domcontentloaded");
    await page.locator(".welcome-grid").waitFor({ timeout: 15000 });
    const aiUi = await page.evaluate(() => ({
      title: document.title,
      sidebarLogoWidth: document.querySelector(".brand .logo img")?.naturalWidth || 0,
      orbLogoWidth: document.querySelector(".art-core .tia-core-logo")?.naturalWidth || 0,
      suggestions: document.querySelectorAll(".suggestions .suggestion").length,
      hasComposer: !!document.querySelector("#prompt"),
      hasHistory: !!document.querySelector("#chatList"),
      hasMemory: !!document.querySelector("#openMem"),
      hasWebSearch: !!document.querySelector("#btnSearch"),
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 2
    }));
    if (aiUi.sidebarLogoWidth < 80 || aiUi.orbLogoWidth < 80 || aiUi.suggestions !== 3 ||
        !aiUi.hasComposer || !aiUi.hasHistory || !aiUi.hasMemory || !aiUi.hasWebSearch || aiUi.horizontalOverflow) {
      throw new Error("Tia AI workspace check failed: " + JSON.stringify(aiUi));
    }
    if (!(await page.locator("#labContext").isVisible()) || !(await page.locator("#labContextText").innerText()).includes("مدار متوالی و موازی")) throw new Error("Active lab context was not shown in Tia AI.");
    await page.locator("#openSet").click();
    await page.locator("#dSet[open]").waitFor();
    await page.locator("#sTheme").selectOption("dark");
    if (await page.locator("html").getAttribute("data-theme") !== "dark") throw new Error("AI chat dark theme control failed.");
    await page.locator("#dSet [data-close]").last().click();
    await page.locator("#btnSearch").click();
    if (await page.locator("#btnSearch").getAttribute("aria-pressed") !== "true") throw new Error("AI chat web-search toggle failed.");
    await page.locator("#btnMem").click();
    if (await page.locator("#btnMem").getAttribute("aria-pressed") !== "false") throw new Error("AI chat memory toggle failed.");
    await page.locator("#newChat").click();
    if (!await page.locator("#activeTitle").innerText().then(x => x.includes("گفت"))) throw new Error("AI chat new-conversation control failed.");
    let aiRequest = null;
    await page.route("https://tia-ai-api.ghtaha1391.workers.dev/chat", async route => {
      aiRequest = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, answer: "زمینهٔ آزمایشگاه دریافت شد." }) });
    });
    await page.locator("#prompt").fill("این مدار چه چیزی را نشان می‌دهد؟");
    await page.locator("#send").click();
    await page.locator(".message.assistant").waitFor({ timeout: 10000 });
    if (!aiRequest || !aiRequest.message.includes("مدار متوالی و موازی") || !aiRequest.message.includes("آزمایشگاه: فیزیک")) throw new Error("Active lab context was not sent with the AI request.");
    await page.locator("#clearLabContext").click();
    if (await page.locator("#labContext").isVisible()) throw new Error("Clear lab context control failed.");
    // Standalone module pages pass their context through the same-origin referrer.
    await page.goto("http://127.0.0.1:4173/physics/series-parallel/", { waitUntil: "networkidle" });
    await page.locator('#side a[href="ai-chat/"]').click();
    await page.waitForURL("http://127.0.0.1:4173/ai-chat/");
    await page.waitForFunction(() => document.querySelector("#labContext")?.style.display === "flex", null, { timeout: 10000 });
    const referrerContext = await page.evaluate(() => JSON.parse(localStorage.getItem("tia_ai_context") || "null"));
    if (!referrerContext || referrerContext.lab !== "فیزیک" || !referrerContext.module.includes("مدار متوالی و موازی")) throw new Error("Standalone module referrer did not populate Tia AI context.");
    if (pageErrors.length) throw new Error("AI chat JavaScript errors: " + pageErrors.join(" | "));

    console.log("PASS: home, navigation, all modules, quiz, and branded AI workspace interactions work.");
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
