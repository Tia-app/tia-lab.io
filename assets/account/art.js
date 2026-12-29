/* شکل‌ها، آیکون‌ها و استیکرهای اختصاصی تیا لب. همهٔ SVGها رشتهٔ ثابتِ همین فایل‌اند و دادهٔ کاربر وارد آن‌ها نمی‌شود. */
(() => {
  "use strict";
  const make = (body, box, cls) => {
    const t = document.createElement("template");
    t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" class="${cls}" aria-hidden="true" focusable="false">${body}</svg>`;
    return t.content.firstChild;
  };
  const ICONS = {
    back: "M5 12h14M13 6l6 6-6 6", close: "M6 6l12 12M18 6L6 18", plus: "M12 5v14M5 12h14", edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
    send: "M20 4L3 11l6 2.5L11.500 20l3-5.500zM9 13.500L20 4", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",
    clip: "M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.300 3.300 0 0 1 4.700 4.700L9.500 17a1.700 1.700 0 0 1-2.400-2.400L14.500 7", smile: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14s1.500 2 4 2 4-2 4-2M9 9h.01M15 9h.01",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4", more: "M12 5h.01M12 12h.01M12 19h.01", reply: "M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6",
    forward: "M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6", copy: "M9 9h11v11H9zM5 15H4V4h11v1", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", flag: "M5 21V4h13l-3 4 3 4H5",
    pin: "M9 3h6l-1 6 3 4H7l3-4zM12 13v8", bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", mute: "M6 16v-5a6 6 0 0 1 9-5M18 11v5l2 2H8M10 21h4M4 4l16 16",
    check: "M5 12l5 5L20 7", checks: "M2 12l5 5L17 7M12 16l1 1L23 7", clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2", down: "M6 9l6 6 6-6",
    play: "M8 5l11 7-11 7z", pause: "M8 5v14M16 5v14", download: "M12 4v11M7 11l5 5 5-5M5 20h14", image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
    file: "M6 3h8l4 4v14H6zM14 3v5h4", poll: "M5 20V10M12 20V4M19 20v-7", palette: "M12 3a9 9 0 1 0 0 18c2 0 1.500-2 1.500-3s1-1.500 2.500-1.500c3 0 5-.5 5-3.500 0-6-4-10-9-10zM7.500 11h.01M10 7h.01M15 7h.01M17.500 11h.01",
    users: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 4.500a3.500 3.500 0 0 1 0 6.500M17 14c2.500.5 4 2.500 4 6",
    megaphone: "M4 10v4h4l9 5V5l-9 5zM8 14l1 6h3", bookmark: "M6 4h12v17l-6-4-6 4z", lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    share: "M6 12a2.500 2.500 0 1 0 0 .01M18 5.500a2.500 2.500 0 1 0 0 .01M18 18.500a2.500 2.500 0 1 0 0 .01M8.200 11l7.600-4.500M8.200 13.500l7.600 4",
    home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", chat: "M4 5h16v11H9l-5 4z", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 4-7 8-7s8 2 8 7", gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M4.900 4.900L7 7M17 17l2.100 2.100M2 12h3M19 12h3M4.900 19.100L7 17M17 7l2.100-2.100",
    spark: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
    video: "M3 6h12v12H3zM15 10l6-4v12l-6-4", camera: "M4 7h4l2-3h4l2 3h4v13H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z",
    dice: "M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01", coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M9.500 10h5",
    calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5", folder: "M3 6h6l2 3h10v11H3z", archive: "M3 5h18v4H3zM5 9v11h14V9M10 13h4",
    broom: "M19 3l-7 9M8 11l6 5-3 5-8-3zM7 15l-1 3", select: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6",
    timer: "M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10v4l3 2M9 2h6", refresh: "M20 12a8 8 0 1 1-3-6.200M18 2v5h-5"
  };
  const icon = (name, cls = "") => make(`<path d="${ICONS[name]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, "0 0 24 24", "ic " + cls);

  const ring = (c, r) => `<ellipse cx="50" cy="50" rx="40" ry="15" fill="none" stroke="${c}" stroke-width="4" transform="rotate(${r} 50 50)"/>`;
  const face = (x, y) => `<circle cx="${x - 7}" cy="${y}" r="3" fill="#14142b"/><circle cx="${x + 7}" cy="${y}" r="3" fill="#14142b"/><path d="M${x - 6} ${y + 7}q6 6 12 0" fill="none" stroke="#14142b" stroke-width="2.6" stroke-linecap="round"/>`;
  const STICKERS = {
    atom: ["اتم", ring("#7b5cff", 0) + ring("#22d3ee", 60) + ring("#ff7ac6", 120) + `<circle cx="50" cy="50" r="17" fill="#ffd34d"/>` + face(50, 47)],
    flask: ["ارلن", `<path d="M40 10h20M44 10v26L20 80q-5 11 8 11h44q13 0 8-11L56 36V10" fill="#e8f7ff" stroke="#7b5cff" stroke-width="4" stroke-linejoin="round"/><path d="M31 61q10-7 19 0t19 0l10 19q4 8-6 8H27q-10 0-6-8z" fill="#3ddc97"/><circle cx="44" cy="44" r="3" fill="#3ddc97"/><circle cx="55" cy="33" r="4" fill="#3ddc97"/>` + face(50, 70)],
    rocket: ["موشک", `<path d="M50 6c18 15 22 38 16 60H34C28 44 32 21 50 6z" fill="#e9e6ff" stroke="#7b5cff" stroke-width="4"/><path d="M34 50L18 72l18-4M66 50l16 22-18-4" fill="#ff7ac6"/><path d="M40 70q10 30 10 24 0 6 10-24z" fill="#ffb020"/>` + face(50, 36)],
    planet: ["سیاره", `<circle cx="50" cy="50" r="28" fill="#ff8f5c"/><path d="M28 34q22 8 44 0M24 62q26 10 52 0" fill="none" stroke="#ffd0a8" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="52" rx="46" ry="12" fill="none" stroke="#c8b4ff" stroke-width="4" transform="rotate(-18 50 50)"/>` + face(50, 46)],
    bulb: ["ایده!", `<path d="M50 14a28 28 0 0 1 16 51q-4 3-4 9H38q0-6-4-9a28 28 0 0 1 16-51z" fill="#ffd34d"/><path d="M39 80h22M42 88h16" stroke="#8b8ba7" stroke-width="5" stroke-linecap="round"/><path d="M50 2v6M14 18l5 5M86 18l-5 5M6 46h7M87 46h7" stroke="#ffb020" stroke-width="4" stroke-linecap="round"/>` + face(50, 42)],
    brain: ["فکر کن", `<path d="M50 18c-10-10-28-4-28 10-14 4-14 24-2 30-2 14 14 24 30 16 16 8 32-2 30-16 12-6 12-26-2-30 0-14-18-20-28-10z" fill="#ff9ec4"/><path d="M50 18v56M32 34q10 2 8 12M68 34q-10 2-8 12M28 60q10-4 16 4M72 60q-10-4-16 4" fill="none" stroke="#d9548a" stroke-width="3" stroke-linecap="round"/>` + face(50, 48)],
    magnet: ["جذاب", `<path d="M20 20v32a30 30 0 0 0 60 0V20H62v32a12 12 0 0 1-24 0V20z" fill="#ff5c6c"/><path d="M20 20h18v14H20zM62 20h18v14H62z" fill="#e6e8f5"/><path d="M29 12l-5-8M71 12l5-8M50 14V4" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/>`],
    trophy: ["آفرین", `<path d="M30 14h40v24a20 20 0 0 1-40 0z" fill="#ffd34d"/><path d="M30 20H16q0 22 18 22M70 20h14q0 22-18 22" fill="none" stroke="#ffb020" stroke-width="5"/><path d="M50 58v18M32 86h36M38 76h24" stroke="#ffb020" stroke-width="7" stroke-linecap="round"/>` + face(50, 30)],
    dna: ["دی‌ان‌ای", `<path d="M32 8c0 28 36 28 36 42S32 64 32 92" fill="none" stroke="#22d3ee" stroke-width="6" stroke-linecap="round"/><path d="M68 8c0 28-36 28-36 42s36 14 36 42" fill="none" stroke="#7b5cff" stroke-width="6" stroke-linecap="round"/><path d="M37 18h26M42 34h16M42 66h16M37 82h26" stroke="#ff7ac6" stroke-width="4" stroke-linecap="round"/>`],
    volcano: ["منفجر شدم", `<path d="M10 90l26-50h28l26 50z" fill="#8a5a44"/><path d="M36 40h28l-6 16-6-8-6 14-4-12z" fill="#ff5c3c"/><circle cx="38" cy="24" r="8" fill="#ffb020"/><circle cx="58" cy="14" r="10" fill="#ff7a3c"/><circle cx="68" cy="30" r="5" fill="#ffd34d"/>` + face(50, 70)],
    telescope: ["رصد", `<path d="M14 50l52-30 12 20-52 30z" fill="#7b5cff"/><path d="M66 20l10-6 14 24-12 6z" fill="#c8b4ff"/><path d="M45 56L30 92M45 56l18 36M45 56v36" stroke="#8b8ba7" stroke-width="4" stroke-linecap="round"/><path d="M16 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM86 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffd34d"/>`],
    heart: ["دوستت دارم علم", `<path d="M50 86C10 62 6 34 24 22c12-8 22-2 26 8 4-10 14-16 26-8 18 12 14 40-26 64z" fill="#ff5c8a"/>` + face(50, 44)]
  };
  const sticker = name => STICKERS[name] ? make(STICKERS[name][1], "0 0 100 100", "sticker") : null;

  /* تصویر خوشامد: مدار، مولکول و ستاره */
  const hero = () => make(`<g fill="none" stroke-width="2.5"><ellipse cx="160" cy="100" rx="130" ry="46" stroke="#7b5cff" transform="rotate(-14 160 100)"/><ellipse cx="160" cy="100" rx="130" ry="46" stroke="#22d3ee" opacity=".7" transform="rotate(38 160 100)"/></g>
    <circle cx="160" cy="100" r="34" fill="#7b5cff"/><circle cx="150" cy="90" r="12" fill="#c8b4ff" opacity=".7"/><circle cx="44" cy="128" r="11" fill="#ff7ac6"/><circle cx="270" cy="62" r="9" fill="#22d3ee"/><circle cx="232" cy="176" r="7" fill="#ffd34d"/>
    <path d="M40 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM280 140l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd34d"/>
    <g stroke="#c8b4ff" stroke-width="3" fill="#1c1c2e"><path d="M70 172l28-16 28 16"/><circle cx="70" cy="172" r="8"/><circle cx="98" cy="156" r="8"/><circle cx="126" cy="172" r="8"/></g>`, "0 0 320 200", "hero");

  /* نشان‌های دستاورد: شش‌ضلعی با نماد */
  const medal = (symbol, unlocked) => make(`<path d="M50 4l40 23v46L50 96 10 73V27z" fill="${unlocked ? "#7b5cff" : "#3a3a52"}" stroke="${unlocked ? "#ffd34d" : "#55556e"}" stroke-width="5" stroke-linejoin="round"/>
    <g transform="translate(26 26) scale(2)"><path d="${ICONS[symbol]}" fill="none" stroke="${unlocked ? "#fff" : "#8b8ba7"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`, "0 0 100 100", "medal");

  /* رنگ ثابت هر نام */
  const tone = name => "av" + ([...String(name)].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7) % 8);

  window.TiaArt = { icon, sticker, stickers: Object.entries(STICKERS).map(([id, [label]]) => ({ id, label })), hero, medal, tone, svg: make };
})();
