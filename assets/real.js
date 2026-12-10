/* کتابخانهٔ نقاشی واقع‌گرایانه: شیشه‌آلات آزمایشگاه، قطعه‌های برقی، کانی‌ها و سنگ‌ها، کرهٔ سایه‌دار.
   همه‌چیز با شیب رنگ، سایه، بازتاب و بافت روی بوم دوبعدی ساخته می‌شود (بدون تصویر بیرونی). */
(()=>{
const R={};
const light=()=>document.body.classList.contains("light");
const lg=(x,a,b,c,d,st)=>{const g=x.createLinearGradient(a,b,c,d);st.forEach(s=>g.addColorStop(s[0],s[1]));return g};
const rg=(x,a,b,r0,c,d,r1,st)=>{const g=x.createRadialGradient(a,b,r0,c,d,r1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g};
const rnd=s=>{let t=s|0||1;return()=>{t=(t*1664525+1013904223)|0;return((t>>>8)&0xffff)/65536}};
const mix=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v)));let r=n>>16,g=n>>8&255,b=n&255;if(k>=0){r+=(255-r)*k;g+=(255-g)*k;b+=(255-b)*k}else{r*=1+k;g*=1+k;b*=1+k}return "#"+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
R.mix=mix;R.rgba=rgba;

/* ---------- محیط ---------- */
R.bench=(x,W,H,hz)=>{hz=hz||H*.7;const L=light();
 x.fillStyle=lg(x,0,0,0,hz,L?[[0,"#e9eef8"],[1,"#cdd7ea"]]:[[0,"#141c2e"],[1,"#26324d"]]);x.fillRect(0,0,W,hz);
 x.strokeStyle=L?"#ffffff66":"#ffffff0a";x.lineWidth=1;for(let i=0;i<=W;i+=70){x.beginPath();x.moveTo(i,0);x.lineTo(i,hz);x.stroke()}for(let j=0;j<hz;j+=70){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
 x.fillStyle=lg(x,0,hz,0,H,L?[[0,"#f0ebe0"],[.15,"#ddd5c4"],[1,"#b8ae98"]]:[[0,"#3d4559"],[.15,"#2e3547"],[1,"#1b2030"]]);x.fillRect(0,hz,W,H-hz);
 x.fillStyle=L?"#ffffffaa":"#ffffff22";x.fillRect(0,hz,W,2);x.fillStyle="#0004";x.fillRect(0,hz+2,W,5);
 const v=rg(x,W/2,H*.45,H*.2,W/2,H*.5,W*.75,[[0,"#0000"],[1,L?"#0003":"#0007"]]);x.fillStyle=v;x.fillRect(0,0,W,H)};
R.shadow=(x,cx,cy,w,h,a)=>{x.save();x.translate(cx,cy);x.scale(1,h/w);x.fillStyle=rg(x,0,0,0,0,0,w,[[0,`rgba(0,0,0,${a||.45})`],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(0,0,w,0,7);x.fill();x.restore()};
R.sphere=(x,cx,cy,r,col,a)=>{x.save();if(a!=null)x.globalAlpha=a;x.fillStyle=rg(x,cx-r*.38,cy-r*.42,r*.05,cx,cy,r,[[0,mix(col,.75)],[.35,mix(col,.12)],[.8,col],[1,mix(col,-.55)]]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.ellipse(cx-r*.34,cy-r*.4,r*.2,r*.12,-.6,0,7);x.fill();x.restore()};

/* ---------- شیشه‌آلات ---------- */
const glassFill=(x,x0,x1,y0,y1)=>x.fillStyle=lg(x,x0,0,x1,0,[[0,"rgba(255,255,255,.34)"],[.12,"rgba(255,255,255,.1)"],[.5,"rgba(255,255,255,.03)"],[.88,"rgba(255,255,255,.1)"],[1,"rgba(255,255,255,.3)"]]);
const liquid=(x,pathFn,x0,x1,top,bot,fill,col,a)=>{if(fill<=0)return;const ly=bot-(bot-top)*fill;x.save();pathFn();x.clip();
 x.fillStyle=lg(x,0,ly,0,bot,[[0,rgba(col,(a||.8)*.9)],[1,rgba(mix(col,-.35),a||.9)]]);x.fillRect(x0-4,ly,x1-x0+8,bot-ly+4);
 x.fillStyle=lg(x,x0,0,x1,0,[[0,"rgba(255,255,255,.25)"],[.2,"rgba(255,255,255,0)"],[.8,"rgba(0,0,0,0)"],[1,"rgba(255,255,255,.2)"]]);x.fillRect(x0,ly,x1-x0,bot-ly);
 const w=x1-x0;x.fillStyle=rgba(mix(col,.4),.85);x.beginPath();x.ellipse((x0+x1)/2,ly,w/2,Math.max(2,w*.035),0,0,7);x.fill();x.restore();return ly};
const label=(x,t,cx,y)=>{if(!t)return;x.save();x.font="13px Vazirmatn,Tahoma,sans-serif";x.textAlign="center";x.fillStyle=light()?"#1d2740":"#dfe7fa";x.fillText(t,cx,y);x.restore()};
const ticks=(x,xr,top,bot,n,max,side)=>{x.save();x.strokeStyle="rgba(255,255,255,.55)";x.fillStyle="rgba(255,255,255,.55)";x.font="9px Vazirmatn,Tahoma";x.lineWidth=1;for(let i=1;i<=n;i++){const y=bot-(bot-top)*i/n/1.04,l=i%2===0?14:8;x.beginPath();x.moveTo(xr,y);x.lineTo(xr+side*l,y);x.stroke();if(i%2===0&&max){x.textAlign=side>0?"left":"right";x.fillText(String(Math.round(max*i/n)).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d]),xr+side*(l+3),y+3)}}x.restore()};
R.beaker=(x,cx,top,w,h,o)=>{o=o||{};const x0=cx-w/2,x1=cx+w/2,bot=top+h,r=Math.min(14,w*.08);
 const P=()=>{x.beginPath();x.moveTo(x0-4,top-3);x.quadraticCurveTo(x0,top,x0,top+8);x.lineTo(x0,bot-r);x.quadraticCurveTo(x0,bot,x0+r,bot);x.lineTo(x1-r,bot);x.quadraticCurveTo(x1,bot,x1,bot-r);x.lineTo(x1,top);x.lineTo(x1,top)};
 R.shadow(x,cx+8,bot+4,w*.62,w*.09,.5);
 const full=()=>{P();x.closePath()};
 x.save();full();glassFill(x,x0,x1);x.fill();x.restore();
 liquid(x,full,x0,x1,top+h*.06,bot-3,o.fill==null?.6:o.fill,o.color||"#4aa3ff",o.alpha);
 x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2;P();x.stroke();x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=5;x.beginPath();x.moveTo(x0+7,top+14);x.lineTo(x0+7,bot-16);x.stroke();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1.5;x.beginPath();x.ellipse(cx,top,w/2,w*.035,0,0,7);x.stroke();
 x.fillStyle="rgba(255,255,255,.18)";x.beginPath();x.ellipse(cx,bot-2,w/2-r,w*.03,0,0,7);x.fill();x.restore();
 if(o.ticks!==false)ticks(x,x1-1,top+h*.08,bot-6,10,o.max||250,-1);
 label(x,o.label,cx,bot+24)};
R.flask=(x,cx,top,w,h,o)=>{o=o||{};const nw=w*.26,nh=h*.34,x0=cx-w/2,x1=cx+w/2,bot=top+h,r=10;
 const P=()=>{x.beginPath();x.moveTo(cx-nw/2-5,top-2);x.lineTo(cx-nw/2,top);x.lineTo(cx-nw/2,top+nh);x.lineTo(x0+3,bot-r);x.quadraticCurveTo(x0-2,bot,x0+r+4,bot);x.lineTo(x1-r-4,bot);x.quadraticCurveTo(x1+2,bot,x1-3,bot-r);x.lineTo(cx+nw/2,top+nh);x.lineTo(cx+nw/2,top);x.lineTo(cx+nw/2+5,top-2);x.closePath()};
 R.shadow(x,cx+8,bot+4,w*.6,w*.08,.5);
 x.save();P();glassFill(x,x0,x1);x.fill();x.restore();
 liquid(x,P,x0,x1,top+nh*.9,bot-3,o.fill==null?.4:o.fill,o.color||"#4aa3ff",o.alpha);
 x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2;P();x.stroke();x.strokeStyle="rgba(255,255,255,.22)";x.lineWidth=5;x.beginPath();x.moveTo(cx-nw/2+5,top+10);x.lineTo(cx-nw/2+5,top+nh);x.lineTo(x0+16,bot-20);x.stroke();x.restore();
 label(x,o.label,cx,bot+24)};
R.tube=(x,cx,top,w,h,o)=>{o=o||{};const x0=cx-w/2,x1=cx+w/2,bot=top+h;
 const P=()=>{x.beginPath();x.moveTo(x0,top);x.lineTo(x0,bot-w/2);x.arc(cx,bot-w/2,w/2,Math.PI,0,true);x.lineTo(x1,top);x.closePath()};
 R.shadow(x,cx+4,bot+3,w*.8,w*.14,.4);
 x.save();P();glassFill(x,x0,x1);x.fill();x.restore();
 liquid(x,P,x0,x1,top+h*.1,bot,o.fill==null?.6:o.fill,o.color||"#4aa3ff",o.alpha);
 x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2;P();x.stroke();x.beginPath();x.ellipse(cx,top,w/2,w*.1,0,0,7);x.strokeStyle="rgba(255,255,255,.55)";x.stroke();x.strokeStyle="rgba(255,255,255,.28)";x.lineWidth=3;x.beginPath();x.moveTo(x0+4,top+8);x.lineTo(x0+4,bot-w/2);x.stroke();x.restore();
 label(x,o.label,cx,bot+22)};
R.cylinder=(x,cx,top,w,h,o)=>{o=o||{};const x0=cx-w/2,x1=cx+w/2,bot=top+h;
 const P=()=>{x.beginPath();x.rect(x0,top,w,h)};
 R.shadow(x,cx+6,bot+10,w*1.2,w*.18,.45);
 x.fillStyle=lg(x,cx-w*.9,0,cx+w*.9,0,[[0,"#8c96ad"],[.4,"#dfe6f5"],[1,"#7a8499"]]);x.beginPath();x.ellipse(cx,bot+6,w*.85,w*.22,0,0,7);x.fill();
 x.save();P();glassFill(x,x0,x1);x.fill();x.restore();liquid(x,P,x0,x1,top+4,bot,o.fill==null?.5:o.fill,o.color||"#4aa3ff",o.alpha);
 x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2;x.strokeRect(x0,top,w,h);x.beginPath();x.ellipse(cx,top,w/2,w*.1,0,0,7);x.stroke();x.restore();
 ticks(x,x1,top+8,bot,20,o.max||100,-1);label(x,o.label,cx,bot+38)};
R.flame=(x,cx,y,s,t,blue)=>{t=t||0;const f=1+.06*Math.sin(t*14)+.04*Math.sin(t*23);x.save();x.translate(cx,y);
 x.fillStyle=rg(x,0,-s*.5,0,0,-s*.5,s*1.8,[[0,"rgba(255,170,60,.35)"],[1,"rgba(255,120,30,0)"]]);x.beginPath();x.arc(0,-s*.5,s*1.8,0,7);x.fill();
 const shape=(k,col0,col1)=>{x.fillStyle=lg(x,0,0,0,-s*1.5*k*f,[[0,col0],[1,col1]]);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-s*.75*k,-s*.35*k,-s*.45*k,-s*1.05*k,Math.sin(t*9)*s*.08,-s*1.5*k*f);x.bezierCurveTo(s*.45*k,-s*1.05*k,s*.75*k,-s*.35*k,0,0);x.fill()};
 if(blue){shape(1,"rgba(70,120,255,.9)","rgba(150,200,255,.35)");shape(.66,"rgba(120,175,255,.95)","rgba(210,235,255,.6)");shape(.32,"rgba(200,230,255,.95)","rgba(255,255,255,.8)")}else{shape(1,"rgba(255,150,40,.95)","rgba(255,230,120,.55)");shape(.66,"rgba(255,230,140,.95)","rgba(255,255,230,.7)");shape(.32,"rgba(90,150,255,.95)","rgba(170,210,255,.8)")}x.restore()};
R.bubbles=(x,cx,y0,w,h,t,n)=>{const r=rnd(7);for(let i=0;i<(n||14);i++){const sp=.25+r()*.4,ph=(t*sp+r())%1,bx=cx+(r()-.5)*w+Math.sin(t*3+i)*3,by=y0-ph*h,br=1.5+r()*3;x.fillStyle="rgba(255,255,255,.28)";x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1;x.beginPath();x.arc(bx,by,br,0,7);x.fill();x.stroke()}};
R.thermometer=(x,cx,top,h,val,min,max,col)=>{min=min==null?0:min;max=max==null?100:max;const w=14,bot=top+h,f=Math.max(0,Math.min(1,(val-min)/(max-min)));
 x.save();x.fillStyle=lg(x,cx-w,0,cx+w,0,[[0,"rgba(255,255,255,.4)"],[.5,"rgba(255,255,255,.08)"],[1,"rgba(255,255,255,.3)"]]);x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.5;x.beginPath();x.moveTo(cx-w/2,top);x.lineTo(cx-w/2,bot-12);x.arc(cx,bot,w*.9,Math.PI*1.18,Math.PI*1.82,true);x.lineTo(cx+w/2,top);x.closePath();x.fill();x.stroke();
 x.fillStyle=col||"#e8423f";x.beginPath();x.arc(cx,bot,w*.7,0,7);x.fill();x.fillRect(cx-2.5,bot-(bot-top-14)*f-0,5,(bot-top-14)*f);
 x.strokeStyle="rgba(255,255,255,.6)";x.fillStyle="rgba(255,255,255,.7)";x.font="9px Vazirmatn,Tahoma";for(let i=0;i<=10;i++){const y=bot-14-(bot-top-28)*i/10;x.beginPath();x.moveTo(cx+w/2,y);x.lineTo(cx+w/2+(i%5?5:9),y);x.stroke();if(i%5===0){x.textAlign="left";x.fillText(String(Math.round(min+(max-min)*i/10)).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d]),cx+w/2+12,y+3)}}x.restore()};
