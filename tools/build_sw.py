#!/usr/bin/env python3
"""ساخت sw.js: فهرست فایل‌های پیش‌ذخیره از index.html خوانده و نام حافظه از محتوای آن‌ها ساخته می‌شود.
بعد از هر تغییر در assets یا index.html این را اجرا کن (idempotent)."""
import hashlib, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "index.html").read_text(encoding="utf-8")
refs = []
# three.min.js عمداً پیش‌ذخیره نمی‌شود (۵۸۹KB)؛ بار اول در زمان بیکاری می‌آید و همان‌جا در حافظهٔ آفلاین ذخیره می‌شود.
EXTRA = ["quiz/", "assets/question-bank.js?v=2", "assets/quiz.js?v=1"]
for m in re.finditer(r'(?:src|href)="((?:assets/[^"#]+)|manifest\.webmanifest|favicon[^"]*)"', html):
    u = m.group(1)
    if u not in refs:
        refs.append(u)
files = ["./", "index.html", "ai-chat/"] + refs + [u for u in EXTRA if u not in refs]
h = hashlib.sha256()
for u in ["index.html", "404.html", "quiz/index.html", "ai-chat/index.html"] + refs:
    p = ROOT / u.split("?")[0]
    if p.is_file():
        h.update(p.read_bytes())
ver = h.hexdigest()[:10]
tpl = r'''/* آزمایشگاه تیا: اجرای آفلاین. این فایل را tools/build_sw.py می‌سازد؛ دستی ویرایشش نکن. */
const CACHE="tia-%VER%",PRE=%PRE%;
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
'''
import json
out = tpl.replace("%VER%", ver).replace("%PRE%", json.dumps(files, ensure_ascii=False))
(ROOT / "sw.js").write_text(out, encoding="utf-8")
print("sw.js:", len(files), "files, cache tia-" + ver)
