/* آزمایشگاه شیمی هشتم: ماژول‌های ۹-۰ تا ۹-۱۵ */
(()=>{
const {E,loop}=TIA,K=KIT,g=id=>document.getElementById(id);
const KC="#5fd6b0";
const cvs=(vis,W,H)=>{const c=K.canvas(vis,W,H);return[c,c.getContext("2d")]};
const fgc=(vis,H)=>{const w=document.createElement("div");w.className="canvaswrap";w.innerHTML="<canvas width='1000' height='"+(H||340)+"'></canvas>";vis.appendChild(w);return new TC.Figure(w.firstChild,{panels:[]})};
const disc=(x,px,py,r,col,t,tc)=>{if(window.REAL&&r>=4&&/^#[0-9a-f]{6}$/i.test(col))REAL.sphere(x,px,py,r,col);else{x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill()}if(t){x.fillStyle=tc||"#fff";x.font=`700 ${Math.round(r*1.2)}px Arial`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,px,py+r*.06)}};
const sl=K.rng;const lg=(x,a,b,c,d,col)=>{const q=x.createLinearGradient(a,b,c,d);q.addColorStop(0,REAL.mix(col,.5));q.addColorStop(1,REAL.mix(col,-.3));return q};
const pick=(el,items,cb)=>K.chips(el,items,cb);

/* ۰ ـ طبقه‌بندی مواد */
E["9-0"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const D=[["آب مقطر","pure","ترکیب: فقط مولکول H₂O دارد."],["آب نمک","hom","محلول: نمک در آب به‌طور یکنواخت پخش شده."],["هوای پاک","hom","مخلوط گازهای نیتروژن، اکسیژن و ... با ظاهر یکنواخت."],["آب گل‌آلود","het","ذره‌های خاک دیده می‌شوند و ته‌نشین می‌شوند."],["آهن","pure","عنصر: فقط اتم‌های Fe."],["شیر","het","کلوئید است و در نگاه ریز ناهمگن؛ در کتاب هشتم معمولاً ناهمگن طبقه‌بندی می‌شود."],["شکر","pure","ترکیب خالص ساکارز."],["نوشابهٔ بدون گاز شده","hom","محلول شکر و مواد دیگر در آب."],["مخلوط روغن و آب","het","دو فاز جدا دارد."],["طلای خالص","pure","عنصر Au."],["سالاد","het","اجزا با چشم دیده می‌شوند."],["اکسیژن","pure","عنصر یا مولکول O₂."],["چای شیرین بدون تفاله","hom","محلول یکنواخت."],["شن و ماسه","het","دانه‌های مختلف با چشم دیده می‌شوند."]];
 let i=0,sc=0,n=0,order=D.map((_,k)=>k).sort(()=>Math.random()-.5);
 V.innerHTML=`<div class="result" style="font-size:19px;text-align:center" id="mx_q"></div><div class="kchips" style="justify-content:center"><button class="kchip" data-a="pure">ماده خالص</button><button class="kchip" data-a="hom">مخلوط همگن (محلول)</button><button class="kchip" data-a="het">مخلوط ناهمگن</button></div><div class="result" id="mx_f">یکی را انتخاب کن.</div><div class="bstat"><div><b id="mx_s">۰/۰</b><small>پاسخ درست</small></div></div>`;
 const show=()=>{g("mx_q").textContent=D[order[i%D.length]][0]};
 V.querySelector(".kchips").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=D[order[i%D.length]],ok=b.dataset.a===d[1];n++;if(ok)sc++;g("mx_s").textContent=K.fa(sc)+"/"+K.fa(n);g("mx_f").innerHTML=(ok?'<span class="kgood">درست!</span> ':'<span class="kbad">نادرست.</span> ')+d[2];i++;show()};
 show();
 L.set("ماده یا مخلوط؟",`<p><b>ماده خالص</b>: ترکیب یا عنصر با اجزای یک‌نوع (آب مقطر، آهن).</p><p><b>مخلوط همگن</b> (محلول): ظاهر یکنواخت دارد (آب نمک، هوا).</p><p><b>مخلوط ناهمگن</b>: اجزا با چشم یا ذره‌بین قابل تشخیص‌اند (آب و روغن، آب گل‌آلود).</p>`,"در مخلوط‌ها خاصیت هر جزء حفظ می‌شود و با روش‌های فیزیکی جدا می‌شود.");
};
K.s3("9-0","مخلوط همگن و ناهمگن","چپ: ذره‌های دو نوع به‌طور یکنواخت درهم‌اند (همگن). راست: هر نوع ذره در ناحیهٔ خودش جمع شده (ناهمگن).",t=>{
 const L=[],P=[];K.box(L,-3,0,0,4,3,3,"#46608f",1.2);K.box(L,3,0,0,4,3,3,"#46608f",1.2);
 for(let i=0;i<26;i++){const a=i*2.3+t*.4,b=i*1.7+t*.3;P.push([-3+Math.sin(a)*1.6,Math.cos(b)*1.2,Math.sin(a*b)*1.2,i%2?"#4d8dff":"#f0bb72",7])}
 for(let i=0;i<26;i++){const a=i*2.3+t*.4,b=i*1.7+t*.3;const up=i%2;P.push([3+Math.sin(a)*1.6,(up?.8:-.8)+Math.cos(b)*.5,Math.sin(a*b)*1.2,up?"#4d8dff":"#f0bb72",7])}
 return{l:L,p:P,c:"همگن: ذره‌ها یکنواخت پخش‌اند؛ ناهمگن: جدا از هم در لایه‌ها."}},KC);

/* ۱ ـ انحلال‌پذیری */
E["9-1"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const S=[{n:"نیترات پتاسیم (KNO₃)",c:"#f0bc72",d:[[0,13],[20,32],[40,64],[60,110],[80,169],[100,246]]},{n:"نمک خوراکی (NaCl)",c:"#4d8dff",d:[[0,35.7],[20,35.9],[40,36.4],[60,37.1],[80,38],[100,39.2]]},{n:"شکر (ساکارز)",c:"#ff7a9a",d:[[0,180],[20,204],[40,238],[60,287],[80,362],[100,487]]}];
 let s=0;const sol=(k,T)=>{const d=S[k].d;for(let i=0;i<d.length-1;i++)if(T<=d[i+1][0])return d[i][1]+(d[i+1][1]-d[i][1])*(T-d[i][0])/(d[i+1][0]-d[i][0]);return d.at(-1)[1]};
 V.innerHTML=`<div class="kchips" id="sb_c"></div><div class="bctl">${sl("sb_t","دما (°C)",0,100,20)}${sl("sb_m","مقدار ماده در ۱۰۰ g آب (g)",0,300,30,1)}</div>`;
 const [c,x]=cvs(V,1000,300);const fg=fgc(V,360);
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="sb_s">—</b><small>انحلال‌پذیری (g/100g آب)</small></div><div><b id="sb_st">—</b><small>وضعیت محلول</small></div><div><b id="sb_x">—</b><small>رسوب ته‌نشین (g)</small></div></div>`);
 const draw=()=>{const T=K.num("sb_t",20),m=K.num("sb_m",30),sv=sol(s,T),ex=Math.max(0,m-sv);
  g("sb_s").textContent=K.sci(+sv.toFixed(1));g("sb_x").textContent=K.sci(+ex.toFixed(1));g("sb_st").textContent=ex>0?"سیرشده + رسوب":m<sv-.01?"سیرنشده":"سیرشده";
  const pts=S.map((q,k)=>({type:"line",data:Array.from({length:21},(_,i)=>[i*5,sol(k,i*5)]),color:q.c,label:q.n,width:k===s?4:2,tipFmt:v=>K.sci(+v.toFixed(1))+" g"}));
  pts.push({type:"scatter",data:[[T,m]],color:"#59d6a3",label:"نقطهٔ شما"});
  fg.set({panels:[{h:340,title:"نمودار انحلال‌پذیری بر حسب دما",subtitle:"نقطهٔ زیر منحنی: سیرنشده؛ روی منحنی: سیرشده؛ بالای آن: ماده ته‌نشین می‌شود.",x:{label:"دما (°C)",short:"T",min:0,max:100,pad:false},y:{label:"g در ۱۰۰ g آب",short:"S",min:0,max:Math.max(260,m*1.1),pad:false},series:pts}]});
  const T2=K.theme(),W=1000,H=300;REAL.bench(x,W,H,262);const bx=500,bw=260,bt=34,bh=214;
  REAL.beaker(x,bx,bt,bw,bh,{fill:.74,color:"#7ec0ff",alpha:.5,ticks:true,max:250});REAL.thermometer(x,770,40,215,T,0,100);
  const t=performance.now()/1000,lx=bx-bw/2+14,ly=bt+bh*.3,lw=bw-28,lh=bh*.66;
  const dis=Math.min(m,sv),n=Math.round(dis/300*60);for(let i=0;i<n;i++){const px=lx+((i*71+Math.sin(t*.7+i)*14+lw*4)%lw),py=ly+((i*41+Math.cos(t*.6+i)*14+lh*3)%lh);disc(x,px,py,3.6,S[s].c+"cc")}
  for(let i=0;i<Math.round(ex/300*70);i++){const cx2=lx+4+(i*17)%(lw-8),cy2=bt+bh-12-(Math.floor(i/14))*8;x.fillStyle=lg(x,cx2,cy2,cx2+8,cy2+8,S[s].c);x.fillRect(cx2,cy2,8,8);x.fillStyle="#fff7";x.fillRect(cx2,cy2,8,2)}
  K.txt(x,`${K.fa(m)} g از ${S[s].n.split(" ")[0]} در ۱۰۰ g آب در ${K.fa(T)} °C`,500,25,{size:14});
  L.set("انحلال‌پذیری چیست؟",`<p>بیشینهٔ جرمی از یک ماده که در ۱۰۰ g آب در دمای معین حل می‌شود. اکنون برای این ماده در ${K.fa(T)} °C حدود <b>${K.sci(+sv.toFixed(1))} g</b> است.</p><p>${ex>0?`مقدار اضافه (${K.sci(+ex.toFixed(1))} g) حل نمی‌شود و ته‌نشین می‌شود.`:m<sv-.01?"هنوز می‌توان ماده حل کرد؛ محلول سیرنشده است.":"محلول سیرشده است."}</p><p>انحلال‌پذیری KNO₃ و شکر با دما زیاد می‌شود ولی NaCl تقریباً ثابت می‌ماند.</p>`,"داده‌ها تقریبی‌اند؛ برای کار آزمایشگاهی جدول رسمی را ببین.")};
 pick(g("sb_c"),S.map(q=>q.n),i=>{s=i;draw()});K.wire(["sb_t","sb_m"],draw);loop(c,draw);
};
K.s3("9-1","حل‌شدن بلور نمک","بلور مکعبی از لبه‌ها شروع به حل شدن می‌کند: ذره‌ها از شبکه جدا می‌شوند و بین مولکول‌های آب پخش می‌شوند.",t=>{
 const L=[],P=[],ph=(t*.12)%1;for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){const x=(i-1.5)*.5,y=(j-1.5)*.5,z=(k-1.5)*.5,d=Math.hypot(i-1.5,j-1.5,k-1.5)/2.6,go=Math.max(0,ph*1.3-(1-d)*.9);P.push([x+(go>0?Math.sin(i+j+t)*go*3:0)+go*(i-1.5)*2,y+go*(j-1.5)*2,z+go*(k-1.5)*2,(i+j+k)%2?"#4d8dff":"#f0bb72",7])}
 K.box(L,0,0,0,7,5,5,"#2d4a86",1);return{l:L,p:P,c:ph<.3?"بلور هنوز سالم است.":"ذره‌ها از بلور جدا شده و بین آب پخش می‌شوند."}},KC);

/* ۲ ـ اسید و باز */
E["9-2"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const M=[["شیرهٔ لیمو",2.2],["سرکه",2.9],["نوشابهٔ گازدار",3.0],["قهوه",5],["باران عادی",5.6],["آب خالص",7],["خون",7.4],["جوش‌شیرین",8.3],["آب صابون",10],["شوینده‌های آمونیاکی",11.5],["مادهٔ سفیدکننده",12.5],["محلول سود",14]];
 V.innerHTML=`<div class="kchips" id="ph_c"></div><div class="bctl">${sl("ph_v","pH محلول",0,14,7,.1)}</div>`;
 const [c,x]=cvs(V,1000,330);
 V.insertAdjacentHTML("beforeend",`<table class="kt"><tr><th>شناساگر</th><th>در اسید</th><th>در خنثی</th><th>در باز</th><th>رنگ در این pH</th></tr><tr><td>تورنسل (لیتموس)</td><td>قرمز</td><td>بنفش</td><td>آبی</td><td id="ph_a"></td></tr><tr><td>متیل‌اورانژ</td><td>قرمز</td><td>نارنجی/زرد</td><td>زرد</td><td id="ph_b"></td></tr><tr><td>فنول‌فتالئین</td><td>بی‌رنگ</td><td>بی‌رنگ</td><td>صورتی</td><td id="ph_d"></td></tr></table>`);
 const mix=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*Math.max(0,Math.min(1,t))).toString(16).padStart(2,"0")).join("")};
 const lit=p=>p<5?"#e0243a":p<8?mix("#e0243a","#7b4cc8",(p-5)/3):mix("#7b4cc8","#2f6bff",(p-8)/2.5);
 const mo=p=>p<3.1?"#e5322d":p<4.4?mix("#e5322d","#ffc21a",(p-3.1)/1.3):"#ffc21a";
 const pp=p=>p<8.2?"#e9eef5":p<10?mix("#e9eef5","#e2308a",(p-8.2)/1.8):"#e2308a";
 const nm=p=>p<6.9?"اسیدی":p>7.1?"بازی":"خنثی";
 const draw=()=>{const p=K.num("ph_v",7),T=K.theme(),W=1000,H=330;REAL.bench(x,W,H,292);
  const gr=x.createLinearGradient(60,0,940,0);for(let i=0;i<=14;i++)gr.addColorStop(i/14,i<7?mix("#e5322d","#4cc16d",i/7):mix("#4cc16d","#3b4fd8",(i-7)/7));
  x.fillStyle=gr;x.beginPath();x.roundRect(60,40,880,40,10);x.fill();for(let i=0;i<=14;i++){K.txt(x,K.fa(i),60+i*880/14,100,{size:12,color:T.mute})}
  const mx=60+p*880/14;x.fillStyle=T.ink;x.beginPath();x.moveTo(mx,86);x.lineTo(mx-9,108);x.lineTo(mx+9,108);x.fill();
  K.txt(x,"اسیدی",120,125,{size:13,color:"#ff8d9b"});K.txt(x,"بازی",880,125,{size:13,color:"#8da8ff"});
  const tube=(cx,col,lab)=>{REAL.tube(x,cx,170,46,128,{fill:.62,color:col,alpha:.9});K.txt(x,lab,cx,148,{size:13,color:T.ink})};
  tube(250,lit(p),"تورنسل");tube(500,mo(p),"متیل‌اورانژ");tube(750,pp(p),"فنول‌فتالئین");
  const hh=Math.pow(10,-p),oh=Math.pow(10,p-14);K.txt(x,`[H+] = 10^${(-p).toFixed(1)} mol/L     [OH-] = 10^${(p-14).toFixed(1)} mol/L`,500,318,{size:12,color:T.mute});
  ["ph_a","ph_b","ph_d"].forEach((id,k)=>{const col=[lit,mo,pp][k](p);g(id).innerHTML=`<span class="ktag" style="background:${col};color:#111">&nbsp;&nbsp;&nbsp;&nbsp;</span>`});
  L.set("pH = "+K.fa(+p.toFixed(1))+" ("+nm(p)+")",`<p>pH مقیاسی از ۰ تا ۱۴ برای سنجش اسیدی یا بازی بودن است. آب خالص در دمای اتاق pH ≈ ۷ دارد و خنثی است.</p><p>هر واحد کاهش pH یعنی غلظت H⁺ تقریباً ۱۰ برابر می‌شود.</p><p>${p<7?"اسیدها طعم ترش دارند و تورنسل آبی را قرمز می‌کنند.":p>7?"بازها لمس لغزنده دارند و تورنسل قرمز را آبی می‌کنند.":"محلول خنثی است."}</p>`,"رنگ شناساگرها تقریبی و برای درک مفهوم است؛ برای pH دقیق از pH‌متر استفاده می‌شود.")};
 pick(g("ph_c"),M.map(a=>a[0]+" ("+K.fa(a[1])+")"),i=>{g("ph_v").value=M[i][1];g("ph_v").dispatchEvent(new Event("input"))});
 K.wire(["ph_v"],draw,{ph_v:v=>K.fa(v.toFixed(1))});loop(c,draw);
};
K.s3("9-2","یون‌های H⁺ و OH⁻","در اسید یون‌های H⁺ بیشترند و در باز یون‌های OH⁻. نسبت دو نوع یون با گذشت زمان از اسیدی به بازی تغییر می‌کند و در وسط خنثی است.",t=>{
 const L=[],P=[],f=(Math.sin(t*.35)+1)/2;K.box(L,0,0,0,5,4,4,"#46608f",1.2);
 for(let i=0;i<40;i++){const a=i*2.1+t*.3,b=i*1.3+t*.2,isH=(i/40)<(1-f);P.push([Math.sin(a)*2.2,Math.cos(b)*1.7,Math.sin(a*b)*1.7,isH?"#ff5d73":"#4d8dff",7])}
 return{l:L,p:P,c:f<.4?"اسیدی: H⁺ بیشتر است.":f>.6?"بازی: OH⁻ بیشتر است.":"نزدیک خنثی: H⁺ و OH⁻ تقریباً برابرند."}},KC);

/* ۳ ـ روش‌های جداسازی */
E["9-3"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const M=[
  ["صاف‌کردن","شن و آب","ذره‌های جامد روی کاغذ صافی می‌مانند و آب از منفذها می‌گذرد. برای مخلوط ناهمگن جامد و مایع.",[["#b8864b",5,.8],["#4aa3ff",3,.2]]],
  ["تبخیر","آب نمک","آب با گرما تبخیر می‌شود و نمک ته ظرف می‌ماند. برای جدا کردن جامد حل‌شده.",[["#f2f4ff",4,.5],["#4aa3ff",3,.5]]],
  ["تقطیر","آب نمک","بخار آب سرد می‌شود و در ظرف دیگر جمع می‌شود. نمک در بالن می‌ماند و آب خالص به دست می‌آید.",[["#f2f4ff",4,.5],["#4aa3ff",3,.5]]],
  ["جداکردن با قیف","آب و روغن","مایع‌های امتزاج‌ناپذیر لایه‌لایه می‌شوند؛ مایع سنگین‌تر از پایین خارج می‌شود.",[["#e8c13a",4,.4],["#4aa3ff",4,.6]]],
  ["آهنربا","آهن و شن","آهن به آهنربا می‌چسبد و شن می‌ماند.",[["#9aa6bd",4,.4],["#b8864b",5,.6]]]];
 V.innerHTML=`<div class="kchips" id="sp_c"></div><div class="bctl">${sl("sp_p","پیشرفت جداسازی",0,100,0)}</div>`;
 const [c,x]=cvs(V,1000,430);V.insertAdjacentHTML("beforeend",`<div class="result" id="sp_r"></div>`);
 let m=0,auto=true,seed=[];const mk=()=>{seed=[];for(let i=0;i<70;i++)seed.push([Math.random(),Math.random(),Math.random(),Math.random()])};mk();
 const draw=dt=>{const T=K.theme(),W=1000,H=380;let p=K.num("sp_p",0)/100;if(auto&&dt){p=(p+dt*.12)%1.2;const pp=Math.min(1,p);g("sp_p").value=pp*100;g("sp_p_v").textContent=K.fa(Math.round(pp*100));p=pp}
  REAL.bench(x,W,430,330);const A=M[m][3];
  const dots=(xx,yy,w,hh,fn)=>seed.forEach((s,i)=>{const [col,r]=A[i%2];fn(xx+s[0]*w,yy+s[1]*hh,i%2,col,r,s)});
  const beaker=(cx,cy,w,hh,lab,f,col)=>REAL.beaker(x,cx,cy,w,hh,{fill:f||0,color:col||"#7ec0ff",alpha:.45,ticks:false,label:lab});
  if(m===0){beaker(250,190,200,160,"مخلوط",.5,"#9a8a5a");beaker(750,250,200,110,"آب صاف‌شده",.1+p*.35);x.strokeStyle="#cfd8ee";x.lineWidth=5;x.beginPath();x.moveTo(600,190);x.lineTo(900,190);x.stroke();K.txt(x,"کاغذ صافی",740,175,{size:13,color:T.mute});
   dots(160,200,180,140,(px,py,k,col,r,s)=>{if(k===0)disc(x,px,py+(1-p)*0,r*1.2,col);else{const q=Math.min(1,Math.max(0,p*1.5-s[2]*.5));disc(x,q<.5?px:px+(750-px)*(q-.5)*2,q<.5?py:py+(1-0)*(q-.5)*90,r,col)}})}
  else if(m===1){beaker(300,190,260,160,"محلول",.7-p*.5);x.fillStyle="#4aa3ff33";x.fillRect(172,190+160*p*.7,256,160-160*p*.7);dots(180,260,240,90,(px,py,k,col,r,s)=>{if(k===1){const up=Math.max(0,p*1.3-s[2]*.5);if(up<1)disc(x,px,py-up*(150+s[3]*60),r,col+"bb")}else disc(x,px,py+60*0,r*1.2,col)});for(let i=0;i<8;i++)K.txt(x,"〰",260+i*14,120-i*.3,{size:14,color:"#8fb8ff"});K.txt(x,"پس از تبخیر: بلور نمک",750,200,{size:15,color:T.mute});if(p>.7)for(let i=0;i<10;i++)x.fillRect(700+i*10,300-(i%3)*6,8,8)}
  else if(m===2){beaker(200,220,160,120,"بالن",.6-p*.4);x.strokeStyle=T.ink;x.lineWidth=3;x.beginPath();x.moveTo(285,200);x.lineTo(720,200);x.moveTo(285,220);x.lineTo(720,220);x.stroke();x.fillStyle="#4aa3ff22";x.fillRect(300,200,400,20);beaker(800,240,160,110,"آب خالص",.05+p*.4);
   dots(125,250,150,70,(px,py,k,col,r,s)=>{if(k===1){const q=Math.max(0,Math.min(1,p*1.4-s[2]*.6));if(q<.25)disc(x,px,py-q*200,r,col);else if(q<.75)disc(x,285+(q-.25)*2*430*.95,210,r,col);else disc(x,760+s[0]*80,260+(q-.75)*4*(40+s[1]*30),r,col)}else disc(x,px,py,r*1.2,col)})}
  else if(m===3){x.strokeStyle=T.ink;x.lineWidth=3;x.beginPath();x.moveTo(380,40);x.lineTo(620,40);x.lineTo(540,240);x.lineTo(460,240);x.closePath();x.stroke();x.fillStyle="#4aa3ff55";x.fillRect(458,170,84,68);beaker(500,300,120,60,"");
   const lay=Math.min(1,p*2);dots(400,60,200,170,(px,py,k,col,r,s)=>{const ty=k===0?70+s[3]*60:150+s[3]*70;disc(x,px,py+(ty-py)*lay,r,col)});if(p>.6){x.fillStyle="#4aa3ff";x.fillRect(490,240,20,(p-.6)*100)}}
  else{beaker(300,230,260,130,"مخلوط");beaker(780,300,160,60,"شن");REAL.magnet(x,745,66,96,32);K.txt(x,"آهنربا",745,100,{size:13,color:T.mute});
   dots(180,250,240,100,(px,py,k,col,r,s)=>{if(k===0){const q=Math.max(0,Math.min(1,p*1.3-s[2]*.5));disc(x,px+(745-px)*q,py+(95-py)*q,r,col)}else disc(x,px,py,r*1.1,col)})}
  g("sp_r").innerHTML=`<b>${M[m][0]}</b> — مناسب برای ${M[m][1]}. ${M[m][2]}`;
  L.set("جداسازی: "+M[m][0],`<p>${M[m][2]}</p><p>روش جداسازی به تفاوت خاصیت اجزا بستگی دارد: اندازهٔ ذره‌ها، نقطهٔ جوش، چگالی یا خاصیت مغناطیسی.</p>`,"در این روش‌ها ماده تغییر شیمیایی نمی‌کند؛ فقط اجزا جدا می‌شوند.")};
 pick(g("sp_c"),M.map(a=>a[0]),i=>{m=i;mk();g("sp_p").value=0;auto=true;draw(0)});g("sp_p").addEventListener("input",()=>auto=false);K.wire(["sp_p"],()=>draw(0),{sp_p:v=>K.fa(v)});loop(c,draw);
};
K.s3("9-3","صاف‌کردن زنده","ذره‌های ریز آب از منفذهای صافی می‌گذرند و ذره‌های درشت جامد بالای صافی می‌مانند.",t=>{
 const L=[],P=[];K.box(L,0,-.7,0,4,.1,4,"#cfd8ee",1.5);for(let i=0;i<30;i++){const u=((i/30)+t*.15)%1;const big=i%3===0;if(big){P.push([Math.sin(i*2)*1.6,1.6-u*.9,Math.cos(i*3)*1.6,"#b8864b",11])}else{P.push([Math.sin(i*2)*1.6,2-u*3.6,Math.cos(i*3)*1.6,"#4aa3ff",5])}}
 return{l:L,p:P,c:"ذره‌های قهوه‌ای درشت روی صافی می‌مانند و ذره‌های آبی ریز عبور می‌کنند."}},KC);

/* ۴ ـ تغییر فیزیکی و شیمیایی */
E["9-4"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const D=[["ذوب‌شدن یخ","ph","فقط حالت ماده عوض شده؛ جنس ماده آب است."],["زنگ‌زدن آهن","ch","ماده‌ای جدید (زنگ آهن) با رنگ و خاصیت دیگر پدید می‌آید."],["سوختن چوب","ch","گاز، گرما، نور و خاکستر تولید می‌شود."],["خردکردن شکر","ph","فقط اندازهٔ ذره‌ها عوض شده."],["پختن تخم‌مرغ","ch","پروتئین‌ها ساختار عوض می‌کنند و برنمی‌گردند."],["ترش‌شدن شیر","ch","مادهٔ جدید اسیدی تولید می‌شود و مزه و بو عوض می‌شود."],["حل‌شدن نمک در آب","ph","نمک با تبخیر آب دوباره به دست می‌آید."],["جوشیدن آب","ph","آب به بخار آب تبدیل می‌شود؛ هنوز H₂O است."],["ریختن سرکه روی جوش‌شیرین","ch","گاز کربن‌دی‌اکسید تولید می‌شود."],["پاره‌کردن کاغذ","ph","فقط شکل کاغذ عوض می‌شود."],["سوختن کاغذ","ch","خاکستر و گاز و گرما پدید می‌آید."],["قیچی‌کردن مو","ph","جنس مو تغییر نکرده است."],["سیاه‌شدن سیب بریده","ch","واکنش با اکسیژن هوا و تغییر رنگ."]];
 let i=0,sc=0,n=0,o=D.map((_,k)=>k).sort(()=>Math.random()-.5);
 V.innerHTML=`<div class="result" style="font-size:20px;text-align:center" id="cc_q"></div><div class="kchips" style="justify-content:center"><button class="kchip" data-a="ph">تغییر فیزیکی</button><button class="kchip" data-a="ch">تغییر شیمیایی</button></div><div class="result" id="cc_f">نشانه‌های تغییر شیمیایی: ۱) تغییر رنگ ۲) تولید گاز ۳) تشکیل رسوب ۴) تولید یا جذب گرما و نور.</div><div class="bstat"><div><b id="cc_s">۰/۰</b><small>پاسخ درست</small></div></div>`;
 const show=()=>g("cc_q").textContent=D[o[i%D.length]][0];
 V.querySelector(".kchips").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=D[o[i%D.length]],ok=b.dataset.a===d[1];n++;if(ok)sc++;g("cc_s").textContent=K.fa(sc)+"/"+K.fa(n);g("cc_f").innerHTML=(ok?'<span class="kgood">درست!</span> ':'<span class="kbad">نادرست.</span> ')+d[2];i++;show()};show();
 L.set("فیزیکی یا شیمیایی؟",`<p>در <b>تغییر فیزیکی</b> مادهٔ جدیدی ساخته نمی‌شود (تغییر حالت، شکل، انحلال).</p><p>در <b>تغییر شیمیایی</b> مادهٔ تازه با خاصیت‌های دیگر پدید می‌آید.</p><p>نشانه‌ها کمک می‌کنند، ولی ثابت نمی‌کنند: جوشیدن هم گاز تولید می‌کند ولی فیزیکی است.</p>`,"قاعده: اگر مادهٔ تازه‌ای پدید آمده باشد، تغییر شیمیایی است.");
};
K.s3("9-4","بازآرایی اتم‌ها","در تغییر شیمیایی پیوندها شکسته و اتم‌ها طور دیگری به هم وصل می‌شوند: AB + CD → AC + BD. شمار هر اتم ثابت می‌ماند.",t=>{
 const L=[],P=[],f=Math.min(1,Math.max(0,(Math.sin(t*.5)+1)/2*1.4-.2));const ps={A:[-1.6,1,0],B:[-1.6,-1,0],C:[1.6,1,0],D:[1.6,-1,0]};
 const mv=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);const A=mv(ps.A,[-.8,1,0],f),C=mv(ps.C,[.8,1,0],f);const B=mv(ps.B,[-.8,-1,0],f),D=mv(ps.D,[.8,-1,0],f);
 if(f<.3){L.push([...ps.A,...ps.B,"#9aa6bd",3],[...ps.C,...ps.D,"#9aa6bd",3])}else if(f>.7){L.push([...A,...C,"#9aa6bd",3],[...B,...D,"#9aa6bd",3])}
 P.push([...A,"#ff5d73",17],[...B,"#4d8dff",17],[...C,"#f0bb72",17],[...D,"#59d6a3",17]);return{l:L,p:P,c:f<.3?"ماده‌های اولیه: AB و CD":f>.7?"فراورده‌ها: AC و BD":"پیوندها شکسته و دوباره ساخته می‌شوند."}},KC);

/* ۵ ـ سوختن */
E["9-5"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="cb_c"></div><div class="bctl"><label><input type="checkbox" id="cb_f" checked> سوخت (متان)</label> <label><input type="checkbox" id="cb_o" checked> اکسیژن</label> <label><input type="checkbox" id="cb_h" checked> گرمای اولیه</label> ${sl("cb_x","درصد اکسیژن در دسترس",0,100,100)}</div>`;
 const [c,x]=cvs(V,1000,380);V.insertAdjacentHTML("beforeend",`<div class="result" id="cb_r"></div><table class="kt"><tr><th>سوختن کامل متان</th><td dir="ltr">CH₄ + 2O₂ → CO₂ + 2H₂O + گرما</td></tr><tr><th>شمار اتم‌ها</th><td>C: ۱ = ۱ · H: ۴ = ۴ · O: ۴ = ۴ (موازنه شده)</td></tr></table>`);
 const part=[];let t=0;
 loop(c,dt=>{t+=dt;const T=K.theme(),f=g("cb_f").checked,o=g("cb_o").checked&&K.num("cb_x",100)>0,hh=g("cb_h").checked,fire=f&&o&&hh,ox=K.num("cb_x",100)/100,W=1000,H=380;
  REAL.bench(x,W,H,318);K.txt(x,"مثلث آتش",150,35,{size:18,w:700});x.lineWidth=3;x.strokeStyle=T.grid;x.beginPath();x.moveTo(150,60);x.lineTo(60,200);x.lineTo(240,200);x.closePath();x.stroke();
  const nd=(px,py,l,on,col)=>{disc(x,px,py,28,on?col:"#55607a");K.txt(x,l,px,py,{size:11,color:"#111"})};nd(150,60,"سوخت",f,"#e8c13a");nd(60,200,"اکسیژن",o,"#4aa3ff");nd(240,200,"گرما",hh,"#ff6b4a");
  REAL.shadow(x,650,326,90,12,.5);const mg=(a,b2)=>{const q=x.createLinearGradient(a,0,b2,0);q.addColorStop(0,"#4a4f5c");q.addColorStop(.35,"#e1e5ee");q.addColorStop(1,"#3f4350");return q};
  x.fillStyle=mg(580,700);x.beginPath();x.roundRect(580,302,120,22,9);x.fill();x.fillStyle=mg(628,652);x.fillRect(628,236,24,70);x.fillStyle=mg(622,658);x.fillRect(622,276,36,14);x.fillStyle="#1d2028";x.fillRect(630,236,20,5);x.strokeStyle="#2b2e38";x.lineWidth=7;x.beginPath();x.moveTo(580,313);x.bezierCurveTo(520,313,520,290,470,290);x.stroke();
  if(fire)REAL.flame(x,640,236,ox<.45?26:(22+16*ox),t,ox>=.45);
  if(fire&&ox<.45&&Math.random()<.9)for(let k=0;k<3;k++)part.push({x:640+(Math.random()-.5)*30,y:255,vx:(Math.random()-.5)*20,vy:-60-Math.random()*70*(ox),l:1,sm:ox<.45});
  for(let i=part.length-1;i>=0;i--){const p=part[i];p.l-=dt*.9;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.l<=0){part.splice(i,1);continue}const a=p.l;x.fillStyle=`rgba(60,60,60,${a*.45})`;x.beginPath();x.arc(p.x,p.y,6+(1-p.l)*(p.sm?14:5),0,7);x.fill()}
  if(!fire&&part.length>200)part.length=0;
  K.txt(x,fire?(ox<.45?"سوختن ناقص: دود (کربن) و گاز سمی CO":"سوختن کامل: شعلهٔ آبی روشن"):"آتش خاموش است",640,365,{size:15,color:fire?"#ffb36a":T.mute});
  g("cb_r").innerHTML=!f?"بدون سوخت آتش نیست.":!o?"بدون اکسیژن آتش خاموش می‌شود؛ مثل پوشاندن شعله با شن یا پتو.":!hh?"بدون گرمای کافی سوخت به دمای اشتعال نمی‌رسد.":ox<.45?"اکسیژن کم است؛ سوختن ناقص می‌شود و گاز سمی CO و دود تولید می‌شود. محیط بسته با بخاری بدون دودکش خطرناک است.":"هر سه ضلع هست؛ آتش روشن است."});
 pick(g("cb_c"),["آتش کامل","سوخت را بردار","اکسیژن را قطع کن","خنک کن (گرما را بگیر)","اکسیژن کم"],i=>{g("cb_f").checked=i!==1;g("cb_o").checked=i!==2;g("cb_h").checked=i!==3;g("cb_x").value=i===4?30:100;g("cb_x").dispatchEvent(new Event("input"))});
 K.wire(["cb_x"],()=>{},{cb_x:v=>K.fa(v)+"٪"});
 L.set("سوختن و مثلث آتش",`<p>سوختن واکنش سریع یک ماده با اکسیژن است که گرما و نور می‌دهد.</p><p>برای آتش سه چیز لازم است: <b>سوخت، اکسیژن، گرما</b>. حذف هر ضلع آتش را خاموش می‌کند (آب گرما را می‌گیرد، کپسول CO₂ و پتو اکسیژن را قطع می‌کنند).</p>`,"سوختن ناقص CO سمی تولید می‌کند؛ محیط بسته را تهویه کن.");
};
K.s3("9-5","شعلهٔ زنده","ذره‌های داغ بالا می‌روند و در لحظه‌هایی که اکسیژن کم می‌شود رنگ‌شان تیره می‌شود (دود).",t=>{
 const L=[],P=[],ox=(Math.sin(t*.4)+1)/2;K.box(L,0,-2,0,1.4,.5,1.4,"#6b5b4a",1.4);for(let i=0;i<50;i++){const u=((i/50)+t*.35)%1,a=i*2.4;P.push([Math.sin(a)*(.6-.4*u),-1.6+u*4,Math.cos(a)*(.6-.4*u),u>.6?(ox<.5?"#555":"#ffd36a"):(u>.3?"#ff9d3a":"#ff5a2a"),8-u*4])}
 return{l:L,p:P,c:ox<.5?"اکسیژن کم: دود و سوختن ناقص.":"اکسیژن کافی: سوختن کامل."}},KC);


