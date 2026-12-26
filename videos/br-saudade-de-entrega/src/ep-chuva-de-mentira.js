// ===== CHUVA DE MENTIRA — every lie makes it rain on your head =====
const KEEP_CASE = new Set(["duda", "caio", "enxuto", "solzinho"]);
window.KIDNAME = "DUDA";
// ---------- characters ----------
const duda = addCh(makeChar({ skin: "#c48a5e", hair: "pigtails", hairColor: "#3b2414", bow: "#ffcc00", lashes: true, shirtColor: "#f3c623", sleeves: "short", pants: "#1f4fd1", shoes: "#ffffff", seed: 51,
  shirt: (g, w, h) => { g.fillStyle = "#ff8a00"; g.beginPath(); g.arc(w / 2, 130, 34, 0, 7); g.fill(); g.strokeStyle = "#ff8a00"; g.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 44, 130 + Math.sin(a) * 44); g.lineTo(w / 2 + Math.cos(a) * 62, 130 + Math.sin(a) * 62); g.stroke(); } } }));
const caio = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#141414", shirtColor: "#3a78c0", pants: "#2c2c35", shoes: "#ffffff", seed: 52,
  shirt: (g, w, h) => { g.fillStyle = "rgba(20,40,90,0.35)"; for (let i = 0; i < 14; i++) g.fillRect((i * 53) % w, (i * 37) % h, 16, 26); } }));
const pref = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#7a7a7a", shirtColor: "#1d1d22", sleeves: "long", pants: "#1d1d22", shoes: "#111", seed: 53,
  shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#16a34a"; g.save(); g.translate(w / 2, h / 2); g.rotate(-0.6); g.fillRect(-200, -16, 400, 18); g.fillStyle = "#f3c623"; g.fillRect(-200, 2, 400, 14); g.restore(); } }));
const fada = addCh(makeChar({ skin: "#f3d2b6", hair: "long", hairColor: "#ff8fc8", lashes: true, shirtColor: "#c77dff", sleeves: "short", pants: "#c77dff", shoes: "#ffffff", seed: 54 }));
const vend = addCh(makeChar({ skin: "#d9a074", hair: "short", hairColor: "#2b1a12", shirtColor: "#f39c12", sleeves: "short", pants: "#2c2c35", shoes: "#3a2a1a", seed: 55,
  shirt: (g, w, h) => { g.strokeStyle = "#ffd700"; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, 10, 70, 0.3, 2.84); g.stroke(); g.fillStyle = "#ffd700"; g.font = "bold 60px sans-serif"; g.textAlign = "center"; g.fillText("$", w / 2, 120); } }));
const aluno = addCh(makeChar({ skin: "#efc39b", hair: "spiky", hairColor: "#c8502a", shirtColor: "#e53935", pants: "#2f4f9a", shoes: "#ffffff", seed: 56 }));
const vo = addCh(makeChar({ skin: "#e8b48a", hair: "bun", hairColor: "#f2f2f2", glasses: true, lashes: true, shirtColor: "#9b59b6", sleeves: "long", pants: "#4a3a5a", shoes: "#5a3a2a", seed: 57,
  shirt: (g, w, h) => { g.fillStyle = "#ffffff"; for (let i = 0; i < 10; i++) { g.beginPath(); g.arc((i * 71) % w, (i * 47) % h, 9, 0, 7); g.fill(); } } }));
const pai = addCh(makeChar({ skin: "#b9855a", hair: "short", hairColor: "#1b1b1b", shirtColor: "#2e86de", pants: "#34344f", shoes: "#3a2a1a", seed: 58 }));
const mae = addCh(makeChar({ skin: "#c9916a", hair: "long", hairColor: "#4a2a14", lashes: true, shirtColor: "#e84393", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 59 }));
const filho = addCh(makeChar({ skin: "#b9855a", hair: "short", hairColor: "#1b1b1b", shirtColor: "#2ecc71", pants: "#2c2c35", shoes: "#fff", seed: 60 }));
const prof = addCh(makeChar({ skin: "#f0c49a", hair: "curly", hairColor: "#d35400", lashes: true, shirtColor: "#16a085", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 61 }));
const POLI = (g, w, h) => { g.fillStyle = "#fff"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("POLÍCIA", w / 2, 120); };
const cop1 = addCh(makeChar({ skin: "#a8754e", hair: "short", hairColor: "#111", shirtColor: "#1f3f9a", pants: "#1a1a2a", shoes: "#111", seed: 62, shirt: POLI }));
const cop2 = addCh(makeChar({ skin: "#f0c49a", hair: "short", hairColor: "#5a3a22", shirtColor: "#1f3f9a", pants: "#1a1a2a", shoes: "#111", seed: 63, shirt: POLI }));
const CRC = [["#e74c3c", "#f3cfae", "short", "#3b2414"], ["#27ae60", "#8a5a3a", "curly", "#111"], ["#8e44ad", "#efc39b", "long", "#e0b040"], ["#f1c40f", "#c48a5e", "spiky", "#1b1b1b"],
  ["#1abc9c", "#6f4a32", "bun", "#111"], ["#e67e22", "#f0c49a", "short", "#7a4a2a"], ["#34495e", "#d9a074", "long", "#2b1a12"], ["#ff6f91", "#a8754e", "pigtails", "#111"]];
const crowd = CRC.map(([sc, sk, hr, hc], i) => addCh(makeChar({ skin: sk, hair: hr, hairColor: hc, lashes: hr === "long" || hr === "bun" || hr === "pigtails", shirtColor: sc, pants: ["#2c2c35", "#2f4f9a", "#3a3a4a"][i % 3], shoes: "#fff", seed: 70 + i })));
const [h1, h2] = [crowd[0], crowd[3]];
// fairy wings + wand
{ const wm = new THREE.MeshStandardMaterial({ color: "#e8d4ff", transparent: true, opacity: 0.75, side: THREE.DoubleSide, emissive: "#c9a4ff", emissiveIntensity: 0.4 });
  const W = new THREE.Group(); for (const s of [-1, 1]) { const w_ = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), wm); w_.scale.set(0.7, 1.2, 1); w_.position.set(s * 0.9, 1.3, -0.55); w_.rotation.set(0, s * 0.5, s * -0.5); W.add(w_); }
  addExtra(fada, "wings", W, fada.torso);
  const wd = new THREE.Group(); const st = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), sm("#ffffff")); st.position.y = -2.4; wd.add(st);
  const star = mesh(new THREE.OctahedronGeometry(0.32, 0), sm("#ffd700", { emissive: "#ffcc00", emissiveIntensity: 0.9 })); star.position.y = -3.3; wd.add(star); addExtra(fada, "wand", wd, fada.arms[1]); }
