(()=>{
"use strict";
const input=document.getElementById("globalSearch");
if(!input||!Array.isArray(labs)||!window.ROUTES)return;
const normalize=value=>String(value??"").toLocaleLowerCase("fa").normalize("NFKD")
 .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,"")
 .replace(/[يى]/g,"ی").replace(/ك/g,"ک")
 .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
 .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
 .replace(/[‌ـ]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const records=[];
labs.forEach((lab,li)=>lab.mods.forEach((module,mi)=>{
 const id=li+"-"+mi,about=window.ABOUT&&window.ABOUT[id],about2=window.ABOUT2&&window.ABOUT2[id];
 const route=window.ROUTES.m[li]&&window.ROUTES.m[li][mi]||"";
 const description=[about&&about[0],about&&about[1],about2].filter(Boolean).join(" ");
 records.push({li,mi,title:module,category:lab.name,description:description||lab.desc,
  search:normalize([module,lab.name,lab.en,route,description,lab.desc].join(" ")),route});
}));
const wrapper=document.createElement("div");wrapper.className="tia-search-wrap";
input.parentElement.parentElement.insertBefore(wrapper,input.parentElement);wrapper.appendChild(input.parentElement);
const panel=document.createElement("div");panel.className="tia-search-panel";panel.id="tiaSearchResults";panel.hidden=true;wrapper.appendChild(panel);
const listbox=document.createElement("div");listbox.id="tiaSearchList";listbox.setAttribute("role","listbox");listbox.setAttribute("aria-label","نتایج جست‌وجوی علمی");panel.appendChild(listbox);
input.setAttribute("role","combobox");input.setAttribute("aria-haspopup","listbox");input.setAttribute("aria-controls",listbox.id);input.setAttribute("aria-expanded","false");
input.setAttribute("aria-autocomplete","list");input.setAttribute("autocomplete","off");
const style=document.createElement("style");
style.textContent=
".tia-search-wrap{position:relative;display:flex;align-items:center}"+
".tia-search-wrap>.search{width:min(300px,34vw)}"+
".tia-search-panel{position:absolute;z-index:1000;top:calc(100% + 9px);right:0;width:min(520px,calc(100vw - 28px));max-height:min(65vh,520px);overflow:auto;padding:7px;border:1px solid var(--line,#263249);border-radius:14px;background:#0d1525f7;box-shadow:0 18px 55px #0009;backdrop-filter:blur(18px)}"+
".tia-search-panel[hidden]{display:none}"+
".tia-search-result{display:flex;width:100%;gap:11px;align-items:flex-start;padding:11px;border:0;border-radius:9px;background:transparent;color:var(--text,#edf2ff);text-align:right;cursor:pointer}"+
".tia-search-result:hover,.tia-search-result[aria-selected=true]{background:#9c8cff20}"+
".tia-search-result:focus-visible{outline:2px solid var(--cyan,#51d5e8);outline-offset:-2px}"+
".tia-search-result .tsr-icon{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:9px;background:#9c8cff20;color:#b9adff;font-size:15px}"+
".tia-search-result .tsr-copy{min-width:0;display:block}"+
".tia-search-result strong{display:block;font-size:12px;font-weight:700}"+
".tia-search-result small{display:block;margin-top:3px;color:#aab7cd;font-size:10px;line-height:1.8}"+
".tia-search-result em{display:block;margin-top:3px;color:#8291aa;font-size:9px;font-style:normal}"+
".tia-search-empty,.tia-search-hint{padding:14px 12px;color:#9aa8c0;font-size:11px;line-height:1.9}"+
".tia-search-hint{border-bottom:1px solid #ffffff12}"+
"@media(max-width:600px){.tia-search-wrap{flex:1;min-width:0}.tia-search-wrap>.search{width:100%;min-width:0}.tia-search-panel{position:fixed;top:68px;right:12px;left:12px;width:auto;max-height:65vh}}"+
"body.light .tia-search-panel{background:#f8fafffa;box-shadow:0 18px 55px #17243b35}"+
"body.light .tia-search-result{color:#17243b}body.light .tia-search-result small{color:#4d5b73}";
document.head.appendChild(style);
let active=-1,lastQuery="";
const close=()=>{panel.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");active=-1};
const open=()=>{panel.hidden=false;input.setAttribute("aria-expanded","true")};
const score=(record,query)=>{
 const words=query.split(" ").filter(Boolean);if(!words.length)return 0;
 let total=0;const title=normalize(record.title),category=normalize(record.category),route=normalize(record.route);
 if(title===query)total+=140;else if(title.startsWith(query))total+=95;else if(title.includes(query))total+=70;
 if(category===query)total+=55;else if(category.includes(query))total+=35;
 if(route.includes(query))total+=22;
 for(const word of words){
  if(title.split(" ").some(x=>x.startsWith(word)))total+=13;else if(title.includes(word))total+=8;
  if(category.includes(word))total+=6;
  if(record.search.includes(word))total+=3;else return 0;
 }
 return total;
};
const choose=record=>{
 close();input.value=record.title;
 if(typeof openModule==="function")openModule(record.li,record.mi);
 if(record.li===7&&record.mi===0){
  const q=document.getElementById("sq");
  if(q){q.value=lastQuery;q.dispatchEvent(new Event("input",{bubbles:true}));}
 }
};
const render=()=>{
 const raw=input.value.trim(),query=normalize(raw);lastQuery=raw;panel.replaceChildren();listbox.replaceChildren();panel.appendChild(listbox);active=-1;
 if(!query){close();return}
 const results=records.map(record=>({record,rank:score(record,query)}))
  .filter(x=>x.rank>0).sort((a,b)=>b.rank-a.rank||a.record.title.localeCompare(b.record.title,"fa")).slice(0,9);
 if(!results.length){
  const empty=document.createElement("div");empty.className="tia-search-empty";empty.setAttribute("role","status");
  empty.textContent="نتیجه‌ای پیدا نشد. نام یک مفهوم علمی یا آزمایشگاه را امتحان کن.";
  panel.appendChild(empty);open();return;
 }
 const hint=document.createElement("div");hint.className="tia-search-hint";
 hint.textContent="برای بازکردن یک نتیجه، روی آن کلیک کن یا با کلیدهای جهت‌نما انتخابش کن.";panel.insertBefore(hint,listbox);
 results.forEach(({record},index)=>{
  const button=document.createElement("div");button.className="tia-search-result";button.id="tiaSearchOption"+index;button.tabIndex=-1;
  button.setAttribute("role","option");button.setAttribute("aria-selected","false");
  const icon=document.createElement("span");icon.className="tsr-icon";icon.textContent="⌕";
  const copy=document.createElement("span");copy.className="tsr-copy";
  const title=document.createElement("strong");title.textContent=record.title;
  const desc=document.createElement("small");desc.textContent=record.description.slice(0,170);
  const meta=document.createElement("em");meta.textContent=record.category+" · "+record.route;
  copy.append(title,desc,meta);button.append(icon,copy);
  button.addEventListener("mouseenter",()=>setActive(index));button.addEventListener("click",()=>choose(record));listbox.appendChild(button);
 });
 panel._records=results.map(x=>x.record);open();
};
const setActive=index=>{
 const items=[...listbox.querySelectorAll(".tia-search-result")];if(!items.length){active=-1;return}
 active=(index+items.length)%items.length;
 items.forEach((item,i)=>item.setAttribute("aria-selected",i===active?"true":"false"));
 input.setAttribute("aria-activedescendant",items[active].id);
 items[active].scrollIntoView({block:"nearest"});
};
input.addEventListener("input",render);
input.addEventListener("focus",()=>{if(input.value.trim())render()});
document.addEventListener("keydown",event=>{
 if(event.target!==input)return;
 if(event.key==="ArrowDown"&&!panel.hidden){event.preventDefault();setActive(active+1);return}
 if(event.key==="ArrowUp"&&!panel.hidden){event.preventDefault();setActive(active-1);return}
 if(event.key==="Escape"&&!panel.hidden){event.preventDefault();close();return}
 if(event.key==="Enter"&&!panel.hidden){
  const items=panel._records||[];
  if(items.length){event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();choose(items[active<0?0:active]);}
 }
},true);
document.addEventListener("pointerdown",event=>{if(!wrapper.contains(event.target))close()});
})();