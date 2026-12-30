// ===== CUZÓPOLIS — A NOITE SEM FIM: Yasmin sleeps 3 days, the city goes dark, Bia and her grandma light it with paper lanterns =====
const KEEP_CASE = new Set(["yasmin", "bia", "lurdes", "cuzópolis"]);
window.KIDNAME = "BIA";
X.ext = 3000; OUTDOOR.ext = 1;
const GS = 30;
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const yas = addCh(makeChar({ skin: "#c98f63", hair: "long", hairColor: "#5a2e14", lashes: true, shirtColor: "#f4c430", sleeves: "short", pants: "#3f6fb8", shoes: "#ffffff", seed: 901 }));
yas.free = true;
const caio = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#1e120a", lashes: true, shirtColor: "#2ecc71", sleeves: "short", pants: "#8e44ad", shoes: "#fff", seed: 912 }));
const avo = addCh(makeChar({ skin: "#c48a5e", hair: "bun", hairColor: "#e8e8e8", glasses: true, lashes: true, shirtColor: "#9b59b6", sleeves: "long", pants: "#5a3a6a", shoes: "#5a3a2a", seed: 913 }));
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

// ---------- paper lanterns ----------
const bia = caio, vovo = avo;
const LANC = ["#ff3b2f", "#ff8a1f", "#ffd23f", "#ff4f9a"];
function mkLan(r, col) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); body.scale.y = 1.25; g.add(body);
  const capM = sm("#3a1a10");
  const top = mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, r * 0.22, 14), capM); top.position.y = r * 1.28; g.add(top);
  const bot = mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.4, r * 0.2, 14), capM); bot.position.y = -r * 1.28; g.add(bot);
  for (let i = 0; i < 3; i++) { const rib = mesh(new THREE.TorusGeometry(r * (i === 1 ? 1.0 : 0.82), r * 0.035, 6, 24), capM, false); rib.rotation.x = Math.PI / 2; rib.position.y = (i - 1) * r * 0.62; g.add(rib); }
  const str = mesh(new THREE.CylinderGeometry(r * 0.03, r * 0.03, r * 1.2, 4), capM, false); str.position.y = r * 1.95; g.add(str);
  g.userData.body = body; g.userData.col = new THREE.Color(col); return g;
}
const LANS = Array.from({ length: 44 }, (_, i) => prop(mkLan(0.7, LANC[i % 4])));
function lanSpot(i) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); return [side * 6.6, 3.6 + (row % 2) * 0.3, 14 - row * 4.6]; }
function lanterns(k, t = 0, n = LANS.length) { LANS.slice(0, n).forEach((L, i) => { const on = i < Math.floor(k * n + 0.001); L.visible = true; const [x, y, z] = lanSpot(i); L.position.set(X.town + x, y + Math.sin(t * 2 + i) * 0.06, z); L.rotation.y = t * 0.3 + i; L.userData.body.material.color.copy(on ? L.userData.col : new THREE.Color("#5a4a44")); }); }
const STALL = prop(new THREE.Group());
{ const tb = rbm(3.6, 1.1, 1.4, sm("#a0522d"), 0.08); tb.position.y = 0.55; STALL.add(tb); const bar = mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 6), sm("#3a2a1a")); bar.rotation.z = Math.PI / 2; bar.position.y = 2.9; STALL.add(bar);
  for (const sx of [-1.9, 1.9]) { const po = mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.9, 6), sm("#3a2a1a")); po.position.set(sx, 1.45, 0); STALL.add(po); }
  for (let i = 0; i < 5; i++) { const L = mkLan(0.32, LANC[i % 4]); L.position.set(-1.6 + i * 0.8, 2.25, 0); STALL.add(L); }
  for (let i = 0; i < 3; i++) { const L = mkLan(0.26, LANC[(i + 2) % 4]); L.position.set(-0.8 + i * 0.8, 1.45, 0.1); L.scale.setScalar(1); STALL.add(L); } }
