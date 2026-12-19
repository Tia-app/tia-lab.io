#!/usr/bin/env node
/* جداسازی بستهٔ «بقیه» به تکه‌های مستقل:
     assets/shared/runtime.min.js      ← زیرساخت مشترک همهٔ صفحه‌ها
     assets/shared/home.min.js         ← فقط صفحهٔ اصلی (منظومهٔ سه‌بعدی)
     assets/shared/libs/<name>.min.js  ← کتابخانه‌هایی که فقط بعضی آزمایشگاه‌ها لازم دارند
     <آزمایشگاه>/lab.min.js            ← منطق و محتوای همان آزمایشگاه
     <آزمایشگاه>/scenes.min.js         ← صحنه‌های سه‌بعدی همان آزمایشگاه
   منبع حقیقت همان فایل‌های assets/*.js و tools/bundle_order.json است؛ هیچ منبعی تغییر نمی‌کند.
   فایل‌های چندآزمایشگاهی با acorn بر پایهٔ کلید «شمارهٔ آزمایشگاه-شمارهٔ ماژول» (مثل "2-14") تقسیم می‌شوند.
   خروجی: tools/chunks_manifest.json (در هستهٔ سایت جاسازی می‌شود). */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, ".."), A = p => path.join(ROOT, "assets", p);
function req(name) { for (const base of [path.join(ROOT, "node_modules"), "/opt/npm-tools/node_modules", "/opt/node-tools/node_modules"]) { try { return require(path.join(base, name)); } catch (e) {} } console.error("ماژول " + name + " پیدا نشد؛ نصبش کن: npm i " + name); process.exit(2); }
const acorn = req("acorn");
const ESB = [path.join(ROOT, "node_modules/.bin/esbuild"), "/opt/npm-tools/node_modules/.bin/esbuild"].find(p => fs.existsSync(p)) || "esbuild";

const SLUGS = ["math", "ai", "physics", "tech", "space", "data", "earth", "library", "biology", "chemistry"];
const CORE = new Set(["routes.js", "mathcore.js", "engines.js", "learn.js", "a11y.js", "pwa.js", "fx.js", "motion.js", "lazyload.js"]);
const KEEP = new Set(["tia-ai-widget.js", "core.js"]);
const HOME = [];                                   // فقط صفحهٔ اصلی
const LIBS = { "bio-core": { f: "bio-core.js", id: /\bBIO\b/ }, kit: { f: "kit.js", id: /\bKIT\b/ }, real: { f: "real.js", id: /\bREAL\b/ } };
const LIB_ORDER = ["bio-core", "kit", "real"];
const WHOLE = { 8: ["bio1.js", "bio2.js", "bio3.js", "bio4.js", "bio5.js"], 9: ["chem.js", "chem100.js"], 2: ["phys2.js"], 6: ["earth.js"] };
const SPLIT = ["engines3.js", "engines4.js", "engines5.js", "engines7.js", "engines8.js", "engines9.js", "engines10.js"];
const SCENES = ["scene3d2.js"];
const PRUNE = { "scene3d2.js": ["M"] };                      // جدول‌هایی که کلید اولشان شمارهٔ آزمایشگاه است

const order = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/bundle_order.json"), "utf8")).map(u => u.split("?")[0]);
const rest = order.filter(n => !CORE.has(n) && !KEEP.has(n));
const known = new Set([...Object.values(LIBS).map(l => l.f), ...HOME, ...SPLIT, ...SCENES, ...Object.values(WHOLE).flat()]);
const runtimeFiles = rest.filter(n => !known.has(n) && n !== "people.js");   // people.js: داده‌های دانشمندان؛ برای هر آزمایشگاه فقط زیرمجموعهٔ لازم

