/* کلاینت API حساب کاربری.
   رمز هرگز فرستاده نمی‌شود: فقط کلید مشتق‌شده با PBKDF2. توکن ۱۵ دقیقه‌ای و کلید امضای غیرقابل‌استخراج
   در IndexedDB نگه داشته می‌شوند؛ هیچ توکنی در localStorage نیست. */
(() => {
  "use strict";
  const ITERATIONS = 600000;
  const enc = new TextEncoder();
  const api = () => window.TIA_ACCOUNT_CONFIG.apiUrl.replace(/\/+$/, "");
  const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  function idb(mode, work) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open("tia-account", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("kv");
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result, tx = db.transaction("kv", mode), req = work(tx.objectStore("kv"));
        tx.oncomplete = () => { db.close(); resolve(req.result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
      };
    });
  }
  const record = () => idb("readonly", s => s.get("session")).then(r => r || null).catch(() => null);
  const saveRecord = r => idb("readwrite", s => s.put(r, "session"));
  const forget = () => idb("readwrite", s => s.delete("session")).catch(() => {});

  class AccountError extends Error {
    constructor(code, status, data) { super(code); this.code = code; this.status = status; this.data = data || {}; }
  }

  /* خواندن‌ها روی اینترنت ضعیف تا سه بار تلاش می‌شوند؛ نوشتن‌ها تکرار نمی‌شوند */
  async function request(path, options = {}) {
    for (let attempt = 0; ; attempt++) {
      try { return await once(path, options); }
      catch (e) {
        if (e.code !== "network" || (options.method || "GET") !== "GET" || attempt >= 2) throw e;
        await new Promise(r => setTimeout(r, 800 * (attempt + 1)));
      }
    }
  }

  async function once(path, { method = "GET", body, token } = {}) {
    const headers = {};
    const binary = body instanceof Blob || body instanceof ArrayBuffer;
    if (body) headers["Content-Type"] = binary ? "application/octet-stream" : "application/json";
    if (token) headers.Authorization = "Bearer " + token;
    let res;
    try {
      res = await fetch(api() + path, { method, headers, body: !body ? undefined : binary ? body : JSON.stringify(body), cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout ? AbortSignal.timeout(binary ? 90000 : 20000) : undefined });
    } catch (_) { throw new AccountError("network", 0); }
    if (res.ok && res.headers.get("Content-Type") === "application/octet-stream") return res.arrayBuffer();
    let data = null;
    try { data = await res.json(); } catch (_) { }
    if (!res.ok) throw new AccountError((data && data.error) || "internal_error", res.status, data);
    return data;
  }

  async function passKey(username, password) {
    const material = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    return b64u(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: ITERATIONS, salt: enc.encode("tia-lab:v1:" + username) }, material, 256));
  }

  async function newDevice() {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    return { privateKey: pair.privateKey, publicKey: await crypto.subtle.exportKey("jwk", pair.publicKey) };
  }

  async function start(data, privateKey) {
    await saveRecord({ ...data.session, key: privateKey, user: slim(data.user), offset: 0 });
    return data;
  }
  const slim = u => ({ id: u.id, username: u.username, displayName: u.displayName, avatar: u.avatar });

  /* تمدید توکن؛ بین برگه‌ها پشت سر هم اجرا می‌شود تا توکن همدیگر را باطل نکنند */
  function refresh(usedToken) {
    const work = async () => {
      let r = await record();
      if (!r) throw new AccountError("unauthorized", 401);
      if (r.accessToken !== usedToken && r.accessExpiresAt > Date.now() + (r.offset || 0) + 30000) return r;
      for (let attempt = 0; ; attempt++) {
        const ts = Date.now() + (r.offset || 0);
        const signature = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, r.key, enc.encode(`tia-refresh|${r.id}|${ts}`)));
        try {
          const data = await request("/auth/refresh", { method: "POST", body: { sessionId: r.id, ts, signature } });
          r = { ...r, ...data.session };
          await saveRecord(r);
          return r;
        } catch (e) {
          if (e.code === "clock_skew" && attempt < 2) { r.offset = e.data.serverTime - Date.now(); continue; }
          if (e.code === "stale_signature" && attempt < 2) continue;
          if (e.status === 401) await forget();
          throw e;
        }
      }
    };
    return navigator.locks ? navigator.locks.request("tia-account-refresh", work) : work();
  }

  async function call(path, options = {}) {
    let r = await record();
    if (!r) throw new AccountError("unauthorized", 401);
    if (r.accessExpiresAt <= Date.now() + (r.offset || 0) + 15000) r = await refresh(r.accessToken);
    try { return await request(path, { ...options, token: r.accessToken }); }
    catch (e) {
      if (e.status !== 401) throw e;
      r = await refresh(r.accessToken);
      return request(path, { ...options, token: r.accessToken });
    }
  }

  async function updateCachedUser(user) {
    const r = await record();
    if (r) await saveRecord({ ...r, user: slim(user) });
  }

  window.TiaAccount = {
    AccountError, request, call, record, forget, passKey, updateCachedUser,
    async register({ username, password, displayName, email, remember }) {
      const device = await newDevice();
      const data = await request("/auth/register", { method: "POST", body: { username, passKey: await passKey(username, password), displayName, email, remember, publicKey: device.publicKey } });
      return start(data, device.privateKey);
    },
    async login({ username, password, totp, remember }) {
      const device = await newDevice();
      const data = await request("/auth/login", { method: "POST", body: { username, passKey: await passKey(username, password), totp, remember, publicKey: device.publicKey } });
      return start(data, device.privateKey);
    },
    async logout(everywhere) {
      try { await call(everywhere ? "/auth/logout-all" : "/auth/logout", { method: "POST" }); }
      catch (e) { if (e.status !== 401) throw e; }
      await forget();
    }
  };
})();
