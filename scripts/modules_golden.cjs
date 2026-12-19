/* امضای ساختاری هر صفحهٔ ماژول: برای مقایسهٔ قبل و بعد از بازآرایی فایل‌ها.
   node scripts/modules_golden.cjs record out.json   |   node scripts/modules_golden.cjs compare golden.json */
const { chromium } = require("playwright"); const { spawn } = require("child_process"); const fs = require("fs"), crypto = require("crypto"), vm = require("vm");
const PORT = +(process.env.PORT || 8821), B = `http://127.0.0.1:${PORT}/`, ROOT = process.cwd();
const mode = process.argv[2], file = process.argv[3]; const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const ctx0 = { window: {}, document: { querySelector: () => null }, location: { href: "http://x/" }, URL }; vm.createContext(ctx0); vm.runInContext(fs.readFileSync(ROOT + "/assets/routes.js", "utf8"), ctx0); const R = ctx0.window.ROUTES;
const urls = []; R.l.forEach((l, i) => R.m[i].forEach((m, j) => urls.push({ key: i + "-" + j, url: l + "/" + m + "/" })));
const srv = spawn("python3", ["-m", "http.server", PORT, "-d", ROOT], { stdio: "ignore" });
const h = s => crypto.createHash("md5").update(s).digest("hex").slice(0, 8);
(async () => {
  await new Promise(r => setTimeout(r, 900));
  const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await br.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block" }); const out = {};
  const todo = urls.filter(u => !only || only.test(u.url));
  for (const u of todo) {
    const p = await ctx.newPage(); const errs = [];
    p.on("pageerror", e => errs.push(e.message.slice(0, 100))); p.on("console", m => { if (m.type() === "error" && !/403|Failed to load resource/.test(m.text())) errs.push("c:" + m.text().slice(0, 100)); });
    p.on("response", r => { if (r.url().startsWith(B) && r.status() >= 400) errs.push(r.status() + " " + r.url().slice(B.length)); });
    try {
      await p.goto(B + u.url, { waitUntil: "load" });
      await p.waitForFunction(() => document.querySelector(".tool") , null, { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(1500);
      const sig = await p.evaluate(key => {
        const t = document.querySelector(".tool"); if (!t) return { noTool: true };
        const tags = {}; t.querySelectorAll("*").forEach(e => tags[e.tagName] = (tags[e.tagName] || 0) + 1);
        const ids = [...t.querySelectorAll("[id]")].map(e => e.id).sort().join(",");
        const heads = [...t.querySelectorAll("h1,h2,h3,h4,label,button")].map(e => (e.textContent || "").trim().slice(0, 40)).join("|");
        const d3 = t.querySelectorAll(".d3box canvas,canvas.d3").length;
        const [a, b] = key.split("-").map(Number);
        return { tags, ids, heads, d3, canv: t.querySelectorAll("canvas").length, svg: t.querySelectorAll("svg").length, E: !!(window.TIA && TIA.E && TIA.E[key]), has3d: !!(window.TIA && TIA.has3d && TIA.has3d(key)), live: !!(window.TIA && TIA.LIVE && TIA.LIVE[key]), about: !!(window.ABOUT && ABOUT[key]), txt: t.innerText.length };
      }, u.key);
      const s = { ...sig, errs }; s.tags = sig.tags; out[u.key] = s;
    } catch (e) { out[u.key] = { fatal: e.message.slice(0, 80), errs }; }
    await p.close();
  }
  await br.close(); srv.kill();
  if (mode === "record") { fs.writeFileSync(file, JSON.stringify(out)); console.log("recorded", Object.keys(out).length); return; }
  const g = JSON.parse(fs.readFileSync(file, "utf8")); let bad = 0; const diffs = [];
  const nh = h => (h || "").split("|").map(x => x.replace(/[0-9۰-۹]+/g, "")).sort().join("|"); /* ترتیب گزینه‌ها و درصد پیشرفت انیمیشن تصادفی/زمان‌دار است */
  for (const k of Object.keys(out)) { const a = { ...g[k] }, b = { ...out[k] }; if (!g[k]) continue; a.heads = nh(a.heads); b.heads = nh(b.heads); const why = [];
    if (b.fatal || b.noTool) why.push("fatal/noTool");
    if (JSON.stringify(b.errs) !== JSON.stringify(a.errs)) why.push("errs " + JSON.stringify(b.errs).slice(0, 120));
    for (const f of ["ids", "heads", "d3", "canv", "svg", "E", "has3d", "live", "about"]) if (JSON.stringify(a[f]) !== JSON.stringify(b[f])) why.push(f === "heads" ? "heads[" + "?" + "]" : f);
    if (JSON.stringify(a.tags) !== JSON.stringify(b.tags)) { const dt = Object.keys({ ...a.tags, ...b.tags }).filter(t => (a.tags && a.tags[t]) !== (b.tags && b.tags[t])); why.push("tags:" + dt.join(",")); }
    if (why.length) { bad++; diffs.push(k + " " + why.join("; ")); } }
  diffs.slice(0, 40).forEach(d => console.log("DIFF", d)); console.log(bad ? "DIFFERENT " + bad + "/" + Object.keys(out).length : "SAME " + Object.keys(out).length);
  process.exit(bad ? 1 : 0);
})();