R.pipette=(x,cx,top,h,o)=>{o=o||{};x.save();x.fillStyle=lg(x,cx-8,0,cx+8,0,[[0,"rgba(255,255,255,.4)"],[.5,"rgba(255,255,255,.08)"],[1,"rgba(255,255,255,.3)"]]);x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.5;x.beginPath();x.moveTo(cx-6,top+28);x.lineTo(cx-6,top+h-14);x.lineTo(cx,top+h);x.lineTo(cx+6,top+h-14);x.lineTo(cx+6,top+28);x.closePath();x.fill();x.stroke();
 x.fillStyle=lg(x,cx-12,0,cx+12,0,[[0,"#2a2a2f"],[.4,"#555864"],[1,"#1b1b20"]]);x.beginPath();x.ellipse(cx,top+10,12,16,0,0,7);x.fill();if(o.col){x.fillStyle=rgba(o.col,.9);x.fillRect(cx-4,top+h*.6,8,h*.4-14)}x.restore()};

/* ---------- برق ---------- */
R.wire=(x,pts,col)=>{col=col||"#c8793a";x.save();x.lineCap="round";x.lineJoin="round";[[8,"#0006"],[6.5,mix(col,-.45)],[4.5,col],[1.5,mix(col,.6)]].forEach(([w,c],i)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();pts.forEach((p,j)=>j?x.lineTo(p[0],p[1]+(i===0?3:0)):x.moveTo(p[0],p[1]+(i===0?3:0)));x.stroke()});x.restore()};
R.battery=(x,cx,cy,w,h,o)=>{o=o||{};R.shadow(x,cx+4,cy+h/2+4,w*.8,w*.14,.4);x.save();x.translate(cx,cy);
 x.fillStyle=lg(x,-w/2,0,w/2,0,[[0,"#7b8190"],[.25,"#e8ebf3"],[.6,"#9aa1b2"],[1,"#5a6070"]]);x.beginPath();x.roundRect(-w/2,-h/2,w,h,w*.18);x.fill();
 x.fillStyle=lg(x,-w/2,0,w/2,0,[[0,"#1b6b3a"],[.3,"#3ec77a"],[.7,"#1f8f50"],[1,"#0f4a28"]]);x.fillRect(-w/2,-h/2+h*.12,w,h*.76);
 x.fillStyle=lg(x,-w*.2,0,w*.2,0,[[0,"#8a8f9d"],[.5,"#eef0f6"],[1,"#7e8493"]]);x.beginPath();x.roundRect(-w*.2,-h/2-9,w*.4,11,3);x.fill();
 x.fillStyle="#fff";x.font="bold "+Math.round(w*.34)+"px Vazirmatn,Tahoma";x.textAlign="center";x.fillText((o.volt||"1.5").toString().replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d])+" V",0,h*.06);x.font="bold "+Math.round(w*.3)+"px Tahoma";x.fillText("+",0,-h/2+h*.3);x.fillText("−",0,h/2-h*.08);x.restore()};
