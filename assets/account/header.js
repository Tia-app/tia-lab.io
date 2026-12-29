/* ورود/ثبت‌نام یا منوی حساب در هدر، و همگام‌سازی پس‌زمینه. */
(() => {
  "use strict";
  const A = window.TiaAccount, bar = document.querySelector("header.top .topright");
  const url = page => A.base + "account/" + page + ".html";
  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = A.base + "assets/account/header.css";
  document.head.appendChild(css);

  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const link = (href, cls, text) => { const a = make("a", cls, text); a.href = href; return a; };

  let touched = false;
  for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => { touched = true; }, { once: true, capture: true });

  (async () => {
    const box = make("div", "acct");
    const rec = await A.record();
    if (!rec) {
      /* نشست تمام یا از دستگاه دیگری بسته شده: دادهٔ آن حساب کنار گذاشته می‌شود */
      if (A.data.owner() && !touched && A.data.switchTo(null)) return location.reload();
      box.append(link(url("login"), "acct-btn", "ورود"), link(url("register"), "acct-btn acct-primary acct-register", "ثبت‌نام"));
      bar.append(box);
      return;
    }
    const toggle = make("button", "acct-btn acct-user");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "منوی حساب کاربری");
    if (rec.user.avatar) { const img = make("img"); img.src = rec.user.avatar; img.alt = ""; toggle.append(img); }
    else toggle.append(make("span", "acct-initial", rec.user.displayName.slice(0, 1)));
    toggle.append(make("span", "acct-name", rec.user.displayName));
    const menu = make("div", "acct-menu");
    menu.hidden = true;
    menu.append(link(url("chat"), "", "گفتگوها"), link(url("dashboard"), "", "داشبورد من"), link(url("profile"), "", "پروفایل"), link(url("settings"), "", "تنظیمات حساب"), link(url("settings") + "#logout", "", "خروج"));
    const set = open => { menu.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
    toggle.onclick = e => { e.stopPropagation(); set(menu.hidden); };
    addEventListener("click", e => { if (!box.contains(e.target)) set(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
    /* انتقال دادهٔ این دستگاه هنوز تعیین تکلیف نشده */
    let pending = A.data.owner() !== rec.user.id;
    if (pending && !A.data.hasGuestData()) { A.data.switchTo(rec.user.id); pending = false; }
    if (pending) menu.prepend(link(url("dashboard"), "", "تکمیل انتقال اطلاعات"));
    box.append(toggle, menu);
    bar.append(box);

    const run = () => A.data.sync(() => !touched).then(changed => { if (changed) location.reload(); }).catch(() => {});
    setTimeout(run, 1500);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") A.data.sync(() => false).catch(() => {});
    });
  })().catch(() => {});
})();
