/* شبیه‌ساز شرودینگر دوبعدی: رابط و Worker (هسته در schro-core.js) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fa = SIM.fa, fmt = SIM.fmt;
  var cv = $("cv"), ctx = cv.getContext("2d");
  if (!TIA.workersSupported) { $("noWorker").hidden = false; SIM.unsupported("این مرورگر Worker ندارد و شبیه‌ساز اجرا نمی‌شود."); return; }
  var SC = schroCore();

  function glue() {
    var S = null, N = 0, info = null, acc = null, rgba = null, rho = null, smax = 0, sc = null;
    function build(d) {
      N = d.N; var p = d.p; sc = d.scene; S = new SC.Sim(N, p.dt); S.absorb = !!p.absorb; S.buildDamp(); S.clearV();
      var cy = N / 2, x0 = Math.round(N * (sc === "barrier" ? 0.28 : 0.2));
      info = { scene: sc, N: N, dt: p.dt, k0: p.k0, sg: p.sg };
      if (sc === "barrier") { S.barrier(Math.round(N / 2), p.bw, p.v0); S.packet(x0, cy, p.sg, Math.min(0.07 * N, 40), p.k0, 0); info.bx = Math.round(N / 2); info.bw = p.bw; info.v0 = p.v0; }
      else if (sc === "double" || sc === "single") {
        var wx = Math.round(N * 0.35), centers = sc === "double" ? [cy - p.d / 2, cy + p.d / 2] : [cy];
        S.wallWithSlits(wx, 6, centers, p.a, 3); S.packet(x0, cy, 16, 0.18 * N, p.k0, 0);
        info.wallX = wx + 6; info.centers = centers; info.a = p.a; info.d = p.d; info.screenX = Math.round(N * 0.88);
      } else if (sc === "free") S.packet(N / 2, cy, p.sg, p.sg, 0, 0);
      else if (sc === "harmonic") { S.harmonic(cy, cy, p.om); var w0 = 1 / Math.sqrt(2 * p.om); S.packet(cy + Math.min(0.1 * N, 40), cy, w0, w0, 0, 0); info.om = p.om; info.cx = cy; info.amp = Math.min(0.1 * N, 40); }
      else if (sc === "draw") S.packet(x0, cy, p.sg || 16, 0.1 * N, p.k0, 0);
      for (var e = 0; e < N; e++) { S.R[e] = S.I[e] = 0; S.R[(N - 1) * N + e] = S.I[(N - 1) * N + e] = 0; S.R[e * N] = S.I[e * N] = 0; S.R[e * N + N - 1] = S.I[e * N + N - 1] = 0; }
      S.primed = false; S.absorb = !!p.absorb; S.buildDamp(); S.step(1);
      acc = new Float32Array(N); rho = new Float32Array(N * N); rgba = new Uint8ClampedArray(N * N * 4); smax = 0;
      self.postMessage({ type: "ready", info: info });
    }
    function colorize(mode) {
      S.density(rho); var n = N * N, i, m = 0;
      for (i = 0; i < n; i++) if (rho[i] > m) m = rho[i];
      smax = smax ? Math.max(m, smax * 0.995) : m; var inv = 1 / Math.max(smax, 1e-12);
      for (i = 0; i < n; i++) {
        var b = Math.sqrt(Math.min(1, rho[i] * inv)), r, g, bl;
        if (mode === "phase") {
          var ph = Math.atan2(S.I[i], S.R[i]) + Math.PI, h = ph / (2 * Math.PI) * 6, c = b, x = c * (1 - Math.abs(h % 2 - 1)), hi = Math.floor(h) % 6;
          if (hi === 0) { r = c; g = x; bl = 0; } else if (hi === 1) { r = x; g = c; bl = 0; } else if (hi === 2) { r = 0; g = c; bl = x; } else if (hi === 3) { r = 0; g = x; bl = c; } else if (hi === 4) { r = x; g = 0; bl = c; } else { r = c; g = 0; bl = x; }
          r = 14 + r * 241; g = 14 + g * 241; bl = 20 + bl * 235;
        } else { r = 14 + b * 60; g = 16 + b * 215; bl = 24 + b * 231; }
        var v = S.V[i];
        if (v > 0) { var q = Math.min(1, v / 0.4); if (v >= 1) { r = 150; g = 158; bl = 175; } else { r = r * (1 - 0.5 * q) + 40 * q; g = g * (1 - 0.5 * q) + 60 * q; bl = bl * (1 - 0.3 * q) + 140 * q; } }
        var k = 4 * i; rgba[k] = r; rgba[k + 1] = g; rgba[k + 2] = bl; rgba[k + 3] = 255;
      }
    }
    self.onmessage = function (e) {
      var d = e.data;
      if (d.cmd === "build") { build(d); return; }
      if (!S) return;
      if (d.cmd === "paint") {
        var r = d.r; for (var y = Math.max(1, d.y - r); y <= Math.min(N - 2, d.y + r); y++) for (var x = Math.max(1, d.x - r); x <= Math.min(N - 2, d.x + r); x++) if ((x - d.x) * (x - d.x) + (y - d.y) * (y - d.y) <= r * r) S.V[y * N + x] = d.erase ? 0 : 3;
        return;
      }
      if (d.cmd === "absorb") { S.absorb = d.on; S.buildDamp(); return; }
      if (d.cmd === "run") {
        var t0 = performance.now(); S.step(d.steps);
        if (info.screenX) { var sx = info.screenX; for (var yy = 0; yy < N; yy++) { var kk = yy * N + sx; acc[yy] += S.R[kk] * S.R[kk] + S.I[kk] * S.Iold[kk]; } }
        colorize(d.mode); var ms = (performance.now() - t0) / d.steps, out = new Uint8ClampedArray(rgba), m = S.moments();
        var msg = { type: "frame", rgba: out, t: S.t, norm: S.norm(), x: m.x, sx: m.sx, ms: ms, E: S.energy() };
        if (info.scene === "barrier") msg.pr = S.probBox(info.bx + info.bw + 2, N - 1, 0, N);
        if (info.screenX) msg.acc = new Float32Array(acc);
        self.postMessage(msg, [out.buffer]);
      }
    };
  }
  var SRC = "var SC=(" + schroCore.toString() + ")();(" + glue.toString() + ")();";
  var worker = TIA.worker(SRC);

  var st = { N: 384, running: true, inflight: false, ready: false, info: null, img: null, tick: 0, painting: false, erase: false, last: null };
  [["k0", "k0O", function (v) { return fa(v.toFixed(2)); }], ["v0", "v0O", function (v) { return fa(v.toFixed(2)); }], ["bw", "bwO", function (v) { return fa(v); }], ["sg", "sgO", function (v) { return fa(v); }],
    ["sa", "saO", function (v) { return fa(v); }], ["sd", "sdO", function (v) { return fa(v); }], ["om", "omO", function (v) { return fa(v.toFixed(3)); }], ["spd", "spdO", function (v) { return fa(v); }], ["brush", "brO", function (v) { return fa(v); }]
  ].forEach(function (x) { SIM.bindRange($(x[0]), $(x[1]), x[2]); });
  function showFor() { var sc = $("scene").value; Array.prototype.forEach.call(document.querySelectorAll("[data-for]"), function (el) { el.style.display = el.getAttribute("data-for").split(" ").indexOf(sc) >= 0 ? "" : "none"; }); }
  function P() {
    var sc = $("scene").value, slit = /double|single/.test(sc);
    return { k0: +$("k0").value, v0: +$("v0").value, bw: +$("bw").value, sg: +$("sg").value, a: +$("sa").value, d: +$("sd").value, om: +$("om").value, dt: slit ? 0.2 : 0.1, absorb: $("abs").checked };
  }
  function build() {
    var sc = $("scene").value, slit = /double|single/.test(sc);
    st.ready = false; st.inflight = true; st.N = +$("res").value; cv.width = cv.height = st.N; st.img = ctx.createImageData(st.N, st.N); st.last = null;
    if (slit && !st.userAbs) $("abs").checked = true; else if (!slit && !st.userAbs) $("abs").checked = false;
    showFor(); $("trBox").style.display = $("trTh").style.display = sc === "barrier" ? "" : "none";
    $("stTr").textContent = "-"; $("stTh").textContent = "-"; $("profT").parentNode.style.display = slit ? "" : "none";
    worker.postMessage({ cmd: "build", scene: sc, N: st.N, p: P() });
  }
  function schedule() {
    if (!st.running || !st.ready || st.inflight) return; st.inflight = true;
    requestAnimationFrame(function () { if (!st.running) { st.inflight = false; return; } worker.postMessage({ cmd: "run", steps: +$("spd").value, mode: $("mode").value }); });
  }
  worker.onmessage = function (e) {
    var d = e.data;
    if (d.type === "ready") {
      st.info = d.info; st.ready = true; st.inflight = false;
      if (d.info.scene === "barrier") { var T = SC.transmissionAvg(d.info.k0, d.info.sg, d.info.v0, d.info.bw); $("stTh").textContent = fa((T * 100).toFixed(2)) + "٪"; var E = 1 - Math.cos(d.info.k0); $("profInfo").textContent = ""; st.E0 = E; }
      schedule(); return;
    }
    if (d.type === "frame") {
      st.inflight = false; st.last = d; st.img.data.set(d.rgba); ctx.putImageData(st.img, 0, 0);
      var inf = st.info;
      $("stT").textContent = fa(d.t.toFixed(1)); $("stP").textContent = fa(d.norm.toFixed(5)); $("stX").textContent = fa(d.x.toFixed(1)); $("stSx").textContent = fa(d.sx.toFixed(2)); $("stE").textContent = SIM.sci(d.E, 2);
      if (inf.scene === "barrier") $("stTr").textContent = fa((d.pr / d.norm * 100).toFixed(2)) + "٪";
      if (inf.scene === "free") { var th = inf.sg * Math.sqrt(1 + Math.pow(d.t / (2 * inf.sg * inf.sg), 2)); $("profInfo").textContent = ""; $("stSx").textContent = fa(d.sx.toFixed(2)) + " (نظری " + fa(th.toFixed(2)) + ")"; }
      if (inf.scene === "harmonic") { var cl = inf.cx + inf.amp * Math.cos(inf.om * d.t); $("stX").textContent = fa(d.x.toFixed(1)) + " (کلاسیک " + fa(cl.toFixed(1)) + ")"; }
      if (d.acc) drawProfile(d.acc);
      if (inf.screenX) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(inf.screenX + .5, 0); ctx.lineTo(inf.screenX + .5, st.N); ctx.stroke(); ctx.setLineDash([]); }
      schedule();
    }
  };
  worker.onerror = function () { SIM.unsupported("در Worker خطایی رخ داد؛ صفحه را دوباره بارگیری کن."); };

  /* آشکارساز: توزیع زمان‌انباشتهٔ چگالی روی پرده + بیشینه‌های یانگ */
  var pc = $("prof"), pctx = pc.getContext("2d");
  function peaks(a) { var m = Math.max.apply(null, a), out = []; for (var i = 4; i < a.length - 4; i++) if (a[i] > a[i - 1] && a[i] >= a[i + 1] && a[i] > a[i - 4] && a[i] >= a[i + 4] && a[i] > 0.2 * m) out.push(i); return out; }
  function drawProfile(acc) {
    var inf = st.info, n = st.N, Wd = pc.width, Hd = pc.height, mx = 1e-12, i; for (i = 0; i < n; i++) if (acc[i] > mx) mx = acc[i];
    pctx.clearRect(0, 0, Wd, Hd); pctx.strokeStyle = getComputedStyle(document.body).getPropertyValue("--line") || "#263249"; pctx.lineWidth = 1; pctx.strokeRect(.5, .5, Wd - 1, Hd - 1);
    var ticks = [], lam = 2 * Math.PI / inf.k0;
    if (inf.scene === "double") {
      var L = inf.screenX - inf.wallX, c1 = inf.centers[0], c2 = inf.centers[1], dl = function (y) { return Math.hypot(L, y - c1) - Math.hypot(L, y - c2); };
      for (var m = -5; m <= 5; m++) { var lo = 0, hi = n; for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (dl(mid) < m * lam) lo = mid; else hi = mid; } var yy = (lo + hi) / 2; if (yy > 10 && yy < n - 10) ticks.push(yy); }
    } else if (inf.scene === "single") { var L2 = inf.screenX - inf.wallX, s = lam / inf.a; if (s < 1) { var dy = L2 * Math.tan(Math.asin(s)); ticks.push(n / 2 - dy, n / 2 + dy); } }
    pctx.strokeStyle = "#f0bc72"; pctx.setLineDash([3, 4]); ticks.forEach(function (t) { var x = t / n * Wd; pctx.beginPath(); pctx.moveTo(x, 0); pctx.lineTo(x, Hd); pctx.stroke(); }); pctx.setLineDash([]);
    pctx.strokeStyle = "#51d5e8"; pctx.lineWidth = 2; pctx.beginPath(); for (i = 0; i < n; i++) { var x2 = i / (n - 1) * Wd, y2 = Hd - 8 - (acc[i] / mx) * (Hd - 18); if (i) pctx.lineTo(x2, y2); else pctx.moveTo(x2, y2); } pctx.stroke();
    if (inf.scene === "double") {
      var arr = Array.prototype.slice.call(acc), pk = peaks(arr).filter(function (p) { return p > n * 0.3 && p < n * 0.7; }), L3 = inf.screenX - inf.wallX, pred = lam * L3 / inf.d;
      $("profInfo").textContent = pk.length >= 2 ? "فاصلهٔ فریزها: اندازه‌گیری‌شده " + fa(((pk[pk.length - 1] - pk[0]) / (pk.length - 1)).toFixed(1)) + " خانه | نظری λL/d ≈ " + fa(pred.toFixed(1)) + " (λ = " + fa(lam.toFixed(1)) + "، L = " + fa(L3) + "). خط‌چین‌ها محل نظری بیشینه‌ها." : "الگو در حال ساخته‌شدن است؛ صبر کن تا بسته به پرده برسد.";
    } else $("profInfo").textContent = inf.scene === "single" ? "خط‌چین‌ها محل نظری نخستین کمینه‌ها (sin θ = λ/a)." : "";
  }

  /* ---- ماوس: کشیدن پتانسیل ---- */
  function cell(p) { return { x: Math.round(p.x * st.N / cv.width), y: Math.round(p.y * st.N / cv.height) }; }
  SIM.pointer(cv, {
    down: function (p, e) { if ($("scene").value !== "draw") return; st.painting = true; st.erase = e.shiftKey || e.button === 2; var c = cell(p); worker.postMessage({ cmd: "paint", x: c.x, y: c.y, r: +$("brush").value, erase: st.erase }); },
    drag: function (dx, dy, p, e) { if (!st.painting) return; var c = cell(p); worker.postMessage({ cmd: "paint", x: c.x, y: c.y, r: +$("brush").value, erase: st.erase || e.shiftKey }); },
    up: function () { st.painting = false; }
  });
  cv.addEventListener("contextmenu", function (e) { if ($("scene").value === "draw") e.preventDefault(); });
  ["scene", "res"].forEach(function (id) { $(id).addEventListener("change", function () { st.userAbs = false; build(); }); });
  ["k0", "v0", "bw", "sg", "sa", "sd", "om"].forEach(function (id) { $(id).addEventListener("change", build); });
  $("reset").addEventListener("click", build);
  $("abs").addEventListener("change", function () { st.userAbs = true; worker.postMessage({ cmd: "absorb", on: $("abs").checked }); });
  $("run").addEventListener("click", function () { st.running = !st.running; $("run").textContent = st.running ? "ایست" : "ادامه"; if (st.running) schedule(); });
  SIM.fullscreen($("fs"), $("stage")); SIM.savePNG($("png"), cv, "tia-schrodinger");
  window.__schro = { st: st, worker: worker };
  build();
})();
