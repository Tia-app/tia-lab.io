/* کیت مشترک ماژول‌های جدید (شیمی، فیزیک الکتریسیته، زیست هورمونی)
   - KIT.mod: قالب دوستونه با پنل توضیح     - KIT.rng: لغزندهٔ دارای مقدار زنده
   - KIT.s3: ثبت صحنهٔ سه‌بعدی زنده         - KIT.board: تختهٔ نوشتن و کشیدن
   - KIT.quiz: آزمونک چندگزینه‌ای               - KIT.fa: ارقام فارسی */
(()=>{
const {g,en}=TIA;
const K=window.KIT={};
K.fa=n=>String(n).replace(/^-/,"\u2212").replace(/(\d)\.(\d)/g,"$1٫$2").replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
K.num=(id,d=0)=>{const e=g(id);if(!e)return d;const v=Number(en(e.value));return Number.isFinite(v)?v:d};
K.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
K.sci=v=>{if(!Number.isFinite(v))return"—";if(v===0)return K.fa(0);const a=Math.abs(v);if(a>=1e5||a<1e-2){const [m,e]=v.toExponential(2).split("e");const sup=String(+e).replace(/[-0-9]/g,c=>({"-":"⁻"}[c]||"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]));return K.fa(+m)+"×"+K.fa(10)+sup}return K.fa(+v.toPrecision(4))};

const css=`
.kit{--kc:#5fd6b0}
.kit .bio{margin-top:6px}
.kit .binfo h3:before{background:var(--bc,var(--kc));box-shadow:0 0 12px var(--bc,var(--kc))}
.kit .btabs button:hover,.kit .bbtn:hover{border-color:var(--kc);background:color-mix(in srgb,var(--kc) 14%,transparent)}
.kit .btabs button.on,.kit .bbtn.on{border-color:var(--kc);background:color-mix(in srgb,var(--kc) 22%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--kc) 40%,transparent) inset}
.kit .bstat b{color:var(--kc)}.kit .bctl input[type=range]{accent-color:var(--kc)}
.kit .bq .ops button.ok{border-color:#59d6a3;background:#59d6a336}.kit .bq .ops button.no{border-color:#ff6b81;background:#ff6b8130}
.kit .kcv{display:block;width:100%;border-radius:14px;border:1px solid var(--line);background:radial-gradient(120% 90% at 50% 10%,#13203a,#070b17)}
body.light .kit .kcv{background:radial-gradient(120% 90% at 50% 10%,#fbfcff,#e9eefb)}
.kit .kval{direction:ltr;unicode-bidi:isolate;min-width:48px;display:inline-block;text-align:center;font-variant-numeric:tabular-nums;color:var(--kc);font-weight:600}
.kit .kchips{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}
.kit .kchip{border:1px solid var(--line);border-radius:999px;padding:5px 12px;font-size:12px;background:#ffffff08;cursor:pointer;color:var(--text);font-family:inherit}
.kit .kchip.on{border-color:var(--kc);background:color-mix(in srgb,var(--kc) 20%,transparent)}
.kit table.kt{width:100%;border-collapse:collapse;font-size:12.5px;margin:8px 0}
.kit table.kt th,.kit table.kt td{border:1px solid var(--line);padding:6px 9px;text-align:right}
.kit table.kt th{background:#ffffff0c;font-weight:600}
.kit .ktag{display:inline-block;border-radius:6px;padding:1px 8px;font-size:11.5px;margin-left:4px;border:1px solid var(--line)}
.kit .kbad{color:#ff8d9b}.kit .kgood{color:#59d6a3}.kit .kwarn{color:#f0bc72}
.kdata{margin:14px 0;border:1px solid var(--line);border-radius:14px;background:#ffffff05;padding:0 12px}
.kdata>summary{cursor:pointer;padding:12px 2px;font-weight:600;color:var(--kc)}
.kd-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}.kd-bar button{border:1px solid var(--line);background:#ffffff0a;color:var(--text);border-radius:10px;padding:7px 12px;font-size:12.5px;cursor:pointer;font-family:inherit}.kd-bar button:hover{border-color:var(--kc)}
.kd-hint{font-size:12.5px;color:var(--muted);margin-bottom:8px}.kd-axes{display:flex;flex-wrap:wrap;gap:14px;margin:8px 0;font-size:13px}.kd-axes select{background:#ffffff0a;color:var(--text);border:1px solid var(--line);border-radius:8px;padding:5px 8px;font-family:inherit;max-width:260px}.kd-axes option{color:#111}
.kd-fit{margin:6px 0;font-size:13px}.kd-tw{overflow-x:auto;margin-bottom:12px}.kd-t{min-width:420px}
/* تخته */
.kb{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#ffffff06}
.kb-bar{display:flex;flex-wrap:wrap;gap:6px;padding:8px;border-bottom:1px solid var(--line);background:#ffffff08;align-items:center}
.kb-bar .kb-g{display:flex;gap:4px;align-items:center;padding:0 6px;border-left:1px solid var(--line)}
.kb-bar .kb-g:last-child{border-left:0}
.kb-bar button,.kb-bar select{border:1px solid var(--line);background:#ffffff0a;color:var(--text);border-radius:9px;padding:6px 10px;font-size:12px;cursor:pointer;font-family:inherit}
.kb-bar button:hover{border-color:var(--kc,#5fd6b0)}
.kb-bar button.on{border-color:var(--kc,#5fd6b0);background:color-mix(in srgb,var(--kc,#5fd6b0) 22%,transparent)}
.kb-bar select option{color:#111}
.kb-sw{width:22px;height:22px;border-radius:50%;padding:0!important;border:2px solid #fff6!important}
.kb-sw.on{outline:2px solid var(--kc,#5fd6b0);outline-offset:1px}
.kb-wrap{position:relative;touch-action:none;background:#fff;cursor:crosshair;direction:ltr}
.kb-wrap:focus-visible{outline:2px solid #51d5e8;outline-offset:2px}.kb-kcur{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border:2px solid #f0bc72;border-radius:50%;pointer-events:none;z-index:3;background:#f0bc7233}.kb-kcur[hidden]{display:none}
.kb-wrap canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.kb-wrap.kb-fs{background:#fff}
.kb-txt{position:absolute;z-index:3;border:1px dashed #6a5cff;background:#ffffffcc;color:#111;padding:2px 4px;font-family:Vazirmatn,Arial,sans-serif;outline:none;min-width:60px;direction:rtl}
.kb-st{padding:6px 12px;font-size:11.5px;color:var(--muted);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
@media(max-width:700px){.kb-bar{gap:4px;padding:6px}.kb-bar button,.kb-bar select{padding:5px 8px;font-size:11.5px}.kb-bar .kb-g{padding:0 3px}}
`;
const st=document.createElement("style");st.id="kitcss";st.textContent=css;document.head.appendChild(st);

/* قالب دوستونه: نما در چپ، پنل توضیح در راست. kc رنگ تأکید ماژول */
K.mod=(h,kc)=>{const L=BIO.layout(h,kc),s0=L.set;L.set=(t,b,n,c)=>s0(t,b,"",c);h.classList.add("kit");h.style.setProperty("--kc",kc||"#5fd6b0");K.lab(h,L);return L};

/* ===== ابزار آزمایش: ثبت اندازه، جدول، CSV، نمودار دلخواه با برازش خطی، بازنشانی ===== */
K.num2=s=>{const t=String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/[−–]/g,"-").replace(/×10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/,(_,e)=>"e"+e.replace(/⁻/g,"-").replace(/⁺/g,"+").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c))).replace(/[٬,\s]/g,"");const m=t.match(/^[+-]?\d*\.?\d+(e[+-]?\d+)?/i);return m?parseFloat(m[0]):NaN};
K.lab=(h,L)=>{
 const box=document.createElement("details");box.className="kdata";
 box.innerHTML=`<summary>آزمایش من: ثبت داده، جدول و نمودار</summary><div class="kd-bar"><button class="kd-rec">ثبت اندازهٔ فعلی</button><button class="kd-clr">پاک‌کردن جدول</button><button class="kd-csv">دانلود CSV</button><button class="kd-rst">بازنشانی همهٔ ورودی‌ها</button></div><div class="kd-hint">ورودی‌ها را تغییر بده، هر بار «ثبت اندازهٔ فعلی» را بزن و بعد از دو ستون دلخواه نمودار بکش. خط برازش و R² خودکار محاسبه می‌شود.</div><div class="kd-axes"><label>محور افقی <select class="kd-x"></select></label><label>محور عمودی <select class="kd-y"></select></label></div><div class="kd-fit"></div><div class="canvaswrap kd-cv"><canvas width="1000" height="340"></canvas></div><div class="kd-tw"><table class="kt kd-t"></table></div>`;
 h.appendChild(box);
 let rows=[],cols=[],init=null,fig=null;
 const read=()=>{const o={};L.vis.querySelectorAll('input[type=range]').forEach(r=>{const lb=r.closest("label"),nm=(lb?lb.childNodes[0].textContent:r.id).trim();o[nm]=+r.value});
  L.vis.querySelectorAll(".bstat > div").forEach(d=>{const b=d.querySelector("b"),sm=d.querySelector("small");if(b&&sm)o[sm.textContent.trim()]=b.textContent.trim()});return o};
 const snap=()=>{const ins=[...L.vis.querySelectorAll("input:not([type=checkbox]),select")];const chk=[...L.vis.querySelectorAll("input[type=checkbox]")];const ch=[...L.vis.querySelectorAll(".kchips")].map(c=>[...c.children].findIndex(b=>b.classList.contains("on")));init={v:ins.map(e=>e.value),c:chk.map(e=>e.checked),ch};
  const has=ins.some(e=>e.type==="range")||L.vis.querySelector(".bstat");box.style.display=has?"":"none";return has};
 const rst=()=>{if(!init)return;const ins=[...L.vis.querySelectorAll("input:not([type=checkbox]),select")];ins.forEach((e,i)=>{if(init.v[i]!==undefined){e.value=init.v[i];e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}))}});[...L.vis.querySelectorAll("input[type=checkbox]")].forEach((e,i)=>{e.checked=init.c[i];e.dispatchEvent(new Event("change",{bubbles:true}));e.dispatchEvent(new Event("input",{bubbles:true}))});[...L.vis.querySelectorAll(".kchips")].forEach((c,i)=>{const k=init.ch[i];if(k>=0&&c.children[k])c.children[k].click()})};
 const numCols=()=>cols.filter(c=>rows.filter(r=>Number.isFinite(K.num2(r[c]))).length>=1);
 const draw=()=>{const sx=box.querySelector(".kd-x"),sy=box.querySelector(".kd-y"),px=sx.value,py=sy.value;
  box.querySelector(".kd-t").innerHTML=rows.length?"<tr><th>#</th>"+cols.map(c=>"<th>"+c+"</th>").join("")+"</tr>"+rows.map((r,i)=>"<tr><td>"+K.fa(i+1)+"</td>"+cols.map(c=>"<td>"+(r[c]===undefined?"—":typeof r[c]==="number"?K.fa(+r[c].toPrecision(5)):r[c])+"</td>").join("")+"</tr>").join(""):"";
  const pts=rows.map(r=>[K.num2(r[px]),K.num2(r[py])]).filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]));const fit=box.querySelector(".kd-fit");
  if(!fig){fig=new TC.Figure(box.querySelector(".kd-cv canvas"),{panels:[]})}
  if(pts.length<2){fit.textContent=pts.length?"برای برازش حداقل دو اندازه لازم است.":"";if(!pts.length){fig.set({panels:[{h:300,title:"نمودار داده‌های ثبت‌شده",subtitle:"هنوز دادهای ثبت نشده است",x:{label:"x",short:"x",min:0,max:1,pad:false},y:{label:"y",short:"y",min:0,max:1,pad:false},series:[]}]});return}}
  const n=pts.length,mx=pts.reduce((a,p)=>a+p[0],0)/n,my=pts.reduce((a,p)=>a+p[1],0)/n;let sxx=0,sxy=0,syy=0;pts.forEach(p=>{sxx+=(p[0]-mx)**2;sxy+=(p[0]-mx)*(p[1]-my);syy+=(p[1]-my)**2});
  const x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1])),dx=(x1-x0)||1,dy=(y1-y0)||1;
  let ser=[{type:"scatter",data:pts,color:"#f0bc72",label:"اندازه‌ها"}];
  if(n>=2&&sxx>0){const a=sxy/sxx,b=my-a*mx,r2=syy>0?(sxy*sxy)/(sxx*syy):1;const b0=Math.abs(b)<1e-3*Math.max(dy,Math.abs(my),1e-12)?0:b,fm=v=>K.sci(+v.toPrecision(4));fit.innerHTML=`برازش خطی: <b dir="ltr" style="unicode-bidi:isolate">y = ${fm(a)} x${b0===0?"":(b0<0?" − ":" + ")+fm(Math.abs(b0))}</b> · R² = <b>${K.fa(r2.toFixed(4))}</b> · شیب = <b dir="ltr" style="unicode-bidi:isolate">${fm(a)}</b>`;ser.push({type:"line",data:[[x0,a*x0+b],[x1,a*x1+b]],color:"#59d6a3",label:"برازش خطی",width:2.5,dash:[6,4]})}else if(n>=2)fit.textContent="مقدارهای محور افقی یکسان‌اند؛ برازش ممکن نیست.";
  fig.set({panels:[{h:300,title:`${py} بر حسب ${px}`,subtitle:"هر نقطه یک اندازهٔ ثبت‌شده است؛ خط سبز برازش کمترین مربعات است",x:{label:px,short:"x",min:x0-dx*.08,max:x1+dx*.08,pad:false},y:{label:py,short:"y",min:y0-dy*.12,max:y1+dy*.12,pad:false},series:ser}]})};
 const axes=()=>{const nc=numCols(),sx=box.querySelector(".kd-x"),sy=box.querySelector(".kd-y"),ox=sx.value,oy=sy.value;const o=nc.map(c=>`<option>${c}</option>`).join("");sx.innerHTML=o;sy.innerHTML=o;if(nc.includes(ox))sx.value=ox;if(nc.includes(oy))sy.value=oy;else if(nc.length>1&&!oy)sy.selectedIndex=nc.length-1;if(sx.value===sy.value&&nc.length>1)sy.selectedIndex=(sx.selectedIndex+1)%nc.length};
 box.addEventListener("toggle",()=>{if(box.open)draw()});
 box.querySelector(".kd-rec").onclick=()=>{box.open=true;const r=read();Object.keys(r).forEach(k=>{if(!cols.includes(k))cols.push(k)});rows.push(r);axes();draw()};
 box.querySelector(".kd-clr").onclick=()=>{rows=[];draw()};
 box.querySelector(".kd-rst").onclick=rst;
 box.querySelector(".kd-csv").onclick=()=>{if(!rows.length)return;const q=v=>'"'+String(v===undefined?"":v).replace(/"/g,'""')+'"';const t="﻿"+cols.map(q).join(",")+"\n"+rows.map(r=>cols.map(c=>q(r[c])).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/csv;charset=utf-8"}));a.download="tia-lab-data.csv";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
 box.querySelectorAll(".kd-x,.kd-y").forEach(e=>e.onchange=draw);
 let tries=0;const tick=()=>{if(!h.isConnected)return;if(L.vis.children.length||tries>20){if(!snap()&&tries<20&&++tries){setTimeout(tick,150);return}}else if(++tries<40){setTimeout(tick,100)}};setTimeout(tick,300);
};

/* لغزنده با مقدار زنده */
K.rng=(id,label,a,b,v,step=1,unit="",fmt)=>`<label>${label}<input type="range" id="${id}" min="${a}" max="${b}" step="${step}" value="${v}"><span class="kval" id="${id}_v" data-u="${unit}"></span></label>`;
K.wire=(ids,cb,fmts={})=>{const upd=()=>{ids.forEach(id=>{const e=g(id),s=g(id+"_v");if(e&&s){const f=fmts[id];s.textContent=(f?f(+e.value):K.fa(e.value))+(s.dataset.u?" "+s.dataset.u:"")}});cb()};ids.forEach(id=>g(id).addEventListener("input",upd));upd();return upd};
K.chips=(el,items,cb,first=0)=>{el.className="kchips";el.innerHTML=items.map((x,i)=>`<button class="kchip" data-i="${i}">${x}</button>`).join("");const f=i=>{[...el.children].forEach((c,j)=>c.classList.toggle("on",j===i));cb(i)};el.onclick=e=>{const b=e.target.closest("button");if(b)f(+b.dataset.i)};if(first!==null)f(first);return f};

/* بوم با اندازهٔ منطقی ثابت و کیفیت بالا */
K.canvas=(vis,W=1000,H=520)=>{const c=document.createElement("canvas");c.width=W;c.height=H;c.className="kcv";vis.appendChild(c);return c};
K.theme=()=>document.body.classList.contains("light")?{bg:"#f3f6ff",ink:"#1d2740",mute:"#5d6b8a",grid:"#c9d3ea",panel:"#ffffff"}:{bg:"#0a1120",ink:"#e8eeff",mute:"#93a3c4",grid:"#22304d",panel:"#12203a"};
K.txt=(x,s,px,py,o={})=>{x.save();x.font=`${o.w||400} ${Math.round((o.size||14)*1.3)}px Vazirmatn,Arial,sans-serif`;x.fillStyle=o.color||K.theme().ink;x.textAlign=o.align||"center";x.textBaseline=o.base||"middle";x.direction=/[؀-ۿ]/.test(s)?"rtl":"ltr";x.fillText(s,px,py);x.restore()};

/* صحنهٔ سه‌بعدی زنده: f(t) => {l:[[x1,y1,z1,x2,y2,z2,color,w]],p:[[x,y,z,color,size]],c:"توضیح پویا"} */
const cap=(title,text,col,ex)=>{const ws=[...document.querySelectorAll(".d3")];const w=ws.filter(x=>x.offsetParent!==null).pop()||ws[ws.length-1]||document.querySelector(".d3");if(!w)return;let c=w.querySelector("#d3cap");if(!c){c=document.createElement("div");c.id="d3cap";c.className="d3cap";c.style.cssText="display:block;margin:10px 0;padding:12px 14px;border:1px solid #33406a;border-right:4px solid "+(col||"#a99aff")+";border-radius:12px;background:#10182a;line-height:1.9";const sm=w.querySelector("small");sm?sm.before(c):w.appendChild(c)}const k=title+"|"+text+"|"+(ex||"");if(c.dataset.k!==k||c.parentNode!==w){c.dataset.k=k;c.style.borderRightColor=col||"#a99aff";c.innerHTML=`<b style="color:${col||"#a99aff"}">${title}</b><div style="font-size:13px;color:#d7e0f5;margin-top:4px">${text}</div>`+(ex?`<div style="font-size:13px;color:#f0bc72;margin-top:6px">${ex}</div>`:"")}};
K.scn=K.scn||{};K.s3=(key,title,text,f,col)=>{K.scn[key]=[title,text,f,col];(TIA.LIVE=TIA.LIVE||{})[key]=1;TIA.reg(key,t=>{let r;try{r=f(t)}catch(e){r={l:[],p:[],c:"ورودی نامعتبر است"}}cap(title,text,col,r.c);return r})};
/* ابزارهای هندسی برای صحنه‌ها */
K.ring=(L,cx,cy,cz,r,col,w=1.4,n=36,ax="y")=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,p=u=>ax==="y"?[cx+r*Math.cos(u),cy,cz+r*Math.sin(u)]:ax==="x"?[cx,cy+r*Math.cos(u),cz+r*Math.sin(u)]:[cx+r*Math.cos(u),cy+r*Math.sin(u),cz];L.push([...p(a),...p(b),col,w])}};
K.box=(L,x,y,z,w,h,d,col,lw=1.2)=>{const X=[x-w/2,x+w/2],Y=[y-h/2,y+h/2],Z=[z-d/2,z+d/2];for(const a of X)for(const b of Y)L.push([a,b,Z[0],a,b,Z[1],col,lw]);for(const a of X)for(const c of Z)L.push([a,Y[0],c,a,Y[1],c,col,lw]);for(const b of Y)for(const c of Z)L.push([X[0],b,c,X[1],b,c,col,lw])};

