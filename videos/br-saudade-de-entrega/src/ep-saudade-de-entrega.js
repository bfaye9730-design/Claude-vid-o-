// ===== SAUDADE DE ENTREGA — missing someone delivers a box with their smell =====
const KEEP_CASE = new Set(["lucas", "rosa", "jorge"]);
window.KIDNAME = "LUCAS";
const lucas = addCh(makeChar({ skin: "#c48a5e", hair: "curly", hairColor: "#2b1a12", shirtColor: "#ff9f43", sleeves: "short", pants: "#2f4f9a", shoes: "#fff", seed: 301,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2, 150); g.bezierCurveTo(w / 2 - 60, 100, w / 2 - 20, 60, w / 2, 90); g.bezierCurveTo(w / 2 + 20, 60, w / 2 + 60, 100, w / 2, 150); g.fill(); } }));
const pai = addCh(makeChar({ skin: "#b9855a", hair: "short", hairColor: "#1b1b1b", shirtColor: "#8a5a2b", sleeves: "short", pants: "#4a3a2a", shoes: "#2a1a0a", seed: 302,
  shirt: (g, w, h) => { g.fillStyle = "#ffd23f"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("ENTREGAS", w / 2, 110); } }));
const mae = addCh(makeChar({ skin: "#c48a5e", hair: "long", hairColor: "#1a0f08", lashes: true, shirtColor: "#16a085", sleeves: "long", pants: "#2c2c35", shoes: "#3a2a1a", seed: 303 }));
const rosa = addCh(makeChar({ skin: "#efc39b", hair: "bun", hairColor: "#e8e8e8", glasses: true, lashes: true, shirtColor: "#e84393", sleeves: "long", pants: "#5a4a6a", shoes: "#5a3a2a", seed: 304 }));
const jorge = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#d8d8d8", glasses: true, shirtColor: "#2e86de", sleeves: "long", pants: "#3a3a3a", shoes: "#2a1a0a", seed: 305 }));
const moco = addCh(makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#7a4a2a", shirtColor: "#636e72", pants: "#2c2c35", shoes: "#fff", seed: 306 }));
{ const H = new THREE.Group(); const c_ = mesh(new THREE.SphereGeometry(0.95, 18, 10, 0, 6.3, 0, 1.6), sm("#c0392b")); H.add(c_); const v = rbm(1.1, 0.08, 0.75, sm("#c0392b"), 0.03); v.position.set(0, 0.05, 0.9); H.add(v); H.position.y = 1.35; addExtra(pai, "cap", H); }
{ const b = rbm(1.1, 0.3, 0.12, sm("#1b1b1b"), 0.05); b.position.set(0, 0.25, 0.8); addExtra(pai, "barba", b); }
// ---------- props ----------
const BOXT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#c8955a"; g.fillRect(0, 0, w, h); g.fillStyle = "#a8743a"; g.fillRect(w / 2 - 18, 0, 36, h); g.fillStyle = "#fff"; g.fillRect(30, 150, 120, 70); g.fillStyle = "#c0392b"; g.font = "bold 44px sans-serif"; g.fillText("❤", 70, 200); });
function makeBox() { const G = prop(new THREE.Group()); const b = mesh(new THREE.BoxGeometry(1.2, 0.9, 0.9), new THREE.MeshStandardMaterial({ map: BOXT, roughness: 0.85 })); b.position.y = 0.45; G.add(b);
  const l1 = mesh(new THREE.BoxGeometry(0.6, 0.04, 0.9), sm("#c8955a")); l1.position.set(-0.3, 0.92, 0); G.add(l1); G.userData.l1 = l1; const l2 = mesh(new THREE.BoxGeometry(0.6, 0.04, 0.9), sm("#c8955a")); l2.position.set(0.3, 0.92, 0); G.add(l2); G.userData.l2 = l2; return G; }
const BOX = makeBox(), BOX2 = makeBox();
function boxOpen(G, k) { G.userData.l1.position.set(-0.6 - 0.05 * k, 0.92 - 0.1 * k, 0); G.userData.l1.rotation.z = k * 2.2; G.userData.l2.position.set(0.6 + 0.05 * k, 0.92 - 0.1 * k, 0); G.userData.l2.rotation.z = -k * 2.2; if (k === 0) { G.userData.l1.position.set(-0.3, 0.92, 0); G.userData.l2.position.set(0.3, 0.92, 0); } }
function carry(ch, G, side = 0) { ch.arms[0].rotation.set(-1.2, 0, 0.1); ch.arms[1].rotation.set(-1.2, 0, -0.1); ch.root.updateMatrixWorld(true); const a = handPos(ch, 0), b = handPos(ch, 1); G.visible = true; G.position.copy(a).add(b).multiplyScalar(0.5); G.position.y -= 0.45 * ch.scale; G.scale.setScalar(ch.scale * 0.9); G.rotation.set(0, ch.root.rotation.y, 0); }
const DOORW = prop(new THREE.Group());
{ const wm = sm("#f3e3c3", { roughness: 0.9 }); const L = rbm(3.4, 6.4, 0.5, wm, 0.05); L.position.set(-2.9, 3.2, 0); DOORW.add(L); const R_ = rbm(3.4, 6.4, 0.5, wm, 0.05); R_.position.set(2.9, 3.2, 0); DOORW.add(R_); const T = rbm(2.4, 1.6, 0.5, wm, 0.05); T.position.set(0, 5.6, 0); DOORW.add(T);
  const fr = sm("#7a4a2a"); for (const x of [-1.2, 1.2]) { const p = rbm(0.18, 4.8, 0.6, fr, 0.03); p.position.set(x, 2.4, 0); DOORW.add(p); } const tp = rbm(2.6, 0.18, 0.6, fr, 0.03); tp.position.set(0, 4.8, 0); DOORW.add(tp);
  const D = new THREE.Group(); const dp = rbm(2.2, 4.7, 0.14, sm("#2e86de"), 0.03); dp.position.set(1.1, 2.37, 0); D.add(dp); const kn = mesh(new THREE.SphereGeometry(0.1, 10, 8), sm("#f5c242", { metalness: 0.8 })); kn.position.set(1.9, 2.3, 0.12); D.add(kn); D.position.set(-1.1, 0, 0); D.rotation.y = -1.9; DOORW.add(D);
  const mat = rbm(2.2, 0.06, 1.0, sm("#a0522d"), 0.02); mat.position.set(0, 0.03, 0.9); DOORW.add(mat); const n = mesh(new THREE.PlaneGeometry(0.9, 0.5), sm("#fff", { map: signT("Nº 6", "#ffffff", "#2c3e50") }), false); n.position.set(2.1, 4.2, 0.26); DOORW.add(n); }
const DZ = -4; // door plane z in town
function doorOn() { DOORW.visible = true; DOORW.position.set(X.town, 0, DZ); }
const RAIN = Array.from({ length: 140 }, (_, i) => prop(mesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), new THREE.MeshBasicMaterial({ color: "#bcd4ff", transparent: true, opacity: 0.55 }), false)));
function rain(t, cx, cz) { RAIN.forEach((r, i) => { r.visible = true; const x = cx + ((i * 37.3) % 14) - 7, z = cz + ((i * 53.7) % 10) - 5; r.position.set(x, 9 - ((t * 14 + i * 0.77) % 9), z); }); }
const PLATES = Array.from({ length: 3 }, () => prop(mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.08, 24), sm("#ffffff"))));
const COFFEE = prop(new THREE.Group());
{ const c_ = mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 16), sm("#ffffff")); c_.position.y = 0.2; COFFEE.add(c_); const k = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), sm("#5a3a1a")); k.position.y = 0.38; COFFEE.add(k);
  const cake = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 20), sm("#f4c96a")); cake.position.set(0.9, 0.18, 0); COFFEE.add(cake); }
