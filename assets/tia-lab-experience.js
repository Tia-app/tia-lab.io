(()=>{
"use strict";
if(window.__tiaExperienceLoaded)return;window.__tiaExperienceLoaded=true;
const STORE="tia_experience_v1",$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=()=>{try{return JSON.parse(localStorage.getItem(STORE)||"{}")}catch{return{}}},write=d=>{try{localStorage.setItem(STORE,JSON.stringify(d))}catch{}};
const slug=()=>location.pathname.replace(/\/+$/,"")||"/",titleOf=t=>$(".tool h1",t)?.textContent?.trim()||document.title;
const fields=t=>$$(".tool input:not([type=button]):not([type=submit]),.tool select,.tool textarea",t).filter(x=>!x.disabled&&!x.closest("#tia-experience"));
const values=t=>fields(t).map((e,i)=>({key:e.id||e.name||String(i),label:e.closest(".field")?.querySelector("label")?.textContent?.trim()||e.getAttribute("aria-label")||e.id||"پارامتر "+(i+1),value:e.type==="checkbox"?e.checked:e.value}));
const apply=(t,vs)=>vs.forEach(v=>{const es=fields(t),e=es.find((x,i)=>(x.id||x.name||String(i))===v.key);if(e){if(e.type==="checkbox")e.checked=!!v.value;else e.value=v.value}});
const now=()=>new Date().toLocaleString("fa-IR"),out=t=>$(".result",t)?.innerText.trim()||"هنوز نتیجه‌ای در خروجی ثبت نشده است.";
const st=document.createElement("style");st.textContent=[
"#tia-experience{direction:rtl;margin:18px 0 22px;padding:16px;border:1px solid #6876a344;border-radius:18px;background:linear-gradient(145deg,#111b2d,#0c1423);color:#eaf0ff;font:11px Vazirmatn,Tahoma,sans-serif;box-shadow:0 16px 42px #0003}",
"#tia-experience *{box-sizing:border-box}#tia-experience .tx-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}#tia-experience .tx-title{font-size:14px;font-weight:800}#tia-experience .tx-sub{color:#92a1bb;font-size:9px;margin-top:4px}",
"#tia-experience .tx-actions,#tia-experience .tx-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#tia-experience button{font:inherit;cursor:pointer;color:#eaf0ff}#tia-experience .tx-btn{border:1px solid #7e8eaf55;border-radius:9px;background:#ffffff09;padding:8px 10px;font-size:10px;transition:.18s}#tia-experience .tx-btn:hover{border-color:#a99aff;background:#a99aff18;transform:translateY(-1px)}#tia-experience .tx-primary{background:linear-gradient(110deg,#806df2,#397eaa);border-color:transparent}",
"#tia-experience .tx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:13px}#tia-experience .tx-card{min-width:0;padding:12px;border:1px solid #ffffff14;border-radius:12px;background:#ffffff06}#tia-experience .tx-card h3{margin:0 0 8px;font-size:11px}#tia-experience .tx-card p{color:#9eacc4;font-size:9px;line-height:1.9;margin:6px 0}#tia-experience .tx-wide{grid-column:span 2}",
"#tia-experience textarea,#tia-experience input{width:100%;min-width:0;border:1px solid #354665;border-radius:8px;background:#091322;color:#edf2ff;padding:8px;font:10px Vazirmatn,Tahoma,sans-serif}#tia-experience textarea{min-height:72px;resize:vertical;line-height:1.9}#tia-experience .tx-list{display:grid;gap:6px;max-height:160px;overflow:auto}#tia-experience .tx-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px;border:1px solid #ffffff12;border-radius:8px;background:#ffffff05}#tia-experience .tx-item small{display:block;color:#9eacc4;font-size:9px;margin-top:3px}#tia-experience .tx-empty,#tia-experience .tx-note{color:#8291aa;font-size:9px;line-height:1.8;padding:5px}#tia-experience .tx-count{color:#bfb5ff;font-size:18px;font-weight:800}#tia-experience .tx-toast{min-height:17px;color:#72d9b2;font-size:9px;margin-top:7px}",
"body.tia-focus-mode .side,body.tia-focus-mode .top,body.tia-focus-mode #tia-bday-launch{display:none!important}body.tia-focus-mode main{max-width:1180px!important;padding-top:24px!important}body.tia-focus-mode .tool{max-width:1100px;margin:auto}",
"@media(max-width:760px){#tia-experience .tx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#tia-experience .tx-wide{grid-column:span 2}}@media(max-width:480px){#tia-experience{padding:11px}#tia-experience .tx-grid{grid-template-columns:1fr}#tia-experience .tx-wide{grid-column:auto}}@media(prefers-reduced-motion:reduce){#tia-experience .tx-btn{transition:none}}"
].join("\n");document.head.appendChild(st);
function init(tool){
 if(!tool||tool.dataset.txReady==="1")return;tool.dataset.txReady="1";
 const key=slug()+"::"+titleOf(tool),all=read(),saved=all[key]||{notes:"",method:{hypothesis:"",observation:"",conclusion:""},runs:[],presets:[],lastValues:[]};
 const initial=values(tool);if(saved.lastValues?.length)apply(tool,saved.lastValues);
 let undo=[],redo=[],signature=JSON.stringify(values(tool)),timer;
 const persist=()=>{const d=read();d[key]=saved;write(d)};
 const panel=document.createElement("section");panel.id="tia-experience";panel.setAttribute("aria-label","میز کار آزمایش");
 panel.innerHTML='<div class="tx-head"><div><div class="tx-title">میز کار آزمایش <span style="color:#a99aff">/</span> '+safe(titleOf(tool))+'</div><div class="tx-sub">فضای پژوهش شخصی · ذخیره‌سازی روی همین دستگاه</div></div><div class="tx-actions"><button class="tx-btn" data-act="undo">↶ بازگشت</button><button class="tx-btn" data-act="redo">↷ انجام دوباره</button><button class="tx-btn tx-primary" data-act="run">＋ ثبت اجرای آزمایش</button></div></div>'+
 '<div class="tx-grid">'+
 '<article class="tx-card"><h3>دفترچهٔ پژوهش</h3><textarea data-note placeholder="ایده‌ها، پرسش‌ها و نکته‌های آزمایش را اینجا بنویس..."></textarea><p>یادداشت‌ها خودکار ذخیره می‌شوند.</p></article>'+
 '<article class="tx-card"><h3>روش علمی</h3><input data-method="hypothesis" placeholder="فرضیه: فکر می‌کنی چه می‌شود؟"><textarea data-method="observation" placeholder="مشاهده: چه چیزی دیدی؟"></textarea><textarea data-method="conclusion" placeholder="نتیجه‌گیری: چه یاد گرفتی؟"></textarea></article>'+
 '<article class="tx-card"><h3>نسخه‌های پارامتر</h3><div class="tx-row"><input data-preset-name placeholder="نام نسخه، مثلاً حالت دوم"><button class="tx-btn" data-act="preset-save">ذخیره</button></div><div class="tx-list" data-presets></div></article>'+
 '<article class="tx-card"><h3>تاریخچهٔ اجرا</h3><div class="tx-count" data-run-count>۰</div><div class="tx-list" data-runs></div><p>ورودی‌ها و خروجی هر اجرا ثبت می‌شوند.</p></article>'+
 '<article class="tx-card"><h3>مقایسهٔ دو اجرا</h3><div data-compare class="tx-note">برای مقایسه، دست‌کم دو اجرا ثبت کن.</div><button class="tx-btn" data-act="compare">مقایسهٔ آخرین دو اجرا</button></article>'+
 '<article class="tx-card"><h3>گزارش پژوهش</h3><p>یادداشت، فرضیه، پارامترها و نتیجه‌ها را در یک گزارش جمع کن.</p><div class="tx-row"><button class="tx-btn" data-act="copy">کپی گزارش</button><button class="tx-btn" data-act="export">خروجی گزارش</button></div></article>'+
 '<article class="tx-card"><h3>ابزارهای سریع</h3><div class="tx-row"><button class="tx-btn" data-act="restore">بازیابی ورودی‌ها</button><button class="tx-btn" data-act="reset">پاک‌کردن ورودی‌ها</button></div><p>آخرین ورودی‌ها هنگام بازگشت به ابزار بازیابی می‌شوند.</p></article>'+
 '<article class="tx-card tx-wide"><h3>نمایش و تمرکز</h3><div class="tx-row"><button class="tx-btn" data-act="focus">ورود به حالت ارائه</button><button class="tx-btn" data-act="print">چاپ / ذخیره PDF</button><span class="tx-note">در حالت ارائه، نوارهای کناری پنهان می‌شوند.</span></div></article></div><div class="tx-toast" role="status" aria-live="polite"></div>';
 const anchor=tool.querySelector(".toolbuttons")||tool.querySelector("h1")?.nextElementSibling;if(anchor)anchor.insertAdjacentElement("beforebegin",panel);else tool.prepend(panel);
 const toast=msg=>{$(".tx-toast",panel).textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$(".tx-toast",panel).textContent="",2200)};
 const note=$("[data-note]",panel);note.value=saved.notes||"";note.addEventListener("input",()=>{saved.notes=note.value;persist()});
 $$("[data-method]",panel).forEach(e=>{e.value=saved.method[e.dataset.method]||"";e.addEventListener("input",()=>{saved.method[e.dataset.method]=e.value;persist()})});
 const render=()=>{
  const count=$("[data-run-count]",panel);count.textContent=String(saved.runs.length).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d]);
  const box=$("[data-runs]",panel);box.replaceChildren();
  if(!saved.runs.length)box.innerHTML='<div class="tx-empty">هنوز اجرایی ثبت نشده است.</div>';
  saved.runs.slice().reverse().slice(0,5).forEach((r,j)=>{const row=document.createElement("div");row.className="tx-item";const info=document.createElement("div");info.innerHTML="<strong>اجرای "+(saved.runs.length-j)+"</strong><small>"+safe(r.time)+"</small>";const b=document.createElement("button");b.className="tx-btn";b.textContent="بازیابی";b.onclick=()=>{apply(tool,r.values);saved.lastValues=r.values;persist();toast("پارامترهای اجرا بازیابی شد")};row.append(info,b);box.append(row)});
  const presets=$("[data-presets]",panel);presets.replaceChildren();
  if(!saved.presets.length)presets.innerHTML='<div class="tx-empty">هنوز نسخه‌ای ذخیره نشده است.</div>';
  saved.presets.forEach((p,i)=>{const row=document.createElement("div");row.className="tx-item";const name=document.createElement("strong");name.textContent=p.name;const actions=document.createElement("span");actions.className="tx-row";const load=document.createElement("button");load.className="tx-btn";load.textContent="بارگذاری";load.onclick=()=>{apply(tool,p.values);saved.lastValues=p.values;persist();toast("نسخه بارگذاری شد")};const del=document.createElement("button");del.className="tx-btn";del.textContent="×";del.setAttribute("aria-label","حذف نسخه");del.onclick=()=>{saved.presets.splice(i,1);persist();render()};actions.append(load,del);row.append(name,actions);presets.append(row)});
 };
 const report=()=>["گزارش آزمایشگاه تیا",titleOf(tool),"زمان تهیه: "+now(),"","پارامترها:",...values(tool).map(v=>v.label+": "+v.value),"","خروجی فعلی:",out(tool),"","فرضیه:",saved.method.hypothesis||"ثبت نشده","مشاهده:",saved.method.observation||"ثبت نشده","نتیجه‌گیری:",saved.method.conclusion||"ثبت نشده","","دفترچه:",saved.notes||"بدون یادداشت","","تاریخچه اجرا:",...saved.runs.map((r,i)=>"اجرای "+(i+1)+" | "+r.time+" | "+r.result)].join("\n");
 const saveRun=()=>{saved.runs.push({time:now(),values:values(tool),result:out(tool)});saved.runs=saved.runs.slice(-20);saved.lastValues=values(tool);persist();render();toast("اجرای آزمایش ثبت شد")};
 const compare=()=>{const box=$("[data-compare]",panel),a=saved.runs.at(-2),b=saved.runs.at(-1);if(!a||!b){box.textContent="برای مقایسه، دو اجرا ثبت کن.";return}const old=new Map(a.values.map(v=>[v.key,v]));const diff=b.values.map(v=>{const p=old.get(v.key);return p&&String(p.value)!==String(v.value)?v.label+": "+p.value+" ← "+v.value:null}).filter(Boolean);box.innerHTML="<strong>اجرای قبلی:</strong> "+safe(a.result.slice(0,160))+"<br><strong>اجرای جدید:</strong> "+safe(b.result.slice(0,160))+"<br><strong>تغییر پارامترها:</strong> "+(diff.length?diff.map(safe).join("<br>"):"پارامترها تغییر نکرده‌اند.")};
 const act=async name=>{
  if(name==="run")saveRun();
  if(name==="preset-save"){const n=$("[data-preset-name]",panel),v=n.value.trim();if(!v){toast("برای نسخه یک نام بنویس");return}saved.presets.push({name:v,values:values(tool)});saved.presets=saved.presets.slice(-12);n.value="";persist();render();toast("نسخه پارامتر ذخیره شد")}
  if(name==="compare")compare();
  if(name==="restore"){apply(tool,saved.lastValues.length?saved.lastValues:initial);toast("آخرین ورودی‌ها بازیابی شد")}
  if(name==="reset"){fields(tool).forEach(e=>{if(e.type==="checkbox")e.checked=false;else if(e.tagName==="SELECT")e.selectedIndex=0;else e.value=""});toast("ورودی‌ها پاک شدند؛ برای محاسبه دوباره اجرا را بزن")}
  if(name==="copy"){try{await navigator.clipboard.writeText(report());toast("گزارش کپی شد")}catch{toast("کپی در این مرورگر در دسترس نیست")}}
  if(name==="export"){const html='<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>گزارش آزمایشگاه تیا</title><style>body{font:15px Tahoma;line-height:2;max-width:850px;margin:40px auto;padding:20px;color:#172033}pre{white-space:pre-wrap;font:14px/2 Tahoma}</style><h1>گزارش آزمایشگاه تیا</h1><pre>'+safe(report())+'</pre></html>';const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="tia-lab-report.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast("فایل گزارش ساخته شد")}
  if(name==="focus"){document.body.classList.toggle("tia-focus-mode");$('[data-act="focus"]',panel).textContent=document.body.classList.contains("tia-focus-mode")?"خروج از حالت ارائه":"ورود به حالت ارائه"}
  if(name==="print")window.print();
  if(name==="undo"){if(!undo.length){toast("تغییری برای بازگشت نیست");return}redo.push(values(tool));apply(tool,undo.pop());signature=JSON.stringify(values(tool));toast("تغییر قبلی بازگردانده شد")}
  if(name==="redo"){if(!redo.length){toast("تغییری برای انجام دوباره نیست");return}undo.push(values(tool));apply(tool,redo.pop());signature=JSON.stringify(values(tool));toast("تغییر دوباره اعمال شد")}
 };
 panel.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b)act(b.dataset.act)});
 const capture=()=>{const v=values(tool),sig=JSON.stringify(v);if(sig===signature)return;undo.push(JSON.parse(signature));if(undo.length>30)undo.shift();redo=[];signature=sig;saved.lastValues=v;persist()};
 tool.addEventListener("change",e=>{if(!e.target.closest("#tia-experience"))capture()});tool.addEventListener("input",e=>{if(!e.target.closest("#tia-experience")&&e.target.matches("input,textarea")){clearTimeout(tool._txTimer);tool._txTimer=setTimeout(capture,250)}});
 render();
}
function start(){const root=$("#toolContent");if(!root)return;const scan=()=>{const t=$(".tool",root);if(t)init(t)};scan();new MutationObserver(scan).observe(root,{childList:true,subtree:true})}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"&&$("#tia-experience")){e.preventDefault();$('[data-act="run"]')?.click()}if(e.key==="Escape"&&document.body.classList.contains("tia-focus-mode")){document.body.classList.remove("tia-focus-mode");const b=$('[data-act="focus"]');if(b)b.textContent="ورود به حالت ارائه"}});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();