R.bulb=(x,cx,cy,r,glow)=>{glow=Math.max(0,Math.min(1,glow||0));x.save();
 if(glow>0){x.fillStyle=rg(x,cx,cy,r*.2,cx,cy,r*3.2,[[0,`rgba(255,230,140,${.65*glow})`],[1,"rgba(255,200,60,0)"]]);x.beginPath();x.arc(cx,cy,r*3.2,0,7);x.fill()}
 x.fillStyle=lg(x,cx-r,0,cx+r,0,[[0,"#5c6272"],[.3,"#d9dce6"],[.6,"#8b90a0"],[1,"#454a58"]]);x.fillRect(cx-r*.5,cy+r*.85,r,r*.7);x.strokeStyle="#0005";for(let i=0;i<4;i++){x.beginPath();x.moveTo(cx-r*.5,cy+r*(.95+i*.16));x.lineTo(cx+r*.5,cy+r*(.95+i*.16));x.stroke()}
 x.fillStyle="#2a2a30";x.fillRect(cx-r*.2,cy+r*1.5,r*.4,r*.15);
 x.fillStyle=rg(x,cx-r*.3,cy-r*.3,r*.1,cx,cy,r*1.1,[[0,`rgba(255,255,255,${.5+.3*glow})`],[.5,glow?`rgba(255,235,170,${.35+.4*glow})`:"rgba(210,225,255,.16)"],[1,glow?`rgba(255,200,90,${.5*glow+.15})`:"rgba(160,185,230,.28)"]]);
 x.beginPath();x.arc(cx,cy,r,Math.PI*.78,Math.PI*2.22);x.lineTo(cx+r*.5,cy+r*.9);x.lineTo(cx-r*.5,cy+r*.9);x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.5;x.stroke();
 x.strokeStyle=glow?`rgb(255,${200+55*glow|0},${120+100*glow|0})`:"#8a8f9d";x.lineWidth=glow?2.4:1.6;x.beginPath();x.moveTo(cx-r*.22,cy+r*.85);x.lineTo(cx-r*.22,cy-r*.05);for(let i=0;i<5;i++)x.lineTo(cx-r*.22+(i+1)*r*.09,cy-r*.12+(i%2?.14:-.02)*r);x.lineTo(cx+r*.22,cy-r*.05);x.lineTo(cx+r*.22,cy+r*.85);x.stroke();x.restore()};
