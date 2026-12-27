// ===== JARDIM DO OBRIGADO — every "obrigado" grows a flower... in the garden of the one who hears it =====
const KEEP_CASE = new Set(["rafa", "lurdes"]);
window.KIDNAME = "RAFA";
const rafa = addCh(makeChar({ skin: "#d8a171", hair: "spiky", hairColor: "#2a1a0e", shirtColor: "#f39c12", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 701 }));
const mae = addCh(makeChar({ skin: "#d8a171", hair: "long", hairColor: "#3a2414", lashes: true, shirtColor: "#16a085", sleeves: "short", pants: "#34495e", shoes: "#5a3a2a", seed: 702 }));
const lurdes = addCh(makeChar({ skin: "#efc39b", hair: "bun", hairColor: "#e8e8e8", glasses: true, lashes: true, shirtColor: "#e84393", sleeves: "long", pants: "#6c5ce7", shoes: "#5a3a2a", seed: 703 }));
const carteiro = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#111", shirtColor: "#f1c40f", sleeves: "short", pants: "#1f3a93", shoes: "#2a1a0a", seed: 704 }));
const prefeito = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#555", shirtColor: "#2c3e50", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 705 }));
const prof = addCh(makeChar({ skin: "#6f4a32", hair: "short", hairColor: "#111", glasses: true, shirtColor: "#ecf0f1", sleeves: "long", pants: "#7f8c8d", shoes: "#2a1a0a", seed: 706 }));
const kid1 = addCh(makeChar({ skin: "#f0c49a", hair: "pigtails", hairColor: "#c0392b", lashes: true, shirtColor: "#9b59b6", pants: "#2c3e50", shoes: "#fff", seed: 707 }));
const kid2 = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#111", shirtColor: "#27ae60", pants: "#34495e", shoes: "#fff", seed: 708 }));
const vizinha = addCh(makeChar({ skin: "#c48a5e", hair: "bun", hairColor: "#2a1a0e", lashes: true, shirtColor: "#3498db", sleeves: "short", pants: "#34495e", shoes: "#5a3a2a", seed: 709 }));
const BX = (set, x, y, z) => V(X[set] + x, y, z);
// ---------- flowerbeds ----------
const FLCOL = ["#e74c3c", "#ffd23f", "#ffffff", "#ff7eb3", "#e84393", "#f39c12", "#a29bfe"];
function mkBed(n, seed, w = 4.4, d = 2.4) {
  const g = new THREE.Group(); const soil = rbm(w, 0.5, d, sm("#6b4423", { roughness: 0.95 }), 0.06); soil.position.y = 0.25; g.add(soil); g.userData.soil = soil;
  const wood = sm("#a0522d"); for (const z of [-d / 2, d / 2]) { const b = rbm(w + 0.3, 0.7, 0.18, wood, 0.03); b.position.set(0, 0.35, z); g.add(b); } for (const x of [-w / 2, w / 2]) { const b = rbm(0.18, 0.7, d, wood, 0.03); b.position.set(x, 0.35, 0); g.add(b); }
  const fl = []; let r = seed;
  const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  for (let i = 0; i < n; i++) {
    const f = new THREE.Group(); const kind = i % 3; const h = 0.8 + rnd() * 0.9 + (kind === 1 ? 0.6 : 0);
    const st = mesh(new THREE.CylinderGeometry(0.05, 0.06, h, 6), sm("#27ae60")); st.position.y = h / 2; f.add(st);
    const lf = mesh(new THREE.SphereGeometry(0.18, 8, 6), sm("#2ecc71")); lf.scale.set(1.4, 0.4, 0.7); lf.position.set(0.15, h * 0.45, 0); f.add(lf);
    const col = kind === 1 ? "#ffd23f" : kind === 2 ? "#ffffff" : FLCOL[Math.floor(rnd() * FLCOL.length)];
    if (kind === 1) { for (let p = 0; p < 8; p++) { const pe = mesh(new THREE.SphereGeometry(0.16, 8, 6), sm("#ffd23f")); pe.scale.set(1, 0.4, 0.6); const a = p / 8 * Math.PI * 2; pe.position.set(Math.cos(a) * 0.3, h + Math.sin(a) * 0.3, 0.02); f.add(pe); } const c_ = mesh(new THREE.SphereGeometry(0.2, 10, 8), sm("#6b3a10")); c_.scale.z = 0.5; c_.position.y = h; f.add(c_); }
    else { for (let p = 0; p < 5; p++) { const pe = mesh(new THREE.SphereGeometry(0.17, 8, 6), sm(col)); const a = p / 5 * Math.PI * 2; pe.position.set(Math.cos(a) * 0.17, h, Math.sin(a) * 0.17); f.add(pe); } const c_ = mesh(new THREE.SphereGeometry(0.12, 8, 6), sm(kind === 2 ? "#ffd23f" : "#fff3b0")); c_.position.y = h + 0.08; f.add(c_); }
    f.position.set((rnd() - 0.5) * (w - 0.6), 0.5, (rnd() - 0.5) * (d - 0.5)); f.rotation.y = rnd() * 6.3; f.userData.ph = rnd(); g.add(f); fl.push(f);
  }
  g.userData.fl = fl; return prop(g);
}
const BEDM = mkBed(46, 11), BEDR = mkBed(46, 23), BEDL = mkBed(70, 37, 5.4, 3.0), BEDX = mkBed(46, 51);
BEDX.userData.fl[0].position.set(0, 0.5, 0.2); BEDX.userData.fl[1].position.set(-0.8, 0.5, -0.3); BEDX.userData.fl[2].position.set(0.8, 0.5, -0.2);
const SOIL_OK = "#6b4423", SOIL_DRY = "#c9a36b";
function showBed(bed, set, x, z, k = 1, dry = false, lt = 0, ry = 0) {
  bed.visible = true; bed.position.set(X[set] + x, 0, z); bed.rotation.y = ry; bed.userData.soil.material.color.set(dry ? SOIL_DRY : SOIL_OK);
  const fl = bed.userData.fl, n = fl.length;
  fl.forEach((f, i) => { const g = clamp(k * n - i, 0, 1); f.visible = g > 0.02; f.scale.setScalar(Math.max(0.01, g)); f.rotation.z = Math.sin(lt * 2 + f.userData.ph * 6) * 0.06; });
}
const CACTO = prop(new THREE.Group());
{ const gm = sm("#4a7a3a"); const b = mesh(new THREE.CylinderGeometry(0.45, 0.5, 2.6, 12), gm); b.position.y = 1.3; CACTO.add(b); const t = mesh(new THREE.SphereGeometry(0.45, 12, 8), gm); t.position.y = 2.6; CACTO.add(t);
  for (const s of [-1, 1]) { const a = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.8, 10), gm); a.position.set(s * 0.75, 1.5, 0); a.rotation.z = Math.PI / 2; CACTO.add(a); const u = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 10), gm); u.position.set(s * 1.1, 1.9 + (s > 0 ? 0.2 : 0), 0); CACTO.add(u); }
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.08, 8, 6), sm("#111")); e.position.set(s * 0.17, 2.15, 0.46); CACTO.add(e); const br = rbm(0.26, 0.06, 0.05, sm("#111"), 0.01); br.position.set(s * 0.17, 2.32, 0.47); br.rotation.z = s * 0.45; CACTO.add(br); }
  const m = rbm(0.3, 0.06, 0.05, sm("#111"), 0.01); m.position.set(0, 1.9, 0.48); CACTO.add(m); }
