/* بارگذار حساب کاربری: فقط اگر نشانی API تنظیم شده باشد، بقیهٔ فایل‌ها را می‌آورد. */
(() => {
  if (window.TiaAccountBoot) return;
  const here = document.currentScript.src, base = new URL("../../", here).href;
  const load = src => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.async = false; /* هم‌زمان دانلود و به‌ترتیب اجرا می‌شوند */
    s.src = new URL(src, here).href; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
  window.TiaAccountBoot = (async () => {
    await load("config.js");
    if (!window.TIA_ACCOUNT_CONFIG.apiUrl) return false;
    await Promise.all([window.ROUTES ? null : load("../routes.js"), load("client.js"), load("sync.js")]);
    window.TiaAccount.base = base;
    if (document.querySelector("header.top .topright")) await load("header.js");
    return true;
  })().catch(() => false);
})();
