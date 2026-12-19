/* ثبت سرویس‌ورکر برای اجرای آفلاین و اعلان قطع/وصل اینترنت */
(()=>{
const s=document.currentScript,base=s?new URL("../",s.src).href:location.href;
if("serviceWorker"in navigator&&(()=>{try{return!!navigator.serviceWorker}catch(e){return false}})()&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){
 window.addEventListener("load",()=>{const go=()=>navigator.serviceWorker.register(base+"sw.js",{scope:base}).catch(()=>{});(window.requestIdleCallback||(f=>setTimeout(f,3000)))(go,{timeout:8000})})}
const t=m=>{if(window.toast)toast(m)};
addEventListener("offline",()=>{document.documentElement.classList.add("tia-offline");t("اینترنت قطع است؛ بخش‌هایی که قبلاً باز کرده‌ای کار می‌کنند، ولی هوش مصنوعی تیا در دسترس نیست.")});
addEventListener("online",()=>{document.documentElement.classList.remove("tia-offline");t("اینترنت وصل شد.")});
})();
