// ===== CONGELA NO GOL — shouting "gol" freezes everyone for five seconds =====
const KEEP_CASE = new Set(["gui"]);
window.KIDNAME = "GUI";
const gui = addCh(makeChar({ skin: "#e0ac7e", hair: "spiky", hairColor: "#c0392b", shirtColor: "#27ae60", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 801 }));
const irma = addCh(makeChar({ skin: "#e0ac7e", hair: "pigtails", hairColor: "#c0392b", lashes: true, shirtColor: "#e84393", pants: "#2c3e50", shoes: "#fff", seed: 802 }));
const torc = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#111", shirtColor: "#27ae60", sleeves: "short", pants: "#34495e", shoes: "#fff", seed: 803 }));
const ped1 = addCh(makeChar({ skin: "#f0c49a", hair: "long", hairColor: "#e0b060", lashes: true, shirtColor: "#3498db", pants: "#2c3e50", shoes: "#fff", seed: 804 }));
const ped2 = addCh(makeChar({ skin: "#c48a5e", hair: "slick", hairColor: "#2a1a0e", shirtColor: "#e67e22", sleeves: "long", pants: "#7f8c8d", shoes: "#2a1a0a", seed: 805 }));
const ped3 = addCh(makeChar({ skin: "#6f4a32", hair: "curly", hairColor: "#111", shirtColor: "#9b59b6", pants: "#2c3e50", shoes: "#fff", seed: 806 }));
const dent = addCh(makeChar({ skin: "#efc39b", hair: "short", hairColor: "#7a4a2a", glasses: true, shirtColor: "#ffffff", sleeves: "long", pants: "#ffffff", shoes: "#fff", seed: 807 }));
const carteiro = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#111", shirtColor: "#f1c40f", sleeves: "short", pants: "#1f3a93", shoes: "#2a1a0a", seed: 808 }));
const vovo = addCh(makeChar({ skin: "#efc39b", hair: "bun", hairColor: "#e8e8e8", glasses: true, lashes: true, shirtColor: "#e17055", sleeves: "long", pants: "#6c5ce7", shoes: "#5a3a2a", seed: 809 }));
const padre = addCh(makeChar({ skin: "#f0c49a", hair: "short", hairColor: "#bbb", shirtColor: "#1a1a1a", sleeves: "long", pants: "#1a1a1a", shoes: "#111", seed: 810 }));
const noiva = addCh(makeChar({ skin: "#d8a171", hair: "long", hairColor: "#3a2414", lashes: true, shirtColor: "#fdfdfd", sleeves: "long", pants: "#fdfdfd", shoes: "#fff", seed: 811 }));
const noivo = addCh(makeChar({ skin: "#8a5a3a", hair: "slick", hairColor: "#111", shirtColor: "#2c3e50", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 812 }));
const kidA = addCh(makeChar({ skin: "#f0c49a", hair: "curly", hairColor: "#e0b060", shirtColor: "#3498db", pants: "#2c3e50", shoes: "#fff", seed: 813 }));
const kidB = addCh(makeChar({ skin: "#6f4a32", hair: "pigtails", hairColor: "#111", lashes: true, shirtColor: "#f1c40f", pants: "#2c3e50", shoes: "#fff", seed: 814 }));
const atac = addCh(makeChar({ skin: "#8a5a3a", hair: "spiky", hairColor: "#111", shirtColor: "#27ae60", sleeves: "short", pants: "#ffffff", shoes: "#111", seed: 815 }));
const goleiro = addCh(makeChar({ skin: "#f0c49a", hair: "short", hairColor: "#7a4a2a", shirtColor: "#c0392b", sleeves: "long", pants: "#111", shoes: "#111", seed: 816 }));
{ const t = rbm(0.3, 0.08, 0.32, sm("#ff6b8a"), 0.04); t.position.set(0, 0.28, 0.66); t.rotation.x = 0.5; addExtra(gui, "lingua", t); }
{ const H = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 20, Math.PI), sm("#222")); band.position.y = 0.35; H.add(band); for (const s of [-1, 1]) { const e = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14), sm("#e74c3c")); e.rotation.z = Math.PI / 2; e.position.set(s * 0.85, 0.3, 0); H.add(e); } addExtra(dent, "fone", H); }
{ const c_ = rbm(0.5, 0.18, 0.1, sm("#ffffff"), 0.02); c_.position.set(0, -0.95, 0.5); addExtra(padre, "gola", c_); }
const BX = (set, x, y, z) => V(X[set] + x, y, z);
// ---------- freeze look ----------
const TINTED = [];
function tintObj(obj, col = "#1d3d6b") { obj.traverse((m) => { if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) { if (!mt.emissive) continue; if (!mt.userData.t0) { mt.userData.t0 = mt.emissive.clone(); TINTED.push(mt); } mt.emissive.set(col); } }); }
RESETS.push(() => { for (const mt of TINTED) mt.emissive.copy(mt.userData.t0); });
const frost = (...chs) => chs.forEach((ch) => tintObj(ch.root));
const fz = (lt, ft) => Math.min(lt, ft);
function countdown(pos, t0, size = 64) { return [5, 4, 3, 2, 1].map((n, i) => BP(pos, "❄️ " + n, t0 + i * 0.9, { kind: "red", size, life: 0.85 })); }
// ---------- props ----------
function mkPudim() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.4, 18), sm("#f4c56a", { roughness: 0.4 })); b.position.y = 0.2; g.add(b); const t = mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.1, 18), sm("#8a4a12", { roughness: 0.3 })); t.position.y = 0.43; g.add(t); const p = mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.06, 20), sm("#ffffff")); p.position.y = 0.0; g.add(p); return prop(g); }
const PUDINS = Array.from({ length: 6 }, mkPudim);
function holdPudim(ch, i = 0, side = 1) { ch.arms[side].rotation.set(-1.4, 0, side ? -0.1 : 0.1); ch.root.updateMatrixWorld(true); const p = handPos(ch, side); const P = PUDINS[i]; P.visible = true; P.scale.setScalar(ch.scale * 1.1); P.position.copy(p).add(V(0, 0.15, 0)); }
const MESAC = prop(new THREE.Group());
{ const w = sm("#e8e2d0"); const top = rbm(9, 0.25, 2.4, w, 0.05); top.position.y = 2.4; MESAC.add(top); for (const x of [-4, 4]) for (const z of [-1, 1]) { const l = rbm(0.2, 2.4, 0.2, sm("#999"), 0.03); l.position.set(x, 1.2, z); MESAC.add(l); }
  for (const z of [-2.0, 2.0]) { const b = rbm(9, 0.3, 0.9, sm("#c0392b"), 0.05); b.position.set(0, 1.5, z); MESAC.add(b); } }
