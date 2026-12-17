/* آزمون xr.js با WebXR و حسگر ساختگی. مرورگر واقعی (Chrome) و three.js واقعی اجرا می‌شوند،
   ولی جلسهٔ XR و حسگر جهت را شبیه‌سازی می‌کنیم: این آزمون هیچ هدست یا گوشی واقعی را نمی‌آزماید. */
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const SHOT = process.env.SHOT_DIR || "/tmp";
const MOCK = (support) => `
(() => {
  window.__xrReq = []; window.__sessions = [];
  class FakeSession extends EventTarget {
    constructor(m) { super(); this.mode = m; this.renderState = { baseLayer: null }; this.inputSources = []; this.cbs = []; this.n = 0; this.ended = false; this.environmentBlendMode = m === "immersive-ar" ? "alpha-blend" : "opaque"; this.visibilityState = "visible"; }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    async requestReferenceSpace(t) { return { type: t }; }
    requestAnimationFrame(cb) { const id = ++this.n; this.cbs.push([id, cb]); return id; }
    cancelAnimationFrame(id) { this.cbs = this.cbs.filter(c => c[0] !== id); }
    async end() { if (this.ended) return; this.ended = true; clearInterval(this.timer); this.dispatchEvent(new Event("end")); }
  }
  class XRWebGLLayer { constructor(s, gl, init) { this.framebuffer = null; this.framebufferWidth = gl.drawingBufferWidth; this.framebufferHeight = gl.drawingBufferHeight; this.init = init; }
    getViewport(v) { return { x: 0, y: 0, width: this.framebufferWidth, height: this.framebufferHeight }; } }
  window.XRWebGLLayer = XRWebGLLayer;
  const proj = new Float32Array([1.2,0,0,0, 0,1.6,0,0, 0,0,-1.002,-1, 0,0,-0.2002,0]);
  const ident = (x) => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,0,0,1]);
  const origMake = WebGLRenderingContext.prototype.makeXRCompatible;
  WebGLRenderingContext.prototype.makeXRCompatible = async function () {};
  WebGL2RenderingContext.prototype.makeXRCompatible = async function () {};
  const xr = {
    isSessionSupported: async (m) => (${JSON.stringify(support)})[m] === true,
    requestSession: async (m, o) => {
      window.__xrReq.push([m, JSON.parse(JSON.stringify(o || {}))]);
      if (window.__xrFail) throw new Error("NotAllowed");
      const s = new FakeSession(m); window.__sessions.push(s);
      s.timer = setInterval(() => {
        const cbs = s.cbs; s.cbs = [];
        const frame = { getViewerPose: () => ({ transform: { matrix: ident(0) }, views: [{ eye: "left", projectionMatrix: proj, transform: { matrix: ident(-0.03) } }, { eye: "right", projectionMatrix: proj, transform: { matrix: ident(0.03) } }] }), getPose: () => null };
        s.frames = (s.frames || 0) + 1; cbs.forEach(c => c[1](performance.now(), frame));
      }, 33);
      return s;
    }
  };
  Object.defineProperty(navigator, "xr", { value: xr, configurable: true });
})();`;