/* ۶ ـ سرعت واکنش */
E["9-6"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="bctl">${sl("rr_t","دما (سرعت ذره‌ها)",1,10,4)}${sl("rr_n","شمار ذره‌های هر واکنش‌دهنده (غلظت)",5,60,25)}</div><div class="kchips"><button class="kchip" id="rr_go">شروع دوباره</button></div>`;
 const [c,x]=cvs(V,1000,330);const fg=fgc(V,330);
 V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="rr_a">—</b><small>فراورده ساخته‌شده</small></div><div><b id="rr_v">—</b><small>سرعت لحظه‌ای (در ثانیه)</small></div><div><b id="rr_tm">—</b><small>زمان (s)</small></div></div>`);
 let P=[],t=0,hist=[],prod=0,N0=25;
 const reset=()=>{N0=K.num("rr_n",25);const sp=K.num("rr_t",4)*40;P=[];for(let i=0;i<N0*2;i++){const a=Math.random()*6.28;P.push({x:20+Math.random()*960,y:20+Math.random()*290,vx:Math.cos(a)*sp*(.6+Math.random()*.8),vy:Math.sin(a)*sp*(.6+Math.random()*.8),k:i<N0?0:1})}t=0;hist=[[0,0]];prod=0};
 let last=0;
 loop(c,dt=>{dt=Math.min(dt,.04);t+=dt;const T=K.theme();
  P.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<10||p.x>990)p.vx*=-1;if(p.y<10||p.y>320)p.vy*=-1;p.x=Math.max(10,Math.min(990,p.x));p.y=Math.max(10,Math.min(320,p.y))});
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(a.k===2||b.k===2||a.k===b.k)continue;if(Math.hypot(a.x-b.x,a.y-b.y)<14){const rv=Math.hypot(a.vx-b.vx,a.vy-b.vy);if(rv*rv>.18*(160)**2*1.0&&rv>120){a.k=2;b.k=3;b.vx=a.vx=(a.vx+b.vx)/2;b.vy=a.vy=(a.vy+b.vy)/2;prod++}else{const tx=a.vx;a.vx=b.vx;b.vx=tx;const ty=a.vy;a.vy=b.vy;b.vy=ty}}}
  if(t-last>=.25){last=t;hist.push([+t.toFixed(2),prod]);if(hist.length>400)hist.shift()}
  const tq=K.num("rr_t",4)/10,lq=x.createLinearGradient(0,0,0,330);lq.addColorStop(0,"#16405f");lq.addColorStop(1,"#0b2338");x.fillStyle=lq;x.fillRect(0,0,1000,330);
  const hg=x.createRadialGradient(500,345,10,500,345,520);hg.addColorStop(0,`rgba(255,${150+tq*60|0},60,${.15+tq*.55})`);hg.addColorStop(1,"rgba(255,120,40,0)");x.fillStyle=hg;x.fillRect(0,0,1000,330);
  x.fillStyle="rgba(255,255,255,.07)";x.fillRect(0,0,1000,26);x.fillStyle="rgba(255,255,255,.05)";x.beginPath();x.ellipse(260,70,230,40,-.12,0,7);x.fill();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=6;x.strokeRect(3,3,994,324);
  P.forEach(p=>{if(p.k===3)return;disc(x,p.x,p.y,p.k===2?8:5,p.k===0?"#4d8dff":p.k===1?"#f0bb72":"#59d6a3")});
  const r=hist.length>5?(hist.at(-1)[1]-hist.at(-5)[1])/(hist.at(-1)[0]-hist.at(-5)[0]):0;
  g("rr_a").textContent=K.fa(prod)+"/"+K.fa(N0);g("rr_v").textContent=K.fa(r.toFixed(1));g("rr_tm").textContent=K.fa(t.toFixed(1));
  if(!(c.__f=(c.__f||0)+1)%10)fg.set({panels:[{h:320,title:"فراورده در برابر زمان",subtitle:"شیب نمودار همان سرعت واکنش است؛ با گرم‌کردن یا افزایش غلظت، شیب بیشتر می‌شود",x:{label:"زمان (s)",short:"t",min:0,max:Math.max(10,t),pad:false},y:{label:"شمار مولکول فراورده",short:"n",min:0,max:N0,pad:false},series:[{type:"line",data:hist,color:"#59d6a3",label:"فراورده",width:3}]}]})});
 g("rr_go").onclick=reset;["rr_t","rr_n"].forEach(i=>g(i).addEventListener("change",reset));K.wire(["rr_t","rr_n"],()=>{});reset();
 L.set("چه چیزی سرعت واکنش را زیاد می‌کند؟",`<p>برای واکنش، ذره‌های A (آبی) و B (نارنجی) باید با <b>انرژی کافی</b> به هم بخورند و فراوردهٔ سبز بسازند.</p><p><b>دما بیشتر</b> ⇒ ذره‌ها سریع‌تر ⇒ برخورد پرانرژی‌تر و بیشتر.<br><b>غلظت بیشتر</b> ⇒ برخورد بیشتر در هر ثانیه.</p><p>در زندگی: غذا در یخچال دیرتر خراب می‌شود و پودر سریع‌تر از قطعهٔ بزرگ واکنش می‌دهد (سطح تماس بیشتر).</p>`,"شبیه‌سازی دو‌بعدی ساده است و برای درک مفهوم طراحی شده، نه محاسبهٔ دقیق.");
};
K.s3("9-6","برخورد مؤثر ذره‌ها","ذره‌های سریع‌تر پرانرژی‌ترند و برخوردشان مؤثرتر است؛ هنگام برخورد مؤثر دو ذره به یک فراوردهٔ سبز تبدیل می‌شوند.",t=>{
 const L=[],P=[];K.box(L,0,0,0,6,4,4,"#46608f",1.2);const f=(Math.sin(t*.3)+1)/2;for(let i=0;i<16;i++){const sp=1+f*3,a=i*1.9;const x=((Math.sin(a+t*sp*.4))*2.6),y=Math.cos(a*1.3+t*sp*.3)*1.6,z=Math.sin(a*.7+t*sp*.35)*1.6;P.push([x,y,z,i<8?"#4d8dff":"#f0bb72",7])}
 return{l:L,p:P,c:f>.5?"دمای بالا: ذره‌ها سریع‌اند و برخوردهای مؤثر بیشترند.":"دمای کم: حرکت کند و واکنش آهسته."}},KC);

