const SC = require("../sim/schrodinger/schro-core.js")();
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const run = (s, steps) => { const t0 = Date.now(); s.step(steps); return Date.now() - t0; };

// 0) lattice transmission sanity: no barrier -> T = 1; very thick barrier -> ~0; thin low barrier ~ continuum formula
{
  ok(Math.abs(SC.transmission(0.3, 0, 10) - 1) < 1e-9, "T = 1 without a barrier");
  ok(SC.transmission(0.3, 0.2, 60) < 1e-3, "thick high barrier: T < 1e-3");
  const k = 0.3, V0 = 0.08, w = 10, E = k * k / 2, kap = Math.sqrt(2 * (V0 - E)), Tc = 1 / (1 + V0 * V0 * Math.sinh(kap * w) ** 2 / (4 * E * (V0 - E)));
  console.log(`transfer matrix T(k=0.3,V0=0.08,w=10) = ${SC.transmission(k, V0, w).toFixed(4)}; continuum formula ${Tc.toFixed(4)}`);
  ok(Math.abs(SC.transmission(k, V0, w) - Tc) / Tc < 0.15, "lattice T close to the continuum rectangular-barrier formula (within 15%)");
}
// 1) norm conservation (Visscher P), barrier scene, reflecting edges
{
  const s = new SC.Sim(256, 0.1); s.barrier(160, 6, 0.1); s.packet(100, 128, 12, 12, 0.35, 0);
  s.step(1); const P0 = s.norm(); let worst = 0;
  const ms = run(s, 4000) + 0; worst = Math.abs(s.norm() - P0) / P0;
  console.log(`norm: P0=${P0.toFixed(12)} after 4000 steps drift=${worst.toExponential(2)}  (${(ms / 4000).toFixed(2)} ms/step at 256x256)`);
  ok(worst < 1e-9, "probability (Visscher norm) conserved to <1e-9 over 4000 steps");
}
// 2) free-packet spreading sigma(t) = sigma0 sqrt(1 + (t/(2 sigma0^2))^2)
{
  const N = 384, s = new SC.Sim(N, 0.1), s0 = 10; s.packet(N / 2, N / 2, s0, s0, 0, 0); s.step(1);
  run(s, 3000 - 1); const m = s.moments(), th = s0 * Math.sqrt(1 + (s.t / (2 * s0 * s0)) ** 2);
  console.log(`spreading: t=${s.t.toFixed(1)} sigma_x=${m.sx.toFixed(3)} theory ${th.toFixed(3)}  sigma_y=${m.sy.toFixed(3)}`);
  ok(Math.abs(m.sx - th) / th < 0.01 && Math.abs(m.sy - th) / th < 0.01, "free Gaussian packet width follows the analytic spreading law within 1%");
}
// 3) group velocity
{
  const N = 384, s = new SC.Sim(N, 0.1), k0 = 0.3; s.packet(80, N / 2, 14, 40, k0, 0); s.step(1); const x0 = s.moments().x; run(s, 2000 - 1);
  const m = s.moments(), vlat = Math.sin(k0), disp = m.x - x0, tt = s.t;
  console.log(`group velocity: moved ${disp.toFixed(2)} in t=${tt.toFixed(1)} -> v=${(disp / tt).toFixed(4)}; lattice sin(k)=${vlat.toFixed(4)}, continuum k=${k0}`);
  ok(Math.abs(disp / tt - vlat) / vlat < 0.015, "packet speed equals the lattice group velocity sin(k) within 1.5% (continuum k is " + (100 * (k0 - vlat) / k0).toFixed(1) + "% faster)");
}
// 4) harmonic oscillator (Ehrenfest): <x>(t) = x0 cos(omega t) around the centre
{
  const N = 256, om = 0.012, s = new SC.Sim(N, 0.1), c = N / 2, x0 = 14; s.harmonic(c, c, om); s.packet(c + x0, c, 1 / Math.sqrt(2 * om), 1 / Math.sqrt(2 * om), 0, 0); s.step(1);
  let worst = 0; const T = 2 * Math.PI / om, steps = Math.round(T / 0.1);
  for (let q = 1; q <= 8; q++) { const target = Math.round(steps * q / 8); const have = Math.round(s.t / 0.1); run(s, target - have); const x = s.moments().x - c, th = x0 * Math.cos(om * s.t); worst = Math.max(worst, Math.abs(x - th)); }
  console.log(`oscillator: max |<x> - x0 cos(wt)| over one period = ${worst.toFixed(3)} cells (amplitude ${x0})`);
  ok(worst / x0 < 0.03, "harmonic well: <x>(t) follows the classical oscillation within 3% of the amplitude");
}
// 5) tunnelling probability vs lattice transfer-matrix theory
{
  const N = 512, s = new SC.Sim(N, 0.1), k0 = 0.3, sx = 20, V0 = 0.08, w = 10, bx = 256; s.barrier(bx, w, V0); s.packet(130, N / 2, sx, 28, k0, 0); s.step(1);
  const E = 1 - Math.cos(k0); console.log(`tunnelling setup: E=${E.toFixed(4)} < V0=${V0}`);
  const T = SC.transmissionAvg(k0, sx, V0, w); const ms = run(s, 6200); const tot = s.norm(), R = s.probBox(bx + w + 2, N - 1, 0, N), L = s.probBox(1, bx - 2, 0, N);
  console.log(`tunnelling: t=${s.t.toFixed(0)}  P_right=${(R / tot).toFixed(4)}  P_left=${(L / tot).toFixed(4)}  theory <T>=${T.toFixed(4)}  (${(ms / 6200).toFixed(2)} ms/step at 512^2)`);
  ok(Math.abs(R / tot - T) < 0.03, `transmitted probability ${(R / tot).toFixed(3)} equals lattice-theory packet-averaged T ${T.toFixed(3)} within 0.03`);
  const mid = 1 - R / tot - L / tot; ok(mid >= -1e-9 && mid < 0.03, "probability left near the barrier (tails of the reflected packet) is only " + (100 * mid).toFixed(2) + "%");
  ok(Math.abs(tot - 1) < 1e-8, "total probability still 1 (" + tot.toFixed(10) + ")");
}
// 6) absorbing edges remove the packet
{
  const N = 256, s = new SC.Sim(N, 0.1); s.absorb = true; s.buildDamp(); s.packet(100, 128, 12, 12, 0.5, 0); s.step(1); run(s, 6000);
  console.log(`absorbing edges: remaining probability ${(s.norm() * 100).toFixed(3)}%`); ok(s.norm() < 0.02, "complex absorbing layer removes >98% of an outgoing packet");
}
process.exit(fail ? 1 : 0);
