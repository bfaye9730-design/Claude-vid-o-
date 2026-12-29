// ===== CUZÓPOLIS — a whole city lives inside a giant; Saturday feijoada brings Sunday's hurricane =====
const KEEP_CASE = new Set(["yasmin", "caio", "tonho", "cuzópolis"]);
window.KIDNAME = "CAIO";
X.ext = 3000; OUTDOOR.ext = 1;
const GS = 30;
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const yas = addCh(makeChar({ skin: "#c98f63", hair: "long", hairColor: "#5a2e14", lashes: true, shirtColor: "#f4c430", sleeves: "short", pants: "#3f6fb8", shoes: "#ffffff", seed: 901 }));
yas.free = true;
const caio = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#1e120a", shirtColor: "#2e86de", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 902 }));
const avo = addCh(makeChar({ skin: "#c48a5e", hair: "short", hairColor: "#e8e8e8", glasses: true, shirtColor: "#e67e22", sleeves: "long", pants: "#34495e", shoes: "#5a3a2a", seed: 903 }));
const pref = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#555", shirtColor: "#2c3e50", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 904 }));
const prefC = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#555", shirtColor: "#f0c49a", sleeves: "short", pants: "#f0c49a", shoes: "#111", seed: 904 }));
const p1 = addCh(makeChar({ skin: "#f0c49a", hair: "long", hairColor: "#e0b060", lashes: true, shirtColor: "#e84393", pants: "#2c3e50", shoes: "#fff", seed: 905 }));
const p2 = addCh(makeChar({ skin: "#6f4a32", hair: "curly", hairColor: "#111", shirtColor: "#27ae60", pants: "#7f8c8d", shoes: "#fff", seed: 906 }));
const p3 = addCh(makeChar({ skin: "#c48a5e", hair: "slick", hairColor: "#2a1a0e", shirtColor: "#9b59b6", sleeves: "long", pants: "#34495e", shoes: "#2a1a0a", seed: 907 }));
const p4 = addCh(makeChar({ skin: "#e0ac7e", hair: "bun", hairColor: "#8a4a2a", lashes: true, shirtColor: "#f1c40f", pants: "#2c3e50", shoes: "#fff", seed: 908 }));
const p5 = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#111", shirtColor: "#e74c3c", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 909 }));
const PEOPLE = [p1, p2, p3, p4, p5];
// ---------- extras ----------
const jeansM = sm("#3f6fb8", { roughness: 0.7 });
{ const G = new THREE.Group();
  for (const s of [-1, 1]) { const ck = mesh(new THREE.SphereGeometry(0.62, 28, 20), jeansM); ck.position.set(s * 0.52, -0.42, -0.3); ck.scale.set(1, 1, 0.8); G.add(ck);
    const pk = rbm(0.42, 0.42, 0.04, sm("#2f5a9a"), 0.03); pk.position.set(s * 0.55, -0.2, -0.79); pk.rotation.x = 0.35; G.add(pk); }
  const ringT = cvTex(256, 256, (g, w, h) => { for (let i = 9; i >= 0; i--) { g.fillStyle = i % 2 ? "#ff3d9a" : "#5a0a3a"; g.beginPath(); g.arc(w / 2, h / 2, (i + 1) * 12.8, 0, 7); g.fill(); } g.fillStyle = "#14000c"; g.beginPath(); g.arc(w / 2, h / 2, 18, 0, 7); g.fill(); });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), new THREE.MeshBasicMaterial({ map: ringT, toneMapped: false })); disc.position.set(0, -0.45, -0.74); disc.rotation.y = Math.PI; G.add(disc);
  const tor = mesh(new THREE.TorusGeometry(0.31, 0.045, 12, 40), sm("#f3c24a", { metalness: 0.8, roughness: 0.25, emissive: "#6a4a00", emissiveIntensity: 0.4 })); tor.position.set(0, -0.45, -0.76); G.add(tor);
  const bulbM = new THREE.MeshBasicMaterial({ color: "#fff6c8", toneMapped: false });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), bulbM); b.position.set(Math.cos(a) * 0.31, -0.45 + Math.sin(a) * 0.31, -0.81); G.add(b); }
  addExtra(yas, "butt", G, yas.hips); }
{ const hatT = cvTex(64, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ff7eb3" : "#5fd3ff"; g.fillRect(0, i * 16, w, 16); } });
  const H = mesh(new THREE.ConeGeometry(0.45, 1.2, 20), sm("#fff", { map: hatT })); H.position.set(0.3, 1.9, 0); H.rotation.z = -0.25; const pom = mesh(new THREE.SphereGeometry(0.14, 10, 8), sm("#ffd23f")); pom.position.y = 0.62; H.add(pom); addExtra(yas, "party", H); }
function topHat() { const g = new THREE.Group(); const br = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24), sm("#111")); g.add(br); const cr = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 24), sm("#151515")); cr.position.y = 0.45; g.add(cr); const band = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.16, 24), sm("#c0392b")); band.position.y = 0.12; g.add(band); return g; }
{ const h = topHat(); h.position.set(0, 1.55, 0); addExtra(pref, "hat", h); const h2 = topHat(); h2.position.set(0, 1.55, 0); addExtra(prefC, "hat", h2); }
{ const cT = cvTex(128, 64, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53935"; g.font = "22px sans-serif"; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillText("♥", 8 + i * 30 + j * 14, 24 + j * 28); });
  const cu = rbm(2.08, 0.75, 1.08, sm("#fff", { map: cT }), 0.08); cu.position.set(0, -0.2, 0); addExtra(prefC, "cueca", cu, prefC.hips); }
// ---------- pinwheels ----------
const PINCOL = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71"];
function mkPin(r, stick = 0, cols = PINCOL) {
  const g = new THREE.Group(); const rot = new THREE.Group(); rot.position.y = stick; g.add(rot);
  if (stick) { const s = mesh(new THREE.CylinderGeometry(0.05 * Math.max(1, r), 0.05 * Math.max(1, r), stick, 8), sm("#d9c08a")); s.position.y = stick / 2; g.add(s); }
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(r, -0.12 * r); sh.lineTo(0.5 * r, 0.55 * r); sh.lineTo(0, 0);
  const geo = new THREE.ShapeGeometry(sh);
  for (let i = 0; i < 4; i++) { const b = mesh(geo, sm(cols[i % cols.length], { side: THREE.DoubleSide, roughness: 0.4 })); b.rotation.z = (i * Math.PI) / 2; b.position.z = 0.01 * i; rot.add(b); }
  const hub = mesh(new THREE.SphereGeometry(0.12 * r, 10, 8), sm("#ffffff")); hub.position.z = 0.05 * r; rot.add(hub);
  g.userData.rot = rot; return g;
}
const PINS = [];
for (let i = 0; i < 64; i++) PINS.push(prop(mkPin(0.7, 2.4)));
const ROOFPINS = Array.from({ length: 16 }, () => prop(mkPin(2.6, 3.5)));
function townPins(t, sp = 6) {
  let k = 0;
  for (const side of [-1, 1]) for (let i = 0; i < 32; i++) { const p = PINS[k++]; p.visible = true; p.position.set(side * 6.9, 0.3, 12 - i * 2.7); p.rotation.y = side * -0.3; p.userData.rot.rotation.z = t * sp + i; }
  ROOFPINS.forEach((p, i) => { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2); const h = 14 + (j % 3) * 3; p.visible = true; p.position.set(side * 26, h + 5, 16 - j * 13); p.userData.rot.rotation.z = t * sp * 0.6 + i; });
}
const STAND = prop(new THREE.Group());
{ const tb = rbm(3.4, 0.25, 1.6, sm("#b8743a"), 0.05); tb.position.y = 2.2; STAND.add(tb); for (const x of [-1.5, 1.5]) for (const z of [-0.6, 0.6]) { const l = rbm(0.15, 2.2, 0.15, sm("#7a4a2a"), 0.02); l.position.set(x, 1.1, z); STAND.add(l); }
  STAND.userData.pins = []; for (let i = 0; i < 6; i++) { const p = mkPin(0.6, 1.4 + (i % 2) * 0.5); p.position.set(-1.3 + i * 0.52, 2.3, (i % 2) * 0.3 - 0.15); STAND.add(p); STAND.userData.pins.push(p); }
  const sg = mesh(new THREE.PlaneGeometry(3.2, 0.6), sm("#fff", { map: signT("CATA-VENTOS", "#fff3c4", "#7a3b1f") }), false); sg.position.set(0, 1.7, 0.82); STAND.add(sg); }
