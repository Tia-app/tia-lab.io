const NB = require("../sim/nbody/nbody-core.js")();
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const pct = (a, q) => { const b = Array.from(a).sort((u, v) => u - v); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; };

// 1) Kepler two-body: e = 0.5, a = 1, G = M = 1 -> T = 2*pi. Leapfrog with 2000 steps/orbit, 20 orbits.
{
  const s = NB.kepler(0.5, 1, 1, 1e-3); const M = 1.001, T = 2 * Math.PI * Math.sqrt(1 / M), steps = 2000, dt = T / steps;
  const E0 = s.kinetic() + s.potential(); let rmin = 1e9, rmax = 0, Emin = 0, Emax = 0;
  const r = () => Math.hypot(s.x[1] - s.x[0], s.y[1] - s.y[0], s.z[1] - s.z[0]);
  for (let k = 0; k < 20 * steps; k++) { s.step(dt); const rr = r(); if (rr < rmin) rmin = rr; if (rr > rmax) rmax = rr;
    if (k % 50 === 0) { const e = (s.kinetic() + s.potential() - E0) / Math.abs(E0); Emin = Math.min(Emin, e); Emax = Math.max(Emax, e); } }
  console.log(`kepler: rmin=${rmin.toFixed(5)} (exact 0.5) rmax=${rmax.toFixed(5)} (exact 1.5) dE/E in [${Emin.toExponential(2)}, ${Emax.toExponential(2)}]`);
  ok(Math.abs(rmin - 0.5) < 2e-3 && Math.abs(rmax - 1.5) < 2e-3, "Kepler e=0.5: pericentre/apocentre match analytic a(1-e), a(1+e) to <0.2% after 20 orbits");
  ok(Math.max(Math.abs(Emin), Math.abs(Emax)) < 1e-4, "Kepler: leapfrog energy error stays < 1e-4 over 20 orbits");
  // after an integer number of periods the relative vector returns to start
  const s2 = NB.kepler(0.5, 1, 1, 1e-3); for (let k = 0; k < 10 * steps; k++) s2.step(dt);
  const dx = s2.x[1] - s2.x[0], dy = s2.y[1] - s2.y[0];
  ok(Math.hypot(dx - 0.5, dy) < 5e-3, `after 10 analytic periods the bodies are back at pericentre (offset ${Math.hypot(dx - 0.5, dy).toExponential(2)})`);
}
// 2) Tree accuracy vs direct sum, Plummer N=1500
{
  const N = 1500, s = NB.plummer(N, 7, 1, 1); const dx = new Float64Array(N), dy = new Float64Array(N), dz = new Float64Array(N); s.accelDirect(dx, dy, dz);
  const errFor = th => { s.theta = th; s.accelerations(); const e = new Float64Array(N); for (let i = 0; i < N; i++) { const a = Math.hypot(dx[i], dy[i], dz[i]); e[i] = Math.hypot(s.ax[i] - dx[i], s.ay[i] - dy[i], s.az[i] - dz[i]) / a; } return e; };
  const e0 = errFor(0); ok(pct(e0, 1) < 1e-9, "theta=0: tree acceleration equals direct sum (max rel. error " + pct(e0, 1).toExponential(1) + ")");
  for (const th of [0.5, 0.7, 1.0]) { const e = errFor(th); console.log(`theta=${th}: median ${(pct(e, .5) * 100).toFixed(3)}%  99th ${(pct(e, .99) * 100).toFixed(2)}%  interactions/body ${(s.interactions / N).toFixed(0)}`); s.interactions = 0; }
  const e5 = errFor(0.5); ok(pct(e5, .5) < 0.01 && pct(e5, .99) < 0.05, "theta=0.5: median error < 1% and 99th percentile < 5%");
}
// 3) Plummer virial equilibrium and conservation over time
{
  const N = 1000, s = NB.plummer(N, 3, 1, 1); s.theta = 0.5;
  const K = s.kinetic(), W = s.potential(); console.log(`plummer: 2K/|W| = ${(2 * K / Math.abs(W)).toFixed(3)}  (E = ${(K + W).toFixed(4)}, analytic -3pi/64 = ${(-3 * Math.PI / 64).toFixed(4)})`);
  ok(Math.abs(2 * K / Math.abs(W) - 1) < 0.08, "Plummer sphere starts in virial equilibrium (2K/|W| within 8% of 1)");
  ok(Math.abs((K + W) - (-3 * Math.PI / 64)) / (3 * Math.PI / 64) < 0.1, "Plummer total energy within 10% of the analytic -3*pi/64 (finite-N and softening)");
  const E0 = K + W, L0 = s.angularMomentum(), p0 = s.momentum(); const dt = 0.01;
  for (let k = 0; k < 300; k++) s.step(dt);
  const E1 = s.kinetic() + s.potential(), p1 = s.momentum(), L1 = s.angularMomentum();
  const dE = Math.abs((E1 - E0) / E0), dp = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), dL = Math.hypot(L1[0] - L0[0], L1[1] - L0[1], L1[2] - L0[2]);
  console.log(`plummer t=3: dE/E=${dE.toExponential(2)} |dP|=${dp.toExponential(2)} |dL|=${dL.toExponential(2)} (|L0|=${Math.hypot(...L0).toExponential(2)})`);
  ok(dE < 0.01, "Plummer (theta 0.5, 300 steps): energy drift < 1%");
  ok(dp < 5e-3, "Plummer: total momentum change < 5e-3 (tree forces are not exactly symmetric)");
}
// 4) Solar system: Earth year and energy over 200 years
{
  const s = NB.solar(0, 3); s.theta = 0; const dt = 0.002;
  // find Earth angle
  const ang = () => Math.atan2(s.y[3] - s.y[0], s.x[3] - s.x[0]); let prev = ang(), turned = 0, tEnd = 0, t0 = s.t, laps = 0, first = null;
  const E0 = s.kinetic() + s.potential();
  for (let k = 0; k < 100000; k++) { s.step(dt); const a = ang(); let d = a - prev; if (d < -Math.PI) d += 2 * Math.PI; if (d > Math.PI) d -= 2 * Math.PI; turned += d; prev = a; if (turned >= 2 * Math.PI * (laps + 1)) { laps++; if (first === null) first = s.t; } }
  const per = s.t / (turned / (2 * Math.PI)); const E1 = s.kinetic() + s.potential();
  console.log(`solar: Earth turned ${(turned / (2 * Math.PI)).toFixed(3)} revolutions in ${s.t.toFixed(1)} yr -> period ${per.toFixed(4)} yr; dE/E=${((E1 - E0) / Math.abs(E0)).toExponential(2)}`);
  ok(Math.abs(per - 1) < 0.01, "Earth period is 1.000 yr within 1% (circular-orbit start)");
  ok(Math.abs((E1 - E0) / E0) < 1e-5, "Solar system (9 bodies, direct tree theta=0): energy drift < 1e-5 over 200 yr");
}
// 5) Presets build with the requested size, no NaN, tree handles coincident points
{
  for (const [p, n] of [["galaxies", 3200], ["plummer", 3000], ["solar", 2009]]) { const s = NB.make(p, n); s.step(p === "solar" ? 0.002 : 0.01); let nan = 0; for (let i = 0; i < s.N; i++) if (!isFinite(s.x[i] + s.vx[i])) nan++; ok(nan === 0 && s.N >= n - 2, `${p}: N=${s.N}, one step ok, no NaN`); }
  const s = new NB.System(50); for (let i = 0; i < 50; i++) { s.x[i] = i < 25 ? 1 : 2; s.m[i] = 1; } s.eps = 0.1; s.accelerations(); let fin = true; for (let i = 0; i < 50; i++) if (!isFinite(s.ax[i])) fin = false; ok(fin, "coincident bodies do not break the tree");
}
// 6) speed
{
  const s = NB.make("galaxies", 3200); s.theta = 0.7; const t0 = Date.now(); for (let k = 0; k < 40; k++) s.step(0.005); const ms = (Date.now() - t0) / 40;
  console.log(`speed: ${s.N} bodies, theta=0.7 -> ${ms.toFixed(1)} ms/step on one core (Node)`); ok(ms < 60, "3200-body step under 60 ms");
}
process.exit(fail ? 1 : 0);
