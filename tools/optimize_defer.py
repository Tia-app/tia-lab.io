#!/usr/bin/env python3
"""Add defer to the shared site scripts on every generated HTML page."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = re.compile(
    r'<script src="assets/(core\\.js|app\\.min\\.js)([^"]*)"(?:(?:\\s+defer))?></script>'
)
changed = 0
for path in ROOT.rglob("*.html"):
    if any(part in {".git", "node_modules", "site-upload"} for part in path.parts):
        continue
    source = path.read_text(encoding="utf-8")
    updated, count = SCRIPT.subn(lambda m: f'<script src="assets/{m.group(1)}{m.group(2)}" defer></script>', source)
    if count and updated != source:
        path.write_text(updated, encoding="utf-8")
        changed += 1
print(f"Deferred shared scripts on {changed} HTML pages.")
