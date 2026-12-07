(()=>{
const {E,F,R,Bt,cv,loop,pt,g,L,en}=TIA;
const kep=(M,e)=>{let u=M;for(let i=0;i<9;i++)u-=(u-e*Math.sin(u)-M)/(1-e*Math.cos(u));return u};
E["2-0"]=h=>{h.innerHTML=`<div class="ctl">${F("v","سرعت (m/s)",40)}${F("a","زاویه (°)",45)}${F("y0","ارتفاع (m)",0)}${R("k","مقاومت هوا",0,100,25)}${Bt("go","پرتاب")}</div><div class="result" id="po"></div>`;
const W=1000,H=520,c=cv(h,W,H);let A,B,i,fig=null;fig=new TC.Figure(c,{panels:[]});
const sim=k=>{const a=g("a").value*Math.PI/180,v=+en(g("v").value)||0;let X=0,Y=+en(g("y0").value)||0,vx=v*Math.cos(a),vy=v*Math.sin(a),P=[[X,Y]],t=0;while((Y>=0||vy>0)&&t<2e4){const s=Math.hypot(vx,vy);vx-=k*s*vx*.01;vy-=(9.81+k*s*vy)*.01;X+=vx*.01;Y+=vy*.01;P.push([X,Y]);t++}return P};
const dec=P=>{const st=Math.max(1,Math.ceil(P.length/900)),o=[];for(let k=0;k<P.length;k+=st)o.push(k);if(o[o.length-1]!==P.length-1)o.push(P.length-1);return o};
const spec=()=>{const pal=TC.theme.pal,fm=u=>TC.fmtFull(+u.toPrecision(5)),dA=dec(A),dB=dec(B);
 const ap=P=>P.reduce((m,q,j)=>q[1]>P[m][1]?j:m,0),aA=ap(A),aB=ap(B),eA=A.length-1,eB=B.length-1;
 const trj=(P,d,col,lab,dash)=>({type:"line",data:d.map(k=>P[k]),color:col,label:lab,width:2.6,dash,tipFmt:v=>fm(v)+" m"});
 const tm=(P,d,col,lab,dash)=>({type:"line",data:d.map(k=>[k*.01,P[k][1]]),color:col,label:lab,width:2.6,dash,tipFmt:v=>fm(v)+" m"});
 return{panels:[
 {h:300,title:"مسیر پرتابه y(x)",subtitle:"مقایسهٔ حرکت در خلأ و با مقاومت هوا؛ فاصله‌ها بر حسب متر",x:{label:"مسافت افقی x (m)",short:"x",min:0},y:{label:"ارتفاع y (m)",zero:true},
  series:[trj(A,dA,pal[2],"خلأ (بدون مقاومت هوا)",[7,5]),trj(B,dB,pal[0],"با مقاومت هوا"),
   {type:"note",x:A[aA][0],y:A[aA][1],color:pal[2],text:"اوج: "+fm(A[aA][1])+" m",dx:10,dy:-12},{type:"note",x:A[eA][0],y:Math.max(0,A[eA][1]),color:pal[2],text:"برد: "+fm(A[eA][0])+" m",dx:-10,dy:-14},
   {type:"note",x:B[aB][0],y:B[aB][1],color:pal[0],text:"اوج: "+fm(B[aB][1])+" m",dx:-12,dy:20},{type:"note",x:B[eB][0],y:Math.max(0,B[eB][1]),color:pal[0],text:"برد: "+fm(B[eB][0])+" m",dx:-10,dy:16}]},
 {h:240,title:"ارتفاع بر حسب زمان y(t)",subtitle:"گام زمانی شبیه‌سازی ۰٫۰۱ ثانیه",x:{label:"زمان t (s)",short:"t",min:0},y:{label:"ارتفاع y (m)",zero:true},
  series:[tm(A,dA,pal[2],"خلأ (بدون مقاومت هوا)",[7,5]),tm(B,dB,pal[0],"با مقاومت هوا")]}]}};
fig.onOverlay=(cx,F)=>{if(!A||!F.panels[1]||F.panels[1].isCustom)return;const pal=TC.theme.pal,ia=Math.min(i,A.length-1),ib=Math.min(i,B.length-1);
 TC.live(cx,F.panels[0],A[ia][0],[[A[ia][0],A[ia][1],pal[2]],[B[ib][0],B[ib][1],pal[0]]],{line:false});
 TC.live(cx,F.panels[1],ia*.01,[[ia*.01,A[ia][1],pal[2]],[ib*.01,B[ib][1],pal[0]]],{line:true})};
const go=()=>{A=sim(0);B=sim(g("k").value/1e4);i=0;const m=P=>[P.at(-1)[0],Math.max(...P.map(q=>q[1])),P.length*.01];const a=m(A),b=m(B);g("po").innerHTML=`خلأ: برد ${L(+a[0].toFixed(1))} m · اوج ${a[1].toFixed(1)} m · پرواز ${a[2].toFixed(2)} s<br>با هوا: برد ${L(+b[0].toFixed(1))} m · اوج ${b[1].toFixed(1)} m · پرواز ${b[2].toFixed(2)} s`;fig.set(spec())};
g("go").onclick=go;g("k").oninput=go;go();
loop(c,()=>{i+=2;fig.sched();if(i>Math.max(A.length,B.length)+60)i=0})};
E["2-2"]=h=>{h.innerHTML=`<div class="ctl">${F("ra","نیم‌محور بزرگ (km)",8000)}${R("re","خروج از مرکز (٪)",0,90,30)}${R("rt","سرعت زمان",1,100,50)}</div><div class="result" id="ro"></div>`;
const W=1000,H=560,c=cv(h,W,H),x=c.getContext("2d"),MU=398600.4418,Re=6371;let M=0;
loop(c,dt=>{const a=Math.max(100,+en(g("ra").value)||8000),e=g("re").value/100,T=2*Math.PI*Math.sqrt(a**3/MU);M+=dt*10**(g("rt").value/20)*2*Math.PI/T;const s=Math.min(H/2-25,W/2-25)/(a*(1+e)),cx=W/2-a*e*s*0+0,cy=H/2;
const rp=a*(1-e);g("ro").innerHTML=`دوره: ${(T/60).toFixed(1)} دقیقه · تندی در حضیض: ${Math.sqrt(MU*(1+e)/rp).toFixed(2)} km/s · در اوج: ${Math.sqrt(MU*(1-e)/(a*(1+e))).toFixed(2)} km/s · ارتفاع حضیض: ${(rp-Re).toFixed(0)} km${rp<Re?" — <b>برخورد با زمین!</b>":""}`;
x.fillStyle="#050a14";x.fillRect(0,0,W,H);const ox=cx-a*e*s;x.strokeStyle="#a99aff55";x.beginPath();x.ellipse(ox,cy,a*s,a*Math.sqrt(1-e*e)*s,0,0,7);x.stroke();
x.fillStyle="#3f7fd9";x.shadowColor="#5ab0ff";x.shadowBlur=24;x.beginPath();x.arc(cx,cy,Math.max(3,Re*s),0,7);x.fill();x.shadowBlur=0;
const u=kep(M%(2*Math.PI),e),px=ox+a*Math.cos(u)*s,py=cy+a*Math.sqrt(1-e*e)*Math.sin(u)*s;x.strokeStyle="#f0bc7244";x.beginPath();x.moveTo(cx,cy);x.lineTo(px,py);x.stroke();x.fillStyle="#f0bc72";x.beginPath();x.arc(px,py,6,0,7);x.fill()})};
E["2-5"]=h=>{h.innerHTML=`<div class="ctl">${R("w1","بسامد چشمه ۱",2,20,8)}${R("w2","بسامد چشمه ۲",2,20,8)}${R("wd","فاصله چشمه‌ها",20,300,120)}</div><div class="result">دو چشمه موج: جاهای روشن تقویت و جاهای تیره خنثی‌سازی است؛ الگوی تداخل را ببین.</div>`;
const c=cv(h,1000,560),x=c.getContext("2d"),o=document.createElement("canvas");o.width=250;o.height=140;const ox=o.getContext("2d"),im=ox.createImageData(250,140);let t=0;x.imageSmoothingEnabled=true;
cv(h,10,10);const cw=[...h.querySelectorAll("canvas")].pop(),fg=new TC.Figure(cw,{panels:[]});let sg="";const XS=235;
const prof=(a,b,k1,k2)=>{const eq=Math.abs(k1-k2)<1e-9,Tw=eq?2*Math.PI/(30*k1):4,n=eq?32:96,P=[];for(let y=0;y<140;y++){const r1=Math.hypot(XS-a,y-70),r2=Math.hypot(XS-b,y-70);let m=0;for(let j=0;j<n;j++){const tt=Tw*j/n,v=(Math.sin(k1*(r1-30*tt))/Math.sqrt(r1+6)+Math.sin(k2*(r2-30*tt))/Math.sqrt(r2+6))*1.4;m+=v*v}P.push([y,m/n])}return P};
const wspec=(a,b,k1,k2)=>{const pal=TC.theme.pal,l1=2*Math.PI/k1,l2=2*Math.PI/k2,f=u=>TC.fmtFull(+u.toPrecision(4));
 return{panels:[{h:300,title:"شدت متوسط زمانی موج روی پرده",subtitle:"ستون پرده با خط‌چین روی تصویر نشان داده شده · طول موج چشمه اول "+f(l1)+" و چشمه دوم "+f(l2)+" واحد شبکه"+(Math.abs(k1-k2)<1e-9?" · قله‌ها جایی‌اند که اختلاف مسیر مضرب صحیحی از طول موج است":" · بسامدها متفاوت‌اند و الگوی ثابتی نمی‌سازند"),x:{label:"مکان روی پرده y (واحد شبکه)",short:"y",min:0,max:139,pad:false},y:{label:"شدت متوسط ⟨v²⟩ (واحد دلخواه)",zero:true},
  series:[{type:"line",data:prof(a,b,k1,k2),color:pal[0],label:"⟨v²⟩ در ستون پرده",fill:true,width:2.4,tipFmt:v=>TC.fmtFull(+v.toPrecision(4))}]}]}};
loop(c,dt=>{t+=dt;const d=g("wd").value/4,k1=g("w1").value*.012,k2=g("w2").value*.012,a=125-d/2,b=125+d/2;const s_=[d,k1,k2].join();if(s_!==sg){sg=s_;fg.set(wspec(a,b,k1,k2))}
for(let y=0;y<140;y++)for(let X=0;X<250;X++){const r1=Math.hypot(X-a,y-70),r2=Math.hypot(X-b,y-70),v=(Math.sin(k1*(r1-30*t))/Math.sqrt(r1+6)+Math.sin(k2*(r2-30*t))/Math.sqrt(r2+6))*1.4,i=(y*250+X)*4;im.data[i]=60+v*110;im.data[i+1]=70+v*70;im.data[i+2]=160+v*95;im.data[i+3]=255}
ox.putImageData(im,0,0);x.drawImage(o,0,0,1000,560);x.fillStyle="#f0bc72";[a,b].forEach(q=>{x.beginPath();x.arc(q*4,280,7,0,7);x.fill()});x.strokeStyle="#ffffffaa";x.lineWidth=1.5;x.setLineDash([7,6]);x.beginPath();x.moveTo(XS*4,0);x.lineTo(XS*4,560);x.stroke();x.setLineDash([])})};
E["1-8"]=h=>{h.innerHTML=`<div class="ctl">${R("kk","تعداد خوشه",2,6,3)}${Bt("kn","داده تازه")}${Bt("ks","یک گام","ghost")}</div><div class="result" id="ko">روی صفحه کلیک کن تا نقطه تازه اضافه شود.</div>`;
const W=1000,H=560,c=cv(h,W,H),x=c.getContext("2d"),col=["#a99aff","#59d6a3","#f0bc72","#f27d8d","#51d5e8","#c49aff"];let P,C,A=[],it=0,tm=0;
const init=()=>{const k=+g("kk").value;C=Array.from({length:k},()=>P[Math.random()*P.length|0].slice());A=[];it=0};
const gen=()=>{const cs=[[250,170],[700,190],[480,420],[820,440]];P=Array.from({length:240},(_,i)=>{const q=cs[i%4],r=()=>(Math.random()+Math.random()+Math.random()-1.5)*150;return[q[0]+r(),q[1]+r()]});init()};
const st=()=>{A=P.map(p=>{let b=0,m=1e18;C.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<m){m=d;b=i}});return b});C=C.map((q,i)=>{const m=P.filter((_,j)=>A[j]===i);return m.length?[m.reduce((s,p)=>s+p[0],0)/m.length,m.reduce((s,p)=>s+p[1],0)/m.length]:q});it++};
g("kn").onclick=gen;g("ks").onclick=st;g("kk").onchange=init;c.onpointerdown=e=>{P.push(pt(c,e))};gen();
loop(c,dt=>{tm+=dt;if(tm>.5){tm=0;st()}x.fillStyle="#091321";x.fillRect(0,0,W,H);P.forEach((p,i)=>{x.fillStyle=A[i]===undefined?"#6d7c98":col[A[i]];x.beginPath();x.arc(p[0],p[1],4,0,7);x.fill()});let J=0;C.forEach((q,i)=>{x.strokeStyle="#fff";x.lineWidth=3;x.fillStyle=col[i];x.beginPath();x.arc(q[0],q[1],11,0,7);x.fill();x.stroke()});P.forEach((p,i)=>{const q=C[A[i]];if(q)J+=(p[0]-q[0])**2+(p[1]-q[1])**2});g("ko").innerHTML=`تکرار ${it} · مجموع مربعات درون‌خوشه‌ای: ${L(Math.round(J))}<br><small>روی صفحه کلیک کن تا نقطه تازه اضافه شود.</small>`})};
E["1-4"]=h=>{h.innerHTML=`<div class="ctl">${R("qs","سرعت یادگیری",1,100,50)}${R("qe","اکتشاف ε (٪)",0,100,20)}${Bt("qr","شروع دوباره")}</div><div class="result" id="qo"></div>`;
const C=8,N=6,W=1000,H=560,c=cv(h,W,H),x=c.getContext("2d"),cs=Math.min(W/C,H/N),pits=[[3,1],[3,2],[5,3],[2,4],[6,1]],gl=[7,5],dx=[0,1,0,-1],dy=[-1,0,1,0],ix=(a,b)=>b*C+a;let Q,ag,ep,st;
const reset=()=>{Q=Array.from({length:C*N},()=>[0,0,0,0]);ag=[0,0];ep=0;st=0};
const sq=()=>{const s=ix(...ag),e=g("qe").value/100,mx=Math.max(...Q[s]),a=Math.random()<e?Math.random()*4|0:Q[s].indexOf(mx),nx=Math.min(C-1,Math.max(0,ag[0]+dx[a])),ny=Math.min(N-1,Math.max(0,ag[1]+dy[a]));let r=-.1,d=0;if(nx===gl[0]&&ny===gl[1]){r=10;d=1}else if(pits.some(p=>p[0]===nx&&p[1]===ny)){r=-10;d=1}
Q[s][a]+=.5*(r+(d?0:.9*Math.max(...Q[ix(nx,ny)]))-Q[s][a]);st++;if(d||st>150){ep++;st=0;ag=[0,0]}else ag=[nx,ny]};
g("qr").onclick=reset;reset();let ac=0;
loop(c,dt=>{ac+=dt*10**(g("qs").value/30);while(ac>=1){ac--;sq()}x.fillStyle="#091321";x.fillRect(0,0,W,H);const ox=(W-cs*C)/2,oy=(H-cs*N)/2;
for(let j=0;j<N;j++)for(let i=0;i<C;i++){const q=Q[ix(i,j)],m=Math.max(...q),pit=pits.some(p=>p[0]===i&&p[1]===j),go=i===gl[0]&&j===gl[1];x.fillStyle=pit?"#7a2f40":go?"#2f8a63":`rgba(100,120,255,${Math.max(.08,Math.min(.8,m/8))})`;x.fillRect(ox+i*cs+2,oy+j*cs+2,cs-4,cs-4);
if(!pit&&!go&&m!==0){const a=q.indexOf(m),cx=ox+i*cs+cs/2,cy=oy+j*cs+cs/2;x.fillStyle="#fff";x.beginPath();x.moveTo(cx+dx[a]*cs*.3,cy+dy[a]*cs*.3);x.lineTo(cx-dy[a]*cs*.14-dx[a]*cs*.1,cy+dx[a]*cs*.14-dy[a]*cs*.1);x.lineTo(cx+dy[a]*cs*.14-dx[a]*cs*.1,cy-dx[a]*cs*.14-dy[a]*cs*.1);x.fill()}}
x.fillStyle="#f0bc72";x.shadowColor="#f0bc72";x.shadowBlur=16;x.beginPath();x.arc(ox+ag[0]*cs+cs/2,oy+ag[1]*cs+cs/2,cs*.18,0,7);x.fill();x.shadowBlur=0;g("qo").innerHTML=`دوره‌های یادگیری: ${L(ep)} · فلش‌ها بهترین عمل کنونی‌اند؛ سبز مقصد و قرمز چاله است.`})};
E["5-5"]=h=>{h.innerHTML=`<div class="ctl">${R("rl","نرخ یادگیری",1,100,30)}${Bt("rn","داده تازه")}${Bt("rb","شروع دوباره","ghost")}</div><div class="result" id="ro"></div>`;
const c=cv(h,10,10),fgr=new TC.Figure(c,{panels:[]});let P,w,b,n;
const rs=()=>{w=0;b=0;n=0};const gen=()=>{P=Array.from({length:40},()=>{const X=Math.random()*10;return[X,2.2*X+3+(Math.random()-.5)*8]});rs()};
g("rn").onclick=gen;g("rb").onclick=rs;{let d0=null;c.addEventListener("pointerdown",e=>{d0=[e.clientX,e.clientY]});c.addEventListener("pointerup",e=>{if(!d0||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>5)return;d0=null;const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,p=fgr.panels[0];if(!p||px<p.L||px>p.L+p.w||py<p.T||py>p.T+p.h)return;P.push([p.invX(px),p.y0+(p.T+p.h-py)/p.h*(p.y1-p.y0)])})}gen();
loop(c,()=>{const lr=g("rl").value*3e-4,N=P.length;for(let i=0;i<5;i++){let gw=0,gb=0;P.forEach(p=>{const e=w*p[0]+b-p[1];gw+=2*e*p[0]/N;gb+=2*e/N});w-=lr*gw;b-=lr*gb;n++}
const mx=P.reduce((s,p)=>s+p[0],0)/N,my=P.reduce((s,p)=>s+p[1],0)/N,sw=P.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/P.reduce((s,p)=>s+(p[0]-mx)**2,0),sb=my-sw*mx,loss=P.reduce((s,p)=>s+(w*p[0]+b-p[1])**2,0)/N;
if(Number.isFinite(loss))fgr.set({panels:[{h:380,title:"رگرسیون خطی با گرادیان کاهشی",subtitle:"نقطه‌ها دادهٔ آزمایشی‌اند؛ خط نارنجی برازش کنونی و خط سبز جواب دقیق کمترین مربعات است",x:{label:"متغیر مستقل x",short:"x",min:0,max:10,pad:false},y:{label:"متغیر وابسته y",short:"y",min:0,max:37,pad:false},series:[{type:"scatter",data:P.map(q=>[q[0],q[1]]),color:"#a99aff",label:"داده‌ها"},{type:"line",data:[[0,sb],[10,sw*10+sb]],color:"#59d6a3",label:"جواب دقیق",width:2,dash:[6,4]},{type:"line",data:[[0,b],[10,w*10+b]],color:"#f0bc72",label:"برازش گرادیان کاهشی",width:3}]}]});
g("ro").innerHTML=Number.isFinite(loss)?`گام ${L(n)} · w=${w.toFixed(3)} · b=${b.toFixed(3)} · خطای MSE=${loss.toFixed(3)}<br>خط سبز: جواب دقیق (w=${sw.toFixed(3)}, b=${sb.toFixed(3)}) · روی صفحه کلیک کن تا نقطه تازه بیفزایی`:"نرخ یادگیری زیاد است و روش واگرا شد؛ مقدار را کم کن."})};
const om=window.openModule;window.openModule=function(l,m){om(l,m);if(!E[l+"-"+m]&&document.getElementById("run")){const t=document.querySelector(".tool");let T;t.addEventListener("input",()=>{clearTimeout(T);T=setTimeout(()=>{const r=document.getElementById("run");r&&r.click()},400)});document.getElementById("run").click()}};
})();
