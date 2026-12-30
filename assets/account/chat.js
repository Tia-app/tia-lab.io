/* گفتگوها. همهٔ متن کاربر و سرور فقط به‌صورت گرهٔ متنی نمایش داده می‌شود. */
(() => {
  "use strict";
  const Art = window.TiaArt, D3 = window.Tia3D, icon = Art.icon, root = document.documentElement;
  try { if (localStorage.getItem("tia_theme") === "light") root.classList.add("light"); } catch (_) { }
  const $ = id => document.getElementById(id);
  const app = $("app"), room = $("room"), list = $("chats"), layer = $("layer");
  const EMOJI = ["❤️", "👍", "👎", "😂", "🔥", "⭐", "😮", "😢", "👏", "🎉", "🤩", "🤔", "💯", "🙏", "🚀", "🧠", "🏆", "👀"];
  const PICKER = {
    "صورت‌ها": "😀 😃 😄 😁 😅 😂 🙂 😉 😊 😍 🤩 😘 😋 😜 🤓 😎 🥳 🤔 🤨 😐 😴 😮 😲 🥺 😢 😭 😤 😡 🤯 😱",
    "دست‌ها": "👍 👎 👌 ✌️ 🤞 👏 🙌 🙏 💪 👋 ✍️ 👀 🧠 ❤️ 🧡 💛 💚 💙 💜 💔",
    "علم": "🧪 🔬 🔭 🧬 ⚗️ 🧲 💡 🔋 ⚡ 🚀 🛰️ 🪐 🌍 🌙 ☀️ ⭐ 🌋 💎 🌱 🦠 🤖 💻 📐 📏 🧮 📚 📝 🎓",
    "جشن": "🎉 🎊 🏆 🥇 🎯 🔥 ✨ 🎁 🎈 🍕 🍎 ⚽ 🏀 🎮 🎵 🎨"
  };
  const STORY_BG = 5, MAX_FILE = 2000000;

  const h = (tag, attrs, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...children.flat(3).filter(c => c != null && c !== false && c !== ""));
    return n;
  };
  const btn = (label, onclick, cls = "btn", attrs = {}) => h("button", { type: "button", class: cls, onclick, ...attrs }, label);
  const ibtn = (name, label, onclick, cls = "") => btn(icon(name), onclick, "icon " + cls, { "aria-label": label, title: label });
  const fa = n => Number(n).toLocaleString("fa-IR");
  const time = t => new Date(t).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  const day = t => {
    const d = new Date(t).toDateString(), now = new Date();
    if (d === now.toDateString()) return "امروز";
    if (d === new Date(now - 864e5).toDateString()) return "دیروز";
    return new Date(t).toLocaleDateString("fa-IR", { month: "long", day: "numeric" });
  };
  const seenText = t => {
    if (!t) return "";
    const age = Date.now() - t;
    if (age < 150000) return "برخط";
    if (age < 3600000) return `${fa(Math.round(age / 60000))} دقیقه پیش`;
    return `آخرین حضور ${day(t)} ${time(t)}`;
  };
  const newId = () => crypto.randomUUID().replace(/-/g, "");
  const KINDS = { image: "عکس", voice: "پیام صوتی", file: "فایل یا ویدئو" };
  const stickerName = body => { const m = /^\[sticker:([a-z]+)\]$/.exec(body || ""); return m && Art.stickers.some(s => s.id === m[1]) ? m[1] : null; };
  const sticker3d = body => { const m = /^\[sticker3d:([a-z]+)\]$/.exec(body || ""); return m && D3.stickers.find(s => s.id === m[1]) || null; };
  /* در پیش‌نمایش، متن پنهان فاش نمی‌شود و نشانه‌های قالب‌بندی حذف می‌شوند */
  const plain = text => text.replace(/\|\|[^|\n]+(\|\||$)/g, "▒▒▒").replace(/```/g, "").replace(/(^|[^\p{L}\p{N}])([*_`~])([^*_`~\n]+)\2/gu, "$1$3");
  const summary = (kind, body) => stickerName(body) ? "استیکر" : sticker3d(body) ? "استیکر سه‌بعدی" : body ? plain(body) : KINDS[kind] || "";

  const MESSAGES = {
    network: "ارتباط با سرور برقرار نشد.", user_not_found: "کاربری با این نام پیدا نشد.",
    dm_closed: "این کاربر فقط از هم‌گروهی‌هایش پیام خصوصی می‌پذیرد. اول در یک گروه مشترک عضو شوید.",
    blocked: "امکان ارسال پیام بین شما بسته است.", read_only: "فقط مدیران کانال پست می‌گذارند.", bad_code: "کد دعوت درست نیست.",
    banned: "از این گفتگو حذف شده‌ای.", group_full: "ظرفیت گفتگو پر است.", file_too_large: "حجم فایل بیشتر از ۲ مگابایت است.",
    quota_exceeded: "سهمیهٔ فایل تو (۲۰ مگابایت) پر شده؛ چند پیام فایل‌دار قدیمی را حذف کن.", invalid_file: "این فایل پذیرفته نشد.",
    invalid_title: "یک نام بنویس.", no_media: "در این گروه فقط مدیران فایل و عکس می‌فرستند.", quiz_done: "به این آزمون قبلاً پاسخ داده‌ای.",
    invalid_time: "زمان باید دست‌کم یک دقیقه بعد و حداکثر دو ماه بعد باشد.", schedule_full: "حداکثر ۲۰ پیام زمان‌بندی‌شده داری.", slow_no_schedule: "در گروهِ حالت آهسته، زمان‌بندی برای اعضا بسته است.", invalid_username: "نام کاربری درست نیست.", invalid_input: "ورودی کامل یا درست نیست.", not_found: "در دسترس نیست.", forbidden: "اجازهٔ این کار را نداری."
  };
  const errorText = e => e && e.code === "slow_mode" ? `حالت آهسته روشن است؛ ${fa(e.data.retryAfter || 1)} ثانیه صبر کن.` : e && e.code === "rate_limited" ? "تندتر از حد مجاز بود؛ کمی صبر کن." : (e && MESSAGES[e.code]) || "انجام نشد. دوباره تلاش کن.";
  let toastTimer;
  const toast = text => { $("toast").textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $("toast").textContent = ""; }, 4000); };
  const copy = text => navigator.clipboard.writeText(text).then(() => toast("کپی شد."), () => toast("کپی نشد."));

  let A, me, chats = [], stories = [], open = null, lastActive = Date.now(), lastNews = 0, tab = "all";
  const call = (path, method = "GET", body) => A.call(path, { method, body });
  const safe = work => async (...args) => {
    try { return await work(...args); }
    catch (e) {
      if (e.status === 401) return location.assign("../login/");
      console.warn(e);
      toast(errorText(e));
    }
  };
  const store = (key, value) => {
    try {
      if (value === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) { return null; }
  };
  /* پیش‌نویس‌ها فقط تا بسته‌شدن برگه می‌مانند تا روی رایانهٔ مشترک باقی نمانند */
  const draft = (id, value) => {
    try {
      const key = `tia_draft_${me}_${id}`;
      if (value === undefined) return sessionStorage.getItem(key) || "";
      value ? sessionStorage.setItem(key, value) : sessionStorage.removeItem(key);
    } catch (_) { return ""; }
  };

  /* ---------- ظاهر ---------- */
  const LOOK = { wall: ["depth", "science", "stars", "plain"], accent: ["violet", "blue", "green", "rose", "amber"], size: ["m", "s", "l"] };
  const look = () => ({ wall: "depth", accent: "violet", size: "m", ...(store("tia_chat_look") || {}) });
  function applyLook() {
    const l = look();
    for (const [key, values] of Object.entries(LOOK)) for (const v of values) root.classList.toggle(`${key}-${v}`, l[key] === v);
    backdrop();
  }
  /* پس‌زمینهٔ سه‌بعدی پشت پیام‌ها */
  function backdrop() {
    const host = $("room"), old = host.querySelector(".t3d-backdrop");
    if (look().wall !== "depth") return void (old && old.remove());
    if (!old) host.prepend(D3.el("backdrop", { cls: "backdrop" }));
  }
  applyLook();

  /* ---------- لایه‌ها ---------- */
  let viewerTimer, onClose;
  const close = () => { clearInterval(viewerTimer); layer.replaceChildren(); const f = onClose; onClose = null; if (f) f(); };
  function sheet(title, ...body) {
    close();
    const box = h("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": title || "گزینه‌ها" },
      title && h("header", null, h("h2", null, title), ibtn("close", "بستن پنجره", close)), ...body);
    layer.replaceChildren(h("div", { class: "scrim", onclick: e => { if (e.target === e.currentTarget) close(); } }, box));
    const first = box.querySelector("input,textarea,button:not(.icon)");
    if (first && matchMedia("(pointer:fine)").matches) first.focus();
    return box;
  }
  addEventListener("keydown", e => {
    if (e.key === "Escape") close();
    if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); location.hash = ""; $("filter").focus(); }
  });
  const option = (name, label, work, cls = "") => btn([icon(name), h("span", null, label)], () => { close(); work(); }, "opt " + cls);
  const field = (label, attrs) => { const input = h(attrs.rows ? "textarea" : "input", attrs); return [h("label", null, label, input), input]; };

  /* ---------- متن غنی ---------- */
  const RICH = /(```[\s\S]+?```)|(`[^`\n]+`)|(\|\|[^|\n]+\|\|)|(\*[^*\n]+\*)|(_[^_\n]+_)|(~[^~\n]+~)|(https?:\/\/[^\s<>"']+)|(@[a-z][a-z0-9_]{2,23})|(#[\p{L}\p{N}_]{2,30})/gu;
  function inline(text) {
    const out = [];
    let last = 0;
    for (const m of text.matchAll(RICH)) {
      /* _ و * و @ و # وسط کلمه (مثل نام متغیر یا نشانی) قالب‌بندی نیست */
      if ((m[4] || m[5] || m[6] || m[8] || m[9]) && /[\p{L}\p{N}]/u.test(text[m.index - 1] || "")) continue;
      out.push(text.slice(last, m.index));
      const s = m[0];
      if (m[1]) out.push(h("code", { dir: "ltr", class: "block" }, s.slice(3, -3).replace(/^\n|\n$/g, "")));
      else if (m[2]) out.push(h("code", { dir: "ltr" }, s.slice(1, -1)));
      else if (m[3]) out.push(h("button", { type: "button", class: "spoiler", "aria-label": "متن پنهان؛ برای دیدن بزن", onclick: e => { e.currentTarget.classList.add("shown"); e.currentTarget.removeAttribute("aria-label"); } }, s.slice(2, -2)));
      else if (m[4]) out.push(h("b", null, s.slice(1, -1)));
      else if (m[5]) out.push(h("i", null, s.slice(1, -1)));
      else if (m[6]) out.push(h("s", null, s.slice(1, -1)));
      else if (m[7]) out.push(h("a", { href: s, target: "_blank", rel: "noopener noreferrer", dir: "ltr", onclick: e => { if (!confirm("این لینک بیرون از آزمایشگاه است. باز شود؟\n" + s)) e.preventDefault(); } }, s));
      else if (m[8]) out.push(h("button", { type: "button", class: "mention", dir: "ltr", onclick: () => enter("/chat/dm", { username: s.slice(1) }) }, s));
      else out.push(h("button", { type: "button", class: "mention", onclick: () => open && searchChat(open, s) }, s));
      last = m.index + s.length;
    }
    out.push(text.slice(last));
    return out;
  }
  /* خط‌هایی که با > شروع می‌شوند نقل‌قول‌اند */
  function rich(text) {
    if (text.includes("```") || !/^> /m.test(text)) return inline(text);
    return text.split(/((?:^> .*(?:\n|$))+)/m).filter(Boolean).map(part => part.startsWith("> ") ? h("span", { class: "bq" }, inline(part.replace(/^> /gm, "").replace(/\n$/, ""))) : inline(part));
  }
  const onlyEmoji = text => text.length <= 14 && /^(?:\p{Extended_Pictographic}|\uFE0F|\u200D|[\u{1F3FB}-\u{1F3FF}]|\s)+$/u.test(text);

  /* ---------- فایل‌ها ---------- */
  const blobs = new Map();
  function fileUrl(id, size, mime) {
    if (!blobs.has(id)) {
      const work = (async () => {
        const parts = [];
        for (let n = 0; n * 200000 < size; n++) parts.push(await A.call(`/files/${id}/chunks/${n}`));
        /* فقط عکس و صدا نوع خود را نگه می‌دارند؛ بقیه فقط دانلود می‌شوند */
        const type = /^(image\/(png|jpeg|webp|gif)|(audio|video)\/[\w.+-]+)/.test(mime) ? mime : "application/octet-stream";
        return URL.createObjectURL(new Blob(parts, { type }));
      })();
      blobs.set(id, work);
      work.catch(() => blobs.delete(id));
    }
    return blobs.get(id);
  }
  async function upload(blob, name, chatId, onProgress, cancelled) {
    if (blob.size > MAX_FILE) throw new A.AccountError("file_too_large", 413);
    const made = await call("/files", "POST", { chatId, name, mime: blob.type || "application/octet-stream", size: blob.size });
    for (let n = 0, sent = 0; sent < blob.size; n++) {
      if (cancelled()) return null;
      const part = blob.slice(n * made.chunkSize, (n + 1) * made.chunkSize);
      for (let attempt = 0; ; attempt++) {
        try { await A.call(`/files/${made.fileId}/chunks/${n}`, { method: "PUT", body: part }); break; }
        catch (e) { if (e.code !== "network" || attempt >= 2) throw e; await new Promise(r => setTimeout(r, 1500)); }
      }
      sent += part.size;
      onProgress(sent / blob.size);
    }
    return cancelled() ? null : made.fileId;
  }
  /* اگر createImageBitmap نتواند (حافظهٔ کم یا قالب ناآشنا)، با img خوانده می‌شود */
  async function decode(file) {
    try { return await createImageBitmap(file); } catch (_) { }
    const url = URL.createObjectURL(file);
    try { const img = new Image(); img.src = url; await img.decode(); return img; }
    finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  async function shrink(file, max = 1080) {
    if (file.type === "image/gif" || !file.type.startsWith("image/")) return file;
    const bitmap = await decode(file), k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = h("canvas", { width: Math.round(bitmap.width * k), height: Math.round(bitmap.height * k) });
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const make = type => new Promise(r => canvas.toBlob(r, type, 0.82));
    let out = await make("image/webp");
    if (!out || out.type !== "image/webp") out = await make("image/jpeg");
    return out;
  }

  /* ---------- فهرست گفتگوها ---------- */
  const isSaved = c => c.kind === "dm" && !c.peerId;
  const chatName = c => isSaved(c) ? "پیام‌های ذخیره‌شده" : c.kind === "dm" ? c.peerName || "حساب حذف‌شده" : c.title;
  const avatar = (name, src, cls = "") => src ? h("img", { class: "avatar " + cls, src, alt: "" })
    : h("span", { class: `avatar ${Art.tone(name)} ${cls}`, "aria-hidden": "true" }, [...(name || "؟")][0]);
  const chatAvatar = c => {
    if (c.photo) return avatar(chatName(c), c.photo);
    if (isSaved(c)) return h("span", { class: "avatar av1", "aria-hidden": "true" }, icon("bookmark"));
    const a = avatar(chatName(c), c.peerAvatar);
    return h("span", { class: "face" }, a, c.kind === "dm" && Date.now() - c.peerSeen < 150000 ? h("i", { class: "online", title: "برخط" }) : null);
  };
  const BASE_TABS = [["all", "همه", () => true], ["unread", "نخوانده", c => c.unread], ["dm", "خصوصی", c => c.kind === "dm"], ["group", "گروه‌ها", c => c.kind === "group"], ["channel", "کانال‌ها", c => c.kind === "channel"]];
  /* پوشه‌ها فقط روی همین دستگاه نگه داشته می‌شوند */
  const folders = () => store(`tia_folders_${me}`) || [];
  const saveFolders = f => { store(`tia_folders_${me}`, f); renderList(); };
  const tabs = () => [...BASE_TABS, ...folders().map((f, i) => ["f" + i, f.name, c => f.ids.includes(c.id)])];

  function renderTabs() {
    $("tabs").replaceChildren(...tabs().map(([id, label, test]) => {
      const n = id === "all" ? 0 : chats.filter(c => test(c) && c.unread && !c.archived).length;
      return btn([label, n ? h("span", { class: "badge" }, fa(n)) : null], () => { tab = id; renderList(); }, "tab" + (tab === id ? " on" : ""), { "aria-pressed": String(tab === id) });
    }), btn(icon("folder"), folderManager, "tab", { "aria-label": "پوشه‌ها", title: "پوشه‌ها" }));
  }
  function folderManager() {
    const [nameRow, name] = field("نام پوشهٔ تازه", { maxlength: 20 });
    sheet("پوشه‌ها",
      folders().map((f, i) => h("div", { class: "member" }, icon("folder"), h("span", null, f.name, h("small", null, `${fa(f.ids.length)} گفتگو`)),
        ibtn("trash", "حذف پوشهٔ " + f.name, () => { const all = folders(); all.splice(i, 1); tab = "all"; saveFolders(all); folderManager(); }))),
      nameRow, btn("ساخت پوشه", () => { if (!name.value.trim() || folders().length >= 8) return; saveFolders([...folders(), { name: name.value.trim(), ids: [] }]); folderManager(); }, "btn primary"),
      h("small", null, "برای افزودن گفتگو به پوشه، روی گفتگو راست‌کلیک (یا لمس طولانی) کن یا از صفحهٔ اطلاعات آن استفاده کن."));
  }
  function chooseFolders(c) {
    const all = folders();
    if (!all.length) return folderManager();
    sheet("پوشه‌های " + chatName(c), all.map((f, i) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: f.ids.includes(c.id), onchange: e => {
      const now = folders(); now[i].ids = e.target.checked ? [...now[i].ids, c.id] : now[i].ids.filter(x => x !== c.id); saveFolders(now);
    } }), f.name)));
  }

  function renderList() {
    renderTabs();
    const q = $("filter").value.trim().toLowerCase(), current = tabs().find(t => t[0] === tab), test = current ? current[2] : () => true;
    const archived = chats.filter(c => c.archived), inArchive = tab === "archive";
    const shown = chats.filter(c => (inArchive ? c.archived : q || !c.archived) && test(c) && (!q || chatName(c).toLowerCase().includes(q)));
    const row = (face, title, sub, onclick) => h("li", null, h("button", { type: "button", class: "chat", onclick }, h("span", { class: "avatar av5", "aria-hidden": "true" }, icon(face)), h("span", { class: "mid" }, h("b", null, title), h("small", null, sub))));
    const assistant = tab === "all" && !q && h("li", null, h("a", { class: "chat", href: "../../ai-chat/" }, h("span", { class: "avatar ai", "aria-hidden": "true" }, icon("spark")),
      h("span", { class: "mid" }, h("b", null, "دستیار تیا"), h("small", null, "هوش مصنوعی آزمایشگاه"))));
    list.replaceChildren(...[
      inArchive ? row("back", "بازگشت از بایگانی", `${fa(archived.length)} گفتگو`, () => { tab = "all"; renderList(); }) : null,
      q.length > 1 ? row("search", "جستجو در همهٔ پیام‌ها", q, () => searchAll(q)) : null,
      !inArchive && !q && archived.length ? row("archive", "بایگانی", `${fa(archived.length)} گفتگو`, () => { tab = "archive"; renderList(); }) : null,
      assistant,
      ...shown.map(c => {
        const d = draft(c.id);
        return h("li", null, h("button", {
          type: "button", class: "chat" + (open && open.id === c.id ? " on" : ""), onclick: () => { location.hash = c.id; },
          oncontextmenu: e => { e.preventDefault(); chatMenu(c); }
        }, chatAvatar(c),
          h("span", { class: "mid" },
            h("b", null, c.kind === "channel" ? icon("megaphone", "kind") : c.kind === "group" ? icon("users", "kind") : null, chatName(c), c.muted ? icon("mute", "kind") : null),
            h("small", null, d && !(open && open.id === c.id) ? [h("em", null, "پیش‌نویس: "), d] : !c.lastId ? "هنوز پیامی نیست" : c.lastDeleted ? "پیام حذف‌شده" : [c.lastSender === me && !isSaved(c) ? "تو: " : "", summary(c.lastKind, c.lastBody)])),
          h("span", { class: "meta" }, c.lastId ? time(c.lastAt) : "", h("span", { class: "badges-line" }, c.mentions ? h("span", { class: "badge", title: "از تو نام برده‌اند" }, "@") : null,
            c.unread ? h("span", { class: "badge" + (c.muted ? " quiet" : "") }, fa(c.unread)) : c.pinned ? icon("pin", "kind") : null))));
      }),
      !shown.length ? h("li", { class: "none" }, q ? "گفتگویی با این نام نیست." : tab === "all" ? "هنوز گفتگویی نداری. با دکمهٔ + شروع کن." : "چیزی اینجا نیست.") : null].filter(Boolean));
  }
  const searchAll = safe(async q => {
    const data = await call("/chat/search", "POST", { q });
    sheet("نتیجه‌ها در همهٔ گفتگوها", h("div", { class: "stack" }, data.messages.length ? data.messages.map(m => {
      const c = chats.find(x => x.id === m.chatId);
      return btn([h("b", null, `${c ? chatName(c) : ""} · ${m.senderName}`), h("span", { dir: "auto" }, summary("text", m.body)), h("small", null, `${day(m.createdAt)} ${time(m.createdAt)}`)],
        () => { close(); pendingJump = m.id; if (open && open.id === m.chatId) { jump(open, m.id); pendingJump = 0; } else location.hash = m.chatId; }, "hit");
    }) : h("p", null, "چیزی پیدا نشد.")));
  });
  const setPrefs = safe(async (c, prefs) => { await call(`/chat/${c.id}/prefs`, "POST", prefs); await loadList(); });
  function chatMenu(c) {
    sheet(chatName(c),
      option("pin", c.pinned ? "برداشتن سنجاق" : "سنجاق بالای فهرست", () => setPrefs(c, { pinned: !c.pinned })),
      option(c.muted ? "bell" : "mute", c.muted ? "روشن‌کردن اعلان" : "بی‌صدا", () => setPrefs(c, { muted: !c.muted })),
      option("archive", c.archived ? "خروج از بایگانی" : "بایگانی", () => archive(c, !c.archived)),
      option("folder", "پوشه‌ها", () => chooseFolders(c)),
      option("broom", "پاک‌کردن تاریخچه برای من", () => clearHistory(c), "danger"));
  }
  const archive = safe(async (c, on) => { await setPrefs(c, { archived: on }); toast(on ? "به بایگانی رفت." : "از بایگانی درآمد."); });
  const clearHistory = safe(async c => {
    if (!confirm("تاریخچهٔ این گفتگو فقط برای تو پاک شود؟")) return;
    await call(`/chat/${c.id}/clear`, "POST", {}); await loadList(); if (open && open.id === c.id) show(c.id);
  });
  let unreadBefore = null, pendingJump = 0;
  async function loadList() {
    const data = await call("/chat/list");
    me = data.me; chats = data.chats; renderList();
    const loud = chats.filter(c => !c.muted).reduce((n, c) => n + c.unread, 0);
    document.title = (loud ? `(${fa(loud)}) ` : "") + "گفتگوها | آزمایشگاه تیا";
    if (unreadBefore !== null && loud > unreadBefore && document.hidden && window.Notification && Notification.permission === "granted") {
      /* متن پیام در اعلان نمی‌آید تا روی صفحهٔ قفل دیده نشود */
      try { new Notification("آزمایشگاه تیا", { body: "پیام تازه داری.", icon: "../../favicon-32.png", tag: "tia-chat" }); } catch (_) { }
    }
    unreadBefore = loud;
    if (open) {
      const fresh = chats.find(c => c.id === open.id);
      if (!fresh) { location.hash = ""; toast("این گفتگو دیگر در دسترس نیست."); }
      else { open.chat = fresh; open.paintHead && open.paintHead(); }
    }
  }

  /* ---------- استوری ---------- */
  const storyParts = s => { const m = /^\[bg:(\d)\]([\s\S]*)$/.exec(s.body || ""); return m ? { bg: m[1] % STORY_BG, text: m[2] } : { bg: 0, text: s.body || "" }; };
  function renderStories() {
    const groups = new Map();
    for (const s of stories) (groups.get(s.userId) || groups.set(s.userId, []).get(s.userId)).push(s);
    const mine = groups.get(me) || [];
    groups.delete(me);
    const circle = (face, seen, onclick, label) => h("button", { type: "button", class: "story", onclick }, h("span", { class: "ring" + (seen ? " seen" : "") }, face), h("span", null, label));
    $("stories").replaceChildren(
      circle(h("span", { class: "avatar add", "aria-hidden": "true" }, icon("plus")), true, addStory, "داستان تازه"),
      ...(mine.length ? [circle(avatar(mine[0].name, mine[0].avatar), false, () => viewStories(mine), "داستان شما")] : []),
      ...[...groups.values()].sort((a, b) => a.every(s => s.seen) - b.every(s => s.seen)).map(g => circle(avatar(g[0].name, g[0].avatar), g.every(s => s.seen), () => viewStories(g), g[0].name)));
  }
  const loadStories = async () => { stories = (await call("/stories")).items; renderStories(); };

  function addStory() {
    const picture = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp" });
    const [captionRow, caption] = field("متن", { maxlength: 280, dir: "auto" });
    let bg = 0;
    const preview = h("div", { class: "story-preview bg0" }, "متن داستان تو");
    caption.addEventListener("input", () => { preview.textContent = caption.value || "متن داستان تو"; });
    const colors = h("div", { class: "swatches", role: "group", "aria-label": "رنگ زمینه" }, Array.from({ length: STORY_BG }, (_, i) =>
      btn("", () => { bg = i; preview.className = "story-preview bg" + i; }, "swatch bg" + i, { "aria-label": "زمینهٔ " + fa(i + 1) })));
    const publish = btn("انتشار", safe(async () => {
      publish.disabled = true;
      try {
        let fileId;
        const content = caption.value.trim();
        if (picture.files[0]) fileId = await upload(await shrink(picture.files[0], 1080), "story", null, p => { publish.textContent = fa(Math.round(p * 100)) + "٪"; }, () => false);
        if (!fileId && !content) return toast("عکس یا متن بگذار.");
        await call("/stories", "POST", { fileId, text: content ? (bg ? `[bg:${bg}]` : "") + content : undefined });
        close(); toast("منتشر شد؛ ۲۴ ساعت دیده می‌شود."); await loadStories();
      } finally { publish.disabled = false; publish.textContent = "انتشار"; }
    }), "btn primary");
    sheet("داستان تازه", preview, colors, captionRow, h("label", null, "عکس (اختیاری)", picture),
      h("small", null, "فقط کسانی می‌بینند که در گفتگوی خصوصی برایشان پیام فرستاده‌ای."), publish);
  }

  function viewStories(items) {
    let i = Math.max(0, items.findIndex(s => !s.seen));
    const finish = () => { close(); };
    const step = d => { i = Math.max(0, i + d); if (i >= items.length) finish(); else paint(); };
    const paint = () => {
      clearInterval(viewerTimer);
      const s = items[i], parts = storyParts(s);
      const bars = items.map((_, k) => h("progress", { max: 100, value: k < i ? 100 : 0 }));
      const body = h("div", { class: "body" + (s.fileId ? "" : " bg" + parts.bg) });
      let t = 0, paused = false;
      if (s.fileId) {
        const img = h("img", { alt: "عکس استوری" });
        body.append(img);
        fileUrl(s.fileId, s.fileSize, s.fileMime).then(u => { img.src = u; }, () => { body.prepend(h("p", null, "عکس دریافت نشد.")); });
      }
      if (parts.text) body.append(h("div", { class: "cap", dir: "auto" }, parts.text));
      body.addEventListener("pointerdown", () => { paused = true; });
      body.addEventListener("pointerup", () => { paused = false; });
      const contact = chats.find(c => c.kind === "dm" && c.peerId === s.userId);
      const reply = safe(async text => {
        await call(`/chat/${contact.id}/messages`, "POST", { clientId: newId(), text: `> داستان: ${(parts.text || "عکس").slice(0, 80).replace(/\n/g, " ")}\n${text}` });
        toast("پاسخ فرستاده شد.");
      });
      const answer = h("input", { maxlength: 300, dir: "auto", placeholder: "پاسخ به داستان…", "aria-label": "پاسخ به داستان", onfocus: () => { paused = true; }, onblur: () => { paused = false; },
        onkeydown: e => { if (e.key === "Enter" && answer.value.trim()) { reply(answer.value.trim()); answer.value = ""; answer.blur(); } } });
      const extras = s.userId === me
        ? h("div", { class: "story-extra" }, btn([icon("eye"), "بینندگان"], safe(async () => {
          const data = await call(`/stories/${s.id}/views`);
          sheet("بینندگان داستان", data.viewers.length ? data.viewers.map(u => h("div", { class: "member" }, avatar(u.displayName, u.avatar), h("span", null, u.displayName))) : h("p", null, "هنوز کسی ندیده."));
        }), "btn"))
        : contact && h("div", { class: "story-extra" }, ["❤️", "🔥", "👏", "🤩"].map(e => btn(e, () => { D3.burst(e); reply(e); }, "quick", { "aria-label": "واکنش " + e })), answer);
      layer.replaceChildren(h("div", { class: "viewer", role: "dialog", "aria-label": "استوری" },
        h("div", { class: "bars" }, bars),
        h("header", null, avatar(s.name, s.avatar, "small"), h("span", null, h("b", null, s.name), h("small", null, `${day(s.createdAt)} ${time(s.createdAt)}` + (s.views != null ? ` · ${fa(s.views)} بازدید` : ""))),
          s.userId === me ? ibtn("trash", "حذف", safe(async () => { await call("/stories/" + s.id, "DELETE"); close(); await loadStories(); })) : null,
          ibtn("close", "بستن", finish)),
        body,
        extras,
        h("footer", null, btn("قبلی", () => step(-1)), btn("بعدی", () => step(1)))));
      onClose = () => loadStories().catch(() => {});
      viewerTimer = setInterval(() => { if (paused) return; bars[i].value = ++t; if (t >= 100) step(1); }, 60);
      if (s.userId !== me && !s.seen) { s.seen = 1; call(`/stories/${s.id}/view`, "POST").catch(() => {}); }
    };
    paint();
  }

  /* ---------- گفتگوی تازه ---------- */
  const enter = safe(async (path, body) => { const data = await call(path, "POST", body); close(); await loadList(); location.hash = data.chatId; });
  function newChat() {
    const [userRow, user] = field("نام کاربری طرف مقابل", { dir: "ltr", maxlength: 24, autocapitalize: "none" });
    const [titleRow, title] = field("نام گروه یا کانال", { maxlength: 40 });
    const [codeRow, code] = field("کد دعوت", { dir: "ltr", maxlength: 20 });
    sheet("گفتگوی تازه",
      userRow, btn("شروع گفتگوی خصوصی", () => enter("/chat/dm", { username: user.value.trim().toLowerCase() }), "btn primary"),
      titleRow, h("div", { class: "row" }, btn([icon("users"), "ساخت گروه"], () => enter("/chat/groups", { kind: "group", title: title.value })), btn([icon("megaphone"), "ساخت کانال"], () => enter("/chat/groups", { kind: "channel", title: title.value }))),
      codeRow, btn("پیوستن با کد", () => enter("/chat/join", { code: code.value })),
      btn([icon("bookmark"), "پیام‌های ذخیره‌شده"], safe(async () => enter("/chat/dm", { username: (await call("/auth/me")).user.username }))));
  }
  function appearance() {
    const group = (title, key, labels) => {
      const row = h("div", { class: "row", role: "group", "aria-label": title }, LOOK[key].map(v => btn(labels[v], () => {
        store("tia_chat_look", { ...look(), [key]: v }); applyLook();
        [...row.children].forEach(c => c.setAttribute("aria-pressed", String(c.dataset.v === v)));
      }, "chip " + (key === "accent" ? "dot-" + v : ""), { "data-v": v, "aria-pressed": String(look()[key] === v) })));
      return [h("h3", null, title), row];
    };
    const notify = window.Notification && btn([icon("bell"), Notification.permission === "granted" ? "اعلان پیام تازه روشن است" : "روشن‌کردن اعلان پیام تازه"], async () => {
      const answer = await Notification.requestPermission().catch(() => "denied");
      toast(answer === "granted" ? "تا وقتی این برگه باز است، خبرت می‌کنم." : "مرورگر اجازهٔ اعلان نداد."); close();
    });
    sheet("ظاهر گفتگو",
      group("پس‌زمینه", "wall", { depth: "سه‌بعدی", science: "علمی", stars: "ستاره‌ای", plain: "ساده" }),
      group("رنگ", "accent", { violet: "بنفش", blue: "آبی", green: "سبز", rose: "صورتی", amber: "کهربایی" }),
      group("اندازهٔ متن", "size", { s: "کوچک", m: "معمولی", l: "بزرگ" }),
      notify, h("small", null, "اعلان فقط وقتی کار می‌کند که برگهٔ گفتگو باز باشد."));
  }

  /* ---------- یک گفتگو ---------- */
  function emptyRoom() {
    room.replaceChildren(h("div", { class: "empty welcome" }, D3.el("lab", { fallback: Art.hero(), cls: "hero lab" }), h("h2", null, "گفتگوی علمی شروع کن"),
      h("p", null, "سؤال بپرس، آزمایشت را نشان بده، با گروه کلاس تمرین کن."),
      h("div", { class: "row" }, btn([icon("plus"), "گفتگوی تازه"], newChat, "btn primary"), btn([icon("palette"), "ظاهر"], appearance))));
  }
  function show(id) {
    stopRecording(true);
    if (open && open.input && !open.edit) draft(open.id, open.input.value);
    const chat = chats.find(c => c.id === id);
    open = null;
    app.classList.toggle("open", !!chat);
    if (!chat) { emptyRoom(); backdrop(); renderList(); return; }
    const o = open = { id, chat, items: new Map(), rev: 0, peerRead: 0, reply: null, edit: null, loaded: false, more: false, unreadAt: 0, unread: chat.unread, rolled: new Set(), selected: null };
    o.log = h("div", { class: "log", role: "log" });
    o.context = h("div", { class: "context", hidden: true });
    o.uploadBox = h("div");
    o.pinBar = h("div", { class: "pinbar", hidden: true });
    o.subtitle = h("small");
    o.down = btn([icon("down"), h("span", { class: "badge", hidden: true })], () => { o.log.scrollTo({ top: o.log.scrollHeight, behavior: "smooth" }); }, "down", { "aria-label": "رفتن به آخرین پیام", hidden: true });
    o.log.addEventListener("scroll", () => {
      const away = o.log.scrollHeight - o.log.scrollTop - o.log.clientHeight > 200;
      o.down.hidden = !away;
      if (!away) { o.missed = 0; o.down.lastChild.hidden = true; }
    }, { passive: true });
    o.paintHead = () => {
      const c = o.chat, online = c.kind === "dm" && Date.now() - o.peerSeen < 150000;
      const text = o.typing && o.typing.length ? (c.kind === "dm" ? "در حال نوشتن…" : `${o.typing.join("، ")} در حال نوشتن…`)
        : isSaved(c) ? "یادداشت‌های خودت" : c.kind === "dm" ? seenText(o.peerSeen) || "گفتگوی خصوصی" : c.kind === "group" ? "گروه" : "کانال";
      o.subtitle.textContent = text;
      o.subtitle.className = o.typing && o.typing.length ? "typing" : online ? "on" : "";
    };
    o.paintHead();
    const head = h("header", { class: "room-head" },
      ibtn("back", "بازگشت", () => { location.hash = ""; }, "back"),
      chatAvatar(chat),
      h("button", { type: "button", class: "title", onclick: safe(() => info(o)) }, h("b", null, chatName(chat)), o.subtitle),
      ibtn("search", "جستجو در گفتگو", () => searchChat(o)),
      ibtn("more", "اطلاعات گفتگو", safe(() => info(o))));
    o.head = head;
    o.selbar = h("div", { class: "selbar", hidden: true });
    o.composer = composer(o);
    room.replaceChildren(head, o.pinBar, o.log, o.down, o.selbar, o.composer);
    backdrop();
    dropZone(o);
    renderList();
    refresh(o).catch(e => toast(errorText(e)));
  }

  const canPost = o => !(o.chat.kind === "channel" && o.chat.role === "member");
  function composer(o) {
    if (!canPost(o)) return h("div", { class: "readonly" }, icon("megaphone"), "فقط مدیران کانال پست می‌گذارند.");
    const box = o.input = h("textarea", { rows: 1, maxlength: 4000, placeholder: "پیام بنویسید", "aria-label": "متن پیام", dir: "auto" });
    const send = o.sendButton = btn(icon("mic"), () => box.value.trim() ? sendText(o) : startRecording(o), "send", { "aria-label": "ضبط پیام صوتی" });
    const paint = o.paint = () => {
      const has = !!box.value.trim();
      send.replaceChildren(icon(has ? o.edit ? "check" : "send" : "mic"));
      send.setAttribute("aria-label", has ? "ارسال" : "ضبط پیام صوتی");
    };
    const grow = () => { box.style.height = "auto"; box.style.height = Math.min(box.scrollHeight, 140) + "px"; };
    let pinged = 0;
    box.addEventListener("input", () => {
      paint(); grow();
      if (!o.edit) draft(o.id, box.value);
      /* خبر «در حال نوشتن» حداکثر هر ۵ ثانیه یک بار تا سهمیهٔ رایگان تمام نشود */
      if (box.value && !isSaved(o.chat) && o.chat.kind !== "channel" && Date.now() - pinged > 5000) { pinged = Date.now(); call(`/chat/${o.id}/typing`, "POST", {}).catch(() => {}); }
    });
    box.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); if (box.value.trim()) sendText(o); }
      /* کلید بالا در کادر خالی: ویرایش آخرین پیام خودت */
      if (e.key === "ArrowUp" && !box.value && !o.edit) {
        const m = [...o.items.values()].filter(x => x.senderId === me && editable(x)).sort((a, b) => b.id - a.id)[0];
        if (m) { e.preventDefault(); startEdit(o, m); }
      }
    });
    send.addEventListener("contextmenu", e => { e.preventDefault(); if (box.value.trim() && !o.edit) scheduleSheet(o); });
    box.addEventListener("paste", e => {
      const file = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith("image/"));
      if (file) { e.preventDefault(); previewImage(o, file); }
    });
    const pick = (accept, then) => {
      const input = h("input", { type: "file", accept });
      /* بدون حضور در صفحه، بعضی مرورگرهای اندروید رویداد انتخاب فایل را نمی‌فرستند */
      input.hidden = true;
      document.querySelectorAll("input.picker").forEach(n => n.remove());
      input.className = "picker";
      input.addEventListener("change", () => { if (input.files[0]) then(input.files[0]); input.remove(); });
      document.body.append(input);
      input.click();
    };
    const tile = (name, label, work) => btn([h("i", null, icon(name)), label], () => { close(); work(); }, "tile");
    const attach = () => sheet("پیوست", h("div", { class: "tiles" },
      tile("image", "عکس", () => pick("image/*", f => previewImage(o, f))),
      tile("video", "ویدئو", () => pick("video/*", f => sendFile(o, f, false))),
      tile("file", "فایل (تا ۲ مگابایت)", () => pick("", f => sendFile(o, f, false))),
      tile("camera", "پیام ویدئویی", () => startRecording(o, true)),
      tile("dice", "تاس سه‌بعدی", () => sendDice(o, 6)),
      tile("coin", "سکه", () => sendDice(o, 2)),
      o.chat.kind !== "dm" ? tile("poll", "نظرسنجی", () => newPoll(o)) : null,
      tile("calendar", "زمان‌بندی", () => scheduleSheet(o)),
      tile("clock", "در صف ارسال", () => scheduledList(o))));
    box.value = draft(o.id);
    requestAnimationFrame(() => { if (box.value) { paint(); grow(); } });
    o.picker = h("div", { class: "picker", hidden: true });
    return h("div", { class: "composer" }, o.uploadBox, o.context,
      o.bar = h("div", { class: "bar" }, ibtn("smile", "شکلک و استیکر", () => togglePicker(o)), box, ibtn("clip", "پیوست", attach), send), o.picker);
  }

  function togglePicker(o) {
    if (!o.picker.hidden) { o.picker.hidden = true; return; }
    const body = h("div", { class: "picks" });
    const insert = e => {
      const box = o.input, at = box.selectionStart ?? box.value.length;
      box.setRangeText(e, at, box.selectionEnd ?? at, "end");
      box.dispatchEvent(new Event("input"));
      store("tia_emoji_recent", [e, ...(store("tia_emoji_recent") || []).filter(x => x !== e)].slice(0, 24));
    };
    const sections = { "سه‌بعدی": null, "استیکر": null, ...((store("tia_emoji_recent") || []).length ? { "اخیر": store("tia_emoji_recent").join(" ") } : {}), ...PICKER };
    const tabs = h("div", { class: "picktabs" });
    const choose = name => {
      [...tabs.children].forEach(c => c.classList.toggle("on", c.textContent === name));
      body.className = "picks" + (name === "استیکر" || name === "سه‌بعدی" ? " stickers" : "");
      body.replaceChildren(...(name === "سه‌بعدی"
        ? D3.stickers.map((s, i) => btn(D3.el(s.id, { fallback: Art.sticker(s.id), phase: i }), () => { o.picker.hidden = true; send3d(o, s.id); }, "", { "aria-label": "استیکر سه‌بعدی " + s.label, title: s.label }))
        : name === "استیکر"
        ? Art.stickers.map(s => btn(Art.sticker(s.id), () => { o.picker.hidden = true; sendSticker(o, s.id); }, "", { "aria-label": "استیکر " + s.label, title: s.label }))
        : sections[name].split(" ").map(e => btn(e, () => insert(e), ""))));
    };
    tabs.append(...Object.keys(sections).map(name => btn(name, () => choose(name), "tab")));
    o.picker.replaceChildren(tabs, body);
    o.picker.hidden = false;
    choose("سه‌بعدی");
  }

  function setContext(o, label, text) {
    o.context.hidden = !label;
    if (label) o.context.replaceChildren(icon(label === "ویرایش" ? "edit" : "reply"), h("span", null, h("b", null, label), text), ibtn("close", "لغو", () => clearContext(o)));
  }
  function clearContext(o) {
    if (o.edit) { o.input.value = draft(o.id); o.paint(); }
    o.reply = o.edit = null;
    setContext(o);
  }
  const editable = m => !m.deletedAt && m.kind === "text" && !m.meta && !m.forwarded && !stickerName(m.body) && !sticker3d(m.body);
  const startEdit = (o, m) => { clearContext(o); o.edit = m.id; o.input.value = m.body; o.paint(); setContext(o, "ویرایش", m.body); o.input.focus(); };
  const send3d = safe((o, name) => post(o, { text: `[sticker3d:${name}]` }));
  const sendDice = safe((o, sides) => post(o, { dice: sides }));
  const startReply = (o, m) => { clearContext(o); o.reply = m.id; setContext(o, "پاسخ به " + m.senderName, summary(m.kind, m.body)); o.input.focus(); };

  async function post(o, body) {
    await call(`/chat/${o.id}/messages`, "POST", { clientId: newId(), replyTo: o.reply, ...body });
    o.reply = null; if (!o.edit) setContext(o);
    await refresh(o, true);
  }
  const sendSticker = safe((o, name) => post(o, { text: `[sticker:${name}]` }));

  const sendText = safe(async o => {
    const text = o.input.value.trim();
    if (!text || o.sending) return;
    if (!o.edit && (text === "🎲" || text === "🪙")) { o.input.value = ""; draft(o.id, ""); o.paint(); return sendDice(o, text === "🎲" ? 6 : 2); }
    o.sending = true;
    try {
      if (o.edit) await call("/chat/messages/" + o.edit, "PATCH", { text });
      else {
        /* شناسهٔ ثابت: اگر اینترنت وسط ارسال قطع شد، ارسال دوباره پیام تکراری نمی‌سازد */
        if (!o.pending || o.pending.text !== text) o.pending = { text, id: newId() };
        await call(`/chat/${o.id}/messages`, "POST", { clientId: o.pending.id, text, replyTo: o.reply });
      }
      o.pending = null; o.input.value = o.edit ? draft(o.id) : "";
      if (!o.edit) draft(o.id, "");
      o.input.style.height = "auto"; o.picker.hidden = true;
      o.reply = o.edit = null; setContext(o); o.paint();
      await refresh(o, true);
    } finally { o.sending = false; }
  });

  const sendFile = safe(async (o, file, asImage, caption, extra) => {
    let cancelled = false;
    const bar = h("progress", { max: 100, value: 0, "aria-label": "درصد ارسال" }), label = h("span", null, "۰٪");
    const box = h("div", { class: "upload" }, bar, label, ibtn("close", "لغو ارسال", () => { cancelled = true; box.remove(); }));
    o.uploadBox.append(box);
    try {
      const blob = asImage ? await shrink(file) : file;
      const fileId = await upload(blob, file.name || "file", o.id, p => { bar.value = p * 100; label.textContent = fa(Math.round(p * 100)) + "٪"; }, () => cancelled);
      if (fileId) await post(o, { fileId, text: caption || undefined, ...extra });
    } finally { box.remove(); }
  });

  function previewImage(o, file) {
    if (!file.type.startsWith("image/")) return sendFile(o, file, false);
    const url = URL.createObjectURL(file);
    const [captionRow, caption] = field("توضیح (اختیاری)", { maxlength: 1000, dir: "auto" });
    sheet("ارسال عکس", h("img", { class: "preview", src: url, alt: "پیش‌نمایش" }), captionRow,
      btn("ارسال عکس", () => { const text = caption.value.trim(); close(); sendFile(o, file, true, text); }, "btn primary"));
    onClose = () => URL.revokeObjectURL(url);
  }
  function dropZone(o) {
    room.ondragover = e => { if (open === o && canPost(o) && e.dataTransfer.types.includes("Files")) { e.preventDefault(); room.classList.add("drop"); } };
    room.ondragleave = e => { if (!room.contains(e.relatedTarget)) room.classList.remove("drop"); };
    room.ondrop = e => { e.preventDefault(); room.classList.remove("drop"); const f = e.dataTransfer.files[0]; if (f && open === o && canPost(o)) previewImage(o, f); };
  }

  function newPoll(o) {
    const [qRow, question] = field("سؤال", { maxlength: 200, dir: "auto" });
    const options = h("div", { class: "stack" });
    const add = () => {
      const n = options.children.length + 1;
      if (n <= 8) options.append(h("div", { class: "optrow" }, h("input", { type: "radio", name: "right", value: n - 1, class: "right", "aria-label": "پاسخ درست گزینهٔ " + fa(n), checked: n === 1 }),
        h("input", { maxlength: 80, dir: "auto", placeholder: "گزینهٔ " + fa(n), "aria-label": "گزینهٔ " + fa(n) })));
    };
    add(); add();
    const check = label => { const input = h("input", { type: "checkbox" }); return [h("label", { class: "check" }, input, label), input]; };
    const [anonRow, anon] = check("رأی ناشناس"), [multiRow, multi] = check("چند انتخابی"), [quizRow, quiz] = check("آزمون (یک پاسخ درست دارد)");
    const [explainRow, explain] = field("توضیح پاسخ درست (اختیاری)", { maxlength: 200, dir: "auto" });
    explainRow.hidden = true;
    const box = h("div", { class: "pollform" }, options);
    quiz.addEventListener("change", () => { box.classList.toggle("quiz", quiz.checked); explainRow.hidden = !quiz.checked; multi.disabled = quiz.checked; if (quiz.checked) multi.checked = false; });
    sheet("نظرسنجی یا آزمون", qRow, box, btn([icon("plus"), "گزینهٔ دیگر"], add), anonRow, multiRow, quizRow, explainRow,
      btn("ساخت نظرسنجی", safe(async () => {
        const rows = [...options.children].map(r => ({ text: r.lastChild.value.trim(), right: r.firstChild.checked })).filter(r => r.text);
        if (!question.value.trim() || rows.length < 2) return toast("سؤال و دست‌کم دو گزینه بنویس.");
        const right = rows.findIndex(r => r.right);
        if (quiz.checked && right < 0) return toast("پاسخ درست را علامت بزن.");
        await post(o, { poll: { question: question.value.trim(), options: rows.map(r => r.text), anon: anon.checked, multi: multi.checked, quiz: quiz.checked ? right : undefined, explain: quiz.checked ? explain.value.trim() || undefined : undefined } }); close();
      }), "btn primary"));
  }

  const localValue = t => new Date(t - new Date(t).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const whenText = t => `${day(t)} ${time(t)}`;
  function scheduleSheet(o) {
    const [textRow, text] = field("متن پیام", { rows: 3, maxlength: 4000, dir: "auto" });
    text.value = o.input.value;
    const [atRow, at] = field("زمان ارسال", { type: "datetime-local", dir: "ltr", min: localValue(Date.now() + 120000), value: localValue(Date.now() + 3600000) });
    const morning = new Date(); morning.setDate(morning.getDate() + 1); morning.setHours(8, 0, 0, 0);
    sheet("ارسال زمان‌بندی‌شده", textRow, atRow,
      h("div", { class: "row" }, btn("یک ساعت دیگر", () => { at.value = localValue(Date.now() + 3600000); }, "chip"), btn("فردا ۸ صبح", () => { at.value = localValue(morning.getTime()); }, "chip")),
      btn("زمان‌بندی", safe(async () => {
        const when = new Date(at.value).getTime();
        if (!text.value.trim() || !when) return toast("متن و زمان را بنویس.");
        await call(`/chat/${o.id}/schedule`, "POST", { text: text.value.trim(), at: when, replyTo: o.reply });
        o.input.value = ""; draft(o.id, ""); o.paint(); clearContext(o); close(); toast("زمان‌بندی شد: " + whenText(when));
      }), "btn primary"),
      h("small", null, "در زمان تعیین‌شده، وقتی یکی از اعضا برخط باشد فرستاده می‌شود."));
  }
  const scheduledList = safe(async o => {
    const data = await call(`/chat/${o.id}/scheduled`);
    sheet("در صف ارسال", data.items.length ? data.items.map(x => h("div", { class: "member" }, icon("clock"), h("span", { dir: "auto" }, summary("text", x.body), h("small", null, whenText(x.sendAt))),
      ibtn("trash", "لغو پیام", safe(async () => { await call("/chat/scheduled/" + x.id, "DELETE"); scheduledList(o); })))) : h("p", null, "پیامی در صف نیست."));
  });

  /* ---------- ضبط صدا ---------- */
  let recording = null;
  function stopRecording(discard) {
    if (!recording) return;
    recording.discard = discard;
    recording.rec.stop();
  }
  const startRecording = safe(async (o, video) => {
    if (recording) return;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: video ? { width: 360, height: 360, facingMode: "user" } : false }); }
    catch (_) { return toast(video ? "اجازهٔ دوربین یا میکروفون داده نشد." : "اجازهٔ میکروفون داده نشد."); }
    const rec = new MediaRecorder(stream, { audioBitsPerSecond: 24000, videoBitsPerSecond: 180000 }), parts = [], started = Date.now();
    const state = recording = { rec, discard: false };
    const canvas = h("canvas", { width: 220, height: 32, "aria-hidden": "true" }), clock = h("span", null, "۰:۰۰");
    const panel = h("div", { class: "recbar" }, ibtn("trash", "لغو ضبط", () => stopRecording(true), "bad"), h("i", { class: "pulse" }), clock, canvas,
      btn(icon("send"), () => stopRecording(false), "send", { "aria-label": "پایان ضبط و ارسال" }));
    o.bar.hidden = true; o.picker.hidden = true; o.bar.after(panel);
    let live = null;
    if (video) {
      live = h("video", { class: "live", playsinline: true, "aria-label": "پیش‌نمایش دوربین" });
      live.muted = true; live.srcObject = stream; live.play().catch(() => {});
      panel.before(live);
    }
    let audio, meter;
    try {
      audio = new AudioContext();
      const analyser = audio.createAnalyser(), ctx = canvas.getContext("2d"), data = new Uint8Array(analyser.fftSize = 256), levels = [];
      audio.createMediaStreamSource(stream).connect(analyser);
      meter = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        levels.push(Math.max(...data.map(v => Math.abs(v - 128))) / 128);
        if (levels.length > 36) levels.shift();
        ctx.clearRect(0, 0, 220, 32); ctx.fillStyle = "#9c8cff";
        levels.forEach((v, i) => { const height = 3 + Math.min(1, v * 2) * 27; ctx.fillRect(i * 6, 16 - height / 2, 3, height); });
        const s = Math.floor((Date.now() - started) / 1000);
        clock.textContent = `${fa(Math.floor(s / 60))}:${fa(Math.floor(s % 60 / 10))}${fa(s % 10)}`;
        if (s >= (video ? 45 : 180)) stopRecording(false);
      }, 100);
    } catch (_) { }
    rec.ondataavailable = e => parts.push(e.data);
    rec.onstop = () => {
      clearInterval(meter); if (audio) audio.close();
      stream.getTracks().forEach(t => t.stop());
      recording = null; panel.remove(); if (live) live.remove(); o.bar.hidden = false;
      const type = (rec.mimeType || (video ? "video/webm" : "audio/webm")).split(";")[0];
      if (!state.discard) sendFile(o, new File(parts, video ? "video-message" : "voice", { type }), false, undefined, video ? { round: true } : undefined);
    };
    rec.start();
  });

  /* ---------- پیام‌ها ---------- */
  let playing = null;
  function voicePlayer(m) {
    let audio = null, rate = 1;
    const toggle = btn(icon("play"), null, "play", { "aria-label": "پخش پیام صوتی" });
    const seek = h("input", { type: "range", min: 0, max: 100, value: 0, "aria-label": "جای پخش" });
    const size = h("small", null, fa(Math.ceil(m.fileSize / 1000)) + " کیلوبایت");
    const speed = btn("۱×", () => { rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1; speed.textContent = fa(rate) + "×"; if (audio) audio.playbackRate = rate; }, "speed", { "aria-label": "سرعت پخش" });
    /* شکل موج تزئینی ثابت برای هر پیام */
    const wave = Art.svg(Array.from({ length: 30 }, (_, i) => { const v = 4 + ((m.id * 7919 + i * 2654435761) >>> 3) % 17; return `<rect x="${i * 6}" y="${12 - v / 2}" width="3" height="${v}" rx="1.5"/>`; }).join(""), "0 0 180 24", "wave");
    const paint = () => { toggle.replaceChildren(icon(audio && !audio.paused ? "pause" : "play")); toggle.setAttribute("aria-label", audio && !audio.paused ? "توقف" : "پخش پیام صوتی"); };
    toggle.addEventListener("click", safe(async () => {
      if (!audio) {
        audio = new Audio(await fileUrl(m.fileId, m.fileSize, m.fileMime));
        audio.playbackRate = rate;
        audio.addEventListener("timeupdate", () => { if (isFinite(audio.duration)) seek.value = 100 * audio.currentTime / audio.duration; size.textContent = fa(Math.floor(audio.currentTime)) + " ثانیه"; });
        audio.addEventListener("play", paint); audio.addEventListener("pause", paint); audio.addEventListener("ended", () => { seek.value = 0; paint(); });
        box.dataset.ready = "1";
      }
      if (audio.paused) { if (playing && playing !== audio) playing.pause(); playing = audio; await audio.play().catch(() => {}); } else audio.pause();
    }));
    seek.addEventListener("input", () => { if (audio && isFinite(audio.duration)) audio.currentTime = audio.duration * seek.value / 100; });
    const box = h("div", { class: "voice" }, toggle, h("div", { class: "track" }, wave, seek, size), speed);
    return box;
  }

  function viewImage(src, name) {
    const img = h("img", { src, alt: "عکس", onclick: () => img.classList.toggle("zoom") });
    layer.replaceChildren(h("div", { class: "viewer photo", role: "dialog", "aria-label": "عکس" },
      h("header", null, h("span", null), h("a", { class: "icon", href: src, download: name || "image", "aria-label": "دانلود" }, icon("download")), ibtn("close", "بستن", close)),
      h("div", { class: "body" }, img)));
  }

  function videoView(m) {
    const round = !!(m.meta && m.meta.round), box = h("div", { class: "vid" + (round ? " round" : "") });
    box.append(btn([icon("play"), h("small", null, fa(Math.ceil(m.fileSize / 1000)) + " کیلوبایت")], safe(async () => {
      const video = h("video", { src: await fileUrl(m.fileId, m.fileSize, m.fileMime), playsinline: true, controls: !round });
      if (round) video.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
      box.replaceChildren(video);
      if (playing) playing.pause();
      playing = video;
      await video.play().catch(() => {});
    }), "vplay", { "aria-label": round ? "پخش پیام ویدئویی" : "پخش ویدئو" }));
    return box;
  }

  function diceView(o, m) {
    const coin = m.meta.sides === 2, value = m.meta.dice;
    const roll = !o.rolled.has(m.id) && Date.now() - m.createdAt < 30000;
    o.rolled.add(m.id);
    const result = coin ? (value === 1 ? "شیر" : "خط") : fa(value);
    const text = h("small", { class: "result" + (roll ? " later" : "") }, (coin ? "سکه: " : "تاس: ") + result);
    return h("div", { class: "dice" }, D3.el(coin ? "coin" : "die", { value, roll, label: (coin ? "سکه " : "تاس ") + result, fallback: h("span", { class: "big-emoji" }, coin ? "🪙" : "🎲") }), text);
  }

  function pollView(o, m) {
    const meta = m.meta, total = m.votes.length, mine = m.votes.find(v => v.u === me), quiz = meta.isQuiz;
    const chose = (v, i) => (meta.multi ? (v.c >> i) & 1 : v.c === i ? 1 : 0) === 1;
    const reveal = mine || m.senderId === me, picked = new Set(meta.options.map((_, i) => i).filter(i => mine && chose(mine, i)));
    const vote = safe(async body => {
      await call(`/chat/messages/${m.id}/vote`, "POST", body); await refresh(o);
      const now = o.items.get(m.id);
      if (quiz && now && now.meta.quiz === body.choice) D3.burst("🎉");
    });
    const submit = meta.multi && !mine ? btn("ثبت رأی", () => { if (picked.size) vote({ choices: [...picked] }); }, "chip") : null;
    return h("div", { class: "poll" }, h("b", { dir: "auto" }, m.body),
      h("small", null, [quiz ? "آزمون" : "نظرسنجی", meta.anon ? "ناشناس" : "", meta.multi ? "چند انتخابی" : "", total ? `${fa(total)} رأی` : "هنوز کسی رأی نداده"].filter(Boolean).join(" · ")),
      meta.options.map((label, i) => {
        const n = m.votes.filter(v => chose(v, i)).length, percent = total ? Math.round(100 * n / total) : 0, me_ = mine && chose(mine, i);
        const mark = quiz && meta.quiz !== undefined && reveal ? (meta.quiz === i ? " right" : me_ ? " wrong" : "") : "";
        return h("button", { type: "button", class: "choice" + (me_ ? " me" : "") + mark, "aria-pressed": String(!!me_), onclick: e => {
          if (meta.multi && !mine) { picked.has(i) ? picked.delete(i) : picked.add(i); e.currentTarget.classList.toggle("me"); return; }
          if (quiz && mine) return;
          vote({ choice: me_ || (meta.multi && mine) ? null : i });
        } }, h("span", null, h("span", { dir: "auto" }, (mark === " right" ? "✓ " : mark === " wrong" ? "✗ " : "") + label), h("em", null, reveal ? fa(percent) + "٪" : "")), reveal ? h("progress", { max: 100, value: percent }) : null);
      }), submit, meta.explain && reveal ? h("small", { class: "explain", dir: "auto" }, "💡 " + meta.explain) : null);
  }

  function jump(o, id) {
    const target = o.log.querySelector(`[data-id="${Number(id)}"]`);
    if (!target) return toast("این پیام قدیمی‌تر است؛ «پیام‌های قدیمی‌تر» را بزن.");
    target.scrollIntoView({ block: "center", behavior: "smooth" });
    target.classList.add("flash"); setTimeout(() => target.classList.remove("flash"), 1600);
  }

  function bubble(o, m, group) {
    const mine = m.senderId === me, sticker = !m.deletedAt && m.kind === "text" && stickerName(m.body), solid = !m.deletedAt && m.kind === "text" && sticker3d(m.body);
    const big = !m.deletedAt && m.kind === "text" && !m.meta && !sticker && onlyEmoji(m.body);
    const object = solid || (!m.deletedAt && m.meta && (m.meta.dice || m.meta.round));
    const n = h("article", { class: "msg" + (mine ? " mine" : "") + (m.deletedAt ? " gone" : "") + (sticker || big || object ? " bare" : "") + (big ? " big" : "") + (group.first ? " first" : "") + (group.last ? " last" : ""), tabindex: 0, "data-id": m.id });
    if (!mine && o.chat.kind === "group" && group.first) n.append(h("span", { class: "who " + Art.tone(m.senderName) }, m.senderName));
    if (m.forwarded && !m.deletedAt) n.append(h("span", { class: "fwd" }, icon("forward"), m.fwdName ? "هدایت‌شده از " + m.fwdName : "هدایت‌شده"));
    if (m.deletedAt) n.append(h("p", { class: "text" }, "این پیام حذف شد"));
    else {
      if (m.replyTo && m.replyText) n.append(h("button", { type: "button", class: "quote", onclick: () => jump(o, m.replyTo) }, KINDS[m.replyText] || summary("text", m.replyText)));
      if (m.meta && m.meta.options) n.append(pollView(o, m));
      else if (m.meta && m.meta.dice) n.append(diceView(o, m));
      else if (solid) n.append(D3.el(solid.id, { cls: "st3d", label: "استیکر " + solid.label, fallback: Art.sticker(solid.id), phase: m.id % 7 }));
      else if (sticker) n.append(Art.sticker(sticker));
      else {
        if (m.kind === "image") {
          const img = h("img", { class: "pic", alt: "عکس", onclick: () => { if (img.src) viewImage(img.src, m.fileName); } });
          n.append(img);
          fileUrl(m.fileId, m.fileSize, m.fileMime).then(u => { img.src = u; }, () => { img.alt = "عکس دریافت نشد"; });
          D3.tilt(img, 10);
        } else if (m.kind === "voice") n.append(voicePlayer(m));
        else if (m.kind === "file" && /^video\//.test(m.fileMime || "")) n.append(videoView(m));
        else if (m.kind === "file") {
          const load = safe(async () => { h("a", { href: await fileUrl(m.fileId, m.fileSize, m.fileMime), download: m.fileName }).click(); });
          n.append(h("button", { type: "button", class: "fileb", onclick: load }, h("i", null, icon("download")),
            h("span", null, m.fileName, h("br"), h("small", null, fa(Math.ceil(m.fileSize / 1000)) + " کیلوبایت"))));
        }
        if (m.body) {
          const text = h("p", { class: "text" }, rich(m.body));
          if (big) text.addEventListener("click", () => { const r = text.getBoundingClientRect(); D3.burst([...new Intl.Segmenter().segment(m.body.trim())][0].segment, r.left + r.width / 2, r.top + r.height / 2); });
          n.append(text);
        }
      }
      if (m.reactions.length) {
        const count = new Map();
        for (const r of m.reactions) count.set(r.e, (count.get(r.e) || 0) + 1);
        n.append(h("div", { class: "reacts" }, [...count].map(([e, c]) => btn(`${e} ${fa(c)}`, () => react(o, m, e), m.reactions.some(r => r.u === me && r.e === e) ? "me" : ""))));
      }
    }
    const read = o.peerRead >= m.id;
    n.append(h("span", { class: "stamp" }, m.expiresAt ? icon("timer", "tiny") : null, m.views ? [icon("eye", "tiny"), fa(m.views) + " "] : null, m.editedAt && !m.deletedAt ? "ویرایش‌شده " : "", time(m.createdAt),
      mine && !m.deletedAt && !isSaved(o.chat) ? h("span", { class: "tick" + (read ? " read" : ""), title: read ? "خوانده شد" : "ارسال شد" }, icon(read ? "checks" : "check")) : null));
    /* در حالت انتخاب، هر ضربه پیام را انتخاب می‌کند */
    n.addEventListener("click", e => { if (o.selected && !m.deletedAt) { e.preventDefault(); e.stopPropagation(); toggleSelect(o, m.id); } }, true);
    if (!m.deletedAt) {
      let hold, start = null;
      const stop = () => clearTimeout(hold);
      n.addEventListener("contextmenu", e => { e.preventDefault(); menu(o, m); });
      n.addEventListener("keydown", e => { if (e.key === "Enter" && e.target === n) menu(o, m); });
      n.addEventListener("touchstart", e => { start = [e.touches[0].clientX, e.touches[0].clientY]; hold = setTimeout(() => { start = null; menu(o, m); }, 500); }, { passive: true });
      n.addEventListener("touchmove", e => {
        if (!start) return;
        const dx = e.touches[0].clientX - start[0], dy = e.touches[0].clientY - start[1];
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) stop();
        /* کشیدن به پهلو = پاسخ */
        n.style.transform = Math.abs(dx) > Math.abs(dy) * 2 ? `translateX(${Math.max(-70, Math.min(70, dx))}px)` : "";
      }, { passive: true });
      for (const type of ["touchend", "touchcancel"]) n.addEventListener(type, e => {
        stop(); n.style.transform = "";
        if (type === "touchend" && start && o.input && e.changedTouches[0]) {
          const dx = e.changedTouches[0].clientX - start[0], dy = e.changedTouches[0].clientY - start[1];
          if (Math.abs(dx) > 60 && Math.abs(dy) < 30) startReply(o, m);
        }
        start = null;
      }, { passive: true });
      n.addEventListener("dblclick", e => { if (!e.target.closest("button,a,input")) react(o, m, "❤️"); });
    }
    return n;
  }

  const react = safe(async (o, m, emoji) => {
    const had = m.reactions.some(r => r.u === me && r.e === emoji);
    if (!had) { const r = m.node && m.node.getBoundingClientRect(); D3.burst(emoji, r ? r.left + r.width / 2 : undefined, r ? r.top + r.height / 2 : undefined); }
    await call(`/chat/messages/${m.id}/reaction`, "POST", { emoji: had ? null : emoji });
    await refresh(o);
  });

  function menu(o, m) {
    if (layer.firstChild || o.selected) return;
    const mine = m.senderId === me, manager = o.chat.role === "owner" || o.chat.role === "admin";
    const box = sheet("",
      h("div", { class: "emojis" }, EMOJI.map(e => btn(e, () => { close(); react(o, m, e); }, ""))),
      o.input ? option("reply", "پاسخ", () => startReply(o, m)) : null,
      m.body && !stickerName(m.body) && !sticker3d(m.body) ? option("copy", "کپی متن", () => copy(m.body)) : null,
      mine && o.input && editable(m) ? option("edit", "ویرایش", () => startEdit(o, m)) : null,
      option("forward", "هدایت", () => forward(o, [m.id])),
      !isSaved(o.chat) ? option("bookmark", "ذخیره در پیام‌های خودم", () => save(m)) : null,
      option("select", "انتخاب چند پیام", () => { o.selected = new Set(); toggleSelect(o, m.id); }),
      o.chat.kind === "dm" || manager ? option("pin", o.pinned && o.pinned.id === m.id ? "برداشتن سنجاق" : "سنجاق‌کردن", safe(async () => { await call(`/chat/${o.id}/pin`, "POST", { messageId: o.pinned && o.pinned.id === m.id ? null : m.id }); await refresh(o); })) : null,
      mine && o.chat.kind !== "channel" && !isSaved(o.chat) ? option("eye", "چه کسانی دیدند؟", () => readers(m)) : null,
      !mine ? option("flag", "گزارش", () => report(m)) : null,
      mine || (o.chat.kind !== "dm" && manager) ? option("trash", "حذف برای همه", safe(async () => { if (confirm("این پیام برای همه حذف شود؟")) { await call("/chat/messages/" + m.id, "DELETE"); await refresh(o); } }), "danger") : null);
    box.classList.add("menu");
  }
  const save = safe(async m => {
    const saved = await call("/chat/dm", "POST", { username: (await call("/auth/me")).user.username });
    await call(`/chat/messages/${m.id}/forward`, "POST", { chatIds: [saved.chatId] });
    toast("ذخیره شد."); await loadList();
  });
  const readers = safe(async m => {
    const data = await call(`/chat/messages/${m.id}/seen`);
    sheet("دیده‌شده توسط", data.hidden ? h("p", null, "تیک خوانده‌شدن را خاموش کرده‌ای؛ برای همین مال دیگران هم دیده نمی‌شود.")
      : data.readers.length ? data.readers.map(u => h("div", { class: "member" }, avatar(u.displayName, u.avatar), h("span", null, u.displayName))) : h("p", null, "هنوز کسی ندیده."));
  });
  function forward(o, ids) {
    const picked = new Set();
    const hide = h("input", { type: "checkbox" });
    const targets = chats.filter(c => !(c.kind === "channel" && c.role === "member"));
    const send = btn("هدایت", safe(async () => {
      if (!picked.size) return toast("یک گفتگو انتخاب کن.");
      send.disabled = true;
      try {
        for (const id of ids) await call(`/chat/messages/${id}/forward`, "POST", { chatIds: [...picked], hideName: hide.checked });
        close(); endSelect(o); toast("هدایت شد.");
        if (picked.size === 1 && !picked.has(o.id)) location.hash = [...picked][0]; else { await loadList(); await refresh(o, true); }
      } finally { send.disabled = false; }
    }), "btn primary");
    sheet("هدایت به… (تا ۵ گفتگو)", h("div", { class: "stack targets" }, targets.map(c => h("label", { class: "chat target" },
      h("input", { type: "checkbox", onchange: e => { if (e.target.checked && picked.size >= 5) { e.target.checked = false; return; } e.target.checked ? picked.add(c.id) : picked.delete(c.id); } }),
      chatAvatar(c), h("span", { class: "mid" }, h("b", null, chatName(c)))))), h("label", { class: "check" }, hide, "بدون نام فرستندهٔ اصلی"), send);
  }
  function toggleSelect(o, id) {
    o.selected.has(id) ? o.selected.delete(id) : o.selected.size < 30 && o.selected.add(id);
    if (!o.selected.size) return endSelect(o);
    const chosen = () => [...o.selected].sort((a, b) => a - b).map(i => o.items.get(i)).filter(m => m && !m.deletedAt);
    const manager = o.chat.kind !== "dm" && (o.chat.role === "owner" || o.chat.role === "admin");
    o.selbar.hidden = false; o.composer.hidden = true;
    o.selbar.replaceChildren(ibtn("close", "لغو انتخاب", () => endSelect(o)), h("b", null, `${fa(o.selected.size)} پیام`),
      ibtn("copy", "کپی متن‌ها", () => { copy(chosen().filter(m => m.body).map(m => `${m.senderName}: ${m.body}`).join("\n")); endSelect(o); }),
      ibtn("forward", "هدایت انتخاب‌شده‌ها", () => forward(o, chosen().map(m => m.id))),
      chosen().every(m => manager || m.senderId === me) ? ibtn("trash", "حذف انتخاب‌شده‌ها", safe(async () => {
        if (!confirm("پیام‌های انتخاب‌شده برای همه حذف شوند؟")) return;
        for (const m of chosen()) await call("/chat/messages/" + m.id, "DELETE");
        endSelect(o); await refresh(o);
      }), "bad") : null);
    for (const m of o.items.values()) if (m.node) m.node.classList.toggle("sel", o.selected.has(m.id));
  }
  function endSelect(o) {
    o.selected = null; o.selbar.hidden = true; o.composer.hidden = false;
    for (const m of o.items.values()) if (m.node) m.node.classList.remove("sel");
  }
  function report(m) {
    const [reasonRow, reason] = field("دلیل", { maxlength: 300, dir: "auto" });
    sheet("گزارش پیام", reasonRow, btn("ارسال گزارش", safe(async () => {
      await call("/chat/report", "POST", { messageId: m.id, reason: reason.value });
      close(); toast("گزارش برای مدیر سایت ثبت شد.");
    }), "btn primary"), h("small", null, "اگر کسی تو را آزار می‌دهد، حتماً به پدر، مادر یا معلمت هم بگو."));
  }

  function searchChat(o, initial) {
    const [qRow, q] = field("جستجو در پیام‌ها", { type: "search", maxlength: 40, dir: "auto" });
    const results = h("div", { class: "stack", "aria-live": "polite" });
    let timer;
    q.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(safe(async () => {
        const text = q.value.trim();
        if (text.length < 2) return results.replaceChildren();
        const data = await call(`/chat/${o.id}/search`, "POST", { q: text });
        if (q.value.trim() !== text) return;
        results.replaceChildren(...(data.messages.length ? data.messages.map(m => btn([h("b", null, m.senderName), h("span", { dir: "auto" }, summary(m.kind, m.body)), h("small", null, `${day(m.createdAt)} ${time(m.createdAt)}`)],
          () => { close(); jump(o, m.id); }, "hit")) : [h("p", null, "چیزی پیدا نشد.")]));
      }), 500);
    });
    sheet("جستجو", qRow, results);
    if (initial) { q.value = initial; q.dispatchEvent(new Event("input")); }
  }

  function render(o, stick) {
    const atEnd = o.log.scrollHeight - o.log.scrollTop - o.log.clientHeight < 90;
    const items = [...o.items.values()].filter(m => !(m.meta && m.meta.expired)).sort((a, b) => a.id - b.id);
    const nodes = [];
    if (o.more) nodes.push(o.moreButton || (o.moreButton = btn("پیام‌های قدیمی‌تر", safe(() => older(o)), "older")));
    let lastDay = "";
    items.forEach((m, i) => {
      const d = day(m.createdAt), prev = items[i - 1], next = items[i + 1];
      if (d !== lastDay) { lastDay = d; o.days = o.days || new Map(); if (!o.days.has(d)) o.days.set(d, h("div", { class: "day" }, d)); nodes.push(o.days.get(d)); }
      if (m.id === o.unreadAt) nodes.push(o.unreadMark || (o.unreadMark = h("div", { class: "newmark" }, "پیام‌های تازه")));
      const near = (a, b) => a && b && a.senderId === b.senderId && Math.abs(b.createdAt - a.createdAt) < 300000 && day(a.createdAt) === day(b.createdAt);
      const group = { first: !near(prev, m), last: !near(m, next) };
      /* حباب‌های بدون تغییر دوباره ساخته نمی‌شوند تا پخش صدا و عکس‌ها قطع نشود */
      const key = [m.rev, o.peerRead >= m.id, group.first, group.last, o.chat.role, m.views].join();
      if (!m.node || m.key !== key) { m.node = bubble(o, m, group); m.key = key; }
      nodes.push(m.node);
    });
    if (!items.length) nodes.push(h("div", { class: "empty" }, D3.el("atom", { fallback: Art.sticker("atom"), cls: "st3d" }), h("p", null, "هنوز پیامی نیست. سلام کن!"), o.input ? btn("👋 سلام!", () => { o.input.value = "سلام! 👋"; sendText(o); }) : null));
    const keep = new Set(nodes);
    [...o.log.children].forEach(c => { if (!keep.has(c)) c.remove(); });
    nodes.forEach((n, i) => { if (o.log.children[i] !== n) o.log.insertBefore(n, o.log.children[i] || null); });
    if (stick || atEnd) o.log.scrollTop = o.log.scrollHeight;
  }
  function paintPin(o) {
    const p = o.pinned;
    o.pinBar.hidden = !p;
    if (p) o.pinBar.replaceChildren(icon("pin"), h("button", { type: "button", onclick: () => jump(o, p.id) }, h("b", null, "پیام سنجاق‌شده"), h("span", { dir: "auto" }, summary(p.kind, p.body))));
  }

  function refresh(o, stick) {
    if (!o) return Promise.resolve();
    /* درخواست‌ها پشت سر هم اجرا می‌شوند تا پاسخ دیرتر روی تازه‌تر ننشیند */
    return o.queue = (o.queue || Promise.resolve()).catch(() => {}).then(async () => {
      if (open !== o) return;
      const data = await call(`/chat/${o.id}/sync`, "POST", { since: o.rev });
      if (open !== o) return;
      const first = !o.loaded, oldest = Math.min(...o.items.keys());
      let changed = first || data.peerRead !== o.peerRead;
      if (first) o.more = data.messages.length === 60;
      o.loaded = true; o.peerRead = data.peerRead; o.peerSeen = data.peerSeen; o.typing = data.typing;
      o.paintHead();
      if ((o.pinned && o.pinned.id) !== (data.pinned && data.pinned.id) || (data.pinned && o.pinned.body !== data.pinned.body)) { o.pinned = data.pinned; paintPin(o); }
      if (!first && (data.messages.length || (data.typing && data.typing.length))) lastNews = Date.now();
      let arrived = 0;
      for (const m of data.messages) {
        o.rev = Math.max(o.rev, m.rev);
        if (o.more && !first && m.id < oldest) continue;
        if (!first && !o.items.has(m.id) && m.senderId !== me) arrived++;
        const old = o.items.get(m.id);
        if (old) { m.node = old.node; m.key = old.key; }
        o.items.set(m.id, m); changed = true;
      }
      if (first && o.unread) {
        const others = [...o.items.values()].filter(m => m.senderId !== me).sort((a, b) => a.id - b.id);
        o.unreadAt = others.length ? others[Math.max(0, others.length - o.unread)].id : 0;
      }
      if (changed) render(o, first || stick);
      if (first && o.unreadMark) o.unreadMark.scrollIntoView({ block: "center" });
      if (first && pendingJump) { jump(o, pendingJump); pendingJump = 0; }
      if (arrived && !o.down.hidden) { o.missed = (o.missed || 0) + arrived; o.down.lastChild.hidden = false; o.down.lastChild.textContent = fa(o.missed); }
      const newest = Math.max(0, ...o.items.keys());
      if (newest > (o.read || 0) && !document.hidden) {
        await call(`/chat/${o.id}/read`, "POST", { id: newest });
        o.read = newest;
        const c = chats.find(x => x.id === o.id);
        if (c && c.unread) { c.unread = 0; renderList(); }
      }
    });
  }
  async function older(o) {
    const data = await call(`/chat/${o.id}/sync`, "POST", { before: Math.min(...o.items.keys()) });
    const height = o.log.scrollHeight, top = o.log.scrollTop;
    data.messages.forEach(m => o.items.set(m.id, m));
    o.more = data.messages.length === 60;
    render(o);
    o.log.scrollTop = top + o.log.scrollHeight - height;
  }

  async function info(o) {
    const data = await call(`/chat/${o.id}/info`), chat = chats.find(c => c.id === o.id) || o.chat;
    const manager = data.role === "owner" || data.role === "admin";
    const rows = isSaved(chat) ? [] : data.members.map(u => {
      const controls = [];
      const set = role => safe(async () => { await call(`/chat/${o.id}/members`, "POST", { userId: u.id, role }); await info(o); });
      if (data.kind !== "dm" && u.id !== me && u.role !== "owner" && (data.role === "owner" || (data.role === "admin" && u.role === "member"))) {
        if (data.role === "owner") controls.push(btn(u.role === "admin" ? "عزل" : "مدیر", set(u.role === "admin" ? "member" : "admin"), "chip"));
        controls.push(btn("اخراج", set("banned"), "chip danger"));
      }
      if (data.kind === "group" && u.id !== me) controls.push(ibtn("chat", "پیام خصوصی به " + u.displayName, () => enter("/chat/dm", { username: u.username })));
      return h("div", { class: "member" }, avatar(u.displayName, u.avatar), h("span", null, u.displayName,
        h("small", null, "@" + u.username + (u.role === "owner" ? " · مالک" : u.role === "admin" ? " · مدیر" : "")),
        u.bio ? h("small", { dir: "auto" }, u.bio) : null), controls);
    });
    const photos = [...o.items.values()].filter(m => m.kind === "image" && !m.deletedAt).slice(-9).reverse();
    const gallery = photos.length ? [h("h3", null, "عکس‌های اخیر"), h("div", { class: "gallery" }, photos.map(m => {
      const img = h("img", { alt: "عکس" });
      fileUrl(m.fileId, m.fileSize, m.fileMime).then(u => { img.src = u; }, () => {});
      return btn(img, () => { close(); if (img.src) viewImage(img.src, m.fileName); }, "", { "aria-label": "دیدن عکس" });
    }))] : null;
    const extra = [
      btn([icon("archive"), chat.archived ? "خروج از بایگانی" : "بایگانی"], () => { close(); archive(chat, !chat.archived); }),
      btn([icon("folder"), "پوشه"], () => chooseFolders(chat)),
      btn([icon("download"), "خروجی متنی"], () => exportChat(o)),
      btn([icon("broom"), "پاک‌کردن برای من"], () => { close(); clearHistory(chat); }),
      btn([icon(chat.muted ? "bell" : "mute"), chat.muted ? "روشن‌کردن اعلان" : "بی‌صدا"], () => { close(); setPrefs(chat, { muted: !chat.muted }); }),
      btn([icon("pin"), chat.pinned ? "برداشتن سنجاق" : "سنجاق گفتگو"], () => { close(); setPrefs(chat, { pinned: !chat.pinned }); }),
      btn([icon("palette"), "ظاهر"], appearance)];
    const about = data.about ? h("p", { class: "about", dir: "auto" }, data.about) : null;
    const invite = data.inviteCode ? h("div", { class: "invite" }, h("span", null, "کد دعوت: ", h("code", { dir: "ltr" }, data.inviteCode)),
      h("div", { class: "row" }, btn([icon("copy"), "کپی کد"], () => copy(data.inviteCode)), btn([icon("share"), "کپی لینک دعوت"], () => copy(new URL("./#join=" + data.inviteCode, location.href).href)))) : null;
    let editor = null;
    if (data.kind !== "dm" && manager) {
      const [titleRow, title] = field("نام", { maxlength: 40, value: data.title });
      const [aboutRow, text] = field("دربارهٔ گفتگو", { rows: 2, maxlength: 200, dir: "auto" });
      text.value = data.about;
      editor = h("details", null, h("summary", null, "ویرایش نام و توضیح"), titleRow, aboutRow, btn("ذخیره", safe(async () => {
        await call(`/chat/${o.id}/about`, "POST", { title: title.value, about: text.value.trim() });
        close(); await loadList(); show(o.id);
      }), "btn primary"));
    }
    const danger = [];
    if (data.kind === "dm") {
      if (chat.peerId) danger.push(btn(chat.blocked ? "رفع مسدودی" : "مسدودکردن", safe(async () => {
        await call("/chat/block", "POST", { userId: chat.peerId, blocked: !chat.blocked }); close(); await loadList(); toast(chat.blocked ? "رفع مسدودی شد." : "مسدود شد.");
      }), "btn danger"));
    } else danger.push(btn(data.role === "owner" ? "حذف کامل برای همه" : "ترک گفتگو", safe(async () => {
      if (!confirm("مطمئنی؟")) return;
      await call(`/chat/${o.id}/leave`, "POST"); close(); location.hash = ""; await loadList();
    }), "btn danger"));
    const update = safe(async body => { await call(`/chat/${o.id}/settings`, "POST", body); await loadList(); toast("ذخیره شد."); });
    const choose = (label, value, options, key) => h("label", null, label, h("select", { onchange: e => update({ [key]: Number(e.target.value) }) },
      options.map(([v, t]) => h("option", { value: v, selected: v === value }, t))));
    const settings = !isSaved(chat) && (data.kind === "dm" || manager) ? h("details", null, h("summary", null, "تنظیمات گفتگو"),
      choose("حذف خودکار پیام‌های تازه", data.ttl, [[0, "خاموش"], [3600, "بعد از ۱ ساعت"], [86400, "بعد از ۱ روز"], [604800, "بعد از ۱ هفته"]], "ttl"),
      data.kind === "group" ? choose("حالت آهسته", data.slow, [[0, "خاموش"], [10, "۱۰ ثانیه"], [30, "۳۰ ثانیه"], [60, "۱ دقیقه"], [300, "۵ دقیقه"]], "slow") : null,
      data.kind === "group" ? h("label", { class: "check" }, h("input", { type: "checkbox", checked: data.noMedia, onchange: e => update({ noMedia: e.target.checked }) }), "فقط مدیران عکس و فایل بفرستند") : null,
      data.kind !== "dm" ? h("label", null, "تصویر گروه یا کانال", h("input", { type: "file", accept: "image/png,image/jpeg,image/webp", onchange: safe(async e => {
        const file = e.target.files[0]; if (!file) return;
        const small = await shrink(file, 128), reader = new FileReader();
        const url = await new Promise(done => { reader.onload = () => done(reader.result); reader.readAsDataURL(small); });
        await update({ photo: url }); close(); show(o.id);
      }) })) : null,
      data.kind !== "dm" ? btn([icon("refresh"), "ساخت کد دعوت تازه"], safe(async () => {
        if (!confirm("کد و لینک قبلی از کار می‌افتد. ادامه؟")) return;
        await call(`/chat/${o.id}/invite`, "POST", {}); await info(o);
      })) : null) : null;
    sheet(data.title || chatName(chat), D3.el(data.kind === "channel" ? "planet" : data.kind === "group" ? "molecule" : "atom", { cls: "banner" }), about, invite, h("div", { class: "row" }, extra), gallery, settings,
      rows.length && data.kind !== "dm" ? h("h3", null, `اعضا (${fa(rows.length)})`) : null, rows, editor, danger);
  }

  const exportChat = safe(async o => {
    const all = new Map();
    let before = 0;
    for (let page = 0; page < 30; page++) {
      const data = await call(`/chat/${o.id}/sync`, "POST", before ? { before } : {});
      data.messages.forEach(m => all.set(m.id, m));
      if (data.messages.length < 60) break;
      before = data.messages[0].id;
    }
    const lines = [...all.values()].sort((a, b) => a.id - b.id).filter(m => !m.deletedAt)
      .map(m => `[${new Date(m.createdAt).toLocaleString("fa-IR")}] ${m.senderName}: ${summary(m.kind, m.body)}`);
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    h("a", { href: url, download: "tia-chat.txt" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });

  /* ---------- شروع و به‌روزرسانی دوره‌ای ---------- */
  function route() {
    const hash = location.hash.slice(1), join = /^join=([A-Za-z0-9]{4,20})$/.exec(hash);
    close();
    if (join) {
      history.replaceState(null, "", location.pathname);
      show("");
      /* لینک دعوت بدون تأیید کاربر عضو نمی‌کند */
      return void sheet("دعوت به گفتگو", h("p", null, "با کد ", h("code", { dir: "ltr" }, join[1]), " عضو می‌شوی. فقط دعوت کسی را بپذیر که می‌شناسی."),
        btn("عضو می‌شوم", () => enter("/chat/join", { code: join[1] }), "btn primary"));
    }
    show(hash);
  }
  async function init() {
    $("new").append(icon("plus")); $("look").append(icon("palette")); $("home").append(icon("back"));
    if (!(await window.TiaAccountBoot)) { room.replaceChildren(h("p", { class: "empty" }, "حساب کاربری هنوز راه‌اندازی نشده است.")); app.classList.add("open"); return; }
    A = window.TiaAccount;
    if (!(await A.record())) return location.assign("../login/");
    await loadList();
    addEventListener("hashchange", route);
    route();
    $("filter").addEventListener("input", renderList);
    $("new").addEventListener("click", newChat);
    $("look").addEventListener("click", appearance);
    loadStories().catch(() => {});

    for (const type of ["pointerdown", "keydown", "pointermove"]) addEventListener(type, () => { lastActive = Date.now(); }, { passive: true });
    let ticks = 0, busy = false, listAt = Date.now(), storiesAt = Date.now();
    /* سهمیهٔ رایگان محدود است: گفتگوی داغ هر ۴ ثانیه، و هرچه آرام‌تر شود فاصله بیشتر (تا یک دقیقه).
       در برگهٔ پنهان فقط اگر اعلان روشن باشد (هر دقیقه). */
    setInterval(async () => {
      ticks++;
      if (busy) return;
      const hidden = document.hidden, quiet = Date.now() - Math.max(lastActive, lastNews);
      if (hidden && !(window.Notification && Notification.permission === "granted" && ticks % 15 === 0)) return;
      if (!hidden && ticks % (quiet < 30000 ? 1 : quiet < 120000 ? 2 : quiet < 600000 ? 5 : 15)) return;
      busy = true;
      try {
        if (hidden) await loadList();
        else {
          if (open) await refresh(open);
          if (Date.now() - listAt >= 20000) { listAt = Date.now(); await loadList(); }
          if (Date.now() - storiesAt >= 120000) { storiesAt = Date.now(); await loadStories(); }
        }
      } catch (e) { if (e.status === 401) location.assign("../login/"); }
      finally { busy = false; }
    }, 4000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && open) refresh(open).catch(() => {}); });
  }
  init().catch(e => { console.warn(e); room.replaceChildren(h("div", { class: "empty" }, h("p", null, errorText(e)), btn("تلاش دوباره", () => location.reload()))); });
})();
