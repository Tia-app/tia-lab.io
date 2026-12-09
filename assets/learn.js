/* مسیر یادگیری، فیلتر موضوعی، پیشنهاد روز، امتیاز و هدف شخصی.
   همه‌چیز فقط در همین مرورگر (localStorage) ذخیره می‌شود؛ رتبه‌بندی میان کاربران وجود ندارد. */
(()=>{
if(typeof window.$$==="undefined")window.$$=s=>[...document.querySelectorAll(s)];
const KEY="tia_prog",$=s=>document.querySelector(s),QA=s=>[...document.querySelectorAll(s)];
const fa=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d]);
const L=()=>(typeof labs!=="undefined"?labs:[]);
let D={p:{},pts:0,q:{},rec:0,badges:[],goal:0,wk:{id:0,s:[]}};
try{const r=JSON.parse(localStorage.getItem(KEY)||"null");if(r&&typeof r==="object")D=Object.assign(D,r)}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}};
const weekId=()=>Math.floor((Date.now()/864e5-2)/7);
const key=(l,m)=>l+"-"+m;
const seen=k=>!!(D.p[k]&&D.p[k].v),done=k=>!!(D.p[k]&&D.p[k].d);
const total=()=>L().reduce((a,l)=>a+l.mods.length,0);
const cnt=(li)=>{let v=0,d=0;L()[li].mods.forEach((_,m)=>{const k=key(li,m);if(seen(k)||done(k))v++;if(done(k))d++});return{v,d,n:L()[li].mods.length}};
const all=()=>{let v=0,d=0;L().forEach((_,i)=>{const c=cnt(i);v+=c.v;d+=c.d});return{v,d,n:total()}};

/* ---------- نشان‌ها ---------- */
const BADGES=[
 ["first","اولین قدم","اولین بخش را باز کردی",()=>all().v>=1],
 ["v10","کاوشگر","۱۰ بخش را دیدی",()=>all().v>=10],
 ["v40","جهان‌گرد علم","۴۰ بخش را دیدی",()=>all().v>=40],
 ["d5","تکمیل‌کننده","۵ بخش را انجام‌شده علامت زدی",()=>all().d>=5],
 ["lab","آزمایشگاه کامل","همهٔ بخش‌های یک آزمایشگاه را تمام کردی",()=>L().some((l,i)=>cnt(i).d===l.mods.length)],
 ["quiz","آزمونک‌باز","یک آزمونک را تا آخر پاسخ دادی",()=>Object.keys(D.q).length>=1],
 ["perf","بی‌نقص","در یک آزمونک همه را درست زدی",()=>Object.values(D.q).some(x=>x.ok===x.t&&x.t>0)],
 ["rec","دادهٔ خودت","۱۰ ردیف داده در «آزمایش من» ثبت کردی",()=>D.rec>=10],
 ["goal","هدف هفته","به هدف هفتگی‌ات رسیدی",()=>D.goal>0&&D.wk.s.length>=D.goal]
];
function award(){let n=0;BADGES.forEach(b=>{if(!D.badges.includes(b[0])&&b[3]()){D.badges.push(b[0]);n++;if(window.toast)toast("نشان تازه: "+b[1])}});return n}
function week(){const w=weekId();if(D.wk.id!==w)D.wk={id:w,s:[]}}
function touch(k){week();if(!D.wk.s.includes(k))D.wk.s.push(k)}
function commit(){award();save();refresh()}

/* ---------- ثبت دیدن و انجام ---------- */
function visit(li,mi){const k=key(li,mi),r=D.p[k]||(D.p[k]={});if(!r.v){r.v=Date.now();D.pts+=1}r.l=Date.now();touch(k);commit()}
function setDone(li,mi,v){const k=key(li,mi),r=D.p[k]||(D.p[k]={});if(!!r.d===!!v)return;r.d=v?1:0;if(v){D.pts+=5;touch(k)}else D.pts=Math.max(0,D.pts-5);commit()}
let curMod=null;
document.addEventListener("tia:quiz",e=>{
 if(!curMod)return;const k=key(...curMod),{ok,total:t}=e.detail,old=D.q[k]||{ok:0,t:0};
 if(ok>old.ok||!D.q[k]){D.pts+=Math.max(0,ok-old.ok)*2+(ok===t&&old.ok!==t?5:0);D.q[k]={ok:Math.max(ok,old.ok),t}}
 setDone(curMod[0],curMod[1],true);commit()});
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".kd-rec")){D.rec++;if(D.rec%5===0)D.pts+=1;commit()}},true);

