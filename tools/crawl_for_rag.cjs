/* خزیدن در صفحه‌های سایت (بعد از اجرای جاوااسکریپت) و ذخیرهٔ متن برای ساخت نمایهٔ RAG.
   خروجی: tools/rag_pages.json . اجرا: NODE_PATH=... node tools/crawl_for_rag.cjs */
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "..");
(async () => {
  const PORT = 4204, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  let urls = [...sm.matchAll(/<loc>https:\/\/tia-app\.github\.io\/tia-lab\.io\/([^<]*)<\/loc>/g)].map(m => m[1]).filter(u => u && !/^(sim|ai-chat)\//.test(u) || /^sim\/[^/]+\/$/.test(u));
  urls = [...new Set(urls)];
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  const out = []; let idx = 0;
  async function worker() {
    const ctx = await browser.newContext(); const page = await ctx.newPage();
    await page.route(/accounts\.google|googletagmanager|fonts\.g/, r => r.abort());
    while (idx < urls.length) {
      const u = urls[idx++];
      try {
        await page.goto(B + u, { waitUntil: "load", timeout: 30000 });
        await page.waitForTimeout(1600);
        const d = await page.evaluate(() => {
          const meta = n => (document.querySelector(`meta[name="${n}"]`) || {}).content || "";
          const root = document.querySelector(".tool") || document.querySelector("main") || document.body;
          const c = root.cloneNode(true);
          c.querySelectorAll("script,style,svg,canvas,button,select,option,input,textarea,nav,footer,.sfoot,.msn,.kdata,.offpack,#tiaAiRoot,[hidden]").forEach(n => n.remove());
          const heads = [...c.querySelectorAll("h1,h2,h3")].map(h => h.textContent.trim()).filter(Boolean);
          return { title: document.title, desc: meta("description"), heads, text: (() => { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), parts = []; let n; while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t) parts.push(t); } return parts.join(" ").replace(/\s+/g, " "); })() };
        });
        out.push({ url: u, ...d });
      } catch (e) { out.push({ url: u, error: String(e.message).slice(0, 120) }); }
    }
    await ctx.close();
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  out.sort((a, b) => a.url.localeCompare(b.url));
  fs.writeFileSync(path.join(__dirname, "rag_pages.json"), JSON.stringify(out));
  console.log("pages", out.length, "errors", out.filter(o => o.error).length, "avg chars", Math.round(out.reduce((s, o) => s + (o.text || "").length, 0) / out.length));
  await browser.close(); server.kill();
})();
