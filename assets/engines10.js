(()=>{
const {E,F,g}=TIA,old=E["7-0"];
E["7-0"]=h=>{
 let grp="all";
 h.innerHTML=`<div class="ctl">${F("sq","جست‌وجوی دانشمند یا مفهوم","")}</div><div class="btabs" id="sg"></div><div class="result" id="scn" style="margin:6px 0"></div><div class="sci" id="scl"></div><h3 style="margin:22px 0 4px">دانشمندان و رویدادهای دیگر</h3><div id="oldk"></div>`;
 const ks=Object.keys(SCI);
 g("scl").innerHTML=ks.map(k=>{const s=SCI[k],lk=(s.l||[]).map(q=>`<button data-l="${q[0]}" data-m="${q[1]}">${q[2]} ←</button>`).join("");
  return`<article data-k="${k}" data-g="${s.g}" data-t="${s.n} ${s.en} ${s.f} ${s.b}"><header><img src="assets/people/${k}.svg" data-k="${k}" alt="${s.n}" loading="lazy"><div><h4>${s.n}</h4><small>${s.en}<br>${s.y}<br>${s.f}</small></div></header><p>${s.b}</p><details class="more"><summary>زندگی و کشف‌ها (بیشتر)</summary>${(s.d||[]).map(p=>`<p>${p}</p>`).join("")}<ul>${(s.k||[]).map(x=>`<li>${x}</li>`).join("")}</ul></details>${lk?`<div class="lk">${lk}</div>`:""}</article>`}).join("");
 const loadPh=im=>{im.onerror=()=>{if(!im.dataset.f){im.dataset.f=1;im.src=`assets/people/${im.dataset.k}.svg`}};tiaPhoto(im,im.dataset.k,ok=>{if(!ok)im.src=`assets/people/${im.dataset.k}.svg`})};
 if("IntersectionObserver"in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);loadPh(e.target)}}),{rootMargin:"300px"});g("scl").querySelectorAll("img[data-k]").forEach(im=>io.observe(im))}else g("scl").querySelectorAll("img[data-k]").forEach(loadPh);
 g("scl").onclick=e=>{const b=e.target.closest("button[data-l]");if(b)openModule(+b.dataset.l,+b.dataset.m)};
 const flt=()=>{const v=g("sq").value.trim();let n=0;g("scl").querySelectorAll("article").forEach(a=>{const ok=(grp==="all"||(" "+a.dataset.g+" ").includes(" "+grp+" "))&&a.dataset.t.includes(v);a.style.display=ok?"":"none";if(ok)n++});const c=g("scn");if(c)c.textContent=`${n.toLocaleString("fa")} دانشمند از ${ks.length.toLocaleString("fa")}`};
 BIO.tabs(g("sg"),Object.values(SCI_GROUPS),i=>{grp=Object.keys(SCI_GROUPS)[i];flt()});flt();
 g("sq").oninput=()=>{flt();const q=document.getElementById("kq");if(q){q.value=g("sq").value;q.dispatchEvent(new Event("input"))}};
 if(old)old(g("oldk"));
};
})();