function stallAt(x, z, ry = 0) { STALL.visible = true; STALL.position.set(X.town + x, 0, z); STALL.rotation.y = ry; }
// the giant lantern
const GLAN = prop(mkLan(4.2, "#ff5a1f"));
const GLZ = -30;
function giant(y, lit = true, t = 0) { GLAN.visible = true; GLAN.position.set(X.town, y + 5.4, GLZ); GLAN.rotation.y = t * 0.2; GLAN.userData.body.material.color.set(lit ? "#ff6a1f" : "#7a4a3a"); }
// blackout: kill street lamps and dim everything (k = 1 → dark)
function blackout(k) { for (const L of SETS.town.userData.lamps) L.l.intensity *= 1 - k; hemi.intensity *= 1 - 0.75 * k; key.intensity *= 1 - 0.85 * k; renderer.toneMappingExposure *= 1 - 0.5 * k; scene.environmentIntensity *= 1 - 0.85 * k; if (k > 0.5) for (const w of WINDOWS) w.material = glassDay; }
// the elevator (glass box) + mayor in pajamas
const ELEV = prop(new THREE.Group());
{ const gl = new THREE.MeshPhysicalMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false }); const bx = mesh(new THREE.BoxGeometry(3.4, 6.2, 3.0), gl, false); bx.position.y = 3.1; ELEV.add(bx);
  const fr = sm("#8a8f98", { metalness: 0.7, roughness: 0.3 }); for (const y of [0.05, 6.2]) { const f = rbm(3.6, 0.2, 3.2, fr, 0.04); f.position.y = y; ELEV.add(f); }
  for (const [sx, sz] of [[-1.7, -1.5], [1.7, -1.5], [-1.7, 1.5], [1.7, 1.5]]) { const p = mesh(new THREE.BoxGeometry(0.14, 6.2, 0.14), fr); p.position.set(sx, 3.1, sz); ELEV.add(p); }
  const cab = mesh(new THREE.CylinderGeometry(0.05, 0.05, 30, 6), sm("#222"), false); cab.position.y = 21; ELEV.add(cab); }