/* ---------- گروه‌های موضوعی آزمایشگاه‌های بزرگ ---------- */
const G={
 2:[["الکتریسیتهٔ ساکن",[7,10,11,12,13,19]],["مدار و جریان",[3,4,14,15,16]],["مغناطیس",[6,8]],["نور",[2,9]],["مکانیک و گرانش",[0,1]],["موج",[5]],["تخته و تمرین",[17,18]]],
 6:[["نقشه و مختصات",[0,1,2,3,8]],["زلزله، آب و هوا",[4,5,6,7]],["مفاهیم زمین",[9]],["سنگ و کانی",[10,11,12,13,14,15]]],
 8:[["دستگاه عصبی",[0,1,2,3,4,5,6,7,13]],["حس و گیرنده",[8,9,10]],["حرکت",[11,12]],["هورمون‌ها",[14,15,16,17]],["سنگ و کانی",[18,19,20]]],
 9:[["مواد و مخلوط‌ها",[0,1,2,3]],["تغییر و واکنش",[4,5,6,7]],["اتم و یون",[8,9,10,11]],["آزمون",[12]]]
};
window.TIA_GROUPS=G;

/* ---------- استایل ---------- */
const st=document.createElement("style");st.textContent=`
.lprog{margin-top:10px}.lprog .bar{height:6px;border-radius:6px;background:#ffffff1a;position:relative;overflow:hidden}.lprog .bar i{position:absolute;inset:0 auto 0 0;display:block;height:100%}.lprog .bar i.s{background:#ffffff30}.lprog .bar i.d{background:var(--tone,#5fd6b0)}
.lprog small{display:block;margin-top:5px;font-size:11px;color:var(--muted,#8a97ad)}
html[dir=rtl] .lprog .bar i{inset:0 0 0 auto}
.lpbox{margin:14px 0 4px}.lpbox .bar{height:9px}.lpbox .top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:8px;font-size:13px}
.lpbox .btn{padding:7px 14px;font-size:13px}
.lfilter{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 4px}.lfilter button{border:1px solid var(--line,#ffffff22);background:#ffffff08;border-radius:999px;padding:6px 13px;font-size:12.5px;color:inherit;cursor:pointer;font-family:inherit}.lfilter button.on{background:#9c8cff30;border-color:#9c8cff}
.module.isdone{border-color:#5fd6b088}.module .tick{display:none;color:#5fd6b0;font-weight:700;margin-inline-start:6px}.module.isdone .tick{display:inline}.module.isseen:not(.isdone) .tick{display:inline;color:#8a97ad}
.donebar{margin:22px 0 6px;display:flex;gap:10px;flex-wrap:wrap}
.hbox h3{margin:0 0 10px}.hbox .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.hbox .pick{width:100%;text-align:right;border:1px solid var(--line,#ffffff22);background:#ffffff08;border-radius:12px;padding:11px 14px;color:inherit;cursor:pointer;font-family:inherit;display:flex;justify-content:space-between;gap:10px;margin:6px 0}
.hbox .pick small{color:var(--muted,#8a97ad);display:block;margin-top:3px}.hbox .pick:hover{border-color:#9c8cff}
.hbox .chip{border:1px solid var(--line,#ffffff22);background:#ffffff08;border-radius:999px;padding:5px 12px;font-size:12.5px;color:inherit;cursor:pointer;font-family:inherit}.hbox .chip.on{background:#9c8cff30;border-color:#9c8cff}
.hbox .bdg{border:1px solid #5fd6b066;background:#5fd6b01a;border-radius:999px;padding:4px 11px;font-size:12px}.hbox .bdg.off{opacity:.4;border-style:dashed}
.hbox .pts{font-size:26px;font-weight:700}.hbox .mut{color:var(--muted,#8a97ad);font-size:12.5px}
#view-home .lower.one{grid-template-columns:1fr}
`;document.head.appendChild(st);

