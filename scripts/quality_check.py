#!/usr/bin/env python3
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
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
