/* آزمایشگاه تیا: کمک‌کنندهٔ مشترک صفحه‌های شبیه‌ساز سنگین (sim/). */
(function (root) {
  "use strict";
  var SIM = root.SIM = root.SIM || {};
  var FA = "۰۱۲۳۴۵۶۷۸۹";
  /* رقم‌ها را فارسی می‌کند و ممیز اعشار میان دو رقم را «٫» می‌نویسد */
  SIM.fa = function (s) { return String(s).replace(/(\d)\.(?=\d)/g, "$1\u066B").replace(/\d/g, function (d) { return FA[+d]; }); };
  var SUP = { "-": "\u207B", 0: "\u2070", 1: "\u00B9", 2: "\u00B2", 3: "\u00B3", 4: "\u2074", 5: "\u2075", 6: "\u2076", 7: "\u2077", 8: "\u2078", 9: "\u2079" };
  /* نمایش علمی: 4.6×10⁻⁴ */
  SIM.sci = function (x, d) {
    if (!isFinite(x)) return "\u2014"; if (x === 0) return SIM.fa("0");
    var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e), t = m.toFixed(d == null ? 1 : d);
    if (Math.abs(+t) >= 10) { e++; t = (m / 10).toFixed(d == null ? 1 : d); }
    return SIM.fa(t) + "\u00D7\u06F1\u06F0" + String(e).split("").map(function (c) { return SUP[c]; }).join("");
  };
  /* درصد از کسر: اگر خیلی کوچک بود به‌صورت علمی */
  SIM.pct = function (frac) {
    var v = frac * 100, a = Math.abs(v);
    return (a >= 0.01 || a === 0 ? SIM.fa(v === 0 ? "0" : v.toPrecision(2)) : SIM.sci(v, 1)) + "\u066A";
  };
  /* عدد با جداکنندهٔ هزارگان فارسی؛ اعشار را با «٫» می‌نویسد */
  SIM.fmt = function (n, dec) {
    if (!isFinite(n)) return "—";
    var s = dec != null ? n.toFixed(dec) : String(n), neg = s[0] === "-"; if (neg) s = s.slice(1);
    var p = s.split("."), i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
    return SIM.fa((neg ? "-" : "") + i + (p[1] ? "٫" + p[1] : ""));
  };
  SIM.reducedMotion = !!(root.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* تم سایت: کلید tia_theme در localStorage */
  try { var t = localStorage.getItem("tia_theme"); if (t === "light") document.body.classList.add("light"); } catch (e) {}
  SIM.themeButton = function (btn) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      document.body.classList.toggle("light");
      try { localStorage.setItem("tia_theme", document.body.classList.contains("light") ? "light" : "dark"); } catch (e) {}
    });
  };

  SIM.fullscreen = function (btn, el) {
    if (!btn) return;
    if (!el.requestFullscreen) { btn.hidden = true; return; }
    btn.addEventListener("click", function () {
      if (document.fullscreenElement === el) document.exitFullscreen(); else el.requestFullscreen().catch(function () {});
    });
    document.addEventListener("fullscreenchange", function () {
      btn.textContent = document.fullscreenElement === el ? "خروج از تمام‌صفحه" : "تمام‌صفحه";
    });
  };
  SIM.savePNG = function (btn, canvas, name) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      canvas.toBlob(function (b) {
        if (!b) return;
        var u = URL.createObjectURL(b), a = document.createElement("a");
        a.href = u; a.download = (name || "tia-sim") + ".png"; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
      }, "image/png");
    });
  };
  /* نمایش پیام وقتی Worker یا WebGL در دسترس نیست */
  SIM.unsupported = function (msg) {
    var m = document.getElementById("spMain") || document.body, d = document.createElement("div");
    d.className = "sp-warn"; d.setAttribute("role", "alert"); d.textContent = msg;
    m.insertBefore(d, m.firstChild);
  };
  /* ارتباط لغزنده و خروجی متنی */
  SIM.bindRange = function (input, out, f) {
    var upd = function () { out.textContent = f ? f(+input.value) : SIM.fmt(+input.value); };
    input.addEventListener("input", upd); upd(); return upd;
  };
  /* کنترل بوم با نشانگر: کشیدن برای جابه‌جایی، چرخ برای بزرگ‌نمایی، دو انگشت برای بزرگ‌نمایی */
  SIM.pointer = function (el, h) {
    var pts = {}, last = null, pinch = 0;
    function rel(e) { var r = el.getBoundingClientRect(); return { x: (e.clientX - r.left) * el.width / r.width, y: (e.clientY - r.top) * el.height / r.height }; }
    el.addEventListener("pointerdown", function (e) { el.setPointerCapture(e.pointerId); pts[e.pointerId] = rel(e); last = rel(e); if (h.down) h.down(rel(e), e); });
    el.addEventListener("pointermove", function (e) {
      var p = rel(e), ids = Object.keys(pts);
      if (pts[e.pointerId]) {
        pts[e.pointerId] = p;
        if (ids.length === 2 && h.zoom) {
          var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch) h.zoom(d / pinch, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); pinch = d; return;
        }
        if (h.drag && last) h.drag(p.x - last.x, p.y - last.y, p, e);
        last = p;
      } else if (h.move) h.move(p, e);
    });
    function up(e) { delete pts[e.pointerId]; pinch = 0; last = null; if (h.up) h.up(rel(e), e); }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", function (e) { if (h.leave) h.leave(e); });
    if (h.zoom) el.addEventListener("wheel", function (e) { e.preventDefault(); h.zoom(Math.exp(-e.deltaY * 0.0015), rel(e)); }, { passive: false });
  };
})(window);
