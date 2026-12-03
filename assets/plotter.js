/* TIA Plotter — نمودارساز تابع (شبیه Desmos/GeoGebra) روی کتابخانهٔ TC */
(function(){
"use strict";
const TC=window.TC,TH=TC.theme,txt=TC.txt,tw=TC.tw,fin=Number.isFinite,MINUS="\u2212";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sub=["₁","₂","₃","₄","₅","₆"];

class Plotter{
 constructor(canvas,opts){
  this.cv=canvas;this.wrap=canvas.parentNode;this.o=opts||{};this.fns=[];this.marks=[];this.hover=null;this.pts=new Map();
  this.view={cx:0,cy:0,sx:50,sy:50};this.inited=false;this.hidden=new Set();
  const cv=canvas;cv.style.touchAction="none";cv.style.cursor="crosshair";this.wrap.classList.add("tc-wrap");
  cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);this.pts.set(e.pointerId,this.pos(e));this.drag=this.pts.size===1?{p:this.pos(e),moved:0}:null;if(this.pts.size===2){const[a,b]=[...this.pts.values()];this.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),c:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}}});
  cv.addEventListener("pointermove",e=>{const p=this.pos(e);
   if(this.pts.has(e.pointerId))this.pts.set(e.pointerId,p);
   if(this.pts.size===2&&this.pinch){const[a,b]=[...this.pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y),c={x:(a.x+b.x)/2,y:(a.y+b.y)/2};this.zoomAt(c.x,c.y,d/this.pinch.d,1,1);this.panBy(c.x-this.pinch.c.x,c.y-this.pinch.c.y);this.pinch={d,c};return}
   if(this.drag&&this.pts.size===1){const dx=p.x-this.drag.p.x,dy=p.y-this.drag.p.y;this.drag.moved+=Math.abs(dx)+Math.abs(dy);this.panBy(dx,dy);this.drag.p=p;this.hover=null}
   else this.hover=p;this.sched()});
  const up=e=>{this.pts.delete(e.pointerId);if(this.pts.size<2)this.pinch=null;if(this.pts.size===0)this.drag=null};
  cv.addEventListener("pointerup",e=>{const mv=this.drag&&this.drag.moved;up(e);if(!mv){const p=this.pos(e);this.click(p)}});
  cv.addEventListener("pointercancel",up);cv.addEventListener("pointerleave",()=>{if(!this.drag){this.hover=null;this.sched()}});
  cv.addEventListener("wheel",e=>{e.preventDefault();const p=this.pos(e),k=Math.pow(1.0016,-e.deltaY*(e.deltaMode?30:1));this.zoomAt(p.x,p.y,k,1,1,e)},{passive:false});
  cv.addEventListener("dblclick",()=>this.reset());
  this.ro=new ResizeObserver(()=>{if(this._w!==this.wrap.clientWidth||document.fullscreenElement)this.resize()});this.ro.observe(this.wrap);
  if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener("loadingdone",()=>this.sched());
  this.resize()}
 pos(e){const r=this.cv.getBoundingClientRect();return{x:(e.clientX-r.left)*(this.W/r.width),y:(e.clientY-r.top)*(this.H/r.height)}}
 resize(){const W=Math.max(300,Math.floor(this.wrap.clientWidth||900)),fs=document.fullscreenElement,H=fs?Math.floor(window.innerHeight-20):(this.o.height||(W<640?400:560));
  const dpr=Math.min(3,window.devicePixelRatio||1),cv=this.cv;this._w=this.wrap.clientWidth;
  const first=!this.inited;this.W=W;this.H=H;this.dpr=dpr;cv.style.width="100%";cv.style.height=H+"px";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  if(first){this.inited=true;this.view.sx=this.view.sy=W/20}
  this.sched()}
 sched(){if(this._raf)return;this._raf=requestAnimationFrame(()=>{this._raf=0;this.draw()})}
 X(wx){return this.W/2+(wx-this.view.cx)*this.view.sx}
 Y(wy){return this.H/2-(wy-this.view.cy)*this.view.sy}
 wx(px){return this.view.cx+(px-this.W/2)/this.view.sx}
 wy(py){return this.view.cy-(py-this.H/2)/this.view.sy}
 panBy(dx,dy){this.view.cx-=dx/this.view.sx;this.view.cy+=dy/this.view.sy;this.sched()}
 zoomAt(px,py,k,kx,ky,e){const v=this.view,ax=this.wx(px),ay=this.wy(py);
  let fx=k,fy=k;if(e&&e.shiftKey)fy=1;if(e&&e.altKey)fx=1;
  v.sx=clamp(v.sx*fx,1e-6,1e9);v.sy=clamp(v.sy*fy,1e-6,1e9);v.cx=ax-(px-this.W/2)/v.sx;v.cy=ay+(py-this.H/2)/v.sy;this.sched()}
 reset(){this.view={cx:0,cy:0,sx:this.W/20,sy:this.W/20};this.sched()}
 /* برازش محور y: بازهٔ بیشتر دادهٔ توابع روی بازهٔ x فعلی */
 fitY(){const ys=[];const a=this.wx(0),b=this.wx(this.W);for(let i=0;i<this.fns.length;i++){const f=this.fns[i];if(!f.f||this.hidden.has(i))continue;for(let k=0;k<=400;k++){let y;try{y=f.f(a+(b-a)*k/400)}catch(e){y=NaN}if(fin(y)&&Math.abs(y)<1e12)ys.push(y)}}
  if(ys.length<2)return;ys.sort((p,q)=>p-q);const lo=ys[Math.floor(ys.length*.02)],hi=ys[Math.ceil(ys.length*.98)-1];let span=hi-lo;if(span<1e-9)span=Math.max(1,Math.abs(hi)*.2);
  this.view.cy=(hi+lo)/2;this.view.sy=this.H/(span*1.3);this.sched()}
 setFunctions(list){this.fns=list;this.sched()}

 /* ---- نمونه‌برداری و نقاط ویژه ---- */
 sampleFn(f,W,s){const ys=new Float64Array(W*s+1);for(let i=0;i<ys.length;i++){let y;try{y=f(this.wx(i/s))}catch(e){y=NaN}ys[i]=y}return ys}
 computeMarks(S){
  const out=[],W=this.W,sc=this.sc;const wxs=i=>this.wx(i/sc);
  const bis=(g,a,b)=>{let ga=g(a),gb=g(b);for(let k=0;k<60;k++){const m=(a+b)/2,gm=g(m);if(!fin(gm))return NaN;if((ga<0)===(gm<0)){a=m;ga=gm}else{b=m;gb=gm}}return(a+b)/2};
  const big=1e7;
  S.forEach((s,fi)=>{if(!s)return;const f=this.fns[fi].f,ys=s.ys;let nr=0,ne=0;
   for(let i=1;i<ys.length;i++){const a=ys[i-1],b=ys[i];
    if(fin(a)&&fin(b)&&(a===0||(a<0)!==(b<0))&&Math.abs(a)+Math.abs(b)<big){const r=a===0?wxs(i-1):bis(f,wxs(i-1),wxs(i));let fr;try{fr=f(r)}catch(e){fr=NaN}
     if(fin(r)&&fin(fr)&&Math.abs(fr)<1e-6*(1+Math.abs(a)+Math.abs(b))+1e-9&&nr<14){out.push({t:"root",fi,x:r,y:0});nr++}}
    if(i>=2){const p=ys[i-2],q=a,r=b;if(fin(p)&&fin(q)&&fin(r)){const d1=q-p,d2=r-q;if(d1*d2<0&&Math.abs(d1)+Math.abs(d2)>1e-12*(1+Math.abs(q))){
      let lo=wxs(i-2),hi=wxs(i);const mx=d1>0;for(let k=0;k<50;k++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;let f1,f2;try{f1=f(m1);f2=f(m2)}catch(e){f1=f2=NaN}if(!fin(f1)||!fin(f2))break;if((f1<f2)===mx)lo=m1;else hi=m2}
      const xe=(lo+hi)/2;let ye;try{ye=f(xe)}catch(e){ye=NaN}
      if(fin(ye)&&Math.abs(ye)<big&&Math.abs(ye-q)<Math.abs(d1)+Math.abs(d2)+1e-9&&ne<14){out.push({t:"ext",fi,x:xe,y:ye,max:mx});ne++}}}}}
  });
  /* تقاطع توابع */
  for(let a=0;a<S.length;a++)for(let b=a+1;b<S.length;b++){if(!S[a]||!S[b])continue;const fa=this.fns[a].f,fb=this.fns[b].f,ya=S[a].ys,yb=S[b].ys;let n=0;const g=u=>fa(u)-fb(u);
   for(let i=1;i<ya.length&&n<12;i++){const d0=ya[i-1]-yb[i-1],d1=ya[i]-yb[i];if(fin(d0)&&fin(d1)&&(d0===0||(d0<0)!==(d1<0))&&Math.abs(d0)+Math.abs(d1)<big){const r=d0===0?wxs(i-1):bis(g,wxs(i-1),wxs(i));let ra,rb;try{ra=fa(r);rb=fb(r)}catch(e){ra=rb=NaN}
     if(fin(r)&&fin(ra)&&fin(rb)&&Math.abs(ra-rb)<1e-6*(1+Math.abs(ra))&&Math.abs(ra)<big){out.push({t:"int",fi:a,fj:b,x:r,y:ra});n++}}}}
  const ex=1e-9*(this.W/this.view.sx),ey=1e-9*(this.H/this.view.sy);out.forEach(m=>{if(Math.abs(m.x)<ex)m.x=0;if(Math.abs(m.y)<ey)m.y=0});
  const tol=1e-6*(this.W/this.view.sx),ded=[];out.sort((p,q)=>p.x-q.x);for(const m of out){if(ded.some(d=>d.t===m.t&&d.fi===m.fi&&d.fj===m.fj&&Math.abs(d.x-m.x)<tol))continue;ded.push(m)}
  return ded}

 /* ---- رسم ---- */
 draw(){
  const cv=this.cv,c=cv.getContext("2d"),W=this.W,H=this.H;c.setTransform(this.dpr,0,0,this.dpr,0,0);
  c.fillStyle=TH.plot;c.fillRect(0,0,W,H);
  const v=this.view,x0=this.wx(0),x1=this.wx(W),y1=this.wy(0),y0=this.wy(H);
  const tx=TC.ticksLinear(x0,x1,Math.max(3,W/92)),ty=TC.ticksLinear(y0,y1,Math.max(3,H/58));
  /* شبکه */
  c.lineWidth=1;c.strokeStyle=TH.gridMinor;c.beginPath();for(const t of tx.minor){const p=Math.round(this.X(t))+.5;c.moveTo(p,0);c.lineTo(p,H)}for(const t of ty.minor){const p=Math.round(this.Y(t))+.5;c.moveTo(0,p);c.lineTo(W,p)}c.stroke();
  c.strokeStyle=TH.grid;c.beginPath();for(const t of tx.major){const p=Math.round(this.X(t))+.5;c.moveTo(p,0);c.lineTo(p,H)}for(const t of ty.major){const p=Math.round(this.Y(t))+.5;c.moveTo(0,p);c.lineTo(W,p)}c.stroke();
  /* محورها */
  const ax=this.X(0),ay=this.Y(0);c.strokeStyle=TH.zero;c.lineWidth=1.6;c.beginPath();if(ay>=0&&ay<=H){c.moveTo(0,Math.round(ay)+.5);c.lineTo(W,Math.round(ay)+.5)}if(ax>=0&&ax<=W){c.moveTo(Math.round(ax)+.5,0);c.lineTo(Math.round(ax)+.5,H)}c.stroke();
  /* برچسب‌ها (روی لبه می‌چسبند اگر محور خارج از دید باشد) */
  const halo=TH.plot,lyp=clamp(ay+17,16,H-7);
  for(const t of tx.major){if(Math.abs(t)<tx.step*1e-6)continue;const p=this.X(t),s=TC.fmt(t,tx.step),ww=tw(c,s,11.5);if(p-ww/2<3||p+ww/2>W-3)continue;txt(c,s,p,lyp,{size:11.5,color:TH.tick,align:"center",halo})}
  let lxp,al="right";if(ax<44){lxp=ax<0?8:ax+8;al="left"}else if(ax>W){lxp=W-7}else lxp=ax-8;
  for(const t of ty.major){if(Math.abs(t)<ty.step*1e-6)continue;const p=this.Y(t),s=TC.fmt(t,ty.step);if(p<10||p>H-10)continue;txt(c,s,lxp,p,{size:11.5,color:TH.tick,align:al,base:"middle",halo})}
  if(ax>=0&&ax<=W&&ay>=0&&ay<=H)txt(c,"0",ax-8,ay+17,{size:11.5,color:TH.tick,align:"right",halo});
  if(ay>=0&&ay<=H)txt(c,"x",W-12,ay-9,{size:13,color:TH.sub,align:"right",weight:700,halo});
  if(ax>=0&&ax<=W)txt(c,"y",ax+10,16,{size:13,color:TH.sub,align:"left",weight:700,halo});
  /* توابع */
  this.sc=1;const S=[],pal=TH.pal;
  this.fns.forEach((fn,i)=>{if(!fn.f||this.hidden.has(i)){S.push(null);return}
   const ys=this.sampleFn(fn.f,W,this.sc);S.push({ys});
   c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.strokeStyle=fn.color||pal[i%pal.length];c.lineWidth=2.6;c.lineJoin="round";c.lineCap="round";c.beginPath();
   let on=false,pyp=0,ypp=0,xpp=0;const lim=1e5;
   for(let k=0;k<ys.length;k++){const y=ys[k],px=k/this.sc;if(!fin(y)){on=false;continue}const py=this.Y(y);if(Math.abs(py)>lim){on=false;continue}
    if(on&&Math.abs(py-pyp)>H*1.1){let ym;try{ym=fn.f(this.wx((px+xpp)/2))}catch(e){ym=NaN}const lo=Math.min(y,ypp),hi=Math.max(y,ypp);if(!(fin(ym)&&ym>=lo-1e-9&&ym<=hi+1e-9))on=false}
    if(on)c.lineTo(px,py);else c.moveTo(px,py);on=true;pyp=py;ypp=y;xpp=px}
   c.stroke();c.restore()});
  /* نقاط ویژه */
  const marks=this.computeMarks(S);this.marks=marks;
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
  for(const m of marks){const px=this.X(m.x),py=this.Y(m.y);if(px<-10||px>W+10||py<-10||py>H+10)continue;const col=this.fns[m.fi].color||pal[m.fi%pal.length];
   c.lineWidth=2;if(m.t==="root"){c.fillStyle=TH.plot;c.strokeStyle=col;c.beginPath();c.arc(px,py,4.6,0,7);c.fill();c.stroke()}
   else if(m.t==="ext"){c.fillStyle=col;c.strokeStyle=TH.plot;c.beginPath();c.moveTo(px,py-6);c.lineTo(px+6,py);c.lineTo(px,py+6);c.lineTo(px-6,py);c.closePath();c.fill();c.stroke()}
   else{c.fillStyle="#fff";c.strokeStyle=TH.pal[2];c.beginPath();c.arc(px,py,5.4,0,7);c.fill();c.stroke()}}
  c.restore();
  /* راهنما */
  this.legBoxes=[];let ly=14;
  this.fns.forEach((fn,i)=>{const label=W<520?"f"+sub[fn.n!=null?fn.n:i]:"f"+sub[fn.n!=null?fn.n:i]+"(x) = "+fn.expr,w=tw(c,label,12.5,500)+46;const x=W-w-10,off=this.hidden.has(i)||!fn.f;
   c.globalAlpha=off?.45:1;c.fillStyle="#0a1222d9";c.strokeStyle="#3a4a6c";c.lineWidth=1;c.beginPath();if(c.roundRect)c.roundRect(x,ly,w,26,8);else c.rect(x,ly,w,26);c.fill();c.stroke();
   const col=fn.color||pal[i%pal.length];c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x+10,ly+13);c.lineTo(x+28,ly+13);c.stroke();
   txt(c,label,x+36,ly+13.5,{size:12.5,color:fn.err?TH.pal[4]:TH.text,align:"left",base:"middle",weight:500,dir:"ltr"});c.globalAlpha=1;this.legBoxes.push({x,y:ly,w,h:26,i});ly+=32});
  /* نشانگر */
  this.base=null;
  const hv=this.hover;if(hv&&!this.drag){
   let near=null,nd=14;for(const m of marks){if(this.hidden.has(m.fi))continue;const d=Math.hypot(this.X(m.x)-hv.x,this.Y(m.y)-hv.y);if(d<nd){nd=d;near=m}}
   if(near){const px=this.X(near.x),py=this.Y(near.y);c.strokeStyle="#ffffff88";c.setLineDash([4,4]);c.lineWidth=1;c.beginPath();c.moveTo(px,py);c.lineTo(px,ay>=0&&ay<=H?ay:H);c.moveTo(px,py);c.lineTo(ax>=0&&ax<=W?ax:0,py);c.stroke();c.setLineDash([]);
    const kind={root:"ریشه",ext:near.max?"بیشینهٔ موضعی":"کمینهٔ موضعی",int:"نقطهٔ تقاطع"}[near.t];this.tip(c,px,py,kind,[{c:"#fff",t:"("+TC.fmtFull(near.x)+", "+TC.fmtFull(near.y)+")"}])}
   else{const wx=this.wx(hv.x);c.strokeStyle="#ffffff40";c.lineWidth=1;c.beginPath();c.moveTo(Math.round(hv.x)+.5,0);c.lineTo(Math.round(hv.x)+.5,H);c.stroke();
    const rows=[];this.fns.forEach((fn,i)=>{if(!fn.f||this.hidden.has(i))return;let y;try{y=fn.f(wx)}catch(e){y=NaN}const col=fn.color||pal[i%pal.length];rows.push({c:col,t:"f"+sub[fn.n!=null?fn.n:i]+" = "+(fin(y)?TC.fmtFull(y):"تعریف‌نشده"),y});if(fin(y)){const py=this.Y(y);if(py>=0&&py<=H){c.fillStyle=col;c.strokeStyle="#fff";c.lineWidth=1.6;c.beginPath();c.arc(hv.x,py,4.8,0,7);c.fill();c.stroke()}}});
    if(rows.length)this.tip(c,hv.x,hv.y,"x = "+TC.fmtFull(wx),rows)}}
  if(this.o.onMarks)this.o.onMarks(marks,this)}
 tip(c,px,py,head,rows){let bw=tw(c,head,12.5,700);for(const r of rows)bw=Math.max(bw,tw(c,r.t,12)+18);bw+=22;const bh=16+22+rows.length*20-(rows.length?0:0);
  let bx=px+16,by=py-bh-12;if(by<4)by=py+16;if(bx+bw>this.W-4)bx=px-16-bw;if(bx<4)bx=4;if(by+bh>this.H-4)by=this.H-bh-4;
  c.fillStyle="#0a1222f2";c.strokeStyle="#7081a8cc";c.lineWidth=1;c.beginPath();if(c.roundRect)c.roundRect(bx,by,bw,bh,8);else c.rect(bx,by,bw,bh);c.fill();c.stroke();
  txt(c,head,bx+11,by+19,{size:12.5,weight:700,color:TH.title});rows.forEach((r,i)=>{const yy=by+41+i*20;c.fillStyle=r.c;c.beginPath();c.arc(bx+15,yy-4,4,0,7);c.fill();txt(c,r.t,bx+26,yy,{size:12,color:TH.text,dir:"ltr"})})}
 click(p){for(const b of this.legBoxes||[])if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){this.hidden.has(b.i)?this.hidden.delete(b.i):this.hidden.add(b.i);this.sched();return}}
 destroy(){this.ro.disconnect()}
}
TC.Plotter=Plotter;
})();
