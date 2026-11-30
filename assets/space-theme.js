(()=>{
document.body.classList.add("space-theme");
const css=document.createElement("link");
css.rel="stylesheet";
css.href=new URL("space-theme.css?v=2",document.currentScript.src).href;
document.head.appendChild(css);
const hero=document.querySelector("#view-home .hero");
if(hero){
 const copy=hero.querySelector(".hero-copy");
 const orb=hero.querySelector(".orbital");
 if(copy&&!copy.querySelector(".space-status")){
  const badge=document.createElement("div");
  badge.className="space-status";
  badge.innerHTML="<i aria-hidden='true'></i><span>TIA DEEP SPACE · LABORATORY ONLINE</span>";
  const kicker=copy.querySelector(".kicker");
  if(kicker)kicker.insertAdjacentElement("afterend",badge);else copy.prepend(badge);
 }
 if(orb&&!orb.querySelector(".space-satellite")){
  const satellite=document.createElement("span");
  satellite.className="space-satellite";
  satellite.setAttribute("aria-hidden","true");
  orb.appendChild(satellite);
  const tag=document.createElement("span");
  tag.className="space-orbit-tag";
  tag.textContent="EXPLORATION SYSTEM · 01";
  orb.appendChild(tag);
 }
 if(!hero.querySelector(".space-telemetry")){
  const panel=document.createElement("section");
  panel.className="space-telemetry";
  panel.setAttribute("aria-label","نمای زنده فعالیت آزمایشگاه");
  panel.innerHTML="<div class='space-telemetry-head'><span>نمای زنده آزمایشگاه</span><span class='space-live'>فعال</span></div><div class='space-telemetry-main'><div class='space-ring-stat'>۶۸٪</div><svg class='space-spark' viewBox='0 0 180 52' role='img' aria-label='نمودار نمایشی فعالیت'><path d='M2 42 C16 38 18 18 32 25 S48 45 62 30 S78 8 92 19 S112 43 128 25 S150 13 178 5'/></svg></div><div class='space-telemetry-foot'><span>شاخص پویایی محیط</span><span>LIVE · TIA</span></div>";
  hero.appendChild(panel);
 }
}
})();