const prefP = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#555", shirtColor: "#8fc3ff", sleeves: "long", pants: "#8fc3ff", shoes: "#d0d0d0", seed: 904 }));
{ const h = topHat(); h.position.set(0, 1.55, 0); addExtra(prefP, "hat", h); }
[prefP, bia, vovo].forEach((p) => (p.free = true));
const BS = KS;
// ===================== SHOTS =====================
// ===== HOOK — identical visual hook =====
S(0, "ext", "day", 50, C("ext", [70, 150, -330], [0, 70, 0], [0, 46, -78], [0, 45, -24]), (lt) => {
  extCommon(); yasStand(); yas.extras.butt.visible = true; idle(yas, lt, 0.3);
  trafficRoad(lt, 0.06);
  return [BP(BX("ext", 0, 62, -26), "🏙️ 40.000.000", c("milhoes") - 0.1, { kind: "gold", size: 50, life: c("o") - c("milhoes") - 0.1 })];
});
S(c("o") - 0.05, "ext", "day", 62, C("ext", [0, -303, -125], [0, -303, 0], [0, -303, 95], [0, -303, 200]), (lt) => {
  extCommon(); trafficTunnel(lt); return [];
});
S(c("cuzopolis") - 0.25, "town", "day", 50, C("town", [0, 62, 46], [0, 6, -40], [0, 40, 26], [0, 7, -48]), (lt) => {
  inside("day"); const t0 = c("cuzopolis") - 0.25;
  PEOPLE.forEach((p, i) => { put(p, "town", -3 + i * 1.6, 0, 6 - i * 9, i % 2 ? Math.PI : 0); walk(p, lt + i, 0.9); p.root.position.z += (i % 2 ? -1 : 1) * lt * 1.6; });
  return [BP(BX("town", 0, 30, -20), "CUZÓPOLIS", 0.2, { kind: "gold", size: 72, life: c("maior") - t0 - 0.1 }), BP(BX("town", 0, 30, -20), "🌍 a MAIOR do mundo", c("maior") - t0, { kind: "gold", size: 46, life: c("tem") - c("maior") - 0.1 }),
    BP(BX("town", -11, 22, -10), "🏢 2.000 prédios", c("predios") - t0, { size: 40 }), BP(BX("town", 11, 24, -40), "🏟️ 1 estádio", c("estadio") - t0, { size: 40 })];
});
S(c("shopping") - 0.1, "town", "day", 46, C("town", [3, 7, 20], [0, 6, -20], [2, 6.6, 17], [0, 6, -20]), (lt) => {
  inside("day"); const t0 = c("shopping") - 0.1; shop(0, 0, -20, (lt - (c("senta") - t0)) / 0.45);
  put(p1, "town", -2.6, 0, -11, Math.PI); walk(p1, lt, 0.8); p1.root.position.z -= lt * 1.0; put(p3, "town", 3.0, 0, -12.5, Math.PI + 0.3); idle(p3, lt);
  const shut = lt > c("senta") - t0 + 0.3; if (shut) { p1.face({ eyes: "wide", mouth: "o" }); p3.face(GRUMPY); p3.arms[1].rotation.set(-2.6, 0, -0.3); }
  return [BP(BX("town", 0, 16.5, -20), "🛍️ SHOPPING", 0.15, { kind: "green", size: 44, life: c("senta") - t0 - 0.1 }), BP(BX("town", 0, 13.5, -20), "🔒 FECHADO", c("senta") - t0 + 0.1, { kind: "red", size: 48 })];
});
S(c("quando") - 0.1, "ext", "day", 46, C("ext", [120, 120, 240], [0, 70, 0], [105, 112, 215], [0, 66, 0]), (lt) => {
  extCommon(); const t0 = c("quando") - 0.1; const k = eio(clamp((lt - (c("senta", 2) - t0) + 0.1) / 0.6, 0, 1)); yasSit(k); yas.face(k > 0.9 ? { eyes: "happy", mouth: "smile" } : SMILE);
  return [B(yas, "🛋️ ahh...", c("sofa") - t0, { size: 40 })];
});
S(c("a", 2) - 0.1, "town", "night", 48, C("town", [1.5, 6.0, 16], [0, 4.0, 0], [1.2, 5.6, 14.5], [0, 4.0, 0]), (lt) => {
  inside("night");
  [[p1, -2.6, 0.5, 0.3], [p2, 0, -1.4, 0], [p4, 2.6, 0.8, -0.3]].forEach(([p, x, z, ry]) => { put(p, "town", x, 0, z, ry); idle(p, lt); p.face({ eyes: "wide", mouth: "o" }); p.neck.rotation.x = -0.5; p.arms[1].rotation.set(-2.2, 0, -0.2); });
  return [BP(BX("town", 0, 11, -6), "🌙 NOITE!", 0.4, { kind: "gold", size: 52 })];
});
S(c("e", 3) - 0.1, "town", "day", 52, shake(C("town", [3, 9, 22], [0, 7, -16], [2, 8.5, 19], [0, 7, -16]), 0.25), (lt) => {
  inside("day"); wobble(lt, 1);
  [[p2, -2.4, 2, 0.5], [p3, 1.8, 0, -0.4], [p5, 0, 4, 0]].forEach(([p, x, z, ry], i) => { put(p, "town", x + Math.sin(lt * 9 + i) * 0.4, 0, z, ry); p.root.rotation.z = Math.sin(lt * 9 + i * 2) * 0.25; p.arms[0].rotation.set(-0.3, 0, 1.4 + Math.sin(lt * 9) * 0.3); p.arms[1].rotation.set(-0.3, 0, -1.4 - Math.sin(lt * 9) * 0.3); p.face({ eyes: "wide", mouth: "wobble" }); });
  return [BP(BX("town", 0, 15, -10), "😂 Yasmin rindo", 0.3, { size: 40, life: c("predios", 2) - c("e", 3) - 0.1 }), BP(BX("town", 0, 15, -10), "🍮 GELATINA!", c("gelatina") - c("e", 3) + 0.1, { kind: "gold", size: 50 })];
});
// but the worst: when she sleeps
S(c("mas") - 0.1, "ext", "day", 42, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 182], [0, 139, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("mas") - 0.1; idle(yas, lt, 0.3); const sl = lt > c("dorme") - t0 - 0.2;
  yas.face(sl ? { eyes: "closed", mouth: "o" } : { eyes: "squint", mouth: "o" }); yas.neck.rotation.z = sl ? 0.25 : 0; yas.arms[1].rotation.set(sl ? -0.3 : -2.6, 0, sl ? -0.1 : -0.4);
  return [B(yas, "🥱", 0.2, { size: 56, life: c("dorme") - t0 - 0.3 }), B(yas, "😴 DORMINDO…", c("dorme") - t0, { kind: "red", size: 46 })];
});
// ===== Bia & grandma =====
S(c("eu") - 0.1, "town", "day", 40, C("town", [0.8, 4.6, 12.5], [0.3, 3.0, 0], [0.6, 4.4, 11.2], [0.3, 3.0, 0]), (lt) => {
  inside("day"); const t0 = c("eu") - 0.1; stallAt(3.4, -2.4, -0.3);
  put(bia, "town", -1.0, 0, 0.8, 0.15, BS); idle(bia, lt); bia.face(SMILE); if (lt < c("e", 5) - t0) wave(bia, lt);
  put(vovo, "town", 1.4, 0, -0.6, -0.3); idle(vovo, lt); vovo.face(JOY); if (lt > c("avo") - t0) vovo.arms[1].rotation.set(-2.2, 0, -0.3);
  return [B(bia, "Bia 👋", c("bia") - t0, { kind: "green", size: 38, life: c("avo") - c("bia") }), B(vovo, "👵 vovó Lurdes 🏮", c("avo") - t0, { kind: "gold", size: 34 })];
});
S(c("numa") - 0.1, "town", "day", 48, C("town", [6, 7, 14], [0, 5, -12], [5, 6.6, 12], [0, 5, -14]), (lt) => {
  inside("day"); stallAt(-3.2, 4, 0.4); const t0 = c("numa") - 0.1;
  [[p2, -4 + lt * 2.0, -2], [p4, 4 - lt * 2.0, -6], [p5, -6 + lt * 2.2, -9]].forEach(([p, x, z], i) => { put(p, "town", x, 0, z, i === 1 ? -Math.PI / 2 : Math.PI / 2); walk(p, lt + i); p.face(FLAT); });
  return [BP(BX("town", 0, 11, -10), "💡 1.000 postes de luz", c("mil", 2) - t0 - 0.1, { kind: "gold", size: 42 })];
});
S(c("todo") - 0.1, "town", "day", 44, C("town", [0.5, 5.4, 16.5], [0.3, 3.2, -0.5], [0.3, 5.2, 15], [0.3, 3.2, -0.5]), (lt) => {
  inside("day"); const t0 = c("todo") - 0.1; stallAt(4.4, -3.2, -0.4); const sad = lt > c("passado") - t0;
  put(vovo, "town", 3.0, 0, -0.8, -0.5); idle(vovo, lt); vovo.face(sad ? SAD : FLAT); vovo.neck.rotation.x = sad ? 0.3 : 0;
  put(bia, "town", 1.5, 0, 0.6, -0.4, BS); idle(bia, lt); bia.face(sad ? ANGRY : FLAT);
  [[p1, -3.2, 0.4, 0.6], [p3, -1.4, 2.2, 0.5], [p5, -2.6, -1.8, 0.7]].forEach(([p, x, z, ry], i) => { put(p, "town", x, 0, z, ry); laugh(p, lt, i); if (i === 1) point(p, 1); else if (i === 2) p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [BP(BX("town", -2.4, 7.4, 0), "😂😂", c("ri", 2) - t0, { size: 44, life: c("dona") - c("ri", 2) }), B(p3, "Dona Lurdes, lanterna é coisa do século passado! 😂", c("dona") - t0, { size: 28 })];
});
S(c("a", 4) - 0.1, "town", "day", 48, C("town", [5, 5, 2], [0, 6, -30], [6, 7, 6], [0, 7, -30]), (lt) => {
  inside("day"); giant(0, false, 0); const t0 = c("a", 4) - 0.1;
  put(vovo, "town", -2.2, 0, -21, Math.PI + 0.3); idle(vovo, lt); vovo.neck.rotation.x = -0.5; vovo.face(lt > c("nunca") - t0 ? SAD : { eyes: "open", mouth: "smile" });
  put(bia, "town", -3.8, 0, -20, Math.PI + 0.5, BS); idle(bia, lt); bia.neck.rotation.x = -0.5;
  return [BP(BX("town", 0, 15.5, GLZ), "🏮 tamanho de um BALÃO", c("tamanho") - t0, { kind: "gold", size: 40, life: c("nunca") - c("tamanho") - 0.1 }), BP(BX("town", 0, 15.5, GLZ), "❌ NUNCA VOOU", c("nunca") - t0, { kind: "red", size: 46 })];
});
// ===== the lazy Sunday: she sleeps 3 days =====
S(c("ai") - 0.1, "ext", "day", 46, C("ext", [120, 120, 240], [0, 70, 0], [105, 112, 215], [0, 66, 0]), (lt) => {
  extCommon(); const t0 = c("ai") - 0.1; const k = eio(clamp((lt - (c("deitou") - t0)) / 0.6, 0, 1)); yasSit(k); const sl = lt > c("dormiu") - t0 - 0.2;
  yas.face(sl ? { eyes: "closed", mouth: "o" } : { eyes: "happy", mouth: "smile" }); if (sl) { yas.neck.rotation.z = 0.35; yas.neck.rotation.x = 0.2; }
  return [BP(BX("ext", 0, 150, 0), "📅 DOMINGO DE PREGUIÇA", 0.2, { kind: "red", size: 42, life: c("deitou") - t0 - 0.3 }), B(yas, "😴💤", c("dormiu") - t0, { size: 52, life: c("tres") - c("dormiu") }), B(yas, "💤 3 DIAS 💤", c("tres") - t0, { kind: "gold", size: 48 })];
});
// the city goes dark
S(c("cuzopolis", 2) - 0.1, "town", "night", 50, C("town", [0, 40, 34], [0, 4, -30], [0, 34, 28], [0, 4, -34]), (lt) => {
  inside("night"); const t0 = c("cuzopolis", 2) - 0.1; blackout(lt > c("acabou") - t0 - 0.3 ? 1 : 0.6);
  return [BP(BX("town", 0, 16, -16), "🌑 ESCURO", 0.2, { kind: "red", size: 56, life: c("luz", 2) - t0 - 0.3 }), BP(BX("town", 0, 16, -16), "💡❌ ACABOU A LUZ", c("luz", 2) - t0, { kind: "red", size: 46 })];
});
S(c("o", 4) - 0.1, "town", "night", 46, C("town", [5, 4.5, 12], [0, 2.4, -2], [4.4, 4.3, 10.8], [0, 2.4, -2]), (lt) => {
  inside("night"); blackout(1);
  [[CARS[0], -2.2, -3], [CARS[3], 2.2, -10], [CARS[5], -2.2, -18]].forEach(([cc, x, z]) => { cc.visible = true; cc.position.set(X.town + x, 0, z); cc.rotation.set(0, 0, 0); cc.scale.setScalar(0.5); });
  [[p2, 3.6, 1.0, -0.6], [p4, 4.6, -1.2, -0.9]].forEach(([p, x, z, ry]) => { put(p, "town", x, 0, z, ry); idle(p, lt); p.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); p.arms[0].rotation.set(-0.4, 0, 0.9); p.arms[1].rotation.set(-0.4, 0, -0.9); });
  return [BP(BX("town", 0, 7, -4), "🚇 METRÔ PAROU", 0.25, { kind: "red", size: 46 })];
});
// mayor stuck in the elevator in pajamas
S(c("o", 5) - 0.1, "town", "night", 42, C("town", [0.6, 5.0, 10.5], [0, 3.4, 0], [0.4, 4.8, 9.4], [0, 3.4, 0]), (lt) => {
  inside("night"); blackout(1); const t0 = c("o", 5) - 0.1; ELEV.visible = true; ELEV.position.set(X.town, 0.4 + Math.sin(lt * 1.5) * 0.04, 0);
  put(prefP, "town", 0, 0.5, 0, 0.1); prefP.extras.hat.visible = true; prefP.face({ eyes: "wide", mouth: "wobble", brows: "sad" });
  const bang = Math.sin(lt * 7) > 0; prefP.arms[1].rotation.set(bang ? -2.2 : -1.8, 0, -0.2); prefP.arms[0].rotation.set(-1.4, 0, 0.3);
  return [BP(BX("town", 0, 7.6, 0), "🎩 prefeito", 0.2, { kind: "gold", size: 40, life: c("elevador") - t0 - 0.2 }), BP(BX("town", 0, 7.6, 0), "🛗 PRESO! 😱", c("elevador") - t0, { kind: "red", size: 46, life: c("pijama") - c("elevador") }), BP(BX("town", 0, 7.6, 0), "🩵 de PIJAMA", c("pijama") - t0, { size: 46 })];
});
S(c("ninguem") - 0.1, "town", "night", 48, C("town", [2, 6, 16], [0, 3, -6], [1.5, 5.6, 14], [0, 3, -6]), (lt) => {
  inside("night"); blackout(1);
  [[p1, -2.4, 2, 0.3], [p3, 1.6, -1, -2.6], [p5, -0.6, -4, 1.6], [p2, 2.8, 4, -0.8]].forEach(([p, x, z, ry], i) => { put(p, "town", x + Math.sin(lt * 1.3 + i) * 0.8, 0, z + Math.cos(lt * 1.1 + i) * 0.6, ry + Math.sin(lt + i) * 0.6); walk(p, lt + i, 0.5); p.arms[0].rotation.set(-1.5, 0, 0.1); p.arms[1].rotation.set(-1.5, 0, -0.1); p.face({ eyes: "squint", mouth: "wobble" }); });
  return [BP(BX("town", 0, 8.5, -2), "🧭 ??? cadê minha casa?", 0.3, { size: 38 })];
});
// ===== the idea =====
S(c("ai", 2) - 0.1, "town", "night", 40, F(bia, { d: 7, d1: 6.2, yaw: 0.35, dy: 0.1, ly: -1.2 }), (lt) => {
  inside("night"); blackout(0.85); const t0 = c("ai", 2) - 0.1; stallAt(2.6, -1.6, -0.4);
  put(bia, "town", 0, 0, 2, 0.4, BS); idle(bia, lt); const idea = lt > c("dava") - t0 - 0.2; bia.face(lt > c("entendi") - t0 ? (idea ? JOY : { eyes: "wide", mouth: "o" }) : { eyes: "squint", mouth: "flat" });
  return [BP(BX("town", 0, 7.6, 2), "💡", c("entendi") - t0, { size: 64, life: c("dava") - c("entendi") }), BP(BX("town", 0, 7.6, 2), "🏮 iluminar a rua!", c("dava") - t0, { kind: "gold", size: 40 })];
});
// lighting the corners
S(c("peguei") - 0.1, "town", "night", 48, LZ(() => (u) => ({ pos: V(X.town + 2.5, 5.4, 12 - u * 22 - 10), look: V(X.town - 4, 3.0, 12 - u * 22) })), (lt, d) => {
  inside("night"); const t0 = c("peguei") - 0.1; const k = clamp((lt - (c("acendi") - t0)) / (c("mil", 3) - c("acendi")), 0, 1); blackout(1 - 0.7 * k); lanterns(k, lt);
  const zz = 12 - (lt / d) * 22; put(bia, "town", -5.2, 0, zz, Math.PI, BS); walk(bia, lt, 0.8); bia.face(JOY); bia.arms[1].rotation.set(-2.4, 0, -0.2);
  put(vovo, "town", -3.4, 0, zz + 1.4, Math.PI); walk(vovo, lt + 0.5, 0.7); vovo.face(SMILE);
  return [BP(BX("town", -3, 7.5, zz - 3), "🔥 uma em cada esquina", c("acendi") - t0, { size: 38, life: c("mil", 3) - c("acendi") - 0.1 }), BP(BX("town", 0, 9, -8), "🏮 1.000 LANTERNAS", c("mil", 3) - t0, { kind: "gold", size: 48 })];
});
S(c("a", 8) - 0.1, "town", "night", 50, C("town", [0, 16, 28], [0, 4, -20], [0, 13, 22], [0, 4, -24]), (lt) => {
  inside("night"); blackout(0.3); lanterns(1, lt);
  PEOPLE.forEach((p, i) => { put(p, "town", (i % 2 ? 3.2 : -3.2) - (i % 2 ? 1 : -1) * Math.min(lt, 1.5) * 1.4, 0, 6 - i * 4.4, i % 2 ? -Math.PI / 2 : Math.PI / 2); walk(p, lt + i, 0.9); p.face(JOY); });
  return [BP(BX("town", 0, 12, -10), "🎉 A CIDADE SAIU!", 0.3, { kind: "green", size: 48 })];
});
// the giant lantern rises
S(c("ai", 3) - 0.1, "town", "night", 52, LZ(() => { const t0 = c("ai", 3) - 0.1, s0 = c("subiu") - t0, DSH = c("e", 10) - c("ai", 3); return (u) => { const y = 0; const lt = u * DSH, gy = lt > s0 ? Math.pow(lt - s0, 1.3) * 9 : 0; return { pos: V(X.town + 7, 6 + gy * 0.45, -4), look: V(X.town, 5.4 + gy * 0.9, GLZ) }; }; }), (lt) => {
  inside("night"); blackout(0.3); lanterns(1, lt); const t0 = c("ai", 3) - 0.1; const lit = lt > c("acendemos") - t0 + 0.2; const s0 = c("subiu") - t0;
  giant(lt > s0 ? Math.pow(lt - s0, 1.3) * 9 : 0, lit, lt);
  [[bia, -3, -20, BS], [vovo, -1.4, -21, 1], [p1, 2, -19, 1], [p4, 3.6, -21, 1]].forEach(([p, x, z, s], i) => { put(p, "town", x, 0, z, Math.PI + 0.2, s); p.neck.rotation.x = -0.7; if (lt > s0) cheer(p, lt, i); else idle(p, lt); p.face(lit ? JOY : SMILE); });
  return [BP(BX("town", 0, 14, GLZ), "🔥 LANTERNA GIGANTE", c("acendemos") - t0, { kind: "gold", size: 42, life: s0 - c("acendemos") }), BP(BX("town", 0, 12 + 12, GLZ), "⬆️ subiu… subiu…", s0 + 0.2, { size: 44 })];
});
S(c("e", 10) - 0.1, "town", "day", 52, C("town", [0, 30, 36], [0, 20, -30], [0, 26, 30], [0, 24, -34]), (lt) => {
  inside("day"); lanterns(1, lt); giant(34 + lt * 2, true, lt);
  return [BP(BX("town", 0, 26, -20), "✨ CUZÓPOLIS ILUMINADA!", 0.3, { kind: "gold", size: 50 })];
});
// ===== the mayor =====
S(c("o", 7) - 0.1, "town", "day", 42, C("town", [0.2, 5.0, 13.5], [0.3, 3.4, -0.4], [0.2, 4.8, 12.2], [0.3, 3.4, -0.4]), (lt) => {
  inside("day"); const t0 = c("o", 7) - 0.1, th = c("tirou") - t0; ELEV.visible = true; ELEV.position.set(X.town - 4.6, 0, -3);
  put(prefP, "town", -1.8, 0, 0.2, 0.9); idle(prefP, lt); prefP.face(lt > th ? { eyes: "open", mouth: "smile" } : { eyes: "squint", mouth: "flat" });
  if (lt < th) prefP.extras.hat.visible = true; else { prefP.arms[1].rotation.set(-1.0, 0, -0.5); prefP.root.updateMatrixWorld(true); }
  put(vovo, "town", 1.8, 0, -0.6, -0.9); idle(vovo, lt); vovo.face(lt > c("quanto") - t0 + 0.5 ? { eyes: "happy", mouth: "grin" } : FLAT); put(bia, "town", 3.0, 0, 1.2, -1.1, BS); idle(bia, lt); bia.face(lt > c("quanto") - t0 + 0.5 ? JOY : SMILE);
  return [B(prefP, "🎩⬇️", th + 0.1, { size: 44, life: c("quanto") - c("tirou") - 0.5 }), B(prefP, "Quanto custa? 💰", c("quanto") - t0, { kind: "gold", size: 40 })];
});
// ===== today =====
S(c("hoje") - 0.1, "town", "day", 50, C("town", [3, 9, 22], [0, 6, -20], [2, 8, 18], [0, 7, -24]), (lt) => {
  inside("day"); lanterns(1, lt); const t0 = c("hoje") - 0.1;
  PEOPLE.forEach((p, i) => { put(p, "town", -3 + i * 1.5, 0, 4 - i * 5, i % 2 ? Math.PI : 0); walk(p, lt + i, 0.8); p.root.position.z += (i % 2 ? -1 : 1) * lt * 1.2; p.face(SMILE); });
  return [BP(BX("town", 0, 14, -14), "🏮 em TODA casa", c("casa", 3) - t0 - 0.2, { kind: "gold", size: 48 })];
});
S(c("e", 12) - 0.1, "town", "night", 48, C("town", [6, 7, 18], [0, 4, -6], [5, 6.6, 16], [0, 4, -6]), (lt) => {
  inside("night"); blackout(0.4); lanterns(1, lt); giant(0, true, lt); const t0 = c("e", 12) - 0.1;
  [p1, p2, p3, p4, p5, bia].forEach((p, i) => { put(p, "town", -4 + i * 1.6, 0, 2 - (i % 3) * 2, Math.PI * 0 + 0.3, p === bia ? BS : 1); cheer(p, lt, i); p.face(JOY); });
  return [BP(BX("town", 0, 9, -2), "😴 Yasmin dormiu…", 0.2, { size: 40, life: c("festa") - t0 - 0.3 }), BP(BX("town", 0, 9, -2), "🎉 FESTA! 🏮", c("festa") - t0, { kind: "red", size: 54 })];
});
S(c("ela", 6) - 0.1, "ext", "day", 40, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 180], [0, 140, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("ela", 6) - 0.1; idle(yas, lt, 0.4); yas.face(lt > c("olhos") - t0 - 0.4 ? { eyes: "happy", mouth: "smile" } : { eyes: "closed", mouth: "smile" });
  yas.arms[1].rotation.set(-0.6, 0, -0.55); yas.neck.rotation.z = Math.sin(lt * 2) * 0.05;
  return [B(yas, "Só tava descansando os olhos 😇", c("diz") - t0, { size: 40 })];
});
// ===== CTA =====
S(c("se") - 0.1, "town", "night", 46, C("town", [0.6, 5.4, -6], [0, 4.4, -20], [0.4, 5.2, -7.5], [0, 4.4, -20]), (lt) => {
  inside("night"); blackout(0.4); lanterns(1, lt); giant(0, true, lt); const t0 = c("se") - 0.1;
  put(bia, "town", -1.6, 0, -18, 0, BS); laugh(bia, lt); put(vovo, "town", 1.6, 0, -18.6, 0); idle(vovo, lt); vovo.face(JOY);
  if (lt > c("inscreve") - t0) { wave(bia, lt); wave(vovo, lt, -1); }
  return [BP(BX("town", 0, 7.2, -18.5), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 58 }), BP(BX("town", 0, 8.6, -18.5), "😂", 0.2, { size: 56, life: c("inscreve") - t0 - 0.3 })];
});
