/* زمین‌شناسی هشتم: کانی‌ها و سنگ‌ها (ماژول‌های ۶-۱۰ تا ۶-۱۵ آزمایشگاه زمین) */
(()=>{
const {E,loop}=TIA,K=KIT,g=id=>document.getElementById(id);
const KC="#d9a35f";
const cvs=(vis,W,H)=>{const c=K.canvas(vis,W,H);return[c,c.getContext("2d")]};
const sl=K.rng,pick=(el,items,cb)=>K.chips(el,items,cb);
const disc=(x,px,py,r,col,t,tc)=>{if(window.REAL&&r>=4&&/^#[0-9a-f]{6}$/i.test(col))REAL.sphere(x,px,py,r,col);else{x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill()}if(t){x.fillStyle=tc||"#fff";x.font=`700 ${Math.round(r*1.2)}px Arial`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,px,py+r*.06)}};

/* ۱۰ ـ تشکیل کانی‌ها */
E["6-10"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const W=[["سرد شدن مواد مذاب","بعضی کانی‌ها از تبلور مواد مذاب هنگام سرد شدن پدید می‌آیند؛ بیشتر کانی‌های قیمتی این‌گونه ساخته می‌شوند. هرچه سردشدن آهسته‌تر باشد، بلورها فرصت می‌یابند بزرگ‌تر شوند."],["تبخیر محلول فراسیرشده","با تبخیر آب، محلول فراسیرشده می‌شود و نمک به‌صورت بلور از آن جدا می‌شود؛ مانند هالیت (نمک خوراکی). فعالیت کتاب: چند قطره از محلول را روی مقوای سیاه بچکان و صبر کن آب تبخیر شود."],["گرما و فشار","در اثر گرما و فشار، مواد دگرگون می‌شوند و کانی‌های تازه پدید می‌آیند؛ گرافیت نمونه‌ای از آن است."]];
 V.innerHTML=`<div class="kchips" id="mf_c"></div><div class="bctl" id="mf_ctl"></div>`;
 const [c,x]=cvs(V,1000,360);let m=0,t=0,pts=[];
 V.insertAdjacentHTML("beforeend",`<table class="kt"><tr><th>راه تشکیل</th><th>عامل</th><th>نمونه</th></tr><tr><td>تبلور مذاب</td><td>سرد شدن</td><td>کوارتز و بیشتر کانی‌های قیمتی</td></tr><tr><td>تبخیر محلول</td><td>از دست رفتن آب</td><td>هالیت، ژیپس</td></tr><tr><td>گرما و فشار</td><td>دگرگونی</td><td>گرافیت</td></tr></table>`);
 const setC=()=>{const ctl=g("mf_ctl");ctl.innerHTML=m===0?sl("mf_a","پیشرفت سردشدن",0,100,0)+sl("mf_r","سرعت سردشدن (۱ آهسته، ۱۰ سریع)",1,10,2):m===1?sl("mf_a","پیشرفت تبخیر",0,100,0):sl("mf_a","فشار و گرما",0,100,0);K.wire(["mf_a"].concat(m===0?["mf_r"]:[]),()=>{},{});
  const aa=g("mf_a");aa.addEventListener("input",()=>auto=false);pts=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()])};
 let auto=true;
 loop(c,dt=>{t+=dt;const T=K.theme();if(auto){const v=(K.num("mf_a",0)+dt*10)%101;g("mf_a").value=v;g("mf_a_v").textContent=K.fa(Math.round(v))}const a=K.num("mf_a",0)/100;x.fillStyle=T.bg;x.fillRect(0,0,1000,360);
  if(m===0){const r=K.num("mf_r",2);
   const cx=500,cy=170,w=520,h2=250;{const gl=x.createRadialGradient(cx,cy,20,cx,cy,w*.6);gl.addColorStop(0,`rgba(255,${150-a*60|0},40,${.5*(1-a*.7)})`);gl.addColorStop(1,"rgba(255,80,20,0)");x.fillStyle=gl;x.fillRect(cx-w*.8,cy-h2,w*1.6,h2*2);const lv=x.createRadialGradient(cx-60,cy-40,10,cx,cy,w*.6);lv.addColorStop(0,`rgb(255,${220-a*120|0},${90-a*40|0})`);lv.addColorStop(.5,`rgb(${240-a*70|0},${110-a*40|0},${30+a*10|0})`);lv.addColorStop(1,`rgb(${150-a*40|0},${40-a*10|0},${20})`);x.fillStyle=lv;x.beginPath();x.roundRect(cx-w/2,cy-h2/2,w,h2,16);x.fill();x.strokeStyle=`rgba(40,20,15,${.25+a*.5})`;x.lineWidth=5;x.stroke();x.save();x.clip();x.strokeStyle=`rgba(30,15,10,${a*.55})`;x.lineWidth=2;for(let i=0;i<14;i++){x.beginPath();let X=cx-w/2+i*40,Y=cy-h2/2;x.moveTo(X,Y);for(let k=0;k<6;k++){X+=Math.sin(i*3+k)*18;Y+=h2/6;x.lineTo(X,Y)}x.stroke()}x.restore()}
   const nu=r>6?24:r>3?10:4; const seeds=[];for(let i=0;i<nu;i++)seeds.push([cx-w/2+((i*.618)%1)*w,cy-h2/2+((i*.382+.1)%1)*h2]);
   pts.forEach((p,i)=>{const px=cx-w/2+p[0]*w,py=cy-h2/2+p[1]*h2;let d=1e9,s=0;seeds.forEach((q,j)=>{const dd=Math.hypot(px-q[0],py-q[1]);if(dd<d){d=dd;s=j}});const ordered=a>.4&&d<(a-.4)/.6*(w/Math.sqrt(nu))*.9;const jx=ordered?0:Math.sin(t*3+i)*5,jy=ordered?0:Math.cos(t*2.7+i)*5;disc(x,px+jx,py+jy,ordered?7:5,ordered?["#e8eeff","#b8e0ff","#ffe1b0","#d8ffd0"][s%4]:"#ffd9a0")});
   K.txt(x,a<.4?"مذاب داغ: ذره‌ها آزادانه حرکت می‌کنند":`بلورها رشد می‌کنند (${K.fa(nu)} هسته): ${nu<8?"درشت‌دانه":"ریزدانه"}`,500,330,{size:15})}
  else if(m===1){const wl=1-a*.8;x.fillStyle="rgba(190,220,255,.08)";x.fillRect(250,60,300,200);x.fillStyle="#4aa3ff66";x.fillRect(252,60+(1-wl)*200,296,200*wl);x.fillStyle="rgba(255,255,255,.35)";x.fillRect(256,64+(1-wl)*200,3,200*wl-8);x.strokeStyle="rgba(210,232,255,.8)";x.lineWidth=4;x.lineJoin="round";x.beginPath();x.moveTo(250,60);x.lineTo(250,260);x.lineTo(550,260);x.lineTo(550,60);x.stroke();x.strokeStyle="rgba(255,255,255,.4)";x.lineWidth=1.5;x.beginPath();x.moveTo(258,70);x.lineTo(258,250);x.stroke();
   const ions=Math.round(60);for(let i=0;i<ions;i++){const crys=a>.55&&i<(a-.55)/.45*ions;const px=crys?270+(i%10)*26:260+((i*53+t*10)%280),py=crys?245-Math.floor(i/10)*12:(60+(1-wl)*200+8)+((i*37)%(190*wl))+Math.sin(t+i)*3;if(crys){if(window.REAL){REAL.crystal(x,"halite",px+6,py+4,20,i)}else{x.fillStyle="#f2f4ff";x.fillRect(px,py,12,10)}}else disc(x,px,py,3,i%2?"#ffd36a":"#6fb0ff")}
   // مقوای سیاه
   {const bg=x.createLinearGradient(650,150,910,300);bg.addColorStop(0,"#262a33");bg.addColorStop(1,"#08090c");x.fillStyle=bg;x.fillRect(650,150,260,150);x.strokeStyle="rgba(255,255,255,.2)";x.lineWidth=2;x.strokeRect(650,150,260,150)}K.txt(x,"مقوای سیاه",780,135,{size:13,color:T.mute});const n2=Math.round(a*30);for(let i=0;i<n2;i++){x.fillStyle="#fff";const s=3+((i*7)%4);x.fillRect(665+((i*47)%230),165+((i*31)%120),s,s)}
   K.txt(x,a<.55?"آب تبخیر می‌شود و محلول غلیظ‌تر می‌شود":"محلول فراسیرشده؛ بلورهای هالیت پدیدار می‌شوند",500,330,{size:15})}
  else{const p=a;for(let l=0;l<6;l++){const y=70+l*(48-p*26);for(let i=0;i<9;i++){const px=250+i*55+(l%2)*27;x.strokeStyle="#9aa6bd";x.lineWidth=2;if(i<8){x.beginPath();x.moveTo(px,y);x.lineTo(px+55,y+(i%2?8:-8));x.stroke()}disc(x,px,y,7,"#cfd8ee")}}
   K.txt(x,"لایه‌های کربن با افزایش گرما و فشار فشرده‌تر و منظم‌تر می‌شوند (گرافیت)",500,330,{size:14});x.fillStyle="#ff6b4a";x.fillRect(120,60+(1-p)*180,24,p*180+4);K.txt(x,"فشار",132,50,{size:12,color:T.mute})}
 });
 pick(g("mf_c"),W.map(a=>a[0]),i=>{m=i;auto=true;setC();L.set(W[i][0],`<p>${W[i][1]}</p><p>روش‌های تشکیل کانی با عامل‌هایی مثل دما، فشار و غلظت محلول توضیح داده می‌شوند.</p>`,"شبیه‌سازی ساده است؛ زمان واقعی تشکیل بلور از ساعت‌ها تا میلیون‌ها سال است.")});g("mf_c").children[0].click();
};
K.s3("6-10","رشد بلور","لایه‌های ذره‌ها یکی‌یکی روی هستهٔ بلور می‌نشینند و بلور مکعبی بزرگ‌تر می‌شود؛ ساختار منظم درونی شکل بیرونی را می‌سازد.",t=>{
 const L=[],P=[],n=1+Math.floor((t*.6)%4),s=.9;for(let i=0;i<n*2;i++)for(let j=0;j<n*2;j++)for(let k=0;k<n*2;k++){P.push([(i-n+.5)*s,(j-n+.5)*s,(k-n+.5)*s,(i+j+k)%2?"#6fb0ff":"#ffd36a",8])}
 K.box(L,0,0,0,2*n*s,2*n*s,2*n*s,"#46608f",1.2);for(let i=0;i<8;i++){const a=i+t;P.push([Math.sin(a)*5,Math.cos(a*1.3)*3,Math.sin(a*.7)*3,"#8aa0c8",5])}
 return{l:L,p:P,c:`بلور ${n*2}×${n*2}×${n*2} ذره؛ ذره‌های آزاد در محلول به آن می‌پیوندند.`}},KC);

/* ۱۸ ـ آزمایشگاه کانی */
E["6-11"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const M=[["تالک",1,"صفحه‌ای/چرب","سفید","لایه‌ای"],["ژیپس (گچ)",2,"ابریشمی/شیشه‌ای","سفید","یک جهت"],["کلسیت",3,"شیشه‌ای","سفید","سه جهت (لوزی‌وجهی)"],["فلوئوریت",4,"شیشه‌ای","سفید","چهار جهت"],["آپاتیت",5,"شیشه‌ای","سفید","ضعیف"],["ارتوکلاز (فلدسپار)",6,"شیشه‌ای","سفید","دو جهت"],["کوارتز",7,"شیشه‌ای","سفید","ندارد (شکستگی صدفی)"],["توپاز",8,"شیشه‌ای","سفید","یک جهت"],["کوراندوم (یاقوت)",9,"شیشه‌ای","سفید","ندارد"],["الماس",10,"الماسی","بی‌رنگ/سفید","چهار جهت"]];
 const TL=[["ناخن",2.5],["سکهٔ مسی",3.5],["تیغ/شیشه",5.5],["سوهان فولادی",6.5]];
 V.innerHTML=`<div class="field"><label>یک کانی را انتخاب کن</label></div><div class="kchips" id="mn_m"></div><div class="field"><label>ابزار خراش</label></div><div class="kchips" id="mn_t"></div>`;
 const [c,x]=cvs(V,1000,340);V.insertAdjacentHTML("beforeend",`<div class="result" id="mn_r"></div><table class="kt"><tr><th>کانی</th><th>سختی موس</th><th>جلا</th><th>رنگ خاکهٔ پودر</th><th>شکست یا رخ</th></tr>${M.map(m=>`<tr><td>${m[0]}</td><td>${K.fa(m[1])}</td><td>${m[2]}</td><td>${m[3]}</td><td>${m[4]}</td></tr>`).join("")}</table><div class="result"><b>بازی تشخیص:</b> <span id="mn_q"></span> <div class="kchips" id="mn_o"></div><span id="mn_f"></span></div>`);
 let mi=6,ti=0,t=0;const res=()=>{const hd=M[mi][1],tool=TL[ti],sc=tool[1]>hd;g("mn_r").innerHTML=`${tool[0]} (سختی ≈ ${K.fa(tool[1])}) ${sc?'<b class="kgood">روی '+M[mi][0]+' خراش می‌اندازد</b>':'<b class="kbad">روی '+M[mi][0]+' خراش نمی‌اندازد</b>'}؛ سختی ${M[mi][0]} برابر ${K.fa(hd)} است.`;
  L.set("سختی کانی‌ها (مقیاس موس)",`<p>کانی سخت‌تر روی کانی نرم‌تر خراش می‌اندازد. مقیاس موس ده کانی مرجع از ۱ (تالک) تا ۱۰ (الماس) دارد.</p><p>این مقیاس ترتیبی است؛ فاصلهٔ سختی واقعی بین ۹ و ۱۰ بسیار بیشتر از بین ۱ و ۲ است.</p><p>خاکه (رنگ پودر کانی روی چینی) و جلا و رخ هم برای شناسایی به کار می‌روند.</p>`,"سختی ناخن و سکه تقریبی است.")};
 pick(g("mn_m"),M.map(m=>K.fa(m[1])+" "+m[0]),i=>{mi=i;res()});pick(g("mn_t"),TL.map(a=>a[0]),i=>{ti=i;res()});
 let qi=0;const Q=[["نرم‌ترین کانی مقیاس موس کدام است؟",[0,1,6],0],["کدام کانی روی شیشه خراش می‌اندازد ولی از الماس نرم‌تر است؟",[6,2,1],0],["کدام کانی پس از الماس سخت‌ترین کانی مقیاس موس است؟",[8,5,2],0]];
 const nq=()=>{const q=Q[qi%Q.length];g("mn_q").textContent=q[0];const opts=q[1].slice().sort(()=>Math.random()-.5);g("mn_o").innerHTML=opts.map(o=>`<button class="kchip" data-o="${o}">${M[o][0]}</button>`).join("");g("mn_o").onclick=e=>{const b=e.target.closest("button");if(!b)return;const ok=+b.dataset.o===q[1][0];g("mn_f").innerHTML=ok?'<span class="kgood">درست!</span> '+(qi%3===0?"تالک سختی ۱ دارد.":qi%3===1?"کوارتز سختی ۷ دارد و شیشه حدود ۵٫۵ است.":"کوراندوم سختی ۹ دارد."):'<span class="kbad">نادرست؛ سختی‌ها را در جدول ببین.</span>';qi++;setTimeout(nq,1800)}};nq();
 loop(c,dt=>{t+=dt;const T=K.theme();x.fillStyle=T.bg;x.fillRect(0,0,1000,340);
  // مقیاس سختی
  for(let i=0;i<10;i++){const px=60+i*88;x.fillStyle=i===mi?"#8be26e":T.grid;x.fillRect(px,230,70,70);K.txt(x,K.fa(i+1),px+35,255,{size:22,w:700,color:i===mi?"#111":T.ink});K.txt(x,M[i][0].split(" ")[0],px+35,285,{size:10,color:i===mi?"#111":T.mute})}
  TL.forEach((a,k)=>{const px=60+(a[1]-.5)*88;x.strokeStyle=k===ti?"#f0bb72":"#f0bb7255";x.lineWidth=k===ti?3:1.5;x.beginPath();x.moveTo(px,215);x.lineTo(px,160);x.stroke();K.txt(x,a[0]+" ("+K.fa(a[1])+")",px,148,{size:11,color:k===ti?"#f0bb72":T.mute})});
  const cx=500,cy=60,r=34+Math.sin(t)*1;if(window.REAL){REAL.crystal(x,["talc","gypsum","calcite","fluorite","apatite","feldspar","quartz","topaz","corundum","diamond"][mi],cx,cy+22,120,mi+1);K.txt(x,M[mi][0],cx+110,cy,{size:12,color:T.ink})}else{x.fillStyle="#cfd8ee";x.beginPath();for(let i=0;i<6;i++){const a=i*1.047+t*.25;x.lineTo(cx+Math.cos(a)*r*1.4,cy+Math.sin(a)*r*.9)}x.closePath();x.fill();K.txt(x,M[mi][0],cx,cy,{size:12,color:"#111"})}K.txt(x,"تیرک‌ها: جای ابزارها روی مقیاس سختی",500,325,{size:11,color:T.mute})});
 res();
};
K.s3("6-11","بلور مکعبی هالیت","هالیت (نمک خوراکی) شبکهٔ مکعبی دارد و در رخ مکعبی می‌شکند؛ ساختار درونی شکل بیرونی بلور را می‌سازد.",t=>{
 const L=[],P=[],a=t*.4;const rot=(x,y,z)=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)];for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){const p=rot((i-1.5)*.9,(j-1.5)*.9,(k-1.5)*.9);P.push([...p,(i+j+k)%2?"#4d8dff":"#f0bb72",(i+j+k)%2?10:7])}
 return{l:L,p:P,c:"شبکهٔ مکعبی از یون‌ها؛ برش‌ها در جهت‌های رخ مسطح و صاف رخ می‌دهد."}},KC);

