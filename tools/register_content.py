#!/usr/bin/env python3
"""Register new labs/modules from tools/new_modules.json into every page of the site.

Updates: labs array (index.html + all pages), routes.js, footer/lab-index lists, noscript list,
sitemap.xml, per-module HTML pages, lab index pages, and assets/newmods.js (ABOUT/ABOUT2 text).
Idempotent: modules that are already registered are skipped. Run from anywhere.
"""
import subprocess as _sp, sys as _sys, os as _os
_B=_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),"bundle.py")
_sp.run([_sys.executable,_B,"--expand"],check=True)  # برچسب‌های جدا برای ویرایش
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://tia-app.github.io/tia-lab.io"
SPEC = json.load(open(os.path.join(ROOT, "tools", "new_modules.json"), encoding="utf8"))
rd = lambda p: open(os.path.join(ROOT, p), encoding="utf8").read()
def wr(p, t):
    os.makedirs(os.path.dirname(os.path.join(ROOT, p)), exist_ok=True)
    open(os.path.join(ROOT, p), "w", encoding="utf8").write(t)

# ---- 1) parse current registry
# labs تنها در assets/core.js زندگی می‌کند (منبع یگانه؛ در صفحه‌ها تکرار نمی‌شود)
CORE = "assets/core.js"
idx = rd(CORE)
m = re.search(r"const labs=\[(.*?)\n\];", idx, re.S)
entries = re.findall(r"\{name:\"([^\"]+)\",en:\"([^\"]+)\",icon:\"(.*?)\",tone:\"([^\"]+)\",desc:\"([^\"]+)\",mods:\[(.*?)\]\}", m.group(1), re.S)
labs = [dict(name=e[0], en=e[1], icon=e[2], tone=e[3], desc=e[4], mods=re.findall(r'"([^"]+)"', e[5])) for e in entries]
rt = rd("assets/routes.js")
R = json.loads(re.search(r"l:(\[.*?\]),m:", rt, re.S).group(1))
M = json.loads(re.search(r",m:(\[\[.*?\]\]),root:", rt, re.S).group(1))
assert len(labs) == len(R) == len(M), (len(labs), len(R), len(M))

FLASK = "<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M9 3h6M10 3v6l-5.2 9a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3'/><path d='M7.5 15h9'/></svg>"
L = SPEC["lab"]
if L["key"] not in R:
    R.append(L["key"]); M.append([])
    labs.append(dict(name=L["name"], en=L["en"], icon=FLASK, tone=L["tone"], desc=L["desc"], mods=[]))
newpages = []  # (labkey, slug, title, about_title, summary)
meta = {}
for lk, mods in SPEC["modules"].items():
    li = R.index(lk)
    for slug, name, at, summ in mods:
        if slug in M[li]:
            mi = M[li].index(slug)
        else:
            M[li].append(slug); labs[li]["mods"].append(name); mi = len(M[li]) - 1
            newpages.append((li, mi, lk, slug, name, at, summ))
        meta[f"{li}-{mi}"] = (at, summ, name)

# ---- 2) rebuild shared blocks
def js(s): return json.dumps(s, ensure_ascii=False)
labs_js = "const labs=[\n" + ",\n".join(
    '{name:%s,en:%s,icon:"%s",tone:"%s",desc:%s,mods:[%s]}' % (js(l["name"]), js(l["en"]), l["icon"], l["tone"], js(l["desc"]), ",".join(js(x) for x in l["mods"])) for l in labs) + "\n];"
# keep the exact original text for old labs (avoid json-escape drift)
old_block = m.group(0)
old_labs = re.findall(r"\{name:.*?mods:\[.*?\]\}", m.group(1), re.S)
parts = []
for i, l in enumerate(labs):
    if i < len(old_labs):
        t = old_labs[i]
        mm = re.search(r"mods:\[(.*?)\]\}$", t, re.S)
        t = t[:mm.start(1)] + ",".join(js(x) for x in l["mods"]) + "]}"
        parts.append(t)
    else:
        parts.append('{name:%s,en:%s,icon:"%s",tone:"%s",desc:%s,mods:[%s]}' % (js(l["name"]), js(l["en"]), l["icon"], l["tone"], js(l["desc"]), ",".join(js(x) for x in l["mods"])))
new_block = "const labs=[\n" + ",\n".join(parts) + "\n];"
wr(CORE, re.sub(r"const labs=\[.*?\n\];", lambda _: new_block, idx, count=1, flags=re.S))

