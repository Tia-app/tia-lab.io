#!/usr/bin/env node
/* بررسی مستقل بانک سؤال: هر الگو با فرمول جداگانه سنجیده می‌شود،
   همهٔ ۱٬۰۰۰٬۰۰۰ پرسش برای یکتایی و ساختار درست بررسی می‌شوند. */
"use strict";
require("../assets/question-bank.js");
const B = globalThis.TiaQuestionBank;
const errs = [];
const ok = (cond, msg) => { if (!cond) errs.push(msg); };

const fa = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "٬").replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const answers = {
  /* ریاضیات */
  0: v => 100 + v % 900 + (100 + Math.floor(v / 900) % 900),
  1: v => (500 + v % 1500) - (10 + Math.floor(v / 1500) % 490),
  2: v => (11 + v % 1000) * (11 + Math.floor(v / 1000) % 1000),
  3: v => 2 + v % 500,
  4: v => { const p = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75][v % 10]; return 20 * (1 + Math.floor(v / 10) % 5000) * p / 100; },
  5: v => (3 * (1 + v % 100) + 3 * (1 + Math.floor(v / 100) % 100) + 3 * (1 + Math.floor(v / 10000) % 5)) / 3,
  6: v => (2 + v % 500) * (2 + Math.floor(v / 500) % 100),
  7: v => 2 * ((2 + v % 500) + (2 + Math.floor(v / 500) % 100)),
  8: v => { const a1 = 1 + v % 50, d = 1 + Math.floor(v / 50) % 20; return a1 + (5 + Math.floor(v / 1000) % 50 - 1) * d; },
  9: v => { const a = 2 + v % 500, b = 2 + Math.floor(v / 500) % 100; let x = a, y = b; while (y) { const t = x % y; x = y; y = t; } return x; },
  10: v => { const a = 2 + v % 500, b = 2 + Math.floor(v / 500) % 100; let x = a, y = b; while (y) { const t = x % y; x = y; y = t; } return a * b / x; },
  /* فیزیک */
  11: v => 1 + Math.floor(v / 1000) % 50,
  12: v => (2 + v % 1000) * (2 + Math.floor(v / 1000) % 50),
  13: v => 2 + Math.floor(v / 1000) % 50,
  14: v => 2 + Math.floor(v / 500) % 100,
  15: v => (2 + v % 500) * (2 + Math.floor(v / 500) % 100),
  16: v => { const m = 2 * (1 + v % 500), s = 2 + Math.floor(v / 500) % 100; return m * s * s / 2; },
  /* علم داده */
  17: v => 1000 + Math.floor(v / 500) % 100,
  /* ریاضیات و فناوری */
  18: v => (1 + v % 50000) * 1000,
  19: v => (1 + v % 50000) * 1024
};

ok(B.size === 1000000, "اندازهٔ بانک ۱٬۰۰۰٬۰۰۰ نیست");
ok(B.curated + B.templates * 0 > 0, "شمار پرسش‌های ثابت صفر است");
ok(B.count({}) === B.size, "count({}) با اندازهٔ بانک یکی نیست");

/* هر الگو: ۵۰۰ نمونهٔ پراکنده + مرزها با فرمول مستقل */
const lastV = t => Math.floor((B.size - B.curated - t - 1) / B.templates);
for (let t = 0; t < B.templates; t++) {
  const top = lastV(t);
  for (let k = 0; k < 500; k++) {
    const v = k < 3 ? k : Math.min(top, Math.floor(k * top / 497));
    const q = B.get(B.idFor(t, v));
    const expect = fa(answers[t](v));
    if (!q || q.a[q.k] !== expect) errs.push(`الگوی ${t}، v=${v}: پاسخ ${q && q.a[q.k]} ولی انتظار ${expect}`);
    if (q && new Set(q.a).size !== 4) errs.push(`الگوی ${t}، v=${v}: گزینه تکراری`);
    if (q && (!q.q || !q.e || !q.c || !q.d)) errs.push(`الگوی ${t}، v=${v}: فیلد ناقص`);
    if (q && q.type !== "محاسباتی") errs.push(`الگوی ${t}: نوع اشتباه`);
  }
}

