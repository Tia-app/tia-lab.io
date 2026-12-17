#!/usr/bin/env python3
"""ساخت نمایهٔ RAG برای Worker تیا ای‌آی از tools/rag_pages.json (خروجی tools/crawl_for_rag.cjs).
هر صفحه به تکه‌های حدود ۵۰۰ نویسه‌ای تقسیم می‌شود. خروجی: worker/tia-ai-api/data/index.json"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "rag_pages.json")
OUT = os.path.join(ROOT, "worker", "tia-ai-api", "data", "index.json")
SITE = "https://tia-app.github.io/tia-lab.io/"
TARGET, MAXC = 520, 800

BOILER = [
    r"[A-Z ]+/ MODULE \d+|[A-Z ]+ / MODULE \d+|[A-Z ]*MODULE ?\d+",
    r"[^.؛]*ورودی‌ها را تغییر بده؛ نتیجه و نمودار هم‌زمان به‌روز می‌شوند[^.]*\.",
    r"[^—.]+ · بخش \d+ از \d+ — [^.]*\.",
    r"[^.]*با کشیدن، کلیک‌کردن روی بخش‌ها و تغییر نوارها با مدل کار کن[^.]*\.",
    r"نمای سه‌بعدی تعاملی.*$",
    r"در حال آماده شدن صحنهٔ سه‌بعدی\.*",
    r"ذخیره تصویر|کپی نتیجه|لینک اشتراک|تمام‌صفحه|توقف انیمیشن|مقادیر اولیه",
]

def clean(t):
    for b in BOILER:
        t = re.sub(b, " ", t, flags=re.S)
    t = re.sub(r"\s+", " ", t).strip()
    return t

def split(text):
    sents = re.split(r"(?<=[.!؟؛?])\s+", text)
    chunks, cur = [], ""
    for s in sents:
        while len(s) > MAXC:
            cut = s.rfind(" ", 0, MAXC)
            cut = cut if cut > 200 else MAXC
            if cur: chunks.append(cur); cur = ""
            chunks.append(s[:cut]); s = s[cut:].strip()
        if len(cur) + len(s) + 1 > TARGET and cur:
            chunks.append(cur); cur = s
        else:
            cur = (cur + " " + s).strip()
    if cur: chunks.append(cur)
    return [c for c in chunks if len(c) >= 40]

def main():
    pages = json.load(open(SRC, encoding="utf8"))
    out, n = [], 0
    for p in pages:
        if p.get("error"): continue
        title = re.sub(r"\s*\|\s*آزمایشگاه تیا\s*$", "", p["title"]).strip()
        body = clean(p["text"])
        intro = (p.get("desc") or "").strip()
        text = (intro + " " + body).strip() if intro and intro not in body else body
        for c in split(text):
            out.append({"id": n, "u": p["url"], "t": title, "x": c}); n += 1
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    data = {"site": SITE, "n": len(out), "chunks": out}
    json.dump(data, open(OUT, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    # نسخهٔ ماژول جاوااسکریپت: بدون وابستگی به import JSON، هم در Node و هم در wrangler کار می‌کند
    js = os.path.join(ROOT, "worker", "tia-ai-api", "src", "index-data.js")
    open(js, "w", encoding="utf8").write("/* تولیدشده با tools/build_rag_index.py؛ دستی ویرایش نکن */\nexport default " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("chunks:", len(out), "pages:", len(pages), "bytes:", os.path.getsize(OUT))

if __name__ == "__main__":
    main()
