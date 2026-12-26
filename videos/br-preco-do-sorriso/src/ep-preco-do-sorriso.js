// ===== O PREÇO DO SORRISO — every smile costs 1 real =====
const KEEP_CASE = new Set(["bia"]);
window.KIDNAME = "BIA";
// ---------- characters ----------
const bia = addCh(makeChar({ skin: "#8a5a3a", hair: "pigtails", hairColor: "#1a0f08", bow: "#ff4f9a", lashes: true, shirtColor: "#ffd23f", sleeves: "short", pants: "#3a78c0", shoes: "#ffffff", seed: 101,
  shirt: (g, w, h) => { g.strokeStyle = "#1a1a1a"; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, 120, 46, 0, 7); g.stroke(); g.fillStyle = "#1a1a1a"; g.fillRect(w / 2 - 22, 100, 9, 14); g.fillRect(w / 2 + 13, 100, 9, 14); g.beginPath(); g.arc(w / 2, 126, 26, 0.3, 2.84); g.stroke(); } }));
const vo = addCh(makeChar({ skin: "#9a6a48", hair: "bun", hairColor: "#ececec", glasses: true, lashes: true, shirtColor: "#b388eb", sleeves: "long", pants: "#5a4a6a", shoes: "#5a3a2a", seed: 102,
  shirt: (g, w, h) => { g.fillStyle = "#ffffff"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i * 71) % w, (i * 47) % h, 8, 0, 7); g.fill(); } } }));
