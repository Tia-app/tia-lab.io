/* TIA Charts — کتابخانهٔ نمودار علمی (Canvas، بدون وابستگی)
   ویژگی‌ها: محور و تیک ۱-۲-۵، شبکهٔ فرعی، مقیاس خطی/لگاریتمی، علامت منفی درست (−)،
   راهنمای قابل‌کلیک، راهنمای شناور (tooltip)، چند پنل در یک بوم، وضوح بالا (DPR)، واکنش‌گرا. */
(function(){
"use strict";
const TC=window.TC={};
const TH=TC.theme={bg:"#091321",plot:"#0b1628",grid:"#1a2944",gridMinor:"#122038",axis:"#6b7c9c",zero:"#8798b8",tick:"#97a6c2",text:"#d3dcf0",title:"#f1f4ff",sub:"#8b9ab6",
 pal:["#a99aff","#59d6a3","#f0bc72","#51d5e8","#f27d8d","#c3e88d","#ff9ed2","#8fb4ff"],font:'Vazirmatn,Tahoma,Arial,sans-serif'};
const MINUS="\u2212",SUP="⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup=n=>String(n).split("").map(c=>c==="-"?"⁻":SUP[+c]).join("");
const isFa=s=>/[\u0600-\u060B\u060D-\u06FF]/.test(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fin=Number.isFinite;

/* ---------- قالب‌بندی عدد ---------- */
TC.fmt=(v,step)=>{
 if(v===null||v===undefined||Number.isNaN(v))return"";
 if(!fin(v))return v>0?"∞":MINUS+"∞";
 if(step&&Math.abs(v)<1e-9*step)v=0;
 if(v===0)return"0";
 const neg=v<0,a=Math.abs(v);let s;
 if(a>=1e6||a<1e-3){const e=Math.floor(Math.log10(a)+1e-12);let m=+(a/10**e).toPrecision(3);if(m>=10){m=1;}
  s=(m===1?"":String(m)+"×")+"10"+sup(e)}
 else if(step){const d=step<1?clamp(Math.ceil(-Math.log10(step)-1e-9),0,8):0;s=a.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d})}
 else s=(+a.toPrecision(6)).toLocaleString("en-US",{maximumFractionDigits:9});
 return(neg?MINUS:"")+s};
TC.fmtLog=v=>{const l=Math.log10(v),e=Math.round(l);if(Math.abs(l-e)<1e-9&&(e>=4||e<=-3))return"10"+sup(e);return TC.fmt(v)};
TC.fmtFull=v=>{if(!fin(v))return TC.fmt(v);if(Math.abs(v)<1e-12)return"0";const a=Math.abs(v);if(a!==0&&(a>=1e9||a<1e-4))return TC.fmt(v);return(v<0?MINUS:"")+(+a.toPrecision(7)).toLocaleString("en-US",{maximumFractionDigits:10})};

/* ---------- تیک‌های مناسب ---------- */
function niceStep(range,n){const raw=range/Math.max(1,n),p=10**Math.floor(Math.log10(raw)),f=raw/p,m=f<1.5?1:f<3?2:f<7?5:10;return{step:m*p,m}}
function ticksLinear(a,b,n){const{step,m}=niceStep(b-a,n),sub=m===2?4:5,ms=step/sub,major=[],minor=[];
 const i0=Math.ceil(a/ms-1e-9),i1=Math.floor(b/ms+1e-9);
 for(let i=i0;i<=i1;i++){const v=+(i*ms).toPrecision(12);(Math.abs(i%sub)<1e-9?major:minor).push(v)}
 return{major,minor,step}}
function ticksLog(a,b){const e0=Math.floor(Math.log10(a)+1e-9),e1=Math.ceil(Math.log10(b)-1e-9),major=[],minor=[];
 for(let e=e0;e<=e1;e++){const d=10**e;if(d>=a*(1-1e-9)&&d<=b*(1+1e-9))major.push(d);for(let k=2;k<=9;k++){const v=k*d;if(v>=a&&v<=b)minor.push(v)}}
 return{major,minor:(e1-e0>5?[]:minor),step:0,log:true}}
TC.ticksLinear=ticksLinear;TC.niceStep=niceStep;

/* ---------- متن ---------- */
const RUN=/[(A-Za-z0-9ΣΔπφ∫√\u2080-\u2089\u2070-\u209F\u00B2\u00B3][A-Za-z0-9ΣΔπφ∫√_.,+\-\u2212*\/=^()<>·×÷≈≤≥²³⁴ⁿᵢ\u2080-\u2089\u2070-\u209F\s]*[A-Za-z0-9ΣΔπφ√)\u1D62\u2080-\u2089\u2070-\u209F\u00B2\u00B3]/g;
const iso=s=>isFa(s)?s.replace(RUN,m=>/[=\/^+*\-\u2212×÷·()<>≈,]/.test(m)?"\u2066"+m+"\u2069":m):s;
function txt(c,s,x,y,o){o=o||{};s=iso(String(s));c.font=`${o.weight||400} ${o.size||12}px ${TH.font}`;c.fillStyle=o.color||TH.text;c.textAlign=o.align||"left";c.textBaseline=o.base||"alphabetic";c.direction=o.dir||(isFa(s)?"rtl":"ltr");
 if(o.halo){c.lineWidth=3.5;c.strokeStyle=o.halo;c.lineJoin="round";c.strokeText(s,x,y)}c.fillText(s,x,y)}
const tw=(c,s,size,weight)=>{c.font=`${weight||400} ${size||12}px ${TH.font}`;return c.measureText(s).width};
function wrap(c,s,maxW,size,weight){if(!s)return[];const w=String(s).split(/\s+/),L=[];let cur='';for(const x of w){const tryS=cur?cur+' '+x:x;if(cur&&tw(c,tryS,size,weight)>maxW){L.push(cur);cur=x}else cur=tryS}if(cur)L.push(cur);return L.slice(0,4)}
TC.txt=txt;TC.tw=tw;TC.wrap=wrap;

/* ---------- نرمال‌سازی سری‌ها ---------- */
function normSeries(s,i,pal){
 const o=Object.assign({type:"line",width:2.2,color:pal[i%pal.length]},s);
 if(o.fn){const N=o.n||320,a=o.a,b=o.b,log=o.logx;o.data=[];for(let k=0;k<=N;k++){const u=log?a*Math.pow(b/a,k/N):a+(b-a)*k/N;let y;try{y=o.fn(u)}catch(e){y=NaN}o.data.push([u,y])}}
 if(o.data&&o.data.length&&!fin(o.data[0][0])&&false)o.data=[];
 return o}

/* ---------- پنل (یک نمودار) ---------- */
class Panel{
 constructor(spec){this.s=spec;this.hidden=new Set();this.build()}
 build(){const s=this.s,pal=s.palette||TH.pal;this.series=(s.series||[]).map((q,i)=>normSeries(q,i,pal));this.X=Object.assign({},s.x);this.Y=Object.assign({},s.y);this.range()}
 range(){
  const X=this.X,Y=this.Y,lx=X.scale==="log",ly=Y.scale==="log";let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  const ex=u=>{if(fin(u)&&(!lx||u>0)){if(u<x0)x0=u;if(u>x1)x1=u}},ey=u=>{if(fin(u)&&(!ly||u>0)){if(u<y0)y0=u;if(u>y1)y1=u}};
  let barW=0;
  for(const q of this.series){
   if(q.type==="hline"){ey(q.y);continue}if(q.type==="vline"){ex(q.x);continue}
   if(q.type==="note"){ex(q.x);ey(q.y);continue}
   if(q.type==="band"){for(const d of q.data){ex(d[0]);ey(d[1]);ey(d[2])}continue}
   if(q.type==="bar"){const xs=q.data.map(d=>d[0]).sort((a,b)=>a-b);let m=Infinity;for(let i=1;i<xs.length;i++)m=Math.min(m,xs[i]-xs[i-1]);q._w=q.w||(fin(m)&&m>0?m*.8:.8);barW=Math.max(barW,q._w);
    for(const d of q.data){ex(d[0]-q._w/2);ex(d[0]+q._w/2);ey(d[1])}if(!ly)ey(0);continue}
   if(q.type==="area"||q.fill){for(const d of q.data)ey(d[1]);if(!ly)ey(0)}
   for(const d of q.data){ex(d[0]);ey(d[1])}}
  if(!fin(x0)){x0=lx?1:0;x1=lx?10:1}if(!fin(y0)){y0=ly?1:0;y1=ly?10:1}
  if(X.min!=null)x0=X.min;if(X.max!=null)x1=X.max;if(Y.min!=null)y0=Y.min;if(Y.max!=null)y1=Y.max;
  const hasBar=this.series.some(q=>q.type==='bar'||q.type==='area'||q.fill);const dataMin=y0;
  if(Y.zero&&!ly){y0=Math.min(y0,0);y1=Math.max(y1,0)}if(X.zero&&!lx){x0=Math.min(x0,0);x1=Math.max(x1,0)}
  const fix=(a,b,ax,log,minGiven,maxGiven)=>{
   if(log){if(a===b){a/=3;b*=3}const la=Math.log10(a),lb=Math.log10(b),p=(lb-la)*.04+.02;if(!minGiven)a=10**(la-p);if(!maxGiven)b=10**(lb+p);return[a,b]}
   if(a===b){const d=Math.abs(a)*.1||1;a-=d;b+=d}
   const a0=a,b0=b,r=b-a;if(ax.pad!==false){if(!minGiven)a-=r*(ax.padLo!=null?ax.padLo:.035);if(!maxGiven)b+=r*(ax.padHi!=null?ax.padHi:.05)}
   if(ax.nice===true){const st=niceStep(b-a,6).step;if(!minGiven)a=Math.floor(a/st+1e-9)*st;if(!maxGiven)b=Math.ceil(b/st-1e-9)*st}
   if(!minGiven&&a<0&&a0>=0&&a0<.3*b0)a=0;
   return[a,b]};
  [x0,x1]=fix(x0,x1,X.cat?Object.assign({},X,{nice:false,padLo:.01,padHi:.01}):X,lx,X.min!=null,X.max!=null);[y0,y1]=fix(y0,y1,Y,ly,Y.min!=null,Y.max!=null);
  if(!ly&&Y.min==null&&dataMin>=0&&(hasBar||Y.zero))y0=0;
  this.x0=x0;this.x1=x1;this.y0=y0;this.y1=y1;this.lx=lx;this.ly=ly}
 tx(v){return this.lx?(Math.log10(v)-Math.log10(this.x0))/(Math.log10(this.x1)-Math.log10(this.x0)):(v-this.x0)/(this.x1-this.x0)}
 ty(v){return this.ly?(Math.log10(v)-Math.log10(this.y0))/(Math.log10(this.y1)-Math.log10(this.y0)):(v-this.y0)/(this.y1-this.y0)}
 PX(v){return this.L+this.tx(v)*this.w}
 PY(v){return this.T+this.h-this.ty(v)*this.h}
 invX(px){const t=(px-this.L)/this.w;return this.lx?10**(Math.log10(this.x0)+t*(Math.log10(this.x1)-Math.log10(this.x0))):this.x0+t*(this.x1-this.x0)}

 /* چیدمان: حاشیه‌ها از روی عرض برچسب‌ها */
 layout(c,r,first){
  const s=this.s,narrow=r.w<540,tbW=first&&!narrow?210:0,availW=Math.max(120,r.w-28-tbW),narrowFirst=first&&narrow;
  const tl=wrap(c,s.title,availW,14.5,700),sl=wrap(c,s.subtitle,availW,11.5,400);this.hdr={tl,sl,narrowFirst};
  const hdrH=(narrowFirst?44:0)+(tl.length?12+tl.length*21:0)+(sl.length?4+sl.length*16:0)+(tl.length?8:0);
  const top=Math.max(first&&!narrow?52:12,hdrH);
  const legend=this.series.filter(q=>q.label&&q.legend!==false);this.legend=legend;
  const legW=r.w-30;this.legRows=[];{let row=[],rw=0;for(const q of legend){const wd=tw(c,q.label,12)+30;if(row.length&&rw+wd+10>legW){this.legRows.push(row);row=[];rw=0}row.push({q,t:q.label,wd});rw+=wd+10}if(row.length)this.legRows.push(row)}
  const bottom=(this.X.label?52:32)+(legend.length?this.legRows.length*24+8:0);
  this.T=r.y+top;this.h=Math.max(60,r.h-top-bottom);
  const yt=this.yTicks=this.ly?ticksLog(this.y0,this.y1):ticksLinear(this.y0,this.y1,Math.max(3,this.h/46));
  const yf=this.Y.format||(this.ly?TC.fmtLog:(v=>TC.fmt(v,yt.step)));let lw=0;
  for(const v of yt.major)lw=Math.max(lw,tw(c,yf(v),11.5));
  this.L=r.x+Math.max(46,lw+16+(this.Y.label?22:0),this.minLeft||0);this.w=Math.max(60,r.w-(this.L-r.x)-18);
  this.xTicks=this.lx?ticksLog(this.x0,this.x1):ticksLinear(this.x0,this.x1,Math.max(3,this.w/84));
  this.rect=r;this.yf=yf;this.xf=this.X.format||(this.lx?TC.fmtLog:(v=>TC.fmt(v,this.xTicks.step)))}

 draw(c,first){
  const s=this.s,L=this.L,T=this.T,w=this.w,h=this.h,B=T+h,R=L+w;
  /* عنوان */
  {let yy=this.rect.y+(this.hdr.narrowFirst?44:0)+22;for(const ln of this.hdr.tl){txt(c,ln,this.rect.x+this.rect.w-14,yy,{size:14.5,weight:700,color:TH.title,align:"right"});yy+=21}
   if(this.hdr.sl.length)yy-=3;for(const ln of this.hdr.sl){txt(c,ln,this.rect.x+this.rect.w-14,yy,{size:11.5,color:TH.sub,align:"right"});yy+=16}}
  c.fillStyle=TH.plot;c.fillRect(L,T,w,h);
  /* شبکه */
  const X=this.xTicks,Y=this.yTicks;c.lineWidth=1;
  c.strokeStyle=TH.gridMinor;c.beginPath();for(const v of X.minor){const p=Math.round(this.PX(v))+.5;c.moveTo(p,T);c.lineTo(p,B)}for(const v of Y.minor){const p=Math.round(this.PY(v))+.5;c.moveTo(L,p);c.lineTo(R,p)}c.stroke();
  c.strokeStyle=TH.grid;c.beginPath();for(const v of X.major){const p=Math.round(this.PX(v))+.5;c.moveTo(p,T);c.lineTo(p,B)}for(const v of Y.major){const p=Math.round(this.PY(v))+.5;c.moveTo(L,p);c.lineTo(R,p)}c.stroke();
  /* خط صفر */
  c.strokeStyle=TH.zero;c.globalAlpha=.55;c.beginPath();if(!this.ly&&this.y0<0&&this.y1>0){const p=Math.round(this.PY(0))+.5;c.moveTo(L,p);c.lineTo(R,p)}if(!this.lx&&!this.X.cat&&this.x0<0&&this.x1>0){const p=Math.round(this.PX(0))+.5;c.moveTo(p,T);c.lineTo(p,B)}c.stroke();c.globalAlpha=1;
  /* سری‌ها */
  c.save();c.beginPath();c.rect(L,T,w,h);c.clip();
  this.series.forEach((q,i)=>{if(this.hidden.has(i))return;this.drawSeries(c,q)});
  c.restore();
  /* قاب و محورها */
  c.strokeStyle=TH.axis;c.lineWidth=1;c.beginPath();c.moveTo(L+.5,T);c.lineTo(L+.5,B+.5);c.lineTo(R,B+.5);c.stroke();
  c.strokeStyle=TH.gridMinor;c.beginPath();c.moveTo(L,T+.5);c.lineTo(R,T+.5);c.moveTo(R+.5,T);c.lineTo(R+.5,B);c.stroke();
  /* تیک‌ها و برچسب‌ها */
  c.strokeStyle=TH.axis;c.beginPath();
  for(const v of X.major){const p=Math.round(this.PX(v))+.5;c.moveTo(p,B);c.lineTo(p,B+5)}for(const v of X.minor){const p=Math.round(this.PX(v))+.5;c.moveTo(p,B);c.lineTo(p,B+2.5)}
  for(const v of Y.major){const p=Math.round(this.PY(v))+.5;c.moveTo(L,p);c.lineTo(L-5,p)}for(const v of Y.minor){const p=Math.round(this.PY(v))+.5;c.moveTo(L,p);c.lineTo(L-2.5,p)}c.stroke();
  /* برچسب‌های x: اگر ازدحام شد کم می‌کنیم */
  let last=-1e9;const lab=(v,minGap)=>{const t=this.xf(v),px=this.PX(v),ww=tw(c,t,11.5);if(px-ww/2<last+minGap)return;txt(c,t,px,B+19,{size:11.5,color:TH.tick,align:"center"});last=px+ww/2};
  const xl=this.X.cat?X.major.filter(v=>this.X.cat[Math.round(v)]!==undefined&&Math.abs(v-Math.round(v))<1e-9):X.major;
  const xfun=this.X.cat?(v=>String(this.X.cat[Math.round(v)])):null;
  if(xfun){let lst=-1e9;const every=Math.max(1,Math.ceil(this.series.reduce((m,q)=>Math.max(m,q.data?q.data.length:0),0)*26/w));
   const cats=this.series.find(q=>q.type==="bar");
   if(cats)for(const d of cats.data){const px=this.PX(d[0]),t=String(this.X.cat[Math.round(d[0])]);if(px-tw(c,t,11.5)/2<lst+4)continue;txt(c,t,px,B+19,{size:11.5,color:TH.tick,align:"center"});lst=px+tw(c,t,11.5)/2}}
  else{for(const v of xl)lab(v,6);if(this.lx&&X.major.length<3)for(const v of X.minor)if([2,3,5].includes(Math.round(v/10**Math.floor(Math.log10(v)))))lab(v,6)}
  for(const v of Y.major){const py=this.PY(v);txt(c,this.yf(v),L-9,py,{size:11.5,color:TH.tick,align:"right",base:"middle"})}
  if(this.ly&&Y.major.length<3)for(const v of Y.minor)if([2,3,5].includes(Math.round(v/10**Math.floor(Math.log10(v)))))txt(c,this.yf(v),L-9,this.PY(v),{size:10.5,color:TH.tick,align:"right",base:"middle"});
  /* عنوان محورها */
  if(this.X.label)txt(c,this.X.label,L+w/2,B+43,{size:12.5,color:TH.text,align:"center"});
  if(this.Y.label){c.save();c.translate(this.rect.x+14,T+h/2);c.rotate(-Math.PI/2);txt(c,this.Y.label,0,0,{size:12.5,color:TH.text,align:"center",base:"middle"});c.restore()}
  /* راهنما */
  this.legBoxes=[];
  if(this.legend.length){const base=B+(this.X.label?52:32)+15;
   this.legRows.forEach((row,ri)=>{const ly=base+ri*24;let tot=0;for(const it of row)tot+=it.wd+10;tot-=10;let x=L+w/2+tot/2;
    for(const it of row){const idx=this.series.indexOf(it.q),off=this.hidden.has(idx);x-=it.wd;
     c.globalAlpha=off?.38:1;const q=it.q;c.strokeStyle=q.color;c.fillStyle=q.color;c.lineWidth=2.4;const sx=x+it.wd-24;
     if(q.type==="bar"||q.type==="band"||q.type==="area"){c.globalAlpha*=q.alpha||.9;c.fillRect(sx,ly-6,18,10);c.globalAlpha=off?.38:1}
     else if(q.type==="scatter"||q.type==="note"){c.beginPath();c.arc(sx+9,ly-1,4,0,7);c.fill()}
     else{if(q.dash)c.setLineDash(q.dash);c.beginPath();c.moveTo(sx,ly-1);c.lineTo(sx+18,ly-1);c.stroke();c.setLineDash([]);if(q.markers){c.beginPath();c.arc(sx+9,ly-1,3.2,0,7);c.fill()}}
     txt(c,it.t,sx-6,ly-1,{size:12,color:off?TH.sub:TH.text,align:"right",base:"middle"});c.globalAlpha=1;
     this.legBoxes.push({x:x,y:ly-12,w:it.wd,h:24,idx});x-=10}})}
 }
 drawSeries(c,q){
  const t=q.type;c.lineJoin="round";c.lineCap="round";
  if(t==="hline"){const y=this.PY(q.y);if(!fin(y))return;c.strokeStyle=q.color;c.lineWidth=q.width||1.4;c.setLineDash(q.dash||[6,5]);c.beginPath();c.moveTo(this.L,y);c.lineTo(this.L+this.w,y);c.stroke();c.setLineDash([]);
   if(q.text)txt(c,q.text,this.L+this.w-6,y-6,{size:11.5,color:q.color,align:"right",halo:TH.plot});return}
  if(t==="vline"){const x=this.PX(q.x);if(!fin(x))return;c.strokeStyle=q.color;c.lineWidth=q.width||1.4;c.setLineDash(q.dash||[6,5]);c.beginPath();c.moveTo(x,this.T);c.lineTo(x,this.T+this.h);c.stroke();c.setLineDash([]);
   if(q.text)txt(c,q.text,x+5,this.T+14,{size:11.5,color:q.color,align:"left",halo:TH.plot});return}
  if(t==="note"){const x=this.PX(q.x),y=this.PY(q.y);if(!fin(x)||!fin(y))return;c.fillStyle=q.color;c.strokeStyle=TH.plot;c.lineWidth=2;c.beginPath();c.arc(x,y,q.r||4.5,0,7);c.stroke();c.fill();
   if(q.text){let dx=q.dx!=null?q.dx:10,dy=q.dy!=null?q.dy:-10;const wd=tw(c,q.text,12,600);if(dx>=0&&x+dx+wd>this.L+this.w-4)dx=-dx;else if(dx<0&&x+dx-wd<this.L+4)dx=-dx;if(y+dy<this.T+12)dy=Math.abs(dy)+4;else if(y+dy>this.T+this.h-8)dy=-Math.abs(dy);txt(c,q.text,x+dx,y+dy,{size:12,color:q.textColor||TH.title,align:dx<0?"right":"left",base:"middle",halo:TH.plot,weight:600})}return}
  if(t==="band"){c.fillStyle=q.color;c.globalAlpha=q.alpha||.18;c.beginPath();q.data.forEach((d,k)=>{const x=this.PX(d[0]),y=this.PY(d[2]);k?c.lineTo(x,y):c.moveTo(x,y)});for(let k=q.data.length-1;k>=0;k--)c.lineTo(this.PX(q.data[k][0]),this.PY(q.data[k][1]));c.closePath();c.fill();c.globalAlpha=1;return}
  if(t==="bar"){const base=this.ly?this.y0:Math.max(this.y0,Math.min(this.y1,0));const yb=this.PY(base);
   q.data.forEach((d,i)=>{if(!fin(d[1])||(this.ly&&d[1]<=0))return;const x0=this.PX(d[0]-q._w/2),x1=this.PX(d[0]+q._w/2),y=this.PY(d[1]);const col=q.colors?q.colors[i]||q.color:q.color;
    c.fillStyle=col;c.globalAlpha=q.alpha||.92;const gap=Math.min(2,(x1-x0)*.12);c.fillRect(x0+gap/2,Math.min(y,yb),Math.max(1,x1-x0-gap),Math.abs(yb-y));c.globalAlpha=1;
    c.strokeStyle="#ffffff2a";c.lineWidth=1;c.strokeRect(x0+gap/2+.5,Math.min(y,yb)+.5,Math.max(1,x1-x0-gap)-1,Math.max(0,Math.abs(yb-y)-1))});return}
  if(t==="scatter"){c.fillStyle=q.color;c.globalAlpha=q.alpha||.92;const r=q.r||3.6;
   for(let i=0;i<q.data.length;i++){const d=q.data[i];if(!fin(d[0])||!fin(d[1])||(this.lx&&d[0]<=0)||(this.ly&&d[1]<=0))continue;const x=this.PX(d[0]),y=this.PY(d[1]);if(q.colors)c.fillStyle=q.colors[i]||q.color;c.beginPath();c.arc(x,y,q.rs?q.rs[i]:r,0,7);c.fill()}
   c.globalAlpha=1;return}
  /* خط / پله / ناحیه */
  const pts=[];for(const d of q.data){if(!fin(d[0])||!fin(d[1])||(this.lx&&d[0]<=0)||(this.ly&&d[1]<=0)){pts.push(null);continue}pts.push([this.PX(d[0]),this.PY(d[1])])}
  const path=()=>{c.beginPath();let on=false,px=0,py=0;for(const p of pts){if(!p){on=false;continue}
    if(!on){c.moveTo(p[0],p[1]);on=true}else{if(q.step==="post"){c.lineTo(p[0],py);c.lineTo(p[0],p[1])}else c.lineTo(p[0],p[1])}px=p[0];py=p[1]}};
  if(t==="area"||q.fill){const yb=this.PY(this.ly?this.y0:Math.max(this.y0,Math.min(this.y1,0)));
   const g=c.createLinearGradient(0,this.T,0,this.T+this.h);g.addColorStop(0,q.color+"55");g.addColorStop(1,q.color+"05");c.fillStyle=g;
   let seg=[];const flush=()=>{if(seg.length>1){c.beginPath();c.moveTo(seg[0][0],yb);for(const p of seg)c.lineTo(p[0],p[1]);c.lineTo(seg[seg.length-1][0],yb);c.closePath();c.fill()}seg=[]};
   for(const p of pts){if(!p)flush();else seg.push(p)}flush()}
  c.strokeStyle=q.color;c.lineWidth=q.width;if(q.dash)c.setLineDash(q.dash);path();c.stroke();c.setLineDash([]);
  if(q.markers){c.fillStyle=q.color;const r=q.mr||3.2;for(const p of pts){if(!p)continue;c.beginPath();c.arc(p[0],p[1],r,0,7);c.fill()}}
 }
 /* مقدار هر سری در مختصات x (برای tooltip) */
 sample(q,xv){
  if(q.type==="hline"||q.type==="vline"||q.type==="note"||q.type==="band")return null;
  const d=q.data;if(!d||!d.length)return null;let lo=0,hi=d.length-1;
  if(q.type==="bar"){let best=null;for(const e of d){if(Math.abs(e[0]-xv)<=q._w/2+1e-12)return e}return null}
  while(hi-lo>1){const m=lo+hi>>1;d[m][0]<=xv?lo=m:hi=m}
  const a=d[lo],b=d[hi];if(!a||!b)return null;
  if(q.type==="scatter"){return Math.abs(this.PX(a[0])-this.PX(xv))<Math.abs(this.PX(b[0])-this.PX(xv))?a:b}
  if(!fin(a[1])||!fin(b[1]))return fin(a[1])?a:fin(b[1])?b:null;
  if(q.step==="post")return[xv,a[1]];
  if(b[0]===a[0])return a;const t=(xv-a[0])/(b[0]-a[0]);
  if(q.markers||d.length<60)return Math.abs(this.PX(a[0])-this.PX(xv))<Math.abs(this.PX(b[0])-this.PX(xv))?a:b;
  return[xv,a[1]+(b[1]-a[1])*clamp(t,0,1)]}
}
TC.Panel=Panel;

/* ---------- شکل (یک بوم، چند پنل) ---------- */
class Figure{
 constructor(canvas,spec){this.cv=canvas;this.wrap=canvas.parentNode;this.panels=[];this.hover=null;this.set(spec);
  this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(this.wrap);
  const mv=e=>{const r=this.cv.getBoundingClientRect();this.hover={x:e.clientX-r.left,y:e.clientY-r.top};this.sched()};
  canvas.addEventListener("pointermove",mv);canvas.addEventListener("pointerdown",mv);
  canvas.addEventListener("pointerleave",()=>{this.hover=null;this.sched()});
  canvas.addEventListener("click",e=>{const r=this.cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
   for(const p of this.panels)for(const b of p.legBoxes||[])if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h){p.hidden.has(b.idx)?p.hidden.delete(b.idx):p.hidden.add(b.idx);this.render();return}});
  canvas.style.cursor="crosshair";canvas.style.touchAction="pan-y";
  if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener("loadingdone",()=>this.render());
  this.wrap.classList.add("tc-wrap")}
 set(spec){this.spec=spec;const old=this.panels;this.panels=(spec.panels||[]).map((p,i)=>{const n=new Panel(p);if(old[i])for(const h of old[i].hidden)if(n.series[h])n.hidden.add(h);return n});this.render()}
 resize(){if(this._w!==this.wrap.clientWidth||document.fullscreenElement)this.render()}
 sched(){if(this._raf)return;this._raf=requestAnimationFrame(()=>{this._raf=0;this.overlay()})}
 render(){
  const cv=this.cv,spec=this.spec,W=Math.max(280,Math.floor(this.wrap.clientWidth||cv.clientWidth||900)),dpr=Math.min(3,window.devicePixelRatio||1);this._w=this.wrap.clientWidth;
  const row=spec.layout==="row"&&W>=680,gap=spec.gap||16;let hs=this.panels.map(p=>p.s.h||360);
  const fs0=!!document.fullscreenElement&&this.wrap.contains(document.fullscreenElement)||document.fullscreenElement===this.wrap;
  if(fs0){const tot=row?Math.max(...hs):hs.reduce((a,b)=>a+b,0)+gap*(this.panels.length-1),k=Math.min(1.8,Math.max(1,(window.innerHeight-24)/tot));hs=hs.map(h=>h*k)}
  let H=row?Math.max(...hs):hs.reduce((a,b)=>a+b,0)+gap*(this.panels.length-1);
  const fs=document.fullscreenElement&&this.wrap.contains(document.fullscreenElement)||document.fullscreenElement===this.wrap;
  if(fs&&row===false&&this.panels.length===1)H=Math.max(H,window.innerHeight-24);
  cv.style.width="100%";cv.style.height=H+"px";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const base=this.base||(this.base=document.createElement("canvas"));base.width=cv.width;base.height=cv.height;
  const c=base.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=TH.bg;c.fillRect(0,0,W,H);
  this.W=W;this.H=H;this.dpr=dpr;
  const ws=spec.weights||this.panels.map(()=>1),sw=ws.reduce((a,b)=>a+b,0);let x=0,y=0;
  this.panels.forEach((p,i)=>{let r;
   if(row){const wi=(W-gap*(this.panels.length-1))*ws[i]/sw;r={x:W-x-wi,y:0,w:wi,h:H};x+=wi+gap}
   else{r={x:0,y,w:W,h:hs[i]};y+=hs[i]+gap}
   if(p.s.custom){p.rect=r;p.legBoxes=[];p.isCustom=true;c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();const nf=(row||i===0)&&r.w<540?44:0,tp=(row||i===0?48:30)+nf;
    if(p.s.title)txt(c,p.s.title,r.x+r.w-14,r.y+(row||i===0?24:20)+nf,{size:14.5,weight:700,color:TH.title,align:"right"});
    p.s.custom(c,{x:r.x,y:r.y+tp,w:r.w,h:r.h-tp-10},TC);c.restore();return}
   p.rect0=r;p.first0=row||i===0});
  if(!row){let ml=0;for(const p of this.panels)if(!p.isCustom){p.minLeft=0;p.layout(c,p.rect0,p.first0);ml=Math.max(ml,p.L-p.rect0.x)}for(const p of this.panels)if(!p.isCustom)p.minLeft=ml}
  this.panels.forEach(p=>{if(p.isCustom)return;p.layout(c,p.rect0,p.first0);p.draw(c,p.first0)});
  this.overlay()}
 overlay(){
  const cv=this.cv,c=cv.getContext("2d");c.setTransform(1,0,0,1,0,0);c.drawImage(this.base,0,0);c.setTransform(this.dpr,0,0,this.dpr,0,0);
  const h=this.hover;if(!h)return;
  for(const p of this.panels){if(p.isCustom)continue;if(h.x<p.L||h.x>p.L+p.w||h.y<p.T||h.y>p.T+p.h)continue;
   let xv=p.invX(h.x);const rows=[];let hx=null,title=null;
   for(let i=0;i<p.series.length;i++){const q=p.series[i];if(p.hidden.has(i)||!q.label&&q.tip!==true)continue;const d=p.sample(q,xv);if(!d)continue;if(hx===null||Math.abs(p.PX(d[0])-h.x)<Math.abs(p.PX(hx)-h.x)){}
    rows.push({q,d})}
   if(!rows.length)continue;
   /* x نزدیک‌ترین نقطه داده */
   const anchor=rows.reduce((b,r)=>Math.abs(p.PX(r.d[0])-h.x)<Math.abs(p.PX(b.d[0])-h.x)?r:b,rows[0]);hx=anchor.d[0];const px=p.PX(hx);
   c.save();c.beginPath();c.rect(p.L,p.T,p.w,p.h);c.clip();c.strokeStyle="#ffffff55";c.lineWidth=1;c.setLineDash([4,4]);c.beginPath();c.moveTo(Math.round(px)+.5,p.T);c.lineTo(Math.round(px)+.5,p.T+p.h);c.stroke();c.setLineDash([]);
   for(const r of rows){const yy=p.PY(r.d[1]);if(!fin(yy))continue;c.fillStyle=r.q.color;c.strokeStyle="#fff";c.lineWidth=1.6;c.beginPath();c.arc(px,yy,4.6,0,7);c.fill();c.stroke()}c.restore();
   /* جعبهٔ اطلاعات */
   const xl=p.X.cat&&p.X.cat[Math.round(hx)]!==undefined?String(p.X.cat[Math.round(hx)]):(p.X.tip?p.X.tip(hx):TC.fmtFull(hx));
   const head=(p.X.tipLabel||p.X.short||"x")+" = "+xl;const lines=rows.map(r=>({c:r.q.color,t:(r.q.label||"")+": "+(r.q.tipFmt?r.q.tipFmt(r.d[1],r.d):TC.fmtFull(r.d[1]))}));
   let bw=tw(c,head,12.5,700);for(const l of lines)bw=Math.max(bw,tw(c,l.t,12)+18);bw+=20;const bh=14+22+lines.length*20;
   let bx=px+14,by=Math.max(p.T+4,Math.min(h.y-bh/2,p.T+p.h-bh-4));if(bx+bw>p.L+p.w)bx=px-14-bw;if(bx<p.L)bx=p.L+4;
   c.fillStyle="#0a1222f2";c.strokeStyle="#6f80a6aa";c.lineWidth=1;c.beginPath();if(c.roundRect)c.roundRect(bx,by,bw,bh,8);else c.rect(bx,by,bw,bh);c.fill();c.stroke();
   txt(c,head,bx+10,by+18,{size:12.5,weight:700,color:TH.title});
   lines.forEach((l,i)=>{const yy=by+40+i*20;c.fillStyle=l.c;c.beginPath();c.arc(bx+14,yy-4,4,0,7);c.fill();txt(c,l.t,bx+24,yy,{size:12,color:TH.text})});
   break}}
 destroy(){this.ro.disconnect()}
}
TC.Figure=Figure;

