#!/usr/bin/env python3
"""نام فارسی آزمایشگاه‌ها و بخش‌ها را برای داشبورد حساب از assets/core.js می‌سازد."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
core = (ROOT / "assets" / "core.js").read_text(encoding="utf-8")
block = re.search(r"const labs=\[(.*?)\n\];", core, re.S).group(1)
labs = []
for entry in re.findall(r"\{name:.*?mods:\[.*?\]\}", block, re.S):
    name = re.search(r'name:"([^"]+)"', entry).group(1)
    mods = re.findall(r'"([^"]+)"', re.search(r"mods:\[(.*?)\]\}$", entry, re.S).group(1))
    labs.append([name, mods])
out = "/* ساختهٔ tools/build_account_catalog.py؛ دستی ویرایش نکن. */\nwindow.TIA_CATALOG=" + json.dumps(labs, ensure_ascii=False, separators=(",", ":")) + ";\n"
(ROOT / "assets" / "account" / "catalog.js").write_text(out, encoding="utf-8")
print("catalog:", len(labs), "labs,", sum(len(m) for _, m in labs), "modules")