// frog on Caio's hair
{ const F_ = new THREE.Group(); const gm = sm("#4cbb17", { roughness: 0.35 }); const b = rbm(0.62, 0.34, 0.55, gm, 0.14); F_.add(b);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.13, 16, 12), gm); e.position.set(s * 0.17, 0.2, 0.18); F_.add(e); const w_ = mesh(new THREE.SphereGeometry(0.09, 12, 10), sm("#fff")); w_.position.set(s * 0.17, 0.24, 0.27); F_.add(w_); const p_ = mesh(new THREE.SphereGeometry(0.045, 10, 8), sm("#111")); p_.position.set(s * 0.17, 0.25, 0.35); F_.add(p_); }
  const m_ = mesh(new THREE.BoxGeometry(0.34, 0.03, 0.02), sm("#1a5a0a")); m_.position.set(0, 0.02, 0.28); F_.add(m_);
  F_.position.set(0.1, 1.78, 0.15); addExtra(caio, "frog", F_); }
// professor's huge hair
prof.head.children[2].scale.set(1.55, 1.45, 1.55);
// ---------- top hat (mayor) ----------
const HATM = sm("#141414", { roughness: 0.4 });
const SPONGE_T = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f5d33a"; g.fillRect(0, 0, w, h); g.fillStyle = "#c9a21a"; for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse((i * 89) % w, (i * 53) % h, 6 + (i % 4) * 3, 4 + (i % 3) * 3, 0, 0, 7); g.fill(); } });
function makeHat() {
  const g = new THREE.Group(); const top = mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.5, 32), HATM); top.position.y = 0.75; g.add(top);
  const brim = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 32), HATM); g.add(brim);
  const band = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.22, 32), sm("#16a34a")); band.position.y = 0.2; g.add(band); return g;
}
const HAT = addExtra(pref, "hat", makeHat()); HAT.position.y = 1.5;
const HAT2 = prop(makeHat());
function spongeHat(on) { HATM.color.set(on ? "#ffffff" : "#141414"); HATM.map = on ? SPONGE_T : null; HATM.needsUpdate = true; }
RESETS.push(() => spongeHat(false));
// ---------- clouds with rain ----------
const DROPM = new THREE.MeshBasicMaterial({ color: "#8fc4ff", transparent: true, opacity: 0.8, toneMapped: false });
const BOLT_T = cvTex(128, 512, (g, w, h) => { g.strokeStyle = "#fff6a0"; g.lineWidth = 16; g.lineJoin = "miter"; g.shadowColor = "#ffe000"; g.shadowBlur = 18; g.beginPath(); g.moveTo(70, 0); g.lineTo(40, 170); g.lineTo(84, 190); g.lineTo(36, 360); g.lineTo(80, 380); g.lineTo(50, 512); g.stroke(); });
const CLOUDS = [];
for (let k = 0; k < 9; k++) {
  const g = prop(new THREE.Group()); const cm = sm("#eef2f6", { roughness: 0.9 }); const puffs = new THREE.Group(); g.add(puffs);
  for (const [x, y, z, r] of [[0, 0, 0, 0.75], [0.75, -0.1, 0.1, 0.6], [-0.75, -0.1, 0, 0.6], [0.3, 0.35, -0.1, 0.55], [-0.35, 0.3, 0.15, 0.5], [1.25, -0.2, 0, 0.42], [-1.25, -0.2, 0.05, 0.42]]) { const p = mesh(new THREE.SphereGeometry(r, 20, 14), cm); p.position.set(x, y, z); puffs.add(p); }
  const drops = []; for (let i = 0; i < 46; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 4), DROPM); g.add(d); drops.push({ m: d, x: ((i * 37) % 23) / 23 * 2.4 - 1.2, z: ((i * 53) % 19) / 19 * 1.2 - 0.6, o: ((i * 71) % 97) / 97 }); }
  const bm = new THREE.MeshBasicMaterial({ map: BOLT_T, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false });
  const bolt = new THREE.Group(); for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.6), bm); b.rotation.y = r; bolt.add(b); } bolt.position.y = -2.0; g.add(bolt);
  CLOUDS.push({ g, cm, drops, bolt });
}
const BOLTL = prop(new THREE.PointLight("#fff2b0", 0, 30, 1.2));
// i: cloud index, pos: world position of the cloud, o: { s scale, rain 0..1, dark 0..1, bolt, ground y }
function cloudAt(i, pos, t, o = {}) {
  const C_ = CLOUDS[i], s = o.s ?? 1, rain = o.rain ?? 1, dark = o.dark ?? 0.4, gy = o.ground ?? 0;
  C_.g.visible = true; C_.g.position.copy(pos); C_.g.scale.setScalar(s);
  C_.cm.color.set("#eef2f6").lerp(new THREE.Color("#3b4252"), dark);
  const L = Math.max(0.5, (pos.y - gy) / s - 0.4), n = Math.round(C_.drops.length * rain);
  C_.drops.forEach((d, j) => { d.m.visible = j < n; const y = -0.4 - ((t * (5 + rain * 4) / s * 1.6 + d.o * L) % L); d.m.position.set(d.x, y, d.z); });
  const fl = o.bolt && Math.sin(t * 11) > 0.55 && Math.sin(t * 3.1) > -0.2; C_.bolt.visible = !!fl;
  if (fl) { BOLTL.visible = true; BOLTL.position.copy(pos); BOLTL.intensity = 60; }
}
function cloudCh(i, ch, t, o = {}) { ch.root.updateMatrixWorld(true); const p = headC(ch).add(V(0, (o.up ?? 2.0) * ch.scale, 0)); cloudAt(i, p, t, { s: (o.s ?? 0.9) * ch.scale, ground: ch.root.position.y, ...o }); }
// ---------- umbrellas ----------
function makeUmb(col) {
  const g = new THREE.Group(); const can = mesh(new THREE.ConeGeometry(1.7, 0.75, 8, 1, true), sm(col, { side: THREE.DoubleSide, roughness: 0.6 })); can.position.y = 0; g.add(can);
  const st = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 8), sm("#333")); st.position.y = -1.2; g.add(st);
  const hd = mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 16, Math.PI), sm("#333")); hd.position.set(0.18, -2.6, 0); hd.rotation.z = Math.PI; g.add(hd); g.userData.can = can; return g;
}
const UMBS = ["#e53935", "#1f6fe0", "#f3c623", "#16a34a", "#8e44ad", "#ff6f91"].map((c_) => prop(makeUmb(c_)));
const BIGUMB = prop(makeUmb("#111111"));
function umbCh(k, ch, t, o = {}) { ch.root.updateMatrixWorld(true); const u = o.big ? BIGUMB : UMBS[k]; u.visible = true; u.scale.setScalar((o.s ?? 1) * ch.scale); const p = headC(ch).add(V(0, (o.up ?? 1.9) * ch.scale, 0)); u.position.copy(p); u.rotation.set(0, 0, o.tilt || 0); u.userData.can.rotation.x = o.inside ? Math.PI : 0; u.userData.can.position.y = o.inside ? 0.35 : 0; ch.arms[1].rotation.set(-2.75, 0, 0.35); }
// ---------- sun over Duda ----------
const SUN = prop(new THREE.Group());
{ const c_ = mesh(new THREE.SphereGeometry(0.42, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffd23f", toneMapped: false })); SUN.add(c_);
  for (let i = 0; i < 10; i++) { const r = mesh(new THREE.ConeGeometry(0.1, 0.45, 8), new THREE.MeshBasicMaterial({ color: "#ffb000", toneMapped: false })); const a = (i / 10) * 6.283; r.position.set(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0); r.rotation.z = a - Math.PI / 2; SUN.add(r); } }
function sunCh(ch, t) { ch.root.updateMatrixWorld(true); SUN.visible = true; SUN.position.copy(headC(ch).add(V(0, 1.9 * ch.scale, 0))); SUN.rotation.z = t * 0.8; SUN.scale.setScalar(ch.scale); }
// ---------- puddle, rainbow, money, stage, bunting ----------
const PUD = prop(mesh(new THREE.CircleGeometry(1, 40), sm("#5aa9e6", { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85 }), false));
function puddle(set, x, z, r) { PUD.visible = true; PUD.position.set(X[set] + x, 0.04, z); PUD.rotation.x = -Math.PI / 2; PUD.scale.set(r, r * 0.75, 1); }
const RAINBOW = prop(new THREE.Group());
["#e53935", "#ff8a00", "#f3c623", "#16a34a", "#1f6fe0", "#8e44ad"].forEach((col, i) => { const t_ = mesh(new THREE.TorusGeometry(5 - i * 0.35, 0.18, 8, 48, Math.PI), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), false); RAINBOW.add(t_); });
const CASH_T = cvTex(160, 80, (g, w, h) => { g.fillStyle = "#5fb36a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f7a3a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#1f5a2a"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("R$", w / 2, 54); });
const CASH = Array.from({ length: 16 }, () => prop(mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshStandardMaterial({ map: CASH_T, side: THREE.DoubleSide }), false)));
function cashFall(set, x, y, z, t, spread = 1.6) { CASH.forEach((m, i) => { m.visible = true; const k = (t * 0.6 + i / CASH.length) % 1; m.position.set(X[set] + x + Math.sin(i * 2.1 + t) * spread * k, y - k * y * 0.95, z + Math.cos(i * 1.3) * spread * k * 0.6); m.rotation.set(t * 3 + i, t * 2 + i * 0.7, i); }); }
const JAR = prop(new THREE.Group());
{ const b = rbm(1.6, 1.3, 1.2, sm("#c0392b", { roughness: 0.5 }), 0.12); b.position.y = 0.65; JAR.add(b);
  const l = mesh(new THREE.PlaneGeometry(1.4, 0.7), sm("#fff", { map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#fff3c4"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0392b"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("FESTA", w / 2, 52); g.fillText("JUNINA", w / 2, 96); }) }), false); l.position.set(0, 0.7, 0.61); JAR.add(l);
  const sl = mesh(new THREE.BoxGeometry(0.7, 0.04, 0.12), sm("#111")); sl.position.y = 1.31; JAR.add(sl); }
const STAGE = prop(new THREE.Group());
{ const base = rbm(9, 1.6, 5, sm("#7a4a2a", { roughness: 0.7 }), 0.06); base.position.y = 0.8; STAGE.add(base);
  const cloth = mesh(new THREE.PlaneGeometry(9, 1.4), sm("#16a34a"), false); cloth.position.set(0, 0.8, 2.52); STAGE.add(cloth);
  const stripe = mesh(new THREE.PlaneGeometry(9, 0.3), sm("#f3c623"), false); stripe.position.set(0, 0.8, 2.53); STAGE.add(stripe);
  const ms = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), sm("#222", { metalness: 0.6 })); ms.position.set(0, 2.9, 1.2); STAGE.add(ms);
  const mic = mesh(new THREE.SphereGeometry(0.16, 12, 10), sm("#333")); mic.position.set(0, 4.25, 1.2); STAGE.add(mic);
  for (const x of [-4, 4]) { const st = mesh(new THREE.BoxGeometry(1.2, 0.8, 1.2), sm("#c9a26b")); st.position.set(x * 0.6, 0.4, 3.4); } }
const STAGE_Z = -74, STAGE_Y = 1.6;
const BUNT = prop(new THREE.Group());
{ const cols = ["#e53935", "#1f6fe0", "#f3c623", "#16a34a", "#ff6f91", "#ff8a00"];
  for (let r = 0; r < 5; r++) { const z = -48 - r * 7; for (let i = 0; i < 26; i++) { const x = -10 + i * 0.8; const y = 9.2 - Math.sin((i / 25) * Math.PI) * 1.4;
    const tri = new THREE.Shape(); tri.moveTo(-0.3, 0); tri.lineTo(0.3, 0); tri.lineTo(0, -0.6); tri.lineTo(-0.3, 0);
    const m = mesh(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: cols[(i + r) % 6], side: THREE.DoubleSide }), false); m.position.set(x, y, z); BUNT.add(m); } } }
