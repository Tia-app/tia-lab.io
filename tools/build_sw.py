#!/usr/bin/env python3
"""ساخت sw.js: فهرست فایل‌های پیش‌ذخیره از index.html خوانده و نام حافظه از محتوای آن‌ها ساخته می‌شود.
بعد از هر تغییر در assets یا index.html این را اجرا کن (idempotent)."""
import hashlib, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "index.html").read_text(encoding="utf-8")
refs = []
# three.min.js عمداً پیش‌ذخیره نمی‌شود (۵۸۹KB)؛ بار اول در زمان بیکاری می‌آید و همان‌جا در حافظهٔ آفلاین ذخیره می‌شود.
EXTRA = ["assets/pwa.js", "quiz/", "sim/", "assets/question-bank.js?v=2", "assets/exam-engine.js?v=1", "assets/quiz.js?v=2"]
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
# برای تغییر سازگاری کش، این شناسه را افزایش بده؛ خروجی sw.js باید با آن همگام بماند.
ver = "hybrid-cache-" + h.hexdigest()[:10]
tpl = r'''/* آزمایشگاه تیا: اجرای آفلاین. این فایل را tools/build_sw.py می‌سازد؛ دستی ویرایشش نکن. */
const CACHE="tia-%VER%",PRE=%PRE%;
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
'''
import json
out = tpl.replace("%VER%", ver).replace("%PRE%", json.dumps(files, ensure_ascii=False))
(ROOT / "sw.js").write_text(out, encoding="utf-8")
print("sw.js:", len(files), "files, cache tia-" + ver)


# ---- بستهٔ آفلاین هر آزمایشگاه: assets/offline-packs.json ----
import os
rt = (ROOT / "assets" / "routes.js").read_text(encoding="utf-8")
R = json.loads(re.search(r"l:(\[.*?\]),m:", rt, re.S).group(1))
M = json.loads(re.search(r",m:(\[\[.*?\]\]),root:", rt, re.S).group(1))
core_min = (ROOT / "assets" / "app.min.js").read_text(encoding="utf-8")
CH = json.loads((ROOT / "tools" / "chunks_manifest.json").read_text(encoding="utf-8"))
def _u(u): return u.split("?")[0]
SHARED = [_u(u) for u in CH["rt"] + CH["home"]]
LABX = {}
for _i, _L in enumerate(CH["labs"]):
    LABX[_i] = [_u(CH["libs"][k]) for k in _L["libs"]] + [_u(f) for f in _L["files"]]
ASSET = re.compile(r'(?:src|href)="((?:assets/|favicon)[^"#]+)"')
def size_of(u):
    p = ROOT / u.split("?")[0]
    if p.is_dir(): p = p / "index.html"
    return p.stat().st_size if p.is_file() else 0
def hash_of(urls):
    hh = hashlib.sha256()
    for u in urls:
        p = ROOT / u.split("?")[0]
        if p.is_dir(): p = p / "index.html"
        if p.is_file(): hh.update(p.read_bytes())
    return hh.hexdigest()[:10]
packs = {}
for i, lab in enumerate(R):
    pages = [lab + "/"] + [lab + "/" + slug + "/" for slug in M[i]]
    assets = []
    for pg in pages:
        f = ROOT / pg / "index.html"
        if not f.is_file(): continue
        for m in ASSET.finditer(f.read_text(encoding="utf-8")):
            if m.group(1) not in assets: assets.append(m.group(1))
    for extra in SHARED + LABX.get(i, []) + ["assets/vendor/three.min.js"]:
        if extra not in assets: assets.append(extra)
    urls = pages + assets
    packs[lab] = {"n": len(pages), "files": len(urls), "bytes": sum(size_of(u) for u in urls), "h": hash_of(urls), "urls": urls}
(ROOT / "assets" / "offline-packs.json").write_text(json.dumps({"v": 1, "labs": packs}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("offline-packs.json:", ", ".join("%s %d pages %.1fMB" % (k, v["n"], v["bytes"]/1048576) for k, v in packs.items()))