/* ۷ ـ موازنهٔ معادله */
E["9-7"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const PRE=["H2 + O2 -> H2O","CH4 + O2 -> CO2 + H2O","Fe + O2 -> Fe2O3","N2 + H2 -> NH3","Al + HCl -> AlCl3 + H2","C3H8 + O2 -> CO2 + H2O","Mg + O2 -> MgO","KClO3 -> KCl + O2"];
 V.innerHTML=`<div class="kchips" id="eq_c"></div><div class="ctl"><div class="field"><label>معادله (با -> یا → یا =؛ اتم‌ها لاتین، اعداد پایین‌نویس با عدد معمولی)</label><input id="eq_i" dir="ltr" value="${PRE[1]}" autocomplete="off"></div></div><div class="result" id="eq_r" dir="ltr" style="font-size:22px;text-align:center"></div><div class="result" id="eq_t"></div>`;
 const sub=s=>s.replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d]);
 const parse=f=>{let i=0;const num=()=>{let n="";while(/\d/.test(f[i]||""))n+=f[i++];return n?+n:1};
  const rec=()=>{const c={};while(i<f.length&&f[i]!==")"){if(f[i]==="("){i++;const inner=rec();i++;const n=num();for(const k in inner)c[k]=(c[k]||0)+inner[k]*n}else if(/[A-Z]/.test(f[i])){let e=f[i++];while(/[a-z]/.test(f[i]||""))e+=f[i++];const n=num();c[e]=(c[e]||0)+n}else throw new Error("نماد ناشناخته: "+f[i])}return c};return rec()};
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 const fr=(n,d=1)=>{const g2=gcd(n,d)||1;return[n/g2,d/g2]};
 const solve=(sides)=>{const sp=[...sides[0].map(f=>({f,s:1})),...sides[1].map(f=>({f,s:-1}))],cs=sp.map(o=>parse(o.f)),els=[...new Set(cs.flatMap(c=>Object.keys(c)))],n=sp.length;
  const M=els.map(e=>sp.map((o,j)=>[o.s*(cs[j][e]||0),1]));
  // حذف گاوس با کسر
  const add=(a,b)=>fr(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul=(a,b)=>fr(a[0]*b[0],a[1]*b[1]),div=(a,b)=>b[0]<0?fr(-a[0]*b[1],a[1]*-b[0]):fr(a[0]*b[1],a[1]*b[0]);
  let r=0;const piv=[];for(let c=0;c<n&&r<M.length;c++){let p=-1;for(let i=r;i<M.length;i++)if(M[i][c][0]!==0){p=i;break}if(p<0)continue;[M[r],M[p]]=[M[p],M[r]];const pv=M[r][c];M[r]=M[r].map(v=>div(v,pv));for(let i=0;i<M.length;i++)if(i!==r&&M[i][c][0]!==0){const f=M[i][c];M[i]=M[i].map((v,j)=>add(v,mul([-f[0],f[1]],M[r][j])))}piv.push(c);r++}
  const free=[...Array(n).keys()].filter(c=>!piv.includes(c));if(free.length!==1)return{err:free.length===0?"معادله جواب غیرصفر ندارد؛ فرمول‌ها را بررسی کن.":"چند جواب مستقل وجود دارد؛ معادله به‌تنهایی کامل نیست."};
  const v=Array(n).fill(null).map(()=>[0,1]);v[free[0]]=[1,1];piv.forEach((c,i)=>{v[c]=fr(-M[i][free[0]][0],M[i][free[0]][1])});
  let l=1;v.forEach(a=>l=l*a[1]/gcd(l,a[1]));let co=v.map(a=>a[0]*l/a[1]);const gg=co.reduce((a,b)=>gcd(a,b));co=co.map(a=>a/gg);if(co.some(a=>a<=0))return{err:"ضریب مثبت پیدا نشد؛ شاید واکنش درست نیست."};
  return{co,sp,cs,els}};
 const run=()=>{const raw=g("eq_i").value.replace(/→|=>|=/g,"->").replace(/\s+/g,""),parts=raw.split("->");const out=g("eq_r"),tb=g("eq_t");
  try{if(parts.length!==2||!parts[0]||!parts[1])throw new Error("معادله را به شکل A + B -> C بنویس.");const sides=parts.map(p=>p.split("+").map(s=>s.replace(/^\d+/,"")));const r=solve(sides);if(r.err){out.textContent="—";tb.innerHTML='<span class="kbad">'+r.err+"</span>";return}
   const nl=sides[0].length,left=r.co.slice(0,nl).map((a,i)=>(a>1?a:"")+sub(sides[0][i])).join(" + "),right=r.co.slice(nl).map((a,i)=>(a>1?a:"")+sub(sides[1][i])).join(" + ");out.textContent=left+" → "+right;
   const cnt=(from,to)=>{const o={};for(let j=from;j<to;j++)for(const e in r.cs[j])o[e]=(o[e]||0)+r.cs[j][e]*r.co[j];return o},A=cnt(0,nl),B=cnt(nl,r.co.length);
   tb.innerHTML='<table class="kt"><tr><th>اتم</th><th>سمت چپ</th><th>سمت راست</th></tr>'+r.els.map(e=>`<tr><td dir="ltr">${e}</td><td>${K.fa(A[e])}</td><td>${K.fa(B[e])}</td></tr>`).join("")+"</table>";
   L.set("موازنه شد",`<p>شمار هر اتم در دو طرف باید برابر باشد (پایستگی جرم).</p><p>ضریب‌ها با حل دستگاه معادله‌های خطی برای هر عنصر به دست آمده‌اند و به کوچک‌ترین عددهای درست رسیده‌اند.</p>`,"ضریب‌ها ساختار مولکول‌ها (پایین‌نویس) را تغییر نمی‌دهند.")}catch(e){out.textContent="—";tb.innerHTML='<span class="kbad">'+e.message+"</span>"}};
 K.chips(g("eq_c"),PRE.map(p=>p.replace("->","→").replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d])),i=>{g("eq_i").value=PRE[i];run()});g("eq_i").addEventListener("input",run);run();
};
K.s3("9-7","2H₂ + O₂ → 2H₂O","دو مولکول هیدروژن و یک مولکول اکسیژن به دو مولکول آب تبدیل می‌شوند. شمار اتم‌های H و O در آغاز و پایان یکی است.",t=>{
 const L=[],P=[],f=Math.min(1,Math.max(0,Math.sin(t*.45)*.7+.5));const lerp=(a,b)=>a.map((v,i)=>v+(b[i]-v)*f);
 const H=(c,d)=>{P.push([...c,"#e8eeff",10]);P.push([c[0]+d,c[1],c[2],"#e8eeff",10]);L.push([...c,c[0]+d,c[1],c[2],"#9aa6bd",3])};
 H(lerp([-3,1.5,0],[-.9,1.2,0]),.7);H(lerp([-3,-1.5,0],[-.9,-1.2,0]),.7);P.push([...lerp([3,0,0],[.2,0,0]),"#ff5d73",14],[...lerp([3.8,0,0],[.9,0,0]),"#ff5d73",14]);
 return{l:L,p:P,c:f<.25?"واکنش‌دهنده‌ها: ۲ H₂ و ۱ O₂":f>.75?"فراورده‌ها: ۲ H₂O":"اتم‌ها دوباره آرایش می‌یابند."}},KC);