const rico = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#c9a227", shirtColor: "#2b2b33", sleeves: "long", pants: "#2b2b33", shoes: "#111", seed: 103,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.strokeStyle = "#f5c242"; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, 30, 70, 0.4, 2.74); g.stroke(); } }));
const pobre = addCh(makeChar({ skin: "#c48a5e", hair: "short", hairColor: "#2b1a12", shirtColor: "#8d8d8d", pants: "#4a4a55", shoes: "#3a2a1a", seed: 104 }));
const tio = addCh(makeChar({ skin: "#d9a074", hair: "short", hairColor: "#111", glasses: true, shirtColor: "#e67e22", pants: "#2c2c35", shoes: "#3a2a1a", seed: 105 }));
const pai = addCh(makeChar({ skin: "#b9855a", hair: "short", hairColor: "#1b1b1b", shirtColor: "#2e86de", pants: "#34344f", shoes: "#3a2a1a", seed: 106 }));
const mae = addCh(makeChar({ skin: "#c9916a", hair: "long", hairColor: "#4a2a14", lashes: true, shirtColor: "#e84393", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 107 }));
const filho = addCh(makeChar({ skin: "#b9855a", hair: "spiky", hairColor: "#1b1b1b", shirtColor: "#2ecc71", pants: "#2c2c35", shoes: "#fff", seed: 108 }));
const ria = addCh(makeChar({ skin: "#f0c49a", hair: "curly", hairColor: "#7a4a2a", shirtColor: "#16a085", pants: "#2c3e50", shoes: "#111", seed: 109 }));
const padeiro = addCh(makeChar({ skin: "#d9a074", hair: "short", hairColor: "#2b1a12", shirtColor: "#ffffff", sleeves: "short", pants: "#2c2c35", shoes: "#3a2a1a", seed: 110 }));
const POLI = (g, w, h) => { g.fillStyle = "#fff"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("POLÍCIA", w / 2, 120); };
const cop = addCh(makeChar({ skin: "#a8754e", hair: "short", hairColor: "#111", shirtColor: "#1f3f9a", pants: "#1a1a2a", shoes: "#111", seed: 111, shirt: POLI }));
const CRC = [["#e74c3c", "#f3cfae", "short", "#3b2414"], ["#27ae60", "#8a5a3a", "curly", "#111"], ["#f39c12", "#efc39b", "long", "#e0b040"], ["#3498db", "#c48a5e", "spiky", "#1b1b1b"], ["#9b59b6", "#6f4a32", "bun", "#111"], ["#ff6f91", "#f0c49a", "pigtails", "#7a4a2a"]];
const kids = CRC.map(([sc, sk, hr, hc], i) => addCh(makeChar({ skin: sk, hair: hr, hairColor: hc, lashes: hr === "long" || hr === "bun" || hr === "pigtails", shirtColor: sc, pants: ["#2c2c35", "#2f4f9a", "#3a3a4a"][i % 3], shoes: "#fff", seed: 120 + i })));
{ const H = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.7, 20), sm("#ffffff")); b.position.y = 0.35; H.add(b); const t = mesh(new THREE.SphereGeometry(0.72, 20, 14), sm("#ffffff")); t.position.y = 0.85; t.scale.y = 0.6; H.add(t); H.position.y = 1.45; addExtra(padeiro, "hat", H); }
// ---------- coins & bills ----------
const COINS = Array.from({ length: 10 }, () => prop(mesh(coinGeo, coinMat)));
function pocket(ch, side = 1) { ch.root.updateMatrixWorld(true); const v = new THREE.Vector3(); ch.hips.getWorldPosition(v); const a = ch.root.rotation.y; return v.add(V(Math.cos(a) * side * 0.75 * ch.scale + Math.sin(a) * 0.35 * ch.scale, -0.3 * ch.scale, -Math.sin(a) * side * 0.75 * ch.scale + Math.cos(a) * 0.35 * ch.scale)); }
// coin k jumps out of ch's pocket at local time t0 and flies up/out for 1.4 s
function coinPop(k, ch, lt, t0, side = 1, k2 = 1) { const u = lt - t0; if (u < 0 || u > 1.4) return null; const p = pocket(ch, side); const m = COINS[k]; m.visible = true; m.scale.setScalar(1.6 * ch.scale * k2); const a = ch.root.rotation.y; p.add(V((Math.cos(a) * side * 0.9 + Math.sin(a) * 0.6) * u, (u * 4.2 - u * u * 3.0) * ch.scale, (-Math.sin(a) * side * 0.9 + Math.cos(a) * 0.6) * u)); m.position.copy(p); m.rotation.set(u * 14, 0, u * 6); return p; }
const BILL_T = cvTex(160, 80, (g, w, h) => { g.fillStyle = "#e8a33a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9a5a10"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#6a3a08"; g.font = "bold 36px sans-serif"; g.textAlign = "center"; g.fillText("R$ 20", w / 2, 54); });
const BILLS = Array.from({ length: 10 }, () => prop(mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ map: BILL_T, side: THREE.DoubleSide }), false)));
function billBurst(ch, t) { const p0 = pocket(ch, 1); BILLS.forEach((m, i) => { const k = (t * 0.7 + i / BILLS.length) % 1; m.visible = true; m.position.copy(p0).add(V(Math.sin(i * 2.3) * 2.2 * k, k * 3.4 - k * k * 1.2, Math.cos(i * 1.7) * 1.2 * k + 0.6 * k)); m.rotation.set(t * 4 + i, t * 3 + i, i); }); }
// ---------- props ----------
const BOLO = prop(new THREE.Group());
{ const b = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 28), sm("#ff9fb8")); b.position.y = 0.35; BOLO.add(b); const t = mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 28), sm("#ffffff")); t.position.y = 0.72; BOLO.add(t);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; const cd = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), sm(["#4fc3f7", "#ffd23f", "#81c784"][i % 3])); cd.position.set(Math.cos(a) * 0.55, 0.98, Math.sin(a) * 0.55); BOLO.add(cd); const fl = mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffb000", toneMapped: false })); fl.position.set(Math.cos(a) * 0.55, 1.22, Math.sin(a) * 0.55); BOLO.add(fl); } }
const YHOUSE = prop(new THREE.Group());
{ const wall = rbm(9, 5.6, 6, sm("#f6c945", { roughness: 0.8 }), 0.1); wall.position.y = 2.8; YHOUSE.add(wall);
  const roof = mesh(new THREE.ConeGeometry(6.8, 3.2, 4), sm("#c0392b", { roughness: 0.7 })); roof.rotation.y = Math.PI / 4; roof.position.y = 7.2; roof.scale.set(1, 1, 0.68); YHOUSE.add(roof);
  const door = rbm(1.6, 3.0, 0.2, sm("#7a4a2a"), 0.05); door.position.set(0, 1.5, 3.02); YHOUSE.add(door);
  for (const x of [-2.9, 2.9]) { const w = rbm(1.8, 1.6, 0.2, sm("#bfe6ff", { roughness: 0.2 }), 0.05); w.position.set(x, 3.4, 3.02); YHOUSE.add(w); const f = rbm(2.1, 0.2, 0.3, sm("#ffffff"), 0.04); f.position.set(x, 2.5, 3.1); YHOUSE.add(f); } }