const bar=(v,d,n)=>`<div class="bar"><i class="s" style="width:${n?v/n*100:0}%"></i><i class="d" style="width:${n?d/n*100:0}%"></i></div>`;

/* ---------- کارت آزمایشگاه‌ها ---------- */
function decorateCards(){
 QA(".lab[data-lab]").forEach(c=>{c.querySelectorAll(".lprog").forEach(x=>x.remove());const i=+c.dataset.lab;if(!L()[i])return;const p=cnt(i);
  const foot=c.querySelector(".labfoot");if(!foot)return;const d=document.createElement("div");d.className="lprog";d.innerHTML=bar(p.v,p.d,p.n)+`<small>${fa(p.d)} انجام‌شده · ${fa(p.v)} دیده‌شده از ${fa(p.n)}</small>`;foot.before(d)})}

/* ---------- صفحهٔ آزمایشگاه ---------- */
function decorateLab(i){
 const root=$("#detail");if(!root)return;const l=L()[i],p=cnt(i);
 root.querySelectorAll(".lpbox,.lfilter").forEach(x=>x.remove());
 const head=root.querySelector(".detailhead");if(!head)return;
 const nxt=l.mods.findIndex((_,m)=>!done(key(i,m)));
 const last=l.mods.map((_,m)=>[m,(D.p[key(i,m)]||{}).l||0]).sort((a,b)=>b[1]-a[1])[0];
 const target=last&&last[1]&&!done(key(i,last[0]))?last[0]:nxt;
 const box=document.createElement("div");box.className="lpbox";
 box.innerHTML=`<div class="top"><span>پیشرفت تو در این آزمایشگاه: <b>${fa(p.d)}</b> انجام‌شده، <b>${fa(p.v)}</b> دیده‌شده از ${fa(p.n)}</span>${target>=0?`<button class="btn primary" id="lpGo">${p.v?"ادامه بده":"شروع کن"} ← ${l.mods[target]}</button>`:`<b>همهٔ بخش‌ها را تمام کردی.</b>`}</div>`+bar(p.v,p.d,p.n);
 head.after(box);
 const go=box.querySelector("#lpGo");if(go)go.onclick=()=>openModule(i,target);
 root.querySelectorAll("[data-module]").forEach(b=>{const m=+b.dataset.module,k=key(i,m);b.classList.toggle("isdone",done(k));b.classList.toggle("isseen",seen(k));if(!b.querySelector(".tick")){const t=document.createElement("span");t.className="tick";t.textContent="✓";const bb=b.querySelector("b");if(bb)bb.after(t)}b.dataset.mark=done(k)?"d":seen(k)?"s":""});
 const g=G[i];if(g){const f=document.createElement("div");f.className="lfilter";f.setAttribute("role","group");f.setAttribute("aria-label","فیلتر موضوعی");
  const chips=[["all","همه ("+fa(l.mods.length)+")",null],...g.map((x,j)=>["g"+j,x[0]+" ("+fa(x[1].length)+")",x[1]]),["todo","تمام‌نشده",null]];
  chips.forEach((c,j)=>{const b=document.createElement("button");b.type="button";b.textContent=c[1];b.setAttribute("aria-pressed",j?"false":"true");if(!j)b.classList.add("on");b.onclick=()=>{f.querySelectorAll("button").forEach(x=>{x.classList.remove("on");x.setAttribute("aria-pressed","false")});b.classList.add("on");b.setAttribute("aria-pressed","true");
    root.querySelectorAll("[data-module]").forEach(m=>{const mi=+m.dataset.module;let ok=true;if(c[0]==="todo")ok=!done(key(i,mi));else if(c[2])ok=c[2].includes(mi);m.style.display=ok?"":"none"})};f.appendChild(b)});
  box.after(f)}
}