wr("assets/routes.js", re.sub(r"window\.ROUTES=\{l:\[.*?\],m:\[\[.*?\]\],root:", lambda _: "window.ROUTES={l:" + json.dumps(R) + ",m:" + json.dumps(M) + ",root:", rt, count=1, flags=re.S))

def details():
    out = []
    for i, l in enumerate(labs):
        out.append("<div><b>%s:</b> %s</div>" % (l["name"], "".join('<a href="%s/%s/">%s</a>' % (R[i], M[i][j], n) for j, n in enumerate(l["mods"]))))
    return "<details><summary>فهرست همهٔ بخش‌ها</summary>" + "".join(out) + "</details>"
DET = details()
FOOT_OLD = '<a href="biology/">زیست\u200cشناسی</a></div><div><h2>منابع</h2>'
FOOT_NEW = '<a href="biology/">زیست\u200cشناسی</a><a href="chemistry/">شیمی</a></div><div><h2>منابع</h2>'
SCRIPTS = ["kit.js?v=4", "real.js?v=3","newmods.js?v=2", "chem.js?v=7", "chem100.js?v=1", "phys2.js?v=7", "bio5.js?v=5", "earth.js?v=4", "learn.js?v=4", "a11y.js?v=1", "pwa.js?v=2", "offline-packs.js?v=1", "missions.js?v=1", "xr.js?v=1", "lab3d.js?v=1"]