const TOWN = () => { BUNT.visible = true; };
const STAGEON = () => { STAGE.visible = true; STAGE.position.set(0, 0, STAGE_Z); BUNT.visible = true; };
// pavê on the table
const PAVE = prop(new THREE.Group());
{ const d = mesh(new THREE.CylinderGeometry(0.9, 0.8, 0.12, 24), sm("#ffffff")); PAVE.add(d); for (const [y, col] of [[0.18, "#f3e2b3"], [0.38, "#6b3a1f"], [0.58, "#f8eed0"], [0.74, "#5a2e14"]]) { const l = mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 24), sm(col)); l.position.y = y; PAVE.add(l); } }
RESETS.push(() => { BOLTL.intensity = 0; HAT2.scale.set(1, 1, 1); pref.head.children[2].scale.set(1, 1, 1); CLOUDS[7].g.children[0].visible = true; });
// helpers
const WET = { eyes: "sad", mouth: "frown", brows: "sad" };
const SUS = { eyes: "squint", mouth: "flat", brows: "angry" };
const SMUG = { eyes: "happy", mouth: "smile" };
const fly = (ch, set, x, y, z, ry, t) => { put(ch, set, x, y + Math.sin(t * 2.4) * 0.25, z, ry); ch.extras.wings.visible = true; ch.extras.wings.children.forEach((w_, j) => { w_.rotation.y = (j ? 1 : -1) * (0.5 + Math.sin(t * 18) * 0.35); }); ch.legs[0].rotation.x = 0.25; ch.legs[1].rotation.x = 0.1; };
const wand = (ch, up = true) => { ch.extras.wand.visible = true; ch.arms[1].rotation.set(up ? -2.6 : -1.3, 0, 0.2); };
const hat = () => { pref.extras.hat.visible = true; };
const STR = (set, z0, t, sp = 0.6) => { // background walkers on the street
  const ws = [crowd[5], crowd[6], crowd[7]]; ws.forEach((w, i) => { const dir = i % 2 ? 1 : -1; put(w, set, -3.5 + i * 3.2, 0, z0 - 10 + dir * ((t * 2 * sp + i * 4) % 16) - dir * 8, dir > 0 ? 0 : Math.PI, KS * 1.15); walk(w, t + i, sp); }); };

