/* گفتگوها: خصوصی، گروه، کانال، عکس و فایل و ویس، استوری. همهٔ متن سرور با textContent نمایش داده می‌شود. */
(() => {
  "use strict";
  try { if (localStorage.getItem("tia_theme") === "light") document.documentElement.classList.add("light"); } catch (_) { }
  const $ = id => document.getElementById(id);
  const app = $("app"), room = $("room"), list = $("chats"), layer = $("layer");
  const EMOJI = ["❤️", "👍", "😂", "🔥", "⭐", "😮", "😢", "👏"];
  const MAX_FILE = 2000000;

  const h = (tag, attrs, ...children) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...children.flat().filter(c => c != null && c !== false));
    return n;
  };
  const btn = (label, onclick, cls = "btn", attrs = {}) => h("button", { type: "button", class: cls, onclick, ...attrs }, label);
  const time = t => new Date(t).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  const day = t => new Date(t).toLocaleDateString("fa-IR", { month: "long", day: "numeric" });
  const newId = () => crypto.randomUUID().replace(/-/g, "");
  const KINDS = { image: "عکس", voice: "پیام صوتی", file: "فایل" };

  const MESSAGES = {
    network: "ارتباط با سرور برقرار نشد.", user_not_found: "کاربری با این نام پیدا نشد.", self_chat: "این نام کاربری خودت است.",
    blocked: "امکان ارسال پیام بین شما بسته است.", read_only: "فقط مدیران کانال پست می‌گذارند.", bad_code: "کد دعوت درست نیست.",
    banned: "از این گفتگو حذف شده‌ای.", group_full: "ظرفیت گفتگو پر است.", file_too_large: "حجم فایل بیشتر از ۲ مگابایت است.",
    quota_exceeded: "سهمیهٔ فایل تو (۲۰ مگابایت) پر شده؛ چند پیام فایل‌دار قدیمی را حذف کن.", invalid_file: "این فایل پذیرفته نشد.",
    invalid_title: "یک نام بنویس.", invalid_username: "نام کاربری درست نیست.", not_found: "در دسترس نیست.", forbidden: "اجازهٔ این کار را نداری."
  };
  const errorText = e => e && e.code === "rate_limited" ? "تندتر از حد مجاز بود؛ کمی صبر کن." : (e && MESSAGES[e.code]) || "انجام نشد. دوباره تلاش کن.";
  let toastTimer;
  const toast = text => { $("toast").textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $("toast").textContent = ""; }, 4000); };

  let A, me, chats = [], stories = [], open = null, lastActive = Date.now();
  const call = (path, method = "GET", body) => A.call(path, { method, body });
  const safe = work => async (...args) => {
    try { return await work(...args); }
    catch (e) {
      if (e.status === 401) return location.assign("login.html");
      toast(errorText(e));
    }
  };

  /* ---------- لایه‌ها ---------- */
  const close = () => { clearInterval(viewerTimer); layer.replaceChildren(); };
  let viewerTimer;
  function sheet(title, ...body) {
    const box = h("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": title || "گزینه‌ها" }, title && h("h2", null, title), ...body);
    layer.replaceChildren(h("div", { class: "scrim", onclick: e => { if (e.target === e.currentTarget) close(); } }, box));
    const first = box.querySelector("input,button");
    if (first) first.focus();
    return box;
  }
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  /* ---------- فایل‌ها ---------- */
  const blobs = new Map();
  function fileUrl(id, size, mime) {
    if (!blobs.has(id)) {
      const work = (async () => {
        const parts = [];
        for (let n = 0; n * 200000 < size; n++) parts.push(await A.call(`/files/${id}/chunks/${n}`));
        /* فقط عکس و صدا نوع خود را نگه می‌دارند؛ بقیه فقط دانلود می‌شوند */
        const type = /^(image\/(png|jpeg|webp|gif)|audio\/[\w.+-]+)/.test(mime) ? mime : "application/octet-stream";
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
  async function shrink(file, max = 1280) {
    if (file.type === "image/gif" || !file.type.startsWith("image/")) return file;
    const bitmap = await createImageBitmap(file), k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = h("canvas", { width: Math.round(bitmap.width * k), height: Math.round(bitmap.height * k) });
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const make = type => new Promise(r => canvas.toBlob(r, type, 0.82));
    let out = await make("image/webp");
    if (!out || out.type !== "image/webp") out = await make("image/jpeg");
    return out;
  }

  /* ---------- فهرست گفتگوها و استوری ---------- */
  const chatName = c => c.kind === "dm" ? c.peerName || "حساب حذف‌شده" : c.title;
  const avatar = (name, src) => src ? h("img", { class: "avatar", src, alt: "" }) : h("span", { class: "avatar", "aria-hidden": "true" }, [...(name || "؟")][0]);
  const preview = c => !c.lastId ? "هنوز پیامی نیست" : c.lastDeleted ? "پیام حذف‌شده" : c.lastBody || KINDS[c.lastKind] || "";

  function renderList() {
    const q = $("filter").value.trim();
    const shown = chats.filter(c => !q || chatName(c).includes(q));
    list.replaceChildren(
      h("li", null, h("a", { class: "chat", href: "../ai-chat/" }, h("span", { class: "avatar", "aria-hidden": "true" }, "✦"), h("span", { class: "mid" }, h("b", null, "دستیار تیا"), h("small", null, "هوش مصنوعی آزمایشگاه")))),
      ...shown.map(c => h("li", null, h("button", { type: "button", class: "chat" + (open && open.id === c.id ? " on" : ""), onclick: () => { location.hash = c.id; } },
        avatar(chatName(c), c.peerAvatar),
        h("span", { class: "mid" }, h("b", null, (c.kind === "channel" ? "📢 " : c.kind === "group" ? "👥 " : "") + chatName(c)), h("small", null, preview(c))),
        h("span", { class: "meta" }, c.lastId ? time(c.lastAt) : "", c.unread ? h("span", { class: "badge" }, c.unread.toLocaleString("fa-IR")) : null)))));
  }
  async function loadList() {
    const data = await call("/chat/list");
    me = data.me; chats = data.chats; renderList();
    if (open) {
      const fresh = chats.find(c => c.id === open.id);
      if (!fresh) { location.hash = ""; toast("این گفتگو دیگر در دسترس نیست."); }
    }
  }

  function renderStories() {
    const groups = new Map();
    for (const s of stories) (groups.get(s.userId) || groups.set(s.userId, []).get(s.userId)).push(s);
    const mine = groups.get(me) || [];
    groups.delete(me);
    const circle = (name, src, seen, onclick, label) => h("button", { type: "button", class: "story", onclick }, h("span", { class: "ring" + (seen ? " seen" : "") }, avatar(name, src)), h("span", null, label));
    $("stories").replaceChildren(
      circle("+", null, true, addStory, "داستان تازه"),
      ...(mine.length ? [circle(mine[0].name, mine[0].avatar, false, () => viewStories(mine), "داستان شما")] : []),
      ...[...groups.values()].map(g => circle(g[0].name, g[0].avatar, g.every(s => s.seen), () => viewStories(g), g[0].name)));
  }
  const loadStories = async () => { stories = (await call("/stories")).items; renderStories(); };

  function addStory() {
    const picture = h("input", { type: "file", accept: "image/png,image/jpeg,image/webp" });
    const caption = h("input", { maxlength: 300 });
    const publish = btn("انتشار", safe(async () => {
      publish.disabled = true;
      try {
        let fileId;
        if (picture.files[0]) fileId = await upload(await shrink(picture.files[0], 1080), "story", null, p => { publish.textContent = Math.round(p * 100).toLocaleString("fa-IR") + "٪"; }, () => false);
        if (!fileId && !caption.value.trim()) return toast("عکس یا متن بگذار.");
        await call("/stories", "POST", { fileId, text: caption.value.trim() || undefined });
        close(); toast("منتشر شد؛ ۲۴ ساعت دیده می‌شود."); await loadStories();
      } finally { publish.disabled = false; publish.textContent = "انتشار"; }
    }), "btn primary");
    sheet("داستان تازه", h("label", null, "عکس", picture), h("label", null, "متن", caption),
      h("small", null, "فقط کسانی می‌بینند که در گفتگوی خصوصی برایشان پیام فرستاده‌ای."), publish);
  }

  function viewStories(items) {
    let i = 0;
    const next = () => { if (++i >= items.length) { close(); loadStories().catch(() => {}); } else paint(); };
    const paint = () => {
      clearInterval(viewerTimer);
      const s = items[i], bar = h("progress", { max: 100, value: 0 }), body = h("div", { class: "body" });
      let t = 0;
      if (s.fileId) {
        const img = h("img", { alt: "عکس استوری" });
        body.append(img);
        fileUrl(s.fileId, s.fileSize, s.fileMime).then(u => { img.src = u; }, () => { body.prepend(h("p", null, "عکس دریافت نشد.")); });
      }
      if (s.body) body.append(h("div", null, s.body));
      layer.replaceChildren(h("div", { class: "viewer", role: "dialog", "aria-label": "استوری" }, bar,
        h("div", null, `${s.name} · ${time(s.createdAt)}` + (s.views != null ? ` · ${s.views.toLocaleString("fa-IR")} بازدید` : "")), body,
        h("div", null, btn("بعدی", next), btn("بستن", () => { close(); loadStories().catch(() => {}); }),
          s.userId === me && btn("حذف", safe(async () => { await call("/stories/" + s.id, "DELETE"); close(); await loadStories(); })))));
      viewerTimer = setInterval(() => { bar.value = ++t; if (t >= 100) next(); }, 60);
      if (s.userId !== me) call(`/stories/${s.id}/view`, "POST").catch(() => {});
    };
    paint();
  }

  /* ---------- گفتگوی تازه ---------- */
  function newChat() {
    const input = (label, attrs) => { const i = h("input", attrs); return [h("label", null, label, i), i]; };
    const [userRow, user] = input("نام کاربری طرف مقابل", { dir: "ltr", maxlength: 24, autocapitalize: "none" });
    const [titleRow, title] = input("نام گروه یا کانال", { maxlength: 40 });
    const [codeRow, code] = input("کد دعوت", { dir: "ltr", maxlength: 20 });
    const go = safe(async (path, body) => { const data = await call(path, "POST", body); close(); await loadList(); location.hash = data.chatId; });
    sheet("گفتگوی تازه",
      userRow, btn("شروع گفتگوی خصوصی", () => go("/chat/dm", { username: user.value.trim().toLowerCase() }), "btn primary"),
      titleRow, h("div", { class: "row" }, btn("ساخت گروه", () => go("/chat/groups", { kind: "group", title: title.value })), btn("ساخت کانال", () => go("/chat/groups", { kind: "channel", title: title.value }))),
      codeRow, btn("پیوستن با کد", () => go("/chat/join", { code: code.value })));
  }

  /* ---------- یک گفتگو ---------- */
  function show(id) {
    stopRecording(true);
    const chat = chats.find(c => c.id === id);
    open = null;
    app.classList.toggle("open", !!chat);
    if (!chat) {
      room.replaceChildren(h("p", { class: "empty" }, "یک گفتگو را انتخاب کن یا گفتگوی تازه بساز.", h("br"), h("small", null, "توجه: پیام‌ها رمزنگاری سرتاسری ندارند؛ رمز و اطلاعات حساس نفرست.")));
      renderList();
      return;
    }
    const o = open = { id, chat, items: new Map(), rev: 0, peerRead: 0, reply: null, edit: null, loaded: false, more: false };
    o.log = h("div", { class: "log", role: "log" });
    o.context = h("div", { class: "context", hidden: true });
    o.uploadBox = h("div");
    o.subtitle = h("small", null, chat.kind === "dm" ? "گفتگوی خصوصی" : chat.kind === "group" ? "گروه" : "کانال");
    const head = h("header", { class: "room-head" },
      btn("→", () => { location.hash = ""; }, "icon back", { "aria-label": "بازگشت" }),
      avatar(chatName(chat), chat.peerAvatar),
      h("button", { type: "button", class: "title", onclick: safe(() => info(o)) }, h("b", null, chatName(chat)), o.subtitle),
      btn("⋮", safe(() => info(o)), "icon", { "aria-label": "اطلاعات گفتگو" }));
    room.replaceChildren(head, o.log, composer(o));
    renderList();
    refresh(o).catch(e => toast(errorText(e)));
  }

  function composer(o) {
    if (o.chat.kind === "channel" && o.chat.role === "member") return h("div", { class: "readonly" }, "فقط مدیران کانال پست می‌گذارند.");
    const box = o.input = h("textarea", { rows: 1, maxlength: 4000, placeholder: "پیام بنویسید", "aria-label": "متن پیام", dir: "auto" });
    const send = o.sendButton = btn("🎤", () => box.value.trim() ? sendText(o) : toggleRecording(o), "send", { "aria-label": "ضبط پیام صوتی" });
    const paint = () => {
      const has = !!box.value.trim(), recording = !!recorder;
      send.textContent = recording ? "■" : has ? "➤" : "🎤";
      send.setAttribute("aria-label", recording ? "پایان ضبط و ارسال" : has ? "ارسال" : "ضبط پیام صوتی");
      send.classList.toggle("rec", recording);
    };
    o.paint = paint;
    box.addEventListener("input", () => { paint(); box.style.height = "auto"; box.style.height = box.scrollHeight + "px"; });
    box.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer:fine)").matches) { e.preventDefault(); if (box.value.trim()) sendText(o); } });
    const pick = (accept, image) => {
      const input = h("input", { type: "file", accept });
      input.addEventListener("change", () => input.files[0] && sendFile(o, input.files[0], image));
      input.click();
    };
    const attach = () => sheet("ارسال", btn("🖼 عکس", () => { close(); pick("image/*", true); }), btn("📎 فایل (تا ۲ مگابایت)", () => { close(); pick("", false); }));
    const emoji = () => sheet("شکلک", h("div", { class: "row" }, ["😀", "😂", "😍", "🤔", "😎", "😢", "👍", "👏", "🙏", "🔥", "❤️", "⭐", "🎉", "🚀", "🧪", "🔬"].map(e => btn(e, () => { box.value += e; paint(); close(); box.focus(); }))));
    return h("div", { class: "composer" }, o.uploadBox, o.context,
      h("div", { class: "bar" }, btn("☺", emoji, "icon", { "aria-label": "شکلک" }), box, btn("📎", attach, "icon", { "aria-label": "پیوست" }), send));
  }

  function setContext(o, label, text) {
    o.context.hidden = !label;
    if (label) o.context.replaceChildren(h("span", null, `${label}: ${text}`), btn("✕", () => clearContext(o), "icon", { "aria-label": "لغو" }));
  }
  function clearContext(o) {
    if (o.edit) { o.input.value = ""; o.paint(); }
    o.reply = o.edit = null;
    setContext(o);
  }

  const sendText = safe(async o => {
    const text = o.input.value.trim();
    if (!text || o.sending) return;
    o.sending = true;
    try {
      if (o.edit) await call("/chat/messages/" + o.edit, "PATCH", { text });
      else {
        /* شناسهٔ ثابت: اگر اینترنت وسط ارسال قطع شد، ارسال دوباره پیام تکراری نمی‌سازد */
        if (!o.pending || o.pending.text !== text) o.pending = { text, id: newId() };
        await call(`/chat/${o.id}/messages`, "POST", { clientId: o.pending.id, text, replyTo: o.reply });
      }
      o.pending = null; o.input.value = ""; o.input.style.height = "auto";
      o.reply = o.edit = null; setContext(o); o.paint();
      await refresh(o, true);
    } finally { o.sending = false; }
  });

  const sendFile = safe(async (o, file, asImage) => {
    let cancelled = false;
    const bar = h("progress", { max: 100, value: 0, "aria-label": "درصد ارسال" }), label = h("span", null, "۰٪");
    const box = h("div", { class: "upload" }, bar, label, btn("✕", () => { cancelled = true; box.remove(); }, "icon", { "aria-label": "لغو ارسال" }));
    o.uploadBox.append(box);
    try {
      const blob = asImage ? await shrink(file) : file;
      const fileId = await upload(blob, file.name || "file", o.id, p => { bar.value = p * 100; label.textContent = Math.round(p * 100).toLocaleString("fa-IR") + "٪"; }, () => cancelled);
      if (!fileId) return;
      await call(`/chat/${o.id}/messages`, "POST", { clientId: newId(), fileId, replyTo: o.reply });
      o.reply = null; if (!o.edit) setContext(o);
      await refresh(o, true);
    } finally { box.remove(); }
  });

  let recorder = null, recordTimer;
  function stopRecording(discard) {
    if (!recorder) return;
    if (discard) recorder.discard = true;
    recorder.stop();
  }
  const toggleRecording = safe(async o => {
    if (recorder) return stopRecording(false);
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (_) { return toast("اجازهٔ میکروفون داده نشد."); }
    const mine = recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24000 }), parts = [];
    mine.ondataavailable = e => parts.push(e.data);
    mine.onstop = () => {
      clearTimeout(recordTimer); stream.getTracks().forEach(t => t.stop()); recorder = null; o.paint(); $("toast").textContent = "";
      if (!mine.discard) sendFile(o, new File(parts, "voice", { type: (mine.mimeType || "audio/webm").split(";")[0] }), false);
    };
    mine.start(); o.paint(); toast("در حال ضبط… برای ارسال دوباره بزن (حداکثر ۳ دقیقه).");
    recordTimer = setTimeout(() => stopRecording(false), 180000);
  });

  /* ---------- پیام‌ها ---------- */
  function bubble(o, m) {
    const mine = m.senderId === me;
    const n = h("article", { class: "msg" + (mine ? " mine" : "") + (m.deletedAt ? " gone" : ""), tabindex: 0, "data-id": m.id });
    if (!mine && o.chat.kind === "group") n.append(h("span", { class: "who" }, m.senderName));
    if (m.deletedAt) n.append(h("p", { class: "text" }, "این پیام حذف شد"));
    else {
      if (m.replyTo && m.replyText) n.append(h("span", { class: "quote" }, KINDS[m.replyText] || m.replyText));
      if (m.kind === "image") {
        const img = h("img", { class: "pic", alt: "عکس", onclick: () => { if (img.src) sheet("", h("img", { class: "pic", src: img.src, alt: "عکس" })); } });
        n.append(img);
        fileUrl(m.fileId, m.fileSize, m.fileMime).then(u => { img.src = u; }, () => { img.alt = "عکس دریافت نشد"; });
      } else if (m.kind === "voice" || m.kind === "file") {
        const holder = h("div");
        const load = safe(async () => {
          const url = await fileUrl(m.fileId, m.fileSize, m.fileMime);
          if (m.kind === "voice") { const audio = h("audio", { controls: true, src: url }); holder.replaceChildren(audio); audio.play().catch(() => {}); }
          else h("a", { href: url, download: m.fileName }).click();
        });
        holder.append(h("button", { type: "button", class: "fileb", onclick: load }, h("i", null, m.kind === "voice" ? "▶" : "⬇"),
          h("span", null, m.kind === "voice" ? "پیام صوتی" : m.fileName, h("br"), h("small", null, Math.ceil(m.fileSize / 1000).toLocaleString("fa-IR") + " کیلوبایت"))));
        n.append(holder);
      }
      if (m.body) n.append(h("p", { class: "text" }, m.body));
      if (m.reactions.length) {
        const count = new Map();
        for (const r of m.reactions) count.set(r.e, (count.get(r.e) || 0) + 1);
        n.append(h("div", { class: "reacts" }, [...count].map(([e, c]) => btn(`${e} ${c.toLocaleString("fa-IR")}`, () => react(o, m, e), m.reactions.some(r => r.u === me && r.e === e) ? "me" : ""))));
      }
    }
    const tick = mine && !m.deletedAt ? (o.peerRead >= m.id ? " ✓✓" : " ✓") : "";
    n.append(h("span", { class: "stamp" }, time(m.createdAt) + (m.editedAt && !m.deletedAt ? " · ویرایش‌شده" : "") + tick));
    if (!m.deletedAt) {
      let hold;
      n.addEventListener("contextmenu", e => { e.preventDefault(); menu(o, m); });
      n.addEventListener("keydown", e => { if (e.key === "Enter" && e.target === n) menu(o, m); });
      n.addEventListener("touchstart", () => { hold = setTimeout(() => menu(o, m), 500); }, { passive: true });
      for (const type of ["touchend", "touchmove", "touchcancel"]) n.addEventListener(type, () => clearTimeout(hold), { passive: true });
      n.addEventListener("dblclick", () => react(o, m, "❤️"));
    }
    return n;
  }

  const react = safe(async (o, m, emoji) => {
    const had = m.reactions.some(r => r.u === me && r.e === emoji);
    await call(`/chat/messages/${m.id}/reaction`, "POST", { emoji: had ? null : emoji });
    await refresh(o);
  });

  function menu(o, m) {
    if (layer.firstChild) return;
    const mine = m.senderId === me, manager = o.chat.kind !== "dm" && (o.chat.role === "owner" || o.chat.role === "admin");
    const item = (label, work, cls) => btn(label, () => { close(); work(); }, cls || "");
    const box = sheet("",
      h("div", { class: "emojis" }, EMOJI.map(e => btn(e, () => { close(); react(o, m, e); }, ""))),
      o.input && item("↩ پاسخ", () => { clearContext(o); o.reply = m.id; setContext(o, "پاسخ به " + m.senderName, m.body || KINDS[m.kind]); o.input.focus(); }),
      m.body && item("⧉ کپی متن", () => navigator.clipboard.writeText(m.body).then(() => toast("کپی شد."), () => toast("کپی نشد."))),
      mine && o.input && m.kind === "text" && item("✎ ویرایش", () => { clearContext(o); o.edit = m.id; o.input.value = m.body; o.paint(); setContext(o, "ویرایش", m.body); o.input.focus(); }),
      !mine && item("⚑ گزارش", () => report(m)),
      (mine || manager) && item("🗑 حذف برای همه", safe(async () => { if (confirm("این پیام برای همه حذف شود؟")) { await call("/chat/messages/" + m.id, "DELETE"); await refresh(o); } }), "btn danger"));
    box.classList.add("menu");
  }
  function report(m) {
    const reason = h("input", { maxlength: 300 });
    sheet("گزارش پیام", h("label", null, "دلیل", reason), btn("ارسال گزارش", safe(async () => {
      await call("/chat/report", "POST", { messageId: m.id, reason: reason.value });
      close(); toast("گزارش برای مدیر سایت ثبت شد.");
    }), "btn primary"));
  }

  function render(o, stick) {
    const atEnd = o.log.scrollHeight - o.log.scrollTop - o.log.clientHeight < 80;
    const items = [...o.items.values()].sort((a, b) => a.id - b.id);
    const nodes = [];
    if (o.more) nodes.push(btn("پیام‌های قدیمی‌تر", safe(() => older(o)), "older"));
    let lastDay = "";
    for (const m of items) {
      if (day(m.createdAt) !== lastDay) nodes.push(h("div", { class: "day" }, lastDay = day(m.createdAt)));
      /* حباب‌های بدون تغییر دوباره ساخته نمی‌شوند تا پخش صدا و عکس‌ها قطع نشود */
      const key = m.rev + "|" + (o.peerRead >= m.id);
      if (!m.node || m.key !== key) { m.node = bubble(o, m); m.key = key; }
      nodes.push(m.node);
    }
    if (!items.length) nodes.push(h("p", { class: "empty" }, "هنوز پیامی نیست. سلام کن!"));
    const keep = new Set(nodes);
    [...o.log.children].forEach(c => { if (!keep.has(c)) c.remove(); });
    nodes.forEach((n, i) => { if (o.log.children[i] !== n) o.log.insertBefore(n, o.log.children[i] || null); });
    if (stick || atEnd) o.log.scrollTop = o.log.scrollHeight;
  }

  function refresh(o, stick) {
    /* درخواست‌ها پشت سر هم اجرا می‌شوند تا پاسخ دیرتر روی تازه‌تر ننشیند */
    return o.queue = (o.queue || Promise.resolve()).catch(() => {}).then(async () => {
      if (open !== o) return;
      const data = await call(`/chat/${o.id}/sync`, "POST", { since: o.rev });
      if (open !== o) return;
      const first = !o.loaded, oldest = Math.min(...o.items.keys());
      let changed = first || data.peerRead !== o.peerRead;
      if (first) o.more = data.messages.length === 60;
      o.loaded = true; o.peerRead = data.peerRead;
      for (const m of data.messages) {
        o.rev = Math.max(o.rev, m.rev);
        if (o.more && !first && m.id < oldest) continue;
        o.items.set(m.id, m); changed = true;
      }
      if (changed) render(o, first || stick);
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
    const data = await call(`/chat/${o.id}/info`);
    const rows = data.members.map(u => {
      const controls = [];
      const set = role => safe(async () => { await call(`/chat/${o.id}/members`, "POST", { userId: u.id, role }); close(); await info(o); });
      if (data.kind !== "dm" && u.id !== me && u.role !== "owner" && (data.role === "owner" || (data.role === "admin" && u.role === "member"))) {
        if (data.role === "owner") controls.push(btn(u.role === "admin" ? "عزل" : "مدیر", set(u.role === "admin" ? "member" : "admin")));
        controls.push(btn("حذف", set("banned"), "btn danger"));
      }
      return h("div", { class: "member" }, avatar(u.displayName, u.avatar), h("span", null, u.displayName, h("br"), h("small", null, "@" + u.username + (u.role === "owner" ? " · مالک" : u.role === "admin" ? " · مدیر" : ""))), controls);
    });
    const extra = [];
    if (data.inviteCode) extra.push(h("p", null, "کد دعوت: ", h("code", { dir: "ltr" }, data.inviteCode)), btn("کپی کد", () => navigator.clipboard.writeText(data.inviteCode).then(() => toast("کپی شد."), () => toast("کپی نشد."))));
    if (data.kind === "dm") {
      const chat = chats.find(c => c.id === o.id);
      if (chat && chat.peerId) extra.push(btn(chat.blocked ? "رفع مسدودی" : "مسدودکردن", safe(async () => {
        await call("/chat/block", "POST", { userId: chat.peerId, blocked: !chat.blocked }); close(); await loadList(); toast(chat.blocked ? "رفع مسدودی شد." : "مسدود شد.");
      }), "btn danger"));
    } else extra.push(btn(data.role === "owner" ? "حذف کامل برای همه" : "ترک گفتگو", safe(async () => {
      if (!confirm("مطمئنی؟")) return;
      await call(`/chat/${o.id}/leave`, "POST"); close(); location.hash = ""; await loadList();
    }), "btn danger"));
    sheet(data.title || chatName(o.chat), ...rows, ...extra, h("small", null, "پیام‌ها رمزنگاری سرتاسری ندارند."), btn("بستن", close));
  }

  /* ---------- شروع و به‌روزرسانی دوره‌ای ---------- */
  async function init() {
    if (!(await window.TiaAccountBoot)) { room.replaceChildren(h("p", { class: "empty" }, "حساب کاربری هنوز راه‌اندازی نشده است.")); app.classList.add("open"); return; }
    A = window.TiaAccount;
    if (!(await A.record())) return location.assign("login.html");
    await loadList();
    addEventListener("hashchange", () => { close(); show(location.hash.slice(1)); });
    show(location.hash.slice(1));
    $("filter").addEventListener("input", renderList);
    $("new").addEventListener("click", newChat);
    loadStories().catch(() => {});

    for (const type of ["pointerdown", "keydown", "pointermove"]) addEventListener(type, () => { lastActive = Date.now(); }, { passive: true });
    let ticks = 0, busy = false;
    /* سهمیهٔ رایگان محدود است: فقط وقتی صفحه دیده می‌شود، و وقتی کاربر بی‌کار است کمتر */
    setInterval(async () => {
      if (document.hidden || busy) return;
      const idle = Date.now() - lastActive > 120000;
      ticks++;
      if (idle && ticks % 5) return;
      busy = true;
      try {
        if (open) await refresh(open);
        if (ticks % 5 === 0) await loadList();
        if (ticks % 30 === 0) await loadStories();
      } catch (e) { if (e.status === 401) location.assign("login.html"); }
      finally { busy = false; }
    }, 4000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && open) refresh(open).catch(() => {}); });
  }
  init().catch(e => room.replaceChildren(h("p", { class: "empty" }, errorText(e), h("br"), btn("تلاش دوباره", () => location.reload()))));
})();
