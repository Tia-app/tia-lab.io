/* هستهٔ شبیه‌ساز گرانش چندجسمی: درخت هشت‌تایی بارنز–هات، انتگرال‌گیر جهشی (leapfrog KDK) و پیش‌تنظیم‌ها.
   بدون وابستگی بیرونی: هم در Worker (با toString) و هم در Node برای تست اجرا می‌شود. */
function nbodyCore() {
  "use strict";
  var MAXD = 48;

  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function gauss(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* ---------- مجموعهٔ ذرات و درخت ---------- */
  function System(N) {
    this.N = N;
    this.x = new Float64Array(N); this.y = new Float64Array(N); this.z = new Float64Array(N);
    this.vx = new Float64Array(N); this.vy = new Float64Array(N); this.vz = new Float64Array(N);
    this.m = new Float64Array(N);
    this.ax = new Float64Array(N); this.ay = new Float64Array(N); this.az = new Float64Array(N);
    this.G = 1; this.eps = 0.05; this.theta = 0.7; this.t = 0; this.interactions = 0;
    var cap = 16 * N + 128; this.cap = cap;
    this.nm = new Float64Array(cap); this.sx = new Float64Array(cap); this.sy = new Float64Array(cap); this.sz = new Float64Array(cap);
    this.mx = new Float64Array(cap); this.my = new Float64Array(cap); this.mz = new Float64Array(cap);
    this.cx = new Float64Array(cap); this.cy = new Float64Array(cap); this.cz = new Float64Array(cap); this.h = new Float64Array(cap);
    this.nb = new Int32Array(cap); this.nk = new Int32Array(cap); this.ch = new Int32Array(cap * 8);
    this.count = 0; this.stack = new Int32Array(8 * (MAXD + 2) + 16);
  }
  var P = System.prototype;

  P.newNode = function (cx, cy, cz, h) {
    var n = this.count++;
    this.nm[n] = 0; this.sx[n] = 0; this.sy[n] = 0; this.sz[n] = 0; this.nb[n] = -1; this.nk[n] = 0;
    this.cx[n] = cx; this.cy[n] = cy; this.cz[n] = cz; this.h[n] = h;
    var o = n * 8; for (var i = 0; i < 8; i++) this.ch[o + i] = -1;
    return n;
  };
  P.addMass = function (n, i) { var mi = this.m[i]; this.nm[n] += mi; this.sx[n] += mi * this.x[i]; this.sy[n] += mi * this.y[i]; this.sz[n] += mi * this.z[i]; };
  P.childFor = function (n, i) {
    var o = (this.x[i] >= this.cx[n] ? 1 : 0) | (this.y[i] >= this.cy[n] ? 2 : 0) | (this.z[i] >= this.cz[n] ? 4 : 0);
    var c = this.ch[n * 8 + o];
    if (c < 0) {
      var q = this.h[n] * 0.5;
      c = this.newNode(this.cx[n] + ((o & 1) ? q : -q), this.cy[n] + ((o & 2) ? q : -q), this.cz[n] + ((o & 4) ? q : -q), q);
      this.ch[n * 8 + o] = c;
    }
    return c;
  };
  P.build = function () {
    var N = this.N, x = this.x, y = this.y, z = this.z, i;
    var lx = Infinity, ly = Infinity, lz = Infinity, hx = -Infinity, hy = -Infinity, hz = -Infinity;
    for (i = 0; i < N; i++) {
      if (x[i] < lx) lx = x[i]; if (x[i] > hx) hx = x[i]; if (y[i] < ly) ly = y[i]; if (y[i] > hy) hy = y[i]; if (z[i] < lz) lz = z[i]; if (z[i] > hz) hz = z[i];
    }
    var half = Math.max(hx - lx, hy - ly, hz - lz) * 0.5 * 1.0000001 + 1e-12;
    this.count = 0;
    this.newNode((lx + hx) / 2, (ly + hy) / 2, (lz + hz) / 2, half);
    for (i = 0; i < N; i++) this.insert(i);
    for (var n = 0; n < this.count; n++) { var mm = this.nm[n]; if (mm > 0) { this.mx[n] = this.sx[n] / mm; this.my[n] = this.sy[n] / mm; this.mz[n] = this.sz[n] / mm; } }
  };
  P.insert = function (i) {
    var node = 0, depth = 0, nb = this.nb, nk = this.nk;
    for (;;) {
      if (nk[node] === 0) { nb[node] = i; nk[node] = 1; this.addMass(node, i); return; }
      if (nb[node] === -2) { nk[node]++; this.addMass(node, i); return; }
      if (nb[node] >= 0) {
        if (depth >= MAXD || this.count + 16 >= this.cap) { nb[node] = -2; nk[node]++; this.addMass(node, i); return; }
        var j = nb[node]; nb[node] = -1;
        var c = this.childFor(node, j); nb[c] = j; nk[c] = 1; this.addMass(c, j);
      }
      nk[node]++; this.addMass(node, i);
      node = this.childFor(node, i); depth++;
    }
  };

  /* شتاب جسم i با درخت */
  P.accelOf = function (i) {
    var x = this.x[i], y = this.y[i], z = this.z[i], ax = 0, ay = 0, az = 0, G = this.G, e2 = this.eps * this.eps, th2 = this.theta * this.theta;
    var st = this.stack, sp = 0, nb = this.nb, ch = this.ch, cnt = 0;
    st[sp++] = 0;
    while (sp > 0) {
      var n = st[--sp], b = nb[n], dx, dy, dz, r2, inv, f;
      if (b >= 0) {
        if (b === i) continue;
        dx = this.x[b] - x; dy = this.y[b] - y; dz = this.z[b] - z; r2 = dx * dx + dy * dy + dz * dz + e2;
        inv = 1 / Math.sqrt(r2); f = G * this.m[b] * inv * inv * inv; ax += f * dx; ay += f * dy; az += f * dz; cnt++; continue;
      }
      dx = this.mx[n] - x; dy = this.my[n] - y; dz = this.mz[n] - z; r2 = dx * dx + dy * dy + dz * dz;
      var s = 2 * this.h[n];
      var inside = Math.abs(x - this.cx[n]) <= this.h[n] && Math.abs(y - this.cy[n]) <= this.h[n] && Math.abs(z - this.cz[n]) <= this.h[n];
      if (b === -2 || (!inside && s * s < th2 * r2)) {
        r2 += e2; inv = 1 / Math.sqrt(r2); f = G * this.nm[n] * inv * inv * inv; ax += f * dx; ay += f * dy; az += f * dz; cnt++;
      } else {
        var o = n * 8;
        for (var k = 0; k < 8; k++) { var c = ch[o + k]; if (c >= 0) st[sp++] = c; }
      }
    }
    this.ax[i] = ax; this.ay[i] = ay; this.az[i] = az; this.interactions += cnt;
  };
  P.accelerations = function () { this.build(); for (var i = 0; i < this.N; i++) this.accelOf(i); };
  /* شتاب دقیق با جمع مستقیم (برای سنجش خطای درخت) */
  P.accelDirect = function (outx, outy, outz) {
    var N = this.N, e2 = this.eps * this.eps, G = this.G;
    for (var i = 0; i < N; i++) {
      var ax = 0, ay = 0, az = 0;
      for (var j = 0; j < N; j++) {
        if (j === i) continue;
        var dx = this.x[j] - this.x[i], dy = this.y[j] - this.y[i], dz = this.z[j] - this.z[i], r2 = dx * dx + dy * dy + dz * dz + e2, inv = 1 / Math.sqrt(r2), f = G * this.m[j] * inv * inv * inv;
        ax += f * dx; ay += f * dy; az += f * dz;
      }
      outx[i] = ax; outy[i] = ay; outz[i] = az;
    }
  };
  /* یک گام جهشی (kick-drift-kick) */
  P.step = function (dt) {
    var N = this.N, h = dt * 0.5, i;
    if (!this.primed) { this.accelerations(); this.primed = true; }
    for (i = 0; i < N; i++) { this.vx[i] += this.ax[i] * h; this.vy[i] += this.ay[i] * h; this.vz[i] += this.az[i] * h; this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt; }
    this.accelerations();
    for (i = 0; i < N; i++) { this.vx[i] += this.ax[i] * h; this.vy[i] += this.ay[i] * h; this.vz[i] += this.az[i] * h; }
    this.t += dt;
  };
  P.kinetic = function () { var k = 0; for (var i = 0; i < this.N; i++) k += 0.5 * this.m[i] * (this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i] + this.vz[i] * this.vz[i]); return k; };
  /* انرژی پتانسیل نرم‌شده با جمع مستقیم جفت‌ها */
  P.potential = function () {
    var N = this.N, e2 = this.eps * this.eps, w = 0;
    for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) { var dx = this.x[j] - this.x[i], dy = this.y[j] - this.y[i], dz = this.z[j] - this.z[i]; w -= this.G * this.m[i] * this.m[j] / Math.sqrt(dx * dx + dy * dy + dz * dz + e2); }
    return w;
  };
  P.momentum = function () {
    var px = 0, py = 0, pz = 0;
    for (var i = 0; i < this.N; i++) { px += this.m[i] * this.vx[i]; py += this.m[i] * this.vy[i]; pz += this.m[i] * this.vz[i]; }
    return [px, py, pz];
  };
  P.angularMomentum = function () {
    var lx = 0, ly = 0, lz = 0;
    for (var i = 0; i < this.N; i++) { lx += this.m[i] * (this.y[i] * this.vz[i] - this.z[i] * this.vy[i]); ly += this.m[i] * (this.z[i] * this.vx[i] - this.x[i] * this.vz[i]); lz += this.m[i] * (this.x[i] * this.vy[i] - this.y[i] * this.vx[i]); }
    return [lx, ly, lz];
  };
  P.toCOM = function () {
    var M = 0, cx = 0, cy = 0, cz = 0, px = 0, py = 0, pz = 0, i;
    for (i = 0; i < this.N; i++) { M += this.m[i]; cx += this.m[i] * this.x[i]; cy += this.m[i] * this.y[i]; cz += this.m[i] * this.z[i]; px += this.m[i] * this.vx[i]; py += this.m[i] * this.vy[i]; pz += this.m[i] * this.vz[i]; }
    for (i = 0; i < this.N; i++) { this.x[i] -= cx / M; this.y[i] -= cy / M; this.z[i] -= cz / M; this.vx[i] -= px / M; this.vy[i] -= py / M; this.vz[i] -= pz / M; }
  };

  /* ---------- پیش‌تنظیم‌ها ---------- */
  /* مدل پلامر (کره‌ای در تعادل ویریال)، واحد G = 1، جرم کل M و شعاع a */
  function plummer(N, seed, M, a) {
    var s = new System(N), r = rng(seed || 1);
    for (var i = 0; i < N; i++) {
      var q = r(), rad = a / Math.sqrt(Math.pow(q, -2 / 3) - 1);
      if (rad > 30 * a) { i--; continue; }
      var u = 1 - 2 * r(), ph = 2 * Math.PI * r(), sn = Math.sqrt(1 - u * u);
      s.x[i] = rad * sn * Math.cos(ph); s.y[i] = rad * sn * Math.sin(ph); s.z[i] = rad * u;
      var xx, yy; do { xx = r(); yy = 0.1 * r(); } while (yy > xx * xx * Math.pow(1 - xx * xx, 3.5));
      var ve = Math.SQRT2 * Math.pow(1 + rad * rad / (a * a), -0.25) * Math.sqrt(M / a), vv = xx * ve;
      var u2 = 1 - 2 * r(), ph2 = 2 * Math.PI * r(), sn2 = Math.sqrt(1 - u2 * u2);
      s.vx[i] = vv * sn2 * Math.cos(ph2); s.vy[i] = vv * sn2 * Math.sin(ph2); s.vz[i] = vv * u2;
      s.m[i] = M / N;
    }
    s.G = 1; s.eps = 0.05 * a; s.toCOM(); return s;
  }
  /* قرص ستاره‌ای با برآمدگی مرکزی؛ بازگرداندن آرایه‌ها برای ادغام در یک سامانه بزرگ‌تر */
  function diskParts(n, seed, mBulge, mDisk, h, G) {
    var r = rng(seed), out = { x: [], y: [], z: [], vx: [], vy: [], vz: [], m: [] };
    out.x.push(0); out.y.push(0); out.z.push(0); out.vx.push(0); out.vy.push(0); out.vz.push(0); out.m.push(mBulge);
    for (var i = 0; i < n; i++) {
      var rad = -h * Math.log((1 - r()) * (1 - r())), ph = 2 * Math.PI * r();
      var enc = mBulge + mDisk * (1 - (1 + rad / h) * Math.exp(-rad / h)), vc = Math.sqrt(G * enc / Math.max(rad, 0.05 * h));
      var disp = 0.05 * vc;
      out.x.push(rad * Math.cos(ph)); out.y.push(rad * Math.sin(ph)); out.z.push(0.05 * h * gauss(r));
      out.vx.push(-vc * Math.sin(ph) + disp * gauss(r)); out.vy.push(vc * Math.cos(ph) + disp * gauss(r)); out.vz.push(disp * gauss(r));
      out.m.push(mDisk / n);
    }
    return out;
  }
  function rotX(p, a) { var c = Math.cos(a), s = Math.sin(a); for (var i = 0; i < p.x.length; i++) { var y = p.y[i], z = p.z[i]; p.y[i] = c * y - s * z; p.z[i] = s * y + c * z; y = p.vy[i]; z = p.vz[i]; p.vy[i] = c * y - s * z; p.vz[i] = s * y + c * z; } }
  function galaxies(N, seed) {
    var n1 = Math.floor((N - 2) / 2), G = 1, a = diskParts(n1, seed, 0.4, 0.6, 1, G), b = diskParts(n1, seed + 77, 0.4, 0.6, 1, G);
    rotX(b, Math.PI / 4);
    /* دو کهکشان با جرم ۱: فاصلهٔ مرکزها (6,3,0)؛ سرعت نسبی فقط در راستای x، پس پارامتر برخورد = ۳ و مدار مقید (۶۰٪ سرعت گریز) */
    var d = [6, 3, 0], vrel = 0.6 * Math.sqrt(2 * 2 / Math.hypot(d[0], d[1], d[2]));
    var tot = a.m.length + b.m.length, s = new System(tot), k = 0, i;
    for (i = 0; i < a.m.length; i++, k++) { s.x[k] = a.x[i] - d[0] / 2; s.y[k] = a.y[i] - d[1] / 2; s.z[k] = a.z[i]; s.vx[k] = a.vx[i] + vrel / 2; s.vy[k] = a.vy[i]; s.vz[k] = a.vz[i]; s.m[k] = a.m[i]; }
    for (i = 0; i < b.m.length; i++, k++) { s.x[k] = b.x[i] + d[0] / 2; s.y[k] = b.y[i] + d[1] / 2; s.z[k] = b.z[i]; s.vx[k] = b.vx[i] - vrel / 2; s.vy[k] = b.vy[i]; s.vz[k] = b.vz[i]; s.m[k] = b.m[i]; }
    s.G = G; s.eps = 0.05; s.toCOM(); return s;
  }
  /* منظومهٔ شمسی ساده: مدار دایره‌ای هم‌صفحه، واحدها AU، سال و جرم خورشید (G = 4 pi^2) + کمربند سیارک‌ها */
  var PLANETS = [
    ["خورشید", 1, 0], ["عطارد", 1.66e-7, 0.387], ["زهره", 2.45e-6, 0.723], ["زمین", 3.003e-6, 1.0], ["مریخ", 3.227e-7, 1.524],
    ["مشتری", 9.545e-4, 5.203], ["زحل", 2.858e-4, 9.537], ["اورانوس", 4.366e-5, 19.19], ["نپتون", 5.151e-5, 30.07]
  ];
  function solar(nBelt, seed) {
    var r = rng(seed || 3), N = PLANETS.length + nBelt, s = new System(N), G = 4 * Math.PI * Math.PI, i;
    for (i = 0; i < PLANETS.length; i++) {
      var a = PLANETS[i][2], ph = r() * 2 * Math.PI; s.m[i] = PLANETS[i][1];
      if (a > 0) { var v = Math.sqrt(G * 1 / a); s.x[i] = a * Math.cos(ph); s.y[i] = a * Math.sin(ph); s.vx[i] = -v * Math.sin(ph); s.vy[i] = v * Math.cos(ph); }
    }
    for (i = 0; i < nBelt; i++) {
      var k = PLANETS.length + i, aa = 2.1 + 1.2 * r(), p2 = r() * 2 * Math.PI, vv = Math.sqrt(G / aa) * (1 + 0.03 * gauss(r));
      s.m[k] = 1e-12; s.x[k] = aa * Math.cos(p2); s.y[k] = aa * Math.sin(p2); s.z[k] = 0.05 * gauss(r); s.vx[k] = -vv * Math.sin(p2); s.vy[k] = vv * Math.cos(p2); s.vz[k] = 0.02 * gauss(r);
    }
    s.G = G; s.eps = 1e-3; s.toCOM(); return s;
  }
  /* دو جسم برای راستی‌آزمایی: مدار کپلری با خروج از مرکز e و نیم‌قطر بزرگ a (جرم‌ها m1, m2، G = 1) */
  function kepler(e, a, m1, m2) {
    var s = new System(2), M = m1 + m2, rp = a * (1 - e), vp = Math.sqrt(M * (1 + e) / (a * (1 - e)));
    s.m[0] = m1; s.m[1] = m2;
    s.x[0] = -rp * m2 / M; s.x[1] = rp * m1 / M; s.vy[0] = -vp * m2 / M; s.vy[1] = vp * m1 / M;
    s.G = 1; s.eps = 0; s.theta = 0; return s;
  }
  function make(preset, N, seed) {
    if (preset === "galaxies") return galaxies(N, seed || 11);
    if (preset === "plummer") return plummer(N, seed || 5, 1, 1);
    if (preset === "solar") return solar(Math.max(0, N - PLANETS.length), seed || 3);
    if (preset === "kepler") return kepler(0.5, 1, 1, 1e-3);
    throw new Error("preset?");
  }
  return { System: System, make: make, plummer: plummer, galaxies: galaxies, solar: solar, kepler: kepler, PLANETS: PLANETS, rng: rng };
}
if (typeof module !== "undefined" && module.exports) module.exports = nbodyCore;
