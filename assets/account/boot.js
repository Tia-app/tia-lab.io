/* بارگذار حساب کاربری: فقط اگر نشانی API تنظیم شده باشد، بقیهٔ فایل‌ها را می‌آورد. */
(() => {
  if (window.TiaAccountBoot) return;
  const here = document.currentScript.src, base = new URL("../../", here).href;
  const load = src => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = new URL(src, here).href; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
  window.TiaAccountBoot = (async () => {
    await load("config.js");
    if (!window.TIA_ACCOUNT_CONFIG.apiUrl) return false;
    if (!window.ROUTES) await load("../routes.js");
    await load("client.js");
    await load("sync.js");
    window.TiaAccount.base = base;
    if (document.querySelector("header.top .topright")) await load("header.js");
    return true;
  })().catch(() => false);
})();
