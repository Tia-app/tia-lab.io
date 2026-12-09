/* دسترسی‌پذیری: متن جایگزین برای بوم‌ها، اعلان نتیجه‌ها، کاهش حرکت، کنتراست بالا،
   تمام‌صفحه با چرخش افقی در موبایل. تنظیم‌ها فقط در همین مرورگر ذخیره می‌شوند. */
(()=>{
const KEY="tia_a11y",Q=s=>document.querySelector(s),QA=(s,r=document)=>[...r.querySelectorAll(s)];
let S={rm:0,hc:0};try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const sysRM=window.matchMedia?matchMedia("(prefers-reduced-motion:reduce)").matches:false;
if(sysRM&&S.rm===0&&!localStorage.getItem(KEY))S.rm=1;

/* کاهش حرکت: ماوس‌کوئری prefers-reduced-motion را برای کدهایی که بعد از این می‌پرسند true می‌کند */
const mm=window.matchMedia&&window.matchMedia.bind(window);
if(mm)window.matchMedia=q=>{const r=mm(q);if(S.rm&&/prefers-reduced-motion\s*:\s*reduce/.test(q))return new Proxy(r,{get:(t,k)=>k==="matches"?true:(typeof t[k]==="function"?t[k].bind(t):t[k])});return r};

const st=document.createElement("style");st.textContent=`
html.tia-rm *,html.tia-rm *::before,html.tia-rm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
html.tia-hc{--text:#ffffff;--muted:#e3eaf7;--soft:#cdd7ea;--line:#9fb2d4;--accent:#c9bfff;--cyan:#8ae9f7;--green:#8af0c4;--amber:#ffd699;--red:#ff9aa8}
html.tia-hc body.light,html.tia-hc body.light *{--text:#000;--muted:#1d2a44;--soft:#2a3856;--line:#4a5b7e}
html.tia-hc .panel,html.tia-hc .lab,html.tia-hc .module,html.tia-hc .tool,html.tia-hc button,html.tia-hc input,html.tia-hc select{border-color:var(--line)!important}
html.tia-hc small,html.tia-hc .mut{color:var(--muted)!important}
html.tia-hc :focus-visible{outline:3px solid #ffd54a!important;outline-offset:2px}
:focus-visible{outline:2px solid #51d5e8;outline-offset:2px}
.sr-only{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.tia-skip{position:fixed;top:-60px;right:12px;z-index:200;background:#ffd54a;color:#000;padding:9px 14px;border-radius:8px;font-weight:700;transition:top .15s}.tia-skip:focus{top:10px}
`;document.head.appendChild(st);
const apply=()=>{document.documentElement.classList.toggle("tia-rm",!!S.rm);document.documentElement.classList.toggle("tia-hc",!!S.hc)};
apply();

/* دکمه‌های تنظیم در نوار کناری */
function addButtons(){
 const th=Q("#theme");if(!th||Q("#a11yRm"))return;
 const mk=(id,label,key)=>{const b=document.createElement("button");b.className="nav";b.id=id;b.type="button";b.innerHTML="<i aria-hidden='true'>◐</i> "+label;b.setAttribute("aria-pressed",S[key]?"true":"false");
  b.onclick=()=>{S[key]=S[key]?0:1;save();apply();b.setAttribute("aria-pressed",S[key]?"true":"false");b.classList.toggle("active",!!S[key]);if(window.toast)toast(label+(S[key]?" روشن شد.":" خاموش شد.")+(key==="rm"?" برای اعمال کامل روی نمودارها صفحه را دوباره باز کن.":""))};
  b.classList.toggle("active",!!S[key]);return b};
 const a=mk("a11yRm","کاهش حرکت","rm"),b=mk("a11yHc","کنتراست بالا","hc");th.after(a,b)}

/* پیوند پرش به محتوا */
function skip(){if(Q(".tia-skip"))return;const m=Q("main")||Q(".main")||Q("#view-home")?.parentElement;if(!m)return;if(!m.id)m.id="tiaMain";m.tabIndex=-1;const a=document.createElement("a");a.className="tia-skip";a.href="#"+m.id;a.textContent="پرش به محتوای اصلی";a.onclick=e=>{e.preventDefault();m.focus()};document.body.prepend(a)}

/* بوم‌ها: برچسب متنی، پوشش تمام‌صفحه برای بوم‌های کیت، ناحیهٔ اعلان نتیجه */
const title=()=>(Q(".tool h1")||{}).textContent||"آزمایش";
function summary(c){const t=c.closest(".tool");if(!t)return"";const r=QA(".result,.bstat,.kres",t).map(x=>x.textContent.replace(/\s+/g," ").trim()).filter(Boolean).join(" . ");return r.slice(0,260)}
function label(c){
 if(c.dataset.a11yKeep==="1")return;
 if(c.getAttribute("aria-label")&&c.dataset.a11y!=="1")return;
 const ti=title(),sm=summary(c);
 c.setAttribute("role","img");c.setAttribute("aria-label",ti+(c.classList.contains("kcv")?" . شبیه‌سازی یا نمودار تعاملی."+(sm?" وضعیت فعلی: "+sm:""):" . نمودار.")+(sm&&!c.classList.contains("kcv")?" "+sm:""));c.dataset.a11y="1"}
function wrapKit(c){
 if(!c.classList.contains("kcv")||c.closest(".canvaswrap,.kb,.b3"))return;
 const w=document.createElement("div");w.className="canvaswrap kfw";c.parentNode.insertBefore(w,c);w.appendChild(c)}
function scan(root){
 QA("canvas",root).forEach(c=>{if(c.closest(".kb-wrap")||!c.closest(".tool"))return;wrapKit(c);label(c)});
 QA(".tool .result,.tool .bstat").forEach(r=>{if(!r.hasAttribute("aria-live")){r.setAttribute("aria-live","polite");r.setAttribute("aria-atomic","true")}});
 QA(".tc-wrap canvas").forEach(label)}
let t=0;const later=()=>{if(t)return;t=setTimeout(()=>{t=0;scan(document)},900)};

/* تمام‌صفحه: در گوشی بوم پهن به‌صورت افقی قفل می‌شود */
document.addEventListener("fullscreenchange",()=>{
 const el=document.fullscreenElement,so=screen.orientation;
 if(el&&so&&so.lock&&innerWidth<900&&innerHeight>innerWidth&&(el.querySelector("canvas"))){so.lock("landscape").catch(()=>{})}
 else if(!el&&so&&so.unlock){try{so.unlock()}catch{}}});

const init=()=>{addButtons();skip();scan(document);
 new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
