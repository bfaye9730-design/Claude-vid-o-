// ===== FESSE-SUR-MER (version française) — beach town inside Chloé; her butt dive floods it, Lucas saves it =====
const KEEP_CASE = new Set(["chloé", "lucas", "fesse-sur-mer", "fesse-sur-mer?"]);
window.KIDNAME = "LUCAS";
X.ext = 3000; OUTDOOR.ext = 1;
const GS = 30;
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const yas = addCh(makeChar({ skin: "#c98f63", hair: "long", hairColor: "#5a2e14", lashes: true, shirtColor: "#f4c430", sleeves: "short", pants: "#3f6fb8", shoes: "#ffffff", seed: 901 }));
yas.free = true;
const caio = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#1e120a", shirtColor: "#2e86de", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 902 }));
const avo = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#1e120a", shirtColor: "#1f7ab0", sleeves: "long", pants: "#34495e", shoes: "#5a3a2a", seed: 903 }));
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
// ---------- the shopping ----------
const SHOP = prop(new THREE.Group());
{ const b = rbm(16, 11, 10, sm("#f8c7d8"), 0.2); b.position.y = 5.5; SHOP.add(b); const rf = rbm(16.6, 0.6, 10.6, sm("#e84393"), 0.1); rf.position.y = 11.2; SHOP.add(rf);
  const sg = mesh(new THREE.PlaneGeometry(11, 2), sm("#fff", { map: signT("SHOPPING", "#e84393", "#ffffff") }), false); sg.position.set(0, 9.2, 5.06); SHOP.add(sg);
  const gl = mesh(new THREE.PlaneGeometry(12, 6), glassDay, false); gl.position.set(0, 3.2, 5.04); SHOP.add(gl);
  const shT = cvTex(256, 128, (g, w, h) => { g.fillStyle = "#a9b0b8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a9098"; for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 3); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 70, h / 2 - 22, 140, 44); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText("FERMÉ", w / 2, h / 2 + 10); });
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

// ===================== FESSE-SUR-MER: the bay town (beach, port, lighthouse) =====================
X.bay = 3600; OUTDOOR.bay = 1;
for (const ch of CH) ch.free = true;
const WATERM = sm("#2f8fd0", { transparent: true, opacity: 0.8, roughness: 0.08, metalness: 0.15, emissive: "#0a3a66", emissiveIntensity: 0.25 });
const FLOOD = prop(mesh(new THREE.PlaneGeometry(420, 420, 1, 1), WATERM, false)); FLOOD.rotation.x = -Math.PI / 2;
function flood(h) { FLOOD.visible = true; FLOOD.position.set(X.bay, h, 0); FLOOD.rotation.set(-Math.PI / 2, 0, 0); }
// lighthouse lantern
const LAMPM = new THREE.MeshBasicMaterial({ color: "#9a9a88", toneMapped: false });
const BEAM = prop(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 9, 70, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6b0", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
const FAROL = V(36, 0, -80), FTOP = 30;
function farol(on, t) { LAMPM.color.set(on ? "#fff8c0" : "#9a9a88"); if (on) { BEAM.visible = true; BEAM.position.set(X.bay + FAROL.x, FTOP + 1.5, FAROL.z); BEAM.rotation.set(0, t * 1.6, Math.PI / 2); BEAM.translateY(-35); } }
RESETS.push(() => { LAMPM.color.set("#9a9a88"); BEAM.rotation.set(0, 0, 0); FLOOD.rotation.set(-Math.PI / 2, 0, 0); });
// palm
function mkPalm(k = 1) { const p = new THREE.Group(); p.scale.setScalar(k);
  for (let i = 0; i < 9; i++) { const s_ = mesh(new THREE.CylinderGeometry(0.42 - i * 0.02, 0.5 - i * 0.02, 1.4, 10), sm(i % 2 ? "#9a7046" : "#86603a")); s_.position.set(i * 0.12, 0.7 + i * 1.35, 0); p.add(s_); }
  for (let i = 0; i < 7; i++) { const pv = new THREE.Group(); pv.position.set(1.1, 12.6, 0); pv.rotation.y = (i / 7) * Math.PI * 2; p.add(pv); const lf = mesh(new THREE.ConeGeometry(0.9, 6.5, 4), sm(i % 2 ? "#2e9a4a" : "#3cb35a", { flatShading: true })); lf.scale.set(1, 1, 0.25); lf.rotation.z = -Math.PI / 2 - 0.4; lf.position.set(2.9, -1.1, 0); pv.add(lf); }
  return p; }
// small fishing boat
function mkBoat(col) { const g = new THREE.Group(); const h = rbm(3.2, 1.6, 8, sm(col, { roughness: 0.5 }), 0.5); h.position.y = 0.6; g.add(h); const d = rbm(2.8, 0.15, 7.4, sm("#c8a06a"), 0.05); d.position.y = 1.4; g.add(d);
  const cab = rbm(2.2, 1.8, 2.4, sm("#ffffff"), 0.15); cab.position.set(0, 2.4, -1.2); g.add(cab); const m = mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 6), sm("#ddd")); m.position.set(0, 4, 1.5); g.add(m); return g; }
// Davi's bottle boat
const bottleM = [sm("#9fe0c0", { transparent: true, opacity: 0.75, roughness: 0.1 }), sm("#a8d8ff", { transparent: true, opacity: 0.75, roughness: 0.1 }), sm("#e8f4ff", { transparent: true, opacity: 0.7, roughness: 0.1 })];
function mkBottleBoat() { const g = new THREE.Group(); const bg = new THREE.CapsuleGeometry(0.22, 0.9, 4, 10);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const b = mesh(bg, bottleM[(i + row) % 3], false); b.rotation.x = Math.PI / 2; b.position.set(s * (0.9 + row * 0.42), 0.3 + row * 0.12, -3.6 + i * 0.9); g.add(b); }
  const d = rbm(2.4, 0.18, 7.6, sm("#c8a06a"), 0.05); d.position.y = 0.7; g.add(d);
  const m = mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), sm("#8a5a2a")); m.position.set(0, 3.7, 0.6); g.add(m);
  const sT = cvTex(256, 256, (c_, w, h) => { c_.fillStyle = "#fff"; c_.fillRect(0, 0, w, h); c_.fillStyle = "#16a34a"; c_.fillRect(0, h * 0.78, w, h * 0.22); c_.fillStyle = "#1f4fd1"; c_.font = "bold 64px sans-serif"; c_.textAlign = "center"; c_.fillText("LUCAS", w * 0.42, h * 0.55); c_.font = "48px sans-serif"; c_.fillText("♻️", w * 0.42, h * 0.3); });
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 5); sh.lineTo(3, 0); sh.lineTo(0, 0);
  const sg = new THREE.ShapeGeometry(sh); { const uv = sg.attributes.uv, p = sg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3, p.getY(i) / 5); }
  const sl = mesh(sg, sm("#fff", { map: sT, side: THREE.DoubleSide }), false); sl.position.set(0.1, 1.0, 0.6); sl.rotation.y = -Math.PI / 2; g.add(sl);
  return g; }
