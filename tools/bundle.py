#!/usr/bin/env python3
"""یک‌پارچه‌سازی اسکریپت‌ها برای سرعت بارگیری.
   python3 tools/bundle.py            ← همهٔ اسکریپت‌های defer را در assets/app.min.js کوچک و یکی می‌کند و برچسب‌ها را در همهٔ صفحه‌ها عوض می‌کند
   python3 tools/bundle.py --expand   ← برعکس: برچسب‌های جدا را برمی‌گرداند (قبل از register_content.py / bump_version.py)
منبع حقیقت: فایل‌های assets/*.js و ترتیب در tools/bundle_order.json. tia-ai-widget.js جدا می‌ماند (از ویژگی‌های برچسب خودش می‌خواند)."""
import hashlib, json, os, re, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = os.path.join(ROOT, "tools", "bundle_order.json")
def esbuild():
    """esbuild را در چند جای ممکن پیدا کن (نصب محلی، PATH، تصویر قبلی)."""
    for c in (os.path.join(ROOT, "node_modules", ".bin", "esbuild"), shutil.which("esbuild"),
              "/opt/npm-tools/node_modules/.bin/esbuild"):
        if c and os.path.isfile(c): return c
    sys.exit("esbuild پیدا نشد؛ نصبش کن: npm i esbuild")
ESB = esbuild()
KEEP = {"tia-ai-widget.js", "core.js"}
CORE = {"routes.js", "mathcore.js", "engines.js", "learn.js", "a11y.js", "pwa.js", "fx.js", "motion.js", "lazyload.js"}
TAG = re.compile(r'<script src="assets/([\w.\-]+\.js)(\?v=\d+)?"( defer)?></script>\n?')
BUN = re.compile(r'<script src="assets/app\.min\.js(\?v=[\w]+)?"( defer)?></script>\n?')
DYN = re.compile(r'\(\(\)=>\{const current=document\.currentScript;if\(!current\)return;const script=document\.createElement\("script"\);script\.src=new URL\("([\w.\-]+)\?v=\d+",current\.src\)\.href;script\.async=false;document\.head\.appendChild\(script\)\}\)\(\);')

PRE = re.compile(r'<link rel="preload" as="script"[^>]*data-ch>\n?')

def pages():
    out = []
    for dp, dn, fn in os.walk(ROOT):
        parts = dp.split(os.sep)
        if ".git" in parts or "site-upload" in parts or "node_modules" in parts: continue
        for f in fn:
            if f.endswith(".html"):
                p = os.path.join(dp, f); t = open(p, encoding="utf8").read()
                if "assets/core.js" in t or BUN.search(t) or 'src="assets/routes.js' in t: out.append((p, t))
    return out

def expand():
    order = json.load(open(ORDER))
    n = 0
    for p, t in pages():
        if BUN.search(t):
            t2 = BUN.sub(lambda m: "".join('<script src="assets/%s"%s></script>\n' % (u, m.group(2) or "") for u in order), t, count=1)
            open(p, "w", encoding="utf8").write(t2); n += 1
    print("expand:", n, "pages")

def mini(path, name):
    src = open(path, encoding="utf8").read()
    if name == "fx.js":
        extra = []
        def grab(m):
            extra.append(m.group(1)); return ""
        src = DYN.sub(grab, src)
        for e in extra:
            src += "\n;" + open(os.path.join(ROOT, "assets", e), encoding="utf8").read()
    r = subprocess.run([ESB, "--minify", "--target=es2019", "--charset=utf8", "--log-level=error"], input=src, capture_output=True, text=True)
    if r.returncode: sys.exit("esbuild error in %s:\n%s" % (name, r.stderr))
    return r.stdout

def bundle():
    pg = pages()
    ref = None
    for p, t in pg:
        if BUN.search(t): sys.exit("صفحه‌ها فشرده‌اند؛ اول --expand را اجرا کن: " + p)
        lst = [m.group(1) + (m.group(2) or "") for m in TAG.finditer(t) if m.group(1) not in KEEP]
        if ref is None: ref = lst
        elif lst != ref: sys.exit("فهرست اسکریپت‌ها در صفحهٔ %s فرق دارد" % p)
    names = [u.split("?")[0] for u in ref]
    cn = [n for n in names if n in CORE]; rn = [n for n in names if n not in CORE]
    # «بقیه» دیگر یک فایل نیست: هر آزمایشگاه و بخش مشترک تکهٔ خودش را دارد (tools/split_chunks.cjs)
    node = shutil.which("node") or sys.exit("node پیدا نشد")
    r = subprocess.run([node, os.path.join(ROOT, "tools", "split_chunks.cjs")], capture_output=True, text=True)
    if r.returncode: sys.exit("split_chunks.cjs ناموفق:\n" + r.stdout + r.stderr)
    sys.stdout.write(r.stdout.replace("chunks:", "chunks:", 1))
    manifest = open(os.path.join(ROOT, "tools", "chunks_manifest.json"), encoding="utf8").read()
    hr = json.loads(manifest)["v"]
    stale = os.path.join(ROOT, "assets", "app.rest.min.js")
    if os.path.exists(stale): os.remove(stale)
    core = 'window.TIA_CHUNKS=%s;\n' % manifest + ";\n".join(mini(os.path.join(ROOT, "assets", n), n) for n in cn)
    h = hashlib.sha256(core.encode()).hexdigest()[:8]
    open(os.path.join(ROOT, "assets", "app.min.js"), "w", encoding="utf8").write(core + "\n")
    json.dump(ref, open(ORDER, "w"), ensure_ascii=False, indent=0)
    for p, t in pg:
        first = [True]
        def sub(m):
            if m.group(1) in KEEP: return m.group(0)
            if first[0]: first[0] = False; return '<script src="assets/app.min.js?v=%s"%s></script>\n' % (h, m.group(3) or "")
            return ""
        t = PRE.sub("", TAG.sub(sub, t))
        ms = re.search(r"TIA_START\s*=\s*\[(\d+),\s*(\d+)\]", t)
        if ms:   # صفحهٔ ماژول: فایل‌های همان آزمایشگاه از همان لحظهٔ خواندن HTML دانلود شوند
            L = json.loads(manifest)["labs"][int(ms.group(1))]; M = json.loads(manifest)
            urls = M["rt"] + [M["libs"][k] for k in L["libs"]] + L["files"]
            tags = "".join('<link rel="preload" as="script" href="%s" data-ch>\n' % u for u in urls)
            t = t.replace('<script src="assets/app.min.js', tags + '<script src="assets/app.min.js', 1)
        open(p, "w", encoding="utf8").write(t)
    print("bundle: core %d files %.0f KB (v=%s) + chunks (v=%s) %d files, %d pages" % (len(cn), len(core.encode()) / 1024, h, hr, len(rn), len(pg)))

if __name__ == "__main__":
    expand() if "--expand" in sys.argv else bundle()
