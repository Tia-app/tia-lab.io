/* هستهٔ ریاضی مارپیچ اولام: شمارهٔ هر خانه، مختصات هر عدد، آزمون اول بودن قطعی تا 2^53 و شمارش اول‌ها با غربال قطعه‌ای.
   این تابع هم در Worker (با toString) و هم در Node برای تست اجرا می‌شود؛ پس به هیچ متغیر بیرونی تکیه نمی‌کند. */
function ulamCore() {
  "use strict";
  var MAX = 9007199254740991; // 2^53 - 1
  var SMALL = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

  /* عدد روی خانهٔ (x,y)؛ ۱ در مرکز، ۲ سمت راست، سپس پادساعت‌گرد، y به بالا */
  function numAt(x, y) {
    var ax = x < 0 ? -x : x, ay = y < 0 ? -y : y, k = ax > ay ? ax : ay;
    if (k === 0) return 1;
    var b = (2 * k - 1) * (2 * k - 1);
    if (x === k && y > -k) return b + (y + k);
    if (y === k) return b + 2 * k + (k - x);
    if (x === -k) return b + 4 * k + (k - y);
    return b + 6 * k + (x + k);
  }
  /* مختصات عدد n */
  function coordOf(n) {
    if (n === 1) return [0, 0];
    var k = Math.ceil((Math.sqrt(n) - 1) / 2);
    while ((2 * k + 1) * (2 * k + 1) < n) k++;
    while (k > 1 && (2 * k - 1) * (2 * k - 1) >= n) k--;
    var t = n - (2 * k - 1) * (2 * k - 1);
    if (t <= 2 * k) return [k, -k + t];
    if (t <= 4 * k) return [k - (t - 2 * k), k];
    if (t <= 6 * k) return [-k, k - (t - 4 * k)];
    return [-k + (t - 6 * k), -k];
  }

  /* ضرب پیمانه‌ای برای a,b < 2^32 بدون خروج از دقت 2^53 */
  function mulmod32(a, b, m) {
    var ah = Math.floor(a / 65536), al = a % 65536;
    return (((ah * b) % m) * 65536 + al * b) % m;
  }
  function powmod32(b, e, m) {
    var r = 1; b = b % m;
    while (e > 0) { if (e % 2 === 1) r = mulmod32(r, b, m); b = mulmod32(b, b, m); e = Math.floor(e / 2); }
    return r;
  }
  /* میلر–رابین قطعی برای n < 3215031751 با پایه‌های 2،3،5،7 */
  function mr32(n) {
    var d = n - 1, s = 0;
    while (d % 2 === 0) { d /= 2; s++; }
    var bases = [2, 3, 5, 7];
    for (var i = 0; i < 4; i++) {
      var a = bases[i]; if (a % n === 0) continue;
      var x = powmod32(a, d, n);
      if (x === 1 || x === n - 1) continue;
      var comp = true;
      for (var r = 1; r < s; r++) { x = mulmod32(x, x, n); if (x === n - 1) { comp = false; break; } }
      if (comp) return false;
    }
    return true;
  }
  /* میلر–رابین قطعی با BigInt برای n < 3.3e24 با ۱۲ پایهٔ نخست */
  function mrBig(nn) {
    var n = BigInt(nn), one = 1n, d = n - one, s = 0;
    while ((d & one) === 0n) { d >>= one; s++; }
    var bases = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
    function pw(b, e, m) { var r = 1n; b %= m; while (e > 0n) { if (e & one) r = r * b % m; b = b * b % m; e >>= one; } return r; }
    for (var i = 0; i < bases.length; i++) {
      var a = bases[i]; if (a % n === 0n) continue;
      var x = pw(a, d, n);
      if (x === one || x === n - one) continue;
      var comp = true;
      for (var r = 1; r < s; r++) { x = x * x % n; if (x === n - one) { comp = false; break; } }
      if (comp) return false;
    }
    return true;
  }
  function isPrime(n) {
    if (n < 2) return false;
    for (var i = 0; i < SMALL.length; i++) { var p = SMALL[i]; if (n === p) return true; if (n % p === 0) return false; }
    if (n < 10000) return true; // 97^2 = 9409 < 10000: همهٔ مرکب‌های کوچک‌تر یکی از عامل‌های بالا را دارند
    return n < 3215031751 ? mr32(n) : mrBig(n);
  }

  function basePrimes(limit) {
    var sv = new Uint8Array(limit + 1), out = [];
    for (var i = 2; i <= limit; i++) {
      if (!sv[i]) { out.push(i); for (var j = i * i; j <= limit; j += i) sv[j] = 1; }
    }
    return out;
  }
  /* تعداد اول‌های p با lo <= p < hi (غربال قطعه‌ای فقط روی عددهای فرد).
     progress(0..1) و cancelled() اختیاری‌اند. */
  function countRange(lo, hi, progress, cancelled) {
    var cnt = 0;
    if (lo <= 2 && hi > 2) cnt++;
    var start = Math.max(lo, 3); if (start % 2 === 0) start++;
    if (start >= hi) return cnt;
    var bp = basePrimes(Math.floor(Math.sqrt(hi)) + 1);
    var SEG = 1 << 17, seg = new Uint8Array(SEG), total = hi - start, tick = 0;
    for (var low = start; low < hi; low += 2 * SEG) {
      var n = Math.min(SEG, Math.ceil((hi - low) / 2));
      seg.fill(0, 0, n);
      var top = low + 2 * n;
      for (var i = 1; i < bp.length; i++) {
        var p = bp[i], pp = p * p;
        if (pp >= top) break;
        var m = pp >= low ? pp : Math.ceil(low / p) * p;
        if (m % 2 === 0) m += p;
        for (var j = (m - low) / 2; j < n; j += p) seg[j] = 1;
      }
      var c = 0;
      for (var q = 0; q < n; q++) if (seg[q] === 0) c++;
      cnt += c;
      if (progress && (++tick & 15) === 0) {
        if (cancelled && cancelled()) return -1;
        progress(Math.min(1, (low - start) / total));
      }
    }
    return cnt;
  }
  /* تجزیه با تقسیم آزمایشی تا sqrt(n)؛ زمان‌سنج دارد تا برای عددهای بسیار بزرگ قفل نکند */
  function factor(n, maxMs) {
    var out = [], t0 = Date.now(), p = 2;
    function take(pr) { var e = 0; while (n % pr === 0) { n /= pr; e++; } if (e) out.push([pr, e]); }
    take(2); take(3);
    for (p = 5; p * p <= n; p += 6) {
      take(p); take(p + 2);
      if ((p & 0xFFFFF) < 6 && Date.now() - t0 > maxMs) return { partial: true, factors: out, rest: n };
    }
    if (n > 1) out.push([n, 1]);
    return { partial: false, factors: out, rest: 1 };
  }
  return { MAX: MAX, numAt: numAt, coordOf: coordOf, isPrime: isPrime, mr32: mr32, mrBig: mrBig, countRange: countRange, factor: factor, basePrimes: basePrimes };
}
if (typeof module !== "undefined" && module.exports) module.exports = ulamCore;
