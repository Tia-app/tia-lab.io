/* آزمایشگاه تیا: اجرای آفلاین. این فایل را tools/build_sw.py می‌سازد؛ دستی ویرایشش نکن. */
const CACHE="tia-hybrid-cache-95856f366b",PRE=["./", "index.html", "ai-chat/", "assets/vendor/Vazirmatn-variable.woff2?v=1", "assets/vendor/vazirmatn.css?v=1", "manifest.webmanifest", "favicon-32.png", "assets/apple-touch-icon.png", "assets/fx.css", "assets/space-theme.css?v=7", "assets/motion.css?v=5", "assets/site.css?v=16", "assets/logo-84.png", "assets/core.js?v=2", "assets/app.min.js?v=d081bac1", "assets/tia-ai-widget.js?v=7", "assets/pwa.js", "quiz/", "sim/", "assets/question-bank.js?v=2", "assets/exam-engine.js?v=1", "assets/quiz.js?v=2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("tia-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const nav=r.mode==="navigate"||(r.headers.get("accept")||"").includes("text/html");
 const versioned=u.searchParams.has("v")||u.searchParams.has("ver")||/(?:^|[.-])[a-f0-9]{8,}(?:[.-]|$)/i.test(u.pathname.split("/").pop()||"");
 const immutable=!nav&&versioned&&["script","style","font","image"].includes(r.destination);
 const refresh=nav||(!immutable&&(r.destination==="script"||r.destination==="style"||r.destination==="worker"||u.pathname.toLowerCase().endsWith(".json")||u.pathname.toLowerCase().endsWith(".webmanifest")));
 const net=()=>fetch(r,{cache:nav?"no-cache":"default"}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp)).catch(()=>{})}return res});
 const off=async()=>{let m=await find(r,{ignoreSearch:true});
  if(!m&&nav)m=await find(new URL("index.html",self.registration.scope).href)||await find(self.registration.scope);
  return m||new Response("بدون اینترنت",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})};
 /* اینترنت کند یا فیلترشده: اگر نسخهٔ کش هست، بعد از ۲٫۵ ثانیه همان نشان داده می‌شود و شبکه در پس‌زمینه ادامه می‌دهد. */
 const race=async()=>{const fresh=net();e.waitUntil(fresh.catch(()=>{}));const cached=await find(r);if(!cached)return fresh.catch(off);
  return Promise.race([fresh.then(res=>res.status>=500?cached:res).catch(()=>cached),new Promise(done=>setTimeout(()=>done(cached),2500))])};
 /* فایل‌های نسخه‌دار با تغییر URL نسخهٔ تازه می‌گیرند؛ کش سریع برای آن‌ها امن است. */
 if(immutable){e.respondWith((async()=>{const m=await find(r);if(m)return m;return net().catch(off)})());return}
 /* صفحات و منابع بدون نسخه: ابتدا شبکه، سپس نسخهٔ کش‌شده در حالت آفلاین. */
 if(refresh){e.respondWith(race());return}
 /* رسانه‌های ثابت: کش سریع، با پشتیبان شبکه و حالت آفلاین. */
 e.respondWith((async()=>{const m=await find(r);if(m)return m;return net().catch(off)})())});
/* بستهٔ آفلاین هر آزمایشگاه: حافظهٔ جدا با نام pack-<lab> که با به‌روزرسانی سرویس‌ورکر پاک نمی‌شود. */
const META=()=>new URL("__pack_meta__",self.registration.scope).href;
async function find(r,opt){const c=await caches.open(CACHE);let m=await c.match(r,opt);if(m)return m;
 for(const k of await caches.keys()){if(k.startsWith("pack-")){const p=await caches.open(k);m=await p.match(r,opt);if(m)return m}}return null}
async function packStatus(lab,say){const ok=await caches.has("pack-"+lab);if(!ok){say({type:"pack-status",lab,state:"none"});return}
 const p=await caches.open("pack-"+lab),m=await p.match(META());if(!m){say({type:"pack-status",lab,state:"partial"});return}
 const j=await m.json();say({type:"pack-status",lab,state:"ready",ver:j.ver,at:j.at,n:j.n,failed:j.failed})}
async function packRun(d,say){const lab=d.lab,urls=d.urls||[],cache=await caches.open("pack-"+lab);let done=0,failed=0,i=0;
 const base=self.registration.scope;
 async function one(){while(i<urls.length){const u=urls[i++],req=new Request(new URL(u,base).href);
  try{if(!(await cache.match(req))){const res=await fetch(req,{cache:"reload"});if(!res.ok)throw 0;await cache.put(req,res)}}catch(_){failed++}
  done++;say({type:"pack-progress",lab,done,total:urls.length,failed})}}
 await Promise.all([one(),one(),one(),one()]);
 await cache.put(META(),new Response(JSON.stringify({ver:d.ver,at:Date.now(),n:urls.length,failed}),{headers:{"Content-Type":"application/json"}}));
 say({type:"pack-status",lab,state:failed?"partial":"ready",ver:d.ver,at:Date.now(),n:urls.length,failed})}
self.addEventListener("message",e=>{const d=e.data||{},src=e.source,say=m=>{try{src&&src.postMessage(m)}catch(_){}};
 if(d.type==="pack")e.waitUntil(packRun(d,say));
 else if(d.type==="pack-status")e.waitUntil(packStatus(d.lab,say));
 else if(d.type==="pack-delete")e.waitUntil(caches.delete("pack-"+d.lab).then(()=>say({type:"pack-status",lab:d.lab,state:"none"})))});