/* ---------- تبدیل مشخصات قدیمی (fn / bars / pts) به نمودار علمی ---------- */
TC.fromLegacy=P=>{
 const lab=P.l||[],xl=lab[0],yl=lab[1];
 if(P.bars){const data=P.bars.map((v,i)=>[i+1,v]);const cat={};(P.lb||P.bars.map((_,i)=>i+1)).forEach((l,i)=>cat[i+1]=l);
  return{panels:[{h:380,x:{label:xl,cat,tip:null,pad:true,nice:false,min:.4,max:P.bars.length+.6},y:Object.assign({label:yl,zero:true},P.ly?{scale:"log"}:{}),series:[{type:"bar",data,color:TH.pal[0],label:yl||"مقدار",tip:true}]}]}}
 if(P.pts){const s=[{type:"scatter",data:P.pts,color:TH.pal[0],label:yl||"داده",r:4.2}];if(P.line){const xs=P.pts.map(q=>q[0]),a=Math.min(...xs),b=Math.max(...xs);s.push({type:"line",data:[[a,P.line[0]*a+P.line[1]],[b,P.line[0]*b+P.line[1]]],color:TH.pal[2],label:"خط برازش",width:2.4})}
  return{panels:[{h:380,x:{label:xl},y:{label:yl},series:s}]}}
 const s=[{type:"line",fn:P.fn,a:P.a,b:P.b,n:360,color:TH.pal[0],label:yl||"f",width:2.6}];
 if(P.m!==undefined&&Number.isFinite(P.fn(P.m))){const y=P.fn(P.m);s.push({type:"vline",x:P.m,color:TH.pal[2],text:(xl||"x")+" = "+TC.fmtFull(P.m)});s.push({type:"note",x:P.m,y,color:TH.pal[2],text:"("+TC.fmtFull(P.m)+", "+TC.fmtFull(y)+")",dx:12,dy:-14,textColor:TH.pal[2]})}
 return{panels:[{h:380,x:{label:xl},y:{label:yl},series:s}]}};

