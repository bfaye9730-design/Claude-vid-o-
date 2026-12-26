// ===== A CIDADE DO VOLUME — shout and you grow, whisper and you shrink =====
const KEEP_CASE = new Set(["leo", "bruno"]);
window.KIDNAME = "LÉO";
const LS = 0.2; // Léo's tiny scale
const JER = (n, c = "#fff") => (g, w, h) => { g.fillStyle = c; g.font = "bold 120px sans-serif"; g.textAlign = "center"; g.fillText(n, w / 2, 170); };
const leo = addCh(makeChar({ skin: "#e0a979", hair: "short", hairColor: "#5a3418", glasses: true, shirtColor: "#2f80ed", sleeves: "short", pants: "#2c2c35", shoes: "#ffffff", seed: 201, shirt: JER("7") }));
const pai = addCh(makeChar({ skin: "#d39a6a", hair: "short", hairColor: "#2b1a12", shirtColor: "#1a1a1a", sleeves: "short", pants: "#1a1a1a", shoes: "#111", seed: 202,
  shirt: (g, w, h) => { g.fillStyle = "#f5c242"; g.fillRect(0, 40, w, 14); g.fillRect(0, 120, w, 14); } }));
const bruno = addCh(makeChar({ skin: "#b9855a", hair: "spiky", hairColor: "#1b1b1b", shirtColor: "#2f80ed", sleeves: "short", pants: "#ffffff", shoes: "#111", seed: 203, shirt: JER("10") }));
const tec = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#7a7a7a", shirtColor: "#27ae60", sleeves: "long", pants: "#27ae60", shoes: "#fff", seed: 204,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(w / 2 - 6, 0, 12, h); } }));
const atac = addCh(makeChar({ skin: "#f0c49a", hair: "curly", hairColor: "#e0b040", shirtColor: "#e74c3c", sleeves: "short", pants: "#111", shoes: "#111", seed: 205, shirt: JER("9") }));
const mae = addCh(makeChar({ skin: "#c9916a", hair: "bun", hairColor: "#3a2414", lashes: true, shirtColor: "#e84393", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 206 }));
const filho = addCh(makeChar({ skin: "#c9916a", hair: "spiky", hairColor: "#3a2414", shirtColor: "#f39c12", pants: "#2c2c35", shoes: "#fff", seed: 207 }));
const grit = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#111", shirtColor: "#e74c3c", pants: "#2c3e50", shoes: "#fff", seed: 208 }));
const tim = addCh(makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#c98a3a", lashes: true, shirtColor: "#a29bfe", pants: "#2c3e50", shoes: "#fff", seed: 209 }));
const bib = addCh(makeChar({ skin: "#efc39b", hair: "bun", hairColor: "#8d8d8d", glasses: true, lashes: true, shirtColor: "#6c5ce7", sleeves: "long", pants: "#333", shoes: "#333", seed: 210 }));
const amigo = addCh(makeChar({ skin: "#6f4a32", hair: "short", hairColor: "#111", shirtColor: "#00b894", pants: "#2c2c35", shoes: "#fff", seed: 211 }));
const FC = [["#e74c3c", "#f3cfae"], ["#2f80ed", "#8a5a3a"], ["#f39c12", "#efc39b"], ["#2f80ed", "#c48a5e"], ["#e74c3c", "#6f4a32"], ["#2f80ed", "#f0c49a"]];
const fans = FC.map(([sc, sk], i) => addCh(makeChar({ skin: sk, hair: ["short", "curly", "long", "spiky", "bun", "short"][i], hairColor: ["#111", "#3b2414", "#e0b040"][i % 3], shirtColor: sc, pants: "#2c2c35", shoes: "#fff", seed: 220 + i })));
{ const m = rbm(0.62, 0.14, 0.16, sm("#2b1a12"), 0.05); m.position.set(0, 0.44, 0.82); m.scale.y = 0.75; addExtra(pai, "bigode", m); }
{ const H = new THREE.Group(); const c_ = mesh(new THREE.SphereGeometry(0.95, 18, 10, 0, 6.3, 0, 1.6), sm("#27ae60")); H.add(c_); const v = rbm(1.1, 0.08, 0.7, sm("#27ae60"), 0.03); v.position.set(0, 0.05, 0.85); H.add(v); H.position.y = 1.35; addExtra(tec, "cap", H); }
// props
const CUP = prop(new THREE.Group());
{ const w = mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.75, 24, 1, true), sm("#ffffff", { side: THREE.DoubleSide })); w.position.y = 0.375; CUP.add(w); const b = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 24), sm("#ffffff")); b.position.y = 0.02; CUP.add(b);
  const h = mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI), sm("#ffffff")); h.rotation.z = -Math.PI / 2; h.position.set(0.5, 0.4, 0); CUP.add(h); const s = mesh(new THREE.CylinderGeometry(0.8, 0.7, 0.05, 24), sm("#ffffff")); CUP.add(s); }
