/* آزمایشگاه تیا: ماموریت آزمایشگاهی.
   روی هر صفحهٔ ماژول، یک روند علمی گام‌به‌گام می‌سازد: فرضیه، پیش‌بینی، آزمایش (ثبت داده)، تحلیل (برازش و آزمون تبدیل‌ها)،
   نتیجه‌گیری و گزارش قابل چاپ. پیشرفت فقط در مرورگر همین دستگاه (localStorage) نگه‌داری می‌شود. */
(function (root) {
  "use strict";

  /* ================= بخش محاسباتی (بدون DOM، قابل آزمون در Node) ================= */
  var FA = "۰۱۲۳۴۵۶۷۸۹";
  function parseNum(s) {
    if (typeof s === "number") return s;
    var t = String(s == null ? "" : s).replace(/[۰-۹]/g, function (d) { return FA.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/٫/g, ".").replace(/[−–]/g, "-").replace(/×10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, function (_, e) {
        return "e" + e.replace(/⁻/g, "-").replace(/⁺/g, "+").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, function (c) { return "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c); });
      }).replace(/[٬,\s]/g, "");
    var m = t.match(/^[+-]?\d*\.?\d+(e[+-]?\d+)?/i);
    return m ? parseFloat(m[0]) : NaN;
  }
  var TX = {
    id: { name: "x", f: function (x) { return x; } },
    inv: { name: "1/x", f: function (x) { return x !== 0 ? 1 / x : NaN; } },
    inv2: { name: "1/x²", f: function (x) { return x !== 0 ? 1 / (x * x) : NaN; } },
    sq: { name: "x²", f: function (x) { return x * x; } },
    sqrt: { name: "√x", f: function (x) { return x >= 0 ? Math.sqrt(x) : NaN; } },
    nlog: { name: "x/ln x", f: function (x) { return x > 1 ? x / Math.log(x) : NaN; } }
  };
  var TY = {
    id: { name: "y", f: function (y) { return y; } },
    inv: { name: "1/y", f: function (y) { return y !== 0 ? 1 / y : NaN; } },
    log: { name: "log₁₀ y", f: function (y) { return y > 0 ? Math.log10(y) : NaN; } }
  };
  /* برازش کمترین مربعات روی (T_x(x), T_y(y)) */
  function fit(points, tx, ty) {
    var fx = (TX[tx || "id"] || TX.id).f, fy = (TY[ty || "id"] || TY.id).f, P = [];
    points.forEach(function (p) { var X = fx(p[0]), Y = fy(p[1]); if (isFinite(X) && isFinite(Y)) P.push([X, Y]); });
    var n = P.length; if (n < 2) return null;
    var mx = 0, my = 0, i; P.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= n; my /= n;
    var sxx = 0, sxy = 0, syy = 0; P.forEach(function (p) { sxx += (p[0] - mx) * (p[0] - mx); sxy += (p[0] - mx) * (p[1] - my); syy += (p[1] - my) * (p[1] - my); });
    if (!(sxx > 0)) return null;
    var a = sxy / sxx, b = my - a * mx, r2 = syy > 0 ? sxy * sxy / (sxx * syy) : 1;
    var ymin = Infinity, ymax = -Infinity; P.forEach(function (p) { if (p[1] < ymin) ymin = p[1]; if (p[1] > ymax) ymax = p[1]; });
    var res = 0; for (i = 0; i < n; i++) { var e = P[i][1] - (a * P[i][0] + b); res += e * e; }
    return { n: n, a: a, b: b, r2: r2, mx: mx, my: my, ymin: ymin, ymax: ymax, pts: P, rmse: Math.sqrt(res / n), tx: tx || "id", ty: ty || "id", flat: (ymax - ymin) <= 0.02 * Math.max(Math.abs(my), 1e-12) };
  }
  /* نوع رابطهٔ خام: up / down / const / nonlin */
  function classify(points) {
    var f = fit(points, "id", "id"); if (!f) return null;
    if (f.flat) return "const";
    if (f.r2 >= 0.97) return f.a > 0 ? "up" : "down";
    return "nonlin";
  }
  var PRED = { up: "خطی و صعودی (با افزایش x، مقدار y به‌طور خطی بیشتر می‌شود)", down: "خطی و نزولی (با افزایش x، مقدار y به‌طور خطی کمتر می‌شود)", const: "ثابت (x روی y اثری ندارد)", nonlin: "غیرخطی (رابطه هست ولی روی خط راست نیست)" };
  /* همهٔ تبدیل‌ها را آزمون می‌کند و به ترتیب R² برمی‌گرداند؛ فقط با دست‌کم ۵ نقطه */
  function candidates(points) {
    var out = [];
    Object.keys(TX).forEach(function (tx) { Object.keys(TY).forEach(function (ty) {
      var f = fit(points, tx, ty); if (f && f.n === points.length && !f.flat) out.push({ tx: tx, ty: ty, r2: f.r2, a: f.a, b: f.b, label: LRI(TY[ty].name) + " بر حسب " + LRI(TX[tx].name) });
    }); });
    out.sort(function (p, q) { var d = Math.round(q.r2 * 1e9) - Math.round(p.r2 * 1e9); return d || ((p.ty !== "id") - (q.ty !== "id")) || ((p.tx !== "id") - (q.tx !== "id")); });
    return out;
  }

  /* ================= ماموریت‌های آماده ================= */
  function rangeVal(sub) {
    var r = [].slice.call(document.querySelectorAll(".tool input[type=range]")).filter(function (e) {
      var l = e.closest("label"), t = (l ? l.childNodes[0].textContent : e.id) || ""; return t.indexOf(sub) >= 0 || e.id === sub;
    })[0];
    return r ? parseNum(r.value) : NaN;
  }
  function statVal(sub) {
    var d = [].slice.call(document.querySelectorAll(".tool .bstat > div")).filter(function (x) { var s = x.querySelector("small"); return s && s.textContent.indexOf(sub) >= 0; })[0];
    return d && d.querySelector("b") ? parseNum(d.querySelector("b").textContent) : NaN;
  }
  function idVal(id) { var e = document.getElementById(id); return e ? parseNum(e.value) : NaN; }
  function pageText() { var t = document.querySelector(".tool"); return t ? t.textContent : ""; }
  function rx(re, g) { var m = re.exec(pageText()); return m ? parseNum(m[g || 1]) : NaN; }

  var MISSIONS = {
    "physics/ohm-law": { x: "ولتاژ V (ولت)", y: "جریان I (آمپر)", q: "جریان مدار با ولتاژ چه رابطه‌ای دارد؟", hint: "مقاومت را ثابت نگه دار و فقط ولتاژ را عوض کن.", auto: function () { return [rangeVal("ولتاژ"), statVal("جریان")]; },
      note: function (f) { return f.ty === "id" && f.tx === "id" ? "شیب برابر ۱÷R است؛ از شیب برآورد می‌شود R ≈ " + (1 / f.a).toPrecision(3) + " اهم (اگر مقاومت ثابت مانده باشد)." : ""; } },
    "physics/coulomb-law": { x: "فاصله r (سانتی‌متر)", y: "اندازهٔ نیرو (نیوتن)", q: "نیروی بین دو بار با فاصله چگونه تغییر می‌کند؟", hint: "بارها را ثابت نگه دار و فقط فاصله را عوض کن. پس از ثبت داده، «بهترین تبدیل» را امتحان کن.", auto: function () { return [rangeVal("فاصله"), statVal("اندازهٔ نیرو")]; }, suggest: ["inv2", "id"],
      note: function (f) { return (f.tx === "inv2" && f.ty === "id") || (f.tx === "sq" && f.ty === "inv") ? "خطی‌بودن F بر حسب ۱/r² (یا، همارز آن، ۱/F بر حسب r²) یعنی رابطهٔ وارون مجذور F ∝ 1/r² با داده‌ها سازگار است." : ""; } },
    "physics/projectile": { x: "سرعت اولیه v", y: "برد در خلأ (متر)", q: "برد پرتابه با سرعت اولیه چگونه تغییر می‌کند؟", hint: "زاویه را ثابت نگه دار، سرعت را عوض کن، دکمهٔ «پرتاب» را بزن و بعد داده را ثبت کن.", auto: function () { return [idVal("v"), rx(/خلأ:\s*برد\s*([\d.٫۰-۹]+)/)]; }, suggest: ["sq", "id"],
      note: function (f) { return f.tx === "sq" ? "در خلأ برد با مجذور سرعت متناسب است (R = v²·sin2θ÷g)؛ شیب برابر sin2θ÷g است." : ""; } },
    "physics/gravity": { x: "زمان شبیه‌سازی", y: "انرژی کل", q: "آیا انرژی کل سامانه ثابت می‌ماند؟", hint: "در چند زمان مختلف ثبت کن، بدون عوض‌کردن تعداد اجسام.", auto: function () { return [rx(/زمان شبیه‌سازی:\s*([\d.٫۰-۹]+)/), rx(/انرژی کل:\s*([-−\d.٫۰-۹]+)/)]; },
      note: function (f) { return "برای پایستگی انرژی انتظار می‌رود y تقریباً ثابت بماند؛ تغییر نسبی بیشینه و کمینه: " + (((f.ymax - f.ymin) / Math.max(Math.abs(f.my), 1e-12)) * 100).toPrecision(2) + "٪."; } },
    "physics/mirrors": { x: "فاصلهٔ جسم d₀ (سانتی‌متر)", y: "فاصلهٔ تصویر dᵢ (سانتی‌متر)", q: "فاصلهٔ تصویر با فاصلهٔ جسم چه رابطه‌ای دارد؟", hint: "فاصلهٔ کانونی را ثابت نگه دار و فاصلهٔ جسم را بیشتر از f انتخاب کن. بعد تبدیل ۱/x و ۱/y را آزمون کن.", auto: function () { return [idVal("mo") || rangeVal("mo"), rx(/فاصلهٔ تصویر\s*([\d.٫۰-۹]+)/)]; }, suggest: ["inv", "inv"],
      note: function (f) { return f.tx === "inv" && f.ty === "inv" && f.b > 0 ? "طبق ۱/f = ۱/d₀ + ۱/dᵢ، عرض از مبدأ برابر ۱/f است: f ≈ " + (1 / f.b).toPrecision(3) + " سانتی‌متر؛ آن را با لغزندهٔ کانون مقایسه کن." : ""; } },
    "physics/lenses-refraction": { x: "فاصلهٔ جسم d₀ (سانتی‌متر)", y: "فاصلهٔ تصویر dᵢ (سانتی‌متر)", q: "فاصلهٔ تصویر عدسی با فاصلهٔ جسم چه رابطه‌ای دارد؟", hint: "کانون را ثابت نگه دار و فاصلهٔ جسم را بیشتر از f انتخاب کن.", auto: function () { return [idVal("lo") || rangeVal("lo"), rx(/فاصلهٔ تصویر\s*([\d.٫۰-۹]+)/)]; }, suggest: ["inv", "inv"],
      note: function (f) { return f.tx === "inv" && f.ty === "inv" && f.b > 0 ? "عرض از مبدأ برابر ۱/f است: f ≈ " + (1 / f.b).toPrecision(3) + " سانتی‌متر؛ با لغزندهٔ کانون مقایسه کن." : ""; } },
    "physics/electric-power": { x: "توان وسیله P (وات)", y: "انرژی (کیلووات‌ساعت)", q: "انرژی مصرفی با توان وسیله چه رابطه‌ای دارد؟", hint: "مدت کار و تعداد روز را ثابت نگه دار.", auto: function () { return [rangeVal("توان"), statVal("انرژی (kWh)")]; },
      note: function (f) { return f.tx === "id" && f.ty === "id" ? "شیب برابر (ساعت در روز × شمار روز) ÷ ۱۰۰۰ است؛ شیب اندازه‌گیری‌شده: " + f.a.toPrecision(3) + "." : ""; } },
    "chemistry/acid-base-ph": { x: "pH", y: "غلظت H⁺ (مول بر لیتر)", q: "غلظت یون هیدروژن با pH چه رابطه‌ای دارد؟", hint: "pH را عوض کن و غلظت H⁺ را با ماشین‌حساب از تعریف pH بدست آور و در جدول وارد کن. سپس تبدیل log₁₀ y را آزمون کن.", auto: function () { return [rangeVal("pH"), NaN]; }, suggest: ["id", "log"],
      note: function (f) { return f.ty === "log" ? "اگر pH = −log₁₀[H⁺] باشد، شیب باید نزدیک ۱− باشد؛ شیب تو: " + f.a.toPrecision(3) + "." : ""; } },
    "chemistry/solubility": { x: "دما (°C)", y: "انحلال‌پذیری (گرم در ۱۰۰ گرم آب)", q: "انحلال‌پذیری ماده با دما چگونه تغییر می‌کند؟", hint: "ماده را عوض نکن و فقط دما را تغییر بده.", auto: function () { return [rangeVal("دما"), statVal("انحلال‌پذیری")]; },
      note: function (f) { return f.tx === "id" && f.ty === "id" ? (f.a > 0 ? "با افزایش دما انحلال‌پذیری در این بازه بیشتر شده است" : f.a < 0 ? "با افزایش دما انحلال‌پذیری در این بازه کمتر شده است" : "") + " (شیب میانگین " + f.a.toPrecision(3) + " گرم بر ۱۰۰ گرم آب به ازای هر درجه)." : ""; } },
    "earth/water-pressure": { x: "عمق h (متر)", y: "فشار گیج (پاسکال)", q: "فشار آب با عمق چگونه تغییر می‌کند؟", hint: "عمق را عوض کن و فشار گیج را از نوشتهٔ زیر شبیه‌ساز بخوان.", auto: function () { return [idVal("h"), rx(/فشار گیج\s*([\d,٬٫.۰-۹]+)\s*Pa/)]; },
      note: function (f) { return f.tx === "id" && f.ty === "id" ? "شیب برابر ρ·g است؛ شیب اندازه‌گیری‌شده " + f.a.toPrecision(4) + " پاسکال بر متر است (برای آب با چگالی ۱۰۰۰ کیلوگرم بر مترمکعب انتظار می‌رود حدود ۹۸۰۰ تا ۹۸۱۰)." : ""; } },
    "biology/blood-glucose": { x: "سطح انسولین (نسبی)", y: "قند خون (mg/dL، مدل)", q: "با بالا رفتن انسولین، قند خون چه می‌شود؟", hint: "در زمان‌های مختلف شبیه‌سازی ثبت کن و رابطهٔ دو متغیر را بررسی کن.", auto: function () { return [statVal("انسولین"), statVal("قند خون")]; }, note: function () { return "این مدل ساده است؛ رابطه‌ای که می‌بینی به همان مدل تعلق دارد و بدن واقعی پیچیده‌تر است."; } },
    "math/sieve": { x: "حد بالا N", y: "تعداد اعداد اول تا N", q: "تعداد اعداد اول تا N چگونه با N رشد می‌کند؟", hint: "N را عوض کن، «شروع غربال» را بزن و صبر کن تا تمام شود، بعد ثبت کن. در پایان تبدیل x/ln x را آزمون کن.", auto: function () { var m = /تعداد اعداد اول تا\s*([\d۰-۹]+):\s*([\d۰-۹]+)/.exec(pageText()); return [idVal("sn"), m ? parseNum(m[2]) : NaN]; }, suggest: ["nlog", "id"],
      note: function (f) { return f.tx === "nlog" ? "قضیهٔ اعداد اول می‌گوید π(N) ≈ N÷ln N؛ شیب نزدیک ۱ یعنی همخوانی خوب (در N های کوچک شیب بزرگ‌تر از ۱ است)." : ""; } }
  };
  function genericMission() {
    return { x: "", y: "", q: "", hint: "یک متغیر را عوض کن و تأثیرش بر یک خروجی را بسنج؛ بقیهٔ متغیرها ثابت بمانند.",
      auto: function () {
        var r = document.querySelector(".tool input[type=range]"), s = document.querySelector(".tool .bstat > div b");
        var l = r && r.closest("label");
        var out = [r ? parseNum(r.value) : NaN, s ? parseNum(s.textContent) : NaN];
        out.names = [l ? l.childNodes[0].textContent.trim() : "", (function () { var d = document.querySelector(".tool .bstat > div small"); return d ? d.textContent.trim() : ""; })()];
        return out;
      }, note: function () { return ""; } };
  }

  /* ================= ذخیره‌سازی ================= */
  var KEY = "tia_missions_v1";
  function loadAll() { try { var x = JSON.parse(root.localStorage.getItem(KEY) || "{}"); return x && typeof x === "object" ? x : {}; } catch (_) { return {}; } }
  function saveAll(o) { try { root.localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) { } }
  function blank() { return { step: 0, hyp: "", pred: "", why: "", rows: [], xn: "", yn: "", tx: "id", ty: "id", concl: "", done: false, t: 0 }; }
  function sane(s) {
    var o = blank(); if (!s || typeof s !== "object") return o;
    ["hyp", "why", "xn", "yn", "concl"].forEach(function (k) { if (typeof s[k] === "string") o[k] = s[k].slice(0, 1200); });
    if (PRED[s.pred]) o.pred = s.pred; if (TX[s.tx]) o.tx = s.tx; if (TY[s.ty]) o.ty = s.ty;
    o.step = Math.max(0, Math.min(5, Math.floor(+s.step || 0))); o.done = !!s.done; o.t = +s.t || 0;
    (Array.isArray(s.rows) ? s.rows : []).slice(0, 60).forEach(function (r) { if (Array.isArray(r) && isFinite(+r[0]) && isFinite(+r[1])) o.rows.push([+r[0], +r[1]]); });
    return o;
  }

  var core = { parseNum: parseNum, fit: fit, classify: classify, candidates: candidates, TX: TX, TY: TY, PRED: PRED, MISSIONS: MISSIONS, sane: sane, KEY: KEY };
  if (typeof module !== "undefined" && module.exports) { module.exports = core; }
  if (typeof document === "undefined" || typeof module !== "undefined" && module.exports && !root.document) { root.TiaMissionsCore = core; return; }
  root.TiaMissionsCore = core;

  /* ================= رابط کاربری ================= */
  var LRI = function (t) { return "\u2066" + t + "\u2069"; };
  var fa = function (v) { return String(v).replace(/\d/g, function (d) { return FA[+d]; }).replace(/(\d|[۰-۹])\.(?=[۰-۹])/g, "$1٫"); };
  var num = function (v, p) { if (!isFinite(v)) return "-"; var s = (+v).toPrecision(p || 4); if (/e/.test(s)) s = (+s).toExponential(p ? p - 1 : 3); return fa(s.replace(/\.?0+(e|$)/, "$1")); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var STEPS = ["فرضیه", "پیش‌بینی", "آزمایش", "تحلیل", "نتیجه‌گیری", "گزارش"];

  var CSS = ".msn{margin:18px 0;border:1px solid var(--line,#263249);border-radius:14px;background:var(--panel,#111a2a);color:var(--text,#edf2ff)}.msn>summary{cursor:pointer;padding:14px 16px;font-weight:700;font-size:15px}.msn .mbody{padding:0 16px 16px}"
    + ".msn .mst{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}.msn .mst button{font:inherit;font-size:12px;padding:6px 11px;border-radius:999px;border:1px solid var(--line,#263249);background:transparent;color:var(--muted,#9aa8c0);cursor:pointer}.msn .mst button.on{border-color:#7B5CFF;color:var(--text,#edf2ff)}.msn .mst button.ok{color:var(--text,#edf2ff)}.msn .mst button:disabled{opacity:.45;cursor:default}"
    + ".msn h3{margin:0 0 6px;font-size:14px}.msn p{margin:6px 0;font-size:13px;line-height:2;color:var(--muted,#9aa8c0)}.msn textarea,.msn input[type=text],.msn input[type=number],.msn select{width:100%;box-sizing:border-box;font:inherit;font-size:13px;color:var(--text,#edf2ff);background:transparent;border:1px solid var(--line,#263249);border-radius:10px;padding:9px}.msn textarea{min-height:84px;resize:vertical}"
    + ".msn .mrow{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.msn .mb{font:inherit;font-size:13px;padding:8px 14px;border-radius:10px;border:1px solid var(--line,#263249);background:transparent;color:var(--text,#edf2ff);cursor:pointer}.msn .mb.main{background:#7B5CFF;border-color:#7B5CFF;color:#fff}.msn .mb:disabled{opacity:.45;cursor:default}"
    + ".msn table{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}.msn th,.msn td{border-bottom:1px solid var(--line,#263249);padding:6px 8px;text-align:right}.msn .mg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.msn .mf{font-size:13px;line-height:2;padding:10px 12px;border:1px solid var(--line,#263249);border-radius:10px;margin:8px 0}.msn canvas{width:100%;height:auto;display:block;border:1px solid var(--line,#263249);border-radius:10px}.msn .mw{font-size:12px;color:#f0bc72}@media(max-width:560px){.msn .mg{grid-template-columns:1fr}}";

  function mount(tool) {
    if (tool.querySelector(".msn")) return;
    var parts = location.pathname.split("/").filter(Boolean), key = parts.slice(-2).join("/");
    var h1 = tool.querySelector("h1"), title = h1 ? h1.textContent.trim() : key;
    var M = MISSIONS[key] || genericMission(), curated = !!MISSIONS[key];
    var all = loadAll(), S = sane(all[key]);
    if (!S.xn && M.x) S.xn = M.x; if (!S.yn && M.y) S.yn = M.y;
    if (!S.hyp && M.q && S.step === 0) S.hyp = "";
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var box = document.createElement("details"); box.className = "msn"; box.dataset.key = key;
    var sum = document.createElement("summary"); box.appendChild(sum);
    var body = document.createElement("div"); body.className = "mbody"; box.appendChild(body);
    tool.appendChild(box);
    function persist() { S.t = Date.now(); all[key] = S; saveAll(all); }
    function stepOk(i) {
      if (i === 0) return S.hyp.trim().length >= 8;
      if (i === 1) return !!S.pred;
      if (i === 2) return S.rows.length >= 5;
      if (i === 3) return S.rows.length >= 5;
      if (i === 4) return S.concl.trim().length >= 12;
      return true;
    }
    function maxStep() { var i = 0; while (i < 5 && stepOk(i)) i++; return i; }
    function setSum() { sum.textContent = "ماموریت آزمایشگاهی: " + title + (S.done ? " (کامل شد)" : " (گام " + fa(S.step + 1) + " از ۶)"); }
    function go(i) { S.step = Math.max(0, Math.min(5, i, maxStep())); persist(); render(); }
    function field(tag, value, onin, ph, type) {
      var e = document.createElement(tag === "ta" ? "textarea" : "input"); if (tag !== "ta") e.type = type || "text"; e.value = value; if (ph) e.placeholder = ph;
      e.addEventListener("input", function () { onin(e.value); persist(); setSum(); refreshNav(); }); return e;
    }
    function btn(text, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "mb " + (cls || ""); b.textContent = text; b.addEventListener("click", fn); return b; }
    function p(text, cls) { var e = document.createElement("p"); e.textContent = text; if (cls) e.className = cls; return e; }
    var nav, next, prev;
    function refreshNav() {
      if (!nav) return;
      [].forEach.call(nav.children, function (b, i) { b.disabled = i > maxStep(); b.classList.toggle("on", i === S.step); b.classList.toggle("ok", i < S.step && stepOk(i)); });
      if (next) next.disabled = !stepOk(S.step) || S.step >= 5;
    }
    function currentFit() { return fit(S.rows, S.tx, S.ty); }
    function lat(v) { var s = (+v).toPrecision(3); if (/e/.test(s)) return s; return String(parseFloat(s)); }
    function drawPlot(cv, f) {
      var c = cv.getContext("2d"), W = cv.width, H = cv.height, light = document.body.classList.contains("light");
      var ink = light ? "#1d2740" : "#e8eeff", mute = light ? "#5d6b8a" : "#93a3c4", grid = light ? "#d7deeb" : "#22304d";
      c.direction = "ltr"; c.clearRect(0, 0, W, H); c.fillStyle = light ? "#ffffff" : "#0a1120"; c.fillRect(0, 0, W, H);
      if (!f) return;
      var xs = f.pts.map(function (q) { return q[0]; }), ys = f.pts.map(function (q) { return q[1]; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var dx = (x1 - x0) || 1, dy = (y1 - y0) || 1; x0 -= dx * .08; x1 += dx * .08; y0 -= dy * .12; y1 += dy * .12;
      var L = 70, R = 20, T = 20, B = 46, pw = W - L - R, ph = H - T - B;
      var X = function (v) { return L + (v - x0) / (x1 - x0) * pw; }, Y = function (v) { return T + ph - (v - y0) / (y1 - y0) * ph; };
      c.strokeStyle = grid; c.lineWidth = 1; c.font = "20px Vazirmatn,Arial,sans-serif"; c.fillStyle = mute; c.textAlign = "center";
      for (var i = 0; i <= 4; i++) {
        var gx = x0 + (x1 - x0) * i / 4, gy = y0 + (y1 - y0) * i / 4;
        c.beginPath(); c.moveTo(X(gx), T); c.lineTo(X(gx), T + ph); c.stroke(); c.beginPath(); c.moveTo(L, Y(gy)); c.lineTo(L + pw, Y(gy)); c.stroke();
        c.fillText(lat(gx), X(gx), H - 26); c.textAlign = "right"; c.fillText(lat(gy), L - 8, Y(gy) + 6); c.textAlign = "center";
      }
      c.strokeStyle = "#59d6a3"; c.lineWidth = 3; c.setLineDash([10, 6]); c.beginPath(); c.moveTo(X(x0), Y(f.a * x0 + f.b)); c.lineTo(X(x1), Y(f.a * x1 + f.b)); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#f0bc72"; f.pts.forEach(function (q) { c.beginPath(); c.arc(X(q[0]), Y(q[1]), 7, 0, 6.2832); c.fill(); });
      var xl = (f.tx !== "id" ? TX[f.tx].name + " : " : "") + (S.xn || "x"); c.direction = /[؀-ۿ]/.test(xl) ? "rtl" : "ltr"; c.fillStyle = ink; c.textAlign = "center"; c.fillText(xl, L + pw / 2, H - 2);
    }
    function analysisText(f) {
      var raw = classify(S.rows), lines = [];
      lines.push("تعداد داده‌ها: " + fa(S.rows.length) + " · برازش " + LRI(TY[S.ty].name + " = a·" + TX[S.tx].name + " + b") + " : " + LRI("a = " + num(f.a)) + " ، " + LRI("b = " + num(f.b)) + " ، " + LRI("R² = " + num(f.r2, 4)) + " ، " + LRI("RMS = " + num(f.rmse)));
      if (raw && S.pred) lines.push("پیش‌بینی تو: " + PRED[S.pred] + ". رابطهٔ خام دادهٔ تو: " + PRED[raw] + ". " + (raw === S.pred ? "پیش‌بینی با داده‌ها همخوان است." : "پیش‌بینی با داده‌ها همخوان نیست؛ این هم نتیجهٔ علمی ارزشمندی است."));
      var n = M.note ? M.note(f) : ""; if (n) lines.push(n);
      return lines;
    }
    function reportHTML() {
      var f = currentFit(), cv = document.createElement("canvas"); cv.width = 900; cv.height = 460; var img = "";
      if (f) { var light = document.body.classList; drawPlot(cv, f); try { img = cv.toDataURL("image/png"); } catch (_) { } }
      var date = ""; try { date = new Date().toLocaleDateString("fa-IR"); } catch (_) { }
      var rows = S.rows.map(function (r, i) { return "<tr><td>" + fa(i + 1) + "</td><td>" + num(r[0]) + "</td><td>" + num(r[1]) + "</td></tr>"; }).join("");
      return "<!doctype html><html lang=\"fa\" dir=\"rtl\"><head><meta charset=\"utf-8\"><title>گزارش ماموریت: " + esc(title) + "</title><style>@page{margin:18mm}body{font-family:Vazirmatn,Tahoma,sans-serif;color:#18233b;line-height:2;font-size:13px}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 4px;border-bottom:1px solid #cfd6e6}small{color:#5d6b8a}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cfd6e6;padding:4px 8px;text-align:right}img{max-width:100%}.b{white-space:pre-wrap}</style></head><body>"
        + "<h1>گزارش ماموریت آزمایشگاهی: " + esc(title) + "</h1><small>آزمایشگاه تیا · " + esc(date) + "</small>"
        + "<h2>۱. فرضیه</h2><div class=\"b\">" + esc(S.hyp) + "</div>"
        + "<h2>۲. پیش‌بینی</h2><div class=\"b\">" + esc(PRED[S.pred] || "") + (S.why ? "\n" + esc(S.why) : "") + "</div>"
        + "<h2>۳. داده‌ها</h2><table><tr><th>#</th><th>" + esc(S.xn || "x") + "</th><th>" + esc(S.yn || "y") + "</th></tr>" + rows + "</table>"
        + "<h2>۴. تحلیل</h2>" + (f ? analysisText(f).map(function (l) { return "<div>" + esc(l) + "</div>"; }).join("") + (img ? "<img alt=\"نمودار داده‌ها و برازش\" src=\"" + img + "\">" : "") : "<div>داده‌ای برای تحلیل نیست.</div>")
        + "<h2>۵. نتیجه‌گیری</h2><div class=\"b\">" + esc(S.concl) + "</div></body></html>";
    }
    function printReport() {
      var old = document.getElementById("msnFrame"); if (old) old.remove();
      var fr = document.createElement("iframe"); fr.id = "msnFrame"; fr.setAttribute("aria-hidden", "true"); fr.style.cssText = "position:fixed;width:0;height:0;border:0;left:-9999px";
      fr.srcdoc = reportHTML(); fr.onload = function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (_) { } };
      document.body.appendChild(fr);
    }
    function readAuto() {
      var v; try { v = M.auto ? M.auto() : null; } catch (_) { v = null; }
      return v;
    }

    function render() {
      setSum(); body.textContent = "";
      nav = document.createElement("div"); nav.className = "mst"; nav.setAttribute("role", "tablist");
      STEPS.forEach(function (t, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = fa(i + 1) + ". " + t; b.addEventListener("click", function () { go(i); }); nav.appendChild(b); });
      body.appendChild(nav);
      var s = S.step, sec = document.createElement("div"); body.appendChild(sec);
      if (s === 0) {
        var h = document.createElement("h3"); h.textContent = "فرضیه: پاسخ احتمالی تو چیست؟"; sec.appendChild(h);
        if (M.q) sec.appendChild(p("پرسش پیشنهادی: " + M.q));
        sec.appendChild(p("فرضیه یک جملهٔ آزمودنی است، مثلاً «اگر … را بیشتر کنم، … بیشتر می‌شود چون …». دست‌کم ۸ نویسه بنویس."));
        sec.appendChild(field("ta", S.hyp, function (v) { S.hyp = v; }, "فرضیهٔ من این است که…"));
      } else if (s === 1) {
        var h2 = document.createElement("h3"); h2.textContent = "پیش‌بینی: قبل از آزمایش حدس بزن"; sec.appendChild(h2);
        sec.appendChild(p("نوع رابطهٔ بین «" + (S.xn || "x") + "» و «" + (S.yn || "y") + "» را انتخاب کن. بعد از آزمایش با داده‌ها مقایسه می‌شود."));
        var sel = document.createElement("select"); sel.setAttribute("aria-label", "نوع رابطه");
        var o0 = document.createElement("option"); o0.value = ""; o0.textContent = "انتخاب کن…"; sel.appendChild(o0);
        Object.keys(PRED).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = PRED[k]; if (S.pred === k) o.selected = true; sel.appendChild(o); });
        sel.addEventListener("change", function () { S.pred = sel.value; persist(); refreshNav(); }); sec.appendChild(sel);
        sec.appendChild(p("دلیل پیش‌بینی (اختیاری):")); sec.appendChild(field("ta", S.why, function (v) { S.why = v; }, "چون…"));
      } else if (s === 2) {
        var h3 = document.createElement("h3"); h3.textContent = "آزمایش: دست‌کم ۵ داده ثبت کن"; sec.appendChild(h3);
        sec.appendChild(p(M.hint || ""));
        var names = document.createElement("div"); names.className = "mg";
        names.appendChild(field("i", S.xn, function (v) { S.xn = v; }, "نام و یکای متغیر مستقل (x)"));
        names.appendChild(field("i", S.yn, function (v) { S.yn = v; }, "نام و یکای متغیر وابسته (y)"));
        sec.appendChild(names);
        var add = document.createElement("div"); add.className = "mrow";
        var ix = field("i", "", function () { }, "مقدار x", "number"), iy = field("i", "", function () { }, "مقدار y", "number"); ix.step = iy.step = "any"; ix.style.width = iy.style.width = "140px";
        var msg = p("", "mw"); msg.setAttribute("role", "status");
        function pushRow(a, b) {
          if (!isFinite(a) || !isFinite(b)) { msg.textContent = "هر دو مقدار باید عدد باشند."; return false; }
          if (S.rows.length >= 60) { msg.textContent = "حداکثر ۶۰ داده."; return false; }
          S.rows.push([a, b]); persist(); render(); return true;
        }
        add.appendChild(ix); add.appendChild(iy);
        add.appendChild(btn("افزودن داده", "main", function () { pushRow(parseNum(ix.value), parseNum(iy.value)); }));
        add.appendChild(btn("برداشت از شبیه‌ساز", "", function () {
          var v = readAuto();
          if (!v || (!isFinite(v[0]) && !isFinite(v[1]))) { msg.textContent = "خواندن خودکار برای این ماژول ممکن نشد؛ مقدارها را از شبیه‌ساز بخوان و خودت وارد کن."; return; }
          if (v.names) { if (!S.xn && v.names[0]) S.xn = v.names[0]; if (!S.yn && v.names[1]) S.yn = v.names[1]; }
          if (isFinite(v[0]) && isFinite(v[1])) pushRow(v[0], v[1]);
          else { ix.value = isFinite(v[0]) ? String(v[0]) : ""; iy.value = isFinite(v[1]) ? String(v[1]) : ""; msg.textContent = "فقط یکی از دو مقدار خوانده شد؛ مقدار دیگر را خودت وارد کن."; }
        }));
        sec.appendChild(add); sec.appendChild(msg);
        if (S.rows.length) {
          var tb = document.createElement("table"), hd = document.createElement("tr"); ["#", S.xn || "x", S.yn || "y", ""].forEach(function (t) { var th = document.createElement("th"); th.textContent = t; hd.appendChild(th); }); tb.appendChild(hd);
          S.rows.forEach(function (r, i) {
            var tr = document.createElement("tr"); [fa(i + 1), num(r[0]), num(r[1])].forEach(function (t) { var td = document.createElement("td"); td.textContent = t; tr.appendChild(td); });
            var td = document.createElement("td"), del = btn("حذف", "", function () { S.rows.splice(i, 1); persist(); render(); }); del.setAttribute("aria-label", "حذف داده " + fa(i + 1)); td.appendChild(del); tr.appendChild(td); tb.appendChild(tr);
          }); sec.appendChild(tb);
          sec.appendChild(btn("پاک‌کردن همهٔ داده‌ها", "", function () { S.rows = []; persist(); render(); }));
        }
        sec.appendChild(p(S.rows.length >= 5 ? "تعداد داده‌ها کافی است." : "هنوز " + fa(5 - S.rows.length) + " داده دیگر لازم است."));
      } else if (s === 3) {
        var h4 = document.createElement("h3"); h4.textContent = "تحلیل: داده‌ها چه می‌گویند؟"; sec.appendChild(h4);
        var tr1 = document.createElement("div"); tr1.className = "mg";
        var sx = document.createElement("select"), sy = document.createElement("select"); sx.setAttribute("aria-label", "تبدیل x"); sy.setAttribute("aria-label", "تبدیل y");
        Object.keys(TX).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = "x: " + TX[k].name; if (S.tx === k) o.selected = true; sx.appendChild(o); });
        Object.keys(TY).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = "y: " + TY[k].name; if (S.ty === k) o.selected = true; sy.appendChild(o); });
        sx.addEventListener("change", function () { S.tx = sx.value; persist(); render(); }); sy.addEventListener("change", function () { S.ty = sy.value; persist(); render(); });
        tr1.appendChild(sx); tr1.appendChild(sy); sec.appendChild(tr1);
        var cands = candidates(S.rows).slice(0, 3);
        var row = document.createElement("div"); row.className = "mrow";
        row.appendChild(btn("بهترین تبدیل را پیدا کن", "", function () { if (cands.length) { S.tx = cands[0].tx; S.ty = cands[0].ty; persist(); render(); } }));
        row.appendChild(btn("برگرد به داده‌های خام", "", function () { S.tx = "id"; S.ty = "id"; persist(); render(); }));
        sec.appendChild(row);
        var f = currentFit();
        if (!f) sec.appendChild(p("با این تبدیل برازش ممکن نیست (مثلاً مقدارهای x یکسان‌اند یا تبدیل برای برخی مقدارها تعریف نشده).", "mw"));
        else {
          var cv = document.createElement("canvas"); cv.width = 900; cv.height = 420; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "نمودار داده‌ها و خط برازش"); sec.appendChild(cv); drawPlot(cv, f);
          analysisText(f).forEach(function (l) { var d = document.createElement("div"); d.className = "mf"; d.textContent = l; sec.appendChild(d); });
          if (cands.length) { var d2 = document.createElement("div"); d2.className = "mf"; d2.textContent = "مقایسهٔ تبدیل‌ها (R² بزرگ‌تر یعنی نزدیک‌تر به خط راست): " + cands.map(function (c) { return c.label + " : " + LRI("R² = " + num(c.r2, 4)); }).join(" ، "); sec.appendChild(d2); }
          if (S.rows.length < 7) sec.appendChild(p("با کمتر از ۷ داده، بهترین تبدیل ممکن است تصادفی باشد؛ برای اطمینان داده‌های بیشتری بگیر.", "mw"));
        }
      } else if (s === 4) {
        var h5 = document.createElement("h3"); h5.textContent = "نتیجه‌گیری"; sec.appendChild(h5);
        sec.appendChild(p("فرضیه‌ات تأیید شد یا نه؟ با ذکر عددهای تحلیل پاسخ بده و بگو چه خطاهایی ممکن است روی داده‌ها اثر گذاشته باشد."));
        sec.appendChild(field("ta", S.concl, function (v) { S.concl = v; }, "نتیجه می‌گیرم که…"));
      } else {
        var h6 = document.createElement("h3"); h6.textContent = "گزارش"; sec.appendChild(h6);
        sec.appendChild(p("گزارش شامل فرضیه، پیش‌بینی، جدول داده، نمودار، تحلیل و نتیجه‌گیری است. با «چاپ یا ذخیره PDF» می‌توانی آن را از پنجرهٔ چاپ مرورگر ذخیره کنی."));
        var r2 = document.createElement("div"); r2.className = "mrow";
        r2.appendChild(btn("چاپ یا ذخیره PDF", "main", function () { S.done = true; persist(); setSum(); printReport(); }));
        r2.appendChild(btn("شروع دوباره", "", function () { if (confirm("همهٔ داده‌ها و نوشته‌های این ماموریت پاک شود؟")) { S = blank(); S.xn = M.x || ""; S.yn = M.y || ""; persist(); render(); } }));
        sec.appendChild(r2);
        if (S.done) sec.appendChild(p("این ماموریت کامل شد."));
      }
      if (s < 5) {
        var nv = document.createElement("div"); nv.className = "mrow";
        prev = btn("گام قبل", "", function () { go(S.step - 1); }); prev.disabled = s === 0;
        next = btn("گام بعد", "main", function () { go(S.step + 1); });
        nv.appendChild(prev); nv.appendChild(next); body.appendChild(nv);
      } else { next = null; }
      refreshNav();
    }
    box.addEventListener("toggle", function () { if (box.open && !body.firstChild) render(); });
    setSum();
    box._api = { reportHTML: reportHTML, state: function () { return S; } };
    root.TiaMissions = { key: key, reportHTML: reportHTML, state: function () { return S; }, curated: curated };
    if (S.step > 0 || S.rows.length || S.hyp) { /* پیشرفت قبلی */ }
  }

  function boot() {
    var tries = 0;
    (function look() {
      var tool = document.querySelector(".tool");
      if (tool && tool.querySelector("h1")) { mount(tool); return; }
      if (++tries < 60) setTimeout(look, 250);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(typeof globalThis !== "undefined" ? globalThis : this);
