(()=>{
const {E,F,g}=TIA,old=E["7-0"];
E["7-0"]=h=>{
 let grp="all";
 h.innerHTML=`<div class="ctl">${F("sq","جست‌وجوی دانشمند یا مفهوم","")}</div><div class="btabs" id="sg"></div><div class="sci" id="scl"></div><h3 style="margin:22px 0 4px">دانشمندان و رویدادهای دیگر</h3><div id="oldk"></div>`;
 const ks=Object.keys(SCI);
 g("scl").innerHTML=ks.map(k=>{const s=SCI[k],lk=(s.l||[]).map(q=>`<button data-l="${q[0]}" data-m="${q[1]}">${q[2]} ←</button>`).join("");
  return`<article data-k="${k}" data-g="${s.g}" data-t="${s.n} ${s.en} ${s.f} ${s.b}"><header><img src="assets/people/${k}.svg" data-k="${k}" alt="${s.n}" loading="lazy"><div><h4>${s.n}</h4><small>${s.en}<br>${s.y}<br>${s.f}</small></div></header><p>${s.b}</p><details class="more"><summary>زندگی و کشف‌ها (بیشتر)</summary>${(s.d||[]).map(p=>`<p>${p}</p>`).join("")}<ul>${(s.k||[]).map(x=>`<li>${x}</li>`).join("")}</ul></details>${lk?`<div class="lk">${lk}</div>`:""}</article>`}).join("");
 g("scl").querySelectorAll("img[data-k]").forEach(im=>{im.onerror=()=>{if(!im.dataset.f){im.dataset.f=1;im.src=`assets/people/${im.dataset.k}.svg`}};tiaPhoto(im,im.dataset.k,ok=>{if(!ok)im.src=`assets/people/${im.dataset.k}.svg`})});
 g("scl").onclick=e=>{const b=e.target.closest("button[data-l]");if(b)openModule(+b.dataset.l,+b.dataset.m)};
 const flt=()=>{const v=g("sq").value.trim();g("scl").querySelectorAll("article").forEach(a=>a.style.display=(grp==="all"||a.dataset.g===grp)&&a.dataset.t.includes(v)?"":"none")};
 BIO.tabs(g("sg"),Object.values(SCI_GROUPS),i=>{grp=Object.keys(SCI_GROUPS)[i];flt()});
 g("sq").oninput=()=>{flt();const q=document.getElementById("kq");if(q){q.value=g("sq").value;q.dispatchEvent(new Event("input"))}};
 if(old)old(g("oldk"));
};
})();

