/* آزمون موتور آزمون تطبیقی با دانش‌آموز شبیه‌سازی‌شده (منطق خالص، بدون مرورگر) */
require("../assets/question-bank.js"); const E = require("../assets/exam-engine.js"); const B = globalThis.TiaQuestionBank;
let fail = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const DAY = 86400000;
// 1) Elo: دانش‌آموز قوی بالاتر از ضعیف و p(درست) به‌درستی
function student(skillByCat, seed, rounds) {
  const rnd = mulberry(seed), st = E.empty(); let t = 0;
  for (let i = 0; i < rounds; i++) {
    const qs = E.adaptive(st, 10, {}, { rand: rnd, now: t });
    qs.forEach(q => { const p = E.expected(skillByCat[q.c] ?? 1000, q.d); E.record(st, q, rnd() < p, t); });
    t += DAY * 0.5;
  }
  return st;
}
const cats = B.categories, flat = v => Object.fromEntries(cats.map(c => [c, v]));
const strong = student(flat(1400), 1, 60), weak = student(flat(800), 2, 60);
const avg = st => cats.reduce((s, c) => s + (st.th[c] ? st.th[c].r : 1000), 0) / cats.length;
console.log("avg strong", avg(strong).toFixed(0), "avg weak", avg(weak).toFixed(0));
ok(avg(strong) > avg(weak) + 200, "strong student rated far above weak student");
ok(avg(strong) > 1150 && avg(weak) < 950, "ratings move toward true skill");
// 2) موضوع ضعیف بیشتر پرسیده می‌شود
const mixed = flat(1200); mixed[cats[0]] = 750;
const realRandom = Math.random; Math.random = mulberry(77); const st2 = student(mixed, 3, 12), rnd = mulberry(9); let cnt = {}, tot = 0;
for (let i = 0; i < 60; i++) E.adaptive(st2, 10, {}, { rand: rnd, now: 0, review: false }).forEach(q => { cnt[q.c] = (cnt[q.c] || 0) + 1; tot++; });
Math.random = realRandom; const share = (cnt[cats[0]] || 0) / tot;
console.log("weak topic", cats[0], "share", share.toFixed(3), "uniform", (1 / cats.length).toFixed(3));
ok(share > 1.3 / cats.length, "weak topic is asked more than uniform (" + share.toFixed(3) + ")");
// 3) سطح انتخابی برای توانایی‌های مختلف
const lv = r => { const R = mulberry(5), c = [0, 0, 0, 0]; for (let i = 0; i < 400; i++) c[E.pickLevel(r, R)]++; return c.indexOf(Math.max(...c)); };
ok(lv(800) === 1 && lv(1500) === 3, `low skill gets easy (${lv(800)}), high skill gets hard (${lv(1500)})`);
// 4) لایتنر
const st = E.empty(), q = B.get(100), now0 = 1e12;
E.record(st, q, true, now0); ok(!st.box[q.id], "correct first sight is not enrolled");
E.record(st, q, false, now0); ok(st.box[q.id].b === 1 && st.box[q.id].due === now0 + DAY, "wrong -> box 1, due in 1 day");
ok(E.dueIds(st, now0 + DAY / 2).length === 0 && E.dueIds(st, now0 + DAY).length === 1, "due only after the interval");
E.record(st, q, true, now0 + DAY / 2); ok(st.box[q.id].b === 1, "correct before due does not promote");
E.record(st, q, true, now0 + DAY); ok(st.box[q.id].b === 2 && st.box[q.id].due === now0 + 3 * DAY, "correct when due -> box 2, due +2 days");
let tt = now0 + 3 * DAY; for (let b = 3; b <= 5; b++) { E.record(st, q, true, tt); ok(st.box[q.id].b === b, "promoted to box " + b); tt = st.box[q.id].due; }
E.record(st, q, true, tt); ok(st.box[q.id].b === 5, "box 5 is the cap");
E.record(st, q, false, tt); ok(st.box[q.id].b === 1, "wrong again -> back to box 1");
// 5) تطبیقی شامل پرسش‌های موعددار، بدون تکرار
const s5 = E.empty(); for (let i = 0; i < 8; i++) E.record(s5, B.get(1000 + i * 7), false, now0);
const a5 = E.adaptive(s5, 10, {}, { now: now0 + 2 * DAY }), ids = a5.map(x => x.id);
ok(a5.length === 10 && new Set(ids).size === 10, "adaptive gives 10 unique questions");
ok(ids.filter(id => s5.box[id]).length === 5, "half of the session is due reviews (" + ids.filter(id => s5.box[id]).length + ")");
const f5 = E.adaptive(E.empty(), 10, { c: cats[1], d: 2 }, {}); ok(f5.length === 10 && f5.every(x => x.c === cats[1] && x.d === 2), "filter respected");
// 6) آزمون آزمایشی
const m = E.mock(20, 15, {}); ok(m.questions.length === 20 && m.limitMs === 900000 && new Set(m.questions.map(x => x.id)).size === 20, "mock: 20 unique questions, 15 min");
// 7) پشتیبان
const dump = E.exportJSON(strong), back = E.importJSON(dump);
ok(back.ok && JSON.stringify(back.state.th) === JSON.stringify(E.clean(JSON.parse(dump).data).th) && Object.keys(back.state.box).length === Object.keys(strong.box).length, "export/import round trip");
ok(!E.importJSON("{bad").ok && !E.importJSON('{"app":"x"}').ok, "bad files rejected");
const evil = E.importJSON(JSON.stringify({ app: "tia-lab-exam", version: 1, data: { v: 1, th: { "نامعتبر": { r: 1 }, [cats[0]]: { r: 1e9, n: -5, ok: "x" } }, box: { "-1": { b: 3, due: 0 }, "99999999": { b: 3, due: 0 }, "5": { b: 99, due: "a" } }, hist: [{ kind: 1 }] } }));
ok(evil.ok && !evil.state.th["نامعتبر"] && evil.state.th[cats[0]].r === 2200 && evil.state.th[cats[0]].n === 0 && Object.keys(evil.state.box).join() === "5" && evil.state.box[5].b === 5 && evil.state.hist.length === 0, "malformed import is sanitised");
// 8) ذخیره‌سازی
const mem = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
E.save(strong, mem); ok(JSON.stringify(E.load(mem).th) === JSON.stringify(strong.th), "save/load via storage");
mem.d[E.KEY] = "garbage"; ok(E.load(mem).hist.length === 0, "corrupt storage falls back to empty");
// 9) سؤال‌های بانک شناسه‌ای قابل بازسازی‌اند
ok([5, 400, 123456, 999999].every(i => JSON.stringify(B.get(i)) === JSON.stringify(B.get(i))), "bank ids reproduce identical questions");
console.log(fail ? "FAILED " + fail : "ALL PASS"); process.exit(fail ? 1 : 0);
