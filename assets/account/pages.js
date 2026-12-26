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
  const go = p => location.assign(p + ".html");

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
  const passField = (label, name, auto) => field(label, name, { type: "password", class: "ltr", autocomplete: auto, maxlength: 128, required: true });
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
      }, h("p", null, h("a", { href: "register.html" }, "ساخت حساب تازه"), " · ", h("a", { href: "recovery.html" }, "رمز را فراموش کرده‌ام")));
      show(h("h1", null, "ورود"), f);
    },

    async register(A, { config }) {
      show(h("h1", null, "ساخت حساب"), form("", [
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
      }, h("p", null, "حساب داری؟ ", h("a", { href: "login.html" }, "ورود"))));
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
      }, h("p", null, h("a", { href: "login.html" }, "بازگشت به ورود")));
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
        return mi < 0 ? null : { li, lab: catalog[li][0], name: catalog[li][1][mi], href: `../${lab}/${mod}/` };
      };
      const seen = progress.items.filter(i => info(i.key));
      const total = catalog.reduce((n, l) => n + l[1].length, 0), done = seen.filter(i => i.done).length;
      const item = (key, right) => { const m = info(key); return m && h("li", null, h("a", { href: m.href }, m.lab + " / " + m.name), h("span", { class: "muted" }, right)); };
      const listing = (items, empty) => items.length ? h("ul", { class: "list" }, items) : h("p", { class: "muted" }, empty);
      const stat = (label, value) => h("div", { class: "stat" }, h("b", null, value), label);
      const kinds = { exam: "آزمون", mock: "آزمون آزمایشی", practice: "تمرین" };

      const activity = seen.slice(0, 10).map(i => ({ t: i.lastAt, node: item(i.key, dateTime(i.lastAt)) }))
        .concat(progress.quizzes.slice(0, 10).map(q => ({ t: q.takenAt, node: h("li", null, h("span", null, `${kinds[q.kind] || "آزمون"}: ${fa(q.correct)} از ${fa(q.total)}`), h("span", { class: "muted" }, dateTime(q.takenAt))) })))
        .sort((a, b) => b.t - a.t).slice(0, 10).map(x => x.node);

      show(h("h1", null, "سلام " + user.displayName), msg,
        h("div", { class: "stats" }, stat("بخش دیده‌شده", fa(seen.length)), stat("بخش انجام‌شده", fa(done)), stat("آزمون", fa(progress.quizzes.length)), stat("نشان", fa(marks.items.length))),
        card("نمای کلی حساب", h("p", null, `نام کاربری: ${user.username} · عضو از ${date(user.createdAt)} · وضعیت: ${user.status === "active" ? "فعال" : "غیرفعال"}`),
          h("p", { class: "row" }, h("a", { href: "profile.html" }, "ویرایش پروفایل"), h("a", { href: "settings.html" }, "تنظیمات و نشست‌ها")),
          user.recoveryCodesLeft < 3 && user.role !== "admin" && h("p", { class: "msg error" }, "کدهای بازیابی رو به پایان است؛ از تنظیمات کد تازه بساز.")),
        card("پیشرفت آموزشی", h("p", null, `${fa(done)} از ${fa(total)} بخش انجام شده`), h("progress", { max: total, value: done, "aria-label": "پیشرفت کل" })),
        card("فعالیت‌های اخیر", listing(activity, "هنوز فعالیتی ثبت نشده است.")),
        card("آزمایشگاه‌ها", h("ul", { class: "list" }, catalog.map((lab, li) => {
          const mine = seen.filter(i => info(i.key).li === li);
          return h("li", null, h("a", { href: `../${routes.l[li]}/` }, lab[0]), h("span", { class: "muted" }, `${fa(mine.length)} دیده‌شده · ${fa(mine.filter(i => i.done).length)} انجام‌شده از ${fa(lab[1].length)}`));
        }))),
        card("بخش‌های مشاهده‌شده", listing(seen.slice(0, 50).map(i => item(i.key, i.done ? "انجام شد" : "دیده شد")), "هنوز بخشی را ندیده‌ای.")),
        card("آزمون‌های انجام‌شده", listing(progress.quizzes.slice(0, 30).map(q => h("li", null, h("span", null, `${kinds[q.kind] || "آزمون"}: ${fa(q.correct)} از ${fa(q.total)}`), h("span", { class: "muted" }, dateTime(q.takenAt)))), "هنوز آزمونی ثبت نشده است.")),
        card("نشان‌شده‌ها", listing(marks.items.map(m => item(m.key, date(m.createdAt))).filter(Boolean), "بخشی را نشان نکرده‌ای.")));
    },

    async profile(A, { user }) {
      let avatar;
      const picture = src => src ? h("img", { class: "avatar", src, alt: "تصویر پروفایل" }) : h("div", { class: "avatar" }, user.displayName.slice(0, 1));
      const preview = h("div", null, picture(user.avatar));
      const pick = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp", onchange: async e => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          const bitmap = await createImageBitmap(file), side = Math.min(bitmap.width, bitmap.height);
          const canvas = h("canvas", { width: 128, height: 128 });
          canvas.getContext("2d").drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 128, 128);
          avatar = canvas.toDataURL("image/webp", 0.8);
          if (!avatar.startsWith("data:image/webp")) avatar = canvas.toDataURL("image/jpeg", 0.8);
          preview.replaceChildren(picture(avatar));
        } catch (_) { e.target.value = ""; alert("این فایل تصویر خوانا نیست."); }
      } });
      show(h("h1", null, "پروفایل"),
        card("", preview, h("p", null, "نام کاربری: " + user.username), h("p", null, "تاریخ عضویت: " + date(user.createdAt)), h("p", null, "وضعیت حساب: " + (user.status === "active" ? "فعال" : "غیرفعال"))),
        form("ویرایش", [field("نام نمایشی", "displayName", { value: user.displayName, maxlength: 40 }), h("label", null, "تصویر پروفایل (مربع و کوچک می‌شود)", pick),
          user.avatar && check("حذف تصویر فعلی", "remove")], "ذخیره", async (el, msg) => {
          const body = { displayName: el.displayName.value };
          if (el.remove && el.remove.checked) body.avatar = null; else if (avatar) body.avatar = avatar;
          const data = await A.call("/user/profile", { method: "PATCH", body });
          await A.updateCachedUser(data.user);
          preview.replaceChildren(picture(data.user.avatar));
          say(msg, "ذخیره شد.", "ok");
        }));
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
        location.assign("../");
      });
      const logout = card("خروج",
        h("label", { class: "check" }, wipe, "دادهٔ حساب من از این دستگاه پاک شود (برای رایانهٔ مشترک)"),
        h("div", { class: "row" }, h("button", { class: "primary", onclick: leave(false) }, "خروج از حساب"), h("button", { class: "danger", onclick: leave(true) }, "خروج از همهٔ دستگاه‌ها")), outMsg);
      logout.id = "logout";

      show(h("h1", null, "تنظیمات حساب"), guest, theme, password, email, codesBox, card("مدیریت نشست‌ها", sessionList, sessionMsg), logout);
      if (location.hash === "#logout") logout.scrollIntoView();
      await loadSessions();
    }
  };

  function nav(signedIn) {
    const items = signedIn ? [["chat", "گفتگوها"], ["dashboard", "داشبورد"], ["profile", "پروفایل"], ["settings", "تنظیمات"]] : [["login", "ورود"], ["register", "ثبت‌نام"], ["recovery", "بازیابی"]];
    document.getElementById("a-nav").replaceChildren(...items.map(([p, label]) => h("a", { href: p + ".html", "aria-current": p === page ? "page" : null }, label)));
  }

  async function init() {
    const open = ["login", "register", "recovery"].includes(page);
    if (open) main.classList.add("narrow");
    if (!(await window.TiaAccountBoot)) return show(card("حساب کاربری", h("p", null, "حساب کاربری هنوز راه‌اندازی نشده است."), h("a", { href: "../" }, "بازگشت به آزمایشگاه")));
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
        context.user = (await A.call("/auth/me")).user;
        context.config = await A.request("/auth/config");
        await A.updateCachedUser(context.user);
      }
      await PAGES[page](A, context);
    } catch (e) {
      if (e.status === 401 && !open) { await A.forget(); return go("login"); }
      show(card("", h("p", { class: "msg error", role: "alert" }, errorText(e)), h("button", { onclick: () => location.reload() }, "تلاش دوباره")));
    }
  }
  init();
})();
