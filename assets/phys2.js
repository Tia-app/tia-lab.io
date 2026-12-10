/* فیزیک هشتم، فصل الکتریسیته: ماژول‌های ۱۰ تا ۱۸ آزمایشگاه فیزیک */
(()=>{
const {E,loop}=TIA,K=KIT,g=id=>document.getElementById(id);
const KC="#f0bb72",QE=1.602e-19;
const cvs=(vis,W,H)=>{const c=K.canvas(vis,W,H),x=c.getContext("2d");return[c,x]};
const disc=(x,px,py,r,col,t,tc)=>{if(window.REAL&&r>=4&&/^#[0-9a-f]{6}$/i.test(col))REAL.sphere(x,px,py,r,col);else{x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill()}if(t){x.fillStyle=tc||"#fff";x.font=`700 ${Math.round(r*1.35)}px Arial`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,px,py+r*.08)}};
const EL=[["",""],["H","هیدروژن",1],["He","هلیم",4],["Li","لیتیم",7],["Be","برلیم",9],["B","بور",11],["C","کربن",12],["N","نیتروژن",14],["O","اکسیژن",16],["F","فلوئور",19],["Ne","نئون",20]];

/* ۱۰ ـ بار الکتریکی و ساختار اتم */
E["2-10"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="bctl">${K.rng("ca_z","شمار پروتون‌ها (Z)",1,10,3)}${K.rng("ca_d","الکترون‌های گرفته (+) یا از دست‌رفته (−)",-6,6,0)}</div>`;
 const [c,x]=cvs(V,1000,440);
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="ca_q">۰</b><small>بار خالص (e)</small></div><div><b id="ca_s">خنثی</b><small>وضعیت</small></div><div><b id="ca_a">—</b><small>نماد اتم یا یون</small></div></div>
 <div class="ctl" style="margin-top:6px"><div class="field"><label>شمار الکترون‌های منتقل‌شده (مثلاً 1e12)</label><input id="ca_n" value="1e12" autocomplete="off"></div><div class="field"><label>جهت</label><select id="ca_dir"><option value="-1">از جسم خنثی گرفته می‌شود</option><option value="1">به جسم خنثی داده می‌شود</option></select></div></div><div class="result" id="ca_r"></div>`);
 let t=0;
 const info=()=>{const Z=K.num("ca_z",3),d=K.num("ca_d",0),el=EL[Z],ne=Z+d,q=-d;
  g("ca_q").textContent=(q>0?"+":q<0?"−":"")+K.fa(Math.abs(q));g("ca_s").textContent=q===0?"خنثی":q>0?"کاتیون (مثبت)":"آنیون (منفی)";g("ca_s").style.color=q>0?"#ff7a8a":q<0?"#6fb0ff":"";
  g("ca_a").textContent=el[0]+(q===0?"":q>0?(q>1?q:"")+"+":(q<-1?-q:"")+"−");
  const sub=Math.abs(q)===0?"تعداد الکترون‌ها با پروتون‌ها برابر است و بار خالص صفر است.":q>0?`اتم ${K.fa(q)} الکترون از دست داده؛ پروتون‌ها (${K.fa(Z)}) بیشتر از الکترون‌ها (${K.fa(ne)}) شده‌اند.`:`اتم ${K.fa(-q)} الکترون گرفته؛ الکترون‌ها (${K.fa(ne)}) بیشتر از پروتون‌ها (${K.fa(Z)}) شده‌اند.`;
  L.set("اتم "+el[1]+(q===0?"":" با بار "+(q>0?"مثبت":"منفی")),`<p>${sub}</p><p>پروتون ${K.fa(Z)}، نوترون ${K.fa(el[2]-Z)}، الکترون ${K.fa(ne)}.</p><p>بار هر الکترون <b>−e</b> و بار هر پروتون <b>+e</b> است؛ e = ۱٫۶×۱۰⁻¹۹ کولن. بار هر جسم همیشه مضرب درستی از e است (کوانتیده بودن بار).</p>`,"پایستگی بار: الکترون ساخته یا نابود نمی‌شود؛ فقط جابه‌جا می‌شود.")};
 const calc=()=>{const n=Math.abs(K.num("ca_n",0)),qq=(+g("ca_dir").value>0?-1:1)*n*QE,a=Math.abs(qq),u=a>=1?[a,"C"]:a>=1e-3?[a*1e3,"mC"]:a>=1e-6?[a*1e6,"µC"]:[a*1e9,"nC"];
  g("ca_r").innerHTML=`بار جسم: <b>${qq>0?"+":"−"}${K.sci(a)} C</b> (${qq>0?"+":"−"}${K.sci(u[0])} ${u[1]}) · جسم ${qq>0?"مثبت":"منفی"} می‌شود<br>برای بار ۱ nC باید حدود <b>${K.sci(1e-9/QE)}</b> الکترون منتقل شود.`};
 K.wire(["ca_z","ca_d"],info,{ca_d:v=>(v>0?"+":"")+K.fa(v)});["ca_n","ca_dir"].forEach(i=>g(i).addEventListener("input",calc));g("ca_dir").addEventListener("change",calc);calc();
 loop(c,dt=>{t+=dt;const T=K.theme(),Z=K.num("ca_z",3),d=K.num("ca_d",0),el=EL[Z],ne=Z+d,q=-d,W=1000,H=440,cx=500,cy=220;
  x.fillStyle=T.bg;x.fillRect(0,0,W,H);
  const hc=q>0?"#ff5d73":q<0?"#4d8dff":"#8aa0c8",g1=x.createRadialGradient(cx,cy,10,cx,cy,200);g1.addColorStop(0,hc+(q?"55":"22"));g1.addColorStop(1,hc+"00");x.fillStyle=g1;x.fillRect(0,0,W,H);
  const shells=[2,8],R=[88,150];x.strokeStyle=T.grid;x.lineWidth=1.2;shells.forEach((_,i)=>{x.beginPath();x.arc(cx,cy,R[i],0,7);x.stroke()});
  const nn=el[2]-Z;const nuc=[];for(let i=0;i<Z+nn;i++)nuc.push(i<Z?"p":"n");
  nuc.forEach((tp,i)=>{const a=i*2.4,r=7+Math.sqrt(i)*7.2;disc(x,cx+Math.cos(a)*r,cy+Math.sin(a)*r,9,tp==="p"?"#ff5d73":"#9aa6bd",tp==="p"?"+":"")});
  let e1=Math.min(2,ne),e2=Math.max(0,ne-2);const place=(n,r,sp)=>{for(let i=0;i<n;i++){const a=t*sp+i/n*Math.PI*2;disc(x,cx+Math.cos(a)*r,cy+Math.sin(a)*r,8.5,"#4d8dff","−")}};place(e1,R[0],1.5);place(Math.min(8,e2),R[1],.9);
  if(ne>10){place(ne-10,205,.6)}
  K.txt(x,el[0]+(q===0?"":q>0?(q>1?q:"")+"+":(q<-1?-q:"")+"−"),90,60,{size:44,w:700,color:T.ink});K.txt(x,el[1],90,100,{size:15,color:T.mute});
  K.txt(x,`بار خالص = (${K.fa(Z)} − ${K.fa(ne)}) × e = ${q>0?"+":q<0?"−":""}${K.fa(Math.abs(q))} e`,500,415,{size:16,color:T.ink});
  x.fillStyle="#ff5d73";x.fillRect(830,40,12,12);K.txt(x,"پروتون (+)",905,46,{size:13,color:T.mute});x.fillStyle="#9aa6bd";x.fillRect(830,66,12,12);K.txt(x,"نوترون (بدون بار)",890,72,{size:13,color:T.mute});x.fillStyle="#4d8dff";x.fillRect(830,92,12,12);K.txt(x,"الکترون (−)",902,98,{size:13,color:T.mute})});
};
K.s3("2-10","اتم و بار الکتریکی زنده","الکترون‌ها روی لایه‌ها می‌چرخند. یکی از الکترون‌های لایهٔ بیرونی گاهی جدا می‌شود و دوباره برمی‌گردد؛ در لحظه‌ای که اتم الکترون کم دارد بار خالص مثبت و در لحظهٔ بازگشت خنثی است.",t=>{
 const L=[],P=[];K.ring(L,0,0,0,2,"#344a78",1.2,48,"y");K.ring(L,0,0,0,3.4,"#344a78",1.2,48,"x");K.ring(L,0,0,0,3.4,"#2a3c64",1.2,48,"z");
 for(let i=0;i<6;i++){const a=i*1.1;P.push([Math.cos(a)*.5,Math.sin(a*1.3)*.5,Math.sin(a)*.5,i%2?"#ff5d73":"#9aa6bd",12])}
 const away=(Math.sin(t*.8)+1)/2,gone=away>.8;
 for(let i=0;i<4;i++){const a=t*1.3+i*Math.PI/2;P.push([Math.cos(a)*2,0,Math.sin(a)*2,"#4d8dff",8])}
 for(let i=0;i<5;i++){const a=t*.8+i*1.256;P.push([Math.cos(a)*3.4,Math.sin(a)*3.4,0,"#4d8dff",8])}
 const a=t*.8+5*1.256,r=3.4+away*3.6;P.push([Math.cos(a)*r,Math.sin(a)*r,0,gone?"#7ab3ff":"#4d8dff",gone?10:8]);
 return{l:L,p:P,c:gone?"الکترون دور شد؛ اتم الان کاتیون با بار مثبت است.":"الکترون در جای خودش است؛ اتم خنثی است."}},"#f0bb72");


/* ۱۱ ـ روش‌های باردار کردن */
E["2-11"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="cm_c"></div><div class="bctl">${K.rng("cm_p","پیشرفت آزمایش",0,100,0)}</div>`;
 const [c,x]=cvs(V,1000,420);V.insertAdjacentHTML("beforeend",`<div class="result" id="cm_r"></div>`);
 let mode=0;
 const TXT=[["مالش","دو جسم خنثی به هم مالیده می‌شوند. الکترون‌ها از جسمی که آن‌ها را سست‌تر نگه می‌دارد (مثلاً شیشه) به دیگری (مثلاً ابریشم) می‌روند. جسم اول مثبت و دوم منفی می‌شود و اندازهٔ بارها برابر است."],["تماس","جسم باردار به جسم خنثی می‌چسبد و بار میان آن‌ها تقسیم می‌شود. دو جسم هم‌اندازه بعد از جدا شدن بار هم‌نام و برابر دارند."],["القا","جسم باردار فقط نزدیک می‌شود و به آن نمی‌خورد. بارها در جسم خنثی جابه‌جا می‌شوند. با اتصال زمین و بعد قطع آن، جسم با بار ناهم‌نام میله باردار می‌ماند."]];
 const sym=(px,py,s,col)=>K.txt(x,s,px,py,{size:20,w:700,color:col});
 const glassBar=(x0,y0,w,h,fill)=>{x.save();const gr=x.createLinearGradient(0,y0,0,y0+h);gr.addColorStop(0,"rgba(235,248,255,.92)");gr.addColorStop(.25,fill||"rgba(156,198,228,.75)");gr.addColorStop(.8,"rgba(96,150,196,.7)");gr.addColorStop(1,"rgba(60,100,150,.8)");x.fillStyle=gr;x.beginPath();x.roundRect(x0,y0,w,h,h/2);x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.5;x.stroke();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.roundRect(x0+h*.4,y0+h*.12,w-h*.8,h*.14,4);x.fill();x.restore()};
 const clothBar=(x0,y0,w,h)=>{x.save();const gr=x.createLinearGradient(x0,0,x0+w,0);gr.addColorStop(0,"#b6709f");gr.addColorStop(.5,"#e6b3d4");gr.addColorStop(1,"#b6709f");x.fillStyle=gr;x.beginPath();x.moveTo(x0,y0+8);for(let i=0;i<=20;i++){x.lineTo(x0+w*i/20,y0+Math.sin(i*1.3)*5+(i%2?3:0))}x.lineTo(x0+w,y0+h-6);for(let i=20;i>=0;i--){x.lineTo(x0+w*i/20,y0+h+Math.sin(i*1.1+1)*5)}x.closePath();x.fill();x.strokeStyle="rgba(120,50,100,.35)";x.lineWidth=1.2;for(let i=1;i<9;i++){x.beginPath();x.moveTo(x0+w*i/9,y0+4);x.quadraticCurveTo(x0+w*i/9+10,y0+h/2,x0+w*i/9-4,y0+h);x.stroke()}x.restore()};
 const sphere=(px,py,r,fill)=>{if(window.REAL){REAL.sphere(x,px,py,r,fill);x.save();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.ellipse(px-r*.35,py-r*.4,r*.22,r*.12,-.6,0,7);x.fill();x.restore()}else{const gr=x.createRadialGradient(px-r*.3,py-r*.3,r*.1,px,py,r);gr.addColorStop(0,"#e9eefc");gr.addColorStop(1,fill);x.fillStyle=gr;x.beginPath();x.arc(px,py,r,0,7);x.fill()}};
 const NEG="#4d8dff",POS="#ff5d73";
 const draw=()=>{const T=K.theme(),p=K.num("cm_p",0)/100;x.fillStyle=T.bg;x.fillRect(0,0,1000,420);let note="";
  if(mode===0){
   const n=Math.min(4,Math.floor(p*4+.0001)),fl=p*4-n,rod=6-n,silk=6+n;
   glassBar(230,150,200,60);K.txt(x,"میلهٔ شیشه‌ای",330,125,{size:14,color:T.mute});
   clothBar(570,150,200,60);K.txt(x,"پارچهٔ ابریشمی",670,125,{size:14,color:T.mute});
   for(let i=0;i<6;i++){sym(255+i*32,172,"+",POS);sym(595+i*32,172,"+",POS)}
   for(let i=0;i<rod;i++)sym(255+i*32,196,"−",NEG);
   for(let i=0;i<silk;i++)sym(595+(i%6)*32,196+Math.floor(i/6)*26,"−",NEG);
   if(fl>0&&n<4){const f=fl;sym(430+(570-430)*f,300-Math.sin(f*Math.PI)*60,"−",NEG)}
   K.txt(x,`بار میله: +${K.fa(n)}e   |   بار ابریشم: −${K.fa(n)}e`,500,375,{size:17});
   note=`شمار الکترون منتقل‌شده ${K.fa(n)}؛ جمع بار دو جسم همیشه صفر می‌ماند: (+${K.fa(n)}) + (−${K.fa(n)}) = ۰`;
  }else if(mode===1){
   const mv=Math.min(1,p/.3),sep=p>.75?(p-.75)/.25*60:0,share=Math.min(1,Math.max(0,(p-.3)/.3)),qa=Math.round(8-4*share),qb=8-qa;
   const A=250+mv*140-sep,B=750-mv*140+sep;sphere(A,210,80,"#8aa0c8");sphere(B,210,80,"#8aa0c8");
   const dots=(cx,q)=>{for(let i=0;i<q;i++){const a=i/q*6.28;sym(cx+Math.cos(a)*45,210+Math.sin(a)*45,"−",NEG)}};dots(A,qa);dots(B,qb);
   K.txt(x,"A",A,210,{size:22,w:700,color:"#1d2740"});K.txt(x,"B",B,210,{size:22,w:700,color:"#1d2740"});
   K.txt(x,`الکترون اضافهٔ A: ${K.fa(qa)}   |   B: ${K.fa(qb)}   |   جمع: ${K.fa(qa+qb)}`,500,375,{size:17});
   note="کرهٔ A در ابتدا ۸ الکترون اضافه دارد و B خنثی است. کره‌های یکسان بار را مساوی تقسیم می‌کنند؛ جمع کل بار تغییر نمی‌کند (پایستگی بار).";
  }else{
   const st=p<.2?0:p<.5?1:p<.75?2:3,rx=p<.2?120+p/.2*160:p<.75?280:280-(p-.75)/.25*160,nL=[2,1,1,2][st],nR=[2,3,2,1][st],net=[0,0,1,1][st];
   glassBar(rx-110,175,170,50);for(let i=0;i<4;i++)sym(rx-90+i*38,200,"−",NEG);K.txt(x,"میلهٔ باردار منفی",rx-25,150,{size:13,color:T.mute});
   sphere(600,200,95,"#8aa0c8");
   for(let i=0;i<4;i++)sym(550+(i%2)*55,170+Math.floor(i/2)*45,"+",POS);
   for(let i=0;i<nL;i++)sym(540,185+i*35,"−",NEG);for(let i=0;i<nR;i++)sym(665,160+i*35,"−",NEG);
   if(st===2){x.strokeStyle=T.ink;x.lineWidth=3;x.beginPath();x.moveTo(600,295);x.lineTo(600,345);x.moveTo(570,345);x.lineTo(630,345);x.moveTo(580,355);x.lineTo(620,355);x.moveTo(590,365);x.lineTo(610,365);x.stroke();sym(650,330,"−",NEG)}
   const msg=["۱) میله دور است: کره خنثی است.","۲) میله نزدیک می‌شود: الکترون‌ها از میله دور می‌شوند؛ طرف نزدیک مثبت و طرف دور منفی (جمع بار صفر).","۳) اتصال زمین: یک الکترون از کره به زمین می‌رود.","۴) اتصال زمین قطع و میله دور می‌شود: کره بار مثبت می‌ماند و بار در آن پخش می‌شود."];
   K.txt(x,msg[st],500,395,{size:14});K.txt(x,`بار خالص کره: ${net?"+"+K.fa(net):K.fa(0)}e`,500,50,{size:17});
   note="در القا میله به کره نمی‌خورد و بار خودش کم نمی‌شود؛ بار کره ناهم‌نام میله است.";
  }
  g("cm_r").innerHTML=note};
 K.chips(g("cm_c"),TXT.map(a=>a[0]),i=>{mode=i;g("cm_p").value=0;g("cm_p").dispatchEvent(new Event("input"));L.set("باردار کردن به روش "+TXT[i][0],`<p>${TXT[i][1]}</p>`,"پایستگی بار: بار ساخته یا نابود نمی‌شود.")});
 K.wire(["cm_p"],draw,{cm_p:v=>K.fa(v)+"٪"});loop(c,()=>{draw()});
};
K.s3("2-11","باردار کردن با مالش","الکترون‌ها از میلهٔ شیشه‌ای به پارچه می‌روند. تا وقتی پارچه بار منفی نگرفته، هر دو خنثی‌اند؛ رنگ نقطه‌ها نشان‌دهندهٔ بار جسم در لحظه است.",t=>{
 const L=[],P=[];K.box(L,-2.5,0,0,2.4,.9,.9,"#8dc4ff",1.4);K.box(L,2.5,0,0,2.4,.9,.9,"#d9a0c8",1.4);
 const ph=(t*.35)%1;for(let i=0;i<5;i++){const f=Math.min(1,Math.max(0,ph*1.6-i*.12));if(f>0&&f<1)P.push([-1.3+f*2.6,Math.sin(f*Math.PI)*1.2,(i-2)*.2,"#4d8dff",8])}
 for(let i=0;i<5;i++){P.push([-2.5+(i-2)*.45,.3,0,ph>.7?"#ff5d73":"#a9b5d4",8])}
 return{l:L,p:P,c:ph>.7?"میله الکترون از دست داده و مثبت شد؛ پارچه منفی است.":"الکترون‌ها در حال رفتن از میله به پارچه‌اند."}},"#f0bb72");

/* ۱۲ ـ الکتروسکوپ */
E["2-12"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="bctl">${K.rng("es_q","بار میله (بر حسب e، منفی تا مثبت)",-10,10,6)}${K.rng("es_d","فاصلهٔ میله تا کلاهک",1,10,8)}</div><div class="kchips" id="es_b"></div>`;
 const [c,x]=cvs(V,1000,440);V.insertAdjacentHTML("beforeend",`<div class="result" id="es_r"></div>`);
 let Qe=0,touched=false,ang=0;
 const leaf=()=>{const q=K.num("es_q",6),d=K.num("es_d",8),ind=Math.abs(q)*(10-d)/9*.9;return Math.min(75,16*Math.sqrt(Math.abs(Qe)+(touched?0:ind)))};
 K.chips(g("es_b"),["میله را نزدیک کن (القا)","به کلاهک بزن (تماس)","اتصال زمین","بار صفر"],i=>{
  const q=K.num("es_q",6);if(i===1){Qe=q*.7;touched=true;g("es_d").value=10;g("es_d").dispatchEvent(new Event("input"))}
  else if(i===0){touched=false;g("es_d").value=2;g("es_d").dispatchEvent(new Event("input"))}
  else if(i===2){Qe=0}else{Qe=0;touched=false}
  const m=["میله نزدیک است، ولی نمی‌خورد؛ بار در الکتروسکوپ جابه‌جا می‌شود و برگه‌ها از هم باز می‌شوند. با دور شدن میله بار برمی‌گردد و برگه‌ها بسته می‌شوند.","میله به کلاهک زد: بار از میله به الکتروسکوپ رسید و الکتروسکوپ هم‌نام میله باردار شد. حالا با دور کردن میله هم برگه‌ها باز می‌مانند.","با اتصال زمین، بار اضافی از الکتروسکوپ خارج می‌شود و برگه‌ها بسته می‌شوند.","الکتروسکوپ خنثی شد."][i];
  L.set("الکتروسکوپ چه نشان می‌دهد؟",`<p>${m}</p><p>باز بودن برگه‌ها یعنی بار وجود دارد؛ ولی علامت بار را به‌تنهایی نشان نمی‌دهد. برای تشخیص علامت، میلهٔ با بار معلوم را نزدیک می‌کنند: اگر بازشدگی بیشتر شد، بارها هم‌نام‌اند.</p>`,"نیروی دافعه بین بارهای هم‌نام برگه‌ها را باز می‌کند.")});
 K.wire(["es_q","es_d"],()=>{},{es_q:v=>(v>0?"+":"")+K.fa(v)});
 loop(c,dt=>{const T=K.theme(),W=1000,H=440;const tgt=leaf();ang+=(tgt-ang)*Math.min(1,dt*6);const q=K.num("es_q",6),d=K.num("es_d",8);
  REAL.bench(x,W,H,392);const a=ang*Math.PI/180;REAL.electroscope(x,660,238,1.45,a);
  // میله
  const rx=200+d*28;REAL.rod(x,rx-190,100,rx,100,q>=0?"glass":"ebonite");K.txt(x,(q>0?"+":q<0?"−":"")+K.fa(Math.abs(q)),rx-95,66,{size:18,w:700,color:q>=0?"#ff8d9b":"#8da8ff"});
  for(let i=0;i<Math.min(8,Math.abs(Qe)|0);i++)K.txt(x,Qe>0?"+":"−",645+i%4*10,150+Math.floor(i/4)*14,{size:13,color:Qe>0?"#ff5d73":"#4d8dff"});
  K.txt(x,`زاویهٔ برگه‌ها: ${K.fa(Math.round(ang*2))}°`,860,60,{size:15});K.txt(x,`بار الکتروسکوپ: ${Qe===0?"صفر":K.fa(+Qe.toFixed(1))+"e"}`,860,90,{size:15,color:T.mute});
  g("es_r").innerHTML=ang<3?"برگه‌ها بسته‌اند: الکتروسکوپ بار قابل‌دیدن ندارد.":"برگه‌ها از هم باز شده‌اند: بارهای هم‌نام روی دو برگه همدیگر را می‌رانند."});
 g("es_b").children[0].click();
};
K.s3("2-12","برگه‌های الکتروسکوپ","دو برگهٔ باردار هم‌نام همدیگر را می‌رانند. بازشدگی با بار تغییر می‌کند و برگه‌ها آرام نوسان می‌کنند.",t=>{
 const L=[],P=[],q=1+Math.sin(t*.7)*.5,a=.2+q*.6;K.ring(L,0,0,0,1.6,"#46608f",1.2,40,"z");K.ring(L,0,-1,0,1.6,"#46608f",1.2,40,"z");L.push([0,1.6,0,0,0,0,"#cfd8ee",3]);
 L.push([0,0,0,-Math.sin(a)*2,-Math.cos(a)*2,0,"#f0bc72",3],[0,0,0,Math.sin(a)*2,-Math.cos(a)*2,0,"#f0bc72",3]);P.push([0,1.9,0,"#e8eeff",12],[-Math.sin(a)*2,-Math.cos(a)*2,0,"#ff5d73",9],[Math.sin(a)*2,-Math.cos(a)*2,0,"#ff5d73",9]);
 return{l:L,p:P,c:`زاویهٔ هر برگه حدود ${Math.round(a*57.3)} درجه است.`}},"#f0bb72");

/* ۱۳ ـ قانون کولن */
E["2-13"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="bctl">${K.rng("cl_a","بار اول q₁ (µC)",-10,10,4)}${K.rng("cl_b","بار دوم q₂ (µC)",-10,10,-3)}${K.rng("cl_r","فاصله r (cm)",2,50,10)}</div>`;
 const [,x]=cvs(V,1000,260);const w=document.createElement("div");w.className="canvaswrap";w.innerHTML="<canvas width='1000' height='380'></canvas>";V.appendChild(w);const fg=new TC.Figure(w.firstChild,{panels:[]});
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="cl_f">—</b><small>اندازهٔ نیرو (N)</small></div><div><b id="cl_t">—</b><small>نوع نیرو</small></div><div><b id="cl_x">—</b><small>اگر r دو برابر شود</small></div></div>`);
 const KC9=9e9,F=(a,b,r)=>KC9*Math.abs(a*b)*1e-12/((r/100)**2);
 const draw=()=>{const a=K.num("cl_a",4),b=K.num("cl_b",-3),r=K.num("cl_r",10),f=F(a,b,r),T=K.theme(),W=1000,H=260;
  x.fillStyle=T.bg;x.fillRect(0,0,W,H);const gap=100+r*12,x1=500-gap/2,x2=500+gap/2,y=120;
  const col=v=>v>0?"#ff5d73":v<0?"#4d8dff":"#8aa0c8";
  x.strokeStyle=T.grid;x.setLineDash([5,5]);x.beginPath();x.moveTo(x1,y+50);x.lineTo(x2,y+50);x.stroke();x.setLineDash([]);K.txt(x,"r = "+K.fa(r)+" cm",500,y+68,{size:14,color:T.mute});
  disc(x,x1,y,22+Math.abs(a)*2.4,col(a),a>0?"+":a<0?"−":"");disc(x,x2,y,22+Math.abs(b)*2.4,col(b),b>0?"+":b<0?"−":"");
  const rep=a*b>0,len=Math.min(160,20+Math.log10(1+f)*55);x.strokeStyle="#f0bc72";x.fillStyle="#f0bc72";x.lineWidth=4;
  const arrow=(px,dir)=>{const s=px+dir*(22+Math.abs(px===x1?a:b)*2.4);x.beginPath();x.moveTo(s,y);x.lineTo(s+dir*len,y);x.stroke();x.beginPath();x.moveTo(s+dir*len,y);x.lineTo(s+dir*(len-12),y-8);x.lineTo(s+dir*(len-12),y+8);x.fill()};
  if(a&&b){arrow(x1,rep?-1:1);arrow(x2,rep?1:-1)}
  g("cl_f").textContent=a&&b?K.sci(f):"۰";g("cl_t").textContent=!(a&&b)?"بدون نیرو":rep?"دافعه (هم‌نام)":"جاذبه (ناهم‌نام)";g("cl_x").textContent=a&&b?K.sci(f/4)+" N":"—";
  const pts=[];for(let rr=2;rr<=50;rr+=.5)pts.push([rr,Math.min(F(a,b,rr),F(a,b,2)*1)]);
  fg.set({panels:[{h:340,title:"نیرو بر حسب فاصله (F ∝ 1/r²)",subtitle:"با دو برابر شدن فاصله نیرو یک‌چهارم می‌شود",x:{label:"فاصله r (cm)",short:"r",min:0,max:50,pad:false},y:{label:"نیرو F (N)",short:"F",min:0,max:Math.max(1e-9,Math.min(F(a,b,2),Math.max(F(a,b,r)*2,F(a,b,10)*3))*1.05),pad:false},series:[{type:"line",data:pts,color:"#f0bc72",label:"F(r)",width:3,tipFmt:v=>K.sci(v)+" N"},{type:"scatter",data:[[r,f]],color:"#59d6a3",label:"وضعیت فعلی"}]}]});
  L.set("قانون کولن",`<p>اندازهٔ نیروی بین دو بار نقطه‌ای: <b>F = k·|q₁q₂| / r²</b> با k = ۹×۱۰⁹ N·m²/C².</p><p>اکنون: F = ۹×۱۰⁹ × (${K.fa(Math.abs(a))}×۱۰⁻⁶ × ${K.fa(Math.abs(b))}×۱۰⁻⁶) / (${K.fa(r/100)})² ≈ <b>${K.sci(f)} N</b></p><p>بارهای هم‌نام یکدیگر را می‌رانند و ناهم‌نام‌ها می‌ربایند.</p>`,"نمودار برای اندازهٔ نیرو است؛ جهت نیرو در تصویر بالا دیده می‌شود.")};
 K.wire(["cl_a","cl_b","cl_r"],draw,{cl_a:v=>(v>0?"+":"")+K.fa(v),cl_b:v=>(v>0?"+":"")+K.fa(v),cl_r:v=>K.fa(v)});
};
K.s3("2-13","نیروی کولن بین دو بار","بار مثبت و منفی به هم نزدیک می‌شوند و دوباره دور می‌شوند. هرچه نزدیک‌تر شوند خط نیرو پررنگ‌تر و بلندتر است.",t=>{
 const L=[],P=[],r=1.5+Math.abs(Math.sin(t*.6))*2.5;P.push([-r,0,0,"#ff5d73",16],[r,0,0,"#4d8dff",16]);const f=Math.min(2,2/(r*r));L.push([-r,0,0,-r+f,0,0,"#f0bc72",3],[r,0,0,r-f,0,0,"#f0bc72",3],[-r,-.6,0,r,-.6,0,"#344a78",1]);
 return{l:L,p:P,c:`فاصله ${(r*5).toFixed(0)} واحد؛ نیرو ${(1/(r*r)).toFixed(2)} برابر مقدار مرجع.`}},"#f0bb72");

/* ۱۴ ـ قانون اهم */
E["2-14"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="oh_c"></div><div class="bctl">${K.rng("oh_v","ولتاژ V (ولت)",0,12,6,.5)}${K.rng("oh_r","مقاومت R (اهم)",1,100,12)}</div>`;
 const [c,x]=cvs(V,1000,260);const w=document.createElement("div");w.className="canvaswrap";w.innerHTML="<canvas width='1000' height='360'></canvas>";V.appendChild(w);const fg=new TC.Figure(w.firstChild,{panels:[]});
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="oh_i">—</b><small>جریان I (A)</small></div><div><b id="oh_k">—</b><small>V ÷ I (Ω)</small></div><div><b id="oh_p">—</b><small>توان (W)</small></div></div>`);
 let m=0;const cur=(v,r)=>m===0?v/r:v/(r*(1+.35*v));
 const draw=()=>{const v=K.num("oh_v",6),r=K.num("oh_r",12),i=cur(v,r),T=K.theme(),W=1000,H=260;
  REAL.bench(x,W,H,238);const gl=Math.min(1,i*3);
  REAL.wire(x,[[200,98],[200,60],[455,60]]);REAL.wire(x,[[545,60],[800,60],[800,190],[m===0?596:545,190]]);REAL.wire(x,[[m===0?404:455,190],[200,190],[200,152]]);
  const mx=[.1,.2,.5,1,2,5,10,20].find(q=>q>=i)||20;REAL.meter(x,500,60,34,i,mx,"A","");
  REAL.battery(x,200,125,30,56,{volt:v});
  if(m===0)REAL.resistor(x,500,190,120,r*10,K.fa(r)+" Ω");else{REAL.bulb(x,500,146,28,gl);K.txt(x,"لامپ",500,236,{size:13,color:T.mute})}
  const dots=40,sp=i*.8;for(let k=0;k<dots;k++){const u=((k/dots+performance.now()/1000*sp*.3)%1)*2*(600+130);let px,py;if(u<600){px=200+u;py=60}else if(u<730){px=800;py=60+(u-600)}else if(u<1330){px=800-(u-730);py=190}else{px=200;py=190-(u-1330)}x.fillStyle="#4d8dffcc";x.beginPath();x.arc(px,py,3.5,0,7);x.fill()}
  g("oh_i").textContent=K.sci(+i.toFixed(4));g("oh_k").textContent=i>0?K.sci(+(v/i).toFixed(2)):"—";g("oh_p").textContent=K.sci(+(v*i).toFixed(3));
  const a=[];for(let vv=0;vv<=12;vv+=.25)a.push([vv,cur(vv,r)]);
  fg.set({panels:[{h:330,title:m===0?"نمودار V–I برای مقاومت اهمی":"نمودار V–I برای لامپ (غیراهمی)",subtitle:m===0?"خط راست یعنی V/I ثابت است؛ شیب نمودار I بر V برابر ۱/R است":"با گرم‌شدن رشته مقاومت بالا می‌رود و نمودار خمیده می‌شود",x:{label:"ولتاژ V (V)",short:"V",min:0,max:12,pad:false},y:{label:"جریان I (A)",short:"I",min:0,max:Math.max(.2,cur(12,1)>cur(12,r)?cur(12,r)*1.2:cur(12,r)*1.2),pad:false},series:[{type:"line",data:a,color:m?"#ff9d6e":"#f0bc72",label:"I(V)",width:3,tipFmt:t=>K.sci(t)+" A"},{type:"scatter",data:[[v,i]],color:"#59d6a3",label:"وضعیت فعلی"}]}]});
  L.set(m===0?"قانون اهم":"لامپ اهمی نیست",m===0?`<p><b>V = R·I</b>. در رسانای اهمی نسبت V/I با تغییر ولتاژ ثابت می‌ماند و برابر مقاومت است.</p><p>اکنون I = ${K.fa(v)} ÷ ${K.fa(r)} = <b>${K.sci(+i.toFixed(4))} A</b></p>`:`<p>در لامپ رشتهٔ تنگستن با عبور جریان داغ می‌شود و مقاومتش زیاد می‌شود؛ پس V/I ثابت نیست. این رسانا از قانون اهم پیروی نمی‌کند.</p><p>در ${K.fa(v)} V مقاومت لحظه‌ای ≈ <b>${i>0?K.sci(+(v/i).toFixed(1)):"—"} Ω</b></p>`,"مدل لامپ برای نمایش مفهوم ساده شده است و دادهٔ دقیق یک لامپ مشخص نیست.")};
 K.chips(g("oh_c"),["مقاومت اهمی","لامپ رشته‌ای"],i=>{m=i;draw()});K.wire(["oh_v","oh_r"],draw,{oh_v:v=>K.fa(v),oh_r:v=>K.fa(v)});loop(c,draw);
};
K.s3("2-14","جریان در مدار ساده","بارها در حلقهٔ بسته می‌چرخند. سرعت چرخش با جریان متناسب است و با تغییر ولتاژ و مقاومت تغییر می‌کند.",t=>{
 const L=[],P=[],R=3,Vt=6+3*Math.sin(t*.4),Rr=1+.5*Math.sin(t*.25),I=Vt/(6*Rr);K.box(L,0,0,0,2*R,2*R*.6,.2,"#46608f",1.6);
 for(let i=0;i<24;i++){const u=((i/24+t*.08*I)%1)*4,s=u%1,e=Math.floor(u);const pts=[[-R+2*R*s,R*.6,0],[R,R*.6-2*R*.6*s,0],[R-2*R*s,-R*.6,0],[-R,-R*.6+2*R*.6*s,0]][e];P.push([...pts,"#4d8dff",6])}
 return{l:L,p:P,c:`ولتاژ ${Vt.toFixed(1)} ولت و مقاومت ${(6*Rr).toFixed(1)} اهم: جریان ${I.toFixed(2)} آمپر.`}},"#f0bb72");

/* ۱۵ ـ مدار متوالی و موازی */
E["2-15"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="sp_c"></div><div class="bctl">${K.rng("sp_v","ولتاژ باتری (V)",1,24,12)}${K.rng("sp_1","R₁ (Ω)",1,50,10)}${K.rng("sp_2","R₂ (Ω)",1,50,20)}${K.rng("sp_3","R₃ (Ω)",1,50,30)}</div>`;
 const [c,x]=cvs(V,1000,380);V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="sp_e">—</b><small>مقاومت معادل (Ω)</small></div><div><b id="sp_i">—</b><small>جریان کل (A)</small></div><div><b id="sp_p">—</b><small>توان کل (W)</small></div></div><table class="kt" id="sp_t"></table>`);
 let m=0;
 const sol=()=>{const v=K.num("sp_v",12),R=[1,2,3].map(i=>K.num("sp_"+i,10));if(m===0){const e=R[0]+R[1]+R[2],i=v/e;return{e,i,rows:R.map(r=>[r,i*r,i])}}const e=1/R.reduce((a,r)=>a+1/r,0);return{e,i:v/e,rows:R.map(r=>[r,v,v/r])}};
 const draw=()=>{const v=K.num("sp_v",12),{e,i,rows}=sol(),T=K.theme(),W=1000,H=380;REAL.bench(x,W,H,350);x.lineWidth=3;x.strokeStyle=T.ink;
  if(m===0){REAL.wire(x,[[150,160],[150,90],[275,90]]);REAL.wire(x,[[385,90],[445,90]]);REAL.wire(x,[[555,90],[615,90]]);REAL.wire(x,[[725,90],[850,90],[850,290],[150,290],[150,232]]);REAL.battery(x,150,196,30,64,{volt:v});[0,1,2].forEach(k=>{const px=330+k*170;REAL.resistor(x,px,90,110,rows[k][0]*10);K.txt(x,`R${K.fa(k+1)}=${K.fa(rows[k][0])}Ω`,px,56,{size:13,color:T.mute});K.txt(x,K.fa(+rows[k][1].toFixed(2))+" V",px,125,{size:13,color:"#59d6a3"})});K.txt(x,"I = "+K.fa(+i.toFixed(3))+" A",500,320,{size:16,color:"#4d8dff"})}
  else{REAL.wire(x,[[150,160],[150,70],[850,70],[850,310],[150,310],[150,232]]);REAL.battery(x,150,196,30,64,{volt:v});[0,1,2].forEach(k=>{const px=330+k*170;REAL.wire(x,[[px,70],[px,110]]);REAL.wire(x,[[px,270],[px,310]]);x.save();x.translate(px,190);x.rotate(Math.PI/2);REAL.resistor(x,0,0,100,rows[k][0]*10);x.restore();K.txt(x,`R${K.fa(k+1)}=${K.fa(rows[k][0])}Ω`,px,45,{size:13,color:T.mute});K.txt(x,K.fa(+rows[k][2].toFixed(2))+" A",px+52,190,{size:13,color:"#4d8dff"})});K.txt(x,"I کل = "+K.fa(+i.toFixed(3))+" A",500,345,{size:16,color:"#4d8dff"})}
  const t=performance.now()/1000;const per=m===0?[[150,90,850,90],[850,90,850,290],[850,290,150,290],[150,290,150,90]]:[[150,310,150,70],[150,70,850,70],[850,70,850,310],[850,310,150,310]];
  const tot=per.reduce((a,s)=>a+Math.hypot(s[2]-s[0],s[3]-s[1]),0);for(let k=0;k<30;k++){let u=((k/30+t*i*.04)%1)*tot,j=0;while(u>Math.hypot(per[j][2]-per[j][0],per[j][3]-per[j][1])){u-=Math.hypot(per[j][2]-per[j][0],per[j][3]-per[j][1]);j++}const s=per[j],l=Math.hypot(s[2]-s[0],s[3]-s[1]);x.fillStyle="#4d8dffcc";x.beginPath();x.arc(s[0]+(s[2]-s[0])*u/l,s[1]+(s[3]-s[1])*u/l,3.5,0,7);x.fill()}
  g("sp_e").textContent=K.sci(+e.toFixed(3));g("sp_i").textContent=K.sci(+i.toFixed(4));g("sp_p").textContent=K.sci(+(v*i).toFixed(3));
  g("sp_t").innerHTML="<tr><th>مقاومت</th><th>R (Ω)</th><th>V (V)</th><th>I (A)</th><th>P (W)</th></tr>"+rows.map((r,k)=>`<tr><td>R${K.fa(k+1)}</td><td>${K.fa(r[0])}</td><td>${K.sci(+r[1].toFixed(3))}</td><td>${K.sci(+r[2].toFixed(4))}</td><td>${K.sci(+(r[1]*r[2]).toFixed(3))}</td></tr>`).join("");
  L.set(m===0?"مدار متوالی (سری)":"مدار موازی",m===0?`<p>جریان همه‌جا یکی است و ولتاژ باتری بین مقاومت‌ها تقسیم می‌شود.</p><p><b>R = R₁ + R₂ + R₃ = ${K.fa(+e.toFixed(2))} Ω</b></p><p>اگر یکی از المنت‌ها قطع شود، کل مدار قطع می‌شود.</p>`:`<p>ولتاژ دو سر هر شاخه برابر ولتاژ باتری است و جریان کل میان شاخه‌ها تقسیم می‌شود.</p><p><b>۱/R = ۱/R₁ + ۱/R₂ + ۱/R₃</b> ⇒ R = ${K.fa(+e.toFixed(2))} Ω (کمتر از کوچک‌ترین مقاومت)</p><p>اگر یک شاخه قطع شود، بقیه کار می‌کنند.</p>`,"جمع جریان‌های شاخه‌ها برابر جریان کل است.")};
 K.chips(g("sp_c"),["متوالی (سری)","موازی"],i=>{m=i;draw()});K.wire(["sp_v","sp_1","sp_2","sp_3"],draw);loop(c,draw);
};
K.s3("2-15","دو شاخهٔ موازی","جریان کل در دو شاخه تقسیم می‌شود؛ شاخه‌ای که مقاومت کمتری دارد جریان بیشتری می‌گیرد و ذرات بیشتری از آن می‌گذرند.",t=>{
 const L=[],P=[],R1=1,R2=2+Math.sin(t*.3);K.box(L,0,0,0,6,2.4,.2,"#46608f",1.4);L.push([-3,0,0,3,0,0,"#46608f",1.2]);
 const n=1/R1,m=1/R2;for(let i=0;i<14;i++){const u=(i/14+t*.12*n)%1;P.push([-3+6*u,1.2,0,"#4d8dff",6])}for(let i=0;i<8;i++){const u=(i/8+t*.12*m)%1;P.push([-3+6*u,-1.2,0,"#4d8dff",6])}
 return{l:L,p:P,c:`شاخهٔ بالا (۱ اهم) جریان ${(n).toFixed(2)} و شاخهٔ پایین (${R2.toFixed(1)} اهم) جریان ${(m).toFixed(2)} برای هر ولت دارد.`}},"#f0bb72");

