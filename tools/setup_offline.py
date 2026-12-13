#!/usr/bin/env python3
"""Download third-party files into the repo so the site does not depend on CDNs.

Run on a computer WITH internet access, from the repository root:

    python tools/setup_offline.py            # everything
    python tools/setup_offline.py three      # only three.js
    python tools/setup_offline.py font       # only the Vazirmatn font
    python tools/setup_offline.py people     # only scientists photos
    add --force to download again files that already exist

Then commit the new files:  assets/vendor/*  and  assets/people/*.jpg
(Messages are in English on purpose: the Windows console shows Persian as '?'.)
"""
import json, os, re, sys, time, urllib.request, urllib.parse, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "Mozilla/5.0 (compatible; TiaLabSetup/1.0; +https://tia-app.github.io/tia-lab.io/)"

THREE_URLS = [
    "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js",
    "https://unpkg.com/three@0.128.0/build/three.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
]
FONT_BASE = "rastikerdar/vazirmatn"
FONT_TAG = "v33.003"
FONT_URLS = [
    "https://cdn.jsdelivr.net/gh/%s@%s/fonts/webfonts/Vazirmatn%%5Bwght%%5D.woff2" % (FONT_BASE, FONT_TAG),
    "https://raw.githubusercontent.com/%s/%s/fonts/webfonts/Vazirmatn%%5Bwght%%5D.woff2" % (FONT_BASE, FONT_TAG),
]
OFL_URLS = [
    "https://cdn.jsdelivr.net/gh/%s@%s/OFL.txt" % (FONT_BASE, FONT_TAG),
    "https://raw.githubusercontent.com/%s/%s/OFL.txt" % (FONT_BASE, FONT_TAG),
]


def fetch(url, timeout=40, retries=3):
    """GET url -> bytes. Retries on 429/5xx/network errors."""
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            last = e
            if e.code not in (429, 500, 502, 503, 504):
                break
            time.sleep(2 * (i + 1))
        except Exception as e:  # network error, timeout, ...
            last = e
            time.sleep(1 + i)
    raise RuntimeError("%s -> %s" % (url, last))


def first_ok(urls, check, what):
    errors = []
    for u in urls:
        try:
            data = fetch(u)
            if check(data):
                return data, u
            errors.append("%s -> unexpected content" % u)
        except Exception as e:
            errors.append(str(e))
    raise RuntimeError("%s: all sources failed:\n  %s" % (what, "\n  ".join(errors)))


def save(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)


def rel(path):
    return os.path.relpath(path, ROOT).replace(os.sep, "/")


def do_three(force):
    out = os.path.join(ROOT, "assets", "vendor", "three.min.js")
    if os.path.exists(out) and not force:
        print("three.js: already present (use --force to replace)")
        return True
    try:
        data, src = first_ok(THREE_URLS, lambda d: len(d) > 300000 and b"REVISION" in d and b"128" in d, "three.js")
    except RuntimeError as e:
        print("three.js: FAILED\n ", e)
        return False
    save(out, data)
    print("three.js: ok (%d KB) from %s -> %s" % (len(data) // 1024, src, rel(out)))
    return True


def subset_font():
    """The repository keeps a light copy: only the characters the site uses.
    The file in the repo is tools/subset_font.py's output, not the full font."""
    try:
        import subprocess
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "subset_font.py")],
                       check=True, cwd=ROOT)
    except Exception as e:
        print("font: subset step failed (%s). The full font works but is bigger; "
              "run python tools/subset_font.py by hand." % e)


def do_font(force):
    out = os.path.join(ROOT, "assets", "vendor", "Vazirmatn-variable.woff2")
    ok = True
    if os.path.exists(out) and not force:
        print("font: already present (use --force to replace)")
    else:
        try:
            data, src = first_ok(FONT_URLS, lambda d: d[:4] == b"wOF2" and len(d) > 20000, "Vazirmatn font")
            save(out, data)
            print("font: ok (%d KB) from %s -> %s" % (len(data) // 1024, src, rel(out)))
            subset_font()
        except RuntimeError as e:
            print("font: FAILED\n ", e)
            ok = False
    lic = os.path.join(ROOT, "assets", "vendor", "Vazirmatn-OFL.txt")
    if not os.path.exists(lic) or force:
        try:
            data, _ = first_ok(OFL_URLS, lambda d: b"SIL OPEN FONT LICENSE" in d.upper(), "OFL license")
            save(lic, data)
            print("font license: ok -> %s" % rel(lic))
        except RuntimeError as e:
            print("font license: could not download (copy OFL.txt from the Vazirmatn repository by hand)\n ", e)
    return ok


def load_people():
    t = open(os.path.join(ROOT, "assets", "people.js"), encoding="utf8").read()
    return json.loads(t.split("window.SCI=")[1].split(";\nwindow.SCI_GROUPS")[0])


def looks_like_image(b):
    return len(b) > 2000 and (b[:3] == b"\xff\xd8\xff" or b[:8] == b"\x89PNG\r\n\x1a\n" or b[:4] == b"RIFF")


def do_people(force):
    S = load_people()
    pdir = os.path.join(ROOT, "assets", "people")
    ok_n, fail = 0, []
    credits = []
    for k, v in S.items():
        out = os.path.join(pdir, k + ".jpg")
        if os.path.exists(out) and not force:
            ok_n += 1
            continue
        try:
            api = "https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(v["w"])
            j = json.loads(fetch(api).decode("utf8"))
            th = (j.get("thumbnail") or {}).get("source")
            orig = (j.get("originalimage") or {}).get("source")
            cands = []
            if th:
                cands.append(re.sub(r"/\d+px-", "/500px-", th))  # 500px is a standard Wikimedia thumbnail size
                cands.append(th)
            if not cands and orig:
                cands.append(orig)
            if not cands:
                fail.append((k, "no image on Wikipedia"))
                continue
            data, src = None, None
            for u in cands:
                try:
                    d = fetch(u)
                    if looks_like_image(d):
                        data, src = d, u
                        break
                except RuntimeError:
                    pass
            if not data:
                fail.append((k, "download failed"))
                continue
            save(out, data)
            page = ((j.get("content_urls") or {}).get("desktop") or {}).get("page", "")
            credits.append("%s\t%s\t%s" % (k, page, src))
            ok_n += 1
            print("photo ok:", k)
            time.sleep(0.4)  # be polite to Wikimedia
        except Exception as e:
            fail.append((k, str(e)[:120]))
    if credits:
        cf = os.path.join(pdir, "CREDITS.txt")
        old = open(cf, encoding="utf8").read().rstrip("\n").split("\n") if os.path.exists(cf) else [
            "key\tWikipedia page\timage file (check each file's license/author on its Wikimedia Commons page)"]
        open(cf, "w", encoding="utf8").write("\n".join(old + credits) + "\n")
    print("photos: %d/%d available" % (ok_n, len(S)))
    for k, why in fail:
        print("  missing:", k, "-", why, "(the site keeps the drawn avatar for this one)")
    return ok_n > 0


def main(argv):
    force = "--force" in argv
    what = [a for a in argv if not a.startswith("--")] or ["three", "font", "people"]
    fns = {"three": do_three, "font": do_font, "people": do_people}
    bad = [w for w in what if w not in fns]
    if bad:
        print("unknown option:", bad, "- use: three | font | people")
        return 2
    res = {w: fns[w](force) for w in what}
    print("\nSummary:", ", ".join("%s=%s" % (w, "ok" if r else "FAILED") for w, r in res.items()))
    print("Next: commit assets/vendor/ and assets/people/*.jpg, then push.")
    return 0 if all(res.values()) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
