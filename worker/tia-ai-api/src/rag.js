/* بازیابی ساده و سریع: نرمال‌سازی فارسی + BM25. بدون وابستگی. */
const STOP = new Set(("و در به از که این را با است برای آن یک هم یا تا بر کرد شود می نمی شد شده شوند بود باشد هر همه یا اما اگر پس چون نیز ولی دو سه چه چرا چگونه کدام چیست چیه چی کجا کی من تو ما شما او ایشان آنها آن‌ها اینها این‌ها بی بین روی زیر مثل مانند بعد قبل خود باید می‌شود می‌کند").split(/\s+/));
const SUFFIX = ["ترین", "های", "ها", "تر", "ات", "ان", "ین"];

export function normalize(s) {
  return String(s == null ? "" : s)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")      // اعراب و کشیده
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/ۀ|ة/g, "ه").replace(/أ|إ|ٱ/g, "ا")
    .replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\u200c|\u200f|\u200e/g, " ")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function stem(t) {
  if (t.length <= 4) return t;
  for (const suf of SUFFIX) if (t.length - suf.length >= 3 && t.endsWith(suf)) return t.slice(0, -suf.length);
  return t;
}
export function tokenize(s) {
  const out = [];
  for (const t of normalize(s).split(" ")) {
    if (!t || STOP.has(t)) continue;
    if (t.length === 1 && !/\d/.test(t)) continue;
    out.push(stem(t));
  }
  return out;
}

/* chunks: [{id,u,t,x}] */
export function buildIndex(chunks) {
  const docs = [], df = new Map();
  let total = 0;
  for (const c of chunks) {
    const toks = tokenize(c.x), tt = tokenize(c.t);
    const all = toks.concat(tt, tt);               // عنوان دو برابر وزن دارد
    const tf = new Map();
    for (const w of all) tf.set(w, (tf.get(w) || 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) || 0) + 1);
    docs.push({ c, tf, len: all.length });
    total += all.length;
  }
  return { docs, df, N: docs.length, avg: total / Math.max(1, docs.length) };
}
export function search(index, query, k = 4, opt = {}) {
  const k1 = 1.5, b = 0.75, q = tokenize(query), seen = new Set(), scores = [];
  const terms = q.filter(w => !seen.has(w) && seen.add(w));
  if (!terms.length) return [];
  for (const d of index.docs) {
    let s = 0;
    for (const w of terms) {
      const f = d.tf.get(w); if (!f) continue;
      const n = index.df.get(w) || 0, idf = Math.log(1 + (index.N - n + 0.5) / (n + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / index.avg));
    }
    if (opt.boostUrl && d.c.u === opt.boostUrl) s *= 1.25;
    if (s > 0) scores.push([s, d.c]);
  }
  scores.sort((a, c) => c[0] - a[0]);
  const out = [], perPage = {};
  for (const [s, c] of scores) {
    if ((perPage[c.u] || 0) >= 2) continue;       // حداکثر دو تکه از هر صفحه
    perPage[c.u] = (perPage[c.u] || 0) + 1;
    out.push({ score: s, chunk: c });
    if (out.length >= k) break;
  }
  return out;
}
