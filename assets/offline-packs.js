/* آزمایشگاه تیا: ذخیرهٔ هر آزمایشگاه برای اجرای آفلاین.
   روی صفحهٔ هر آزمایشگاه کارتی می‌گذارد که همهٔ صفحه‌ها و فایل‌های همان آزمایشگاه را در حافظهٔ مرورگر ذخیره می‌کند.
   فهرست فایل‌ها از assets/offline-packs.json (ساختهٔ tools/build_sw.py) و کار ذخیره با sw.js انجام می‌شود. */
(() => {
  "use strict";
  if (!("serviceWorker" in navigator) || !window.ROUTES) return;
  try { if (!navigator.serviceWorker) return; } catch (e) { return; }   // صفحهٔ سندباکس‌شده اجازهٔ خواندن آن را نمی‌دهد
  const FA = "۰۱۲۳۴۵۶۷۸۹", fa = n => String(n).replace(/\d/g, d => FA[+d]);
  const mb = b => fa((b / 1048576).toFixed(1).replace(".", "٫"));
  let manifest = null, loading = null;
  const getManifest = () => loading || (loading = fetch(new URL("assets/offline-packs.json", document.baseURI).href)
    .then(r => r.ok ? r.json() : Promise.reject()).then(j => (manifest = j)).catch(() => null));

  const st = document.createElement("style");
  st.textContent = ".offpack{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin:14px 0 4px;padding:14px 16px;border:1px solid var(--line,#ffffff1f);border-radius:14px;background:var(--panel,#ffffff08)}" +
    ".offpack b{display:block;font-size:14px}.offpack small{display:block;margin-top:3px;font-size:12px;color:var(--muted,#8a97ad);line-height:1.8}" +
    ".offpack .op-t{flex:1 1 260px;min-width:0}.offpack .op-a{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
    ".offpack button{font:inherit;font-size:13px;padding:8px 14px;border-radius:10px;border:1px solid var(--line,#ffffff33);background:transparent;color:inherit;cursor:pointer;min-height:36px}" +
    ".offpack button.main{background:var(--brand,#7B5CFF);border-color:var(--brand,#7B5CFF);color:#fff}.offpack button:disabled{opacity:.55;cursor:default}" +
    ".offpack button:focus-visible{outline:2px solid var(--brand2,#C8B4FF);outline-offset:2px}" +
    ".offpack .op-bar{flex:1 1 100%;height:6px;border-radius:6px;background:#ffffff1a;overflow:hidden;display:none}.offpack .op-bar i{display:block;height:100%;width:0;background:var(--brand,#7B5CFF);transition:width .2s}" +
    "@media(prefers-reduced-motion:reduce){.offpack .op-bar i{transition:none}}";
  document.head.appendChild(st);

  let sw = null;
  const swReady = () => navigator.serviceWorker.ready.then(r => (sw = r.active || r.waiting || r.installing));
  const send = m => swReady().then(w => w && w.postMessage(m));
  const cards = {};   // lab -> {el, set(state)}
  navigator.serviceWorker.addEventListener("message", e => {
    const d = e.data || {}, c = cards[d.lab];
    if (c && /^pack-/.test(d.type || "")) c.on(d);
  });

  function build(host, lab, info) {
    const el = document.createElement("div");
    el.className = "offpack"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "اجرای آفلاین این آزمایشگاه");
    el.innerHTML = '<div class="op-t"><b>اجرای آفلاین این آزمایشگاه</b><small class="op-s"></small></div>' +
      '<div class="op-a"><button type="button" class="main op-go"></button><button type="button" class="op-del" hidden>حذف از دستگاه</button></div>' +
      '<div class="op-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>';
    host.appendChild(el);
    const S = el.querySelector(".op-s"), go = el.querySelector(".op-go"), del = el.querySelector(".op-del"),
      bar = el.querySelector(".op-bar"), fill = bar.firstElementChild;
    const size = "، حدود " + mb(info.bytes) + " مگابایت";
    let st = "none", busy = false;
    const idle = (state, ver) => {
      busy = false; bar.style.display = "none"; st = state;
      const off = !navigator.onLine;
      del.hidden = state === "none";
      if (state === "ready" && ver === info.h) { S.textContent = "ذخیره شده است؛ این آزمایشگاه بدون اینترنت هم باز می‌شود. هوش مصنوعی تیا به اینترنت نیاز دارد."; go.textContent = "ذخیره شده"; go.disabled = true; }
      else if (state === "ready") { S.textContent = "نسخهٔ ذخیره‌شده قدیمی است. برای دیدن تغییرهای تازه به‌روزرسانی کن" + size + "."; go.textContent = "به‌روزرسانی"; go.disabled = off; go.dataset.act = "update"; }
      else if (state === "partial") { S.textContent = "ذخیره ناقص ماند و چند فایل گرفته نشد. دوباره تلاش کن."; go.textContent = "ادامهٔ ذخیره"; go.disabled = off; go.dataset.act = "run"; }
      else { S.textContent = fa(info.n) + " صفحه" + size + ". پس از ذخیره بدون اینترنت هم کار می‌کند."; go.textContent = "ذخیره برای اجرای آفلاین"; go.disabled = off; go.dataset.act = "run"; }
      if (off && state !== "ready") S.textContent += " (برای ذخیره باید به اینترنت وصل باشی.)";
    };
    cards[lab] = {
      el, on(d) {
        if (d.type === "pack-progress") {
          const p = Math.round(100 * d.done / d.total);
          bar.style.display = "block"; fill.style.width = p + "%"; bar.setAttribute("aria-valuenow", p);
          S.textContent = "در حال ذخیره: " + fa(d.done) + " از " + fa(d.total) + " فایل";
        } else if (d.type === "pack-status") { idle(d.state, d.ver); }
      }
    };
    const run = () => {
      busy = true; go.disabled = true; del.hidden = true; S.textContent = "در حال شروع...";
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) {}
      send({ type: "pack", lab, urls: info.urls, ver: info.h });
    };
    go.addEventListener("click", () => {
      if (busy) return;
      if (go.dataset.act === "update") send({ type: "pack-delete", lab }).then(() => setTimeout(run, 150)); else run();
    });
    del.addEventListener("click", () => { if (!busy) send({ type: "pack-delete", lab }); });
    addEventListener("online", () => { if (!busy) send({ type: "pack-status", lab }); });
    addEventListener("offline", () => { if (!busy) send({ type: "pack-status", lab }); });
    idle("none"); send({ type: "pack-status", lab });
  }

  function labKeyFrom(head) {
    const k = head.querySelector(".kicker"), m = k && /LAB\s*(\d+)/i.exec(k.textContent);
    return m ? window.ROUTES.l[+m[1] - 1] : null;
  }
  function inject() {
    const head = document.querySelector("#detail .detailhead");
    if (!head || head.parentNode.querySelector(".offpack")) return;
    const lab = labKeyFrom(head); if (!lab) return;
    getManifest().then(mf => {
      const info = mf && mf.labs && mf.labs[lab];
      if (!info || head.parentNode.querySelector(".offpack")) return;
      delete cards[lab];
      build(head.parentNode.insertBefore(document.createElement("div"), head.nextSibling), lab, info);
    });
  }
  const detail = () => document.getElementById("detail");
  const start = () => {
    const d = detail(); if (!d) return;
    new MutationObserver(inject).observe(d, { childList: true });
    inject();
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
})();
