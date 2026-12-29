// ===== KETSULAND (日本語版) — a snowy onsen town inside Yui; she sits in the snow, the city freezes, the Dragon Bath saves it =====
const KEEP_CASE = new Set([]);
window.KIDNAME = "REN"; window.FLAG_JP = 1;
X.ext = 3000; OUTDOOR.ext = 1;
const GS = 30;
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const j = (t) => t + 0.15;
// Japanese labels for the town's painted signs
{ const TR = { "PREFEITURA": "市役所", "CORREIOS": "郵便局", "BUS": "バス", "linha 12": "12番", "PRAÇA": "広場", "SAPATOS": "靴屋", "ÁGUA DE COCO": "ジュース" };
  const f0 = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { return f0.call(this, TR[t] ?? t, ...a); }; }
const yas = addCh(makeChar({ skin: "#f2c9a0", hair: "long", hairColor: "#141414", lashes: true, shirtColor: "#ff8fb1", sleeves: "short", pants: "#3f6fb8", shoes: "#ffffff", seed: 931 }));
yas.free = true;
const caio = addCh(makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#141414", shirtColor: "#2e86de", sleeves: "long", pants: "#2c3e50", shoes: "#fff", seed: 942 }));
const avo = addCh(makeChar({ skin: "#e8b88e", hair: "short", hairColor: "#e8e8e8", glasses: true, shirtColor: "#8a5232", sleeves: "long", pants: "#34495e", shoes: "#5a3a2a", seed: 943 }));
const pref = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#222", shirtColor: "#2c3e50", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 934 }));
const prefC = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#222", shirtColor: "#f0c49a", sleeves: "short", pants: "#f0c49a", shoes: "#111", seed: 934 }));
const p1 = addCh(makeChar({ skin: "#f2c9a0", hair: "long", hairColor: "#3a2414", lashes: true, shirtColor: "#e84393", pants: "#2c3e50", shoes: "#fff", seed: 935 }));
const p2 = addCh(makeChar({ skin: "#e0ac7e", hair: "spiky", hairColor: "#111", shirtColor: "#27ae60", pants: "#7f8c8d", shoes: "#fff", seed: 936 }));
const p3 = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#111", shirtColor: "#9b59b6", sleeves: "long", pants: "#34495e", shoes: "#2a1a0a", seed: 937 }));
const p4 = addCh(makeChar({ skin: "#e8b88e", hair: "bun", hairColor: "#2a1a0e", lashes: true, shirtColor: "#f1c40f", pants: "#2c3e50", shoes: "#fff", seed: 938 }));
const p5 = addCh(makeChar({ skin: "#e0ac7e", hair: "short", hairColor: "#111", shirtColor: "#e74c3c", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 939 }));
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
}
function tower(ang) { TOWER.visible = true; TOWER.position.set(X.town, 0, TZ); TOWER.rotation.z = 0; }
// ---------- the shopping ----------
const SHOP = prop(new THREE.Group());
{ const b = rbm(16, 11, 10, sm("#f8c7d8"), 0.2); b.position.y = 5.5; SHOP.add(b); const rf = rbm(16.6, 0.6, 10.6, sm("#e84393"), 0.1); rf.position.y = 11.2; SHOP.add(rf);
  const sg = mesh(new THREE.PlaneGeometry(11, 2), sm("#fff", { map: signT("デパート", "#e84393", "#ffffff") }), false); sg.position.set(0, 9.2, 5.06); SHOP.add(sg);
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
// ===================== KETSULAND: the snowy onsen town =====================
X.snow = 4400; OUTDOOR.snow = 1;
for (const ch of CH) ch.free = true;
const ren = caio, jii = avo, RENS = 0.78;
const SB = (x, y, z) => V(X.snow + x, y, z);
const snowCam = (p0, l0, p1, l1) => C("snow", p0, l0, p1, l1);
// ---- particles ----
const flakeM = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
const FLAKES = Array.from({ length: 110 }, () => prop(new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), flakeM)));
function snowfall(set, t, cx, cy, cz, span = 26, h = 22, sz = 1) { FLAKES.forEach((f, i) => { f.visible = true; const y = cy + h - ((t * 3 + i * 1.37) % h); f.position.set(X[set] + cx + ((i * 13.37) % span) - span / 2 + Math.sin(t + i) * 0.6, y, cz + ((i * 7.91) % span) - span / 2); f.scale.setScalar(sz); }); }
const petalM = sm("#ffb7d0", { side: THREE.DoubleSide, roughness: 0.6 });
const PETALS = Array.from({ length: 70 }, () => prop(mesh(new THREE.PlaneGeometry(0.28, 0.2), petalM, false)));
function petals(t, cx, cz, span = 24, h = 18) { PETALS.forEach((p, i) => { p.visible = true; const y = h - ((t * 2 + i * 1.11) % h); p.position.set(X.snow + cx + ((i * 11.3) % span) - span / 2 + Math.sin(t * 1.5 + i) * 1.2, y, cz + ((i * 5.7) % span) - span / 2); p.rotation.set(t * 2 + i, t * 3 + i, i); }); }
const steamM = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.26, depthWrite: false, roughness: 1 });
const STEAM = Array.from({ length: 46 }, () => prop(mesh(new THREE.SphereGeometry(1, 10, 8), steamM, false)));
let steamN = 0; RESETS.push(() => { steamN = 0; });
function steam(cx, cz, t, n = 8, r = 3, h = 8, s = 1) { for (let k = 0; k < n && steamN < STEAM.length; k++) { const p = STEAM[steamN++]; p.visible = true; const ph = ((t * 0.35 + k / n) % 1); const a = k * 2.4; p.position.set(X.snow + cx + Math.cos(a) * r * 0.5 + Math.sin(t + k) * 0.4, 0.6 + ph * h, cz + Math.sin(a) * r * 0.5); p.scale.setScalar((0.6 + ph * 1.6) * s); } }
// ---- penguin ----
function mkPenguin() { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.7, 18, 14), sm("#1c1c24")); b.scale.set(1, 1.35, 0.95); b.position.y = 0.95; g.add(b);
  const bel = mesh(new THREE.SphereGeometry(0.6, 18, 14), sm("#ffffff")); bel.scale.set(0.85, 1.2, 0.6); bel.position.set(0, 0.9, 0.32); g.add(bel);
  const hd = mesh(new THREE.SphereGeometry(0.48, 16, 12), sm("#1c1c24")); hd.position.y = 2.05; g.add(hd);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 8, 6), sm("#ffffff")); e.position.set(s * 0.18, 2.12, 0.4); g.add(e); const p_ = mesh(new THREE.SphereGeometry(0.05, 6, 5), sm("#111")); p_.position.set(s * 0.18, 2.12, 0.49); g.add(p_);
    const f = rbm(0.3, 0.08, 0.4, sm("#ff9a1f"), 0.03); f.position.set(s * 0.25, 0.04, 0.25); g.add(f); const w = mesh(new THREE.SphereGeometry(0.3, 10, 8), sm("#1c1c24")); w.scale.set(0.3, 1.2, 0.8); w.position.set(s * 0.7, 1.05, 0); w.rotation.z = s * 0.25; g.add(w); g.userData["w" + s] = w; }
  const bk = mesh(new THREE.ConeGeometry(0.12, 0.35, 8), sm("#ff9a1f")); bk.rotation.x = Math.PI / 2; bk.position.set(0, 1.96, 0.55); g.add(bk);
  return g; }
