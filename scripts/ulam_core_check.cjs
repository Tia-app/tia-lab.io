const C = require("../sim/ulam-billion/ulam-core.js")();
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
// 1) numAt / coordOf are inverse bijections, first values match the textbook spiral
const first = [[0,0],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[2,-1]];
ok(first.every((p, i) => C.numAt(p[0], p[1]) === i + 1), "first 10 cells match the classic Ulam spiral");
let bij = true;
for (let n = 1; n <= 2000000; n++) { const [x, y] = C.coordOf(n); if (C.numAt(x, y) !== n) { bij = false; console.log("bad", n, x, y); break; } }
ok(bij, "coordOf/numAt round-trip for n = 1..2,000,000");
let big = true;
for (let i = 0; i < 200000; i++) { const n = 1 + Math.floor(Math.random() * C.MAX); const [x, y] = C.coordOf(n); if (C.numAt(x, y) !== n) { big = false; console.log("bad big", n); break; } }
ok(big, "round-trip for 200,000 random n up to 2^53-1");
// every cell in a 2001x2001 block is unique
const seen = new Set(); let uniq = true;
for (let y = -1000; y <= 1000 && uniq; y++) for (let x = -1000; x <= 1000; x++) { const n = C.numAt(x, y); if (seen.has(n)) { uniq = false; break; } seen.add(n); }
ok(uniq && seen.size === 2001 * 2001, "2001x2001 block: all cell numbers distinct");
// 2) primality vs. plain sieve and vs. BigInt MR
const LIM = 3000000, sv = new Uint8Array(LIM + 1); sv[0] = sv[1] = 1;
for (let i = 2; i * i <= LIM; i++) if (!sv[i]) for (let j = i * i; j <= LIM; j += i) sv[j] = 1;
let pr = true; for (let n = 0; n <= LIM; n++) if (C.isPrime(n) !== !sv[n]) { pr = false; console.log("bad prime", n); break; }
ok(pr, "isPrime equals sieve for 0..3,000,000");
ok(C.isPrime(2147483647) && C.isPrime(4294967291) && C.isPrime(1000000007), "known primes 2^31-1, 4294967291, 1e9+7");
ok(!C.isPrime(3215031751) && !C.isPrime(561) && !C.isPrime(1373653) && !C.isPrime(25326001), "strong pseudoprimes (3215031751, 561, 1373653, 25326001) are composite");
ok(C.isPrime(9007199254740881), "largest prime below 2^53 (9007199254740881)");
ok(!C.isPrime(9007199254740991) && !C.isPrime(9007199254740881 - 2 * 3 * 5 * 7), "2^53-1 and a multiple of 105 are composite");
let agree = true;
for (let i = 0; i < 3000; i++) { const n = 3215031751 + Math.floor(Math.random() * 1e14); if (C.isPrime(n) !== C.mrBig(n)) { agree = false; break; } }
ok(agree, "3000 random n in [3.2e9, 1e14]: isPrime agrees with BigInt Miller-Rabin");
let agree32 = true;
for (let i = 0; i < 20000; i++) { const n = 10000 + Math.floor(Math.random() * 3215031000); if (C.mr32(n) !== C.mrBig(n)) { agree32 = false; console.log("mr32 mismatch", n); break; } }
ok(agree32, "20000 random n < 3.2e9: 32-bit MR equals BigInt MR");
// 3) prime counting
const known = { 1e6: 78498, 1e7: 664579, 1e8: 5761455 };
for (const k of Object.keys(known)) { const t = Date.now(); const c = C.countRange(0, +k); ok(c === known[k], `pi(${(+k).toExponential(0)}) = ${c} (expected ${known[k]}) in ${Date.now() - t} ms`); }
const parts = [0, 123456, 5000000, 77777777, 1e8]; let s = 0; for (let i = 0; i < parts.length - 1; i++) s += C.countRange(parts[i], parts[i + 1]);
ok(s === 5761455, "pi(1e8) from 4 split ranges = " + s);
ok(C.countRange(10, 30) === 6, "primes in [10,30) = 6 (11,13,17,19,23,29)");
// 4) factorization
const f = C.factor(600851475143, 5000); ok(JSON.stringify(f.factors) === "[[71,1],[839,1],[1471,1],[6857,1]]", "factor(600851475143) = 71*839*1471*6857");
const g = C.factor(2 ** 40 * 3 ** 5, 5000); ok(JSON.stringify(g.factors) === "[[2,40],[3,5]]", "factor(2^40*3^5)");
process.exit(fail ? 1 : 0);