function standAt(x, z, t, sp = 2) { STAND.visible = true; STAND.position.set(X.town + x, 0, z); STAND.userData.pins.forEach((p, i) => (p.userData.rot.rotation.z = t * sp + i)); }
// ---------- the tower windmill ----------
const TOWER = prop(new THREE.Group());
const TZ = -74, TOPY = 30;
{ const steel = sm("#c9ccd1", { metalness: 0.6, roughness: 0.35 }), red = sm("#e74c3c", { metalness: 0.3 });
  for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) { const l = rbm(0.5, TOPY, 0.5, steel, 0.05); l.position.set(x, TOPY / 2, z); TOWER.add(l); }
  for (let y = 4; y < TOPY; y += 6) for (const f of [0, 1, 2, 3]) { const len = Math.hypot(4.8, 6); for (const sgn of [-1, 1]) { const b = rbm(0.22, len, 0.22, y % 12 === 4 ? red : steel, 0.02); const a = Math.atan2(4.8, 6) * sgn; if (f < 2) { b.position.set(0, y + 3 - 3, f ? 2.4 : -2.4); b.rotation.z = a; } else { b.position.set(f === 3 ? 2.4 : -2.4, y, 0); b.rotation.x = a; } TOWER.add(b); } }
  const pl = rbm(7.4, 0.5, 7.4, sm("#8e7a5a"), 0.05); pl.position.y = TOPY; TOWER.add(pl);
  for (const s of [-1, 1]) { const r1 = rbm(7.4, 0.15, 0.15, red, 0.02); r1.position.set(0, TOPY + 1.4, s * 3.6); TOWER.add(r1); const r2 = rbm(0.15, 0.15, 7.4, red, 0.02); r2.position.set(s * 3.6, TOPY + 1.4, 0); TOWER.add(r2); for (const k of [-1, 0, 1]) { const pp = rbm(0.12, 1.4, 0.12, red, 0.02); pp.position.set(k * 3.5, TOPY + 0.7, s * 3.6); TOWER.add(pp); const pq = pp.clone(); pq.position.set(s * 3.6, TOPY + 0.7, k * 3.5); TOWER.add(pq); } }
  for (const z of [-0.6, 0.6]) { const rl = rbm(0.14, TOPY, 0.14, sm("#555"), 0.02); rl.position.set(2.75, TOPY / 2, z); TOWER.add(rl); }
  for (let y = 1; y < TOPY; y += 1.0) { const rg = rbm(0.1, 0.1, 1.2, sm("#555"), 0.01); rg.position.set(2.75, y, 0); TOWER.add(rg); }
  const post = rbm(0.6, 11, 0.6, steel, 0.05); post.position.set(0, TOPY + 5.5, 3.4); TOWER.add(post); const hub = rbm(1.6, 1.6, 1.6, sm("#f4f1ea"), 0.2); hub.position.set(0, TOPY + 11, 3.4); TOWER.add(hub);
  const rotor = mkPin(8, 0, ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71"]); rotor.position.set(0, TOPY + 11, 4.3); TOWER.add(rotor); TOWER.userData.rot = rotor.userData.rot; }
function tower(ang) { TOWER.visible = true; TOWER.position.set(X.town, 0, TZ); TOWER.userData.rot.rotation.z = ang; }
// ---------- the shopping ----------
const SHOP = prop(new THREE.Group());
{ const b = rbm(16, 11, 10, sm("#f8c7d8"), 0.2); b.position.y = 5.5; SHOP.add(b); const rf = rbm(16.6, 0.6, 10.6, sm("#e84393"), 0.1); rf.position.y = 11.2; SHOP.add(rf);
  const sg = mesh(new THREE.PlaneGeometry(11, 2), sm("#fff", { map: signT("SHOPPING", "#e84393", "#ffffff") }), false); sg.position.set(0, 9.2, 5.06); SHOP.add(sg);
  const gl = mesh(new THREE.PlaneGeometry(12, 6), glassDay, false); gl.position.set(0, 3.2, 5.04); SHOP.add(gl);
  const shT = cvTex(256, 128, (g, w, h) => { g.fillStyle = "#a9b0b8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a9098"; for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 3); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 70, h / 2 - 22, 140, 44); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText("FECHADO", w / 2, h / 2 + 10); });
  const shut = mesh(new THREE.BoxGeometry(12.4, 6.4, 0.2), sm("#fff", { map: shT, metalness: 0.3 })); shut.position.set(0, 9.6, 5.2); SHOP.add(shut); SHOP.userData.shut = shut; }
