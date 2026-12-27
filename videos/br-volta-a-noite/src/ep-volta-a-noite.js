// ===== VOLTA À NOITE — the dead come back every night, while someone still needs them =====
const KEEP_CASE = new Set(["tiago", "ze", "cida"]);
window.KIDNAME = "TIAGO";
const JERSEY = (g, w, h) => { g.fillStyle = "#ffffff"; for (let i = 0; i < 5; i++) g.fillRect(i * w / 5 + 10, 0, w / 10, h); g.fillStyle = "#0b3d1f"; g.font = "bold 110px sans-serif"; g.textAlign = "center"; g.fillText("10", w / 2, 165); };
const tiago = addCh(makeChar({ skin: "#c48a5e", hair: "curly", hairColor: "#1b1209", shirtColor: "#2e86de", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 601 }));
const tiago2 = addCh(makeChar({ skin: "#c48a5e", hair: "curly", hairColor: "#1b1209", shirtColor: "#1e8449", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 601, shirt: JERSEY }));
const vo = addCh(makeChar({ skin: "#b9855a", hair: "short", hairColor: "#e8e8e8", glasses: true, shirtColor: "#1e8449", sleeves: "short", pants: "#5a4a3a", shoes: "#3a2a1a", seed: 602, shirt: JERSEY }));
const ze = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#d8d8d8", shirtColor: "#f0e6d2", sleeves: "long", pants: "#4a4a4a", shoes: "#2a1a0a", seed: 603 }));
const amigo = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#aaaaaa", glasses: true, shirtColor: "#c0392b", sleeves: "short", pants: "#34495e", shoes: "#2a1a0a", seed: 604 }));
const cida = addCh(makeChar({ skin: "#efc39b", hair: "bun", hairColor: "#e8e8e8", glasses: true, lashes: true, shirtColor: "#8e44ad", sleeves: "long", pants: "#5a4a6a", shoes: "#5a3a2a", seed: 605 }));
const padeiro = addCh(makeChar({ skin: "#d39a6a", hair: "short", hairColor: "#3a2414", shirtColor: "#ffffff", sleeves: "short", pants: "#ffffff", shoes: "#2a1a0a", seed: 606 }));
const fan1 = addCh(makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#7a4a2a", shirtColor: "#1e8449", pants: "#2c2c35", shoes: "#fff", seed: 607, shirt: JERSEY }));
const fan2 = addCh(makeChar({ skin: "#6f4a32", hair: "long", hairColor: "#111", lashes: true, shirtColor: "#1e8449", pants: "#2c2c35", shoes: "#fff", seed: 608, shirt: JERSEY }));
{ const H = new THREE.Group(); const c_ = mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.8, 18), sm("#ffffff")); c_.position.y = 0.4; H.add(c_); const t = mesh(new THREE.SphereGeometry(0.75, 16, 10), sm("#ffffff")); t.scale.y = 0.6; t.position.y = 0.95; H.add(t); H.position.y = 1.25; addExtra(padeiro, "toque", H); }
// ---------- ghost look ----------
const GHOSTED = [];
function ghostObj(obj, op) { obj.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) { if (!mt.userData.g0) { mt.userData.g0 = { t: mt.transparent, o: mt.opacity, d: mt.depthWrite, e: mt.emissive ? mt.emissive.clone() : null }; GHOSTED.push(mt); }
  mt.transparent = true; mt.opacity = op * (mt.userData.g0.o ?? 1); mt.depthWrite = true; if (mt.emissive) mt.emissive.set("#2a3d6e"); } }); }