function esb(code, name) {
  const r = cp.spawnSync(ESB, ["--minify", "--target=es2019", "--charset=utf8", "--log-level=error"], { input: code, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status) { console.error("esbuild error in " + name + ":\n" + r.stderr); process.exit(1); }
  return r.stdout;
}
const read = n => fs.readFileSync(A(n), "utf8");
const tagsOf = t => { const s = new Set(); for (const m of t.matchAll(/["'`](\d)-(?=\d|["'`]|\$\{)/g)) s.add(+m[1]); return s; };
const isDecl = n => n.type === "VariableDeclaration" || n.type === "FunctionDeclaration" || n.type === "ClassDeclaration";
const isIife = n => n.type === "ExpressionStatement" && n.expression.type === "CallExpression" && /^(ArrowFunctionExpression|FunctionExpression)$/.test(n.expression.callee.type) && n.expression.arguments.length === 0 && n.expression.callee.body.type === "BlockStatement";

const PROVIDES = /\bTIA\.H(\.\w+)?\s*=[^=]/;
/* بخش مربوط به یک آزمایشگاه از یک فایل چندآزمایشگاهی */
function partFor(file, lab) {
  const src = read(file), ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: "script" }), prune = PRUNE[file] || [];
  const stmtText = (n, lab) => {
    if (n.type === "VariableDeclaration") {
      let t = src.slice(n.start, n.end);
      for (const d of n.declarations) if (d.id.type === "Identifier" && prune.includes(d.id.name) && d.init && d.init.type === "ObjectExpression") {
        const keep = d.init.properties.filter(p => String(p.key.value != null ? p.key.value : p.key.name) === String(lab)).map(p => src.slice(p.start, p.end));
        t = t.replace(src.slice(d.init.start, d.init.end), "{" + keep.join(",") + "}");
      }
      return t;
    }
    return src.slice(n.start, n.end);
  };
  const stmtTags = n => {
    const s = tagsOf(src.slice(n.start, n.end));
    if (n.type === "VariableDeclaration") for (const d of n.declarations) if (d.id.type === "Identifier" && prune.includes(d.id.name) && d.init && d.init.type === "ObjectExpression") for (const p of d.init.properties) s.add(+(p.key.value != null ? p.key.value : p.key.name));
    return s;
  };
  const out = [];
  const units = ast.body.map(n => {
    if (isIife(n)) { const b = n.expression.callee.body; return { n, iife: true, head: src.slice(n.start, b.start + 1), tail: src.slice(b.end - 1, n.end), body: b.body, tags: new Set(b.body.flatMap(s => [...stmtTags(s)])) }; }
    return { n, iife: false, tags: stmtTags(n) };
  });
  const anyNeeded = units.some(u => u.tags.has(lab));
  if (!anyNeeded) return "";
  for (const u of units) {
    if (!u.iife) { if (isDecl(u.n) || u.tags.size === 0 || u.tags.has(lab)) out.push(stmtText(u.n, lab)); continue; }
    if (u.tags.size && !u.tags.has(lab) && !PROVIDES.test(src.slice(u.n.start, u.n.end))) continue;   // این بلوک فقط برای آزمایشگاه‌های دیگر است، مگر ابزار مشترک بسازد (TIA.H)
    const inner = [];
    for (const s of u.body) { const t = stmtTags(s); if (isDecl(s) || t.size === 0 || t.has(lab)) inner.push(stmtText(s, lab)); }
    out.push(u.head + inner.join("\n") + u.tail);
  }
  return out.join(";\n");
}

const hash = s => crypto.createHash("sha256").update(s).digest("hex").slice(0, 8);
function emit(rel, code) { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, code + "\n"); return rel + "?v=" + hash(code); }
const min = (code, name) => esb(code, name);

const manifest = { rt: [], home: [], libs: {}, labs: [] }, report = [];
/* زیرساخت مشترک */
const peopleSrc = read("people.js"), peopleCode = "window.SCI=window.SCI||{};" + peopleSrc.slice(peopleSrc.indexOf("\n", peopleSrc.indexOf("window.SCI=")));   // کد عکس و گروه‌ها در زیرساخت می‌ماند؛ داده‌ها در بستهٔ هر آزمایشگاه
const rtCode = "window.__restReady=true;\n" + runtimeFiles.map(n => min(read(n), n)).join(";\n") + ";\n" + min(peopleCode, "people-code.js");
manifest.rt.push(emit("assets/shared/runtime.min.js", rtCode)); report.push(["runtime", runtimeFiles.length + " فایل", rtCode.length]);
if (HOME.length) { const homeCode = HOME.map(n => min(read(n), n)).join(";\n"); manifest.home.push(emit("assets/shared/home.min.js", homeCode)); report.push(["home", HOME.join(","), homeCode.length]); }
/* کتابخانه‌های اختیاری */
const libCode = {}; for (const k of LIB_ORDER) { libCode[k] = min(read(LIBS[k].f), LIBS[k].f); manifest.libs[k] = emit("assets/shared/libs/" + k + ".min.js", libCode[k]); report.push(["lib " + k, LIBS[k].f, libCode[k].length]); }
const rtRaw = runtimeFiles.map(read).join("\n");
for (const k of LIB_ORDER) if (LIBS[k].id.test(rtRaw)) console.warn("هشدار: زیرساخت مشترک به کتابخانهٔ " + k + " اشاره می‌کند");

/* داده‌های دانشمندان: هر آزمایشگاه فقط همان‌هایی را می‌گیرد که در توضیح ماژول‌هایش آمده (کتابخانه همه را) */
const vm = require("vm");
const SCI = (() => { const c = { }; c.window = c; vm.createContext(c); const t = read("people.js"); vm.runInContext(t.slice(0, t.indexOf("\n", t.indexOf("window.SCI="))), c); return c.SCI; })();
const ABOUTS = (() => { const c = { document: { }, location: { } }; c.window = c; vm.createContext(c); for (const f of ["about.js", "newmods.js"]) { try { vm.runInContext(read(f), c); } catch (e) { /* بخش‌های DOM مهم نیستند؛ فقط داده لازم است */ } } return c.ABOUT; })();
const sciKeys = lab => { const ks = new Set(); if (lab === 7) Object.keys(SCI).forEach(k => ks.add(k)); for (const [id, v] of Object.entries(ABOUTS)) if (+id.split("-")[0] === lab && v[2]) v[2].forEach(q => { if (SCI[q[1]]) ks.add(q[1]); }); return [...ks]; };

/* هر آزمایشگاه */
const fileIndex = n => order.indexOf(n);
for (let lab = 0; lab < 10; lab++) {
  const slug = SLUGS[lab], items = [];
  for (const f of SPLIT) { const p = partFor(f, lab); if (p) items.push([f, p]); }
  for (const f of WHOLE[lab] || []) items.push([f, read(f)]);
  items.sort((a, b) => fileIndex(a[0]) - fileIndex(b[0]));
  const labRaw = items.map(i => i[1]).join("\n");
  const sceneParts = SCENES.map(f => [f, partFor(f, lab)]).filter(x => x[1]);
  const sceneRaw = sceneParts.map(x => x[1]).join("\n");
  const need = new Set(); const all = labRaw + "\n" + sceneRaw;
  let grew = true; while (grew) { grew = false; for (const k of LIB_ORDER) if (!need.has(k) && (LIBS[k].id.test(all) || [...need].some(o => LIBS[k].id.test(libCode[o])))) { need.add(k); grew = true; } }
  const entry = { slug, libs: LIB_ORDER.filter(k => need.has(k)), files: [] };
  const sk = sciKeys(lab);
  if (sk.length) { const o = {}; sk.forEach(k => o[k] = SCI[k]); entry.files.push(emit(slug + "/people.min.js", "window.SCI=Object.assign(window.SCI||{}," + JSON.stringify(o) + ");")); report.push([slug + "/people", sk.length + " دانشمند", 0]); }
  if (items.length) { const code = items.map(i => min(i[1], slug + ":" + i[0])).join(";\n"); entry.files.push(emit(slug + "/lab.min.js", code)); report.push([slug + "/lab", items.map(i => i[0]).join(","), code.length]); }
  if (sceneParts.length) { const code = sceneParts.map(x => min(x[1], slug + ":" + x[0])).join(";\n"); entry.files.push(emit(slug + "/scenes.min.js", code)); report.push([slug + "/scenes", "scene3d2", code.length]); }
  manifest.labs.push(entry);
}
manifest.v = hash(JSON.stringify(manifest));
fs.writeFileSync(path.join(ROOT, "tools/chunks_manifest.json"), JSON.stringify(manifest));
if (process.argv.includes("--report")) report.forEach(r => console.log(String(r[0]).padEnd(22), String((r[2] / 1024).toFixed(1)).padStart(7) + " KB  ", r[1]));
console.log("chunks: runtime %s KB, labs %s", (rtCode.length / 1024).toFixed(0), manifest.labs.map(l => l.slug + ":" + l.files.length).join(" "));
