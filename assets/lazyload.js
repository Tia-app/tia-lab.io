/* بارگذاری تکه‌تکه: هستهٔ سبک بلافاصله؛ زیرساخت مشترک بعد از نمایش صفحه؛ هر آزمایشگاه فقط وقتی لازم شد.
   - صفحهٔ ماژول: شمارهٔ آزمایشگاه از TIA_START معلوم است و همان لحظه شروع به گرفتن فایل‌های همان آزمایشگاه می‌کنیم.
   - صفحهٔ اصلی: بعد از بیکاری، زیرساخت و منظومهٔ سه‌بعدی؛ با رفتن اشاره‌گر روی یک آزمایشگاه، فایل‌های همان گرفته می‌شود.
   - اگر کاربر پیش از رسیدن فایل‌ها یک بخش را باز کند، باز شدن تا رسیدن آن‌ها صبر می‌کند.
   - ترتیب اجرای اسکریپت‌ها همیشه همان ترتیب اصلی است (async=false)، پس رفتار با نسخهٔ یک‌تکه یکسان می‌ماند.
   فهرست تکه‌ها (TIA_CHUNKS) هنگام ساخت از tools/split_chunks.cjs در هسته جاسازی می‌شود. */
(()=>{
const M=window.TIA_CHUNKS;if(!M)return;
const abs=u=>new URL(u,document.baseURI).href;
const S={},ready={};let rtP=null,gated=false;
const add=u=>S[u]||(S[u]=new Promise(res=>{
 const go=n=>{const s=document.createElement("script");s.src=abs(u);s.async=false;s.onload=()=>res(true);s.onerror=()=>{s.remove();n?go(n-1):res(false)};document.head.appendChild(s)};
 go(1)}));
const all=urls=>Promise.all(urls.map(add));
/* همهٔ برچسب‌ها همین الان به ترتیب درست درج می‌شوند تا دانلودها موازی شوند و اجرا مرتب بماند */
function runtime(){if(!rtP){const p=all(M.rt);rtP=p.then(r=>{window.__restReady=true;gate();return r})}return rtP}
function lab(li){
 const L=M.labs[li];if(!L)return runtime();
 const urls=[...M.rt,...L.libs.map(k=>M.libs[k]),...L.files];
 const p=all(urls);runtime();
 return p.then(r=>{ready[li]=1;if(window.TIA&&TIA.boot6)TIA.boot6();return r});
}
function home(){return Promise.all([all([...M.rt,...M.home]),runtime()])}
const isReady=li=>window.__restReady&&(!(li>=0&&li<10)||ready[li]===1);
function wrapGate(n){
 const f=window[n];if(typeof f!=="function")return;
 window[n]=function(li){
  if(isReady(li))return f.apply(this,arguments);
  const a=arguments,t=this;lab(li).then(()=>window[n].apply(t,a));
 };
}
function gate(){if(gated)return;gated=true;["openModule","openLab"].forEach(wrapGate)}
window.TIA_loadRest=runtime;window.TIA_loadLab=lab;window.TIA_loadHome=home;
["openModule","openLab"].forEach(wrapGate);

/* شروع زودهنگام */
const st=window.TIA_START,hm=/^#\/(\d+)/.exec(location.hash);
if(st&&st.length)lab(st[0]);
else if(hm)lab(+hm[1]);
else{
 const c=navigator.connection||{},slow=c.saveData===true||/(^|-)2g$/.test(c.effectiveType||"");
 const idle=()=>{if(!slow)(window.requestIdleCallback||(f=>setTimeout(f,1200)))(home,{timeout:6000})};
 if(document.readyState==="complete")idle();else addEventListener("load",idle,{once:true});
 ["pointerdown","keydown","touchstart","wheel"].forEach(e=>addEventListener(e,home,{once:true,passive:true}));
 /* پیش‌گرم کردن آزمایشگاه با رفتن اشاره‌گر یا لمس کارت آن */
 const warm=e=>{const t=e.target&&e.target.closest&&e.target.closest("[data-lab]");if(t&&t.dataset.lab!=="")lab(+t.dataset.lab)};
 ["pointerover","focusin","touchstart"].forEach(e=>document.addEventListener(e,warm,{passive:true}));
}
})();