const BBOAT = prop(mkBottleBoat());
const MINIB = Array.from({ length: 3 }, () => prop(mkBottleBoat()));
const OAR = prop(new THREE.Group()); { const s_ = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), sm("#8a5a2a")); OAR.add(s_); const bl = rbm(0.45, 0.9, 0.06, sm("#8a5a2a"), 0.02); bl.position.y = -1.7; OAR.add(bl); }
function boatAt(x, y, z, ry = 0, s = 1, t = 0) { BBOAT.visible = true; BBOAT.scale.setScalar(s); BBOAT.position.set(X.bay + x, y - 0.2 * s + Math.sin(t * 2.2) * 0.12, z); BBOAT.rotation.set(Math.sin(t * 1.7) * 0.03, ry, Math.sin(t * 2.1) * 0.04); BBOAT.updateMatrixWorld(true); }
const onBoat = (x, z) => BBOAT.localToWorld(V(x, 0.8, z));
function putOn(ch, x, z, ry, s = 1) { const p = onBoat(x, z); put(ch, "bay", p.x - X.bay, p.y, p.z, BBOAT.rotation.y + ry, s); }
// duck float
const DUCK = prop(new THREE.Group());
{ const y_ = sm("#ffd23f", { roughness: 0.35 }); const tr = mesh(new THREE.TorusGeometry(1.3, 0.55, 14, 28), y_); tr.rotation.x = Math.PI / 2; DUCK.add(tr);
  const hd = mesh(new THREE.SphereGeometry(0.7, 16, 12), y_); hd.position.set(0, 1.0, 1.5); DUCK.add(hd); const bk = mesh(new THREE.ConeGeometry(0.28, 0.6, 10), sm("#ff8a1f")); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.95, 2.25); DUCK.add(bk);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 8, 6), sm("#111")); e.position.set(s * 0.3, 1.25, 2.05); DUCK.add(e); } }
// fish
function mkFish(col) { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.5, 14, 10), sm(col, { roughness: 0.35 })); b.scale.set(1.6, 1, 0.5); g.add(b); const t_ = mesh(new THREE.ConeGeometry(0.4, 0.7, 4), sm(col)); t_.rotation.z = Math.PI / 2; t_.position.x = -1.0; g.add(t_); const e = mesh(new THREE.SphereGeometry(0.08, 6, 5), sm("#111")); e.position.set(0.5, 0.15, 0.22); g.add(e); return g; }
const FISH = Array.from({ length: 14 }, (_, i) => prop(mkFish(["#ff8a1f", "#ffd23f", "#3fb6e0", "#ff5fa2", "#7ad35a"][i % 5])));
// umbrellas for the rain
function mkUmb(col) { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), sm("#333")); p.position.y = 1.1; g.add(p); const cn = mesh(new THREE.ConeGeometry(1.4, 0.6, 12), sm(col)); cn.position.y = 2.3; g.add(cn); return g; }
const UMBS = ["#e74c3c", "#f1c40f", "#3498db"].map((c_) => prop(mkUmb(c_)));
const rainM = new THREE.MeshBasicMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.6, depthWrite: false });
const RAIN = Array.from({ length: 90 }, () => prop(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.4, 0.05), rainM)));
function rain(t, cx, cz, span = 24) { RAIN.forEach((r, i) => { r.visible = true; const y = 30 - ((t * 40 + i * 7.3) % 30); r.position.set(X.bay + cx + ((i * 13.37) % span) - span / 2, y, cz + ((i * 7.91) % span) - span / 2); }); }
// wave
const WAVE = prop(new THREE.Group());
{ const w = mesh(new THREE.CylinderGeometry(1, 1, 1, 40), sm("#1a5fa8", { roughness: 0.1, side: THREE.DoubleSide, emissive: "#062a55", emissiveIntensity: 0.3 }), false); w.rotation.z = Math.PI / 2; WAVE.add(w);
  const f = mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.02, 12), sm("#ffffff"), false); f.rotation.z = Math.PI / 2; f.position.set(0, 1, 0); WAVE.add(f); }
function bigWave(z, h, len = 200) { WAVE.visible = true; WAVE.position.set(X.bay, 0, z); WAVE.scale.set(len, h, h * 0.8); }
// splash
const SPL = Array.from({ length: 30 }, () => prop(mesh(new THREE.SphereGeometry(1, 10, 8), sm("#e8f6ff", { transparent: true, opacity: 0.85, roughness: 0.2 }), false)));
function splash(set, cx, cy, cz, k, R = 1) { if (k <= 0 || k >= 1) return; SPL.forEach((s, i) => { s.visible = true; const a = i * 2.39, sp = (0.6 + (i % 5) * 0.2) * R; const r = k * 30 * sp, y = Math.sin(k * Math.PI) * (20 + (i % 7) * 6) * R; s.position.set(X[set] + cx + Math.cos(a) * r, cy + y, cz + Math.sin(a) * r); s.scale.setScalar((2.5 + (i % 4)) * R * (1 - k * 0.6)); }); }
// drips
const DRIP = Array.from({ length: 10 }, () => prop(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: "#bfe6ff", toneMapped: false }))));
function drips(ch, t) { const h = headC(ch); DRIP.forEach((d, i) => { d.visible = true; const k = (t * 1.4 + i / 10) % 1; d.position.set(h.x + Math.sin(i * 2.1) * 0.5 * ch.scale, h.y - 0.4 - k * 3.2 * ch.scale, h.z + Math.cos(i * 2.1) * 0.4 * ch.scale); }); }
// gondolas + regatta
function mkGondola() { const g = new THREE.Group(); const h = rbm(1.6, 0.8, 9, sm("#151515", { roughness: 0.3 }), 0.35); h.position.y = 0.3; g.add(h);
  for (const s of [-1, 1]) { const tip = mesh(new THREE.ConeGeometry(0.35, 2.2, 8), sm("#151515")); tip.position.set(0, 1.1, s * 4.6); tip.rotation.x = s * 0.5; g.add(tip); }
  const seat = rbm(1.3, 0.25, 1.6, sm("#c0392b"), 0.05); seat.position.set(0, 0.85, 0); g.add(seat); return g; }
