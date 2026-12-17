/* شبیه‌ساز گرانش چندجسمی: رابط، رسم سه‌بعدی و ارتباط با Worker (هسته در nbody-core.js) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fa = SIM.fa, fmt = SIM.fmt;
  var cv = $("cv"), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  if (!TIA.workersSupported) { $("noWorker").hidden = false; SIM.unsupported("این مرورگر Worker ندارد و شبیه‌ساز اجرا نمی‌شود."); return; }

  /* ---- Worker ---- */
  function glue() {
    var S = null, base = null, E0 = null, dt = 0.01, groups = null, steps = 0;
    self.onmessage = function (e) {
      var d = e.data;
      if (d.cmd === "init") {
        S = NB.make(d.preset, d.N, d.seed); S.theta = d.theta; S.eps *= d.epsm; base = { eps: S.eps / d.epsm };
        var n = S.N; groups = new Uint8Array(n);
        if (d.preset === "galaxies") { var half = n / 2; for (var i = 0; i < n; i++) groups[i] = (i === 0 || i === half) ? 3 : (i < half ? 1 : 2); }
        else if (d.preset === "solar") { for (var i2 = 0; i2 < n; i2++) groups[i2] = i2 === 0 ? 6 : (i2 < NB.PLANETS.length ? 4 : 5); }
        else if (d.preset === "kepler") { groups[0] = 6; groups[1] = 4; }
        else for (var i3 = 0; i3 < n; i3++) groups[i3] = 1;
        S.accelerations(); S.primed = true;
        var K = S.kinetic(), Wp = S.potential(); E0 = K + Wp; steps = 0;
        var pos = new Float32Array(3 * n), mass = new Float32Array(n); for (var k = 0; k < n; k++) { pos[3 * k] = S.x[k]; pos[3 * k + 1] = S.y[k]; pos[3 * k + 2] = S.z[k]; mass[k] = S.m[k]; }
        var p0 = S.momentum();
        self.postMessage({ type: "ready", N: n, G: S.G, pos: pos, mass: mass, groups: groups, E0: E0, K: K, W: Wp, P0: Math.hypot(p0[0], p0[1], p0[2]), names: d.preset === "solar" ? NB.PLANETS.map(function (p) { return p[0]; }) : null }, [pos.buffer, mass.buffer]);
        return;
      }
      if (!S) return;
      if (d.cmd === "set") { if (d.theta != null) S.theta = d.theta; if (d.epsm != null) S.eps = base.eps * d.epsm; return; }
      if (d.cmd === "run") {
        var t0 = performance.now(); S.interactions = 0;
        for (var s = 0; s < d.steps; s++) S.step(d.dt);
        var ms = (performance.now() - t0) / d.steps, n2 = S.N, pos2 = new Float32Array(3 * n2);
        for (var q = 0; q < n2; q++) { pos2[3 * q] = S.x[q]; pos2[3 * q + 1] = S.y[q]; pos2[3 * q + 2] = S.z[q]; }
        var out = { type: "frame", pos: pos2, t: S.t, ms: ms, inter: S.interactions / (d.steps * n2) };
        if (d.energy) { var K2 = S.kinetic(), W2 = S.potential(); out.dE = (K2 + W2 - E0) / Math.abs(E0); out.K = K2; out.W = W2; }
        var p = S.momentum(); out.P = Math.hypot(p[0], p[1], p[2]);
        if (S.N === 2) { out.r = Math.hypot(S.x[1] - S.x[0], S.y[1] - S.y[0], S.z[1] - S.z[0]); }
        self.postMessage(out, [pos2.buffer]); return;
      }
      if (d.cmd === "accuracy") {
        var n3 = S.N, m = Math.min(d.sample, n3), th = S.theta, ids = [], r = NB.rng(99), errs = [];
        S.accelerations();
        for (var a = 0; a < m; a++) ids.push(Math.floor(r() * n3));
        for (var b = 0; b < ids.length; b++) {
          var i4 = ids[b], ax = 0, ay = 0, az = 0, e2 = S.eps * S.eps;
          for (var j = 0; j < n3; j++) { if (j === i4) continue; var dx = S.x[j] - S.x[i4], dy = S.y[j] - S.y[i4], dz = S.z[j] - S.z[i4], r2 = dx * dx + dy * dy + dz * dz + e2, inv = 1 / Math.sqrt(r2), f = S.G * S.m[j] * inv * inv * inv; ax += f * dx; ay += f * dy; az += f * dz; }
          errs.push(Math.hypot(S.ax[i4] - ax, S.ay[i4] - ay, S.az[i4] - az) / Math.hypot(ax, ay, az));
        }
        errs.sort(function (u, v) { return u - v; });
        self.postMessage({ type: "accuracy", theta: th, n: m, median: errs[Math.floor(errs.length / 2)], p99: errs[Math.min(errs.length - 1, Math.floor(errs.length * 0.99))], max: errs[errs.length - 1] });
      }
    };
  }
  var SRC = "var NB=(" + nbodyCore.toString() + ")();(" + glue.toString() + ")();";
  var worker = TIA.worker(SRC);

  /* ---- پیش‌تنظیم‌ها ---- */
  var PRE = {
    galaxies: { dt: 0.005, steps: 2, view: 5, tl: "زمان (واحد مدل)", unit: "", yaw: 0.5, pitch: 0.9, n: 3200 },
    plummer: { dt: 0.01, steps: 2, view: 4, tl: "زمان (واحد مدل)", unit: "", yaw: 0.4, pitch: 0.5, n: 3000 },
    solar: { dt: 0.002, steps: 5, view: 6, tl: "زمان (سال)", unit: " سال", yaw: 0, pitch: 1.2, n: 2009 },
    kepler: { dt: 0.003, steps: 4, view: 1.8, tl: "زمان (واحد مدل)", unit: "", yaw: 0, pitch: Math.PI / 2, n: 2 }
  };
  var st = { preset: "galaxies", running: true, inflight: false, ready: false, pos: null, groups: null, mass: null, names: null, frames: 0, fpsT: performance.now(), fps: 0, yaw: 0.5, pitch: 0.9, zoom: 1, last: null, G: 1, rmin: 1e9, rmax: 0, steps: 2 };
  var KEPLER_T = 2 * Math.PI * Math.sqrt(1 / 1.001);

  function params() { var p = PRE[st.preset]; return { dt: p.dt * +$("dtm").value, theta: +$("theta").value, epsm: +$("epsm").value }; }
  SIM.bindRange($("nBod"), $("nOut"), function (v) { return fmt(v); });
  SIM.bindRange($("theta"), $("thOut"), function (v) { return fa(v.toFixed(2)); });
  SIM.bindRange($("dtm"), $("dtOut"), function (v) { return "×" + fa(v.toFixed(2)); });
  SIM.bindRange($("spd"), $("spOut"), function (v) { return fa(v); });
  SIM.bindRange($("epsm"), $("epOut"), function (v) { return "×" + fa(v.toFixed(1)); });

  function init() {
    st.ready = false; st.inflight = true; st.rmin = 1e9; st.rmax = 0; st.frames = 0;
    var p = PRE[st.preset], q = params(), N = st.preset === "kepler" ? 2 : +$("nBod").value;
    $("stTLab").textContent = p.tl;
    $("nBod").disabled = st.preset === "kepler";
    worker.postMessage({ cmd: "init", preset: st.preset, N: N, seed: 11 + (Math.random() * 1000 | 0), theta: q.theta, epsm: q.epsm });
  }
  worker.onmessage = function (e) {
    var d = e.data;
    if (d.type === "ready") {
      st.ready = true; st.inflight = false; st.pos = d.pos; st.groups = d.groups; st.mass = d.mass; st.names = d.names; st.G = d.G; st.E0 = d.E0; st.P0 = d.P0;
      var p = PRE[st.preset]; st.yaw = p.yaw; st.pitch = p.pitch; st.zoom = 1; st.steps = p.steps; $("spd").value = p.steps; $("spd").dispatchEvent(new Event("input"));
      $("stN").textContent = fmt(d.N); $("stT").textContent = fa("0"); $("stE").textContent = "۰٪";
      $("info").textContent = st.preset === "kepler" ? "دورهٔ تحلیلی T = 2π√(a³/GM) = " + fa(KEPLER_T.toFixed(4)) + "؛ فاصلهٔ کمینه و بیشینهٔ تحلیلی: " + fa("0.5") + " و " + fa("1.5") + "." : "";
      draw(); schedule(); return;
    }
    if (d.type === "frame") {
      st.inflight = false; st.pos = d.pos; st.last = d; st.frames++;
      var now = performance.now(); if (now - st.fpsT > 1000) { st.fps = st.frames * 1000 / (now - st.fpsT); st.frames = 0; st.fpsT = now; }
      var p = PRE[st.preset];
      $("stT").textContent = fa(d.t.toFixed(st.preset === "solar" ? 2 : 2)) + p.unit;
      $("stMs").textContent = fa(d.ms.toFixed(1)); $("stInt").textContent = fmt(Math.round(d.inter));
      if (d.dE != null) $("stE").textContent = SIM.pct(d.dE);
      $("stP").textContent = SIM.sci(d.P, 1);
      if (d.r != null) { st.rmin = Math.min(st.rmin, d.r); st.rmax = Math.max(st.rmax, d.r); $("info").textContent = "دورهٔ تحلیلی " + fa(KEPLER_T.toFixed(4)) + " | فاصلهٔ کمینهٔ دیده‌شده " + fa(st.rmin.toFixed(4)) + " (تحلیلی ۰٫۵) | بیشینه " + fa(st.rmax.toFixed(4)) + " (تحلیلی ۱٫۵)"; }
      draw();
      if (st.wantAcc) { st.wantAcc = false; st.inflight = true; worker.postMessage({ cmd: "accuracy", sample: 300 }); return; }
      schedule(); return;
    }
    if (d.type === "accuracy") {
      $("accOut").textContent = "θ = " + fa(d.theta.toFixed(2)) + "، نمونهٔ " + fa(d.n) + " جرم: خطای نسبی نیرو، میانه " + fa((d.median * 100).toFixed(3)) + "٪، صدک ۹۹ام " + fa((d.p99 * 100).toFixed(2)) + "٪، بیشینه " + fa((d.max * 100).toFixed(1)) + "٪.";
      $("acc").disabled = false; st.inflight = false; schedule();
    }
  };
  worker.onerror = function () { SIM.unsupported("در Worker خطایی رخ داد؛ صفحه را دوباره بارگیری کن."); };

  var energyEvery = 0;
  function schedule() {
    if (!st.running || !st.ready || st.inflight) return;
    st.inflight = true;
    requestAnimationFrame(function () {
      if (!st.running) { st.inflight = false; return; }
      var q = params(); energyEvery = (energyEvery + 1) % 12;
      worker.postMessage({ cmd: "run", steps: +$("spd").value, dt: q.dt, energy: energyEvery === 1 });
    });
  }

  /* ---- رسم ---- */
  var COL = { 1: "#51d5e8", 2: "#f0bc72", 3: "#ffffff", 4: "#59d6a3", 5: "#6d7c98", 6: "#f0bc72" };
  function draw() {
    var pos = st.pos; if (!pos) return;
    if ($("trails").checked) { ctx.fillStyle = "rgba(5,7,13,0.14)"; ctx.fillRect(0, 0, W, H); } else { ctx.fillStyle = "#05070d"; ctx.fillRect(0, 0, W, H); }
    var p = PRE[st.preset], sc = Math.min(W, H) / 2 / p.view * st.zoom, cy_ = Math.cos(st.yaw), sy_ = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch), n = pos.length / 3, g = st.groups, hw = W / 2, hh = H / 2;
    var cls = [[], [], [], [], [], [], []], i, X, Y, Z, x1, y1, z1, y2;
    for (i = 0; i < n; i++) {
      X = pos[3 * i]; Y = pos[3 * i + 1]; Z = pos[3 * i + 2];
      x1 = cy_ * X - sy_ * Y; y1 = sy_ * X + cy_ * Y; z1 = Z;
      y2 = cp * y1 - sp * z1;
      cls[g[i]].push(hw + x1 * sc, hh - y2 * sc, i);
    }
    var sizes = { 1: 1.6, 2: 1.6, 3: 4, 4: 4, 5: 1.2, 6: 7 };
    for (var c = 1; c <= 6; c++) {
      var a = cls[c]; if (!a.length) continue; ctx.fillStyle = COL[c]; var s = sizes[c];
      if (st.preset === "kepler") s = c === 6 ? 7 : 4;
      for (var k = 0; k < a.length; k += 3) ctx.fillRect(a[k] - s / 2, a[k + 1] - s / 2, s, s);
    }
    if (st.preset === "solar" && st.names) {
      ctx.fillStyle = "#c9d3e6"; ctx.font = "12px Vazirmatn, Tahoma, sans-serif"; ctx.textAlign = "left";
      for (var m = 0; m < st.names.length; m++) {
        X = pos[3 * m]; Y = pos[3 * m + 1]; Z = pos[3 * m + 2];
        x1 = cy_ * X - sy_ * Y; y1 = sy_ * X + cy_ * Y; y2 = cp * y1 - sp * Z;
        var px = hw + x1 * sc, py = hh - y2 * sc;
        if (px > 0 && px < W && py > 0 && py < H && (m === 0 || Math.hypot(X, Y) * sc > 6)) ctx.fillText(st.names[m], px + 7, py - 5);
      }
    }
    ctx.fillStyle = "#6d7c98"; ctx.font = "11px Vazirmatn, Tahoma, sans-serif"; ctx.textAlign = "right";
    ctx.fillText(fa(Math.round(st.fps)) + " فریم بر ثانیه", W - 10, H - 10);
  }

  /* ---- رویدادها ---- */
  SIM.pointer(cv, {
    drag: function (dx, dy) { st.yaw += dx * 0.008; st.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, st.pitch + dy * 0.008)); if (!st.running || !st.inflight) draw(); },
    zoom: function (f) { st.zoom = Math.max(0.15, Math.min(40, st.zoom * f)); draw(); }
  });
  cv.addEventListener("dblclick", function () { var p = PRE[st.preset]; st.yaw = p.yaw; st.pitch = p.pitch; st.zoom = 1; draw(); });
  cv.addEventListener("keydown", function (e) {
    var k = e.key, used = true;
    if (k === "ArrowLeft") st.yaw -= 0.1; else if (k === "ArrowRight") st.yaw += 0.1; else if (k === "ArrowUp") st.pitch = Math.max(-Math.PI / 2, st.pitch - 0.1); else if (k === "ArrowDown") st.pitch = Math.min(Math.PI / 2, st.pitch + 0.1);
    else if (k === "+" || k === "=") st.zoom *= 1.2; else if (k === "-") st.zoom /= 1.2; else used = false;
    if (used) { e.preventDefault(); draw(); }
  });
  $("preset").addEventListener("change", function () {
    st.preset = $("preset").value; var p = PRE[st.preset];
    if (st.preset !== "kepler") { $("nBod").value = p.n; $("nBod").dispatchEvent(new Event("input")); }
    $("dtm").value = 1; $("dtm").dispatchEvent(new Event("input")); $("accOut").textContent = ""; ctx.fillStyle = "#05070d"; ctx.fillRect(0, 0, W, H); init();
  });
  $("reset").addEventListener("click", function () { ctx.fillStyle = "#05070d"; ctx.fillRect(0, 0, W, H); init(); });
  $("nBod").addEventListener("change", function () { init(); });
  $("run").addEventListener("click", function () { st.running = !st.running; $("run").textContent = st.running ? "ایست" : "ادامه"; if (st.running) schedule(); });
  $("theta").addEventListener("input", function () { worker.postMessage({ cmd: "set", theta: +$("theta").value }); });
  $("epsm").addEventListener("input", function () { worker.postMessage({ cmd: "set", epsm: +$("epsm").value }); });
  $("acc").addEventListener("click", function () {
    $("acc").disabled = true; $("accOut").textContent = "در حال سنجش...";
    /* اگر حلقهٔ شبیه‌سازی در جریان است، درخواست در پایان فریم جاری فرستاده می‌شود */
    if (st.inflight && st.ready) st.wantAcc = true; else { st.inflight = true; worker.postMessage({ cmd: "accuracy", sample: 300 }); }
  });
  $("vTop").addEventListener("click", function () { st.pitch = Math.PI / 2; draw(); });
  $("vSide").addEventListener("click", function () { st.pitch = 0; draw(); });
  $("vReset").addEventListener("click", function () { var p = PRE[st.preset]; st.yaw = p.yaw; st.pitch = p.pitch; st.zoom = 1; draw(); });
  $("trails").addEventListener("change", function () { ctx.fillStyle = "#05070d"; ctx.fillRect(0, 0, W, H); draw(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && st.running) schedule(); });
  SIM.fullscreen($("fs"), $("stage")); SIM.savePNG($("png"), cv, "tia-nbody");
  window.__nbody = { st: st, worker: worker };
  init();
})();