/* آینه‌ها و عدسی‌ها: شبیه‌ساز واقعی با قانون بازتاب و معادلهٔ عدسی نازک */
(()=>{const {E,R,Bt,cv,loop,g}=TIA;
const seg=(x,a,b,c,w=1.6,d=false)=>{x.strokeStyle=c;x.lineWidth=w;x.setLineDash(d?[6,6]:[]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.setLineDash([])};
const dot=(x,p,c,r=5)=>{x.fillStyle=c;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill()};
const arrow=(x,a,b,c,w=3)=>{seg(x,a,b,c,w);const d=Math.atan2(b[1]-a[1],b[0]-a[0]);x.fillStyle=c;x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(b[0]-10*Math.cos(d-.4),b[1]-10*Math.sin(d-.4));x.lineTo(b[0]-10*Math.cos(d+.4),b[1]-10*Math.sin(d+.4));x.fill()};
const ext=(a,d,k)=>[a[0]+d[0]*k,a[1]+d[1]*k],nrm=v=>{const m=Math.hypot(v[0],v[1])||1;return[v[0]/m,v[1]/m]};
const fa=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]),f1=(v,d=1)=>fa(v.toFixed(d).replace(".","٫"));
E["2-2"]=h=>{h.innerHTML=`<div class="ctl">${Bt("mtc","آینهٔ مقعر")}${Bt("mtv","آینهٔ محدب","ghost")}${Bt("mtp","آینهٔ تخت","ghost")}${R("mf","فاصلهٔ کانونی f (cm)",5,40,15)}${R("mo","فاصلهٔ جسم (cm)",5,60,30)}${R("mh","ارتفاع جسم (cm)",1,10,4)}</div><div class="result" id="mro"></div>`;
const W=1000,H=520,c=cv(h,W,H),x=c.getContext("2d"),Ay=260,Vx=820,S=7;let ty="mtc";
["mtc","mtv","mtp"].forEach(k=>g(k).onclick=()=>{ty=k;["mtc","mtv","mtp"].forEach(a=>g(a).className="btn "+(a===k?"primary":"ghost"))});
loop(c,()=>{const F=+g("mf").value,d0=+g("mo").value,hh=+g("mh").value,f=ty==="mtc"?F:ty==="mtv"?-F:Infinity;x.fillStyle="#050a14";x.fillRect(0,0,W,H);seg(x,[0,Ay],[W,Ay],"#2a3858",1);
if(isFinite(f)){const R2=Math.abs(2*f)*S,sg=f>0?-1:1;x.strokeStyle="#a99aff";x.lineWidth=3;x.beginPath();for(let i=-120;i<=120;i+=4){const px=Vx+sg*(R2-Math.sqrt(Math.max(0,R2*R2-i*i))),py=Ay+i;i===-120?x.moveTo(px,py):x.lineTo(px,py)}x.stroke()}else seg(x,[Vx,Ay-125],[Vx,Ay+125],"#a99aff",3);
const Fp=isFinite(f)?[Vx-f*S,Ay]:null,P=[Vx-d0*S,Ay-hh*S];if(Fp){dot(x,Fp,"#51d5e8");dot(x,[Vx-2*f*S,Ay],"#a99aff",4)}arrow(x,[P[0],Ay],P,"#f0bc72",4);
const hits=[],rays=[];const hit1=[Vx,P[1]];let r1;if(Fp)r1=nrm([hit1[0]-Fp[0],hit1[1]-Fp[1]]);else r1=[-1,0];if(Fp&&f>0)r1=nrm([Fp[0]-hit1[0],Fp[1]-hit1[1]]);
const vx=[Vx,Ay],v=[vx[0]-P[0],vx[1]-P[1]],r2=nrm([-v[0],v[1]]);let hit3,r3=[-1,0];if(Fp){const s=(Vx-P[0])/(Fp[0]-P[0]);hit3=[Vx,P[1]+(Fp[1]-P[1])*s]}else hit3=[Vx,P[1]+(Ay-P[1])*.4],r3=nrm([-1,0]);
[[hit1,r1,"#59d6a3"],[vx,r2,"#f27d8d"],[hit3,r3,"#ff9bd0"]].forEach(([hp,d,col])=>{seg(x,P,hp,col+"aa",1.4);seg(x,hp,ext(hp,d,900),col,1.8)});
let msg="";if(isFinite(f)&&Math.abs(d0-f)<1e-6)msg="جسم روی کانون است؛ پرتوهای بازتابیده موازی‌اند و تصویر در بی‌نهایت می‌افتد.";else{const di=isFinite(f)?f*d0/(d0-f):-d0,m=-di/d0,real=di>0,I=[Vx-di*S,Ay-m*hh*S];[[hit1,r1],[vx,r2],[hit3,r3]].forEach(([hp])=>{if(!real)seg(x,hp,I,"#9fd4ff",1,true)});arrow(x,[I[0],Ay],I,real?"#fff":"#9fd4ff",3);msg=`${ty==="mtc"?"آینهٔ مقعر":ty==="mtv"?"آینهٔ محدب":"آینهٔ تخت"}: فاصلهٔ تصویر ${f1(di)} سانتی‌متر · بزرگ‌نمایی ${f1(m,2)} · تصویر ${real?"حقیقی و وارونه":"مجازی و مستقیم"} · ${Math.abs(m)>1?"بزرگ‌تر از جسم":Math.abs(m)<1?"کوچک‌تر از جسم":"هم‌اندازه با جسم"}<br><small>معادلهٔ آینه: ۱÷f = ۱÷d₀ + ۱÷dᵢ</small>`}
g("mro").innerHTML=msg})};

E["2-9"]=h=>{h.innerHTML=`<div class="ctl">${Bt("ltc","عدسی همگرا (محدب)")}${Bt("ltv","عدسی واگرا (مقعر)","ghost")}${R("lf","فاصلهٔ کانونی f (cm)",5,40,15)}${R("lo","فاصلهٔ جسم (cm)",5,60,30)}${R("lh","ارتفاع جسم (cm)",1,10,4)}</div><div class="result" id="lro"></div><div class="ctl">${R("sa","زاویهٔ تابش در شکست (درجه)",0,85,40)}${R("sn1","ضریب شکست محیط اول",1,2.5,1)}${R("sn2","ضریب شکست محیط دوم",1,2.5,1.5)}</div><div class="result" id="sro"></div>`;
const W=1000,c=cv(h,W,420),x=c.getContext("2d"),c2=cv(h,W,300),y2=c2.getContext("2d"),Ay=210,Cx=500,S=8;let ty="ltc";
["ltc","ltv"].forEach(k=>g(k).onclick=()=>{ty=k;["ltc","ltv"].forEach(a=>g(a).className="btn "+(a===k?"primary":"ghost"))});
loop(c,()=>{const F=+g("lf").value,f=ty==="ltc"?F:-F,d0=+g("lo").value,hh=+g("lh").value;x.fillStyle="#050a14";x.fillRect(0,0,W,420);seg(x,[0,Ay],[W,Ay],"#2a3858",1);
x.strokeStyle="#a99aff";x.lineWidth=3;x.beginPath();x.ellipse(Cx,Ay,ty==="ltc"?14:6,130,0,0,7);x.stroke();const F1=[Cx-f*S,Ay],F2=[Cx+f*S,Ay];dot(x,F1,"#51d5e8");dot(x,F2,"#51d5e8");const P=[Cx-d0*S,Ay-hh*S];arrow(x,[P[0],Ay],P,"#f0bc72",4);
const h1=[Cx,P[1]],h2=[Cx,Ay],s3=(Cx-P[0])/((f>0?F1[0]:F2[0])-P[0]),h3=[Cx,P[1]+(Ay-P[1])*s3];
const o1=f>0?nrm([F2[0]-h1[0],F2[1]-h1[1]]):nrm([h1[0]-F1[0],h1[1]-F1[1]]),o2=nrm([h2[0]-P[0],h2[1]-P[1]]);
[[h1,o1,"#59d6a3"],[h2,o2,"#f27d8d"],[h3,[1,0],"#ff9bd0"]].forEach(([hp,d,col])=>{seg(x,P,hp,col+"aa",1.4);seg(x,hp,ext(hp,d,900),col,1.8)});
let msg="";if(f>0&&Math.abs(d0-f)<1e-6)msg="جسم روی کانون است؛ پرتوهای شکسته موازی‌اند و تصویر در بی‌نهایت می‌افتد.";else{const di=1/(1/f-1/d0),m=-di/d0,real=di>0,I=[Cx+di*S,Ay-m*hh*S];if(!real)[h1,h2,h3].forEach(hp=>seg(x,hp,I,"#9fd4ff",1,true));arrow(x,[I[0],Ay],I,real?"#fff":"#9fd4ff",3);msg=`${ty==="ltc"?"عدسی همگرا":"عدسی واگرا"}: فاصلهٔ تصویر ${f1(di)} سانتی‌متر · بزرگ‌نمایی ${f1(m,2)} · تصویر ${real?"حقیقی و وارونه":"مجازی و مستقیم"}<br><small>معادلهٔ عدسی نازک: ۱÷f = ۱÷d₀ + ۱÷dᵢ</small>`}g("lro").innerHTML=msg;
const a1=+g("sa").value*Math.PI/180,n1=+g("sn1").value,n2=+g("sn2").value,sn=n1/n2*Math.sin(a1),O=[500,150];y2.fillStyle="#050a14";y2.fillRect(0,0,W,300);y2.fillStyle="#0e2442";y2.fillRect(0,150,W,150);seg(y2,[0,150],[W,150],"#4a5a8c",2);seg(y2,[500,10],[500,290],"#2a3858",1,true);
seg(y2,[500-Math.sin(a1)*190,150-Math.cos(a1)*190],O,"#f0bc72",3);seg(y2,O,[500+Math.sin(a1)*190,150-Math.cos(a1)*190],"#ff9bd0",1.6);let sm="";if(sn<=1){const a2=Math.asin(sn);seg(y2,O,[500+Math.sin(a2)*190,150+Math.cos(a2)*190],"#59d6a3",3);sm=`قانون اسنل: n₁·sinθ₁ = n₂·sinθ₂ ⟵ زاویهٔ شکست ${f1(a2*180/Math.PI,1)} درجه (پرتو ${n2>n1?"به خط عمود نزدیک":"از خط عمود دور"} شد)`}else sm="بازتاب کلی: زاویه از زاویهٔ بحرانی بزرگ‌تر است و نور کاملاً بازمی‌تابد.";g("sro").innerHTML=sm})};
})();