const STAKES = [0, 1, 2].map(() => prop(new THREE.Group()));
const stakeTex = {};
function stake(i, set, x, z, txt, bg = "#fff8e7") { const g = STAKES[i]; g.visible = true; g.position.set(X[set] + x, 0, z); if (g.userData.txt !== txt) { g.clear(); const p = rbm(0.14, 1.8, 0.14, sm("#8e5b34"), 0.02); p.position.y = 0.9; g.add(p); const tex = stakeTex[txt] || (stakeTex[txt] = signT(txt, bg, "#5a3410")); const s = mesh(new THREE.PlaneGeometry(1.6, 0.6), sm("#fff", { map: tex }), false); s.position.set(0, 1.8, 0.09); g.add(s); g.userData.txt = txt; } }
const PRATO = prop(new THREE.Group());
{ const p = mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.08, 24), sm("#ffffff")); PRATO.add(p); const f = mesh(new THREE.SphereGeometry(0.45, 12, 8), sm("#e67e22")); f.scale.y = 0.35; f.position.y = 0.12; PRATO.add(f); }
const CESTO = prop(new THREE.Group());
{ const b = rbm(1.4, 0.7, 1.0, sm("#c8a27a"), 0.08); CESTO.add(b); const cs = ["#e74c3c", "#3498db", "#f1c40f"]; cs.forEach((c_, i) => { const t = rbm(1.1, 0.16, 0.8, sm(c_), 0.05); t.position.y = 0.38 + i * 0.14; CESTO.add(t); }); }
function holdBasket(ch) { ch.arms[0].rotation.set(-1.1, 0, 0.3); ch.arms[1].rotation.set(-1.1, 0, -0.3); ch.root.updateMatrixWorld(true); const a = handPos(ch, 0), b = handPos(ch, 1); CESTO.visible = true; CESTO.scale.setScalar(ch.scale); CESTO.position.copy(a).add(b).multiplyScalar(0.5); CESTO.rotation.set(0, ch.root.rotation.y, 0); }
const CARTA = prop(rbm(0.7, 0.45, 0.05, sm("#fdf6e3"), 0.01));
const QUADRO = prop(new THREE.Group());
{ const t = cvTex(512, 360, (g, w, h) => { g.fillStyle = "#1e5631"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8e5b34"; g.lineWidth = 18; g.strokeRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 46px sans-serif"; g.fillText("CONCURSO 🌻", w / 2, 80); g.font = "bold 34px sans-serif"; g.fillText("Jardim mais bonito", w / 2, 150); g.fillText("em 1 mês", w / 2, 200); g.font = "bold 40px sans-serif"; g.fillStyle = "#ffd23f"; g.fillText("🏊 PARQUE AQUÁTICO", w / 2, 290); });
  const b = mesh(new THREE.PlaneGeometry(5.0, 3.5), sm("#fff", { map: t }), false); b.position.y = 5.0; QUADRO.add(b); for (const x of [-2.2, 2.2]) { const l = rbm(0.15, 3.4, 0.15, sm("#8e5b34"), 0.02); l.position.set(x, 1.7, -0.1); QUADRO.add(l); } }
