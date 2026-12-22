// Per-video settings — BIRTHDAY CHALLENGE 2: host "Mia" (pigtails, gold tiara, pink heart top), blue party room, pink board.
const phoneShell = (inner) => `<div class="phone" style="height:700px;background:linear-gradient(#ff9ad5,#7a4cff)"><div style="position:absolute;top:28px;left:50%;width:120px;height:34px;margin-left:-60px;background:#000;border-radius:20px"></div>${inner}</div>`;
export const CFG = {
  keep: ["i", "i'll", "july", "february", "september", "may", "november", "march", "january", "june", "october", "tiktok"],
  caps: { tiktok: "TikTok" },
  crowdShift: 3,
  theme: { bg: "#0d2a5a", wall: ["#2f6fe0", "#4aa3ff"], floor: ["#fff2b8", "#ffe58a"], pillar: "#1f4fb0", strip: ["#d6f0ff", "#9cd8ff"], board: ["#ff8fd0", "#e8379a", "#8a0f5a"] },
  host: ({ makeChar, THREE, sm }) => {
    const h = makeChar({ skin: "#8a5a3c", hair: "pigtails", hairColor: "#1d1d22", bow: "#ffd23f", lashes: true, shirtColor: "#ff6fb5", sleeves: "short", pants: "#6fa8e8", shoes: "#ffffff", seed: 77,
      shirt: (g, w, h2) => { g.fillStyle = "#fff"; const x = w / 2, y = 120; g.beginPath(); g.moveTo(x, y + 50); g.bezierCurveTo(x - 85, y - 10, x - 50, y - 75, x, y - 30); g.bezierCurveTo(x + 50, y - 75, x + 85, y - 10, x, y + 50); g.fill();
        g.fillStyle = "#ff6fb5"; g.font = "900 34px sans-serif"; g.textAlign = "center"; g.fillText("MIA", x, y + 12); } });
    // gold tiara
    const gold = sm("#ffd23f", { metalness: 0.6, roughness: 0.25, emissive: "#ffb800", emissiveIntensity: 0.15 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 10, 40, Math.PI), gold); band.rotation.set(-Math.PI / 2 + 0.25, 0, 0); band.position.set(0, 1.42, 0.05); h.head.add(band);
    for (let i = -2; i <= 2; i++) { const a = (i / 2) * 1.1; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3 - Math.abs(i) * 0.06, 12), gold); sp.position.set(Math.sin(a) * 0.7, 1.58 - Math.abs(i) * 0.03, Math.cos(a) * 0.62); h.head.add(sp); }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), sm("#ff3d9a", { emissive: "#ff3d9a", emissiveIntensity: 0.6 })); gem.position.set(0, 1.52, 0.74); h.head.add(gem);
    return h;
  },
  dates: [["july", 1, "JULY", 7], ["february", 1, "FEBRUARY", 2], ["september", 1, "SEPTEMBER", 9], ["may", 1, "MAY", 5], ["november", 1, "NOVEMBER", 30], ["march", 1, "MARCH", 17], ["january", 1, "JANUARY", 22], ["june", 1, "JUNE", 6], ["october", 1, "OCTOBER", 31]],
  cues: { ouch: ["nooo", 1], life: ["one", 1], count1: ["one", 2], r2start: ["check", 1], r2hit: ["four", 1], app: ["tiktok", 1], surv: ["if", 5], legend: ["champion", 1], treatShot: ["if", 6], treatWord: ["ice", 1] },
  survOff: -0.1,
  legendTag: "CHAMPIONS!",
  treatText: "ICE CREAM!",
  countBtn: { label: "LIKE", done: "LIKED!", color: "#1d9bf0", dark: "#0b5c96" },
  r2: {
    html: phoneShell(`<div style="position:absolute;left:0;right:0;top:120px;text-align:center;color:#fff;font-weight:700;font-size:34px">Tuesday, June 9</div><div id="r2t" style="position:absolute;left:0;right:0;top:170px;text-align:center;color:#fff;font-weight:900;font-size:150px;letter-spacing:-0.03em"></div>
      <div style="position:absolute;left:60px;right:60px;top:420px;height:90px;border-radius:26px;background:rgba(255,255,255,0.3)"></div><div style="position:absolute;left:60px;right:60px;top:530px;height:90px;border-radius:26px;background:rgba(255,255,255,0.2)"></div>`),
    render(t, hit) { const roll = t < hit ? Math.floor(t * 16) % 10 : 4; document.getElementById("r2t").innerHTML = `10:3<span style="color:${t >= hit ? "#ff2a2a" : "#fff"}">${roll}</span>`; },
  },
  apps: [["#111111", "TikTok"], ["#25d366", "WhatsApp"], ["#e4405f", "Insta"], ["#fffc00", "Snap"]],
  app1Glyph: '<svg viewBox="0 0 74 74" width="74" height="74"><path d="M40 18v28a8 8 0 1 1-8-8" fill="none" stroke="#25f4ee" stroke-width="6" transform="translate(-2 1)"/><path d="M40 18v28a8 8 0 1 1-8-8" fill="none" stroke="#fe2c55" stroke-width="6" transform="translate(2 -1)"/><path d="M40 18v28a8 8 0 1 1-8-8M40 18c2 7 7 10 13 10" fill="none" stroke="#fff" stroke-width="6"/></svg>',
  prop: ({ THREE, sm }) => {
    const g = new THREE.Group();
    const coneTex = new THREE.MeshStandardMaterial({ color: "#e0a050", roughness: 0.7 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.7, 24), coneTex); cone.rotation.x = Math.PI; cone.position.y = -0.85; g.add(cone);
    for (const [y, col, x] of [[0.15, "#ffc0dd", 0], [0.75, "#7a4a2a", 0.05], [1.3, "#c6f7d6", -0.03]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 20), sm(col, { roughness: 0.6 })); b.position.set(x, y, 0); b.scale.y = 0.85; g.add(b); }
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), sm("#e8202a", { roughness: 0.2 })); cherry.position.y = 1.9; g.add(cherry);
    for (let i = 0; i < 14; i++) { const sp = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.12, 4, 6), sm(["#ff4f9a", "#4fd8ff", "#ffd23f"][i % 3])); sp.position.set(Math.cos(i) * 0.5, 0.2 + (i % 5) * 0.25, Math.sin(i * 1.7) * 0.4 + 0.3); sp.rotation.z = i; g.add(sp); }
    return g;
  },
  propPose: (p) => { p.position.set(30.0, 3.05, 2.0); p.rotation.set(0.15, 0, 0); p.scale.multiplyScalar(0.55); },
};