def patch_common(t):
    t = re.sub(r"const labs=\[.*?\n\];", lambda _: new_block, t, count=1, flags=re.S)
    t = re.sub(r"<details><summary>.*?</details>", lambda _: DET, t, count=1, flags=re.S)
    if FOOT_OLD in t and FOOT_NEW not in t: t = t.replace(FOOT_OLD, FOOT_NEW, 1)
    for sname in SCRIPTS:  # remove old placement, then insert BEFORE engines6.js (it boots TIA_START)
        t = re.sub(r'<script src="assets/%s(\?v=\d+)?"[^>]*></script>\n' % re.escape(sname.split("?")[0]), "", t)
    mm = re.search(r'<script src="assets/engines6\.js\?v=\d+"( defer)?></script>\n', t)
    assert mm, "engines6 tag not found"
    tags = "".join('<script src="assets/%s"%s></script>\n' % (sn, mm.group(1) or "") for sn in SCRIPTS)
    t = t[:mm.start()] + tags + t[mm.start():]
    t = re.sub(r'(آزمایشگاه‌ها <span class="count">)[۰-۹]+(</span>)', lambda m: m.group(1) + str(len(labs)).translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")) + m.group(2), t)
    NAV = '<a class="nav" href="ai-chat/" style="text-decoration:none"><i aria-hidden="true">✳</i> هوش مصنوعی تیا</a>'
    t = t.replace('<i aria-hidden="true">✳</i> فضای هوش مصنوعی</a>', '<i aria-hidden="true">✳</i> هوش مصنوعی تیا</a>')
    if 'href="ai-chat/"' not in t:
        t = t.replace('<button class="nav" data-view="dashboard">', NAV + '\n <button class="nav" data-view="dashboard">', 1)
    return t

# ---- 3) apply to all existing pages
pages = []
for dp, dn, fn in os.walk(ROOT):
    if ".git" in dp.split(os.sep) or "site-upload" in dp: continue
    for f in fn:
        if f == "index.html": pages.append(os.path.join(dp, f))
for p in pages:
    rel = os.path.relpath(p, ROOT)
    t = open(p, encoding="utf8").read()
    if "assets/core.js" not in t: continue
    n = patch_common(t)
    if rel == "index.html":
        n = n.replace("<li><b>دانشنامه</b>: یادداشت‌های کوتاه و مرجع‌های علمی</li></ul>", "<li><b>دانشنامه</b>: یادداشت‌های کوتاه و مرجع‌های علمی</li><li><b>زیست‌شناسی</b>: دستگاه عصبی، حواس، هورمون‌ها و کانی‌ها</li><li><b>شیمی</b>: %s</li></ul>" % L["desc"]) if "<li><b>شیمی</b>" not in n else n
    if n != t: open(p, "w", encoding="utf8").write(n)

# ---- 4) create pages
def esc(s): return html.escape(s, quote=True)
def make_page(tmpl_path, old, new):
    t = rd(tmpl_path)
    for a, b in old_new_pairs(old, new): t = t.replace(a, b)
    return t
def old_new_pairs(old, new):
    pairs = []
    for k in ("title", "desc", "h1", "url", "start", "base"):
        pairs.append((old[k], new[k]))
    return pairs

def read_info(path):
    t = rd(path)
    title = re.search(r"<title>(.*?)</title>", t).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', t).group(1)
    h1 = re.search(r"<noscript><h1>(.*?)</h1>", t).group(1)
    url = re.search(r'<link rel="canonical" href="(.*?)"', t).group(1)
    start = re.search(r"window\.TIA_START=(\[.*?\])", t).group(1)
    base = re.search(r'<base href="(.*?)">', t).group(1)
    return dict(title=title, desc=desc, h1=h1, url=url, start=start, base=base)

TM = "physics/static-electricity/index.html"
TL = "physics/index.html"
oi = read_info(TM)
ol = read_info(TL)
today = "2026-12-08"
sm = rd("sitemap.xml")
add_sm = ""
# lab index pages for chemistry (new) and refreshed counts for physics/biology
chem_i = R.index("chemistry")
def lab_info(li):
    l = labs[li]
    return dict(title="آزمایشگاه %s | آزمایشگاه تیا" % l["name"],
                desc="آزمایشگاه %s در آزمایشگاه تیا: %s. %d ابزار و شبیه‌ساز تعاملی مثل %s، %s و %s برای بچه‌های پایه هشتم." % (l["name"], l["desc"].rstrip("."), len(l["mods"]), l["mods"][0], l["mods"][1], l["mods"][2]),
                h1="آزمایشگاه %s" % l["name"], url="%s/%s/" % (BASE, R[li]), start="[%d]" % li, base="../")
for li in range(len(labs)):
    path = f"{R[li]}/index.html"
    ni = lab_info(li)
    if os.path.exists(os.path.join(ROOT, path)):
        if R[li] in ("physics", "biology", "earth"):
            t = rd(path)
            n = re.sub(r"(\d+) ابزار و شبیه\u200cساز", "%d ابزار و شبیه\u200cساز" % len(labs[li]["mods"]), t)
            if n != t: wr(path, n)
        continue
    t = rd(TL)
    pairs = [(ol["title"], ni["title"]), (ol["desc"], esc(ni["desc"]).replace("&#x27;", "'")), (ol["h1"], ni["h1"]), (ol["url"], ni["url"]), ("window.TIA_START=[2]", "window.TIA_START=" + ni["start"]),
             (f"{BASE}/physics/", ni["url"])]
    for a, b in pairs: t = t.replace(a, b)
    # fix description inside JSON-LD (not html-escaped)
    t = t.replace(json.dumps(ol["desc"], ensure_ascii=False)[1:-1], ni["desc"])
    wr(path, t)
    add_sm += '<url><loc>%s</loc><lastmod>%s</lastmod><priority>0.8</priority></url>\n' % (ni["url"], today)

for li, mi, lk, slug, name, at, summ in newpages:
    path = f"{lk}/{slug}/index.html"
    ni = dict(title="%s | %s | آزمایشگاه تیا" % (name, labs[li]["name"]), desc=summ, h1=at, url="%s/%s/%s/" % (BASE, lk, slug), start="[%d,%d]" % (li, mi), base="../../")
    t = rd(TM)
    for a, b in [(oi["title"], ni["title"]), (oi["desc"], esc(ni["desc"])), (oi["h1"], ni["h1"]), (oi["url"], ni["url"]), ("window.TIA_START=" + oi["start"], "window.TIA_START=" + ni["start"])]:
        assert a in t, a
        t = t.replace(a, b)
    t = t.replace(json.dumps(oi["desc"], ensure_ascii=False)[1:-1], ni["desc"])
    t = patch_common(t)
    wr(path, t)
    add_sm += '<url><loc>%s</loc><lastmod>%s</lastmod><priority>0.6</priority></url>\n' % (ni["url"], today)
if add_sm: wr("sitemap.xml", sm.replace("</urlset>", add_sm + "</urlset>"))

# ---- 5) metadata js
about = {k: [v[0], v[1], []] for k, v in meta.items()}
about2 = {k: v[1] for k, v in meta.items()}
wr("assets/newmods.js", "/* تولیدشده با tools/register_content.py از tools/new_modules.json */\n(()=>{const A=window.ABOUT=window.ABOUT||{},B=window.ABOUT2=window.ABOUT2||{};Object.assign(A,%s);Object.assign(B,%s)})();\n" % (json.dumps(about, ensure_ascii=False), json.dumps(about2, ensure_ascii=False)))
print("labs:", len(labs), "modules:", sum(len(l["mods"]) for l in labs), "new pages:", len(newpages))
_sp.run([_sys.executable,_B],check=True)  # یک‌پارچه‌سازی دوباره