function kneel(ch, set, x, z, ry, s = 1) { put(ch, set, x, 0.5 * s + 0.47 * s - 2 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = Math.PI / 2; }
const MOMSOFT = { eyes: "happy", mouth: "smile" };
const DINCAM = (d = 0) => LZ(() => C("house", [1.6, REF.tableTop + 3.8 + d, -4.4], [0, REF.tableTop + 1.8, 2.6], [1.4, REF.tableTop + 3.6 + d, -3.8], [0, REF.tableTop + 1.8, 2.6]));
// shared garden layout (town): mom's bed left, Rafa's bed right
const GARDEN = (lt, km, kr = 0, signs = true) => { showBed(BEDM, "town", -2.6, 1.0, km, km < 0.05, lt); showBed(BEDR, "town", 2.6, 1.0, kr, kr < 0.05, lt); if (signs) { stake(0, "town", -2.6, 2.6, "MÃE"); stake(1, "town", 2.6, 2.6, "RAFA"); } };

// ===== P1 — the rule =====
S(0, "town", "morning", 44, C("town", [2.4, 4.8, 15.5], [0, 3.0, 0], [2.0, 4.6, 14.5], [0, 3.0, 0]), (lt) => {
  put(carteiro, "town", 1.6, 0, 0, -1.2); idle(carteiro, lt); carteiro.face(SMILE); carteiro.arms[1].rotation.set(-1.4, 0, -0.1);
  put(vizinha, "town", -1.4, 0, 0.4, 1.2); idle(vizinha, lt); vizinha.face(JOY); vizinha.arms[0].rotation.set(-1.4, 0, 0.1);
  carteiro.root.updateMatrixWorld(true); CARTA.visible = true; CARTA.position.copy(handPos(carteiro, 1)); CARTA.rotation.y = -1.2;
  showBed(BEDX, "town", -1.6, -3.0, lt > c("obrigado") ? 0.05 : 0, false, lt);
  return [B(vizinha, "Obrigada! 😊", c("obrigado") - 0.1, { size: 40 })];
});
S(c("nasce") - 0.1, "town", "morning", 40, C("town", [-1.6, 4.6, 4.2], [-1.6, 0.6, -3.0], [-1.6, 4.0, 3.2], [-1.6, 0.6, -3.0]), (lt) => {
  const k = clamp((lt - 0.3) / 0.8, 0, 1); showBed(BEDX, "town", -1.6, -3.0, (1 + k * 2) / 46, false, lt);
  return [BP(BX("town", -1.6, 3.0, -3.0), "🌸 +1", 0.4, { kind: "green", size: 54 })];
});
S(c("da") - 0.1, "town", "morning", 46, C("town", [0, 7.5, 20.0], [0, 1.2, 0.6], [0, 6.8, 18.5], [0, 1.2, 0.6]), (lt) => {
  showBed(BEDM, "town", -2.5, 0.6, 1, false, lt); showBed(BEDR, "town", 2.5, 0.6, 0.0, true, lt);
  const t0 = c("da") - 0.1;
  return [BP(BX("town", -2.5, 3.4, 0.6), "😇 educado", c("educado") - t0, { kind: "green", size: 34 }), BP(BX("town", 2.5, 3.4, 0.6), "😒 hmm...", c("casas") - t0, { size: 34 })];
});
S(c("o") - 0.1, "town", "morning", 44, C("town", [1.0, 5.6, 17.0], [0, 2.6, 0], [0.8, 5.2, 16.0], [0, 2.6, 0]), (lt) => {
  showBed(BEDL, "town", 0, -0.4, 1, false, lt); BEDL.scale.setScalar(1.9); showBed(BEDM, "town", -4.6, -1.2, 1, false, lt, 0.4); showBed(BEDX, "town", 4.6, -1.2, 1, false, lt, -0.4);
  put(lurdes, "town", -3.0, 0, 3.4, 0.5); idle(lurdes, lt); lurdes.face(JOY); put(carteiro, "town", 3.0, 0, 3.6, -0.9); idle(carteiro, lt); carteiro.face(SMILE);
  const t0 = c("o") - 0.1, ta = c("agradece") - t0;
  if (lt > ta) { lurdes.arms[1].rotation.set(-1.4, 0, -0.2); }
  return [B(lurdes, "Dona Lurdes 🌺", 0.2, { kind: "green", size: 34, life: ta - 0.2 }), B(lurdes, "Obrigada, seu carteiro! 💐", ta, { size: 32, life: c("floresta") - t0 - ta }), BP(BX("town", 0, 6.8, 0.6), "🌳 uma floresta!", c("floresta") - t0, { kind: "gold", size: 40 })];
});
BEDL.userData.reset = true; RESETS.push(() => BEDL.scale.setScalar(1));
S(c("o", 3) - 0.1, "town", "morning", 44, C("town", [1.6, 4.6, 12.5], [0.6, 3.0, 0], [1.2, 4.4, 11.5], [0.6, 3.0, 0]), (lt) => {
  showBed(BEDR, "town", 1.6, 0.6, 0, true, lt); CACTO.visible = true; CACTO.position.set(X.town + 2.6, 0.5, 0.6); CACTO.scale.setScalar(0.9);
  put(prefeito, "town", -1.6, 0, 1.6, 0.4); idle(prefeito, lt); crossArms(prefeito); prefeito.face(GRUMPY);
  const t0 = c("o", 3) - 0.1;
  return [B(prefeito, "Prefeito 🎩", 0.2, { kind: "red", size: 34, life: c("nunca") - t0 - 0.2 }), B(prefeito, "Obrigado? Pra quê? 🙄", c("nunca") - t0, { size: 32, life: c("terra") - c("nunca") }), BP(BX("town", 1.6, 3.6, 0.6), "🏜️ terra seca", c("terra") - t0, { size: 34, life: c("cacto") - c("terra") }), BP(BX("town", 2.6, 4.2, 0.6), "🌵 😠", c("cacto") - t0, { kind: "gold", size: 44 })];
});
// ===== P2 — Rafa =====
S(c("eu") - 0.1, "town", "morning", 40, F(rafa, { d: 4.2, d1: 3.6, yaw: 0.2, dy: 0.2, ly: -0.6 }), (lt) => {
  put(rafa, "town", 0, 0, 2.4, 0, KS); idle(rafa, lt); rafa.face(SMILE); wave(rafa, lt);
  return [B(rafa, "Rafa, 11 anos", c("rafa") - c("eu") + 0.1, { kind: "green", size: 36 })];
});
S(c("la") - 0.1, "town", "morning", 46, C("town", [0, 7.5, 20.0], [0, 1.8, 0.6], [0, 6.8, 18.5], [0, 1.8, 0.6]), (lt) => {
  GARDEN(lt, 0); put(rafa, "town", 2.6, 0, -1.4, 0, KS); idle(rafa, lt); rafa.face({ eyes: "open", mouth: "flat" }); put(mae, "town", -2.6, 0, -1.4, 0); idle(mae, lt); mae.face(SMILE);
  const t0 = c("la") - 0.1;
  return [BP(BX("town", 2.6, 3.6, 1.0), "😬 o pior da rua", c("pior") - t0, { kind: "red", size: 34 })];
});
S(c("nem") - 0.1, "town", "morning", 40, C("town", [2.6, 4.2, 8.4], [2.6, 0.6, 1.0], [2.6, 3.8, 7.6], [2.6, 0.6, 1.0]), (lt) => {
  GARDEN(lt, 0, 0, true);
  return [BP(BX("town", 2.6, 2.2, 1.0), "0 🌱", 0.3, { size: 50 })];
});
// ===== P3 — never said thanks =====
S(c("eu", 2) - 0.1, "town", "morning", 40, F(rafa, { d: 4.0, d1: 3.6, yaw: -0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  put(rafa, "town", 0, 0, 2.4, 0, KS); idle(rafa, lt); rafa.face(GRUMPY); rafa.arms[0].rotation.set(-0.3, 0, 0.9); rafa.arms[1].rotation.set(-0.3, 0, -0.9);
  return [B(rafa, "Pra quê? 🤷", c("pra", 2) - c("eu", 2) + 0.1, { size: 40 })];
});
S(c("a") - 0.1, "house", "day", 44, DINCAM(), (lt) => {
  const t0 = c("a") - 0.1; sitOn(rafa, REF.chairLily, Math.PI, KS); idle(rafa, lt); rafa.face({ eyes: "open", mouth: "flat" });
  put(mae, "house", 1.8, 0, 1.6, -2.4); idle(mae, lt); mae.face(SMILE); mae.arms[1].rotation.set(-1.3, 0, -0.1);
  const k = clamp((lt - 0.4) / 0.8, 0, 1); PRATO.visible = true; PRATO.position.set(X.house + lerp(1.2, -0.3, k), REF.tableTop + 0.05 + Math.sin(k * Math.PI) * 0.6, lerp(1.6, 2.4, k));
  return [B(mae, "🍝 Almoço, filho!", 0.3, { size: 34 })];
});
S(c("lavava") - 0.1, "town", "morning", 42, F(mae, { d: 5.4, d1: 4.8, yaw: 0.3, dy: 0.2, ly: -1.0 }), (lt) => {
  put(mae, "town", 0, 0, 1.0, 0); idle(mae, lt); holdBasket(mae); mae.face(SMILE);
  return [B(mae, "👕 roupa lavada", 0.3, { size: 34 })];
});
S(c("me") - 0.1, "town", "morning", 44, C("town", [3.0, 4.4, 13.0], [0, 2.8, 0], [2.4, 4.2, 12.0], [0, 2.8, 0]), (lt) => {
  const z = 3 - lt * 1.6; put(mae, "town", -0.8, 0, z, Math.PI); walk(mae, lt); put(rafa, "town", 0.9, 0, z, Math.PI, KS); walk(rafa, lt);
  return [BP(BX("town", 0, 6.0, -1.0), "🎒 escola", 0.2, { size: 38 })];
});
S(c("era", 2) - 0.1, "town", "morning", 40, F(rafa, { d: 3.6, d1: 3.2, yaw: 0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  put(rafa, "town", 0, 0, 2.4, 0, KS); idle(rafa, lt); crossArms(rafa); rafa.face(GRUMPY);
  return [B(rafa, "Obrigação dela. 🙄", 0.3, { size: 36 })];
});
// ===== P4 — contest =====
S(c("ate", 2) - 0.1, "town", "morning", 44, C("town", [0.4, 8.0, 14.5], [0.2, 4.0, -1.6], [0.4, 7.6, 13.5], [0.2, 4.2, -1.6]), (lt) => {
  QUADRO.visible = true; QUADRO.position.set(X.town + 0.4, 0, -2.6); put(prof, "town", -2.8, 0, -1.6, 0.4); idle(prof, lt); talk(prof, lt, SMILE); point(prof, 1);
  put(rafa, "town", 1.6, 0, 3.4, Math.PI, KS); idle(rafa, lt); put(kid1, "town", -0.4, 0, 3.6, Math.PI, KS); idle(kid1, lt); put(kid2, "town", 3.4, 0, 3.8, Math.PI, KS); idle(kid2, lt);
  const t0 = c("ate", 2) - 0.1;
  return [B(prof, "Concurso! 🌻", c("concurso") - t0, { kind: "green", size: 34, life: c("parque") - c("concurso") }), BP(BX("town", 0.4, 8.0, -2.6), "🏊 PARQUE AQUÁTICO!", c("parque") - t0, { kind: "gold", size: 40 })];
});
S(c("entao") - 0.1, "town", "morning", 40, F(rafa, { d: 3.8, d1: 3.2, yaw: 0.2, dy: 0.2, ly: -0.5 }), (lt) => {
  put(rafa, "town", 0, 0, 2.4, 0, KS); idle(rafa, lt); rafa.face({ eyes: "sparkle", mouth: "grin" }); cheer(rafa, lt);
  return [B(rafa, "Bora! 🌸💪", 0.3, { kind: "gold", size: 40 })];
});
// ===== P5 — thank you for everything =====
S(c("obrigado", 3) - 0.1, "house", "day", 44, DINCAM(), (lt) => {
  sitOn(rafa, REF.chairLily, Math.PI, KS); idle(rafa, lt); rafa.face(SMILE); PRATO.visible = true; PRATO.position.set(X.house - 0.3, REF.tableTop + 0.05, 2.4);
  put(mae, "house", 1.8, 0, 1.6, -2.4); idle(mae, lt); mae.face({ eyes: "wide", mouth: "o" });
  return [B(rafa, "Obrigado pelo almoço, mãe.", 0.3, { size: 30 })];
});
S(c("obrigado", 4) - 0.1, "town", "morning", 42, C("town", [1.4, 4.2, 9.0], [0, 2.6, 0.8], [1.2, 4.0, 8.4], [0, 2.6, 0.8]), (lt) => {
  put(mae, "town", -1.0, 0, 0.6, 0.6); idle(mae, lt); holdBasket(mae); mae.face(MOMSOFT); put(rafa, "town", 1.4, 0, 1.2, -0.7, KS); idle(rafa, lt); rafa.face(SMILE);
  return [B(rafa, "Obrigado pela roupa limpa.", 0.3, { size: 30 })];
});
S(c("obrigado", 5) - 0.1, "bed", "night", 42, F(rafa, { d: 5.2, d1: 4.6, yaw: 0.7, dy: 0.5, ly: -0.3 }), (lt) => {
  sitBed(rafa, KS, -4, -4.6); idle(rafa, lt, 0.3); rafa.face(SMILE); put(mae, "bed", -1.4, 0, -3.2, -1.3); idle(mae, lt); mae.face(MOMSOFT); mae.root.rotation.x = 0.25;
  return [B(rafa, "Obrigado pelo beijo de boa noite. 😘", 0.3, { size: 28 })];
});
S(c("eu", 4) - 0.1, "town", "morning", 40, F(rafa, { d: 3.8, d1: 3.4, yaw: -0.2, dy: 0.2, ly: -0.5 }), (lt) => {
  put(rafa, "town", 0, 0, 2.4, 0, KS); idle(rafa, lt); rafa.face(JOY); rafa.arms[0].rotation.set(-1.6, 0, 0.5); rafa.arms[1].rotation.set(-1.6, 0, -0.5);
  return [B(rafa, "🙏 Obrigado x 100", 0.3, { kind: "gold", size: 38 })];
});
// ===== P6 — still dry =====
S(c("mas") - 0.1, "town", "morning", 40, C("town", [5.0, 4.8, 11.0], [3.4, 1.8, 1.0], [4.8, 4.4, 10.0], [3.4, 1.8, 1.0]), (lt) => {
  showBed(BEDR, "town", 2.6, 1.0, 0, true, lt); stake(1, "town", 2.6, 2.6, "RAFA"); put(rafa, "town", 4.4, 0, 2.8, -0.6, KS); idle(rafa, lt); rafa.face(SAD);
  const t0 = c("mas") - 0.1;
  return [B(rafa, "Nada?! 😩", c("nada") - t0, { size: 38, life: c("nem", 2) - c("nada") }), BP(BX("town", 2.6, 2.4, 1.0), "0 🍃", c("nem", 2) - t0, { size: 48 })];
});
// ===== P7 — last day =====
S(c("no", 2) - 0.1, "bed", "morning", 40, F(rafa, { d: 4.4, d1: 3.8, yaw: 0.5, dy: 0.6, ly: -0.3 }), (lt) => {
  sitBed(rafa, KS, -4, -4.6); idle(rafa, lt, 0.3); const t0 = c("no", 2) - 0.1; rafa.face(lt > c("furioso") - t0 ? ANGRY : { eyes: "squint", mouth: "flat" });
  return [B(rafa, "📅 último dia", 0.3, { kind: "red", size: 34, life: c("furioso") - t0 - 0.3 }), B(rafa, "😤", c("furioso") - t0, { size: 56 })];
});
S(c("abri") - 0.1, "bed", "morning", 44, C("bed", [3.2, 5.6, 0.4], [4.5, 4.2, -8], [3.4, 5.4, -0.4], [4.5, 4.2, -8]), (lt) => {
  put(rafa, "bed", 4.5, 0, -6.4, Math.PI, KS); idle(rafa, lt); const t0 = c("abri") - 0.1; rafa.face(lt > c("parei") - t0 ? { eyes: "wide", mouth: "o" } : ANGRY);
  rafa.arms[0].rotation.set(-2.2, 0, 0.3); rafa.arms[1].rotation.set(-2.2, 0, -0.3);
  return [B(rafa, "Isso é injusto! 😡", 0.3, { kind: "red", size: 32, life: c("parei") - t0 - 0.4 }), B(rafa, "...", c("parei") - t0, { size: 44 })];
});
// ===== P8 — the reveal =====
S(c("o", 12) - 0.1, "town", "morning", 46, C("town", [-1.0, 4.8, 12.0], [-1.0, 1.6, 1.0], [-1.6, 4.2, 9.6], [-2.2, 1.6, 1.0]), (lt) => {
  const t0 = c("o", 12) - 0.1; GARDEN(lt, clamp(0.55 + lt / 3, 0, 1), 0, true);
  return [BP(BX("town", -2.6, 4.0, 1.0), "🌹 rosas", c("rosas") - t0, { size: 34, life: 0.9 }), BP(BX("town", -2.6, 4.6, 1.0), "🌻 girassóis", c("girassois") - t0, { kind: "gold", size: 34, life: 0.9 }), BP(BX("town", -2.6, 4.0, 1.0), "🌼 margaridas", c("margaridas") - t0, { kind: "green", size: 34 })];
});
S(c("era", 3) - 0.1, "town", "morning", 40, C("town", [-2.0, 4.2, 10.5], [-2.6, 1.8, 1.0], [-2.2, 4.0, 9.6], [-2.6, 1.8, 1.0]), (lt) => {
  GARDEN(lt, 1, 0, true); const t0 = c("era", 3) - 0.1;
  if (lt > c("e", 7) - t0) { kneel(mae, "town", -2.6, 1.0, 0); idle(mae, lt, 0.2); mae.face(lt > c("chorando") - t0 ? { eyes: "happy", mouth: "smile", tears: 0.9 } : MOMSOFT); mae.arms[0].rotation.set(-1.2, 0, 0.2); mae.arms[1].rotation.set(-0.9, 0, -0.2); }
  return [BP(BX("town", -2.6, 3.0, 2.6), "💐 da mãe", 0.3, { kind: "green", size: 36, life: c("e", 7) - t0 - 0.3 })];
});
S(c("foi") - 0.1, "town", "morning", 40, F(rafa, { d: 3.6, d1: 3.0, yaw: 0.3, dy: 0.2, ly: -0.5 }), (lt) => {
  put(rafa, "town", 1.0, 0, 4.6, -0.6, KS); idle(rafa, lt); rafa.face({ eyes: "wide", mouth: "o", tears: clamp(lt / 1.5, 0, 0.7) }); GARDEN(lt, 1, 0, false);
  return [];
});
S(c("o", 14) - 0.1, "town", "morning", 42, C("town", [2.6, 3.4, 7.0], [2.6, 1.0, 1.0], [2.6, 3.2, 6.4], [2.6, 1.0, 1.0]), (lt) => {
  GARDEN(lt, 1, 0, true); const t0 = c("o", 14) - 0.1;
  return [BP(BX("town", 2.6, 2.6, 1.0), "🗣️ quem fala ❌", c("nao") - t0, { kind: "red", size: 38 })];
});
S(c("nasce", 3) - 0.1, "town", "morning", 42, C("town", [-2.6, 3.4, 7.0], [-2.6, 1.6, 1.0], [-2.6, 3.6, 6.4], [-2.6, 1.8, 1.0]), (lt) => {
  GARDEN(lt, 1, 0, true); kneel(mae, "town", -2.6, 0.6, 0.2); idle(mae, lt, 0.2); mae.face({ eyes: "happy", mouth: "smile", tears: 0.8 });
  const t0 = c("nasce", 3) - 0.1;
  return [BP(BX("town", -2.6, 5.2, 1.0), "👂 quem escuta ✅🌸", 0.3, { kind: "green", size: 36, life: c("fazia", 2) - t0 - 0.3 }), BP(BX("town", -2.6, 5.2, 1.0), "🥀 11 anos seco", c("fazia", 2) - t0, { size: 36 })];
});
// ===== P9 — ending =====
S(c("eu", 7) - 0.1, "town", "morning", 40, F(rafa, { d: 3.8, d1: 3.4, yaw: -0.3, dy: 0.2, ly: -0.5 }), (lt) => {
  put(rafa, "town", 0, 0, 2.4, 0, KS); idle(rafa, lt); rafa.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  return [B(rafa, "🏊 ❌", c("nao", 2) - c("eu", 7) + 0.1, { size: 44 })];
});
S(c("mas", 2) - 0.1, "town", "morning", 46, C("town", [0, 4.4, 12.0], [-1.0, 2.6, 1.0], [0, 7.0, 15.0], [-1.0, 2.6, 1.0]), (lt) => {
  GARDEN(lt, 1, clamp(lt / 3, 0, 0.25), true); showBed(BEDL, "town", -6.4, -1.0, 1, false, lt, 0.5);
  put(mae, "town", -1.0, 0, 3.8, 0.3); idle(mae, lt); put(rafa, "town", 0.4, 0, 3.6, -0.4, KS); idle(rafa, lt); hugPose(mae, rafa); mae.face({ eyes: "happy", mouth: "smile", tears: 0.4 }); rafa.face(JOY);
  const t0 = c("mas", 2) - 0.1;
  return [BP(BX("town", -1.0, 7.4, 2.0), "🏆 o jardim mais bonito da cidade", c("jardim", 7) - t0, { kind: "gold", size: 32 })];
});
S(c("e", 8) - 0.1, "town", "morning", 42, C("town", [0.4, 4.4, 11.0], [0, 2.8, 2.0], [0.4, 4.2, 10.0], [0, 2.8, 2.0]), (lt) => {
  GARDEN(lt, 1, 0.25, false); put(rafa, "town", 0, 0, 3.4, 0, KS); idle(rafa, lt); rafa.face(JOY);
  const t0 = c("e", 8) - 0.1; if (lt > c("inscreve") - t0) wave(rafa, lt);
  return [B(rafa, "Quantas flores você plantou hoje? 🌸", 0.3, { size: 30, life: c("se", 3) - t0 - 0.3 }), BP(BX("town", 0, 1.4, 4.2), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