const PENG = prop(mkPenguin());
function penguin(x, y, z, ry, t, s = 1.2) { PENG.visible = true; PENG.position.set(X.snow + x, y + Math.abs(Math.sin(t * 6)) * 0.05, z); PENG.rotation.set(0, ry, Math.sin(t * 6) * 0.08); PENG.scale.setScalar(s); PENG.userData["w1"].rotation.z = 0.25 + Math.sin(t * 8) * 0.3; PENG.userData["w-1"].rotation.z = -0.25 - Math.sin(t * 8) * 0.3; }
// ---- ice ----
const iceM = sm("#bfefff", { transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1, emissive: "#4fb4d8", emissiveIntensity: 0.25 });
const ICEB = Array.from({ length: 12 }, () => prop(mesh(new THREE.BoxGeometry(1, 1, 1), iceM, false)));
let SNOWB = [];
function freeze(k) { if (k <= 0.001) return; SNOWB.forEach((b, i) => { const I = ICEB[i]; if (!I) return; I.visible = true; const h = b.h * k + 1; I.scale.set(14, h, 14); I.position.set(X.snow + b.x, h / 2, b.z - Math.sign(b.x) * 0); }); ICEG.visible = true; ICEG.position.set(X.snow, 0.06, -30); ICEG.material.opacity = 0.6 * k; }
const ICEG = prop(mesh(new THREE.PlaneGeometry(40, 160), sm("#c9f3ff", { transparent: true, opacity: 0.6, roughness: 0.02, metalness: 0.2 }), false)); ICEG.rotation.x = -Math.PI / 2;
const ICICLES = Array.from({ length: 40 }, () => prop(mesh(new THREE.ConeGeometry(0.22, 1.6, 6), iceM, false)));
function icicles(k) { if (k <= 0.01) return; let n = 0; SNOWB.forEach((b) => { for (let j = 0; j < 3 && n < ICICLES.length; j++) { const I = ICICLES[n++]; I.visible = true; I.rotation.set(Math.PI, 0, 0); I.scale.set(1, k * (1 + (j % 2)), 1); I.position.set(X.snow + b.x - Math.sign(b.x) * 6.7, 5.4 - 0.8 * k, b.z - 4 + j * 4); } }); }
const ICECUBE = prop(mesh(new THREE.BoxGeometry(1, 1, 1), sm("#c9f3ff", { transparent: true, opacity: 0.5, roughness: 0.02, emissive: "#5ac8e8", emissiveIntensity: 0.2 }), false));
// ---- train with icicles ----
const TRAIN = prop(new THREE.Group());
{ const b = rbm(3.4, 3.6, 16, sm("#f3f4f6", { metalness: 0.3, roughness: 0.4 }), 0.4); b.position.y = 1.8; TRAIN.add(b); const st = rbm(3.5, 0.5, 16.1, sm("#16a34a"), 0.05); st.position.y = 1.2; TRAIN.add(st);
  for (let z = -6; z <= 6; z += 2.4) for (const sx of [-1.72, 1.72]) { const wdw = rbm(0.05, 1.1, 1.6, sm("#1f2937", { metalness: 0.4, roughness: 0.2 }), 0.02); wdw.position.set(sx, 2.5, z); TRAIN.add(wdw); }
  const sg = mesh(new THREE.PlaneGeometry(3, 0.8), sm("#fff", { map: signT("電車", "#16a34a", "#ffffff") }), false); sg.position.set(0, 3.1, 8.03); TRAIN.add(sg);
  const IC = new THREE.Group(); TRAIN.add(IC); TRAIN.userData.ic = IC; for (let z = -7.5; z <= 7.5; z += 0.9) for (const sx of [-1.75, 1.75]) { const c_ = mesh(new THREE.ConeGeometry(0.16, 0.8 + ((z * 7) % 3 + 3) % 3 * 0.35, 6), iceM, false); c_.rotation.x = Math.PI; c_.position.set(sx, 3.2, z); IC.add(c_); }
  const cap = rbm(3.6, 0.4, 16.2, sm("#ffffff", { roughness: 0.9 }), 0.15); cap.position.y = 3.75; IC.add(cap); }
