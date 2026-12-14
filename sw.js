/* آزمایشگاه تیا: اجرای آفلاین. این فایل را tools/build_sw.py می‌سازد؛ دستی ویرایشش نکن. */
const CACHE="tia-a0c2291470",PRE=["./", "index.html", "ai-chat/", "assets/vendor/Vazirmatn-variable.woff2?v=1", "assets/vendor/vazirmatn.css?v=1", "manifest.webmanifest", "favicon-32.png", "assets/apple-touch-icon.png", "assets/fx.css", "assets/space-theme.css?v=5", "assets/motion.css?v=4", "assets/site.css?v=13", "assets/logo-84.png", "assets/core.js?v=2", "assets/app.min.js?v=a41915bb", "assets/tia-ai-widget.js?v=5", "quiz/", "assets/question-bank.js?v=2", "assets/quiz.js?v=1"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("tia-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const nav=r.mode==="navigate"||(r.headers.get("accept")||"").includes("text/html");
 const net=()=>fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp)).catch(()=>{})}return res});
 const off=async()=>{const c=await caches.open(CACHE);let m=await c.match(r,{ignoreSearch:true});
  if(!m&&nav)m=await c.match(new URL("index.html",self.registration.scope).href)||await c.match(self.registration.scope);
  return m||new Response("بدون اینترنت",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})};
 /* صفحه‌ها: نسخهٔ ذخیره‌شده فوراً می‌آید و به‌روزرسانی در پس‌زمینه انجام می‌شود (stale-while-revalidate). */
 if(nav){e.respondWith((async()=>{const c=await caches.open(CACHE);const m=await c.match(r,{ignoreSearch:true});const n=net();if(m){n.catch(()=>{});return m}try{return await n}catch(_){return off()}})());return}
 /* دارایی‌ها: از حافظه، و به‌روزرسانی بی‌صدا در پس‌زمینه. */
 e.respondWith(caches.open(CACHE).then(async c=>{const m=await c.match(r);if(m){net().catch(()=>{});return m}return net().catch(off)}))});