function ghost(ch, op = 0.6) { ghostObj(ch.root, op); }
RESETS.push(() => { for (const mt of GHOSTED) { const g = mt.userData.g0; mt.transparent = g.t; mt.opacity = g.o; mt.depthWrite = g.d; if (g.e) mt.emissive.copy(g.e); } });
const GH = 0.72;
// ---------- props ----------
function sitAt(ch, set, x, seatY, z, ry, s = 1) { put(ch, set, x, seatY + 0.47 * s - 2 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; }
const MESA = prop(new THREE.Group());
{ const w = sm("#8e5b34", { roughness: 0.7 }); const top = rbm(3.0, 0.2, 2.0, w, 0.05); top.position.y = 2.6; MESA.add(top); for (const x of [-1.3, 1.3]) for (const z of [-0.8, 0.8]) { const l = rbm(0.2, 2.6, 0.2, w, 0.03); l.position.set(x, 1.3, z); MESA.add(l); }
  for (const x of [-2.6, 2.6]) { const st = rbm(1.0, 1.6, 1.0, w, 0.08); st.position.set(x, 0.8, 0); MESA.add(st); }
  for (let i = 0; i < 9; i++) { const d = rbm(0.5, 0.06, 0.26, sm("#fafafa"), 0.02); d.position.set(-0.9 + (i % 5) * 0.45, 2.74, -0.3 + Math.floor(i / 5) * 0.6); d.rotation.y = i * 0.7; MESA.add(d); } }
const BALCAO = prop(new THREE.Group());
{ const b = rbm(6, 2.8, 1.6, sm("#d9a066"), 0.08); b.position.y = 1.4; BALCAO.add(b); const tp = rbm(6.2, 0.15, 1.8, sm("#f5f0e6"), 0.03); tp.position.y = 2.88; BALCAO.add(tp);
  for (let i = 0; i < 6; i++) { const p = mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#e0a040", { roughness: 0.6 })); p.scale.set(1.4, 0.8, 1); p.position.set(-2.2 + i * 0.85, 3.15, 0); BALCAO.add(p); }
  const sg = mesh(new THREE.PlaneGeometry(4.2, 1.1), sm("#fff", { map: signT("PADARIA 🥖", "#ffd23f", "#5a3410") }), false); sg.position.set(0, 6.6, -0.9); BALCAO.add(sg);
  const sb = rbm(4.4, 1.3, 0.12, sm("#5a3410"), 0.03); sb.position.set(0, 6.6, -1.0); BALCAO.add(sb); for (const x of [-2.1, 2.1]) { const p = rbm(0.15, 6.6, 0.15, sm("#5a3410"), 0.02); p.position.set(x, 3.3, -1.0); BALCAO.add(p); } }
const XICARA = prop(new THREE.Group());
{ const c_ = mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.5, 16), sm("#ffffff")); c_.position.y = 0.25; XICARA.add(c_); const k = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16), sm("#c8a27a")); k.position.y = 0.48; XICARA.add(k);
  const h = mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 14), sm("#ffffff")); h.position.set(0.3, 0.27, 0); XICARA.add(h); }
