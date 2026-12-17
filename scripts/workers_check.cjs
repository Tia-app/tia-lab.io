const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
(async () => {
  const PORT = 4195;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined });
  let fail = 0;
  const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  try {
    const page = await browser.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push(e.message));
    page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    await page.goto(`http://127.0.0.1:${PORT}/404.html`);
    await page.addScriptTag({ path: path.resolve(__dirname, "../assets/tia-workers.js") });
    const r = await page.evaluate(async () => {
      const out = {};
      out.supported = TIA.workersSupported;
      const src = `task(function(d,ctx){var s=0;for(var i=0;i<d.n;i++){s+=i;if(i%1000000===0)ctx.progress(i/d.n)}return s})`;
      const pool = TIA.pool(src, 3);
      out.size = pool.size;
      const prog = [];
      const t0 = performance.now();
      const jobs = [1e6, 2e6, 3e6, 4e6, 5e6].map(n => pool.run({ n }, { onProgress: p => prog.push(p) }).promise);
      out.sums = await Promise.all(jobs);
      out.progressSeen = prog.length > 0;
      /* انتقال بافر */
      const p2 = TIA.pool(`task(function(d){var a=new Float64Array(d.buf);for(var i=0;i<a.length;i++)a[i]*=2;return {__transfer:[a.buffer],value:a.buffer}})`, 1);
      const f = new Float64Array([1, 2, 3]);
      const res = await p2.run({ buf: f.buffer }, { transfer: [f.buffer] }).promise;
      out.transferred = Array.from(new Float64Array(res));
      out.detached = f.buffer.byteLength === 0;
      /* لغو */
      const p3 = TIA.pool(`task(function(d,ctx){while(true){}})`, 1);
      const job = p3.run({});
      setTimeout(() => job.cancel(), 150);
      try { await job.promise; out.cancel = "resolved"; } catch (e) { out.cancel = e.message; }
      /* بعد از لغو، Worker تازه کار می‌کند */
      const p4 = TIA.pool(`task(function(d,ctx){if(d.boom)throw new Error('boom');return d.v*2})`, 1);
      out.after = await p4.run({ v: 21 }).promise;
      try { await p4.run({ boom: 1 }).promise; out.err = "resolved"; } catch (e) { out.err = e.message; }
      out.afterErr = await p4.run({ v: 4 }).promise;
      /* once */
      out.once = await TIA.once(`task(function(d){return d.a+d.b})`, { a: 2, b: 3 }).promise;
      [pool, p2, p3, p4].forEach(p => p.terminate());
      return out;
    });
    console.log(JSON.stringify(r));
    ok(r.supported, "Workers supported");
    ok(r.size === 3, "pool size 3");
    const exp = [1e6, 2e6, 3e6, 4e6, 5e6].map(n => n * (n - 1) / 2);
    ok(JSON.stringify(r.sums) === JSON.stringify(exp), "5 jobs on 3 workers return correct sums");
    ok(r.progressSeen, "progress messages arrive");
    ok(JSON.stringify(r.transferred) === "[2,4,6]" && r.detached, "transferable buffer round-trip and source detached");
    ok(r.cancel === "cancelled", "infinite job cancelled");
    ok(r.after === 42, "pool usable after cancel");
    ok(r.err === "boom" && r.afterErr === 8, "error surfaces and worker survives");
    ok(r.once === 5, "TIA.once");
    ok(errs.length === 0, "no console/page errors " + JSON.stringify(errs));
  } finally { await browser.close(); server.kill(); }
  process.exit(fail ? 1 : 0);
})();
