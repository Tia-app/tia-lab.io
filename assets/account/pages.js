/* صفحه‌های حساب کاربری. همهٔ دادهٔ سرور با textContent نمایش داده می‌شود. */
(() => {
  "use strict";
  const page = document.body.dataset.page, main = document.getElementById("a-main");
  try { if (localStorage.getItem("tia_theme") === "light") document.documentElement.classList.add("light"); } catch (_) { }

  const h = (tag, attrs, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k in n && typeof v === "boolean") n[k] = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...children.flat().filter(c => c != null && c !== false));
    return n;
  };
  const show = (...nodes) => main.replaceChildren(...nodes.filter(Boolean));
  const card = (title, ...body) => h("section", { class: "card" }, title && h("h2", null, title), ...body);
  const fa = n => Number(n).toLocaleString("fa-IR", { useGrouping: false });
  const date = t => new Date(t).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
  const dateTime = t => new Date(t).toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short" });
  const go = p => location.assign("../" + p + "/");
  const Art = window.TiaArt, D3 = window.Tia3D;

  /* فقط برای مدیر: دیدن و رسیدگی به گزارش‌های گفتگو. سرور هم نقش را بررسی می‌کند. */
  function reportsCard() {
    const note = h("p", { class: "msg", role: "status" }), box = h("div", null, h("p", { class: "muted" }, "در حال دریافت گزارش‌ها…"));
    const fail = e => { note.textContent = errorText(e); note.className = "msg error"; };
    const action = (label, run, cls) => h("button", { type: "button", class: cls, onclick: async e => {
      e.currentTarget.disabled = true; note.textContent = "";
      try { await run(); await load(); } catch (err) { fail(err); await load().catch(fail); }
    } }, label);
    async function load() {
      const { reports } = await window.TiaAccount.call("/admin/reports");
      box.replaceChildren(reports.length ? h("ul", { class: "list" }, reports.map(r => h("li", null,
        h("div", null, h("b", { dir: "auto" }, r.message), h("p", { class: "muted" }, `فرستنده: ${r.reported || "حذف‌شده"} · گزارش‌دهنده: ${r.reporter || "حذف‌شده"} · ${dateTime(r.createdAt)}`), r.reason ? h("p", { dir: "auto" }, r.reason) : null),
        h("div", { class: "row" },
          r.reportedId ? action(r.reportedStatus === "disabled" ? "فعال‌کردن حساب" : "مسدودکردن حساب", async () => {
            const disabled = r.reportedStatus !== "disabled";
            if (disabled && !confirm(`حساب ${r.reported} مسدود شود؟`)) return;
            await window.TiaAccount.call(`/admin/users/${r.reportedId}/status`, { method: "POST", body: { disabled } });
          }, "danger") : null,
          action("بستن گزارش", () => window.TiaAccount.call("/admin/reports/" + r.id, { method: "DELETE" })))))) : h("p", { class: "muted" }, "گزارشی در انتظار رسیدگی نیست."));
    }
    load().catch(e => { box.replaceChildren(); fail(e); });
    return card("گزارش‌های گفتگو (مدیر)", note, box);
  }

  /* امتیاز و سطح فقط از دادهٔ واقعی حساب محاسبه می‌شود */
  function scores(progress) {
    const seen = progress.items.length, done = progress.items.filter(i => i.done).length;
    const correct = progress.quizzes.reduce((n, q) => n + q.correct, 0);
    const xp = seen * 10 + done * 30 + correct * 2, level = Math.floor(Math.sqrt(xp / 50)) + 1;
    return { seen, done, correct, xp, level, from: 50 * (level - 1) ** 2, to: 50 * level ** 2 };
  }
  const isoDay = t => new Date(t + 210 * 60000).toISOString().slice(0, 10); /* تقویم ایران */
  function streak(days) {
    const set = new Set(days), now = Date.now();
    let t = set.has(isoDay(now)) ? now : now - 864e5, current = 0;
    while (set.has(isoDay(t))) { current++; t -= 864e5; }
    let best = 0, run = 0, last = null;
    for (const d of [...set].sort()) {
      run = last && Date.parse(d) - Date.parse(last) === 864e5 ? run + 1 : 1;
      best = Math.max(best, run); last = d;
    }
    return { current, best: Math.max(best, current) };
  }
  const gauge = (value, max, label, caption) => h("div", { class: "gauge" },
    Art.svg(`<circle cx="50" cy="50" r="42" class="g-bg"/>` + (!value ? "" : `<circle cx="50" cy="50" r="42" class="g-fg" pathLength="100" stroke-dasharray="${max ? Math.min(100, 100 * value / max) : 0} 100" transform="rotate(-90 50 50)"/>`), "0 0 100 100", "gauge-svg"),
    h("b", null, label), h("small", null, caption));

  function radar(labels, values) {
    const n = labels.length, point = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [200 + r * Math.cos(a), 160 + r * Math.sin(a)]; };
    const poly = r => labels.map((_, i) => point(i, r).join(",")).join(" ");
    const body = [30, 60, 90, 120].map(r => `<polygon points="${poly(r)}" class="grid"/>`).join("")
      + labels.map((_, i) => `<line x1="200" y1="160" x2="${point(i, 120)[0]}" y2="${point(i, 120)[1]}" class="grid"/>`).join("")
      + `<polygon points="${values.map((v, i) => point(i, 4 + 116 * v).join(",")).join(" ")}" class="area"/>`
      + labels.map((l, i) => { const [x, y] = point(i, 142); return `<text x="${x}" y="${y + 4}" text-anchor="middle">${l}</text>`; }).join("");
    const svg = Art.svg(body, "0 0 400 320", "radar");
    svg.removeAttribute("aria-hidden"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "نمودار پیشرفت در آزمایشگاه‌ها");
    return svg;
  }
  function heatmap(days) {
    const set = new Set(days), now = Date.now(), weekday = (new Date(now + 210 * 60000).getUTCDay() + 1) % 7; /* شنبه = ۰ */
    const cells = [];
    for (let i = 16 * 7 + weekday; i >= 0; i--) {
      const t = now - i * 864e5, on = set.has(isoDay(t));
      cells.push(h("i", { class: on ? "on" : "", title: date(t) + (on ? " — فعال" : "") }));
    }
    return h("div", { class: "heat", role: "img", "aria-label": `${fa(set.size)} روز فعالیت ثبت شده` }, cells);
  }
  function quizChart(quizzes) {
    const last = quizzes.slice(0, 12).reverse();
    const body = [0, 50, 100].map(v => `<line x1="0" y1="${110 - v}" x2="360" y2="${110 - v}" class="grid"/>`).join("")
      + last.map((q, i) => { const v = q.total ? 100 * q.correct / q.total : 0; return `<rect x="${i * 30 + 6}" y="${110 - Math.max(2, v)}" width="18" height="${Math.max(2, v)}" rx="5" class="bar"/>`; }).join("");
    const svg = Art.svg(body, "0 0 360 114", "quizchart");
    svg.removeAttribute("aria-hidden"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "درصد درست آزمون‌های اخیر");
    return svg;
  }
  function badges(s, progress, marks, days) {
    const labs = new Set(progress.items.map(i => i.key.split("/")[0])).size, best = streak(days).best;
    return [
      ["spark", "اولین قدم", "یک بخش را ببین", s.seen, 1], ["search", "کاوشگر", "۲۰ بخش ببین", s.seen, 20], ["eye", "جهان‌گرد", "از ۵ آزمایشگاه دیدن کن", labs, 5],
      ["check", "پشتکار", "۱۰ بخش را تمام کن", s.done, 10], ["poll", "آزمون‌دهنده", "اولین آزمون", progress.quizzes.length, 1], ["spark", "تیزهوش", "۱۰۰ پاسخ درست", s.correct, 100],
      ["bookmark", "گنجینه‌دار", "۵ بخش را نشان کن", marks.length, 5], ["clock", "منظم", "۳ روز پشت سر هم", best, 3], ["bell", "خستگی‌ناپذیر", "۷ روز پشت سر هم", best, 7]
    ].map(([symbol, name, how, have, need]) => ({ symbol, name, how, have: Math.min(have, need), need, ok: have >= need }));
  }
  const badgeGrid = list => h("div", { class: "badges" }, list.map((b, i) => D3.tilt(h("div", { class: "badge-item" + (b.ok ? " ok" : "") },
    h("span", { class: "medal3d" }, D3.el("medal", { unlocked: b.ok, phase: i, fallback: Art.medal(b.symbol, b.ok) }), Art.icon(b.symbol)),
    h("b", null, b.name), h("small", null, b.ok ? "گرفته شد" : `${b.how} (${fa(b.have)} از ${fa(b.need)})`)), 18)));

  /* کارت دستاورد به‌صورت تصویر؛ فقط نام نمایشی و عددها */
  function shareCard(user, s, days, earned) {
    const c = h("canvas", { width: 1000, height: 560 }), x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 1000, 560); g.addColorStop(0, "#2a1670"); g.addColorStop(1, "#0b0b14");
    x.fillStyle = g; x.fillRect(0, 0, 1000, 560);
    x.strokeStyle = "#7b5cff55"; x.lineWidth = 3;
    for (const a of [-0.3, 0.8, 1.9]) { x.beginPath(); x.ellipse(170, 170, 230, 80, a, 0, 2 * Math.PI); x.stroke(); }
    x.direction = "rtl"; x.textAlign = "right"; x.fillStyle = "#c8b4ff";
    x.font = "700 30px Vazirmatn, Tahoma"; x.fillText("آزمایشگاه تیا · کارت دستاورد", 940, 80);
    x.fillStyle = "#fff"; x.font = "800 58px Vazirmatn, Tahoma"; x.fillText(user.displayName, 940, 190, 880);
    x.font = "600 34px Vazirmatn, Tahoma";
    [`سطح ${fa(s.level)} · ${fa(s.xp)} امتیاز`, `${fa(s.done)} بخش انجام‌شده از ${fa(s.seen)} بخش دیده‌شده`, `${fa(streak(days).best)} روز پیاپی · ${fa(earned)} نشان دستاورد`].forEach((line, i) => x.fillText(line, 940, 300 + i * 70));
    x.fillStyle = "#9c9cb8"; x.font = "400 24px Vazirmatn, Tahoma"; x.fillText(date(Date.now()), 940, 525);
    c.toBlob(blob => { const a = h("a", { download: "tia-lab-card.png", href: URL.createObjectURL(blob) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  }
  const avatarOf = (user, cls = "") => user.avatar ? h("img", { class: "avatar " + cls, src: user.avatar, alt: "تصویر پروفایل" }) : h("div", { class: `avatar ${Art.tone(user.displayName)} ${cls}` }, [...user.displayName][0]);

  const MESSAGES = {
    network: "ارتباط با سرور حساب برقرار نشد. اینترنت را بررسی کن و دوباره تلاش کن.",
    bad_credentials: "نام کاربری یا رمز عبور درست نیست.",
    username_taken: "این نام کاربری قبلاً گرفته شده است.",
    invalid_username: "نام کاربری باید ۳ تا ۲۴ نویسه باشد: حروف انگلیسی، عدد و _ و با حرف شروع شود.",
    invalid_password: "رمز عبور پذیرفته نشد.",
    invalid_email: "نشانی ایمیل درست نیست.",
    invalid_display_name: "نام نمایشی باید ۱ تا ۴۰ نویسه باشد.",
    invalid_avatar: "تصویر پذیرفته نشد.",
    wrong_password: "رمز فعلی درست نیست.",
    bad_code: "کد نادرست است یا منقضی شده.",
    bad_totp: "کد دومرحله‌ای درست نیست.",
    totp_required: "کد دومرحله‌ای مدیر را وارد کن.",
    email_disabled: "بازیابی با ایمیل روی این سرور فعال نیست؛ از کد بازیابی استفاده کن.",
    email_taken: "این ایمیل قبلاً برای حساب دیگری تأیید شده است.",
    account_disabled: "این حساب غیرفعال شده است.",
    session_expired: "نشست تو تمام شده؛ دوباره وارد شو.",
    unauthorized: "برای دیدن این بخش وارد حسابت شو."
  };
  function errorText(e) {
    if (e && e.code === "rate_limited") return `تلاش‌ها زیاد بود. حدود ${fa(Math.ceil((e.data.retryAfter || 60) / 60))} دقیقهٔ دیگر دوباره امتحان کن.`;
    if (e && e.name === "QuotaExceededError") return "حافظهٔ مرورگر پر است؛ چیزی حذف نشد.";
    return (e && MESSAGES[e.code]) || "مشکلی پیش آمد. کمی بعد دوباره تلاش کن.";
  }

  const message = () => h("p", { class: "msg", role: "status" });
  const say = (node, text, kind = "error") => { node.textContent = text; node.className = "msg " + kind; };

  /* اجرای یک کار با وضعیت «در حال انجام» و نمایش خطا */
  async function busy(button, msg, work) {
    const label = button.textContent;
    button.disabled = true; button.textContent = "صبر کن…"; say(msg, "", "ok");
    try { await work(); }
    catch (e) { say(msg, errorText(e)); }
    finally { button.disabled = false; button.textContent = label; }
  }

  function form(title, fields, submitLabel, onSubmit, footer) {
    const msg = message(), button = h("button", { type: "submit", class: "primary" }, submitLabel);
    const f = h("form", { class: "card", novalidate: true, onsubmit: e => { e.preventDefault(); busy(button, msg, () => onSubmit(f.elements, msg)); } },
      title && h("h2", null, title), ...fields, button, msg, footer);
    return f;
  }
  const field = (label, name, attrs = {}) => h("label", null, label, h("input", { name, ...attrs }));
  const check = (label, name, checked) => h("label", { class: "check" }, h("input", { type: "checkbox", name, checked: !!checked }), label);
  const userField = () => field("نام کاربری", "username", { class: "ltr", autocomplete: "username", autocapitalize: "none", spellcheck: "false", maxlength: 24, required: true });
  const passField = (label, name, auto) => {
    const input = h("input", { name, type: "password", class: "ltr", autocomplete: auto, maxlength: 128, required: true });
    const eye = h("button", { type: "button", class: "eye", "aria-label": "نمایش رمز", "aria-pressed": "false", onclick: () => {
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password"; eye.setAttribute("aria-pressed", String(hidden));
    } }, Art.icon("eye"));
    let meter = null;
    if (auto === "new-password" && name === "password") {
      meter = h("meter", { min: 0, max: 4, low: 2, high: 3, optimum: 4, value: 0, "aria-label": "قدرت رمز", hidden: true });
      input.addEventListener("input", () => { const v = input.value; meter.hidden = !v; meter.value = !v ? 0 : v.length < 10 ? 1 : 2 + (v.length >= 14) + (/\s|[^\p{L}\p{N}]/u.test(v) || (/\p{L}/u.test(v) && /\p{N}/u.test(v))); });
    }
    return h("label", null, label, h("span", { class: "pass" }, input, eye), meter);
  };
  const userName = el => el.username.value.trim().toLowerCase();

  function checkNewPassword(username, password, again) {
    const common = ["1234567890", "0123456789", "password12", "qwertyuiop", "1111111111", "password123"];
    if (password.length < 10) return "رمز عبور باید دست‌کم ۱۰ نویسه باشد.";
    if (password.toLowerCase().includes(username) || common.includes(password.toLowerCase()) || /^(.)\1+$/.test(password)) return "این رمز ساده است؛ رمز دیگری انتخاب کن.";
    if (password !== again) return "تکرار رمز با رمز یکی نیست.";
    return "";
  }
  const stop = (msg, text) => { if (text) say(msg, text); return !!text; };

  function codesCard(codes, onDone) {
    const text = codes.join("\n"), agree = h("input", { type: "checkbox" }), next = h("button", { class: "primary", disabled: true, onclick: onDone }, "ادامه");
    agree.addEventListener("change", () => { next.disabled = !agree.checked; });
    const download = () => {
      const a = h("a", { download: "tia-lab-recovery-codes.txt", href: URL.createObjectURL(new Blob(["کدهای بازیابی آزمایشگاه تیا\n" + text + "\n"], { type: "text/plain" })) });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    return card("کدهای بازیابی تو",
      h("p", null, "این کدها فقط همین یک بار نمایش داده می‌شوند. اگر رمز را فراموش کنی، هر کد یک بار کار می‌کند."),
      h("div", { class: "codes" }, codes.map(c => h("code", null, c))),
      h("div", { class: "row" }, h("button", { onclick: download }, "دانلود فایل"),
        h("button", { onclick: e => navigator.clipboard.writeText(text).then(() => { e.target.textContent = "کپی شد"; }, () => { e.target.textContent = "کپی نشد؛ دستی یادداشت کن"; }) }, "کپی")),
      h("label", { class: "check" }, agree, "کدها را جای امنی ذخیره کردم."), next);
  }

  const welcome = () => h("aside", { class: "welcome" }, D3.el("lab", { cls: "hero lab", fallback: Art.hero() }), h("h2", null, "دانشمند درونت را بیدار کن"),
    h("ul", null, [["chat", "گفتگوی گروهی با هم‌کلاسی‌ها"], ["poll", "پیشرفت، سطح و نشان‌های دستاورد"], ["share", "همگام بین گوشی و رایانه"], ["lock", "حریم خصوصی در اختیار خودت"]].map(([i, s]) => h("li", null, Art.icon(i), s))));

  /* بعد از ورود: پیش از هر همگام‌سازی، دربارهٔ دادهٔ قبلی این دستگاه بپرس */
  async function afterSignIn(A, user) {
    const next = async () => { A.data.switchTo(user.id); try { await A.data.sync(); } catch (_) { } go("dashboard"); };
    if (A.data.owner() === user.id || !A.data.hasGuestData()) return next();
    const msg = message();
    const yes = h("button", { class: "primary", onclick: e => busy(e.target, msg, async () => { await A.data.importGuest(user.id); await next(); }) }, "بله، به حساب من منتقل کن");
    const no = h("button", { onclick: e => busy(e.target, msg, next) }, "نه، جدا بماند");
    show(card("انتقال اطلاعات این دستگاه",
      h("p", null, "روی این دستگاه پیشرفت یا نشان‌هایی از قبل ذخیره شده است. آیا متعلق به خودت است و می‌خواهی در حساب «" + user.username + "» ذخیره شود؟"),
      h("p", { class: "muted" }, "اگر مال شخص دیگری است «جدا بماند» را بزن؛ حذف نمی‌شود و با خروج از حساب دوباره دیده می‌شود."),
      h("div", { class: "row" }, yes, no), msg));
  }

  const PAGES = {
    async login(A) {
      let totp;
      const f = form("ورود به حساب", [userField(), passField("رمز عبور", "password", "current-password"),
        totp = h("label", { hidden: true }, "کد دومرحله‌ای", h("input", { name: "totp", class: "ltr", inputmode: "numeric", autocomplete: "one-time-code", maxlength: 6 })),
        check("مرا در این دستگاه به خاطر بسپار (۳۰ روز)", "remember")], "ورود", async (el, msg) => {
        if (stop(msg, !userName(el) || !el.password.value ? "نام کاربری و رمز را وارد کن." : "")) return;
        try {
          const data = await A.login({ username: userName(el), password: el.password.value, totp: el.totp.value || undefined, remember: el.remember.checked });
          await afterSignIn(A, data.user);
        } catch (e) { if (e.code === "totp_required") totp.hidden = false; throw e; }
      }, h("p", null, h("a", { href: "../register/" }, "ساخت حساب تازه"), " · ", h("a", { href: "../recovery/" }, "رمز را فراموش کرده‌ام")));
      show(welcome(), h("div", null, h("h1", null, "ورود"), f));
    },

    async register(A, { config }) {
      show(welcome(), h("div", null, h("h1", null, "ساخت حساب"), form("", [
        userField(), h("p", { class: "hint" }, "حروف انگلیسی، عدد و _ ؛ بعداً قابل تغییر نیست."),
        field("نام نمایشی (اختیاری)", "displayName", { maxlength: 40, autocomplete: "nickname" }),
        passField("رمز عبور", "password", "new-password"), h("p", { class: "hint" }, "دست‌کم ۱۰ نویسه. چند کلمهٔ پشت سر هم رمز خوبی است."),
        passField("تکرار رمز عبور", "again", "new-password"),
        config.emailEnabled && field("ایمیل (اختیاری، برای بازیابی)", "email", { type: "email", class: "ltr", autocomplete: "email", maxlength: 254 }),
        check("مرا در این دستگاه به خاطر بسپار (۳۰ روز)", "remember")], "ساخت حساب", async (el, msg) => {
        const username = userName(el);
        if (stop(msg, !/^[a-z][a-z0-9_]{2,23}$/.test(username) ? MESSAGES.invalid_username : checkNewPassword(username, el.password.value, el.again.value))) return;
        const data = await A.register({ username, password: el.password.value, displayName: el.displayName.value.trim() || undefined, email: (el.email && el.email.value.trim()) || undefined, remember: el.remember.checked });
        show(h("h1", null, "حساب ساخته شد"), codesCard(data.recoveryCodes, () => afterSignIn(A, data.user).catch(() => go("dashboard"))));
      }, h("p", null, "حساب داری؟ ", h("a", { href: "../login/" }, "ورود")))));
    },

    async recovery(A, { config }) {
      const send = config.emailEnabled && form("دریافت کد با ایمیل", [userField()], "ارسال کد", async (el, msg) => {
        await A.request("/auth/recovery", { method: "POST", body: { username: userName(el) } });
        say(msg, "اگر این حساب ایمیل تأییدشده داشته باشد، کد برایش فرستاده می‌شود. کد را در فرم پایین وارد کن.", "ok");
      });
      const reset = form("تنظیم رمز تازه", [userField(),
        field(config.emailEnabled ? "کد بازیابی یا کد ایمیل" : "کد بازیابی", "code", { class: "ltr", autocomplete: "one-time-code", maxlength: 40 }),
        passField("رمز تازه", "password", "new-password"), passField("تکرار رمز تازه", "again", "new-password")], "تغییر رمز", async (el, msg) => {
        const username = userName(el);
        if (stop(msg, checkNewPassword(username, el.password.value, el.again.value))) return;
        await A.request("/auth/recovery/verify", { method: "POST", body: { username, code: el.code.value.trim(), passKey: await A.passKey(username, el.password.value) } });
        say(msg, "رمز عوض شد و همهٔ نشست‌ها بسته شدند. حالا وارد شو.", "ok");
      }, h("p", null, h("a", { href: "../login/" }, "بازگشت به ورود")));
      show(h("h1", null, "بازیابی حساب"), send, reset);
    },

    async dashboard(A, { user }) {
      const msg = message();
      if (A.data.owner() !== user.id && A.data.hasGuestData()) return afterSignIn(A, user);
      A.data.switchTo(user.id);
      show(h("h1", null, "سلام " + user.displayName), h("p", { class: "a-loading" }, "در حال دریافت اطلاعات…"));
      { try { await A.data.sync(); } catch (e) { say(msg, errorText(e)); } }
      const [progress, marks] = await Promise.all([A.call("/user/progress"), A.call("/user/bookmarks")]);
      const catalog = window.TIA_CATALOG, routes = window.ROUTES;
      const info = key => {
        const [lab, mod] = key.split("/"), li = routes.l.indexOf(lab), mi = li < 0 ? -1 : routes.m[li].indexOf(mod);
        return mi < 0 ? null : { li, lab: catalog[li][0], name: catalog[li][1][mi], href: `../../${lab}/${mod}/` };
      };
      const seen = progress.items.filter(i => info(i.key));
      const total = catalog.reduce((n, l) => n + l[1].length, 0), done = seen.filter(i => i.done).length;
      const item = (key, right) => { const m = info(key); return m && h("li", null, h("a", { href: m.href }, m.lab + " / " + m.name), h("span", { class: "muted" }, right)); };
      const listing = (items, empty) => items.length ? h("ul", { class: "list" }, items) : h("p", { class: "muted" }, empty);
      const stat = (label, value, symbol) => h("div", { class: "stat" }, Art.icon(symbol), h("b", null, value), label);
      const kinds = { exam: "آزمون", mock: "آزمون آزمایشی", practice: "تمرین" };
      const days = progress.days || [], s = scores({ items: seen, quizzes: progress.quizzes }), run = streak(days);
      const medals = badges(s, { items: seen, quizzes: progress.quizzes }, marks.items, days);
      const perLab = catalog.map((lab, li) => { const mine = seen.filter(i => info(i.key).li === li); return { name: lab[0], route: routes.l[li], total: lab[1].length, seen: mine.length, done: mine.filter(i => i.done).length }; });
      const resume = seen.find(i => !i.done);
      /* پیشنهاد: اولین بخش ندیده از آزمایشگاه‌های کمتر دیده‌شده */
      const known = new Set(seen.map(i => i.key));
      const ideas = perLab.map((l, li) => ({ l, li })).sort((a, b) => a.l.seen / a.l.total - b.l.seen / b.l.total).slice(0, 3).map(({ li }) => {
        const mi = routes.m[li].findIndex(m => !known.has(routes.l[li] + "/" + m));
        return mi < 0 ? null : h("a", { class: "idea " + Art.tone(catalog[li][0]), href: `../../${routes.l[li]}/${routes.m[li][mi]}/` }, h("small", null, catalog[li][0]), h("b", null, catalog[li][1][mi]));
      });

      const activity = seen.slice(0, 10).map(i => ({ t: i.lastAt, node: item(i.key, dateTime(i.lastAt)) }))
        .concat(progress.quizzes.slice(0, 10).map(q => ({ t: q.takenAt, node: h("li", null, h("span", null, `${kinds[q.kind] || "آزمون"}: ${fa(q.correct)} از ${fa(q.total)}`), h("span", { class: "muted" }, dateTime(q.takenAt))) })))
        .sort((a, b) => b.t - a.t).slice(0, 10).map(x => x.node);

      const stage = h("section", { class: "lab-stage" }, D3.el("lab", { cls: "lab", label: "آزمایشگاه سه‌بعدی تو", fallback: Art.hero() }));
      const heroCard = h("section", { class: "card hero-card" },
        avatarOf(user),
        h("div", { class: "who" }, h("h1", null, "سلام " + user.displayName), user.bio ? h("p", { dir: "auto" }, user.bio) : null,
          h("p", { class: "muted" }, `@${user.username} · عضو از ${date(user.createdAt)}`),
          h("div", { class: "level" }, h("b", null, "سطح " + fa(s.level)), h("progress", { max: s.to - s.from, value: s.xp - s.from, "aria-label": "پیشرفت تا سطح بعد" }), h("small", null, `${fa(s.xp)} امتیاز · ${fa(s.to - s.xp)} تا سطح بعد`))),
        h("div", { class: "streak", title: "روزهای پشت سر هم" }, D3.el("volcano", { fallback: Art.sticker("volcano") }), h("b", null, fa(run.current)), h("small", null, "روز پیاپی")));

      const quick = h("div", { class: "quick" }, [["../chat/", "chat", "گفتگوها"], ["../../quiz/", "poll", "آزمون"], ["../../ai-chat/", "spark", "دستیار تیا"], ["../../", "home", "آزمایشگاه‌ها"]]
        .map(([href, symbol, label]) => h("a", { href }, Art.icon(symbol), label)));

      show(stage, heroCard, msg, quick,
        user.role === "admin" ? reportsCard() : null,
        user.recoveryCodesLeft < 3 && user.role !== "admin" ? h("p", { class: "msg error" }, "کدهای بازیابی رو به پایان است؛ از تنظیمات کد تازه بساز.") : null,
        h("div", { class: "stats" }, stat("بخش دیده‌شده", fa(seen.length), "eye"), stat("بخش انجام‌شده", fa(s.done), "check"), stat("آزمون", fa(progress.quizzes.length), "poll"), stat("نشان", fa(marks.items.length), "bookmark")),
        card("منظومهٔ آزمایشگاه‌ها", D3.el("labs", { cls: "orbit", label: "نمای سه‌بعدی پیشرفت در آزمایشگاه‌ها", labs: perLab.map(l => ({ label: l.name, value: l.total ? (l.seen + l.done) / (2 * l.total) : 0, href: `../../${l.route}/` })) }),
          h("p", { class: "muted" }, "با انگشت یا موس بچرخان؛ روی هر سیاره بزن تا وارد آن آزمایشگاه شوی. هرچه بیشتر پیشرفت کنی، سیاره‌اش بزرگ‌تر و درخشان‌تر می‌شود.")),
        h("div", { class: "cols" },
          card("پیشرفت آموزشی", h("div", { class: "gauges" }, gauge(s.done, total, fa(Math.round(100 * s.done / total)) + "٪", "انجام‌شده"), gauge(seen.length, total, fa(Math.round(100 * seen.length / total)) + "٪", "دیده‌شده")),
            h("p", null, `${fa(s.done)} از ${fa(total)} بخش انجام شده`),
            resume ? h("a", { class: "btn primary", href: info(resume.key).href }, "ادامه بده: " + info(resume.key).name) : null),
          card("نقشهٔ مهارت‌ها", radar(perLab.map(l => l.name), perLab.map(l => l.total ? (l.seen + l.done) / (2 * l.total) : 0)))),
        card("قدم بعدی", h("div", { class: "ideas" }, ideas)),
        card("تقویم فعالیت", heatmap(days), h("p", { class: "muted" }, `${fa(days.length)} روز فعال · بهترین رکورد پیاپی: ${fa(run.best)}`)),
        card("نشان‌های دستاورد", badgeGrid(medals), h("button", { onclick: () => shareCard(user, s, days, medals.filter(b => b.ok).length) }, "دانلود کارت دستاورد")),
        h("div", { class: "cols" },
          card("نتیجهٔ آزمون‌ها", progress.quizzes.length ? quizChart(progress.quizzes) : h("p", { class: "muted" }, "هنوز آزمونی ثبت نشده است."),
            listing(progress.quizzes.slice(0, 8).map(q => h("li", null, h("span", null, `${kinds[q.kind] || "آزمون"}: ${fa(q.correct)} از ${fa(q.total)}`), h("span", { class: "muted" }, dateTime(q.takenAt)))), "")),
          card("فعالیت‌های اخیر", listing(activity, "هنوز فعالیتی ثبت نشده است."))),
        card("آزمایشگاه‌ها", h("div", { class: "labs" }, perLab.map(l => h("a", { class: "lab", href: `../../${l.route}/` }, h("span", { class: "dot " + Art.tone(l.name) }), h("b", null, l.name),
          h("progress", { max: l.total, value: l.done, "aria-label": l.name }), h("small", null, `${fa(l.seen)} دیده‌شده · ${fa(l.done)} انجام‌شده از ${fa(l.total)}`))))),
        h("div", { class: "cols" },
          card("بخش‌های مشاهده‌شده", listing(seen.slice(0, 30).map(i => item(i.key, i.done ? "انجام شد" : "دیده شد")), "هنوز بخشی را ندیده‌ای.")),
          card("نشان‌شده‌ها", listing(marks.items.map(m => item(m.key, date(m.createdAt))).filter(Boolean), "بخشی را نشان نکرده‌ای."))));
      main.querySelectorAll(".stat,.lab,.idea,.hero-card .avatar").forEach(n => D3.tilt(n, 14));
    },

    async profile(A, { user }) {
      let avatar;
      const picture = src => avatarOf({ ...user, avatar: src }, "big");
      const preview = h("div", { class: "preview" }, picture(user.avatar));
      const setAvatar = canvas => {
        avatar = canvas.toDataURL("image/webp", 0.8);
        if (!avatar.startsWith("data:image/webp")) avatar = canvas.toDataURL("image/jpeg", 0.8);
        preview.replaceChildren(picture(avatar));
        saveAvatar(avatar);
      };
      /* تصویر همان لحظه ذخیره می‌شود؛ فقط آخرین انتخاب */
      const avatarMsg = message();
      let wait = 0;
      const saveAvatar = value => {
        say(avatarMsg, "در حال ذخیرهٔ تصویر…");
        clearTimeout(wait);
        wait = setTimeout(async () => {
          try {
            const data = await A.call("/user/profile", { method: "PATCH", body: { avatar: value } });
            user = data.user;
            await A.updateCachedUser(data.user);
            say(avatarMsg, "تصویر ذخیره شد ✓", "ok");
          } catch (e) { say(avatarMsg, errorText(e)); }
        }, 400);
      };
      const pick = h("input", { type: "file", accept: "image/*", onchange: async e => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          let bitmap;
          try { bitmap = await createImageBitmap(file); }
          catch (_) { const img = new Image(); img.src = URL.createObjectURL(file); await img.decode(); bitmap = img; }
          const side = Math.min(bitmap.width, bitmap.height);
          const canvas = h("canvas", { width: 128, height: 128 });
          canvas.getContext("2d").drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 128, 128);
          setAvatar(canvas);
        } catch (_) { e.target.value = ""; alert("این فایل تصویر خوانا نیست."); }
      } });

      /* آواتارساز: یک شکل علمی روی زمینهٔ رنگی */
      const colors = [["#8b6cff", "#3b1fb0"], ["#22b8d8", "#123a6b"], ["#2fbf86", "#0b3b44"], ["#ff7aa8", "#7a1f55"], ["#f7a843", "#8a2f1a"], ["#2a2a42", "#0b0b14"]];
      let color = 0, shape = null;
      const draw = () => {
        if (!shape) return;
        const svg = Art.sticker(shape);
        svg.setAttribute("width", "200"); svg.setAttribute("height", "200");
        const img = new Image();
        img.onload = () => {
          const canvas = h("canvas", { width: 128, height: 128 }), x = canvas.getContext("2d"), g = x.createLinearGradient(0, 0, 128, 128);
          g.addColorStop(0, colors[color][0]); g.addColorStop(1, colors[color][1]);
          x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.drawImage(img, 16, 16, 96, 96);
          setAvatar(canvas);
        };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      };
      const builder = card("آواتار علمی بساز",
        h("div", { class: "shapes" }, Art.stickers.map(s => h("button", { type: "button", class: "shape", "aria-label": "آواتار " + s.label, title: s.label, onclick: () => { shape = s.id; draw(); } }, Art.sticker(s.id)))),
        h("div", { class: "swatches" }, colors.map((_, i) => h("button", { type: "button", class: "swatch sw" + i, "aria-label": "رنگ " + fa(i + 1), onclick: () => { color = i; if (!shape) shape = "atom"; draw(); } }))),
        h("p", { class: "muted" }, "تصویر همان لحظه ذخیره می‌شود."));

      const bio = h("textarea", { name: "bio", rows: 3, maxlength: 160, dir: "auto", placeholder: "مثلاً: عاشق ستاره‌شناسی‌ام" });
      bio.value = user.bio || "";
      const [progress, marks] = await Promise.all([A.call("/user/progress"), A.call("/user/bookmarks")]);
      const s = scores(progress), medals = badges(s, progress, marks.items, progress.days || []).filter(b => b.ok);

      show(h("h1", null, "پروفایل"),
        h("section", { class: "card cover" }, h("div", { class: "cover-art" }, D3.el("lab", { cls: "lab", fallback: Art.hero() })), D3.tilt(preview, 24), h("h2", null, user.displayName),
          h("p", { class: "muted" }, `@${user.username} · عضو از ${date(user.createdAt)} · سطح ${fa(s.level)} · ${user.status === "active" ? "فعال" : "غیرفعال"}`),
          medals.length ? h("div", { class: "mini-medals" }, medals.map(b => h("span", { title: b.name }, Art.medal(b.symbol, true)))) : null, avatarMsg),
        h("div", { class: "cols" },
          form("ویرایش", [field("نام نمایشی", "displayName", { value: user.displayName, maxlength: 40 }), h("label", null, "دربارهٔ من (هم‌گفتگوها می‌بینند)", bio),
            h("label", null, "تصویر دلخواه (مربع و کوچک می‌شود)", pick), user.avatar && check("حذف تصویر فعلی", "remove")], "ذخیره", async (el, msg) => {
            const body = { displayName: el.displayName.value, bio: el.bio.value.trim() };
            if (el.remove && el.remove.checked) body.avatar = null; else if (avatar) body.avatar = avatar;
            const data = await A.call("/user/profile", { method: "PATCH", body });
            user = data.user;
            await A.updateCachedUser(data.user);
            preview.replaceChildren(picture(data.user.avatar));
            say(msg, "ذخیره شد.", "ok");
          }, h("p", { class: "muted" }, "نشانی، شمارهٔ تلفن یا نام مدرسه را در پروفایل ننویس.")),
          builder));
    },

    async settings(A, { user, config }) {
      const theme = form("تنظیمات شخصی", [h("label", null, "پوسته", h("select", { name: "theme" },
        h("option", { value: "dark" }, "تیره"), h("option", { value: "light" }, "روشن")))], "ذخیره", async (el, msg) => {
        await A.call("/user/profile", { method: "PATCH", body: { settings: { theme: el.theme.value } } });
        localStorage.setItem("tia_theme", el.theme.value);
        document.documentElement.classList.toggle("light", el.theme.value === "light");
        say(msg, "ذخیره شد.", "ok");
      });
      let current = "dark";
      try { current = localStorage.getItem("tia_theme") || user.settings.theme || "dark"; } catch (_) { }
      theme.elements.theme.value = current;

      const privacy = form("حریم خصوصی گفتگو", [h("label", null, "چه کسی می‌تواند گفتگوی خصوصی تازه با من شروع کند؟", h("select", { name: "dm" },
        h("option", { value: "shared" }, "فقط هم‌گروهی‌هایم (پیشنهادی)"), h("option", { value: "everyone" }, "هر کسی که نام کاربری‌ام را بداند"), h("option", { value: "nobody" }, "هیچ‌کس")))], "ذخیرهٔ حریم خصوصی", async (el, msg) => {
        await A.call("/user/profile", { method: "PATCH", body: { dmPolicy: el.dm.value } });
        say(msg, "ذخیره شد.", "ok");
      }, h("p", { class: "muted" }, "گفتگوهایی که از قبل داری باز می‌مانند؛ برای بستنشان «مسدودکردن» را بزن."));
      privacy.elements.dm.value = user.dmPolicy || "shared";

      const receipts = form("آخرین حضور و خوانده‌شدن", [check("آخرین حضور من پنهان باشد", "hideOnline", user.hideOnline), check("تیک خوانده‌شدن فرستاده نشود", "hideRead", user.hideRead)], "ذخیرهٔ این دو", async (el, msg) => {
        await A.call("/user/profile", { method: "PATCH", body: { hideOnline: el.hideOnline.checked, hideRead: el.hideRead.checked } });
        say(msg, "ذخیره شد.", "ok");
      }, h("p", { class: "muted" }, "هرچه را پنهان کنی، مال دیگران را هم نمی‌بینی."));

      const password = form("تغییر رمز عبور", [passField("رمز فعلی", "old", "current-password"), passField("رمز تازه", "password", "new-password"), passField("تکرار رمز تازه", "again", "new-password")],
        "تغییر رمز", async (el, msg) => {
          if (stop(msg, checkNewPassword(user.username, el.password.value, el.again.value))) return;
          await A.call("/user/password", { method: "POST", body: { passKey: await A.passKey(user.username, el.old.value), newPassKey: await A.passKey(user.username, el.password.value) } });
          el.old.value = el.password.value = el.again.value = "";
          say(msg, "رمز عوض شد و نشست‌های دیگر بسته شدند.", "ok");
        });

      let email;
      if (config.emailEnabled) {
        const status = h("p", null, user.email ? `ایمیل: ${user.email} (${user.emailVerified ? "تأیید شده" : "تأیید نشده"})` : "ایمیلی ثبت نشده است.");
        email = h("div", null,
          form("ایمیل بازیابی", [status, field("ایمیل تازه (خالی = حذف)", "email", { type: "email", class: "ltr", maxlength: 254 }), passField("رمز فعلی", "old", "current-password")],
            "ثبت و ارسال کد", async (el, msg) => {
              const data = await A.call("/user/email", { method: "POST", body: { email: el.email.value.trim() || null, passKey: await A.passKey(user.username, el.old.value) } });
              el.old.value = "";
              status.textContent = data.user.email ? `ایمیل: ${data.user.email} (تأیید نشده)` : "ایمیلی ثبت نشده است.";
              say(msg, !data.user.email ? "ایمیل حذف شد." : data.codeSent ? "کد تأیید فرستاده شد." : "ایمیل ثبت شد ولی ارسال کد ناموفق بود؛ بعداً دوباره تلاش کن.", data.user.email && !data.codeSent ? "error" : "ok");
            }),
          form("", [field("کد تأیید ایمیل", "code", { class: "ltr", autocomplete: "one-time-code", maxlength: 20 })], "تأیید ایمیل", async (el, msg) => {
            const data = await A.call("/user/email/verify", { method: "POST", body: { code: el.code.value.trim() } });
            status.textContent = `ایمیل: ${data.user.email} (تأیید شده)`;
            say(msg, "ایمیل تأیید شد.", "ok");
          }));
      } else email = card("ایمیل بازیابی", h("p", { class: "muted" }, "ارسال ایمیل روی این سرور فعال نیست. برای بازیابی حساب از کدهای بازیابی استفاده کن."));

      const codesBox = h("div");
      if (user.role !== "admin") codesBox.append(form("کدهای بازیابی", [h("p", null, `${fa(user.recoveryCodesLeft)} کد استفاده‌نشده داری. ساخت کدهای تازه، قبلی‌ها را باطل می‌کند.`), passField("رمز فعلی", "old", "current-password")],
        "ساخت کدهای تازه", async el => {
          const data = await A.call("/user/recovery-codes", { method: "POST", body: { passKey: await A.passKey(user.username, el.old.value) } });
          codesBox.replaceChildren(codesCard(data.recoveryCodes, () => location.reload()));
        }));

      const sessionList = h("ul", { class: "list" }), sessionMsg = message();
      const loadSessions = async () => {
        const data = await A.call("/user/sessions");
        sessionList.replaceChildren(...data.items.map(s => h("li", null,
          h("span", null, describe(s.userAgent) + (s.current ? " (همین دستگاه)" : ""), h("br"), h("small", { class: "muted" }, "آخرین فعالیت: " + dateTime(s.lastUsedAt))),
          !s.current && h("button", { class: "danger", onclick: e => busy(e.target, sessionMsg, async () => { await A.call("/user/sessions/" + s.id, { method: "DELETE" }); await loadSessions(); }) }, "بستن"))));
      };
      const describe = ua => {
        const os = /Android/.test(ua) ? "اندروید" : /iPhone|iPad/.test(ua) ? "iOS" : /Windows/.test(ua) ? "ویندوز" : /Mac OS/.test(ua) ? "مک" : /Linux/.test(ua) ? "لینوکس" : "دستگاه ناشناس";
        const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "مرورگر";
        return os + " · " + browser;
      };

      let guest = null;
      if (A.data.hasGuestData()) {
        const msg = message();
        guest = card("اطلاعات مهمان روی این دستگاه", h("p", null, "داده‌هایی که بدون حساب ذخیره شده‌اند هنوز منتقل نشده‌اند. فقط اگر مال خودت است منتقلشان کن."),
          h("button", { onclick: e => busy(e.target, msg, async () => { await A.data.importGuest(user.id); try { await A.data.sync(); } catch (_) { } say(msg, "منتقل شد.", "ok"); e.target.remove(); }) }, "انتقال به حساب من"), msg);
      }

      const outMsg = message(), wipe = h("input", { type: "checkbox" });
      const leave = everywhere => e => busy(e.target, outMsg, async () => {
        if (wipe.checked && !confirm("تخته‌ها، گزارش مأموریت‌ها و گفت‌وگوهای هوش مصنوعی فقط روی همین دستگاه‌اند و پاک می‌شوند. ادامه می‌دهی؟")) return;
        await A.data.signOut({ everywhere, wipe: wipe.checked });
        location.assign("../../");
      });
      const logout = card("خروج",
        h("label", { class: "check" }, wipe, "دادهٔ حساب من از این دستگاه پاک شود (برای رایانهٔ مشترک)"),
        h("div", { class: "row" }, h("button", { class: "primary", onclick: leave(false) }, "خروج از حساب"), h("button", { class: "danger", onclick: leave(true) }, "خروج از همهٔ دستگاه‌ها")), outMsg);
      logout.id = "logout";

      show(h("h1", null, "تنظیمات حساب"), guest, privacy, receipts, theme, password, email, codesBox, card("مدیریت نشست‌ها", sessionList, sessionMsg), logout);
      if (location.hash === "#logout") logout.scrollIntoView();
      await loadSessions();
    }
  };

  function nav(signedIn) {
    const items = signedIn ? [["chat", "گفتگوها"], ["dashboard", "داشبورد"], ["profile", "پروفایل"], ["settings", "تنظیمات"]] : [["login", "ورود"], ["register", "ثبت‌نام"], ["recovery", "بازیابی"]];
    document.getElementById("a-nav").replaceChildren(...items.map(([p, label]) => h("a", { href: "../" + p + "/", "aria-current": p === page ? "page" : null }, Art.icon({ chat: "chat", dashboard: "home", profile: "user", settings: "gear", login: "user", register: "plus", recovery: "lock" }[p]), label)));
  }

  async function init() {
    const open = ["login", "register", "recovery"].includes(page);
    if (open) main.classList.add(page === "recovery" ? "narrow" : "auth");
    if (!(await window.TiaAccountBoot)) return show(card("حساب کاربری", h("p", null, "حساب کاربری هنوز راه‌اندازی نشده است."), h("a", { href: "../../" }, "بازگشت به آزمایشگاه")));
    const A = window.TiaAccount;
    if (!window.isSecureContext || !window.indexedDB) return show(card("", h("p", null, "این مرورگر برای ورود امن پشتیبانی لازم را ندارد.")));
    const signedIn = !!(await A.record());
    nav(signedIn);
    if (!open && !signedIn) return go("login");
    if ((page === "login" || page === "register") && signedIn) return go("dashboard");
    const context = {};
    try {
      if (open) context.config = await A.request("/auth/config");
      else {
        const [me, config] = await Promise.all([A.call("/auth/me"), A.request("/auth/config")]);
        context.user = me.user;
        context.config = config;
        await A.updateCachedUser(context.user);
      }
      await PAGES[page](A, context);
    } catch (e) {
      if (e.status === 401 && !open) { await A.forget(); return go("login"); }
      show(card("", h("p", { class: "msg error", role: "alert" }, errorText(e)), h("button", { onclick: () => location.reload() }, "تلاش دوباره")));
      if (e.code === "network") addEventListener("online", () => location.reload(), { once: true });
    }
  }
  init();
})();