function holdCup(ch, side = 1) { ch.arms[side].rotation.set(-1.3, 0, side ? -0.15 : 0.15); ch.root.updateMatrixWorld(true); const p = handPos(ch, side); XICARA.visible = true; XICARA.scale.setScalar(ch.scale * 1.2); XICARA.position.copy(p).add(V(0, -0.1, 0)); XICARA.rotation.set(0, ch.root.rotation.y, 0); }
const CAMISA = prop(new THREE.Group());
{ const t = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#1e8449"; g.fillRect(0, 0, w, h); JERSEY(g, w, h); }); const b = mesh(new THREE.BoxGeometry(1.4, 0.18, 1.2), [sm("#1e8449"), sm("#1e8449"), sm("#fff", { map: t }), sm("#1e8449"), sm("#1e8449"), sm("#1e8449")]); CAMISA.add(b); }
function holdShirt(ch) { ch.arms[0].rotation.set(-1.3, 0, 0.25); ch.arms[1].rotation.set(-1.3, 0, -0.25); ch.root.updateMatrixWorld(true); const a = handPos(ch, 0), b = handPos(ch, 1); CAMISA.visible = true; CAMISA.scale.setScalar(ch.scale * 1.1); CAMISA.position.copy(a).add(b).multiplyScalar(0.5); CAMISA.rotation.set(0, ch.root.rotation.y, 0); }
const jogoT = tvTex((g, w, h) => { g.fillStyle = "#1e8449"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 4; g.strokeRect(20, 20, w - 40, h - 40); g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w / 2, h - 20); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 6.3); g.stroke(); g.fillStyle = "#111"; g.fillRect(w / 2 - 110, 26, 220, 50); g.fillStyle = "#fff"; g.font = "bold 36px sans-serif"; g.textAlign = "center"; g.fillText("VERDÃO 1 x 0", w / 2, 64); });
const novelaT = tvTex((g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#8e2de2"); gr.addColorStop(1, "#ff4e8a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.fillText("NOVELA 💔", w / 2, 130); g.font = "bold 40px sans-serif"; g.fillText("🔊 VOLUME 100", w / 2, 210); });
const tvOn = (t) => { REF.tvScr.material.map = t; };
const MOON = prop(mesh(new THREE.SphereGeometry(3, 24, 16), new THREE.MeshBasicMaterial({ color: "#fff6d8", toneMapped: false }), false));
const STARS = Array.from({ length: 40 }, (_, i) => prop(mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), false)));
function nightSky(cx, cz) { MOON.visible = true; MOON.position.set(cx + 10, 30, cz - 60); STARS.forEach((s, i) => { s.visible = true; s.position.set(cx - 30 + ((i * 37.3) % 60), 16 + ((i * 13.7) % 22), cz - 55); }); }
const SPOOKY = { eyes: "happy", mouth: "smile" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
// sofa (house): seat facing +x toward the TV
function sofa(ch, dz, s = 1) { sitOn(ch, REF.sofa, Math.PI / 2, s); ch.root.position.z += dz; }
const SOFACAM = (k = 0) => C("house", [13.2, 5.2, 4.4], [6.4, 3.4, 4.0], [12.8, 5.0, 4.2], [6.4, 3.4, 4.0]);

// ===== P1 — the rule =====
S(0, "town", "night", 46, C("town", [2.0, 4.6, 15.0], [0, 3.2, 0], [1.6, 4.4, 13.5], [0, 3.4, 0]), (lt) => {
  nightSky(0, 0); const k = clamp((lt - c("volta") + 0.2) / 0.8, 0, 1); put(ze, "town", 0, lerp(-5, 0, k), 0, 0); idle(ze, lt); ze.face(SPOOKY); ghost(ze, GH);
  return [BP(V(0, 7.2, 0), "👻 volta toda noite", c("volta") - 0.1, { size: 40 })];
});
S(c("da") - 0.1, "town", "night", 42, C("town", [1.6, 6.0, 10.0], [0, 6.0, -10], [1.4, 5.8, 9.0], [0, 6.0, -10]), (lt) => {
  nightSky(0, -10); const t0 = c("da") - 0.1;
  return [BP(V(0, 7.8, -6), "🕛 00:00", 0.2, { kind: "gold", size: 64, life: c("ate") - t0 - 0.1 }), BP(V(0, 6.4, -6), "☀️ ...até o sol nascer", c("ate") - t0, { size: 40 })];
});
S(c("a") - 0.1, "town", "night", 42, C("town", [2.8, 5.0, 16.0], [0, 3.6, 0], [2.4, 4.8, 15.0], [0, 3.6, 0]), (lt) => {
  nightSky(0, 0); BALCAO.visible = true; BALCAO.position.set(0, 0, -1.2); put(padeiro, "town", 0, 0, -3.0, 0); idle(padeiro, lt); padeiro.extras.toque.visible = true; padeiro.face(SMILE);
  put(ze, "town", -3.0, 0, 0.8, 0.9); idle(ze, lt); ghost(ze, GH); put(cida, "town", 3.0, 0, 0.8, -0.9); idle(cida, lt); ghost(cida, GH);
  return [BP(V(0, 8.4, -1.2), "🕛 só pros fantasmas", c("so") - c("a") + 0.1, { kind: "gold", size: 36 })];
});
S(c("o", 2) - 0.1, "town", "night", 42, C("town", [-0.4, 6.0, 14.0], [-0.8, 3.0, 0], [-0.6, 5.6, 13.0], [-0.8, 3.0, 0]), (lt) => {
  nightSky(0, 0); MESA.visible = true; MESA.position.set(0, 0, 0); sitAt(ze, "town", -2.6, 1.6, 0, Math.PI / 2); idle(ze, lt, 0.3); ze.face(SPOOKY); ghost(ze, GH); ze.arms[1].rotation.set(-1.2, 0, 0);
  sitAt(amigo, "town", 2.6, 1.6, 0, -Math.PI / 2); idle(amigo, lt, 0.3); amigo.face(GRUMPY);
  const t0 = c("o", 2) - 0.1;
  return [B(ze, "Seu Zé 👻", 0.2, { kind: "green", size: 34, life: c("vinte") - t0 - 0.2 }), B(ze, "† há 20 anos", c("vinte") - t0, { size: 34, life: c("domino") - c("vinte") }), B(ze, "Bati! 🁫", c("domino") - t0, { kind: "gold", size: 38 })];
});
S(c("e") - 0.1, "house", "night", 42, F(cida, { d: 6.2, d1: 5.6, yaw: 0.5, dy: 0.3, ly: -0.6 }), (lt) => {
  tvOn(novelaT); put(cida, "house", 10.0, 0, 6.0, -1.9); idle(cida, lt); talk(cida, lt, ANGRY); ghost(cida, GH); point(cida, 1);
  const t0 = c("e") - 0.1;
  return [B(cida, "Dona Cida 👻", 0.2, { kind: "green", size: 34, life: c("reclamar") - t0 - 0.2 }), B(cida, "ABAIXA ESSE VOLUME! 😤", c("reclamar") - t0, { kind: "red", size: 34 })];
});
// ===== P2 — Tiago & vovô =====
S(c("eu") - 0.1, "bed", "night", 40, F(tiago, { d: 3.6, d1: 3.0, yaw: 0.4, dy: 0.3, ly: -0.4 }), (lt) => {
  sitBed(tiago, KS, -4, -4.6); idle(tiago, lt, 0.3); tiago.face(SMILE);
  return [B(tiago, "Tiago, 11 anos", 0.4, { kind: "green", size: 40 })];
});
S(c("o", 4) - 0.1, "town", "morning", 40, C("town", [2.6, 4.2, 11.0], [0, 3.0, 0], [2.2, 4.0, 10.0], [0, 3.0, 0]), (lt) => {
  put(vo, "town", 0, 0, 0, 0.2); idle(vo, lt); vo.face(JOY); put(tiago, "town", 1.6, 0, 0.6, -0.3, 0.6); idle(tiago, lt); tiago.face(JOY); tiago.arms[0].rotation.set(-2.6, 0, 0.3);
  return [BP(V(0.6, 6.6, 0), "📷 meu vô", 0.3, { size: 38, life: c("morreu", 2) - c("o", 4) - 0.2 }), BP(V(0.6, 6.6, 0), "🕊️ ano passado", c("morreu", 2) - c("o", 4), { size: 36 })];
});
S(c("mas") - 0.1, "bed", "night", 40, C("bed", [0.4, 5.4, 4.4], [4.5, 4.6, -6.4], [0.8, 5.2, 3.8], [4.5, 4.6, -6.4]), (lt) => {
  put(vo, "bed", 4.5, 0, -6.4, Math.PI * 0.1); idle(vo, lt); vo.face(SPOOKY); ghost(vo, GH); const kn = Math.sin(lt * 14) > 0.3; vo.arms[1].rotation.set(kn ? -2.0 : -1.7, 0, -0.2);
  const t0 = c("mas") - 0.1;
  return [BP(BX("bed", 4.5, 8.4, -6.4), "🕛 00:00", 0.2, { kind: "gold", size: 48, life: c("ele", 2) - t0 - 0.2 }), BP(BX("bed", 4.5, 8.4, -6.4), "toc toc 👻", c("bate") - t0, { size: 44 })];
});
S(c("a", 5) - 0.1, "house", "night", 54, SOFACAM(), (lt) => {
  tvOn(jogoT); sofa(vo, 1.2); idle(vo, lt, 0.3); vo.face(JOY); ghost(vo, GH); sofa(tiago, -1.2, KS); idle(tiago, lt, 0.3); tiago.face(JOY);
  if (lt % 2.4 > 1.6) { cheer(tiago, lt); cheer(vo, lt, 1); tiago.hips.position.y = vo.hips.position.y = 2; }
  return [BP(BX("house", 6.4, 7.6, 4), "⚽ nosso time", 0.3, { kind: "green", size: 38 })];
});
S(c("ele", 3) - 0.1, "house", "night", 44, C("house", [2.4, 5.0, -0.6], [2.6, 3.8, -7.0], [2.5, 4.8, -1.2], [2.6, 3.8, -7.0]), (lt) => {
  put(vo, "house", 2.6, 0, -7.0, 0.1); idle(vo, lt); vo.face(SPOOKY); ghost(vo, GH); holdCup(vo, 1); ghostObj(XICARA, GH);
  return [B(vo, "☕ + 🥛 = do jeito do vô", c("cafe") - c("ele", 3) + 0.2, { size: 34 })];
});
S(c("e", 2) - 0.1, "house", "night", 54, SOFACAM(), (lt) => {
  tvOn(jogoT); sofa(vo, 1.2); laugh(vo, lt); vo.hips.position.y = 2; ghost(vo, GH); sofa(tiago, -1.2, KS); idle(tiago, lt, 0.3);
  const t0 = c("e", 2) - 0.1, tf = c("finjo") - t0; tiago.face(lt > tf ? { eyes: "happy", mouth: "grin" } : SMILE);
  return [B(vo, "...e aí o papagaio disse 😂", 0.2, { size: 30, life: tf - 0.2 }), B(tiago, "hahaha 😅", tf, { size: 36 })];
});
// ===== P3 — the rule nobody likes =====
S(c("mas", 2) - 0.1, "town", "night", 44, C("town", [1.4, 5.2, 13.0], [0, 4.8, 0], [1.2, 5.6, 12.0], [0, 5.4, 0]), (lt) => {
  nightSky(0, 0); put(ze, "town", -1.6, 0, -1, 0.3); idle(ze, lt); ghost(ze, GH); ze.face(SPOOKY); put(cida, "town", 1.6, 0, -1, -0.3); idle(cida, lt); ghost(cida, GH); cida.face(SPOOKY);
  const t0 = c("mas", 2) - 0.1;
  return [BP(V(0, 8.4, 0), "⚠️ A REGRA", 0.3, { kind: "red", size: 46, life: c("os") - t0 - 0.3 }), BP(V(0, 8.4, 0), "voltam enquanto alguém precisa deles 💭", c("os") - t0, { size: 30 })];
});
S(c("e", 3) - 0.1, "town", "night", 42, C("town", [0.8, 3.8, 12.5], [0, 2.8, 0], [0.6, 3.6, 11.5], [0, 2.8, 0]), (lt) => {
  const t0 = c("e", 3) - 0.1, tm = c("maos") - t0, tp = c("pes") - t0; nightSky(0, 0); put(vo, "town", 0, 0, 0, 0.1); idle(vo, lt); vo.face({ eyes: "open", mouth: "smile", brows: "sad" });
  const base = lerp(GH, 0.45, clamp(lt / 2, 0, 1)); ghost(vo, base); ghostObj(vo.arms[0], lt > tm ? 0.12 : base); ghostObj(vo.arms[1], lt > tm ? 0.12 : base); ghostObj(vo.legs[0], lt > tp ? 0.12 : base); ghostObj(vo.legs[1], lt > tp ? 0.12 : base);
  return [B(vo, "as mãos... 🫥", tm, { size: 34, life: tp - tm }), B(vo, "os pés... 🫥", tp, { size: 34 })];
});
S(c("um") - 0.1, "house", "night", 42, C("house", [4.8, 4.6, 4.2], [12.0, 4.2, 4.0], [5.4, 4.6, 4.2], [12.0, 4.2, 4.0]), (lt) => {
  tvOn(jogoT); put(vo, "house", 10.4, 0, 4.0, -Math.PI / 2); idle(vo, lt); vo.face(SPOOKY); ghost(vo, 0.28);
  return [BP(BX("house", 11.6, 7.8, 4), "📺 através dele", c("televisao") - c("um") + 0.2, { size: 36 })];
});
S(c("eu", 4) - 0.1, "bed", "night", 40, C("bed", [0.6, 5.0, 6.4], [2.2, 3.4, -3.6], [0.8, 4.8, 5.8], [2.2, 3.4, -3.6]), (lt) => {
  put(tiago, "bed", 0.8, 0, -3.0, 0.9, KS); idle(tiago, lt, 0.3); put(vo, "bed", 3.6, 0, -4.4, -0.9); idle(vo, lt); ghost(vo, 0.4);
  const t0 = c("eu", 4) - 0.1, ts = c("ele", 5) - t0, tm = c("mas", 3) - t0;
  tiago.face(lt < ts ? { eyes: "sad", mouth: "flat", brows: "sad" } : { eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.4 }); if (lt > ts) talk(vo, lt, { eyes: "happy", mouth: "smile" }); else vo.face(SMILE);
  return [B(tiago, "Vô, você tá indo embora?", c("vo") - t0, { size: 30, life: ts - (c("vo") - t0) }), B(vo, "Eu tô cansado, Tiago.", ts + 0.3, { size: 30, life: tm - ts - 0.3 }), B(vo, "Mas eu volto enquanto você me chamar. 💚", tm, { size: 28 })];
});
S(c("foi") - 0.1, "bed", "night", 38, F(tiago, { d: 3.2, d1: 2.7, yaw: 0.4, dy: 0.2, ly: -0.3 }), (lt) => {
  sitBed(tiago, KS, -4, -4.6, 0.4); idle(tiago, lt, 0.3); tiago.face(TEARS);
  const t0 = c("foi") - 0.1;
  return [B(tiago, "Ele voltava por mim... 💔", c("ele", 8) - t0, { size: 32 })];
});
// ===== P4 — letting go =====
S(c("na", 3) - 0.1, "house", "night", 40, C("house", [2.2, 4.6, -1.0], [2.6, 3.0, -7.0], [2.3, 4.4, -1.6], [2.6, 3.0, -7.0]), (lt) => {
  put(tiago, "house", 2.6, 0, -7.0, 0.1, KS); idle(tiago, lt); tiago.face(SMILE); holdCup(tiago, 1);
  return [B(tiago, "☕ do jeito dele", c("do", 4) - c("na", 3), { size: 34 })];
});
S(c("e", 5) - 0.1, "town", "night", 44, C("town", [0.2, 4.8, 14.5], [0, 3.4, 0.6], [0.2, 4.6, 13.5], [0, 3.4, 0.6]), (lt) => {
  nightSky(0, 0); put(tiago, "town", -1.4, 0, 1.0, 0.9, KS); idle(tiago, lt); holdCup(tiago, 1); tiago.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  put(vo, "town", 1.4, 0, 0.6, -0.9); idle(vo, lt); vo.face({ eyes: "open", mouth: "flat", brows: "sad" }); ghost(vo, 0.45);
  const t0 = c("e", 5) - 0.1;
  return [B(tiago, "Vô, pode descansar.", c("vo", 2) - t0, { size: 32, life: c("eu", 9) - c("vo", 2) }), B(tiago, "Eu tô bem. 💚", c("eu", 9) - t0, { kind: "gold", size: 38 })];
});
S(c("ele", 9) - 0.1, "town", "night", 44, C("town", [0.2, 4.8, 14.5], [0, 3.4, 0.6], [0.2, 4.6, 13.5], [0, 3.4, 0.6]), (lt) => {
  const t0 = c("ele", 9) - 0.1, tt = c("tirou") - t0, tc = c("colocou") - t0; nightSky(0, 0); put(tiago, "town", -1.4, 0, 1.0, 0.9, KS); idle(tiago, lt); tiago.face({ eyes: "sad", mouth: "smile", tears: 0.6 });
  put(vo, "town", 1.4, 0, 0.6, -0.9); idle(vo, lt); vo.face({ eyes: "closed", mouth: "smile" }); ghost(vo, 0.45);
  if (lt > tt && lt < tc + 0.4) { holdShirt(vo); } else if (lt >= tc + 0.4) { holdShirt(tiago); }
  return [B(vo, "...", 0.2, { size: 44, life: tt - 0.2 })];
});
S(c("e", 7) - 0.1, "town", "morning", 46, C("town", [2.4, 4.0, 14.0], [0, 6.0, -2], [2.6, 5.0, 15.0], [0, 10.0, -2]), (lt) => {
  const k = clamp(lt / 3.2, 0, 1); put(vo, "town", 0, k * 7, -2, 0); idle(vo, lt); vo.face(JOY); ghost(vo, lerp(0.5, 0.05, k)); wave(vo, lt);
  put(tiago, "town", 1.4, 0, 1.6, Math.PI - 0.3, KS); idle(tiago, lt); holdShirt(tiago); tiago.face({ eyes: "happy", mouth: "smile", tears: 0.5 }); glowFlow(BX("town", 0, 0.5, -2), BX("town", 0, 12, -2), lt);
  return [BP(V(0, 4.2, -2), "☀️ 😊", c("sorrindo") - c("e", 7) - 0.2, { size: 46 })];
});
S(c("hoje") - 0.1, "field", "day", 42, C("field", [19.5, 5.0, 8.0], [31.5, 4.0, 0], [20.5, 5.0, 7.0], [31.5, 4.0, 0]), (lt) => {
  put(tiago2, "field", 31, 0, 0, -Math.PI / 2 - 0.5, KS); cheer(tiago2, lt); tiago2.face(JOY); put(fan1, "field", 33, 0, -3, -Math.PI / 2 - 0.4); cheer(fan1, lt, 1); fan1.face(JOY); put(fan2, "field", 33, 0, 3, -Math.PI / 2 - 0.6); cheer(fan2, lt, 2); fan2.face(JOY);
  return [B(tiago2, "a camisa dele 💚", 0.4, { kind: "green", size: 36 })];
});
S(c("e", 8) - 0.1, "bed", "night", 40, F(tiago, { d: 4.6, d1: 4.0, yaw: 0.55, dy: 0.8, ly: -0.2 }), (lt) => {
  sitBed(tiago, KS, -4, -4.6); tiago.neck.rotation.z = 0.35; tiago.face({ eyes: "closed", mouth: "smile" });
  return [BP(BX("bed", -4, REF.mattress + 3.4, -4.6), "🕛 00:00 💤", 0.3, { size: 40 })];
});
S(c("porque") - 0.1, "town", "night", 46, C("town", [1.6, 3.0, 13.0], [0, 6.0, -6], [1.4, 3.0, 12.0], [0, 7.6, -6]), (lt) => {
  nightSky(0, -6); put(tiago2, "town", 0.6, 0, 3, Math.PI, KS); idle(tiago2, lt); tiago2.neck.rotation.x = -0.4; put(vo, "town", -1.0, 9, -8, 0.2); idle(vo, lt); vo.face(JOY); ghost(vo, 0.25);
  const t0 = c("porque") - 0.1;
  return [BP(V(0, 9.0, -4), "eles voltam até a gente estar pronto ✨", c("eles") - t0, { size: 30 })];
});
S(c("e", 9) - 0.1, "town", "morning", 42, C("town", [1.6, 4.0, 12.0], [0, 2.6, 2.0], [2.2, 4.4, 13.0], [0, 2.8, 2.0]), (lt) => {
  put(tiago2, "town", 0, 0, 2.2, 0, KS); idle(tiago2, lt); tiago2.face(JOY);
  const t0 = c("e", 9) - 0.1;
  return [BP(V(0, 6.0, 2), "Quem você esperaria na janela? 🌙", 0.3, { size: 32, life: c("se") - t0 - 0.3 }), BP(V(0, 1.6, 3), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