/* ---------- دکمهٔ «انجام شد» در صفحهٔ بخش ---------- */
function toolBar(li,mi){
 const host=$("#toolContent");if(!host)return;host.querySelectorAll(".donebar").forEach(x=>x.remove());
 const d=document.createElement("div");d.className="donebar";const b=document.createElement("button");b.type="button";b.className="btn";
 const paint=()=>{const v=done(key(li,mi));b.textContent=v?"✓ انجام‌شده (برای برداشتن علامت بزن)":"این بخش را تمام کردم";b.classList.toggle("primary",!v);b.setAttribute("aria-pressed",v?"true":"false")};
 paint();b.onclick=()=>{setDone(li,mi,!done(key(li,mi)));paint()};d.appendChild(b);
 const nx=L()[li].mods[mi+1]!==undefined?mi+1:-1;if(nx>=0){const n=document.createElement("button");n.type="button";n.className="btn ghost";n.textContent="بخش بعدی: "+L()[li].mods[nx]+" ←";n.onclick=()=>{setDone(li,mi,true);openModule(li,nx)};d.appendChild(n)}
 host.appendChild(d)}

/* ---------- صفحهٔ اصلی ---------- */
const NEW=[[9,null,"آزمایشگاه شیمی","۱۳ بخش تازه: اسید و باز، سرعت واکنش، مدل اتم و ..."],[2,19,"میدان الکتریکی","بار بگذار و خط‌های میدان را ببین"],[2,18,"بانک سؤال الکتریسیته","با تخته برای حل مسئله"],[6,10,"تشکیل کانی‌ها","شش بخش سنگ و کانی در آزمایشگاه زمین"],[8,15,"تنظیم قند خون","بازخورد منفی و نمودار زنده"]];
const TOPICS=[["الکتریسیتهٔ ساکن",2,13],["مدار و قانون اهم",2,14],["اسید، باز و pH",9,2],["مدل‌های اتمی",9,8],["دستگاه عصبی",8,0],["هورمون‌ها",8,14],["سنگ و کانی",6,10],["چرخهٔ سنگ",6,13]];
const nm=(li,mi)=>L()[li].mods[mi];
const lbl=(li,mi)=>L()[li].name+" · "+nm(li,mi);
function suggest(){
 const pool=[];L().forEach((l,i)=>l.mods.forEach((_,m)=>{if(!done(key(i,m)))pool.push([i,m,seen(key(i,m))?1:0])}));
 if(!pool.length)return[];const day=Math.floor(Date.now()/864e5),fresh=pool.filter(x=>!x[2]),src=fresh.length?fresh:pool,out=[];
 for(let j=0;j<3&&j<src.length;j++){const x=src[(day*7+j*53)%src.length];if(!out.includes(x))out.push(x)}return out}
