// ===== UM CENTÍMETRO — every lie makes you one centimetre smaller =====
const KEEP_CASE = new Set(["lara"]);
window.KIDNAME = "LARA";
const MS = 0.3; // mom's tiny scale
const lara = addCh(makeChar({ skin: "#d9a074", hair: "pigtails", hairColor: "#3a2414", lashes: true, shirtColor: "#ff6fa8", sleeves: "short", pants: "#3b5bdb", shoes: "#fff", seed: 501,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = "bold 90px sans-serif"; g.textAlign = "center"; g.fillText("★", w / 2, 160); } }));
const mae = addCh(makeChar({ skin: "#d9a074", hair: "bun", hairColor: "#2b1a12", lashes: true, shirtColor: "#f39c12", sleeves: "long", pants: "#5a3a6a", shoes: "#7a3a2a", seed: 502 }));
mae.free = true;
const pai = addCh(makeChar({ skin: "#c48a5e", hair: "short", hairColor: "#1b1b1b", shirtColor: "#2e86de", sleeves: "short", pants: "#2c2c35", shoes: "#2a1a0a", seed: 503 }));
const irmao = addCh(makeChar({ skin: "#d9a074", hair: "spiky", hairColor: "#3a2414", shirtColor: "#27ae60", pants: "#2c2c35", shoes: "#fff", seed: 504 }));
const poli = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#8d8d8d", shirtColor: "#1f2a44", sleeves: "long", pants: "#1f2a44", shoes: "#111", seed: 505,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2, 70); g.lineTo(w / 2 + 40, 0); g.fill(); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 10, 20, 20, 120); } }));
const vend = addCh(makeChar({ skin: "#b9855a", hair: "slick", hairColor: "#1b1b1b", shirtColor: "#f1c40f", sleeves: "short", pants: "#34495e", shoes: "#111", seed: 506 }));
const pedestre = addCh(makeChar({ skin: "#f0c49a", hair: "short", hairColor: "#7a4a2a", shirtColor: "#8e44ad", pants: "#2c3e50", shoes: "#5a3a1a", seed: 507 }));
// ---------- props ----------
const MATCH = prop(new THREE.Group());
{ const b = rbm(1.4, 0.35, 0.9, sm("#e74c3c"), 0.02); b.position.y = 0.17; MATCH.add(b); const ins = rbm(1.3, 0.05, 0.8, sm("#f6e1b5"), 0.01); ins.position.y = 0.33; MATCH.add(ins);
  const lab = mesh(new THREE.PlaneGeometry(1.2, 0.3), sm("#fff", { map: signT("FÓSFOROS", "#ffd23f", "#c0392b") }), false); lab.position.set(0, 0.18, 0.46); MATCH.add(lab); }
const SKATE = prop(new THREE.Group());
{ const d = rbm(1.4, 0.08, 0.45, sm("#e67e22"), 0.03); d.position.y = 0.16; SKATE.add(d); for (const x of [-0.45, 0.45]) for (const z of [-0.16, 0.16]) { const w = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 12), sm("#f1f1f1")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.08, z); SKATE.add(w); } }
const TENIS = prop(new THREE.Group());
{ const so = rbm(1.9, 0.18, 0.75, sm("#ffffff"), 0.06); so.position.y = 0.09; TENIS.add(so); const up = rbm(1.3, 0.55, 0.7, sm("#e74c3c"), 0.2); up.position.set(-0.25, 0.45, 0); TENIS.add(up);
  const toe = rbm(0.7, 0.35, 0.7, sm("#e74c3c"), 0.15); toe.position.set(0.55, 0.32, 0); TENIS.add(toe); const lc = rbm(0.5, 0.05, 0.5, sm("#fff"), 0.02); lc.position.set(0.15, 0.55, 0); lc.rotation.z = -0.3; TENIS.add(lc); }