const GONDS = Array.from({ length: 3 }, () => prop(mkGondola()));
function mkSail(col) { const g = new THREE.Group(); const h = rbm(2, 1, 6, sm("#ffffff"), 0.4); h.position.y = 0.3; g.add(h); const m = mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 6), sm("#ccc")); m.position.y = 5; g.add(m);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 8); sh.lineTo(4.4, 0); sh.lineTo(0, 0); const sl = mesh(new THREE.ShapeGeometry(sh), sm(col, { side: THREE.DoubleSide }), false); sl.position.set(0, 1.2, 0.1); sl.rotation.y = -Math.PI / 2; g.add(sl); return g; }
const SAILS = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71", "#ff5fa2", "#9b59b6", "#ff8a1f", "#1abc9c"].map((c_) => prop(mkSail(c_)));
const TAXI = prop(new THREE.Group()); { const b = mkBoat("#f3c623"); TAXI.add(b); const sg = mesh(new THREE.PlaneGeometry(2.2, 0.7), sm("#fff", { map: signT("TÁXI", "#111", "#f3c623") }), false); sg.position.set(0, 3.6, -1.2); sg.rotation.y = 0; TAXI.add(sg); const sg2 = sg.clone(); sg2.rotation.y = Math.PI; sg2.position.z = -1.22; TAXI.add(sg2); }
// sunglasses for Larissa
{ const G = new THREE.Group(); const lm = sm("#111", { roughness: 0.2, metalness: 0.4 }); for (const s of [-1, 1]) { const l = rbm(0.36, 0.22, 0.05, lm, 0.04); l.position.set(s * 0.22, 0.12, 0.52); G.add(l); } const br = rbm(0.16, 0.04, 0.04, lm, 0.01); br.position.set(0, 0.16, 0.53); G.add(br); addExtra(yas, "shades", G); }
// ---------- build the bay set ----------
let BAYB = [];
const _BS1 = buildSets;
buildSets = async function () {
  await _BS1();
  const S = addSet("bay", X.bay); addSky(S);
  const sandT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f3dca8"; g.fillRect(0, 0, w, h); let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(150,110,60,0.12)"; g.fillRect(r() * w, r() * h, 2, 2); } }, [60, 60]);
  const sand = mesh(new THREE.PlaneGeometry(420, 420), sm("#fff", { map: sandT, roughness: 0.95 }), false); sand.rotation.x = -Math.PI / 2; S.add(sand);
  const seaT = cvTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1f78c8"); gr.addColorStop(1, "#3fc2d8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, i * 22 + Math.sin(x * 0.08 + i) * 4); g.stroke(); } }, [20, 8]);
  const sea = mesh(new THREE.PlaneGeometry(420, 200), sm("#fff", { map: seaT, roughness: 0.15, metalness: 0.1 }), false); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.06, -136); S.add(sea);
  const foam = mesh(new THREE.PlaneGeometry(420, 1.6), sm("#ffffff", { transparent: true, opacity: 0.85 }), false); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.08, -36.5); S.add(foam);
  // promenade + road
  const prom = mesh(new THREE.PlaneGeometry(420, 10), sm("#fff", { map: (() => { const t_ = cvTex(128, 128, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = ((x + y) % 2) ? "#f4f4f4" : "#222"; g.beginPath(); g.ellipse(x * 16 + 8, y * 16 + 8, 9, 9, 0, 0, 7); g.fill(); } }, [60, 2]); return t_; })(), roughness: 0.8 }), false); prom.rotation.x = -Math.PI / 2; prom.position.set(0, 0.04, -24); S.add(prom);
  const asph = mesh(new THREE.PlaneGeometry(420, 9), sm("#4a4d55", { roughness: 0.8 }), false); asph.rotation.x = -Math.PI / 2; asph.position.set(0, 0.05, -14.5); S.add(asph);
  for (let x = -200; x < 200; x += 8) { const l = mesh(new THREE.PlaneGeometry(4, 0.3), sm("#f3c623"), false); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.07, -14.5); S.add(l); }
  // buildings facing the sea
  const cols = [["#ffb3c7", "BOULANGERIE", "#7a3b1f", "#e84393", "#2f6b8a"], ["#ffe08a", "ÉCOLE", "#1f4fd1", "#e02424", "#1f4fd1"], ["#a8e6cf", "POISSONS", "#1f7a4a", "#2fa86a", "#1f6a8a"], ["#bde0fe", "GLACES", "#1f3f7a", "#ff5fa2", "#3f5f9e"], ["#ffd6a5", "HOTEL", "#3a2a6a", "#ff8a1f", "#6b3f8a"], ["#caffbf", "MARCHÉ", "#2b2f36", "#16a34a", "#2f6b8a"]];
  REF.bayB = {};
  for (let i = -5; i <= 5; i++) { if (i === 0) continue; const NM = { "-5": "HOTEL", "-4": "GLACES", "-3": "POISSONS", "-2": "MARCHÉ", "-1": "BOULANGERIE", "1": "ÉCOLE", "2": "HOTEL", "3": "GLACES", "4": "MARCHÉ", "5": "POISSONS" }; const c_ = cols.find((q) => q[1] === NM[i]), h = 15 + ((i * 7 + 20) % 3) * 3;
    const b = building(S, { x: i * 14, z: -9, ry: Math.PI, w: 13, h, col: c_[0], label: c_[1], shop: c_[2], awn: c_[3], shut: c_[4] }); REF.bayB[c_[1]] = REF.bayB[c_[1]] ?? i * 14; BAYB.push(b); }
  { const b = building(S, { x: 0, z: -9, ry: Math.PI, w: 13, h: 24, col: "#ffffff", label: "MAIRIE", shop: "#1f3f9a", awn: "#1f3f9a", shut: "#1f3f9a" }); BAYB.push(b); }
  for (let i = 0; i < 12; i++) { const h = 14 + (i % 3) * 4; const b = mesh(new THREE.BoxGeometry(12, h, 12), sm(["#ffb3c7", "#bde0fe", "#ffe08a", "#a8e6cf"][i % 4])); b.position.set(-77 + i * 14, h / 2, 14); S.add(b); const r = mesh(new THREE.ConeGeometry(9, 5, 4), sm("#d9653b")); r.position.set(-77 + i * 14, h + 2.5, 14); r.rotation.y = Math.PI / 4; S.add(r); }
  for (let x = -90; x <= 90; x += 12) { if (Math.abs(x + 6) < 44) continue; const p = mkPalm(0.9); p.position.set(x + 6, 0, -29); p.rotation.y = x; S.add(p); }
  // pier + boats
  const wood = sm("#a8763e", { roughness: 0.7 });
  const pier = rbm(6, 0.5, 56, wood, 0.05); pier.position.set(-30, 1.2, -58); S.add(pier);
  for (let z = -32; z > -86; z -= 6) for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.3, 0.3, 3, 8), wood); p.position.set(-30 + s * 2.8, 0.4, z); S.add(p); }
  [["#e74c3c", -36, -50, 0.1], ["#2ecc71", -36, -72, 0.05]].forEach(([c_, x, z, r]) => { const b = mkBoat(c_); b.position.set(x, 0, z); b.rotation.y = r; S.add(b); });
  // lighthouse on its rock
  { const L = new THREE.Group(); L.position.copy(FAROL); S.add(L);
    const rock = mesh(new THREE.DodecahedronGeometry(9, 1), sm("#7d7468", { flatShading: true, roughness: 0.9 })); rock.scale.set(1.3, 0.45, 1.2); rock.position.y = 0.5; L.add(rock);
    const stT = cvTex(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#e53935" : "#ffffff"; g.fillRect(0, i * 32, w, 32); } });
    const tw = mesh(new THREE.CylinderGeometry(2.2, 3.2, FTOP - 3, 24), sm("#fff", { map: stT, roughness: 0.6 })); tw.position.y = 3 + (FTOP - 3) / 2; L.add(tw);
    const gal = mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.4, 24), sm("#333")); gal.position.y = FTOP; L.add(gal);
    const lan = mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.8, 20), LAMPM, false); lan.position.y = FTOP + 1.6; L.add(lan);
    const cap = mesh(new THREE.ConeGeometry(2.3, 2.4, 20), sm("#e53935")); cap.position.y = FTOP + 4.2; L.add(cap); }
  for (let i = 0; i < 6; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#5aa04a", { roughness: 0.95 }), false); h.scale.set(1.4, 0.5, 0.6); h.position.set(-200 + i * 80, -10, -240); S.add(h); }
};
const insideB = () => { SETS.bay.userData.sky.material.map = DOME.day; };
const bayCam = (p0, l0, p1, l1) => C("bay", p0, l0, p1, l1);
const BB = (x, y, z) => V(X.bay + x, y, z);
const LARS = 0.78;
const davi = caio, pai = avo;
// ===================== SHOTS =====================
const WALLW = prop(mesh(new THREE.BoxGeometry(20, 20, 200), WATERM, false));
function davis(ch, x, z, ry) { put(ch, "bay", x, 0, z, ry, LARS); }
// ===== HOOK — same visual hook =====
S(0, "ext", "day", 50, C("ext", [70, 150, -330], [0, 70, 0], [0, 46, -78], [0, 45, -24]), (lt) => {
  extCommon(); yasStand(); yas.extras.butt.visible = true; idle(yas, lt, 0.3); trafficRoad(lt, 0.06);
  return [BP(BX("ext", 0, 62, -26), "🏙️ 40 000 000", c("millions", 1) - 0.1, { kind: "gold", size: 50, life: c("la", 1) - c("millions", 1) - 0.1 })];
});
S(c("la", 1) - 0.05, "ext", "day", 62, C("ext", [0, -303, -125], [0, -303, 0], [0, -303, 95], [0, -303, 200]), (lt) => { extCommon(); trafficTunnel(lt); return []; });
// the bay town
S(c("fessesurmer", 1) - 0.25, "bay", "day", 50, bayCam([0, 84, 46], [0, 0, -62], [0, 62, 18], [0, 0, -68]), (lt) => {
  insideB(); const t0 = c("fessesurmer", 1) - 0.25; trafficBay(lt);
  PEOPLE.forEach((p, i) => { put(p, "bay", -20 + i * 9, 0, -24 + (i % 2) * 3, Math.PI / 2 * (i % 2 ? 1 : -1)); walk(p, lt + i, 0.9); p.root.position.x += (i % 2 ? 1 : -1) * lt * 1.5; });
  return [BP(BB(0, 34, -30), "FESSE-SUR-MER", 0.2, { kind: "gold", size: 66, life: c("il", 1) - t0 - 0.2 }),
    BP(BB(0, 3, -34), "🏖️ plage", c("plage", 1) - t0, { size: 42 }), BP(BB(-30, 8, -58), "⚓ port", c("port", 1) - t0, { size: 42 })];
});
S(c("phare", 1) - 0.1, "bay", "day", 44, bayCam([14, 5, -34], [36, 20, -80], [17, 6, -38], [36, 22, -80]), (lt) => {
  insideB(); const t0 = c("phare", 1) - 0.1;
  [[p2, 18, -32, Math.PI - 0.5], [p4, 15.5, -31, Math.PI - 0.3]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry); idle(p, lt); p.face({ eyes: "open", mouth: "flat", brows: "sad" }); if (i === 0) point(p, 1); else p.arms[1].rotation.set(-2.2, 0, -0.4); });
  return [BP(BB(36, 36, -80), "🗼 PHARE", 0.15, { kind: "gold", size: 46, life: c("personne", 1) - t0 - 0.2 }), BP(BB(36, 36, -80), "🤷 ça sert à quoi ?", c("personne", 1) - t0, { size: 46 })];
});
// she takes a shower → rain
S(c("quand", 1) - 0.1, "bay", "day", 46, bayCam([2, 4.5, -36], [0, 4.2, -14], [1.5, 4.4, -33], [0, 4.2, -14]), (lt) => {
  insideB(); const t0 = c("quand", 1) - 0.1; const wet = lt > c("pleut", 1) - t0 - 0.2; if (wet) rain(lt, 0, -24);
  [[p1, -3, -21, Math.PI + 0.2], [p3, 0, -22, Math.PI], [p5, 3, -21, Math.PI - 0.2]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry); idle(p, lt);
    if (wet) { const U = UMBS[i]; U.visible = true; p.arms[1].rotation.set(-2.4, 0, -0.2); p.root.updateMatrixWorld(true); U.position.copy(handPos(p, 1)).add(V(0, -0.3, 0)); p.face({ eyes: "squint", mouth: "flat" }); } else { p.face({ eyes: "open", mouth: "smile" }); } });
  return [BP(BB(0, 9.5, -20), "🚿 Chloé sous la douche", c("chloe", 2) - t0, { size: 40, life: c("pleut", 1) - c("chloe", 2) }), BP(BB(0, 9.5, -20), "🌧️ PLUIE !", c("pleut", 1) - t0, { kind: "red", size: 50 })];
});
// she jumps in the pool → 10 m wave
S(c("quand", 2) - 0.1, "bay", "day", 50, shake(bayCam([0, 7, -16], [0, 6, -70], [0, 7.5, -13], [0, 7, -70]), 0.12), (lt, d) => {
  insideB(); const t0 = c("quand", 2) - 0.1; const k = clamp((lt - (c("vague", 1) - t0)) / (d - (c("vague", 1) - t0)), 0, 1); bigWave(-110 + 50 * k, 3 + 10 * k);
  [[p1, -3, -32], [p2, 0, -34], [p4, 3, -31]].forEach(([p, x, z], i) => { const run = k > 0; put(p, "bay", x, 0, run ? z + (lt - (c("vague", 1) - t0)) * 5 : z, run ? 0 : Math.PI); if (run) { walk(p, lt + i, 1.8); p.face({ eyes: "wide", mouth: "open" }); p.arms[0].rotation.set(-2.6, 0, 0.5); p.arms[1].rotation.set(-2.6, 0, -0.5); } else { idle(p, lt); p.face(SMILE); } });
  return [BP(BB(0, 12, -50), "🏊 piscine", c("piscine", 1) - t0, { size: 44, life: c("dix", 1) - c("piscine", 1) }), BP(BB(0, 12, -50), "🌊 10 MÈTRES !", c("dix", 1) - t0, { kind: "red", size: 54 })];
});
// summer
S(c("mais", 1) - 0.1, "ext", "day", 44, C("ext", [70, 125, 300], [0, 105, 0], [58, 122, 262], [0, 108, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("mais", 1) - 0.1; idle(yas, lt, 0.4); const sum = lt > c("l'ete", 1) - t0 - 0.1; yas.extras.shades.visible = sum; yas.face(sum ? { eyes: "open", mouth: "smirk" } : SMILE);
  if (sum) { yas.arms[1].rotation.set(-0.4, 0, -0.5); }
  return [BP(headC(yas).add(V(0, 14, 0)), "☀️ L'ÉTÉ", c("l'ete", 1) - t0, { kind: "gold", size: 54 })];
});
// she sits in the sea (outside world beach)
function yasBeach(y, z, legs, ry = 0) { put(yas, "beach", 0, y, z, ry, GS); yas.legs[0].rotation.x = yas.legs[1].rotation.x = -Math.PI / 2 * legs; }
const SITY = (0.47 - 2) * GS + 0.12 * GS;
S(c("l'ete", 2) - 0.1, "beach", "day", 50, C("beach", [80, 40, 150], [0, 52, -150], [66, 36, 128], [0, 48, -150]), (lt) => {
  extCommon(); const t0 = c("l'ete", 2) - 0.1; yas.extras.shades.visible = true; const ts = c("s'assoit", 1) - t0; const k = eio(clamp((lt - ts + 0.2) / 0.6, 0, 1));
  yasBeach(lerp(0, SITY, k), -150, k); yas.face(k > 0.9 ? { eyes: "happy", mouth: "grin" } : { eyes: "open", mouth: "smile" }); if (k < 0.1) walk(yas, lt, 0.5);
  splash("beach", 0, 0, -150, (lt - ts - 0.2) / 1.2, 2.2);
  return [BP(headC(yas).add(V(0, 24, 0)), "🏖️ plage", c("plage", 2) - t0, { size: 46, life: ts - (c("plage", 2) - t0) }), BP(headC(yas).add(V(0, 24, 0)), "🌊 assise dans la mer !", ts, { kind: "gold", size: 50 })];
});
// ===== Davi & his dad =====
function miniBoats(t) { MINIB.forEach((b, i) => { b.visible = true; b.scale.setScalar(0.22); b.position.set(X.bay - 25.4 + i * 1.3, 0.05, -26.5 + i * 0.7); b.rotation.set(0, 0.4 + i * 0.3, 0); }); }
S(c("moi", 1) - 0.1, "bay", "day", 40, bayCam([-27.8, 5.4, -11], [-29.8, 3.8, -26], [-28, 5.2, -12.5], [-29.8, 3.8, -26]), (lt) => {
  insideB(); const t0 = c("moi", 1) - 0.1; miniBoats(lt);
  davis(davi, -28.6, -25, 0.15); idle(davi, lt); davi.face(SMILE); if (lt < c("mon", 1) - t0) wave(davi, lt);
  put(pai, "bay", -31.6, 0, -27, 0.3); idle(pai, lt); pai.face(JOY); if (lt > c("pere", 1) - t0) pai.arms[1].rotation.set(-2.4, 0, -0.3);
  return [B(davi, "Lucas 👋", c("lucas", 1) - t0, { kind: "green", size: 40, life: c("mon", 1) - c("lucas", 1) }), B(pai, "👨 papa 🎣 pêcheur", c("pere", 1) - t0, { kind: "gold", size: 36, life: c("et", 3) - c("pere", 1) }),
    BP(BB(-24, 3.2, -26), "♻️ bateaux en bouteilles", c("construis", 1) - t0, { size: 34 })];
});
S(c("a", 4) - 0.1, "bay", "day", 44, bayCam([15, 5.2, -35], [14.5, 3.4, -19], [14.8, 5, -33], [14.5, 3.4, -19]), (lt) => {
  insideB(); const t0 = c("a", 4) - 0.1; const sad = lt > c("ici", 1) - t0;
  davis(davi, 11.6, -21, Math.PI - 0.5); idle(davi, lt); davi.face(sad ? SAD : FLAT); davi.neck.rotation.x = sad ? 0.3 : 0;
  const mb = MINIB[0]; mb.visible = true; davi.arms[0].rotation.set(-1.1, 0, 0.2); davi.root.updateMatrixWorld(true); mb.position.copy(handPos(davi, 0)).add(V(0, 0.1, 0)); mb.scale.setScalar(0.12); mb.rotation.set(0, davi.root.rotation.y, 0);
  [[p1, 15.5, -21.5, Math.PI + 0.6], [p3, 17.5, -20, Math.PI + 0.5], [p5, 16.5, -23, Math.PI + 0.7]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry, 0.82); laugh(p, lt, i); if (i === 1) point(p, 1); else if (i === 2) p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [BP(BB(15, 6.2, -21), "😂😂", c("tout", 1) - t0, { size: 46, life: c("lucas", 2) - c("tout", 1) }), B(p3, "Lucas, un bateau à Fesse-sur-Mer ? Ici y a jamais d'eau ! 😂", c("lucas", 2) - t0, { size: 30 })];
});
S(c("jusqu'a", 1) - 0.1, "bay", "day", 40, F(davi, { d: 6.6, d1: 5.8, yaw: -0.3, dy: 0.1, ly: -1.0 }), (lt) => {
  insideB(); davis(davi, -28.6, -25, 0.3); idle(davi, lt); davi.face({ eyes: "squint", mouth: "flat", brows: "angry" }); davi.neck.rotation.x = -0.15;
  return [B(davi, "📅 … samedi", 0.25, { kind: "red", size: 44 })];
});
// saturday: the butt dive
S(c("samedi", 2) - 0.1, "beach", "day", 50, C("beach", [130, 70, 170], [0, 60, -150], [118, 62, 150], [0, 52, -150]), (lt) => {
  extCommon(); const t0 = c("samedi", 2) - 0.1; const tj = c("fait", 2) - t0, tb = c("fesses", 2) - t0 + 0.15;
  const k = clamp((lt - tj) / (tb - tj), 0, 1); const y = lt < tj ? 0 : lerp(0, SITY, k) + Math.sin(k * Math.PI) * 70;
  yasBeach(y, -150, k, 0); yas.root.rotation.x = -0.25 * Math.sin(k * Math.PI);
  yas.face(lt < tj ? JOY : lt < tb ? { eyes: "closed", mouth: "grin" } : { eyes: "happy", mouth: "grin" }); if (lt > tj && lt < tb) { yas.arms[0].rotation.set(-2.8, 0, 0.4); yas.arms[1].rotation.set(-2.8, 0, -0.4); }
  splash("beach", 0, 0, -150, (lt - tb) / 1.4, 3);
  return [BP(BB(0, 0, 0).set(X.beach, 150, -150), "📅 SAMEDI", 0.1, { kind: "red", size: 50, life: tj - 0.2 }), BP(V(X.beach, 130, -150), "💦 PLONGEON SUR LES FESSES !", c("fesses", 2) - t0, { kind: "gold", size: 48 })];
});
// 3 pm — the lighthouse lights up by itself
S(c("a", 8) - 0.1, "bay", "day", 46, bayCam([18, 4.5, -34], [36, 24, -80], [21, 5, -40], [36, 28, -80]), (lt) => {
  insideB(); const t0 = c("a", 8) - 0.1; const on = lt > c("allume", 1) - t0; farol(on, lt);
  [[p4, 19, -32, Math.PI - 0.5], [p2, 16.5, -31.5, Math.PI - 0.3]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry); idle(p, lt); p.face(on ? { eyes: "wide", mouth: "o" } : SMILE); if (on && i === 0) point(p, 1); if (on && i === 1) p.arms[1].rotation.set(-2.6, 0, -0.9); });
  return [BP(BB(36, 40, -80), "🕒 15:00", 0.15, { kind: "red", size: 48, life: c("allume", 1) - t0 - 0.3 }), BP(BB(36, 40, -80), "🚨 allumé tout seul !", c("allume", 1) - t0, { kind: "gold", size: 44 })];
});
// water through the tunnel
S(c("l'eau", 1) - 0.1, "ext", "day", 62, C("ext", [0, -303, 60], [0, -304, -40], [0, -303, 52], [0, -304, -40]), (lt) => {
  extCommon(); trafficTunnel(lt + 2); WALLW.visible = true; WALLW.position.set(X.ext, -304, -140 + lt * 120 - 100);
  return [BP(BX("ext", 0, -297, 10), "🌊 L'EAU !", 0.2, { kind: "red", size: 54 })];
});
// tsunami
S(c("un", 5) - 0.1, "bay", "day", 52, shake(bayCam([0, 6, -14], [0, 10, -70], [0, 6.5, -12], [0, 14, -70]), 0.3), (lt, d) => {
  insideB(); const k = clamp(lt / d, 0, 1); bigWave(-100 + 70 * k, 8 + 22 * k);
  [[p1, -4, -28], [p3, -1, -30], [p5, 2.5, -27], [p2, 5, -31]].forEach(([p, x, z], i) => { put(p, "bay", x, 0, z + lt * 6, 0); walk(p, lt + i, 2); p.face({ eyes: "wide", mouth: "open" }); p.arms[0].rotation.set(-2.6, 0, 0.5); p.arms[1].rotation.set(-2.6, 0, -0.5); });
  return [BP(BB(0, 14, -40), "🌊 TSUNAMI!", 0.15, { kind: "red", size: 60 })];
});
// cars float
S(c("les", 3) - 0.1, "bay", "day", 50, bayCam([7, 8, -38], [0, 3, -16], [5, 7.5, -35], [0, 3, -16]), (lt) => {
  insideB(); const t0 = c("les", 3) - 0.1; flood(3.2);
  CARS.slice(0, 5).forEach((cc, i) => { cc.visible = true; cc.scale.setScalar(1); cc.position.set(X.bay - 12 + i * 6, 2.0 + Math.sin(lt * 2 + i) * 0.25, -16 - (i % 2) * 5); cc.rotation.set(Math.sin(lt * 1.5 + i) * 0.12, i * 1.3 + lt * 0.2, Math.sin(lt * 1.8 + i) * 0.15); });
  return [BP(BB(0, 9, -18), "🚗 ça flotte…", c("flottaient", 1) - t0, { size: 48 })];
});
// the town hall becomes an aquarium
S(c("mairie", 1) - 0.1, "bay", "day", 50, bayCam([0, 14, -42], [0, 10, -9], [0, 13, -38], [0, 10, -9]), (lt) => {
  insideB(); const t0 = c("mairie", 1) - 0.1; flood(13);
  FISH.forEach((f, i) => { f.visible = true; f.scale.setScalar(2.2); const dir = i % 2 ? 1 : -1; const x = ((i * 4.7 + lt * 3 * dir) % 30 + 30) % 30 - 15; f.position.set(X.bay + x, 2 + (i % 6) * 1.7, -11 - (i % 3) * 1.2); f.rotation.set(0, dir > 0 ? 0 : Math.PI, Math.sin(lt * 4 + i) * 0.1); });
  return [BP(BB(0, 27, -9), "🏛️ MAIRIE", 0.15, { kind: "gold", size: 44, life: c("aquarium", 1) - t0 - 0.25 }), BP(BB(0, 27, -9), "🐟 AQUARIUM !", c("aquarium", 1) - t0, { kind: "green", size: 54 })];
});
// the mayor swims in a duck float
S(c("et", 4) - 0.1, "bay", "day", 44, bayCam([-3, 9, -31], [-4.5, 6.6, -19], [1, 9, -30], [0, 6.6, -19]), (lt) => {
  insideB(); const t0 = c("et", 4) - 0.1; const h = 6; flood(h); const x = -6 + lt * 2.4;
  DUCK.visible = true; DUCK.position.set(X.bay + x, h + 0.1 + Math.sin(lt * 2.5) * 0.12, -19); DUCK.rotation.set(0, Math.PI / 2, Math.sin(lt * 2) * 0.06);
  put(pref, "bay", x, h - 2.9 + Math.sin(lt * 2.5) * 0.12, -19, Math.PI / 2); pref.extras.hat.visible = true; pref.arms[0].rotation.set(-1.4 + Math.sin(lt * 7) * 0.6, 0, 0.6); pref.arms[1].rotation.set(-1.4 - Math.sin(lt * 7) * 0.6, 0, -0.6); pref.face({ eyes: "wide", mouth: "wobble" });
  return [BP(BB(x, h + 5.4, -19), "🎩 le maire", c("maire", 1) - t0, { kind: "red", size: 44, life: c("bouee", 1) - c("maire", 1) }), BP(BB(x, h + 5.4, -19), "🦆 bouée canard !", c("bouee", 1) - t0, { kind: "gold", size: 46 })];
});
// Davi runs to the port
S(c("j'ai", 1) - 0.1, "bay", "day", 48, LZ(() => (u) => { const h_ = headC(davi); return { pos: h_.clone().add(V(8, 2.2, 3)), look: h_.clone().add(V(-0.5, -1.0, -2.5)) }; }), (lt) => {
  insideB(); const t0 = c("j'ai", 1) - 0.1; flood(0.9);
  const z = Math.max(-62, -32 - lt * 9); davis(davi, -30, -32 - Math.min(lt, 3.3) * 9.2 * 0 + 0 + (z + 32), Math.PI); davi.root.position.y = 1.45; if (z > -62) walk(davi, lt, 1.9); else { idle(davi, lt); davi.arms[1].rotation.set(-2.7, 0, -0.3); } davi.face({ eyes: "squint", mouth: "open", brows: "angry" });
  boatAt(-25.4, 0.9, -66, 0, 1.6, lt);
  return [BP(BB(-30, 6, -46), "⚓ port", c("port", 2) - t0, { size: 42, life: c("mille", 1) - c("port", 2) }), BP(BB(-25.4, 9, -66), "♻️ 1 000 bouteilles", c("mille", 1) - t0, { kind: "gold", size: 44 })];
});
S(c("tout", 2) - 0.1, "bay", "day", 42, bayCam([-18.5, 5.4, -77], [-25.4, 4.4, -63], [-19.5, 5.2, -75.5], [-25.4, 4.4, -63]), (lt) => {
  insideB(); flood(0.9); boatAt(-25.4, 0.9, -66, 0, 1.6, lt); farol(true, lt);
  putOn(davi, 0, -2.4, Math.PI - 0.4, LARS); davi.face({ eyes: "happy", mouth: "open" }); davi.arms[1].rotation.set(-2.9, 0, -0.2); davi.arms[0].rotation.set(-0.6, 0, 0.3);
  putOn(pai, 0.4, 0.6, Math.PI - 0.2); idle(pai, lt); pai.face(JOY);
  return [B(davi, "TOUT LE MONDE À BORD ! 🚤", 0.15, { kind: "gold", size: 40 })];
});
// dad rows, Davi steers by the lighthouse light
S(c("mon", 3) - 0.1, "bay", "day", 46, bayCam([-20, 9, -36], [-26, 6, -21], [-12, 9, -36], [-17, 6, -21]), (lt) => {
  insideB(); const t0 = c("mon", 3) - 0.1; const h = 6; flood(h); farol(true, lt); const x = -34 + lt * 5.5;
  boatAt(x, h, -21, Math.PI / 2, 1.6, lt);
  putOn(pai, 0, -1.4, Math.PI / 2 * 0); idle(pai, lt); pai.face({ eyes: "squint", mouth: "flat" }); pai.arms[0].rotation.set(-1.0 + Math.sin(lt * 4) * 0.5, 0, 0.4); pai.arms[1].rotation.set(-1.0 + Math.sin(lt * 4) * 0.5, 0, -0.4);
  pai.root.updateMatrixWorld(true); OAR.visible = true; OAR.position.copy(handPos(pai, 1)).add(V(0, -1.0, -1.2)); OAR.rotation.set(0.6 + Math.sin(lt * 4) * 0.4, 0, 0);
  putOn(davi, 0, 2.2, 0.2, LARS); davi.face({ eyes: "squint", mouth: "smile" }); point(davi, 1);
  return [B(pai, "🚣 rame !", c("ramait", 1) - t0 - 0.2, { size: 40, life: c("guidais", 1) - c("ramait", 1) }), B(davi, "🚨 phare → par ici !", c("guidais", 1) - t0, { kind: "gold", size: 36 })];
});
// rescue: school, bakery and even the mayor
S(c("on", 1) - 0.1, "bay", "day", 50, bayCam([12, 13, -42], [4, 6, -21], [10, 12.5, -40], [4, 6, -21]), (lt) => {
  insideB(); const t0 = c("on", 1) - 0.1; const h = 6; flood(h); farol(true, lt); boatAt(4, h, -21, Math.PI / 2, 1.6, lt);
  putOn(davi, 0, 2.4, 0, LARS); davi.face(JOY); putOn(pai, 0, -2.6, 0); pai.face(JOY);
  const on = [[p1, -0.6, 0.6, "l'ecole"], [p3, 0.6, 0.6, "l'ecole"], [p4, -0.6, -0.8, "boulangerie"], [p5, 0.6, -0.8, "boulangerie"]];
  on.forEach(([p, x, z, w]) => { if (lt > c(w, w === "l'ecole" ? 2 : 1) - t0) { putOn(p, x, z, Math.PI / 2, 0.85); cheer(p, lt, x); p.face(JOY); } });
  if (lt > c("maire", 2) - t0) { const up = clamp((lt - (c("maire", 2) - t0)) / 0.8, 0, 1); putOn(pref, 0, 1.2, -Math.PI / 2); pref.root.position.y -= (1 - up) * 2.5; pref.root.position.z -= (1 - up) * 2; pref.extras.hat.visible = true; pref.face({ eyes: "wide", mouth: "o" }); pref.arms[0].rotation.set(-2.6, 0, 0.3); pref.arms[1].rotation.set(-2.6, 0, -0.3); }
  return [BP(BB(14, 20, -12), "🏫 ✅", c("l'ecole", 2) - t0, { kind: "green", size: 46 }), BP(BB(-14, 20, -12), "🥖 ✅", c("boulangerie", 1) - t0, { kind: "green", size: 46 }), BP(BB(4, 12, -21), "🎩 ✅", c("maire", 2) - t0, { kind: "gold", size: 46 })];
});
// the wet mayor apologizes
S(c("il", 5) - 0.1, "bay", "day", 40, LZ(() => F(pref, { d: 5.6, d1: 5.0, yaw: 0.5, dy: 0.15, ly: -1.1 })), (lt) => {
  insideB(); const t0 = c("il", 5) - 0.1; const h = 6; flood(h); boatAt(4, h, -21, Math.PI / 2, 1.6, lt);
  putOn(pref, 0.2, 0.4, -Math.PI / 2 - 0.3); pref.extras.hat.visible = true; idle(pref, lt); drips(pref, lt); const sorry = lt > c("pardon", 1) - t0;
  pref.face(sorry ? { eyes: "closed", mouth: "smile", brows: "sad" } : { eyes: "open", mouth: "wobble", brows: "sad" }); if (sorry) pref.neck.rotation.x = 0.45;
  putOn(davi, -0.2, 2.6, -Math.PI / 2 + 0.6, LARS); idle(davi, lt); davi.face(sorry ? JOY : FLAT);
  return [B(pref, "💧💧", 0.3, { size: 40, life: c("pardon", 1) - t0 - 0.4 }), B(pref, "Pardon, Lucas 🙇", c("pardon", 1) - t0, { kind: "gold", size: 42 })];
});
// ===== today: gondolas, water taxis, the regatta =====
S(c("aujourd'hui", 1) - 0.1, "bay", "day", 48, bayCam([9, 6.5, -36], [0, 2.4, -18], [7, 6.2, -33], [0, 2.4, -18]), (lt) => {
  insideB(); const t0 = c("aujourd'hui", 1) - 0.1; flood(1.4);
  GONDS.forEach((g, i) => { g.visible = true; g.position.set(X.bay - 10 + i * 9 + lt * 1.5 * (i % 2 ? -1 : 1), 1.3 + Math.sin(lt * 2 + i) * 0.08, -16 - (i % 2) * 6); g.rotation.set(0, Math.PI / 2, 0); });
  [[p1, 0], [p4, 1], [p2, 2]].forEach(([p, i]) => { const g = GONDS[i]; put(p, "bay", g.position.x - X.bay, 1.25, g.position.z, Math.PI / 2 + (i % 2 ? Math.PI : 0)); idle(p, lt); p.face(JOY); p.arms[1].rotation.set(-1.0 + Math.sin(lt * 2 + i) * 0.3, 0, -0.2); });
  TAXI.visible = true; TAXI.position.set(X.bay + 10 - lt * 3, 1.0, -10.5); TAXI.rotation.set(0, -Math.PI / 2, Math.sin(lt * 2) * 0.03);
  return [BP(BB(0, 8.5, -14), "FESSE-SUR-MER aujourd'hui", 0.2, { kind: "gold", size: 44, life: c("gondoles", 1) - t0 - 0.3 }), BP(BB(-8, 6, -16), "🛶 gondoles", c("gondoles", 1) - t0, { size: 42, life: c("bateauxtaxis", 1) - c("gondoles", 1) }), BP(BB(4, 7, -24), "🚕 bateau-taxi", c("bateauxtaxis", 1) - t0, { kind: "gold", size: 42 })];
});
S(c("plus", 1) - 0.15, "bay", "day", 50, bayCam([-6, 30, -18], [6, 0, -80], [-3, 28, -22], [6, 0, -86]), (lt) => {
  insideB(); const t0 = c("plus", 1) - 0.15; flood(1.4); farol(true, lt);
  SAILS.forEach((b, i) => { b.visible = true; b.scale.setScalar(1.8); b.position.set(X.bay - 30 + (i % 4) * 18 + lt * 5 + (i > 3 ? 8 : 0), 1.4 + Math.sin(lt * 2 + i) * 0.15, -48 - (i > 3 ? 18 : 0) - (i % 3) * 4); b.rotation.set(0, Math.PI / 2, Math.sin(lt * 1.5 + i) * 0.06); });
  return [BP(BB(4, 18, -76), "⛵ PLUS GRANDE RÉGATE DU MONDE", c("regate", 1) - t0, { kind: "gold", size: 42 })];
});
S(c("et", 10) - 0.1, "ext", "day", 40, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 180], [0, 140, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("et", 10) - 0.1; idle(yas, lt, 0.4); yas.extras.shades.visible = lt < c("elle", 3) - t0; yas.face(lt > c("c'etait", 1) - t0 ? { eyes: "happy", mouth: "smile" } : { eyes: "closed", mouth: "smile" });
  yas.arms[1].rotation.set(-0.6, 0, -0.55); yas.neck.rotation.z = Math.sin(lt * 2) * 0.05;
  return [B(yas, "🤔 Et Chloé ?", 0.2, { size: 40, life: c("c'etait", 1) - t0 - 0.4 }), B(yas, "C'était juste un petit plongeon 😇", c("c'etait", 1) - t0, { size: 40 })];
});
// ===== CTA =====
S(c("abonnetoi", 1) - 0.1, "bay", "day", 46, bayCam([12, 6.5, -64], [26, 3.5, -74], [13.5, 6.2, -65], [26, 3.5, -74]), (lt) => {
  insideB(); const t0 = c("abonnetoi", 1) - 0.1; farol(true, lt); boatAt(26, 0.1, -74, -Math.PI / 2 - 0.3, 1.6, lt);
  putOn(davi, 0, 1.6, 0.92, LARS); laugh(davi, lt); putOn(pai, 0.2, -1.2, 0.92); idle(pai, lt); pai.face(JOY);
  if (lt > c("abonnetoi", 1) - t0) { wave(davi, lt); wave(pai, lt, -1); }
  return [BP(BB(26, 9.5, -74), "ABONNE-TOI 🔔", c("abonnetoi", 1) - t0 - 0.1, { kind: "red", size: 54 }), BP(BB(26, 10, -74), "😂", 0.2, { size: 56, life: c("abonnetoi", 1) - t0 - 0.4 })];
});
function trafficBay(t) { CARS.slice(0, 6).forEach((cc, i) => { cc.visible = true; cc.scale.setScalar(1); const dir = i % 2 ? 1 : -1; const x = ((i * 31 + t * 14 * dir) % 160 + 160) % 160 - 80; cc.position.set(X.bay + x, 0, -14.5 + dir * 2.2); cc.rotation.set(0, dir * Math.PI / 2, 0); }); }
