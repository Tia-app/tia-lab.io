/* زیست هشتم: تنظیم هورمونی (ماژول‌های ۸-۱۴ تا ۸-۱۸) */
(()=>{
const {E,loop}=TIA,K=KIT,g=id=>document.getElementById(id);
const KC="#8be26e";
const cvs=(vis,W,H)=>{const c=K.canvas(vis,W,H);return[c,c.getContext("2d")]};
const fgc=(vis,H)=>{const w=document.createElement("div");w.className="canvaswrap";w.innerHTML="<canvas width='1000' height='"+(H||340)+"'></canvas>";vis.appendChild(w);return new TC.Figure(w.firstChild,{panels:[]})};
const disc=(x,px,py,r,col,t,tc)=>{if(window.REAL&&r>=4&&/^#[0-9a-f]{6}$/i.test(col))REAL.sphere(x,px,py,r,col);else{x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill()}if(t){x.fillStyle=tc||"#fff";x.font=`700 ${Math.round(r*1.2)}px Arial`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,px,py+r*.06)}};
const sl=K.rng,pick=(el,items,cb)=>K.chips(el,items,cb);

/* ۱۴ ـ دستگاه هورمونی */
E["8-14"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const G=[
  {n:"هیپوفیز",x:500,y:78,c:"#ff9d6e",h:"هورمون رشد و هورمون‌هایی که غده‌های دیگر را تنظیم می‌کنند",t:"استخوان‌ها و غده‌های دیگر",f:"کمبود هورمون رشد در کودکی کوتاهی قد و زیادی آن قد بسیار بلند می‌کند."},
  {n:"تیروئید",x:500,y:150,c:"#59d6a3",h:"تیروکسین (سرعت سوخت‌وساز) و کلسی‌تونین (کم‌کردن کلسیم خون)",t:"بیشتر یاخته‌های بدن، استخوان",f:"کمبود ید گواتر ایجاد می‌کند."},
  {n:"پاراتیروئید",x:470,y:158,c:"#f0bb72",h:"هورمون پاراتیروئید (زیادکردن کلسیم خون)",t:"استخوان، کلیه، روده",f:"چهار غدهٔ کوچک پشت تیروئید."},
  {n:"فوق‌کلیه",x:560,y:262,c:"#ff6b81",h:"آدرنالین و کورتیزول (مقابله با فشار روحی و جسمی)",t:"قلب، ماهیچه‌ها، کبد",f:"آدرنالین ضربان قلب را سریع می‌کند."},
  {n:"لوزالمعده",x:470,y:282,c:"#a99aff",h:"انسولین (کم‌کردن قند خون) و گلوکاگون (زیادکردن قند خون)",t:"کبد، ماهیچه، بافت چربی",f:"کمبود انسولین یا اثر نکردن آن به دیابت می‌انجامد."},
  {n:"غدهٔ جنسی",x:500,y:355,c:"#6fb0ff",h:"استروژن و پروژسترون (تخمدان) · تستوسترون (بیضه)",t:"اندام‌های تولید مثل و بافت‌های دیگر",f:"صفات ثانویهٔ جنسی را در بلوغ پدید می‌آورند."}];
 V.innerHTML='<div class="kchips" id="en_c"></div><div class="bcard" style="margin:8px 0 12px"><b>چطور این نما را بخوانم؟</b><p>۱) یک غده را از دکمه‌ها یا روی شکل انتخاب کن. ۲) ذره‌های رنگی، هورمونِ ترشح‌شده را نشان می‌دهند که با خون حرکت می‌کند. ۳) در سمت راست، یاختهٔ هدف و گیرندهٔ آن را ببین؛ فقط یاخته‌ای که گیرندهٔ سازگار دارد پاسخ می‌دهد.</p><p class="bnote">این شکل، مسیر را به‌صورت آموزشی و ساده‌شده نشان می‌دهد؛ محل‌ها و فاصله‌ها مقیاس واقعی بدن نیستند.</p></div>';
 const [c,x]=cvs(V,1000,440);let sel=0,t=0,playing=true;
 V.insertAdjacentHTML("beforeend",'<div class="bctl"><button class="kchip" id="en_play">توقف حرکت هورمون</button><button class="kchip" id="en_restart">شروع مسیر از ابتدا</button></div><div class="bnote" id="en_flow_note" aria-live="polite"></div><table class="kt" id="en_t"></table>');
 const show=()=>{
  const q=G[sel];
  g("en_t").innerHTML='<tr><th>غدهٔ انتخاب‌شده</th><td>'+q.n+'</td></tr><tr><th>هورمون‌ها</th><td>'+q.h+'</td></tr><tr><th>اندام‌های هدف</th><td>'+q.t+'</td></tr><tr><th>اثر یا نکته</th><td>'+q.f+'</td></tr>';
  g("en_flow_note").textContent=q.n+" هورمون را ترشح می‌کند ← هورمون وارد خون می‌شود ← به یاخته‌های هدف می‌رسد؛ "+q.t+" نمونه‌ای از هدف‌ها هستند.";
  L.set(q.n,"<p><b>هورمون‌ها:</b> "+q.h+".</p><p><b>اندام‌های هدف:</b> "+q.t+".</p><p>"+q.f+"</p><p>هورمون در خون جابه‌جا می‌شود؛ اما فقط یاخته‌هایی که گیرندهٔ مناسب آن را دارند پاسخ می‌دهند.</p>","رنگ ذره‌ها با غدهٔ انتخاب‌شده هماهنگ است. شکل بدن و مسیر خون ساده‌سازی شده‌اند.","#ff7a5c");
 };
 pick(g("en_c"),G.map(a=>a.n),i=>{sel=i;t=0;show()});
 c.addEventListener("pointerdown",e=>{
  const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*1000,py=(e.clientY-r.top)/r.height*440;
  let b=-1,bd=32;G.forEach((q,i)=>{const d=Math.hypot(px-q.x,py-q.y);if(d<bd){bd=d;b=i}});
  if(b>=0)g("en_c").children[b].click();
 });
 g("en_play").onclick=e=>{playing=!playing;e.currentTarget.textContent=playing?"توقف حرکت هورمون":"ادامهٔ حرکت هورمون"};
 g("en_restart").onclick=()=>{t=0;playing=true;g("en_play").textContent="توقف حرکت هورمون"};
 loop(c,dt=>{
  if(playing)t+=Math.min(dt,.05);
  const T=K.theme(),q=G[sel];x.fillStyle=T.bg;x.fillRect(0,0,1000,440);
  // شمای سادهٔ بدن و مسیر رگ خونی
  x.fillStyle=T.grid+"aa";x.beginPath();x.arc(500,65,45,0,Math.PI*2);x.fill();
  x.beginPath();x.roundRect(440,115,120,150,30);x.fill();x.beginPath();x.roundRect(445,262,110,120,25);x.fill();
  x.fillRect(480,105,40,20);x.beginPath();x.roundRect(380,125,55,170,25);x.fill();x.beginPath();x.roundRect(565,125,55,170,25);x.fill();
  // رگ اصلی و شاخه‌ای که به نمای یاختهٔ هدف می‌رسد.
  x.strokeStyle="#ff5d7388";x.lineWidth=5;x.beginPath();x.moveTo(500,100);x.lineTo(500,380);x.moveTo(500,220);x.lineTo(755,220);x.stroke();
  x.fillStyle="#ff9d6e";x.beginPath();x.moveTo(746,212);x.lineTo(758,220);x.lineTo(746,228);x.fill();
  K.txt(x,"جریان خون",510,205,{size:12,color:"#ff9d6e",w:700});
  // یاختهٔ هدف و گیرندهٔ اختصاصی
  x.fillStyle="#59d6a31c";x.beginPath();x.arc(835,220,70,0,Math.PI*2);x.fill();
  x.strokeStyle="#59d6a3";x.lineWidth=5;x.beginPath();x.arc(835,220,70,0,Math.PI*2);x.stroke();
  x.strokeStyle="#d5ffe9";x.lineWidth=7;x.lineCap="round";x.beginPath();x.moveTo(770,192);x.lineTo(770,208);x.quadraticCurveTo(770,224,786,224);x.quadraticCurveTo(802,224,802,208);x.lineTo(802,192);x.stroke();
  K.txt(x,"یاختهٔ هدف",835,130,{size:14,color:T.ink,w:700});
  K.txt(x,"گیرندهٔ سازگار",835,315,{size:12,color:"#59d6a3",w:700});
  K.txt(x,"اتصال هورمون به گیرنده",835,338,{size:11,color:T.mute});
  // حرکت ذره‌ها: غده ← رگ ← شاخهٔ خونی ← گیرنده
  const route=[[q.x,q.y],[500,q.y],[500,220],[770,220]];
  for(let i=0;i<12;i++){
   const u=((i/12)+t*.19)%1,seg=u*3,j=Math.min(2,Math.floor(seg)),f=seg-j;
   const px=route[j][0]+(route[j+1][0]-route[j][0])*f,py=route[j][1]+(route[j+1][1]-route[j][1])*f;
   disc(x,px,py,4.5,q.c);
  }
  G.forEach((a,i)=>{
   const on=i===sel;disc(x,a.x,a.y,on?15+Math.sin(t*5)*2:9,a.c);
   if(on){x.strokeStyle=a.c;x.lineWidth=2;x.beginPath();x.arc(a.x,a.y,24,0,Math.PI*2);x.stroke()}
   K.txt(x,a.n,a.x+(a.x<500?-75:a.x>520?75:i===2?-60:70),a.y,{size:13,color:on?T.ink:T.mute,w:on?700:400});
  });
  K.txt(x,"۱. غده",95,410,{size:12,color:T.mute});K.txt(x,"۲. هورمون در خون",500,410,{size:12,color:T.mute});K.txt(x,"۳. گیرنده در یاختهٔ هدف",835,410,{size:12,color:"#59d6a3",w:700});
 });
 show();
};
K.s3("8-14","غده، خون و گیرنده","غدهٔ انتخاب‌شده هورمون رنگی را وارد خون می‌کند. ذره‌ها مسیر رگ را تا یاختهٔ هدف دنبال می‌کنند؛ گیرندهٔ سازگار محل اثر هورمون را نشان می‌دهد.",t=>{
 const L=[],P=[];P.push([-4,0,0,"#ff9d6e",20],[4,0,0,"#59d6a3",20]);L.push([-4,-.8,0,4,-.8,0,"#ff5d73",4],[-4,.8,0,4,.8,0,"#ff5d73",4]);
 for(let i=0;i<14;i++){const u=((i/14)+t*.12)%1;P.push([-4+u*8,(i%2?.4:-.4)*Math.sin(u*9),0,"#ffb36a",6])}
 return{l:L,p:P,c:"هورمون از غده ترشح می‌شود، با خون جابه‌جا می‌شود و به گیرندهٔ یاختهٔ هدف متصل می‌شود."}
},KC);
E["8-15"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="bg_c"></div><div class="kchips"><button class="kchip" id="bg_m">غذا بخور</button><button class="kchip" id="bg_r">شروع دوباره</button></div><div class="bctl">${sl("bg_s","سرعت شبیه‌سازی",1,10,4)}</div>`;
 const fg=fgc(V,380);V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="bg_g">—</b><small>قند خون (mg/dL، مدل)</small></div><div><b id="bg_i">—</b><small>سطح انسولین (نسبی)</small></div><div><b id="bg_k">—</b><small>سطح گلوکاگون (نسبی)</small></div></div>`);
 let m=0,s={G:90,I:5,Gl:10,t:0},H=[],meal=0;
 const reset=()=>{s={G:90,I:5,Gl:10,t:0};H=[];meal=0};
 const step=dt=>{const dia=m===1,Gb=90;const rise=meal>0?meal*60:0;meal=Math.max(0,meal-dt/1.5);
  const ins=Math.max(0,s.G-Gb)*.06*(dia?.12:1),glu=Math.max(0,Gb-s.G)*.5;s.I+=(ins*1.2+ (dia?.2:2)*0 -.2*(s.I-5))*dt;s.Gl+=(glu*.6-.25*(s.Gl-10))*dt;
  const upt=.004*s.I*s.G,rel=.18*s.Gl;s.G+=(rise*.8-upt+rel-.1*0)*dt;s.G=Math.max(35,s.G);s.t+=dt};
 let last=0;
 const run=dt=>{const n=K.num("bg_s",4);for(let k=0;k<n;k++)step(dt*.5);if(s.t-last>=.5){last=s.t;H.push([+s.t.toFixed(1),s.G,s.I*10,s.Gl*4]);if(H.length>300)H.shift()}};
 const w=V.querySelector(".canvaswrap canvas");
 loop(w,dt=>{run(Math.min(dt,.05));g("bg_g").textContent=K.fa(Math.round(s.G));g("bg_i").textContent=K.fa(s.I.toFixed(1));g("bg_k").textContent=K.fa(s.Gl.toFixed(1));
  if(!(w.__f=(w.__f||0)+1)%6){const tmax=Math.max(40,s.t);fg.set({panels:[{h:360,title:m===0?"قند خون پس از غذا (فرد سالم)":"قند خون پس از غذا (کمبود انسولین)",subtitle:"انسولین قند را وارد یاخته‌ها می‌کند و گلوکاگون قند را از ذخیرهٔ کبد آزاد می‌کند",x:{label:"زمان (واحد مدل)",short:"t",min:Math.max(0,tmax-120),max:tmax,pad:false},y:{label:"قند (mg/dL) و سطح هورمون‌ها (مقیاس نسبی)",short:"G",min:0,max:300,pad:false},series:[{type:"band",data:[[0,70],[1e4,140]],color:"#59d6a3",label:"گسترهٔ مرجع"},{type:"line",data:H.map(q=>[q[0],q[1]]),color:"#f0bc72",label:"قند خون",width:3},{type:"line",data:H.map(q=>[q[0],q[2]]),color:"#a99aff",label:"انسولین (×۱۰)",width:2},{type:"line",data:H.map(q=>[q[0],q[3]]),color:"#6fb0ff",label:"گلوکاگون (×۴)",width:2}]}]})}});
 g("bg_m").onclick=()=>{meal=1};g("bg_r").onclick=reset;
 pick(g("bg_c"),["فرد سالم","کمبود انسولین (دیابت)"],i=>{m=i;reset();L.set(i?"دیابت: انسولین کافی نیست":"تنظیم قند خون",i?`<p>در دیابت، لوزالمعده انسولین کم می‌سازد یا یاخته‌ها به آن پاسخ نمی‌دهند؛ قند خون پس از غذا بالا می‌ماند و دیر پایین می‌آید.</p><p></p>`:`<p>بعد از غذا قند خون بالا می‌رود ⇒ لوزالمعده انسولین ترشح می‌کند ⇒ قند وارد یاخته‌ها و ذخیره می‌شود ⇒ قند خون به حد عادی برمی‌گردد.</p><p>اگر قند خون کم شود، گلوکاگون ترشح می‌شود و قند را از ذخیره‌ها آزاد می‌کند. این یک <b>بازخورد منفی</b> است.</p>`,"عددها مدلی‌اند و دادهٔ پزشکی نیستند.")});g("bg_c").children[0].click();
};
K.s3("8-15","انسولین و ورود قند","انسولین دروازهٔ یاخته را باز می‌کند و گلوکز (زرد) وارد یاخته می‌شود. با زیاد شدن انسولین ورودی‌های بیشتری باز و قند خون پایین می‌آید.",t=>{
 const L=[],P=[],ins=(Math.sin(t*.4)+1)/2;K.box(L,0,-1.5,0,9,1.6,3,"#46608f",1.4);for(let i=0;i<22;i++){const u=((i/22)+t*.12)%1,gate=(i%4)/4<ins;const y=3-u*3.5;P.push([-3.6+((i*1.37)%7.2),Math.max(y,gate?-1.5:-.6),Math.sin(i)*1,gate?"#ffd36a":"#9aa6bd",7])}
 for(let k=0;k<4;k++)P.push([-3+k*2,-.7,0,k/4<ins?"#a99aff":"#555d7a",10]);return{l:L,p:P,c:ins>.5?"انسولین زیاد: دروازه‌ها باز و قند وارد یاخته می‌شود.":"انسولین کم: قند پشت دروازه‌ها می‌ماند."}},KC);

/* ۱۶ ـ بازخورد کلسیم */
E["8-16"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="kchips" id="ca_c"></div><div class="bctl">${sl("ca_a","جذب کلسیم از غذا (تغییر ناگهانی)",-4,4,0,.5)}</div>`;
 const fg=fgc(V,380);V.insertAdjacentHTML("beforeend",`<div class="bstat"><div><b id="ca_v">—</b><small>کلسیم خون (mg/dL، مدل)</small></div><div><b id="ca_p">—</b><small>هورمون پاراتیروئید</small></div><div><b id="ca_t">—</b><small>کلسی‌تونین</small></div></div>`);
 let st={C:9.5,P:1,T:1,t:0},H=[],mode=0;const reset=()=>{st={C:9.5,P:1,T:1,t:0};H=[]};
 const w=V.querySelector(".canvaswrap canvas");
 loop(w,dt=>{dt=Math.min(dt,.05);for(let k=0;k<5;k++){const d=dt;const hasP=mode!==1,hasT=mode!==2;
   const hp=hasP?Math.max(0,9.5-st.C)*1.2:0,ht=hasT?Math.max(0,st.C-9.5)*1.2:0;st.P+=(hp*2-st.P*.6+.0)*d*2;st.T+=(ht*2-st.T*.6)*d*2;st.P=Math.max(0,st.P);st.T=Math.max(0,st.T);
   const inp=K.num("ca_a",0)*.5;st.C+=(inp*.15+.175*(st.P-1)*(hasP?1:0)-.175*(st.T-1)*(hasT?1:0))*d*.5;st.C=Math.max(4,Math.min(16,st.C));st.t+=d}
  if(st.t-(H.at(-1)?.[0]||0)>=.4){H.push([+st.t.toFixed(1),st.C,st.P*2+4,st.T*2+4]);if(H.length>300)H.shift()}
  g("ca_v").textContent=K.fa(st.C.toFixed(1));g("ca_p").textContent=st.P>1.4?"زیاد":st.P<.6?"کم":"عادی";g("ca_t").textContent=st.T>1.4?"زیاد":st.T<.6?"کم":"عادی";
  if(!(w.__f=(w.__f||0)+1)%6){const tm=Math.max(30,st.t);fg.set({panels:[{h:360,title:"بازخورد منفی در تنظیم کلسیم خون",subtitle:"پاراتیروئید کلسیم را بالا و کلسی‌تونین پایین می‌برد؛ لغزنده را حرکت بده تا اختلال ببینی",x:{label:"زمان (واحد مدل)",short:"t",min:Math.max(0,tm-60),max:tm,pad:false},y:{label:"کلسیم (mg/dL) و سطح هورمون‌ها (نسبی)",short:"C",min:2,max:16,pad:false},series:[{type:"band",data:[[0,8.5],[1e4,10.5]],color:"#59d6a3",label:"گسترهٔ عادی"},{type:"line",data:H.map(q=>[q[0],q[1]]),color:"#f0bc72",label:"کلسیم خون",width:3},{type:"line",data:H.map(q=>[q[0],q[2]]),color:"#ff9d6e",label:"پاراتیروئید",width:2},{type:"line",data:H.map(q=>[q[0],q[3]]),color:"#6fb0ff",label:"کلسی‌تونین",width:2}]}]})}});
 K.wire(["ca_a"],()=>{},{ca_a:v=>(v>0?"+":"")+K.fa(v)});
 pick(g("ca_c"),["هر دو غده سالم","بدون پاراتیروئید","بدون تیروئید"],i=>{mode=i;reset();L.set(["هماهنگی دو هورمون","کمبود هورمون پاراتیروئید","کمبود کلسی‌تونین"][i],`<p>کلسیم خون برای ماهیچه، عصب و انعقاد خون لازم است و باید در گسترهٔ باریکی بماند.</p><p><b>کلسیم کم</b> ⇒ ترشح هورمون پاراتیروئید ⇒ آزادشدن کلسیم از استخوان و جذب بیشتر ⇒ کلسیم بالا می‌رود.<br><b>کلسیم زیاد</b> ⇒ ترشح کلسی‌تونین از تیروئید ⇒ ورود کلسیم به استخوان ⇒ کلسیم پایین می‌آید.</p>${i?"<p>بدون این غده، یکی از دو مسیر بازخورد کار نمی‌کند و کلسیم خون بهتر از قبل جبران نمی‌شود.</p>":""}`,"مدل کیفی است؛ ضریب‌ها واقعی نیستند.")});g("ca_c").children[0].click();
};
K.s3("8-16","کلسیم میان خون و استخوان","وقتی کلسیم خون کم می‌شود ذره‌های کلسیم (سفید) از استخوان به خون می‌روند و وقتی زیاد شود از خون به استخوان برمی‌گردند.",t=>{
 const L=[],P=[],f=Math.sin(t*.5);K.box(L,-2.6,0,0,2,4.5,2,"#c8c0a8",1.4);K.box(L,2.6,0,0,2,4.5,2,"#ff5d73",1.4);for(let i=0;i<12;i++){const u=((i/12)+t*.12*Math.abs(f))%1;const dir=f>0?1:-1;const px=dir>0?-1.6+u*3.2:1.6-u*3.2;P.push([px,Math.sin(i)*1.5,Math.cos(i*2)*.7,"#fff7e0",7])}
 return{l:L,p:P,c:f>0?"کلسیم خون کم است: کلسیم از استخوان به خون می‌رود (پاراتیروئید).":"کلسیم خون زیاد است: کلسیم از خون به استخوان می‌رود (کلسی‌تونین)."}},KC);

/* ۱۷ ـ عصبی یا هورمونی */
E["8-17"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 V.innerHTML=`<div class="bctl">${sl("nh_d","فاصلهٔ اندام تا مرکز فرمان",1,10,6)}</div><div class="kchips"><button class="kchip" id="nh_go">شروع</button></div>`;
 const [c,x]=cvs(V,1000,360);let t=-1,run=false;
 V.insertAdjacentHTML("beforeend",`<table class="kt"><tr><th>ویژگی</th><th>دستگاه عصبی</th><th>دستگاه هورمونی</th></tr><tr><td>پیام</td><td>الکتریکی و شیمیایی (پیام عصبی)</td><td>شیمیایی (هورمون)</td></tr><tr><td>راه</td><td>یاخته‌های عصبی</td><td>خون</td></tr><tr><td>سرعت</td><td>بسیار سریع</td><td>کندتر</td></tr><tr><td>مدت اثر</td><td>کوتاه</td><td>طولانی‌تر</td></tr><tr><td>گسترهٔ اثر</td><td>دقیق و محدود</td><td>اغلب گسترده</td></tr><tr><td>مثال</td><td>کشیدن دست از آتش</td><td>رشد، تنظیم قند خون</td></tr></table>`);
 g("nh_go").onclick=()=>{t=0;run=true};
 loop(c,dt=>{if(run)t+=dt;const T=K.theme(),d=K.num("nh_d",6),X0=120,X1=120+d*80;x.fillStyle=T.bg;x.fillRect(0,0,1000,360);
  K.txt(x,"مرکز فرمان",X0,45,{size:14,color:T.mute});K.txt(x,"اندام",X1,45,{size:14,color:T.mute});disc(x,X0,90,22,"#a99aff");disc(x,X1,90,22,"#59d6a3");
  const lane=(y,col,lab,speed,pw)=>{x.strokeStyle=T.grid;x.lineWidth=pw;x.beginPath();x.moveTo(X0,y);x.lineTo(X1,y);x.stroke();K.txt(x,lab,500,y-28,{size:14});const p=Math.min(1,Math.max(0,(t)*speed/d));if(t>=0){disc(x,X0+(X1-X0)*p,y,9,col);x.fillStyle=col;x.fillRect(X0,y-3,(X1-X0)*p,6)}return p>=1};
  const a=lane(170,"#ffd36a","پیام عصبی",9,3),b=lane(260,"#ff6b81","هورمون در خون",1.1,8);
  if(t>=0){const aT=d/9,bT=d/1.1;K.txt(x,a?`رسید: ${(aT*.1).toFixed(2)} s`:"…",880,170,{size:12,color:T.mute});K.txt(x,b?`رسید: ${(bT*.1).toFixed(2)} s`:"…",880,260,{size:12,color:T.mute});
   const ea=t>aT?Math.max(0,1-(t-aT)/1.2):0,eb=t>bT?Math.max(0,1-(t-bT)/6):0;x.fillStyle="#ffd36a";x.fillRect(120,205,ea*300,10);x.fillStyle="#ff6b81";x.fillRect(120,295,eb*300,10);K.txt(x,"مدت اثر",80,210,{size:11,color:T.mute});K.txt(x,"مدت اثر",80,300,{size:11,color:T.mute})}});
 L.set("پیام عصبی یا هورمون؟",`<p>دستگاه عصبی با پیام‌های سریع و کوتاه‌اثر هماهنگی می‌کند (واکنش به آتش)، و دستگاه هورمونی با پیام‌های شیمیایی در خون کارهایی مثل رشد و تنظیم قند را کندتر ولی ماندگارتر انجام می‌دهد.</p><p>دو دستگاه با هم کار می‌کنند: هیپوتالاموس مغز غدهٔ هیپوفیز را کنترل می‌کند.</p>`,"نسبت‌ها نمایشی‌اند.");
};
K.s3("8-17","دو راه پیام‌رسانی","نقطهٔ روشن پیام عصبی است که سریع از رشته می‌گذرد؛ نقطه‌های قرمز هورمون‌اند که با جریان خون آهسته جابه‌جا می‌شوند.",t=>{
 const L=[],P=[];L.push([-5,1,0,5,1,0,"#ffd36a",2],[-5,-1,0,5,-1,0,"#ff5d73",5]);P.push([-5,1,0,"#a99aff",13],[5,1,0,"#59d6a3",13],[-5,-1,0,"#a99aff",13],[5,-1,0,"#59d6a3",13]);P.push([((t*3)%10)-5,1,0,"#ffe08a",10]);for(let i=0;i<6;i++)P.push([(((t*.5)+i/6*10)%10)-5,-1,0,"#ff6b81",7]);
 return{l:L,p:P,c:"پیام عصبی (بالا) سریع‌تر از هورمون (پایین) می‌رسد."}},KC);

/* ۱۸ ـ آزمونک */
E["8-18"]=h=>{
 const L=K.mod(h,KC),V=L.vis;
 const Q=[["هورمون‌ها از چه راهی به اندام هدف می‌رسند؟",["رشته‌های عصبی","خون","هوا","استخوان"],1,"هورمون‌ها وارد خون می‌شوند و در بدن می‌گردند."],["کدام غده هم‌زمان هورمون‌های انسولین و گلوکاگون می‌سازد؟",["تیروئید","لوزالمعده","فوق‌کلیه","هیپوفیز"],1,"سلول‌های جزایر لوزالمعده این دو هورمون را می‌سازند."],["انسولین قند خون را …",["زیاد می‌کند","کم می‌کند","ثابت می‌گذارد","به چربی تبدیل نمی‌کند"],1,"انسولین ورود قند به یاخته‌ها را زیاد و قند خون را کم می‌کند."],["هورمون پاراتیروئید کلسیم خون را …",["زیاد می‌کند","کم می‌کند","اثری ندارد","با پروتئین عوض می‌کند"],0,"پاراتیروئید کلسیم خون را بالا می‌برد؛ کلسی‌تونین پایین می‌آورد."],["کمبود ید در غذا به کدام ناهنجاری می‌انجامد؟",["دیابت","گواتر","کوتولگی","غول‌پیکری"],1,"ید برای ساخت هورمون‌های تیروئید لازم است؛ کمبود آن گواتر ایجاد می‌کند."],["کدام ویژگی مخصوص دستگاه عصبی است؟",["اثر طولانی‌مدت","پیام سریع","انتقال با خون","فقط در کودکی"],1,"پیام عصبی بسیار سریع و کوتاه‌اثر است."],["آدرنالین چه اثری دارد؟",["کند‌کردن قلب","تند‌کردن ضربان قلب","کاهش قند خون","رشد استخوان"],1,"آدرنالین بدن را برای فعالیت آماده می‌کند و ضربان قلب را تند می‌کند."],["هورمون رشد از کدام غده ترشح می‌شود؟",["تیروئید","هیپوفیز","فوق‌کلیه","لوزالمعده"],1,"هیپوفیز هورمون رشد را می‌سازد."]];
 K.quiz(V,Q);L.set("آزمونک هورمون",`<p>${K.fa(Q.length)} پرسش از همهٔ بخش‌های تنظیم هورمونی. توضیح هر پاسخ پس از انتخاب نشان داده می‌شود.</p>`,"پرسش‌ها برای مرور نوشته شده‌اند.");
};
K.s3("8-18","غده، هورمون، هدف","سه‌گانهٔ تنظیم هورمونی: غده (نارنجی) ← هورمون (نقطه‌های سفید) ← اندام هدف (سبز).",t=>{
 const L=[],P=[],pulse=1+Math.sin(t*3)*.2;P.push([-4,0,0,"#ff9d6e",18*pulse],[4,0,0,"#59d6a3",18]);for(let i=0;i<10;i++){const u=((i/10)+t*.2)%1;P.push([-3.4+u*6.8,Math.sin(u*6+i)*.5,0,"#fff",5])}
 return{l:L,p:P,c:"هورمون از غده خارج و در خون به اندام هدف می‌رسد."}},KC);
})();
