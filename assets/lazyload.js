/* بارگیری دومرحله‌ای: هستهٔ سبک بلافاصله، بقیه (آزمایشگاه‌ها، سه‌بعدی‌ها، دانشنامه) بعد از نمایش صفحه.
   اگر کاربر پیش از رسیدن بقیه یک بخش را باز کند، باز شدن تا رسیدن آن‌ها صبر می‌کند.
   روی اینترنت کند یا حالت کم‌مصرف، پیش‌بارگیری خودکار انجام نمی‌شود؛ فقط با اولین تعامل کاربر. */
(()=>{
let p=null;
const load=()=>p||(p=new Promise(res=>{
 const url=new URL("assets/"+(window.TIA_REST||"app.rest.min.js"),document.baseURI).href;
 const add=(n)=>{const s=document.createElement("script");s.src=url;s.onload=()=>{window.__restReady=true;res(true)};s.onerror=()=>{s.remove();n?add(n-1):(window.__restReady=true,res(false))};document.head.appendChild(s)};
 add(1)}));
window.TIA_loadRest=load;
["openModule","openLab"].forEach(n=>{const f=window[n];if(typeof f!=="function")return;
 window[n]=function(){if(window.__restReady)return f.apply(this,arguments);const a=arguments,t=this;load().then(()=>window[n].apply(t,a))}});
const go=()=>load();
const c=navigator.connection||{};
const slow=c.saveData===true||/(^|-)2g$/.test(c.effectiveType||"");
if(window.TIA_START||/^#\/\d/.test(location.hash))go();
else{const idle=()=>{if(!slow)go()};
 if(document.readyState==="complete")idle();else addEventListener("load",idle,{once:true});
 ["pointerdown","keydown","touchstart","wheel"].forEach(e=>addEventListener(e,go,{once:true,passive:true}))}
})();
