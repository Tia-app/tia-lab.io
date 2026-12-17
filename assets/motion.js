/* آزمایشگاه تیا — لایهٔ حرکت (سبک): گذار نماها، افشاگری هنگام اسکرول، پیشرفت اسکرول، ریزتعامل‌ها */
(()=>{
"use strict";
const RM=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const raf=window.requestAnimationFrame.bind(window);
/* ۱) گذار نرم بین نماهای برنامه (View Transitions API در صورت پشتیبانی) */
try{if(typeof window.show==="function"&&document.startViewTransition){const o=window.show;window.show=function(){const a=arguments,t=this;if(RM()||document.hidden)return o.apply(t,a);try{const vt=document.startViewTransition(()=>{o.apply(t,a)});if(vt){["ready","finished","updateCallbackDone"].forEach(k=>{try{vt[k]&&vt[k].catch(()=>{})}catch(e){}})}}catch(e){o.apply(t,a)}}}}catch(e){}
/* ۲) نوار پیشرفت اسکرول + سایهٔ سربرگ */
const bar=document.createElement("div");bar.id="mo-prog";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
let tick=0;const onScroll=()=>{if(tick)return;tick=raf(()=>{tick=0;const d=document.documentElement,max=d.scrollHeight-innerHeight,p=max>0?Math.min(1,scrollY/max):0;bar.style.setProperty("--sp",p.toFixed(4));bar.classList.toggle("on",scrollY>120&&max>600);const tp=document.querySelector(".top");if(tp)tp.classList.toggle("mo-stuck",scrollY>8)})};
addEventListener("scroll",onScroll,{passive:true});onScroll();
/* ۳) افشاگری عناصر هنگام ورود به دید (فقط عناصر زیر خط دید؛ امن در برابر نبود IntersectionObserver) */
const SEL="#toolContent .canvaswrap,#toolContent .result,#toolContent .ctl,#toolContent .panel,#toolContent .field.wide";
let io=null;const pend=new Set();
const reveal=el=>{el.classList.add("mo-in");raf(()=>{el.classList.remove("mo-pre");setTimeout(()=>el.classList.remove("mo-in"),700)})};
if("IntersectionObserver"in window)io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);pend.delete(e.target);reveal(e.target)}},{rootMargin:"0px 0px -6% 0px",threshold:.08});
const scan=()=>{if(RM()||!io)return;document.querySelectorAll(SEL).forEach(el=>{if(el.dataset.mo)return;el.dataset.mo="1";const r=el.getBoundingClientRect();if(r.height===0||(r.top<innerHeight*.94&&r.bottom>0))return;el.classList.add("mo-pre");pend.add(el);io.observe(el)})};
/* ایمنی: اگر هنگام چاپ یا زبانهٔ پس‌زمینه چیزی پنهان ماند، همه را نمایان کن */
const showAll=()=>{pend.forEach(el=>{el.classList.remove("mo-pre","mo-in")});pend.clear()};
addEventListener("beforeprint",showAll);
let sc=0;const sched=()=>{if(sc)return;sc=raf(()=>{sc=0;scan();sliders();ready()})};
/* ۴) لغزنده‌ها: پرشدن مسیر */
const fill=i=>{const mn=+i.min||0,mx=i.max===""?100:+i.max,v=+i.value;const p=mx>mn?(v-mn)/(mx-mn)*100:0;i.style.setProperty("--p",p.toFixed(2)+"%")};
function sliders(){document.querySelectorAll("input[type=range]").forEach(i=>{if(i.dataset.mf)return;i.dataset.mf="1";fill(i)})}
document.addEventListener("input",e=>{const t=e.target;if(t&&t.type==="range")fill(t)},true);
/* ۵) موج روی دکمه‌ها */
document.addEventListener("pointerdown",e=>{if(RM())return;const b=e.target.closest&&e.target.closest(".btn");if(!b||b.disabled)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2,sp=document.createElement("span");sp.className="mo-rip";sp.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.appendChild(sp);setTimeout(()=>sp.remove(),700)},{passive:true});
/* ۶) بازخورد نتیجه: فقط وقتی کاربر خودش ورودی را عوض کرده باشد */
let lastUser=0;["input","change","click","keydown","pointerup"].forEach(t=>document.addEventListener(t,e=>{if(e.target&&e.target.closest&&e.target.closest("#toolContent"))lastUser=performance.now()},true));
const tc=document.getElementById("toolContent");
if(tc&&"MutationObserver"in window){const fl=new Map();new MutationObserver(ms=>{sched();if(RM())return;const now=performance.now();if(now-lastUser>450)return;for(const m of ms){const n=m.target.nodeType===1?m.target:m.target.parentElement,r=n&&n.closest&&n.closest(".result");if(r&&now-(fl.get(r)||0)>900){fl.set(r,now);r.classList.remove("mo-flash");void r.offsetWidth;r.classList.add("mo-flash");setTimeout(()=>r.classList.remove("mo-flash"),900)}}}).observe(tc,{childList:true,subtree:true,characterData:true})}
else sched();
/* ۷) بستن منوی موبایل با کلیک روی پس‌زمینه */
document.addEventListener("click",e=>{const s=document.getElementById("side");if(s&&s.classList.contains("open")&&!e.target.closest("#side")&&!e.target.closest(".hamb"))s.classList.remove("open")});
/* ۸) صحنه‌های سه‌بعدی: نشانگر بارگذاری تا نخستین بوم آماده */
function ready(){document.querySelectorAll(".d3box:not(.mo-ready)").forEach(b=>{const c=b.querySelector("canvas");if(c&&c.width>20&&c.height>20)b.classList.add("mo-ready")})}
addEventListener("load",()=>{sched();setTimeout(sched,700);setTimeout(sched,2600)});sched();
})();