function shop(x, y, z, closeK = 0) { SHOP.visible = true; SHOP.position.set(X.town + x, y, z); SHOP.rotation.set(0, 0, 0); const k_ = clamp(closeK, 0, 1); SHOP.userData.shut.scale.y = Math.max(k_, 0.001); SHOP.userData.shut.position.y = 6.4 - 3.2 * k_; }
// ---------- debris + wind ----------
const DEB = Array.from({ length: 36 }, (_, i) => prop(i % 3 === 0 ? rbm(1.2, 1.0, 1.2, sm(["#b8743a", "#e74c3c", "#3498db"][i % 3]), 0.05) : mesh(new THREE.PlaneGeometry(0.9, 0.6), sm(["#2ecc71", "#f1c40f", "#ffffff", "#e67e22"][i % 4], { side: THREE.DoubleSide }), false)));
const streakM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, depthWrite: false });
const STREAKS = Array.from({ length: 26 }, () => prop(new THREE.Mesh(new THREE.BoxGeometry(5, 0.08, 0.08), streakM)));
function wind(t, cx, cz, sp = 30, span = 30, yMax = 12) { STREAKS.forEach((s, i) => { s.visible = true; const ph = (t * sp + i * 13.7) % (span * 2); s.position.set(X.town + cx - span + ph, 1 + ((i * 3.7) % yMax), cz - 8 + ((i * 5.3) % 16)); s.scale.x = 0.6 + (i % 4) * 0.3; }); }
function vortex(t, cx, cz, k = 1) { DEB.forEach((d, i) => { d.visible = true; const r = (2 + (i % 7) * 1.9) * k, a = t * (3.5 - (i % 5) * 0.3) + i * 1.7, y = ((i * 1.3 + t * 4) % 22); d.position.set(X.town + cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); d.rotation.set(t * 5 + i, t * 3 + i * 0.5, i); }); }
// ---------- pots ----------
function mkPot() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(1, 0.9, 1.1, 28), sm("#3b3b3f", { metalness: 0.5, roughness: 0.4 })); b.position.y = 0.55; g.add(b);
  const f = mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.05, 28), sm("#3a1d12", { roughness: 0.6 })); f.position.y = 1.03; g.add(f);
  for (let i = 0; i < 12; i++) { const s = mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 8, 6), sm(["#a0402a", "#6a2a14", "#e0b070"][i % 3])); s.position.set(Math.cos(i * 2.4) * (0.2 + (i % 4) * 0.17), 1.07, Math.sin(i * 2.4) * (0.2 + (i % 4) * 0.17)); g.add(s); }
  for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 12), sm("#222")); h.position.set(s * 1.05, 0.85, 0); h.rotation.y = Math.PI / 2; g.add(h); }
  return g; }
const POTG = prop(mkPot());
const POTS = Array.from({ length: 5 }, () => prop(mkPot()));
function holdPot(ch, P, sc, ax = -1.25, az = 0.32) { ch.arms[0].rotation.set(ax, 0, az); ch.arms[1].rotation.set(ax, 0, -az); ch.root.updateMatrixWorld(true); const a = handPos(ch, 0), b = handPos(ch, 1); const r = a.distanceTo(b) / 2 * (sc || 1); P.visible = true; P.scale.set(r, r * 0.8, r); P.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, -0.55 * r, 0)); }
// ---------- cars ----------
function mkCar(col) { const g = new THREE.Group(); const b = rbm(4.2, 1.8, 8, sm(col, { roughness: 0.35, metalness: 0.2 }), 0.4); b.position.y = 1.5; g.add(b); const cb = rbm(3.6, 1.5, 4.2, sm("#dfe9f2", { roughness: 0.1, metalness: 0.3 }), 0.3); cb.position.set(0, 3.0, -0.6); g.add(cb);
  for (const x of [-2.1, 2.1]) for (const z of [-2.6, 2.6]) { const w = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 14), sm("#1d1d1f")); w.rotation.z = Math.PI / 2; w.position.set(x, 0.75, z); g.add(w); }
  const hl = new THREE.MeshBasicMaterial({ color: "#fff8d0", toneMapped: false }); for (const x of [-1.3, 1.3]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), hl); l.position.set(x, 1.6, 4.02); g.add(l); } return g; }
