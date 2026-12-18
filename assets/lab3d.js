/* تجربهٔ سه‌بعدی تیا
   ۱) منظومهٔ آزمایشگاه‌ها در قهرمان صفحهٔ اصلی: ده آزمایشگاه به‌صورت اجرام سه‌بعدی روی مدارها می‌چرخند؛
      با ماوس یا انگشت بچرخان، روی هر جرم برو تا نامش را ببینی و با کلیک وارد همان آزمایشگاه شو.
   ۲) آیکون سه‌بعدی روی کارت هر آزمایشگاه (یک بار رندر و ذخیره می‌شود).
   ۳) عمق و تیلت سه‌بعدی کارت‌ها با حرکت اشاره‌گر.
   بدون درخشش، گرادیان یا شیشه‌ای؛ رنگ‌ها همان رنگ آزمایشگاه‌ها. اگر WebGL نبود، تصویر قبلی صفحه می‌ماند. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  var TONES = ["#a58cff", "#58d5e8", "#f0bb72", "#5bd5a3", "#69b8ff", "#f28fae", "#62c99e", "#c49aff", "#8be26e", "#5fd6b0"];
  var NAMES = ["ریاضیات", "هوش مصنوعی", "فیزیک", "فناوری", "فضا", "علم داده", "زمین", "دانشنامه", "زیست‌شناسی", "شیمی"];
  var BRAND = 0x7b5cff, INK = 0x0b0b14;

  function need3d() {
    if (window.THREE) return true;
    try { if (window.TIA_need3d) window.TIA_need3d(); } catch (e) {}
    return !!window.THREE;
  }

  /* ---------- ساخت جرم هر آزمایشگاه ---------- */
  function mat(T, hex, rough) {
    return new T.MeshStandardMaterial({ color: hex, roughness: rough == null ? 0.5 : rough, metalness: 0.08, flatShading: true });
  }
  function edged(T, mesh, op) {
    var l = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, 28), new T.LineBasicMaterial({ color: INK, transparent: true, opacity: op == null ? 0.38 : op }));
    mesh.add(l); return mesh;
  }
  function shade(T, hex, dl) { var c = new T.Color(hex); c.offsetHSL(0, 0, dl); return c; }
  function bond(T, a, b, m, r) {
    var d = new T.Vector3().subVectors(b, a), len = d.length();
    var c = new T.Mesh(new T.CylinderGeometry(r, r, len, 8), m);
    c.position.copy(a).add(b).multiplyScalar(0.5);
    c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return c;
  }

  function makeBody(T, i) {
    var tone = TONES[i % 10], g = new T.Group(), m = mat(T, tone), m2 = mat(T, shade(T, tone, 0.14), 0.4), k;
    if (i === 0) { g.add(edged(T, new T.Mesh(new T.TorusKnotGeometry(0.5, 0.17, 110, 12, 2, 3), m), 0.25)); }
    else if (i === 1) { g.add(edged(T, new T.Mesh(new T.IcosahedronGeometry(0.72, 1), m))); k = new T.Mesh(new T.IcosahedronGeometry(0.3, 0), m2); g.add(k); }
    else if (i === 2) {
      g.add(new T.Mesh(new T.SphereGeometry(0.27, 20, 14), m2));
      for (k = 0; k < 3; k++) { var r = new T.Mesh(new T.TorusGeometry(0.74, 0.035, 8, 64), m); r.rotation.set(k * 1.047, k * 0.6, 0); g.add(r); }
    }
    else if (i === 3) {
      g.add(edged(T, new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.26), m)));
      g.add(edged(T, new T.Mesh(new T.BoxGeometry(0.52, 0.52, 0.46), m2)));
      for (k = -1; k <= 1; k += 2) { var p = new T.Mesh(new T.BoxGeometry(1.3, 0.09, 0.09), m2); p.position.set(0, k * 0.25, 0); g.add(p); }
    }
    else if (i === 4) {
      g.add(edged(T, new T.Mesh(new T.SphereGeometry(0.5, 22, 16), m), 0.15));
      var ring = new T.Mesh(new T.TorusGeometry(0.86, 0.07, 6, 72), m2); ring.scale.z = 0.25; ring.rotation.x = 1.25; ring.rotation.y = 0.3; g.add(ring);
    }
    else if (i === 5) {
      var hs = [0.4, 0.85, 0.62, 1.05];
      for (k = 0; k < 4; k++) { var b = edged(T, new T.Mesh(new T.BoxGeometry(0.28, hs[k], 0.28), k % 2 ? m : m2)); b.position.set((k - 1.5) * 0.36, hs[k] / 2 - 0.5, 0); g.add(b); }
    }
    else if (i === 6) {
      g.add(edged(T, new T.Mesh(new T.IcosahedronGeometry(0.7, 2), m), 0.12));
      var cap = new T.Mesh(new T.IcosahedronGeometry(0.715, 1), mat(T, shade(T, tone, -0.22), 0.7)); cap.scale.set(1, 0.55, 1); cap.rotation.z = 0.5; g.add(cap);
    }
    else if (i === 7) { g.add(edged(T, new T.Mesh(new T.DodecahedronGeometry(0.74, 0), m))); }
    else if (i === 8) {
      var N = 12, A = [], B = [];
      for (k = 0; k < N; k++) {
        var t = k / (N - 1), y = (t - 0.5) * 1.6, a = t * Math.PI * 3.2;
        var pa = new T.Vector3(Math.cos(a) * 0.38, y, Math.sin(a) * 0.38), pb = new T.Vector3(-Math.cos(a) * 0.38, y, -Math.sin(a) * 0.38);
        var s1 = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), m), s2 = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), m2);
        s1.position.copy(pa); s2.position.copy(pb); g.add(s1, s2); g.add(bond(T, pa, pb, mat(T, 0x9aa3c7, 0.6), 0.022));
      }
    }
    else {
      var c0 = new T.Vector3(0, 0, 0); g.add(new T.Mesh(new T.SphereGeometry(0.28, 18, 12), m2));
      for (k = 0; k < 3; k++) {
        var an = k * 2.094 + 0.4, pp = new T.Vector3(Math.cos(an) * 0.8, Math.sin(an) * 0.8, k === 1 ? 0.25 : -0.15);
        var at = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), m); at.position.copy(pp); g.add(at); g.add(bond(T, c0, pp, mat(T, 0x9aa3c7, 0.6), 0.04));
      }
    }
    g.userData.lab = i;
    return g;
  }

  function addLights(T, scene) {
    scene.add(new T.HemisphereLight(0xd6dcff, 0x1a1830, 0.95));
    var d = new T.DirectionalLight(0xffffff, 0.95); d.position.set(5, 8, 6); scene.add(d);
    var r = new T.DirectionalLight(0x8f80ff, 0.35); r.position.set(-6, -2, -4); scene.add(r);
  }

  /* ---------- ۱) منظومهٔ صفحهٔ اصلی ---------- */
  function mountOrrery() {
    var home = document.getElementById("view-home");
    var stage = home && home.classList.contains("active") && home.querySelector(".hero-stage");
    if (!stage || stage.dataset.h3d) return;
    stage.dataset.h3d = "1";
    var conn = navigator.connection || {};
    if (conn.saveData === true) return;
    if (!need3d()) return;
    var T = window.THREE, narrow = matchMedia("(max-width: 760px)").matches;
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
    catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);

    var wrap = document.createElement("div");
    wrap.className = "h3d";
    var cv = renderer.domElement;
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", "مدل سه‌بعدی ده آزمایشگاه تیا که دور هسته می‌چرخند. برای رفتن به هر آزمایشگاه روی آن بزنید.");
    cv.tabIndex = -1;
    var tip = document.createElement("div"); tip.className = "h3d-tip"; tip.hidden = true;
    var hint = document.createElement("div"); hint.className = "h3d-hint"; hint.textContent = finePointer ? "بکش تا بچرخد؛ روی هر آزمایشگاه بزن" : "بکش تا بچرخد؛ روی هر آزمایشگاه بزن";
    wrap.appendChild(cv); wrap.appendChild(tip); wrap.appendChild(hint);
    stage.appendChild(wrap); stage.classList.add("h3d-on");

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, 0.1, 100);
    addLights(T, scene);
    var root = new T.Group(); scene.add(root);

    /* هسته */
    var core = edged(T, new T.Mesh(new T.IcosahedronGeometry(0.62, 1), mat(T, BRAND, 0.35)), 0.4);
    var core2 = new T.Mesh(new T.IcosahedronGeometry(0.95, 1), new T.MeshBasicMaterial({ color: 0xc8b4ff, wireframe: true, transparent: true, opacity: 0.22 }));
    root.add(core, core2);

    /* مدارها */
    var plan = [
      { r: 1.9, n: [0, 5, 8], tilt: [0.28, 0, 0.1], sp: 0.34 },
      { r: 2.8, n: [2, 6, 9, 3], tilt: [-0.22, 0, -0.18], sp: -0.22 },
      { r: 3.7, n: [1, 4, 7], tilt: [0.12, 0, 0.26], sp: 0.15 }
    ];
    var bodies = [];
    plan.forEach(function (o) {
      var pivot = new T.Group(); pivot.rotation.set(o.tilt[0], o.tilt[1], o.tilt[2]); root.add(pivot);
      var pts = []; for (var a = 0; a <= 96; a++) pts.push(new T.Vector3(Math.cos(a / 96 * 6.2832) * o.r, 0, Math.sin(a / 96 * 6.2832) * o.r));
      pivot.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x5a5f8f, transparent: true, opacity: 0.55 })));
      var spin = new T.Group(); pivot.add(spin);
      o.n.forEach(function (lab, j) {
        var holder = new T.Group(), b = makeBody(T, lab), ang = (j / o.n.length) * 6.2832 + lab;
        holder.position.set(Math.cos(ang) * o.r, 0, Math.sin(ang) * o.r);
        b.scale.setScalar(0.62); holder.add(b); spin.add(holder);
        bodies.push({ lab: lab, holder: holder, body: b, spin: spin, k: 0, ry: 0.4 + lab * 0.07 });
      });
      o.spin = spin;
    });

    var raycaster = new T.Raycaster(), ptr = new T.Vector2(9, 9), hovered = -1;
    var yaw = -0.5, pitch = 0.42, vYaw = 0, drag = null, moved = 0, tx = 0, ty = 0, w = 0, h = 0, running = false, inView = true, lastT = 0, needRender = true;

    function size() {
      var r = wrap.getBoundingClientRect(); w = Math.max(240, Math.round(r.width)); h = Math.max(240, Math.round(r.height));
      renderer.setSize(w, h, false); cam.aspect = w / h;
      var dist = Math.max(10.5, 4.6 / (0.344 * cam.aspect)); cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); needRender = true;
    }

    function pick(ev) {
      var r = cv.getBoundingClientRect();
      ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ptr, cam);
      var meshes = bodies.map(function (b) { return b.body; });
      var hit = raycaster.intersectObjects(meshes, true)[0], lab = -1;
      if (hit) { var o = hit.object; while (o && o.userData.lab == null) o = o.parent; if (o) lab = o.userData.lab; }
      return lab;
    }
    function showTip(lab, ev) {
      if (lab < 0) { tip.hidden = true; return; }
      var r = wrap.getBoundingClientRect();
      tip.textContent = NAMES[lab]; tip.style.setProperty("--tone", TONES[lab]);
      tip.style.left = Math.min(r.width - 10, Math.max(10, ev.clientX - r.left)) + "px"; tip.style.top = Math.max(18, ev.clientY - r.top - 18) + "px"; tip.hidden = false;
    }

    cv.addEventListener("pointermove", function (ev) {
      if (drag) {
        var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy);
        yaw += dx * 0.008; pitch = Math.max(-0.2, Math.min(0.9, pitch + dy * 0.005)); vYaw = dx * 0.008; drag.x = ev.clientX; drag.y = ev.clientY;
        tip.hidden = true; needRender = true; return;
      }
      var r = cv.getBoundingClientRect(); tx = ((ev.clientX - r.left) / r.width - 0.5); ty = ((ev.clientY - r.top) / r.height - 0.5);
      if (ev.pointerType === "mouse") { var lab = pick(ev); if (lab !== hovered) { hovered = lab; cv.style.cursor = lab >= 0 ? "pointer" : "grab"; } showTip(lab, ev); }
      needRender = true;
    });
    cv.addEventListener("pointerdown", function (ev) {
      drag = { x: ev.clientX, y: ev.clientY }; moved = 0; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} cv.style.cursor = "grabbing"; hint.classList.add("gone");
    });
    function end(ev) {
      if (!drag) return; var tapped = moved < 6; drag = null; cv.style.cursor = hovered >= 0 ? "pointer" : "grab";
      if (tapped) { var lab = pick(ev); if (lab >= 0 && typeof window.openLab === "function") window.openLab(lab); }
    }
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", function () { drag = null; });
    cv.addEventListener("pointerleave", function () { if (!drag) { hovered = -1; tip.hidden = true; tx = ty = 0; } });
    cv.style.cursor = "grab"; cv.style.touchAction = "pan-y";

    function frame(t) {
      var dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
      if (!reduce) {
        plan.forEach(function (o) { o.spin.rotation.y += o.sp * dt; });
        if (!drag) { yaw += vYaw + 0.0016; vYaw *= 0.94; }
        core.rotation.y += dt * 0.35; core.rotation.x += dt * 0.12; core2.rotation.y -= dt * 0.1;
      }
      bodies.forEach(function (b) {
        if (!reduce) b.body.rotation.y += b.ry * dt;
        var target = b.lab === hovered ? 0.82 : 0.62; b.k += (target - (b.k || 0.62)) * 0.18; if (!b.k) b.k = 0.62;
        b.body.scale.setScalar(b.k);
      });
      root.rotation.y += (yaw - root.rotation.y) * 0.1; root.rotation.x += (pitch - root.rotation.x) * 0.1;
      cam.position.x += (tx * 1.6 - cam.position.x) * 0.06; cam.position.y += (-ty * 1.1 - cam.position.y) * 0.06; cam.lookAt(0, 0, 0);
      renderer.render(scene, cam); needRender = false;
    }
    function loop(t) { running = true; if (!inView || document.hidden || !homeActive()) { running = false; return; } frame(t); if (!reduce || needRender || drag || hovered >= 0) requestAnimationFrame(loop); else running = false; }
    function kick() { if (!running) requestAnimationFrame(loop); }
    function homeActive() { var v = document.getElementById("view-home"); return !v || v.classList.contains("active"); }

    size();
    if ("ResizeObserver" in window) new ResizeObserver(function () { size(); kick(); }).observe(wrap); else addEventListener("resize", function () { size(); kick(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) kick(); }, { threshold: 0.05 }).observe(wrap);
    document.addEventListener("visibilitychange", kick);
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-view],.nav")) setTimeout(kick, 120); });
    ["pointermove", "pointerdown"].forEach(function (n) { cv.addEventListener(n, kick, { passive: true }); });
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); wrap.remove(); stage.classList.remove("h3d-on"); });
    window.__tiaOrrery = { renderer: renderer, scene: scene, cam: cam, bodies: bodies, kick: kick, pick: pick, wrap: wrap };
    kick();
  }

  /* ---------- ۲) آیکون سه‌بعدی کارت آزمایشگاه‌ها ---------- */
  var thumbs = null;
  function buildThumbs() {
    if (thumbs || !window.THREE) return thumbs;
    var T = window.THREE, S = 176, r;
    try { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return null; }
    r.setSize(S, S, false); r.setPixelRatio(1); r.setClearColor(0x000000, 0);
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 50); addLights(T, sc); cam.position.set(0, 0.6, 5.6); cam.lookAt(0, 0, 0);
    thumbs = [];
    for (var i = 0; i < 10; i++) {
      var b = makeBody(T, i); b.rotation.set(0.45, -0.7, 0.05); sc.add(b); r.render(sc, cam); thumbs.push(r.domElement.toDataURL("image/png")); sc.remove(b);
    }
    r.dispose(); if (r.forceContextLoss) r.forceContextLoss();
    return thumbs;
  }
  function decorateCards() {
    var cards = document.querySelectorAll(".lab[data-lab]:not([data-t3])"); if (!cards.length) return;
    var t = buildThumbs(); if (!t) return;
    cards.forEach(function (c) {
      var i = +c.dataset.lab, ic = c.querySelector(".labicon"); c.dataset.t3 = "1";
      if (!ic || !t[i]) return;
      var img = new Image(); img.src = t[i]; img.alt = ""; img.width = 88; img.height = 88; img.decoding = "async"; img.className = "lab3d";
      ic.textContent = ""; ic.appendChild(img); ic.classList.add("has3d");
    });
  }

  /* ---------- ۳) تیلت سه‌بعدی کارت‌ها ---------- */
  function initTilt() {
    if (reduce || !finePointer) return;
    var cur = null, SEL = ".lab,.metric,.quick,.tile";
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(SEL);
      if (cur && cur !== el) { cur.style.transform = ""; cur.classList.remove("tilt-on"); cur = null; }
      if (!el) return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add("tilt-on"); cur = el;
      el.style.transform = "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateZ(8px)";
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (cur) { cur.style.transform = ""; cur.classList.remove("tilt-on"); cur = null; } }, true);
  }

  function init() {
    mountOrrery(); decorateCards(); initTilt();
    if ("MutationObserver" in window) {
      var pend = false;
      var run = function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; mountOrrery(); decorateCards(); }); };
      new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
      var hv = document.getElementById("view-home");
      if (hv) new MutationObserver(function () { run(); if (window.__tiaOrrery) window.__tiaOrrery.kick(); }).observe(hv, { attributes: true, attributeFilter: ["class"] });
    }
  }
  /* تا وقتی خود صفحه آماده نشده یا کاربر اتصال کم‌حجم دارد، صبر می‌کنیم */
  function start() { setTimeout(init, 60); }
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