/* ۸ ـ مدل‌های اتمی و رادرفورد */
E["9-8"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const MOD=[["دالتون","اتم کره‌ای توپر و تقسیم‌ناپذیر است."],["تامسون","اتم کرهٔ مثبت است و الکترون‌ها مثل دانه‌های هندوانه در آن‌اند."],["رادرفورد","اتم بیشتر خالی است؛ هستهٔ کوچک و مثبت در مرکز و الکترون‌ها دور آن‌اند."],["بور","الکترون‌ها روی لایه‌های مشخص با انرژی معین می‌چرخند."]];
 V.innerHTML=`<div class="kchips" id="am_c"></div><div class="bctl" id="am_ctl">${sl("am_n","شمار ذره‌های آلفا",10,300,100)}${sl("am_b","پهنای باریکه",50,400,300)}</div><div class="kchips"><button class="kchip" id="am_go">پرتاب</button></div>`;
 const [c,x]=cvs(V,1000,380);V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="am_a">—</b><small>بدون انحراف</small></div><div><b id="am_s">—</b><small>انحراف کم تا زیاد</small></div><div><b id="am_r">—</b><small>بازگشت بیش از ۹۰°</small></div></div>`);
 let m=2,paths=[],t=0,stats=[0,0,0];
 const fire=()=>{const n=K.num("am_n",100),w=K.num("am_b",200);paths=[];stats=[0,0,0];
  for(let i=0;i<n;i++){const b=(Math.random()-.5)*w;let px=-480,py=b,vx=240,vy=0;const pts=[];
   if(m===2||m===3){const C=1.0*240*240;for(let s=0;s<6000;s++){const r2=px*px+py*py+1,r=Math.sqrt(r2),a=C/r2;vx+=a*px/r*.002;vy+=a*py/r*.002;px+=vx*.002;py+=vy*.002;if(s%30===0)pts.push([px,py]);if(Math.abs(px)>520||Math.abs(py)>260)break}}else if(m===1){for(let s=0;s<600;s++){px+=vx*.01;py+=vy*.01;if(Math.abs(px)<90&&Math.hypot(px,b)<95)vy+=(Math.random()-.5)*.8;if(s%8===0)pts.push([px,py]);if(px>520)break}}
   else{for(let s=0;s<300;s++){px+=vx*.01;if(px>-5&&Math.abs(py)<110){px=-5;vx=-vx;}if(s%6===0)pts.push([px,py]);if(px<-520)break}}
   const ang=Math.abs(Math.atan2(vy,vx))*57.3;if(ang<5)stats[0]++;else if(ang<90)stats[1]++;else stats[2]++;paths.push({pts,ang})}
  t=0;g("am_a").textContent=K.fa(stats[0]);g("am_s").textContent=K.fa(stats[1]);g("am_r").textContent=K.fa(stats[2])};
 loop(c,dt=>{t+=dt;const T=K.theme(),W=1000,H=380,cx=500,cy=190;x.fillStyle=T.bg;x.fillRect(0,0,W,H);
  // مدل اتم در مرکز
  if(m===0){disc(x,cx,cy,70,"#9aa6bd")}else if(m===1){disc(x,cx,cy,90,"#ff5d7366");for(let i=0;i<8;i++){const a=i*.8;disc(x,cx+Math.cos(a)*50,cy+Math.sin(a)*45,6,"#4d8dff","−")}}else{disc(x,cx,cy,6,"#ff5d73");x.strokeStyle=T.grid;x.beginPath();x.arc(cx,cy,110,0,7);x.stroke();for(let i=0;i<2;i++)disc(x,cx+Math.cos(t*2+i*3.14)*110,cy+Math.sin(t*2+i*3.14)*110,4,"#4d8dff");if(m===3){x.beginPath();x.arc(cx,cy,60,0,7);x.stroke();disc(x,cx+Math.cos(t*3)*60,cy+Math.sin(t*3)*60,4,"#4d8dff")}}
  const shown=Math.floor(paths.length*Math.min(1,t*.9));
  paths.slice(0,shown).forEach(p=>{const col=p.ang<5?"#f0bc7266":p.ang<90?"#ff9d6e":"#ff5d73";x.strokeStyle=col;x.lineWidth=p.ang<5?1:1.8;x.beginPath();p.pts.forEach((q,i)=>{const X=cx+q[0],Y=cy+q[1];i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()});
  K.txt(x,"ذره‌های آلفا →",110,30,{size:13,color:T.mute});});
 pick(g("am_c"),MOD.map(a=>a[0]),i=>{m=i;L.set("مدل اتمی "+MOD[i][0],`<p>${MOD[i][1]}</p>${i===2?"<p>رادرفورد دید که بیشتر ذره‌های آلفا از ورق طلا بدون انحراف می‌گذرند، شمار کمی منحرف می‌شوند و گاهی یکی برمی‌گردد. نتیجه: جرم و بار مثبت اتم در هستهٔ بسیار کوچک جمع است.</p>":i===1?"<p>در مدل تامسون، ذره‌ها باید همه کمی منحرف شوند و برگشت دیده نشود؛ این با آزمایش نمی‌خواند.</p>":""}`,"شبیه‌سازی مقیاس واقعی ندارد؛ ذره‌ها با نیروی کولن (یا مدل ساده) حرکت می‌کنند.");fire()});g("am_go").onclick=fire;fire();
 g("am_c").children[2].click();
};
K.s3("9-8","آزمایش ورق طلا","ذره‌های آلفا از چپ می‌آیند و هستهٔ مثبت آن‌ها را می‌راند. هرچه فاصلهٔ برخورد کمتر باشد زاویهٔ انحراف بزرگ‌تر است؛ دور از هسته مسیر تقریباً مستقیم می‌ماند.",t=>{
 const L=[],P=[[0,0,0,"#ff5d73",14]];for(let k=0;k<9;k++){const b=(k-4)*.7+(k===4?.12:0),th=2*Math.atan(.5/Math.abs(b)),sg=b>=0?1:-1,u=(t*.45+k*.11)%1,X=-5+u*10;let Y,Xp=X;if(X<0)Y=b;else{Y=b+sg*Math.tan(th)*X;Xp=X}
  P.push([Xp,Y,0,"#4d8dff",7]);L.push([-5,b,0,0,b,0,"#2d3b5c",1],[0,b,0,5*Math.cos(th),b+sg*5*Math.sin(th),0,"#2d3b5c",1])}
 return{l:L,p:P,c:"زاویهٔ انحراف θ از رابطهٔ tan(θ/2) = a/b به دست می‌آید؛ b فاصلهٔ برخورد است."}},KC);

/* ۹ ـ ساخت اتم و ایزوتوپ */
E["9-9"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const EL=[["","",0],["H","هیدروژن",1],["He","هلیم",4],["Li","لیتیم",7],["Be","برلیم",9],["B","بور",11],["C","کربن",12],["N","نیتروژن",14],["O","اکسیژن",16],["F","فلوئور",19],["Ne","نئون",20],["Na","سدیم",23],["Mg","منیزیم",24],["Al","آلومینیم",27],["Si","سیلیسیم",28],["P","فسفر",31],["S","گوگرد",32],["Cl","کلر",35],["Ar","آرگون",40],["K","پتاسیم",39],["Ca","کلسیم",40]];
 const ISO=[["¹H",1,0],["²H",1,1],["³H",1,2],["¹²C",6,6],["¹³C",6,7],["¹⁴C",6,8],["³⁵Cl",17,18],["³⁷Cl",17,20]];
 V.innerHTML=`<div class="kchips" id="ab_c"></div><div class="bctl">${sl("ab_p","شمار پروتون Z",1,20,6)}${sl("ab_n","شمار نوترون",0,24,6)}${sl("ab_e","شمار الکترون",0,22,6)}</div>`;
 const [c,x]=cvs(V,1000,440);V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="ab_A">—</b><small>عدد جرمی (A)</small></div><div><b id="ab_q">—</b><small>بار اتم</small></div><div><b id="ab_cf">—</b><small>آرایش لایه‌ای</small></div></div>`);
 let t=0;const shells=e=>{const a=[2,8,8,2];const o=[];let r=e;for(const s of a){const n=Math.min(s,r);o.push(n);r-=n;if(r<=0)break}return o};
 const info=()=>{const Z=K.num("ab_p",6),N=K.num("ab_n",6),e=K.num("ab_e",6),q=Z-e;g("ab_A").textContent=K.fa(Z+N);g("ab_q").textContent=q===0?"خنثی":(q>0?"+":"−")+K.fa(Math.abs(q));g("ab_cf").textContent=shells(e).map(K.fa).join("،");
  L.set(EL[Z][1]+" "+EL[Z][0]+(q?(q>0?(q>1?q:"")+"+":(q<-1?-q:"")+"−"):"")+"، "+K.fa(Z+N)+"A",`<p>عدد اتمی Z = شمار پروتون‌هاست و هویت عنصر را معین می‌کند (Z=${K.fa(Z)} ⇒ ${EL[Z][1]}).</p><p>عدد جرمی A = پروتون + نوترون = ${K.fa(Z+N)}. اتم‌هایی با Z یکسان و N متفاوت <b>ایزوتوپ</b>‌اند.</p><p>${q===0?"الکترون و پروتون برابرند؛ اتم خنثی است.":q>0?"الکترون کمتر از پروتون است؛ یون مثبت (کاتیون).":"الکترون بیشتر از پروتون است؛ یون منفی (آنیون)."}</p><p>لایه‌ها به ترتیب ۲، ۸، ۸، ۲ پر می‌شوند.</p>`,"پایداری هسته در این ابزار بررسی نمی‌شود؛ فقط ساختار نشان داده می‌شود.")};
 K.wire(["ab_p","ab_n","ab_e"],info);pick(g("ab_c"),ISO.map(a=>a[0]),i=>{g("ab_p").value=ISO[i][1];g("ab_n").value=ISO[i][2];g("ab_e").value=ISO[i][1];["ab_p","ab_n","ab_e"].forEach(id=>g(id).dispatchEvent(new Event("input")))});
 loop(c,dt=>{t+=dt;const T=K.theme(),Z=K.num("ab_p",6),N=K.num("ab_n",6),e=K.num("ab_e",6),cx=500,cy=220,sh=shells(e);x.fillStyle=T.bg;x.fillRect(0,0,1000,440);
  const R=[70,125,175,215];sh.forEach((n,i)=>{x.strokeStyle=T.grid;x.lineWidth=1.3;x.beginPath();x.arc(cx,cy,R[i],0,7);x.stroke();for(let k=0;k<n;k++){const a=t*(1.5-i*.3)+k/n*6.28;disc(x,cx+Math.cos(a)*R[i],cy+Math.sin(a)*R[i],8,"#4d8dff","−")}});
  const tot=Z+N;for(let i=0;i<tot;i++){const a=i*2.4,r=7+Math.sqrt(i)*6.3;disc(x,cx+Math.cos(a)*r,cy+Math.sin(a)*r,8,i%2===0&&i/2<Z||(i>=2*Z&&i-Z<Z&&false)?"#ff5d73":"#9aa6bd")}
  // رنگ دقیق: Z پروتون اول
  const q=Z-e;K.txt(x,EL[Z][0]+(q===0?"":q>0?(q>1?q:"")+"+":(q<-1?-q:"")+"−"),90,60,{size:40,w:700});K.txt(x,EL[Z][1],90,100,{size:14,color:T.mute});K.txt(x,K.fa(Z+N)+" | "+K.fa(Z),90,135,{size:14,color:T.mute});
  x.fillStyle="#ff5d73";x.fillRect(830,40,12,12);K.txt(x,"پروتون",895,46,{size:12,color:T.mute});x.fillStyle="#9aa6bd";x.fillRect(830,64,12,12);K.txt(x,"نوترون",895,70,{size:12,color:T.mute});x.fillStyle="#4d8dff";x.fillRect(830,88,12,12);K.txt(x,"الکترون",893,94,{size:12,color:T.mute})});
};
K.s3("9-9","اتم کربن-۱۲","هستهٔ شش‌پروتونی با شش نوترون و شش الکترون روی دو لایه (۲ و ۴).",t=>{
 const L=[],P=[];K.ring(L,0,0,0,1.6,"#344a78",1.2,40,"z");K.ring(L,0,0,0,3,"#344a78",1.2,40,"z");for(let i=0;i<12;i++){const a=i*2.4,r=.18+Math.sqrt(i)*.22;P.push([Math.cos(a)*r,Math.sin(a)*r,(i%3-1)*.3,i<6?"#ff5d73":"#9aa6bd",10])}
 for(let i=0;i<2;i++){const a=t*1.6+i*3.14;P.push([Math.cos(a)*1.6,Math.sin(a)*1.6,0,"#4d8dff",8])}for(let i=0;i<4;i++){const a=t*.9+i*1.57;P.push([Math.cos(a)*3,Math.sin(a)*3,0,"#4d8dff",8])}
 return{l:L,p:P,c:"۶ پروتون، ۶ نوترون، ۶ الکترون (۲ + ۴)."}},KC);

