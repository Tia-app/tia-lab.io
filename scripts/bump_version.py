#!/usr/bin/env python3
"""Bump the cache-busting ?v=N of one or more assets in every HTML page at once.

Usage:
    python scripts/bump_version.py engines.js bio2.js        # +1 for each
    python scripts/bump_version.py charts.js --set 7         # explicit number
    python scripts/bump_version.py --list                    # show current versions
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = [p for p in ROOT.rglob("*.html") if ".git" not in p.parts]


def refs(name):
    return re.compile(r'(assets/' + re.escape(name) + r')\?v=(\d+)')


def main(argv):
    if "--list" in argv:
        seen = {}
        for page in PAGES:
            for m in re.finditer(r'assets/([\w.\-/]+?)\?v=(\d+)', page.read_text(encoding="utf-8")):
                seen.setdefault(m.group(1), set()).add(int(m.group(2)))
        for name, vers in sorted(seen.items()):
            print(f"{name}: {sorted(vers)}" + ("   <-- inconsistent" if len(vers) > 1 else ""))
        return 0
    explicit = None
    if "--set" in argv:
        i = argv.index("--set")
        explicit = int(argv[i + 1])
        argv = argv[:i] + argv[i + 2:]
    names = [a for a in argv if not a.startswith("--")]
    if not names:
        print(__doc__)
        return 1
    for name in names:
        rx = refs(name)
        current = set()
        for page in PAGES:
            current |= {int(m.group(2)) for m in rx.finditer(page.read_text(encoding="utf-8"))}
        if not current:
            print(f"{name}: no versioned reference found", file=sys.stderr)
            return 1
        target = explicit if explicit is not None else max(current) + 1
        changed = 0
        for page in PAGES:
            text = page.read_text(encoding="utf-8")
            new = rx.sub(lambda m: f"{m.group(1)}?v={target}", text)
            if new != text:
                page.write_text(new, encoding="utf-8")
                changed += 1
        print(f"{name}: -> v={target} in {changed} pages")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