/* ۱۹ ـ ساختار سیلیکات‌ها */
E["6-12"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const S=[["جزیره‌ای (تک‌چهاروجهی)","SiO₄⁴⁻","الیوین",0,"چهاروجهی‌ها اکسیژن مشترک ندارند."],["زنجیری ساده","SiO₃²⁻","پیروکسن",2,"هر چهاروجهی با دو همسایه دو اکسیژن مشترک دارد."],["حلقوی","Si₆O₁₈¹²⁻","بریل (زمرد)",2,"زنجیر بسته شده و حلقهٔ شش‌تایی می‌سازد."],["صفحه‌ای (ورقه‌ای)","Si₂O₅²⁻","میکا (مسکوویت)، تالک",3,"هر چهاروجهی با سه همسایه اکسیژن مشترک دارد."],["شبکه‌ای (سه‌بعدی)","SiO₂","کوارتز",4,"هر اکسیژن بین دو سیلیسیم مشترک است."]];
 V.innerHTML=`<div class="kchips" id="si_c"></div>`;const [c,x]=cvs(V,1000,400);let t=0,m=0;V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="si_f">—</b><small>فرمول واحد</small></div><div><b id="si_s">—</b><small>اکسیژن مشترک هر چهاروجهی</small></div><div><b id="si_e">—</b><small>نمونه</small></div></div>`);
 const tri=(px,py,s,rot,col)=>{x.fillStyle=col+"88";x.strokeStyle=col;x.lineWidth=2;x.beginPath();for(let i=0;i<3;i++){const a=rot+i*2.094-1.57;const X=px+Math.cos(a)*s,Y=py+Math.sin(a)*s;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath();x.fill();x.stroke();disc(x,px,py,5,"#ffd36a")};
 const pick2=i=>{m=i;g("si_f").textContent=S[i][1];g("si_s").textContent=K.fa(S[i][3]);g("si_e").textContent=S[i][2];L.set(S[i][0],`<p>${S[i][4]}</p><p>بلوک سازندهٔ سیلیکات‌ها چهاروجهی SiO₄ است: یک اتم سیلیسیم در مرکز و چهار اکسیژن در رأس‌ها. بیشتر کانی‌های پوستهٔ زمین سیلیکات‌اند.</p><p>هرچه اشتراک اکسیژن بیشتر باشد، کانی معمولاً سخت‌تر و پایدارتر است (کوارتز سخت‌تر از میکا).</p>`,"شکل دوبعدی ساده شدهٔ ساختار سه‌بعدی است.")};
 pick(g("si_c"),S.map(a=>a[0]),pick2);
 loop(c,dt=>{t+=dt;const T=K.theme();x.fillStyle=T.bg;x.fillRect(0,0,1000,400);const col="#8be26e";
  if(m===0){for(let i=0;i<4;i++)for(let j=0;j<2;j++)tri(250+i*170,150+j*130,45,t*.3*(j?1:-1)+i,col)}
  else if(m===1){for(let i=0;i<7;i++)tri(120+i*125,200+Math.sin(i*1.2)*30,48,i%2?.5:3.64,col);x.strokeStyle=T.mute;x.lineWidth=1;}
  else if(m===2){for(let i=0;i<6;i++){const a=i*1.047+t*.1;tri(500+Math.cos(a)*120,200+Math.sin(a)*120,42,a+1.57,col)}}
  else if(m===3){for(let r=0;r<3;r++)for(let i=0;i<7;i++)tri(140+i*115+(r%2)*55,110+r*100,40,(i+r)%2?.52:3.66,col)}
  else{for(let r=0;r<3;r++)for(let i=0;i<6;i++)for(let l=0;l<2;l++)tri(180+i*130+r*20+l*30,120+r*95+l*30,36,(i+r+l)%2?.52:3.66,l?"#6fb0ff":col)}
  K.txt(x,"مثلث = نمای ساده چهاروجهی SiO₄",500,375,{size:12,color:T.mute})});
 pick2(0);g("si_c").children[0].classList.add("on");
};
K.s3("6-12","چهاروجهی SiO₄","اتم سیلیسیم (زرد) در مرکز و چهار اکسیژن (قرمز) در رأس‌های چهاروجهی؛ همهٔ سیلیکات‌ها از همین واحد ساخته می‌شوند.",t=>{
 const L=[],P=[],a=t*.6,rot=(x,y,z)=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)];const V=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>rot(...v.map(q=>q*1.4)));P.push([0,0,0,"#ffd36a",15]);V.forEach(v=>{L.push([0,0,0,...v,"#cfd8ee",2]);P.push([...v,"#ff5d73",13])});for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)L.push([...V[i],...V[j],"#46608f",1.2]);
 return{l:L,p:P,c:"Si در مرکز و چهار O در رأس‌ها؛ زاویه‌ها حدود ۱۰۹٫۵ درجه است."}},KC);

/* ۱۳ ـ چرخهٔ سنگ */
E["6-13"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const N={ma:{n:"ماگما (مذاب)",c:"#ff6b4a",ex:"سنگ مذاب زیر زمین",x:500,y:70},ig:{n:"سنگ آذرین",c:"#ff9d6e",ex:"گرانیت، بازالت",x:820,y:150},sd:{n:"رسوب",c:"#d9c28a",ex:"ماسه، گل، قلوه‌سنگ",x:700,y:310},sr:{n:"سنگ رسوبی",c:"#e8c97a",ex:"ماسه‌سنگ، سنگ‌آهک، شیل",x:300,y:310},me:{n:"سنگ دگرگونی",c:"#a99aff",ex:"مرمر، اسلیت، گنیس",x:180,y:150}};
 const ED={ma:[["ig","سرد شدن و تبلور"]],ig:[["sd","هوازدگی و فرسایش"],["me","گرما و فشار"],["ma","ذوب شدن"]],sd:[["sr","فشردگی و سیمانی شدن"]],sr:[["me","گرما و فشار"],["sd","هوازدگی و فرسایش"],["ma","ذوب شدن"]],me:[["sd","هوازدگی و فرسایش"],["ma","ذوب شدن"]]};
 V.innerHTML=`<div class="result" id="rc_s"></div><div class="kchips" id="rc_o"></div>`;const [c,x]=cvs(V,1000,400);let cur="ma",path=["ma"],tok=null,t=0;
 V.insertAdjacentHTML("beforeend",`<table class="kt"><tr><th>نوع سنگ</th><th>چگونه ساخته می‌شود</th><th>نمونه</th></tr><tr><td>آذرین</td><td>سرد و سخت شدن ماگما</td><td>گرانیت، بازالت</td></tr><tr><td>رسوبی</td><td>انباشت و فشردگی رسوب‌ها</td><td>ماسه‌سنگ، سنگ‌آهک</td></tr><tr><td>دگرگونی</td><td>تغییر سنگ با گرما و فشار بدون ذوب کامل</td><td>مرمر، اسلیت</td></tr></table>`);
 const ui=()=>{g("rc_s").innerHTML=`اکنون: <b>${N[cur].n}</b> — ${N[cur].ex}. گام‌های طی‌شده: ${K.fa(path.length-1)}`;g("rc_o").innerHTML=ED[cur].map((e,i)=>`<button class="kchip" data-i="${i}">${e[1]} ← ${N[e[0]].n}</button>`).join("")+'<button class="kchip" data-r="1">از اول</button>';
  L.set(N[cur].n,`<p>${{ma:"ماگما سنگِ مذاب است. وقتی سرد شود بلور می‌سازد.",ig:"سنگ آذرین از سردشدن و سخت‌شدن ماگما پدید می‌آید؛ کند سرد شدن بلورهای درشت‌تر می‌دهد.",sd:"رسوب‌ها قطعه‌های حاصل از هوازدگی و فرسایش سنگ‌اند که با آب و باد جابه‌جا و انباشته می‌شوند.",sr:"رسوب‌ها زیر وزن لایه‌های بالایی فشرده و سیمانی می‌شوند و سنگ رسوبی می‌سازند.",me:"گرما و فشار زیاد (بدون ذوب کامل) کانی‌ها و بافت سنگ را عوض می‌کند و سنگ دگرگونی پدید می‌آید؛ مثلاً سنگ‌آهک به مرمر."}[cur]}</p><p>سنگ‌ها اجتماع یک یا چند کانی‌اند. این چرخه میلیون‌ها سال طول می‌کشد و راه‌های دیگری هم دارد.</p>`,"مسیرها ساده شده‌اند؛ هر سنگی می‌تواند از چند راه ادامه دهد.")};
 g("rc_o").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.r){cur="ma";path=["ma"];tok=null;ui();return}const ed=ED[cur][+b.dataset.i];tok={from:cur,to:ed[0],p:0};};
 loop(c,dt=>{t+=dt;const T=K.theme();x.fillStyle=T.bg;x.fillRect(0,0,1000,400);
  Object.keys(ED).forEach(a=>ED[a].forEach(e=>{const A=N[a],B=N[e[0]];x.strokeStyle=a===cur?"#f0bb72":T.grid;x.lineWidth=a===cur?2.5:1;x.beginPath();x.moveTo(A.x,A.y);x.lineTo(B.x,B.y);x.stroke();const mx=(A.x+B.x)/2,my=(A.y+B.y)/2;if(a===cur)K.txt(x,e[1],mx,my-8,{size:11,color:"#f0bb72"})}));
  Object.keys(N).forEach(k=>{const n=N[k],rr=k===cur?40:31,R=window.REAL;
   if(!R){disc(x,n.x,n.y,rr,n.c)}
   else if(k==="ma"){const gl=x.createRadialGradient(n.x,n.y,rr*.3,n.x,n.y,rr*2);gl.addColorStop(0,"rgba(255,120,40,.55)");gl.addColorStop(1,"rgba(255,80,20,0)");x.fillStyle=gl;x.beginPath();x.arc(n.x,n.y,rr*2,0,7);x.fill();R.sphere(x,n.x,n.y,rr,"#ff6a2a",1);x.fillStyle="rgba(255,220,120,.55)";for(let i=0;i<5;i++){x.beginPath();x.arc(n.x+Math.sin(t*.8+i*2)*rr*.5,n.y+Math.cos(t*.6+i*3)*rr*.4,rr*.12,0,7);x.fill()}}
   else if(k==="sd"){[[-.5,.3,.5,"#d9c28a"],[.4,.35,.45,"#b89a62"],[0,-.2,.55,"#e6d3a0"],[.7,-.1,.3,"#9c8456"],[-.8,-.1,.3,"#cbb27a"]].forEach(a=>R.sphere(x,n.x+a[0]*rr,n.y+a[1]*rr,rr*a[2],a[3],1))}
   else R.rock(x,{ig:"granite",sr:"sandstone",me:"marble"}[k],n.x,n.y,rr,k.length+3);
   K.txt(x,n.n,n.x,n.y+(k===cur?54:46),{size:12,w:k===cur?700:400,color:k===cur?T.ink:T.mute})});
  if(tok){tok.p+=dt*1.1;const A=N[tok.from],B=N[tok.to],p=Math.min(1,tok.p);disc(x,A.x+(B.x-A.x)*p,A.y+(B.y-A.y)*p,10,"#fff");if(tok.p>=1){cur=tok.to;path.push(cur);tok=null;ui()}}});
 ui();
};
K.s3("6-13","لایه‌های رسوبی و فشرده شدن","رسوب‌ها لایه‌لایه روی هم می‌نشینند و لایه‌های پایین زیر وزن بالاییِ‌ها فشرده می‌شوند؛ سرانجام سنگ رسوبی ساخته می‌شود.",t=>{
 const L=[],P=[],ph=(t*.1)%1;const layers=5;for(let l=0;l<layers;l++){const y=-2+l*.8*(1-ph*.25*(layers-l)/layers);K.box(L,0,y,0,5,.6*(1-ph*.35),3,["#d9c28a","#c9a26a","#b88a5a","#e8d29a","#a37a4f"][l],1.4);for(let i=0;i<10;i++)P.push([-2+((i*.43+l*.3)%4),y,Math.sin(i+l)*1.2,"#fff2c8",5])}
 const p=ph>.7?"سخت‌شده: سنگ رسوبی":"در حال فشرده‌شدن";return{l:L,p:P,c:p}},KC);

/* ۱۴ ـ نام و کانی‌های ایرانی */
E["6-14"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const C=[["بیرونیت","ابوریحان بیرونی","به نام دانشمند ایرانی ابوریحان بیرونی نام‌گذاری شده است."],["آویسنیت","ابوعلی سینا","به نام ابوعلی سینا نام‌گذاری شده است."],["ایرانیت","ایران","نخستین بار در ایران کشف شد."],["خادمیت","نصرالله خادم","در سال ۱۹۶۲ میلادی به افتخار نصرالله خادم، بنیان‌گذار و رئیس وقت سازمان زمین‌شناسی کشور، نام‌گذاری شد."]];
 V.innerHTML=`<div class="field"><label>نام کانی را انتخاب کن تا وجه تسمیه‌اش را ببینی</label></div><div class="kchips" id="ir_c"></div><div class="result" id="ir_r"></div><div class="result"><b>پسوند «ـیت» (ite):</b> در نام‌گذاری کانی‌ها معمولاً این پسوند به آخر نام اضافه می‌شود. معیار نام‌گذاری می‌تواند محل نخستین یافتن، نام کاشف، افتخار به دانشمند برجسته یا ویژگی‌هایی مثل رنگ، ترکیب شیمیایی و خاصیت آهن‌ربایی باشد.</div><div class="result" style="border-color:#ff6b81"><b>کانی زیان‌آور: پنبه‌نسوز (آزبست)</b><br>الیاف طبیعی این کانی در برابر گرما و کشش مقاوم‌اند و در لنت ترمز، لباس ضدحریق و سقف کاذب به کار رفته‌اند. اگر الیاف وارد هوا شوند و تنفس شوند، به دیوارهٔ شش می‌چسبند و می‌توانند یاخته‌های شش را به یاخته‌های سرطانی تبدیل کنند؛ در برخی کشورها استفاده از آن در صنعت ممنوع شده است.</div>`;
 const [c,x]=cvs(V,1000,260);let sel=0,t=0;
 V.insertAdjacentHTML("beforeend",`<div class="result"><b>سنجش:</b> <span id="ir_q"></span><div class="kchips" id="ir_o"></div><span id="ir_f"></span></div>`);
 const show=()=>{g("ir_r").innerHTML=`<b>${C[sel][0]}</b> — ${C[sel][2]}`;L.set(C[sel][0],`<p>${C[sel][2]}</p><p>نام کانی‌ها اغلب لاتین، یونانی یا رومی است؛ برخی هم برای نخستین‌بار در ایران یا به افتخار دانشمندان ایرانی نام‌گذاری شده‌اند.</p>`,"شمار کانی‌های ایرانی از این چهار نمونه بیشتر است.")};
 pick(g("ir_c"),C.map(a=>a[0]),i=>{sel=i;show()});
 let qi=0;const nq=()=>{const k=qi%C.length;g("ir_q").textContent=`کانی ${C[k][0]} با چه چیزی ارتباط دارد؟`;const opts=C.map(a=>a[1]).sort(()=>Math.random()-.5);g("ir_o").innerHTML=opts.map(o=>`<button class="kchip">${o}</button>`).join("");g("ir_o").onclick=e=>{const b=e.target.closest("button");if(!b)return;const ok=b.textContent===C[k][1];g("ir_f").innerHTML=ok?'<span class="kgood">درست!</span>':'<span class="kbad">نادرست؛ دوباره نگاه کن.</span>';if(ok){qi++;setTimeout(nq,1200)}}};nq();
 loop(c,dt=>{t+=dt;const T=K.theme();x.fillStyle=T.bg;x.fillRect(0,0,1000,260);C.forEach((a,i)=>{const px=140+i*240,on=i===sel;x.fillStyle=on?"#d9a35f33":"#ffffff08";x.strokeStyle=on?"#d9a35f":T.grid;x.lineWidth=on?2.5:1;x.beginPath();x.roundRect(px-100,40,200,150,14);x.fill();x.stroke();const a2=t*.4+i;if(window.REAL)REAL.crystal(x,["halite","hematite","pyrite","quartz"][i],px,98,86,i+2);else{x.fillStyle=["#c9d6ff","#ffd1a0","#a0e0c0","#e8b0ff"][i];x.beginPath();for(let k=0;k<6;k++){const aa=a2+k*1.047;x.lineTo(px+Math.cos(aa)*34,100+Math.sin(aa)*28)}x.closePath();x.fill()}K.txt(x,a[0],px,160,{size:16,w:700});K.txt(x,a[1],px,222,{size:12,color:T.mute})})});
 show();
};
K.s3("6-14","الیاف پنبه‌نسوز در هوا","الیاف نازک و سبک پنبه‌نسوز در هوا معلق می‌مانند و با دم وارد شش می‌شوند؛ برای همین کار با این کانی باید با رعایت اصول ایمنی انجام شود.",t=>{
 const L=[],P=[];for(let i=0;i<16;i++){const a=i*.9,x=-3+(i*.4)%6,y=Math.sin(a+t*.5)*1.5;const len=1+(i%3)*.4;L.push([x,y,Math.sin(i)*1.4,x+len,y+.3*Math.sin(i+t),Math.sin(i)*1.4,"#cfd8ee",2])}
 for(let i=0;i<10;i++)P.push([Math.sin(i*2+t*.4)*3,Math.cos(i*1.3+t*.3)*1.8,Math.sin(i)*1.4,"#9aa6bd",5]);return{l:L,p:P,c:"رشته‌های ریز و سبک پنبه‌نسوز در هوا؛ ورودشان به شش خطرناک است."}},KC);

/* ۱۵ ـ آزمونک */
E["6-15"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const Q=[["کانی‌ها طبق کتاب موادی‌اند …",["طبیعی، جامد و بلورین با ترکیب شیمیایی تقریباً ثابت","فقط مایع","ساخته‌شدهٔ دست بشر","بدون شکل ثابت"],0,"تعریف کانی: طبیعی، جامد، متبلور با ترکیب نسبتاً ثابت."],["کدام کانی از تبخیر محلول فراسیرشده پدید می‌آید؟",["هالیت","کوارتز","هماتیت","الماس"],0,"هالیت (نمک خوراکی) از تبخیر محلول فراسیرشده به دست می‌آید."],["گرافیت نمونهٔ کانی‌ای است که …",["از گرما و فشار پدید می‌آید","فقط در دریا","از تبخیر ساخته می‌شود","سیلیکات است"],0,"گرافیت نمونهٔ کانی‌های ساخته‌شده با گرما و فشار است."],["کدام دو کانی سیلیکات‌اند؟",["کوارتز و مسکوویت","فیروزه و هالیت","هماتیت و هالیت","فیروزه و هماتیت"],0,"سیلیکات‌ها سیلیسیم دارند؛ فیروزه، هالیت و هماتیت غیرسیلیکات‌اند."],["سیلیکات‌ها بیشتر از چه راهی پدید می‌آیند؟",["انجماد و تبلور مواد مذاب","تبخیر","فرسایش","رسوب"],0,"عمدتاً از انجماد و تبلور مواد مذاب."],["کدام ویژگی ویژگی شیمیایی کانی است؟",["واکنش با اسید","رنگ","سختی","شکل بلور"],0,"واکنش‌پذیری با اسید از خواص شیمیایی است؛ رنگ، سختی و شکل بلور فیزیکی‌اند."],["پنبه‌نسوز چرا خطرناک است؟",["الیافش وارد شش می‌شود و می‌تواند به سرطان بینجامد","رادیواکتیو است","اسیدی است","سمّی در آب است"],0,"استنشاق الیاف آن به شش آسیب می‌زند و یاخته‌ها را سرطانی می‌کند."],["کانی بیرونیت به نام کدام دانشمند است؟",["ابوریحان بیرونی","ابوعلی سینا","خیام","رازی"],0,"بیرونیت به افتخار ابوریحان بیرونی نام‌گذاری شده است."],["سنگ آذرین چگونه ساخته می‌شود؟",["سردشدن ماگما","فشرده‌شدن رسوب","گرما و فشار روی سنگ","تبخیر دریا"],0,"آذرین از سرد و سخت شدن ماگما پدید می‌آید."],["مرمر از دگرگونی کدام سنگ پدید می‌آید؟",["سنگ‌آهک","گرانیت","بازالت","ماسه"],0,"گرما و فشار سنگ‌آهک را به مرمر تبدیل می‌کند."],["سنگ‌ها از … ساخته شده‌اند.",["یک یا چند کانی","فقط یک عنصر","فقط آب","فقط فلز"],0,"همهٔ سنگ‌ها از اجتماع یک یا چند کانی‌اند."],["کدام ابزار روی کانی تالک (سختی ۱) خراش می‌اندازد؟",["ناخن","هیچ‌کدام","فقط الماس","فقط سوهان"],0,"ناخن با سختی حدود ۲٫۵ از تالک سخت‌تر است و روی آن خراش می‌اندازد؛ ابزارهای سخت‌تر هم همین کار را می‌کنند."]];
 const sh=Q.map(q=>{const o=q[1].map((t,i)=>({t,i})).sort(()=>Math.random()-.5);return[q[0],o.map(a=>a.t),o.findIndex(a=>a.i===q[2]),q[3]]});
 K.quiz(V,sh);L.set("آزمونک سنگ و کانی",`<p>${K.fa(Q.length)} پرسش دربارهٔ کانی‌ها، شناسایی آن‌ها، کانی‌های ایرانی و سنگ‌ها. جای گزینهٔ درست هر بار عوض می‌شود.</p>`,"پرسش‌ها برای مرور نوشته شده‌اند.");
};
K.s3("6-15","سنگ از کانی‌ها","سنگ چند کانی را کنار هم دارد: ذره‌های رنگی مختلف دانه‌های کانی‌های گوناگون‌اند که کنار هم سنگ را می‌سازند.",t=>{
 const L=[],P=[];K.box(L,0,0,0,5,3.5,3.5,"#8a7a64",1.5);for(let i=0;i<40;i++){const a=i*2.4;P.push([Math.sin(a)*2.2+Math.sin(t*.3+i)*.05,Math.cos(a*1.3)*1.5,Math.sin(a*.8)*1.5,["#e8eeff","#ffd36a","#6fb0ff","#59d6a3","#ff9d6e"][i%5],8])}
 return{l:L,p:P,c:"هر رنگ یک نوع کانی است؛ مجموع آن‌ها یک سنگ را می‌سازد."}},KC);
})();
