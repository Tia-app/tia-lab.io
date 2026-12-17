/* هستهٔ شبیه‌ساز شرودینگر دوبعدی (ħ = m = 1, Δx = 1): i ψ_t = -½ ∇²ψ + Vψ
   روش ویشر (Visscher): R در زمان‌های درست و I در نیم‌گام‌ها؛ کمیت P = R² + I(t+Δt/2)·I(t-Δt/2) دقیقاً پایسته است.
   بدون وابستگی بیرونی (Worker و Node). */
function schroCore() {
  "use strict";
  function Sim(N, dt) {
    this.N = N; var n = N * N; this.dt = dt || 0.1;
    this.R = new Float64Array(n); this.I = new Float64Array(n); this.Iold = new Float64Array(n); // I در t-Δt/2
    this.V = new Float64Array(n); this.damp = new Float64Array(n); this.hard = new Uint8Array(n);
    this.t = 0; this.primed = false; this.absorb = false; this.cap = 28;
  }
  var P = Sim.prototype;

  P.buildDamp = function () {
    var N = this.N, L = this.cap, a = this.damp, w = 0.06;
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) { var d = Math.min(i, j, N - 1 - i, N - 1 - j), v = 0; if (this.absorb && d < L) { var q = (L - d) / L; v = w * q * q; } a[i * N + j] = v; }
  };
  /* بستهٔ موج گاؤسی: |ψ|² دارای انحراف معیار sx, sy است (ψ ∝ exp(-(x-x0)²/(4 sx²))) */
  P.packet = function (x0, y0, sx, sy, kx, ky) {
    var N = this.N, R = this.R, I = this.I, s = 0, i, j;
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
      var dx = j - x0, dy = i - y0, a = Math.exp(-dx * dx / (4 * sx * sx) - dy * dy / (4 * sy * sy)), ph = kx * dx + ky * dy;
      R[i * N + j] = a * Math.cos(ph); I[i * N + j] = a * Math.sin(ph); s += a * a;
    }
    var f = 1 / Math.sqrt(s); for (i = 0; i < N * N; i++) { R[i] *= f; I[i] *= f; }
    this.primed = false; this.t = 0;
  };
  P.H = function (src, out, sign) { /* out += sign * dt * (H src) */
    var N = this.N, V = this.V, dt = this.dt * sign;
    for (var i = 1; i < N - 1; i++) { var r = i * N; for (var j = 1; j < N - 1; j++) { var k = r + j; out[k] += dt * (-0.5 * (src[k - 1] + src[k + 1] + src[k - N] + src[k + N] - 4 * src[k]) + V[k] * src[k]); } }
  };
  P.prime = function () {
    /* I(Δt/2·(-1)) = I(0) + (Δt/2) H R(0)  (نیم‌گام به عقب)، تا در گام نخست I(+Δt/2) درست ساخته شود */
    var n = this.N * this.N, i;
    this.Iold = new Float64Array(this.I); // I(0) موقتاً
    var tmp = new Float64Array(n); this.H(this.R, tmp, 1); // dt * H R
    for (i = 0; i < n; i++) this.Iold[i] = this.I[i] + 0.5 * tmp[i];   // I(-Δt/2) = I(0) + (Δt/2) H R(0)
    /* I در t = +Δt/2 */
    for (i = 0; i < n; i++) this.I[i] = this.I[i] - 0.5 * tmp[i];
    /* نُرم گسستهٔ ویشر را دقیقاً ۱ می‌کنیم (با نیم‌گام‌ها با نُرم لحظهٔ اولیه O(Δt²) فرق دارد) */
    var f = 1 / Math.sqrt(this.norm());
    for (i = 0; i < n; i++) { this.R[i] *= f; this.I[i] *= f; this.Iold[i] *= f; }
    this.primed = true;
  };
  P.step = function (count) {
    if (!this.primed) this.prime();
    var N = this.N, n = N * N, R = this.R, I = this.I, dmp = this.damp, ab = this.absorb, dt = this.dt, hard = this.hard, i, s;
    for (s = 0; s < count; s++) {
      /* R(t+Δt) = R(t) + Δt H I(t+Δt/2) */
      this.H(I, R, 1);
      /* I(t+3Δt/2) = I(t+Δt/2) - Δt H R(t+Δt) */
      for (i = 0; i < n; i++) this.Iold[i] = I[i];
      this.H(R, I, -1);
      if (ab) for (i = 0; i < n; i++) { var g = dmp[i]; if (g) { R[i] *= (1 - dt * g); I[i] *= (1 - dt * g); } }
      this.t += dt;
    }
  };
  /* چگالی احتمال و کمیت‌ها */
  P.norm = function () { var n = this.N * this.N, R = this.R, I = this.I, O = this.Iold, s = 0; for (var i = 0; i < n; i++) s += R[i] * R[i] + I[i] * O[i]; return s; };
  P.density = function (out) { var n = this.N * this.N, R = this.R, I = this.I, O = this.Iold; for (var i = 0; i < n; i++) out[i] = R[i] * R[i] + I[i] * O[i]; };
  P.probBox = function (x0, x1, y0, y1) { var N = this.N, s = 0; for (var i = y0; i < y1; i++) for (var j = x0; j < x1; j++) { var k = i * N + j; s += this.R[k] * this.R[k] + this.I[k] * this.Iold[k]; } return s; };
  P.moments = function () { var N = this.N, sx = 0, sy = 0, sxx = 0, syy = 0, p = 0; for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) { var k = i * N + j, d = this.R[k] * this.R[k] + this.I[k] * this.Iold[k]; p += d; sx += d * j; sy += d * i; sxx += d * j * j; syy += d * i * i; } return { p: p, x: sx / p, y: sy / p, sx: Math.sqrt(Math.max(0, sxx / p - (sx / p) * (sx / p))), sy: Math.sqrt(Math.max(0, syy / p - (sy / p) * (sy / p))) }; };
  /* ⟨E⟩ تقریبی: ⟨ψ|H|ψ⟩ با R و I (فقط برای نمایش) */
  P.energy = function () {
    var N = this.N, e = 0, p = 0;
    for (var i = 1; i < N - 1; i++) for (var j = 1; j < N - 1; j++) {
      var k = i * N + j, a = this.R[k], b = this.I[k];
      var lr = this.R[k - 1] + this.R[k + 1] + this.R[k - N] + this.R[k + N] - 4 * a, li = this.I[k - 1] + this.I[k + 1] + this.I[k - N] + this.I[k + N] - 4 * b;
      e += a * (-0.5 * lr + this.V[k] * a) + b * (-0.5 * li + this.V[k] * b); p += a * a + b * b;
    }
    return e / p;
  };

  /* ---------- پتانسیل‌ها ---------- */
  P.clearV = function () { this.V.fill(0); this.hard.fill(0); };
  P.barrier = function (x0, w, V0) { var N = this.N; for (var i = 0; i < N; i++) for (var j = x0; j < x0 + w; j++) this.V[i * N + j] = V0; };
  P.wallWithSlits = function (x0, w, centers, a, V0) {
    var N = this.N, i, j; for (i = 0; i < N; i++) for (j = x0; j < x0 + w; j++) this.V[i * N + j] = V0;
    centers.forEach(function (c) { for (var y = Math.round(c - a / 2); y < Math.round(c + a / 2); y++) for (var x = x0; x < x0 + w; x++) if (y > 0 && y < N - 1) this.V[y * N + x] = 0; }, this);
  };
  P.harmonic = function (cx, cy, omega) { var N = this.N; for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) { var dx = j - cx, dy = i - cy; this.V[i * N + j] = 0.5 * omega * omega * (dx * dx + dy * dy); } };

  /* ---------- نظریهٔ تونل‌زنی روی شبکهٔ گسسته (ماتریس انتقال) ----------
     زنجیرهٔ یک‌بعدی با همان گسسته‌سازی: E ψ_n = -½(ψ_{n+1}+ψ_{n-1}-2ψ_n) + V_n ψ_n، E = 1 - cos k.
     نمایی تقریباً پیوسته: E ≈ k²/2. */
  function transmission(k, V0, w) {
    var E = 1 - Math.cos(k), M = w + 6, n, p1, p0;
    // موج عبوری e^{ikn} در سمت راست؛ پس‌گرد به چپ
    var psi = new Array(M + 2), V = function (idx) { return (idx >= 3 && idx < 3 + w) ? V0 : 0; };
    var re = new Float64Array(M + 2), im = new Float64Array(M + 2);
    re[M + 1] = Math.cos(k * (M + 1)); im[M + 1] = Math.sin(k * (M + 1)); re[M] = Math.cos(k * M); im[M] = Math.sin(k * M);
    for (n = M; n >= 1; n--) {
      var c = 2 * (V(n) - E) + 2;  // ψ_{n-1} = (2 + 2(V-E)) ψ_n - ψ_{n+1}
      re[n - 1] = c * re[n] - re[n + 1]; im[n - 1] = c * im[n] - im[n + 1];
    }
    // در ناحیهٔ بدون پتانسیل سمت چپ (n = 0,1): ψ = A e^{ikn} + B e^{-ikn}
    var a0r = re[0], a0i = im[0], a1r = re[1], a1i = im[1];
    // حل A و B از n=0 و n=1: A + B = ψ0 ; A e^{ik} + B e^{-ik} = ψ1
    var ekr = Math.cos(k), eki = Math.sin(k);
    // A (e^{ik} - e^{-ik}) = ψ1 - ψ0 e^{-ik}  =>  A = (ψ1 - ψ0 e^{-ik}) / (2i sin k)
    var tr = a1r - (a0r * ekr + a0i * eki), ti = a1i - (a0i * ekr - a0r * eki), den = 2 * Math.sin(k);
    var Ar = ti / den, Ai = -tr / den; // تقسیم بر i: (tr + i ti)/ (i den) = (ti - i tr)/den
    return 1 / (Ar * Ar + Ai * Ai);
  }
  /* میانگین T روی توزیع تکانهٔ بستهٔ گاؤسی (انحراف معیار |φ(k)|² برابر 1/(2 sx)) */
  function transmissionAvg(k0, sx, V0, w) {
    var sk = 1 / (2 * sx), sum = 0, wt = 0;
    for (var q = -4; q <= 4.0001; q += 0.1) { var k = k0 + q * sk; if (k <= 0.005) continue; var g = Math.exp(-q * q / 2); sum += g * transmission(k, V0, w); wt += g; }
    return sum / wt;
  }
  return { Sim: Sim, transmission: transmission, transmissionAvg: transmissionAvg };
}
if (typeof module !== "undefined" && module.exports) module.exports = schroCore;