const BAND=["#111","#7a4a21","#d62e2e","#f08c1e","#f2d21e","#2fa84f","#2f6fd6","#8a3fc0","#8d8f98","#f3f3f3"];
R.resistor=(x,cx,cy,len,ohm,lab)=>{len=len||110;const hh=len*.22;x.save();R.shadow(x,cx,cy+hh+6,len*.5,len*.05,.35);
 x.strokeStyle="#9aa1b2";x.lineWidth=3;x.beginPath();x.moveTo(cx-len*.8,cy);x.lineTo(cx-len/2,cy);x.moveTo(cx+len/2,cy);x.lineTo(cx+len*.8,cy);x.stroke();
 x.fillStyle=lg(x,0,cy-hh,0,cy+hh,[[0,"#f3e3b8"],[.45,"#d9bd7c"],[1,"#8f7640"]]);x.beginPath();x.moveTo(cx-len/2+hh*.4,cy-hh*.75);x.quadraticCurveTo(cx-len/2,cy-hh*.75,cx-len/2,cy-hh*.2);x.lineTo(cx-len/2,cy+hh*.2);x.quadraticCurveTo(cx-len/2,cy+hh*.75,cx-len/2+hh*.4,cy+hh*.75);x.lineTo(cx-len*.22,cy+hh*.45);x.lineTo(cx+len*.22,cy+hh*.45);x.lineTo(cx+len/2-hh*.4,cy+hh*.75);x.quadraticCurveTo(cx+len/2,cy+hh*.75,cx+len/2,cy+hh*.2);x.lineTo(cx+len/2,cy-hh*.2);x.quadraticCurveTo(cx+len/2,cy-hh*.75,cx+len/2-hh*.4,cy-hh*.75);x.lineTo(cx+len*.22,cy-hh*.45);x.lineTo(cx-len*.22,cy-hh*.45);x.closePath();x.fill();
 let v=Math.max(1,ohm||100),e=Math.floor(Math.log10(v));if(e<1)e=1;const d=Math.round(v/Math.pow(10,e-1)),d1=Math.floor(d/10)%10,d2=d%10,mul=Math.max(0,Math.min(9,e-1));
 [[-.3,d1],[-.15,d2],[0,mul]].forEach(([k,b])=>{x.fillStyle=BAND[b];x.fillRect(cx+len*k-4,cy-hh*.5,8,hh)});x.fillStyle="#d4af37";x.fillRect(cx+len*.28-4,cy-hh*.5,8,hh);
 x.fillStyle="rgba(255,255,255,.35)";x.fillRect(cx-len*.3,cy-hh*.42,len*.6,3);if(lab){x.font="12px Vazirmatn,Tahoma";x.textAlign="center";x.fillStyle=light()?"#1d2740":"#dfe7fa";x.fillText(lab,cx,cy+hh+24)}x.restore()};