(async () => {
  const PORT = 4206, B = `http://127.0.0.1:${PORT}/`;
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: path.resolve(__dirname, ".."), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || undefined, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
  const URL3D = B + "physics/ohm-law/";
  async function open(ctxOpts, mock) {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 }, ...ctxOpts });
    // Chrome تازه requestPermission دارد و در حالت headless بدون مجوز رد می‌کند
    await ctx.grantPermissions(["accelerometer", "gyroscope", "magnetometer"]).catch(() => {});
    if (mock) await ctx.addInitScript(mock);
    const page = await ctx.newPage(); const errs = []; page.errs = errs;
    page.on("pageerror", e => errs.push(e.message)); page.on("console", m => { if (m.type() === "error" && !/403|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.goto(URL3D, { waitUntil: "load" }); await page.waitForSelector(".d3box canvas", { timeout: 20000 });
    return page;
  }
  try {
    // ---- 1) پشتیبانی کامل: دکمه‌ها و جلسهٔ AR/VR ----
    let page = await open({}, MOCK({ "immersive-ar": true, "immersive-vr": true }));
    await page.waitForSelector('.d3tb button[data-k="ar"]', { timeout: 8000 });
    const labels = await page.$$eval(".d3tb button", bs => bs.map(b => b.textContent));
    ok(labels.includes("واقعیت افزوده") && labels.includes("واقعیت مجازی"), "AR and VR buttons appear when the browser reports support: " + labels.join(" | "));
    ok(!labels.includes("نمای حسگر"), "sensor buttons hidden on a non-touch desktop");
    const rects = await page.$$eval(".d3tb button", bs => bs.map(b => { const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    let overlap = false; for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], b = rects[j]; if (a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1) overlap = true; }
    ok(!overlap, "toolbar buttons do not overlap (" + rects.length + " buttons)");
    await page.locator(".d3box").first().screenshot({ path: SHOT + "/xr-toolbar.png" });
    await page.evaluate(() => { const x = document.querySelector(".d3box canvas").__xr; window.__rc = 0; const o = x.R.render; x.R.render = function () { window.__rc++; return o.apply(this, arguments); }; });
    await page.click('.d3tb button[data-k="ar"]');
    await page.waitForFunction(() => document.querySelector(".d3box canvas").__xr.isXR(), null, { timeout: 8000 });
    const req = await page.evaluate(() => window.__xrReq[0]); ok(req[0] === "immersive-ar" && req[1].optionalFeatures.includes("local-floor"), "requestSession('immersive-ar', optionalFeatures local-floor)");
    let st = await page.evaluate(() => { const x = document.querySelector(".d3box canvas").__xr; return { pres: x.R.xr.isPresenting, bg: x.S.background, sc: x.S.scale.x, env: x.env.map(o => o.visible), fog: x.S.fog, btn: document.querySelector('.d3tb button[data-k="ar"]').textContent }; });
    ok(st.pres && st.bg === null && Math.abs(st.sc - 0.045) < 1e-9 && st.env.every(v => v === false) && st.fog === null, "AR: presenting, transparent background, model scaled to table size, environment hidden");
    ok(st.btn === "خروج از واقعیت افزوده", "AR button turns into an exit button");
    const c1 = await page.evaluate(() => window.__rc); await page.waitForTimeout(700); const c2 = await page.evaluate(() => window.__rc);
    ok(c2 - c1 >= 5, `XR frame loop renders (${c2 - c1} frames in 0.7 s)`);
    const framesSeen = await page.evaluate(() => window.__sessions[0].frames); ok(framesSeen > 5, "session frames delivered to three.js (" + framesSeen + ")");
    await page.click('.d3tb button[data-k="ar"]');
    await page.waitForFunction(() => !document.querySelector(".d3box canvas").__xr.isXR(), null, { timeout: 5000 });
    st = await page.evaluate(() => { const x = document.querySelector(".d3box canvas").__xr; return { pres: x.R.xr.isPresenting, bgSet: x.S.background !== null, sc: x.S.scale.x, pos: x.S.position.toArray(), env: x.env.map(o => o.visible), fog: !!x.S.fog, ended: window.__sessions[0].ended, btn: document.querySelector('.d3tb button[data-k="ar"]').textContent }; });
    ok(!st.pres && st.bgSet && st.sc === 1 && st.pos.every(v => v === 0) && st.env.every(v => v) && st.fog && st.ended && st.btn === "واقعیت افزوده", "exit restores scale, position, background, fog, environment and label");
    const c3 = await page.evaluate(() => window.__rc); await page.waitForTimeout(600); const c4 = await page.evaluate(() => window.__rc);
    ok(c4 - c3 >= 5, `normal rendering loop resumed after exit (${c4 - c3} frames)`);
    // VR
    await page.click('.d3tb button[data-k="vr"]'); await page.waitForFunction(() => document.querySelector(".d3box canvas").__xr.isXR(), null, { timeout: 8000 });
    st = await page.evaluate(() => { const x = document.querySelector(".d3box canvas").__xr; return { bg: x.S.background !== null, sc: x.S.scale.x, req: window.__xrReq[1][0] }; });
    ok(st.req === "immersive-vr" && st.bg && Math.abs(st.sc - 0.1) < 1e-9, "VR: immersive-vr session, background kept, scale 0.1");
    await page.evaluate(() => window.__sessions[1].end()); // پایان از سوی دستگاه (مثلاً دکمهٔ هدست)
    await page.waitForFunction(() => !document.querySelector(".d3box canvas").__xr.isXR(), null, { timeout: 5000 }); ok(true, "session ended by the device is handled");
    // رد شدن درخواست
    await page.evaluate(() => { window.__xrFail = true; }); await page.click('.d3tb button[data-k="ar"]'); await page.waitForTimeout(400);
    ok(!(await page.evaluate(() => document.querySelector(".d3box canvas").__xr.isXR())) && (await page.textContent('.d3tb button[data-k="ar"]')).includes("نپذیرفت"), "refused session: message shown, nothing changed");
    ok(page.errs.length === 0, "no page errors in AR/VR run " + page.errs.join(" | "));
    await page.context().close();

    // ---- 2) بدون پشتیبانی ----
    page = await open({}, MOCK({ "immersive-ar": false, "immersive-vr": false })); await page.waitForTimeout(1500);
    ok((await page.$$('.d3tb button[data-xr]')).length === 0, "no XR buttons when isSessionSupported is false");
    await page.context().close();
    page = await open({}, `Object.defineProperty(navigator,"xr",{value:undefined,configurable:true})`); await page.waitForTimeout(1500);
    ok((await page.$$('.d3tb button[data-xr]')).length === 0 && await page.evaluate(() => !navigator.xr), "no XR buttons and no errors when navigator.xr is missing");
    ok(page.errs.length === 0, "no page errors without WebXR " + page.errs.join("|"));
    await page.context().close();

    // ---- 3) حسگر جهت و دو چشمی روی دستگاه لمسی ----
    page = await open({ hasTouch: true, isMobile: true, viewport: { width: 820, height: 560 } }, null);
    await page.waitForSelector('.d3tb button[data-k="gyro"]', { timeout: 8000 });
    ok(await page.isVisible('.d3tb button[data-k="st"]'), "sensor and split-screen buttons appear on touch devices");
    await page.click('.d3tb button[data-k="gyro"]');
    let lastO = null;
    const sendO = (a, b, g) => { lastO = [a, b, g]; return page.evaluate(([a, b, g]) => { const e = new Event("deviceorientation"); e.alpha = a; e.beta = b; e.gamma = g; window.dispatchEvent(e); }, [a, b, g]); };
    const settle = async (pred) => { let L; for (let i = 0; i < 80; i++) { L = await look(); if (pred(L)) return L; if (lastO) await sendO(...lastO); await page.waitForTimeout(100); } return L; };
    const look = () => page.evaluate(() => { const x = document.querySelector(".d3box canvas").__xr, T = THREE, f = new T.Vector3(0, 0, -1).applyQuaternion(x.cam.quaternion); return { f: f.toArray().map(v => +v.toFixed(3)), p: x.cam.position.toArray().map(v => +v.toFixed(2)) }; });
    await sendO(40, 90, 0); let L = await settle(l => l.f[2] < -.9);
    ok(Math.abs(L.f[0]) < .01 && Math.abs(L.f[1]) < .01 && L.f[2] < -.99, "phone upright (beta 90): camera looks horizontally forward " + JSON.stringify(L.f));
    ok(Math.abs(L.p[2] - 12) < .1 || Math.abs(L.p[2]) > 5, "camera sits opposite its look direction, orbiting the model " + JSON.stringify(L.p));
    await sendO(40, 0, 0); L = await settle(l => l.f[1] < -.9);
    ok(Math.abs(L.f[0]) < .01 && L.f[1] < -.99 && Math.abs(L.f[2]) < .01, "phone flat (beta 0): camera looks straight down " + JSON.stringify(L.f));
    await sendO(130, 90, 0); L = await settle(l => l.f[0] < -.9);
    ok(L.f[0] < -.99 && Math.abs(L.f[1]) < .01 && Math.abs(L.f[2]) < .01, "turning the phone 90 degrees (alpha +90) turns the view left " + JSON.stringify(L.f));
    await page.click('.d3tb button[data-k="st"]'); await page.waitForTimeout(600);
    const split = await page.evaluate(() => {
      const x = document.querySelector(".d3box canvas").__xr, c = x.R.domElement; x.hooks.render(x.R, x.S, x.cam);
      const k = document.createElement("canvas"); k.width = c.width; k.height = c.height; const g = k.getContext("2d"); g.drawImage(c, 0, 0);
      const W = c.width, H = c.height, hw = W >> 1, L = g.getImageData(0, 0, hw, H).data, R = g.getImageData(hw, 0, hw, H).data; let lit = 0, diff = 0;
      for (let i = 0; i < L.length; i += 4) { const a = L[i] + L[i + 1] + L[i + 2], b = R[i] + R[i + 1] + R[i + 2]; if (a > 200) lit++; if (Math.abs(a - b) > 60) diff++; }
      return { set: typeof x.hooks.render === "function", lit, diff, px: L.length / 4 };
    });
    console.log("stereo halves:", JSON.stringify(split));
    ok(split.set && split.lit > 200 && split.diff > 20 && split.diff < split.px * 0.5, "split-screen: both halves drawn, with eye parallax (differing pixels " + split.diff + ")");
    await page.screenshot({ path: SHOT + "/xr-stereo.png" });
    await page.click('.d3tb button[data-k="st"]'); await page.click('.d3tb button[data-k="gyro"]'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => { const x = document.querySelector(".d3box canvas").__xr; return !x.hooks.pre && !x.hooks.render; }), "turning both modes off removes the hooks");
    ok(page.errs.length === 0, "no page errors in sensor run " + page.errs.join(" | "));
    // iOS: requestPermission
    await page.context().close();
    page = await open({ hasTouch: true, isMobile: true }, `window.__perm=0;DeviceOrientationEvent.requestPermission=async()=>{window.__perm++;return window.__deny?"denied":"granted"}`);
    await page.waitForSelector('.d3tb button[data-k="gyro"]'); await page.evaluate(() => { window.__deny = true; }); await page.click('.d3tb button[data-k="gyro"]'); await page.waitForTimeout(300);
    ok((await page.evaluate(() => window.__perm)) === 1 && (await page.textContent('.d3tb button[data-k="gyro"]')).includes("دسترسی") , "iOS-style permission requested on tap; denial reported");
    await page.evaluate(() => { window.__deny = false; }); await page.waitForTimeout(2600); await page.click('.d3tb button[data-k="gyro"]'); await page.waitForTimeout(300);
    ok((await page.evaluate(() => window.__perm)) === 2 && (await page.textContent('.d3tb button[data-k="gyro"]')) === "پایان نمای حسگر", "permission granted on retry -> sensor view on");
    await page.context().close();
  } catch (e) { ok(false, "exception " + e.message); }
  await browser.close(); server.kill(); console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
})();
