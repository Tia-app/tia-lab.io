const WC = require("../sim/wave2d/wave-core.js")();
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const N = 512, c = Math.sqrt(WC.C2_BASE);

// 1) pulse speed: ring radius = c t
{
  const w = new WC.Wave(N, N); w.spongeOn = true; w.buildDamping(); w.gaussian(N / 2, N / 2, 4, 1);
  w.step(200); const row = (N / 2) * N, u = w.u1; let best = 0, bx = 0;
  for (let j = N / 2 + 20; j < N - 30; j++) if (Math.abs(u[row + j]) > best) { best = Math.abs(u[row + j]); bx = j; }
  const r = bx - N / 2; console.log(`pulse: ring radius after 200 steps = ${r} cells, c*t = ${c * 200}`);
  ok(Math.abs(r - c * 200) < 2.5, "Gaussian pulse expands at c = 0.5 cells/step (radius within 2.5 cells of c*t)");
}
// 2) wavelength of a point source
for (const lam of [12, 16, 24]) {
  const w = new WC.Wave(N, N); w.clearSources(); w.addSource({ kind: "point", x: N / 2, y: N / 2, amp: 0.1, lambda: lam }); w.step(Math.ceil(260 / c));
  const row = (N / 2) * N, u = w.u1, z = [];
  for (let j = N / 2 + 40; j < N / 2 + 150; j++) if (u[row + j] * u[row + j + 1] < 0) z.push(j + u[row + j] / (u[row + j] - u[row + j + 1]));
  const sp = []; for (let i = 1; i < z.length; i++) sp.push(z[i] - z[i - 1]); const meas = 2 * sp.reduce((a, b) => a + b, 0) / sp.length;
  console.log(`wavelength: set ${lam}, measured ${meas.toFixed(3)}`);
  ok(Math.abs(meas - lam) / lam < 0.03, `point source lambda=${lam}: measured wavelength within 3% (${meas.toFixed(2)})`);
}
// 3) two-source interference maxima vs geometry |r1-r2| = m*lambda
{
  const lam = 12, d = 48, L = 150, w = new WC.Wave(N, N); w.twoSourceScene(d, lam, 0.1); w.avgAlpha = 0.01; w.step(2400);
  const x = Math.round(N * 0.2 + L), y1 = N / 2 - d / 2, y2 = N / 2 + d / 2, prof = [];
  for (let y = 40; y < N - 40; y++) prof.push([y, w.avg[y * N + x]]);
  const peaks = []; for (let i = 2; i < prof.length - 2; i++) { const v = prof[i][1]; if (v > prof[i - 1][1] && v >= prof[i + 1][1] && v > prof[i - 2][1] && v >= prof[i + 2][1] && v > 0.2 * Math.max(...prof.map(p => p[1]))) peaks.push(prof[i][0]); }
  const delta = y => Math.hypot(L, y - y1) - Math.hypot(L, y - y2);
  const theory = []; for (let m = -3; m <= 3; m++) { let lo = N / 2 - 150, hi = N / 2 + 150; /* delta(y) = r1 - r2 grows with y; solve delta(y) = m*lambda */ for (let it = 0; it < 60; it++) { const mid = (lo + hi) / 2; if (delta(mid) < m * lam) lo = mid; else hi = mid; } theory.push((lo + hi) / 2); }
  const inside = theory.filter(t => t > 150 && t < 362); /* مرتبه‌های 0 تا ±2؛ مرتبه‌های بیرونی زیر آستانهٔ تشخیص قله‌اند */
  const errs = inside.map(t => Math.min(...peaks.map(p => Math.abs(p - t))));
  console.log("interference peaks (cells):", peaks.join(","), " theory:", inside.map(t => t.toFixed(1)).join(","), " errors:", errs.map(e => e.toFixed(1)).join(","));
  ok(inside.length === 5 && errs.every(e => e <= 3), `two-source maxima match |r1-r2|=m*lambda for ${inside.length} orders within 3 cells (max error ${Math.max(...errs).toFixed(1)})`);
}
// 4) energy conservation in a closed box
{
  const w = new WC.Wave(N, N); w.boxScene(); w.step(5); const E0 = w.energy(); let worst = 0;
  for (let k = 0; k < 12; k++) { w.step(500); worst = Math.max(worst, Math.abs(w.energy() - E0) / E0); }
  console.log(`box: E0=${E0.toExponential(3)}, worst relative drift over 6000 steps = ${worst.toExponential(2)}`);
  ok(worst < 1e-4, "closed box, no damping: discrete energy conserved to <1e-4 over 6000 steps");
}
// 5) sponge absorbs
{
  const w = new WC.Wave(N, N); w.pointScene(16, 0); w.clearSources(); w.gaussian(N / 2, N / 2, 5, 1); w.step(10); const E0 = w.energy(); w.step(1100); const E1 = w.energy();
  console.log(`sponge: energy left = ${(100 * E1 / E0).toFixed(3)}% after the pulse reached the edges`);
  ok(E1 / E0 < 0.01, "absorbing layer removes >99% of a pulse's energy (reflection < 1%)");
}
// 6) refraction: wave vector measured inside the beam (ky is conserved, |k| scales with n)
{
  const n = 1.5, th1 = 30, lam = 14, w = new WC.Wave(N, N); w.refractionScene(n, th1, lam, 0.1); w.step(2200);
  const u = w.u1, tan = Math.tan(th1 * Math.PI / 180), xs = Math.round(N * 0.1);
  const rise = (get, a, b) => { const z = []; for (let i = a; i < b; i++) { const p = get(i), q = get(i + 1); if (p * q < 0 && p < q) z.push(i + p / (p - q)); } return z; };
  const meanSp = z => { const d = []; for (let i = 1; i < z.length; i++) d.push(z[i] - z[i - 1]); return d.reduce((a, b) => a + b, 0) / d.length; };
  const ky = x => { const lo = Math.round(2 + (x - xs) * tan + 45), hi = N - 60; const z = rise(y => u[y * N + x], lo, hi); return { sp: meanSp(z), n: z.length, lo, hi }; };
  const row = 400, kx = (a, b) => { const z = rise(xx => u[row * N + xx], a, b); return { sp: meanSp(z), n: z.length }; };
  const A = ky(Math.round(N * 0.30)), B = ky(Math.round(N * 0.78)), Kx1 = kx(100, 240), Kx2 = kx(290, 440);
  const k1 = Math.hypot(2 * Math.PI / A.sp, 2 * Math.PI / Kx1.sp), k2 = Math.hypot(2 * Math.PI / B.sp, 2 * Math.PI / Kx2.sp);
  const lam1 = 2 * Math.PI / k1, lam2 = 2 * Math.PI / k2, nEff = lam1 / lam2;
  const th1m = Math.atan2(2 * Math.PI / A.sp, 2 * Math.PI / Kx1.sp) * 180 / Math.PI, th2m = Math.atan2(2 * Math.PI / B.sp, 2 * Math.PI / Kx2.sp) * 180 / Math.PI, th2t = Math.asin(Math.sin(th1 * Math.PI / 180) / n) * 180 / Math.PI;
  console.log(`refraction: crests along y ${A.sp.toFixed(2)} (${A.n}) vs ${B.sp.toFixed(2)} (${B.n}); lambda1=${lam1.toFixed(2)} lambda2=${lam2.toFixed(2)} n_eff=${nEff.toFixed(3)}; theta1=${th1m.toFixed(1)} theta2=${th2m.toFixed(1)} (Snell predicts ${th2t.toFixed(1)})`);
  ok(Math.abs(A.sp - B.sp) / A.sp < 0.03, "wave number along the interface is the same on both sides (spacing " + A.sp.toFixed(2) + " vs " + B.sp.toFixed(2) + ")");
  ok(Math.abs(nEff - n) / n < 0.03, `wavelength shrinks by n: n_eff = ${nEff.toFixed(3)} (set 1.5) within 3%`);
  ok(Math.abs(th1m - th1) < 1.5 && Math.abs(th2m - th2t) < 1.5, `measured angles ${th1m.toFixed(1)} -> ${th2m.toFixed(1)} deg match Snell (${th1} -> ${th2t.toFixed(1)}) within 1.5 deg`);
}
// 7) speed
{
  const w = new WC.Wave(N, N); w.pointScene(16, 0.1); const t0 = Date.now(); w.step(200); const ms = Date.now() - t0;
  console.log(`speed: ${N}x${N}, ${(N * N * 200 / (ms / 1000) / 1e6).toFixed(0)} M cell-updates/s on one core (${(ms / 200).toFixed(2)} ms/step)`);
  ok(ms / 200 < 8, "512x512 step under 8 ms");
}
process.exit(fail ? 1 : 0);