/* ۱۰ ـ پرتوزایی */
E["9-10"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const ISO=[["کربن-۱۴ (۵۷۳۰ سال)",5730,"y"],["ید-۱۳۱ (۸ روز)",8.02,"d"],["پتاسیم-۴۰ (۱٫۳ میلیارد سال)",1.25e9,"y"],["نمونهٔ دلخواه",1,""]];
 V.innerHTML=`<div class="kchips" id="rd_c"></div><div class="bctl">${sl("rd_n","شمار هستهٔ اولیه",50,400,200,10)}${sl("rd_h","نیمه‌عمر (واحد زمان فرضی)",1,20,5)}</div><div class="kchips"><button class="kchip" id="rd_go">شروع دوباره</button></div>`;
 const [c,x]=cvs(V,1000,280);const fg=fgc(V,340);V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="rd_a">—</b><small>هسته‌های باقی‌مانده</small></div><div><b id="rd_t">—</b><small>زمان</small></div><div><b id="rd_p">—</b><small>باقی‌مانده طبق نظریه</small></div></div>`);
 let A=[],t=0,hist=[],N0=200,Th=5,last=0;
 const reset=()=>{N0=K.num("rd_n",200);Th=K.num("rd_h",5);A=Array.from({length:N0},()=>1);t=0;hist=[[0,N0]];last=0};
 loop(c,dt=>{dt=Math.min(dt,.05);t+=dt*Th*.5;const lam=Math.log(2)/Th;A.forEach((v,i)=>{if(v&&Math.random()<1-Math.exp(-lam*dt*Th*.5))A[i]=0});const cnt=A.reduce((a,b)=>a+b,0);
  if(t-last>=Th/8){last=t;hist.push([+t.toFixed(2),cnt])}
  const T=K.theme();x.fillStyle=T.bg;x.fillRect(0,0,1000,280);const cols=Math.ceil(Math.sqrt(N0*3.4)),rw=Math.ceil(N0/cols),sz=Math.min(920/cols,240/rw);A.forEach((v,i)=>{const px=40+(i%cols)*sz+sz/2,py=20+Math.floor(i/cols)*sz+sz/2;disc(x,px,py,sz*.38,v?"#f0bb72":"#46608f55")});
  g("rd_a").textContent=K.fa(cnt)+" از "+K.fa(N0);g("rd_t").textContent=K.fa((t/Th).toFixed(2))+" نیمه‌عمر";g("rd_p").textContent=K.fa((N0*Math.pow(.5,t/Th)).toFixed(0));
  if(!(c.__f=(c.__f||0)+1)%10){const maxT=Math.max(6*Th,t),th=[];for(let q=0;q<=60;q++){const tt=maxT*q/60;th.push([tt,N0*Math.pow(.5,tt/Th)])}
   fg.set({panels:[{h:330,title:"واپاشی پرتوزا",subtitle:"نقطه‌ها شبیه‌سازی تصادفی و خط نظریهٔ نمایی است؛ پس از هر نیمه‌عمر نصف هسته‌ها باقی می‌مانند",x:{label:"زمان (واحد فرضی)",short:"t",min:0,max:maxT,pad:false},y:{label:"شمار هسته‌های باقی‌مانده",short:"N",min:0,max:N0,pad:false},series:[{type:"line",data:th,color:"#59d6a3",label:"N₀(½)^(t/T)",width:2.5,dash:[6,4]},{type:"scatter",data:hist,color:"#f0bc72",label:"شبیه‌سازی"}]}]})}});
 pick(g("rd_c"),ISO.map(a=>a[0]),i=>{L.set("نیمه‌عمر چیست؟",`<p>نیمه‌عمر مدتی است که طی آن <b>نصف</b> هسته‌های پرتوزا واپاشیده می‌شوند. ${i<3?"برای "+ISO[i][0]+" زمان واقعی در نام آمده؛ در شبیه‌سازی از واحد فرضی استفاده می‌شود.":""}</p><p>واپاشی تصادفی است ولی در شمار زیاد هسته از قانون نمایی پیروی می‌کند: پس از ۱ نیمه‌عمر ۵۰٪، پس از ۲ نیمه‌عمر ۲۵٪، پس از ۳ نیمه‌عمر ۱۲٫۵٪.</p>`,"پرتوها خطرناک‌اند؛ این ابزار فقط مدل آموزشی است.");reset()});["rd_n","rd_h"].forEach(i=>g(i).addEventListener("change",reset));g("rd_go").onclick=reset;K.wire(["rd_n","rd_h"],()=>{});reset();g("rd_c").children[0].click();
};
K.s3("9-10","هسته‌ای که پرتو می‌دهد","هستهٔ ناپایدار ذره‌ای (آلفا) را بیرون می‌اندازد و به هستهٔ دیگری تبدیل می‌شود؛ هر چند ثانیه یک‌بار این اتفاق می‌افتد.",t=>{
 const L=[],P=[],ph=(t*.25)%1;for(let i=0;i<14;i++){const a=i*2.4,r=.2+Math.sqrt(i)*.26;P.push([Math.cos(a)*r,Math.sin(a)*r,(i%3-1)*.35,i%2?"#ff5d73":"#9aa6bd",11])}
 if(ph>.5){const k=(ph-.5)*2;P.push([k*5,k*2.6,0,"#59d6a3",13]);P.push([k*4.2,k*2.1,0,"#59d6a3",9]);L.push([0,0,0,k*5,k*2.6,0,"#59d6a3",1.2])}
 return{l:L,p:P,c:ph>.5?"ذرهٔ آلفا از هسته خارج شد.":"هسته ناپایدار است و هر لحظه ممکن است واپاشی کند."}},KC);

/* ۱۱ ـ ترکیب‌های یونی */
E["9-11"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const CA=[["Na",1,"سدیم"],["K",1,"پتاسیم"],["Mg",2,"منیزیم"],["Ca",2,"کلسیم"],["Al",3,"آلومینیم"]],AN=[["Cl",1,"کلرید"],["F",1,"فلوئورید"],["Br",1,"برمید"],["O",2,"اکسید"],["S",2,"سولفید"],["N",3,"نیترید"]];
 V.innerHTML=`<div class="field"><label>کاتیون</label></div><div class="kchips" id="io_a"></div><div class="field"><label>آنیون</label></div><div class="kchips" id="io_b"></div>`;
 const [c,x]=cvs(V,1000,400);V.insertAdjacentHTML("beforeend",`<div class="result" id="io_r" dir="ltr" style="font-size:24px;text-align:center"></div><div class="result" id="io_t"></div>`);
 let a=0,b=0,t=0;const gcd=(p,q)=>q?gcd(q,p%q):p,sub=s=>String(s).replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d]);
 const info=()=>{const A=CA[a],B=AN[b],gg=gcd(A[1],B[1]),nA=B[1]/gg,nB=A[1]/gg,f=A[0]+(nA>1?sub(nA):"")+B[0]+(nB>1?sub(nB):"");g("io_r").textContent=f;
  g("io_t").innerHTML=`${A[2]}(${K.fa(A[1])}+) + ${B[0]}(${K.fa(B[1])}−) ⇒ <b>${B[2]} ${A[2]}</b><br>جمع بار: ${K.fa(nA)}×(+${K.fa(A[1])}) + ${K.fa(nB)}×(−${K.fa(B[1])}) = ${K.fa(nA*A[1]-nB*B[1])}`;
  L.set(B[2]+" "+A[2]+" ("+f+")",`<p>فلز ${K.fa(A[1])} الکترون از دست می‌دهد و کاتیون ${A[0]}${A[1]>1?A[1]:""}+ می‌شود؛ نافلز ${K.fa(B[1])} الکترون می‌گیرد و آنیون ${B[0]}${B[1]>1?B[1]:""}− می‌شود.</p><p>نسبت یون‌ها طوری است که جمع بارها صفر شود: ${K.fa(nA)} کاتیون و ${K.fa(nB)} آنیون. (روش ضربدری: بار هر یون به‌عنوان شمار یون دیگر.)</p>`,"ترکیب یونی در حالت جامد شبکهٔ بلوری است، نه مولکول جدا.")};
 pick(g("io_a"),CA.map(q=>q[0]+K.fa(q[1])+"+ "+q[2]),i=>{a=i;info()});pick(g("io_b"),AN.map(q=>q[0]+K.fa(q[1])+"− "+q[2]),i=>{b=i;info()});
 loop(c,dt=>{t+=dt;const T=K.theme(),A=CA[a],B=AN[b],gg=gcd(A[1],B[1]),nA=B[1]/gg,nB=A[1]/gg,W=1000,H=400;x.fillStyle=T.bg;x.fillRect(0,0,W,H);
  const cyc=(t*.35)%1,mv=Math.min(1,cyc*1.6);
  K.txt(x,"قبل: اتم‌ها",250,30,{size:14,color:T.mute});K.txt(x,"بعد: یون‌ها",750,30,{size:14,color:T.mute});
  for(let i=0;i<nA;i++)disc(x,150,90+i*70,26,"#f0bb72",A[0]);for(let i=0;i<nB;i++)disc(x,350,90+i*70,24,"#59d6a3",B[0]);
  const ey=60+(nA*70)/2;for(let k=0;k<A[1]*nA;k++){const px=170+(330-170)*mv,py=ey+k*10-10*A[1]*nA/2;if(mv>0&&mv<1)disc(x,px,py,5,"#4d8dff")}
  K.txt(x,"→",500,200,{size:30,color:T.mute});
  for(let i=0;i<nA;i++){disc(x,650,90+i*70,18+(0),"#ff9d6e",A[0]+"+");}
  for(let i=0;i<nB;i++)disc(x,850,90+i*70,28,"#4d8dff",B[0]+"−");
  K.txt(x,`${K.fa(A[1]*nA)} الکترون منتقل می‌شود`,250,360,{size:15});K.txt(x,"کاتیون کوچک‌تر و آنیون بزرگ‌تر از اتم خود است",750,360,{size:13,color:T.mute})});
 g("io_a").children[0].click();g("io_b").children[0].click();
};
K.s3("9-11","شبکهٔ بلور سدیم کلرید","هر یون Na⁺ را شش یون Cl⁻ احاطه کرده و برعکس؛ بلور از شبکهٔ مکعبی یون‌ها ساخته شده است.",t=>{
 const L=[],P=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++){const x=(i-1.5)*1,y=(j-1.5)*1,z=(k-1.5)*1,na=(i+j+k)%2===0;P.push([x+Math.sin(t*2+i+j+k)*.03,y,z,na?"#ff9d6e":"#4d8dff",na?9:13]);if(i<3)L.push([x,y,z,x+1,y,z,"#2d3b5c",1]);if(j<3)L.push([x,y,z,x,y+1,z,"#2d3b5c",1]);if(k<3)L.push([x,y,z,x,y,z+1,"#2d3b5c",1])}
 return{l:L,p:P,c:"نارنجی: Na⁺ (کوچک‌تر)، آبی: Cl⁻ (بزرگ‌تر)."}},KC);

/* ۱۲ ـ آزمونک */
E["9-12"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const Q=[["کدام یک مخلوط همگن است؟",["آب و روغن","آب نمک","شن و آب","آب گل‌آلود"],1,"در آب نمک ذره‌ها یکنواخت پخش‌اند؛ بقیه فاز یا ذرهٔ قابل‌تشخیص دارند."],["برای جدا کردن نمک از آب نمک کدام روش مناسب است؟",["صاف‌کردن","تبخیر","آهنربا","جداکردن با قیف"],1,"آب تبخیر می‌شود و نمک می‌ماند؛ صافی نمک حل‌شده را جدا نمی‌کند."],["pH یک محلول ۳ است. این محلول …",["اسیدی است","بازی است","خنثی است","pH معنی ندارد"],0,"pH کمتر از ۷ یعنی اسیدی."],["کدام تغییر شیمیایی است؟",["ذوب یخ","سوختن کاغذ","خرد کردن چوب","تبخیر آب"],1,"در سوختن کاغذ مواد جدید (خاکستر و گازها) پدید می‌آید."],["کدام ضلع مثلث آتش نیست؟",["سوخت","اکسیژن","گرما","آب"],3,"سه ضلع: سوخت، اکسیژن و گرما؛ آب برای خاموش‌کردن است."],["در واکنش 2H₂ + O₂ → 2H₂O شمار اتم‌های هیدروژن سمت چپ؟",["۲","۴","۶","۱"],1,"۲ مولکول H₂ ⇒ ۴ اتم هیدروژن."],["بیشتر ذره‌های آلفا در آزمایش رادرفورد …",["برگشتند","از ورق گذشتند","جذب شدند","متوقف شدند"],1,"بیشتر آن‌ها بدون انحراف گذشتند؛ پس اتم بیشتر فضای خالی است."],["عدد جرمی برابر است با …",["شمار الکترون‌ها","پروتون + نوترون","نوترون − پروتون","فقط پروتون"],1,"A = Z + N."],["نیمه‌عمر ماده‌ای ۱۰ روز است. پس از ۳۰ روز چه کسری از آن می‌ماند؟",["۱/۲","۱/۴","۱/۶","۱/۸"],3,"۳ نیمه‌عمر ⇒ (۱/۲)³ = ۱/۸."],["فرمول ترکیب یونی منیزیم (Mg²⁺) و کلر (Cl⁻)؟",["MgCl","Mg₂Cl","MgCl₂","Mg₂Cl₂"],2,"دو بار مثبت با دو بار منفی خنثی می‌شود: یک Mg و دو Cl."],["با افزایش دما، انحلال‌پذیری بیشتر جامدها (مثل KNO₃) …",["کم می‌شود","زیاد می‌شود","ثابت می‌ماند","صفر می‌شود"],1,"برای بیشتر جامدها انحلال‌پذیری با دما زیاد می‌شود؛ NaCl تقریباً ثابت است."],["افزایش دما چگونه سرعت واکنش را عوض می‌کند؟",["کم می‌کند","زیاد می‌کند","اثری ندارد","واکنش را متوقف می‌کند"],1,"ذره‌ها سریع‌تر و برخوردها پرانرژی‌تر می‌شوند."],["عدد اتمی اکسیژن ۸ است؛ یعنی هستهٔ اکسیژن چند پروتون دارد؟",["۸","۱۶","۰","۲"],0,"عدد اتمی = شمار پروتون‌ها = ۸."],["جرم یک مول آب تقریباً چند گرم است؟",["۲","۱۸","۳۶","۱۶"],1,"۲×۱ + ۱۶ = ۱۸ گرم بر مول."],["۱۲ گرم کربن چند مول است؟",["۱ مول","۲ مول","۰٫۵ مول","۱۲ مول"],0,"جرم مولی کربن ۱۲ است؛ ۱۲÷۱۲ = ۱ مول."],["عدد آووگادرو چقدر است؟",["6.02×10²³","1024","3×10⁸","0"],0,"Nᴀ = 6.022×10²³ ذره در یک مول."],["کدام عنصر هالوژن است؟",["اکسیژن","کلر","آرگون","آهن"],1,"هالوژن‌ها گروه ۱۷ هستند: F، Cl، Br، I."],["با رفتن از بالا به پایین در یک گروه، شعاع اتمی …",["کم می‌شود","بزرگ‌تر می‌شود","ثابت می‌ماند","صفر می‌شود"],1,"لایهٔ جدید اضافه می‌شود؛ شعاع بزرگ‌تر و خصلت فلزی بیشتر می‌شود."],["کدام گاز نجیب است؟",["نیتروژن","هلیوم","اکسیژن","کلر"],1,"گازهای نجیب گروه ۱۸، چون لایهٔ ظرفیت کامل دارند."],["پیوند در مولکول O₂ از نوع … است.",["یگانه","دوگانه","سه‌گانه","یونی"],1,"دو جفت مشترک بین دو اتم اکسیژن: پیوند دوگانه."],["پیوند N₂ از نوع … است و به همین دلیل …",["یگانه — بسیار واکنش‌پذیر","سه‌گانه — بسیار پایدار","یونی — رسانا","دوگانه — سمی"],1,"سه جفت مشترک، مولکول را بسیار پایدار و کم‌واکنش می‌کند."],["شکل مولکول متان (CH₄) چیست؟",["خطی","چهاروجهی","خمیده","مربعی صفحه‌ای"],1,"کربن چهار پیوند یگانه دارد؛ شکل چهاروجهی است."],["شکل مولکول آب (H₂O) چیست؟",["خطی","چهاروجهی","خمیده","هرمی"],2,"دو جفت ناپیوندی روی O، دو پیوند را به هم نزدیک می‌کند؛ مولکول خمیده است."],["در پیوند کووالانسی الکترون‌ها چه می‌شوند؟",["منتقل می‌شوند","به اشتراک گذاشته می‌شوند","حذف می‌شوند","دو برابر می‌شوند"],1,"در کووالانسی الکترون‌ها مشترک‌اند؛ در یونی منتقل می‌شوند."],["آلومینیم چه نوع عنصری است؟",["نافلز","شبه‌فلز","گاز نجیب","فلز"],3,"آلومینیم فلز پس‌واسطهٔ گروه ۱۳ است؛ فلز است، نه شبه‌فلز (شبه‌فلزها B و Si هستند)."],["کدام فلز قلیایی است؟",["کلسیم","سدیم","آهن","مس"],1,"گروه ۱: Li، Na، K… فلزهای قلیایی‌اند؛ کلسیم گروه ۲ است."],["آرایش الکترونی اتم سدیم (۱۱) چیست؟",["۲، ۸، ۱","۲، ۹","۱، ۸، ۲","۱۱"],0,"لایه‌ها پر می‌شوند: ۲ در لایهٔ اول، ۸ در دوم و ۱ در سوم."],["مولکول CO₂ خطی است، چون …",["دو پیوند یگانه دارد","دو پیوند دوگانه در یک خط دارد","جفت ناپیوندی ندارد","اکسیژن سنگین است"],1,"C=O در دو سوی مخالف؛ جفت ناپیوندی روی کربن نیست پس خم نمی‌شود."],["کدام ماده کووالانسی است؟",["NaCl","MgO","H₂O","CaCl₂"],2,"آب مولکول کووالانسی است؛ بقیه ترکیب یونی‌اند."],["۳۶ گرم آب چند مول است؟",["۱ مول","۲ مول","۳۶ مول","۰٫۵ مول"],1,"۳۶ ÷ ۱۸ = ۲ مول."]];
 K.quiz(V,Q);
 L.set("آزمونک شیمی",`<p>${K.fa(Q.length)} پرسش از همهٔ بخش‌های این آزمایشگاه. اگر جایی خطا کردی، به همان ماژول برگرد و با شبیه‌ساز دوباره امتحان کن.</p>`,"پرسش‌ها برای مرور مفهوم‌ها نوشته شده‌اند.");
};
K.s3("9-12","مولکول متان","مولکول CH₄ شکل چهاروجهی دارد: یک اتم کربن مرکزی و چهار هیدروژن در رأس‌ها.",t=>{
 const L=[],P=[],a=t*.6,rot=(x,y,z)=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)];const V=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>rot(...v.map(q=>q*1.2)));P.push([0,0,0,"#9aa6bd",16]);V.forEach(v=>{L.push([0,0,0,...v,"#cfd8ee",3]);P.push([...v,"#e8eeff",10])});
 return{l:L,p:P,c:"کربن (خاکستری) و چهار هیدروژن (سفید)."}},KC);
/* ۱۳ ـ جدول تناوبی تعاملی */
E["9-13"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const CAT={am:{n:"فلز واسطه",c:"#ff9d6e"},ak:{n:"فلز قلیایی",c:"#ff7a9a"},ae:{n:"فلز قلیایی خاکی",c:"#f0bb72"},mt:{n:"شبه‌فلز",c:"#59d6a3"},pn:{n:"نافلز",c:"#4d8dff"},ha:{n:"هالوژن",c:"#b18cff"},ng:{n:"گاز نجیب",c:"#7ee7ff"},pm:{n:"فلز پس‌واسطه",c:"#a8d8ff"}};
 const EL=[["H","هیدروژن",1,1.008,"pn",1,1],["He","هلیم",2,4.003,"ng",1,18],["Li","لیتیم",3,6.94,"ak",2,1],["Be","برلیم",4,9.012,"ae",2,2],["B","بور",5,10.81,"mt",2,13],["C","کربن",6,12.011,"pn",2,14],["N","نیتروژن",7,14.007,"pn",2,15],["O","اکسیژن",8,15.999,"pn",2,16],["F","فلوئور",9,18.998,"ha",2,17],["Ne","نئون",10,20.18,"ng",2,18],["Na","سدیم",11,22.99,"ak",3,1],["Mg","منیزیم",12,24.305,"ae",3,2],["Al","آلومینیم",13,26.982,"pm",3,13],["Si","سیلیسیم",14,28.085,"mt",3,14],["P","فسفر",15,30.974,"pn",3,15],["S","گوگرد",16,32.06,"pn",3,16],["Cl","کلر",17,35.45,"ha",3,17],["Ar","آرگون",18,39.948,"ng",3,18],["K","پتاسیم",19,39.098,"ak",4,1],["Ca","کلسیم",20,40.078,"ae",4,2],["Fe","آهن",26,55.845,"am",4,8],["Cu","مس",29,63.546,"am",4,11],["Zn","روی",30,65.38,"am",4,12],["Br","برم",35,79.904,"ha",4,17],["Kr","کریپتون",36,83.798,"ng",4,18],["Ag","نقره",47,107.868,"am",5,11],["I","ید",53,126.905,"ha",5,17],["Au","طلا",79,196.967,"am",6,11],["Hg","جیوه",80,200.592,"am",6,12],["Pb","سرب",82,207.2,"am",6,14]];
 const RAD={H:31,He:31,Li:152,Be:111,B:84,C:76,N:71,O:66,F:57,Ne:58,Na:186,Mg:160,Al:143,Si:111,P:98,S:88,Cl:99,Ar:71,K:227,Ca:197,Fe:124,Cu:128,Zn:134,Br:114,Kr:112,Ag:144,I:133,Au:144,Hg:149,Pb:175};
 const GROUPFA={1:"۱",2:"۲",8:"۸",11:"۱۱",12:"۱۲",13:"۱۳",14:"۱۴",15:"۱۵",16:"۱۶",17:"۱۷",18:"۱۸"};
 const conf=Z=>{const sh=[2,8,8,18,18,32,32];let r=Z,out=[];for(let i=0;i<7&&r>0;i++){const c=Math.min(r,sh[i]);out.push(c);r-=c}return out.join(" ")};
 let mode="cat",sel=0;
 V.innerHTML=`<div class="kchips" id="pt_m"></div><div class="field"><label>جست‌وجوی عنصر (نماد لاتین یا نام فارسی)</label><input id="pt_q" dir="ltr" placeholder="Fe / O / طلا" autocomplete="off"></div><div id="pt_grid" style="display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:3px;margin:8px 0"></div><div class="result" id="pt_r"></div><div class="result" id="pt_t"></div>`;
 const grid=g("pt_grid");
 const colorOf=el=>{if(mode==="cat")return CAT[el[4]].c;if(mode==="rad"){const r=Math.min(1,(RAD[el[0]]||120)/230);return `hsl(${Math.round(205-160*r)},75%,${Math.round(64-22*r)}%)`}const r=Math.min(1,el[3]/210);return `hsl(${Math.round(200-165*r)},72%,${Math.round(62-20*r)}%)`};
 const show=el=>{const cat=CAT[el[4]],metal=["am","ak","ae"].includes(el[4]);
  g("pt_r").innerHTML=`<span dir="ltr" style="font-size:26px;font-weight:800">${el[0]}</span> · ${el[1]} · عدد اتمی <b>${K.fa(el[2])}</b> · جرم اتمی <b>${K.fa(el[3])} u</b><br>آرایش الکترونی: <span dir="ltr">${conf(el[2])}</span> · دسته: <b style="color:${cat.c}">${cat.n}</b> · دوره ${K.fa(el[5])} · گروه ${GROUPFA[el[6]]||el[6]}`;
  g("pt_t").innerHTML=`<p>${metal?"فلز است؛ الکترون ظرفیت را راحت از دست می‌دهد و <b>کاتیون</b> می‌سازد.":"نافلز است؛ الکترون می‌گیرد یا به اشتراک می‌گذارد و <b>آنیون</b> یا ترکیب کووالانسی می‌سازد."} شعاع اتمی حدود <b>${K.fa(RAD[el[0]]||120)} pm</b> است (با حالت رنگ «شعاع اتمی» مقایسه کن).</p>`;
  L.set(el[0]+" — "+el[1],`<p>هر خانه یک عنصر است؛ <b>عدد اتمی</b> شمار پروتون‌ها را می‌گوید و با رفتن به راست در یک دوره، یک خانه به لایهٔ ظرفیت اضافه می‌شود.</p><p>با پایین رفتن در یک گروه، شعاع اتمی <b>بزرگ‌تر</b> و خصلت فلزی بیشتر می‌شود؛ با رفتن به راست در یک دوره، شعاع <b>کوچک‌تر</b> می‌شود.</p><p>فلزهای قلیایی (گروه ۱) از نرم‌ترین و واکنش‌پذیرترین فلزها هستند، هالوژن‌ها (گروه ۱۷) بسیار واکنش‌پذیرند و گازهای نجیب (گروه ۱۸) تقریباً بی‌اثرند، چون لایهٔ ظرفیتشان کامل است.</p>`,"در نمای سه‌بعدی، اندازهٔ مدل‌ها شعاع اتمی را نشان می‌دهد: چپِ پایین بزرگ‌ترین، راستِ بالا کوچک‌ترین.");};
 const render=()=>{const q=(g("pt_q").value||"").trim();grid.innerHTML="";
  for(let p=1;p<=6;p++)for(let gr=1;gr<=18;gr++){const el=EL.find(e=>e[5]===p&&e[6]===gr);
   if(!el){const d=document.createElement("div");d.style.height="30px";grid.appendChild(d);continue}
   const b=document.createElement("button");b.type="button";b.textContent=el[0];b.title=`${el[0]} — ${el[1]} (Z=${el[2]})`;
   b.style.cssText=`height:30px;border:1px solid rgba(255,255,255,.15);border-radius:6px;font-size:10px;font-weight:700;color:#0b1220;padding:0;cursor:pointer;background:${colorOf(el)}${sel===EL.indexOf(el)?";outline:3px solid #fff;outline-offset:-1px":""}${q&&(el[0].toLowerCase()===q.toLowerCase()||el[1].includes(q))?";box-shadow:0 0 0 2px #fff":""}`;
   b.onclick=()=>{sel=EL.indexOf(el);show(el);render()};grid.appendChild(b)}};
 K.chips(g("pt_m"),["دستهٔ عنصر","شعاع اتمی (pm)","جرم اتمی (u)"],i=>{mode=["cat","rad","mass"][i];render()});
 g("pt_q").addEventListener("input",()=>{const q=g("pt_q").value.trim();const f=EL.find(e=>e[0].toLowerCase()===q.toLowerCase()||e[1].includes(q));if(f){sel=EL.indexOf(f);show(f)}render()});
 show(EL[15]);render();
};
K.s3("9-13","روند شعاع اتمی در جدول تناوبی","اندازهٔ مدل‌ها شعاع اتمی را نشان می‌دهد: در هر دوره از چپ به راست شعاع کوچک‌تر و از بالا به پایین بزرگ‌تر می‌شود.",t=>{
 const L=[],P=[];
 [[-2.4,1.3,186,"#ff7a9a"],[-.8,1.3,160,"#f0bb72"],[.8,1.3,99,"#4d8dff"],[2.3,1.3,99,"#b18cff"],[-2.4,-.6,227,"#ff7a9a"],[-.8,-.6,197,"#f0bb72"],[.8,-.6,124,"#9aa6bd"],[2.3,-.6,71,"#7ee7ff"]].forEach(([x,y,r,col])=>P.push([x,y,Math.sin(t+x)*.15,col,6+r/16]));
 K.ring(L,0,.35,-1.4,3,"#46608f",1.2,48,"z");
 return{l:L,p:P,c:"بزرگ‌ترین: پتاسیم (پایین–چپ)؛ کوچک‌ترین: گاز نجیب راست–بالا. در یک دوره شعاع به راست کم و در یک گروه به پایین زیاد می‌شود."}},KC);