/* ۱۶ ـ توان و انرژی الکتریکی */
E["2-16"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="pw_c"></div><div class="bctl">${K.rng("pw_p","توان وسیله P (W)",5,3000,60,5)}${K.rng("pw_h","مدت کار در روز (ساعت)",.25,24,4,.25)}${K.rng("pw_d","شمار روز",1,60,30)}</div><div class="ctl"><div class="field"><label>بهای هر کیلووات‌ساعت (تومان؛ خودت وارد کن)</label><input id="pw_k" value="1000" autocomplete="off"></div></div>`;
 const w=document.createElement("div");w.className="canvaswrap";w.innerHTML="<canvas width='1000' height='360'></canvas>";V.appendChild(w);const fg=new TC.Figure(w.firstChild,{panels:[]});
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="pw_e">—</b><small>انرژی (kWh)</small></div><div><b id="pw_j">—</b><small>انرژی (ژول)</small></div><div><b id="pw_c2">—</b><small>هزینه (تومان)</small></div></div>`);
 const dev=[["لامپ LED",9],["لامپ رشته‌ای",60],["تلویزیون",100],["یخچال (میانگین)",150],["اتو",1200],["بخاری برقی",2000]];
 const draw=()=>{const P=K.num("pw_p",60),hr=K.num("pw_h",4),d=K.num("pw_d",30),k=Math.max(0,+(g("pw_k").value.replace(/[^\d.]/g,""))||0),kwh=P*hr*d/1000;
  g("pw_e").textContent=K.sci(+kwh.toFixed(3));g("pw_j").textContent=K.sci(kwh*3.6e6);g("pw_c2").textContent=K.fa(Math.round(kwh*k).toLocaleString("en"));
  const pts=[];for(let t=0;t<=d;t++)pts.push([t,P*hr*t/1000]);
  fg.set({panels:[{h:330,title:"انرژی مصرفی بر حسب شمار روز",subtitle:"E = P × t؛ شیب نمودار برابر مصرف روزانه است",x:{label:"روز",short:"t",min:0,max:d,pad:false},y:{label:"انرژی (kWh)",short:"E",min:0,max:Math.max(.1,kwh*1.1),pad:false},series:[{type:"line",data:pts,color:"#f0bc72",label:"E(t)",width:3,tipFmt:v=>K.sci(+v.toFixed(3))+" kWh"}]}]});
  L.set("توان و انرژی",`<p><b>P = V·I</b> نرخ مصرف انرژی است (وات = ژول بر ثانیه). انرژی: <b>E = P·t</b>.</p><p>اینجا: ${K.fa(P)} W × ${K.fa(hr)} h × ${K.fa(d)} روز = <b>${K.sci(+kwh.toFixed(3))} kWh</b></p><p>هر kWh برابر ۳٫۶ میلیون ژول است.</p>`,"قیمت هر کیلووات‌ساعت را خودت وارد می‌کنی؛ سایت قیمت رسمی ندارد.")};
 K.chips(g("pw_c"),dev.map(a=>a[0]+" ("+K.fa(a[1])+" W)"),i=>{g("pw_p").value=dev[i][1];g("pw_p").dispatchEvent(new Event("input"))});
 K.wire(["pw_p","pw_h","pw_d"],draw);g("pw_k").addEventListener("input",draw);
};
K.s3("2-16","توان وسیله و درخشش","با افزایش توان، لامپ روشن‌تر می‌شود و مقدار انرژی مصرفی در هر ثانیه بیشتر است؛ حلقه‌های نور نشان‌دهندهٔ توان لحظه‌ای‌اند.",t=>{
 const L=[],P=[],pw=.5+.5*Math.sin(t*.6)+.3;K.ring(L,0,0,0,1,"#f0bc72",2,36,"z");L.push([0,-1,0,0,-2.4,0,"#46608f",3]);
 for(let k=1;k<=4;k++)K.ring(L,0,0,0,1+k*pw*.5,"#f0bc72"+(k<3?"cc":"66"),1,36,"z");for(let i=0;i<10;i++){const a=i*.628+t;P.push([Math.cos(a)*(1.4+pw),Math.sin(a)*(1.4+pw),0,"#ffd98a",5])}
 return{l:L,p:P,c:`توان لحظه‌ای نسبی ${(pw*60).toFixed(0)} وات؛ انرژی در ۱ ساعت ${(pw*.06).toFixed(3)} کیلووات‌ساعت.`}},"#f0bb72");


