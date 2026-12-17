/* شبیه‌ساز موج دوبعدی: رابط، رسم و Worker (هسته در wave-core.js) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fa = SIM.fa, fmt = SIM.fmt;
  var cv = $("cv"), ctx = cv.getContext("2d");
  if (!TIA.workersSupported) { $("noWorker").hidden = false; SIM.unsupported("این مرورگر Worker ندارد و شبیه‌ساز اجرا نمی‌شود."); return; }

  function glue() {
    var Wv = null, W = 0, H = 0, scene = null, info = null, E0 = 0;
    function sendWalls() { var w = new Uint8Array(Wv.wall); self.postMessage({ type: "walls", wall: w, info: info }, [w.buffer]); }
    function build(d) {
      W = d.size; H = d.size; Wv = new WC.Wave(W, W); var p = d.p; info = { scene: d.scene };
      Wv.avgAlpha = 0.02;
      if (d.scene === "double") info = Object.assign(Wv.slitScene(2, p.a, p.d, p.lam, p.amp), { scene: "double", a: p.a, d: p.d });
      else if (d.scene === "single") info = Object.assign(Wv.slitScene(1, p.a, 0, p.lam, p.amp), { scene: "single", a: p.a });
      else if (d.scene === "two") { Wv.twoSourceScene(p.td, p.lam, p.amp); info = { scene: "two", d: p.td }; }
      else if (d.scene === "refraction") { Wv.refractionScene(p.n, p.ang, p.lam, p.amp); info = { scene: "refraction", n: p.n }; }
      else if (d.scene === "point") { Wv.pointScene(p.lam, p.amp); info = { scene: "point" }; }
      else { Wv.boxScene(); info = { scene: "box" }; }
      info.lam = p.lam; info.W = W; info.screenX = Math.round(W * 0.85);
      Wv.step(3); E0 = Wv.energy(); sendWalls();
    }
    self.onmessage = function (e) {
      var d = e.data;
      if (d.cmd === "build") { build(d); return; }
      if (!Wv) return;
      if (d.cmd === "paint") {
        var r = d.r, v = d.erase ? 0 : 1;
        for (var y = Math.max(1, d.y - r); y <= Math.min(H - 2, d.y + r); y++) for (var x = Math.max(1, d.x - r); x <= Math.min(W - 2, d.x + r); x++) if ((x - d.x) * (x - d.x) + (y - d.y) * (y - d.y) <= r * r) { Wv.wall[y * W + x] = v; if (v) { Wv.u0[y * W + x] = 0; Wv.u1[y * W + x] = 0; } }
        sendWalls(); return;
      }
      if (d.cmd === "source") { if (Wv.src.length < 8) Wv.addSource({ kind: "point", x: d.x, y: d.y, amp: d.amp, lambda: d.lam, user: true }); return; }
      if (d.cmd === "clearSources") { Wv.src = Wv.src.filter(function (s) { return !s.user; }); return; }
      if (d.cmd === "setSource") { Wv.src.forEach(function (s) { s.amp = d.amp; s.lambda = d.lam; }); return; }
      if (d.cmd === "clear") { Wv.clearField(); E0 = 0; return; }
      if (d.cmd === "run") {
        var t0 = performance.now(); Wv.step(d.steps); var ms = performance.now() - t0;
        var field = new Float32Array(d.view === "avg" ? Wv.avg : Wv.u1), prof = new Float32Array(H), sx = info.screenX;
        for (var i = 0; i < H; i++) prof[i] = Wv.avg[i * W + sx];
        var out = { type: "frame", field: field, prof: prof, t: Wv.t, ms: ms / d.steps, max: Wv.maxAbs() };
        if (d.energy) { out.E = Wv.energy(); if (!E0 && Wv.src.length === 0) E0 = out.E; out.E0 = E0; }
        self.postMessage(out, [field.buffer]);
      }
    };
  }
  var SRC = "var WC=(" + waveCore.toString() + ")();(" + glue.toString() + ")();";
  var worker = TIA.worker(SRC);

  var st = { size: 512, running: true, inflight: false, ready: false, wall: null, info: null, field: null, prof: null, view: "u", t: 0, spsT: performance.now(), spsN: 0, sps: 0, E0: 0, tick: 0, painting: false };
  var img = null;
  /* جدول رنگ: منفی آبی، صفر تیره، مثبت قرمز/نارنجی */
  var LUT = new Uint8ClampedArray(256 * 3);
  for (var q = 0; q < 256; q++) { var v = (q - 127.5) / 127.5, a = Math.abs(v), r, g, b; if (v >= 0) { r = 8 + 247 * a; g = 10 + 110 * a * a; b = 18 + 20 * a; } else { r = 8 + 30 * a; g = 10 + 130 * a; b = 18 + 237 * a; } LUT[3 * q] = r; LUT[3 * q + 1] = g; LUT[3 * q + 2] = b; }
  var LUT2 = new Uint8ClampedArray(256 * 3);
  for (var q2 = 0; q2 < 256; q2++) { var w = q2 / 255; LUT2[3 * q2] = 8 + 60 * w * w; LUT2[3 * q2 + 1] = 10 + 215 * w; LUT2[3 * q2 + 2] = 18 + 237 * Math.sqrt(w); }

  function P() { return { lam: +$("lam").value, a: +$("sa").value, d: +$("sd").value, td: +$("td").value, n: +$("rn").value, ang: +$("ra").value, amp: +$("amp").value }; }
  [["lam", "lamO", function (v) { return fa(v); }], ["sa", "saO", function (v) { return fa(v); }], ["sd", "sdO", function (v) { return fa(v); }], ["td", "tdO", function (v) { return fa(v); }],
    ["rn", "rnO", function (v) { return fa(v.toFixed(1)); }], ["ra", "raO", function (v) { return fa(v) + "°"; }], ["amp", "ampO", function (v) { return fa(v.toFixed(2)); }],
    ["spd", "spdO", function (v) { return fa(v); }], ["brush", "brO", function (v) { return fa(v); }]].forEach(function (x) { SIM.bindRange($(x[0]), $(x[1]), x[2]); });

  function showFor() { var sc = $("scene").value; Array.prototype.forEach.call(document.querySelectorAll("[data-for]"), function (el) { el.style.display = el.getAttribute("data-for").split(" ").indexOf(sc) >= 0 ? "" : "none"; }); }
  function build() {
    st.ready = false; st.inflight = true; st.t = 0; st.sm = 0;
    st.size = +$("res").value; cv.width = cv.height = st.size; img = ctx.createImageData(st.size, st.size);
    $("stGrid").textContent = fa(st.size) + "×" + fa(st.size); $("stDE").textContent = "-"; $("stE").textContent = "-";
    showFor(); $("view").value = "u"; st.view = "u";
    worker.postMessage({ cmd: "build", scene: $("scene").value, size: st.size, p: P() });
  }
  worker.onmessage = function (e) {
    var d = e.data;
    if (d.type === "walls") { st.wall = d.wall; st.info = d.info; st.ready = true; st.inflight = false; st.E0 = 0; schedule(); return; }
    if (d.type === "frame") {
      st.inflight = false; st.field = d.field; st.prof = d.prof; st.t = d.t;
      st.spsN += +$("spd").value; var now = performance.now(); if (now - st.spsT > 1000) { st.sps = st.spsN * 1000 / (now - st.spsT); st.spsN = 0; st.spsT = now; }
      $("stT").textContent = fmt(d.t); $("stSps").textContent = fmt(Math.round(st.sps)); $("stMax").textContent = fa(d.max.toFixed(3));
      if (d.E != null) { $("stE").textContent = SIM.sci(d.E, 2); if (st.info && st.info.scene === "box") { st.E0 = st.E0 || d.E; $("stDE").textContent = st.E0 > 1e-12 ? SIM.pct((d.E - st.E0) / st.E0) : "-"; } else $("stDE").textContent = "-"; }
      draw(); drawProfile(); schedule();
    }
  };
  worker.onerror = function () { SIM.unsupported("در Worker خطایی رخ داد؛ صفحه را دوباره بارگیری کن."); };

  function schedule() {
    if (!st.running || !st.ready || st.inflight) return; st.inflight = true;
    requestAnimationFrame(function () { if (!st.running) { st.inflight = false; return; } st.tick++; worker.postMessage({ cmd: "run", steps: +$("spd").value, view: st.view, energy: st.tick % 6 === 1 }); });
  }
  function draw() {
    var f = st.field, n = st.size, d = img.data, wl = st.wall, i, k;
    if (!f) return;
    if (st.view === "avg") {
      var mx = 1e-9; for (i = 0; i < f.length; i++) if (f[i] > mx) mx = f[i];
      var inv = 255 / mx;
      for (i = 0, k = 0; i < f.length; i++, k += 4) { var q = Math.min(255, Math.sqrt(f[i] / mx) * 255 | 0); d[k] = LUT2[3 * q]; d[k + 1] = LUT2[3 * q + 1]; d[k + 2] = LUT2[3 * q + 2]; d[k + 3] = 255; } void inv;
    } else {
      /* مقیاس رنگ خودکار: صدک ۹۸٫۵ام دامنه (تا نزدیکی چشمه همه‌چیز را کم‌نور نکند) */
      var smp = [], stp = Math.max(1, f.length / 2500 | 0); for (i = 0; i < f.length; i += stp) smp.push(Math.abs(f[i]));
      smp.sort(function (a, b) { return a - b; });
      var tgt = Math.max(2e-3, smp[Math.floor(smp.length * 0.985)] * 1.8); st.sm = st.sm ? st.sm * 0.85 + tgt * 0.15 : tgt;
      var sc = 127.5 / st.sm;
      for (i = 0, k = 0; i < f.length; i++, k += 4) { var qq = Math.max(0, Math.min(255, 127.5 + f[i] * sc)) | 0; d[k] = LUT[3 * qq]; d[k + 1] = LUT[3 * qq + 1]; d[k + 2] = LUT[3 * qq + 2]; d[k + 3] = 255; }
    }
    if (wl) for (i = 0, k = 0; i < wl.length; i++, k += 4) if (wl[i]) { d[k] = 150; d[k + 1] = 158; d[k + 2] = 175; }
    ctx.putImageData(img, 0, 0);
    if (st.info && st.info.screenX && /double|single/.test(st.info.scene)) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(st.info.screenX + .5, 0); ctx.lineTo(st.info.screenX + .5, n); ctx.stroke(); ctx.setLineDash([]); }
  }
  /* نمودار شدت روی پرده + بیشینه‌های نظری */
  var pc = $("prof"), pctx = pc.getContext("2d");
  function peaks(a) { var m = Math.max.apply(null, a), out = []; for (var i = 3; i < a.length - 3; i++) if (a[i] > a[i - 1] && a[i] >= a[i + 1] && a[i] > a[i - 3] && a[i] >= a[i + 3] && a[i] > 0.25 * m) out.push(i); return out; }
  function drawProfile() {
    var pr = st.prof, n = st.size; if (!pr) return;
    var Wd = pc.width, Hd = pc.height, mx = 1e-9, i; for (i = 0; i < n; i++) if (pr[i] > mx) mx = pr[i];
    pctx.clearRect(0, 0, Wd, Hd); var cs = getComputedStyle(document.body), line = cs.getPropertyValue("--line") || "#263249";
    pctx.strokeStyle = line; pctx.lineWidth = 1; pctx.strokeRect(0.5, 0.5, Wd - 1, Hd - 1);
    var info = st.info || {}, ticks = [];
    if (info.scene === "double") {
      var L = info.screenX - info.wallX, c1 = info.centers[0], c2 = info.centers[1], lam = info.lam;
      var delta = function (y) { return Math.hypot(L, y - c1) - Math.hypot(L, y - c2); };
      for (var m = -4; m <= 4; m++) { var lo = 0, hi = n; for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (delta(mid) < m * lam) lo = mid; else hi = mid; } var yy = (lo + hi) / 2; if (yy > 30 && yy < n - 30) ticks.push(yy); }
    } else if (info.scene === "single") {
      var L2 = info.screenX - info.wallX, s = info.lam / info.a;
      if (s < 1) { var yc = n / 2, dy = L2 * Math.tan(Math.asin(s)); ticks.push(yc - dy, yc + dy); }
    }
    pctx.strokeStyle = "#f0bc72"; pctx.setLineDash([3, 4]);
    ticks.forEach(function (t) { var x = t / n * Wd; pctx.beginPath(); pctx.moveTo(x, 0); pctx.lineTo(x, Hd); pctx.stroke(); }); pctx.setLineDash([]);
    pctx.strokeStyle = "#51d5e8"; pctx.lineWidth = 2; pctx.beginPath();
    for (i = 0; i < n; i++) { var x2 = i / (n - 1) * Wd, y2 = Hd - 8 - (pr[i] / mx) * (Hd - 20); if (i) pctx.lineTo(x2, y2); else pctx.moveTo(x2, y2); } pctx.stroke();
    var txt = "";
    if (info.scene === "double") {
      var pk = peaks(Array.prototype.slice.call(pr)).filter(function (p) { return p > n * 0.25 && p < n * 0.75; });
      var L3 = info.screenX - info.wallX, pred = info.lam * L3 / info.d;
      if (pk.length >= 2) { var sp = (pk[pk.length - 1] - pk[0]) / (pk.length - 1); txt = "فاصلهٔ فریزها: اندازه‌گیری‌شده " + fa(sp.toFixed(1)) + " خانه | نظری λL/d ≈ " + fa(pred.toFixed(1)) + " خانه (L = " + fa(L3) + "). خط‌چین‌ها محل نظری بیشینه‌ها (برای پرده‌های نزدیک، هندسهٔ دقیق)."; }
      else txt = "برای دیدن فریزها چند ثانیه صبر کن تا میانگین زمانی پایدار شود.";
    } else if (info.scene === "single") txt = "خط‌چین‌ها محل نظری نخستین کمینه‌ها (sin θ = λ/a) هستند.";
    $("profInfo").textContent = txt;
  }

  /* ---- ماوس ---- */
  function cell(p) { return { x: Math.round(p.x * st.size / cv.width), y: Math.round(p.y * st.size / cv.height) }; }
  function act(p, first) {
    var c = cell(p), tool = $("tool").value, r = +$("brush").value;
    if (tool === "src") { if (first) { worker.postMessage({ cmd: "source", x: c.x, y: c.y, amp: +$("amp").value, lam: +$("lam").value }); } return; }
    worker.postMessage({ cmd: "paint", x: c.x, y: c.y, r: r, erase: tool === "erase" });
  }
  SIM.pointer(cv, { down: function (p) { st.painting = true; act(p, true); }, drag: function (dx, dy, p) { if (st.painting && $("tool").value !== "src") act(p, false); }, up: function () { st.painting = false; } });
  $("scene").addEventListener("change", build); $("res").addEventListener("change", build); $("reset").addEventListener("click", build);
  ["lam", "sa", "sd", "td", "rn", "ra"].forEach(function (id) { $(id).addEventListener("change", build); });
  $("amp").addEventListener("change", function () { worker.postMessage({ cmd: "setSource", amp: +$("amp").value, lam: +$("lam").value }); });
  $("clear").addEventListener("click", function () { worker.postMessage({ cmd: "clear" }); st.E0 = 0; });
  $("clrSrc").addEventListener("click", function () { worker.postMessage({ cmd: "clearSources" }); });
  $("view").addEventListener("change", function () { st.view = $("view").value; });
  $("run").addEventListener("click", function () { st.running = !st.running; $("run").textContent = st.running ? "ایست" : "ادامه"; if (st.running) schedule(); });
  SIM.fullscreen($("fs"), $("stage")); SIM.savePNG($("png"), cv, "tia-wave");
  window.__wave = { st: st, worker: worker };
  build();
})();
