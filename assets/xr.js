/* آزمایشگاه تیا: واقعیت افزوده و مجازی برای صحنه‌های سه‌بعدی.
   به نوار ابزار هر صحنه (ساخته‌شده در scene3d3.js و در el.__xr عرضه‌شده) دکمه می‌افزاید:
   «واقعیت افزوده» و «واقعیت مجازی» (WebXR، فقط اگر مرورگر پشتیبانی کند)، «نمای حسگر» (جهت‌یابی با حسگر گوشی)
   و «دو چشمی» (دو نیمهٔ صفحه برای قاب‌های شبیه کاردبرد). */
(function (root) {
  "use strict";
  if (!root.document || root.__tiaXR) return;
  root.__tiaXR = true;
  var THREE = function () { return root.THREE; };
  var support = { ar: false, vr: false, probed: false };

  function probe() {
    if (support.probedP) return support.probedP;
    support.probedP = (async function () {
      var xr = root.navigator && root.navigator.xr;
      if (xr && typeof xr.isSessionSupported === "function") {
        try { support.ar = !!(await xr.isSessionSupported("immersive-ar")); } catch (_) { }
        try { support.vr = !!(await xr.isSessionSupported("immersive-vr")); } catch (_) { }
      }
      support.probed = true; return support;
    })();
    return support.probedP;
  }
  var hasSensor = function () { return "DeviceOrientationEvent" in root && (root.navigator.maxTouchPoints > 0 || /Android|iPhone|iPad/i.test(root.navigator.userAgent || "")); };

  /* ---------- جهت‌یابی با حسگر ---------- */
  var orient = { alpha: 0, beta: 0, gamma: 0, has: false, a0: null, on: 0 };
  function onOrient(e) {
    if (e.alpha == null && e.beta == null) return;
    orient.alpha = e.alpha || 0; orient.beta = e.beta || 0; orient.gamma = e.gamma || 0; orient.has = true;
    if (orient.a0 === null) orient.a0 = orient.alpha;
  }
  async function needSensor() {
    var D = root.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === "function") {          // iOS 13+: باید با لمس کاربر صدا زده شود
      var r = await D.requestPermission();
      if (r !== "granted") throw new Error("denied");
    }
    if (!orient.on++) { root.addEventListener("deviceorientation", onOrient, true); }
  }
  function releaseSensor() { if (orient.on > 0 && !--orient.on) { root.removeEventListener("deviceorientation", onOrient, true); orient.has = false; orient.a0 = null; } }
  function screenAngle() { var s = root.screen && root.screen.orientation; return (s && typeof s.angle === "number" ? s.angle : (root.orientation || 0)) * Math.PI / 180; }
  /* کواترنیون دستگاه (همان ریاضی DeviceOrientationControls در three.js) */
  function deviceQuat(q) {
    var T = THREE(), d = Math.PI / 180;
    var e = new T.Euler((orient.beta) * d, (orient.alpha - (orient.a0 || 0)) * d, -(orient.gamma) * d, "YXZ");
    q.setFromEuler(e);
    q.multiply(new T.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)));              // دوربین به‌جای پشت دستگاه، از پشت می‌نگرد
    q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -screenAngle()));
    return q;
  }
  function gyroPre(cam, r) {
    if (!orient.has) return;
    var T = THREE(), q = deviceQuat(new T.Quaternion()), fwd = new T.Vector3(0, 0, -1).applyQuaternion(q);
    cam.position.copy(fwd).multiplyScalar(-(r || 12));
    cam.quaternion.copy(q);
  }

  /* ---------- دو چشمی ---------- */
  function stereoRender(x) {
    var T = THREE(), L = new T.PerspectiveCamera(), Rc = new T.PerspectiveCamera(), v = new T.Vector2(), right = new T.Vector3();
    return function (R, S, cam) {
      R.getSize(v); var w = v.x, h = v.y, sep = 0.35;
      right.set(1, 0, 0).applyQuaternion(cam.quaternion);
      var eyes = [[L, -sep / 2, 0], [Rc, sep / 2, w / 2]];
      R.setScissorTest(true);
      eyes.forEach(function (e) {
        var c = e[0]; c.fov = cam.fov; c.near = cam.near; c.far = cam.far; c.aspect = (w / 2) / h; c.updateProjectionMatrix();
        c.position.copy(cam.position).addScaledVector(right, e[1]); c.quaternion.copy(cam.quaternion);
        R.setViewport(e[2], 0, w / 2, h); R.setScissor(e[2], 0, w / 2, h);
        R.render(S, c);
      });
      R.setScissorTest(false); R.setViewport(0, 0, w, h);
    };
  }

  /* ---------- جلسهٔ WebXR ---------- */
  async function enterXR(x, mode, btn) {
    var xr = root.navigator.xr, T = THREE();
    if (!xr || x.__session) return;
    var R = x.R, S = x.S;
    var saved = { scale: S.scale.clone(), pos: S.position.clone(), bg: S.background, fog: S.fog, env: x.env.map(function (o) { return o.visible; }), auto: true };
    var session;
    try {
      session = await xr.requestSession(mode, { optionalFeatures: ["local-floor"] });
    } catch (e) { flash(btn, "این دستگاه جلسه را نپذیرفت"); return; }
    x.__session = session;
    R.xr.enabled = true;
    R.xr.setReferenceSpaceType("local");
    var ar = mode === "immersive-ar";
    S.scale.setScalar(ar ? 0.045 : 0.1);
    S.position.set(0, ar ? -0.15 : 0, ar ? -1.0 : -1.6);
    if (ar) { S.background = null; S.fog = null; x.env.forEach(function (o) { o.visible = false; }); R.setClearAlpha(0); }
    x.autoRotate(false);
    var done = function () {
      session.removeEventListener("end", done);
      x.__session = null; x.setXR(false); R.xr.enabled = false;
      S.scale.copy(saved.scale); S.position.copy(saved.pos); S.background = saved.bg; S.fog = saved.fog;
      x.env.forEach(function (o, i) { o.visible = saved.env[i]; }); R.setClearAlpha(1);
      x.autoRotate(true); setLabel(btn, false);
      x.bx.dispatchEvent(new CustomEvent("tia-xr-end", { detail: { mode: mode } }));
    };
    session.addEventListener("end", done);
    try {
      await R.xr.setSession(session);
    } catch (e) { try { await session.end(); } catch (_) { } done(); flash(btn, "راه‌اندازی جلسه شکست خورد"); return; }
    x.setXR(true);
    R.setAnimationLoop(function () { x.frame(); });
    setLabel(btn, true);
    x.bx.dispatchEvent(new CustomEvent("tia-xr-start", { detail: { mode: mode } }));
  }
  function exitXR(x) { if (x.__session) { try { x.__session.end(); } catch (_) { } } }

  /* ---------- دکمه‌ها ---------- */
  var LABEL = { ar: ["واقعیت افزوده", "خروج از واقعیت افزوده"], vr: ["واقعیت مجازی", "خروج از واقعیت مجازی"], gyro: ["نمای حسگر", "پایان نمای حسگر"], st: ["دو چشمی", "پایان دو چشمی"] };
  function setLabel(b, on) { if (!b) return; var k = b.dataset.k; b.textContent = LABEL[k][on ? 1 : 0]; b.setAttribute("aria-pressed", on ? "true" : "false"); }
  function flash(b, text) { if (!b) return; var old = b.textContent; b.textContent = text; setTimeout(function () { b.textContent = old; }, 2500); }
  function addBtn(x, k, fn) {
    var b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.dataset.xr = "1"; b.setAttribute("aria-pressed", "false"); b.textContent = LABEL[k][0];
    b.addEventListener("click", function (e) { e.stopPropagation(); fn(b); });
    x.tb.appendChild(b); return b;
  }
  function decorate(canvas) {
    var x = canvas.__xr; if (!x || x.__xrDecorated || !x.tb) return; x.__xrDecorated = true;
    probe().then(function () {
      if (support.ar) addBtn(x, "ar", function (b) { if (x.__session) exitXR(x); else enterXR(x, "immersive-ar", b); });
      if (support.vr) addBtn(x, "vr", function (b) { if (x.__session) exitXR(x); else enterXR(x, "immersive-vr", b); });
    });
    if (hasSensor()) {
      var gyroOn = false, stOn = false, gb, sb;
      var toggleGyro = async function () {
        if (!gyroOn) {
          try { await needSensor(); } catch (_) { flash(gb, "دسترسی به حسگر داده نشد"); return; }
          gyroOn = true; x.autoRotate(false); x.hooks.pre = gyroPre; setLabel(gb, true);
        } else {
          if (stOn) await toggleStereo();
          gyroOn = false; x.hooks.pre = null; releaseSensor(); setLabel(gb, false);
        }
      };
      var toggleStereo = async function () {
        if (!stOn) {
          if (!gyroOn) await toggleGyro();
          if (!gyroOn) return;
          stOn = true; x.hooks.render = stereoRender(x); setLabel(sb, true);
          try { if (x.bx.requestFullscreen) await x.bx.requestFullscreen(); } catch (_) { }
          try { if (root.screen.orientation && root.screen.orientation.lock) await root.screen.orientation.lock("landscape"); } catch (_) { }
        } else {
          stOn = false; x.hooks.render = null; setLabel(sb, false);
          try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (_) { }
          try { if (root.screen.orientation && root.screen.orientation.unlock) root.screen.orientation.unlock(); } catch (_) { }
        }
      };
      gb = addBtn(x, "gyro", toggleGyro);
      sb = addBtn(x, "st", toggleStereo);
      x.__xrApi = { gyro: toggleGyro, stereo: toggleStereo };
    }
  }
  function scan() { [].forEach.call(document.querySelectorAll(".d3box canvas"), decorate); }
  var timer = 0;
  function sched() { if (timer) return; timer = setTimeout(function () { timer = 0; scan(); }, 250); }
  function boot() {
    scan();
    try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (_) { setInterval(scan, 1000); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  root.TiaXR = { support: support, probe: probe, deviceQuat: deviceQuat, scan: scan, enter: enterXR, exit: exitXR };
})(typeof globalThis !== "undefined" ? globalThis : this);
