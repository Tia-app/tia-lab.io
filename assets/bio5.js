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
  {n:"هیپوتالاموس",x:288,y:72,c:"#b49aff",h:"هورمون‌های آزادکننده و مهارکننده؛ ارتباط دستگاه عصبی و هیپوفیز",t:"هیپوفیز و تنظیم بسیاری از فعالیت‌های هورمونی",f:"هیپوتالاموس پیام‌های عصبی را به پیام‌های هورمونی تبدیل می‌کند و ترشح هیپوفیز را تنظیم می‌کند."},
  {n:"غدهٔ صنوبری",x:310,y:57,c:"#8cc8ff",h:"ملاتونین",t:"بخش‌هایی از مغز و تنظیم چرخهٔ خواب و بیداری",f:"غدهٔ صنوبری در مغز قرار دارد و ترشح ملاتونین آن با چرخهٔ شب و روز ارتباط دارد."},
  {n:"هیپوفیز",x:280,y:91,c:"#ff9d6e",h:"هورمون رشد و هورمون‌های تنظیم‌کنندهٔ غده‌های دیگر",t:"استخوان‌ها و غده‌هایی مانند تیروئید و فوق‌کلیه",f:"هیپوفیز در زیر مغز قرار دارد و فعالیت چند غدهٔ دیگر را کنترل می‌کند."},
  {n:"تیروئید",x:280,y:132,c:"#59d6a3",h:"تیروکسین و کلسی‌تونین",t:"بیشتر یاخته‌های بدن و استخوان",f:"تیروکسین در تنظیم سوخت‌وساز نقش دارد؛ کلسی‌تونین به تنظیم کلسیم خون کمک می‌کند."},
  {n:"پاراتیروئید",x:303,y:137,c:"#f0bb72",h:"هورمون پاراتیروئید",t:"استخوان، کلیه و روده",f:"معمولاً چهار غدهٔ کوچک در پشت تیروئید قرار دارند و به افزایش کلسیم خون کمک می‌کنند."},
  {n:"تیموس",x:280,y:190,c:"#f18bb3",h:"هورمون‌های تیموسی",t:"سلول‌های دستگاه ایمنی، به‌ویژه لنفوسیت‌های T",f:"تیموس پشت استخوان جناغ و در بخش بالایی قفسهٔ سینه قرار دارد و در رشد و آموزش بخشی از سلول‌های ایمنی نقش دارد."},
  {n:"فوق‌کلیه",x:280,y:247,c:"#ff6b81",h:"آدرنالین، کورتیزول و آلدوسترون",t:"قلب، ماهیچه‌ها، کبد، کلیه و بافت‌های دیگر",f:"دو غدهٔ فوق‌کلیه روی کلیه‌ها قرار دارند؛ آدرنالین بدن را برای پاسخ سریع آماده می‌کند."},
  {n:"لوزالمعده",x:280,y:272,c:"#a99aff",h:"انسولین و گلوکاگون",t:"کبد، ماهیچه و بافت چربی",f:"انسولین به کاهش قند خون و گلوکاگون به افزایش آن کمک می‌کند."},
  {n:"غدد جنسی",x:280,y:351,c:"#6fb0ff",h:"استروژن و پروژسترون در تخمدان؛ تستوسترون در بیضه",t:"اندام‌های تولیدمثل و بافت‌های دیگر",f:"غدد جنسی علاوه بر نقش تولیدمثلی، هورمون‌هایی می‌سازند که در بلوغ و صفات ثانویهٔ جنسی نقش دارند."}
 ];
 V.innerHTML='<div class="kchips" id="en_c"></div><div class="bcard" style="margin:8px 0 12px"><b>مدل آناتومیکی دستگاه هورمونی</b><p>غده‌ها را از دکمه‌ها یا روی بدن انتخاب کن. جایگاه هر غده روی نمای جلویی بدن مشخص شده است؛ ذره‌های رنگی مسیر هورمون را در خون تا یاختهٔ هدف دنبال می‌کنند. فقط یاخته‌ای که گیرندهٔ سازگار دارد به هورمون پاسخ می‌دهد.</p><p class="bnote">این تصویرسازی دوبعدی، جایگاه و شکل اندام‌ها را برای آموزش ساده‌سازی می‌کند و مدل پزشکیِ مقیاس‌دار نیست.</p></div>';
 const [c,x]=cvs(V,1000,440);let sel=2,t=0,playing=true;
 V.insertAdjacentHTML("beforeend",'<div class="bctl"><button class="kchip" id="en_play">توقف حرکت هورمون</button><button class="kchip" id="en_restart">شروع مسیر از ابتدا</button></div><div class="bnote" id="en_flow_note" aria-live="polite"></div><table class="kt" id="en_t"></table>');
 const show=()=>{
  const q=G[sel];
  g("en_t").innerHTML='<tr><th>غدهٔ انتخاب‌شده</th><td>'+q.n+'</td></tr><tr><th>هورمون‌ها</th><td>'+q.h+'</td></tr><tr><th>اندام‌های هدف</th><td>'+q.t+'</td></tr><tr><th>اثر یا نکته</th><td>'+q.f+'</td></tr>';
  g("en_flow_note").textContent=q.n+" هورمون را ترشح می‌کند ← وارد خون می‌شود ← به بافت هدف می‌رسد؛ "+q.t+" نمونه‌ای از هدف‌ها هستند.";
  L.set(q.n,"<p><b>هورمون‌ها:</b> "+q.h+".</p><p><b>اندام‌های هدف:</b> "+q.t+".</p><p>"+q.f+"</p><p>هورمون با خون جابه‌جا می‌شود؛ اما پاسخ یاخته به وجود گیرندهٔ مناسب وابسته است.</p>","نمای بدن و اندازهٔ اندام‌ها آموزشی و ساده‌سازی‌شده‌اند.","#ff7a5c");
 };
 pick(g("en_c"),G.map(a=>a.n),i=>{sel=i;t=0;show()});
 c.addEventListener("pointerdown",e=>{
  const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*1000,py=(e.clientY-r.top)/r.height*440;
  let b=-1,bd=34;G.forEach((q,i)=>{const d=Math.hypot(px-q.x,py-q.y);if(d<bd){bd=d;b=i}});
  if(b>=0)g("en_c").children[b].click();
 });
 g("en_play").onclick=e=>{playing=!playing;e.currentTarget.textContent=playing?"توقف حرکت هورمون":"ادامهٔ حرکت هورمون"};
 g("en_restart").onclick=()=>{t=0;playing=true;g("en_play").textContent="توقف حرکت هورمون"};
 const organ=(path,c1,c2,stroke)=>{
  x.save();x.beginPath();path();const gr=x.createLinearGradient(235,0,330,0);gr.addColorStop(0,c1);gr.addColorStop(.5,c2);gr.addColorStop(1,c1);x.fillStyle=gr;x.fill();x.strokeStyle=stroke||"#ffe4d455";x.lineWidth=1.5;x.stroke();x.restore();
 };
 const vessel=(pts,col,w)=>{
  x.save();x.beginPath();x.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);
  x.strokeStyle=col;x.lineWidth=w;x.lineCap="round";x.lineJoin="round";x.stroke();x.restore();
 };
 const body=()=>{
  const skin=x.createLinearGradient(150,0,410,0);
  skin.addColorStop(0,"rgba(107,61,74,.48)");skin.addColorStop(.3,"rgba(229,169,145,.56)");skin.addColorStop(.7,"rgba(244,194,166,.42)");skin.addColorStop(1,"rgba(114,67,80,.5)");
  const edge="#e9b8a077";
  x.save();
  x.shadowColor="#0008";x.shadowBlur=18;x.shadowOffsetY=8;
  // دست‌ها و شانه‌ها در لایهٔ پشتی
  organ(()=>{
   x.moveTo(202,126);x.bezierCurveTo(179,128,163,144,157,169);x.bezierCurveTo(151,199,163,239,171,270);x.bezierCurveTo(174,286,185,294,197,288);x.bezierCurveTo(207,282,201,260,196,239);x.bezierCurveTo(191,211,190,183,211,161);x.closePath();
  },"#a96c6f","#efbd9e",edge);
  organ(()=>{
   x.moveTo(358,126);x.bezierCurveTo(381,128,397,144,403,169);x.bezierCurveTo(409,199,397,239,389,270);x.bezierCurveTo(386,286,375,294,363,288);x.bezierCurveTo(353,282,359,260,364,239);x.bezierCurveTo(369,211,370,183,349,161);x.closePath();
  },"#a96c6f","#efbd9e",edge);
  // کف دست‌ها
  x.fillStyle=skin;x.beginPath();x.ellipse(184,300,13,22,-.12,0,Math.PI*2);x.fill();x.strokeStyle=edge;x.stroke();
  x.beginPath();x.ellipse(376,300,13,22,.12,0,Math.PI*2);x.fill();x.stroke();
  // پاها و لگن
  organ(()=>{
   x.moveTo(219,303);x.quadraticCurveTo(205,330,211,365);x.lineTo(224,438);x.lineTo(266,438);x.quadraticCurveTo(278,390,280,350);x.lineTo(280,315);x.closePath();
  },"#9f626d","#e9b69e",edge);
  organ(()=>{
   x.moveTo(280,315);x.lineTo(280,350);x.quadraticCurveTo(282,390,294,438);x.lineTo(336,438);x.lineTo(349,365);x.quadraticCurveTo(355,330,341,303);x.closePath();
  },"#e9b69e","#a45f6c",edge);
  // گردن
  organ(()=>{
   x.moveTo(259,91);x.lineTo(259,127);x.quadraticCurveTo(280,143,301,127);x.lineTo(301,91);x.closePath();
  },"#a66670","#edb99e",edge);
  // تنه با فرم طبیعی شانه، قفسهٔ سینه، کمر و لگن
  organ(()=>{
   x.moveTo(258,111);
   x.bezierCurveTo(238,111,220,115,204,126);
   x.bezierCurveTo(190,137,190,157,200,179);
   x.bezierCurveTo(207,198,213,218,211,239);
   x.bezierCurveTo(208,267,211,290,218,310);
   x.bezierCurveTo(232,325,252,332,280,332);
   x.bezierCurveTo(308,332,328,325,342,310);
   x.bezierCurveTo(349,290,352,267,349,239);
   x.bezierCurveTo(347,218,353,198,360,179);
   x.bezierCurveTo(370,157,370,137,356,126);
   x.bezierCurveTo(340,115,322,111,302,111);
   x.quadraticCurveTo(280,126,258,111);x.closePath();
  },"#a86770","#f0c1a3",edge);
  x.restore();
  // سایهٔ آناتومیکی و خطوط ترقوه و قفسهٔ سینه
  x.save();x.strokeStyle="#713f5860";x.lineWidth=2;x.lineCap="round";
  x.beginPath();x.moveTo(280,145);x.quadraticCurveTo(250,132,218,143);x.moveTo(280,145);x.quadraticCurveTo(310,132,342,143);x.stroke();
  x.strokeStyle="#f7d7c055";x.lineWidth=1.4;
  for(let i=0;i<5;i++){const yy=164+i*13;x.beginPath();x.moveTo(220+i*1.5,yy);x.quadraticCurveTo(280,yy+18,340-i*1.5,yy);x.stroke()}
  x.beginPath();x.moveTo(280,145);x.lineTo(280,302);x.stroke();
  x.restore();
  // سر و چهره
  const head=x.createRadialGradient(267,54,8,280,62,48);head.addColorStop(0,"#f3c6a8");head.addColorStop(.75,"#d99c91");head.addColorStop(1,"#895765");
  x.fillStyle=head;x.strokeStyle=edge;x.lineWidth=2;x.beginPath();x.ellipse(280,61,31,39,0,0,Math.PI*2);x.fill();x.stroke();
  x.fillStyle="#d69a90";x.beginPath();x.ellipse(248,64,5,9,0,0,Math.PI*2);x.ellipse(312,64,5,9,0,0,Math.PI*2);x.fill();
  x.strokeStyle="#75495888";x.lineWidth=1.4;x.beginPath();x.moveTo(269,64);x.quadraticCurveTo(280,73,291,64);x.moveTo(272,82);x.quadraticCurveTo(280,87,288,82);x.stroke();
  // مغز
  organ(()=>{
   x.moveTo(258,43);x.bezierCurveTo(249,33,260,24,270,30);x.bezierCurveTo(278,22,286,29,287,32);x.bezierCurveTo(300,27,308,38,301,47);x.bezierCurveTo(308,56,297,65,289,60);x.bezierCurveTo(279,68,270,61,267,58);x.bezierCurveTo(256,60,250,51,258,43);x.closePath();
  },"#ad7187","#f2a9b4","#f9d4dd88");
  x.strokeStyle="#743f6488";x.lineWidth=1;x.beginPath();x.moveTo(270,34);x.quadraticCurveTo(263,43,272,48);x.moveTo(285,32);x.quadraticCurveTo(292,42,282,47);x.moveTo(267,54);x.quadraticCurveTo(278,49,288,57);x.stroke();
  // شش‌ها
  organ(()=>{
   x.moveTo(267,163);x.bezierCurveTo(248,153,230,168,229,192);x.bezierCurveTo(227,216,245,231,264,218);x.bezierCurveTo(271,204,272,179,267,163);x.closePath();
  },"#7f9daa","#c4d6d5","#d7ebea66");
  organ(()=>{
   x.moveTo(293,163);x.bezierCurveTo(312,153,330,168,331,192);x.bezierCurveTo(333,216,315,231,296,218);x.bezierCurveTo(289,204,288,179,293,163);x.closePath();
  },"#7f9daa","#c4d6d5","#d7ebea66");
  // قلب و آئورت
  organ(()=>{
   x.moveTo(280,183);x.bezierCurveTo(266,170,251,184,260,202);x.bezierCurveTo(267,214,279,221,282,224);x.bezierCurveTo(299,210,306,196,298,185);x.bezierCurveTo(292,177,284,179,280,183);x.closePath();
  },"#9d405b","#e9797c","#ffd0c088");
  x.strokeStyle="#f18b89";x.lineWidth=5;x.beginPath();x.moveTo(282,187);x.bezierCurveTo(295,173,291,162,286,155);x.moveTo(282,187);x.bezierCurveTo(270,170,271,164,276,159);x.stroke();
  // کبد و معده برای جهت‌یابی اندام‌های شکمی
  organ(()=>{
   x.moveTo(218,224);x.bezierCurveTo(232,210,255,211,270,221);x.bezierCurveTo(270,239,252,248,225,246);x.bezierCurveTo(214,242,210,233,218,224);x.closePath();
  },"#80505a","#b9776d","#e7a79766");
  organ(()=>{
   x.moveTo(300,218);x.bezierCurveTo(319,211,335,225,329,244);x.bezierCurveTo(324,258,308,258,299,246);x.bezierCurveTo(293,237,293,225,300,218);x.closePath();
  },"#a86c75","#e5a89d","#f3d0bd66");
  // کلیه‌ها
  organ(()=>{
   x.moveTo(239,250);x.bezierCurveTo(224,246,219,261,225,277);x.bezierCurveTo(230,290,244,290,251,277);x.bezierCurveTo(256,264,251,253,239,250);x.closePath();
  },"#78445b","#c36d78","#e9a3a266");
  organ(()=>{
   x.moveTo(321,250);x.bezierCurveTo(336,246,341,261,335,277);x.bezierCurveTo(330,290,316,290,309,277);x.bezierCurveTo(304,264,309,253,321,250);x.closePath();
  },"#78445b","#c36d78","#e9a3a266");
  // اندام‌های اصلی درون‌ریز
  // تیروئید پروانه‌ای در جلوی نای
  organ(()=>{
   x.moveTo(273,120);x.bezierCurveTo(263,111,252,117,253,130);x.bezierCurveTo(254,141,266,145,277,136);x.lineTo(280,137);x.lineTo(283,136);x.bezierCurveTo(294,145,306,141,307,130);x.bezierCurveTo(308,117,297,111,287,120);x.lineTo(280,127);x.closePath();
  },"#1d886f","#72e0b3","#c6ffddaa");
  x.strokeStyle="#d8ffe8";x.lineWidth=2;x.beginPath();x.moveTo(280,128);x.lineTo(280,155);x.stroke();
  // چهار پاراتیروئید کوچک در سطح پشتی تیروئید، با نشانهٔ آموزشی
  [[270,125],[290,125],[270,135],[290,135]].forEach(p=>{x.fillStyle="#f7c879";x.beginPath();x.arc(p[0],p[1],2.7,0,Math.PI*2);x.fill()});
  // تیموس در بخش بالایی قفسهٔ سینه
  organ(()=>{
   x.moveTo(280,166);x.bezierCurveTo(265,157,254,172,262,188);x.bezierCurveTo(268,199,277,204,280,206);x.bezierCurveTo(283,204,292,199,298,188);x.bezierCurveTo(306,172,295,157,280,166);x.closePath();
  },"#a64f79","#f3a2bf","#ffd1e1aa");
  // غدد فوق‌کلیه روی کلیه‌ها
  organ(()=>{
   x.moveTo(222,250);x.lineTo(239,237);x.lineTo(255,250);x.quadraticCurveTo(239,245,222,250);x.closePath();
  },"#a34b53","#ff9b75","#ffd0a066");
  organ(()=>{
   x.moveTo(305,250);x.lineTo(321,237);x.lineTo(338,250);x.quadraticCurveTo(321,245,305,250);x.closePath();
  },"#a34b53","#ff9b75","#ffd0a066");
  // لوزالمعده در پشت معده، کشیده و افقی
  organ(()=>{
   x.moveTo(247,263);x.bezierCurveTo(255,253,269,257,280,260);x.bezierCurveTo(294,257,309,254,316,264);x.bezierCurveTo(307,272,293,275,280,270);x.bezierCurveTo(265,276,252,273,247,263);x.closePath();
  },"#9b7ad4","#d8b5ef","#ead9ffbb");
  // غدد جنسی به‌صورت نماد آموزشی و بدون نمایش جزئیات اندام‌های تولیدمثلی
  organ(()=>{x.ellipse(265,350,10,14,-.15,0,Math.PI*2)},"#4c79b7","#91c9ff","#d5ebffaa");
  organ(()=>{x.ellipse(295,350,10,14,.15,0,Math.PI*2)},"#4c79b7","#91c9ff","#d5ebffaa");
  // نخاع و چند رگ ظریف برای پیوستگی دستگاه‌ها
  vessel([[280,98],[280,119],[280,155],[280,224],[280,304]],"#f18b8977",3);
  // نشانگرهای محل هر غده
  G.forEach((a,i)=>{
   const on=i===sel;
   if(on){
    x.save();x.strokeStyle=a.c;x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.arc(a.x,a.y,17+Math.sin(t*4)*2,0,Math.PI*2);x.stroke();x.setLineDash([]);
    x.fillStyle=a.c+"33";x.beginPath();x.arc(a.x,a.y,11,0,Math.PI*2);x.fill();x.restore();
   }
   x.fillStyle=a.c;x.beginPath();x.arc(a.x,a.y,on?5.5:3.2,0,Math.PI*2);x.fill();
  });
  // برچسب نمای بدن
  K.txt(x,"نمای جلویی بدن",280,421,{size:12,color:"#e8bca8",w:700});
 };
 const cell=()=>{
  const T=K.theme();
  // هاله و غشای یاخته
  const cg=x.createRadialGradient(830,220,12,830,220,90);cg.addColorStop(0,"#5ad6a31e");cg.addColorStop(1,"#5ad6a300");
  x.fillStyle=cg;x.beginPath();x.arc(830,220,92,0,Math.PI*2);x.fill();
  const mg=x.createRadialGradient(805,190,10,830,220,74);mg.addColorStop(0,"#8ee6c0");mg.addColorStop(.65,"#367f73");mg.addColorStop(1,"#173f49");
  x.fillStyle=mg;x.strokeStyle="#a7f4ce";x.lineWidth=4;x.beginPath();x.arc(830,220,69,0,Math.PI*2);x.fill();x.stroke();
  x.strokeStyle="#d0ffe1aa";x.lineWidth=1.5;x.beginPath();x.arc(830,220,60,0,Math.PI*2);x.stroke();
  const ng=x.createRadialGradient(842,235,2,842,235,25);ng.addColorStop(0,"#b8a1e8");ng.addColorStop(1,"#695b9e");
  x.fillStyle=ng;x.beginPath();x.ellipse(842,237,24,20,-.2,0,Math.PI*2);x.fill();
  x.fillStyle="#e2d7ff";x.beginPath();x.arc(846,234,5,0,Math.PI*2);x.fill();
  // گیرندهٔ غشایی با جایگاه اتصال هورمون
  x.strokeStyle="#f1ffe9";x.lineWidth=7;x.lineCap="round";x.lineJoin="round";x.beginPath();
  x.moveTo(765,186);x.lineTo(765,204);x.quadraticCurveTo(765,218,780,218);x.quadraticCurveTo(795,218,795,204);x.lineTo(795,186);x.stroke();
  x.strokeStyle="#74e6bc";x.lineWidth=3;x.beginPath();x.moveTo(765,218);x.lineTo(765,230);x.lineTo(795,230);x.lineTo(795,218);x.stroke();
  x.fillStyle="#fff4c8";x.beginPath();x.arc(780,183,6,0,Math.PI*2);x.fill();
  K.txt(x,"یاختهٔ هدف",830,126,{size:14,color:T.ink,w:700});
  K.txt(x,"گیرندهٔ سازگار",830,285,{size:12,color:"#8cebc1",w:700});
  K.txt(x,"اتصال هورمون به گیرنده",830,309,{size:11,color:T.mute});
  K.txt(x,"هستهٔ یاخته",844,267,{size:10,color:"#e4d9ff"});
 };
 loop(c,dt=>{
  if(playing)t+=Math.min(dt,.05);
  const T=K.theme(),q=G[sel];x.fillStyle=T.bg;x.fillRect(0,0,1000,440);
  const bg=x.createRadialGradient(280,210,20,280,210,310);bg.addColorStop(0,"#51384c30");bg.addColorStop(1,"#11182700");x.fillStyle=bg;x.fillRect(0,0,1000,440);
  x.strokeStyle=T.grid+"55";x.lineWidth=1;x.setLineDash([3,8]);x.beginPath();x.moveTo(470,28);x.lineTo(470,390);x.stroke();x.setLineDash([]);
  body();
  // مسیر رگ خونی از کنار بدن تا یاختهٔ هدف
  x.save();x.lineCap="round";x.lineJoin="round";
  x.strokeStyle="#7d334b88";x.lineWidth=13;x.beginPath();x.moveTo(410,180);x.bezierCurveTo(448,178,440,220,480,220);x.lineTo(752,220);x.stroke();
  x.strokeStyle="#ff899788";x.lineWidth=5;x.beginPath();x.moveTo(410,180);x.bezierCurveTo(448,178,440,220,480,220);x.lineTo(752,220);x.stroke();
  x.restore();
  x.fillStyle="#ff9d6e";x.beginPath();x.moveTo(744,212);x.lineTo(759,220);x.lineTo(744,228);x.fill();
  K.txt(x,"جریان خون",615,199,{size:12,color:"#ff9d6e",w:700});
  // یاختهٔ هدف و گیرندهٔ اختصاصی
  cell();
  // حرکت ذره‌های هورمون از غده به خون و سپس به گیرنده
  const route=[[q.x,q.y],[455,q.y],[480,220],[752,220]];
  for(let i=0;i<14;i++){
   const u=((i/14)+t*.17)%1,seg=u*3,j=Math.min(2,Math.floor(seg)),f=seg-j;
   const px=route[j][0]+(route[j+1][0]-route[j][0])*f,py=route[j][1]+(route[j+1][1]-route[j][1])*f;
   disc(x,px,py,4.2,q.c);
  }
  body();
  K.txt(x,"۱. غده در بدن",280,18,{size:12,color:T.mute});
  K.txt(x,"۲. انتقال با خون",615,384,{size:12,color:T.mute});
  K.txt(x,"۳. گیرنده در یاختهٔ هدف",830,384,{size:12,color:"#59d6a3",w:700});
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