const MESAY = 2.53;
function sitBench(ch, x, z, ry, s = KS) { put(ch, "town", x, 1.65 + 0.47 * s - 2 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; }
const DESKS = [0, 1].map(() => { const g = new THREE.Group(); const t = rbm(2.4, 0.15, 1.6, sm("#d9a066"), 0.03); t.position.y = 2.3; g.add(t); for (const x of [-1, 1]) { const l = rbm(0.12, 2.3, 1.2, sm("#777"), 0.02); l.position.set(x, 1.15, 0); g.add(l); } const pp = rbm(1.0, 0.02, 1.2, sm("#ffffff"), 0.01); pp.position.y = 2.39; g.add(pp); const st = rbm(1.2, 1.4, 1.2, sm("#2c3e50"), 0.05); st.position.set(0, 0.7, -1.6); g.add(st); return prop(g); });
const SIGNB = prop(new THREE.Group());
const signTex = {};
function signBoard(set, x, z, txt, bg = "#ffffff", fg = "#c0392b", w = 6, h = 2) { SIGNB.visible = true; SIGNB.position.set(X[set] + x, 0, z); if (SIGNB.userData.txt !== txt) { SIGNB.clear(); const pst = rbm(0.2, 4.4, 0.2, sm("#555"), 0.02); pst.position.y = 2.2; SIGNB.add(pst); const tx = signTex[txt] || (signTex[txt] = signT(txt, bg, fg)); const p = mesh(new THREE.PlaneGeometry(w, h), sm("#fff", { map: tx }), false); p.position.set(0, 4.4 + h / 2, 0.12); SIGNB.add(p); const bk = rbm(w + 0.2, h + 0.2, 0.15, sm("#333"), 0.03); bk.position.set(0, 4.4 + h / 2, 0); SIGNB.add(bk); SIGNB.userData.txt = txt; } }
const CARTAS = Array.from({ length: 5 }, () => prop(rbm(0.7, 0.45, 0.05, sm("#fdf6e3"), 0.01)));
const COLHER = prop(new THREE.Group());
{ const h = rbm(0.08, 0.08, 1.2, sm("#cfd6dc", { metalness: 0.8, roughness: 0.3 }), 0.02); COLHER.add(h); const b = mesh(new THREE.SphereGeometry(0.2, 10, 8), sm("#cfd6dc", { metalness: 0.8, roughness: 0.3 })); b.scale.y = 0.4; b.position.z = 0.65; COLHER.add(b); const f = mesh(new THREE.SphereGeometry(0.16, 10, 8), sm("#4a2a14")); f.position.set(0, 0.12, 0.65); COLHER.add(f);
  for (let i = 0; i < 6; i++) { const g_ = mesh(new THREE.SphereGeometry(0.07, 6, 4), sm("#3a1e0c")); g_.position.set(Math.sin(i * 2.1) * 0.25, 0.4 + i * 0.12, 0.65 + Math.cos(i * 1.7) * 0.15); COLHER.add(g_); } }
const ARCO = prop(new THREE.Group());
{ const m = sm("#ffffff"); for (const x of [-2.4, 2.4]) { const p = rbm(0.3, 6, 0.3, m, 0.05); p.position.set(x, 3, 0); ARCO.add(p); } const t = mesh(new THREE.TorusGeometry(2.4, 0.18, 8, 24, Math.PI), m); t.position.y = 6; ARCO.add(t);
  for (let i = 0; i < 14; i++) { const f = mesh(new THREE.SphereGeometry(0.28, 8, 6), sm(["#ff7eb3", "#ffffff", "#ffd23f"][i % 3])); const a = (i / 13) * Math.PI; f.position.set(Math.cos(a) * 2.4, 6 + Math.sin(a) * 2.4, 0.15); ARCO.add(f); } }
// crowd on the bleachers (field)
const CROWD = prop(new THREE.Group());
const FANS = [];
{ const cols = ["#27ae60", "#27ae60", "#ffffff", "#c0392b", "#27ae60", "#f1c40f"]; const skins = ["#f0c49a", "#c48a5e", "#8a5a3a", "#e0ac7e"]; let k = 0;
  for (let i = 0; i < 4; i++) for (let z = -18; z <= 18; z += 1.6) { const g = new THREE.Group(); const b = rbm(1.0, 1.4, 0.9, sm(cols[k % cols.length]), 0.1); b.position.y = 0.7; g.add(b); const h = rbm(0.8, 0.8, 0.8, sm(skins[k % skins.length]), 0.15); h.position.y = 1.85; g.add(h);
    const arm = rbm(0.3, 1.1, 0.3, sm(cols[k % cols.length]), 0.06); arm.position.set(0, 1.9, 0.6); g.add(arm); const arm2 = arm.clone(); arm2.position.z = -0.6; g.add(arm2);
    g.position.set(36 + i * 4 + 0.6, 1.2 + i * 1.2, z + (i % 2) * 0.8); g.userData.ph = k * 0.77; CROWD.add(g); FANS.push(g); k++; } }
function crowd(lt, frozen = false, ft = 0) { CROWD.visible = true; CROWD.position.x = X.field; const t = frozen ? ft : lt; for (const g of FANS) { g.position.y = 1.2 + Math.round((g.position.x - 36.6) / 4) * 1.2 + Math.abs(Math.sin(t * 7 + g.userData.ph)) * 0.6; } if (frozen) tintObj(CROWD); }
const tvGui = tvTex((g, w, h) => { g.fillStyle = "#43a047"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(0, h * 0.72, w, 4); g.fillStyle = "#27ae60"; g.fillRect(w / 2 - 34, 110, 68, 80); g.fillStyle = "#e0ac7e"; g.fillRect(w / 2 - 30, 58, 60, 52); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 34, 48, 68, 16); g.fillStyle = "#2c3e50"; g.fillRect(w / 2 - 30, 190, 24, 60); g.save(); g.translate(w / 2 + 18, 190); g.rotate(-0.9); g.fillRect(0, 0, 24, 60); g.restore(); g.fillStyle = "#ff6b8a"; g.fillRect(w / 2 - 6, 98, 12, 14); g.font = "40px sans-serif"; g.fillText("🍮", w / 2 + 40, 140); g.fillStyle = "#e53935"; g.fillRect(16, 16, 150, 44); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.fillText("● AO VIVO", 24, 48); g.fillStyle = "rgba(0,0,0,0.6)"; g.fillRect(0, h - 62, w, 62); g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("❄️ QUEM É ESSE MENINO? 🍮", w / 2, h - 20); });
const FOTO = prop(new THREE.Group());
{ const t = cvTex(384, 480, (g, w, h) => { g.fillStyle = "#43a047"; g.fillRect(0, 0, w, h); g.fillStyle = "#27ae60"; g.fillRect(w / 2 - 50, 150, 100, 120); g.fillStyle = "#e0ac7e"; g.fillRect(w / 2 - 45, 72, 90, 78); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 50, 58, 100, 22); g.fillStyle = "#ff6b8a"; g.fillRect(w / 2 - 9, 132, 18, 22); g.fillStyle = "#111"; g.fillRect(w / 2 - 25, 100, 12, 12); g.fillRect(w / 2 + 13, 100, 12, 12); g.fillStyle = "#2c3e50"; g.fillRect(w / 2 - 45, 270, 36, 90); g.save(); g.translate(w / 2 + 26, 270); g.rotate(-0.9); g.fillRect(0, 0, 36, 90); g.restore(); g.font = "64px sans-serif"; g.fillText("🍮", w / 2 + 56, 200);
    g.fillStyle = "#fffbe8"; g.fillRect(0, h - 90, w, 90); g.fillStyle = "#c0392b"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("LADRÃO DE", w / 2, h - 50); g.fillText("SOBREMESA 🍮", w / 2, h - 12); });
  const fr = rbm(3.4, 4.2, 0.2, sm("#8e5b34"), 0.05); FOTO.add(fr); const p = mesh(new THREE.PlaneGeometry(3.0, 3.8), sm("#fff", { map: t }), false); p.position.z = 0.11; FOTO.add(p); }