R.switch=(x,cx,cy,on)=>{x.save();x.fillStyle=lg(x,0,cy-8,0,cy+14,[[0,"#3a2a1f"],[1,"#1c140e"]]);x.beginPath();x.roundRect(cx-36,cy,72,13,3);x.fill();
 [-26,26].forEach(o=>{x.fillStyle=lg(x,cx+o-8,0,cx+o+8,0,[[0,"#a06a2c"],[.5,"#f0c070"],[1,"#7d4f1f"]]);x.beginPath();x.arc(cx+o,cy,8,0,7);x.fill()});
 x.translate(cx-26,cy);x.rotate(on?0:-.55);x.fillStyle=lg(x,0,-4,0,4,[[0,"#e8ebf3"],[1,"#8b91a1"]]);x.fillRect(0,-3,54,6);x.fillStyle="#b3262e";x.beginPath();x.roundRect(22,-13,22,11,3);x.fill();x.restore()};
R.meter=(x,cx,cy,r,val,max,unit,lab)=>{x.save();x.fillStyle=lg(x,cx-r,cy-r,cx+r,cy+r,[[0,"#d5d9e3"],[.5,"#6e7485"],[1,"#2f3340"]]);x.beginPath();x.arc(cx,cy,r+8,0,7);x.fill();
 x.fillStyle=rg(x,cx-r*.2,cy-r*.3,r*.1,cx,cy,r,[[0,"#ffffff"],[1,"#dcdfe6"]]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
 const a0=Math.PI*1.2,a1=Math.PI*1.8,ang=v=>a0+(a1-a0)*Math.max(0,Math.min(1,v/max));x.strokeStyle="#1d2433";x.fillStyle="#1d2433";x.font=`${Math.round(r*.14)}px Vazirmatn,Tahoma`;x.textAlign="center";
 for(let i=0;i<=20;i++){const a=a0+(a1-a0)*i/20,l=i%5?.07:.14;x.lineWidth=i%5?1:2;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82+r*.55);x.lineTo(cx+Math.cos(a)*r*(.82-l),cy+Math.sin(a)*r*(.82-l)+r*.55);x.stroke();if(i%5===0)x.fillText(String(+(max*i/20).toFixed(max<10?1:0)).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d]).replace(".","٫"),cx+Math.cos(a)*r*.58,cy+Math.sin(a)*r*.58+r*.55+4)}
 x.font=`bold ${Math.round(r*.3)}px Tahoma`;x.fillText(unit||"A",cx,cy+r*.3);x.font=`${Math.round(r*.13)}px Vazirmatn,Tahoma`;if(lab)x.fillText(lab,cx,cy+r*.8);
 const a=ang(val);x.strokeStyle="#c0262e";x.lineWidth=2.4;x.beginPath();x.moveTo(cx,cy+r*.55);x.lineTo(cx+Math.cos(a)*r*.86,cy+r*.55+Math.sin(a)*r*.86);x.stroke();x.fillStyle="#222";x.beginPath();x.arc(cx,cy+r*.55,r*.06,0,7);x.fill();
 x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.ellipse(cx-r*.15,cy-r*.45,r*.62,r*.3,-.2,0,7);x.fill();x.restore()};
R.magnet=(x,cx,cy,w,h,flip)=>{x.save();x.translate(cx,cy);R.shadow(x,0,h/2+6,w*.5,h*.15,.4);const a=flip?"#2f6fd6":"#d62e2e",b=flip?"#d62e2e":"#2f6fd6";
 [[-w/2,0,a,flip?"S":"N"],[0,w/2,b,flip?"N":"S"]].forEach(([x0,x1,c,l])=>{x.fillStyle=lg(x,0,-h/2,0,h/2,[[0,mix(c,.45)],[.4,c],[1,mix(c,-.5)]]);x.fillRect(x0,-h/2,x1-x0,h);x.fillStyle="rgba(255,255,255,.9)";x.font=`bold ${Math.round(h*.55)}px Tahoma`;x.textAlign="center";x.fillText(l,(x0+x1)/2,h*.2)});
 x.fillStyle="rgba(255,255,255,.28)";x.fillRect(-w/2,-h/2+2,w,h*.12);x.restore()};
