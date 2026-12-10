#!/usr/bin/env python3
"""ساخت sw.js: فهرست فایل‌های پیش‌ذخیره از index.html خوانده و نام حافظه از محتوای آن‌ها ساخته می‌شود.
بعد از هر تغییر در assets یا index.html این را اجرا کن (idempotent)."""
import hashlib, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "index.html").read_text(encoding="utf-8")
refs = []
for m in re.finditer(r'(?:src|href)="((?:assets/[^"#]+)|manifest\.webmanifest|favicon[^"]*)"', html):
    u = m.group(1)
    if u not in refs:
        refs.append(u)
files = ["./", "index.html", "ai-chat/"] + refs
h = hashlib.sha256()
for u in ["index.html"] + refs:
    p = ROOT / u.split("?")[0]
    if p.is_file():
        h.update(p.read_bytes())
ver = h.hexdigest()[:10]
tpl = r'''/* آزمایشگاه تیا: اجرای آفلاین. این فایل را tools/build_sw.py می‌سازد؛ دستی ویرایشش نکن. */
const CACHE="tia-%VER%",PRE=%PRE%;
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRE.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("tia-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(async()=>{
  const c=await caches.open(CACHE);let m=await c.match(r,{ignoreSearch:true});
  if(!m&&r.mode==="navigate")m=await c.match(new URL("index.html",self.registration.scope).href)||await c.match(self.registration.scope);
  return m||new Response("بدون اینترنت",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}))});
'''
import json
out = tpl.replace("%VER%", ver).replace("%PRE%", json.dumps(files, ensure_ascii=False))
(ROOT / "sw.js").write_text(out, encoding="utf-8")
print("sw.js:", len(files), "files, cache tia-" + ver)