function buildHome(){
 const rc=$("#recent")||$("#hs");if(!rc)return;const old=rc.closest(".panel");
 if(old&&!old.classList.contains("hbox")){old.classList.add("hbox");old.id="hSuggest";old.innerHTML='<h3>پیشنهاد امروز</h3><div id="hs"></div>'}
 const low=old&&old.closest(".lower");if(!low||$("#hProg"))return;
 const r2=document.createElement("div");r2.className="lower";r2.innerHTML=`<div class="panel hbox" id="hProg"></div><div class="panel hbox" id="hNew"><h3>تازه‌ها</h3><div id="hn"></div></div>`;
 low.after(r2);
 const r3=document.createElement("div");r3.className="lower one";r3.innerHTML=`<div class="panel hbox"><h3>سرفصل‌های درسی</h3><p class="mut" style="margin:0 0 8px">میان‌بُر به بخش‌هایی که با سرفصل‌های درس‌های علوم و آزمایشگاه همخوان‌اند.</p><div class="row" id="ht"></div></div>`;
 r2.after(r3);
 $("#hn").innerHTML=NEW.map((n,j)=>`<button class="pick" data-n="${j}"><span><b>${n[2]}</b><small>${n[3]}</small></span><em>←</em></button>`).join("");
 $("#hn").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;const n=NEW[+b.dataset.n];n[1]===null?openLab(n[0]):openModule(n[0],n[1])};
 $("#ht").innerHTML=TOPICS.map((t,j)=>`<button class="chip" data-t="${j}">${t[0]}</button>`).join("");
 $("#ht").onclick=e=>{const b=e.target.closest("[data-t]");if(!b)return;const t=TOPICS[+b.dataset.t];openModule(t[1],t[2])};
 $("#hProg").onclick=e=>{
  const g=e.target.closest("[data-goal]");if(g){D.goal=+g.dataset.goal;save();refresh();return}
  const c=e.target.closest("[data-go]");if(c){const[a,b]=c.dataset.go.split("-");openModule(+a,+b)}};
 $("#hs").onclick=e=>{const c=e.target.closest("[data-go]");if(c){const[a,b]=c.dataset.go.split("-");openModule(+a,+b)}};
}
function refreshHome(){
 buildHome();const hs=$("#hs"),hp=$("#hProg");if(!hs||!hp)return;week();
 const s=suggest(),A=all();
 const rec=Object.entries(D.p).filter(([k,v])=>v.l&&!v.d).sort((a,b)=>b[1].l-a[1].l).slice(0,3);
 let h="";
 if(rec.length)h+=`<div class="mut">ادامه بده</div>`+rec.map(([k])=>{const[a,b]=k.split("-");return L()[a]&&L()[a].mods[b]?`<button class="pick" data-go="${k}"><span><b>${nm(a,b)}</b><small>${L()[a].name}</small></span><em>←</em></button>`:""}).join("");
 if(s.length)h+=`<div class="mut" style="margin-top:8px">امروز این‌ها را امتحان کن</div>`+s.map(x=>`<button class="pick" data-go="${x[0]}-${x[1]}"><span><b>${nm(x[0],x[1])}</b><small>${L()[x[0]].name}</small></span><em>←</em></button>`).join("");
 hs.innerHTML=h||"همهٔ بخش‌ها را تمام کردی.";
 const wk=D.wk.s.length,goal=D.goal;
 hp.innerHTML=`<h3>پیشرفت و هدف من</h3>
 <div class="row" style="justify-content:space-between"><span><span class="pts">${fa(D.pts)}</span> <span class="mut">امتیاز</span></span><span class="mut">${fa(A.d)} انجام‌شده · ${fa(A.v)} دیده‌شده از ${fa(A.n)}</span></div>
 <div class="lprog">${bar(A.v,A.d,A.n)}</div>
 <div class="mut" style="margin-top:12px">هدف این هفته (تعداد بخش‌هایی که می‌خواهی کار کنی)</div>
 <div class="row">${[0,3,5,10,15].map(n=>`<button class="chip${goal===n?" on":""}" data-goal="${n}">${n?fa(n)+" بخش":"بدون هدف"}</button>`).join("")}</div>
 ${goal?`<div class="lprog">${bar(Math.min(wk,goal),Math.min(wk,goal),goal)}<small>${fa(Math.min(wk,goal))} از ${fa(goal)} بخش این هفته${wk>=goal?" ؛ به هدفت رسیدی":""}</small></div>`:""}
 <div class="mut" style="margin-top:12px">نشان‌ها</div>
 <div class="row">${BADGES.map(b=>`<span class="bdg${D.badges.includes(b[0])?"":" off"}" title="${b[2]}">${b[1]}</span>`).join("")}</div>`;
}
function refresh(){decorateCards();if(typeof state!=="undefined"&&state.view==="detail"&&state.lab!=null)decorateLab(state.lab);refreshHome()}

/* ---------- نصب روی توابع سایت ---------- */
const oM=window.openModule;window.openModule=function(li,mi,pre){const r=oM.apply(this,arguments);curMod=[li,mi];visit(li,mi);toolBar(li,mi);return r};
const oL=window.openLab;window.openLab=function(i){const r=oL.apply(this,arguments);decorateLab(i);return r};
const oC=window.drawCards;window.drawCards=function(){const r=oC.apply(this,arguments);decorateCards();return r};
const oS=window.show;window.show=function(v){const r=oS.apply(this,arguments);if(v==="home"||v==="labs")refresh();if(v!=="tool")curMod=null;return r};
window.recent=function(){};
const init=()=>{week();award();refresh()};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.TIA_PROGRESS={data:()=>D,done:setDone};
})();