const SMILEY = { eyes: "happy", mouth: "smile" };
const SNIFF = { eyes: "closed", mouth: "smile" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const nose = (ch) => headC(ch).add(V(0, -0.35 * ch.scale, 0.4 * ch.scale));
function sniffFlow(ch, G, lt) { G.updateMatrixWorld(true); const a = G.position.clone().add(V(0, 0.9 * G.scale.x, 0)); glowFlow(a, nose(ch), lt); }
// door scene: lucas in doorway, pai outside
const DOORCAM = (k = 0) => C("town", [0.8, 4.4, DZ + 12.5], [0.3, 3.0, DZ + 1.4], [0.6, 4.2, DZ + 11.5], [0.3, 3.0, DZ + 1.4]);
const TWO = (d) => C("town", [0.3, 4.0, DZ + 1.5 + d], [0.2, 3.3, DZ + 1.5], [0.25, 3.9, DZ + 1.5 + d * 0.9], [0.2, 3.3, DZ + 1.5]);
const PAIF = F(pai, { d: 3.8, d1: 3.3, yaw: 0.55, dy: 0.3, ly: -0.3 });

// ===== P1 — the rule =====
S(0, "town", "morning", 44, DOORCAM(), (lt) => {
  doorOn(); const k = clamp(lt / 1.8, 0, 1); put(pai, "town", lerp(6, 1.3, k), 0, DZ + 1.5, k < 1 ? -Math.PI / 2 : -1.07); pai.extras.cap.visible = true; pai.neck.rotation.x = 0.35; if (k < 1) walk(pai, lt, 1.0); else idle(pai, lt); carry(pai, BOX);
  return [BP(BX("town", 0, 6.4, DZ + 1), "📦 saudade", c("caixa") - 0.2, { kind: "gold", size: 44 })];
});
S(c("dentro") - 0.1, "town", "morning", 40, F(lucas, { d: 3.6, d1: 3.1, yaw: 0.6, dy: 0.2, ly: -0.6 }), (lt) => {
  doorOn(); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); carry(lucas, BOX); boxOpen(BOX, clamp(lt / 0.6, 0, 1)); lucas.face(SNIFF); sniffFlow(lucas, BOX, lt);
  return [B(lucas, "o cheiro 👃✨", c("cheiro") - c("dentro"), { size: 42 })];
});
S(c("a") - 0.1, "house", "day", 40, F(rosa, { d: 4.2, d1: 3.6, yaw: 0.4, dy: 0.4, ly: -0.6 }), (lt) => {
  sitOn(rosa, REF.chairMom, 0); idle(rosa, lt); rosa.face({ eyes: "closed", mouth: "smile", tears: 0.3 });
  BOX.visible = true; BOX.scale.setScalar(0.8); BOX.position.set(X.house, REF.tableTop + 0.02, 0.6); BOX.rotation.set(0, 0, 0); boxOpen(BOX, 1); sniffFlow(rosa, BOX, lt);
  COFFEE.visible = true; COFFEE.position.set(X.house - 1.4, REF.tableTop + 0.02, 0.9);
  const t0 = c("a") - 0.1;
  return [B(rosa, "Dona Rosa 💗", 0.3, { kind: "green", size: 36, life: c("cafe") - t0 - 0.3 }), B(rosa, "☕ + 🍰 = ele", c("cafe") - t0, { size: 40 })];
});
S(c("o", 3) - 0.1, "town", "day", 40, F(jorge, { d: 4.4, d1: 3.8, yaw: -0.4, dy: 0.4, ly: -0.6 }), (lt) => {
  put(jorge, "town", 2, 0, 2, -0.2); idle(jorge, lt); carry(jorge, BOX); boxOpen(BOX, 1); jorge.face({ eyes: "closed", mouth: "smile" }); sniffFlow(jorge, BOX, lt);
  const t0 = c("o", 3) - 0.1;
  return [B(jorge, "Seu Jorge", 0.2, { kind: "green", size: 34, life: c("cachorro") - t0 - 0.2 }), B(jorge, "🐶💭 Totó...", c("cachorro") - t0, { size: 40 })];
});
S(c("e", 2) - 0.1, "bed", "night", 40, F(moco, { d: 4.4, d1: 3.8, yaw: 0.5, dy: 0.4, ly: -0.6 }), (lt) => {
  sitBed(moco, 1, -4, -4.6); moco.face({ eyes: "closed", mouth: "smile", tears: 0.3 }); BOX.visible = true; BOX.scale.setScalar(0.8); BOX.position.set(X.bed - 2.6, REF.mattress + 0.02, -3.4); BOX.rotation.set(0, 0, 0); boxOpen(BOX, 1); sniffFlow(moco, BOX, lt);
  return [B(moco, "🍲 comida da mãe", c("comida") - c("e", 2), { size: 38 })];
});
// ===== P2 — Lucas =====
S(c("eu") - 0.1, "town", "day", 40, F(lucas, { d: 3.6, d1: 3.0, yaw: 0.3, dy: 0.4, ly: 0.2 }), (lt) => {
  doorOn(); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face(SMILEY);
  return [B(lucas, "Lucas, 11 anos", 0.4, { kind: "green", size: 40 })];
});
S(c("e", 3) - 0.1, "town", "morning", 44, DOORCAM(), (lt) => {
  doorOn(); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face(SMILEY);
  put(pai, "town", 1.3, 0, DZ + 1.5, -1.07); pai.extras.cap.visible = true; pai.neck.rotation.x = 0.4; idle(pai, lt); carry(pai, BOX); pai.root.rotation.y = Math.PI; carry(pai, BOX);
  const t0 = c("e", 3) - 0.1;
  return [BP(BX("town", 0, 6.6, DZ + 1), "🕕 18:00", c("seis") - t0 - 0.2, { kind: "gold", size: 48 })];
});
S(c("la") - 0.1, "town", "morning", 36, F(lucas, { d: 4.2, d1: 3.6, yaw: 0.5, dy: 0.2, ly: -0.5 }), (lt) => {
  doorOn(); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); carry(lucas, BOX); boxOpen(BOX, 1); lucas.face(SNIFF); sniffFlow(lucas, BOX, lt);
  const t0 = c("la") - 0.1;
  return [BP(nose(lucas).add(V(0, 1.2, 0)), "graxa 🔧", c("graxa") - t0, { size: 34 }), BP(nose(lucas).add(V(0, 1.9, 0)), "chuva 🌧️", c("chuva") - t0, { size: 34 }), BP(nose(lucas).add(V(0, 2.6, 0)), "perfume 🌸", c("perfume") - t0, { size: 34 })];
});
S(c("o", 7) - 0.1, "town", "morning", 36, F(lucas, { d: 2.8, d1: 2.4, yaw: -0.3, dy: 0.2, ly: -0.3 }), (lt) => {
  doorOn(); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); carry(lucas, BOX); boxOpen(BOX, 1); lucas.arms[0].rotation.set(-1.0, 0, -0.3); lucas.arms[1].rotation.set(-1.0, 0, 0.3); lucas.face({ eyes: "closed", mouth: "smile", tears: 0.3 }); sniffFlow(lucas, BOX, lt);
  return [B(lucas, "pai 💙", 0.5, { kind: "gold", size: 42 })];
});
S(c("o", 8) - 0.1, "town", "morning", 44, C("town", [2.4, 3.4, 10.0], [0, 2.6, -2.0], [2.0, 3.2, 9.0], [0, 2.6, -4.0]), (lt) => {
  put(pai, "town", 0.4, 0, -2 - lt * 1.4, Math.PI); walk(pai, lt, 0.7); pai.extras.cap.visible = false; pai.face({ eyes: "sad", mouth: "flat", brows: "sad" });
  put(lucas, "town", -1.0, 0, 3.2, Math.PI + 0.2, 0.5); idle(lucas, lt); wave(lucas, lt); lucas.face(SMILEY);
  return [BP(V(-1.0, 3.6, 3.2), "5 anos", 0.3, { kind: "gold", size: 40 })];
});
S(c("a", 3) - 0.1, "town", "morning", 40, F(mae, { d: 4.0, d1: 3.5, yaw: 0.4, dy: 0.3, ly: -0.2 }), (lt) => {
  doorOn(); put(mae, "town", 0, 0, DZ + 0.6, 0); idle(mae, lt); talk(mae, lt, { eyes: "open", mouth: "flat", brows: "sad" }); mae.arms[0].rotation.set(0, 0, 0.1);
  return [B(mae, "Ele foi embora pra sempre.", 0.3, { size: 34 })];
});
S(c("mas") - 0.1, "bed", "night", 40, F(lucas, { d: 3.6, d1: 3.0, yaw: 0.5, dy: 0.3, ly: -0.4 }), (lt) => {
  sitBed(lucas, KS, -4, -4.6); lucas.face(SNIFF); BOX.visible = true; BOX.scale.setScalar(0.6); BOX.position.set(X.bed - 3.0, REF.mattress + 0.02, -3.4); BOX.rotation.set(0, 0, 0); boxOpen(BOX, 1); sniffFlow(lucas, BOX, lt);
  return [B(lucas, "nunca foi embora 💙", c("nunca") - c("mas"), { size: 36 })];
});
// ===== P3 — the delivery man =====
S(c("o", 10) - 0.1, "town", "morning", 40, PAIF, (lt) => {
  doorOn(); put(pai, "town", 1.3, 0, DZ + 1.5, -1.07); pai.extras.cap.visible = true; pai.neck.rotation.x = 0.45; idle(pai, lt); carry(pai, BOX); pai.face({ eyes: "sad", mouth: "flat" });
  put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face(SMILEY);
  return [B(pai, "...", c("nunca", 2) - c("o", 10), { size: 46 })];
});
S(c("ele", 2) - 0.1, "town", "morning", 44, DOORCAM(), (lt) => {
  doorOn(); const t0 = c("ele", 2) - 0.1, ts = c("sorrio") - t0; const smiled = lt > ts;
  put(pai, "town", smiled ? 1.3 + (lt - ts) * 1.2 : 1.3, 0, DZ + 1.5, smiled ? Math.PI / 2 : -1.07); pai.extras.cap.visible = true; pai.neck.rotation.x = 0.45; if (smiled) walk(pai, lt, 0.8); else idle(pai, lt); pai.face({ eyes: "sad", mouth: smiled ? "smile" : "flat" });
  put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); carry(lucas, BOX); boxOpen(BOX, clamp((lt - (c("abrir") - t0)) / 0.5, 0, 1)); lucas.face(smiled ? JOY : SNIFF);
  return [B(lucas, "😊", ts, { size: 50 })];
});
S(c("um", 2) - 0.1, "town", "night", 44, DOORCAM(), (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(pai, "town", 1.3, 0, DZ + 1.5, -1.07); pai.extras.cap.visible = true; pai.neck.rotation.x = 0.45; idle(pai, lt); carry(pai, BOX); pai.face({ eyes: "sad", mouth: "flat" });
  put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face({ eyes: "open", mouth: "flat", brows: "sad" });
  return [BP(BX("town", 0, 6.6, DZ + 1), "🌧️ molhada", c("molhada") - c("um", 2), { size: 40 })];
});
S(c("o", 12) - 0.1, "town", "night", 36, F(lucas, { d: 3.2, d1: 2.7, yaw: 0.5, dy: 0.2, ly: -0.5 }), (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); carry(lucas, BOX); boxOpen(BOX, 1); lucas.face({ eyes: "wide", mouth: "wobble", brows: "sad" });
  return [B(lucas, "...nada 💧", 0.4, { size: 40 })];
});
S(c("eu", 6) - 0.1, "town", "night", 38, F(lucas, { d: 3.0, d1: 2.6, yaw: -0.3, dy: 0.2, ly: -0.2 }), (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face(TEARS);
  return [B(lucas, "😭", 0.3, { size: 54 })];
});
S(c("o", 13) - 0.1, "town", "night", 40, PAIF, (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); const t0 = c("o", 13) - 0.1, tt = c("tirou") - t0 + 0.4; put(pai, "town", 1.3, 0, DZ + 1.5, -1.07); pai.extras.cap.visible = lt < tt; pai.neck.rotation.x = lt < tt ? 0.45 : 0.1; idle(pai, lt); pai.face({ eyes: "sad", mouth: "flat", tears: lt < tt ? 0 : 0.4 });
  if (lt > tt - 0.5 && lt < tt + 0.3) pai.arms[1].rotation.set(-2.8, 0, -0.2);
  put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face(TEARS);
  return [B(pai, "🧢", tt - 0.2, { size: 44, life: 1.0 })];
});
S(c("e", 7) - 0.1, "town", "night", 40, TWO(11.5), (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(pai, "town", 0.75, 0, DZ + 1.5, -Math.PI / 2); idle(pai, lt); hugPose(pai, lucas); pai.face({ eyes: "closed", mouth: "smile", tears: 0.5 });
  put(lucas, "town", -0.35, 0, DZ + 1.5, Math.PI / 2, KS); idle(lucas, lt); hugPose(lucas, pai); lucas.face({ eyes: "closed", mouth: "wobble", tears: 0.7 });
  return [];
});
S(c("e", 8) - 0.1, "town", "night", 36, TWO(9.5), (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(pai, "town", 0.75, 0, DZ + 1.5, -Math.PI / 2); idle(pai, lt); hugPose(pai, lucas); pai.face({ eyes: "closed", mouth: "smile", tears: 0.5 });
  put(lucas, "town", -0.35, 0, DZ + 1.5, Math.PI / 2, KS); idle(lucas, lt); hugPose(lucas, pai); lucas.face({ eyes: "closed", mouth: "smile", tears: 0.6 }); glowFlow(headC(pai), nose(lucas), lt);
  const t0 = c("e", 8) - 0.1, p = headC(lucas);
  return [BP(p.clone().add(V(-0.9, 0.8, 0)), "graxa", c("graxa", 2) - t0, { size: 32 }), BP(p.clone().add(V(0.9, 1.2, 0)), "chuva", c("chuva", 2) - t0, { size: 32 }), BP(p.clone().add(V(0, 1.7, 0)), "perfume barato", c("perfume", 2) - t0, { size: 32 })];
});
S(c("nao") - 0.1, "town", "night", 36, TWO(10.0), (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(pai, "town", 0.75, 0, DZ + 1.5, -Math.PI / 2); idle(pai, lt); pai.face({ eyes: "sad", mouth: "smile", tears: 0.5 });
  put(lucas, "town", -0.35, 0, DZ + 1.5, Math.PI / 2, KS); idle(lucas, lt); lucas.face({ eyes: "wide", mouth: "open", tears: 0.5 });
  const t0 = c("nao") - 0.1;
  return [B(lucas, "PAI?! 😮", c("era", 2) - t0, { kind: "gold", size: 44 })];
});
S(c("ele", 4) - 0.1, "town", "night", 38, PAIF, (lt) => {
  doorOn(); rain(lt, 0, DZ + 2); put(pai, "town", 1.3, 0, DZ + 1.5, -1.07); idle(pai, lt); talk(pai, lt, { eyes: "sad", mouth: "flat", brows: "sad", tears: 0.5 });
  put(lucas, "town", -0.7, 0, DZ + 1.5, 1.07, KS); idle(lucas, lt); lucas.face(TEARS);
  const t0 = c("ele", 4) - 0.1;
  return [B(pai, "Eu nunca fui embora.", 0.2, { size: 34, life: c("ele", 5) - t0 - 0.2 }), B(pai, "Eu tinha vergonha... 😔", c("ele", 5) - t0, { size: 34 })];
});
S(c("perdeu") - 0.1, "town", "day", 40, C("town", [2.4, 4.0, 10], [0, 3.0, 0], [2.0, 3.8, 9], [0, 3.0, 0]), (lt) => {
  put(pai, "town", 0, 0, 0, 0.2); idle(pai, lt); pai.face({ eyes: "sad", mouth: "frown", brows: "sad" }); pai.arms[0].rotation.set(0.1, 0, 0.6); pai.arms[1].rotation.set(0.1, 0, -0.6);
  const t0 = c("perdeu") - 0.1;
  return [B(pai, "sem emprego 💼❌", 0.2, { kind: "red", size: 36, life: c("perdeu", 2) - t0 - 0.2 }), B(pai, "sem casa 🏠❌", c("perdeu", 2) - t0, { kind: "red", size: 36, life: c("e", 10) - c("perdeu", 2) }), B(pai, "não queria que o Lucas visse 💔", c("e", 10) - t0, { size: 32 })];
});
S(c("entao") - 0.1, "town", "morning", 42, C("town", [2.6, 3.4, 9], [0, 2.8, -2], [2.2, 3.2, 8], [0, 2.8, -2]), (lt) => {
  const t0 = c("entao") - 0.1, tc = c("entregador", 3) - t0; put(pai, "town", 0, 0, -2 + Math.max(0, lt - tc) * 1.0, 0); pai.extras.cap.visible = lt > tc; if (lt > tc) { walk(pai, lt, 0.7); carry(pai, BOX); } else { idle(pai, lt); pai.arms[1].rotation.set(-2.8, 0, -0.2); }
  pai.face({ eyes: "sad", mouth: "smile" });
  return [B(pai, "🕕 18:00, todo dia", c("so", 2) - t0, { kind: "gold", size: 38 })];
});
// ===== P4 — mom =====
S(c("a", 7) - 0.1, "town", "morning", 40, C("town", [0, 4.4, DZ + 12], [0, 3.2, DZ + 1.2], [0, 4.2, DZ + 11], [0, 3.2, DZ + 1.2]), (lt) => {
  doorOn(); put(mae, "town", -1.5, 0, DZ + 1.0, 0.6); idle(mae, lt); mae.face({ eyes: "open", mouth: "flat" }); put(lucas, "town", -0.3, 0, DZ + 1.4, 0.8, KS); idle(lucas, lt); lucas.face(SMILEY);
  put(pai, "town", 1.3, 0, DZ + 1.5, -1.07); idle(pai, lt); pai.face({ eyes: "sad", mouth: "flat" });
  const t0 = c("a", 7) - 0.1;
  return [B(mae, "Você chegou atrasado.", c("voce", 2) - t0, { size: 34, life: c("seis", 3) - c("voce", 2) }), B(mae, "Seis anos. 😤💗", c("seis", 3) - t0, { kind: "gold", size: 38 })];
});
S(c("e", 12) - 0.1, "house", "day", 40, LZ(() => C("house", [2.4, REF.tableTop + 4.4, 7.0], [0, REF.tableTop + 1.2, 0], [2.0, REF.tableTop + 4.0, 6.2], [0, REF.tableTop + 1.2, 0])), (lt) => {
  const k = clamp(lt / 0.8, 0, 1); put(mae, "house", 1.8, 0, -2.6, -0.3); idle(mae, lt); mae.face(SMILEY); mae.arms[1].rotation.set(-1.4, 0, 0);
  PLATES.forEach((p, i) => { p.visible = true; p.position.set(X.house + [-1.2, 0.2, 1.4][i], REF.tableTop + 0.06, [-0.4, 0.5, -0.4][i]); }); PLATES[2].position.set(X.house + 1.4, REF.tableTop + 0.06 + (1 - k) * 0.8, lerp(-1.8, -0.4, k));
  return [BP(BX("house", 1.4, REF.tableTop + 1.6, -0.4), "+1 🍽️", 0.6, { kind: "gold", size: 44 })];
});
S(c("hoje") - 0.1, "house", "night", 44, C("house", [1.4, 13.0, 6.4], [0.6, 3.0, -0.8], [1.2, 12.6, 6.0], [0.6, 3.0, -0.8]), (lt) => {
  sitOn(pai, REF.chairMom, 0); talk(pai, lt, JOY); sitOn(mae, REF.chairLily, Math.PI); talk(mae, lt, JOY); sitOn(lucas, REF.chairSide, -Math.PI / 2, KS); talk(lucas, lt + 0.3, JOY);
  PLATES.forEach((p, i) => { p.visible = true; p.position.set(X.house + [-1.2, 0.2, 1.4][i], REF.tableTop + 0.06, [-0.4, 0.5, -0.4][i]); });
  return [BP(BX("house", 0, REF.tableTop + 3.6, 0), "nenhuma caixa 📦❌", c("caixa", 7) - c("hoje"), { size: 38 })];
});
S(c("e", 13) - 0.1, "town", "morning", 42, C("town", [2.4, 4.8, 15.0], [0, 3.4, 2.0], [3.0, 5.0, 16.0], [0, 3.4, 2.0]), (lt) => {
  put(lucas, "town", 0, 0, 2.2, 0, KS); idle(lucas, lt); wave(lucas, lt, -1); lucas.face(JOY);
  put(pai, "town", 1.6, 0, 2, -0.2); idle(pai, lt); pai.face({ eyes: "happy", mouth: "grin" }); put(mae, "town", -1.6, 0, 2, 0.2); idle(mae, lt); mae.face(JOY);
  const t0 = c("e", 13) - 0.1;
  return [BP(V(0, 7.8, 2), "De quem seria a sua caixa? 📦", 0.3, { size: 36, life: c("se", 3) - t0 - 0.3 }), BP(V(0, 1.6, 3), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
