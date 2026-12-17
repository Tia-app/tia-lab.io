/* هستهٔ شبیه‌ساز موج دوبعدی: تفاضل متناهی جهشی برای u_tt = c^2 (u_xx + u_yy) - gamma u_t
   واحدها: Δx = Δt = 1؛ عدد کورانت C^2 = (c Δt/Δx)^2 باید ≤ 1/2 باشد. بدون وابستگی بیرونی (Worker و Node). */
function waveCore() {
  "use strict";
  var C2_BASE = 0.25; // c = 0.5 خانه در هر گام

  function Wave(W, H) {
    this.W = W; this.H = H; var n = W * H;
    this.u0 = new Float32Array(n); this.u1 = new Float32Array(n); this.u2 = new Float32Array(n);
    this.c2 = new Float32Array(n).fill(C2_BASE);   // C^2 در هر خانه (برای ضریب شکست)
    this.g = new Float32Array(n);                  // میرایی در هر خانه (لایهٔ اسفنجی + سراسری)
    this.wall = new Uint8Array(n);                 // ۱ = دیوار بازتابنده (u = 0)
    this.avg = new Float32Array(n);                // میانگین نمایی u^2 (شدت)
    this.src = [];                                 // {x,y,amp,lambda,phase,kind}
    this.t = 0; this.sponge = 28; this.spongeOn = true; this.globalDamp = 0;
    this.avgAlpha = 0.02;
    this.buildDamping();
  }
  var P = Wave.prototype;

  P.buildDamping = function () {
    var W = this.W, H = this.H, L = this.sponge, g = this.g, gm = 0.22, on = this.spongeOn;
    for (var i = 0; i < H; i++) for (var j = 0; j < W; j++) {
      var d = Math.min(j, W - 1 - j, i, H - 1 - i), v = this.globalDamp;
      if (on && d < L) { var q = (L - d) / L; v += gm * q * q; }
      g[i * W + j] = v;
    }
  };
  /* منبع پیوسته: kind = "point" یا "line" (خط عمودی از y0 تا y1 با زاویهٔ موج theta) */
  P.addSource = function (s) { this.src.push(s); return this.src.length - 1; };
  P.clearSources = function () { this.src.length = 0; };
  P.clearField = function () { this.u0.fill(0); this.u1.fill(0); this.u2.fill(0); this.avg.fill(0); this.t = 0; };
  P.gaussian = function (cx, cy, sigma, amp) {
    var W = this.W, H = this.H, u = this.u1, v = this.u0;
    for (var i = 0; i < H; i++) for (var j = 0; j < W; j++) { var dx = j - cx, dy = i - cy, a = amp * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)); u[i * W + j] += a; v[i * W + j] += a; }
  };
  P.omega = function (lambda) { return 2 * Math.PI * Math.sqrt(C2_BASE) / lambda; };

  P.step = function (count) {
    var W = this.W, H = this.H, c2 = this.c2, g = this.g, wall = this.wall, avg = this.avg, al = this.avgAlpha;
    for (var s = 0; s < count; s++) {
      var u0 = this.u0, u1 = this.u1, u2 = this.u2, i, j, idx, lap, gg;
      for (i = 1; i < H - 1; i++) {
        var row = i * W;
        for (j = 1; j < W - 1; j++) {
          idx = row + j;
          lap = u1[idx - 1] + u1[idx + 1] + u1[idx - W] + u1[idx + W] - 4 * u1[idx];
          gg = g[idx];
          u2[idx] = wall[idx] ? 0 : ((2 * u1[idx] - (1 - gg) * u0[idx] + c2[idx] * lap) / (1 + gg));
        }
      }
      /* لبه‌ها: u = 0 */
      for (j = 0; j < W; j++) { u2[j] = 0; u2[(H - 1) * W + j] = 0; }
      for (i = 0; i < H; i++) { u2[i * W] = 0; u2[i * W + W - 1] = 0; }
      /* چشمه‌ها */
      for (var k = 0; k < this.src.length; k++) {
        var S = this.src[k], w = this.omega(S.lambda), ph = w * this.t + (S.phase || 0), kk = 2 * Math.PI / S.lambda;
        if (S.kind === "line") {
          var th = S.theta || 0, sn = Math.sin(th), x = S.x | 0;
          for (var y = Math.max(1, S.y0 | 0); y <= Math.min(H - 2, S.y1 | 0); y++) { idx = y * W + x; if (!wall[idx]) u2[idx] += S.amp * Math.sin(ph - kk * (y - S.y0) * sn); }
        } else {
          idx = (S.y | 0) * W + (S.x | 0); if (!wall[idx]) u2[idx] += S.amp * Math.sin(ph);
        }
      }
      /* میانگین نمایی شدت */
      for (idx = 0; idx < W * H; idx++) avg[idx] += al * (u2[idx] * u2[idx] - avg[idx]);
      this.u0 = u1; this.u1 = u2; this.u2 = u0; this.t++;
    }
  };
  /* انرژی گسسته؛ برای جهشی بدون میرایی و بدون چشمه ثابت می‌ماند: 1/2 Σ [ (u^{n+1}-u^n)^2 + C^2 ∇u^{n+1}·∇u^n ] */
  P.energy = function () {
    var W = this.W, H = this.H, a = this.u1, b = this.u0, c2 = this.c2, e = 0;
    for (var i = 0; i < H - 1; i++) for (var j = 0; j < W - 1; j++) {
      var idx = i * W + j, dt = a[idx] - b[idx];
      e += dt * dt + c2[idx] * ((a[idx + 1] - a[idx]) * (b[idx + 1] - b[idx]) + (a[idx + W] - a[idx]) * (b[idx + W] - b[idx]));
    }
    return 0.5 * e;
  };
  P.maxAbs = function () { var m = 0, a = this.u1; for (var i = 0; i < a.length; i++) { var v = a[i] < 0 ? -a[i] : a[i]; if (v > m) m = v; } return m; };

  /* ---------- صحنه‌ها ---------- */
  /* d = فاصلهٔ مرکز تا مرکز شکاف‌ها، a = پهنای شکاف؛ شکاف تک: slits = 1 */
  P.slitScene = function (slits, a, d, lambda, amp) {
    var W = this.W, H = this.H, wx = Math.round(W * 0.3), thick = 6, cy = H / 2, i, j;
    this.wall.fill(0); this.c2.fill(C2_BASE); this.clearSources(); this.clearField();
    for (i = 0; i < H; i++) for (j = wx; j < wx + thick; j++) this.wall[i * W + j] = 1;
    var centers = slits === 1 ? [cy] : [cy - d / 2, cy + d / 2];
    centers.forEach(function (c) { for (var y = Math.round(c - a / 2); y < Math.round(c + a / 2); y++) for (var x = wx; x < wx + thick; x++) { if (y > 0 && y < H - 1) this.wall[y * W + x] = 0; } }, this);
    this.addSource({ kind: "line", x: Math.round(W * 0.12), y0: 2, y1: H - 3, amp: amp, lambda: lambda, theta: 0 });
    this.spongeOn = true; this.globalDamp = 0; this.buildDamping();
    return { wallX: wx + thick, centers: centers };
  };
  P.refractionScene = function (n, angleDeg, lambda, amp) {
    var W = this.W, H = this.H, i, j, x0 = Math.round(W * 0.5);
    this.wall.fill(0); this.c2.fill(C2_BASE); this.clearSources(); this.clearField();
    for (i = 0; i < H; i++) for (j = x0; j < W; j++) this.c2[i * W + j] = C2_BASE / (n * n);
    this.addSource({ kind: "line", x: Math.round(W * 0.1), y0: 2, y1: H - 3, amp: amp, lambda: lambda, theta: angleDeg * Math.PI / 180 });
    this.spongeOn = true; this.globalDamp = 0; this.buildDamping();
  };
  P.boxScene = function () {
    var W = this.W, H = this.H;
    this.wall.fill(0); this.c2.fill(C2_BASE); this.clearSources(); this.clearField();
    this.spongeOn = false; this.globalDamp = 0; this.buildDamping();
    this.gaussian(W * 0.35, H * 0.4, 6, 1);
  };
  P.pointScene = function (lambda, amp) {
    var W = this.W, H = this.H;
    this.wall.fill(0); this.c2.fill(C2_BASE); this.clearSources(); this.clearField();
    this.addSource({ kind: "point", x: W / 2, y: H / 2, amp: amp, lambda: lambda });
    this.spongeOn = true; this.globalDamp = 0; this.buildDamping();
  };
  P.twoSourceScene = function (d, lambda, amp) {
    var W = this.W, H = this.H;
    this.wall.fill(0); this.c2.fill(C2_BASE); this.clearSources(); this.clearField();
    this.addSource({ kind: "point", x: W * 0.2, y: H / 2 - d / 2, amp: amp, lambda: lambda });
    this.addSource({ kind: "point", x: W * 0.2, y: H / 2 + d / 2, amp: amp, lambda: lambda });
    this.spongeOn = true; this.globalDamp = 0; this.buildDamping();
  };
  return { Wave: Wave, C2_BASE: C2_BASE };
}
if (typeof module !== "undefined" && module.exports) module.exports = waveCore;