R.compass=(x,cx,cy,r,ang)=>{x.save();x.fillStyle=lg(x,cx-r,cy-r,cx+r,cy+r,[[0,"#e6e9f1"],[.5,"#6f7587"],[1,"#2a2e3a"]]);x.beginPath();x.arc(cx,cy,r+5,0,7);x.fill();x.fillStyle=rg(x,cx,cy,0,cx,cy,r,[[0,"#fbfcff"],[1,"#d8deec"]]);x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
 x.fillStyle="#26304a";x.font=`bold ${Math.round(r*.2)}px Tahoma`;x.textAlign="center";[["N",0],["E",1],["S",2],["W",3]].forEach(([t,k])=>x.fillText(t,cx+Math.sin(k*Math.PI/2)*r*.78,cy-Math.cos(k*Math.PI/2)*r*.78+r*.07));
 x.translate(cx,cy);x.rotate(ang||0);x.fillStyle="#c9252d";x.beginPath();x.moveTo(0,-r*.7);x.lineTo(r*.1,0);x.lineTo(-r*.1,0);x.fill();x.fillStyle="#f4f4f6";x.strokeStyle="#9aa";x.lineWidth=.5;x.beginPath();x.moveTo(0,r*.7);x.lineTo(r*.1,0);x.lineTo(-r*.1,0);x.fill();x.stroke();x.fillStyle="#333";x.beginPath();x.arc(0,0,r*.06,0,7);x.fill();x.restore()};
R.electroscope=(x,cx,cy,s,leafAng,charge)=>{s=s||1;x.save();x.translate(cx,cy);x.scale(s,s);R.shadow(x,0,128,90,16,.4);
 x.fillStyle=lg(x,-70,0,70,0,[[0,"#6b4a2a"],[.5,"#b07a43"],[1,"#52371d"]]);x.beginPath();x.roundRect(-72,118,144,14,4);x.fill();
 const P=()=>{x.beginPath();x.moveTo(-62,-40);x.lineTo(-62,90);x.quadraticCurveTo(-62,118,-34,118);x.lineTo(34,118);x.quadraticCurveTo(62,118,62,90);x.lineTo(62,-40);x.quadraticCurveTo(0,-60,-62,-40);x.closePath()};
 x.fillStyle=lg(x,-62,0,62,0,[[0,"rgba(255,255,255,.3)"],[.2,"rgba(255,255,255,.07)"],[.8,"rgba(255,255,255,.05)"],[1,"rgba(255,255,255,.28)"]]);P();x.fill();
 x.strokeStyle="#c9ccd6";x.lineWidth=5;x.beginPath();x.moveTo(0,-118);x.lineTo(0,18);x.stroke();x.fillStyle=rg(x,-5,-128,2,0,-124,14,[[0,"#fff"],[1,"#8a90a2"]]);x.beginPath();x.arc(0,-124,13,0,7);x.fill();
 x.fillStyle="#222";x.fillRect(-9,-46,18,16);
 const la=leafAng||0;[-1,1].forEach(sd=>{x.save();x.translate(0,18);x.rotate(sd*la);x.fillStyle=lg(x,0,0,0,70,[[0,"#f7d56a"],[1,"#c99a24"]]);x.fillRect(-2,0,4,70);x.restore()});
 x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2;P();x.stroke();x.restore()};
R.rod=(x,x0,y0,x1,y1,kind)=>{x.save();x.lineCap="round";const col=kind==="glass"?["rgba(190,225,255,.55)","rgba(255,255,255,.8)","rgba(130,170,210,.5)"]:kind==="ebonite"?["#2b2b30","#6a6a76","#16161a"]:["#b87333","#f0c28e","#7d4a1e"];
 const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;x.lineWidth=18;x.strokeStyle=col[2];x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.lineWidth=12;x.strokeStyle=col[0];x.stroke();x.lineWidth=4;x.strokeStyle=col[1];x.beginPath();x.moveTo(x0+nx*-3,y0+ny*-3);x.lineTo(x1+nx*-3,y1+ny*-3);x.stroke();x.restore()};