/* ۱۸ ـ بانک سؤال الکتریسیته با تخته */
E["2-18"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const Q={
 "بار و اتم":[
  ["بار الکتریکی یک جسم −۳٫۲×۱۰⁻¹⁸ C است. این جسم چند الکترون اضافه دارد؟ (e = ۱٫۶×۱۰⁻¹⁹ C)",["۲","۲۰","۲۰۰","۲×۱۰¹⁹"],1,"n = q/e = ۳٫۲×۱۰⁻¹⁸ ÷ ۱٫۶×۱۰⁻¹⁹ = ۲۰ الکترون."],
  ["بار ۵ الکترون چند کولن است؟",["۸×۱۰⁻¹⁹ C","−۸×۱۰⁻¹⁹ C","−۸×۱۰⁻²⁰ C","+۱٫۶×۱۰⁻¹⁹ C"],1,"q = −۵ × ۱٫۶×۱۰⁻¹⁹ = −۸×۱۰⁻¹⁹ C؛ بار الکترون منفی است."],
  ["میلهٔ شیشه‌ای را با ابریشم مالش می‌دهیم و میله مثبت می‌شود. دلیلش چیست؟",["پروتون از ابریشم به شیشه رفته","الکترون از شیشه به ابریشم رفته","الکترون در شیشه ساخته شده","پروتون از شیشه خارج شده"],1,"پروتون‌ها در هسته‌اند و جابه‌جا نمی‌شوند. شیشه الکترون از دست می‌دهد و مثبت می‌شود."],
  ["اتمی ۳ پروتون و ۲ الکترون دارد. بار اتم چند e است؟",["−۱","صفر","+۱","+۵"],2,"(۳ − ۲) e = +e؛ این اتم کاتیون با بار +۱ است."],
  ["کدام ماده عایق است؟",["مس","آلومینیم","لاستیک","آب نمک"],2,"لاستیک الکترون آزاد کمی دارد و عایق است؛ فلزها و محلول نمک رسانا هستند."]],
 "کولن و الکتروسکوپ":[
  ["دو بار ۲ µC و ۳ µC در فاصلهٔ ۳۰ cm هستند. اندازهٔ نیرو چند نیوتون است؟ (k = ۹×۱۰⁹)",["۰٫۶","۶","۰٫۰۶","۱۸۰"],0,"F = ۹×۱۰⁹ × ۲×۱۰⁻⁶ × ۳×۱۰⁻⁶ ÷ (۰٫۳)² = ۰٫۰۵۴ ÷ ۰٫۰۹ = ۰٫۶ N."],
  ["اگر فاصلهٔ دو بار دو برابر شود، نیروی بینشان چند برابر می‌شود؟",["۲ برابر","نصف","یک‌چهارم","۴ برابر"],2,"F ∝ ۱/r²؛ با r دو برابر، F یک‌چهارم می‌شود."],
  ["اگر یکی از دو بار دو برابر و فاصله نصف شود، نیرو چند برابر می‌شود؟",["۲","۴","۸","۱۶"],2,"دو برابر شدن بار ×۲ و نصف شدن فاصله ×۴ ⇒ ×۸."],
  ["میلهٔ باردار منفی را به کلاهک الکتروسکوپ می‌زنیم و دور می‌کنیم. برگه‌ها چه می‌شوند؟",["بسته می‌شوند","باز می‌مانند","ابتدا بسته بعد باز","همیشه بسته"],1,"با تماس بار منتقل شد و الکتروسکوپ باردار ماند؛ برگه‌ها هم‌نام‌اند و همدیگر را می‌رانند."],
  ["بارهای هم‌نام چه نیرویی به هم وارد می‌کنند؟",["جاذبه","دافعه","هیچ","فقط وقتی تماس دارند"],1,"هم‌نام‌ها دافعه و ناهم‌نام‌ها جاذبه دارند."]],
 "جریان و اهم":[
  ["ولتاژ ۱۲ V به مقاومت ۴ Ω وصل شده است. جریان چند آمپر است؟",["۰٫۳۳","۳","۴۸","۱۲"],1,"I = V/R = ۱۲ ÷ ۴ = ۳ A."],
  ["جریان ۰٫۵ A به مدت ۲ دقیقه از مدار می‌گذرد. چه باری جابه‌جا شده است؟",["۱ C","۶۰ C","۱۰ C","۱۲۰ C"],1,"q = I·t = ۰٫۵ × ۱۲۰ = ۶۰ C."],
  ["کدام کمیت با طول سیم ارتباط مستقیم دارد؟",["رسانایی","مقاومت","جریان ثابت","ولتاژ باتری"],1,"با ثابت ماندن جنس و سطح مقطع، مقاومت با طول سیم متناسب است."],
  ["آمپرسنج چگونه در مدار قرار می‌گیرد؟",["موازی","متوالی","هر دو","به‌صورت زمین"],1,"آمپرسنج جریان را می‌سنجد و باید در مسیر جریان، متوالی بسته شود؛ ولت‌سنج موازی است."],
  ["در یک رسانای اهمی ولتاژ دو برابر شود، جریان چه می‌شود؟",["نصف","ثابت","دو برابر","چهار برابر"],2,"I = V/R و R ثابت است؛ پس I دو برابر می‌شود."]],
 "مدارها":[
  ["مقاومت‌های ۲، ۳ و ۵ اهم متوالی‌اند. مقاومت معادل؟",["۱٫۰۳ Ω","۱۰ Ω","۳٫۳ Ω","۳۰ Ω"],1,"سری: ۲ + ۳ + ۵ = ۱۰ Ω."],
  ["مقاومت‌های ۶ و ۳ اهم موازی‌اند. مقاومت معادل؟",["۹ Ω","۲ Ω","۴٫۵ Ω","۰٫۵ Ω"],1,"۱/R = ۱/۶ + ۱/۳ = ۳/۶ ⇒ R = ۲ Ω."],
  ["باتری ۱۲ V با مقاومت‌های ۲ Ω و ۴ Ω متوالی بسته شده است. ولتاژ دو سر مقاومت ۴ Ω چند ولت است؟",["۴","۶","۸","۱۲"],2,"I = ۱۲ ÷ ۶ = ۲ A و V = ۲ × ۴ = ۸ V."],
  ["۱۲ V به دو مقاومت ۶ Ω و ۱۲ Ω موازی بسته شده است. جریان کل؟",["۱ A","۲ A","۳ A","۶ A"],2,"I₁ = ۲ A و I₂ = ۱ A ⇒ جمع = ۳ A."],
  ["در منزل لامپ‌ها را موازی می‌بندند. دلیل اصلی؟",["جریان کمتر شود","هر لامپ مستقل کار کند و ولتاژ کامل بگیرد","مقاومت زیاد شود","باتری کوچک‌تر شود"],1,"در اتصال موازی هر شاخه ولتاژ کامل دارد و قطع یکی بقیه را خاموش نمی‌کند."]],
 "توان و انرژی":[
  ["وسیله‌ای با ولتاژ ۲۲۰ V جریان ۲ A می‌گیرد. توانش؟",["۱۱۰ W","۴۴۰ W","۲۲۲ W","۴٫۴ W"],1,"P = VI = ۲۲۰ × ۲ = ۴۴۰ W."],
  ["بخاری ۱۰۰۰ W به مدت ۳ ساعت روشن است. انرژی مصرفی؟",["۳ kWh","۳۰۰۰ kWh","۰٫۳ kWh","۳۳۳ kWh"],0,"E = ۱ kW × ۳ h = ۳ kWh."],
  ["لامپ ۶۰ W به مدت ۱۰ s روشن است. انرژی چند ژول؟",["۶","۶۰۰","۶۰","۶۰۰۰"],1,"E = P·t = ۶۰ × ۱۰ = ۶۰۰ J."],
  ["یک kWh چند ژول است؟",["۳۶۰۰","۳٫۶×۱۰⁶","۳٫۶×۱۰⁹","۱۰⁶"],1,"۱۰۰۰ W × ۳۶۰۰ s = ۳٫۶×۱۰⁶ J."]]
 };
 V.innerHTML=`<div class="kchips" id="qb_c"></div><div id="qb_q"></div><div class="kcol" style="margin-top:14px"><div class="result" style="margin-bottom:8px"><b>تختهٔ حل مسئله:</b> برای هر سؤال می‌توانی داده‌ها را بنویسی، مدار بکشی و محاسبه کنی. نوشته‌ها در همین مرورگر می‌مانند.</div><div id="qb_b"></div></div>`;
 K.board(g("qb_b"),{h:420,stamps:true,key:"qbank"});
 const names=Object.keys(Q);K.chips(g("qb_c"),names.map(n=>n+" ("+K.fa(Q[n].length)+")"),i=>{const el=g("qb_q");el.innerHTML="";K.quiz(el,Q[names[i]]);L.set("بانک سؤال: "+names[i],`<p>سؤال‌ها را حل کن و پاسخ را روی تخته بنویس. بعد از انتخاب گزینه، توضیح حل نشان داده می‌شود.</p>`,"سؤال‌ها از روی جزوه به‌صورت تمرین نوشته شده‌اند، نه کپی از آزمون.")});
};
K.s3("2-18","میدان بین دو بار","خط‌های نیروی دو بار ناهم‌نام: از مثبت خارج و به منفی وارد می‌شوند؛ ذره‌های کوچک مسیر خط میدان را می‌روند.",t=>{
 const L=[],P=[];P.push([-2,0,0,"#ff5d73",16],[2,0,0,"#4d8dff",16]);
 for(let k=0;k<7;k++){const a=-1.2+k*.4;let px=-2+.4*Math.cos(a),py=.4*Math.sin(a),pz=0,prev=[px,py,pz];for(let s=0;s<40;s++){let Ex=0,Ey=0;[[-2,1],[2,-1]].forEach(([qx,q])=>{const dx=px-qx,dy=py,r2=dx*dx+dy*dy+.05,r=Math.sqrt(r2);Ex+=q*dx/(r2*r);Ey+=q*dy/(r2*r)});const m=Math.hypot(Ex,Ey)||1;px+=.2*Ex/m;py+=.2*Ey/m;L.push([...prev,px,py,pz,"#f0bc72",1.2]);prev=[px,py,pz];if(Math.hypot(px-2,py)<.3)break}}
 for(let k=0;k<5;k++){const u=(t*.15+k/5)%1;P.push([-2+4*u,Math.sin(u*Math.PI)*(k-2)*.4,0,"#ffe2a0",5])}
 return{l:L,p:P,c:"خط‌های میدان از بار مثبت می‌آیند و به بار منفی می‌روند."}},"#f0bb72");


