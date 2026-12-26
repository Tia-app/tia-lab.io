/* اشیای سه‌بعدی واقعی (WebGL) با three.js داخل خود مخزن. یک رندرر مشترک، تصویر را روی canvas هر شیء می‌کشد
   تا تعداد زیاد اشیا مرورگر را زمین نزند. اگر WebGL نباشد، تصویر دوبعدی جایگزین می‌ماند. */
(() => {
  "use strict";
  const base = document.currentScript.src, MAX = 1024;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let T, renderer, loading, raf = 0, last = 0;
  const items = new Set();

  function load() {
    return loading || (loading = new Promise((done, fail) => {
      const ready = () => {
        try {
          T = window.THREE;
          renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
          renderer.setPixelRatio(1); renderer.setSize(MAX, MAX, false); renderer.setScissorTest(true);
          renderer.setClearColor(0, 0);
          done();
        } catch (e) { fail(e); }
      };
      if (window.THREE) return ready();
      const s = document.createElement("script");
      s.src = new URL("../vendor/three.min.js", base).href; s.onload = ready; s.onerror = fail;
      document.head.append(s);
    }));
  }

  /* ---------- سازنده‌ها ---------- */
  const mat = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.25, ...extra });
  const glow = color => mat(color, { emissive: color, emissiveIntensity: 0.55 });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const n = new T.Mesh(g, m); n.position.set(x, y, z); return n; };
  const ball = (r, m, x, y, z) => mesh(new T.SphereGeometry(r, 24, 18), m, x, y, z);
  const cyl = (a, b, h, m, x, y, z, seg = 28) => mesh(new T.CylinderGeometry(a, b, h, seg), m, x, y, z);
  const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
  const torus = (r, t, m, arc) => mesh(new T.TorusGeometry(r, t, 12, 60, arc), m);
  const lathe = (points, m) => mesh(new T.LatheGeometry(points.map(p => new T.Vector2(p[0], p[1])), 40), m);
  const group = (...kids) => { const g = new T.Group(); if (kids.length) g.add(...kids); return g; };

  function canvasTexture(size, draw) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    draw(c.getContext("2d"), size);
    return new T.CanvasTexture(c);
  }

  /* هر سازنده { root, tick(t) } برمی‌گرداند */
  const MODELS = {
    atom() {
      const root = group(ball(0.34, glow(0xffd34d)));
      const electrons = [0x7b5cff, 0x22d3ee, 0xff7ac6].map((c, i) => {
        const orbit = group(torus(1.15, 0.028, mat(c)));
        const e = ball(0.11, glow(c)); orbit.add(e);
        const tilt = group(orbit); tilt.rotation.set(1.15, i * Math.PI / 3, 0); root.add(tilt);
        return e;
      });
      return { root, tick: t => electrons.forEach((e, i) => e.position.set(1.15 * Math.cos(t * 2 + i * 2), 1.15 * Math.sin(t * 2 + i * 2), 0)) };
    },
    flask() {
      const glass = mat(0xcfe9ff, { transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false });
      const root = group(
        lathe([[0.001, -1.1], [0.95, -1.1], [1.0, -0.95], [0.32, 0.35], [0.3, 1.05], [0.4, 1.15]], glass),
        lathe([[0.001, -1.04], [0.9, -1.04], [0.93, -0.93], [0.55, -0.15], [0.001, -0.15]], mat(0x7b5cff, { emissive: 0x3a1fa0, roughness: 0.15 })));
      const bubbles = Array.from({ length: 7 }, (_, i) => { const b = ball(0.05 + (i % 3) * 0.03, glow(0x8ff0ff)); root.add(b); return b; });
      return { root, tick: t => bubbles.forEach((b, i) => { const k = (t * 0.35 + i / 7) % 1; b.position.set(Math.sin(i * 7 + t) * 0.28 * (1 - k), -0.9 + k * 1.9, Math.cos(i * 5) * 0.22 * (1 - k)); }) };
    },
    rocket() {
      const body = group(
        lathe([[0.001, -0.8], [0.34, -0.8], [0.45, -0.3], [0.44, 0.35], [0.3, 0.8], [0.001, 1.2]], mat(0xe9e6ff)),
        mesh(new T.TorusGeometry(0.17, 0.06, 10, 30), mat(0x7b5cff), 0, 0.28, 0.42),
        ball(0.15, glow(0x22d3ee), 0, 0.28, 0.34));
      for (let i = 0; i < 3; i++) { const fin = group(box(0.42, 0.55, 0.07, mat(0xff5c8a), 0.55, -0.68, 0)); fin.rotation.y = i * 2.094 + 0.5; body.add(fin); }
      const flame = mesh(new T.ConeGeometry(0.24, 0.8, 20), glow(0xffa62b), 0, -1.22, 0); flame.rotation.x = Math.PI;
      body.add(flame); body.rotation.z = -0.45;
      const root = group(body);
      return { root, tick: t => { body.position.y = Math.sin(t * 2) * 0.09; flame.scale.y = 0.85 + Math.abs(Math.sin(t * 17)) * 0.35; } };
    },
    planet() {
      const skin = canvasTexture(256, (x, s) => {
        x.fillStyle = "#ff8f5c"; x.fillRect(0, 0, s, s);
        ["#ffb27a", "#e8663f", "#ffd0a8", "#c9502f", "#ffa06a"].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, 30 + i * 44, s, 12 + (i % 2) * 10); });
        x.fillStyle = "#b8432a"; x.beginPath(); x.ellipse(80, 150, 22, 12, 0, 0, 7); x.fill();
      });
      const globe = ball(0.82, mat(0xffffff, { map: skin, roughness: 0.7 }));
      const rings = group(torus(1.3, 0.06, mat(0xc8b4ff)), torus(1.48, 0.03, mat(0x22d3ee)));
      rings.rotation.x = 1.25;
      const moon = ball(0.13, mat(0xd8d8ee));
      return { root: group(globe, rings, moon), tick: t => { globe.rotation.y = t * 0.7; moon.position.set(Math.cos(t) * 1.6, Math.sin(t) * 0.35, Math.sin(t) * 1.2); } };
    },
    bulb() {
      const glass = ball(0.75, mat(0xffe27a, { emissive: 0xffc300, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 0, 0.3, 0);
      const root = group(glass, cyl(0.34, 0.3, 0.45, mat(0xb9bbd0, { metalness: 0.8 }), 0, -0.6, 0), cyl(0.2, 0.08, 0.2, mat(0x55556e), 0, -0.92, 0));
      for (let i = 0; i < 3; i++) { const r = torus(0.33, 0.035, mat(0x8b8ba7)); r.rotation.x = Math.PI / 2; r.position.y = -0.45 - i * 0.15; root.add(r); }
      return { root, tick: t => { glass.material.emissiveIntensity = 0.45 + Math.sin(t * 3) * 0.25; } };
    },
    brain() {
      const g = new T.SphereGeometry(1, 56, 40), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const k = 1 + 0.07 * Math.sin(11 * x + 4 * Math.sin(7 * y)) * Math.cos(9 * z) - 0.09 * Math.exp(-90 * x * x);
        p.setXYZ(i, x * k * 0.92, y * k * 0.8, z * k * 1.08);
      }
      g.computeVertexNormals();
      const root = group(mesh(g, mat(0xff9ec4, { roughness: 0.55 })), cyl(0.16, 0.12, 0.45, mat(0xd9779f), 0, -0.85, -0.2));
      return { root, tick: t => root.scale.setScalar(1 + Math.sin(t * 2.5) * 0.025) };
    },
    magnet() {
      const red = mat(0xff5c6c), steel = mat(0xe6e8f5, { metalness: 0.9 });
      const arc = torus(0.7, 0.26, red, Math.PI); arc.rotation.z = Math.PI; arc.position.y = -0.15;
      const root = group(arc);
      for (const x of [-0.7, 0.7]) root.add(cyl(0.26, 0.26, 0.6, red, x, 0.15, 0), cyl(0.265, 0.265, 0.28, steel, x, 0.59, 0));
      const sparks = Array.from({ length: 6 }, () => { const s = ball(0.045, glow(0x8ff0ff)); root.add(s); return s; });
      return { root, tick: t => sparks.forEach((s, i) => { const k = (t * 0.9 + i / 6) % 1; s.position.set(-0.7 + k * 1.4, 0.8 + Math.sin(k * Math.PI) * 0.45, Math.sin(i * 3) * 0.2); }) };
    },
    dna() {
      const root = group(), a = mat(0x22d3ee), b = mat(0xff7ac6), rung = mat(0xc8b4ff);
      for (let i = 0; i < 18; i++) {
        const y = -1.25 + i * 0.147, g = i * 0.55, x = Math.cos(g) * 0.55, z = Math.sin(g) * 0.55;
        root.add(ball(0.11, a, x, y, z), ball(0.11, b, -x, y, -z));
        if (i % 2 === 0) { const bar = cyl(0.03, 0.03, 1.1, rung, 0, y, 0, 8); bar.rotation.set(0, -g, Math.PI / 2); root.add(bar); }
      }
      return { root, tick: t => { root.rotation.y = t; } };
    },
    trophy() {
      const gold = mat(0xffc83d, { metalness: 0.85, roughness: 0.22, emissive: 0x4a3000, side: T.DoubleSide });
      const root = group(lathe([[0.001, -0.1], [0.3, 0.0], [0.58, 0.45], [0.68, 1.0], [0.74, 1.05]], gold), cyl(0.09, 0.14, 0.55, gold, 0, -0.35, 0), cyl(0.45, 0.55, 0.3, mat(0x5636d9), 0, -0.75, 0));
      for (const side of [-1, 1]) { const h = torus(0.27, 0.055, gold, Math.PI * 1.3); h.position.set(side * 0.68, 0.6, 0); h.rotation.z = side > 0 ? -2.05 : 1.1; root.add(h); }
      root.position.y = -0.1;
      return { root, tick: () => {} };
    },
    volcano() {
      const root = group(cyl(0.3, 1.25, 1.3, mat(0x8a5a44, { roughness: 0.9, flatShading: true }), 0, -0.55, 0, 11), cyl(0.29, 0.29, 0.06, glow(0xff5c3c), 0, 0.11, 0));
      const lava = Array.from({ length: 22 }, (_, i) => { const s = ball(0.05 + (i % 4) * 0.022, glow(i % 3 ? 0xff5c3c : 0xffb020)); root.add(s); return s; });
      return { root, tick: t => lava.forEach((s, i) => { const k = (t * 0.6 + i * 0.173) % 1, a = i * 2.4; s.position.set(Math.cos(a) * k * 0.9, 0.12 + k * 2.6 - k * k * 2.1, Math.sin(a) * k * 0.9); }) };
    },
    telescope() {
      const tube = group(cyl(0.26, 0.2, 1.5, mat(0x7b5cff), 0, 0, 0), cyl(0.33, 0.3, 0.3, mat(0xc8b4ff), 0, 0.85, 0), cyl(0.1, 0.1, 0.3, mat(0x22223a), 0, -0.88, 0));
      tube.rotation.z = -1.0; tube.position.y = 0.25;
      const root = group(tube);
      for (let i = 0; i < 3; i++) { const leg = group(cyl(0.05, 0.05, 1.4, mat(0x8b8ba7), 0, -0.68, 0, 8)); leg.rotation.set(0.42 * Math.cos(i * 2.094), 0, 0.42 * Math.sin(i * 2.094)); leg.position.y = 0.2; root.add(leg); }
      return { root, tick: t => { tube.rotation.z = -1.0 + Math.sin(t * 0.8) * 0.18; } };
    },
    heart() {
      const s = new T.Shape();
      s.moveTo(0, -0.95); s.bezierCurveTo(-1.6, 0.05, -1.15, 1.25, 0, 0.5); s.bezierCurveTo(1.15, 1.25, 1.6, 0.05, 0, -0.95);
      const g = new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.18, bevelSegments: 6, curveSegments: 28 });
      g.center();
      const root = group(mesh(g, mat(0xff4f86, { emissive: 0x55001f, roughness: 0.2 })));
      return { root, tick: t => root.scale.setScalar(1 + Math.pow(Math.max(0, Math.sin(t * 4)), 6) * 0.14) };
    },
    molecule() {
      const at = [[0, 0, 0, 0x7b5cff, 0.42], [0.95, 0.55, 0.2, 0xff7ac6, 0.27], [-0.9, 0.6, -0.3, 0x22d3ee, 0.27], [0.15, -1.05, 0.45, 0xffd34d, 0.27], [-0.3, -0.1, 1.05, 0x3ddc97, 0.22]];
      const root = group(...at.map(a => ball(a[4], mat(a[3]), a[0], a[1], a[2])));
      for (const a of at.slice(1)) {
        const to = new T.Vector3(a[0], a[1], a[2]), bar = cyl(0.07, 0.07, to.length(), mat(0xc8b4ff), 0, 0, 0, 10);
        bar.position.copy(to).multiplyScalar(0.5); bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().normalize()); root.add(bar);
      }
      return { root, tick: () => {} };
    },

    /* تاس: نتیجه را سرور تعیین کرده؛ اینجا فقط نمایش داده می‌شود */
    die({ value, roll }) {
      const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
      const faces = [3, 4, 5, 2, 1, 6]; /* +x -x +y -y +z -z */
      const materials = faces.map(n => mat(0xffffff, { roughness: 0.3, metalness: 0.05, map: canvasTexture(128, (x, s) => {
        x.fillStyle = "#f4f1ff"; x.fillRect(0, 0, s, s);
        x.strokeStyle = "#7b5cff"; x.lineWidth = 9; x.strokeRect(4, 4, s - 8, s - 8);
        x.fillStyle = n === 1 ? "#e0355c" : "#3a1fa0";
        for (const p of PIPS[n]) { x.beginPath(); x.arc(32 + (p % 3) * 32, 32 + Math.floor(p / 3) * 32, n === 1 ? 19 : 12, 0, 7); x.fill(); }
      }) }));
      const cube = mesh(new T.BoxGeometry(1.35, 1.35, 1.35), materials);
      const normals = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      const rest = new T.Quaternion().setFromUnitVectors(new T.Vector3(...normals[faces.indexOf(value)] || [0, 0, 1]), new T.Vector3(0, 0, 1));
      const tilt = new T.Quaternion().setFromEuler(new T.Euler(-0.35, 0.45, 0)), axis = new T.Vector3(1, 0.7, 0.35).normalize();
      let start = null;
      return { root: group(cube), fixed: true, tick: t => {
        if (start === null) start = t;
        const k = roll && !still ? Math.min(1, (t - start) / 2) : 1, e = 1 - Math.pow(1 - k, 3);
        cube.quaternion.copy(tilt).multiply(new T.Quaternion().setFromAxisAngle(axis, (1 - e) * 22)).multiply(rest);
        cube.position.y = Math.abs(Math.sin(e * Math.PI * 3)) * (1 - e) * 0.7;
      } };
    },
    coin({ value, roll }) {
      const face = text => mat(0xffffff, { metalness: 0.55, map: canvasTexture(256, (x, s) => {
        x.fillStyle = "#ffc83d"; x.fillRect(0, 0, s, s); x.strokeStyle = "#a86d00"; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 105, 0, 7); x.stroke();
        x.fillStyle = "#6b4400"; x.font = "bold 90px Vazirmatn,Tahoma"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 128, 134);
      }) });
      const disc = mesh(new T.CylinderGeometry(1.05, 1.05, 0.18, 48), [mat(0xd99a1c, { metalness: 0.8 }), face("شیر"), face("خط")]);
      disc.rotation.y = Math.PI / 2;
      const flip = group(disc); let start = null;
      return { root: group(flip), fixed: true, tick: t => {
        if (start === null) start = t;
        const k = roll && !still ? Math.min(1, (t - start) / 2) : 1, e = 1 - Math.pow(1 - k, 3);
        flip.rotation.x = Math.PI / 2 * (value === 2 ? -1 : 1) + (1 - e) * Math.PI * 14 - 0.2;
        flip.position.y = Math.sin(e * Math.PI) * 0.45;
      } };
    },
    medal({ unlocked }) {
      const metal = unlocked ? mat(0xffc83d, { metalness: 0.85, roughness: 0.25, emissive: 0x3a2600 }) : mat(0x55556e);
      const coin = cyl(0.95, 0.95, 0.22, metal, 0, 0, 0, 6); coin.rotation.x = Math.PI / 2;
      const inner = cyl(0.68, 0.68, 0.3, unlocked ? mat(0x7b5cff, { emissive: 0x241066 }) : mat(0x2a2a42), 0, 0, 0, 6); inner.rotation.x = Math.PI / 2;
      const gem = mesh(new T.OctahedronGeometry(0.34), unlocked ? glow(0x8ff0ff) : mat(0x8b8ba7), 0, 0, 0.24);
      const root = group(coin, inner, gem);
      return { root, fixed: true, tick: t => { root.rotation.y = unlocked ? Math.sin(t * 1.3) * 0.6 : 0.3; gem.rotation.y = t * 2; } };
    },

    /* صحنهٔ خوشامد */
    hero() {
      const atom = MODELS.atom(), mol = MODELS.molecule(), planet = MODELS.planet(), flask = MODELS.flask();
      mol.root.scale.setScalar(0.45); mol.root.position.set(-2.5, 0.55, -0.4);
      planet.root.scale.setScalar(0.48); planet.root.position.set(2.5, 0.6, -0.6);
      flask.root.scale.setScalar(0.5); flask.root.position.set(1.9, -0.8, 0.5);
      const stars = new T.BufferGeometry(), at = [];
      for (let i = 0; i < 160; i++) at.push((Math.sin(i * 91.7) * 43758 % 1) * 5, (Math.sin(i * 47.3) * 24634 % 1) * 2.6, -1.5 - (i % 7) * 0.4);
      stars.setAttribute("position", new T.Float32BufferAttribute(at, 3));
      const sky = new T.Points(stars, new T.PointsMaterial({ color: 0xc8b4ff, size: 0.045 }));
      const root = group(atom.root, mol.root, planet.root, flask.root, sky);
      return { root, fixed: true, distance: 5.4, tick: t => {
        atom.tick(t); planet.tick(t); flask.tick(t); atom.root.rotation.y = t * 0.3; mol.root.rotation.set(t * 0.4, t * 0.6, 0);
        mol.root.position.y = 0.55 + Math.sin(t) * 0.16; flask.root.position.y = -0.8 + Math.sin(t * 1.3) * 0.1; flask.root.rotation.z = Math.sin(t * 0.7) * 0.15; sky.rotation.z = t * 0.02;
      } };
    },
    /* پس‌زمینهٔ سه‌بعدی گفتگو */
    backdrop() {
      const root = group(), shapes = [new T.IcosahedronGeometry(0.42), new T.OctahedronGeometry(0.46), new T.TorusGeometry(0.34, 0.11, 8, 24), new T.TetrahedronGeometry(0.5), new T.TorusKnotGeometry(0.26, 0.08, 60, 8)];
      const colors = [0x7b5cff, 0x22d3ee, 0xff7ac6, 0xffd34d, 0xc8b4ff];
      const list = Array.from({ length: 22 }, (_, i) => {
        const m = mesh(shapes[i % 5], new T.MeshBasicMaterial({ color: colors[(i * 3) % 5], wireframe: true, transparent: true, opacity: 0.5 }),
          ((i * 2.7) % 7) - 3.5, ((i * 1.9) % 8) - 4, -((i * 1.3) % 4));
        root.add(m); return m;
      });
      return { root, fixed: true, distance: 6, fps: 20, tick: t => list.forEach((m, i) => { m.rotation.set(t * 0.2 + i, t * 0.15 + i * 2, 0); m.position.y = ((i * 1.9 + t * 0.12) % 8) - 4; }) };
    },
    /* منظومهٔ آزمایشگاه‌ها: هر قمر یک آزمایشگاه؛ اندازه و درخشش از پیشرفت واقعی */
    labs({ labs }) {
      const core = MODELS.atom(); core.root.scale.setScalar(0.65);
      const ring = torus(2.55, 0.012, mat(0x7b5cff, { transparent: true, opacity: 0.6 })); ring.rotation.x = Math.PI / 2;
      const root = group(core.root, ring), targets = [];
      const colors = [0x7b5cff, 0x22d3ee, 0xff7ac6, 0xffd34d, 0x3ddc97, 0x4f8dff, 0xf09a3a, 0xb56cff, 0x2fbf86, 0xef6b5a];
      const moons = labs.map((lab, i) => {
        const m = ball(0.16 + 0.2 * lab.value, mat(colors[i % 10], { emissive: colors[i % 10], emissiveIntensity: 0.12 + 0.7 * lab.value }));
        const name = new T.Sprite(new T.SpriteMaterial({ depthTest: false, transparent: true, map: canvasTexture(256, x => {
          x.font = "bold 44px Vazirmatn,Tahoma"; x.textAlign = "center"; x.direction = "rtl"; x.lineWidth = 8; x.strokeStyle = "#0b0b14"; x.strokeText(lab.label, 128, 140); x.fillStyle = "#fff"; x.fillText(lab.label, 128, 140);
        }) }));
        name.scale.set(1.15, 1.15, 1); name.position.y = 0.42; m.add(name); m.userData.href = lab.href; name.userData.href = lab.href;
        root.add(m); targets.push(m, name); return m;
      });
      return { root, fixed: true, distance: 6.2, tilt: 0.42, targets, tick: t => {
        core.tick(t);
        moons.forEach((m, i) => { const a = i / moons.length * Math.PI * 2 + t * 0.14; m.position.set(Math.cos(a) * 2.55, 0, Math.sin(a) * 2.55); });
      } };
    }
  };

  /* ---------- حلقهٔ کشیدن ---------- */
  const watcher = window.IntersectionObserver && new IntersectionObserver(list => list.forEach(e => { if (e.target.t3d) e.target.t3d.visible = e.isIntersecting; }));

  function draw(item, t) {
    const c = item.canvas, rect = c.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2), scale = Math.min(dpr, MAX / rect.width, MAX / rect.height);
    const w = Math.round(rect.width * scale), h = Math.round(rect.height * scale);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const { model, camera, scene } = item;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    model.tick(t + item.phase);
    item.spin.rotation.y = item.ry + (model.fixed ? 0 : Math.sin(t * 0.8 + item.phase) * 0.45);
    item.spin.rotation.x = item.rx + (model.tilt || 0);
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
    renderer.render(scene, camera);
    item.ctx.clearRect(0, 0, w, h);
    item.ctx.drawImage(renderer.domElement, 0, MAX - h, w, h, 0, 0, w, h);
    item.drawn = true;
    return true;
  }
  function frame(now) {
    raf = 0;
    if (now - last >= 32 && !document.hidden) {
      last = now;
      for (const item of items) {
        if (!item.canvas.isConnected) { if (item.attached || now - item.born > 5000) dispose(item); continue; }
        item.attached = true;
        if (!item.visible || (still && item.drawn) || (item.model.fps && now - item.at < 1000 / item.model.fps)) continue;
        item.at = now;
        draw(item, now / 1000);
      }
    }
    if (items.size && !(still && [...items].every(i => i.drawn))) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function dispose(item) {
    items.delete(item);
    if (watcher) watcher.unobserve(item.canvas);
    item.scene.traverse(n => {
      if (n.geometry) n.geometry.dispose();
      for (const m of [].concat(n.material || [])) { if (m.map) m.map.dispose(); m.dispose(); }
    });
  }

  function start(canvas, name, opts) {
    const model = MODELS[name](opts), scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, 0.1, 50), spin = new T.Group();
    spin.add(model.root); scene.add(spin, new T.HemisphereLight(0xffffff, 0x302060, 0.95));
    const sun = new T.DirectionalLight(0xffffff, 0.85); sun.position.set(2, 3, 4); scene.add(sun);
    const rim = new T.DirectionalLight(0x7b5cff, 0.7); rim.position.set(-3, -1, -2); scene.add(rim);
    camera.position.z = model.distance || 4.3;
    const item = { canvas, model, scene, camera, spin, ctx: canvas.getContext("2d"), rx: 0, ry: 0, phase: opts.phase || 0, visible: !watcher, born: performance.now(), at: 0 };
    canvas.t3d = item; items.add(item); if (watcher) watcher.observe(canvas);
    /* کشیدن با انگشت یا موس شیء را می‌چرخاند؛ ضربه روی قمرها لینک را باز می‌کند */
    let from = null, moved = 0;
    canvas.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => {
      if (!from) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      moved += Math.abs(dx) + Math.abs(dy); from = [e.clientX, e.clientY];
      item.ry += dx * 0.012; item.rx = Math.max(-1, Math.min(1, item.rx + dy * 0.008));
      if (still) { item.drawn = false; wake(); }
    });
    canvas.addEventListener("pointerup", e => {
      from = null;
      if (moved > 8 || !model.targets) return;
      const r = canvas.getBoundingClientRect(), ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(model.targets)[0];
      if (hit) location.assign(hit.object.userData.href);
    });
    canvas.addEventListener("pointercancel", () => { from = null; });
    wake();
  }

  /* یک جای نگه‌دار با تصویر دوبعدی؛ وقتی WebGL آماده شد canvas جایش را می‌گیرد */
  function el(name, { cls = "", label = "", fallback = null, ...opts } = {}) {
    const box = document.createElement("span");
    box.className = `t3d t3d-${name} ${cls}`;
    if (label) { box.setAttribute("role", "img"); box.setAttribute("aria-label", label); }
    if (fallback) box.append(fallback);
    load().then(() => {
      const canvas = document.createElement("canvas");
      start(canvas, name, opts);
      box.replaceChildren(canvas);
    }).catch(e => console.warn("3D", e && e.message));
    return box;
  }

  /* کارت‌ها با حرکت موس کمی در فضا کج می‌شوند */
  function tilt(node, deg = 8) {
    if (still || !matchMedia("(pointer:fine)").matches) return node;
    node.addEventListener("pointermove", e => {
      const r = node.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      node.style.transform = `perspective(700px) rotateX(${-y * deg}deg) rotateY(${x * deg}deg)`;
    });
    node.addEventListener("pointerleave", () => { node.style.transform = ""; });
    return node;
  }

  /* پاشیدن شکلک‌ها در عمق صفحه */
  function burst(symbol, x = innerWidth / 2, y = innerHeight / 2) {
    if (still || !document.body.animate) return;
    const layer = document.createElement("div");
    layer.className = "burst"; layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 26; i++) {
      const bit = document.createElement("span");
      bit.textContent = symbol;
      bit.style.left = x + "px"; bit.style.top = y + "px";
      const a = i * 2.39, d = 60 + (i * 37) % 220, z = -200 + (i * 73) % 520;
      bit.animate([
        { transform: "translate3d(-50%,-50%,0) scale(.3)", opacity: 1 },
        { transform: `translate3d(${Math.cos(a) * d}px,${Math.sin(a) * d - 90}px,${z}px) rotateY(${i * 67}deg) rotateZ(${i * 41}deg) scale(1.2)`, opacity: 1, offset: 0.6 },
        { transform: `translate3d(${Math.cos(a) * d * 1.3}px,${Math.sin(a) * d + 160}px,${z}px) rotateY(${i * 140}deg) scale(1)`, opacity: 0 }
      ], { duration: 1300 + (i % 5) * 120, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
      layer.append(bit);
    }
    document.body.append(layer);
    setTimeout(() => layer.remove(), 2100);
  }

  const STICKERS = [["atom", "اتم"], ["flask", "ارلن"], ["rocket", "موشک"], ["planet", "سیاره"], ["bulb", "ایده"], ["brain", "مغز"], ["magnet", "آهنربا"], ["dna", "دی‌ان‌ای"], ["trophy", "جام"], ["volcano", "آتشفشان"], ["telescope", "تلسکوپ"], ["heart", "قلب"], ["molecule", "مولکول"]];
  window.Tia3D = { el, tilt, burst, stickers: STICKERS.map(([id, label]) => ({ id, label })) };
})();