// ---- ramen bowl ----
const RAMEN = prop(new THREE.Group());
{ const bw = mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), sm("#c0392b", { side: THREE.DoubleSide, roughness: 0.3 })); bw.rotation.x = 0; bw.position.y = 1; RAMEN.add(bw);
  const soup = mesh(new THREE.CircleGeometry(0.95, 28), sm("#e8b060", { roughness: 0.3 }), false); soup.rotation.x = -Math.PI / 2; soup.position.y = 0.95; RAMEN.add(soup);
  for (let i = 0; i < 14; i++) { const n_ = mesh(new THREE.TorusGeometry(0.18 + (i % 4) * 0.12, 0.025, 5, 16), sm("#f6d76a"), false); n_.rotation.x = Math.PI / 2; n_.position.set(Math.sin(i) * 0.2, 0.97, Math.cos(i) * 0.2); RAMEN.add(n_); }
  const eg = mesh(new THREE.SphereGeometry(0.22, 12, 10), sm("#fff8e8")); eg.scale.set(1, 0.6, 1); eg.position.set(0.4, 1.0, 0.1); RAMEN.add(eg); const yo = mesh(new THREE.CircleGeometry(0.12, 12), sm("#ff9f1f"), false); yo.rotation.x = -Math.PI / 2; yo.position.set(0.4, 1.14, 0.1); RAMEN.add(yo);
  const nr = rbm(0.5, 0.06, 0.6, sm("#e8e2d0"), 0.02); nr.position.set(-0.4, 1.0, -0.2); RAMEN.add(nr);
  const IC = mesh(new THREE.BoxGeometry(2.3, 1.4, 2.3), sm("#c9f3ff", { transparent: true, opacity: 0.55, roughness: 0.02, emissive: "#5ac8e8", emissiveIntensity: 0.25 }), false); IC.position.y = 0.9; RAMEN.add(IC); RAMEN.userData.ic = IC; }
// ---- hammers ----
function mkHammer() { const g = new THREE.Group(); const h = mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), sm("#8a5a2a")); h.position.y = -1.0; g.add(h); const hd = rbm(1.1, 0.6, 0.6, sm("#555", { metalness: 0.6, roughness: 0.3 }), 0.08); hd.position.y = -2.3; g.add(hd); return g; }
const HAM = [prop(mkHammer()), prop(mkHammer())];
function holdHammer(ch, i, H) { ch.root.updateMatrixWorld(true); H.visible = true; ch.arms[1].getWorldQuaternion(H.quaternion); H.position.copy(handPos(ch, 1)); H.scale.setScalar(ch.scale); }
// ---- geyser ----
const GEY = prop(mesh(new THREE.CylinderGeometry(1.2, 1.8, 1, 20, 1, true), sm("#bfe9ff", { transparent: true, opacity: 0.7, roughness: 0.05, emissive: "#6ac8f0", emissiveIntensity: 0.3, side: THREE.DoubleSide }), false));
const PLUGZ = -66;
// ---- winter overlay for the outside world ----
const SNOWG = prop(mesh(new THREE.PlaneGeometry(900, 900), sm("#f4f8ff", { roughness: 0.9 }), false)); SNOWG.rotation.x = -Math.PI / 2;
function winter() { SNOWG.visible = true; SNOWG.position.set(X.ext, 0.25, 0); }
const SNOWMAN = prop(new THREE.Group());
{ const w = sm("#ffffff", { roughness: 0.85 }); [[1.0, 1.0], [0.72, 2.5], [0.5, 3.55]].forEach(([r, y]) => { const s_ = mesh(new THREE.SphereGeometry(r, 20, 14), w); s_.position.y = y; SNOWMAN.add(s_); });
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.06, 8, 6), sm("#111")); e.position.set(s * 0.17, 3.68, 0.45); SNOWMAN.add(e); } const n_ = mesh(new THREE.ConeGeometry(0.08, 0.5, 8), sm("#ff7a1f")); n_.rotation.x = Math.PI / 2; n_.position.set(0, 3.55, 0.65); SNOWMAN.add(n_);
  const sc = mesh(new THREE.TorusGeometry(0.5, 0.1, 8, 20), sm("#e53935")); sc.rotation.x = Math.PI / 2; sc.position.y = 3.1; SNOWMAN.add(sc); }