/* ۱۹ ـ میدان الکتریکی */
E["2-19"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="ef_b"></div><div class="bctl"><label><input type="checkbox" id="ef_v" checked> بردارهای میدان</label> <label><input type="checkbox" id="ef_l" checked> خط‌های میدان</label> <label><input type="checkbox" id="ef_p"> نقشهٔ پتانسیل</label></div>`;
 const [c,x]=cvs(V,1000,560);c.style.touchAction="none";c.style.cursor="crosshair";
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="ef_E">—</b><small>میدان در نشانگر E (kN/C)</small></div><div><b id="ef_V">—</b><small>پتانسیل در نشانگر V (kV)</small></div><div><b id="ef_F">—</b><small>نیرو بر بار ۱ nC (µN)</small></div></div>`);
 const KK=9e9,S=250,wx=px=>(px-500)/S,wy=py=>(280-py)/S; // ۲۵۰ پیکسل = ۱ متر
 let Q=[{x:-.6,y:0,q:1},{x:.6,y:0,q:-1}],mouse=null,drag=-1,dirty=true;
 const field=(X,Y)=>{let ex=0,ey=0,v=0;for(const a of Q){const dx=X-a.x,dy=Y-a.y,r2=Math.max(dx*dx+dy*dy,.0016),r=Math.sqrt(r2),k=KK*a.q*1e-6;ex+=k*dx/(r2*r);ey+=k*dy/(r2*r);v+=k/r}return[ex,ey,v]};
 const hit=(px,py)=>Q.findIndex(a=>Math.hypot(500+a.x*S-px,280-a.y*S-py)<26);
 const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*560]};
 c.addEventListener("pointerdown",e=>{const[p,q]=pos(e);drag=hit(p,q);mouse=[p,q];if(drag>=0)c.setPointerCapture(e.pointerId)});
 c.addEventListener("pointermove",e=>{const[p,q]=pos(e);mouse=[p,q];if(drag>=0){Q[drag].x=Math.max(-1.9,Math.min(1.9,wx(p)));Q[drag].y=Math.max(-1.05,Math.min(1.05,wy(q)));dirty=true}});
 c.addEventListener("pointerup",()=>drag=-1);c.addEventListener("pointerleave",()=>{mouse=null});
 c.addEventListener("dblclick",e=>{const[p,q]=pos(e),i=hit(p,q);if(i>=0){Q.splice(i,1);dirty=true}});
 /* صفحه‌کلید: Tab روی بوم، [ و ] انتخاب بار، فلش‌ها حرکت بار (Shift بیشتر)، + و − افزودن بار، Delete حذف، Alt+فلش حرکت نشانگر */
 let sel=0;c.tabIndex=0;c.setAttribute("role","application");
 const desc=()=>{c.setAttribute("aria-label","میدان الکتریکی. "+(Q.length?Q.map((a,i)=>"بار "+K.fa(i+1)+(a.q>0?" مثبت":" منفی")+" در x برابر "+K.fa(a.x.toFixed(2))+" و y برابر "+K.fa(a.y.toFixed(2))+" متر").join("؛ "):"باری روی صفحه نیست. برای افزودن بار + یا − را بزن."))};
 c.addEventListener("keydown",e=>{const k=e.key,st=e.shiftKey?.2:.05;let used=true;
  if(e.altKey&&k.startsWith("Arrow")){const d=e.shiftKey?60:20,m=mouse||[500,280];mouse=[Math.max(0,Math.min(1000,m[0]+(k==="ArrowRight"?d:k==="ArrowLeft"?-d:0))),Math.max(0,Math.min(560,m[1]+(k==="ArrowDown"?d:k==="ArrowUp"?-d:0)))]}
  else if(k==="]"){sel=(sel+1)%Math.max(1,Q.length)}else if(k==="["){sel=(sel-1+Q.length)%Math.max(1,Q.length)}
  else if(k.startsWith("Arrow")&&Q[sel]){const a=Q[sel];a.x=Math.max(-1.9,Math.min(1.9,a.x+(k==="ArrowRight"?st:k==="ArrowLeft"?-st:0)));a.y=Math.max(-1.05,Math.min(1.05,a.y+(k==="ArrowUp"?st:k==="ArrowDown"?-st:0)))}
  else if((k==="+"||k==="=")&&Q.length<12){Q.push({x:0,y:0,q:1});sel=Q.length-1}else if((k==="-"||k==="_")&&Q.length<12){Q.push({x:0,y:0,q:-1});sel=Q.length-1}
  else if((k==="Delete"||k==="Backspace")&&Q[sel]){Q.splice(sel,1);sel=Math.max(0,sel-1)}
  else used=false;
  if(used){e.preventDefault();dirty=true;desc()}});
 c.addEventListener("focus",desc);desc();const selRing=()=>{if(document.activeElement===c&&Q[sel]){const a=Q[sel],px=500+a.x*S,py=280-a.y*S;x.strokeStyle="#ffe2a0";x.lineWidth=3;x.setLineDash([6,4]);x.beginPath();x.arc(px,py,34,0,7);x.stroke();x.setLineDash([])}};
 K.chips(g("ef_b"),["+ بار مثبت","− بار منفی","دوقطبی","دو بار مثبت","خازن (صفحه‌ها)","پاک‌کردن"],i=>{const r=()=>(Math.random()-.5)*2;if(Q.length<12||i>=2){if(i===0)Q.push({x:r()*1.4,y:r()*.7,q:1});else if(i===1)Q.push({x:r()*1.4,y:r()*.7,q:-1});else if(i===2)Q=[{x:-.6,y:0,q:1},{x:.6,y:0,q:-1}];else if(i===3)Q=[{x:-.6,y:0,q:1},{x:.6,y:0,q:1}];else if(i===4){Q=[];for(let k=0;k<7;k++){Q.push({x:-.9+k*.3,y:.45,q:.5},{x:-.9+k*.3,y:-.45,q:-.5})}}else Q=[]}dirty=true;[...g("ef_b").children].forEach(b=>b.classList.remove("on"))},null);
 ["ef_v","ef_l","ef_p"].forEach(id=>g(id).addEventListener("change",()=>dirty=true));
 const lines=()=>{const out=[],src=Q.filter(a=>a.q>0),neg=!src.length;const st=neg?Q.filter(a=>a.q<0):src;st.forEach(a=>{const n=Math.round(10*Math.abs(a.q))+6;for(let k=0;k<n;k++){const th=k/n*6.2832+.2;let X=a.x+Math.cos(th)*.04,Y=a.y+Math.sin(th)*.04;const pts=[[X,Y]];for(let s=0;s<700;s++){const f=field(X,Y),m=Math.hypot(f[0],f[1])||1,sg=neg?-1:1;X+=sg*f[0]/m*.012;Y+=sg*f[1]/m*.012;pts.push([X,Y]);if(Math.abs(X)>2||Math.abs(Y)>1.2)break;if(Q.some(b=>b!==a&&((neg?b.q>0:b.q<0))&&Math.hypot(X-b.x,Y-b.y)<.05))break}out.push(pts)}});return out};
 const cache=document.createElement("canvas");cache.width=1000;cache.height=560;const cx2=cache.getContext("2d");
 const render=()=>{const T=K.theme();cx2.fillStyle=T.bg;cx2.fillRect(0,0,1000,560);
  if(g("ef_p").checked){const w=100,hh=56,im=cx2.createImageData(w,hh);for(let j=0;j<hh;j++)for(let i=0;i<w;i++){const f=field(wx(i*10+5),wy(j*10+5)),v=Math.tanh(f[2]/60e3);const k=(j*w+i)*4,a=Math.abs(v);im.data[k]=v>0?255:60;im.data[k+1]=v>0?90:130;im.data[k+2]=v>0?100:255;im.data[k+3]=Math.min(200,a*230)}const t2=document.createElement("canvas");t2.width=w;t2.height=hh;t2.getContext("2d").putImageData(im,0,0);cx2.imageSmoothingEnabled=true;cx2.drawImage(t2,0,0,1000,560)}
  cx2.strokeStyle=T.grid;cx2.lineWidth=1;cx2.beginPath();for(let i=0;i<=8;i++){cx2.moveTo(500+(i-4)*S/2*1,0);}cx2.stroke();
  if(g("ef_l").checked){cx2.lineWidth=1.4;cx2.strokeStyle="#f0bc72aa";lines().forEach(p=>{cx2.beginPath();p.forEach((q,i)=>{const X=500+q[0]*S,Y=280-q[1]*S;i?cx2.lineTo(X,Y):cx2.moveTo(X,Y)});cx2.stroke();const m=p[Math.floor(p.length*.45)],n=p[Math.floor(p.length*.45)+2];if(m&&n){const X=500+m[0]*S,Y=280-m[1]*S,a=Math.atan2(-(n[1]-m[1]),n[0]-m[0]);cx2.fillStyle="#f0bc72";cx2.beginPath();cx2.moveTo(X+Math.cos(a)*7,Y+Math.sin(a)*7);cx2.lineTo(X+Math.cos(a+2.5)*7,Y+Math.sin(a+2.5)*7);cx2.lineTo(X+Math.cos(a-2.5)*7,Y+Math.sin(a-2.5)*7);cx2.fill()}})}
  if(g("ef_v").checked){for(let i=0;i<=24;i++)for(let j=0;j<=13;j++){const X=wx(20+i*40),Y=wy(25+j*42),f=field(X,Y),m=Math.hypot(f[0],f[1]);if(m<1)continue;const len=Math.min(18,6+Math.log10(m/1e3+1)*9),a=Math.atan2(-f[1],f[0]),px=20+i*40,py=25+j*42;cx2.strokeStyle=`rgba(170,190,255,${Math.min(.9,.25+Math.log10(m/1e3+1)*.25)})`;cx2.lineWidth=1.6;cx2.beginPath();cx2.moveTo(px-Math.cos(a)*len/2,py-Math.sin(a)*len/2);cx2.lineTo(px+Math.cos(a)*len/2,py+Math.sin(a)*len/2);cx2.stroke();cx2.beginPath();cx2.moveTo(px+Math.cos(a)*len/2,py+Math.sin(a)*len/2);cx2.lineTo(px+Math.cos(a)*len/2-Math.cos(a-.5)*5,py+Math.sin(a)*len/2-Math.sin(a-.5)*5);cx2.stroke()}}
  dirty=false};
 loop(c,()=>{if(dirty)render();const T=K.theme();x.drawImage(cache,0,0);
  Q.forEach(a=>{const px=500+a.x*S,py=280-a.y*S,r=18+Math.abs(a.q)*6;const g1=x.createRadialGradient(px,py,2,px,py,r*2.2);g1.addColorStop(0,a.q>0?"#ff5d7366":"#4d8dff66");g1.addColorStop(1,"#0000");x.fillStyle=g1;x.fillRect(px-r*2.2,py-r*2.2,r*4.4,r*4.4);disc(x,px,py,r,a.q>0?"#ff5d73":"#4d8dff",a.q>0?"+":"−")});
   selRing();
 if(mouse&&drag<0){const X=wx(mouse[0]),Y=wy(mouse[1]),f=field(X,Y),m=Math.hypot(f[0],f[1]),a=Math.atan2(-f[1],f[0]);x.strokeStyle="#59d6a3";x.lineWidth=2;x.beginPath();x.arc(mouse[0],mouse[1],6,0,7);x.stroke();if(m>1){const len=Math.min(70,15+Math.log10(m/1e3+1)*28);x.lineWidth=3;x.beginPath();x.moveTo(mouse[0],mouse[1]);x.lineTo(mouse[0]+Math.cos(a)*len,mouse[1]+Math.sin(a)*len);x.stroke()}
   g("ef_E").textContent=K.sci(+(m/1e3).toPrecision(3));g("ef_V").textContent=K.sci(+(f[2]/1e3).toPrecision(3));g("ef_F").textContent=K.sci(+(m*1e-9*1e6).toPrecision(3))}
  K.txt(x,"بار را بکش · دوبار کلیک روی بار = حذف · ماوس را روی صفحه ببر تا میدان را اندازه بگیری",500,545,{size:11,color:T.mute})});
 L.set("میدان الکتریکی",`<p>هر بار در فضای اطرافش میدان الکتریکی می‌سازد؛ جهت میدان همان جهت نیرو بر یک بار آزمون مثبت است: <b>E = F/q</b>، و برای بار نقطه‌ای <b>E = k|q|/r²</b>.</p><p>خط‌های میدان از بار مثبت بیرون می‌آیند و به بار منفی می‌روند؛ جایی که خط‌ها به هم نزدیک‌ترند میدان قوی‌تر است. نقشهٔ پتانسیل (V = kq/r) قرمز نزدیک بار مثبت و آبی نزدیک بار منفی است.</p><p>خازن: بین دو صفحهٔ باردار ناهم‌نام میدان تقریباً یکنواخت است.</p>`,"مقیاس: هر ۲۵۰ پیکسل برابر ۱ متر و هر بار واحد ۱ µC است. اعداد برای نشانگر ماوس محاسبه می‌شوند.");
};
if(K.scn["2-18"])K.s3("2-19",...K.scn["2-18"].slice(0,1).map(()=>"خط‌های میدان دوقطبی"),K.scn["2-18"][1],K.scn["2-18"][2],K.scn["2-18"][3]);

