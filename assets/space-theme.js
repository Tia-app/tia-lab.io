(()=>{
const root=document.documentElement;
document.body.classList.add("space-theme");
const css=document.createElement("link");css.rel="stylesheet";css.href=new URL("space-theme.css?v=1",document.currentScript.src).href;document.head.appendChild(css);
const hero=document.querySelector(".hero");
if(hero){
 const copy=hero.querySelector(".hero-copy"),orb=hero.querySelector(".orbital");
 if(copy&&!copy.querySelector(".space-status")){const badge=document.createElement("div");badge.className="space-status";badge.innerHTML="<i aria-hidden='true'></i><span>TIA DEEP SPACE · LABORATORY ONLINE</span>";const kicker=copy.querySelector(".kicker");if(kicker)kicker.insertAdjacentElement("afterend",badge);else copy.prepend(badge)}
 if(orb&&!orb.querySelector(".space-satellite")){const satellite=document.createElement("span");satellite.className="space-satellite";satellite.setAttribute("aria-hidden","true");orb.appendChild(satellite);const tag=document.createElement("span");tag.className="space-orbit-tag";tag.textContent="EXPLORATION SYSTEM · 01";orb.appendChild(tag)}
 if(!hero.querySelector(".space-hud")){const hud=document.createElement("div");hud.className="space-hud";hud.setAttribute("aria-hidden","true");hud.innerHTML="<span>SECTOR 01 / TIA</span><span>DEEP SPACE NETWORK</span><span>EXPLORER MODE</span>";hero.appendChild(hud)}
}
const theme=document.getElementById("theme");
if(theme){theme.addEventListener("click",()=>{requestAnimationFrame(()=>document.body.classList.toggle("space-theme",true))})}
})();