const GATO = prop(new THREE.Group());
{ const fur = sm("#f39c3c", { roughness: 0.9 }); const body = rbm(2.6, 1.3, 1.2, fur, 0.4); body.position.y = 1.2; GATO.add(body); const hd = rbm(1.3, 1.1, 1.1, fur, 0.35); hd.position.set(1.6, 2.0, 0); GATO.add(hd);
  for (const z of [-0.35, 0.35]) { const e = mesh(new THREE.ConeGeometry(0.25, 0.5, 4), fur); e.position.set(1.6, 2.75, z); GATO.add(e); const ey = mesh(new THREE.SphereGeometry(0.13, 10, 8), sm("#1b1b1b")); ey.position.set(2.26, 2.15, z * 0.7); GATO.add(ey); }
  for (const x of [-0.9, 0.9]) for (const z of [-0.4, 0.4]) { const l = rbm(0.35, 0.7, 0.35, fur, 0.1); l.position.set(x, 0.35, z); GATO.add(l); }
  const tl = mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), fur); tl.position.set(-1.6, 2.0, 0); tl.rotation.z = 0.6; GATO.add(tl); }
const VASO = prop(new THREE.Group());
{ const m = sm("#2e86de", { roughness: 0.3 }); for (let i = 0; i < 4; i++) { const p = mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.5, 8, 1, true, i * 1.5, 1.2), m); p.position.set(Math.cos(i * 1.7) * 0.6, 0.15, Math.sin(i * 1.7) * 0.5); p.rotation.set(1.2, i, 0.4); VASO.add(p); } }
const GARRAFA = prop(new THREE.Group());
{ const g_ = mesh(new THREE.CylinderGeometry(0.28, 0.3, 1.1, 16), sm("#2ecc71", { transparent: true, opacity: 0.75, roughness: 0.1 })); g_.position.y = 0.55; GARRAFA.add(g_); const n = mesh(new THREE.CylinderGeometry(0.1, 0.24, 0.4, 16), sm("#2ecc71", { transparent: true, opacity: 0.75 })); n.position.y = 1.3; GARRAFA.add(n);
  const cp = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), sm("#c0392b")); cp.position.y = 1.55; GARRAFA.add(cp); }