/* ۱۷ ـ تخته فیزیک */
E["2-17"]=h=>{
 const L=K.mod(h,KC);L.vis.innerHTML="";
 K.board(L.vis,{h:520,stamps:true,key:"phys"});
 L.set("تخته‌ای برای نوشتن و کشیدن",
  `<p>مثل تختهٔ کلاس از قلم، پاک‌کن، خط، پیکان، مستطیل، دایره و متن استفاده کن. برای مدارها از ابزارهای «باتری»، «مقاومت»، «لامپ»، «کلید»، «آمپرسنج» و «ولت‌سنج» کمک بگیر و برای بارها «بار +» و «بار −» را بگذار.</p><p>نوشته‌ها در همین مرورگر نگه داشته می‌شوند و با «ذخیرهٔ تصویر» می‌توانی تخته را به‌صورت عکس بگیری.</p>`,
  "میان‌بر: Ctrl+Z برای برگرداندن. روی گوشی با انگشت بنویس.");
};
K.s3("2-17","نمودار نیروهای وارد بر جسم","تخته را برای رسم نمودار آزاد جسم به کار ببر: وزن به پایین، نیروی تکیه‌گاه به بالا و نیروی کشش در راستای نخ. بردارها آرام می‌چرخند تا ببینی هر نیرو کجا اثر می‌کند.",t=>{
 const L=[],P=[],a=.5+.4*Math.sin(t*.7);K.box(L,0,0,0,2,1.4,1.4,"#8aa0c8",1.6);L.push([0,0,0,0,-2.4,0,"#ff5d73",3],[0,0,0,0,2.4,0,"#59d6a3",3],[0,0,0,Math.cos(a)*3.2,Math.sin(a)*3.2,0,"#f0bc72",3]);
 P.push([0,-2.4,0,"#ff5d73",9],[0,2.4,0,"#59d6a3",9],[Math.cos(a)*3.2,Math.sin(a)*3.2,0,"#f0bc72",9]);L.push([-4,-.7,0,4,-.7,0,"#344a78",1]);
 return{l:L,p:P,c:"قرمز: وزن · سبز: نیروی عمودی سطح · نارنجی: نیروی کشش با زاویهٔ "+Math.round(a*57.3)+"°"}},"#f0bb72");
})();
