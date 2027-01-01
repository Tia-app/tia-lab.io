(()=>{
const {E,g,loop,cv}=TIA,B=BIO,FA=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ───────── ۸-۱۱ اسکلت و استخوان ───────── */
E["8-11"]=h=>{
 const L=B.layout(h,"#e8dcc0");
 L.vis.innerHTML='<div class="btabs" id="t11"></div><div id="v11"></div>';const v=g("v11");
 const BN="url(#bg2)";
 const skel=()=>{
  const b=(id,d,x="")=>`<g class="hs" data-id="${id}" fill="${BN}" stroke="#8d7a55" stroke-width="1.5" ${x}>${d}</g>`;
  v.innerHTML=`<svg class="bsvg" id="ssv" viewBox="0 0 400 700"><defs><linearGradient id="bg2" x1="0" x2="1"><stop offset="0" stop-color="#d9caa4"/><stop offset=".5" stop-color="#f6edd3"/><stop offset="1" stop-color="#d9caa4"/></linearGradient></defs><g fill="url(#bg2)">
${b("skull",'<ellipse cx="200" cy="52" rx="36" ry="42"/><path d="M178 84h44v20q-22 10-44 0z"/>')}
${b("spine",'<rect x="192" y="110" width="16" height="200" rx="7"/>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<rect x="186" y="${116+i*16}" width="28" height="10" rx="4"/>`).join(""))}
${b("clav",'<path d="M200 128Q160 120 128 136L130 144Q160 132 200 140ZM200 128Q240 120 272 136L270 144Q240 132 200 140Z"/>')}
${b("ster",'<rect x="190" y="140" width="20" height="64" rx="8"/>')}
${b("ribs",[0,1,2,3,4,5].map(i=>`<path d="M190 ${150+i*14}Q150 ${150+i*14} ${142-i*0} ${170+i*14}M210 ${150+i*14}Q250 ${150+i*14} ${258} ${170+i*14}" fill="none" stroke="#8d7a55" stroke-width="5"/>`).join(""))}
${b("scap",'<path d="M126 140l30 6-6 50-28-30z"/><path d="M274 140l-30 6 6 50 28-30z"/>')}
${b("humerus",'<rect x="104" y="146" width="16" height="104" rx="8" transform="rotate(6 112 146)"/><rect x="280" y="146" width="16" height="104" rx="8" transform="rotate(-6 288 146)"/>')}
${b("radius",'<rect x="96" y="256" width="10" height="92" rx="5" transform="rotate(4 100 256)"/><rect x="294" y="256" width="10" height="92" rx="5" transform="rotate(-4 300 256)"/>')}
${b("ulna",'<rect x="110" y="254" width="9" height="94" rx="4" transform="rotate(4 114 254)"/><rect x="281" y="254" width="9" height="94" rx="4" transform="rotate(-4 286 254)"/>')}
${b("wrist",'<rect x="92" y="352" width="30" height="16" rx="6"/><rect x="278" y="352" width="30" height="16" rx="6"/>')}
${b("hand",[0,1,2,3,4].map(i=>`<rect x="${92+i*6}" y="${372+Math.abs(i-2)*3}" width="5" height="${36-Math.abs(i-2)*3}" rx="2.5"/><rect x="${278+i*6}" y="${372+Math.abs(i-2)*3}" width="5" height="${36-Math.abs(i-2)*3}" rx="2.5"/>`).join(""))}
${b("pelvis",'<path d="M160 304Q200 330 240 304L262 330Q254 372 214 374L200 360L186 374Q146 372 138 330Z"/>')}
${b("femur",'<rect x="160" y="366" width="20" height="140" rx="10" transform="rotate(2 170 366)"/><rect x="220" y="366" width="20" height="140" rx="10" transform="rotate(-2 230 366)"/>')}
${b("patella",'<ellipse cx="172" cy="512" rx="11" ry="13"/><ellipse cx="228" cy="512" rx="11" ry="13"/>')}
${b("tibia",'<rect x="164" y="526" width="15" height="118" rx="7"/><rect x="221" y="526" width="15" height="118" rx="7"/>')}
${b("fibula",'<rect x="181" y="528" width="8" height="116" rx="4"/><rect x="211" y="528" width="8" height="116" rx="4"/>')}
${b("foot",'<ellipse cx="170" cy="660" rx="22" ry="12"/><ellipse cx="230" cy="660" rx="22" ry="12"/>')}</g></svg>`;
  const I={skull:["جمجمه (استخوان‌های پهن)","استخوان‌های جمجمه از نمونه‌های استخوان پهن‌اند و از مغز محافظت می‌کنند؛ مفصل بین آن‌ها ثابت است."],spine:["ستون مهره‌ها (نامنظم)","مهره‌ها استخوان‌های نامنظم‌اند. نخاع درون کانال ستون مهره‌ها قرار دارد."],clav:["ترقوه","استخوان باریک و دراز بین جناغ سینه و شانه."],ster:["جناغ سینه","با دنده‌ها قفسهٔ سینه را می‌سازد و از قلب و شش‌ها محافظت می‌کند."],ribs:["دنده‌ها","مفصل بین دنده‌ها و ستون مهره‌ها حرکت محدودی دارد."],scap:["کتف (استخوان پهن)","استخوان پهن پشت شانه."],humerus:["بازو (استخوان دراز)","استخوان دراز بازو؛ مفصل شانه (گوی و کاسه) در جهت‌های مختلف می‌چرخد."],radius:["زند زبرین","یکی از دو استخوان ساعد."],ulna:["زند زیرین","استخوان دیگر ساعد؛ مفصل آرنج فقط در یک جهت حرکت می‌کند."],wrist:["مچ دست (کوتاه)","استخوان‌های کوتاه مکعبی یا کروی‌اند."],hand:["کف دست و انگشتان (دراز)","استخوان‌های کف دست و انگشتان جزو استخوان‌های دراز هستند."],pelvis:["نیم‌لگن (نامنظم)","استخوان‌های لگن جزو استخوان‌های نامنظم‌اند."],femur:["ران (دراز)","درازترین و محکم‌ترین استخوان بدن."],patella:["کشکک (کنجدی)","مهم‌ترین استخوان کنجدی بدن؛ در تاندون جلوی زانو و نزدیک مفصل قرار دارد."],tibia:["درشت‌نی","استخوان اصلی ساق پا."],fibula:["نازک‌نی","استخوان باریک ساق پا."],foot:["مچ پا، کف پا و انگشتان","مچ پا استخوان‌های کوتاه دارد."]};
  B.svgHS(g("ssv"),k=>L.set(I[k][0],`<p>${I[k][1]}</p>`,"به مجموعهٔ استخوان‌ها، غضروف‌ها و اتصالات آن‌ها در بدن استخوان‌بندی یا اسکلت می‌گویند. استخوان‌ها از اندام‌های مهم محافظت می‌کنند، به بدن شکل می‌دهند، به حرکت کمک می‌کنند، مواد معدنی ذخیره می‌کنند و یاخته‌های خونی می‌سازند.","#e8dcc0"))("femur");
 };
 const types=()=>{
  const T=[["دراز","ران، بازو، کف دست و انگشتان","تنهٔ تقریباً استوانه‌ای و دو سر پهن و کروی (اپی‌فیز)؛ وسط: دیافیز","<svg width='44' height='44' viewBox='0 0 44 44' fill='#e8dcc0'><rect x='15' y='3' width='14' height='38' rx='5'/></svg>"],["کوتاه","مچ دست و پا","شکل مکعبی یا کروی","<svg width='44' height='44' viewBox='0 0 44 44' fill='#e8dcc0'><rect x='9' y='9' width='26' height='26' rx='5'/></svg>"],["پهن","جمجمه، کتف","سطح وسیع و صاف، معمولاً بشقابی","<svg width='44' height='44' viewBox='0 0 44 44' fill='#e8dcc0'><rect x='3' y='16' width='38' height='12' rx='5'/></svg>"],["نامنظم","مهره‌ها، لگن","شکل بسیار متفاوت و در هیچ گروه دیگر نمی‌گنجند","<svg width='44' height='44' viewBox='0 0 44 44' fill='#e8dcc0'><polygon points='22,3 38,14 34,36 14,40 5,22'/></svg>"],["کنجدی","کشکک","بسیار کوچک و گرد، در تاندون نزدیک مفصل","<svg width='44' height='44' viewBox='0 0 44 44' fill='#e8dcc0'><circle cx='22' cy='22' r='9'/></svg>"]];
  v.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">'+T.map((t,i)=>`<div class="bcard hsT" data-i="${i}" style="cursor:pointer;text-align:center"><div style="font-size:36px;color:#e8dcc0">${t[3]}</div><b>${t[0]}</b><p style="font-size:12px;margin:6px 0 0">${t[1]}</p></div>`).join("")+'</div><div class="bcard" style="margin-top:12px"><b>بازی: این استخوان کدام نوع است؟</b><div id="tg" style="margin-top:8px"></div></div>';
  v.onclick=e=>{const d=e.target.closest(".hsT");if(d)L.set("استخوان "+T[+d.dataset.i][0],`<p>${T[+d.dataset.i][2]}</p><p><b>مثال:</b> ${T[+d.dataset.i][1]}</p>`,"استخوان‌های بدن انسان بر حسب شکل دسته‌بندی می‌شوند.","#e8dcc0")};
  const Q=[["کف دست",0],["مچ پا",1],["کتف",2],["مهره",3],["کشکک",4],["ران",0],["لگن",3],["جمجمه",2],["بازو",0],["انگشتان",0]];let n=0,ok=0;
  const nx=()=>{const q=Q[Math.floor(Math.random()*Q.length)];g("tg").innerHTML=`<p style="font-size:16px">«${q[0]}» جزو کدام گروه است؟</p><div class="btabs">${T.map((t,i)=>`<button data-i="${i}">${t[0]}</button>`).join("")}</div><div class="bnote">درست: ${FA(ok)} از ${FA(n)}</div>`;g("tg").querySelectorAll("button").forEach(b=>b.onclick=()=>{n++;if(+b.dataset.i===q[1]){ok++;b.classList.add("on")}else b.style.borderColor="#ff6b81";setTimeout(nx,700)})};nx();
  L.set("پنج نوع استخوان","<p>روی هر نوع کلیک کن و بعد بازی را انجام بده. پاسخ پرسش ۳ پایان فصل: استخوان‌های کف دست و انگشتان ← دراز؛ کتف ← پهن؛ لگن ← نامنظم.</p>","","#e8dcc0");
 };
 const bone=()=>{
  v.innerHTML=`<div class="btabs" id="bt2"></div><svg class="bsvg" id="bsv" viewBox="0 0 700 330"><g class="hs" data-id="epi"><path d="M60 100Q40 165 60 230L130 230Q115 165 130 100Z" fill="#efe4c8"/><path d="M570 100Q590 165 570 230L640 230Q655 165 640 100Z" fill="#efe4c8"/></g><g class="hs" data-id="cart"><path d="M52 98Q40 90 60 82L130 82Q150 90 132 98ZM568 98Q550 90 570 82L640 82Q660 90 648 98Z" fill="#7ad0e6"/></g><g class="hs" data-id="comp"><rect x="130" y="102" width="440" height="126" fill="#d9caa4" stroke="#8d7a55" stroke-width="3"/></g><g class="hs" data-id="spon"><path d="M62 112h60v110h-60zM578 112h60v110h-60z" fill="#e9dcb8"/>${Array.from({length:50},(_,i)=>`<path d="M${68+(i*7)%50} ${118+(i*13)%94}l9 6" stroke="#b8a578" stroke-width="2"/><path d="M${584+(i*7)%50} ${118+(i*13)%94}l9 6" stroke="#b8a578" stroke-width="2"/>`).join("")}</g><g class="hs" data-id="mar"><rect x="160" y="136" width="380" height="58" rx="26" fill="#c24444"/></g><g class="hs" data-id="per"><rect x="130" y="98" width="440" height="6" fill="#f2c0a0"/><rect x="130" y="226" width="440" height="6" fill="#f2c0a0"/></g><g class="hs" data-id="vess"><path d="M300 98V140M300 190v40" stroke="#4d8cff" stroke-width="4"/><path d="M320 98V140M320 190v40" stroke="#ff4d5a" stroke-width="3"/></g><path id="bend" d="" fill="none"/><text x="350" y="62" text-anchor="middle" fill="#9fb0cf" font-size="13">استخوان دراز (برش طولی): دیافیز در وسط و اپی‌فیز در دو سر</text></svg><div class="bctl" id="exb" style="display:none"><span class="bnote">آزمایش: سه استخوان مرغ مشابه</span><button class="bbtn" data-s="0">سالم</button><button class="bbtn" data-s="1">چند روز در سرکه</button><button class="bbtn" data-s="2">روی شعله سوزانده شد</button><label>نیرو <input type="range" id="exf" min="0" max="100" value="0"></label></div><canvas id="exc" width="900" height="200" style="display:none;width:100%;background:#050a15;border-radius:12px"></canvas>`;
  const I={epi:["اپی‌فیز","بخش پهن و کروی انتهای استخوان دراز."],cart:["غضروف","نرم و انعطاف‌پذیر است و از اصطکاک استخوان‌ها در مفاصل جلوگیری می‌کند. بیشتر استخوان‌ها ابتدا غضروفی‌اند و در هنگام رشد با جذب کلسیم و فسفر سخت می‌شوند."],comp:["بافت متراکم","استخوان را محکم و مقاوم می‌کند. در دور هاورس منظم است."],spon:["بافت اسفنجی (حفره‌دار)","در دو سر استخوان‌های دراز و بخش میانی استخوان‌های کوتاه و پهن دیده می‌شود؛ مغز استخوان آن را پر می‌کند."],mar:["مغز استخوان","مغز قرمز محل ساخت انواع یاخته‌های خونی است؛ سرشار از یاخته‌های بنیادی و آهن. مغز زرد سرشار از چربی است. در سرطان خون پیوند مغز استخوان یاخته‌های جدید خونی می‌سازد."],per:["پوشش روی استخوان (ضریح)","بافت پیوندی که رگ‌های خونی فراوان دارد و تغذیهٔ استخوان را تأمین می‌کند و در رشد قطری نقش دارد."],vess:["رگ‌های خونی","مواد غذایی و اکسیژن را به استخوان می‌رسانند."]};
  const sel=B.svgHS(g("bsv"),k=>L.set(I[k][0],`<p>${I[k][1]}</p>`,"استخوان استحکام و مقاومت زیادی دارد و در مادهٔ زمینهٔ آن کلسیم و فسفر فراوان است. بافت استخوانی به دو صورت متراکم و اسفنجی دیده می‌شود.","#e8dcc0"));
  const x=g("exc").getContext("2d");let S=0;
  const draw=()=>{const f=+g("exf").value/100;x.clearRect(0,0,900,200);x.fillStyle="#555";x.fillRect(60,70,30,110);x.fillRect(810,70,30,110);const bendMax=S===1?1:S===2?.12:.18;let br=S===2&&f>.55;x.strokeStyle=S===1?"#e8f0ff":S===2?"#5b5445":"#efe4c8";x.lineWidth=26;x.lineCap="round";x.beginPath();
   if(!br){const sag=f*(S===1?90:S===0?24:8);x.moveTo(90,70);x.quadraticCurveTo(450,70+sag*2,810,70)}else{x.moveTo(90,70);x.lineTo(430,70+30);x.moveTo(450,102);x.lineTo(810,70)}x.stroke();
   x.fillStyle="#9fb0cf";x.font="13px Vazirmatn";x.textAlign="center";x.fillText(S===0?"سالم: محکم و کمی انعطاف‌پذیر":S===1?"در سرکه: املاح معدنی حل شده؛ نرم و خمیده":br?"سوخته: شکسته شد!":"سوخته: مواد آلی از بین رفته؛ شکننده",450,170)};
  g("exb").onclick=e=>{const b=e.target.closest("button");if(b){S=+b.dataset.s;g("exf").value=0;draw();L.set(["استخوان سالم","استخوان در سرکه","استخوان سوخته"][S],["<p>هم مواد آلی (انعطاف) و هم مواد معدنی (استحکام) دارد، پس هم محکم است و هم کمی خم می‌شود.</p>","<p>سرکه (اسید) مواد معدنی مثل کلسیم را در خود حل می‌کند و از استخوان خارج می‌شود؛ در نتیجه استخوان نرم می‌شود و راحت خم می‌شود (پاسخ ۲).</p>","<p>با سوزاندن، مواد آلی استخوان می‌سوزد و فقط املاح معدنی می‌ماند؛ استخوان سخت اما بسیار شکننده می‌شود و با ضربه خرد می‌شود (پاسخ ۳).</p>"][S],"استحکام بیشتر: استخوان سالم؛ نرم‌تر: استخوان در سرکه؛ شکننده‌تر: استخوان سوخته.","#e8dcc0")}};g("exf").oninput=draw;draw();
  B.tabs(g("bt2"),["ساختار","آزمایش استخوان مرغ"],i=>{const ex=i===1;g("bsv").style.display=ex?"none":"";g("exb").style.display=ex?"":"none";g("exc").style.display=ex?"":"none";if(ex)g("exb").querySelector("button").click();else sel("mar")});
 };
 const grow=()=>{
  v.innerHTML='<div class="bctl"><label>سن <input type="range" id="gag" min="0" max="25" value="8"></label><span class="result" id="gas" style="margin:0;padding:6px 12px"></span></div><canvas id="gcv" width="1000" height="420" style="width:100%;border-radius:16px;background:#050a15;border:1px solid var(--line)"></canvas>';
  const x=g("gcv").getContext("2d"),draw=()=>{const a=+g("gag").value,closed=a>=17,len=a<=17?Math.pow(a/17,.7)*270+80:350,th=closed?0:Math.max(2,18*(1-a/17)+3);x.clearRect(0,0,1000,420);const y0=380-len;
   x.fillStyle="#efe4c8";x.fillRect(180,y0,50,len-30);const ep=(yy)=>{x.fillStyle="#efe4c8";x.beginPath();x.ellipse(205,yy,48,26,0,0,7);x.fill()};ep(y0-4);ep(y0+len-26);
   if(!closed){x.fillStyle="#ff8fb3";x.fillRect(162,y0+30,86,th);x.fillRect(162,y0+len-82,86,th)}else{x.strokeStyle="#9a8b66";x.setLineDash([4,3]);x.strokeRect(162,y0+30,86,3);x.setLineDash([])}
   x.fillStyle="#9fb0cf";x.font="13px Vazirmatn";x.textAlign="right";x.fillText(closed?"صفحهٔ رشد بسته شده (کاملاً استخوانی)":"صفحهٔ رشد (غضروفی، در حال تکثیر یاخته)",640,y0+50);x.fillText("طول نسبی استخوان: "+FA(Math.round(len/350*100))+"٪",640,y0+len/2);
   x.strokeStyle="#59d6a3";x.lineWidth=3;x.beginPath();for(let k=0;k<=25;k++){const l=k<=17?Math.pow(k/17,.7)*100:100,px=700+k*11,py=380-l*2.5;k?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.fillStyle="#ffd166";x.beginPath();x.arc(700+a*11,380-(a<=17?Math.pow(a/17,.7)*100:100)*2.5,6,0,7);x.fill();x.fillStyle="#9fb0cf";x.textAlign="center";x.fillText("منحنی رشد (مدل مفهومی) ← سن",830,405);
   g("gas").textContent=closed?"رشد طولی تمام شده":"در حال رشد طولی"};g("gag").oninput=draw;draw();
  L.set("رشد طولی استخوان و قد","<p>رشد طولی استخوان‌ها از دوران جنینی آغاز می‌شود و تا پایان دورهٔ بلوغ ادامه دارد. در هر انتهای استخوان‌های بلند یک <b>صفحهٔ رشد</b> هست که در سنین رشد از غضروف است. تکثیر یاخته‌های آن مقدمات افزایش طول را فراهم می‌کند و غضروف با جذب مواد معدنی به استخوان تبدیل می‌شود.</p><p>در پایان بلوغ صفحه‌های رشد کاملاً استخوانی می‌شوند و فعالیتشان متوقف می‌شود (بسته‌شدن صفحهٔ رشد). پزشک با عکس اشعهٔ ایکس مچ دست وضعیت صفحهٔ رشد و سن استخوانی را می‌سنجد.</p><p>در فعالیت صفحهٔ رشد این عوامل نقش دارند: <b>ژنتیک، هورمون‌ها (به‌ویژه هورمون رشد)، عوامل محیطی و تغذیه</b>.</p><p><b>پرسش ۴:</b> شکستگی در کودکان و نوجوانان خطرناک‌تر است چون ممکن است صفحهٔ رشد آسیب ببیند و بسته شود و به مغز قرمز استخوان هم آسیب برسد.</p>","سنی که صفحه‌ها بسته می‌شوند در افراد مختلف فرق دارد؛ نمودار فقط یک مدل ساده است.","#e8dcc0");
 };
 B.tabs(g("t11"),["اسکلت انسان","انواع استخوان","ساختار و آزمایش","رشد قد"],i=>[skel,types,bone,grow][i]());
};

/* ───────── ۸-۱۲ مفصل و ماهیچه ───────── */
E["8-12"]=h=>{
 const L=B.layout(h,"#ff7a5c");
 L.vis.innerHTML='<div class="btabs" id="t12"></div><div id="v12"></div>';const v=g("v12");
 const arm=()=>{
  v.innerHTML='<div class="bnote">مدل تازهٔ بازو: در نمای آناتومی، حجم و مسیر ماهیچه‌ها دیده می‌شود؛ در نمای بیرونی، فرم طبیعی دست و پوست را ببین. زاویهٔ آرنج را تغییر بده تا شکل هر دو نما همراه حرکت عوض شود.</div><canvas id="ac" width="1000" height="620" style="width:100%;border-radius:18px;background:radial-gradient(120% 100% at 45% 25%,#26354a,#0a111c 72%);border:1px solid var(--line)" aria-label="مدل آناتومیکی بازو با حرکت طبیعی آرنج، ماهیچه‌های دوسر و سه‌سر"></canvas><div class="bctl"><label>زاویهٔ خم‌شدن آرنج <input type="range" id="aan" min="0" max="140" value="15"></label><button class="bbtn on" id="aar">نمای آناتومی</button><button class="bbtn" id="aao">نمای بیرونی</button><button class="bbtn" id="aau">حرکت خودکار</button></div><div class="bstat"><div><b id="abi">—</b><small>ماهیچهٔ دوسر بازو</small></div><div><b id="atr">—</b><small>ماهیچهٔ سه‌سر بازو</small></div><div><b id="ael">—</b><small>زاویهٔ آرنج</small></div></div><div class="bnote" id="armnote" aria-live="polite"></div>';
  const canvas=g("ac"),x=canvas.getContext("2d");let auto=false,t=0,anatomy=true;
  const pal={
   bg:"#0a111c",bone:["#c9b99a","#f3e4c4","#8e8068"],
   biceps:["#7a2028","#cf514d","#f18a72"],triceps:["#542b36","#a94349","#db7669"],
   deltoid:["#6e2632","#b9474b","#e57b6c"],skin:["#9b5f4c","#d99b77","#f0c19b","#78483d"],
   tendon:["#b9aa91","#eee1c6","#8d806d"],vein:"#8d4d49",ink:"#f0e7d9",muted:"#aab8c8"
  };
  const path=(pts,fill,stroke=null,lw=1)=>{
   x.beginPath();x.moveTo(pts[0][0],pts[0][1]);
   for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);
   x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}
  };
  const limb=(a,b,wa,wb,colors,shadow=true)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
   const gr=x.createLinearGradient(a[0]-nx*wa,a[1]-ny*wa,a[0]+nx*wa,a[1]+ny*wa);
   gr.addColorStop(0,colors[2]);gr.addColorStop(.22,colors[0]);gr.addColorStop(.5,colors[1]);gr.addColorStop(.82,colors[0]);gr.addColorStop(1,colors[2]);
   x.beginPath();x.moveTo(a[0]+nx*wa,a[1]+ny*wa);
   x.bezierCurveTo(a[0]+dx*.25+nx*wa*1.06,a[1]+dy*.25+ny*wa*1.06,b[0]-dx*.12+nx*wb,b[1]-dy*.12+ny*wb,b[0]+nx*wb,b[1]+ny*wb);
   x.quadraticCurveTo(b[0]+dx*.04,b[1]+dy*.04,b[0]-nx*wb,b[1]-ny*wb);
   x.bezierCurveTo(b[0]-dx*.12-nx*wb,b[1]-dy*.12-ny*wb,a[0]+dx*.25-nx*wa*1.06,a[1]+dy*.25-ny*wa*1.06,a[0]-nx*wa,a[1]-ny*wa);
   x.closePath();if(shadow){x.save();x.shadowColor="#0009";x.shadowBlur=18;x.shadowOffsetX=8;x.shadowOffsetY=10;x.fillStyle=gr;x.fill();x.restore()}else{x.fillStyle=gr;x.fill()}
   return{nx,ny,len};
  };
  const muscle=(a,b,w,colors,side=1,bulk=1)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=(-dy/len)*side,ny=(dx/len)*side;
   const belly=Math.min(len*.25,w*1.55)*bulk,wa=w*.42,tip=w*.28;
   const gr=x.createLinearGradient(a[0]-nx*w,a[1]-ny*w,a[0]+nx*w,a[1]+ny*w);
   gr.addColorStop(0,colors[0]);gr.addColorStop(.35,colors[1]);gr.addColorStop(.52,colors[2]);gr.addColorStop(.72,colors[1]);gr.addColorStop(1,colors[0]);
   x.beginPath();x.moveTo(a[0]+nx*tip,a[1]+ny*tip);
   x.bezierCurveTo(a[0]+dx*.2+nx*(w*.9),a[1]+dy*.2+ny*(w*.9),a[0]+dx*.37+nx*belly,a[1]+dy*.37+ny*belly,a[0]+dx*.58+nx*belly*.84,a[1]+dy*.58+ny*belly*.84);
   x.bezierCurveTo(a[0]+dx*.82+nx*(w*.75),a[1]+dy*.82+ny*(w*.75),b[0]-dx*.08+nx*tip,b[1]-dy*.08+ny*tip,b[0],b[1]);
   x.bezierCurveTo(b[0]-dx*.08-nx*tip,b[1]-dy*.08-ny*tip,a[0]+dx*.82-nx*(w*.75),a[1]+dy*.82-ny*(w*.75),a[0]+dx*.58-nx*belly*.84,a[1]+dy*.58-ny*belly*.84);
   x.bezierCurveTo(a[0]+dx*.37-nx*belly,a[1]+dy*.37-ny*belly,a[0]+dx*.2-nx*(w*.9),a[1]+dy*.2-ny*(w*.9),a[0]-nx*tip,a[1]-ny*tip);
   x.closePath();x.save();x.shadowColor="#0009";x.shadowBlur=12;x.shadowOffsetY=5;x.fillStyle=gr;x.fill();x.restore();
   x.strokeStyle="#f7b2a044";x.lineWidth=1.2;x.stroke();
   // ظریف‌کاری الیاف در راستای طول ماهیچه
   for(let j=-2;j<=2;j++){
    const off=j*w*.13;x.beginPath();
    x.moveTo(a[0]+dx*.2+nx*off,a[1]+dy*.2+ny*off);
    x.quadraticCurveTo(a[0]+dx*.49+nx*(off+side*belly*.24),a[1]+dy*.49+ny*(off+side*belly*.24),a[0]+dx*.8+nx*off*.65,a[1]+dy*.8+ny*off*.65);
    x.strokeStyle=j===0?"#ffd0b044":"#3c121c44";x.lineWidth=j===0?2:1;x.stroke();
   }
   x.strokeStyle="#ffd5bd55";x.lineWidth=2;x.beginPath();x.moveTo(a[0]+nx*tip*.3,a[1]+ny*tip*.3);x.quadraticCurveTo(a[0]+dx*.35+nx*belly*.6,a[1]+dy*.35+ny*belly*.6,a[0]+dx*.63+nx*belly*.45,a[1]+dy*.63+ny*belly*.45);x.stroke();
  };
  const tendon=(a,b,w=8)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
   const gr=x.createLinearGradient(a[0]-nx*w,a[1]-ny*w,a[0]+nx*w,a[1]+ny*w);
   gr.addColorStop(0,pal.tendon[2]);gr.addColorStop(.45,pal.tendon[1]);gr.addColorStop(1,pal.tendon[0]);
   x.strokeStyle=gr;x.lineWidth=w;x.lineCap="round";x.beginPath();x.moveTo(...a);x.quadraticCurveTo(a[0]+dx*.6+nx*w*.2,a[1]+dy*.6+ny*w*.2,...b);x.stroke();
   x.strokeStyle="#fff0d477";x.lineWidth=1.5;x.beginPath();x.moveTo(a[0]-nx*w*.25,a[1]-ny*w*.25);x.lineTo(b[0]-nx*w*.25,b[1]-ny*w*.25);x.stroke();
  };
  const bone=(a,b,w=13)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
   const gr=x.createLinearGradient(a[0]-nx*w,a[1]-ny*w,a[0]+nx*w,a[1]+ny*w);
   gr.addColorStop(0,"#706b62");gr.addColorStop(.25,pal.bone[0]);gr.addColorStop(.55,pal.bone[1]);gr.addColorStop(.8,pal.bone[0]);gr.addColorStop(1,"#716b61");
   x.lineCap="round";x.strokeStyle=gr;x.lineWidth=w*2;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();
   x.strokeStyle="#fff0d588";x.lineWidth=2;x.beginPath();x.moveTo(a[0]-nx*w*.35,a[1]-ny*w*.35);x.lineTo(b[0]-nx*w*.35,b[1]-ny*w*.35);x.stroke();
  };
  const joint=(p,r)=>{
   const gr=x.createRadialGradient(p[0]-r*.3,p[1]-r*.4,2,p[0],p[1],r);
   gr.addColorStop(0,"#f2dfbd");gr.addColorStop(.65,"#c5ae8a");gr.addColorStop(1,"#746550");
   x.fillStyle=gr;x.beginPath();x.arc(p[0],p[1],r,0,Math.PI*2);x.fill();x.strokeStyle="#f3e2c077";x.lineWidth=2;x.stroke();
  };
  const label=(text,from,to,color)=>{
   x.save();x.strokeStyle=color;x.fillStyle=pal.ink;x.lineWidth=1.5;x.beginPath();x.moveTo(...from);x.lineTo(...to);x.lineTo(to[0]+(to[0]<from[0]?-18:18),to[1]);x.stroke();
   x.beginPath();x.arc(from[0],from[1],3,0,Math.PI*2);x.fillStyle=color;x.fill();
   x.font="600 17px Vazirmatn";x.textAlign=to[0]<from[0]?"right":"left";x.fillStyle=pal.ink;x.fillText(text,to[0]+(to[0]<from[0]?-24:24),to[1]+6);x.restore();
  };
  const drawHand=(wrist,dir,skin)=>{
   const nx=-dir[1],ny=dir[0],base=[wrist[0]+dir[0]*12,wrist[1]+dir[1]*12],end=[wrist[0]+dir[0]*62,wrist[1]+dir[1]*62];
   const gr=x.createLinearGradient(base[0]-nx*24,base[1]-ny*24,base[0]+nx*24,base[1]+ny*24);
   gr.addColorStop(0,skin[2]);gr.addColorStop(.34,skin[1]);gr.addColorStop(.72,skin[0]);gr.addColorStop(1,skin[3]);
   x.beginPath();x.moveTo(base[0]+nx*20,base[1]+ny*20);
   x.quadraticCurveTo(end[0]+nx*21,end[1]+ny*21,end[0]+nx*8,end[1]+ny*8);
   x.quadraticCurveTo(end[0]+dir[0]*11,end[1]+dir[1]*11,end[0]-nx*9,end[1]-ny*9);
   x.quadraticCurveTo(base[0]-nx*22+dir[0]*38,base[1]-ny*22+dir[1]*38,base[0]-nx*20,base[1]-ny*20);
   x.closePath();x.fillStyle=gr;x.fill();x.strokeStyle="#f4c5a577";x.lineWidth=2;x.stroke();
   // شست
   x.beginPath();x.moveTo(base[0]-nx*17,base[1]-ny*17);
   x.quadraticCurveTo(base[0]-nx*39+dir[0]*14,base[1]-ny*39+dir[1]*14,base[0]-nx*34+dir[0]*37,base[1]-ny*34+dir[1]*37);
   x.quadraticCurveTo(base[0]-nx*26+dir[0]*48,base[1]-ny*26+dir[1]*48,base[0]-nx*15+dir[0]*46,base[1]-ny*15+dir[1]*46);
   x.strokeStyle=skin[1];x.lineWidth=17;x.lineCap="round";x.stroke();
   x.strokeStyle="#ffd4b477";x.lineWidth=2;x.beginPath();x.moveTo(base[0]+nx*5,base[1]+ny*5);x.quadraticCurveTo(end[0],end[1],end[0]+nx*4,end[1]+ny*4);x.stroke();
  };
  const drawOuter=(S,El,F,flex)=>{
   // شانه، بازو و ساعد با حجم و سایهٔ پیوسته
   limb(S,El,67,43,pal.skin);
   const shoulder=x.createRadialGradient(S[0]-20,S[1]-18,4,S[0],S[1],74);
   shoulder.addColorStop(0,pal.skin[2]);shoulder.addColorStop(.5,pal.skin[1]);shoulder.addColorStop(1,pal.skin[3]);
   x.fillStyle=shoulder;x.beginPath();x.ellipse(S[0]-3,S[1]+18,71,76,-.25,0,Math.PI*2);x.fill();
   limb(El,F,43,29,pal.skin);
   joint(El,34);
   drawHand(F,[(F[0]-El[0])/Math.hypot(F[0]-El[0],F[1]-El[1]),(F[1]-El[1])/Math.hypot(F[0]-El[0],F[1]-El[1])],pal.skin);
   // شیارهای طبیعی کنار آرنج و مچ
   const dx=F[0]-El[0],dy=F[1]-El[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
   x.strokeStyle="#633d3755";x.lineWidth=3;x.beginPath();x.moveTo(El[0]+nx*28,El[1]+ny*28);x.quadraticCurveTo(El[0]+dx*.12+nx*35,El[1]+dy*.12+ny*35,El[0]+dx*.23+nx*28,El[1]+dy*.23+ny*28);x.stroke();
   x.strokeStyle="#f8d1b088";x.lineWidth=2;x.beginPath();x.moveTo(F[0]-nx*22,F[1]-ny*22);x.quadraticCurveTo(F[0]-dx*.08-nx*25,F[1]-dy*.08-ny*25,F[0]-dx*.17-nx*19,F[1]-dy*.17-ny*19);x.stroke();
   x.fillStyle="#e8c3a4";x.font="600 18px Vazirmatn";x.textAlign="center";x.fillText("نمای بیرونی بازو",760,95);
   x.fillStyle=pal.muted;x.font="14px Vazirmatn";x.fillText("فرم پیوستهٔ شانه، بازو، آرنج و ساعد",760,124);
   label("شانه",S, [650,190],"#eab58e");label("آرنج",El,[620,360],"#eab58e");
  };
  const drawAnatomy=(S,El,F,dir,flex)=>{
   const bStart=[S[0]-12,S[1]+34],tStart=[S[0]+40,S[1]+50];
   const bEnd=[El[0]-dir[0]*16-20,El[1]-dir[1]*16+5],tEnd=[El[0]+dir[0]*7+22,El[1]+dir[1]*7];
   // استخوان‌های زیرین، سر استخوان و مفصل
   bone([S[0]+5,S[1]+48],[El[0],El[1]-4],13);
   bone([El[0]-10,El[1]+12],[F[0]-dir[0]*25,F[1]-dir[1]*25],9);
   bone([El[0]+12,El[1]+17],[F[0]+dir[1]*18,F[1]-dir[0]*18],7);
   // سر شانه و عضلهٔ دلتوئید
   const dg=x.createLinearGradient(S[0]-65,S[1]-20,S[0]+55,S[1]+95);
   dg.addColorStop(0,pal.deltoid[0]);dg.addColorStop(.48,pal.deltoid[1]);dg.addColorStop(1,pal.deltoid[2]);
   x.beginPath();x.moveTo(S[0]-56,S[1]+5);x.bezierCurveTo(S[0]-58,S[1]-44,S[0]+22,S[1]-48,S[0]+63,S[1]+10);x.bezierCurveTo(S[0]+66,S[1]+55,S[0]+31,S[1]+85,S[0]+8,S[1]+100);x.bezierCurveTo(S[0]-8,S[1]+65,S[0]-34,S[1]+37,S[0]-56,S[1]+5);x.closePath();x.fillStyle=dg;x.fill();
   x.strokeStyle="#f2a08a66";x.lineWidth=2;x.stroke();
   for(let i=0;i<5;i++){x.beginPath();x.moveTo(S[0]-38+i*16,S[1]+2);x.quadraticCurveTo(S[0]-15+i*10,S[1]+45,S[0]+8+i*6,S[1]+87);x.strokeStyle="#421a2b55";x.lineWidth=2;x.stroke()}
   // ماهیچهٔ دوسر در جلوی بازو و ماهیچهٔ سه‌سر در پشت آن
   const bBulk=1+flex*.2,tBulk=1+(1-flex)*.12;
   muscle(bStart,bEnd,31+flex*12,pal.biceps,-1,bBulk);
   muscle(tStart,tEnd,34+(1-flex)*5,pal.triceps,1,tBulk);
   // ماهیچهٔ بازویی در لایهٔ عمقی
   muscle([S[0]+3,S[1]+104],[El[0]-dir[0]*6,El[1]-dir[1]*8],20,pal.deltoid,-1,.9);
   // زردپی دوسر به استخوان زند زبرین و زردپی سه‌سر به زائدهٔ آرنج
   tendon(bEnd,[El[0]-dir[0]*18+dir[1]*18,El[1]-dir[1]*18-dir[0]*18],7);
   tendon(tEnd,[El[0]+dir[1]*20,El[1]-dir[0]*20],8);
   // گروه ماهیچه‌های ساعد روی استخوان‌ها
   const wristMid=[F[0]-dir[0]*13,F[1]-dir[1]*13];
   muscle([El[0]-dir[1]*18,El[1]+dir[0]*18],wristMid,25,pal.deltoid,-1,.95);
   muscle([El[0]+dir[1]*19,El[1]-dir[0]*19],[F[0]+dir[1]*8,F[1]-dir[0]*8],21,pal.biceps,1,.9);
   tendon([F[0]-dir[1]*13,F[1]+dir[0]*13],[F[0]+dir[1]*6,F[1]-dir[0]*6],5);
   joint(El,34);joint(S,39);
   // لبهٔ فاشیا و مرزبندی دو گروه عضلانی
   x.strokeStyle="#f4c2aa66";x.lineWidth=2;x.beginPath();x.moveTo(S[0]-60,S[1]+65);x.quadraticCurveTo(S[0]-5,S[1]+145,El[0]-46,El[1]-25);x.stroke();
   x.fillStyle=pal.ink;x.font="600 18px Vazirmatn";x.textAlign="center";x.fillText("نمای آناتومی",760,95);
   x.fillStyle=pal.muted;x.font="14px Vazirmatn";x.fillText("ماهیچه‌ها، زردپی‌ها و استخوان‌ها",760,124);
   label("دوسر بازویی",[(bStart[0]+bEnd[0])*.5-30,(bStart[1]+bEnd[1])*.5],[690,220],"#f18a72");
   label("سه‌سر بازویی",[(tStart[0]+tEnd[0])*.5+30,(tStart[1]+tEnd[1])*.5],[690,305],"#db7669");
   label("زردپی",bEnd,[655,390],"#e4d4b4");
   label("استخوان بازو",[(S[0]+El[0])*.5+8,(S[1]+El[1])*.5],[690,455],"#d6c7a8");
   label("ساعد",wristMid,[690,520],"#aab8c8");
  };
  const draw=()=>{
   if(auto){t+=.018;g("aan").value=Math.round(70+70*Math.sin(t))}
   const degrees=+g("aan").value,flex=clamp(degrees/140,0,1),theta=degrees*Math.PI/180;
   x.clearRect(0,0,1000,620);
   // خطوط راهنمای کم‌رنگ پشت مدل
   x.save();x.strokeStyle="#ffffff0a";x.lineWidth=1;
   for(let y=55;y<600;y+=55){x.beginPath();x.moveTo(35,y);x.lineTo(965,y);x.stroke()}
   x.restore();
   const S=[365,105],El=[430,350],dir=[-Math.sin(theta),Math.cos(theta)],F=[El[0]+dir[0]*190,El[1]+dir[1]*190];
   x.save();
   if(anatomy)drawAnatomy(S,El,F,dir,flex);else drawOuter(S,El,F,flex);
   x.restore();
   const bState=flex>.55?"منقبض و کوتاه‌تر":flex<.45?"شل‌تر و کشیده‌تر":"در حال تغییر";
   const tState=flex<.45?"منقبض و کوتاه‌تر":flex>.55?"شل‌تر و کشیده‌تر":"در حال تغییر";
   g("abi").textContent=bState;g("atr").textContent=tState;g("ael").textContent=degrees+"°";
   g("armnote").textContent=flex>.55?"خم‌شدن آرنج: دوسر بازویی فعال‌تر و کوتاه‌تر می‌شود؛ سه‌سر بازویی در سمت مقابل کشیده‌تر می‌شود.":flex<.45?"صاف‌شدن آرنج: سه‌سر بازویی فعال‌تر می‌شود و دوسر بازویی کشیده‌تر است.":"در میانهٔ حرکت، طول و برجستگی ظاهری هر دو گروه عضلانی به‌تدریج تغییر می‌کند.";
  };
  g("aar").onclick=()=>{anatomy=true;g("aar").classList.add("on");g("aao").classList.remove("on");draw()};
  g("aao").onclick=()=>{anatomy=false;g("aao").classList.add("on");g("aar").classList.remove("on");draw()};
  g("aau").onclick=e=>{auto=!auto;e.target.classList.toggle("on",auto);e.target.textContent=auto?"توقف حرکت خودکار":"حرکت خودکار"};
  g("aan").oninput=()=>{if(auto){auto=false;g("aau").classList.remove("on");g("aau").textContent="حرکت خودکار"}draw()};
  draw();loop(canvas,draw);
  L.set("دوسر و سه‌سر؛ ماهیچه‌های متقابل","<p>ماهیچهٔ دوسر بازویی در جلوی بازو و ماهیچهٔ سه‌سر بازویی در پشت آن قرار دارد. هنگام خم‌کردن آرنج، دوسر بازویی منقبض می‌شود و سه‌سر بازویی در سمت مقابل کشیده‌تر می‌شود.</p><p>برای صاف‌کردن آرنج، سه‌سر بازویی منقبض می‌شود و دوسر بازویی کشیده‌تر می‌شود. استخوان ساعد در مفصل آرنج می‌چرخد و زردپی‌ها نیروی ماهیچه را به استخوان منتقل می‌کنند.</p>","نمای آناتومی آموزشی و ساده‌شده است؛ شکل و رنگ‌ها برای نمایش لایه‌های ماهیچه‌ای طراحی شده‌اند و مقیاس واقعی بدن نیستند.","#ff7a5c");
 };
 const joint=()=>{
  v.innerHTML='<div class="btabs" id="jt"></div><canvas id="jc" width="900" height="420" style="width:100%;border-radius:16px;background:radial-gradient(120% 90% at 50% 20%,#14203a,#050914);border:1px solid var(--line);touch-action:none"></canvas><div class="bctl"><label id="jl">زاویه <input type="range" id="jan" min="-100" max="100" value="0"></label></div><div class="bnote" id="jnote"></div>';
  const x=g("jc").getContext("2d");let k=0,mx=0.3,my=.2;const JT=[["گوی و کاسه (شانه/لگن)","در همهٔ جهت‌ها می‌چرخد؛ ماوس را روی صفحه حرکت بده."],["لولایی (آرنج/زانو)","فقط در یک جهت حرکت می‌کند؛ نوار را بکش."],["محدود (دنده‌ها و مهره‌ها)","حرکت بسیار کمی دارد."],["ثابت (استخوان‌های جمجمه)","هیچ حرکتی ندارد."]];
  g("jc").onpointermove=e=>{const r=g("jc").getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*2;my=((e.clientY-r.top)/r.height-.5)*2};
  loop(g("jc"),dt=>{x.clearRect(0,0,900,420);const a=+g("jan").value/100;let ang=0,ax=0;
   x.lineCap="round";const bone=(c)=>{x.strokeStyle="#efe4c8";x.lineWidth=36;x.beginPath();x.moveTo(450,210);x.lineTo(450+Math.cos(c)*210,210+Math.sin(c)*210);x.stroke()};
   if(k===0){x.fillStyle="#d9caa4";x.beginPath();x.arc(450,150,26,0,7);x.fill();x.strokeStyle="#7ad0e6";x.lineWidth=6;x.beginPath();x.arc(450,150,34,2.2,.9+Math.PI*.0,true);x.stroke();x.strokeStyle="#efe4c8";x.lineWidth=40;x.beginPath();x.moveTo(450,150);x.lineTo(450+mx*190,150+(my+1)*95);x.stroke();x.fillStyle="#efe4c8";x.beginPath();x.arc(450,150,30,0,7);x.fill();g("jl").style.display="none"}
   else if(k===1){g("jl").style.display="";x.strokeStyle="#efe4c8";x.lineWidth=36;x.beginPath();x.moveTo(450,40);x.lineTo(450,210);x.stroke();const t=a*1.2+.9;x.beginPath();x.moveTo(450,210);x.lineTo(450+Math.cos(Math.max(0.08,Math.min(2.5,t)))*190*-1*-1,210+Math.sin(Math.max(.08,Math.min(2.5,t)))*190);x.stroke();x.fillStyle="#7ad0e6";x.beginPath();x.arc(450,210,22,0,7);x.fill();}
   else if(k===2){g("jl").style.display="";x.strokeStyle="#efe4c8";x.lineWidth=36;x.beginPath();x.moveTo(450,60);x.lineTo(450,330);x.stroke();for(let i=0;i<2;i++){const s=i?-1:1,t=a*.08;x.beginPath();x.moveTo(450,150+i*30);x.quadraticCurveTo(450+s*160,150+i*30-60+t*200,450+s*230,260+i*30+t*40);x.lineWidth=18;x.stroke()}}
   else{g("jl").style.display="none";x.fillStyle="#efe4c8";x.beginPath();x.moveTo(250,250);x.quadraticCurveTo(250,90,450,90);x.quadraticCurveTo(650,90,650,250);x.lineTo(250,250);x.fill();x.strokeStyle="#8d7a55";x.lineWidth=3;x.beginPath();x.moveTo(450,90);x.lineTo(450,250);x.moveTo(330,120);x.lineTo(345,250);x.stroke()}
  });
  B.tabs(g("jt"),JT.map(j=>j[0]),i=>{k=i;g("jnote").textContent=JT[i][1];L.set(JT[i][0],"<p>محل اتصال استخوان‌ها به هم <b>مفصل</b> نام دارد. مفصل‌ها انواع متفاوتی دارند: بعضی در جهت‌های مختلف می‌چرخند، بعضی فقط در یک جهت، بعضی حرکت محدود دارند و بعضی کاملاً ثابت‌اند.</p><p>بافت پیوندی محکمی که استخوان‌ها را در مفصل‌های متحرک به هم وصل می‌کند <b>رباط</b> نام دارد. غضروف نرم و قابل انعطاف است و مانع اصطکاک استخوان‌ها در مفاصل می‌شود.</p>","هنگام دررفتگی استخوان از محل مفصل خارج می‌شود؛ در پیچ‌خوردگی مفصل در خلاف جهت خود حرکت کرده است؛ در آرتروز غضروف یا سر استخوان در محل مفصل تخریب شده است.","#ff7a5c")});
 };
 const types=()=>{
  v.innerHTML='<div class="btabs" id="mtt"></div><canvas id="mc" width="900" height="300" style="width:100%;border-radius:16px;background:#fbe9e7;border:1px solid var(--line)"></canvas><table class="bt2" id="mtb"></table>';
  const x=g("mc").getContext("2d"),R=B.rnd(5);
  const M=[["ماهیچهٔ اسکلتی","ارادی","قرمز","اکثر ماهیچه‌های متصل به استخوان","استوانه‌ای، دراز، مخطط (خطوط تیره و روشن)، هسته‌های زیاد"],["ماهیچهٔ صاف","غیرارادی","سفید-صورتی","دیوارهٔ دستگاه گوارش، تنفس، رگ‌ها و مردمک چشم","دوکی‌شکل، بدون خطوط تیره و روشن، یک هسته"],["ماهیچهٔ قلبی","غیرارادی","قرمز","قلب","استوانه‌ای اما منشعب، دارای خطوط تیره و روشن، یک یا دو هسته"]];
  const paint=i=>{x.clearRect(0,0,900,300);x.fillStyle=["#fbd5cf","#f7d0e0","#fbc0c0"][i];x.fillRect(0,0,900,300);
   if(i===0)for(let r=0;r<5;r++){const y=20+r*56;x.fillStyle="#e68a82";x.fillRect(20,y,860,44);x.strokeStyle="#b84a44";for(let q=0;q<86;q++){x.beginPath();x.moveTo(20+q*10,y+4);x.lineTo(20+q*10,y+40);x.stroke()}for(let q=0;q<6;q++){x.fillStyle="#5b2a6e";x.beginPath();x.ellipse(60+R()*780,y+6,9,4,0,0,7);x.fill()}}
   else if(i===1)for(let q=0;q<24;q++){const px=40+R()*820,py=30+R()*240,a=(R()-.5)*1.2;x.save();x.translate(px,py);x.rotate(a);x.fillStyle="#e9a1be";x.beginPath();x.moveTo(-70,0);x.quadraticCurveTo(0,-18,70,0);x.quadraticCurveTo(0,18,-70,0);x.fill();x.fillStyle="#7a2f6e";x.beginPath();x.ellipse(0,0,14,5,0,0,7);x.fill();x.restore()}
   else for(let r=0;r<4;r++)for(let c=0;c<7;c++){const px=40+c*120+(r%2)*40,py=30+r*70;x.fillStyle="#e07a7a";x.beginPath();x.roundRect?x.roundRect(px,py,110,38,10):x.rect(px,py,110,38);x.fill();x.strokeStyle="#b84a44";for(let q=0;q<10;q++){x.beginPath();x.moveTo(px+8+q*10,py+3);x.lineTo(px+8+q*10,py+35);x.stroke()}x.fillStyle="#5b2a6e";x.beginPath();x.ellipse(px+55,py+19,8,5,0,0,7);x.fill();x.strokeStyle="#ffe0e0";x.lineWidth=4;x.beginPath();x.moveTo(px+110,py+19);x.lineTo(px+130,py+19+((c+r)%2?-20:20));x.stroke();x.lineWidth=1}};
  B.tabs(g("mtt"),M.map(m=>m[0]),i=>{paint(i);g("mtb").innerHTML=`<tr><th>نوع</th><th>عمل</th><th>رنگ</th><th>محل</th><th>ظاهر</th></tr><tr>${M[i].map(c=>`<td>${c}</td>`).join("")}</tr>`;
   L.set(M[i][0],`<p>${["حرکات ارادی بدن را که می‌توانیم کنترل کنیم ماهیچه‌های اسکلتی (مخطط) انجام می‌دهند. یاخته‌های آن دراز و نازک‌اند؛ بافت پیوندی آن‌ها را به هم متصل می‌کند و دسته‌های بزرگ‌تر می‌سازد. این بافت بین رشته‌ها و روی ماهیچه تا دو سر ادامه می‌یابد و <b>زردپی (تاندون)</b> را می‌سازد.","حرکات دستگاه گوارش و باز و بسته شدن مردمک را ماهیچه‌های صاف انجام می‌دهند؛ غیرارادی‌اند.","تپش قلب توسط ماهیچه‌های قلبی انجام می‌شود؛ غیرارادی و همیشه فعال است."][i]}</p>`,"جدول مقایسهٔ انواع ماهیچه‌ها (فعالیت کتاب) در پایین کامل شده است.","#ff7a5c")});
 };
 const train=()=>{
  v.innerHTML='<div class="bctl"><label>مدت تمرین (هفته) <input type="range" id="trw" min="0" max="16" value="0"></label><label>تعداد روز در هفته <input type="range" id="trd" min="1" max="6" value="3"></label></div><div class="canvaswrap"><canvas id="trc"></canvas></div><table class="bt2"><tr><th>نوع حرکت</th><th>شدت</th><th>مدت</th><th>تأثیر بر قدرت و حجم</th></tr><tr><td>راه رفتن معمولی در خانه</td><td>↓</td><td>↓</td><td>↓</td></tr><tr><td>بازی فوتبال</td><td>↑</td><td>↑</td><td>↑</td></tr></table>';
  const fgT=new TC.Figure(g("trc"),{panels:[]}),dr=()=>{const w=+g("trw").value,d=+g("trd").value;
   const str=k=>d<3?k*.015:Math.min(1,k/10*(d/3)*.8),vol=k=>d<3||k<7?0:Math.min(1,(k-7)/16*(d/3));
   const ds=[],dv=[];for(let k=0;k<=16;k++){ds.push([k,str(k)*100]);dv.push([k,vol(k)*100])}
   fgT.set({panels:[{h:300,title:"تغییر قدرت و حجم ماهیچه با تمرین (مدل ساده)",subtitle:"قدرت با تمرین دست‌کم سه روز در هفته افزایش می‌یابد و حجم پس از چند هفته ادامهٔ تمرین",x:{label:"مدت تمرین (هفته)",short:"t",min:0,max:16,pad:false},y:{label:"افزایش نسبی (٪ از بیشینهٔ مدل)",min:0,max:100,pad:false},series:[{type:"line",data:ds,color:"#59d6a3",label:"قدرت",width:2.6},{type:"line",data:dv,color:"#ff9a4d",label:"حجم",width:2.6},{type:"scatter",data:[[w,str(w)*100]],color:"#ffffff",label:"هفتهٔ انتخاب‌شده"}]}]})};g("trw").oninput=g("trd").oninput=dr;dr();
  L.set("رشد و قدرت ماهیچه‌ها","<p>ماهیچه‌های ما در طول روز و در کارهای روزمره (نشست و برخاست، راه رفتن عادی) منقبض و منبسط می‌شوند، اما این‌ها ورزش محسوب نمی‌شوند و قدرت ماهیچه را تغییر نمی‌دهند.</p><p>مطالعات نشان می‌دهد انجام حرکات ورزشی و انقباضی دست‌کم <b>سه روز در هفته</b> و حدود <b>۶ تا ۸ هفته</b> باعث افزایش قدرت ماهیچه می‌شود؛ در صورت ادامه، حجم ماهیچه هم زیاد می‌شود.</p>","هشدار: برخی داروها و مواد پروتئینی در باشگاه‌ها برای افزایش حجم ماهیچه داده می‌شوند و عوارض بسیار زیادی از جمله اختلال در سوخت‌وساز بدن، نقص عملکرد کبد و حتی ناباروری دارند؛ از آن‌ها دوری کن. (نمودار یک مدل ساده است.)","#ff7a5c");
 };
 B.tabs(g("t12"),["دوسر و سه‌سر","مفصل‌ها","انواع ماهیچه","تمرین و قدرت"],i=>[arm,joint,types,train][i]());
};

/* ───────── ۸-۱۳ خلاصه و آزمون ───────── */
E["8-13"]=h=>{
 const L=B.layout(h,"#ffd166");
 L.vis.innerHTML='<div class="btabs" id="t13"></div><div id="v13"></div>';const v=g("v13");
 const sum=()=>{v.innerHTML=[["فصل ۴؛ تنظیم عصبی","دستگاه عصبی: مرکزی (مغز و نخاع) و محیطی (اعصاب) ← فعالیت ارادی، غیرارادی و بازتابی ← مغز: مخ (۴ لوب)، مخچه (تعادل)، ساقه (مغز میانی، پل، بصل‌النخاع) ← نخاع ← نورون: جسم یاخته‌ای، دارینه، آسه، میلین ← پیام عصبی و پتانسیل عمل ← سیناپس و ناقل ← حافظه، تغییرپذیری ← بیماری‌ها و اعتیاد"],["فصل ۵؛ حس و حرکت","گیرنده‌ها: محرک ← گیرنده ← پیام ← مغز ← چشم (شبکیه: مخروطی و استوانه‌ای) ← گوش (حلزون، مژه‌دار) ← بینی و زبان (گیرنده‌های شیمیایی) ← پوست ← اسکلت (استخوان و غضروف) ← انواع استخوان ← مفصل و رباط ← ماهیچه (اسکلتی، صاف، قلبی) ← زردپی ← جفت‌های متقابل ← رشد قد (صفحهٔ رشد)"]].map(s=>`<details class="bcard" open style="margin-bottom:10px"><summary style="font-weight:800;cursor:pointer">${s[0]}</summary><p style="margin-top:10px">${s[1]}</p></details>`).join("");L.set("خلاصهٔ دو فصل","<p>این خلاصه مسیر یادگیری دو فصل است. برای هر بخش به ماژول مربوط برو و با آن بازی کن.</p>","","#ffd166")};
 const Q=[["مرکز واپایش فعالیت‌های ارادی و غیرارادی بدن کدام است؟",["اعصاب محیطی","مغز و نخاع","ماهیچه‌ها","پوست"],1,"بخش مرکزی دستگاه عصبی از مغز و نخاع تشکیل شده است."],["کدام فعالیت بازتابی است؟",["برداشتن مداد","نوشتن","کشیدن دست از کتری داغ","خواندن کتاب"],2,"بازتاب‌ها سریع و بدون اراده‌اند."],["تعادل بدن را کدام بخش حفظ می‌کند؟",["مخچه","نخاع","بصل‌النخاع","مخ"],0,"مخچه با بررسی پیام‌های چشم، گوش و پوست به ماهیچه‌ها پیام می‌فرستد."],["گرهٔ حیات کجاست؟",["مخچه","بصل‌النخاع","لوب پیشانی","نخاع"],1,"مرکز کنترل تنفس، ضربان قلب و فشار خون."],["دارینه پیام را …",["از جسم یاخته‌ای بیرون می‌برد","به جسم یاخته‌ای می‌آورد","به ماهیچه می‌رساند","نابود می‌کند"],1,"آسه پیام را بیرون می‌برد."],["پتانسیل آرامش یاختهٔ عصبی تقریباً …",["+۳۰ mV","صفر","−۷۰ mV","+۷۰ mV"],2,"درون یاخته منفی‌تر از بیرون است."],["کدام یون در پتانسیل عمل ابتدا وارد یاخته می‌شود؟",["Na⁺","K⁺","Cl⁻","Ca²⁺"],0,"کانال‌های سدیمی باز می‌شوند."],["ناقل عصبی در کجا آزاد می‌شود؟",["دارینه","جسم یاخته‌ای","فضای سیناپسی","نخاع"],2,"از وزیکول‌های انتهای آسه."],["مغز آسیب‌دیده …",["یاخته جدید زیاد می‌سازد","با تغییر ارتباط نورون‌ها نسبی ترمیم می‌شود","هرگز تغییر نمی‌کند","همیشه کاملاً خوب می‌شود"],1,"نورون‌ها تکثیر نمی‌شوند ولی تغییرپذیرند."],["اعتیاد …",["یک بیماری مزمن سیستم عصبی است","جرم نیست و درمان ندارد","فقط ارادی است","بی‌خطر است"],0,"فرد معتاد بیمار است؛ بهتر است هرگز شروع نشود."],["گیرندهٔ رنگ در شبکیه …",["استوانه‌ای","مخروطی","مژه‌دار","مکانیکی"],1,"سه نوع مخروطی: قرمز، سبز، آبی."],["گیرنده‌های صوتی در کدام بخش‌اند؟",["پردهٔ صماخ","حلزونی","لالهٔ گوش","شیپور استاش"],1,"یاخته‌های مژه‌دار بخش حلزونی."],["مرکز حس بینایی کجاست؟",["پیشانی","گیجگاهی","پس‌سری","آهیانه"],2,"قشر پس‌سری."],["چرا مزهٔ غذای بسیار داغ حس نمی‌شود؟",["چون بزاق نیست","گیرنده‌ها در دمای خیلی بالا/پایین کارایی ندارند","غذا حل نمی‌شود","بینی بسته است"],1,"طبق کتاب غذای خیلی داغ یا سرد مزه‌اش حس نمی‌شود."],["کشکک کدام نوع استخوان است؟",["دراز","کوتاه","پهن","کنجدی"],3,"استخوان کنجدی کوچک در تاندون نزدیک مفصل."],["مفصل آرنج …",["در همه جهت می‌چرخد","فقط در یک جهت حرکت می‌کند","ثابت است","حرکت ندارد"],1,"مفصل لولایی."],["رباط چیست؟",["بافت پیوندی که استخوان‌ها را در مفصل به هم وصل می‌کند","طناب ماهیچه به استخوان","نوعی ماهیچه","غضروف مفصل"],0,"زردپی ماهیچه را به استخوان وصل می‌کند."],["استخوان در سرکه …",["محکم‌تر می‌شود","نرم می‌شود","شکننده می‌شود","تغییری نمی‌کند"],1,"املاح معدنی حل می‌شود."],["کدام ماهیچه ارادی است؟",["قلبی","صاف","اسکلتی","همه"],2,"اسکلتی (مخطط)."],["صفحهٔ رشد در پایان بلوغ …",["غضروفی‌تر می‌شود","کاملاً استخوانی و بسته می‌شود","نازک می‌شود","تبدیل به رباط می‌شود"],1,"رشد طولی متوقف می‌شود."]];
 const quiz=()=>{v.innerHTML='<div id="qz"></div>';B.quiz(g("qz"),Q);L.set("آزمون","<p>۲۰ پرسش از هر دو فصل. پاسخ هر پرسش بلافاصله توضیح داده می‌شود.</p>","پرسش‌های «خود را بیازمایید» پایان فصل در بخش‌های مربوط (حس‌ها، استخوان، حافظه) جواب داده شده‌اند.","#ffd166")};
 B.tabs(g("t13"),["خلاصهٔ فصل‌ها","آزمون ۲۰ پرسشی"],i=>i?quiz():sum());
};
})();