const MANGO = prop(new THREE.Group());
{ const tr = mesh(new THREE.CylinderGeometry(0.4, 0.55, 4.6, 10), sm("#7a5230")); tr.position.y = 2.3; MANGO.add(tr); const cn = mesh(new THREE.IcosahedronGeometry(3.2, 1), sm("#3f9a3f", { flatShading: true })); cn.position.y = 6.2; MANGO.add(cn);
  for (let i = 0; i < 9; i++) { const m = mesh(new THREE.SphereGeometry(0.28, 10, 8), sm(i % 2 ? "#ffb300" : "#ff7a1a")); const a = i * 0.7; m.position.set(Math.cos(a) * 2.6, 4.6 + (i % 3) * 0.7, Math.sin(a) * 2.6); m.scale.y = 1.3; MANGO.add(m); } }
const SOLD = prop(new THREE.Group());
{ const p = mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.0, 8), sm("#6b4a2a")); p.position.y = 1.5; SOLD.add(p); const b = mesh(new THREE.PlaneGeometry(2.6, 1.1), sm("#fff", { map: signT("VENDIDA", "#ffffff", "#c0392b"), side: THREE.DoubleSide }), false); b.position.y = 2.9; SOLD.add(b); }
const STAND = prop(new THREE.Group());
{ const c_ = rbm(4.4, 2.2, 1.6, sm("#ffd23f"), 0.1); c_.position.y = 1.1; STAND.add(c_); const sg = mesh(new THREE.PlaneGeometry(4.0, 0.9), sm("#fff", { map: signT("LIMONADA R$1", "#ffffff", "#16a34a") }), false); sg.position.set(0, 1.3, 0.81); STAND.add(sg);
  for (let i = 0; i < 4; i++) { const cup = mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.5, 14), sm("#d4f06a", { transparent: true, opacity: 0.85 })); cup.position.set(-1.2 + i * 0.8, 2.45, 0.2); STAND.add(cup); } }
const JARM = new THREE.MeshStandardMaterial({ color: "#dff3ff", transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 });
const JAR = prop(new THREE.Group());
{ const g = mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.9, 28, 1, true), JARM, false); g.position.y = 0.95; JAR.add(g); const lid = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 28), sm("#e53935")); lid.position.y = 2.0; JAR.add(lid);
  const lb = mesh(new THREE.PlaneGeometry(1.2, 0.6), sm("#fff", { map: signT("VÓ ❤", "#fff7cc", "#c0392b") }), false); lb.position.set(0, 1.1, 0.92); JAR.add(lb);
  JAR.userData.coins = []; for (let i = 0; i < 40; i++) { const m = mesh(coinGeo, coinMat); m.scale.setScalar(1.3); m.position.set(Math.sin(i * 2.4) * 0.5, 0.08 + i * 0.035, Math.cos(i * 2.4) * 0.5); m.rotation.set(Math.sin(i) * 0.4, 0, Math.cos(i) * 0.4); JAR.add(m); JAR.userData.coins.push(m); } }
