#!/usr/bin/env python3
"""ساخت صفحه‌های sim/ از قطعه‌های tools/sim_pages/<slug>.frag و فهرست PAGES.
   هر قطعه فقط بدنهٔ صفحه است؛ سرصفحه، پاورقی، متاها و JSON-LD از اینجا می‌آید.
   python3 tools/make_sim_pages.py   (idempotent؛ sitemap.xml را هم به‌روز می‌کند)"""
import html, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://tia-app.github.io/tia-lab.io"
DATE = "2026-12-15"
# slug, عنوان، توضیح، اسکریپت‌های خاص صفحه (به ترتیب)
PAGES = [
  ("", "شبیه‌سازهای سنگین", "چهار شبیه‌ساز پژوهشی در مرورگر: معادلهٔ موج دوبعدی، معادلهٔ شرودینگر، گرانش چندجسمی و مارپیچ اولام تا یک میلیارد؛ همه با محاسبهٔ موازی در Worker.", []),
  ("ulam-billion", "مارپیچ اولام تا یک میلیارد", "مارپیچ اولام با حد یک میلیارد و تا ۲ به توان ۵۳؛ بزرگ‌نمایی، آزمون اول بودن قطعی، تجزیهٔ عدد و شمارش اول‌ها با غربال قطعه‌ای موازی.", ["sim/ulam-billion/ulam-core.js", "sim/ulam-billion/ulam.js"]),
  ("wave2d", "معادلهٔ موج دوبعدی", "شبیه‌سازی موج دوبعدی با تفاضل متناهی: شکاف تک و دوگانه، دیوار بازتابنده و چشمه‌های دلخواه، با اندازه‌گیری زندهٔ انرژی.", ["sim/wave2d/wave-core.js", "sim/wave2d/wave.js"]),
  ("schrodinger", "معادلهٔ شرودینگر دوبعدی", "بستهٔ موج کوانتومی در برابر سد، چاه و شکاف دوگانه؛ چگالی احتمال، فاز، پایستگی نرم و احتمال عبور تونلی به‌صورت زنده.", ["sim/schrodinger/schro-core.js", "sim/schrodinger/schro.js"]),
  ("nbody", "گرانش چندجسمی", "شبیه‌سازی N-جسم با الگوریتم بارنز–هات و بیش از سه هزار جرم: برخورد کهکشان‌ها، منظومهٔ شمسی و بررسی پایستگی انرژی.", ["sim/nbody/nbody-core.js", "sim/nbody/nbody.js"]),
]
BASE_SCRIPTS = ["assets/tia-workers.js", "assets/sim-heavy.js"]

def head(slug, title, desc, depth):
    rel = "../" * depth
    url = SITE + "/sim/" + (slug + "/" if slug else "")
    full = title + " | آزمایشگاه تیا"
    e = html.escape
    ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": full, "description": desc, "url": url,
          "inLanguage": "fa", "applicationCategory": "EducationalApplication", "operatingSystem": "Web"}
    return f'''<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<base href="{rel}">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#080b14">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<meta name="author" content="آزمایشگاه تیا"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="آزمایشگاه تیا"><meta property="og:title" content="{e(full)}"><meta property="og:description" content="{e(desc)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(full)}"><meta name="twitter:description" content="{e(desc)}">
<link rel="preload" href="assets/vendor/Vazirmatn-variable.woff2?v=1" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/vendor/vazirmatn.css?v=1">
<link rel="canonical" href="{url}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/og.png">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="stylesheet" href="assets/site.css?v=13">
<link rel="stylesheet" href="assets/sim-heavy.css?v=1">
</head>
<body class="simpage">
<header class="sp-top">
 <a class="sp-brand" href="./"><img src="assets/logo-84.png" alt="" width="30" height="30">آزمایشگاه تیا</a>
 <nav class="sp-nav" aria-label="ناوبری">
  <a href="sim/"{' aria-current="page"' if not slug else ''}>شبیه‌سازهای سنگین</a>
  <a href="math/">ریاضیات</a><a href="physics/">فیزیک</a><a href="space/">فضا</a><a href="quiz/">آزمون</a>
  <button type="button" id="spTheme">تم</button>
 </nav>
</header>
<main class="sp-main" id="spMain">
'''

FOOT = '''</main>
<footer class="sp-foot">آزمایشگاه تیا؛ آزمایشگاه فارسی علم و فناوری. محاسبه‌ها روی دستگاه خودت انجام می‌شود و داده‌ای ارسال نمی‌شود.</footer>
'''

def build():
    for slug, title, desc, scripts in PAGES:
        frag = os.path.join(ROOT, "tools", "sim_pages", (slug or "index") + ".frag")
        if not os.path.isfile(frag):
            print("skip (no fragment):", slug or "hub"); continue
        depth = 2 if slug else 1
        body = open(frag, encoding="utf8").read()
        tags = "".join(f'<script src="{s}?v=1"></script>\n' for s in BASE_SCRIPTS + scripts)
        tags += '<script src="assets/tia-ai-widget.js?v=6" defer></script>\n'
        out = head(slug, title, desc, depth) + body + FOOT + tags + '<script>SIM.themeButton(document.getElementById("spTheme"))</script>\n</body></html>\n'
        d = os.path.join(ROOT, "sim", slug) if slug else os.path.join(ROOT, "sim")
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf8").write(out)
        print("wrote sim/%s/index.html" % slug if slug else "wrote sim/index.html")
    # sitemap
    sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf8").read()
    add = ""
    for slug, *_ in PAGES:
        if not os.path.isfile(os.path.join(ROOT, "sim", slug, "index.html") if slug else os.path.join(ROOT, "sim", "index.html")): continue
        loc = SITE + "/sim/" + (slug + "/" if slug else "")
        if "<loc>" + loc + "</loc>" not in sm:
            add += f"<url><loc>{loc}</loc><lastmod>{DATE}</lastmod><priority>{0.8 if not slug else 0.7}</priority></url>\n"
    if add:
        sm = sm.replace("</urlset>", add + "</urlset>")
        open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf8").write(sm)
        print("sitemap: +%d urls" % add.count("<url>"))
if __name__ == "__main__":
    build()
