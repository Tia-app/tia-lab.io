const M = require("../assets/missions.js");
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const close = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
ok(M.parseNum("۱۲٫۵") === 12.5 && M.parseNum("−۳") === -3 && M.parseNum("۴٫۳۲×۱۰⁶") === 4.32e6 && M.parseNum("۱,۲۰۰") === 1200 && isNaN(M.parseNum("abc")), "Persian number parsing");
// خط دقیق
let P = [1, 2, 3, 4, 5, 6].map(x => [x, 3 * x + 2]); let f = M.fit(P);
ok(close(f.a, 3, 1e-12) && close(f.b, 2, 1e-12) && close(f.r2, 1, 1e-12), "exact line: slope 3, intercept 2, R2 1");
ok(M.classify(P) === "up" && M.classify(P.map(p => [p[0], -p[1]])) === "down" && M.classify(P.map(p => [p[0], 5])) === "const", "classify up/down/const");
// وارون مجذور (کولن): F = k/r^2
const k = 8.99e9 * 4e-6 * 3e-6; P = [2, 3, 4, 5, 6, 8, 10].map(r => [r, k / (r * r / 1e4)]);
let c = M.candidates(P); ok(c[0].tx === "inv2" && c[0].ty === "id" && c[0].r2 > 0.999999, "Coulomb data: best transform is 1/x^2 (" + c[0].label + ")");
ok(M.classify(P) === "nonlin", "Coulomb raw data classified nonlinear");
// عدسی: 1/di = 1/f - 1/do  با f = 15
P = [20, 25, 30, 40, 50, 60].map(d => [d, 1 / (1 / 15 - 1 / d)]); c = M.candidates(P);
ok(c[0].tx === "inv" && c[0].ty === "inv" && c[0].r2 > 0.999999, "lens data: 1/y vs 1/x is linear"); f = M.fit(P, "inv", "inv");
ok(close(f.a, -1, 1e-9) && close(1 / f.b, 15, 1e-9), "lens: slope -1, f = 1/intercept = " + (1 / f.b).toFixed(6));
// pH
P = [1, 3, 5, 7, 9, 11].map(p => [p, Math.pow(10, -p)]); c = M.candidates(P); f = M.fit(P, "id", "log");
ok(c[0].ty === "log" && close(f.a, -1, 1e-9), "pH data: log10 y linear, slope -1");
// تعداد اول: x/ln x
const pi = n => { let c = 0; for (let i = 2; i <= n; i++) { let p = true; for (let j = 2; j * j <= i; j++) if (i % j === 0) { p = false; break; } if (p) c++; } return c; };
P = [100, 500, 1000, 5000, 10000, 20000, 50000].map(n => [n, pi(n)]); f = M.fit(P, "nlog", "id");
console.log("prime counting slope vs x/ln x:", f.a.toFixed(3), "R2", f.r2.toFixed(5));
ok(f.r2 > 0.999 && f.a > 1 && f.a < 1.25, "prime counting ~ N/ln N (slope " + f.a.toFixed(3) + ")");
// حالت‌های مرزی
ok(M.fit([[1, 1]]) === null && M.fit([[2, 1], [2, 5], [2, 7]]) === null, "degenerate data gives null");
ok(M.fit([[0, 1], [1, 2], [2, 3]], "inv", "id") && M.fit([[0, 1], [1, 2], [2, 3]], "inv", "id").n === 2, "undefined transform points are skipped");
ok(M.candidates(P.slice(0, 2)).every(x => x.r2 <= 1 + 1e-9), "candidates with 2 points are bounded");
// ذخیره: پاک‌سازی ورودی مخدوش
const s = M.sane({ step: 99, hyp: "x".repeat(5000), pred: "evil", tx: "nope", rows: [[1, 2], ["a", 3], [4], [5, 6]], done: 1 });
ok(s.step === 5 && s.hyp.length === 1200 && s.pred === "" && s.tx === "id" && s.rows.length === 2 && s.done === true, "stored state sanitised");
ok(Object.keys(M.MISSIONS).length === 12, "12 curated missions");
console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