/* همهٔ ۱٬۰۰۰٬۰۰۰ پرسش: ساختار، یکتایی متن، شناسهٔ ثابت */
const texts = new Set();
const ids = new Set();
for (let i = 0; i < B.size; i++) {
  const q = B.get(i);
  if (!q || typeof q.q !== "string" || !q.q) { errs.push("پرسش نامعتبر در شناسهٔ " + i); break; }
  if (!Array.isArray(q.a) || q.a.length !== 4 || new Set(q.a).size !== 4) { errs.push("گزینه‌های نامعتبر در شناسهٔ " + i); break; }
  if (!(Number.isInteger(q.k) && q.k >= 0 && q.k < 4)) { errs.push("پاسخ نامعتبر در شناسهٔ " + i); break; }
  if (!q.c || ![1, 2, 3].includes(q.d) || !q.e || !q.type) { errs.push("فرادادهٔ ناقص در شناسهٔ " + i); break; }
  if (q.id !== i) { errs.push("شناسهٔ ناپایدار در " + i); break; }
  texts.add(q.q);
  ids.add(q.id);
}
ok(texts.size === B.size, `پرسش یکتا ${texts.size} به‌جای ${B.size}`);
ok(ids.size === B.size, "شناسه‌ها یکتا نیستند");
ok(JSON.stringify(B.get(424242)) === JSON.stringify(B.get(424242)), "پرسش با شمارهٔ یکسان تغییر می‌کند");

/* فیلترها و انتخاب متعادل */
const chem = B.draw(10, { c: "شیمی" });
ok(chem.length === 10, "فیلتر شیمی ۱۰ پرسش نداد");
ok(chem.every(q => q.c === "شیمی" && q.type === "مفهومی"), "فیلتر شیمی درست نیست");
const hard = B.draw(10, { d: 3 });
ok(hard.length === 10 && hard.every(q => q.d === 3), "فیلتر سطح سخت درست نیست");
const mixed = B.draw(10);
ok(mixed.length === 10 && new Set(mixed.map(q => q.id)).size === 10, "انتخاب ۱۰ پرسش یکتا نبود");
ok(new Set(mixed.map(q => q.c)).size >= 4, "تنوع موضوع در انتخاب کم است");
const counts = {};
mixed.forEach(q => { counts[q.type] = (counts[q.type] || 0) + 1; });
ok((counts["مفهومی"] || 0) >= 3, "پرسش مفهومی در آزمون کم است");
ok(B.count({ c: "ریاضیات", d: 1 }) >= 10, "شمار فیلتر ریاضیات آسان کم است");

/* بازه‌های واقع‌گرایانه */
const kmQ = B.get(B.idFor(18, lastV(18)));
ok(kmQ.a[kmQ.k] === fa((1 + lastV(18) % 50000) * 1000), "بیشینهٔ کیلومتر تا متر درست نیست");
const kbQ = B.get(B.idFor(19, lastV(19)));
ok(kbQ.a[kbQ.k] === fa((1 + lastV(19) % 50000) * 1024), "بیشینهٔ کیلوبایت به بایت درست نیست");
const speedQ = B.get(B.idFor(11, lastV(11)));
ok(!/,/.test(speedQ.a[speedQ.k]) && +speedQ.a[speedQ.k].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)) > 0, "پاسخ زمان سفر عدد مثبت نیست");

if (errs.length) {
  console.log("FAILED: " + errs.length + " issue(s)");
  errs.slice(0, 30).forEach(e => console.log(" - " + e));
  process.exit(1);
}
console.log(`PASS: ${B.size} questions (${B.curated} curated + ${B.size - B.curated} generated), ` +
  `${B.templates} templates checked with independent formulas, all texts unique, filters and balanced draw work.`);