/* ۱۴ ـ محاسبهٔ مول و جرم مولی */
E["9-14"]=h=>{
 const L=K.mod(h,KC),V=L.vis;const AV=6.022e23;
 const COMPOUNDS=[["H₂O",[["H",2,1.008],["O",1,15.999]],"آب"],["NaCl",[["Na",1,22.99],["Cl",1,35.45]],"نمک خوراکی"],["CO₂",[["C",1,12.011],["O",2,15.999]],"کربن دی‌اکسید"],["CH₄",[["C",1,12.011],["H",4,1.008]],"متان"],["H₂SO₄",[["H",2,1.008],["S",1,32.06],["O",4,15.999]],"اسید سولفوریک"],["CaCO₃",[["Ca",1,40.078],["C",1,12.011],["O",3,15.999]],"کلسیم کربنات"],["C₆H₁₂O₆",[["C",6,12.011],["H",12,1.008],["O",6,15.999]],"گلوکز"],["NH₃",[["N",1,14.007],["H",3,1.008]],"آمونیاک"]];
 let ci=0;
 V.innerHTML=`<div class="kchips" id="mo_c"></div><div class="bctl">${sl("mo_m","جرم نمونه (g)",0,500,36,.1)}</div><div class="field"><label>یا جرم را دقیق بنویس (g)</label><input id="mo_mi" type="number" min="0" step="any" value="36" dir="ltr" style="width:140px"></div><div class="bstat"><div><b id="mo_mm">—</b><small>جرم مولی (g/mol)</small></div><div><b id="mo_n">—</b><small>مقدار ماده (mol)</small></div><div><b id="mo_N">—</b><small>شمار مولکول‌ها</small></div><div><b id="mo_one">—</b><small>جرم یک مولکول (g)</small></div></div><div class="result" id="mo_t"></div>`;
 const upd=()=>{const C=COMPOUNDS[ci],mm=C[1].reduce((a,e)=>a+e[1]*e[2],0);let m=K.num("mo_mi",NaN);if(!Number.isFinite(m))m=K.num("mo_m",0);const n=mm?m/mm:0,N=n*AV;
  g("mo_mm").textContent=K.sci(+mm.toFixed(2));g("mo_n").textContent=K.sci(+n.toPrecision(4));g("mo_N").textContent=K.sci(+N.toPrecision(3));g("mo_one").textContent=K.sci(+(mm/AV).toPrecision(3));
  const parts=C[1].map(e=>`${K.fa(e[1])}×${K.sci(+e[2].toFixed(2))}`).join(" + ");
  g("mo_t").innerHTML=`<p><b dir="ltr">${C[0]}</b> (${C[2]}): جرم مولی = ${parts} = <b>${K.sci(+mm.toFixed(2))} g/mol</b></p><p><span dir="ltr">n = m/M</span> ⇒ ${K.sci(+m.toFixed(2))} ÷ ${K.sci(+mm.toFixed(2))} = <b>${K.sci(+n.toPrecision(4))} mol</b></p><p><span dir="ltr">N = n × N<sub>A</sub></span> ⇒ ${K.sci(+n.toPrecision(4))} × ${K.sci(AV)} = <b>${K.sci(+N.toPrecision(3))}</b> مولکول</p>`;
  L.set("مول ← جرم ← شمار ذره",`<p>یک <b>مول</b> برابر <span dir="ltr">6.022×10²³</span> ذره است؛ این عدد را «عدد آووگادرو» می‌گویند.</p><p><b>جرم مولی</b>، جرم یک مول ماده است: در فرمول، شمار هر اتم را در جرم اتمی‌اش ضرب و جمع کن (برای آب: ۲×۱٫۰ + ۱۶ = ۱۸ گرم بر مول).</p><p>رابطه‌های کلیدی: <span dir="ltr">n = m/M</span> و <span dir="ltr">N = n × N<sub>A</sub></span>. برعکس، از شمار مولکول‌ها هم می‌شود جرم را پیدا کرد.</p>`,`مثال: ۳۶ گرم آب یعنی ۲ مول، چون جرم مولی آب ۱۸ است.`);};
 pick(g("mo_c"),COMPOUNDS.map(c=>c[0]),i=>{ci=i;upd()});
 g("mo_m").addEventListener("input",e=>{g("mo_mi").value=e.target.value;upd()});
 g("mo_mi").addEventListener("input",()=>{const v=K.num("mo_mi",NaN);if(Number.isFinite(v))g("mo_m").value=Math.min(500,v);upd()});
 upd();
};
K.s3("9-14","یک مول چقدر ذره دارد؟","نقطه‌های شبیه‌سازی فقط نمادین‌اند؛ در یک مول واقعی ۶×۱۰²³ مولکول هست و هیچ مدلی نمی‌تواند همه را نشان دهد.",t=>{
 const L=[],P=[];for(let i=0;i<42;i++){const a=i*2.4+t*.4,r=.25+Math.sqrt(i)*.2;P.push([Math.cos(a)*r,Math.sin(a)*r*.75,(i%3-1)*.5,i%4===0?"#59d6a3":"#4d8dff",6])}
 for(let i=0;i<10;i++)P.push([Math.sin(i*7+t)*1.7,Math.cos(i*5+t*.7)*1,0,"#f0bb72",9]);
 return{l:L,p:P,c:"هر نقطه نمایندهٔ شمار عظیمی از مولکول‌های واقعی است؛ ۱۸ گرم آب = ۱ مول = ۶٫۰۲۲×۱۰²³ مولکول."}},KC);

