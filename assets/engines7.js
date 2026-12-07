(()=>{
const {E,F,R,Bt,cv,loop,pt,g,L,en}=TIA,N=id=>Number(en(g(id).value)),TP=2*Math.PI;
E["2-4"]=h=>{
h.innerHTML=`<div class="ctl">${Bt("tr","RC")}${Bt("tl","RL","ghost")}${F("v","ولتاژ منبع (V)",10)}${F("r","R (Ω)",1000)}${F("x","C (µF) یا L (mH)",100)}</div><div class="result" id="tro"></div>`;
const W=1000,H=520,c=cv(h,W,H);let rl=false,t=0,tau=.1,sig="",fig=null;
h.insertAdjacentHTML("beforeend",'<div class="bstat" style="display:flex;gap:12px;align-items:center;margin-top:10px"><div style="flex:1"><div style="font-size:12px;color:var(--muted);margin-bottom:6px" id="chl"></div><div class="bar"><i id="chb"></i></div></div></div>');
const chb=g("chb"),chl=g("chl");
["tr","tl"].forEach(k=>g(k).onclick=()=>{rl=k==="tl";g("tr").className="btn "+(rl?"ghost":"primary");g("tl").className="btn "+(rl?"primary":"ghost")});
const x5_=1-Math.exp(-5);const fx=u=>u<5?1-Math.exp(-u):x5_*Math.exp(-(u-5));
const A=u=>fx(u),B=u=>u<5?Math.exp(-u):-x5_*Math.exp(-(u-5));
const spec=(V,Rr,X)=>{const P=TC.theme.pal,ms=tau*1e3,I0=V/Rr*1e3,k1=rl?I0:V,k2=rl?V:I0,fmt=TC.fmtFull;
 const mk=(f,k,title,yl,lab,col,i0)=>({h:250,title,subtitle:i0?"زمان بر حسب میلی‌ثانیه؛ هر τ = "+fmt(+ms.toPrecision(4))+" ms":"",x:{label:"زمان t (ms)",short:"t",min:0,max:10*ms,pad:false},y:{label:yl,zero:true},
  series:[{type:"vline",x:5*ms,color:P[4],text:"قطع کلید (۵τ)",dash:[5,5]},{type:"vline",x:ms,color:P[2],text:"τ",dash:[3,5]},{type:"line",fn:u=>f(u/ms)*k,a:0,b:10*ms,n:400,color:col,label:lab,width:2.8,tipFmt:v=>fmt(+v.toPrecision(5))+" "+yl.split("(")[1].replace(")","")},
   {type:"note",x:ms,y:f(1)*k,color:col,text:"t = τ: "+fmt(+(f(1)*k).toPrecision(4))+" "+yl.split("(")[1].replace(")",""),dx:14,dy:rl&&f===B?-16:18}]});
 return{panels:[mk(A,k1,rl?"جریان سلف i(t) هنگام وصل و قطع":"ولتاژ خازن v(t) هنگام شارژ و دشارژ",rl?"جریان i (mA)":"ولتاژ v (V)",rl?"جریان سلف i(t)":"ولتاژ خازن v(t)",P[3],true),
  mk(B,k2,rl?"ولتاژ سلف v(t)":"جریان مدار i(t)",rl?"ولتاژ v (V)":"جریان i (mA)",rl?"ولتاژ سلف v(t)":"جریان i(t)",P[2],false)]}};
fig=new TC.Figure(c,{panels:[]});
fig.onOverlay=(cx,F)=>{const ms=tau*1e3,V=N("v"),Rr=N("r"),I0=V/Rr*1e3,k1=rl?I0:V,k2=rl?V:I0,P=TC.theme.pal;TC.live(cx,F.panels[0],t*ms,[[t*ms,A(t)*k1,P[3]]]);TC.live(cx,F.panels[1],t*ms,[[t*ms,B(t)*k2,P[2]]])};
loop(c,dt=>{const V=N("v"),Rr=N("r"),X=N("x");tau=rl?X*1e-3/Rr:Rr*X*1e-6;if(!(tau>0)){g("tro").textContent="مقادیر باید مثبت باشند.";return}t=(t+dt*2)%10;
g("tro").innerHTML=`ثابت زمانی τ = ${rl?"L/R":"RC"} = <b>${(tau*1e3).toPrecision(4)} ms</b> · بیشینه‌ی جریان ${(V/Rr*1e3).toFixed(2)} mA · در ${t.toFixed(1)}τ: ${rl?"جریان":"ولتاژ خازن"} = ${(A(t)*100).toFixed(1)}٪ مقدار نهایی<br>انرژی ذخیره‌شده در پایان شارژ: ${rl?(.5*X*1e-3*(V/Rr)**2*1e6).toFixed(2)+" µJ":(.5*X*1e-6*V*V*1e6).toFixed(2)+" µJ"}`;
const sg=[V,Rr,X,rl].join("|");if(sg!==sig){sig=sg;fig.set(spec(V,Rr,X))}else fig.sched();
const ch=A(t);chb.style.width=(Math.max(0,Math.min(1,ch))*100)+"%";chl.textContent=(rl?"سلف: جریان ":"خازن: بار ")+(ch*100).toFixed(0)+"٪ مقدار نهایی"})};
E["2-7"]=h=>{
h.innerHTML=`<div class="ctl">${Bt("cp","+ بار مثبت")}${Bt("cn","− بار منفی","ghost")}${Bt("cd","دوقطبی","ghost")}${Bt("cc","پاک","ghost")}${R("cq","اندازه بار (µC)",1,20,5)}</div><div class="result" id="eo"></div>`;
const W=1000,H=560,c=cv(h,W,H),x=c.getContext("2d"),o=document.createElement("canvas");o.width=250;o.height=140;const ox=o.getContext("2d"),im=ox.createImageData(250,140);let Q=[{x:380,y:280,q:5},{x:620,y:280,q:-5}],sg=1,dr=null,mp=[500,120],dirty=1,tc=null;TIA.chg=()=>Q;
const Ef=(X,Y)=>{let ex=0,ey=0,v=0;for(const q of Q){const dx=X-q.x,dy=Y-q.y,r2=dx*dx+dy*dy+25,r=Math.sqrt(r2);ex+=q.q*dx/(r2*r);ey+=q.q*dy/(r2*r);v+=q.q/r}return[ex,ey,v]};
const hit=p=>Q.findIndex(q=>Math.hypot(q.x-p[0],q.y-p[1])<18);
["cp","cn"].forEach(k=>g(k).onclick=()=>{sg=k==="cp"?1:-1;g("cp").className="btn "+(sg>0?"primary":"ghost");g("cn").className="btn "+(sg<0?"primary":"ghost")});
g("cc").onclick=()=>{Q=[];dirty=1};g("cd").onclick=()=>{Q=[{x:400,y:280,q:5},{x:600,y:280,q:-5}];dirty=1};
c.onpointerdown=e=>{const p=pt(c,e),i=hit(p);if(e.detail>1&&i>=0){Q.splice(i,1)}else if(i>=0)dr=i;else Q.push({x:p[0],y:p[1],q:sg*N("cq")});dirty=1;c.setPointerCapture(e.pointerId)};c.onpointerup=()=>dr=null;
c.onpointermove=e=>{mp=pt(c,e);if(dr!==null){Q[dr].x=mp[0];Q[dr].y=mp[1];dirty=1}};
const trace=(sx,sy,s)=>{const L_=[[sx,sy]];let X=sx,Y=sy;for(let i=0;i<500;i++){const[ex,ey]=Ef(X,Y),m=Math.hypot(ex,ey);if(m<1e-9)break;X+=s*ex/m*5;Y+=s*ey/m*5;L_.push([X,Y]);if(X<0||X>W||Y<0||Y>H||Q.some(q=>q.q*-s*-1<0&&Math.hypot(q.x-X,q.y-Y)<10))break}return L_};
cv(h,10,10);const cwp=[...h.querySelectorAll("canvas")].pop(),fgp=new TC.Figure(cwp,{panels:[]});let sgp="",lastP=0;
const prof=()=>{const y=Math.round(mp[1]/8)*8,sg=JSON.stringify(Q)+"|"+y,now=performance.now();if(sg===sgp||now-lastP<140)return;sgp=sg;lastP=now;cwp.parentNode.style.display=Q.length?"":"none";if(!Q.length){fgp.set({panels:[]});return}
 const P=TC.theme.pal,V=[],E=[];for(let X=0;X<=1000;X+=5){const[ex,ey,v]=Ef(X,y);V.push([X,8.99e6*v/1e3]);E.push([X,Math.max(1e-6,8.99e9*Math.hypot(ex,ey)/1e3)])}
 const f=(u,w)=>TC.fmtFull(+u.toPrecision(4))+" "+w,xl="مکان افقی x (mm) روی خط افقی نشانگر",sub="پروفایل روی خطی افقی که از نشانگر ماوس می‌گذرد (y = "+TC.fmtFull(y)+" mm)؛ بارها با نقطه‌چین نشان داده شده‌اند";
 const qs=Q.filter(q=>Math.abs(q.y-y)<40).map(q=>({type:"vline",x:q.x,color:q.q>0?P[4]:P[3],dash:[3,5],width:1.1}));
 fgp.set({panels:[{h:250,title:"پتانسیل الکتریکی V(x)",subtitle:sub,x:{label:xl,short:"x",min:0,max:1000,pad:false},y:{label:"پتانسیل V (kV)"},series:[...qs,{type:"line",data:V,color:P[0],label:"V",width:2.4,tipFmt:v=>f(v,"kV")}]},
  {h:250,title:"بزرگی میدان الکتریکی |E|(x)",subtitle:"محور عمودی لگاریتمی است",x:{label:xl,short:"x",min:0,max:1000,pad:false},y:{label:"میدان |E| (kV/m)",scale:"log"},series:[...qs,{type:"line",data:E,color:P[2],label:"|E|",width:2.4,tipFmt:v=>f(v,"kV/m")}]}]})};
fgp.onOverlay=(cx,F)=>{if(!Q.length||!F.panels[1]||F.panels[1].isCustom)return;const P=TC.theme.pal,[ex,ey,v]=Ef(mp[0],Math.round(mp[1]/8)*8);TC.live(cx,F.panels[0],mp[0],[[mp[0],8.99e6*v/1e3,P[0]]]);TC.live(cx,F.panels[1],mp[0],[[mp[0],Math.max(1e-6,8.99e9*Math.hypot(ex,ey)/1e3),P[2]]])};
loop(c,dt=>{if(dirty){for(let j=0;j<140;j++)for(let i=0;i<250;i++){const v=Ef(i*4+2,j*4+2)[2],s=Math.tanh(v*10),k=(j*250+i)*4;im.data[k]=s>0?20+s*200:20;im.data[k+1]=20+Math.abs(s)*40;im.data[k+2]=s<0?30-s*210:50+s*20;im.data[k+3]=255}ox.putImageData(im,0,0);dirty=0}
x.drawImage(o,0,0,W,H);const pos_=Q.filter(q=>q.q>0),src=pos_.length?pos_:Q.filter(q=>q.q<0),s=pos_.length?1:-1;x.lineWidth=1.3;x.strokeStyle="rgba(255,255,255,.55)";
src.forEach(q=>{const n=Math.round(10+Math.abs(q.q));for(let k=0;k<n;k++){const a=k/n*TP,l=trace(q.x+14*Math.cos(a),q.y+14*Math.sin(a),s);x.beginPath();l.forEach((p,j)=>j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();if(l.length>40){const p=l[30],p2=l[32],an=Math.atan2(p2[1]-p[1],p2[0]-p[0]);x.save();x.translate(p[0],p[1]);x.rotate(an);x.fillStyle="#fff";x.beginPath();x.moveTo(6,0);x.lineTo(-4,4);x.lineTo(-4,-4);x.fill();x.restore()}}});
Q.forEach(q=>{x.fillStyle=q.q>0?"#ff6b81":"#5ab0ff";x.shadowColor=x.fillStyle;x.shadowBlur=18;x.beginPath();x.arc(q.x,q.y,10+Math.abs(q.q)*.6,0,7);x.fill();x.shadowBlur=0;x.fillStyle="#fff";x.font="bold 14px Arial";x.textAlign="center";x.fillText(q.q>0?"+":"−",q.x,q.y+5)});
if(Q.length&&src.length){if(!tc||tc.t>12){const q=src[Math.random()*src.length|0],a=Math.random()*TP;tc={x:q.x+14*Math.cos(a),y:q.y+14*Math.sin(a),t:0}}const[ex,ey]=Ef(tc.x,tc.y),m=Math.hypot(ex,ey)||1;tc.x+=s*ex/m*150*dt;tc.y+=s*ey/m*150*dt;tc.t+=dt;if(Q.some(q=>q.q*s<0&&Math.hypot(q.x-tc.x,q.y-tc.y)<12)||tc.x<0||tc.x>W||tc.y<0||tc.y>H)tc.t=99;x.fillStyle="#f0bc72";x.shadowColor="#f0bc72";x.shadowBlur=12;x.beginPath();x.arc(tc.x,tc.y,5,0,7);x.fill();x.shadowBlur=0}
const[ex,ey,v]=Ef(mp[0],mp[1]),k=8.99e9;let f="";if(Q.length>=2){const d=Math.hypot(Q[0].x-Q[1].x,Q[0].y-Q[1].y),F_=8.99e3*Math.abs(Q[0].q*Q[1].q)/(d*d);f=` · نیروی کولن بین دو بار اول: <b>${F_.toFixed(2)} N</b> (${Q[0].q*Q[1].q<0?"جاذبه":"دافعه"})`}
prof();fgp.sched();g("eo").innerHTML=`کلیک: افزودن بار · کشیدن: جابه‌جایی · دوبار کلیک: حذف · هر پیکسل = ۱ میلی‌متر<br>در نشانگر: |E| = ${(k*Math.hypot(ex,ey)/1e3).toExponential(2)} kV/m · پتانسیل V = ${(8.99e6*v/1e3).toFixed(2)} kV${f}`})};
E["2-8"]=h=>{
h.innerHTML=`<div class="ctl">${Bt("pr","پروتون")}${Bt("el","الکترون","ghost")}${Bt("al","آلفا","ghost")}${R("b","میدان مغناطیسی B (mT)",1,100,20)}${R("ee","میدان الکتریکی E (kV/m)",0,100,0)}${R("vv","سرعت اولیه (km/s)",10,2000,500)}${Bt("rs","پرتاب دوباره","ghost")}</div><div class="result" id="lo"></div>`;
const W=1000,H=560,c=cv(h,W,H),x=c.getContext("2d"),Pm={pr:[9.579e7,"پروتون"],el:[-1.7588e11,"الکترون"],al:[4.82e7,"آلفا"]};let k="pr",s,tr=[],TT=0,hv=[],lastUp=0;
cv(h,10,10);const cwl=[...h.querySelectorAll("canvas")].pop(),fgl=new TC.Figure(cwl,{panels:[]});
const init=()=>{s={x:0,y:0,vx:N("vv")*1e3,vy:0};tr=[];TT=0;hv=[]};["pr","el","al"].forEach(z=>g(z).onclick=()=>{k=z;["pr","el","al"].forEach(a=>g(a).className="btn "+(a===z?"primary":"ghost"));init()});g("rs").onclick=init;init();
loop(c,()=>{const qm=Pm[k][0],B=g("b").value*1e-3,Ev=g("ee").value*1e3,w=Math.abs(qm*B),T=TP/w,r0=Math.hypot(N("vv")*1e3)/w,dt=T/150,tt=qm*B*dt/2,ss=2*tt/(1+tt*tt);
for(let i=0;i<3;i++){let vx=s.vx,vy=s.vy+qm*Ev*dt/2;const ax=vx+vy*tt,ay=vy-vx*tt;vx=vx+ay*ss;vy=vy-ax*ss;vy+=qm*Ev*dt/2;s.vx=vx;s.vy=vy;s.x+=vx*dt;s.y+=vy*dt;tr.push([s.x,s.y]);TT+=dt;hv.push([TT*1e6,s.vx/1e3,s.vy/1e3,Math.hypot(s.vx,s.vy)/1e3])}if(hv.length>900)hv.splice(0,hv.length-900);if(tr.length>1500)tr.splice(0,tr.length-1500);
const cam=tr.slice(-150).reduce((a,p)=>[a[0]+p[0]/Math.min(150,tr.length),a[1]+p[1]/Math.min(150,tr.length)],[0,0]),sc=Math.min(2e3,130/r0),T_=p=>[W/2+(p[0]-cam[0])*sc,H/2-(p[1]-cam[1])*sc];
x.fillStyle="#091321";x.fillRect(0,0,W,H);x.fillStyle="#2c3a5e";x.font="18px Arial";x.textAlign="center";for(let i=40;i<W;i+=80)for(let j=40;j<H;j+=80)x.fillText("×",i,j+6);
x.lineWidth=2.4;x.strokeStyle="#a99aff";x.beginPath();tr.forEach((p,i)=>{const q=T_(p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.stroke();const q=T_([s.x,s.y]);x.fillStyle=qm>0?"#ff6b81":"#5ab0ff";x.shadowColor=x.fillStyle;x.shadowBlur=18;x.beginPath();x.arc(q[0],q[1],9,0,7);x.fill();x.shadowBlur=0;
const vm=Math.hypot(s.vx,s.vy);x.strokeStyle="#59d6a3";x.lineWidth=3;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[0]+s.vx/vm*60,q[1]-s.vy/vm*60);x.stroke();x.fillStyle="#9aa8c0";x.font="13px Vazirmatn,Arial";x.fillText("× میدان مغناطیسی رو به صفحه · سبز: بردار سرعت",W/2,H-14);
{const nice=u=>{const e=Math.pow(10,Math.floor(Math.log10(u))),m=u/e;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*e},Ls=nice(130/sc),px=Ls*sc,lb=Ls<1?TC.fmtFull(+(Ls*100).toPrecision(2))+" cm":TC.fmtFull(+Ls.toPrecision(2))+" m";x.strokeStyle="#edf2ff";x.lineWidth=2.5;x.beginPath();x.moveTo(30,H-40);x.lineTo(30+px,H-40);x.moveTo(30,H-46);x.lineTo(30,H-34);x.moveTo(30+px,H-46);x.lineTo(30+px,H-34);x.stroke();x.fillStyle="#edf2ff";x.font="13px Vazirmatn,Arial";x.textAlign="left";x.fillText("مقیاس: "+lb,30,H-52)}
const now=performance.now();if(now-lastUp>160&&hv.length>2){lastUp=now;const P=TC.theme.pal,st=Math.max(1,Math.ceil(hv.length/360)),d=[];for(let i=0;i<hv.length;i+=st)d.push(hv[i]);const f=u=>TC.fmtFull(+u.toPrecision(4))+" km/s";
 fgl.set({panels:[{h:280,title:"مؤلفه‌های سرعت و تندی ذره بر حسب زمان",subtitle:Ev?"با میدان الکتریکی، تندی ثابت نمی‌ماند و ذره رانش می‌کند":"بدون میدان الکتریکی، تندی ثابت می‌ماند و فقط جهت سرعت می‌چرخد",x:{label:"زمان t (µs)",short:"t",pad:false},y:{label:"سرعت (km/s)"},
  series:[{type:"line",data:d.map(q=>[q[0],q[1]]),color:P[3],label:"vₓ",width:2,tipFmt:f},{type:"line",data:d.map(q=>[q[0],q[2]]),color:P[2],label:"vᵧ",width:2,tipFmt:f},{type:"line",data:d.map(q=>[q[0],q[3]]),color:P[1],label:"تندی |v|",width:2.4,dash:[6,4],tipFmt:f}]}]},true)}
g("lo").innerHTML=`${Pm[k][1]}: شعاع r = mv/(|q|B) = <b>${r0<1?(r0*100).toFixed(2)+" cm":r0.toFixed(2)+" m"}</b> · دوره T = ${(T*1e6).toFixed(3)} µs · بسامد سیکلوترون f = ${(w/TP/1e6).toFixed(3)} MHz<br>${Ev?`رانش E×B ≈ ${(Ev/B/1e3).toFixed(1)} km/s (مستقل از بار و جرم)`:"با E=0 ذره روی دایره می‌چرخد و انرژی جنبشی ثابت می‌ماند (نیروی مغناطیسی کار نمی‌کند)."}`})};
E["2-9"]=h=>{
h.innerHTML=`<div class="ctl">${F("v","ولتاژ (V)",10)}${F("r","R (Ω)",10)}${F("l","L (mH)",10)}${F("cc","C (µF)",10)}${R("f","بسامد (حول f₀، مقیاس لگاریتمی)",0,100,50)}</div><div class="result" id="ro"></div>`;
const W=1000,H=520,c=cv(h,W,H),x=c.getContext("2d");let t=0;
loop(c,dt=>{t+=dt*1.4;const V=N("v"),Rr=N("r"),Lh=N("l")*1e-3,C=N("cc")*1e-6;if(!(Rr>0&&Lh>0&&C>0)){g("ro").textContent="مقادیر باید مثبت باشند.";return}
const f0=1/(TP*Math.sqrt(Lh*C)),w0=TP*f0,Q=w0*Lh/Rr,f=f0*10**((g("f").value-50)/50),w=TP*f,XL=w*Lh,XC=1/(w*C),Z=Math.hypot(Rr,XL-XC),I=V/Z,ph=Math.atan2(XL-XC,Rr),IA=ff=>{const ww=TP*ff;return V/Math.hypot(Rr,ww*Lh-1/(ww*C))};
g("ro").innerHTML=`f₀ = <b>${f0.toFixed(1)} Hz</b> · Q = ${Q.toFixed(2)} · پهنای باند ≈ ${(f0/Q).toFixed(1)} Hz<br>در f = ${f.toFixed(1)} Hz: |Z| = ${Z.toFixed(2)} Ω · I = ${(I*1e3).toFixed(2)} mA · اختلاف فاز ${(ph*180/Math.PI).toFixed(1)}° (${ph>0.01?"القایی":ph<-0.01?"خازنی":"تشدید، مقاومتی"}) · توان میانگین ${(.5*I*I*Rr*1e3).toFixed(2)} mW`;
x.fillStyle="#091321";x.fillRect(0,0,W,H);const m=60,Rt=600,T=30,B=H-50,lo=Math.log10(f0/10),hi=Math.log10(f0*10),px=ff=>m+(Math.log10(ff)-lo)/(hi-lo)*(Rt-m),mx=V/Rr,py=i=>B-i/mx*(B-T)*.95;x.strokeStyle="#223051";x.strokeRect(m,T,Rt-m,B-T);
x.strokeStyle="#a99aff";x.lineWidth=2.8;x.beginPath();for(let i=0;i<=300;i++){const ff=10**(lo+(hi-lo)*i/300),q=[px(ff),py(IA(ff))];i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.stroke();
x.strokeStyle="#f0bc7299";x.setLineDash([5,5]);x.beginPath();x.moveTo(px(f0),T);x.lineTo(px(f0),B);x.stroke();x.setLineDash([]);x.fillStyle="#51d5e8";x.beginPath();x.arc(px(f),py(I),8,0,7);x.fill();x.fillStyle="#9aa8c0";x.font="12px Vazirmatn,Arial";x.textAlign="center";x.fillText("f₀",px(f0),B+16);x.fillText("جریان بر حسب بسامد (لگاریتمی)",(m+Rt)/2,H-8);
const cx=800,cy=270,sc=105/Math.max(V,I*XL,I*XC),A=[[I*Rr,0,"#59d6a3","V_R"],[I*XL,Math.PI/2,"#f0bc72","V_L"],[I*XC,-Math.PI/2,"#5ab0ff","V_C"]];x.strokeStyle="#223051";x.beginPath();x.arc(cx,cy,115,0,7);x.stroke();
const sum=[0,0];A.forEach(([a,ang,co,lb])=>{const X=a*sc*Math.cos(ang+t),Y=-a*sc*Math.sin(ang+t);x.strokeStyle=co;x.lineWidth=3;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+X,cy+Y);x.stroke();x.fillStyle=co;x.fillText(lb,cx+X*1.12,cy+Y*1.12);sum[0]+=X;sum[1]+=Y});x.strokeStyle="#fff";x.lineWidth=3.4;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+sum[0],cy+sum[1]);x.stroke();x.fillStyle="#fff";x.fillText("V کل",cx+sum[0]*1.1,cy+sum[1]*1.1);x.fillStyle="#9aa8c0";x.fillText("نمودار فازوری (چرخان)",cx,H-8)})};
})();
