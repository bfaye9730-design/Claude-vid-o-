// Per-video settings — BIRTHDAY CHALLENGE 3: host "Kai" (curly hair, glasses, headphones, red "K" hoodie), green party room, blue board.
export const CFG = {
  keep: ["i", "i'll", "december", "april", "august", "february", "september", "may", "march", "july", "november", "snapchat"],
  caps: { snapchat: "Snapchat" },
  crowdShift: 6,
  theme: { bg: "#0a3a22", wall: ["#16995a", "#2fd383"], floor: ["#d6ecff", "#bcdcff"], pillar: "#0f7a45", strip: ["#e0ffe9", "#9cffc6"], board: ["#5fc0ff", "#1f6fe8", "#0c3a99"] },
  host: ({ makeChar, THREE, sm }) => {
    const h = makeChar({ skin: "#f2c8a0", hair: "curly", hairColor: "#3b2414", glasses: true, shirtColor: "#e74c3c", sleeves: "long", pants: "#2c3e50", shoes: "#ffd23f", seed: 88,
      shirt: (g, w, h2) => { g.fillStyle = "#fff"; g.font = "900 120px sans-serif"; g.textAlign = "center"; g.fillText("K", w / 2, 170);
        g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 5; g.beginPath(); g.moveTo(104, 0); g.lineTo(100, 60); g.moveTo(152, 0); g.lineTo(156, 60); g.stroke(); } });
    // headphones
    const dark = sm("#22252e", { roughness: 0.35 }), cup = sm("#2ee6c8", { roughness: 0.3 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 12, 40, Math.PI), dark); band.position.set(0, 1.05, 0); h.head.add(band);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 24), cup); c.rotation.z = Math.PI / 2; c.position.set(s * 0.82, 0.95, 0); h.head.add(c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 24), dark); r.rotation.z = Math.PI / 2; r.position.set(s * 0.95, 0.95, 0); h.head.add(r); }
    return h;
  },
  dates: [["december", 1, "DECEMBER", 1], ["april", 1, "APRIL", 20], ["august", 1, "AUGUST", 15], ["february", 1, "FEBRUARY", 14], ["september", 1, "SEPTEMBER", 3], ["may", 1, "MAY", 28], ["march", 1, "MARCH", 10], ["july", 1, "JULY", 23], ["november", 1, "NOVEMBER", 5]],
  cues: { ouch: ["oof", 1], life: ["second", 1], count1: ["one", 1], r2start: ["look", 1], r2hit: ["white", 1], app: ["snapchat", 1], surv: ["survived", 1], legend: ["pro", 1], treatShot: ["if", 5], treatWord: ["burger", 1] },
  survOff: -0.35,
  legendTag: "PROS!",
  treatText: "BURGER TIME!",
  countBtn: { label: "SUBSCRIBE", done: "SUBSCRIBED", color: "#ff0033", dark: "#9a0020" },
  r2: {
    html: `<svg id="shoe" viewBox="0 0 420 260" width="680" height="420" style="position:absolute;left:140px;top:120px">
      <path d="M30 170 C30 120 60 70 120 60 L170 50 C190 90 230 110 280 120 C340 130 390 140 400 180 L400 205 L30 205 Z" fill="#ffffff" stroke="#222" stroke-width="8" stroke-linejoin="round"/>
      <path d="M22 205 L408 205 L408 235 C300 245 120 245 22 235 Z" fill="#eaeaea" stroke="#222" stroke-width="8" stroke-linejoin="round"/>
      <path d="M150 70 L230 120 M165 62 L245 112 M180 56 L262 108" stroke="#222" stroke-width="7" stroke-linecap="round"/>
      <path d="M60 165 C120 150 200 160 260 175" fill="none" stroke="#c8c8d0" stroke-width="10" stroke-linecap="round"/></svg>
      <div id="shoeQ" class="big" style="top:560px;font-size:92px">WHITE SHOES?</div>`,
    render(t, hit, { seg }) { const k = seg(t, hit, 0.15); const s = document.getElementById("shoe"); s.style.transform = `rotate(${Math.sin(t * 5) * 3}deg) scale(${1 + 0.08 * k * Math.abs(Math.sin(t * 12))})`;
      s.style.filter = k > 0 ? `drop-shadow(0 0 ${20 * k}px #fff)` : "none"; document.getElementById("shoeQ").style.color = k > 0 ? "#ffe14d" : "#fff"; },
  },
  apps: [["#fffc00", "Snap"], ["#25d366", "WhatsApp"], ["#e4405f", "Insta"], ["#111111", "TikTok"]],
  app1Glyph: '<svg viewBox="0 0 74 74" width="74" height="74"><path d="M37 16c9 0 13 7 13 14v6l5 1-4 4c2 5 6 7 9 8-3 2-6 2-8 3-1 2-1 4-3 4-3 0-5-2-12-2s-9 2-12 2c-2 0-2-2-3-4-2-1-5-1-8-3 3-1 7-3 9-8l-4-4 5-1v-6c0-7 4-14 13-14z" fill="#fff" stroke="#222" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  prop: ({ THREE, sm }) => {
    const g = new THREE.Group();
    const bun = sm("#e39a45", { roughness: 0.55 });
    const top = new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bun); top.scale.y = 0.6; top.position.y = 0.55; g.add(top);
    for (let i = 0; i < 12; i++) { const se = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), sm("#fff3d0")); const a = i * 2.4, r = 0.3 + (i % 4) * 0.17; se.position.set(Math.cos(a) * r, 0.55 + 0.6 * Math.sqrt(Math.max(0, 1 - (r / 1.1) ** 2)) + 0.02, Math.sin(a) * r); se.scale.set(1, 0.5, 1.6); g.add(se); }
    const layers = [[0.42, 0.14, "#3fbf3f", 1.18], [0.3, 0.1, "#ff5a3a", 1.05], [0.14, 0.12, "#ffcc33", 1.15], [-0.02, 0.26, "#5a2e16", 1.08], [-0.22, 0.24, "#e39a45", 1.08]];
    for (const [y, hgt, col, r] of layers) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hgt, 32), sm(col, { roughness: 0.6 })); m.position.y = y; g.add(m); }
    return g;
  },
  propPose: (p) => { p.position.set(30.0, 3.3, 1.9); p.rotation.set(0.35, 0, 0); p.scale.multiplyScalar(0.68); },
};