const BOOKS = prop(new THREE.Group());
["#c0392b", "#2980b9", "#27ae60", "#8e44ad", "#f39c12"].forEach((c_, i) => { const b = rbm(0.5, 0.7 + (i % 2) * 0.1, 0.14, sm(c_), 0.02); b.position.set(-1.4, 0.37, -0.4 + i * 0.16); BOOKS.add(b); });
const CAN = prop(new THREE.Group());
{ const t = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.7, 20), sm("#e53935", { metalness: 0.6, roughness: 0.3 })); t.position.y = 0.35; CAN.add(t); }
const BOARD = prop(mesh(new THREE.PlaneGeometry(6, 2.4), sm("#fff", { map: signT("ESCOLA 0 x 0 RIVAL", "#ffffff", "#1a1a2a") }), false));
const SHUT = { eyes: "squint", mouth: "open", brows: "angry" };
const SHY = { eyes: "open", mouth: "flat", brows: "sad" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const GROUND = (set, x, z, d = 1.6, h = 0.5, ly = 0.35) => C(set, [x + d * 0.5, h, z + d], [x, ly, z], [x + d * 0.4, h, z + d * 0.85], [x, ly, z]);
const CROWD = (lt) => fans.forEach((f, i) => { put(f, "field", 24 + (i % 3) * 2.6, 0, -16 + i * 5.2, -Math.PI / 2, 2.6); cheer(f, lt, i); f.face({ eyes: "squint", mouth: "open" }); });

// ===== P1 — the rule =====
S(0, "town", "day", 46, C("town", [2.4, 5.0, 18.0], [0, 5.6, 2], [2.0, 5.4, 17.0], [0, 6.4, 2]), (lt) => {
  const k = clamp((lt - c("grita") + 0.1) / 0.6, 0, 1); put(grit, "town", 0, 0, 2, 0.1, lerp(KS, 2.0, k)); idle(grit, lt); grit.face(lt > c("grita") - 0.1 ? SHUT : JOY); if (k > 0) cheer(grit, lt);
  return [B(grit, "AAAAH! 📢", c("grita") - 0.1, { kind: "red", size: 52 })];
});
S(c("quando", 2) - 0.1, "town", "day", 40, C("town", [1.0, 3.4, 9.0], [0, 2.6, 2], [0.8, 2.0, 7.6], [0, 1.0, 2]), (lt) => {
  const t0 = c("quando", 2) - 0.1, k = clamp((lt - (c("baixinho") - t0)) / 1.0, 0, 1); put(tim, "town", 0, 0, 2, 0, lerp(KS, 0.25, k)); idle(tim, lt); tim.face(SHY);
  return [B(tim, "oi...", c("fala") - t0, { size: 26 })];
});
S(c("os") - 0.1, "field", "day", 60, C("field", [6, 1.2, 10], [20, 9, -4], [7, 1.4, 9], [20, 10, -4]), (lt) => {
  CROWD(lt);
  return [BP(BX("field", 24, 17, -6), "GOOOOL!! 📣", 0.2, { kind: "red", size: 54 }), BP(BX("field", 20, 2.0, 4), "5 metros", c("metros") - c("os"), { kind: "gold", size: 44 })];
});
S(c("os", 2) - 0.1, "house", "day", 36, LZ(() => C("house", [1.0, REF.tableTop + 1.4, 2.6], [0, REF.tableTop + 0.4, 0], [0.8, REF.tableTop + 1.2, 2.2], [0, REF.tableTop + 0.4, 0])), (lt) => {
  CUP.visible = true; CUP.position.set(X.house, REF.tableTop + 0.02, 0); BOOKS.visible = true; BOOKS.position.set(X.house, REF.tableTop, 0);
  put(bib, "house", 0, REF.tableTop + 0.4, 0, 0.2, 0.14); idle(bib, lt); bib.face({ eyes: "happy", mouth: "smile" }); bib.arms[1].rotation.set(-1.8, 0, 0); bib.arms[0].rotation.set(-1.8, 0, 0);
  return [BP(BX("house", 0, REF.tableTop + 1.3, 0), "shhh 🤫", 0.3, { size: 34 })];
});
S(c("e") - 0.1, "town", "morning", 54, C("town", [0, 14, 52], [0, 17, -2], [0, 14, 50], [0, 18, -2]), (lt) => {
  const t0 = c("e") - 0.1, k = clamp((lt - (c("chama") - t0)) / 1.2, 0, 1); put(mae, "town", 0, 0, -2, 0, lerp(1, 6.2, k)); idle(mae, lt); mae.face(lt > c("chama") - t0 ? SHUT : SMILE0());
  put(filho, "town", 3.0, 0, 8, Math.PI - 0.3, KS); idle(filho, lt); filho.face({ eyes: "wide", mouth: "o" });
  return [B(mae, "JANTAAAAR!! 🍲", c("jantar") - t0 - 0.2, { kind: "red", size: 60 })];
});
function SMILE0() { return { eyes: "open", mouth: "smile" }; }
// ===== P2 — Léo =====
S(c("eu") - 0.1, "town", "morning", 40, GROUND("town", 0, 4, 3.4, 1.3, 0.9), (lt) => {
  put(leo, "town", 0, 0, 4, 0.3, LS); idle(leo, lt); leo.face(SHY);
  put(amigo, "town", -0.9, 0, 3.2, 0.2, KS); idle(amigo, lt);
  const t0 = c("eu") - 0.1;
  return [B(leo, "Léo, 11 anos", 0.3, { kind: "green", size: 38, life: c("eu", 2) - t0 - 0.3 })];
});
S(c("eu", 2) - 0.1, "town", "morning", 40, GROUND("town", 0, 4, 2.0, 0.9, 0.6), (lt) => {
  put(leo, "town", 0, 0, 4, 0.3, LS); idle(leo, lt); leo.face(SHY); CAN.visible = true; CAN.position.set(X.town + 0.5, 0, 3.6);
  put(amigo, "town", -0.9, 0, 3.2, 0.2, KS); idle(amigo, lt);
  return [BP(V(0, 1.6, 4), "30 cm 📏", c("trinta") - c("eu", 2), { kind: "gold", size: 44 })];
});
S(c("na") - 0.1, "house", "day", 42, LZ(() => C("house", [2.2, REF.tableTop + 2.6, 4.2], [0, REF.tableTop + 0.8, 0], [1.8, REF.tableTop + 2.4, 3.6], [0, REF.tableTop + 0.8, 0])), (lt) => {
  put(leo, "house", 0.2, REF.tableTop + 0.02, 0.4, 0.3, LS); idle(leo, lt); leo.face(SHY);
  sitOn(amigo, REF.chairSide, -Math.PI / 2, KS); idle(amigo, lt); amigo.face(JOY);
  return [BP(BX("house", 0.2, REF.tableTop + 1.4, 0.4), "🏫", 0.3, { size: 40 })];
});
S(c("no") - 0.1, "town", "morning", 40, F(amigo, { d: 3.8, d1: 3.2, yaw: 0.25, dy: -0.4, ly: -1.0 }), (lt) => {
  const z = 2 + lt * 0.6; put(amigo, "town", 0, 0, z, 0, KS); walk(amigo, lt, 0.4); amigo.face(JOY);
  amigo.root.updateMatrixWorld(true); const p = headC(amigo); put(leo, "town", p.x + 0.32 - X.town, p.y - 1.55, p.z + 0.42, 0, LS * 0.9); leo.face(JOY); wave(leo, lt);
  return [B(amigo, "🚌", 0.3, { size: 44 })];
});
S(c("o", 4) - 0.1, "field", "day", 42, C("field", [0.4, 0.8, -18.4], [0, 1.2, -28], [0.3, 0.8, -19.0], [0, 1.4, -28]), (lt) => {
  put(leo, "field", 0, 0, -22, Math.PI, LS); idle(leo, lt); leo.face(JOY);
  return [BP(BX("field", 0, 4.2, -30), "⚽ time da escola 💭", 0.4, { size: 42 })];
});
S(c("mas") - 0.1, "field", "day", 46, C("field", [2.6, 0.6, 9.0], [0, 5.4, 0], [2.4, 0.6, 8.4], [0, 5.6, 0]), (lt) => {
  put(tec, "field", -0.6, 0, -0.6, 0.3, 1.8); tec.extras.cap.visible = true; idle(tec, lt); talk(tec, lt, SHUT); point(tec, 1);
  put(leo, "field", 0.9, 0, 2.6, -2.6, LS); idle(leo, lt); leo.face(SHY);
  return [B(tec, "Aqui só entra quem GRITA! 📢", c("aqui") - c("mas"), { kind: "red", size: 40 })];
});
S(c("e", 3) - 0.1, "field", "day", 50, C("field", [8, 3.0, -8], [0, 5.0, -29], [7, 3.0, -9], [0, 5.0, -29]), (lt) => {
  const t0 = c("e", 3) - 0.1, tb = c("bateu") - t0; put(bruno, "field", 0, 0, -28.6, Math.PI - 0.6, 2.8); idle(bruno, lt); bruno.face(lt < tb ? SHUT : { eyes: "wide", mouth: "o" }); if (lt < tb) cheer(bruno, lt);
  return [B(bruno, "AAAAAAH!", c("gritou") - t0 - 0.1, { kind: "red", size: 46, life: tb - (c("gritou") - t0) + 0.05 }), B(bruno, "TOIM 💫", tb, { kind: "gold", size: 54 })];
});
// ===== P3 — the final =====
S(c("na", 3) - 0.1, "field", "day", 56, C("field", [-8, 6, 22], [10, 4, -6], [-7, 6, 20], [12, 4, -6]), (lt) => {
  CROWD(lt); put(bruno, "field", -2, 0, -6, 0.6, 2.6); idle(bruno, lt); put(atac, "field", 4, 0, -10, -0.6, 2.6); idle(atac, lt);
  BOARD.visible = true; BOARD.position.set(X.field + 2, 14, -32);
  return [BP(BX("field", 2, 18, -32), "FINAL 🏆", 0.3, { kind: "gold", size: 52 })];
});
S(c("os", 3) - 0.1, "field", "day", 56, C("field", [0.8, 0.8, 11], [0, 7.0, -4], [0.6, 0.8, 10.2], [0, 7.4, -4]), (lt) => {
  put(bruno, "field", -2.4, 0, -4, 0.8, 3.0); idle(bruno, lt); bruno.face(SHUT); put(atac, "field", 2.4, 0, -4.4, -0.8, 3.0); idle(atac, lt); atac.face(SHUT);
  BALL.visible = true; BALL.position.set(X.field, 0.12, -2.6); BALL.scale.setScalar(0.25);
  return [BP(BX("field", 0, 1.0, -2.6), "bolinha de gude 🔮", c("bolinha") - c("os", 3) - 0.3, { size: 38 })];
});
S(c("no", 4) - 0.1, "field", "day", 46, C("field", [4, 5, 22], [0, 8.6, 0], [3.6, 5, 20.8], [0, 8.8, 0]), (lt) => {
  const t0 = c("no", 4) - 0.1; put(pai, "field", 0, 0, 0, 0.2, 2.6); pai.extras.bigode.visible = true; idle(pai, lt); pai.face(SHUT); if (lt > c("marcou") - t0) point(pai, 1);
  return [BP(BX("field", 0, 15.6, 0), "0 x 0 ⏱️ 90'", 0.2, { size: 46, life: c("marcou") - t0 - 0.2 }), B(pai, "PÊNALTI! 📢", c("marcou") - t0, { kind: "red", size: 52 })];
});
S(c("mas", 2) - 0.1, "field", "day", 50, GROUND("field", 0, 0, 1.8, 0.4, 0.8), (lt) => {
  put(leo, "field", 0, 0, 0, 0.4, LS); idle(leo, lt); leo.face({ eyes: "wide", mouth: "o" }); CAN.visible = true; CAN.position.set(X.field - 0.5, 0, -0.3);
  put(bruno, "field", -1.6, 0, -2.6, 0.3, 3.0); idle(bruno, lt); put(atac, "field", 1.8, 0, -3.4, -0.3, 3.0); idle(atac, lt);
  return [B(leo, "👀", c("vi") - c("mas", 2), { size: 44 })];
});
S(c("o", 11) - 0.1, "field", "day", 50, C("field", [18, 4.0, -2], [0, 4.0, -8], [17, 3.8, -2.6], [0, 3.4, -8]), (lt) => {
  const t0 = c("o", 11) - 0.1, k = clamp((lt - (c("tropecou") - t0)) / 0.7, 0, 1); put(atac, "field", 0, 0, -14, 0, 2.6); idle(atac, lt); atac.face(k > 0 ? { eyes: "wide", mouth: "o" } : SHUT); atac.root.rotation.x = k * 1.35; if (k > 0) { atac.arms[0].rotation.set(-2.4, 0, 0.3); atac.arms[1].rotation.set(-2.4, 0, -0.3); }
  return [BP(BX("field", 0, 2.0, -12.4), "👟 cadarço!", c("cadarco") - t0, { kind: "gold", size: 40 }), BP(BX("field", 0, 9, -8), "ninguém encostou! 🙌", c("ninguem", 2) - t0, { size: 38 })];
});
S(c("eu", 6) - 0.1, "field", "day", 50, GROUND("field", 0, 0, 1.6, 0.5, 0.9), (lt) => {
  put(leo, "field", 0, 0, 0, 0.3, LS); idle(leo, lt); talk(leo, lt, SHY); wave(leo, lt);
  put(bruno, "field", -1.6, 0, -2.6, 0.3, 3.0); idle(bruno, lt); bruno.face(SHUT); put(tec, "field", 1.6, 0, -3.6, -0.3, 3.0); tec.extras.cap.visible = true; idle(tec, lt); tec.face(SHUT);
  return [B(leo, "ei... ele caiu sozinho...", 0.3, { size: 24 }), BP(BX("field", 0, 9, -3), "AAAAH!! 📢", c("gritava", 2) - c("eu", 6), { kind: "red", size: 50 })];
});
S(c("entao") - 0.1, "field", "day", 46, C("field", [3.6, 1.8, 4.8], [-0.4, 0.9, -1.0], [3.2, 1.6, 4.2], [-0.4, 0.9, -1.0]), (lt) => {
  const t0 = c("entao") - 0.1, ts = c("subi") - t0, k = clamp(lt / ts, 0, 1);
  put(pai, "field", -0.6, 0, -2.6, 0.4, 3.0); pai.extras.bigode.visible = true; idle(pai, lt);
  const onShoe = lt > ts; put(leo, "field", lerp(1.6, -0.2, k), onShoe ? 0.3 : 0, lerp(1.6, -0.6, k), -2.4, LS); if (!onShoe) walk(leo, lt, 1.4); else idle(leo, lt); leo.face(SHY);
  return [B(leo, "Ele caiu sozinho. 🤫", c("cochichei") - t0, { size: 30 })];
});
S(c("o", 13) - 0.1, "field", "day", 50, C("field", [8, 5, 16], [0, 6.0, 0], [7.4, 4.6, 15], [0, 5.0, 0]), (lt) => {
  put(pai, "field", -0.4, 0, -0.6, 0.6, 3.0); pai.extras.bigode.visible = true; idle(pai, lt); pai.face({ eyes: "open", mouth: "flat" });
  const k = clamp(lt / 0.8, 0, 1); pai.hips.rotation.x = 0.7 * k; pai.neck.rotation.x = 0.4 * k;
  put(leo, "field", 0.4, 0, 1.4, -2.6, LS); idle(leo, lt); leo.face(SHY);
  return [BP(BX("field", 0, 9.5, 0), "...", 1.2, { size: 46 })];
});
S(c("e", 6) - 0.1, "field", "day", 44, C("field", [1.6, 0.7, 3.4], [0, 0.6, 0], [1.4, 0.6, 3.0], [0, 0.5, 0]), (lt) => {
  const t0 = c("e", 6) - 0.1, k = clamp(lt / (c("tamanho", 3) - t0 + 0.2), 0, 1); const s = lerp(3.0, LS, Math.pow(k, 0.6));
  put(pai, "field", -0.45, 0, -0.2, 0.7, s); pai.extras.bigode.visible = true; idle(pai, lt); pai.face({ eyes: "open", mouth: "smile" });
  put(leo, "field", 0.35, 0, 0.3, -1.0, LS); idle(leo, lt); leo.face({ eyes: "wide", mouth: "o" });
  return [];
});
S(c("e", 7) - 0.1, "field", "day", 36, C("field", [0.4, 0.55, 1.6], [-0.3, 0.55, -0.2], [0.3, 0.5, 1.3], [-0.3, 0.55, -0.2]), (lt) => {
  const t0 = c("e", 7) - 0.1; put(pai, "field", -0.45, 0, -0.2, 0.7, LS); pai.extras.bigode.visible = true; idle(pai, lt); pai.face({ eyes: "happy", mouth: "smile" });
  put(leo, "field", 0.35, 0, 0.3, -1.0, LS); idle(leo, lt); leo.face(lt > c("pai") - t0 ? { eyes: "wide", mouth: "open" } : SHY);
  return [B(pai, "👨", c("bigode") - t0 - 0.2, { size: 34, life: c("pai") - c("bigode") }), B(leo, "PAI?! 😮", c("pai") - t0, { kind: "gold", size: 36 })];
});
S(c("ele", 2) - 0.1, "field", "day", 40, C("field", [1.0, 0.6, 2.2], [0, 0.55, 0], [0.8, 0.6, 1.9], [0, 0.55, 0]), (lt) => {
  put(pai, "field", -0.3, 0, 0, 0.9, LS); pai.extras.bigode.visible = true; idle(pai, lt); talk(pai, lt, { eyes: "happy", mouth: "smile" });
  put(leo, "field", 0.3, 0, 0.1, -0.9, LS); idle(leo, lt); leo.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  const t0 = c("ele", 2) - 0.1;
  return [B(pai, "Vim apitar a sua final. 💛", 0.3, { size: 30, life: c("e", 8) - t0 - 0.3 }), B(pai, "E pra te ouvir... 🤏", c("e", 8) - t0, { size: 30 })];
});
S(c("o", 16) - 0.1, "field", "day", 40, C("field", [1.0, 0.6, 2.2], [0, 0.6, 0], [0.8, 0.6, 1.9], [0, 0.6, 0]), (lt) => {
  put(pai, "field", -0.3, 0, 0, 0.5, LS); pai.extras.bigode.visible = true; idle(pai, lt); pai.face(JOY); pai.arms[0].rotation.set(-1.5, 0, 1.0 + Math.sin(lt * 9) * 0.3); pai.arms[1].rotation.set(-1.5, 0, -1.0 - Math.sin(lt * 9) * 0.3);
  put(leo, "field", 0.35, 0, 0.1, -0.5, LS); idle(leo, lt); cheer(leo, lt); leo.face(JOY);
  return [B(pai, "CANCELADO ❌", 0.2, { kind: "red", size: 40 })];
});
S(c("no", 8) - 0.1, "field", "day", 52, C("field", [16, 5, 14], [0, 5, -4], [15, 5, 13], [0, 5, -6]), (lt) => {
  const t0 = c("no", 8) - 0.1, tk = c("chutou") - t0; put(bruno, "field", 0, 0, -2, Math.PI, 2.6); if (lt < tk) walk(bruno, lt, 1.6); else { idle(bruno, lt); bruno.legs[1].rotation.x = -1.3; } bruno.face(SHUT);
  BALL.visible = true; BALL.scale.setScalar(0.4); const u = Math.max(0, lt - tk); BALL.position.set(X.field, 0.2 + u * 9 - u * u * 6, -3.4 - u * 18);
  return [B(bruno, "AAAH! ⚽", tk, { kind: "red", size: 46 })];
});
S(c("a", 6) - 0.1, "field", "day", 44, C("field", [1.6, 0.7, -18.4], [0, 0.8, -25], [1.4, 0.7, -18.8], [0, 0.8, -26]), (lt) => {
  const t0 = c("a", 6) - 0.1, tp = c("pe") - t0, tg = c("gol") - t0; put(leo, "field", 0, 0, -21, Math.PI, LS); idle(leo, lt); leo.face(lt > tg ? JOY : { eyes: "wide", mouth: "o" });
  BALL.visible = true; BALL.scale.setScalar(0.4); if (lt < tp) BALL.position.set(X.field, 0.2 + (tp - lt) * 6, -20.8); else { const u = lt - tp; BALL.position.set(X.field, 0.2 + Math.min(u, 0.5) * 1.0, -21.2 - u * 12); }
  if (lt > tp) leo.legs[1].rotation.x = -1.2;
  return [BP(BX("field", 0, 4.0, -30), "GOOOL!! ⚽🎉", tg, { kind: "gold", size: 60 })];
});
S(c("naquele") - 0.1, "field", "morning", 56, C("field", [6, 1.2, 10], [20, 9, -4], [7, 1.6, 9], [20, 10, -4]), (lt) => {
  CROWD(lt);
  return [BP(BX("field", 24, 17, -6), "LÉO! LÉO! LÉO! 📣", 0.3, { kind: "gold", size: 50 })];
});
S(c("e", 9) - 0.1, "field", "morning", 42, C("field", [0, 3.0, 9.0], [0, 2.4, 0], [0, 3.2, 8.4], [0, 2.6, 0]), (lt) => {
  const t0 = c("e", 9) - 0.1, k = clamp((lt - (c("cresci") - t0) + 0.4) / 1.2, 0, 1); put(leo, "field", 0, 0, 0, 0, lerp(LS, KS, k)); idle(leo, lt); leo.face({ eyes: "happy", mouth: "smile", tears: 0.3 });
  put(pai, "field", 1.8, 0, -0.6, -0.4, lerp(LS, 1, k)); pai.extras.bigode.visible = true; idle(pai, lt); pai.face(JOY);
  return [BP(BX("field", 0, 6.0, 0), "sem gritar 💙", c("sem") - t0, { kind: "green", size: 44 })];
});
S(c("e", 10) - 0.1, "town", "day", 42, C("town", [2.4, 4.4, 12.0], [0, 3.2, 2.0], [3.0, 4.8, 13.0], [0, 3.2, 2.0]), (lt) => {
  put(leo, "town", -1.2, 0, 2, 0.2, KS); idle(leo, lt); wave(leo, lt, -1); leo.face(JOY);
  put(pai, "town", 1.3, 0, 2, -0.2); pai.extras.bigode.visible = true; idle(pai, lt); pai.face({ eyes: "happy", mouth: "grin" });
  const t0 = c("e", 10) - 0.1;
  return [BP(V(0, 7.6, 2), "Quantos metros você ia ter? 📏", 0.3, { size: 38, life: c("se", 3) - t0 - 0.3 }), BP(V(0, 1.6, 3), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
