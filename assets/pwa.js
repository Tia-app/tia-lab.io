/* ثبت و به‌روزرسانی سرویس‌ورکر برای نسخهٔ تازه و اجرای آفلاین */
(()=>{
"use strict";
const s=document.currentScript;
const base=s?new URL("../",s.src).href:new URL("../",location.href).href;
const toast=m=>{if(window.toast)window.toast(m)};
if("serviceWorker"in navigator&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){
 const update=async()=>{
  try{
   const registration=await navigator.serviceWorker.register(base+"sw.js",{
    scope:base,
    updateViaCache:"none"
   });
   // register() alone may reuse a recent update check; update() asks for a fresh worker script.
   await registration.update();
  }catch(_){}
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",update,{once:true});
 else update();
}
addEventListener("offline",()=>{
 document.documentElement.classList.add("tia-offline");
 toast("اینترنت قطع است؛ بخش‌هایی که قبلاً باز کرده‌ای کار می‌کنند، ولی هوش مصنوعی تیا در دسترس نیست.")
});
addEventListener("online",()=>{
 document.documentElement.classList.remove("tia-offline");
 toast("اینترنت وصل شد.")
});
})();