/* ۱۵ ـ پیوند کووالانسی و شکل مولکول */
E["9-15"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const MOL=[
  {f:"H₂",n:"هیدروژن",order:1,sh:"دو اتمی خطی",atoms:[["H",370,190],["H",630,190]],bonds:[[0,1]],lone:[],note:"دو اتم H هرکدام یک الکترون به اشتراک می‌گذارند تا لایهٔ والانس هر دو با ۲ الکترون پر شود؛ یک پیوند یگانه."},
  {f:"O₂",n:"اکسیژن",order:2,sh:"دو اتمی خطی",atoms:[["O",370,190],["O",630,190]],bonds:[[0,1]],lone:[[370,128],[370,252],[630,128],[630,252]],note:"هر O دو جفت ناپیوندی و دو جفت مشترک دارد؛ پیوند دوگانه است و هر O آرایش گاز نجیب پیدا می‌کند."},
  {f:"N₂",n:"نیتروژن",order:3,sh:"دو اتمی خطی",atoms:[["N",370,190],["N",630,190]],bonds:[[0,1]],lone:[[370,122],[630,122]],note:"سه جفت مشترک بین دو N؛ به همین دلیل N₂ بسیار پایدار و کم‌واکنش است (پیوند سه‌گانه)."},
  {f:"H₂O",n:"آب",order:1,sh:"خمیده (زاویه‌دار)",atoms:[["O",500,165],["H",385,265],["H",615,265]],bonds:[[0,1],[0,2]],lone:[[478,105],[522,105]],note:"دو پیوند یگانه و دو جفت ناپیوندی روی O، مولکول را خمیده می‌کند (زاویهٔ H–O–H حدود ۱۰۴٫۵°)؛ آب قطبی است و به همین دلیل حلال خوبی است."},
  {f:"CH₄",n:"متان",order:1,sh:"چهاروجهی",atoms:[["C",500,195],["H",500,80],["H",325,245],["H",675,245]],bonds:[[0,1],[0,2],[0,3]],lone:[],note:"کربن با چهار هیدروژن چهار پیوند یگانه می‌سازد؛ شکل چهاروجهی و مولکول نامقطبی است. (نقطهٔ چهارم در فضا پشت/جلوی صفحه است.)"},
  {f:"CO₂",n:"کربن دی‌اکسید",order:2,sh:"خطی",atoms:[["O",300,190],["C",500,190],["O",700,190]],bonds:[[0,1],[1,2]],lone:[[300,122],[300,258],[700,122],[700,258]],note:"دو پیوند دوگانهٔ C=O در راستای یک خط؛ دو سمت مثبت و منفی خنثی می‌شوند و مولکول نامقطبی است."},
  {f:"NH₃",n:"آمونیاک",order:1,sh:"هرمی مثلثی",atoms:[["N",500,175],["H",345,265],["H",655,265],["H",500,325]],bonds:[[0,1],[0,2],[0,3]],lone:[[500,108]],note:"سه پیوند یگانه و یک جفت ناپیوندی روی N؛ شکل هرمی و زاویهٔ H–N–H حدود ۱۰۷° است. (نقطهٔ رسم دوبعدی است.)"}];
 const COL={H:"#e8eeff",O:"#ff5d73",C:"#9aa6bd",N:"#4d8dff"};
 let mi=3;
 V.innerHTML=`<div class="kchips" id="cv_c"></div><div class="result" id="cv_r"></div><div class="result" id="cv_t"></div>`;
 const [c,x]=cvs(V,1000,380);
 const draw=()=>{const M=MOL[mi],T=K.theme();x.fillStyle=T.bg;x.fillRect(0,0,1000,380);
  K.txt(x,"ساختار لوویس — خط‌ها پیوند و نقطه‌ها الکترون‌اند",500,26,{size:15,color:T.mute});
  M.bonds.forEach(([a,b])=>{const A=M.atoms[a],B=M.atoms[b];for(let k=0;k<M.order;k++){const o=(k-(M.order-1)/2)*13,dx=B[1]-A[1],dy=B[2]-A[2],len=Math.hypot(dx,dy),ux=-dy/len,uy=dx/len;x.strokeStyle="#dfe7ff";x.lineWidth=5;x.beginPath();x.moveTo(A[1]+ux*o,A[2]+uy*o);x.lineTo(B[1]+ux*o,B[2]+uy*o);x.stroke()}});
  M.lone.forEach(p=>{disc(x,p[0],p[1],4.5,"#4d8dff")});
  M.atoms.forEach(a=>disc(x,a[1],a[2],34,COL[a[0]],a[0],a[0]==="H"?"#33415e":"#fff"));
  K.txt(x,`پیوند ${M.order===1?"یگانه":M.order===2?"دوگانه":"سه‌گانه"} · شکل: ${M.sh}`,500,348,{size:16});
  g("cv_r").innerHTML=`<span dir="ltr" style="font-size:24px;font-weight:800">${M.f}</span> · ${M.n} · پیوند ${M.order===1?"یگانه (۱ جفت مشترک)":M.order===2?"دوگانه (۲ جفت مشترک)":"سه‌گانه (۳ جفت مشترک)"}`;
  g("cv_t").innerHTML=`<p>${M.note}</p>`;
  L.set("الکترون مشترک، نه انتقال کامل",`<p>در پیوند <b>کووالانسی</b> اتم‌های نافلز الکترون‌ها را <b>شریک</b> می‌شوند تا هر دو به آرایش گاز نجیب برسند؛ برخلاف پیوند یونی که الکترون کامل از فلز به نافلز منتقل می‌شود.</p><p>هر خط نشان یک <b>پیوند</b> است: H₂ یگانه، O₂ دوگانه، N₂ سه‌گانه. هرچه پیوند بیشتر، فاصلهٔ دو هسته کوتاه‌تر و مولکول پایدارتر.</p><p>شکل مولکول از دافعهٔ جفت‌های الکترونی دور اتم مرکزی می‌آید: چهار ناحیه → چهاروجهی (CH₄)، سه پیوند + یک جفت ناپیوندی → هرمی (NH₃)، دو پیوند + دو جفت ناپیوندی → خمیده (H₂O).</p>`,`قاعدهٔ هشتایی: بیشتر اتم‌های دورهٔ ۲ می‌خواهند ۸ الکترون والانس داشته باشند (H: ‌۲ الکترون).`);};
 pick(g("cv_c"),MOL.map(m=>m.f),i=>{mi=i;draw()});draw();
};
K.s3("9-15","آب خمیده و متان چهاروجهی","مولکول آب خمیده است چون روی اکسیژن دو جفت ناپیوندی دارد؛ متان چهاروجهی است چون کربن چهار پیوند یگانه دارد.",t=>{
 const L=[],P=[];const rot=(x,y,z,a)=>[x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)];const a=t*.5;
 P.push([0,1.2,0,"#ff5d73",14]);
 [[-1.5,-.4,0],[1.5,-.4,0]].forEach(v=>{const r=rot(v[0],v[1],v[2],a);P.push([...r,"#e8eeff",10]);L.push([0,1.2,0,...r,"#cfd8ee",3])});
 const off=[3.4,-.2,0];P.push([...off,"#9aa6bd",15]);
 [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].forEach(v=>{const r=rot(v[0]*1.05+off[0],v[1]*1.05+off[1],v[2]*1.05,a*1.25);P.push([...r,"#e8eeff",10]);L.push([...off,...r,"#cfd8ee",3])});
 return{l:L,p:P,c:"چپ: H₂O خمیده با O قرمز؛ راست: CH₄ چهاروجهی با C خاکستری."}},KC);

})();
