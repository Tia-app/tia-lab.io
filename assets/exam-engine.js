/* آزمایشگاه تیا: موتور آزمون تطبیقی.
   توانایی هر موضوع با رتبه‌بندی الو، مرور با جعبه‌های لایتنر، آزمون آزمایشی زمان‌دار، تاریخچه و پشتیبان‌گیری.
   بانک سؤال از TiaQuestionBank خوانده می‌شود (هر پرسش با شناسه‌اش دوباره ساخته می‌شود، پس برای مرور نیازی به ذخیرهٔ متن نیست). */
(function (root) {
  "use strict";
  var KEY = "tia_exam_v1", DAY = 86400000, INTERVALS = [0, 1, 2, 4, 8, 16];
  var DIFF = { 1: 900, 2: 1100, 3: 1300 }, START = 1000, MAXBOX = 2000, MAXHIST = 60;
  var B = root.TiaQuestionBank;

  function empty() { return { v: 1, th: {}, box: {}, hist: [] }; }
  function store(s) {
    if (s) return s;
    try { return root.localStorage; } catch (_) { return null; }
  }
  function load(s) {
    s = store(s);
    try {
      var x = JSON.parse(s.getItem(KEY) || "null");
      return clean(x) || empty();
    } catch (_) { return empty(); }
  }
  function save(st, s) { s = store(s); try { s.setItem(KEY, JSON.stringify(st)); return true; } catch (_) { return false; } }
  function num(x, d) { x = Number(x); return isFinite(x) ? x : d; }
  /* بازبینی ساختار (برای وارد کردن فایل و داده‌های خراب) */
  function clean(x) {
    if (!x || typeof x !== "object" || x.v !== 1) return null;
    var out = empty(), cats = B ? B.categories : null;
    Object.keys(x.th || {}).forEach(function (c) {
      var t = x.th[c];
      if (cats && cats.indexOf(c) < 0 || !t) return;
      out.th[c] = { r: Math.max(200, Math.min(2200, num(t.r, START))), n: Math.max(0, Math.floor(num(t.n, 0))), ok: Math.max(0, Math.floor(num(t.ok, 0))) };
    });
    Object.keys(x.box || {}).slice(0, MAXBOX).forEach(function (id) {
      var b = x.box[id], n = Number(id);
      if (!b || !(n >= 0) || (B && n >= B.size)) return;
      out.box[id] = { b: Math.max(1, Math.min(5, Math.floor(num(b.b, 1)))), due: num(b.due, 0) };
    });
    (Array.isArray(x.hist) ? x.hist : []).slice(-MAXHIST).forEach(function (h) {
      if (!h || typeof h.kind !== "string") return;
      var by = {};
      Object.keys(h.by || {}).forEach(function (c) { var p = h.by[c]; if (Array.isArray(p)) by[c] = [Math.floor(num(p[0], 0)), Math.floor(num(p[1], 0))]; });
      out.hist.push({ t: num(h.t, 0), kind: h.kind.slice(0, 12), n: Math.floor(num(h.n, 0)), ok: Math.floor(num(h.ok, 0)), secs: Math.floor(num(h.secs, 0)), by: by });
    });
    return out;
  }

  function expected(r, d) { return 1 / (1 + Math.pow(10, (DIFF[d] - r) / 400)); }
  function kFor(n) { return Math.max(16, 48 / (1 + n / 8)); }

  /* ثبت یک پاسخ: به‌روزرسانی توانایی و جعبهٔ مرور */
  function record(st, q, ok, now) {
    now = now == null ? Date.now() : now;
    var t = st.th[q.c] || (st.th[q.c] = { r: START, n: 0, ok: 0 });
    t.r += kFor(t.n) * ((ok ? 1 : 0) - expected(t.r, q.d));
    t.n++; if (ok) t.ok++;
    var b = st.box[q.id];
    if (!ok) {
      st.box[q.id] = { b: 1, due: now + INTERVALS[1] * DAY };
    } else if (b && b.due <= now) {
      b.b = Math.min(5, b.b + 1);
      b.due = now + INTERVALS[b.b] * DAY;
    }
    var ids = Object.keys(st.box);
    if (ids.length > MAXBOX) {
      ids.sort(function (a, c) { return st.box[a].due - st.box[c].due; });
      ids.slice(0, ids.length - MAXBOX).forEach(function (id) { delete st.box[id]; });
    }
    return st;
  }

  function dueIds(st, now, filter) {
    now = now == null ? Date.now() : now; filter = filter || {};
    return Object.keys(st.box).filter(function (id) {
      if (st.box[id].due > now) return false;
      if (!filter.c && !filter.d) return true;
      var q = B.get(+id);
      return (!filter.c || q.c === filter.c) && (!filter.d || q.d === filter.d);
    }).sort(function (a, c) { return st.box[a].due - st.box[c].due; }).map(Number);
  }

  /* وزن موضوع: ضعیف‌تر و کم‌تمرین‌تر، بیشتر انتخاب می‌شود */
  function weight(st, c) {
    var t = st.th[c];
    if (!t || t.n < 3) return 2;
    return 1 + Math.max(0, START - t.r) / 120 + (t.n < 10 ? 0.5 : 0);
  }
  /* سطحی که احتمال درست‌زدن را نزدیک ۰٫۷ نگه می‌دارد؛ گاهی یک پله بالاتر یا پایین‌تر برای کاوش */
  function pickLevel(r, rand) {
    var best = 1, bd = 9, d;
    for (d = 1; d <= 3; d++) { var e = Math.abs(expected(r, d) - 0.7); if (e < bd) { bd = e; best = d; } }
    var u = rand();
    if (u < 0.15 && best > 1) best--; else if (u > 0.85 && best < 3) best++;
    return best;
  }
  function wpick(items, ws, rand) {
    var s = 0, i; for (i = 0; i < ws.length; i++) s += ws[i];
    var x = rand() * s;
    for (i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
    return items[items.length - 1];
  }

  /* n پرسش تطبیقی: تا نیمی از آن‌ها پرسش‌های موعددار مرور، بقیه بر اساس توانایی هر موضوع */
  function adaptive(st, n, filter, opt) {
    opt = opt || {}; filter = filter || {};
    var rand = opt.rand || Math.random, now = opt.now, out = [], used = {};
    if (opt.review !== false) {
      dueIds(st, now, filter).slice(0, Math.floor(n / 2)).forEach(function (id) { used[id] = 1; out.push(B.get(id)); });
    }
    var cats = B.categories.filter(function (c) { return !filter.c || filter.c === c; });
    var guard = 0;
    while (out.length < n && guard++ < n * 40) {
      var avail = cats.filter(function (c) { return B.count({ c: c, d: filter.d || 0 }) > 0; });
      if (!avail.length) break;
      var c = wpick(avail, avail.map(function (x) { return weight(st, x); }), rand);
      var r = st.th[c] ? st.th[c].r : START, d = filter.d || pickLevel(r, rand);
      if (!B.count({ c: c, d: d })) d = 0;
      var pool = B.draw(8, { c: c, d: d }).filter(function (q) { return !used[q.id]; });
      if (pool.length) { var pk = pool[Math.floor(rand() * pool.length)]; used[pk.id] = 1; out.push(pk); }
    }
    return out;
  }

  /* آزمون آزمایشی: تعداد ثابت، متعادل میان موضوع‌ها، مهلت مشخص */
  function mock(n, minutes, filter) {
    return { questions: B.draw(n || 20, filter || {}), limitMs: (minutes || 20) * 60000 };
  }

  function stats(st) {
    var rows = B.categories.map(function (c) {
      var t = st.th[c];
      return { c: c, r: t ? Math.round(t.r) : null, n: t ? t.n : 0, acc: t && t.n ? t.ok / t.n : null };
    });
    var weak = rows.filter(function (x) { return x.n >= 3; }).sort(function (a, b) { return a.r - b.r; }).slice(0, 3);
    return { rows: rows, weak: weak, boxes: [1, 2, 3, 4, 5].map(function (b) { return Object.keys(st.box).filter(function (id) { return st.box[id].b === b; }).length; }) };
  }
  function label(r) { return r == null ? "بدون داده" : r < 950 ? "نیازمند تمرین" : r < 1100 ? "در حال پیشرفت" : r < 1250 ? "خوب" : "مسلط"; }

  function addSession(st, s, now) {
    st.hist.push({ t: now == null ? Date.now() : now, kind: s.kind, n: s.n, ok: s.ok, secs: s.secs || 0, by: s.by || {} });
    if (st.hist.length > MAXHIST) st.hist.splice(0, st.hist.length - MAXHIST);
    return st;
  }

  function exportJSON(st) { return JSON.stringify({ app: "tia-lab-exam", version: 1, data: st }, null, 1); }
  function importJSON(text) {
    var x; try { x = JSON.parse(text); } catch (_) { return { ok: false, error: "فایل JSON معتبر نیست." }; }
    if (!x || x.app !== "tia-lab-exam" || x.version !== 1) return { ok: false, error: "این فایل پشتیبان آزمون تیا نیست." };
    var c = clean(x.data); if (!c) return { ok: false, error: "ساختار داده‌ها درست نیست." };
    return { ok: true, state: c };
  }

  root.TiaExam = {
    KEY: KEY, INTERVALS: INTERVALS, load: load, save: save, empty: empty, clean: clean, expected: expected,
    record: record, dueIds: dueIds, adaptive: adaptive, mock: mock, stats: stats, label: label,
    addSession: addSession, exportJSON: exportJSON, importJSON: importJSON, pickLevel: pickLevel
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.TiaExam;
})(typeof globalThis !== "undefined" ? globalThis : this);
