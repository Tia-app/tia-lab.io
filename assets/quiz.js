/* آزمایشگاه تیا: منطق صفحهٔ آزمون. بانک سؤال در assets/question-bank.js است. */
(function () {
  "use strict";
  try { if (localStorage.getItem("tia_theme") === "light") document.documentElement.setAttribute("data-theme", "light"); } catch (_) { }
  var B = window.TiaQuestionBank;
  if (!B) return;

  var $ = function (id) { return document.getElementById(id); };
  var digits = function (n) { return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; }); };
  var grouped = function (n) { return digits(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "٬")); };
  var LEVEL = { 1: "آسان", 2: "متوسط", 3: "سخت" };
  var KEY_STATS = "tia_quiz_stats", KEY_MISTAKES = "tia_quiz_mistakes", KEY_BYCAT = "tia_quiz_by_cat";
  var MAX_MISTAKES = 300, DOWNLOAD_COUNT = 1000;

  var questions = [], index = 0, correct = 0, locked = false, review = [], wrongThis = [], mode = "exam";

  function readJSON(key, fallback) {
    try {
      var x = JSON.parse(localStorage.getItem(key) || "null");
      return x == null ? fallback : x;
    } catch (_) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { }
  }
  function readStats() {
    var x = readJSON(KEY_STATS, {}) || {};
    return { attempts: Number(x.attempts) || 0, best: Number(x.best) || 0, last: Number(x.last) || 0 };
  }
  function readMistakes() {
    var list = readJSON(KEY_MISTAKES, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (q) {
      return q && typeof q.q === "string" && Array.isArray(q.a) && q.a.length === 4 && q.k >= 0 && q.k < 4;
    });
  }
  function saveMistakes(list) { writeJSON(KEY_MISTAKES, list.slice(0, MAX_MISTAKES)); }
  function removeMistake(id) {
    saveMistakes(readMistakes().filter(function (q) { return q.id !== id; }));
  }
  function mergeMistakes(list) {
    var old = readMistakes(), ids = { }, out = [];
    list.concat(old).forEach(function (q) {
      if (!q || ids[q.id]) return;
      ids[q.id] = 1;
      out.push(q);
    });
    saveMistakes(out);
  }
  function snapshot(q) {
    return { id: q.id, c: q.c, d: q.d, type: q.type, q: q.q, a: q.a.slice(), k: q.k, e: q.e };
  }

  function currentFilter() {
    return { c: $("fcat").value || "", d: +$("flevel").value || 0 };
  }
  function filterLabel() {
    var f = currentFilter();
    return (f.c || "همهٔ موضوع‌ها") + " · " + (f.d ? LEVEL[f.d] : "همهٔ سطح‌ها");
  }

  function paintStats() {
    var s = readStats();
    $("attempts").textContent = digits(s.attempts);
    $("best").textContent = digits(s.best) + "٪";
    $("last").textContent = s.attempts ? digits(s.last) + "٪" : "—";
  }
  function paintFilters() {
    var n = B.count(currentFilter());
    $("fcount").textContent = grouped(n) + " پرسش با این فیلتر آماده است.";
    $("start").disabled = !n;
  }
  function paintPractice() {
    var n = readMistakes().length;
    [$("practice"), $("practice2")].forEach(function (b) {
      if (!b) return;
      b.disabled = !n;
      b.textContent = n ? "تمرین اشتباه‌ها (" + digits(n) + ")" : "تمرین اشتباه‌ها";
    });
  }
  function paintCats() {
    var data = readJSON(KEY_BYCAT, {}) || {}, box = $("catRows");
    box.textContent = "";
    var names = B.categories.filter(function (c) { return data[c] && data[c].total > 0; });
    if (!names.length) {
      var empty = document.createElement("p");
      empty.className = "hint";
      empty.textContent = "هنوز آماری ثبت نشده است. یک آزمون بده.";
      box.appendChild(empty);
      return;
    }
    names.forEach(function (c) {
      var d = data[c], pct = Math.round(d.ok / d.total * 100);
      var row = document.createElement("div");
      row.className = "catrow";
      var name = document.createElement("span");
      name.textContent = c;
      var val = document.createElement("b");
      val.textContent = digits(d.ok) + " از " + digits(d.total) + " · " + digits(pct) + "٪";
      row.append(name, val);
      box.appendChild(row);
    });
  }
  function addByCat() {
    var data = readJSON(KEY_BYCAT, {}) || {};
    review.forEach(function (r) {
      var d = data[r.c] || (data[r.c] = { ok: 0, total: 0 });
      d.total++;
      if (r.ok) d.ok++;
    });
    writeJSON(KEY_BYCAT, data);
  }

  function shuffle(list) {
    var b = list.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), tmp = b[i];
      b[i] = b[j]; b[j] = tmp;
    }
    return b;
  }

  function start(kind) {
    var list;
    if (kind === "practice") {
      var saved = readMistakes();
      if (!saved.length) return;
      list = shuffle(saved).slice(0, 10);
    } else {
      list = B.draw(10, currentFilter());
      if (!list.length) {
        $("fcount").textContent = "برای این فیلتر پرسشی نیست. فیلتر دیگری را امتحان کن.";
        return;
      }
    }
    mode = kind === "practice" ? "practice" : "exam";
    questions = list;
    index = 0;
    correct = 0;
    locked = false;
    review = [];
    wrongThis = [];
    $("intro").style.display = "none";
    $("result").classList.remove("active");
    $("quiz").classList.add("active");
    render();
  }

  function render() {
    var q = questions[index];
    locked = false;
    $("counter").textContent = "پرسش " + digits(index + 1) + " از " + digits(questions.length);
    $("category").textContent = q.c + " · " + LEVEL[q.d] + " · " + q.type;
    $("progress").style.width = (index / questions.length * 100) + "%";
    $("question").textContent = q.q;
    $("explain").textContent = "";
    $("next").style.display = "none";
    $("next").textContent = index === questions.length - 1 ? "دیدن نتیجه" : "پرسش بعدی ←";
    $("answers").textContent = "";
    q.a.forEach(function (v, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "answer";
      b.textContent = digits(i + 1) + " . " + v;
      b.addEventListener("click", function () { choose(i); });
      $("answers").appendChild(b);
    });
    try { $("quiz").focus({ preventScroll: true }); } catch (_) { }
  }

  function choose(choice) {
    if (locked) return;
    locked = true;
    var q = questions[index], ok = choice === q.k;
    if (ok) correct++;
    review.push({ id: q.id, c: q.c, d: q.d, q: q.q, chosen: q.a[choice], right: q.a[q.k], ok: ok });
    if (!ok) wrongThis.push(snapshot(q));
    else if (mode === "practice") removeMistake(q.id);
    Array.prototype.forEach.call($("answers").children, function (b, i) {
      b.disabled = true;
      if (i === q.k) b.classList.add("correct");
      else if (i === choice) b.classList.add("wrong");
    });
    $("explain").textContent = (ok ? "درست است. " : "پاسخ درست: " + q.a[q.k] + ". ") + q.e;
    $("progress").style.width = ((index + 1) / questions.length * 100) + "%";
    $("next").style.display = "inline-block";
    $("next").focus();
  }

  function finish() {
    var total = questions.length, pct = Math.round(correct / total * 100), s = readStats();
    s.attempts++;
    s.last = pct;
    s.best = Math.max(s.best, pct);
    writeJSON(KEY_STATS, s);
    addByCat();
    mergeMistakes(wrongThis);
    paintStats();
    paintPractice();
    paintCats();
    $("quiz").classList.remove("active");
    $("result").classList.add("active");
    $("score").textContent = digits(pct) + "٪";
    $("message").textContent = pct === 100 ? "عالی! همه پاسخ‌ها درست بود." : pct >= 70 ? "عملکردت خیلی خوب بود!" : pct >= 50 ? "خوب پیش رفتی؛ با مرور دوباره بهتر می‌شوی." : "این آزمون فرصت خوبی برای مرور مطالب است.";
    $("summary").textContent = "از " + digits(total) + " پرسش، " + digits(correct) + " پاسخ درست و " + digits(total - correct) + " پاسخ نادرست داشتی." +
      (mode === "practice" ? " پرسش‌هایی که درست زدی از فهرست اشتباه‌ها حذف شدند." : "");
    $("review").textContent = "";
    review.forEach(function (r, i) {
      var d = document.createElement("div");
      var b = document.createElement("b");
      b.textContent = digits(i + 1) + ". " + r.q;
      var meta = document.createElement("small");
      meta.textContent = r.c + " · کد پرسش: " + digits(r.id);
      var ans = document.createElement("small");
      ans.textContent = (r.ok ? "پاسخ تو: " : "پاسخ تو: " + r.chosen + " · ") + "پاسخ صحیح: " + r.right;
      d.append(b, meta, ans);
      $("review").appendChild(d);
    });
    try { $("result").focus({ preventScroll: true }); } catch (_) { }
  }

  function exportBank(kind) {
    var f = currentFilter(), list = B.draw(DOWNLOAD_COUNT, f);
    if (!list.length) {
      $("exportHint").textContent = "برای این فیلتر پرسشی برای دانلود نیست.";
      return;
    }
    var name = "tia-questions" + (f.c ? "-" + f.c : "") + (f.d ? "-level" + f.d : "");
    var text, type, ext;
    if (kind === "json") {
      text = JSON.stringify({
        source: "آزمایشگاه تیا",
        filter: { topic: f.c || "همه", level: f.d ? LEVEL[f.d] : "همه" },
        count: list.length,
        questions: list
      }, null, 1);
      type = "application/json;charset=utf-8";
      ext = "json";
    } else {
      var rows = [["id", "topic", "level", "type", "question", "option1", "option2", "option3", "option4", "answer", "explain"]];
      list.forEach(function (q) {
        rows.push([q.id, q.c, LEVEL[q.d], q.type, q.q, q.a[0], q.a[1], q.a[2], q.a[3], q.a[q.k], q.e]);
      });
      text = "\ufeff" + rows.map(function (row) {
        return row.map(function (cell) {
          return '"' + String(cell).replace(/"/g, '""') + '"';
        }).join(",");
      }).join("\r\n");
      type = "text/csv;charset=utf-8";
      ext = "csv";
    }
    var blob = new Blob([text], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name + "." + ext;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    $("exportHint").textContent = "دانلود شد: " + grouped(list.length) + " پرسش از " + filterLabel() + " (" + ext.toUpperCase() + ").";
  }

  /* ساخت گزینه‌های فیلتر */
  var catSel = $("fcat");
  var allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.textContent = "همهٔ موضوع‌ها";
  catSel.appendChild(allOpt);
  B.categories.forEach(function (c) {
    var o = document.createElement("option");
    o.value = c;
    o.textContent = c;
    catSel.appendChild(o);
  });

  catSel.addEventListener("change", paintFilters);
  $("flevel").addEventListener("change", paintFilters);
  $("start").addEventListener("click", function () { start("exam"); });
  $("practice").addEventListener("click", function () { start("practice"); });
  $("practice2").addEventListener("click", function () { start("practice"); });
  $("again").addEventListener("click", function () { start("exam"); });
  $("next").addEventListener("click", function () {
    if (!locked) return;
    if (index === questions.length - 1) finish();
    else { index++; render(); }
  });
  $("exportJson").addEventListener("click", function () { exportBank("json"); });
  $("exportCsv").addEventListener("click", function () { exportBank("csv"); });

  document.addEventListener("keydown", function (e) {
    if (!$("quiz").classList.contains("active") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!locked && e.key >= "1" && e.key <= "4") {
      var i = +e.key - 1;
      if (i < questions[index].a.length) choose(i);
      return;
    }
    if (locked && e.key === "Enter" && e.target && e.target.id !== "next") {
      e.preventDefault();
      $("next").click();
    }
  });

  $("bankCount").textContent = grouped(B.size);
  paintStats();
  paintFilters();
  paintPractice();
  paintCats();
})();
