(()=>{
"use strict";
const root=document.getElementById("toolContent");
if(!root)return;
const style=document.createElement("style");
style.textContent=[
".tia-viz{position:relative}",
".tia-viz-toolbar{position:absolute;z-index:5;top:8px;right:8px;display:flex;gap:6px;align-items:center;opacity:.72;transition:opacity .2s}",
".tia-viz:hover .tia-viz-toolbar,.tia-viz:focus-within .tia-viz-toolbar{opacity:1}",
".tia-viz-tool{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:5px 9px;border:1px solid #7183a866;border-radius:8px;background:#0b1425ef;color:#edf2ff;font:11px Vazirmatn,Tahoma,sans-serif;cursor:pointer;backdrop-filter:blur(10px)}",
".tia-viz-tool:hover{border-color:#9c8cff;background:#202747}",
".tia-viz-tool:focus-visible{outline:2px solid #51d5e8;outline-offset:2px}",
".tia-viz:fullscreen,.tia-viz:-webkit-full-screen{width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0!important;border-radius:0!important;background:#080b14!important;display:flex;align-items:center;justify-content:center}",
".canvaswrap:fullscreen canvas,.canvaswrap:-webkit-full-screen canvas{width:100%!important;height:auto!important;max-height:calc(100vh - 16px)!important;object-fit:contain}",
".b3:fullscreen canvas,.b3:-webkit-full-screen canvas{width:100%!important;height:100%!important}",
".tia-viz:fullscreen .tia-viz-toolbar,.tia-viz:-webkit-full-screen .tia-viz-toolbar{top:14px;right:14px}",
"@media(max-width:600px){.tia-viz-toolbar{top:8px;right:8px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;opacity:1}.tia-viz-tool{min-height:30px;padding:4px 7px;font-size:10px;white-space:nowrap}}",
"@media(prefers-reduced-motion:reduce){.tia-viz-toolbar{transition:none}}"
].join("");
document.head.appendChild(style);
const notify=(button,message)=>{
 const old=button.textContent;
 button.textContent=message;
 button.disabled=true;
 setTimeout(()=>{if(button.isConnected){button.textContent=old;button.disabled=false}},1600);
};
const filename=()=>{
 const title=root.querySelector(".tool h1")?.textContent||"tia-lab";
 return title.trim().replace(/[\\/:*?"<>|]/g,"-").replace(/\s+/g,"-").slice(0,70)||"tia-lab";
};
const saveCanvas=async(canvas,button)=>{
 try{
  if(!canvas||!canvas.getContext("2d"))throw new Error("not-2d");
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  if(!blob)throw new Error("empty");
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=filename()+".png";document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  notify(button,"ذخیره شد ✓");
 }catch(e){notify(button,"ذخیره ممکن نیست");}
};
const addTools=target=>{
 if(target.closest(".d3"))return;
 if(target.dataset.tiaTools==="1")return;
 target.dataset.tiaTools="1";
 target.classList.add("tia-viz");
 const bar=document.createElement("div");
 bar.className="tia-viz-toolbar";
 bar.setAttribute("role","toolbar");
 bar.setAttribute("aria-label","ابزارهای نمایش آزمایش");
 const full=document.createElement("button");
 full.type="button";full.className="tia-viz-tool";
 full.textContent="⛶ تمام‌صفحه";
 full.setAttribute("aria-label","نمایش آزمایش در حالت تمام‌صفحه");
 full.addEventListener("click",async()=>{
  try{
   if(document.fullscreenElement===target)await document.exitFullscreen();
   else if(target.requestFullscreen)await target.requestFullscreen();
   else notify(full,"پشتیبانی نمی‌شود");
  }catch(e){notify(full,"تمام‌صفحه در دسترس نیست");}
 });
 bar.appendChild(full);
 const canvas=target.querySelector("canvas");
 if(target.classList.contains("canvaswrap")&&canvas&&canvas.getContext("2d")){
  const save=document.createElement("button");
  save.type="button";save.className="tia-viz-tool";save.textContent="↓ ذخیره تصویر";
  save.setAttribute("aria-label","ذخیره تصویر آزمایش به صورت PNG");
  save.addEventListener("click",()=>saveCanvas(canvas,save));
  bar.appendChild(save);
 }
 target.insertBefore(bar,target.firstChild);
};
const scan=node=>{
 if(node.nodeType!==1)return;
 if(node.matches(".canvaswrap,.b3"))addTools(node);
 node.querySelectorAll?.(".canvaswrap,.b3").forEach(addTools);
};
scan(root);
const observer=new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes)scan(node);
});
observer.observe(root,{childList:true,subtree:true});
document.addEventListener("fullscreenchange",()=>{
 document.querySelectorAll(".tia-viz-toolbar button[aria-label='نمایش آزمایش در حالت تمام‌صفحه']").forEach(button=>{
  const target=button.closest(".tia-viz");
  if(target)button.textContent=document.fullscreenElement===target?"↙ خروج از تمام‌صفحه":"⛶ تمام‌صفحه";
 });
});
})();