/* ---------- کانی و سنگ ---------- */
const poly=(x,pts,fill,stroke)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=stroke||"rgba(0,0,0,.28)";x.lineWidth=1;x.stroke()};
R.crystal=(x,kind,cx,cy,s,seed)=>{const rr=rnd(seed||3);const PRISM={amethyst:["#b27ad8","#7e4aa8","#e7c9f7","#a46fcb"],topaz:["#f2c26b","#c28a2e","#fbe3a8","#e0a948"],corundum:["#e0405a","#a01c36","#ff9aa8","#c92e49"],apatite:["#6fd6c4","#3b9b8a","#c5f3ea","#52b9a7"],talc:["#eef3ec","#bccbb8","#ffffff","#d2ddcf"],beryl:["#8fe0b4","#4aa779","#d4f7e4","#6fc99a"]};x.save();x.translate(cx,cy);R.shadow(x,0,s*.55,s*.9,s*.16,.45);
 const one=(ox,oy,k,rot)=>{x.save();x.translate(ox,oy);x.rotate(rot||0);const c=k;
  if(kind==="quartz"){const w=s*.28,h=s*.8;poly(x,[[-w,0],[-w*.35,-h],[w*.0,-h],[0,0]],"rgba(235,240,250,.78)");poly(x,[[0,0],[w*.0,-h],[w*.55,-h],[w,0]],"rgba(200,210,228,.72)");poly(x,[[-w,0],[-w*.35,-h],[0,-h-w*.9],[w*.55,-h],[w,0],[w,0]].slice(0,5).reverse(),"rgba(255,255,255,.0)");poly(x,[[-w*.35,-h],[0,-h-w*1.0],[w*.0,-h]],"rgba(255,255,255,.9)");poly(x,[[0,-h],[0,-h-w*1.0],[w*.55,-h]],"rgba(215,222,238,.85)");x.strokeStyle="rgba(255,255,255,.7)";x.beginPath();x.moveTo(-w*.6,-h*.1);x.lineTo(-w*.2,-h*.9);x.stroke()}
  else if(kind==="pyrite"){const a=s*.3;poly(x,[[-a,-a*.5],[0,-a*1.1],[a,-a*.5],[0,0]],"#f4dd72");poly(x,[[-a,-a*.5],[0,0],[0,a],[-a,a*.5]],"#b8922a");poly(x,[[a,-a*.5],[0,0],[0,a],[a,a*.5]],"#d8b947");x.strokeStyle="rgba(120,80,0,.35)";for(let i=1;i<5;i++){x.beginPath();x.moveTo(-a+i*a*.4,-a*.5-i*a*.12);x.lineTo(-a+i*a*.4,a*.5-i*a*.12);x.stroke()}x.fillStyle="rgba(255,255,220,.6)";x.beginPath();x.arc(-a*.3,-a*.55,a*.1,0,7);x.fill()}
  else if(kind==="calcite"){const a=s*.34;poly(x,[[-a*.5,-a],[a*.9,-a*.8],[a*.5,0],[-a*.9,-.2*a]],"rgba(255,248,232,.92)");poly(x,[[-a*.9,-.2*a],[a*.5,0],[a*.5,a*.9],[-a*.9,a*.7]],"rgba(222,210,185,.9)");poly(x,[[a*.5,0],[a*.9,-a*.8],[a*.9,a*.1],[a*.5,a*.9]],"rgba(190,176,148,.9)")}
  else if(kind==="halite"){const a=s*.28;poly(x,[[-a,-a*.45],[0,-a],[a,-a*.45],[0,a*.1]],"rgba(255,255,255,.94)");poly(x,[[-a,-a*.45],[0,a*.1],[0,a*1.15],[-a,a*.6]],"rgba(214,222,236,.92)");poly(x,[[a,-a*.45],[0,a*.1],[0,a*1.15],[a,a*.6]],"rgba(175,186,206,.92)")}
  else if(PRISM[kind]){const w=s*.26,h=s*.7,q=PRISM[kind];poly(x,[[-w,0],[-w*.3,-h],[0,-h],[0,0]],q[0]);poly(x,[[0,0],[0,-h],[w*.6,-h],[w,0]],q[1]);poly(x,[[-w*.3,-h],[0,-h-w*.9],[0,-h]],q[2]);poly(x,[[0,-h],[0,-h-w*.9],[w*.6,-h]],q[3]);x.strokeStyle="rgba(255,255,255,.55)";x.beginPath();x.moveTo(-w*.7,-h*.1);x.lineTo(-w*.25,-h*.85);x.stroke()}
  else if(kind==="diamond"){const a=s*.34;poly(x,[[-a,0],[0,-a*1.1],[a,0]],"rgba(240,250,255,.95)");poly(x,[[-a,0],[0,a*1.25],[0,0]],"rgba(190,215,240,.92)");poly(x,[[a,0],[0,a*1.25],[0,0]],"rgba(150,185,225,.92)");poly(x,[[-a*.5,-a*.55],[0,-a*1.1],[a*.5,-a*.55],[0,0]],"rgba(255,255,255,.55)");x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.arc(-a*.3,-a*.45,3,0,7);x.fill()}
  else if(kind==="malachite"){x.fillStyle=rg(x,0,0,2,0,0,s*.4,[[0,"#3fcf8a"],[1,"#0e6a42"]]);x.beginPath();x.arc(0,0,s*.34,0,7);x.fill();x.strokeStyle="rgba(10,70,45,.6)";x.lineWidth=2;for(let i=1;i<5;i++){x.beginPath();x.arc(0,0,s*.07*i,0,7);x.stroke()}}
  else{const a=s*.3,col=kind==="hematite"?["#8a8f9d","#5d6270","#3d414c"]:kind==="fluorite"?["#7be0c8","#4cb6a0","#2f8b7a"]:kind==="feldspar"?["#f3b9a6","#d98e78","#b86d57"]:kind==="gypsum"?["#f5f3ea","#d6d2c0","#b2ad98"]:["#cfd3df","#a1a7b8","#767c8e"];poly(x,[[-a,-a*.5],[0,-a*1.1],[a,-a*.5],[0,0]],col[0]);poly(x,[[-a,-a*.5],[0,0],[0,a],[-a,a*.5]],col[1]);poly(x,[[a,-a*.5],[0,0],[0,a],[a,a*.5]],col[2])}
  x.restore()};
 if(kind==="quartz"){[[-s*.3,s*.1,.2,-.35],[s*.28,s*.12,.25,.3],[0,s*.2,0,0]].forEach(a=>one(a[0],a[1],a[2],a[3]))}
 else if(kind==="pyrite"||kind==="halite"||kind==="fluorite"||kind==="hematite"||kind==="feldspar"||kind==="gypsum"){one(-s*.28,s*.08,0,-.1);one(s*.26,s*.14,0,.12);one(0,-s*.06,0,0)}
 else if(kind==="calcite"||PRISM[kind]){one(-s*.2,s*.1,0,-.2);one(s*.22,s*.08,0,.18);one(0,0,0,0)}
 else one(0,0,0,0);
 x.restore()};