const PAREDE = prop(rbm(16, 10, 0.5, sm("#f6e7c8"), 0.05));
const tvOn = (t) => { REF.tvScr.material.map = t; };

// ===== P1 — the rule =====
S(0, "town", "day", 46, C("town", [2.4, 5.0, 16.0], [0, 3.0, 0], [2.0, 4.8, 15.0], [0, 3.0, 0]), (lt) => {
  const ft = c("congela") - 0.1, t = fz(lt, ft);
  put(torc, "town", 0, 0, 1.0, 0); cheer(torc, t); torc.face(lt > c("gol") - 0.2 ? { eyes: "squint", mouth: "laugh" } : SMILE);
  put(ped1, "town", -3.6 + t * 1.0, 0, -1.0, Math.PI / 2); walk(ped1, t); put(ped2, "town", 3.6 - t * 0.8, 0, 2.6, -Math.PI / 2); walk(ped2, t, 1.2); put(ped3, "town", -2.2, 0, 4.0 - t * 0.5, Math.PI); walk(ped3, t, 0.9);
  if (lt > ft) frost(torc, ped1, ped2, ped3);
  return [B(torc, "GOOOL! ⚽", c("gol") - 0.15, { kind: "red", size: 46 }), BP(V(0, 9.0, 0), "❄️ CONGELA!", c("congela") - 0.1, { kind: "gold", size: 48 })];
});
S(c("por") - 0.1, "town", "day", 40, F(ped1, { d: 5.2, d1: 4.6, yaw: 0.5, dy: 0.2, ly: -0.4 }), (lt) => {
  put(ped1, "town", -1.2, 0, -1.0, Math.PI / 2 - 0.6); walk(ped1, 0.6); ped1.face({ eyes: "wide", mouth: "o" }); ped1.arms[1].rotation.set(-0.7, 0, -0.6); frost(ped1);
  const t0 = c("por") - 0.1;
  return [...countdown(BX("town", -1.2, 7.2, -1.0), 0.2, 56), B(ped1, "😶", c("nem") - t0, { size: 40 })];
});
S(c("por", 2) - 0.1, "town", "day", 44, C("town", [1.4, 5.4, 19.0], [0, 5.2, 0], [1.0, 5.2, 18.0], [0, 5.2, 0]), (lt) => {
  signBoard("town", 0, 0, "🚫 GOL NO ÔNIBUS 🚌", "#ffffff", "#c0392b", 7, 2.4);
  return [BP(BX("town", 0, 8.6, 0), "🚫 PROIBIDO", 0.3, { kind: "red", size: 48 })];
});
S(c("e", 2) - 0.1, "town", "day", 42, C("town", [1.6, 4.8, 9.5], [0, 3.0, 0], [1.2, 4.6, 8.8], [0, 3.0, 0]), (lt) => {
  put(dent, "town", 1.2, 0, 0, -0.9); idle(dent, lt); dent.extras.fone.visible = true; dent.face({ eyes: "happy", mouth: "smile" }); dent.arms[1].rotation.set(-1.3, 0, -0.3);
  put(ped2, "town", -1.0, 0, 0.4, 0.9); ped2.root.rotation.x = -0.25; idle(ped2, lt); ped2.face({ eyes: "wide", mouth: "open" });
  return [B(dent, "🦷 Dentista 🎧", 0.3, { kind: "green", size: 34 })];
});
// ===== P2 — Gui =====
S(c("eu") - 0.1, "town", "day", 40, F(gui, { d: 4.0, d1: 3.4, yaw: 0.2, dy: 0.2, ly: -0.6 }), (lt) => {
  put(gui, "town", 0, 0, 2.4, 0, KS); idle(gui, lt); const t0 = c("eu") - 0.1; gui.face(lt > c("descobri") - t0 ? { eyes: "squint", mouth: "smirk" } : SMILE);
  return [B(gui, "Gui, 11 anos", c("gui") - t0, { kind: "green", size: 36, life: c("descobri") - c("gui") }), B(gui, "😏 o poder do GOL", c("poder") - t0, { kind: "gold", size: 36 })];
});
// cantina
S(c("na") - 0.1, "town", "day", 46, C("town", [0, 7.6, 13.0], [0, 2.4, 0], [0, 7.2, 12.0], [0, 2.4, 0]), (lt) => {
  const t0 = c("na") - 0.1, ft = c("gol", 3) - t0 + 0.2, t = fz(lt, ft);
  MESAC.visible = true; MESAC.position.set(X.town, 0, 0);
  const kids = [[kidA, -2.6, -2.0, 0], [kidB, 0.4, -2.0, 0], [ped3, 3.0, -2.0, 0], [irma, -1.2, 2.0, Math.PI]];
  kids.forEach(([k, x, z, ry], i) => { sitBench(k, x, z, ry, k === ped3 ? 0.8 : KS); idle(k, t, 0.3); k.face(lt > ft ? { eyes: "wide", mouth: "o" } : SMILE); if (lt > ft) frost(k); });
  const xs = [-2.6, 0.4, 3.0, -1.2], zs = [-0.6, -0.6, -0.6, 0.6], k = clamp((lt - ft - 0.3) / 2.2, 0, 1);
  xs.forEach((x, i) => { const P = PUDINS[i]; P.visible = true; P.scale.setScalar(1); const kk = clamp(k * 4 - i, 0, 1); P.position.set(X.town + lerp(x, 4.0, kk), MESAY + 0.02 + kk * 0.3 * (1 - kk) * 4 + (kk > 0.99 ? i * 0.46 : 0), lerp(zs[i], 1.6, kk)); });
  put(gui, "town", lerp(-4.6, 4.0, clamp((lt - ft) / 2.4, 0, 1)), 0, 3.0, lt > ft ? Math.PI / 2 : 0, KS); if (lt > ft) walk(gui, lt, 1.3); else { idle(gui, lt); cheer(gui, lt); } gui.face({ eyes: "squint", mouth: "grin" });
  return [B(gui, "GOL! ⚽", c("gol", 3) - t0, { kind: "red", size: 44, life: 1.0 }), BP(BX("town", 4.0, 5.6, 1.6), "🍮 x4", c("sobremesa") - t0, { kind: "gold", size: 40 })];
});
// prova (house living area)
S(c("na", 2) - 0.1, "town", "day", 44, C("town", [-0.6, 6.0, 10.5], [-0.6, 2.8, 0], [-0.6, 5.8, 10.0], [-0.6, 2.8, 0]), (lt) => {
  const t0 = c("na", 2) - 0.1, ft = c("gol", 4) - t0 + 0.15;
  DESKS.forEach((d, i) => { d.visible = true; d.position.set(X.town - 2.4 + i * 3.6, 0, 1.6); });
  const sit = (ch, x) => { put(ch, "town", x, 1.4 + 0.47 * KS - 2 * KS, 0, 0, KS); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; };
  sit(gui, -2.4); sit(kidA, 1.2); idle(kidA, fz(lt, ft), 0.3); kidA.arms[1].rotation.set(-1.2, 0, -0.1); kidA.face(lt > ft ? { eyes: "wide", mouth: "o" } : { eyes: "open", mouth: "flat" }); if (lt > ft) frost(kidA);
  const k = clamp((lt - ft - 0.2) / 0.6, 0, 1); gui.root.rotation.z = -0.5 * k; gui.root.position.x += 0.9 * k; gui.face(lt > ft ? { eyes: "squint", mouth: "smirk" } : { eyes: "open", mouth: "wobble" });
  return [BP(BX("town", -0.6, 6.0, 1.6), "📝 PROVA", 0.2, { size: 38, life: ft - 0.4 }), B(gui, "GOL! ⚽", ft - 0.15, { kind: "red", size: 40, life: 0.9 }), B(gui, "👀📝", ft + 0.9, { size: 40 })];
});
// sister
S(c("quando", 2) - 0.1, "town", "day", 44, C("town", [3.2, 4.6, 13.0], [0, 2.8, 0], [2.8, 4.4, 12.0], [0, 2.8, 0]), (lt) => {
  const t0 = c("quando", 2) - 0.1, ft = c("gol", 5) - t0 + 0.1, t = fz(lt, ft);
  put(irma, "town", -4.0 + t * 1.6, 0, 0.4, Math.PI / 2, KS); walk(irma, t, 1.6); irma.arms[1].rotation.set(-2.6, 0, -0.2); irma.face(ANGRY); if (lt > ft) frost(irma);
  const gone = lt > c("sumia") - t0; put(gui, "town", 2.2 + (gone ? 30 : 0), 0, 0.4, -Math.PI / 2 + 0.6, KS); idle(gui, lt); gui.face(lt > ft ? { eyes: "squint", mouth: "grin" } : { eyes: "wide", mouth: "o" });
  return [B(irma, "GUIII! 😡", 0.2, { kind: "red", size: 36, life: ft - 0.4 }), BP(BX("town", 2.2, 4.0, 0.4), "GOL! ⚽", ft - 0.15, { kind: "red", size: 40, life: c("sumia") - t0 - ft + 0.1 }), BP(BX("town", 2.2, 3.0, 0.4), "💨", c("sumia") - t0, { size: 64 })];
});
// ===== P3 — chaos =====
S(c("a", 4) - 0.1, "town", "day", 48, C("town", [0, 9.0, 18.0], [0, 2.4, 0], [0, 8.0, 16.0], [0, 2.4, 0]), (lt) => {
  put(ped1, "town", -4, 0, 0, 0.6); walk(ped1, 0.4); put(ped2, "town", 3.6, 0, -2, -0.5); cheer(ped2, 0.3); put(torc, "town", 0.4, 0, 3, 0.2); walk(torc, 1.1); torc.arms[0].rotation.set(-2.9, 0, 0.4);
  put(dent, "town", -1.8, 0, -4, 0.2); point(dent, 1); put(kidA, "town", 2.0, 0, 4.4, -0.4, KS); walk(kidA, 0.7); [ped1, ped2, torc, dent, kidA].forEach((ch) => { ch.face({ eyes: "wide", mouth: "o" }); frost(ch); });
  return [BP(V(0, 8.0, 0), "🌀 CAOS ❄️", 0.3, { kind: "gold", size: 48 })];
});
S(c("o", 4) - 0.1, "town", "day", 42, C("town", [2.0, 4.8, 11.0], [0, 4.0, 0], [1.6, 4.8, 10.0], [0, 4.0, 0]), (lt) => {
  put(carteiro, "town", 0, 2.4, 0, 0.3); carteiro.legs[0].rotation.x = -0.9; carteiro.legs[1].rotation.x = 0.7; carteiro.arms[0].rotation.set(-2.6, 0, 0.5); carteiro.arms[1].rotation.set(-0.8, 0, -0.8); carteiro.face({ eyes: "wide", mouth: "open" }); frost(carteiro);
  CARTAS.forEach((cc, i) => { cc.visible = true; cc.position.set(X.town - 1.6 + i * 0.8, 6.8 + Math.sin(i * 1.9) * 0.8, 0.4); cc.rotation.set(i * 0.7, i * 1.1, i * 0.4); });
  return [B(carteiro, "📮 ❄️", 0.3, { size: 40 })];
});
S(c("a", 5) - 0.1, "house", "day", 40, LZ(() => C("house", [1.8, REF.tableTop + 3.4, -4.6], [-0.3, REF.tableTop + 1.8, 3.0], [1.6, REF.tableTop + 3.2, -4.0], [-0.3, REF.tableTop + 1.8, 3.0])), (lt) => {
  sitOn(vovo, REF.chairLily, Math.PI, 1); vovo.arms[1].rotation.set(-2.4, 0, -0.1); vovo.face({ eyes: "wide", mouth: "open" }); frost(vovo);
  vovo.root.updateMatrixWorld(true); COLHER.visible = true; COLHER.position.copy(handPos(vovo, 1)); COLHER.rotation.set(0.4, Math.PI, 0);
  return [B(vovo, "🥄 feijão no ar ❄️", 0.3, { size: 34 })];
});
S(c("o", 5) - 0.1, "town", "day", 42, C("town", [1.6, 4.8, 12.0], [0, 3.6, -0.6], [1.2, 4.6, 11.0], [0, 3.6, -0.6]), (lt) => {
  ARCO.visible = true; ARCO.position.set(X.town, 0, -1.8); put(padre, "town", 0, 0, -1.2, 0); padre.extras.gola.visible = true; padre.arms[0].rotation.set(-2.2, 0, 0.6); padre.arms[1].rotation.set(-2.2, 0, -0.6); padre.face({ eyes: "closed", mouth: "open" });
  put(noiva, "town", -1.6, 0, 1.4, 0.6); noiva.face({ eyes: "wide", mouth: "o" }); noiva.arms[1].rotation.set(-1.4, 0, -0.5); put(noivo, "town", 1.6, 0, 1.4, -0.6); noivo.face({ eyes: "wide", mouth: "o" }); noivo.arms[0].rotation.set(-1.4, 0, 0.5);
  frost(padre, noiva, noivo);
  return [B(padre, "Eu vos declaro mar... ❄️", 0.3, { size: 30 })];
});
S(c("e", 7) - 0.1, "town", "day", 40, F(gui, { d: 3.8, d1: 3.4, yaw: -0.3, dy: 0.2, ly: -0.5 }), (lt) => {
  put(gui, "town", 0, 0, 2.4, -0.2, KS); idle(gui, lt); gui.face({ eyes: "up", mouth: "smirk" }); gui.arms[0].rotation.set(-0.4, 0, 0.6);
  return [B(gui, "Quem será, né? 🤫", 0.4, { size: 34 })];
});
// ===== P4 — the final =====
S(c("ate") - 0.1, "field", "day", 46, C("field", [6, 8.0, 26.0], [6, 2.4, 0], [8, 7.0, 24.0], [6, 2.4, 0]), (lt) => {
  crowd(lt); put(atac, "field", 0, 0, 2, Math.PI, 1); idle(atac, lt); put(goleiro, "field", 4, 0, -4, 0.3); idle(goleiro, lt); BALL.visible = true; BALL.position.set(X.field + 0, 0.55, 0.4);
  put(kidA, "field", -4, 0, 4, Math.PI - 0.4); idle(kidA, lt); kidA.face(SMILE);
  const t0 = c("ate") - 0.1;
  return [BP(BX("field", 2, 8.6, 0), "🏆 FINAL DO CAMPEONATO", c("final") - t0, { kind: "gold", size: 36, life: c("o", 6) - c("final") }), BP(BX("field", 2, 8.6, 0), "🟢 BAIRRO x VIZINHA 🔴", c("o", 6) - t0, { size: 36 })];
});
S(c("eu", 6) - 0.1, "field", "day", 40, F(gui, { d: 3.8, d1: 3.2, yaw: 0.3, dy: 0.2, ly: -0.5 }), (lt) => {
  crowd(lt); put(gui, "field", 30, 0, 10, -Math.PI / 2 - 0.3, KS); idle(gui, lt); gui.face({ eyes: "squint", mouth: "grin" });
  return [B(gui, "😈 minha chance", 0.4, { kind: "gold", size: 36 })];
});
S(c("eu", 7) - 0.1, "field", "day", 44, C("field", [10, 5.0, -8], [2, 1.6, -22], [9, 4.6, -10], [1, 1.6, -24]), (lt) => {
  const t0 = c("eu", 7) - 0.1, k = clamp(lt / 4.2, 0, 1); put(gui, "field", lerp(8, 3, k), 0, lerp(-14, -24, k), Math.PI + 0.4, KS); walk(gui, lt, 0.8); gui.hips.position.y = 1.6; gui.root.rotation.x = 0.25; holdPudim(gui, 0, 0); gui.face({ eyes: "squint", mouth: "smirk" });
  return [B(gui, "🤫🍮", c("pudim") - t0, { size: 40, life: c("ia") - c("pudim") }), B(gui, "💭 GOL! → ⚽➡️🥅", c("ia") - t0, { size: 32 })];
});
S(c("mas") - 0.1, "field", "day", 44, C("field", [13, 4.6, -15], [-1, 2.4, -25], [12, 4.4, -17], [-1, 2.4, -26]), (lt) => {
  const t0 = c("mas") - 0.1, tk = c("chutou") - t0, k = clamp((lt - tk) / 1.2, 0, 1);
  put(atac, "field", 0.6, 0, -12, Math.PI); if (lt < tk) walk(atac, lt, 1.4); else { atac.legs[0].rotation.x = -1.3 * (1 - clamp((lt - tk) / 0.6, 0, 1) * 0.3); atac.arms[0].rotation.set(0.6, 0, 0.4); atac.arms[1].rotation.set(-1.0, 0, -0.4); } atac.face({ eyes: "squint", mouth: "grin" });
  BALL.visible = true; BALL.position.set(X.field + lerp(0.8, -2.5, k), 0.55 + Math.sin(k * Math.PI) * 3.0 + k * 1.5, lerp(-13.2, -31.5, k));
  put(goleiro, "field", 2.4, 0, -29, 0); goleiro.root.rotation.z = lt > tk + 0.6 ? 0.8 : 0; goleiro.arms[0].rotation.set(-2.6, 0, 0.4); goleiro.arms[1].rotation.set(-2.6, 0, -0.4);
  put(gui, "field", -4.6, 0, -24, -0.4, KS); idle(gui, lt); holdPudim(gui, 0, 0); gui.face({ eyes: "wide", mouth: "o" });
  return [B(atac, "⚽💥", tk, { size: 40, life: c("a", 11) - c("chutou") }), BP(BX("field", -2.5, 7.4, -30), "⚽ ENTROU! De verdade!", c("entrou") - t0, { kind: "gold", size: 34 })];
});
S(c("e", 10) - 0.1, "field", "day", 48, C("field", [14, 4.0, 10], [40, 5.0, 0], [16, 4.4, 8], [40, 5.0, -2]), (lt) => {
  crowd(lt); const t0 = c("e", 10) - 0.1;
  return [BP(BX("field", 38, 12.0, 0), "GOOOOOOL!!! ⚽", c("gooool") - t0, { kind: "red", size: 60, life: c("vinte") - c("gooool") }), BP(BX("field", 38, 12.0, 0), "🗣️ 20.000 pessoas", c("vinte") - t0, { kind: "gold", size: 44 })];
});
// ===== P5 — the freeze =====
const GUIFROZEN = (lt, t0) => { put(gui, "field", -3.0, 0, -22, 0.3, KS); gui.legs[0].rotation.x = -1.4; gui.legs[1].rotation.x = 0.1; gui.arms[0].rotation.set(-1.4, 0, 0.3); gui.arms[1].rotation.set(-2.7, 0, -0.4); holdPudim(gui, 0, 0); gui.face({ eyes: "wide", mouth: "open" }); gui.extras.lingua.visible = true; gui.root.updateMatrixWorld(true); frost(gui); };
S(c("e", 11) - 0.1, "field", "day", 46, C("field", [14, 9.0, 6], [26, 3.0, 0], [3, 5.0, -12], [-3, 2.6, -22]), (lt) => {
  crowd(lt, true, 1.3); GUIFROZEN(lt); put(atac, "field", 0.6, 0, -12, Math.PI); cheer(atac, 0.4); frost(atac); put(goleiro, "field", 2.4, 0, -29, 0); goleiro.root.rotation.z = 0.8; frost(goleiro);
  const t0 = c("e", 11) - 0.1;
  return [BP(V(X.field + 10, 10, -6), "❄️ TODO MUNDO CONGELOU", 0.3, { kind: "gold", size: 38, life: c("inclusive") - t0 - 0.3 }), BP(BX("field", -3.0, 6.4, -22), "...inclusive eu 😳", c("inclusive") - t0, { size: 36 })];
});
S(c("no", 6) - 0.1, "field", "day", 40, F(gui, { d: 4.2, d1: 3.2, yaw: 0.2, yaw1: -0.6, dy: 0.2, ly: -0.7 }), (lt) => {
  GUIFROZEN(lt); const t0 = c("no", 6) - 0.1;
  return [B(gui, "🦶 no ar", c("pe") - t0, { size: 32, life: c("lingua") - c("pe") }), B(gui, "👅 pra fora", c("lingua") - t0, { size: 32, life: c("pudim", 2) - c("lingua") }), B(gui, "🍮 na mão", c("pudim", 2) - t0, { kind: "gold", size: 32 })];
});
S(c("e", 13) - 0.1, "house", "day", 42, C("house", [6.6, 4.8, 2.0], [13.9, 4.0, 4.4], [7.2, 4.8, 2.2], [13.9, 4.0, 4.4]), (lt) => {
  tvOn(tvGui); put(irma, "house", 9.6, 0, 6.6, -2.2, KS); laugh(irma, lt); point(irma, 1); irma.face({ eyes: "happy", mouth: "laugh" });
  const t0 = c("e", 13) - 0.1;
  return [BP(BX("house", 13.6, 7.6, 4.0), "📺 AO VIVO 🔴", c("televisao") - t0, { kind: "red", size: 36 }), B(irma, "KKKKKK 🤣", c("vivo") - t0, { size: 36 })];
});
S(c("cinco", 2) - 0.1, "field", "day", 40, F(gui, { d: 3.6, d1: 2.6, yaw: -0.3, dy: 0.2, ly: -0.4 }), (lt) => {
  GUIFROZEN(lt); crowd(lt, true, 1.3);
  return [...countdown(BX("field", -3.0, 5.6, -22), 0.2, 58)];
});
// ===== P6 — aftermath =====
S(c("hoje") - 0.1, "town", "day", 44, C("town", [0.6, 5.4, 9.0], [0, 4.6, -2], [0.4, 5.2, 7.6], [0, 4.8, -2]), (lt) => {
  PAREDE.visible = true; PAREDE.position.set(X.town, 5, -2.6); FOTO.visible = true; FOTO.position.set(X.town, 5.4, -2.25);
  const t0 = c("hoje") - 0.1;
  return [BP(BX("town", 0, 8.4, -2.2), "🖼️ parede da cantina", 0.3, { size: 32, life: c("embaixo") - t0 - 0.3 }), BP(BX("town", 0, 2.6, -2.0), "😂 LADRÃO DE SOBREMESA", c("ladrao") - t0, { kind: "red", size: 34 })];
});
S(c("e", 14) - 0.1, "town", "day", 46, C("town", [1.0, 6.4, 16.0], [0, 2.6, 0], [0.6, 5.4, 13.0], [0.2, 2.6, 1.0]), (lt) => {
  const t0 = c("e", 14) - 0.1, ft = c("gol", 7) - t0 + 0.15, lk = c("olha") - t0;
  put(gui, "town", 0, 0, 1.0, 0, KS); idle(gui, lt); gui.face(lt > lk ? { eyes: "wide", mouth: "wobble" } : SMILE);
  const ppl = [[torc, -3.4, -1.6], [ped1, 3.4, -1.2], [ped2, -2.0, 3.6], [kidB, 2.6, 3.4], [dent, 0.2, -3.6]];
  ppl.forEach(([ch, x, z]) => { const s = ch === kidB ? KS : 1; const look = Math.atan2(0 - x, 1.0 - z); put(ch, "town", x, 0, z, lt > lk ? look : look + Math.PI, s); idle(ch, lt); ch.face(lt > lk ? { eyes: "squint", mouth: "flat" } : SMILE); });
  if (lt > ft) frost(...ppl.map((p) => p[0]));
  return [B(torc, "GOL! ⚽", ft - 0.15, { kind: "red", size: 38, life: 1.0 }), B(gui, "😅", lk + 0.3, { size: 48 })];
});
S(c("e", 15) - 0.1, "town", "day", 42, C("town", [0.4, 4.4, 11.0], [0, 2.8, 2.0], [0.4, 4.2, 10.0], [0, 2.8, 2.0]), (lt) => {
  put(gui, "town", 0, 0, 3.4, 0, KS); idle(gui, lt); holdPudim(gui, 0, 0); gui.face(JOY);
  const t0 = c("e", 15) - 0.1; if (lt > c("inscreve") - t0) wave(gui, lt);
  return [B(gui, "O que você faria com 5 segundos? ⏱️", 0.3, { size: 30, life: c("se") - t0 - 0.3 }), BP(BX("town", 0, 1.4, 4.2), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});