/* آزمونک: items = [[پرسش,[گزینه‌ها],ایندکس درست,توضیح]] */
K.quiz=(el,items)=>BIO.quiz(el,items);

/* ============ تختهٔ نوشتن و کشیدن ============ */
K.board=(host,o={})=>{
 const H=o.h||460,key=o.key?"tia_board_"+o.key:null;
 const COL=["#111111","#e03131","#1971c2","#2f9e44","#f08c00","#ffffff"];
 const root=document.createElement("div");root.className="kb";
 root.innerHTML=`<div class="kb-bar">
 <div class="kb-g" data-g="tool"></div>
 <div class="kb-g" data-g="col"></div>
 <div class="kb-g"><select data-r="w" aria-label="ضخامت"><option value="2">نازک</option><option value="4" selected>متوسط</option><option value="8">ضخیم</option><option value="14">خیلی ضخیم</option></select><select data-r="bg" aria-label="زمینه"><option value="white">تختهٔ سفید</option><option value="green">تختهٔ سبز</option><option value="dark">تختهٔ تیره</option></select><select data-r="grid" aria-label="خط‌کشی"><option value="none">بدون خط</option><option value="grid">شطرنجی</option><option value="lines">خط‌دار</option></select></div>
 <div class="kb-g"><button data-a="undo" title="برگرداندن">برگردان</button><button data-a="redo" title="از نو">از نو</button><button data-a="clear">پاک‌کردن همه</button><button data-a="save">ذخیرهٔ تصویر</button><button data-a="full">تمام‌صفحه</button></div></div>
 <div class="kb-wrap" style="height:${H}px"><canvas data-c="bg"></canvas><canvas data-c="ink"></canvas></div>
 <div class="kb-st"><span data-s="hint">با موس، انگشت یا قلم بنویس و بکش. ابزار «متن» را برای نوشتن عبارت‌ها بزن.</span><span data-s="info"></span></div>`;
 host.appendChild(root);
 const TOOLS=[["pen","قلم"],["eraser","پاک‌کن"],["line","خط"],["arrow","پیکان"],["rect","مستطیل"],["circle","دایره"],["text","متن"]];
 if(o.stamps)TOOLS.push(...[["st_bat","باتری"],["st_res","مقاومت"],["st_lamp","لامپ"],["st_sw","کلید"],["st_amm","آمپرسنج"],["st_vol","ولت‌سنج"],["st_pos","بار +"],["st_neg","بار −"]]);
 const tg=root.querySelector('[data-g="tool"]'),cg=root.querySelector('[data-g="col"]');
 tg.innerHTML=TOOLS.map(([k,n])=>`<button data-t="${k}">${n}</button>`).join("");
 cg.innerHTML=COL.map(c=>`<button class="kb-sw" data-col="${c}" style="background:${c}" aria-label="رنگ ${c}"></button>`).join("");
 const wrap=root.querySelector(".kb-wrap"),cb=wrap.querySelector('[data-c="bg"]'),ci=wrap.querySelector('[data-c="ink"]'),xb=cb.getContext("2d"),xi=ci.getContext("2d");
 let tool="pen",color=COL[0],width=4,bg="white",grid="none",ops=[],redo=[],cur=null,W=600,Hh=H,dpr=1,txt=null;
 const BG={white:"#ffffff",green:"#1f4d3a",dark:"#14181f"};
 if(key){try{const s=JSON.parse(localStorage.getItem(key)||"null");if(s&&Array.isArray(s.ops)){ops=s.ops;bg=s.bg||bg;grid=s.grid||grid}}catch(e){}}
 const saveLater=(()=>{let t=0;return()=>{if(!key)return;clearTimeout(t);t=setTimeout(()=>{try{localStorage.setItem(key,JSON.stringify({ops:ops.slice(-400),bg,grid}))}catch(e){}},400)}})();
 const info=()=>{root.querySelector('[data-s="info"]').textContent="تعداد نوشته‌ها: "+K.fa(ops.length)};
 const size=()=>{W=Math.max(200,wrap.clientWidth);Hh=H;dpr=Math.min(2,window.devicePixelRatio||1);[cb,ci].forEach(c=>{c.width=Math.round(W*dpr);c.height=Math.round(Hh*dpr)});paintBg();paintAll()};
 const P=(x,y)=>[x*W,y*Hh];
 const paintBg=()=>{xb.setTransform(dpr,0,0,dpr,0,0);xb.fillStyle=BG[bg];xb.fillRect(0,0,W,Hh);const gc=bg==="white"?"#d6dcec":bg==="green"?"#ffffff22":"#ffffff1c";xb.strokeStyle=gc;xb.lineWidth=1;
  if(grid==="grid"){const s=28;xb.beginPath();for(let x=0;x<W;x+=s){xb.moveTo(x+.5,0);xb.lineTo(x+.5,Hh)}for(let y=0;y<Hh;y+=s){xb.moveTo(0,y+.5);xb.lineTo(W,y+.5)}xb.stroke()}
  if(grid==="lines"){const s=34;xb.beginPath();for(let y=s;y<Hh;y+=s){xb.moveTo(0,y+.5);xb.lineTo(W,y+.5)}xb.stroke()}};
 const fixCol=c=>bg!=="white"&&c==="#111111"?"#f2f2f2":c;
 const stamp=(x,k,px,py,s,c)=>{x.save();x.translate(px,py);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=Math.max(2,s/14);x.lineCap="round";x.lineJoin="round";const u=s;
  if(k==="st_bat"){x.beginPath();x.moveTo(-u,0);x.lineTo(-u*.2,0);x.moveTo(u*.2,0);x.lineTo(u,0);x.stroke();x.beginPath();x.moveTo(-u*.2,-u*.45);x.lineTo(-u*.2,u*.45);x.stroke();x.beginPath();x.moveTo(u*.2,-u*.25);x.lineTo(u*.2,u*.25);x.lineWidth*=2;x.stroke();x.lineWidth/=2;x.font=`${u*.35}px sans-serif`;x.fillText("+",-u*.5,-u*.5);x.fillText("−",u*.35,-u*.4)}
  else if(k==="st_res"){x.beginPath();x.moveTo(-u,0);x.lineTo(-u*.7,0);const n=6;for(let i=0;i<n;i++)x.lineTo(-u*.7+(i+.5)*u*1.4/n,i%2?u*.28:-u*.28);x.lineTo(u*.7,0);x.lineTo(u,0);x.stroke()}
  else if(k==="st_lamp"){x.beginPath();x.moveTo(-u,0);x.lineTo(-u*.45,0);x.moveTo(u*.45,0);x.lineTo(u,0);x.stroke();x.beginPath();x.arc(0,0,u*.45,0,7);x.stroke();x.beginPath();x.moveTo(-u*.32,-u*.32);x.lineTo(u*.32,u*.32);x.moveTo(u*.32,-u*.32);x.lineTo(-u*.32,u*.32);x.stroke()}
  else if(k==="st_sw"){x.beginPath();x.moveTo(-u,0);x.lineTo(-u*.45,0);x.moveTo(u*.45,0);x.lineTo(u,0);x.stroke();x.beginPath();x.arc(-u*.45,0,u*.07,0,7);x.arc(u*.45,0,u*.07,0,7);x.fill();x.beginPath();x.moveTo(-u*.45,0);x.lineTo(u*.35,-u*.5);x.stroke()}
  else if(k==="st_amm"||k==="st_vol"){x.beginPath();x.moveTo(-u,0);x.lineTo(-u*.45,0);x.moveTo(u*.45,0);x.lineTo(u,0);x.stroke();x.beginPath();x.arc(0,0,u*.45,0,7);x.stroke();x.font=`700 ${u*.55}px Arial`;x.textAlign="center";x.textBaseline="middle";x.fillText(k==="st_amm"?"A":"V",0,u*.03)}
  else if(k==="st_pos"||k==="st_neg"){x.beginPath();x.arc(0,0,u*.45,0,7);x.stroke();x.beginPath();x.moveTo(-u*.25,0);x.lineTo(u*.25,0);if(k==="st_pos"){x.moveTo(0,-u*.25);x.lineTo(0,u*.25)}x.stroke()}
  x.restore()};
 const draw=(x,op)=>{x.save();x.lineCap="round";x.lineJoin="round";x.lineWidth=op.w;const c=fixCol(op.c);x.strokeStyle=c;x.fillStyle=c;
  if(op.t==="pen"||op.t==="eraser"){const pts=op.p.map(q=>P(q[0],q[1]));if(op.t==="eraser"){x.globalCompositeOperation="destination-out";x.lineWidth=op.w*3.2;x.strokeStyle="#000"}
   x.beginPath();if(pts.length===1){x.arc(pts[0][0],pts[0][1],x.lineWidth/2,0,7);x.fill()}else{x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];x.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}x.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);x.stroke()}}
  else if(op.t==="line"||op.t==="arrow"){const a=P(op.a[0],op.a[1]),b=P(op.b[0],op.b[1]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();if(op.t==="arrow"){const an=Math.atan2(b[1]-a[1],b[0]-a[0]),s=10+op.w*1.6;x.beginPath();x.moveTo(b[0],b[1]);x.lineTo(b[0]-s*Math.cos(an-.45),b[1]-s*Math.sin(an-.45));x.moveTo(b[0],b[1]);x.lineTo(b[0]-s*Math.cos(an+.45),b[1]-s*Math.sin(an+.45));x.stroke()}}
  else if(op.t==="rect"){const a=P(op.a[0],op.a[1]),b=P(op.b[0],op.b[1]);x.strokeRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))}
  else if(op.t==="circle"){const a=P(op.a[0],op.a[1]),b=P(op.b[0],op.b[1]);x.beginPath();x.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(b[0]-a[0])/2,Math.abs(b[1]-a[1])/2,0,0,7);x.stroke()}
  else if(op.t==="text"){const p=P(op.a[0],op.a[1]);x.font=`500 ${op.s}px Vazirmatn,Arial,sans-serif`;x.textBaseline="top";x.textAlign=/[\u0600-\u06FF]/.test(op.x)?"right":"left";x.direction=/[\u0600-\u06FF]/.test(op.x)?"rtl":"ltr";op.x.split("\n").forEach((ln,i)=>x.fillText(ln,p[0],p[1]+i*op.s*1.5))}
  else if(op.t.startsWith("st_")){const p=P(op.a[0],op.a[1]);stamp(x,op.t,p[0],p[1],op.s,c)}
  x.restore()};
 const paintAll=()=>{xi.setTransform(dpr,0,0,dpr,0,0);xi.clearRect(0,0,W,Hh);ops.forEach(op=>draw(xi,op));if(cur)draw(xi,cur)};
 const norm=e=>{const r=wrap.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 const commitText=()=>{if(!txt)return;const v=txt.el.value.trim();if(v){ops.push({t:"text",c:color,s:txt.s,a:txt.a,x:v});redo=[];saveLater();info()}txt.el.remove();txt=null;paintAll()};
 wrap.addEventListener("pointerdown",e=>{if(e.button>0)return;if(txt){commitText();return}const a=norm(e);
  if(tool==="text"){const s=width<=2?15:width<=4?20:width<=8?28:38;const el=document.createElement("textarea");el.className="kb-txt";el.rows=1;el.style.cssText+=`;left:${a[0]*W}px;top:${a[1]*Hh}px;font-size:${s}px;color:${fixCol(color)};background:transparent`;el.setAttribute("aria-label","متن روی تخته");wrap.appendChild(el);txt={el,a,s};setTimeout(()=>el.focus(),0);el.addEventListener("keydown",ev=>{if(ev.key==="Escape"){txt.el.value="";commitText()}else if(ev.key==="Enter"&&!ev.shiftKey){ev.preventDefault();commitText()}});el.addEventListener("input",()=>{el.style.height="auto";el.style.height=el.scrollHeight+"px"});e.preventDefault();return}
  try{wrap.setPointerCapture(e.pointerId)}catch(_){}redo=[];
  if(tool==="pen"||tool==="eraser")cur={t:tool,c:color,w:width,p:[a]};
  else if(tool.startsWith("st_")){ops.push({t:tool,c:color,s:34+width*3,a});cur=null;saveLater();info();paintAll();return}
  else cur={t:tool,c:color,w:width,a,b:a};
  paintAll();e.preventDefault()});
 wrap.addEventListener("pointermove",e=>{if(!cur)return;const a=norm(e);if(cur.p){const l=cur.p[cur.p.length-1];if(Math.hypot((a[0]-l[0])*W,(a[1]-l[1])*Hh)>1.2)cur.p.push(a)}else cur.b=a;paintAll()});
 const up=()=>{if(!cur)return;if(!cur.p||cur.p.length>=1)ops.push(cur);cur=null;saveLater();info();paintAll()};
 wrap.addEventListener("pointerup",up);wrap.addEventListener("pointercancel",up);
 /* کنترل با صفحه‌کلید: فلش‌ها نشانگر را می‌برند، Space/Enter شروع و پایان رسم، Esc انصراف */
 wrap.tabIndex=0;wrap.setAttribute("role","application");wrap.setAttribute("aria-label","تخته. با فلش‌ها نشانگر را جابه‌جا کن، با فاصله یا Enter رسم را شروع و تمام کن، با Esc لغو کن.");
 const kc=document.createElement("div");kc.className="kb-kcur";kc.hidden=true;wrap.appendChild(kc);let kx=.5,ky=.5,kdown=false;
 const kpos=()=>{kc.style.left=kx*100+"%";kc.style.top=ky*100+"%"};kpos();
 const kev=t=>{const r=wrap.getBoundingClientRect();return new PointerEvent(t,{bubbles:true,cancelable:true,clientX:r.left+kx*r.width,clientY:r.top+ky*r.height,button:0,pointerId:97,pointerType:"mouse"})};
 wrap.addEventListener("focus",()=>{kc.hidden=false});wrap.addEventListener("blur",()=>{if(kdown){kdown=false;wrap.dispatchEvent(kev("pointerup"))}kc.hidden=true});
 wrap.addEventListener("keydown",e=>{if(e.target!==wrap)return;const st=e.shiftKey?.08:.02,m={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
  if(m){e.preventDefault();kx=Math.max(0,Math.min(1,kx+m[0]));ky=Math.max(0,Math.min(1,ky+m[1]));kpos();if(kdown)wrap.dispatchEvent(kev("pointermove"));return}
  if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!kdown){kdown=true;wrap.dispatchEvent(kev("pointerdown"));if(tool.startsWith("st_")||tool==="text")kdown=false}else{kdown=false;wrap.dispatchEvent(kev("pointerup"))}return}
  if(e.key==="Escape"&&kdown){kdown=false;cur=null;paintAll()}});
 const setTool=t=>{if(txt)commitText();tool=t;tg.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));wrap.style.cursor=t==="eraser"?"cell":t==="text"?"text":"crosshair"};
 tg.onclick=e=>{const b=e.target.closest("button");if(b)setTool(b.dataset.t)};
 const setCol=c=>{color=c;cg.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.col===c));if(tool==="eraser")setTool("pen")};
 cg.onclick=e=>{const b=e.target.closest("button");if(b)setCol(b.dataset.col)};
 root.querySelector('[data-r="w"]').onchange=e=>width=+e.target.value;
 const sbg=root.querySelector('[data-r="bg"]'),sgr=root.querySelector('[data-r="grid"]');sbg.value=bg;sgr.value=grid;
 sbg.onchange=e=>{bg=e.target.value;if(bg!=="white"&&color==="#111111")setCol("#ffffff");if(bg==="white"&&color==="#ffffff")setCol("#111111");paintBg();paintAll();saveLater()};
 sgr.onchange=e=>{grid=e.target.value;paintBg();saveLater()};
 root.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
  if(a==="undo"){if(txt)commitText();const q=ops.pop();if(q)redo.push(q)}
  else if(a==="redo"){const q=redo.pop();if(q)ops.push(q)}
  else if(a==="clear"){if(ops.length&&!confirm("همهٔ نوشته‌های تخته پاک شود؟"))return;ops=[];redo=[]}
  else if(a==="save"){const t=document.createElement("canvas");t.width=cb.width;t.height=cb.height;const tx=t.getContext("2d");tx.drawImage(cb,0,0);tx.drawImage(ci,0,0);const l=document.createElement("a");l.download="تخته-آزمایشگاه-تیا.png";l.href=t.toDataURL("image/png");l.click();return}
  else if(a==="full"){const el=wrap;if(document.fullscreenElement){document.exitFullscreen()}else if(el.requestFullscreen){root.requestFullscreen().catch(()=>{})}return}
  saveLater();info();paintAll()});
 document.addEventListener("keydown",e=>{if(!root.isConnected||txt)return;if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();const q=ops.pop();if(q)redo.push(q);paintAll();info()}});
 const onFs=()=>{wrap.style.height=document.fullscreenElement===root?(window.innerHeight-130)+"px":H+"px";size()};
 root.addEventListener("fullscreenchange",onFs);
 if("ResizeObserver"in window){let w0=0;new ResizeObserver(()=>{const w=wrap.clientWidth;if(w&&Math.abs(w-w0)>1){w0=w;size()}}).observe(wrap)}
 setTool("pen");setCol(COL[0]);info();size();
 return{clear:()=>{ops=[];redo=[];paintAll();info();saveLater()},root,get ops(){return ops}};
};
})();
