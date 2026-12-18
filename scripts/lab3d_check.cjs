/* بررسی سه‌بعدی تیا: منظومهٔ صفحهٔ اصلی، تعامل، آیکون کارت‌ها، حالت بدون WebGL و ریلکس‌حرکت */
const { chromium } = require("playwright"); const { spawn } = require("child_process");
const PORT = 8796, B = `http://127.0.0.1:${PORT}/`; let fails = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const srv = spawn("python3", ["-m", "http.server", PORT, "-d", process.cwd()], { stdio: "ignore" });
const args = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
(async () => {
  await new Promise(r => setTimeout(r, 1000));
  const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args });
  const errs = [];
  const watch = p => { p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/403|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 120)); }); };

  /* ۱) دسکتاپ */
  let ctx = await br.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage(); watch(p);
  await p.goto(B, { waitUntil: "load" }); await p.waitForFunction(() => window.__tiaOrrery, null, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => !!window.__tiaOrrery), "منظومهٔ سه‌بعدی در صفحهٔ اصلی ساخته شد");
  ok(await p.evaluate(() => window.__tiaOrrery && window.__tiaOrrery.bodies.length === 10), "ده جرم برای ده آزمایشگاه");
  ok(await p.evaluate(() => !!document.querySelector(".hero-stage.h3d-on") && getComputedStyle(document.querySelector(".hero-stage .orbital")).display === "none"), "تصویر قدیمی کنار گذاشته شد");
  const lit = await p.evaluate(() => { const o = window.__tiaOrrery; o.renderer.render(o.scene, o.cam); const c = document.createElement("canvas"), cv = o.renderer.domElement; c.width = cv.width; c.height = cv.height; const x = c.getContext("2d"); x.drawImage(cv, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n / (c.width * c.height); });
  ok(lit > 0.02 && lit < 0.6, "بوم خالی نیست و همه‌جا پر هم نیست (" + lit.toFixed(3) + ")");
  /* هاور و کلیک روی یک جرم */
  await p.evaluate(() => { window.__opened = []; window.openLab = i => window.__opened.push(i); });
  const pos = await p.evaluate(() => { const o = window.__tiaOrrery, b = o.bodies[3]; o.scene.updateMatrixWorld(true); const v = new THREE.Vector3(); b.body.getWorldPosition(v); v.project(o.cam); const r = o.renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, lab: b.lab }; });
  await p.mouse.move(pos.x, pos.y); await p.waitForTimeout(250);
  const tip = await p.evaluate(() => { const t = document.querySelector(".h3d-tip"); return { hidden: t.hidden, text: t.textContent }; });
  ok(!tip.hidden && tip.text.length > 0, "با رفتن روی جرم، نام آزمایشگاه نمایش داده می‌شود: " + tip.text);
  const where = () => p.evaluate(i => { const o = window.__tiaOrrery, b = o.bodies.find(x => x.lab === i); o.scene.updateMatrixWorld(true); const v = new THREE.Vector3(); b.body.getWorldPosition(v); v.project(o.cam); const r = o.renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }, pos.lab);
  let q = await where(); await p.mouse.move(q.x, q.y); q = await where(); await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150);
  ok(await p.evaluate(l => window.__opened.includes(l), pos.lab), "کلیک روی جرم، آزمایشگاه " + pos.lab + " را باز می‌کند");
  /* کشیدن می‌چرخاند و کلیک حساب نمی‌شود */
  const rotY = () => p.evaluate(() => window.__tiaOrrery.scene.children.find(c => c.type === "Group").rotation.y);
  const rect = await p.evaluate(() => { const r = window.__tiaOrrery.renderer.domElement.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const before = await rotY();
  await p.mouse.move(rect.x - 60, rect.y + 150); await p.mouse.down(); await p.mouse.move(rect.x + 90, rect.y + 150, { steps: 8 }); await p.mouse.up();
  let after = before; for (let k = 0; k < 40 && Math.abs(after - before) <= 0.05; k++) { await p.waitForTimeout(100); after = await rotY(); }
  ok(Math.abs(after - before) > 0.05, "کشیدن، منظومه را می‌چرخاند");
  /* آیکون‌های کارت */
  await p.evaluate(() => { delete window.openLab; });
  await p.goto(B, { waitUntil: "load" }); await p.waitForFunction(() => window.__tiaOrrery, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(500);
  const n3 = await p.evaluate(() => document.querySelectorAll(".lab3d").length);
  ok(n3 >= 10, "آیکون سه‌بعدی روی کارت‌های آزمایشگاه (" + n3 + ")");
  ok(await p.evaluate(() => [...document.querySelectorAll(".lab3d")].every(i => i.src.startsWith("data:image/png") && i.src.length > 3000)), "تصویر هر آیکون واقعاً رندر شده است");
  /* تیلت */
  const card = await p.$(".lab"); await card.scrollIntoViewIfNeeded(); const bb = await card.boundingBox();
  await p.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.2); await p.waitForTimeout(150);
  ok(await card.evaluate(e => /rotateX/.test(e.style.transform)), "کارت با حرکت اشاره‌گر تیلت سه‌بعدی می‌گیرد");
  await p.mouse.move(5, 5); await p.waitForTimeout(150);
  ok(await card.evaluate(e => e.style.transform === ""), "با رفتن اشاره‌گر، کارت به حالت عادی برمی‌گردد");
  await ctx.close();

  /* ۲) موبایل */
  ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); p = await ctx.newPage(); watch(p);
  await p.goto(B, { waitUntil: "load" }); await p.waitForFunction(() => window.__tiaOrrery, null, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => !!window.__tiaOrrery), "منظومه در موبایل هم ساخته شد");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "سرریز افقی در موبایل ندارد");
  await ctx.close();

  /* ۳) بدون WebGL: تصویر قبلی می‌ماند */
  ctx = await br.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (/webgl/i.test(t)) return null; return g.call(this, t, ...a); }; });
  p = await ctx.newPage(); const e2 = []; p.on("pageerror", e => e2.push(e.message));
  await p.goto(B, { waitUntil: "load" }); await p.waitForTimeout(2500);
  ok(!(await p.evaluate(() => !!window.__tiaOrrery)) && (await p.evaluate(() => getComputedStyle(document.querySelector(".hero-stage .orbital")).display !== "none")), "بدون WebGL تصویر قبلی نمایش داده می‌شود");
  ok(e2.length === 0, "بدون WebGL خطایی نیست " + JSON.stringify(e2));
  await ctx.close();

  /* ۴) کاهش حرکت */
  ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" }); p = await ctx.newPage(); watch(p);
  await p.goto(B, { waitUntil: "load" }); await p.waitForFunction(() => window.__tiaOrrery, null, { timeout: 15000 }).catch(() => {});
  const r1 = await p.evaluate(() => window.__tiaOrrery.bodies[0].spin.rotation.y); await p.waitForTimeout(700);
  const r2 = await p.evaluate(() => window.__tiaOrrery.bodies[0].spin.rotation.y);
  ok(r1 === r2, "با کاهش حرکت، مدارها نمی‌چرخند");
  await ctx.close();

  /* ۵) صفحهٔ ماژول: سه‌بعدی سنگین بی‌دلیل بار نمی‌شود */
  ctx = await br.newContext({ viewport: { width: 1280, height: 800 } }); p = await ctx.newPage(); watch(p);
  await p.goto(B + "math/prime-check/", { waitUntil: "load" }); await p.waitForTimeout(1800);
  ok(!(await p.evaluate(() => !!window.__tiaOrrery)), "منظومهٔ صفحهٔ اصلی در صفحهٔ ماژول ساخته نمی‌شود");
  await ctx.close();

  ok(errs.length === 0, "بدون خطای کنسول/صفحه " + JSON.stringify(errs.slice(0, 3)));
  await br.close(); srv.kill(); console.log(fails ? "FAILED " + fails : "ALL PASS"); process.exit(fails ? 1 : 0);
})();
