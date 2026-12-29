/* جداسازی دادهٔ کاربران روی یک دستگاه و همگام‌سازی پیشرفت، نشان‌ها و آزمون‌ها.
   هر هویت (مهمان یا یک حساب) «خانهٔ» خودش را دارد؛ دادهٔ دو نفر هیچ‌وقت مخلوط نمی‌شود. */
(() => {
  "use strict";
  const A = window.TiaAccount;
  const OWNER = "tia_acct_owner", SLOT = "tia_acct_slot_", SNAP = "tia_acct_snap_";
  const DEVICE = k => k === "tia_theme" || k === "tia_a11y" || k.startsWith("tia_ph1_") || k.startsWith("tia_acct_");
  const userKeys = () => Object.keys(localStorage).filter(k => /^tia[_-]/.test(k) && !DEVICE(k));
  const parse = (text, fallback) => { try { const v = JSON.parse(text); return v == null ? fallback : v; } catch (_) { return fallback; } };
  const owner = () => localStorage.getItem(OWNER);
  const current = () => Object.fromEntries(userKeys().map(k => [k, localStorage.getItem(k)]));
  const slot = id => parse(localStorage.getItem(SLOT + (id || "guest")), {});

  function toKey(local) {
    const m = /^(\d+)-(\d+)$/.exec(local), lab = m && window.ROUTES.l[+m[1]], mod = lab && window.ROUTES.m[+m[1]][+m[2]];
    return mod ? lab + "/" + mod : null;
  }
  function toLocal(key) {
    const [lab, mod] = key.split("/"), li = window.ROUTES.l.indexOf(lab), mi = li < 0 ? -1 : window.ROUTES.m[li].indexOf(mod);
    return mi < 0 ? null : li + "-" + mi;
  }

  function read(data) {
    const prog = parse(data.tia_prog, {}), favs = parse(data.tia_favs, []), exam = parse(data.tia_exam_v1, {});
    return {
      p: prog && typeof prog.p === "object" && prog.p ? prog.p : {},
      favs: Array.isArray(favs) ? favs.filter(k => typeof k === "string" && toKey(k)) : [],
      hist: Array.isArray(exam.hist) ? exam.hist : []
    };
  }

  function payload(data, snapDone) {
    const now = Date.now(), d = read(data), clamp = t => Math.min(Math.max(Math.floor(Number(t) || now), 0), now);
    const items = [];
    for (const [local, r] of Object.entries(d.p)) {
      const key = toKey(local);
      if (!key || !r) continue;
      const done = r.d ? 1 : 0, changed = snapDone ? done !== (snapDone[local] || 0) : done === 1;
      items.push({ key, seenAt: clamp(r.v || r.l), lastAt: clamp(r.l || r.v), done: changed ? !!done : undefined });
    }
    const quizzes = d.hist.filter(h => h && h.t > 0 && h.n >= 0).slice(-100).map(h => ({
      takenAt: clamp(h.t), kind: String(h.kind).slice(0, 12), total: Math.floor(h.n),
      correct: Math.min(Math.floor(h.ok || 0), Math.floor(h.n)), seconds: Math.min(Math.floor(h.secs || 0), 86400), byCategory: h.by || {}
    }));
    return { items, quizzes, favs: d.favs };
  }

  async function upload(p) {
    if (p.items.length || p.quizzes.length) await A.call("/user/progress", { method: "POST", body: { items: p.items, quizzes: p.quizzes } });
  }
  const addBookmarks = favs => favs.length ? A.call("/user/bookmarks", { method: "POST", body: { keys: favs.map(toKey) } }) : null;

  /* جابه‌جایی خانه‌ها. اول نسخهٔ فعلی ذخیره می‌شود؛ اگر حافظه پر باشد چیزی حذف نمی‌شود. */
  function switchTo(id) {
    if ((owner() || null) === (id || null)) return false;
    localStorage.setItem(SLOT + (owner() || "guest"), JSON.stringify(current()));
    const next = slot(id);
    userKeys().forEach(k => localStorage.removeItem(k));
    for (const [k, v] of Object.entries(next)) localStorage.setItem(k, v);
    localStorage.removeItem(SLOT + (id || "guest"));
    if (id) localStorage.setItem(OWNER, id); else localStorage.removeItem(OWNER);
    try { sessionStorage.removeItem("tia-ai-chat-v1"); } catch (_) { }
    return true;
  }

  const guestData = () => owner() ? slot(null) : current();
  function hasGuestData() {
    const g = guestData(), d = read(g);
    return Object.keys(d.p).length > 0 || d.favs.length > 0 || d.hist.length > 0 ||
      ["tia_hist", "tia_missions_v1", "tia-ai-workspace-v1", "tia_quiz_stats"].some(k => (g[k] || "").length > 2) ||
      Object.keys(g).some(k => k.startsWith("tia_board_") || k.startsWith("tia_in_"));
  }

  /* انتقال با تأیید کاربر: اول بارگذاری روی حساب؛ فقط بعد از موفقیت، دادهٔ مهمان جابه‌جا می‌شود. */
  async function importGuest(userId) {
    const g = guestData(), p = payload(g);
    await upload(p);
    await addBookmarks(p.favs);
    switchTo(userId);
    const rest = slot(null);
    for (const [k, v] of Object.entries(rest)) {
      if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
      if (localStorage.getItem(k) === v || k === "tia_prog" || k === "tia_favs") delete rest[k];
    }
    if (Object.keys(rest).length) localStorage.setItem(SLOT + "guest", JSON.stringify(rest));
    else localStorage.removeItem(SLOT + "guest");
  }

  /* همگام‌سازی سه‌طرفه. canApply: آیا می‌توان دادهٔ دریافتی را نوشت و صفحه را تازه کرد. */
  let running = null;
  function sync(canApply = () => true) {
    if (running) return running;
    running = (async () => {
      const rec = await A.record();
      if (!rec || owner() !== rec.user.id) return false;
      const uid = rec.user.id, snap = parse(localStorage.getItem(SNAP + uid), { done: {}, favs: [] });
      const before = current(), mine = payload(before, snap.done);
      await upload(mine);
      await addBookmarks(mine.favs.filter(k => !snap.favs.includes(k)));
      /* دو خواندن هم‌زمان تا روی اینترنت کند زودتر تمام شود */
      const progress = A.call("/user/progress");
      progress.catch(() => {});
      let marks = (await A.call("/user/bookmarks")).items;
      const removed = marks.filter(m => { const l = toLocal(m.key); return l && snap.favs.includes(l) && !mine.favs.includes(l); });
      for (const m of removed) {
        try { await A.call("/user/bookmarks/" + m.id, { method: "DELETE" }); } catch (e) { if (e.status !== 404) throw e; }
      }
      marks = marks.filter(m => !removed.includes(m));
      const server = await progress;
      if (owner() !== uid) return false;

      const now = current(), d = read(now);
      const p = JSON.parse(JSON.stringify(d.p));
      let progressChanged = false;
      for (const item of server.items) {
        const local = toLocal(item.key);
        if (!local) continue;
        const r = p[local] || {};
        const next = { ...r, v: Math.min(r.v || item.seenAt, item.seenAt), l: Math.max(r.l || 0, item.lastAt) };
        if (item.done) next.d = 1; else if (r.d) next.d = 0;
        if (!p[local] || (!!r.d) !== (!!next.d) || !r.v) progressChanged = true;
        p[local] = next;
      }
      /* نشانی که قبلاً همگام شده و دیگر روی سرور نیست، جای دیگری حذف شده است */
      const onServer = new Set(marks.map(m => toLocal(m.key)));
      const favs = d.favs.filter(k => onServer.has(k) || !snap.favs.includes(k));
      for (const m of marks) { const l = toLocal(m.key); if (l && !favs.includes(l)) favs.push(l); }
      const favsChanged = favs.slice().sort().join() !== d.favs.slice().sort().join();
      const known = new Set(d.hist.map(h => h.t + "|" + h.kind));
      const extra = server.quizzes.filter(q => !known.has(q.takenAt + "|" + q.kind))
        .map(q => ({ t: q.takenAt, kind: q.kind, n: q.total, ok: q.correct, secs: q.seconds, by: q.byCategory }));

      const changed = progressChanged || favsChanged || extra.length > 0;
      const apply = changed && canApply();
      if (apply) {
        const prog = parse(now.tia_prog, { pts: 0, q: {}, rec: 0, badges: [], goal: 0, wk: { id: 0, s: [] } });
        localStorage.setItem("tia_prog", JSON.stringify({ ...prog, p }));
        localStorage.setItem("tia_favs", JSON.stringify(favs));
        if (extra.length) {
          const exam = parse(now.tia_exam_v1, { v: 1, th: {}, box: {} });
          exam.hist = d.hist.concat(extra).sort((a, b) => a.t - b.t).slice(-60);
          localStorage.setItem("tia_exam_v1", JSON.stringify(exam));
        }
      }
      /* نمای مبنا فقط چیزهایی است که واقعاً روی این دستگاه هست */
      const after = read(apply ? current() : before);
      localStorage.setItem(SNAP + uid, JSON.stringify({
        done: Object.fromEntries(Object.entries(after.p).map(([k, r]) => [k, r && r.d ? 1 : 0])),
        favs: after.favs
      }));
      return apply;
    })().finally(() => { running = null; });
    return running;
  }

  /* خروج: دادهٔ حساب کنار گذاشته می‌شود و دستگاه به حالت مهمان برمی‌گردد. */
  async function signOut({ everywhere = false, wipe = false } = {}) {
    const rec = await A.record();
    if (rec && owner() === rec.user.id) {
      try { await sync(() => false); }
      catch (e) { if (wipe) throw e; }
    }
    await A.logout(everywhere);
    const uid = rec ? rec.user.id : owner();
    switchTo(null);
    if (wipe && uid) { localStorage.removeItem(SLOT + uid); localStorage.removeItem(SNAP + uid); }
  }

  /* اگر هویت دستگاه در برگهٔ دیگری عوض شد (یا با دکمهٔ «بازگشت» به صفحهٔ قدیمی برگشتیم)،
     صفحه باید تازه شود تا دادهٔ داخل حافظه‌اش در خانهٔ کاربر دیگر نوشته نشود. */
  const loadedAs = owner();
  addEventListener("storage", e => { if (e.key === OWNER && document.querySelector("header.top")) location.reload(); });
  addEventListener("pageshow", e => { if (e.persisted && owner() !== loadedAs) location.reload(); });

  A.data = { switchTo, sync, signOut, importGuest, hasGuestData, owner, toKey, toLocal };
})();