/* ---------- ریاضیات کمکی ---------- */
TC.integrate=(f,a,b,n)=>{n=n||2000;if(n%2)n++;const h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=f(a+i*h)*(i%2?4:2);return s*h/3};

/* ---------- ابزار پنل سفارشی: فلش اندازه‌گذاری ---------- */
TC.dim=(c,x1,y1,x2,y2,text,o)=>{o=o||{};c.strokeStyle=o.color||TH.sub;c.fillStyle=o.color||TH.sub;c.lineWidth=1.4;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
 const a=Math.atan2(y2-y1,x2-x1),k=7;for(const [x,y,d] of [[x1,y1,1],[x2,y2,-1]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+d*k*Math.cos(a-.4),y+d*k*Math.sin(a-.4));c.lineTo(x+d*k*Math.cos(a+.4),y+d*k*Math.sin(a+.4));c.closePath();c.fill()}
 if(text)txt(c,text,(x1+x2)/2+(o.dx||0),(y1+y2)/2+(o.dy||-8),{size:12.5,color:o.tc||TH.title,align:"center",weight:600,halo:TH.bg})};

const st=document.createElement("style");st.textContent=".tc-wrap .tia-viz-toolbar{right:auto!important;left:8px!important;flex-direction:row!important;direction:ltr}.tc-wrap canvas{cursor:crosshair}";document.head.appendChild(st);
})();
