(()=>{
document.body.classList.add("space-theme");
const css=document.createElement("link");
css.rel="stylesheet";
css.href=new URL("space-theme.css?v=3",document.currentScript.src).href;
document.head.appendChild(css);
const hero=document.querySelector("#view-home .hero");
if(hero){
 const copy=hero.querySelector(".hero-copy");
 const orb=hero.querySelector(".orbital");
 if(copy&&!copy.querySelector(".space-status")){
  const badge=document.createElement("div");
  badge.className="space-status";
  badge.textContent="TIA · SCIENTIFIC WORKSPACE";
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
 }}
})();