const CARS = ["#e74c3c", "#2ecc71", "#f1c40f", "#3498db", "#ecf0f1", "#9b59b6", "#e67e22", "#1abc9c"].map((c_) => prop(mkCar(c_)));
// ---------- the outside world (built after the base sets) ----------
const ROAD = { a: V(0, 1.2, -420), b: V(0, 37.6, -26) };
const DOME = {
  day: cvTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#d9708e"); gr.addColorStop(0.3, "#f2a3b3"); gr.addColorStop(0.5, "#ffd9c4"); gr.addColorStop(1, "#ffd0b8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(170,60,90,0.25)"; g.lineWidth = 6; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(0, 40 + i * 42); g.bezierCurveTo(w * 0.3, 10 + i * 42, w * 0.7, 80 + i * 42, w, 40 + i * 42); g.stroke(); }
    let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 70; i++) { const x = r() * w, y = 40 + r() * 400; g.fillStyle = "rgba(255,240,170,0.95)"; g.beginPath(); g.arc(x, y, 3 + r() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(120,60,40,0.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y - 18); g.stroke(); } }),
  night: cvTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1e0618"); gr.addColorStop(0.35, "#3e0f2e"); gr.addColorStop(0.5, "#6a2446"); gr.addColorStop(1, "#3a1428"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 70; i++) { const x = r() * w, y = 40 + r() * 400; g.fillStyle = "rgba(255,210,120,0.95)"; g.beginPath(); g.arc(x, y, 3 + r() * 3, 0, 7); g.fill(); } }),
};
const inside = (mode = "day") => { SETS.town.userData.sky.material.map = mode === "night" ? DOME.night : DOME.day; };
let TOWNB = [];
const _BS0 = buildSets;
buildSets = async function () {
  await _BS0();
  TOWNB = SETS.town.children.filter((g) => g.isGroup && Math.abs(Math.abs(g.position.x) - 11) < 0.01);
  const S = addSet("ext", X.ext); addSky(S);
  const gr = mesh(new THREE.PlaneGeometry(900, 900), sm("#79bf55", { roughness: 0.95 }), false); gr.rotation.x = -Math.PI / 2; S.add(gr);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const h = mesh(new THREE.SphereGeometry(70, 20, 12), sm(i % 2 ? "#6aae4a" : "#86c95e", { roughness: 0.95 }), false); h.scale.set(1.6, 0.5, 1); h.position.set(Math.cos(a) * 380, -8, Math.sin(a) * 380); h.rotation.y = -a; S.add(h); }
  let s = 31; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const walls = ["#f6e7c8", "#ffd9b0", "#f7d0d8", "#cfe3f7", "#fff3c4", "#e6dcf4"].map((c_) => sm(c_, { roughness: 0.85 })), roofM = sm("#d9653b", { roughness: 0.7 }), roofM2 = sm("#c0503a", { roughness: 0.7 });
  const hb = new THREE.BoxGeometry(1, 1, 1), hr = new THREE.ConeGeometry(0.78, 0.6, 4);
  for (let i = 0; i < 420; i++) { const x = (r() * 2 - 1) * 330, z = -390 + r() * 700; if (Math.abs(x) < 16 && z < -10) continue; if (Math.abs(x) < 60 && Math.abs(z) < 40) continue;
    const w = 7 + r() * 4, h = 5 + r() * 3, d = 7 + r() * 4; const b = mesh(hb, walls[i % walls.length]); b.scale.set(w, h, d); b.position.set(x, h / 2, z); b.rotation.y = r() * 0.6; S.add(b);
    const rf = mesh(hr, i % 3 ? roofM : roofM2); rf.scale.set(w, h * 0.9, d); rf.position.set(x, h + h * 0.27, z); rf.rotation.y = b.rotation.y + Math.PI / 4; S.add(rf); }
  const leaf = sm("#4f9a3a", { roughness: 0.8 }), trunk = sm("#7a4a2a");
  for (let i = 0; i < 160; i++) { const x = (r() * 2 - 1) * 340, z = -390 + r() * 700; if (Math.abs(x) < 16 && z < -10) continue; if (Math.abs(x) < 60 && Math.abs(z) < 40) continue; const k = 3 + r() * 3; const tk = mesh(new THREE.CylinderGeometry(0.4 * k / 3, 0.5 * k / 3, k, 6), trunk); tk.position.set(x, k / 2, z); S.add(tk); const lf = mesh(new THREE.IcosahedronGeometry(k * 0.9, 0), leaf); lf.position.set(x, k * 1.5, z); S.add(lf); }
  // viaduct
  const A = ROAD.a, Bp = ROAD.b, L = A.distanceTo(Bp), ang = Math.atan2(Bp.y - A.y, Bp.z - A.z);
  const deck = new THREE.Group(); deck.position.copy(A).add(Bp).multiplyScalar(0.5); deck.rotation.x = -ang; S.add(deck);
  const asphalt = cvTex(64, 512, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3c623"; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 2, y, 4, 34); }); asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(1, 8);
  const dk = mesh(new THREE.BoxGeometry(12, 1.2, L), [sm("#9aa0a6"), sm("#9aa0a6"), sm("#fff", { map: asphalt }), sm("#9aa0a6"), sm("#9aa0a6"), sm("#9aa0a6")]); dk.position.y = -0.6; deck.add(dk);
  const railT = cvTex(512, 32, (g, w, h) => { for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e53935"; g.fillRect(i * 16, 0, 16, h); } }); railT.wrapS = THREE.RepeatWrapping; railT.repeat.set(12, 1);
  for (const sx of [-6.2, 6.2]) { const rl = mesh(new THREE.BoxGeometry(0.4, 1.4, L), [sm("#fff", { map: railT }), sm("#fff", { map: railT }), sm("#ddd"), sm("#ddd"), sm("#ddd"), sm("#ddd")]); rl.position.set(sx, 0.7, 0); deck.add(rl); }
  for (let z = A.z + 20; z < Bp.z - 20; z += 32) { const y = A.y + (Bp.y - A.y) * ((z - A.z) / (Bp.z - A.z)); if (y < 3) continue; const p = mesh(new THREE.CylinderGeometry(1.4, 1.8, y, 12), sm("#e8e2d6")); p.position.set(0, y / 2 - 1, z); S.add(p); }
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false });
  for (let k = 0.08; k < 0.96; k += 0.07) for (const sx of [-6.6, 6.6]) { const P = A.clone().lerp(Bp, k); const pole = mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), sm("#333")); pole.position.set(sx, P.y + 3, P.z); S.add(pole); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), lampM); lb.position.set(sx * 0.9, P.y + 6, P.z); S.add(lb); }
  // the tunnel (far below the ground, only seen from inside)
  const T = new THREE.Group(); T.position.set(0, -300, 0); S.add(T);
  const tT = cvTex(64, 256, (g, w, h) => { g.fillStyle = "#2a0420"; g.fillRect(0, 0, w, h); const gr2 = g.createLinearGradient(0, 0, 0, h); gr2.addColorStop(0, "rgba(255,60,160,0)"); gr2.addColorStop(0.5, "rgba(255,80,180,0.95)"); gr2.addColorStop(1, "rgba(255,60,160,0)"); g.fillStyle = gr2; g.fillRect(0, h * 0.42, w, h * 0.16); g.fillStyle = "rgba(255,200,240,0.9)"; g.fillRect(0, h * 0.49, w, h * 0.02); });
  tT.wrapS = tT.wrapT = THREE.RepeatWrapping; tT.repeat.set(1, 14);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 300, 32, 1, true), new THREE.MeshBasicMaterial({ map: tT, side: THREE.BackSide, toneMapped: false })); tube.rotation.x = Math.PI / 2; T.add(tube);
  const tr = mesh(new THREE.BoxGeometry(9, 0.6, 300), sm("#fff", { map: asphalt, emissive: "#220010", roughness: 0.6 }), false); tr.position.y = -7.2; T.add(tr);
  for (let z = -140; z < 140; z += 12) for (const sx of [-1, 1]) { const lb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), lampM); lb.position.set(sx * 6.6, 3, z); T.add(lb); }
  const endD = new THREE.Mesh(new THREE.CircleGeometry(10, 32), new THREE.MeshBasicMaterial({ color: "#fff0f6", toneMapped: false })); endD.position.z = 149; endD.rotation.y = Math.PI; T.add(endD);
  // giant sofa
  const SO = new THREE.Group(); SO.visible = false; S.add(SO); REF.sofaG = SO; const red = sm("#c0392b", { roughness: 0.8 });
  const seat = rbm(7.2, 1.1, 3.0, red, 0.25); seat.position.set(0, 0.55, 0); SO.add(seat); const back = rbm(7.2, 2.6, 0.9, red, 0.25); back.position.set(0, 1.9, -1.2); SO.add(back);
  for (const sx of [-3.4, 3.4]) { const arm = rbm(0.8, 1.9, 3.0, red, 0.25); arm.position.set(sx, 1.0, 0); SO.add(arm); }
  SO.scale.setScalar(GS);
};
function extCommon() { key.castShadow = false; }
RESETS.push(() => { key.castShadow = true; for (const g of TOWNB) { g.rotation.z = 0; g.scale.y = 1; } SHOP.rotation.set(0, 0, 0); if (REF.sofaG) REF.sofaG.visible = false; });
function roadAt(k) { return ROAD.a.clone().lerp(ROAD.b, k).add(V(X.ext, 0, 0)); }
const ROADANG = Math.atan2(ROAD.b.y - ROAD.a.y, ROAD.b.z - ROAD.a.z);
function trafficRoad(t, sp = 0.05, n = 8, k0 = 0) { CARS.slice(0, n).forEach((cc, i) => { const k = (k0 + i / n + t * sp) % 1; cc.visible = true; const p = roadAt(k); cc.position.copy(p).add(V((i % 2 ? -2.6 : 2.6), 0, 0)); cc.rotation.set(-ROADANG, 0, 0); cc.scale.setScalar(1); }); }
function trafficTunnel(t) { CARS.forEach((cc, i) => { cc.visible = true; cc.position.set(X.ext + (i % 2 ? -2.4 : 2.4), -306.9, -120 + i * 26 + t * 60); cc.rotation.set(0, 0, 0); }); }
function yasStand(x = 0, z = 0, ry = 0) { put(yas, "ext", x, 0, z, ry, GS); }
function yasSit(k, ry = 0) { const seatTop = 1.1 * GS; const y = lerp(0, seatTop + (0.47 - 2) * GS, k); put(yas, "ext", 0, y, -0.4 * GS * k, ry, GS); yas.legs[0].rotation.x = yas.legs[1].rotation.x = -Math.PI / 2 * k; REF.sofaG.visible = true; REF.sofaG.position.set(0, 0, -0.5 * GS); REF.sofaG.rotation.y = ry; }
function shake(cam, amp, t0 = 0) { return (u) => { const m = cam(u); const k = amp; m.pos.add(V(Math.sin(u * 97 + t0) * k, Math.sin(u * 131 + 1 + t0) * k, 0)); return m; }; }
function wobble(t, k = 1) { TOWNB.forEach((g, i) => { g.rotation.z = Math.sin(t * 9 + i * 0.8) * 0.07 * k; g.scale.y = 1 + Math.sin(t * 9 + i * 0.8 + 1.2) * 0.08 * k; }); }