const yuiSitY = (k) => lerp(0, (0.47 - 2) * GS + 0.3 * GS, k);
function yuiSit(k, x = 0, z = 0, ry = 0) { put(yas, "ext", x, yuiSitY(k), z, ry, GS); yas.legs[0].rotation.x = yas.legs[1].rotation.x = -Math.PI / 2 * k; }
// scarf + bobble hat for Yui in winter
{ const G = new THREE.Group(); const hat = mesh(new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), sm("#e53935", { roughness: 0.9 })); hat.position.y = 0.98; hat.scale.set(1.05, 1, 1.05); G.add(hat); const pom = mesh(new THREE.SphereGeometry(0.17, 10, 8), sm("#ffffff")); pom.position.y = 1.6; G.add(pom); addExtra(yas, "beanie", G); }
// ---------- build the snow set ----------
const _BS1 = buildSets;
buildSets = async function () {
  await _BS1();
  const S = addSet("snow", X.snow); addSky(S);
  const snT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f2f7ff"; g.fillRect(0, 0, w, h); let s = 4; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.8)" : "rgba(150,180,220,0.18)"; g.fillRect(r() * w, r() * h, 3, 3); } }, [60, 60]);
  const gr = mesh(new THREE.PlaneGeometry(420, 420), sm("#fff", { map: snT, roughness: 0.9 }), false); gr.rotation.x = -Math.PI / 2; S.add(gr);
  const road = mesh(new THREE.PlaneGeometry(9, 130), sm("#d8e2ee", { roughness: 0.7 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, -30); S.add(road);
  const cols = [["#f4e3c4", "ラーメン", "#7a3b1f", "#c0392b", "#2f6b8a"], ["#f7d0d8", "温泉", "#1f7a4a", "#2fa86a", "#7a4d9e"], ["#cfe3f7", "郵便局", "#1f3f7a", "#e02424", "#3f5f9e"], ["#f4ead8", "学校", "#1f4fd1", "#1f4fd1", "#1f4fd1"], ["#fff3c4", "市役所", "#1f3f9a", "#f3c623", "#1f3f9a"], ["#e6dcf4", "旅館", "#3a2a6a", "#6a4ab0", "#6b3f8a"]];
  const snowM = sm("#ffffff", { roughness: 0.9 });
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const c_ = cols[(i + (side > 0 ? 3 : 0)) % cols.length], h = 16 + ((i * 7 + (side > 0 ? 1 : 0)) % 3) * 2.5, z = 14 - i * 13.2;
    building(S, { x: side * 11, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w: 13, h, col: c_[0], label: c_[1], shop: c_[2], awn: c_[3], shut: c_[4] });
    const tri = new THREE.Shape(); tri.moveTo(-6.6, 0); tri.lineTo(0, 5.5); tri.lineTo(6.6, 0); tri.lineTo(-6.6, 0);
    const cap = mesh(new THREE.ExtrudeGeometry(tri, { depth: 13.8, bevelEnabled: false }), snowM); cap.position.set(side * 17, h + 0.12, z - 6.9); S.add(cap);
    SNOWB.push({ x: side * 17, z, h }); }
  // lantern strings
  const lanM = sm("#e53935", { emissive: "#ff3a2a", emissiveIntensity: 0.5 });
  for (let k = 0; k < 6; k++) { const z = 8 - k * 12; cable(S, [-10, 9, z], [10, 9, z], 0.03); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(0.42, 12, 10), lanM); l.scale.set(1, 1.25, 1); l.position.set(-7.5 + i * 2.5, 8.3, z); S.add(l); } }
  // central onsen pool
  const rockM = sm("#7f8790", { roughness: 0.9, flatShading: true }), hotM = sm("#5fd3d8", { roughness: 0.1, emissive: "#1f8a9a", emissiveIntensity: 0.35 });
  function pool(x, z, r) { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const rk = mesh(new THREE.DodecahedronGeometry(0.75 * r / 4, 0), rockM); rk.position.set(x + Math.cos(a) * r, 0.35, z + Math.sin(a) * r); rk.rotation.set(i, i * 2, 0); S.add(rk); }
    const w = mesh(new THREE.CircleGeometry(r, 32), hotM, false); w.rotation.x = -Math.PI / 2; w.position.set(x, 0.45, z); S.add(w); }
  pool(0, -22, 4.2); pool(-3.2, -48, 2.6); pool(3.4, -36, 2.4);
  // ramen yatai
  { const Y = new THREE.Group(); Y.position.set(-3.6, 0, 3); Y.rotation.y = 0.5; S.add(Y); const wood = sm("#a8763e");
    const b = rbm(3.6, 1.8, 1.8, wood, 0.08); b.position.y = 0.9; Y.add(b); const rf = rbm(4.2, 0.25, 2.4, sm("#5a3a22"), 0.05); rf.position.y = 3.6; Y.add(rf);
    for (const x of [-1.7, 1.7]) { const p = rbm(0.15, 1.8, 0.15, wood, 0.02); p.position.set(x, 2.7, 0.8); Y.add(p); }
    const nT = cvTex(256, 64, (g, w, h) => { g.fillStyle = "#c0392b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 40px 'IPAGothic','WenQuanYi Zen Hei',sans-serif"; g.textAlign = "center"; g.fillText("ら ー め ん", w / 2, 46); });
    const nr = mesh(new THREE.PlaneGeometry(3.6, 0.9), sm("#fff", { map: nT, side: THREE.DoubleSide }), false); nr.position.set(0, 3.05, 0.95); Y.add(nr);
    const lan = mesh(new THREE.SphereGeometry(0.35, 12, 10), lanM); lan.scale.set(1, 1.3, 1); lan.position.set(1.9, 2.9, 1.0); Y.add(lan); }
  // snowy trees
  for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (30 + (i * 7) % 20), z = 20 - i * 7; const tk = mesh(new THREE.CylinderGeometry(0.4, 0.5, 3, 6), sm("#6a4a2a")); tk.position.set(x, 1.5, z); S.add(tk);
    for (let k = 0; k < 3; k++) { const c_ = mesh(new THREE.ConeGeometry(3 - k * 0.8, 3.2, 8), sm(k === 2 ? "#ffffff" : "#2f6b4a")); c_.position.set(x, 4 + k * 2, z); S.add(c_); } }
  // back rows + snowy hills
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const h = 14 + (i % 3) * 3; const b = mesh(new THREE.BoxGeometry(12, h, 12), sm(["#f4e3c4", "#cfe3f7", "#f7d0d8", "#fff3b0"][i % 4])); b.position.set(side * 26, h / 2, 16 - i * 13); S.add(b); const r = mesh(new THREE.ConeGeometry(9, 5, 4), snowM); r.position.set(side * 26, h + 2.5, 16 - i * 13); r.rotation.y = Math.PI / 4; S.add(r); }
  for (let i = 0; i < 8; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#eef4ff", { roughness: 0.95 }), false); h.scale.set(1.6, 0.45, 1); h.position.set(-160 + i * 45, -6, -190); S.add(h); }
  // the Dragon Bath (龍の湯) at the end of the street
  { const D = new THREE.Group(); D.position.set(0, 0, -84); S.add(D); const wood = sm("#8a5232", { roughness: 0.7 });
    const body = rbm(34, 14, 14, wood, 0.2); body.position.set(0, 7, -7); D.add(body);
    const roof = mesh(new THREE.CylinderGeometry(0.1, 1, 1, 4, 1), sm("#3a3f4a")); roof.scale.set(28, 8, 12); roof.rotation.y = Math.PI / 4; roof.position.set(0, 18, -7); D.add(roof);
    const rs = mesh(new THREE.BoxGeometry(36, 1.2, 16), snowM); rs.position.set(0, 14.6, -7); D.add(rs);
    const nT = cvTex(512, 160, (g, w, h) => { g.fillStyle = "#b71c1c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f3c623"; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#fff"; g.font = "bold 110px 'IPAGothic','WenQuanYi Zen Hei',sans-serif"; g.textAlign = "center"; g.fillText("龍の湯", w / 2, 122); });
    const sg = mesh(new THREE.PlaneGeometry(14, 4.4), sm("#fff", { map: nT }), false); sg.position.set(0, 11, 0.05); D.add(sg);
    const nr = mesh(new THREE.PlaneGeometry(8, 3), sm("#1f3f9a", { side: THREE.DoubleSide }), false); nr.position.set(0, 5.5, 0.08); D.add(nr);
    const door = rbm(7, 5.5, 0.3, sm("#2a1a10"), 0.05); door.position.set(0, 2.75, 0.02); D.add(door);
    // dragon on the roof
    const dg = sm("#2ea65a", { roughness: 0.5 }); for (let i = 0; i < 14; i++) { const s_ = mesh(new THREE.SphereGeometry(1.1 - i * 0.04, 12, 10), dg); s_.position.set(-13 + i * 2, 21 + Math.sin(i * 0.9) * 1.6, -7); D.add(s_); }
    const hd = mesh(new THREE.SphereGeometry(1.6, 14, 12), dg); hd.scale.set(1.3, 1, 1); hd.position.set(15.5, 23.5, -6); D.add(hd);
    for (const s of [-1, 1]) { const hr = mesh(new THREE.ConeGeometry(0.3, 1.6, 8), sm("#f3c623")); hr.position.set(15, 25.3, -6 + s * 0.7); hr.rotation.z = 0.4; D.add(hr); const e = mesh(new THREE.SphereGeometry(0.25, 8, 6), sm("#ffd23f", { emissive: "#ffb000", emissiveIntensity: 0.6 })); e.position.set(16.8, 24, -6 + s * 0.7); D.add(e); }
    // the big plug (栓) in a stone basin in front
    const bas = rbm(9, 1.6, 6, sm("#9aa0a8", { roughness: 0.9 }), 0.2); bas.position.set(0, 0.8, PLUGZ + 84); D.add(bas);
    const pl = mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.9, 24), sm("#6a4a2a")); pl.position.set(0, 2.05, PLUGZ + 84); D.add(pl);
    const hnd = rbm(0.4, 1.2, 2.6, sm("#444", { metalness: 0.6 }), 0.1); hnd.position.set(0, 2.9, PLUGZ + 84); D.add(hnd); }
};
const insideS = () => { SETS.snow.userData.sky.material.map = DOME.day; };
// ===================== SHOTS =====================
function crowd(t, list) { list.forEach(([p, x, z, ry, fn], i) => { put(p, "snow", x, 0, z, ry); idle(p, t + i); if (fn) fn(p, i); }); }
// ===== HOOK — identical visual hook =====
S(0, "ext", "day", 50, C("ext", [70, 150, -330], [0, 70, 0], [0, 46, -78], [0, 45, -24]), (lt) => {
  extCommon(); yasStand(); yas.extras.butt.visible = true; idle(yas, lt, 0.3); trafficRoad(lt, 0.06);
  return [BP(BX("ext", 0, 62, -26), "🏙️ 40,000,000人", j(0.16), { kind: "gold", size: 50, life: j(2.85) - j(0.16) })];
});
S(j(2.88), "ext", "day", 62, C("ext", [0, -303, -125], [0, -303, 0], [0, -303, 95], [0, -303, 200]), (lt) => { extCommon(); trafficTunnel(lt); return []; });
// the snowy onsen town
S(j(3.78), "snow", "day", 50, snowCam([0, 60, 46], [0, 4, -40], [0, 38, 24], [0, 5, -50]), (lt) => {
  insideS(); const t0 = j(3.78); steam(0, -22, lt, 8, 4, 10, 1.4); steam(-3.2, -48, lt, 5, 3, 8); steam(3.4, -36, lt, 5, 3, 8); snowfall("snow", lt, 0, 0, -20, 40, 30, 1.6);
  PEOPLE.forEach((p, i) => { put(p, "snow", -3 + i * 1.6, 0, 8 - i * 7, i % 2 ? Math.PI : 0); walk(p, lt + i, 0.9); p.root.position.z += (i % 2 ? -1 : 1) * lt * 1.6; });
  return [BP(SB(0, 28, -20), "ケツランド", 0.2, { kind: "gold", size: 72, life: j(4.48) - t0 - 0.1 }),
    BP(SB(0, 14, -22), "♨️ 温泉 ×100", j(4.48) - t0, { size: 42 }), BP(SB(-6, 16, 2), "🍜 ラーメン屋 ×500", j(5.52) - t0, { size: 40 })];
});
S(j(6.8), "snow", "day", 40, snowCam([2.5, 3.2, -11], [0, 1.8, -17.5], [2, 3.0, -12.5], [0, 1.8, -17.5]), (lt) => {
  insideS(); const t0 = j(6.8); steam(0, -22, lt, 8, 4, 10, 1.2); snowfall("snow", lt, 0, 0, -16, 14, 10);
  penguin(0, 0, -17.2, 0.2, lt); PENG.rotation.y = lt > j(7.6) - t0 ? 0.2 + Math.sin(lt * 3) * 0.3 : 0.2;
  return [BP(SB(0, 4.6, -17.2), "🐧 …なぜか？", j(7.6) - t0, { size: 44 })];
});
// she takes a bath → spring
S(j(8.72), "snow", "day", 46, snowCam([1.5, 6, 16], [0, 5, 0], [1.2, 5.6, 14.5], [0, 5.2, 0]), (lt) => {
  insideS(); const t0 = j(8.72); const spring = lt > j(10.08) - t0 - 0.2; if (spring) petals(lt, 0, 2, 18, 14); else snowfall("snow", lt, 0, 0, 2, 18, 14);
  crowd(lt, [[p1, -2.6, 0.5, 0.3], [p2, 0, -1.4, 0], [p4, 2.6, 0.8, -0.3]]); [p1, p2, p4].forEach((p) => { p.face(spring ? { eyes: "happy", mouth: "grin" } : { eyes: "open", mouth: "flat" }); if (spring) p.arms[1].rotation.set(-2.6, 0, -0.4); });
  return [BP(SB(0, 10.5, -4), "🛁 ユイのお風呂", 0.25, { size: 42, life: j(10.08) - t0 - 0.4 }), BP(SB(0, 10.5, -4), "🌸 春！", j(10.08) - t0, { kind: "gold", size: 56 })];
});
// she eats ice cream → snow
S(j(11.2), "snow", "day", 46, snowCam([1.0, 5.4, 15], [0, 4.6, 0], [0.6, 5.2, 13.5], [0, 4.8, 0]), (lt) => {
  insideS(); const t0 = j(11.2); const sn = lt > j(12.32) - t0 - 0.2; if (sn) snowfall("snow", lt, 0, 0, 2, 18, 14, 2.2);
  crowd(lt, [[p3, -2.8, 0.6, 0.35], [p5, 0, -1.2, 0], [p1, 2.8, 0.4, -0.35]]); [p3, p5, p1].forEach((p) => { p.face(sn ? { eyes: "wide", mouth: "o" } : SMILE); p.neck.rotation.x = sn ? -0.4 : 0; });
  return [BP(SB(0, 10.5, -4), "🍦 アイス", 0.25, { size: 44, life: j(12.32) - t0 - 0.4 }), BP(SB(0, 10.5, -4), "❄️ 雪！", j(12.32) - t0, { kind: "gold", size: 56 })];
});
// winter: she sits in the snow for hours
S(j(13.3), "ext", "day", 46, C("ext", [120, 120, 240], [0, 70, 0], [105, 112, 215], [0, 62, 0]), (lt) => {
  extCommon(); winter(); const t0 = j(13.3); yas.extras.beanie.visible = true; snowfall("ext", lt * 6, 60, 40, 120, 200, 160, 14);
  const k = eio(clamp((lt - (j(16.03) - t0) + 0.1) / 0.6, 0, 1)); yuiSit(k); yas.face(k > 0.9 ? { eyes: "happy", mouth: "smile" } : SMILE); idle(yas, lt, 0.3);
  return [BP(headC(yas).add(V(0, 14, 0)), "⛄ 冬", j(14.99) - t0, { kind: "red", size: 52, life: j(16.0) - j(14.99) }), BP(headC(yas).add(V(0, 14, 0)), "🪑 雪の上に…", j(16.03) - t0, { size: 44, life: j(17.5) - j(16.03) }), BP(headC(yas).add(V(0, 14, 0)), "⏰ 何時間も", j(17.56) - t0, { kind: "gold", size: 48 })];
});
// ===== Ren & grandpa =====
S(j(18.3), "snow", "day", 40, snowCam([1.0, 4.8, -8.5], [0.2, 3.0, -19.5], [0.8, 4.6, -9.8], [0.2, 3.0, -19.5]), (lt) => {
  insideS(); const t0 = j(18.3); steam(0, -22, lt, 5, 4, 8, 0.8);
  put(ren, "snow", -1.6, 0, -17.6, 0.2, RENS); idle(ren, lt); ren.face(SMILE); if (lt < j(19.1) - t0) wave(ren, lt);
  put(jii, "snow", 1.8, 0, -18.4, -0.3); idle(jii, lt); jii.face(JOY); if (lt > j(19.15) - t0) jii.arms[1].rotation.set(-2.4, 0, -0.3);
  return [B(ren, "レン 👋", j(18.7) - t0, { kind: "green", size: 40, life: j(19.15) - j(18.7) }), B(jii, "👴 おじいちゃん ♨️ 温泉の番人", j(19.15) - t0, { kind: "gold", size: 32 })];
});
S(j(20.8), "snow", "day", 44, snowCam([0.5, 5.8, -4.5], [0.3, 3.0, -18], [0.3, 5.6, -6], [0.3, 3.0, -18]), (lt) => {
  insideS(); const t0 = j(20.8); const sad = lt > j(24.75) - t0;
  put(jii, "snow", 3.0, 0, -18.6, -0.5); idle(jii, lt); jii.face(sad ? SAD : FLAT); jii.neck.rotation.x = sad ? 0.3 : 0;
  put(ren, "snow", 1.5, 0, -17.2, -0.4, RENS); idle(ren, lt); ren.face(sad ? ANGRY : FLAT);
  [[p1, -3.2, -16.6, 0.6], [p3, -1.4, -15, 0.5], [p5, -2.6, -18.6, 0.7]].forEach(([p, x, z, ry], i) => { put(p, "snow", x, 0, z, ry); laugh(p, lt, i); if (i === 1) point(p, 1); else if (i === 2) p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [BP(SB(-2.4, 6.6, -16), "😂😂", j(21.3) - t0, { size: 46, life: j(22.5) - j(21.3) }), B(p3, "レン、温泉なんてもう古いよ！誰も来ないよ！😂", j(22.5) - t0, { size: 28 })];
});
// January morning: Yui builds a snowman, sitting for 3 hours
S(j(25.8), "ext", "morning", 44, C("ext", [-80, 80, 210], [10, 40, 0], [-70, 74, 186], [10, 38, 0]), (lt) => {
  extCommon(); winter(); const t0 = j(25.8); yas.extras.beanie.visible = true; snowfall("ext", lt * 6, -20, 40, 110, 200, 160, 14);
  const k = eio(clamp((lt - 0.3) / 0.8, 0, 1)); yuiSit(k, -14, 0, 0.5); yas.face({ eyes: "happy", mouth: "smile" });
  const b = clamp((lt - (j(27.38) - t0)) / 2.2, 0.15, 1); SNOWMAN.visible = true; SNOWMAN.position.set(X.ext + 22, 0, 20); SNOWMAN.scale.setScalar(GS * 0.6 * b); SNOWMAN.rotation.y = -0.4;
  yas.arms[0].rotation.set(-1.2 + Math.sin(lt * 5) * 0.3, 0, 0.3); yas.arms[1].rotation.set(-1.2 - Math.sin(lt * 5) * 0.3, 0, -0.3);
  return [BP(BX("ext", 0, 150, 0), "📅 1月の朝", 0.2, { kind: "red", size: 48, life: j(27.38) - t0 - 0.3 }), BP(BX("ext", 0, 150, 0), "⛄ 雪だるま作り", j(27.38) - t0, { size: 44, life: j(29.14) - j(27.38) }), BP(BX("ext", 0, 150, 0), "⏰ 3時間…", j(29.14) - t0, { kind: "gold", size: 52 })];
});
// the town freezes
S(j(31.4), "snow", "morning", 50, snowCam([0, 22, 30], [0, 6, -30], [0, 20, 26], [0, 6, -34]), (lt, d) => {
  insideS(); const t0 = j(31.4); const k = clamp(lt / 0.9, 0, 1); freeze(k); icicles(k); snowfall("snow", lt, 0, 0, 0, 40, 26, 1.6);
  return [BP(SB(0, 16, -20), "🥶 凍った！", 0.3, { kind: "red", size: 58 })];
});
S(j(32.58), "snow", "morning", 46, snowCam([4, 6, 8], [-10, 9, -6], [3, 6.5, 6], [-10, 10, -8]), (lt) => {
  insideS(); freeze(1); icicles(1); snowfall("snow", lt, -4, 0, 0, 24, 18);
  return [BP(SB(-9, 13, -4), "🏢 → 🧊", 0.15, { kind: "gold", size: 54 })];
});
S(j(33.6), "snow", "morning", 48, snowCam([7, 4, -2], [0, 2.4, -14], [6, 4.2, -4], [0, 2.4, -14]), (lt) => {
  insideS(); freeze(1); TRAIN.visible = true; TRAIN.position.set(X.snow, 0, -14); TRAIN.rotation.set(0, 0.6, 0); TRAIN.scale.setScalar(1); TRAIN.userData.ic.visible = true;
  return [BP(SB(0, 6.5, -14), "🚃 → つらら", 0.15, { kind: "gold", size: 52 })];
});
S(j(34.74), "snow", "morning", 40, snowCam([0, 3.4, 4.6], [0, 1.4, 0], [0, 3.1, 4.0], [0, 1.4, 0]), (lt) => {
  insideS(); RAMEN.visible = true; RAMEN.position.set(X.snow, 0.0, 0); RAMEN.scale.setScalar(1.2); RAMEN.rotation.set(0, lt * 0.3, 0); RAMEN.userData.ic.visible = lt > 0.35; snowfall("snow", lt, 0, 0, 0, 8, 6, 0.6);
  return [BP(SB(0, 3.0, 0), "🍜 → 🧊", 0.35, { kind: "gold", size: 52 })];
});
// the mayor trapped in ice in his underpants
S(j(36.0), "snow", "morning", 44, snowCam([1.2, 5.0, 10.5], [0, 3.8, 0], [1.0, 4.8, 9.4], [0, 3.8, 0]), (lt) => {
  insideS(); const t0 = j(36.0); freeze(1); snowfall("snow", lt, 0, 0, 2, 14, 10);
  put(prefC, "snow", 0, 0, 0, 0.1); prefC.extras.cueca.visible = true; prefC.extras.hat.visible = true; prefC.face({ eyes: "wide", mouth: "o" }); prefC.arms[0].rotation.set(-0.3, 0, 0.9); prefC.arms[1].rotation.set(-0.3, 0, -0.9);
  ICECUBE.visible = true; ICECUBE.position.set(X.snow, 2.6, 0); ICECUBE.scale.set(4, 5.4, 3); ICECUBE.rotation.set(0, 0.1, 0);
  return [BP(SB(0, 6.4, 0), "🎩 市長", 0.2, { kind: "red", size: 44, life: j(37.62) - t0 - 0.3 }), BP(SB(0, 6.4, 0), "🩲🧊", j(37.62) - t0, { size: 60 })];
});
// the idea
S(j(39.36), "snow", "morning", 40, F(ren, { d: 7, d1: 6.2, yaw: 0.35, dy: 0.1, ly: -1.2 }), (lt) => {
  insideS(); const t0 = j(39.36); freeze(1); snowfall("snow", lt, 0, 0, 2, 14, 10);
  put(ren, "snow", 0, 0, 2, 0.4, RENS); idle(ren, lt); ren.face(lt > j(39.8) - t0 ? { eyes: "wide", mouth: "o" } : { eyes: "squint", mouth: "flat" });
  return [BP(headC(ren).add(V(0, 1.4, 0)), "💡", j(39.8) - t0, { size: 64 })];
});
// the Dragon Bath, its plug frozen
S(j(40.72), "snow", "morning", 48, snowCam([4, 6, -42], [0, 12, -84], [3, 5, -50], [0, 9, -84]), (lt) => {
  insideS(); const t0 = j(40.72); freeze(1); ICECUBE.visible = true; ICECUBE.position.set(X.snow, 1.8, PLUGZ); ICECUBE.scale.set(5.4, 3.6, 5.4);
  put(ren, "snow", -5.6, 0, -58, Math.PI + 0.3, RENS); put(jii, "snow", -3.4, 0, -58.6, Math.PI + 0.3); [ren, jii].forEach((p) => { idle(p, lt); p.neck.rotation.x = -0.3; });
  return [BP(SB(0, 22, -84), "🐉 龍の湯", j(42.74) - t0, { kind: "gold", size: 56, life: j(43.9) - j(42.74) }), BP(SB(0, 7, PLUGZ), "🧊 栓が凍った…", j(43.94) - t0, { kind: "red", size: 46 })];
});
// two hammers: KAN! KAN! BAAN!
S(j(45.3), "snow", "morning", 44, snowCam([5, 10, PLUGZ - 12], [0, 2.8, PLUGZ + 2.6], [4.6, 9.6, PLUGZ - 11.4], [0, 2.8, PLUGZ + 2.6]), (lt) => {
  insideS(); const t0 = j(45.3); const hits = [j(46.74), j(47.14), j(47.46)].map((x) => x - t0); const broke = lt > hits[2] + 0.05;
  if (!broke) { ICECUBE.visible = true; ICECUBE.position.set(X.snow, 1.8, PLUGZ); ICECUBE.scale.set(5.4, 3.6, 5.4); }
  const sw = (lt2) => { let m = 1; for (const h of hits) { const d = lt2 - h; if (d > -0.25 && d < 0.1) m = Math.min(m, Math.abs(d) / 0.25); } return m; };
  put(ren, "snow", -2.4, 0, PLUGZ + 3.4, Math.PI - 0.5, RENS); put(jii, "snow", 2.4, 0, PLUGZ + 3.4, Math.PI + 0.5);
  [ren, jii].forEach((p, i) => { idle(p, lt); const m = sw(lt + i * 0.03); p.arms[1].rotation.set(-0.7 - 2.3 * m, 0, -0.1); p.face({ eyes: "squint", mouth: "open", brows: "angry" }); holdHammer(p, i, HAM[i]); });
  const res = [BP(SB(0, 7, PLUGZ), "🔨🔨 二人で！", 0.2, { kind: "gold", size: 46, life: hits[0] - 0.3 })];
  ["カン！", "カン！", "バーン！"].forEach((s, i) => res.push(BP(SB(i === 1 ? 2 : i === 2 ? 0 : -2, 6 + i, PLUGZ), s, hits[i], { kind: i === 2 ? "red" : "", size: 50 + i * 10, life: i === 2 ? 2 : hits[i + 1] - hits[i] })));
  if (broke) steam(0, PLUGZ, lt, 8, 3, 8, 1.3);
  return res;
});
// the hot water bursts out
S(j(48.0), "snow", "morning", 50, snowCam([8, 6, -44], [0, 12, PLUGZ], [9, 7, -40], [0, 16, PLUGZ]), (lt) => {
  insideS(); const t0 = j(48.0); freeze(1); const h = Math.min(30, lt * 40); GEY.visible = true; GEY.position.set(X.snow, h / 2, PLUGZ); GEY.scale.set(1, h, 1); steam(0, PLUGZ, lt, 8, 5, 26, 1.1);
  [[ren, -3, -58, RENS], [jii, 3, -58.6, 1]].forEach(([p, x, z, s]) => { put(p, "snow", x, 0, z, Math.PI, s); cheer(p, lt, x); p.neck.rotation.x = -0.6; p.face(JOY); });
  return [BP(SB(0, 20, PLUGZ), "♨️ 噴き出した！", 0.15, { kind: "gold", size: 52 })];
});
// steam spreads, the ice melts
S(j(48.9), "snow", "morning", 52, snowCam([0, 30, 36], [0, 6, -34], [0, 26, 30], [0, 6, -38]), (lt, d) => {
  insideS(); const t0 = j(48.9); const k = 1 - clamp((lt - (j(50.58) - t0) + 0.6) / (d - 0.4), 0, 1); freeze(k); icicles(k);
  steam(0, -60, lt, 10, 10, 18, 3); steam(0, -30, lt, 10, 16, 14, 3); steam(0, 0, lt, 10, 16, 12, 3);
  return [BP(SB(0, 20, -24), "🌫️ 湯気が広がる", 0.2, { size: 44, life: j(50.58) - t0 - 0.3 }), BP(SB(0, 20, -24), "💧 とけていく…", j(50.58) - t0, { kind: "green", size: 48 })];
});
// the mayor comes out all warm: "ごめんなさい"
S(j(51.7), "snow", "day", 42, snowCam([0.2, 4.8, 9.5], [0.3, 3.2, -0.4], [0.2, 4.6, 8.4], [0.3, 3.2, -0.4]), (lt) => {
  insideS(); const t0 = j(51.7);
  put(prefC, "snow", 1.6, 0, -0.6, -0.4); prefC.extras.cueca.visible = true; prefC.extras.hat.visible = true; idle(prefC, lt);
  const sorry = lt > j(53.76) - t0; prefC.face(sorry ? { eyes: "closed", mouth: "smile", brows: "sad" } : { eyes: "happy", mouth: "smile" }); if (sorry) prefC.neck.rotation.x = 0.45;
  put(ren, "snow", -1.6, 0, 0.6, 0.4, RENS); idle(ren, lt); ren.face(sorry ? JOY : SMILE);
  return [B(prefC, "☺️ ぽかぽか", j(52.26) - t0, { size: 42, life: j(53.7) - j(52.26) }), B(prefC, "レンくん、ごめんなさい 🙇", j(53.76) - t0, { kind: "gold", size: 36 })];
});
// ===== today: the best onsen town in the world =====
function bathers(lt) { [[p1, -1.6, -20.6, 0.6], [p2, 1.8, -21, -0.5], [p4, 0.2, -24.2, 0.1], [prefC, -2.2, -23.6, 1.2]].forEach(([p, x, z, ry], i) => { put(p, "snow", x, -1.2, z, ry); p.legs[0].rotation.x = p.legs[1].rotation.x = -Math.PI / 2; p.face({ eyes: "happy", mouth: "smile" }); p.arms[0].rotation.set(-0.3, 0, 0.6); p.arms[1].rotation.set(-0.3, 0, -0.6); if (p === prefC) prefC.extras.hat.visible = true; }); }
S(j(55.0), "snow", "day", 48, snowCam([3, 9, -4], [0, 2, -22], [2, 8, -7], [0, 2, -22]), (lt) => {
  insideS(); const t0 = j(55.0); steam(-3.2, -48, lt, 5, 3, 8); steam(3.4, -36, lt, 5, 3, 8); bathers(lt);
  penguin(2.6, -0.4, -23.4, -0.6, lt, 1.1);
  return [BP(SB(0, 10, -22), "♨️ 世界一の温泉の街", j(55.52) - t0, { kind: "gold", size: 42, life: j(57.84) - j(55.52) }), BP(SB(2.6, 5, -23.4), "🐧 毎日入浴中", j(57.84) - t0, { kind: "green", size: 46 })];
});
S(j(59.36), "ext", "day", 40, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 180], [0, 140, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = j(59.36); idle(yas, lt, 0.4); yas.extras.beanie.visible = true; yas.face(lt > j(60.6) - t0 ? { eyes: "happy", mouth: "smile" } : { eyes: "closed", mouth: "smile" });
  yas.arms[1].rotation.set(-0.6, 0, -0.55); yas.neck.rotation.z = Math.sin(lt * 2) * 0.05;
  return [B(yas, "ちょっと寒かっただけ 😇", j(60.16) - t0, { size: 40 })];
});
// ===== CTA =====
S(j(61.36), "snow", "day", 44, snowCam([0.6, 4.4, -12.6], [0, 1.8, -21], [0.4, 4.2, -13.6], [0, 1.8, -21]), (lt) => {
  insideS(); const t0 = j(61.36);
  [[ren, -1.4, -20.4, 0.2, RENS], [jii, 1.4, -21, -0.2, 1]].forEach(([p, x, z, ry, s]) => { put(p, "snow", x, -1.1 * s, z, ry, s); p.legs[0].rotation.x = p.legs[1].rotation.x = -Math.PI / 2; p.face(JOY); });
  penguin(0, -0.3, -23.2, 0, lt, 1.0);
  if (lt > 0.25) { wave(ren, lt); wave(jii, lt, -1); }
  return [BP(SB(0, 5.2, -21), "チャンネル登録 🔔", 0.25, { kind: "red", size: 54 })];
});