const FRANGO = Array.from({ length: 2 }, () => { const G = prop(new THREE.Group()); const m = mesh(new THREE.SphereGeometry(0.32, 14, 10), sm("#c8792e", { roughness: 0.6 })); m.scale.set(1.5, 0.9, 1); G.add(m); const bn = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), sm("#fff8e7")); bn.rotation.z = Math.PI / 2; bn.position.x = 0.6; G.add(bn); return G; });
const PRATOS = Array.from({ length: 2 }, () => prop(mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.08, 24), sm("#ffffff"))));
const PANELA = prop(new THREE.Group());
{ const p = mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.5, 20), sm("#7f8c8d", { metalness: 0.7, roughness: 0.3 })); p.position.y = 0.25; PANELA.add(p); const h = rbm(0.8, 0.06, 0.12, sm("#2c2c2c"), 0.02); h.position.set(0.9, 0.45, 0); PANELA.add(h); }
const RULER = prop(mesh(new THREE.PlaneGeometry(0.5, 4.8), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { g.fillStyle = "#ffd23f"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a2a10"; for (let i = 0; i < 48; i++) g.fillRect(0, i * 10.6, i % 5 ? 18 : 34, 2); }) }), false));
const LIE = { eyes: "squint", mouth: "smirk", brows: "angry" };
const SCARED = { eyes: "wide", mouth: "open", brows: "sad" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const TT = () => REF.tableTop;
function tableStand(ch, x, z, ry, s = MS) { put(ch, "house", x, TT(), z, ry, s); }
function setPlate(i, x, z) { const p = PRATOS[i]; p.visible = true; p.position.set(X.house + x, TT() + 0.05, z); }
function setFrango(i, x, z, ry = 0, s = 1) { const f = FRANGO[i]; f.visible = true; f.scale.setScalar(s); f.position.set(X.house + x, TT() + 0.3, z); f.rotation.set(0, ry, 0); }

// ===== P1 — the rule =====
S(0, "town", "day", 44, C("town", [1.6, 4.0, 14.5], [0, 2.8, 0], [1.4, 3.8, 13.5], [0, 2.8, 0]), (lt) => {
  const k = clamp((lt - c("menor") + 0.2) / 0.5, 0, 1); put(vend, "town", 0, 0, 0, 0.2, lerp(0.85, 0.78, k)); idle(vend, lt); talk(vend, lt, LIE); vend.arms[1].rotation.set(-1.6, 0, -0.2);
  return [B(vend, "Juro! 🤞", 0.3, { size: 44, life: c("menor") - 0.4 }), BP(V(0, 5.4, 0), "1 mentira = -1 cm 📏", c("menor") - 0.1, { kind: "gold", size: 42 })];
});
S(c("uma") - 0.1, "town", "day", 42, C("town", [1.4, 3.8, 13.0], [0, 2.6, 0], [1.2, 3.4, 12.0], [0, 2.2, 0]), (lt) => {
  const t0 = c("uma") - 0.1, t1 = c("mentirona") - t0; const s = lt < t1 ? lerp(KS, KS - 0.04, clamp((lt - 0.4) / 0.4, 0, 1)) : lerp(KS - 0.04, 0.4, clamp((lt - t1 - 0.2) / 0.6, 0, 1));
  put(irmao, "town", 0, 0, 0, 0.1, s); idle(irmao, lt); talk(irmao, lt, LIE);
  return [B(irmao, "mentirinha: -1 cm", 0.4, { size: 36, life: t1 - 0.4 }), B(irmao, "MENTIRONA: -10 cm 😱", t1 + 0.1, { kind: "red", size: 38 })];
});
S(c("os") - 0.1, "office", "day", 40, LZ(() => C("office", [1.2, REF.deskTop + 1.6, -1.6], [0, REF.deskTop + 0.4, -4.2], [0.9, REF.deskTop + 1.3, -2.2], [0, REF.deskTop + 0.4, -4.2])), (lt) => {
  MATCH.visible = true; MATCH.position.set(X.office, REF.deskTop + 0.01, -4.2); put(poli, "office", 0, REF.deskTop + 0.34, -4.2, 0.2, 0.09); idle(poli, lt); talk(poli, lt, { eyes: "open", mouth: "grin" }); wave(poli, lt);
  return [BP(BX("office", 0, REF.deskTop + 1.0, -4.2), "Político 🗳️", 0.4, { kind: "green", size: 38 })];
});
S(c("e") - 0.1, "town", "day", 44, C("town", [2.6, 1.2, 4.6], [0.6, 0.6, 0], [2.3, 1.1, 4.0], [0.2, 0.5, 0]), (lt) => {
  const x = 1.6 - lt * 0.5; SKATE.visible = true; SKATE.position.set(x, 0, 0); SKATE.rotation.y = 0; put(vend, "town", x, 0.2, 0, -Math.PI / 2, 0.16); idle(vend, lt); vend.face({ eyes: "wide", mouth: "o" });
  const px = -4.0 + lt * 0.6; put(pedestre, "town", px, 0, -3.5, Math.PI / 2, 1); walk(pedestre, lt, 0.7);
  return [BP(V(x, 1.5, 0), "Vendedor de carro 🚗", 0.3, { size: 34 })];
});
// ===== P2 — Lara =====
S(c("eu") - 0.1, "house", "day", 40, F(lara, { d: 3.4, d1: 2.9, yaw: 0.3, dy: 0.2, ly: -0.3 }), (lt) => {
  put(lara, "house", -1, 0, 6, 0.3, KS); idle(lara, lt); lara.face(LIE);
  return [B(lara, "Lara, 11 anos", 0.4, { kind: "green", size: 40 })];
});
const LIESHOT = (t0, s0, s1, txt, dropTxt, ex) => S(t0, "house", "day", 60, C("house", [-0.4, 4.4, 11.4], [-0.4, 2.6, 5.0], [-0.5, 4.2, 10.8], [-0.4, 2.4, 5.0]), (lt) => {
  const s = lerp(s0, s1, clamp((lt - 0.7) / 0.4, 0, 1)); put(lara, "house", -1, 0, 6, 0.4, s); idle(lara, lt); talk(lara, lt, LIE);
  put(pai, "house", 2.2, 0, 5.4, -1.2); idle(pai, lt); pai.face({ eyes: "squint", mouth: "flat", brows: "angry" }); crossArms(pai);
  if (ex) ex(lt);
  return [B(lara, txt, 0.1, { size: 36, life: 1.4 }), BP(V(X.house - 1, 1.0, 7), dropTxt, 0.8, { kind: "red", size: 40 })];
});
LIESHOT(c("eu", 3) - 0.1, KS, KS - 0.03, "Eu fiz a lição ✅", "-1 cm");
LIESHOT(c("nao") - 0.1, KS - 0.03, KS - 0.06, "Não fui eu! 🏺", "-1 cm", () => { VASO.visible = true; VASO.position.set(X.house - 0.2, 0.1, 7.0); });
LIESHOT(c("eu", 5) - 0.1, KS - 0.06, KS - 0.16, "Escovei os dentes 🦷", "-3 cm");
S(c("em") - 0.1, "town", "day", 40, C("town", [1.6, 0.9, 3.6], [0, 0.45, 0], [1.3, 0.8, 3.0], [0, 0.45, 0]), (lt) => {
  TENIS.visible = true; TENIS.position.set(0.9, 0, -0.2); TENIS.rotation.y = 0.3; put(lara, "town", -0.5, 0, 0, 0.3, 0.14); idle(lara, lt); lara.face(SAD);
  return [BP(V(0.2, 1.6, 0), "do tamanho de um tênis 👟", c("tenis") - c("em") - 0.3, { size: 36 })];
});
S(c("o", 3) - 0.1, "town", "day", 40, C("town", [0.6, 1.4, 5.8], [-0.8, 1.1, 0], [0.5, 1.3, 5.2], [-0.8, 1.1, 0]), (lt) => {
  const gx = lerp(-3.4, -2.6, clamp(lt / 1.2, 0, 1)); GATO.visible = true; GATO.position.set(gx, 0, -0.8); GATO.rotation.y = 0;
  put(lara, "town", 0.0, 0, 1.2, 0, 0.14); idle(lara, lt); lara.face(SCARED); lara.arms[0].rotation.set(-2.6, 0, 0.4); lara.arms[1].rotation.set(-2.6, 0, -0.4);
  return [BP(V(gx + 1.8, 3.3, -0.2), "🐭?", 0.5, { size: 46 }), B(lara, "NÃO SOU RATO! 😱", c("rato") - c("o", 3) + 0.1, { kind: "red", size: 32 })];
});
S(c("pra", 2) - 0.1, "house", "day", 40, LZ(() => C("house", [0.2, 1.0, 9.0], [-1, 0.5, 6], [0.0, 0.9, 8.4], [-1, 0.5, 6])), (lt) => {
  put(lara, "house", -1, 0, 6, 0.5, 0.14); idle(lara, lt); lara.face({ eyes: "open", mouth: "flat", brows: "sad" }); lara.arms[1].rotation.set(-2.4, 0, -0.6);
  return [BP(V(X.house - 1, 1.5, 6), "falar a verdade 💬", c("verdade") - c("pra", 2), { kind: "gold", size: 36 })];
});
S(c("entao") - 0.1, "house", "day", 60, C("house", [-0.4, 4.4, 11.4], [-0.6, 2.2, 5.0], [-0.4, 4.4, 11.4], [-0.6, 2.4, 5.0]), (lt) => {
  const t0 = c("entao") - 0.1, ta = c("que", 3) - t0, tb = c("que", 5) - t0, tc = c("que", 6) - t0;
  const st = (t, a, b) => lerp(a, b, clamp((lt - t - 0.5) / 0.4, 0, 1)); const s = lt < tb ? st(ta, 0.14, 0.32) : lt < tc ? st(tb, 0.32, 0.52) : st(tc, 0.52, KS);
  put(lara, "house", -1, 0, 6, 0.4, s); idle(lara, lt); talk(lara, lt, { eyes: "open", mouth: "smile", brows: "sad" });
  put(pai, "house", 2.2, 0, 5.4, -1.2); idle(pai, lt); pai.face({ eyes: "wide", mouth: "o" });
  return [B(lara, "Fui eu que quebrei o vaso 🏺", ta, { size: 30, life: tb - ta }), B(lara, "Eu colei na prova 📝", tb, { size: 30, life: tc - tb }), B(lara, "O chiclete era meu 🍬", tc, { size: 30, life: 1.6 }),
    BP(V(X.house - 1, 0.6, 7), "+ cm ⬆️", ta + 0.4, { kind: "green", size: 40 })];
});
S(c("o", 6) - 0.1, "house", "day", 40, C("house", [-2.2, 4.6, 7.8], [2.2, 4.0, 5.4], [-1.8, 4.6, 7.4], [2.2, 4.0, 5.4]), (lt) => {
  put(pai, "house", 2.2, 0, 5.4, -1.2); idle(pai, lt); talk(pai, lt, ANGRY); crossArms(pai);
  return [B(pai, "LARA!! 😠", 0.2, { kind: "red", size: 46 })];
});
S(c("a", 5) - 0.1, "house", "day", 38, LZ(() => C("house", [-1.6, TT() + 2.0, 3.6], [-0.4, TT() + 0.9, 0.3], [-1.4, TT() + 1.8, 3.2], [-0.4, TT() + 0.9, 0.3])), (lt) => {
  tableStand(mae, -0.4, 0.3, 0.5); laugh(mae, lt); mae.hips.position.y = 2;
  return [B(mae, "😂", 0.2, { size: 44 })];
});
// ===== P3 — mom is tiny =====
S(c("foi") - 0.1, "house", "day", 40, F(lara, { d: 3.2, d1: 2.7, yaw: -0.3, dy: 0.2, ly: -0.3 }), (lt) => {
  put(lara, "house", -1, 0, 6, 0.6, KS); idle(lara, lt); lara.face({ eyes: "squint", mouth: "flat", brows: "sad" }); lara.neck.rotation.x = 0.3;
  return [B(lara, "🤔", 0.4, { size: 48 })];
});
S(c("a", 6) - 0.1, "house", "day", 38, LZ(() => C("house", [0.6, TT() + 1.6, 3.4], [-0.3, TT() + 0.9, 0.2], [0.5, TT() + 1.5, 3.0], [-0.3, TT() + 0.9, 0.2])), (lt) => {
  tableStand(mae, -0.6, 0.2, 0.3); idle(mae, lt); mae.face(SMILE); GARRAFA.visible = true; GARRAFA.position.set(X.house + 0.3, TT(), 0.1);
  const t0 = c("a", 6) - 0.1;
  return [B(mae, "pequenininha", 0.3, { kind: "green", size: 34, life: c("do", 3) - t0 - 0.3 }), BP(BX("house", 0.3, TT() + 2.4, 0.1), "do tamanho de uma garrafa 🍾", c("garrafa") - t0 - 0.4, { size: 32 })];
});
S(c("ela") - 0.1, "house", "day", 40, LZ(() => C("house", [1.8, TT() + 2.2, 3.6], [0.4, TT() + 0.8, 0], [1.6, TT() + 2.0, 3.2], [0.4, TT() + 0.8, 0])), (lt) => {
  tableStand(mae, 0, 0, 0.6); idle(mae, lt); mae.face(SMILE); PANELA.visible = true; PANELA.position.set(X.house + 0.9, TT(), 0.3); mae.arms[1].rotation.set(-1.4 + Math.sin(lt * 6) * 0.3, 0, -0.3);
  return [B(mae, "🍳", 0.4, { size: 44 })];
});
S(c("eu", 14) - 0.1, "house", "day", 40, F(lara, { d: 3.2, d1: 2.8, yaw: 0.4, dy: 0.3, ly: -0.3 }), (lt) => {
  put(lara, "house", -1, 0, 6, 0.6, KS); idle(lara, lt); lara.face(SMILE);
  return [B(lara, "Ela nasceu assim... né? 🤷‍♀️", 0.5, { size: 32 })];
});
// dinner: lara on chairLily (z 3.7, facing -z), mom tiny on table near her plate
const DINCAM = (d = 0) => LZ(() => C("house", [1.8, TT() + 3.0 + d, -4.6], [0, TT() + 0.8, 1.8], [1.6, TT() + 2.8 + d, -4.0], [0, TT() + 0.8, 1.8]));
S(c("ate") - 0.1, "house", "night", 42, DINCAM(), (lt) => {
  const t0 = c("ate") - 0.1, tp = c("colocou") - t0; sitOn(lara, REF.chairLily, Math.PI, KS); idle(lara, lt); lara.face(SMILE); setPlate(0, -0.3, 2.2);
  tableStand(mae, 0.9, 1.0, 2.6); idle(mae, lt); const k = clamp((lt - tp) / 1.0, 0, 1); mae.arms[0].rotation.set(-1.3, 0, 0.2); mae.arms[1].rotation.set(-1.3, 0, -0.2);
  setFrango(0, lerp(0.6, -0.3, k), lerp(1.0, 2.2, k), 0.4, 0.8); mae.face(SMILE);
  const tc = c("come") - t0, tf = c("eu", 15) - t0;
  return [B(mae, "Come, filha.", tc, { size: 34, life: tf - tc }), B(mae, "Eu não tô com fome. 🙂", tf, { size: 32 })];
});
S(c("e", 4) - 0.1, "house", "night", 36, LZ(() => C("house", [2.0, TT() + 1.5, 3.0], [0.9, TT() + 0.8, 1.0], [1.9, TT() + 1.4, 2.7], [0.9, TT() + 0.75, 1.0])), (lt) => {
  const s = lerp(MS, MS - 0.03, clamp((lt - 0.2) / 0.4, 0, 1)); put(mae, "house", 0.9, TT(), 1.0, 0.5, s); idle(mae, lt); mae.face({ eyes: "open", mouth: "smile", brows: "sad" }); setPlate(1, 0.4, 0.4);
  return [BP(BX("house", 0.9, TT() + 0.2, 1.4), "-1 cm", 0.3, { kind: "red", size: 40 })];
});
S(c("toda") - 0.1, "house", "night", 42, LZ(() => C("house", [2.6, TT() + 2.6, 4.2], [0.6, TT() + 0.6, 0.6], [2.3, TT() + 2.3, 3.8], [0.6, TT() + 0.6, 0.6])), (lt) => {
  tableStand(mae, 0.6, 0.6, 0.4, MS - 0.03); idle(mae, lt, 0.4); mae.face({ eyes: "sad", mouth: "smile", brows: "sad" }); setPlate(1, 1.4, 0.4); mae.neck.rotation.x = 0.3;
  const t0 = c("toda") - 0.1;
  return [BP(BX("house", 0.6, TT() + 1.9, 0.6), "toda noite 🌙", 0.2, { size: 34, life: c("durante") - t0 - 0.2 }), BP(BX("house", 0.6, TT() + 1.9, 0.6), "11 anos 📅", c("durante") - t0, { kind: "gold", size: 40 })];
});
S(c("ela", 4) - 0.1, "house", "night", 38, F(lara, { d: 3.0, d1: 2.6, yaw: 0.3, dy: 0.2, ly: -0.3 }), (lt) => {
  sitOn(lara, REF.chairLily, Math.PI, KS); idle(lara, lt); lara.face(TEARS); setPlate(0, -0.3, 2.2); setFrango(0, -0.3, 2.2, 0.4, 0.8);
  const t0 = c("ela", 4) - 0.1;
  return [B(lara, "Ela mentia por mim 💔", c("mentia", 3) - t0, { size: 34 })];
});
S(c("naquela") - 0.1, "house", "night", 40, DINCAM(), (lt) => {
  const t0 = c("naquela") - 0.1, td = c("dividi") - t0 + 0.3; sitOn(lara, REF.chairLily, Math.PI, KS); idle(lara, lt); lara.face(SMILE); setPlate(0, -0.3, 2.2); setPlate(1, 0.9, 0.6);
  const k = clamp((lt - td) / 0.8, 0, 1); setFrango(0, -0.3, 2.2, 0.4, 0.6); setFrango(1, lerp(-0.3, 0.9, k), lerp(2.2, 0.6, k), 0.4, 0.6); lara.arms[1].rotation.set(-1.4, 0, -0.1);
  tableStand(mae, 1.6, 0.8, 2.6, MS - 0.03); idle(mae, lt); mae.face({ eyes: "wide", mouth: "o" });
  const tm = c("mae", 3) - t0, tv = c("e", 6) - t0;
  return [B(lara, "Mãe, hoje a gente janta junto.", tm, { size: 30, life: tv - tm }), B(lara, "E isso é verdade. 💛", tv, { kind: "gold", size: 34 })];
});
S(c("ela", 6) - 0.1, "house", "night", 38, LZ(() => C("house", [2.4, TT() + 1.6, 2.8], [1.2, TT() + 0.8, 0.7], [2.2, TT() + 1.5, 2.5], [1.2, TT() + 0.85, 0.7])), (lt) => {
  const s = lerp(MS - 0.03, MS + 0.01, clamp((lt - c("cresceu") + c("ela", 6)) / 0.6, 0, 1)); put(mae, "house", 1.2, TT(), 0.7, 0.5, s); idle(mae, lt); mae.face({ eyes: "happy", mouth: "grin", tears: 0.5 });
  setPlate(1, 0.9, 0.2); setFrango(1, 0.9, 0.2, 0.4, 0.6); mae.arms[1].rotation.set(-1.6 + Math.sin(lt * 8) * 0.2, 0, -0.2);
  return [BP(BX("house", 1.2, TT() + 0.2, 1.1), "+1 cm 💛", c("cresceu") - c("ela", 6) + 0.1, { kind: "green", size: 40 })];
});
S(c("hoje", 2) - 0.1, "house", "night", 42, DINCAM(0.4), (lt) => {
  sitOn(lara, REF.chairLily, Math.PI, KS); laugh(lara, lt); lara.hips.position.y = 2; lara.root.updateMatrixWorld(true); setPlate(0, 0.2, 1.8); setFrango(0, 0.0, 1.8, 0.4, 0.6); setFrango(1, 0.5, 1.6, 2.4, 0.6);
  tableStand(mae, 0.9, 1.3, 2.8, MS + 0.04); laugh(mae, lt, 1); mae.hips.position.y = 2;
  return [BP(BX("house", 0.4, TT() + 2.6, 1.6), "+1 cm por dia 📏💛", c("cresce") - c("hoje", 2), { kind: "gold", size: 36 })];
});
S(c("e", 11) - 0.1, "town", "morning", 42, C("town", [1.6, 4.0, 12.0], [0, 2.6, 2.0], [2.2, 4.4, 13.0], [0, 2.8, 2.0]), (lt) => {
  put(lara, "town", 0, 0, 2.2, 0, KS); idle(lara, lt); lara.face(JOY); put(mae, "town", 1.4, 0, 2.6, -0.2, 0.45); idle(mae, lt); wave(mae, lt); mae.face(JOY);
  RULER.visible = true; RULER.position.set(-2.0, 2.4, 2.2);
  const t0 = c("e", 11) - 0.1;
  return [BP(V(0, 6.6, 2), "Quantos cm você teria? 📏", 0.3, { size: 36, life: c("se", 1) - t0 - 0.3 }), BP(V(0, 1.6, 3), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