const ROCK={
 granite:{base:["#c9b8ae","#e3d6cc","#a98f84"],spk:["#2a2a2e","#f4eee8","#d98f86","#7b6f6a"],n:260},
 basalt:{base:["#4b4f57","#6a6f78","#2d3036"],spk:["#17181b","#868b94","#3c4048"],n:200,holes:true},
 marble:{base:["#f1f1ee","#ffffff","#cfd0d4"],spk:["#e8e8ec"],n:60,veins:true},
 sandstone:{base:["#d0a46c","#e5c18d","#9d733f"],spk:["#b78850","#efd2a0","#8c6535"],n:260,layers:true},
 limestone:{base:["#d8d3c2","#ebe7d9","#b3ad98"],spk:["#c5bfa9","#f6f3e8"],n:150,layers:true},
 obsidian:{base:["#15151a","#34343e","#08080b"],spk:[],n:0,gloss:true},
 slate:{base:["#59616f","#7b8494","#3a404c"],spk:["#444b57"],n:80,layers:true},
 gneiss:{base:["#9a8f8a","#c8beb8","#6c6360"],spk:["#2c2a2d","#e9e0d9"],n:200,bands:true},
 pumice:{base:["#cfc9c0","#e9e4dc","#a9a39a"],spk:["#8f8a82"],n:160,holes:true},
 coal:{base:["#202023","#3a3a40","#0e0e10"],spk:["#555a63"],n:70,gloss:true}};
R.rock=(x,kind,cx,cy,r,seed)=>{const k=ROCK[kind]||ROCK.granite,rr=rnd(seed||5);x.save();x.translate(cx,cy);R.shadow(x,0,r*.78,r*1.1,r*.2,.5);
 const pts=[];const N=16;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,m=.82+rr()*.3;pts.push([Math.cos(a)*r*m*1.12,Math.sin(a)*r*m*.82])}
 const path=()=>{x.beginPath();pts.forEach((p,i)=>{const q=pts[(i+1)%N],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;i?x.quadraticCurveTo(p[0],p[1],mx,my):x.moveTo(mx,my)});x.closePath()};
 path();x.fillStyle=rg(x,-r*.35,-r*.4,r*.1,0,0,r*1.2,[[0,k.base[1]],[.55,k.base[0]],[1,k.base[2]]]);x.fill();x.save();path();x.clip();
 if(k.layers){x.strokeStyle="rgba(0,0,0,.14)";x.lineWidth=2;for(let i=-5;i<=5;i++){x.beginPath();x.moveTo(-r*1.3,i*r*.16+rr()*4);x.bezierCurveTo(-r*.4,i*r*.16-4,r*.4,i*r*.16+6,r*1.3,i*r*.16+rr()*6);x.stroke()}}
 if(k.bands){for(let i=-4;i<=4;i++){x.strokeStyle=i%2?"rgba(40,35,40,.25)":"rgba(255,255,255,.28)";x.lineWidth=7;x.beginPath();x.moveTo(-r*1.2,i*r*.2);x.bezierCurveTo(-r*.5,i*r*.2-r*.15,r*.5,i*r*.2+r*.15,r*1.2,i*r*.2-8);x.stroke()}}
 for(let i=0;i<k.n;i++){const px=(rr()-.5)*r*2.3,py=(rr()-.5)*r*1.7,sz=.8+rr()*(kind==="granite"?3.4:2.2);x.fillStyle=k.spk[i%k.spk.length];x.globalAlpha=.55+rr()*.4;x.beginPath();x.ellipse(px,py,sz,sz*(.6+rr()*.5),rr()*3,0,7);x.fill()}x.globalAlpha=1;
 if(k.holes){for(let i=0;i<36;i++){const px=(rr()-.5)*r*2,py=(rr()-.5)*r*1.5,sz=1.5+rr()*3.5;x.fillStyle="rgba(0,0,0,.55)";x.beginPath();x.ellipse(px,py,sz,sz*.8,0,0,7);x.fill();x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.ellipse(px-.7,py+.9,sz*.7,sz*.4,0,0,7);x.fill()}}
 if(k.veins){x.strokeStyle="rgba(100,110,125,.55)";x.lineWidth=1.4;for(let i=0;i<5;i++){x.beginPath();let px=-r*1.2,py=(rr()-.5)*r*1.2;x.moveTo(px,py);for(let j=0;j<6;j++){px+=r*.45;py+=(rr()-.5)*r*.5;x.lineTo(px,py)}x.stroke()}}
 if(k.gloss){x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.ellipse(-r*.3,-r*.35,r*.35,r*.12,-.5,0,7);x.fill();x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=1.5;for(let i=1;i<4;i++){x.beginPath();x.arc(r*.25,r*.1,r*.2*i,3.5,5);x.stroke()}}
 x.fillStyle=lg(x,-r*.6,-r,r*.6,r,[[0,"rgba(255,255,255,.22)"],[.45,"rgba(255,255,255,0)"],[1,"rgba(0,0,0,.35)"]]);x.fillRect(-r*1.4,-r*1.1,r*2.8,r*2.2);x.restore();
 path();x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.2;x.stroke();x.restore()};
R.rocks=Object.keys(ROCK);
window.REAL=R;
})();