/* آینه‌ها و عدسی‌ها: شبیه‌ساز واقعی با قانون بازتاب و معادلهٔ عدسی نازک */
(()=>{const {E,R,Bt,cv,loop,g}=TIA;
const seg=(x,a,b,c,w=1.6,d=false)=>{x.strokeStyle=c;x.lineWidth=w;x.setLineDash(d?[6,6]:[]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.setLineDash([])};
const mirrorDraw=(x,Vx,Ay,fx)=>{const T=14;x.save();x.beginPath();for(let i=-120;i<=120;i+=4){const px=Vx+fx(i),py=Ay+i;i===-120?x.moveTo(px,py):x.lineTo(px,py)}for(let i=120;i>=-120;i-=4)x.lineTo(Vx+fx(i)+T,Ay+i);x.closePath();const gr=x.createLinearGradient(Vx-4,0,Vx+T,0);gr.addColorStop(0,"#16202f");gr.addColorStop(1,"#0a0f18");x.fillStyle=gr;x.fill();x.beginPath();for(let i=-120;i<=120;i+=4){const px=Vx+fx(i),py=Ay+i;i===-120?x.moveTo(px,py):x.lineTo(px,py)}const sv=x.createLinearGradient(0,Ay-120,0,Ay+120);sv.addColorStop(0,"#cfd8e8");sv.addColorStop(.5,"#ffffff");sv.addColorStop(1,"#9fb0c8");x.strokeStyle=sv;x.lineWidth=4;x.stroke();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1;x.beginPath();for(let i=-110;i<=110;i+=4){const px=Vx+fx(i)-3,py=Ay+i;i===-110?x.moveTo(px,py):x.lineTo(px,py)}x.stroke();x.restore()};
const lensDraw=(x,Cx,Ay,conv)=>{const hh=130,w=conv?22:11,e=conv?2:16;x.save();x.beginPath();if(conv){x.moveTo(Cx,Ay-hh);x.quadraticCurveTo(Cx+w*2,Ay,Cx,Ay+hh);x.quadraticCurveTo(Cx-w*2,Ay,Cx,Ay-hh)}else{x.moveTo(Cx-e,Ay-hh);x.lineTo(Cx+e,Ay-hh);x.quadraticCurveTo(Cx-w+2,Ay,Cx+e,Ay+hh);x.lineTo(Cx-e,Ay+hh);x.quadraticCurveTo(Cx+w+2,Ay,Cx-e,Ay-hh)}x.closePath();const gr=x.createLinearGradient(Cx-26,0,Cx+26,0);gr.addColorStop(0,"rgba(170,210,255,.55)");gr.addColorStop(.5,"rgba(220,240,255,.22)");gr.addColorStop(1,"rgba(150,190,255,.5)");x.fillStyle=gr;x.fill();x.strokeStyle="rgba(210,230,255,.85)";x.lineWidth=2;x.stroke();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.5;x.beginPath();x.moveTo(Cx-w*.7,Ay-hh*.7);x.quadraticCurveTo(Cx-w*1.2,Ay-hh*.3,Cx-w*.9,Ay+hh*.1);x.stroke();x.restore()};
const dot=(x,p,c,r=5)=>{x.fillStyle=c;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill()};
const arrow=(x,a,b,c,w=3)=>{seg(x,a,b,c,w);const d=Math.atan2(b[1]-a[1],b[0]-a[0]);x.fillStyle=c;x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(b[0]-10*Math.cos(d-.4),b[1]-10*Math.sin(d-.4));x.lineTo(b[0]-10*Math.cos(d+.4),b[1]-10*Math.sin(d+.4));x.fill()};
const ext=(a,d,k)=>[a[0]+d[0]*k,a[1]+d[1]*k],nrm=v=>{const m=Math.hypot(v[0],v[1])||1;return[v[0]/m,v[1]/m]};
const rule=(x,x0,S,mx,Ay)=>{x.save();x.strokeStyle="#6b7c9c";x.fillStyle="#8fa0c0";x.lineWidth=1;x.font="13px Vazirmatn,Arial";x.textAlign="center";for(let k=-mx;k<=mx;k+=5){const px=x0+k*S;if(px<4||px>996)continue;const L=k%10===0?7:4;x.beginPath();x.moveTo(px,Ay);x.lineTo(px,Ay+L);x.stroke();if(k%10===0&&k!==0)x.fillText(String(Math.abs(k)),px,Ay+19)}x.textAlign="left";x.fillText("cm",8,Ay+19);x.restore()};
const lab=(x,p,t,dy)=>{x.save();x.fillStyle="#9fd4ff";x.font="600 13px Vazirmatn,Arial";x.textAlign="center";x.fillText(t,p[0],p[1]+(dy||-12));x.restore()};
const dspec=(f,mode,fmax)=>{const P=TC.theme.pal,xs=(f>0&&isFinite(f))?Math.abs(f):(isFinite(f)?Math.abs(f):null);
 const dif=d=>mode==="m"?(isFinite(f)?(Math.abs(d-f)<.35?NaN:f*d/(d-f)):-d):(f>0&&Math.abs(d-f)<.35?NaN:1/(1/f-1/d));
 const mm=d=>{const q=dif(d);return -q/d};
 const vl=isFinite(f)?[{type:"vline",x:Math.abs(f),color:P[3],text:"d₀ = f",dash:[4,5]},{type:"vline",x:2*Math.abs(f),color:P[2],text:"d₀ = 2f",dash:[4,5]}]:[];
 return{dif,mm,spec:{panels:[
 {h:260,title:"فاصلهٔ تصویر dᵢ بر حسب فاصلهٔ جسم d₀",subtitle:"مقدار مثبت: تصویر حقیقی؛ مقدار منفی: تصویر مجازی",x:{label:"فاصلهٔ جسم d₀ (cm)",short:"d₀",min:2,max:80,pad:false},y:{label:"فاصلهٔ تصویر dᵢ (cm)",min:-100,max:100,pad:false},
  series:[...vl,{type:"line",fn:dif,a:2,b:80,n:700,color:P[0],label:"dᵢ(d₀)",width:2.6,tipFmt:v=>TC.fmtFull(+v.toPrecision(4))+" cm"}]},
 {h:240,title:"بزرگ‌نمایی m = −dᵢ ÷ d₀",subtitle:"مقدار منفی: تصویر وارونه؛ قدر مطلق بزرگ‌تر از ۱: تصویر بزرگ‌تر از جسم",x:{label:"فاصلهٔ جسم d₀ (cm)",short:"d₀",min:2,max:80,pad:false},y:{label:"بزرگ‌نمایی m (بدون یکا)",min:-5,max:5,pad:false},
  series:[...vl.map(q=>Object.assign({},q,{text:undefined})),{type:"hline",y:1,color:P[1],dash:[3,5],width:1.1},{type:"line",fn:mm,a:2,b:80,n:700,color:P[2],label:"m(d₀)",width:2.6,tipFmt:v=>TC.fmtFull(+v.toPrecision(3))}]}]}}};
const fa=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]),f1=(v,d=1)=>fa(v.toFixed(d).replace(".","٫"));
E["2-2"]=h=>{h.innerHTML=`<div class="ctl">${Bt("mtc","آینهٔ مقعر")}${Bt("mtv","آینهٔ محدب","ghost")}${Bt("mtp","آینهٔ تخت","ghost")}${R("mf","فاصلهٔ کانونی f (cm)",5,40,15)}${R("mo","فاصلهٔ جسم (cm)",5,60,30)}${R("mh","ارتفاع جسم (cm)",1,10,4)}</div><div class="result" id="mro"></div>`;
const W=1000,H=520,c=cv(h,W,H),x=c.getContext("2d"),Ay=260,Vx=820,S=7;let ty="mtc";
["mtc","mtv","mtp"].forEach(k=>g(k).onclick=()=>{ty=k;["mtc","mtv","mtp"].forEach(a=>g(a).className="btn "+(a===k?"primary":"ghost"))});
cv(h,10,10);const cwM=[...h.querySelectorAll("canvas")].pop(),fgM=new TC.Figure(cwM,{panels:[]});let sgM="",dM=null;
fgM.onOverlay=(cx,F)=>{if(!dM||!F.panels[1]||F.panels[1].isCustom)return;const d0=+g("mo").value,P=TC.theme.pal,a=dM.dif(d0),b=dM.mm(d0);if(isFinite(a))TC.live(cx,F.panels[0],d0,[[d0,a,P[0]]]);if(isFinite(b))TC.live(cx,F.panels[1],d0,[[d0,b,P[2]]])};
loop(c,()=>{const F=+g("mf").value,d0=+g("mo").value,hh=+g("mh").value,f=ty==="mtc"?F:ty==="mtv"?-F:Infinity;{const sg=ty+"|"+F;if(sg!==sgM){sgM=sg;dM=dspec(f,"m");fgM.set(dM.spec)}}x.fillStyle="#050a14";x.fillRect(0,0,W,H);seg(x,[0,Ay],[W,Ay],"#2a3858",1);rule(x,Vx,S,110,Ay);
if(isFinite(f)){const R2=Math.abs(2*f)*S,sg=f>0?-1:1;mirrorDraw(x,Vx,Ay,(i)=>sg*(R2-Math.sqrt(Math.max(0,R2*R2-i*i))))}else mirrorDraw(x,Vx,Ay,()=>0);
const Fp=isFinite(f)?[Vx-f*S,Ay]:null,P=[Vx-d0*S,Ay-hh*S];if(Fp){dot(x,Fp,"#51d5e8");dot(x,[Vx-2*f*S,Ay],"#a99aff",4);lab(x,Fp,"F");lab(x,[Vx-2*f*S,Ay],"C")}arrow(x,[P[0],Ay],P,"#f0bc72",4);
const hits=[],rays=[];const hit1=[Vx,P[1]];let r1;if(Fp)r1=nrm([hit1[0]-Fp[0],hit1[1]-Fp[1]]);else r1=[-1,0];if(Fp&&f>0)r1=nrm([Fp[0]-hit1[0],Fp[1]-hit1[1]]);
const vx=[Vx,Ay],v=[vx[0]-P[0],vx[1]-P[1]],r2=nrm([-v[0],v[1]]);let hit3,r3=[-1,0];if(Fp){const s=(Vx-P[0])/(Fp[0]-P[0]);hit3=[Vx,P[1]+(Fp[1]-P[1])*s]}else hit3=[Vx,P[1]+(Ay-P[1])*.4],r3=nrm([-1,0]);
[[hit1,r1,"#59d6a3"],[vx,r2,"#f27d8d"],[hit3,r3,"#ff9bd0"]].forEach(([hp,d,col])=>{seg(x,P,hp,col+"aa",1.4);seg(x,hp,ext(hp,d,900),col,1.8)});
let msg="";if(isFinite(f)&&Math.abs(d0-f)<1e-6)msg="جسم روی کانون است؛ پرتوهای بازتابیده موازی‌اند و تصویر در بی‌نهایت می‌افتد.";else{const di=isFinite(f)?f*d0/(d0-f):-d0,m=-di/d0,real=di>0,I=[Vx-di*S,Ay-m*hh*S];[[hit1,r1],[vx,r2],[hit3,r3]].forEach(([hp])=>{if(!real)seg(x,hp,I,"#9fd4ff",1,true)});arrow(x,[I[0],Ay],I,real?"#fff":"#9fd4ff",3);msg=`${ty==="mtc"?"آینهٔ مقعر":ty==="mtv"?"آینهٔ محدب":"آینهٔ تخت"}: فاصلهٔ تصویر ${f1(di)} سانتی‌متر · بزرگ‌نمایی ${f1(m,2)} · تصویر ${real?"حقیقی و وارونه":"مجازی و مستقیم"} · ${Math.abs(m)>1?"بزرگ‌تر از جسم":Math.abs(m)<1?"کوچک‌تر از جسم":"هم‌اندازه با جسم"}<br><small>معادلهٔ آینه: ۱÷f = ۱÷d₀ + ۱÷dᵢ</small>`}
g("mro").innerHTML=msg;fgM.sched()})};

E["2-9"]=h=>{h.innerHTML=`<div class="ctl">${Bt("ltc","عدسی همگرا (محدب)")}${Bt("ltv","عدسی واگرا (مقعر)","ghost")}${R("lf","فاصلهٔ کانونی f (cm)",5,40,15)}${R("lo","فاصلهٔ جسم (cm)",5,60,30)}${R("lh","ارتفاع جسم (cm)",1,10,4)}</div><div class="result" id="lro"></div><div class="ctl">${R("sa","زاویهٔ تابش در شکست (درجه)",0,85,40)}${R("sn1","ضریب شکست محیط اول",1,2.5,1)}${R("sn2","ضریب شکست محیط دوم",1,2.5,1.5)}</div><div class="result" id="sro"></div>`;
const W=1000,c=cv(h,W,420),x=c.getContext("2d"),c2=(cv(h,W,300),[...h.querySelectorAll("canvas")].pop()),y2=c2.getContext("2d"),Ay=210,Cx=500,S=8;let ty="ltc";
["ltc","ltv"].forEach(k=>g(k).onclick=()=>{ty=k;["ltc","ltv"].forEach(a=>g(a).className="btn "+(a===k?"primary":"ghost"))});
cv(h,10,10);const cwL=[...h.querySelectorAll("canvas")].pop(),fgL=new TC.Figure(cwL,{panels:[]});c.parentNode.after(cwL.parentNode);let sgL="",dL=null;
cv(h,10,10);const cwR=[...h.querySelectorAll("canvas")].pop(),fgR=new TC.Figure(cwR,{panels:[]});c2.parentNode.after(cwR.parentNode);let sgR="";
fgL.onOverlay=(cx,F)=>{if(!dL||!F.panels[1]||F.panels[1].isCustom)return;const d0=+g("lo").value,P=TC.theme.pal,a=dL.dif(d0),b=dL.mm(d0);if(isFinite(a))TC.live(cx,F.panels[0],d0,[[d0,a,P[0]]]);if(isFinite(b))TC.live(cx,F.panels[1],d0,[[d0,b,P[2]]])};
fgR.onOverlay=(cx,F)=>{const p=F.panels[0];if(!p||p.isCustom)return;const a=+g("sa").value,n1=+g("sn1").value,n2=+g("sn2").value,q=n1/n2*Math.sin(a*Math.PI/180);if(q<=1)TC.live(cx,p,a,[[a,Math.asin(q)*180/Math.PI,TC.theme.pal[1]]])};
loop(c,()=>{const F=+g("lf").value,f=ty==="ltc"?F:-F,d0=+g("lo").value,hh=+g("lh").value;{const sg=ty+"|"+F;if(sg!==sgL){sgL=sg;dL=dspec(f,"l");fgL.set(dL.spec)}}
{const n1=+g("sn1").value,n2=+g("sn2").value,sg=n1+"|"+n2;if(sg!==sgR){sgR=sg;const P=TC.theme.pal,tc=n1>n2?Math.asin(n2/n1)*180/Math.PI:null;
 fgR.set({panels:[{h:280,title:"زاویهٔ شکست θ₂ بر حسب زاویهٔ تابش θ₁",subtitle:"قانون اسنل: ضریب شکست در سینوس زاویه در دو محیط برابر است"+(tc!==null?" · بالاتر از زاویهٔ بحرانی "+TC.fmtFull(+tc.toFixed(1))+" درجه بازتاب کلی رخ می‌دهد":""),x:{label:"زاویهٔ تابش θ₁ (درجه)",short:"θ₁",min:0,max:85,pad:false},y:{label:"زاویهٔ شکست θ₂ (درجه)",min:0,max:90,pad:false},
  series:[{type:"line",fn:u=>u,a:0,b:85,n:2,color:P[5],label:"بدون شکست (θ₂ = θ₁)",dash:[5,5],width:1.4},...(tc!==null?[{type:"vline",x:tc,color:P[4],text:"زاویهٔ بحرانی",dash:[4,5]}]:[]),
   {type:"line",fn:u=>{const q=n1/n2*Math.sin(u*Math.PI/180);return q>1?NaN:Math.asin(q)*180/Math.PI},a:0,b:85,n:400,color:P[3],label:"θ₂ (شکست)",width:2.6,tipFmt:v=>TC.fmtFull(+v.toPrecision(4))+" درجه"}]}]})}}
x.fillStyle="#050a14";x.fillRect(0,0,W,420);seg(x,[0,Ay],[W,Ay],"#2a3858",1);rule(x,Cx,S,62,Ay);
lensDraw(x,Cx,Ay,ty==="ltc");const F1=[Cx-f*S,Ay],F2=[Cx+f*S,Ay];dot(x,F1,"#51d5e8");dot(x,F2,"#51d5e8");lab(x,F1,"F₁");lab(x,F2,"F₂");const P=[Cx-d0*S,Ay-hh*S];arrow(x,[P[0],Ay],P,"#f0bc72",4);
const h1=[Cx,P[1]],h2=[Cx,Ay],s3=(Cx-P[0])/((f>0?F1[0]:F2[0])-P[0]),h3=[Cx,P[1]+(Ay-P[1])*s3];
const o1=f>0?nrm([F2[0]-h1[0],F2[1]-h1[1]]):nrm([h1[0]-F1[0],h1[1]-F1[1]]),o2=nrm([h2[0]-P[0],h2[1]-P[1]]);
[[h1,o1,"#59d6a3"],[h2,o2,"#f27d8d"],[h3,[1,0],"#ff9bd0"]].forEach(([hp,d,col])=>{seg(x,P,hp,col+"aa",1.4);seg(x,hp,ext(hp,d,900),col,1.8)});
let msg="";if(f>0&&Math.abs(d0-f)<1e-6)msg="جسم روی کانون است؛ پرتوهای شکسته موازی‌اند و تصویر در بی‌نهایت می‌افتد.";else{const di=1/(1/f-1/d0),m=-di/d0,real=di>0,I=[Cx+di*S,Ay-m*hh*S];if(!real)[h1,h2,h3].forEach(hp=>seg(x,hp,I,"#9fd4ff",1,true));arrow(x,[I[0],Ay],I,real?"#fff":"#9fd4ff",3);msg=`${ty==="ltc"?"عدسی همگرا":"عدسی واگرا"}: فاصلهٔ تصویر ${f1(di)} سانتی‌متر · بزرگ‌نمایی ${f1(m,2)} · تصویر ${real?"حقیقی و وارونه":"مجازی و مستقیم"}<br><small>معادلهٔ عدسی نازک: ۱÷f = ۱÷d₀ + ۱÷dᵢ</small>`}g("lro").innerHTML=msg;
const a1=+g("sa").value*Math.PI/180,n1=+g("sn1").value,n2=+g("sn2").value,sn=n1/n2*Math.sin(a1),O=[500,150];y2.fillStyle="#050a14";y2.fillRect(0,0,W,300);y2.fillStyle="#0e2442";y2.fillRect(0,150,W,150);seg(y2,[0,150],[W,150],"#4a5a8c",2);seg(y2,[500,10],[500,290],"#2a3858",1,true);
seg(y2,[500-Math.sin(a1)*190,150-Math.cos(a1)*190],O,"#f0bc72",3);seg(y2,O,[500+Math.sin(a1)*190,150-Math.cos(a1)*190],"#ff9bd0",1.6);let sm="";if(sn<=1){const a2=Math.asin(sn);seg(y2,O,[500+Math.sin(a2)*190,150+Math.cos(a2)*190],"#59d6a3",3);sm=`قانون اسنل: n₁·sinθ₁ = n₂·sinθ₂ ⟵ زاویهٔ شکست ${f1(a2*180/Math.PI,1)} درجه (پرتو ${n2>n1?"به خط عمود نزدیک":"از خط عمود دور"} شد)`}else sm="بازتاب کلی: زاویه از زاویهٔ بحرانی بزرگ‌تر است و نور کاملاً بازمی‌تابد.";g("sro").innerHTML=sm;fgL.sched();fgR.sched()})};
})();