function jarFill(n) { JAR.userData.coins.forEach((m, i) => (m.visible = i < n)); }
const KEY = prop(new THREE.Group());
{ const gm = sm("#f5c242", { metalness: 0.85, roughness: 0.25 }); const r = mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), gm); KEY.add(r); const s = mesh(new THREE.BoxGeometry(0.08, 0.6, 0.06), gm); s.position.y = -0.45; KEY.add(s); }
// pages (receipt)
const REC1 = pageTex([["BANCO DOS SORRISOS", 34, "#c0392b"], ["Recibo", 30], ["Sorrisos da Bia", 38], ["PAGOS ATÉ: 100 anos", 34, "#16a34a"]], { bg: "#fffbe6" });
const REC2 = pageTex([["BANCO DOS SORRISOS", 34, "#c0392b"], ["Sorrisos da Bia", 38], ["PAGOS ATÉ: 100 anos", 34, "#16a34a"], ["Data: 12/03/2015", 36, "#1d2a5a"], ["Pago com: 1 casa", 34, "#c0392b"]], { bg: "#fffbe6" });
// helpers
const SMUG = { eyes: "happy", mouth: "smile" };
const SERIO = { eyes: "open", mouth: "flat" };
const SHOCK = { eyes: "wide", mouth: "o", brows: "sad" };
const SICK = { eyes: "closed", mouth: "flat", brows: "sad" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const STREET = (lt, z0 = -4) => { [kids[3], kids[4], kids[5]].forEach((w, i) => { const d = i % 2 ? 1 : -1; put(w, "town", -3.5 + i * 3.4, 0, z0 - 10 + d * ((lt * 1.2 + i * 4) % 16) - d * 8, d > 0 ? 0 : Math.PI, 1); walk(w, lt + i, 0.6); w.face(SERIO); }); };
const VOBED = (lt, face) => { sitBed(vo, 1, -4, -4.6); vo.face(face); };

// ===== P1 — the rule =====
S(0, "town", "day", 42, C("town", [2.8, 5.0, 14.0], [0, 4.0, 2], [2.2, 4.8, 12.2], [0, 4.0, 2]), (lt) => {
  STREET(lt, -2); put(ria, "town", 0, 0, 2, 0.15); idle(ria, lt); const ts = c("sorriso") - 0.1; ria.face(lt < ts ? SERIO : JOY);
  const p = coinPop(0, ria, lt, ts + 0.2);
  return [BP(V(0, 7.6, 2), "1 sorriso = R$ 1 🪙", c("real") - 0.3, { kind: "gold", size: 42 })];
});
S(c("a") - 0.1, "town", "day", 36, LZ(() => { return (u) => { const p = pocket(ria, 1); return { pos: p.clone().add(V(2.6, 1.0 + u * 0.3, 3.4)), look: p.clone().add(V(0, 0.9, 0)) }; }; }), (lt) => {
  put(ria, "town", 0, 0, 2, 0.15); idle(ria, lt, 0.3); ria.face(JOY); const t0 = c("a") - 0.1, tp = c("plim") - t0 - 0.35;
  coinPop(0, ria, lt, tp);
  return [BP(pocket(ria, 1).add(V(0.4, 1.8, 0)), "PLIM! 🪙", tp + 0.25, { kind: "gold", size: 50 })];
});
S(c("os") - 0.1, "town", "day", 40, F(rico, { d: 5.4, d1: 4.8, yaw: 0.3, dy: 0.6, ly: -0.4 }), (lt) => {
  STREET(lt, -2); put(rico, "town", 0, 0, 2, 0.1); idle(rico, lt); laugh(rico, lt);
  for (let k = 0; k < 6; k++) coinPop(k, rico, (lt * 1.0 + k / 6) % 1.4, 0, k % 2 ? 1 : -1);
  return [B(rico, "Hahaha! 💰", 0.15, { kind: "gold", size: 40 })];
});
S(c("os", 2) - 0.1, "town", "day", 38, F(pobre, { d: 4.0, d1: 3.5, yaw: -0.3, dy: 0.4, ly: 0 }), (lt) => {
  put(pobre, "town", 0, 0, 2, -0.1); idle(pobre, lt, 0.4); pobre.face({ eyes: "squint", mouth: "flat" }); pobre.arms[0].rotation.set(0.2, 0, 0.15); pobre.arms[1].rotation.set(0.2, 0, -0.15);
  return [B(pobre, "😐", 0.3, { size: 54 })];
});
S(c("nas") - 0.1, "town", "day", 46, C("town", [0, 5.0, 15.5], [0, 3.4, 2], [0, 4.8, 14.5], [0, 3.4, 2]), (lt) => {
  [[pai, -2.4, 1], [mae, -0.8, 1], [filho, 0.8, KS], [kids[5], 2.1, KS]].forEach(([p, x, sc], i) => { put(p, "town", x, 0, 2, 0, sc); p.face(SERIO); });
  const t0 = c("nas") - 0.1, tf = c("serio") - t0; if (lt > tf && lt < tf + 0.15) { const f = document.getElementById("flash"); if (f) f.style.opacity = 0.85; }
  return [BP(V(0, 7.0, 2), "📸 sorriam?", 0.3, { size: 40, life: tf - 0.3 }), BP(V(0, 7.0, 2), "😐😐😐😐", tf + 0.1, { size: 44 })];
});
RESETS.push(() => { const f = document.getElementById("flash"); if (f) f.style.opacity = 0; });
S(c("no") - 0.1, "house", "day", 44, C("house", [6.6, 7.8, 7.0], [1.8, 4.2, -0.6], [6.0, 7.4, 6.2], [1.8, 4.2, -0.6]), (lt) => {
  sitOn(tio, REF.chairSide, -Math.PI / 2); talk(tio, lt, { eyes: "happy", mouth: "grin" }); tio.arms[1].rotation.set(-1.6, 0, -0.4);
  sitOn(pai, REF.chairMom, 0); sitOn(mae, REF.chairLily, Math.PI); [pai, mae].forEach((p) => p.face(SERIO));
  BOLO.visible = true; BOLO.position.set(X.house, REF.tableTop + 0.02, 0);
  return [B(tio, "É pavê ou pacomê? 🤣", 0.2, { size: 36 }), BP(BX("house", -1.6, REF.tableTop + 3.4, 0), "...", 1.3, { size: 46 })];
});
S(c("uma") - 0.1, "town", "day", 40, F(ria, { d: 5.6, d1: 5.0, yaw: 0.35, dy: 0.6, ly: -0.6 }), (lt) => {
  put(ria, "town", 0, 0, 2, 0.1); idle(ria, lt); laugh(ria, lt); billBurst(ria, lt);
  return [BP(V(0, 7.4, 2), "HAHAHA 😂", 0.15, { size: 44, life: 0.8 }), B(ria, "-R$ 20 💸", c("vinte") - c("uma"), { kind: "red", size: 50 })];
});
// ===== P2 — Bia =====
S(c("eu") - 0.1, "town", "morning", 40, F(bia, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.4, ly: 0.4 }), (lt) => {
  STREET(lt, -2); put(bia, "town", 0, 0, 4, 0.2, KS); idle(bia, lt); bia.face(JOY); const t0 = c("eu") - 0.1;
  return [B(bia, "Bia, 11 anos", 0.4, { kind: "green", size: 42, life: c("e") - t0 - 0.4 }), B(bia, "R$ 0 👛", c("e") - t0, { kind: "red", size: 46 })];
});
S(c("eu", 2) - 0.1, "bed", "morning", 44, C("bed", [2.6, 7.6, 7.4], [-2.4, 4.4, -4.0], [2.2, 7.4, 6.6], [-2.4, 4.4, -4.0]), (lt) => {
  VOBED(lt, SMUG); put(bia, "bed", -0.6, 0, -2.6, -0.6, KS); idle(bia, lt); bia.face(JOY);
  return [BP(BX("bed", -2.0, 9.0, -3.6), "o quartinho 🏠", 0.4, { size: 40 })];
});
S(c("mas") - 0.1, "town", "day", 36, F(bia, { d: 3.0, d1: 2.6, yaw: -0.2, dy: 0.3, ly: 0.3 }), (lt) => {
  put(bia, "town", 0, 0, 4, 0.2, KS); idle(bia, lt, 0.3); bia.face({ eyes: "open", mouth: "flat", brows: "sad" });
  return [B(bia, "🤔", 0.3, { size: 56 })];
});
S(c("eu", 3) - 0.1, "town", "day", 40, F(bia, { d: 4.4, d1: 3.8, yaw: 0.3, dy: 0.5, ly: -0.3 }), (lt) => {
  STREET(lt, -2); put(bia, "town", 0, 0, 4, 0.2, KS); idle(bia, lt); bia.face({ eyes: "happy", mouth: "laugh" }); bia.arms[0].rotation.set(0, 0, 0.5); bia.arms[1].rotation.set(0, 0, -0.5);
  const t0 = c("eu", 3) - 0.1;
  return [B(bia, "😁", 0.2, { size: 52, life: 1.2 }), BP(pocket(bia, 1).add(V(0.4, 0.6, 0)), "R$ 0 🤷‍♀️", c("nunca", 2) - t0, { kind: "green", size: 42 })];
});
S(c("na") - 0.1, "town", "day", 42, C("town", [2.4, 4.6, 12.0], [0, 3.0, 2.0], [2.0, 4.4, 11.0], [0, 3.0, 2.0]), (lt) => {
  put(bia, "town", 1.8, 0, 2.4, -0.5, KS); idle(bia, lt); bia.face(SMUG);
  [kids[0], kids[1], kids[2]].forEach((k, i) => { put(k, "town", -2.2 + i * 1.1, 0, 1.2 + (i % 2) * 1.2, 0.7, KS); idle(k, lt + i); talk(k, lt + i, { eyes: "squint", mouth: "frown", brows: "angry" }); point(k, 1); });
  return [B(kids[1], "Golpista! 😠", 0.2, { kind: "red", size: 42 })];
});
S(c("o", 3) - 0.1, "town", "day", 40, C("town", [3.6, 4.6, 6.0], [0, 3.0, -6.0], [3.0, 4.4, 5.0], [0, 3.0, -4.0]), (lt) => {
  const z = -9 + lt * 1.4; put(bia, "town", 0.6, 0, z, 0.05, KS); walk(bia, lt, 0.6); bia.face(JOY);
  put(padeiro, "town", -1.6, 0, z - 3.4, 0.2); padeiro.extras.hat.visible = true; walk(padeiro, lt, 0.4); padeiro.face({ eyes: "squint", mouth: "flat", brows: "angry" }); padeiro.neck.rotation.y = 0.3;
  return [B(padeiro, "🕵️ hmm...", 0.4, { size: 40 })];
});
S(c("ate") - 0.1, "town", "day", 40, C("town", [3.0, 4.4, 10.0], [0, 3.0, 2.0], [2.6, 4.2, 9.0], [0, 3.0, 2.0]), (lt) => {
  put(bia, "town", 0.9, 0, 2.2, -0.7, KS); idle(bia, lt); bia.face(SMUG); bia.arms[0].rotation.set(-0.3, 0, 0.6); bia.arms[1].rotation.set(-0.3, 0, -0.6);
  put(cop, "town", -1.0, 0, 1.6, 0.9); idle(cop, lt); cop.face({ eyes: "squint", mouth: "flat" }); cop.arms[1].rotation.set(-0.9, 0, -0.2);
  const t0 = c("ate") - 0.1;
  return [B(cop, "Esvazia os bolsos! 👮", 0.15, { size: 36, life: c("vazios") - t0 - 0.2 }), B(bia, "Vazios. 🤷‍♀️", c("vazios") - t0, { kind: "green", size: 42 })];
});
S(c("a", 6) - 0.1, "bed", "morning", 40, F(vo, { d: 4.0, d1: 3.4, yaw: 0.45, dy: 0.3, ly: 0.2 }), (lt) => {
  VOBED(lt, SMUG); talk(vo, lt, { eyes: "happy", mouth: "smile" }); put(bia, "bed", -1.4, 0, -2.8, -0.9, KS); bia.face(JOY);
  return [B(vo, "Sorri, minha filha. Pode sorrir. 😊", 0.2, { size: 34 })];
});
// ===== P3 — the receipt =====
S(c("um", 3) - 0.1, "bed", "night", 40, F(vo, { d: 4.4, d1: 3.8, yaw: -0.4, dy: 0.5, ly: 0 }), (lt) => {
  VOBED(lt, SICK); vo.neck.rotation.z = 0.25; put(bia, "bed", -1.6, 0, -2.6, -0.9, KS); bia.face(SHOCK);
  return [B(vo, "🤒", 0.4, { size: 52 })];
});
S(c("eu", 5) - 0.1, "bed", "night", 40, F(bia, { d: 3.8, d1: 3.2, yaw: 0.6, dy: 0.6, ly: 0 }), (lt) => {
  put(bia, "bed", 0.6, 0, -1.0, 0.3, KS); idle(bia, lt); bia.face({ eyes: "open", mouth: "flat", brows: "sad" }); bia.arms[0].rotation.set(-1.0, 0, 0.1); bia.arms[1].rotation.set(-1.0 + Math.sin(lt * 8) * 0.15, 0, -0.1);
  const t0 = c("eu", 5) - 0.1;
  return [B(bia, "💊?", 0.3, { size: 46, life: 1.8 }), B(bia, "📄?", c("papel") - t0, { size: 46 })];
});
S(c("um", 5) - 0.1, "house", "night", 40, LZ(() => C("house", [0.4, REF.tableTop + 4.4, 1.9], [0.4, REF.tableTop, -0.3], [0.4, REF.tableTop + 3.8, 1.7], [0.4, REF.tableTop, -0.3])), (lt) => {
  const t0 = c("um", 5) - 0.1; showPage(lt < c("embaixo") - t0 ? REC1 : REC2, "house", 0.4, REF.tableTop, 0.6);
});
S(c("o", 6) - 0.1, "field", "morning", 42, C("field", [3.0, 5.0, 26.0], [0, 4.4, 10.0], [2.6, 4.8, 24.6], [0, 4.4, 10.0]), (lt) => {
  YHOUSE.visible = true; YHOUSE.position.set(X.field, 0, 8); MANGO.visible = true; MANGO.position.set(X.field + 6.8, 0, 10); SOLD.visible = true; SOLD.position.set(X.field - 3.6, 0, 13.4);
  put(vo, "field", 0.6, 0, 14.0, 0.1); idle(vo, lt); vo.face({ eyes: "sad", mouth: "smile", brows: "sad" }); vo.arms[1].rotation.set(-1.4, 0, -0.2);
  vo.root.updateMatrixWorld(true); KEY.visible = true; KEY.position.copy(handPos(vo, 1)); KEY.position.y -= 0.2;
  return [BP(BX("field", -3.6, 5.6, 13.4), "2015", 0.3, { kind: "gold", size: 40 })];
});
S(c("ela", 2) - 0.1, "bed", "night", 36, F(bia, { d: 3.0, d1: 2.6, yaw: 0.2, dy: 0.3, ly: 0.3 }), (lt) => {
  put(bia, "bed", 0.6, 0, -4.0, 0.4, KS); idle(bia, lt, 0.3); bia.face({ eyes: "wide", mouth: "wobble", brows: "sad", tears: 0.4 });
  return [B(bia, "🥺", 0.3, { size: 54 })];
});
S(c("ela", 3) - 0.1, "field", "morning", 44, C("field", [-4.0, 5.6, 28.0], [1.0, 4.8, 9.0], [-3.2, 5.4, 26.0], [1.0, 4.8, 9.0]), (lt) => {
  YHOUSE.visible = true; YHOUSE.position.set(X.field, 0, 8); MANGO.visible = true; MANGO.position.set(X.field + 6.8, 0, 10);
  put(vo, "field", -0.4, 0, 13.4, 0.2); idle(vo, lt); vo.face(JOY);
  const t0 = c("ela", 3) - 0.1;
  return [BP(BX("field", 0, 10.2, 8), "casa amarela 💛", c("amarela") - t0 - 0.2, { kind: "gold", size: 38, life: 1.4 }), BP(BX("field", 6.8, 9.8, 10), "🥭", c("mangueira") - t0, { size: 50 })];
});
S(c("e", 4) - 0.1, "field", "morning", 42, C("field", [3.0, 5.0, 26.0], [0, 4.0, 10.0], [2.4, 4.8, 24.0], [0, 4.0, 10.0]), (lt) => {
  YHOUSE.visible = true; YHOUSE.position.set(X.field, 0, 8); MANGO.visible = true; MANGO.position.set(X.field + 6.8, 0, 10); SOLD.visible = true; SOLD.position.set(X.field - 3.6, 0, 13.4);
  put(vo, "field", 0.8, 0, 14 + lt * 1.6, 0); walk(vo, lt, 0.5); vo.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  return [B(vo, "pelos sorrisos dela 💛", 0.6, { size: 36 })];
});
// ===== P4 — the bed =====
S(c("eu", 8) - 0.1, "bed", "night", 42, F(vo, { d: 6.0, d1: 5.4, yaw: 0.6, dy: 0.4, ly: -0.8 }), (lt) => {
  VOBED(lt, SICK); const k = clamp(lt / 1.2, 0, 1); put(bia, "bed", lerp(4.0, -0.8, k), 0, lerp(4.0, -2.8, k), -0.9 - (1 - k) * 0.6, KS); if (k < 1) walk(bia, lt, 1.0); else idle(bia, lt); bia.face(TEARS);
  return [B(bia, "Vó! 😭", 0.5, { size: 46 })];
});
S(c("ela", 4) - 0.1, "bed", "night", 36, F(vo, { d: 3.6, d1: 3.0, yaw: 0.4, dy: 0.3, ly: 0.2 }), (lt) => {
  const t0 = c("ela", 4) - 0.1, to = c("abriu") - t0 + 0.2; VOBED(lt, lt < to ? SICK : { eyes: "open", mouth: "smile", brows: "sad" }); put(bia, "bed", -0.8, 0, -2.8, -0.9, KS); bia.face(TEARS);
  return [];
});
S(c("nao", 4) - 0.1, "bed", "night", 36, F(vo, { d: 3.4, d1: 2.9, yaw: 0.35, dy: 0.2, ly: 0.2 }), (lt) => {
  VOBED(lt); talk(vo, lt, { eyes: "happy", mouth: "smile", brows: "sad" }); vo.arms[1].rotation.set(-1.3, 0, -0.5); put(bia, "bed", -0.8, 0, -2.8, -0.9, KS); bia.face(TEARS);
  const t0 = c("nao", 4) - 0.1;
  return [B(vo, "Não chora, não.", 0.0, { size: 36, life: c("chorar") - t0 }), B(vo, "Chorar é de graça...", c("chorar") - t0, { size: 36, life: c("mas", 3) - c("chorar") }), B(vo, "Mas sorrir, eu já paguei. 💛", c("mas", 3) - t0, { kind: "gold", size: 36 })];
});
S(c("naquele") - 0.1, "bed", "night", 40, F(vo, { d: 5.6, d1: 5.0, yaw: 0.6, dy: 0.4, ly: -0.8 }), (lt) => {
  VOBED(lt, { eyes: "happy", mouth: "grin" }); put(bia, "bed", -0.8, 0, -2.8, -0.9, KS); bia.face({ eyes: "happy", mouth: "smile", tears: 0.5 });
  const t0 = c("naquele") - 0.1, tp = c("plim", 2) - t0 - 0.3; coinPop(0, vo, lt, tp, 1, 1.2);
  return [BP(pocket(vo, 1).add(V(0.4, 2.2, 0)), "PLIM 🪙", tp + 0.3, { kind: "gold", size: 48 })];
});
S(c("uma", 6) - 0.1, "bed", "night", 34, C("bed", [0.4, 2.0, 0.6], [-1.4, 0.2, -2.0], [0.2, 1.8, 0.2], [-1.4, 0.2, -2.0]), (lt) => {
  const m = COINS[1]; m.visible = true; m.scale.setScalar(1.6); const k = clamp(lt / 0.8, 0, 1); m.position.set(X.bed - 1.4 + k * 0.4, 0.25 + Math.abs(Math.sin(k * 9)) * (1 - k) * 1.4, -2.0); m.rotation.set(Math.PI / 2 - k * 1.3, 0, lt * (1 - k) * 8);
  return [BP(BX("bed", -1.2, 1.4, -2.0), "a última 🪙", c("ultima") - c("uma", 6), { size: 42 })];
});
// ===== P5 — today =====
S(c("hoje") - 0.1, "town", "day", 42, C("town", [2.4, 4.6, 12.0], [0, 3.0, 2.0], [2.0, 4.4, 11.0], [0, 3.0, 2.0]), (lt) => {
  STAND.visible = true; STAND.position.set(X.town, 0, 2.0); put(bia, "town", 0, 0, 0.4, 0, KS); idle(bia, lt); bia.face(JOY);
  put(kids[2], "town", -2.2, 0, 4.2, Math.PI + 0.6, KS); idle(kids[2], lt); kids[2].face(SMUG);
  return [BP(V(0, 6.4, 1.0), "sábado ☀️", 0.4, { kind: "gold", size: 40 })];
});
S(c("e", 7) - 0.1, "house", "day", 36, LZ(() => C("house", [2.4, REF.tableTop + 4.4, 7.0], [0, REF.tableTop + 1.2, 0], [2.0, REF.tableTop + 4.0, 6.2], [0, REF.tableTop + 1.2, 0])), (lt) => {
  JAR.visible = true; JAR.position.set(X.house, REF.tableTop + 0.02, 0); jarFill(Math.min(40, 18 + Math.floor(lt * 4)));
  const m = COINS[2]; const k = (lt * 0.9) % 1; m.visible = true; m.scale.setScalar(1.3); m.position.set(X.house, REF.tableTop + 4.0 - k * 2.6, 0); m.rotation.set(lt * 8, 0, 0);
  return [BP(BX("house", 0, REF.tableTop + 3.2, 0), "pote da vó 🫙", 0.3, { size: 40 })];
});
S(c("pra", 3) - 0.1, "bed", "morning", 42, F(vo, { d: 5.8, d1: 5.2, yaw: 0.6, dy: 0.4, ly: -0.8 }), (lt) => {
  VOBED(lt, { eyes: "happy", mouth: "laugh" }); put(bia, "bed", -0.6, 0, -2.6, -0.9, KS); idle(bia, lt); bia.face(JOY); hugPose(bia, bia); bia.arms[0].rotation.set(-1.2, 0, 0.3); bia.arms[1].rotation.set(-1.2, 0, -0.3);
  for (let k = 0; k < 4; k++) coinPop(3 + k, vo, (lt * 0.9 + k / 4) % 1.4, 0, k % 2 ? 1 : -1);
  return [BP(BX("bed", -4.0, 2.6, -3.0), "plim plim plim 💛", 0.4, { kind: "gold", size: 40 })];
});
S(c("e", 8) - 0.1, "town", "morning", 42, C("town", [2.4, 4.4, 12.0], [0, 3.2, 2.0], [3.0, 4.8, 13.0], [0, 3.2, 2.0]), (lt) => {
  put(bia, "town", -1.3, 0, 2, 0.2, KS); idle(bia, lt); wave(bia, lt, -1); bia.face(JOY);
  put(vo, "town", 1.4, 0, 2, -0.2); idle(vo, lt); vo.face({ eyes: "happy", mouth: "grin" }); coinPop(0, vo, (lt * 0.8) % 1.4, 0, 1);
  const t0 = c("e", 8) - 0.1;
  return [BP(V(0, 8.0, 2), "Quanto você ia gastar? 🪙", 0.3, { size: 40, life: c("se", 4) - t0 - 0.3 }), BP(V(0, 1.6, 3), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
