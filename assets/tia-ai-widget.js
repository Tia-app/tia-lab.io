/*! TIA AI chat widget v1.1 | floating chat button for TIA LAB
 *  Usage: <script src="assets/tia-ai-widget.js" defer></script>
 *  Optional attributes on the script tag:
 *    data-api="https://.../chat"   backend address
 *    data-theme="auto|light|dark"  default: auto (follows the site theme)
 *  Open from your own button:  window.TiaAI.open()
 */
(function () {
  var FULL_URL = "ai-chat/";
  try { FULL_URL = new URL("../ai-chat/", document.currentScript.src).href; } catch (e) {}
  "use strict";

  if (window.__tiaAiWidgetLoaded) return;
  window.__tiaAiWidgetLoaded = true;

  var script = document.currentScript;
  var cfg = {
    api: (script && script.getAttribute("data-api")) || "https://tia-ai-api.ghtaha1391.workers.dev/chat",
    theme: (script && script.getAttribute("data-theme")) || "auto"
  };

  var STORE_KEY = "tia-ai-chat-v1";
  var SEEN_KEY = "tia-ai-hint-seen";
  var MAX_MESSAGE = 1000;
  var REQUEST_TIMEOUT_MS = 60000;

  var TEXT = {
    title: "تیا ای‌آی",
    subtitle: "دستیار علمی آزمایشگاه تیا",
    hint: "از تیا ای‌آی بپرس",
    welcome: "سلام! من تیا ای‌آی هستم، دستیار علمی آزمایشگاه تیا. هر سؤال علمی داری بپرس.",
    placeholder: "سؤال علمی‌ات را بنویس",
    send: "ارسال",
    typing: "در حال نوشتن…",
    search: "جست‌وجو در اینترنت (آزمایشی)",
    seePage: "دیدن صفحه: وضعیت آزمایش فعلی را برای تیا ای‌آی بفرست",
    seeNote: "تیا ای‌آی وضعیت این صفحه را دید.",
    disclaimer: "پاسخ‌ها ممکن است اشتباه باشند؛ برای موارد مهم منبع را بررسی کن.",
    openLabel: "باز کردن گفت‌وگو با تیا ای‌آی",
    closeLabel: "بستن گفت‌وگو",
    newLabel: "گفت‌وگوی جدید",
    sourcesTitle: "منابع",
    trusted: "منبع علمی",
    searchFailed: "جست‌وجوی اینترنت در دسترس نبود؛ این پاسخ بدون منبع است.",
    tooLong: "پیام نباید بیشتر از ۱۰۰۰ نویسه باشد.",
    errNetwork: "اتصال به تیا ای‌آی برقرار نشد. اینترنتت را بررسی کن و دوباره امتحان کن.",
    errForbidden: "این صفحه اجازه‌ی استفاده از تیا ای‌آی را ندارد.",
    errFast: "پیام‌ها خیلی سریع ارسال شدند. چند ثانیه صبر کن و دوباره بنویس.",
    errQuota: "سهمیه‌ی امروز تیا ای‌آی تمام شده است. فردا دوباره امتحان کن.",
    errBusy: "تیا ای‌آی الان شلوغ است. چند ثانیه بعد دوباره امتحان کن.",
    errDown: "تیا ای‌آی الان در دسترس نیست. کمی بعد دوباره امتحان کن.",
    errInvalid: "این پیام قابل ارسال نیست. متن را تغییر بده و دوباره امتحان کن.",
    errGeneric: "مشکلی پیش آمد. دوباره امتحان کن."
  };

  var SUGGESTIONS = [
    "فتوسنتز چیست؟",
    "چرا آسمان آبی است؟",
    "تفاوت جرم و وزن چیست؟"
  ];

  var CSS = [
    ":host{display:block}",
    ".tia{--accent:#4a3fd0;--accent-ink:#ffffff;--surface:#ffffff;--ink:#17212b;--muted:#566674;--bubble:#eef0fb;--line:#d7deeb;--link:#4a3fd0;--danger-bg:#fdecec;--danger-ink:#8a1c1c;--shadow:0 12px 40px rgba(10,30,45,.22);",
    "direction:rtl;font-family:inherit;font-size:15px;line-height:1.7;color:var(--ink)}",
    ".tia.dark{--accent:#5b4cff;--accent-ink:#ffffff;--surface:#0e1430;--ink:#e6ebf7;--muted:#a8b3d1;--bubble:#1a2247;--line:#2a3768;--link:#b3a8ff;--danger-bg:#3a1b1b;--danger-ink:#ffc9c9;--shadow:0 12px 40px rgba(0,0,0,.55)}",
    ".tia *{box-sizing:border-box}",
    "button,textarea{font:inherit;color:inherit}",
    "button{cursor:pointer}",
    ":focus-visible{outline:3px solid #f2b705;outline-offset:2px}",
    "@media(max-width:520px){.launcher{width:52px;height:52px;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px))}.hint{display:none}}",

    ".launcher{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:60px;height:60px;border-radius:50%;border:0;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;box-shadow:var(--shadow)}",
    ".launcher svg{width:28px;height:28px}",
    ".hint{position:fixed;right:92px;bottom:calc(32px + env(safe-area-inset-bottom,0px));z-index:2147483000;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-size:14px;box-shadow:var(--shadow);white-space:nowrap}",
    ".hint[hidden]{display:none}",

    ".panel{position:fixed;right:20px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:2147483001;width:min(390px,calc(100vw - 40px));height:min(600px,calc(100vh - 120px));height:min(600px,calc(100dvh - 120px));display:none;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow);overflow:hidden}",
    ".panel.open{display:flex;animation:rise .18s ease-out}",
    "@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
    "@media (prefers-reduced-motion:reduce){.panel.open{animation:none}}",

    ".head{display:flex;align-items:center;gap:8px;padding:12px 14px;background:var(--accent);color:var(--accent-ink)}",
    ".head .titles{flex:1;min-width:0}",
    ".head .t{font-weight:700;font-size:16px;line-height:1.4}",
    ".head .s{font-size:13px;opacity:.92;line-height:1.4}",
    ".icon-btn{width:36px;height:36px;border-radius:10px;border:0;background:transparent;color:inherit;display:grid;place-items:center}",
    ".icon-btn:hover{background:rgba(255,255,255,.18)}",
    ".icon-btn svg{width:20px;height:20px}",

    ".list{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}",
    ".row{display:flex;flex-direction:column;max-width:90%}",
    ".row.user{align-self:flex-start}",
    ".row.bot{align-self:flex-end}",
    ".msg{padding:9px 13px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".row.user .msg{background:var(--accent);color:var(--accent-ink);border-top-right-radius:4px}",
    ".row.bot .msg{background:var(--bubble);border-top-left-radius:4px}",
    ".row.bot .msg.error{background:var(--danger-bg);color:var(--danger-ink)}",
    ".note{margin-top:4px;font-size:13px;color:var(--muted)}",
    ".sources{margin-top:6px;font-size:13px;color:var(--muted)}",
    ".sources ol{margin:4px 0 0;padding:0 18px 0 0}",
    ".sources a{color:var(--link);text-decoration:underline;overflow-wrap:anywhere}",
    ".sources .badge{margin-right:6px;font-size:12px;border:1px solid var(--line);border-radius:6px;padding:0 6px}",

    ".chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}",
    ".chip{border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:6px 12px;font-size:14px}",
    ".chip:hover{border-color:var(--accent)}",

    ".composer{border-top:1px solid var(--line);padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--surface)}",
    ".inputrow{display:flex;gap:8px;align-items:flex-end}",
    "textarea{flex:1;resize:none;max-height:120px;min-height:42px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);line-height:1.6}",
    "textarea::placeholder{color:var(--muted)}",
    ".send{min-width:64px;height:42px;border:0;border-radius:12px;background:var(--accent);color:var(--accent-ink);font-weight:700;padding:0 14px}",
    ".send:disabled{opacity:.55;cursor:default}",
    ".opts{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:13px;color:var(--muted)}",
    ".opts input{width:16px;height:16px;margin:0;accent-color:var(--accent)}",
    ".fine{margin-top:6px;font-size:12px;color:var(--muted);line-height:1.5}",

    "@media (min-width:801px){.launcher{right:auto;left:20px}.hint{right:auto;left:92px}.panel{right:auto;left:20px}}",
    "@media (max-width:480px){",
    ".panel{right:0;left:0;bottom:0;width:100%;height:100vh;height:100dvh;border-radius:0;border:0}",
    ".tia.is-open .launcher,.tia.is-open .hint{display:none}",
    ".hint{right:88px}",
    "}"
  ].join("");

  var ICON_CHAT =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/></svg>';
  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_NEW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  var HTML =
    '<div class="tia">' +
    '<div class="hint" id="hint"></div>' +
    '<button class="launcher" id="launcher" type="button" aria-expanded="false" aria-controls="panel">' + ICON_CHAT + "</button>" +
    '<section class="panel" id="panel" role="dialog" aria-label="' + TEXT.title + '">' +
    '<header class="head">' +
    '<div class="titles"><div class="t">' + TEXT.title + '</div><div class="s">' + TEXT.subtitle + "</div></div>" +
    '<a class="icon-btn" id="full" href="' + FULL_URL + '" aria-label="باز کردن در صفحهٔ کامل" title="باز کردن در صفحهٔ کامل" style="display:grid;place-items:center;text-decoration:none">⤢</a>' +
    '<button class="icon-btn" id="newchat" type="button" aria-label="' + TEXT.newLabel + '" title="' + TEXT.newLabel + '">' + ICON_NEW + "</button>" +
    '<button class="icon-btn" id="close" type="button" aria-label="' + TEXT.closeLabel + '" title="' + TEXT.closeLabel + '">' + ICON_CLOSE + "</button>" +
    "</header>" +
    '<div class="list" id="list" aria-live="polite"></div>' +
    '<div class="composer">' +
    '<div class="inputrow">' +
    '<textarea id="input" rows="1" maxlength="' + MAX_MESSAGE + '" aria-label="' + TEXT.placeholder + '" placeholder="' + TEXT.placeholder + '"></textarea>' +
    '<button class="send" id="send" type="button">' + TEXT.send + "</button>" +
    "</div>" +
    '<label class="opts" id="seeRow" hidden><input type="checkbox" id="seepage" checked><span>' + TEXT.seePage + "</span></label>" +
    '<label class="opts"><input type="checkbox" id="search"><span>' + TEXT.search + "</span></label>" +
    '<div class="fine">' + TEXT.disclaimer + "</div>" +
    "</div>" +
    "</section>" +
    "</div>";

  var state = { open: false, busy: false, msgs: [], search: false };
  var els = {};

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* وضعیت صفحهٔ فعلی (فقط متن کوتاه: عنوان‌ها، لغزنده‌ها، خروجی‌ها، توضیح سه‌بعدی، متن انتخاب‌شده) */
  function pageContext() {
    try {
      var tool = document.querySelector(".tool");
      if (!tool) return null;
      var t = function (n) { return n ? String(n.textContent || "").replace(/\s+/g, " ").trim() : ""; };
      var h1 = tool.querySelector("h1"), kick = tool.querySelector(".kicker");
      var ctx = { module: t(h1).slice(0, 120), lab: "", url: (function () { try { var root = new URL(".", document.baseURI).pathname; return location.pathname.indexOf(root) === 0 ? location.pathname.slice(root.length) : location.pathname; } catch (e) { return ""; } })(), controls: [], readouts: [], headings: [], caption: "", selection: "" };
      var k = t(kick); var m = /^([A-Za-z ]+)\s*\//.exec(k); ctx.lab = m ? m[1].trim() : "";
      tool.querySelectorAll("input[type=range]").forEach(function (r) {
        if (ctx.controls.length >= 12) return;
        var l = r.closest("label"), name = (l && l.childNodes[0] ? l.childNodes[0].textContent : r.id) || "";
        ctx.controls.push({ label: name.trim().slice(0, 60), value: String(r.value).slice(0, 40) });
      });
      tool.querySelectorAll("select, input[type=text], input[type=number]").forEach(function (e) {
        if (ctx.controls.length >= 12 || e.closest(".kdata, .msn, .offpack")) return;
        var l = e.closest("label"), name = (l && l.childNodes[0] ? l.childNodes[0].textContent : e.id) || "";
        if (name.trim()) ctx.controls.push({ label: name.trim().slice(0, 60), value: String(e.value).slice(0, 40) });
      });
      tool.querySelectorAll(".bstat > div").forEach(function (d) {
        if (ctx.readouts.length >= 10) return;
        var b = d.querySelector("b"), sm = d.querySelector("small");
        if (b && sm) ctx.readouts.push({ label: t(sm).slice(0, 60), value: t(b).slice(0, 60) });
      });
      tool.querySelectorAll("h2,h3").forEach(function (h) { if (ctx.headings.length < 6 && !h.closest(".msn")) { var x = t(h); if (x) ctx.headings.push(x.slice(0, 80)); } });
      var cap = tool.querySelector("#d3cap"); if (cap) ctx.caption = t(cap).slice(0, 300);
      var sel = window.getSelection && String(window.getSelection() || "").trim(); if (sel) ctx.selection = sel.slice(0, 300);
      return ctx;
    } catch (e) { return null; }
  }
  window.__tiaPageContext = pageContext;

  function validMsg(m) {
    return m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string";
  }

  function load() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (Array.isArray(data)) state.msgs = data.filter(validMsg).slice(-20);
    } catch (e) {}
  }

  function save() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(state.msgs.slice(-20)));
    } catch (e) {}
  }

  function safeUrl(u) {
    try {
      var x = new URL(u);
      return x.protocol === "https:" || x.protocol === "http:" ? x.href : null;
    } catch (e) {
      return null;
    }
  }

  function renderSources(m) {
    if (!m.sources || !m.sources.length) return null;
    var box = el("div", "sources");
    box.appendChild(el("div", "", TEXT.sourcesTitle));
    var ol = el("ol");
    m.sources.forEach(function (s) {
      var href = safeUrl(s.url);
      if (!href) return;
      var li = el("li");
      var a = el("a", "", (s.title || s.domain || href).slice(0, 120));
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      li.appendChild(a);
      if (s.domain) li.appendChild(el("span", "", " (" + s.domain + ")"));
      if (s.trusted) li.appendChild(el("span", "badge", TEXT.trusted));
      ol.appendChild(li);
    });
    if (!ol.childNodes.length) return null;
    box.appendChild(ol);
    return box;
  }

  function render() {
    var list = els.list;
    list.textContent = "";

    if (!state.msgs.length) {
      var w = el("div", "row bot");
      w.appendChild(el("div", "msg", TEXT.welcome));
      var chips = el("div", "chips");
      SUGGESTIONS.forEach(function (s) {
        var b = el("button", "chip", s);
        b.type = "button";
        b.addEventListener("click", function () {
          send(s);
        });
        chips.appendChild(b);
      });
      w.appendChild(chips);
      list.appendChild(w);
    }

    state.msgs.forEach(function (m) {
      var row = el("div", "row " + (m.role === "user" ? "user" : "bot"));
      var bubble = el("div", "msg" + (m.error ? " error" : ""), m.content);
      bubble.setAttribute("dir", "auto");
      row.appendChild(bubble);
      if (m.note) row.appendChild(el("div", "note", m.note));
      var src = renderSources(m);
      if (src) row.appendChild(src);
      list.appendChild(row);
    });

    if (state.busy) {
      var t = el("div", "row bot");
      t.appendChild(el("div", "msg", TEXT.typing));
      list.appendChild(t);
    }

    els.send.disabled = state.busy;
    list.scrollTop = list.scrollHeight;
  }

  function autosize() {
    var ta = els.input;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }

  function pushError(text) {
    state.msgs.push({ role: "assistant", content: text, error: true });
  }

  function errorText(status, data) {
    var code = data && data.error;
    if (status === 403 || code === "forbidden_origin") return TEXT.errForbidden;
    if (code === "rate_limited_user") return TEXT.errFast;
    if (code === "daily_quota_exhausted") return TEXT.errQuota;
    if (code === "model_busy") return TEXT.errBusy;
    if (status === 400 || code === "invalid_message") return TEXT.errInvalid;
    if (status === 429) return TEXT.errBusy;
    if (status >= 500 || code === "ai_unavailable") return TEXT.errDown;
    return TEXT.errGeneric;
  }

  function send(textArg) {
    var text = (typeof textArg === "string" ? textArg : els.input.value).trim();
    if (!text || state.busy) return;
    if (text.length > MAX_MESSAGE) {
      pushError(TEXT.tooLong);
      render();
      return;
    }

    var history = state.msgs
      .filter(function (m) {
        return !m.error;
      })
      .slice(-6)
      .map(function (m) {
        return { role: m.role, content: m.content };
      });

    state.msgs.push({ role: "user", content: text });
    els.input.value = "";
    autosize();
    state.busy = true;
    render();
    save();

    var ctrl = new AbortController();
    var timer = setTimeout(function () {
      ctrl.abort();
    }, REQUEST_TIMEOUT_MS);

    fetch(cfg.api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: history,
        search: state.search,
        mode: "general",
        context: (els.see && els.see.checked) ? pageContext() : undefined
      }),
      signal: ctrl.signal
    })
      .then(function (r) {
        return r
          .json()
          .catch(function () {
            return {};
          })
          .then(function (d) {
            return { status: r.status, data: d };
          });
      })
      .then(function (res) {
        var d = res.data || {};
        if (d.success && typeof d.answer === "string" && d.answer) {
          var m = { role: "assistant", content: d.answer, sources: d.sources || [] };
          if (state.search && d.searchNote) m.note = TEXT.searchFailed;
          state.msgs.push(m);
        } else {
          pushError(errorText(res.status, d));
        }
      })
      .catch(function () {
        pushError(TEXT.errNetwork);
      })
      .then(function () {
        clearTimeout(timer);
        state.busy = false;
        render();
        save();
        if (state.open) els.input.focus();
      });
  }

  function setOpen(open) {
    state.open = open;
    els.panel.classList.toggle("open", open);
    els.root.classList.toggle("is-open", open);
    els.launcher.setAttribute("aria-expanded", open ? "true" : "false");
    els.launcher.setAttribute("aria-label", open ? TEXT.closeLabel : TEXT.openLabel);
    if (open) {
      els.hint.hidden = true;
      if (els.seeRow) els.seeRow.hidden = !document.querySelector(".tool");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch (e) {}
      render();
      els.input.focus();
    } else {
      els.launcher.focus();
    }
  }

  function siteIsDark() {
    var b = document.body;
    if (b && b.classList.contains("space-theme")) return !b.classList.contains("light");
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function applyTheme() {
    var dark = cfg.theme === "dark" || (cfg.theme === "auto" && siteIsDark());
    els.root.classList.toggle("dark", dark);
  }

  function mount() {
    var host = document.createElement("div");
    host.id = "tia-ai-root";
    var shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = "<style>" + CSS + "</style>" + HTML;
    document.body.appendChild(host);

    els.root = shadow.querySelector(".tia");
    els.hint = shadow.getElementById("hint");
    els.launcher = shadow.getElementById("launcher");
    els.panel = shadow.getElementById("panel");
    els.list = shadow.getElementById("list");
    els.input = shadow.getElementById("input");
    els.send = shadow.getElementById("send");
    els.search = shadow.getElementById("search");
    els.see = shadow.getElementById("seepage");
    els.seeRow = shadow.getElementById("seeRow");
    els.close = shadow.getElementById("close");
    els.newchat = shadow.getElementById("newchat");

    els.hint.textContent = TEXT.hint;
    els.launcher.setAttribute("aria-label", TEXT.openLabel);

    var seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch (e) {}
    els.hint.hidden = seen;
    // راهنما فقط چند ثانیه می‌ماند تا روی کنترل‌های صفحه نیفتد
    if (!seen) {
      var hideHint = function () { els.hint.hidden = true; };
      setTimeout(hideHint, 7000);
      window.addEventListener("scroll", hideHint, { once: true, passive: true });
    }

    applyTheme();
    if (cfg.theme === "auto") {
      // the site adds/removes body classes when the theme is switched
      new MutationObserver(applyTheme).observe(document.body, { attributes: true, attributeFilter: ["class"] });
      if (window.matchMedia) {
        var mq = window.matchMedia("(prefers-color-scheme: dark)");
        if (mq.addEventListener) mq.addEventListener("change", applyTheme);
      }
    }

    load();
    render();

    els.launcher.addEventListener("click", function () {
      setOpen(!state.open);
    });
    els.close.addEventListener("click", function () {
      setOpen(false);
    });
    els.newchat.addEventListener("click", function () {
      if (state.busy) return;
      state.msgs = [];
      save();
      render();
      els.input.focus();
    });
    els.send.addEventListener("click", function () {
      send();
    });
    els.search.addEventListener("change", function () {
      state.search = els.search.checked;
    });
    els.input.addEventListener("input", autosize);
    els.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        send();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.open) setOpen(false);
    });

    window.TiaAI = {
      open: function () {
        setOpen(true);
      },
      close: function () {
        setOpen(false);
      },
      ask: function (text) {
        setOpen(true);
        if (typeof text === "string" && text.trim()) send(text);
      }
    };
  }

  if (document.body) {
    mount();
  } else {
    document.addEventListener("DOMContentLoaded", mount);
  }
})();