// ===== P1 — the rule =====
S(0, "town", "day", 42, C("town", [3.6, 5.6, 15.5], [0, 5.0, 0], [3.0, 5.4, 13.6], [0, 5.0, 0]), (lt) => {
  TOWN(); put(h1, "town", 0, 0, 0, 0.15); idle(h1, lt);
  const r = clamp((lt - (c("chove") - 0.1)) * 1.5, 0, 1);
  if (r <= 0) talk(h1, lt, { eyes: "happy", mouth: "grin" }); else h1.face(WET);
  if (r > 0) cloudCh(0, h1, lt, { rain: r, dark: 0.35, s: 0.9 });
  STR("town", -6, lt);
  return [B(h1, "Adorei o presente! 😁", 0.15, { size: 40 }), BP(V(0, 9.6, 0), "💧💧", c("chove") + 0.2, { size: 46 })];
});
S(c("uma") - 0.1, "town", "day", 40, F(aluno, { d: 6.6, d1: 5.8, yaw: 0.2, dy: 1.6, ly: 1.3 }), (lt) => {
  TOWN(); put(aluno, "town", 2.0, 0, -8, -0.2, KS); idle(aluno, lt); const t0 = c("uma") - 0.1;
  if (lt < 0.5) talk(aluno, lt, SMUG); else aluno.face({ eyes: "open", mouth: "o" });
  cloudCh(1, aluno, lt, { rain: lt < 0.5 ? 0 : 0.25, dark: 0.15, s: 0.8 });
  return [B(aluno, "Escovei os dentes! 😇", 0.0, { size: 38 }), BP(V(2.0, 2.0, -8), "garoa 🌦️", c("garoa") - t0, { kind: "green", size: 40 })];
});
S(c("uma", 3) - 0.1, "town", "day", 40, F(h2, { d: 7.0, d1: 6.2, yaw: -0.25, dy: 1.8, ly: 1.5 }), (lt) => {
  TOWN(); put(h2, "town", -1.5, 0, -14, 0.25); idle(h2, lt); const t0 = c("uma", 3) - 0.1;
  const big = lt > c("tempestade") - t0 - 0.2;
  if (!big) talk(h2, lt, SMUG); else h2.face({ eyes: "wide", mouth: "open", brows: "sad" });
  cloudCh(2, h2, lt, { rain: big ? 1 : 0, dark: big ? 0.9 : 0.3, s: 1.3, bolt: big });
  return [B(h2, "Eu nunca comi o bolo! 🍰", 0.0, { size: 38 }), BP(V(-1.5, 1.6, -14), "TEMPESTADE ⛈️", c("tempestade") - t0, { kind: "red", size: 44 })];
});
S(c("tudo") - 0.1, "town", "day", 44, F(fada, { d: 4.0, d1: 3.4, yaw: 0.3, dy: -0.5, ly: 0.2 }), (lt) => {
  TOWN(); fly(fada, "town", 0, 3.0, -10, 0.1, lt); wand(fada); fada.face({ eyes: "happy", mouth: "smile" });
  return [B(fada, "fada do tempo ✨", 0.3, { kind: "green", size: 40 })];
});
S(c("ha") - 0.1, "town", "morning", 42, C("town", [0, 5.6, -70], [0, 6.0, -86], [0, 5.2, -72], [0, 6.4, -86]), (lt) => {
  fly(fada, "town", 2.4, 2.6, -86, -0.5, lt); fada.face(JOY); put(pref, "town", -2.0, 0, -86, 0.4); hat(); idle(pref, lt); talk(pref, lt, SMUG); pref.arms[1].rotation.set(-2.4, 0, -0.2);
  RAINBOW.visible = true; RAINBOW.position.set(0, 7.0, -92); RAINBOW.scale.setScalar(0.4 + clamp(lt * 0.8, 0, 0.6));
  return [B(pref, "Prometo um arco-íris! 🌈", 0.4, { size: 38 })];
});
S(c("e") - 0.1, "town", "morning", 40, F(fada, { d: 3.8, d1: 3.2, yaw: -0.3, dy: 0.1, ly: 0.4 }), (lt) => {
  fly(fada, "town", 2.4, 2.6, -86, -0.5, lt); fada.face({ ...ANGRY, mouth: "frown" });
  umbCh(1, fada, lt, { inside: true, tilt: 0.5, up: 1.6, s: 0.8 });
  return [B(fada, "😤", 0.5, { size: 54 })];
});
S(c("entao") - 0.1, "town", "night", 46, C("town", [0, 9, 12], [0, 8, -20], [0, 11, 16], [0, 9, -20]), (lt) => {
  fly(fada, "town", 0, 9.0, -6, 0, lt); wand(fada); fada.face({ ...ANGRY, mouth: "open" });
  fada.root.updateMatrixWorld(true); glowFlow(handPos(fada, 1).add(V(0, 1.3, 0)), V(0, 16, -40), lt);
  for (let i = 0; i < 4; i++) cloudAt(3 + i, V(-9 + i * 6, 15 + (i % 2), -22 - i * 8), lt, { s: 2.4, rain: clamp(lt - 0.6, 0, 1), dark: 0.85, bolt: i % 2 === 0 && lt > 1, ground: 0 });
  return [B(fada, "🪄⚡", 0.3, { size: 50 })];
});
// ===== P2 — gags =====
S(c("desde") - 0.1, "town", "day", 40, F(vend, { d: 4.6, d1: 4.0, yaw: 0.35, dy: 0.6, ly: 0.4 }), (lt) => {
  TOWN(); put(vend, "town", 3.0, 0, -4, -0.3); idle(vend, lt); laugh(vend, lt);
  umbCh(2, vend, lt, { s: 1.0 }); for (let i = 0; i < 4; i++) { const u = UMBS[3 + (i % 3)]; if (i < 3) { u.visible = true; u.scale.setScalar(0.7); u.position.set(X.town + 0.6 + i * 1.3, 2.6, -5.5); u.rotation.set(0, 0, 0.3 - i * 0.3); u.userData.can.rotation.x = 0; u.userData.can.position.y = 0; } }
  return [B(vend, "R$ 500 cada! 💰", 0.3, { kind: "gold", size: 40 }), BP(V(X.town + 3.0, 1.0, -4), "milionário 🤑", c("milionarios") - c("desde"), { kind: "green", size: 38 })];
});
S(c("os", 2) - 0.1, "town", "day", 40, C("town", [3.0, 4.6, -18.0], [-5.0, 3.6, -23.4], [2.4, 4.4, -18.6], [-5.0, 3.6, -23.4]), (lt) => {
  TOWN(); const t0 = c("os", 2) - 0.1, tw = c("chegam") - t0;
  put(aluno, "town", -4.0 - Math.max(0, lt - tw) * 1.6, 0, -22.5 - Math.max(0, lt - tw) * 0.6, -2.1, KS);
  if (lt < tw) { idle(aluno, lt); talk(aluno, lt, SMUG); } else { walk(aluno, lt, 0.8); aluno.face(WET); }
  cloudCh(1, aluno, lt, { rain: lt < tw - 0.6 ? 0 : 1, dark: 0.8, s: 0.85, bolt: lt > tw });
  return [B(aluno, "O cachorro comeu meu dever! 🐶", 0.1, { size: 34, life: tw - 0.1 }), B(aluno, "💦", tw + 0.4, { size: 50 })];
});
const FAM = (lt) => { sitOn(vo, REF.chairSide, -Math.PI / 2); sitOn(pai, REF.chairMom, 0); sitOn(mae, REF.chairLily, Math.PI); put(filho, "house", -6.4, 0, 0.8, Math.PI / 2, KS); idle(filho, lt); PAVE.visible = true; PAVE.position.set(X.house, REF.tableTop + 0.06, 0.6); };
S(c("e", 2) - 0.1, "house", "day", 40, F(vo, { d: 4.0, d1: 3.5, yaw: 0.4, dy: 0.1, ly: -0.3 }), (lt) => {
  FAM(lt); talk(vo, lt, { eyes: "happy", mouth: "smile" }); vo.arms[1].rotation.set(-1.2, 0, 0.2); [pai, mae, filho].forEach((p) => p.face({ eyes: "wide", mouth: "flat" }));
  return [B(vo, "Tá bom o meu pavê? 🍮", 0.3, { size: 40 })];
});
S(c("a", 3) - 0.1, "house", "day", 50, C("house", [0.6, 9.0, 10.0], [0, 4.4, -3.0], [0.4, 8.8, 9.2], [0, 4.4, -3.0]), (lt) => {
  sitOn(vo, REF.chairSide, -Math.PI / 2); vo.face(SMUG); PAVE.visible = true; PAVE.position.set(X.house, REF.tableTop + 0.06, 0.6); const open = lt > 0.5;
  [[pai, -3.0, 1], [mae, 0, 1], [filho, 3.0, KS]].forEach(([p, x, sc], i) => { put(p, "house", x, 0, -7.2, 0, sc); idle(p, lt + i); talk(p, lt + i, { eyes: "happy", mouth: "grin" }); if (open) umbCh(i, p, lt, { s: 0.75, up: 1.3 }); cloudCh(i, p, lt, { s: 0.7, up: open ? 3.0 : 2.0, rain: clamp(lt - 0.3, 0, 1), dark: 0.5 }); });
  return [B(pai, "Delícia! 😋", 0.1, { size: 36, life: 1.2 }), B(mae, "Maravilhoso! 😋", 0.25, { size: 36, life: 1.2 })];
});
// ===== P3 — Duda =====
S(c("eu") - 0.1, "town", "day", 40, F(duda, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.5, ly: 0.5 }), (lt) => {
  TOWN(); put(duda, "town", 0, 0, 4, 0.2, KS); idle(duda, lt); duda.face(JOY); sunCh(duda, lt);
  return [B(duda, "Duda, 11 anos", 0.4, { kind: "green", size: 42 })];
});
S(c("porque") - 0.1, "town", "day", 40, F(duda, { d: 3.0, d1: 2.6, yaw: -0.25, dy: 0.4, ly: 0.4 }), (lt) => {
  TOWN(); put(duda, "town", 0, 0, 4, 0.2, KS); idle(duda, lt, 0.4); duda.face({ eyes: "open", mouth: "smile" }); sunCh(duda, lt); duda.arms[0].rotation.set(0, 0, 0.3); duda.arms[1].rotation.set(0, 0, -0.3);
  return [B(duda, "0 mentiras ☀️", 0.6, { kind: "gold", size: 44 })];
});
S(c("quando", 2) - 0.1, "town", "day", 40, C("town", [3.0, 5.0, -9.6], [-5.0, 3.6, -19.6], [2.6, 4.8, -10.4], [-5.0, 3.6, -19.6]), (lt) => {
  TOWN(); const t0 = c("quando", 2) - 0.1, td = c("eu", 4) - t0;
  put(prof, "town", -6.2, 0, -19.0, 1.2); idle(prof, lt); put(duda, "town", -3.8, 0, -20.2, -1.4, KS); idle(duda, lt); sunCh(duda, lt);
  if (lt < td) { talk(prof, lt, { eyes: "happy", mouth: "smile" }); prof.arms[1].rotation.set(-2.9, 0, -0.4); duda.face(FLAT); }
  else { prof.face({ eyes: "wide", mouth: "o", brows: "sad" }); talk(duda, lt, { eyes: "open", mouth: "flat" }); }
  return [B(prof, "Gostou do meu cabelo novo? 💇‍♀️", 0.1, { size: 34, life: td }), B(duda, "Parece uma vassoura. 🧹", td + 0.1, { size: 38 })];
});
S(c("na", 3) - 0.1, "town", "day", 42, C("town", [4.4, 4.8, -14.0], [-1.0, 3.2, -24.0], [3.8, 4.6, -15.2], [-1.0, 3.2, -24.0]), (lt) => {
  TOWN(); put(duda, "town", -1.0, 0, -24.0, 0.6, KS); idle(duda, lt); duda.face(SMUG); sunCh(duda, lt);
  [crowd[1], crowd[2], crowd[4]].forEach((k, i) => { put(k, "town", -4.6 + i * 1.6, 0, -27.2 + i * 0.4, 0.5, KS * 1.05); laugh(k, lt, i); point(k, 1); cloudCh(4 + i, k, lt, { s: 0.6, rain: 0.6, dark: 0.45 }); });
  return [B(crowd[2], "Solzinho! ☀️😂", 0.4, { size: 40 })];
});
S(c("meu", 3) - 0.1, "town", "day", 40, F(caio, { d: 5.0, d1: 4.2, yaw: 0.2, dy: 1.0, ly: 0.8 }), (lt) => {
  TOWN(); put(caio, "town", 1.0, 0, -6, -0.2, KS); idle(caio, lt); caio.face({ eyes: "happy", mouth: "grin" }); caio.extras.frog.visible = true;
  cloudCh(0, caio, lt, { s: 0.85, rain: 1, dark: 0.85, bolt: true });
  const t0 = c("meu", 3) - 0.1;
  return [B(caio, "Caio", 0.6, { kind: "green", size: 44 }), B(caio, "Hoje eu não menti! 😎", c("ele") - t0, { size: 36 })];
});
S(c("tem") - 0.1, "town", "day", 36, F(caio, { d: 2.8, d1: 2.4, yaw: -0.3, dy: 1.9, ly: 0.9 }), (lt) => {
  TOWN(); put(caio, "town", 1.0, 0, -6, -0.2, KS); idle(caio, lt, 0.3); caio.face({ eyes: "open", mouth: "smile" }); caio.extras.frog.visible = true; caio.extras.frog.position.y = 1.78 + Math.abs(Math.sin(lt * 4)) * 0.15;
  cloudCh(0, caio, lt, { s: 0.85, rain: 1, dark: 0.85, up: 3.4 });
  return [B(caio, "🐸 Croac!", 0.5, { size: 46 })];
});
// ===== P4 — the mayor =====
const PREF_STEPS = (lt) => { put(pref, "town", 0, 0, -86, 0); hat(); idle(pref, lt); };
S(c("o", 7) - 0.1, "town", "day", 42, C("town", [3.4, 5.0, -73.0], [0, 4.4, -86], [2.6, 4.8, -75.0], [0, 4.6, -86]), (lt) => {
  PREF_STEPS(lt); pref.face(SMUG); crossArms(pref);
  return [B(pref, "seu Enxuto", 0.5, { kind: "green", size: 44 }), BP(V(-2.4, 1.5, -86), "seco 😎", 1.4, { size: 38 })];
});
S(c("ele", 2) - 0.1, "town", "day", 40, F(pref, { d: 4.4, d1: 3.8, yaw: -0.5, dy: 0.3, ly: 0.4 }), (lt) => {
  PREF_STEPS(lt); talk(pref, lt, SMUG); pref.arms[1].rotation.set(-2.2, 0, -0.3);
  const t0 = c("ele", 2) - 0.1;
  return [B(pref, "Asfalto novo amanhã! 🚧", 0.1, { size: 36, life: 1.0 }), B(pref, "Escola nova! 🏫", 1.1, { size: 36, life: 0.9 }), BP(V(2.0, 1.6, -86), "0 💧", c("nem") - t0, { kind: "gold", size: 44 })];
});
S(c("mas") - 0.1, "town", "day", 38, F(duda, { d: 3.0, d1: 2.6, yaw: 0.3, dy: 0.5, ly: 0.4 }), (lt) => {
  put(duda, "town", 2.0, 0, -76, Math.PI + 0.3, KS); idle(duda, lt, 0.3); duda.face(SUS); sunCh(duda, lt);
  return [B(duda, "🤨", 0.6, { size: 54 })];
});
S(c("atras") - 0.1, "town", "day", 40, C("town", [5.0, 3.4, -77.0], [0, 1.8, -87.2], [4.4, 3.2, -78.0], [0, 1.8, -87.2]), (lt) => {
  PREF_STEPS(lt); pref.face(SMUG); puddle("town", 0.2, -87.8, 1.2 + lt * 0.25);
  return [BP(V(1.4, 1.0, -87.8), "poça?! 💧", 0.4, { kind: "red", size: 40 })];
});
// ===== P5 — the money disappears =====
S(c("um", 4) - 0.1, "town", "day", 40, C("town", [-1.4, 3.6, -16.8], [-4.6, 1.2, -24.0], [-1.8, 3.2, -18.0], [-4.6, 1.2, -24.0]), (lt) => {
  TOWN(); JAR.visible = true; JAR.position.set(X.town - 4.6, 0, -24.0); JAR.rotation.y = 0.8;
  return [BP(V(-4.6, 2.2, -24.0), "R$ 0 😱", c("sumiu") - c("um", 4), { kind: "red", size: 46 })];
});
S(c("o", 10) - 0.1, "town", "day", 42, C("town", [1.0, 5.0, -67.0], [0.4, 3.4, -79.5], [0.8, 4.8, -68.4], [0.4, 3.4, -79.5]), (lt) => {
  TOWN(); put(pref, "town", 2.4, 0, -80, -1.2); hat(); idle(pref, lt); talk(pref, lt, ANGRY); point(pref, 1);
  put(caio, "town", -1.6, 0, -79, 1.1, KS); idle(caio, lt); caio.face({ eyes: "wide", mouth: "o", brows: "sad" }); caio.extras.frog.visible = true; cloudCh(0, caio, lt, { s: 0.8, rain: 1, dark: 0.8 });
  const t0 = c("o", 10) - 0.1;
  return [B(pref, "Foi ele! 👉", c("foi") - t0, { kind: "red", size: 44, life: 0.9 }), B(pref, "Todo mundo sabe que ele é mentiroso!", c("todo", 4) - t0, { size: 32 })];
});
S(c("nao") - 0.1, "town", "day", 38, F(caio, { d: 3.6, d1: 3.0, yaw: 0.2, dy: 1.0, ly: 0.8 }), (lt) => {
  TOWN(); put(caio, "town", -1.6, 0, -79, 1.1, KS); idle(caio, lt, 0.3); talk(caio, lt, { ...TEARS }, "open"); caio.extras.frog.visible = true;
  caio.arms[0].rotation.set(-0.4, 0, 0.5); caio.arms[1].rotation.set(-0.4, 0, -0.5); const t0 = c("nao") - 0.1;
  cloudCh(0, caio, lt, { s: 0.85, rain: 1, dark: 0.9, bolt: true });
  return [B(caio, "Não fui eu! 😭", 0.0, { kind: "red", size: 44, life: c("mas", 2) - t0 + 0.4 }), BP(V(-1.6, 1.2, -79), "mais chuva? 🤷", c("ninguem", 2) - t0, { size: 36 })];
});
S(c("a", 6) - 0.1, "town", "day", 42, C("town", [4.5, 4.4, -12.0], [0, 3.0, -24.0], [4.0, 4.2, -12.6], [0, 3.0, -23.0]), (lt) => {
  TOWN(); const z = -27 + lt * 2.0; put(cop1, "town", -1.5, 0, z, 0); walk(cop1, lt, 0.7); put(cop2, "town", 1.5, 0, z, 0); walk(cop2, lt + 0.3, 0.7);
  put(caio, "town", 0, 0, z + 0.4, 0, KS); walk(caio, lt, 0.7); caio.face(TEARS); caio.extras.frog.visible = true; cloudCh(0, caio, lt, { s: 0.8, rain: 1, dark: 0.85 });
  return [B(caio, "😢", 0.3, { size: 50 })];
});
// ===== P6 — the speech =====
const CROWD = (lt, front = true) => { crowd.forEach((k, i) => { const row = i % 2, col = Math.floor(i / 2); put(k, "town", -5.4 + col * 3.4 + row * 1.5, 0, STAGE_Z + 6.0 + row * 2.6, Math.PI, KS * 1.15); idle(k, lt + i); }); };
const ONSTAGE = (lt) => { STAGEON(); put(pref, "town", 0, STAGE_Y, STAGE_Z + 0.4, 0); hat(); idle(pref, lt); };
S(c("no", 2) - 0.1, "town", "day", 46, C("town", [-2.5, 6.0, -55.0], [0, 4.0, -74.0], [-2.0, 6.0, -57.0], [0, 4.0, -74.0]), (lt) => {
  ONSTAGE(lt); BUNT.visible = false; CROWD(lt); talk(pref, lt, SMUG); pref.arms[1].rotation.set(-2.6, 0, -0.3); pref.arms[0].rotation.set(-2.6, 0, 0.3);
  return [BP(V(0, 9.0, STAGE_Z), "🎤 discurso", 0.5, { kind: "gold", size: 40 })];
});
S(c("meus") - 0.1, "town", "day", 38, F(pref, { d: 3.6, d1: 3.0, yaw: -0.25, dy: 0.0, ly: 0.2 }), (lt) => {
  ONSTAGE(lt); talk(pref, lt, SMUG); pref.arms[1].rotation.set(-1.6, 0, -0.2); pref.arms[0].rotation.set(-0.6, 0, 0.3);
  return [B(pref, "Eu prometo encontrar esse dinheiro! 🤝", 0.1, { size: 34 })];
});
S(c("e", 8) - 0.1, "town", "day", 40, C("town", [6.5, 6.5, STAGE_Z + 10.0], [0, 3.0, STAGE_Z - 0.5], [5.8, 6.2, STAGE_Z + 9.0], [0, 3.0, STAGE_Z - 0.5]), (lt) => {
  ONSTAGE(lt); pref.face(SMUG); PUD.visible = true; PUD.position.set(X.town + 0.2, STAGE_Y + 0.03, STAGE_Z - 1.1); PUD.rotation.x = -Math.PI / 2; const r = 0.9 + lt * 0.9; PUD.scale.set(r, r * 0.6, 1);
  return [BP(V(1.6, STAGE_Y + 1.0, STAGE_Z - 1.1), "+💧💧", 0.4, { kind: "red", size: 42 })];
});
S(c("entao", 3) - 0.1, "town", "day", 42, C("town", [7.0, 6.4, STAGE_Z + 11.0], [0.6, 4.4, STAGE_Z + 0.6], [6.0, 6.2, STAGE_Z + 9.6], [0.6, 4.6, STAGE_Z + 0.6]), (lt) => {
  STAGEON(); CROWD(lt); put(pref, "town", 0, STAGE_Y, STAGE_Z + 0.4, 0.3); idle(pref, lt); const t0 = c("entao", 3) - 0.1, tg = c("peguei") - t0;
  const k = clamp(lt / tg, 0, 1); put(duda, "town", 3.4 - k * 2.0, STAGE_Y * clamp(lt / (tg * 0.6), 0, 1), STAGE_Z + 2.4 - k * 1.6, -0.9, KS); walk(duda, lt, 0.9); duda.face(SUS);
  if (lt < tg + 0.2) { hat(); pref.face(SMUG); }
  else { duda.root.updateMatrixWorld(true); HAT2.visible = true; HAT2.position.copy(headC(duda).add(V(0, 1.6, 0))); HAT2.rotation.set(0.2, 0, 0.3); duda.arms[0].rotation.set(-2.9, 0, 0.3); duda.arms[1].rotation.set(-2.9, 0, -0.3); pref.face({ eyes: "wide", mouth: "o" }); }
  return [B(duda, "🎩!", tg + 0.3, { size: 50 })];
});
S(c("e", 9) - 0.1, "town", "day", 44, C("town", [3.0, 8.0, STAGE_Z + 13.0], [0.8, 4.4, STAGE_Z + 1.0], [2.6, 7.8, STAGE_Z + 12.0], [0.8, 4.4, STAGE_Z + 1.0]), (lt) => {
  STAGEON(); BUNT.visible = false; CROWD(lt); put(pref, "town", 0, STAGE_Y, STAGE_Z + 0.4, 0.3); idle(pref, lt); pref.face({ eyes: "wide", mouth: "open", brows: "sad" });
  put(duda, "town", 1.4, STAGE_Y, STAGE_Z + 1.2, 0.2, KS); duda.face({ eyes: "squint", mouth: "grin" });
  duda.root.updateMatrixWorld(true); const hp = headC(duda).add(V(0, 1.4, 0.6)); const sq = 1 - 0.45 * Math.abs(Math.sin(lt * 5));
  HAT2.visible = true; HAT2.position.copy(headC(duda).add(V(0, 1.1, 0.2))); HAT2.rotation.set(0, 0, 0); HAT2.scale.set(0.8, 0.8 * sq, 0.8); duda.arms[0].rotation.set(-2.6, 0, 0.5 - sq * 0.3); duda.arms[1].rotation.set(-2.6, 0, -0.5 + sq * 0.3);
  // the water pours onto the front row
  cloudAt(7, hp.clone().add(V(0, -0.3, 0)), lt * 1.6, { s: 1.4, rain: 1, dark: 0.0, ground: 0 }); CLOUDS[7].g.children[0].visible = false;
  crowd.forEach((k, i) => { if (i % 2 === 0) { k.face({ eyes: "closed", mouth: "open", brows: "sad" }); k.arms[0].rotation.set(-2.6, 0, 0.4); k.arms[1].rotation.set(-2.6, 0, -0.4); } else k.face({ eyes: "wide", mouth: "o" }); });
  puddle("town", 0, STAGE_Z + 4.2, 2.6 + lt * 1.2);
  return [BP(V(0, 2.0, STAGE_Z + 6.0), "SPLASH! 💦💦", 0.5, { kind: "red", size: 50 })];
});
S(c("o", 12) - 0.1, "town", "day", 36, LZ(() => { duda.root.updateMatrixWorld(true); return (u) => { const p = HAT2.position.clone(); return { pos: p.clone().add(V(lerp(2.4, 2.0, u), 0.6, lerp(3.6, 3.0, u))), look: p }; }; }), (lt) => {
  STAGEON(); put(duda, "town", 1.4, STAGE_Y, STAGE_Z + 1.2, 0.2, KS); duda.face(JOY); duda.arms[0].rotation.set(-2.2, 0, 0.3); duda.arms[1].rotation.set(-2.2, 0, -0.3);
  duda.root.updateMatrixWorld(true); spongeHat(true); HAT2.visible = true; HAT2.position.copy(headC(duda).add(V(0, 0.9, 1.0))); HAT2.rotation.set(0.25, lt * 0.4, 0);
  return [BP(HAT2.position.clone().add(V(0, 1.8, 0)), "ESPONJA! 🧽", 0.4, { kind: "gold", size: 48 })];
});
S(c("e", 10) - 0.1, "town", "day", 44, C("town", [3.0, 8.0, STAGE_Z + 13.0], [0.8, 4.6, STAGE_Z + 1.0], [2.6, 7.8, STAGE_Z + 12.0], [0.8, 4.6, STAGE_Z + 1.0]), (lt) => {
  STAGEON(); BUNT.visible = false; CROWD(lt); put(pref, "town", 0, STAGE_Y, STAGE_Z + 0.4, 0.3); idle(pref, lt); pref.face({ eyes: "wide", mouth: "o", brows: "sad" });
  put(duda, "town", 1.4, STAGE_Y, STAGE_Z + 1.2, 0.2, KS); duda.face(JOY); spongeHat(true); duda.root.updateMatrixWorld(true);
  HAT2.visible = true; HAT2.position.copy(headC(duda).add(V(0, 1.4, 0.4))); HAT2.rotation.set(Math.PI - 0.5, 0, 0); duda.arms[0].rotation.set(-2.6, 0, 0.4); duda.arms[1].rotation.set(-2.6, 0, -0.4);
  cashFall("town", 1.4, HAT2.position.y, HAT2.position.z, lt, 2.2);
  crowd.forEach((k, i) => { k.face({ eyes: "wide", mouth: "open" }); if (i % 3 === 0) point(k, 1); });
  return [BP(V(1.4, 1.0, STAGE_Z + 4.0), "O DINHEIRO! 💸", 0.5, { kind: "gold", size: 46 })];
});
// ===== P7 — payback =====
S(c("o", 14) - 0.1, "town", "day", 38, F(pref, { d: 3.8, d1: 3.3, yaw: -0.55, dy: 0.2, ly: 0.2 }), (lt) => {
  STAGEON(); BUNT.visible = false; put(pref, "town", 0, STAGE_Y, STAGE_Z + 0.4, 0); idle(pref, lt, 0.5); const t0 = c("o", 14) - 0.1, tt = c("eu", 9) - t0;
  if (lt < tt) { pref.face({ eyes: "closed", mouth: "open" }); pref.neck.rotation.x = 0.25 * Math.abs(Math.sin(lt * 9)); pref.arms[1].rotation.set(-2.0, 0, -0.6); }
  else talk(pref, lt, { eyes: "squint", mouth: "smile" });
  return [B(pref, "cof cof", 0.1, { size: 36, life: tt }), B(pref, "Nunca vi esse dinheiro na minha vida.", tt, { size: 32 })];
});
S(c("bum") - 0.1, "town", "day", 44, F(pref, { d: 6.0, d1: 6.8, yaw: 0.2, dy: 1.0, ly: 1.6 }), (lt) => {
  STAGEON(); BUNT.visible = false; put(pref, "town", 0, STAGE_Y, STAGE_Z + 0.4, 0); pref.face({ eyes: "wide", mouth: "wobble", brows: "sad", tears: 0.5 }); pref.arms[0].rotation.set(-0.3, 0, 0.6); pref.arms[1].rotation.set(-0.3, 0, -0.6);
  pref.head.children[2].scale.set(1, 1 + clamp(lt * 2, 0, 0.6), 1);
  cloudCh(8, pref, lt, { s: 1.9, up: 2.6, rain: 1, dark: 1.0, bolt: true });
  return [B(pref, "⚡ BUM! ⚡", 0.0, { kind: "red", size: 56, life: 1.0 }), BP(V(0, 2.6, STAGE_Z + 0.4), "a maior da história ⛈️", c("maior") - c("bum"), { size: 36 })];
});
S(c("naquele") - 0.1, "town", "morning", 40, C("town", [2.4, 4.0, 10.0], [0, 3.0, 0], [1.8, 3.8, 8.4], [0, 3.0, 0]), (lt) => {
  TOWN(); put(duda, "town", -1.2, 0, 0, 0.3, KS); put(caio, "town", 1.2, 0, 0, -0.3, KS); hugPose(duda, caio); duda.face(JOY); caio.face({ eyes: "happy", mouth: "grin", tears: 0.4 }); caio.extras.frog.visible = true;
  sunCh(duda, lt); cloudCh(0, caio, lt, { s: 0.7, rain: 0.2, dark: 0.1 });
  return [B(caio, "Valeu, Solzinho! ☀️", 0.5, { size: 38 })];
});
S(c("e", 11) - 0.1, "town", "day", 42, F(pref, { d: 5.4, d1: 4.8, yaw: 0.35, dy: 1.6, ly: 1.4 }), (lt) => {
  TOWN(); put(pref, "town", 0, 0, -30 - lt * 0.8, Math.PI * 0.05); walk(pref, lt, 0.4); pref.face(WET);
  umbCh(0, pref, lt, { big: true, s: 2.0, up: 2.0 }); cloudCh(8, pref, lt, { s: 1.6, up: 4.4, rain: 1, dark: 0.95, bolt: true });
  return [B(pref, "😩", 0.6, { size: 50 }), BP(V(0, 1.2, -30), "o maior guarda-chuva ☂️", 0.9, { kind: "gold", size: 36 })];
});
S(c("e", 12) - 0.1, "town", "morning", 42, C("town", [2.6, 4.4, 10.4], [0, 3.6, 0], [3.4, 4.8, 11.6], [0, 3.6, 0]), (lt) => {
  TOWN(); put(duda, "town", -1.3, 0, 0, 0.2, KS); idle(duda, lt); wave(duda, lt, -1); duda.face(JOY); sunCh(duda, lt);
  put(caio, "town", 1.3, 0, 0, -0.2, KS); idle(caio, lt); wave(caio, lt, 1); caio.face(JOY); caio.extras.frog.visible = true; cloudCh(0, caio, lt, { s: 0.7, rain: 0.3, dark: 0.2 });
  const t0 = c("e", 12) - 0.1;
  return [BP(V(0, 8.6, 0), "Quantas nuvens? ☁️", 0.3, { size: 44, life: c("se", 3) - t0 - 0.3 }), BP(V(0, 8.6, 0), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
