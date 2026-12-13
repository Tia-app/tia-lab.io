#!/usr/bin/env python3
"""Subset the Vazirmatn variable font to the characters this site uses.

Keeps: every character found in the site's .html/.js/.css/.json/.md files,
the whole Basic Latin range, the whole Arabic/Persian block (0600-06FF) so
typing in inputs still works, and the punctuation the pages use.
Removes the rest (Latin-1 accents, Cyrillic, Greek, presentation forms).

Run from the repository root (needs fonttools + brotli):

    python tools/subset_font.py

Writes assets/vendor/Vazirmatn-variable.woff2 in place.
The original full font comes back with: python tools/setup_offline.py font --force
"""
import os
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONT = ROOT / "assets" / "vendor" / "Vazirmatn-variable.woff2"
SUFFIXES = {".html", ".js", ".css", ".json", ".webmanifest", ".md"}
SKIP_DIRS = {".git", "node_modules"}

# Always keep, whatever the pages contain.
ALWAYS = (
    set(range(0x20, 0x7F))      # Basic Latin
    | set(range(0x600, 0x700))  # Arabic / Persian letters and digits
    | set(range(0x200C, 0x2010))  # ZWNJ, ZWJ, direction marks
    | {0xA0, 0x2010, 0x2011, 0x2013, 0x2014, 0x2018, 0x2019,
       0x201C, 0x201D, 0x2022, 0x2026, 0x20AC}
)


def used_codepoints():
    cps = set()
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in SUFFIXES:
            continue
        parts = set(path.relative_to(ROOT).parts[:2])
        if parts & SKIP_DIRS:
            continue
        if path.stem.endswith(".min"):
            continue
        try:
            cps.update(ord(ch) for ch in path.read_text(encoding="utf-8"))
        except (UnicodeDecodeError, OSError):
            pass
    return cps


def main():
    before = FONT.stat().st_size
    font = TTFont(FONT)
    have = set(font.getBestCmap())
    cps = (used_codepoints() | ALWAYS) & have
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]      # keep Arabic shaping and ligatures
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.drop_tables = []
    sub = subset.Subsetter(options=opts)
    sub.populate(unicodes=cps)
    sub.subset(font)
    tmp = FONT.with_suffix(".tmp.woff2")
    font.save(tmp)
    os.replace(tmp, FONT)
    after = FONT.stat().st_size
    print(f"Vazirmatn: {len(cps)} codepoints, {before} -> {after} bytes "
          f"({after / 1024:.1f} KiB)")


if __name__ == "__main__":
    main()
