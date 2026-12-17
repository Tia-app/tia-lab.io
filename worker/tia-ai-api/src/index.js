/* تیا ای‌آی: Worker پشتیبان ابزار گفت‌وگوی آزمایشگاه تیا.
   GET /health ، POST /chat {message, history, context, mode, search} */
import { buildIndex, search } from "./rag.js";
import { buildMessages, sanitizeContext } from "./prompt.js";
import { generate } from "./provider.js";
import INDEX_JSON from "./index-data.js";

const MAX_BODY = 8192, MAX_MSG = 1000, VERSION = "2.0.0";
let INDEX = null;
const getIndex = () => INDEX || (INDEX = buildIndex(INDEX_JSON.chunks));
const buckets = new Map();   // محدودیت نرخ درون هر isolate؛ حداکثر تلاش، نه ضمانت سراسری

function allowedOrigins(env) { return String(env.ALLOWED_ORIGIN || "https://tia-app.github.io").split(",").map(s => s.trim()).filter(Boolean); }
function cors(req, env) {
  const o = req.headers.get("Origin"), ok = !o || allowedOrigins(env).includes(o);
  const h = { "Vary": "Origin" };
  if (o && ok) { h["Access-Control-Allow-Origin"] = o; h["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"; h["Access-Control-Allow-Headers"] = "Content-Type"; h["Access-Control-Max-Age"] = "600"; }
  return { ok, h, origin: o };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...h } });
const fail = (status, error, h) => json({ success: false, error }, status, h);

function limited(ip, now, env) {
  const burst = +env.RATE_BURST_MS || 1500, perWin = +env.RATE_PER_10MIN || 30;
  let b = buckets.get(ip); if (!b) { if (buckets.size > 5000) buckets.clear(); b = { last: 0, hits: [] }; buckets.set(ip, b); }
  b.hits = b.hits.filter(t => now - t < 600000);
  if (now - b.last < burst || b.hits.length >= perWin) return true;
  b.last = now; b.hits.push(now); return false;
}

function sourcesOf(passages, site) {
  const seen = new Set(), out = [];
  for (const p of passages) {
    if (seen.has(p.chunk.u)) continue; seen.add(p.chunk.u);
    out.push({ title: p.chunk.t, url: site + p.chunk.u, domain: "tia-app.github.io", trusted: true });
  }
  return out;
}
function fallbackAnswer(passages) {
  if (!passages.length) return "الان نمی‌توانم پاسخ کامل بدهم و در بخش‌های آزمایشگاه هم مطلب مرتبطی پیدا نکردم. سؤال را کمی دقیق‌تر بنویس.";
  return "مدل زبانی الان در دسترس نیست؛ این مطالب مرتبط از خود آزمایشگاه را پیدا کردم:\n\n" + passages.slice(0, 3).map(p => "• " + p.chunk.t + ": " + p.chunk.x.slice(0, 280)).join("\n\n");
}

export async function handle(req, env, ctx0) {
  const url = new URL(req.url), c = cors(req, env);
  if (req.method === "OPTIONS") return new Response(null, { status: c.ok ? 204 : 403, headers: c.h });
  if (url.pathname === "/health" && req.method === "GET") return json({ ok: true, name: "tia-ai-api", version: VERSION, chunks: INDEX_JSON.n, provider: (env.PROVIDER || "workers-ai") }, 200, c.h);
  if (url.pathname !== "/chat") return fail(404, "not_found", c.h);
  if (req.method !== "POST") return fail(405, "method_not_allowed", c.h);
  if (!c.ok) return fail(403, "forbidden_origin", c.h);

  const ip = req.headers.get("CF-Connecting-IP") || "local";
  if (limited(ip, Date.now(), env)) return fail(429, "rate_limited_user", { ...c.h, "Retry-After": "2" });

  const len = +req.headers.get("Content-Length");
  if (len && len > MAX_BODY) return fail(413, "invalid_message", c.h);
  let raw; try { raw = await req.text(); } catch (_) { return fail(400, "invalid_message", c.h); }
  if (raw.length > MAX_BODY) return fail(413, "invalid_message", c.h);
  let body; try { body = JSON.parse(raw); } catch (_) { return fail(400, "invalid_message", c.h); }
  const message = body && typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > MAX_MSG) return fail(400, "invalid_message", c.h);
  const history = (Array.isArray(body.history) ? body.history : []).filter(h => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string").slice(-6);
  const context = sanitizeContext(body.context);

  const idx = getIndex();
  const q = [message, context ? context.module : "", context ? context.selection : ""].join(" ");
  const boostUrl = context && context.url ? context.url + "/" : undefined;
  const passages = search(idx, q, 4, { boostUrl });
  const sources = sourcesOf(passages, INDEX_JSON.site);

  let answer, fallback = false, provider = null, reason;
  try {
    const r = await generate(env, buildMessages({ message, history, context, passages }));
    answer = r.text; provider = r.provider;
  } catch (e) {
    fallback = true; answer = fallbackAnswer(passages);
    reason = String((e && e.message) || e).slice(0, 160);
    console.error("model_failed:", reason);
  }
  return json({ success: true, answer, sources, usedContext: !!context, fallback, provider, ...(reason ? { reason } : {}) }, 200, c.h);
}

export default { fetch: (req, env, ctx) => handle(req, env, ctx).catch(() => json({ success: false, error: "ai_unavailable" }, 500, {})) };
export const _internals = { buckets, getIndex };