// ===== HOOK — 40 million people live inside Yasmin =====
S(0, "ext", "day", 50, C("ext", [70, 150, -330], [0, 70, 0], [0, 46, -78], [0, 45, -24]), (lt) => {
  extCommon(); yasStand(); yas.extras.butt.visible = true; idle(yas, lt, 0.3);
  trafficRoad(lt, 0.06);
  return [BP(BX("ext", 0, 62, -26), "🏙️ 40.000.000", c("milhoes") - 0.1, { kind: "gold", size: 50, life: c("o") - c("milhoes") - 0.1 })];
});
S(c("o") - 0.05, "ext", "day", 62, C("ext", [0, -303, -125], [0, -303, 0], [0, -303, 95], [0, -303, 200]), (lt) => {
  extCommon(); trafficTunnel(lt); return [];
});
S(c("cuzopolis") - 0.25, "town", "day", 50, C("town", [0, 62, 46], [0, 6, -40], [0, 40, 26], [0, 7, -48]), (lt) => {
  inside("day"); tower(lt * 0.2); const t0 = c("cuzopolis") - 0.25;
  PEOPLE.forEach((p, i) => { put(p, "town", -3 + i * 1.6, 0, 6 - i * 9, i % 2 ? Math.PI : 0); walk(p, lt + i, 0.9); p.root.position.z += (i % 2 ? -1 : 1) * lt * 1.6; });
  return [BP(BX("town", 0, 30, -20), "CUZÓPOLIS", 0.2, { kind: "gold", size: 72, life: c("tem") - t0 - 0.2 }),
    BP(BX("town", -11, 22, -10), "🏢 2.000 prédios", c("predios") - t0, { size: 40 }), BP(BX("town", 11, 24, -40), "🏟️ 1 estádio", c("estadio") - t0, { size: 40 })];
});
S(c("shopping") - 0.1, "town", "day", 46, C("town", [3, 7, 20], [0, 6, -20], [2, 6.6, 17], [0, 6, -20]), (lt) => {
  inside("day"); const t0 = c("shopping") - 0.1; shop(0, 0, -20, (lt - (c("senta") - t0)) / 0.45);
  put(p1, "town", -2.6, 0, -11, Math.PI); walk(p1, lt, 0.8); p1.root.position.z -= lt * 1.0; put(p3, "town", 3.0, 0, -12.5, Math.PI + 0.3); idle(p3, lt);
  const shut = lt > c("senta") - t0 + 0.3; if (shut) { p1.face({ eyes: "wide", mouth: "o" }); p3.face(GRUMPY); p3.arms[1].rotation.set(-2.6, 0, -0.3); }
  return [BP(BX("town", 0, 16.5, -20), "🛍️ SHOPPING", 0.15, { kind: "green", size: 44, life: c("senta") - t0 - 0.1 }), BP(BX("town", 0, 13.5, -20), "🔒 FECHADO", c("senta") - t0 + 0.1, { kind: "red", size: 48 })];
});
// she sits → night
S(c("quando") - 0.1, "ext", "day", 46, C("ext", [120, 120, 240], [0, 70, 0], [105, 112, 215], [0, 66, 0]), (lt) => {
  extCommon(); const t0 = c("quando") - 0.1; const k = eio(clamp((lt - (c("senta", 2) - t0) + 0.1) / 0.6, 0, 1)); yasSit(k); yas.face(k > 0.9 ? { eyes: "happy", mouth: "smile" } : SMILE);
  return [B(yas, "🛋️ ahh...", c("sofa") - t0, { size: 40 })];
});
S(c("a") - 0.1, "town", "night", 48, C("town", [1.5, 6.0, 16], [0, 4.0, 0], [1.2, 5.6, 14.5], [0, 4.0, 0]), (lt) => {
  inside("night"); tower(0);
  [[p1, -2.6, 0.5, 0.3], [p2, 0, -1.4, 0], [p4, 2.6, 0.8, -0.3]].forEach(([p, x, z, ry]) => { put(p, "town", x, 0, z, ry); idle(p, lt); p.face({ eyes: "wide", mouth: "o" }); p.neck.rotation.x = -0.5; p.arms[1].rotation.set(-2.2, 0, -0.2); });
  return [BP(BX("town", 0, 11, -6), "🌙 NOITE!", 0.4, { kind: "gold", size: 52 })];
});
// she runs → jelly buildings
S(c("e", 3) - 0.1, "town", "day", 52, shake(C("town", [3, 9, 22], [0, 7, -16], [2, 8.5, 19], [0, 7, -16]), 0.25), (lt) => {
  inside("day"); wobble(lt, 1); tower(0); TOWER.rotation.z = Math.sin(lt * 9) * 0.04;
  [[p2, -2.4, 2, 0.5], [p3, 1.8, 0, -0.4], [p5, 0, 4, 0]].forEach(([p, x, z, ry], i) => { put(p, "town", x + Math.sin(lt * 9 + i) * 0.4, 0, z, ry); p.root.rotation.z = Math.sin(lt * 9 + i * 2) * 0.25; p.arms[0].rotation.set(-0.3, 0, 1.4 + Math.sin(lt * 9) * 0.3); p.arms[1].rotation.set(-0.3, 0, -1.4 - Math.sin(lt * 9) * 0.3); p.face({ eyes: "wide", mouth: "wobble" }); });
  return [BP(BX("town", 0, 15, -10), "🏃‍♀️ Yasmin correndo", 0.3, { size: 40, life: c("predios", 2) - c("e", 3) - 0.1 }), BP(BX("town", 0, 15, -10), "🍮 GELATINA!", c("gelatina") - c("e", 3) + 0.1, { kind: "gold", size: 50 })];
});
TOWER.rotation.z = 0; RESETS.push(() => { TOWER.rotation.set(0, 0, 0); });
// saturday feijoada
S(c("mas") - 0.1, "ext", "day", 44, C("ext", [70, 125, 300], [0, 105, 0], [58, 122, 262], [0, 108, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("mas") - 0.1; holdPot(yas, POTG, 1.5, -0.75, 0.5);
  const eat = lt > c("come") - t0; yas.neck.rotation.x = eat ? 0.25 + Math.sin(lt * 10) * 0.08 : 0; yas.face(eat ? { eyes: "happy", mouth: Math.sin(lt * 14) > 0 ? "open" : "smile" } : SMILE);
  return [BP(headC(yas).add(V(0, 10, 0)), "📅 SÁBADO", c("pior") - t0, { kind: "red", size: 46 }), BP(POTG.position.clone().add(V(0, 30, 0)), "🍲 FEIJOADA", c("feijoada") - t0, { kind: "gold", size: 46 })];
});
// sunday: the wind is coming
S(c("e", 5) - 0.1, "town", "morning", 48, C("town", [1.0, 5.4, 15], [0, 4.6, 0], [0.6, 5.2, 13.5], [0, 4.8, 0]), (lt) => {
  inside("day"); tower(0); const t0 = c("e", 5) - 0.1;
  [[p1, -2.8, 0.6, 0.35], [p3, 0, -1.2, 0], [p5, 2.8, 0.4, -0.35]].forEach(([p, x, z, ry], i) => { put(p, "town", x, 0, z, ry); idle(p, lt); p.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); if (lt > c("vento") - t0 - 0.2) { p.arms[1].rotation.set(-2.5, 0, -0.9); p.face({ eyes: "squint", mouth: "wobble" }); } else p.neck.rotation.x = -0.4; });
  return [BP(BX("town", 0, 10.5, -4), "📅 DOMINGO", 0.25, { kind: "red", size: 46, life: c("vento") - t0 - 0.4 }), BP(BX("town", 0, 10.5, -4), "💨 ... 😨", c("vento") - t0, { size: 52 })];
});
// ===== Caio & grandpa =====
S(c("eu") - 0.1, "town", "day", 40, C("town", [0.8, 4.6, 12.5], [0.3, 3.2, 0], [0.6, 4.4, 11.2], [0.3, 3.2, 0]), (lt) => {
  inside("day"); const t0 = c("eu") - 0.1; standAt(3.6, -2.6, lt, 1.5);
  put(caio, "town", -1.0, 0, 0.8, 0.15, KS); idle(caio, lt); caio.face(SMILE); if (lt < c("e", 6) - t0) wave(caio, lt);
  put(avo, "town", 1.6, 0, -0.6, -0.3); idle(avo, lt); avo.face(JOY); if (lt > c("avo") - t0) point(avo, 1);
  return [B(caio, "Caio 👋", c("caio") - t0, { kind: "green", size: 38, life: c("avo") - c("caio") }), B(avo, "👴 vovô Tonho 🌀", c("avo") - t0, { kind: "gold", size: 34 })];
});
S(c("numa") - 0.1, "town", "day", 46, C("town", [5, 5.4, 12], [1.6, 3.0, -2], [4.2, 5.0, 10.5], [1.6, 3.0, -2]), (lt) => {
  inside("day"); standAt(3.6, -2.6, lt, 1.2); put(avo, "town", 1.4, 0, -1.4, 0.3); idle(avo, lt); avo.face({ eyes: "open", mouth: "smile" }); avo.arms[1].rotation.set(-1.4, 0, -0.2);
  [[p2, -4 + lt * 2.0, 1.4], [p4, -6 + lt * 2.0, 3.0]].forEach(([p, x, z]) => { put(p, "town", x, 0, z, Math.PI / 2); walk(p, lt); p.face(GRUMPY); p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [BP(BX("town", 0, 8.5, 0), "🚫💨 vento? NÃO!", 0.6, { kind: "red", size: 42 })];
});
S(c("todo") - 0.1, "town", "day", 44, C("town", [0.5, 5.4, 16.5], [0.3, 3.2, -0.5], [0.3, 5.2, 15], [0.3, 3.2, -0.5]), (lt) => {
  inside("day"); const t0 = c("todo") - 0.1; standAt(4.2, -3.0, lt, 1.0);
  put(avo, "town", 3.2, 0, -0.8, -0.5); idle(avo, lt); avo.face(lt > c("cheiro") - t0 ? SAD : FLAT); avo.neck.rotation.x = lt > c("cheiro") - t0 ? 0.3 : 0;
  put(caio, "town", 1.6, 0, 0.6, -0.4, KS); idle(caio, lt); caio.face(lt > c("cheiro") - t0 ? ANGRY : FLAT);
  [[p1, -3.2, 0.4, 0.6], [p3, -1.4, 2.2, 0.5], [p5, -2.6, -1.8, 0.7]].forEach(([p, x, z, ry], i) => { put(p, "town", x, 0, z, ry); laugh(p, lt, i); if (i === 1) point(p, 1); else if (i === 2) p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [B(p3, "Seu Tonho, vento aqui só traz cheiro ruim! 🤢", c("seu") - t0, { size: 30 }), BP(BX("town", -2.4, 7.4, 0), "😂😂", c("ri") - t0, { size: 44, life: c("seu") - c("ri") })];
});
S(c("a", 3) - 0.1, "town", "day", 50, C("town", [3, 3.0, -44], [0, 8, -74], [4, 12, -34], [0, 40, -74]), (lt) => {
  inside("day"); tower(0); const t0 = c("a", 3) - 0.1;
  put(avo, "town", -1.8, 0, -61, 0.3 + Math.PI); idle(avo, lt); avo.neck.rotation.x = -0.5; avo.face(lt > c("nunca") - t0 ? SAD : { eyes: "open", mouth: "smile" });
  put(caio, "town", -3.6, 0, -60.5, Math.PI + 0.5, KS); idle(caio, lt); caio.neck.rotation.x = -0.5;
  return [BP(BX("town", 0, 22, -74), "🌀 tamanho de uma TORRE", c("tamanho") - t0, { kind: "gold", size: 40, life: c("nunca") - c("tamanho") - 0.1 }), BP(BX("town", 0, 22, -74), "❌ NUNCA GIROU", c("nunca") - t0, { kind: "red", size: 46 })];
});
// ===== the birthday feijoada =====
S(c("ai") - 0.1, "ext", "day", 44, C("ext", [-70, 125, 300], [0, 108, 0], [-58, 122, 262], [0, 110, 0]), (lt) => {
  extCommon(); yasStand(); yas.extras.party.visible = true; const t0 = c("ai") - 0.1; holdPot(yas, POTG, 1.9, -0.75, 0.5);
  const eat = lt > c("comeu") - t0 - 0.3, done = lt > c("sozinha") - t0 + 0.4;
  yas.neck.rotation.x = eat && !done ? 0.3 + Math.sin(lt * 12) * 0.1 : 0; yas.face(done ? { eyes: "happy", mouth: "grin" } : eat ? { eyes: "closed", mouth: Math.sin(lt * 16) > 0 ? "open" : "smile" } : JOY);
  const top = POTG.position.clone().add(V(0, 30, 0));
  return [BP(headC(yas).add(V(0, 14, 0)), "🎂 aniversário da Yasmin", c("aniversario") - t0, { kind: "gold", size: 38, life: c("feijoada", 2) - c("aniversario") }), BP(top, "🍲 x50 pessoas", c("feijoada", 2) - t0, { kind: "red", size: 44, life: c("ela", 4) - c("feijoada", 2) }), BP(top, "😋 SOZINHA!", c("sozinha") - t0, { kind: "gold", size: 48 })];
});
// sunday 6am — the ground shakes
S(c("domingo", 2) - 0.1, "town", "morning", 50, LZ(() => { const base = C("town", [1.5, 6, 17], [0, 4, 0], [1.2, 5.6, 15.5], [0, 4, 0]); return (u) => { const m = base(u); const k = u > 0.55 ? 0.45 : 0.03; m.pos.add(V(Math.sin(u * 211) * k, Math.sin(u * 173) * k, 0)); return m; }; }), (lt, d) => {
  inside("day"); tower(0); const t0 = c("domingo", 2) - 0.1, q = lt > c("chao") - t0;
  [[p2, -2.6, 0.6, 0.3], [p4, 0, -1.0, 0], [avo, 2.8, 0.6, -0.3]].forEach(([p, x, z, ry], i) => { put(p, "town", x, 0, z, ry); idle(p, lt); if (q) { p.root.rotation.z = Math.sin(lt * 30 + i) * 0.15; p.arms[0].rotation.set(-0.3, 0, 1.3); p.arms[1].rotation.set(-0.3, 0, -1.3); p.face({ eyes: "wide", mouth: "o" }); } else p.face({ eyes: "closed", mouth: "flat" }); });
  return [BP(BX("town", 0, 10.5, -4), "🕕 DOMINGO 6:00", 0.2, { kind: "red", size: 46, life: c("chao") - t0 - 0.2 }), BP(BX("town", 0, 10.5, -4), "⚠️ TREMOR!", c("tremeu") - t0 - 0.1, { kind: "red", size: 52 })];
});
// hurricane
S(c("veio") - 0.1, "town", "morning", 54, shake(C("town", [4, 9, 24], [0, 7, -8], [3, 8, 21], [0, 7, -8]), 0.3), (lt) => {
  inside("day"); tower(0); vortex(lt, 0, -6, 1.2); wind(lt, 0, 2, 40, 30, 14);
  [[p1, 0], [p3, 1], [p5, 2], [caio, 3]].forEach(([p, i]) => { const a = lt * 3 + i * 1.6, r = 4 + i * 1.5; put(p, "town", Math.cos(a) * r, 2 + i * 1.8 + Math.sin(lt * 4 + i) * 0.8, -6 + Math.sin(a) * r, a, p === caio ? KS : 1); p.root.rotation.z = lt * 4 + i; p.arms[0].rotation.set(-2.8, 0, 0.6); p.arms[1].rotation.set(-2.8, 0, -0.6); p.face({ eyes: "wide", mouth: "open" }); });
  return [BP(BX("town", 0, 16, -6), "🌪️ 200 km/h", c("duzentos") - (c("veio") - 0.1), { kind: "red", size: 56 })];
});
S(c("o", 7) - 0.1, "town", "morning", 50, C("town", [3, 5, 14], [0, 8, -20], [3, 6, 13], [0, 16, -22]), (lt, d) => {
  inside("day"); wind(lt, 0, -14, 45, 30, 20); const k = clamp(lt / d, 0, 1);
  shop(Math.sin(lt * 3) * 2, k * k * 22, -20 - k * 6); SHOP.rotation.set(k * 0.8, lt * 2.4, k * 0.5);
  return [BP(BX("town", 0, 6, -14), "🛍️💨 VOOU!", 0.15, { kind: "gold", size: 52 })];
});
S(c("o", 8) - 0.1, "town", "morning", 46, C("town", [-2.5, 4.6, 17], [0, 2.6, -4], [-2.0, 4.2, 15], [0, 2.6, 1]), (lt, d) => {
  inside("day"); wind(lt, 0, 0, 45, 30, 8); const t0 = c("o", 8) - 0.1;
  put(prefC, "town", 0.4, 1.0, -10 + lt * 5.6, 0); prefC.extras.cueca.visible = true; prefC.hips.rotation.x = lt * 9; prefC.hips.position.y = 2.6; prefC.arms[0].rotation.set(-2.6, 0, 0.5); prefC.arms[1].rotation.set(-2.2, 0, -0.7); prefC.face({ eyes: "wide", mouth: "open" });
  return [B(prefC, "🩲😱", c("cueca") - t0 - 0.1, { size: 54, low: true }), BP(BX("town", 0, 7.5, -2), "🎩 PREFEITO", 0.2, { kind: "red", size: 40, life: c("cueca") - t0 - 0.3 })];
});
// ===== the idea =====
S(c("ai", 2) - 0.1, "town", "morning", 40, F(caio, { d: 7, d1: 6.2, yaw: 0.35, dy: 0.1, ly: -1.2 }), (lt) => {
  inside("day"); wind(lt, 0, 0, 40, 20, 6); const t0 = c("ai", 2) - 0.1;
  put(caio, "town", 0, 0, 2, 0.4, KS); idle(caio, lt); caio.root.rotation.z = Math.sin(lt * 5) * 0.04; caio.face(lt > c("entendi") - t0 ? { eyes: "wide", mouth: "o" } : { eyes: "squint", mouth: "flat" });
  if (lt > c("usar") - t0 - 0.2) { caio.face({ eyes: "happy", mouth: "grin" }); point(caio, 1); }
  return [BP(headC(caio).add(V(0, 1.4, 0)), "💡", c("entendi") - t0, { size: 64, life: c("usar") - c("entendi") - 0.2 }), B(caio, "💡 USAR O VENTO!", c("usar") - t0 - 0.1, { kind: "gold", size: 40 })];
});
S(c("subi") - 0.1, "town", "morning", 46, C("town", [13, 27, -60], [1.5, 28, -74], [11, 33, -58], [0.5, 34, -72]), (lt) => {
  inside("day"); wind(lt, 0, -74, 40, 30, 30); STREAKS.forEach((s) => (s.position.y += 16)); const t0 = c("subi") - 0.1, ts = c("soltei") - t0, tv = c("travou") - t0;
  const climbK = clamp(lt / (ts - 0.05), 0, 1);
  if (climbK < 1) { put(caio, "town", 3.25, 22 + climbK * (TOPY + 0.25 - 22), TZ, -Math.PI / 2, KS); caio.arms[0].rotation.set(-2.9 + Math.sin(lt * 12) * 0.3, 0, 0); caio.arms[1].rotation.set(-2.9 - Math.sin(lt * 12) * 0.3, 0, 0); caio.legs[0].rotation.x = Math.sin(lt * 12) * 0.5; caio.legs[1].rotation.x = -Math.sin(lt * 12) * 0.5; caio.face({ eyes: "squint", mouth: "flat" }); }
  else { put(caio, "town", 1.2, TOPY + 0.25, TZ + 2.4, 0.3, KS); caio.arms[0].rotation.set(-2.9, 0, 0.1); caio.arms[1].rotation.set(-2.9, 0, -0.1); caio.root.rotation.x = -0.15; caio.face(lt > tv ? { eyes: "wide", mouth: "o" } : { eyes: "squint", mouth: "grin" }); }
  const jerk = lt > ts && lt < tv ? Math.sin((lt - ts) * 9) * 0.12 : lt >= tv ? 0.12 : 0; tower(jerk);
  return [BP(BX("town", 0, TOPY + 21, TZ + 4), "⚠️ TRAVOU!", tv, { kind: "red", size: 50 })];
});
S(c("meu", 2) - 0.1, "town", "morning", 46, C("town", [15, 34.5, -67], [0, 33.5, -72], [14, 34.5, -67.5], [0, 33.5, -72]), (lt) => {
  inside("day"); const t0 = c("meu", 2) - 0.1, tp = c("empurramos") - t0; const climbK = clamp(lt / (tp - 0.1), 0, 1);
  put(caio, "town", 1.4, TOPY + 0.25, TZ + 2.4, 0.2, KS);
  if (climbK < 1) put(avo, "town", 3.25, TOPY - 6 + climbK * 6.25, TZ, -Math.PI / 2); else put(avo, "town", -1.2, TOPY + 0.25, TZ + 2.2, -0.2);
  const push = lt > tp; for (const ch of push ? [caio, avo] : [caio]) { ch.arms[0].rotation.set(-2.9, 0, 0.1); ch.arms[1].rotation.set(-2.9, 0, -0.1); ch.root.rotation.x = push ? -0.2 : 0; ch.face({ eyes: "squint", mouth: "open", brows: "angry" }); }
  if (!push) { avo.arms[0].rotation.set(-2.9 + Math.sin(lt * 12) * 0.3, 0, 0); avo.arms[1].rotation.set(-2.9 - Math.sin(lt * 12) * 0.3, 0, 0); avo.face({ eyes: "open", mouth: "smile" }); }
  tower(0.12 + (push ? Math.pow(lt - tp, 2) * 0.35 : 0));
  return [BP(BX("town", 0, TOPY + 7.5, TZ + 3), "💪 JUNTOS!", tp, { kind: "gold", size: 48 })];
});
S(c("ele", 3) - 0.1, "town", "morning", 52, C("town", [5, 10, -44], [0, 32, -74], [4, 13, -46], [0, 34, -74]), (lt) => {
  inside("day"); wind(lt, 0, -60, 45, 30, 30); const t0 = c("ele", 3) - 0.1; tower(0.6 + lt * lt * 2.4 + lt * 2);
  put(caio, "town", 1.4, TOPY + 0.25, TZ + 2.4, 0.2, KS); cheer(caio, lt); caio.face(JOY); put(avo, "town", -1.2, TOPY + 0.25, TZ + 2.2, -0.2); cheer(avo, lt, 1); avo.face(JOY);
  return [BP(BX("town", 0, TOPY + 22, TZ + 4), "🌀 GIROU!", c("girou", 2) - t0, { kind: "gold", size: 52 })];
});
S(c("acendeu") - 0.1, "town", "night", 50, C("town", [0, 14, 30], [0, 12, -40], [0, 11, 24], [0, 13, -44]), (lt) => {
  inside("night"); tower(lt * 6);
  [[p1, -3, 4, 0], [p2, 0, 2.5, 0], [p4, 3, 4, 0], [p5, -1.4, 6, 0]].forEach(([p, x, z], i) => { put(p, "town", x, 0, z, Math.PI); cheer(p, lt, i); });
  return [BP(BX("town", 0, 22, -20), "⚡ LUZ! ⚡", 0.3, { kind: "gold", size: 64 })];
});
// ===== the mayor =====
S(c("o", 10) - 0.1, "town", "day", 42, C("town", [0.2, 5.0, 13.5], [0.3, 3.4, -0.4], [0.2, 4.8, 12.2], [0.3, 3.4, -0.4]), (lt) => {
  inside("day"); const t0 = c("o", 10) - 0.1, th = c("tirou") - t0;
  put(prefC, "town", -1.8, 0, 0.2, 0.9); prefC.extras.cueca.visible = true; idle(prefC, lt); prefC.face(lt > th ? { eyes: "open", mouth: "smile" } : { eyes: "squint", mouth: "flat" });
  if (lt < th) prefC.extras.hat.visible = true; else { prefC.arms[1].rotation.set(-1.0, 0, -0.5); prefC.root.updateMatrixWorld(true); }
  put(avo, "town", 1.8, 0, -0.6, -0.9); idle(avo, lt); avo.face(lt > c("quanto") - t0 + 0.5 ? { eyes: "happy", mouth: "grin" } : FLAT); put(caio, "town", 3.0, 0, 1.2, -1.1, KS); idle(caio, lt); caio.face(lt > c("quanto") - t0 + 0.5 ? JOY : SMILE);
  return [B(prefC, "🎩⬇️", th + 0.1, { size: 44, life: c("quanto") - c("tirou") - 0.5 }), B(prefC, "Quanto custa? 💰", c("quanto") - t0, { kind: "gold", size: 40 })];
});
// ===== today =====
S(c("hoje") - 0.1, "town", "day", 50, C("town", [3, 9, 22], [0, 6, -20], [2, 8, 18], [0, 7, -24]), (lt) => {
  inside("day"); townPins(lt, 7); tower(lt * 5); const t0 = c("hoje") - 0.1;
  PEOPLE.forEach((p, i) => { put(p, "town", -3 + i * 1.5, 0, 4 - i * 5, i % 2 ? Math.PI : 0); walk(p, lt + i, 0.8); p.root.position.z += (i % 2 ? -1 : 1) * lt * 1.2; p.face(SMILE); });
  return [BP(BX("town", 0, 16, -14), "🌀 x1.000", c("mil", 2) - t0, { kind: "gold", size: 54, life: c("conta") - c("mil", 2) }), BP(BX("town", 0, 16, -14), "💡 conta de luz: R$ 0,00", c("conta") - t0, { kind: "green", size: 40 })];
});
S(c("todo", 2) - 0.1, "town", "day", 46, C("town", [8, 6.5, 18], [-1, 3.0, -4], [7, 6.2, 16], [-1, 3.0, -4]), (lt) => {
  inside("day"); townPins(lt, 7); const t0 = c("todo", 2) - 0.1;
  [p1, p2, p3, p4, p5].forEach((p, i) => { put(p, "town", -1 + 0.0, 0, 6 - i * 3.2 - lt * 1.4, Math.PI); walk(p, lt + i * 0.4, 0.7); holdPot(p, POTS[i], 0.9); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.25; p.face(JOY); });
  return [BP(BX("town", 0, 9.5, -4), "🍲 PRA YASMIN ❤️", 0.4, { kind: "red", size: 46 })];
});
S(c("e", 13) - 0.1, "ext", "day", 40, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 180], [0, 140, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("e", 13) - 0.1; idle(yas, lt, 0.4); yas.face(lt > c("feijao") - t0 - 0.6 ? { eyes: "happy", mouth: "smile" } : { eyes: "closed", mouth: "smile" });
  yas.arms[1].rotation.set(-0.6, 0, -0.55); yas.neck.rotation.z = Math.sin(lt * 2) * 0.05;
  return [B(yas, "É só o feijão 😇", c("jura") - t0, { size: 44 })];
});
// ===== CTA =====
S(c("se") - 0.1, "town", "day", 48, C("town", [13, TOPY + 5, TZ + 4], [1.5, TOPY + 4, TZ + 0.5], [11.5, TOPY + 4.8, TZ + 3.6], [1.5, TOPY + 4, TZ + 0.5]), (lt) => {
  inside("day"); tower(lt * 5); const t0 = c("se") - 0.1;
  put(caio, "town", 1.8, TOPY + 0.25, TZ + 1.6, Math.PI / 2 - 0.2, KS); laugh(caio, lt); put(avo, "town", 1.6, TOPY + 0.25, TZ - 0.8, Math.PI / 2 - 0.1); idle(avo, lt); avo.face(JOY);
  if (lt > c("inscreve") - t0) { wave(caio, lt); wave(avo, lt, -1); }
  return [BP(BX("town", 1.6, TOPY + 1.2, TZ + 0.5), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 58 }), BP(BX("town", 1.6, TOPY + 7, TZ + 0.5), "😂", 0.2, { size: 56, life: c("inscreve") - t0 - 0.3 })];
});
