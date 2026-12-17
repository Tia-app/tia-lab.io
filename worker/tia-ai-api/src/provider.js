/* ارائه‌دهندهٔ مدل زبانی: پیش‌فرض Workers AI (اتصال env.AI)؛ جایگزین: هر سرویس سازگار با chat/completions */
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

export async function generate(env, messages) {
  const kind = (env.PROVIDER || "workers-ai").toLowerCase();
  const maxTokens = Math.min(+env.MAX_TOKENS || 700, 1200), temperature = 0.3;
  if (kind === "workers-ai") {
    if (!env.AI || typeof env.AI.run !== "function") throw new Error("ai_binding_missing");
    const model = env.MODEL || "@cf/meta/llama-3.1-8b-instruct";
    const res = await withTimeout(env.AI.run(model, { messages, max_tokens: maxTokens, temperature }), 25000);
    const text = res && (typeof res === "string" ? res : res.response);
    if (!text || typeof text !== "string") throw new Error("empty_response");
    return { text: text.trim(), provider: "workers-ai", model };
  }
  if (kind === "openai") {
    if (!env.PROVIDER_URL || !env.PROVIDER_KEY || !env.MODEL) throw new Error("provider_not_configured");
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 25000);
    try {
      const r = await fetch(env.PROVIDER_URL.replace(/\/+$/, "") + "/chat/completions", {
        method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.PROVIDER_KEY },
        body: JSON.stringify({ model: env.MODEL, messages, max_tokens: maxTokens, temperature })
      });
      if (!r.ok) throw new Error("provider_http_" + r.status);
      const d = await r.json(), text = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
      if (!text) throw new Error("empty_response");
      return { text: String(text).trim(), provider: "openai-compatible", model: env.MODEL };
    } finally { clearTimeout(t); }
  }
  throw new Error("unknown_provider");
}
