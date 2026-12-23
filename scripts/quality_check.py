#!/usr/bin/env python3
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from datetime import date
import xml.etree.ElementTree as ET
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SKIP_SCHEMES = {"data", "javascript", "mailto", "tel", "blob"}

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.base = None
        self.refs = []
        self.has_viewport = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "base" and self.base is None:
            self.base = attrs.get("href")
        if tag == "meta" and attrs.get("name", "").lower() == "viewport":
            self.has_viewport = True
        for key in ("src", "href", "poster"):
            value = attrs.get(key)
            if value:
                self.refs.append((key, value))
        srcset = attrs.get("srcset")
        if srcset:
            for item in srcset.split(","):
                value = item.strip().split()
                if value:
                    self.refs.append(("srcset", value[0]))

def resolve_local_reference(page_url, value):
    value = value.strip()
    if not value or value.startswith("#"):
        return None
    absolute = urljoin(page_url, value)
    parsed = urlsplit(absolute)
    if parsed.scheme in SKIP_SCHEMES:
        return None
    if parsed.netloc and parsed.netloc not in {"tia-lab.io", "www.tia-lab.io", "tia.local"}:
        return None
    path = unquote(parsed.path).lstrip("/")
    if not path:
        path = "index.html"
    target = ROOT / path
    if path.endswith("/"):
        target = target / "index.html"
    elif target.is_dir():
        target = target / "index.html"
    return target

def main():
    pages = sorted(ROOT.rglob("*.html"))
    errors = []
    checked_refs = 0
    for page in pages:
        rel = page.relative_to(ROOT).as_posix()
        parser = PageParser()
        try:
            parser.feed(page.read_text(encoding="utf-8"))
            parser.close()
        except Exception as exc:
            errors.append(f"{rel}: HTML parse error: {exc}")
            continue
        if not parser.has_viewport:
            errors.append(f"{rel}: missing viewport meta tag")
        page_url = "https://tia.local/" + rel
        base_url = urljoin(page_url, parser.base) if parser.base else page_url
        for kind, value in parser.refs:
            target = resolve_local_reference(base_url, value)
            if target is None:
                continue
            checked_refs += 1
            if not target.is_file():
                errors.append(f"{rel}: broken local {kind} reference: {value}")

    # Keep the published sitemap aligned with generated page routes.
    sitemap = ROOT / "sitemap.xml"
    if not sitemap.is_file():
        errors.append("sitemap.xml: file is missing")
    else:
        try:
            tree = ET.parse(sitemap)
            namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
            entries = tree.findall("sm:url", namespace)
            locations = []
            expected_base = "https://tia-app.github.io/tia-lab.io/"
            for entry in entries:
                loc = entry.findtext("sm:loc", default="", namespaces=namespace).strip()
                lastmod = entry.findtext("sm:lastmod", default="", namespaces=namespace).strip()
                if not loc.startswith(expected_base):
                    errors.append(f"sitemap.xml: unexpected or missing canonical URL: {loc}")
                    continue
                if loc in locations:
                    errors.append(f"sitemap.xml: duplicate URL: {loc}")
                locations.append(loc)
                relative = loc[len(expected_base):]
                target = ROOT / relative / "index.html" if relative else ROOT / "index.html"
                if not target.is_file():
                    errors.append(f"sitemap.xml: URL has no matching page: {loc}")
                try:
                    modified = date.fromisoformat(lastmod)
                    if modified > date.today():
                        errors.append(f"sitemap.xml: future lastmod date for {loc}: {lastmod}")
                except ValueError:
                    errors.append(f"sitemap.xml: invalid lastmod date for {loc}: {lastmod}")
            expected_pages = {"" if p.parent == ROOT else p.relative_to(ROOT).parent.as_posix() for p in pages if p.name == "index.html"}
            actual_pages = {"" if loc == expected_base else loc[len(expected_base):].rstrip("/") for loc in locations}
            if expected_pages != actual_pages:
                missing = sorted(expected_pages - actual_pages)
                stale = sorted(actual_pages - expected_pages)
                if missing:
                    errors.append("sitemap.xml: missing page routes: " + ", ".join(missing[:20]))
                if stale:
                    errors.append("sitemap.xml: stale page routes: " + ", ".join(stale[:20]))
        except (ET.ParseError, OSError) as exc:
            errors.append(f"sitemap.xml: cannot parse sitemap: {exc}")

    # منبع یگانهٔ داده: labs در assets/core.js باید با assets/routes.js یکی باشد.
    core_js = ROOT / "assets" / "core.js"
    routes_js = ROOT / "assets" / "routes.js"
    if core_js.is_file() and routes_js.is_file():
        routes_text = routes_js.read_text(encoding="utf-8")
        core_text = core_js.read_text(encoding="utf-8")
        try:
            lab_keys = json.loads(re.search(r"l:(\[.*?\]),m:", routes_text, re.S).group(1))
            slugs = json.loads(re.search(r",m:(\[\[.*?\]\]),root:", routes_text, re.S).group(1))
            block = re.search(r"const labs=\[(.*?)\n\];", core_text, re.S)
            if block is None:
                errors.append("assets/core.js: const labs=[...] block not found")
            else:
                entries = re.findall(r"\{name:.*?mods:\[.*?\]\}", block.group(1), re.S)
                if len(entries) != len(lab_keys) or len(entries) != len(slugs):
                    errors.append("assets/core.js: %d labs but routes.js has %d names / %d module lists"
                                  % (len(entries), len(lab_keys), len(slugs)))
                for i, (entry, slug_list) in enumerate(zip(entries, slugs)):
                    mods = re.findall(r'"([^"]+)"', re.search(r"mods:\[(.*?)\]\}$", entry, re.S).group(1))
                    if len(mods) != len(slug_list):
                        errors.append("assets/core.js: lab %d (%s) has %d module names but routes.js has %d slugs"
                                      % (i, lab_keys[i] if i < len(lab_keys) else "?", len(mods), len(slug_list)))
                # شمارندهٔ صفحهٔ اصلی باید از registry محاسبه شود، نه از عدد ثابت HTML.
                total_modules = sum(len(items) for items in slugs)
                index_text = (ROOT / "index.html").read_text(encoding="utf-8")
                readme_text = (ROOT / "README.md").read_text(encoding="utf-8")
                metric = re.search(r'<strong id="modN">([^<]*)</strong>', index_text)
                if metric is None:
                    errors.append("index.html: dynamic module counter #modN is missing")
                elif metric.group(1).strip() not in {"۰", "0", "", "—"}:
                    errors.append("index.html: #modN contains a hard-coded total; it must be populated by core.js")
                if 'if($("#modN"))$("#modN").textContent=digits(nm)' not in core_text:
                    errors.append("assets/core.js: module counter is not calculated from the live registry")
                fa_total = str(total_modules).translate(str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹"))
                if f"{fa_total} بخش" not in readme_text:
                    errors.append(f"README.md: expected current module total ({fa_total}) is missing")
        except (AttributeError, ValueError, json.JSONDecodeError) as exc:
            errors.append(f"cannot read the lab registry: {exc}")

    if errors:
        print(f"FAILED: {len(errors)} issue(s) across {len(pages)} HTML page(s).")
        for error in errors[:200]:
            print(" - " + error)
        if len(errors) > 200:
            print(f" - ... and {len(errors) - 200} more")
        return 1

    print(f"PASS: {len(pages)} HTML pages checked; {checked_refs} local references resolved.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
