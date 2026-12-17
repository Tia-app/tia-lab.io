/* مارپیچ اولام تا یک میلیارد و بیشتر: رابط و Workerها (هسته در ulam-core.js) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var C = ulamCore(), fmt = SIM.fmt, fa = SIM.fa;
  var cv = $("cv"), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  if (!TIA.workersSupported) { $("noWorker").hidden = false; SIM.unsupported("این مرورگر Worker ندارد و شبیه‌ساز اجرا نمی‌شود."); return; }

  /* ---- کد Worker: ساخته از هسته + سه کار (رسم، شمارش، تجزیه) ---- */
  function workerMain() {
    task(function (d, ctx) {
      if (d.op === "render") {
        var W = d.W, r0 = d.r0, r1 = d.r1, rows = r1 - r0, out = new Uint8ClampedArray(W * rows * 4);
        var L = d.limit, s = d.s, f = d.f, cx = d.cx, cy = d.cy, hw = W / 2, hh = d.H / 2, primes = 0, tested = 0, plain = d.mode === "plain";
        var cls = new Uint8Array(W), lastCY = null, nCenter = 0;
        for (var py = r0; py < r1; py++) {
          var cyy = f > 1 ? cy - (py - hh) * f : cy - Math.floor((py - hh + s / 2) / s);
          if (cyy !== lastCY) {
            lastCY = cyy; var lastX = null, lastC = 0;
            for (var px = 0; px < W; px++) {
              var cxx = f > 1 ? cx + (px - hw) * f : cx + Math.floor((px - hw + s / 2) / s);
              if (cxx !== lastX) {
                lastX = cxx; var n = C.numAt(cxx, cyy), c;
                if (f > 1) {
                  /* نمای دور: چهار نمونه از هر بلوک، روشنایی = تعداد اول‌ها */
                  var h = f >> 1, kk = 0, tt = 0, ddx, ddy;
                  for (ddy = 0; ddy < 2; ddy++) for (ddx = 0; ddx < 2; ddx++) { var m = C.numAt(cxx + ddx * h, cyy - ddy * h); if (m <= L) { tt++; if (C.isPrime(m)) kk++; } }
                  if (tt === 0) c = 4; else { tested += tt; primes += kk; c = 10 + Math.round(4 * kk / tt); }
                } else if (n > L) c = 4;
                else { tested++; if (n === 1) c = 5; else if (C.isPrime(n)) { c = n < 4 ? 3 : (plain ? 1 : (n % 6 === 1 ? 1 : 2)); primes++; } else c = 0; }
                lastC = c;
              }
              cls[px] = lastC;
            }
          }
          for (var x = 0; x < W; x++) {
            var k = ((py - r0) * W + x) * 4, c2 = cls[x], r, g, b;
            if (c2 >= 10) { var v = (c2 - 10) / 4; if (plain) { r = 12 + 188 * v; g = 15 + 165 * v; b = 26 + 229 * v; } else { r = 12 + 69 * v; g = 15 + 198 * v; b = 26 + 206 * v; } }
            else if (c2 === 0) { r = 12; g = 15; b = 26; }
            else if (c2 === 1) { if (plain) { r = 200; g = 180; b = 255; } else { r = 81; g = 213; b = 232; } }
            else if (c2 === 2) { r = 240; g = 188; b = 114; }
            else if (c2 === 3) { r = 255; g = 255; b = 255; }
            else if (c2 === 5) { r = 123; g = 92; b = 255; }
            else { var h = ((x + py) & 7) === 0; r = h ? 30 : 18; g = h ? 24 : 14; b = h ? 36 : 22; }
            out[k] = r; out[k + 1] = g; out[k + 2] = b; out[k + 3] = 255;
          }
        }
        return { __transfer: [out.buffer], value: { buf: out.buffer, r0: r0, rows: rows, primes: primes, tested: tested } };
      }
      if (d.op === "count") {
        var c = C.countRange(d.lo, d.hi, function (p) { ctx.progress(p); }, ctx.cancelled);
        return { count: c };
      }
      if (d.op === "factor") return C.factor(d.n, 2500);
      throw new Error("op?");
    });
  }
  var SRC = "var C=(" + ulamCore.toString() + ")();(" + workerMain.toString() + ")();";
  var pool = TIA.pool(SRC);

  /* ---- وضعیت ---- */
  var ZS = { "-5": [1, 32], "-4": [1, 16], "-3": [1, 8], "-2": [1, 4], "-1": [1, 2], 0: [1, 1], 1: [2, 1], 2: [3, 1], 3: [4, 1], 4: [6, 1], 5: [8, 1], 6: [12, 1], 7: [16, 1], 8: [24, 1], 9: [32, 1] };
  var st = { cx: 0, cy: 0, z: 2, limit: 1e9, mode: "res", sel: null, gen: 0, busy: false, dirty: false };
  var snap = document.createElement("canvas"); snap.width = W; snap.height = H;

  function sf() { var a = ZS[st.z]; return { s: a[0], f: a[1] }; }
  function centerN() { return C.numAt(st.cx, st.cy); }
  function zoomText() {
    var q = sf();
    return q.f > 1 ? "هر پیکسل یک نمونه از بلوک " + fa(q.f) + "×" + fa(q.f) + " خانه" : (q.s === 1 ? "هر خانه یک پیکسل" : "هر خانه " + fa(q.s) + "×" + fa(q.s) + " پیکسل");
  }
  SIM.bindRange($("zoom"), $("zoomOut"), function () { return zoomText(); });

  /* ---- رسم ---- */
  function render() {
    if (st.busy) { st.dirty = true; return; }
    st.busy = true; st.dirty = false;
    var gen = ++st.gen, q = sf(), t0 = performance.now();
    var chunks = Math.max(4, pool.size * 3), per = Math.ceil(H / chunks), jobs = [], primes = 0, tested = 0;
    for (var r0 = 0; r0 < H; r0 += per) {
      jobs.push(pool.run({ op: "render", W: W, H: H, s: q.s, f: q.f, cx: st.cx, cy: st.cy, r0: r0, r1: Math.min(H, r0 + per), limit: st.limit, mode: st.mode }).promise.then(function (res) {
        if (gen !== st.gen) return;
        ctx.putImageData(new ImageData(new Uint8ClampedArray(res.buf), W, res.rows), 0, res.r0);
        primes += res.primes; tested += res.tested;
      }));
    }
    Promise.all(jobs).then(function () {
      st.busy = false;
      if (st.dirty) { render(); return; }
      if (gen !== st.gen) return;
      var ms = performance.now() - t0, n = centerN();
      $("stCenter").textContent = fmt(n);
      $("stTime").textContent = fa(Math.round(ms)) + " ms";
      $("stPrimes").textContent = fmt(primes);
      var dens = tested ? primes / tested : 0;
      $("stDens").textContent = tested ? fa((dens * 100).toFixed(2)) + "٪" : "-";
      $("stPred").textContent = n > 2 ? fa((100 / Math.log(n)).toFixed(2)) + "٪" : "-";
      $("zoomHint").textContent = zoomText() + (sf().f > 1 ? ". هر پیکسل از چهار نمونه ساخته شده و روشنایی‌اش چگالی اول‌هاست؛ برای رنگ دقیق هر خانه بزرگ‌نمایی را به ۰ یا بیشتر ببر." : ".");
      snap.getContext("2d").drawImage(cv, 0, 0);
      drawSel();
    }).catch(function () { st.busy = false; });
  }
  function drawSel() {
    if (st.sel == null) return;
    var q = sf(), c = C.coordOf(st.sel), x, y, size;
    if (q.f > 1) { x = W / 2 + (c[0] - st.cx) / q.f; y = H / 2 - (c[1] - st.cy) / q.f; size = 5; }
    else { x = W / 2 + (c[0] - st.cx) * q.s; y = H / 2 - (c[1] - st.cy) * q.s; size = Math.max(5, q.s * 0.9); }
    if (x < -20 || y < -20 || x > W + 20 || y > H + 20) return;
    ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = "#ffffff"; ctx.strokeRect(x - size, y - size, size * 2, size * 2);
    ctx.strokeStyle = "#7B5CFF"; ctx.lineWidth = 1; ctx.strokeRect(x - size - 2, y - size - 2, size * 2 + 4, size * 2 + 4); ctx.restore();
  }

  /* ---- ابزارها ---- */
  function cellAt(p) {
    var q = sf();
    if (q.f > 1) return [st.cx + Math.round((p.x - W / 2) * q.f), st.cy - Math.round((p.y - H / 2) * q.f)];
    return [st.cx + Math.floor((p.x - W / 2 + q.s / 2) / q.s), st.cy - Math.floor((p.y - H / 2 + q.s / 2) / q.s)];
  }
  function parseNum(t) {
    t = String(t).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[^\d]/g, "");
    return t ? Number(t) : NaN;
  }
  function select(n) {
    st.sel = n; var c = C.coordOf(n);
    $("selInfo").textContent = "در حال بررسی " + fmt(n) + " ...";
    var info = "عدد " + fmt(n) + " در خانهٔ (" + fa(c[0]) + "، " + fa(c[1]) + ")";
    pool.run({ op: "factor", n: n }).promise.then(function (r) {
      if (st.sel !== n) return;
      var txt;
      if (!r.partial && r.factors.length === 1 && r.factors[0][1] === 1 && r.factors[0][0] === n) txt = "عدد اول است.";
      else if (n === 1) txt = "نه اول است و نه مرکب.";
      else if (r.partial) txt = "مرکب یا بسیار بزرگ؛ تجزیهٔ کامل در زمان مجاز تمام نشد.";
      else txt = "مرکب است: " + r.factors.map(function (f) { return fmt(f[0]) + (f[1] > 1 ? "^" + fa(f[1]) : ""); }).join(" × ");
      $("selInfo").textContent = info + ". " + txt;
    }, function () { $("selInfo").textContent = info + "."; });
    st.dirty = false; if (!st.busy) { ctx.drawImage(snap, 0, 0); drawSel(); }
  }
  function jumpTo(n) {
    if (!(n >= 1) || n > st.limit) { $("selInfo").textContent = "عدد باید بین ۱ و " + fmt(st.limit) + " باشد."; return; }
    var c = C.coordOf(n); st.cx = c[0]; st.cy = c[1]; st.sel = n;
    if (st.z < 3) { st.z = 3; $("zoom").value = 3; $("zoom").dispatchEvent(new Event("input")); }
    render(); select(n);
  }
  function setZoom(z) {
    z = Math.max(-5, Math.min(9, z)); if (z === st.z) return;
    st.z = z; $("zoom").value = z; $("zoom").dispatchEvent(new Event("input")); render();
  }

  /* ---- رویدادها ---- */
  var dragX = 0, dragY = 0, dragging = false, moved = false, wheelAcc = 0, wheelT = 0;
  SIM.pointer(cv, {
    down: function () { dragX = dragY = 0; dragging = true; moved = false; cv.focus(); },
    drag: function (dx, dy) {
      dragX += dx; dragY += dy; if (Math.abs(dragX) + Math.abs(dragY) > 4) moved = true;
      if (!moved) return;
      ctx.fillStyle = "#05070d"; ctx.fillRect(0, 0, W, H); ctx.drawImage(snap, dragX, dragY);
    },
    up: function (p) {
      dragging = false;
      if (moved) {
        var q = sf(); st.cx -= Math.round(dragX / q.s) * q.f; st.cy += Math.round(dragY / q.s) * q.f; render();
      } else {
        var c = cellAt(p), n = C.numAt(c[0], c[1]); if (n <= st.limit) select(n);
      }
    },
    move: function (p, e) {
      var c = cellAt(p), n = C.numAt(c[0], c[1]), tip = $("tip");
      if (n > st.limit) { tip.style.display = "none"; return; }
      var r = cv.getBoundingClientRect(), sr = $("stage").getBoundingClientRect();
      tip.textContent = fmt(n) + (n < 2 ? "" : (C.isPrime(n) ? "  اول" : "  مرکب"));
      tip.style.display = "block"; tip.style.left = Math.min(e.clientX - sr.left + 12, sr.width - 150) + "px"; tip.style.top = (e.clientY - sr.top + 12) + "px"; void r;
    },
    leave: function () { $("tip").style.display = "none"; },
    zoom: function (fct) {
      wheelAcc += Math.log(fct); clearTimeout(wheelT);
      wheelT = setTimeout(function () { var steps = Math.round(wheelAcc / 0.35); wheelAcc = 0; if (steps) setZoom(st.z + (steps > 0 ? 1 : -1)); }, 90);
    }
  });
  cv.addEventListener("keydown", function (e) {
    var q = sf(), step = Math.max(1, Math.round(60 / q.s)) * q.f, k = e.key, used = true;
    if (k === "ArrowLeft") st.cx -= step; else if (k === "ArrowRight") st.cx += step; else if (k === "ArrowUp") st.cy += step; else if (k === "ArrowDown") st.cy -= step;
    else if (k === "+" || k === "=") { setZoom(st.z + 1); return; } else if (k === "-") { setZoom(st.z - 1); return; } else used = false;
    if (used) { e.preventDefault(); render(); }
  });
  $("zoom").addEventListener("change", function () { setZoom(+$("zoom").value); });
  $("mode").addEventListener("change", function () { st.mode = $("mode").value; render(); });
  $("limit").addEventListener("change", function () { st.limit = +$("limit").value; render(); });
  $("home").addEventListener("click", function () { st.cx = 0; st.cy = 0; render(); });
  $("jumpGo").addEventListener("click", function () { jumpTo(parseNum($("jump").value)); });
  $("jump").addEventListener("keydown", function (e) { if (e.key === "Enter") jumpTo(parseNum($("jump").value)); });
  SIM.fullscreen($("fs"), $("stage")); SIM.savePNG($("png"), cv, "tia-ulam");

  /* ---- شمارش اول‌ها ---- */
  var KNOWN = { 1000000: 78498, 10000000: 664579, 100000000: 5761455, 1000000000: 50847534, 10000000000: 455052511 };
  var run = null;
  $("cntGo").addEventListener("click", function () {
    var N = +$("cntN").value, CH = 25000000, parts = [], handles = [], done = 0, total = 0, prog = [], t0 = performance.now(), cancelled = false;
    for (var lo = 0, i = 0; lo < N; lo += CH, i++) parts.push([lo, Math.min(N, lo + CH)]);
    prog = parts.map(function () { return 0; });
    $("cntGo").disabled = true; $("cntStop").disabled = false; $("cntOut").textContent = "در حال شمارش..."; $("cntBar").style.width = "0%";
    function upd() {
      var p = 0; for (var j = 0; j < prog.length; j++) p += prog[j] * (parts[j][1] - parts[j][0]);
      $("cntBar").style.width = (100 * p / N).toFixed(1) + "%";
      $("cntOut").textContent = "در حال شمارش: " + fa(Math.floor(100 * p / N)) + "٪";
    }
    handles = parts.map(function (pr, j) {
      return pool.run({ op: "count", lo: pr[0], hi: pr[1] }, { onProgress: function (p) { prog[j] = p; upd(); } });
    });
    run = { cancel: function () { cancelled = true; handles.forEach(function (h) { h.cancel(); }); } };
    Promise.all(handles.map(function (h) { return h.promise; })).then(function (rs) {
      var tot = rs.reduce(function (a, r) { return a + r.count; }, 0), sec = (performance.now() - t0) / 1000;
      var msg = "تعداد اول‌ها تا " + fmt(N) + ": " + fmt(tot) + " (در " + fa(sec.toFixed(1)) + " ثانیه). ";
      if (KNOWN[N] != null) msg += tot === KNOWN[N] ? "با مقدار شناخته‌شدهٔ π(x) برابر است." : "با مقدار شناخته‌شده فرق دارد: " + fmt(KNOWN[N]) + ".";
      msg += " x / ln x ≈ " + fmt(Math.round(N / Math.log(N))) + " (نسبت " + fa((tot / (N / Math.log(N))).toFixed(3)) + ").";
      $("cntOut").textContent = msg; $("cntBar").style.width = "100%";
      $("cntGo").disabled = false; $("cntStop").disabled = true; run = null;
    }, function () {
      $("cntOut").textContent = cancelled ? "شمارش لغو شد." : "خطا در شمارش.";
      $("cntGo").disabled = false; $("cntStop").disabled = true; run = null;
    });
  });
  $("cntStop").addEventListener("click", function () { if (run) run.cancel(); });

  window.__ulam = { st: st, C: C, pool: pool, render: render, KNOWN: KNOWN };
  render();
})();
