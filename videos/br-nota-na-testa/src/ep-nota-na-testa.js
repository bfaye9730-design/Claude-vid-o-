// ===== NOTA NA TESTA — everyone is born with a 0-10 grade on the forehead =====
const KEEP_CASE = new Set(["gabi", "perfeito"]);
window.KIDNAME = "GABI";
// ---------- characters ----------
const gabi = addCh(makeChar({ skin: "#c9916a", hair: "pigtails", hairColor: "#2b1a10", bow: "#7b2ff7", lashes: true, shirtColor: "#8e5cf7", sleeves: "short", pants: "#1f4fd1", shoes: "#ffffff", seed: 81,
  shirt: (g, w, h) => { g.fillStyle = "#ffd23f"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.57, r = i % 2 ? 22 : 50; g.lineTo(w / 2 + Math.cos(a) * r, 130 + Math.sin(a) * r); } g.fill(); } }));
const diretor = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#2a2a2a", shirtColor: "#1f2a44", sleeves: "long", pants: "#1f2a44", shoes: "#111", seed: 82,
  shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#d4a017"; g.fillRect(w / 2 - 10, 20, 20, 120); } }));
const mae = addCh(makeChar({ skin: "#c9916a", hair: "long", hairColor: "#3a2214", lashes: true, shirtColor: "#e84393", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 83 }));
const velha = addCh(makeChar({ skin: "#e8b48a", hair: "bun", hairColor: "#f2f2f2", glasses: true, lashes: true, shirtColor: "#6c5ce7", sleeves: "long", pants: "#4a3a5a", shoes: "#5a3a2a", seed: 84 }));
const viz = addCh(makeChar({ skin: "#a8754e", hair: "bun", hairColor: "#111", lashes: true, shirtColor: "#00b894", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 85 }));
const aluno = addCh(makeChar({ skin: "#efc39b", hair: "spiky", hairColor: "#c8502a", shirtColor: "#e53935", pants: "#2f4f9a", shoes: "#ffffff", seed: 86 }));
const padeiro = addCh(makeChar({ skin: "#d9a074", hair: "short", hairColor: "#2b1a12", shirtColor: "#ffffff", sleeves: "short", pants: "#2c2c35", shoes: "#3a2a1a", seed: 87 }));
const furao = addCh(makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#111", shirtColor: "#2d3436", pants: "#636e72", shoes: "#111", seed: 88 }));
const CRC = [["#e74c3c", "#f3cfae", "short", "#3b2414"], ["#27ae60", "#8a5a3a", "curly", "#111"], ["#f39c12", "#efc39b", "long", "#e0b040"], ["#3498db", "#c48a5e", "spiky", "#1b1b1b"],
  ["#1abc9c", "#6f4a32", "bun", "#111"], ["#e67e22", "#f0c49a", "short", "#7a4a2a"], ["#34495e", "#d9a074", "long", "#2b1a12"], ["#ff6f91", "#a8754e", "pigtails", "#111"],
  ["#9b59b6", "#f3cfae", "curly", "#5a3a22"], ["#16a085", "#8a5a3a", "short", "#111"]];
const kids = CRC.map(([sc, sk, hr, hc], i) => addCh(makeChar({ skin: sk, hair: hr, hairColor: hc, lashes: hr === "long" || hr === "bun" || hr === "pigtails", shirtColor: sc, pants: ["#2c2c35", "#2f4f9a", "#3a3a4a"][i % 3], shoes: "#fff", seed: 90 + i })));
// chef hat for the baker
{ const H = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.7, 20), sm("#ffffff")); b.position.y = 0.35; H.add(b); const t = mesh(new THREE.SphereGeometry(0.72, 20, 14), sm("#ffffff")); t.position.y = 0.85; t.scale.y = 0.6; H.add(t); H.position.y = 1.45; addExtra(padeiro, "hat", H); }
// fringe for the photo scene
{ const fr = rbm(1.45, 0.45, 0.3, sm("#2b1a10", { roughness: 0.7 }), 0.12); fr.position.set(0, 1.08, 0.64); addExtra(gabi, "fringe", fr); }
// ---------- forehead grade ----------
const NT = {};
function noteTex(v, sticker) {
  const k = v + (sticker ? "s" : ""); if (NT[k]) return NT[k];
  return (NT[k] = cvTex(256, 160, (g, w, h) => {
    const col = v === 10 ? "#f5b700" : v >= 7 ? "#16a34a" : v >= 4 ? "#ff8a00" : "#e11d2e";
    g.fillStyle = sticker ? "#fff7cc" : "#ffffff"; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 34); g.fill(); g.lineWidth = 12; g.strokeStyle = col; g.stroke();
    g.fillStyle = col; g.font = "900 112px 'Montserrat', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(v), w / 2, h / 2 + 6);
    if (sticker) { g.fillStyle = "#d8d2b8"; g.beginPath(); g.moveTo(w - 6, h - 58); g.lineTo(w - 58, h - 6); g.lineTo(w - 6, h - 6); g.fill(); }
  }));
}
const NOTEM = new Map();
function makeNote(ch) { const m = new THREE.MeshBasicMaterial({ map: noteTex(5), transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }); const p = mesh(new THREE.PlaneGeometry(0.62, 0.39), m, false); p.position.set(0, 1.0, 0.8); p.rotation.x = -0.12; addExtra(ch, "note", p); NOTEM.set(ch, m); }
[gabi, diretor, mae, velha, viz, aluno, padeiro, furao, ...kids].forEach(makeNote);
function note(ch, v, sticker = false) { const m = NOTEM.get(ch); ch.extras.note.visible = true; const t = noteTex(v, sticker); if (m.map !== t) { m.map = t; m.needsUpdate = true; } }
// flying sticker (pulled off)
const STK = prop(mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshBasicMaterial({ map: noteTex(10, true), transparent: true, toneMapped: false, side: THREE.DoubleSide }), false));
// sticker rolls
function roll(v) { const g = new THREE.Group(); const r = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 28), sm("#fff8d6", { roughness: 0.6 })); r.rotation.x = Math.PI / 2; g.add(r);
  const hole = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 16), sm("#8a6a3a")); hole.rotation.x = Math.PI / 2; g.add(hole);
  const tail = mesh(new THREE.PlaneGeometry(0.62, 1.4), new THREE.MeshStandardMaterial({ map: cvTex(128, 290, (gg, w, h) => { gg.fillStyle = "#fff7cc"; gg.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const y = 20 + i * 140; gg.fillStyle = v === 10 ? "#f5b700" : "#e11d2e"; gg.font = "900 80px sans-serif"; gg.textAlign = "center"; gg.fillText(String(v), w / 2, y + 90); } }), side: THREE.DoubleSide }), false);
  tail.position.set(0, -0.55, 0.56); tail.rotation.x = -1.2; g.add(tail);
  const lab = mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ map: cvTex(128, 128, (gg, w, h) => { gg.fillStyle = "#fff7cc"; gg.beginPath(); gg.arc(64, 64, 62, 0, 7); gg.fill(); gg.fillStyle = v === 10 ? "#f5b700" : "#e11d2e"; gg.font = "900 64px sans-serif"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(String(v), 64, 68); }), toneMapped: false }), false); lab.position.z = 0.26; g.add(lab); return g; }
const ROLL10 = prop(roll(10)), ROLL2 = prop(roll(2));
// drawer
const DRAWER = prop(new THREE.Group());
{ const m = sm("#6b4423", { roughness: 0.6 }); const b = rbm(3.2, 0.12, 2.0, m, 0.03); DRAWER.add(b); for (const [x, z, w, d] of [[0, 1.0, 3.2, 0.12], [0, -1.0, 3.2, 0.12], [-1.6, 0, 0.12, 2.0], [1.6, 0, 0.12, 2.0]]) { const s = rbm(w, 0.7, d, m, 0.02); s.position.set(x, 0.35, z); DRAWER.add(s); }
  const k = mesh(new THREE.SphereGeometry(0.12, 12, 10), sm("#d4a017", { metalness: 0.8 })); k.position.set(0, 0.4, 1.1); DRAWER.add(k); }
// posters + statue pedestal + trophy + bus + dog + bags + sandwich + plate + bench + bakery sign
const posterT = cvTex(256, 340, (g, w, h) => { g.fillStyle = "#1f3f9a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5b700"; g.font = "900 46px sans-serif"; g.textAlign = "center"; g.fillText("PERFEITO", w / 2, 60); g.fillStyle = "#efc39b"; g.beginPath(); g.roundRect(68, 92, 120, 120, 30); g.fill(); g.fillStyle = "#2a2a2a"; g.fillRect(64, 86, 128, 32); g.fillStyle = "#111"; g.fillRect(100, 140, 12, 16); g.fillRect(146, 140, 12, 16); g.strokeStyle = "#111"; g.lineWidth = 6; g.beginPath(); g.arc(128, 172, 22, 0.2, 2.9); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.roundRect(78, 236, 100, 64, 16); g.fill(); g.fillStyle = "#f5b700"; g.font = "900 54px sans-serif"; g.fillText("10", w / 2, 290); });
const POSTERS = Array.from({ length: 6 }, () => prop(mesh(new THREE.PlaneGeometry(2.4, 3.2), sm("#fff", { map: posterT }), false)));
function postersOn() { POSTERS.forEach((p, i) => { p.visible = true; const side = i % 2 ? 1 : -1; p.position.set(X.town + side * 9.0, 4.2, -4 - Math.floor(i / 2) * 9); p.rotation.y = -side * Math.PI / 2; }); }
const PED = prop(new THREE.Group());
{ const b = rbm(3.4, 2.2, 3.4, sm("#c9c4b8", { roughness: 0.8 }), 0.1); b.position.y = 1.1; PED.add(b); const pl = mesh(new THREE.PlaneGeometry(2.6, 0.6), sm("#fff", { map: signT("SEU PERFEITO", "#d4a017", "#3a2a10") }), false); pl.position.set(0, 1.2, 1.71); PED.add(pl); }
const TROPHY = prop(new THREE.Group());
{ const gm = sm("#f5c242", { metalness: 0.85, roughness: 0.25 }); const cup = mesh(new THREE.CylinderGeometry(0.42, 0.18, 0.7, 24), gm); cup.position.y = 0.9; TROPHY.add(cup); const st = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), gm); st.position.y = 0.4; TROPHY.add(st); const bs = rbm(0.6, 0.2, 0.6, sm("#3a2a10"), 0.03); bs.position.y = 0.1; TROPHY.add(bs); for (const s of [-1, 1]) { const h_ = mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), gm); h_.position.set(s * 0.46, 0.95, 0); h_.rotation.y = Math.PI / 2; TROPHY.add(h_); } }
const ONIBUS = prop(new THREE.Group());
{ const y = sm("#f3c623", { roughness: 0.5 }); const low = rbm(12, 2.6, 3.6, y, 0.2); low.position.y = 1.7; ONIBUS.add(low); const roof = rbm(12, 0.6, 3.6, y, 0.2); roof.position.y = 5.5; ONIBUS.add(roof);
  for (let i = 0; i <= 6; i++) { const p = rbm(0.25, 2.4, 3.6, y, 0.05); p.position.set(-6 + i * 2, 4.1, 0); ONIBUS.add(p); }
  const back = rbm(12, 2.4, 0.15, sm("#22303c"), 0.02); back.position.set(0, 4.1, -1.7); ONIBUS.add(back);
  const sg = mesh(new THREE.PlaneGeometry(4, 0.8), sm("#fff", { map: signT("ÔNIBUS 10", "#ffffff", "#1d2a5a") }), false); sg.position.set(0, 2.2, 1.82); ONIBUS.add(sg);
  for (const x of [-4, 4]) for (const z of [-1.8, 1.8]) { const wh = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 20), sm("#222")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.8, z); ONIBUS.add(wh); } }
const DOG = prop(new THREE.Group());
{ const dm = sm("#c68642", { roughness: 0.7 }); const b = rbm(1.6, 0.8, 0.8, dm, 0.25); b.position.y = 1.0; DOG.add(b); const h_ = rbm(0.8, 0.7, 0.7, dm, 0.2); h_.position.set(0.95, 1.5, 0); DOG.add(h_);
  const sn = rbm(0.4, 0.3, 0.4, sm("#a86a32"), 0.1); sn.position.set(1.4, 1.38, 0); DOG.add(sn); const no = mesh(new THREE.SphereGeometry(0.08, 10, 8), sm("#111")); no.position.set(1.6, 1.45, 0); DOG.add(no);
  for (const z of [-0.2, 0.2]) { const e = mesh(new THREE.SphereGeometry(0.06, 10, 8), sm("#111")); e.position.set(1.32, 1.65, z); DOG.add(e); const ear = rbm(0.18, 0.45, 0.2, sm("#8a5a2a"), 0.06); ear.position.set(0.85, 1.75, z * 1.6); DOG.add(ear); }
  for (const [x, z] of [[-0.6, -0.25], [-0.6, 0.25], [0.6, -0.25], [0.6, 0.25]]) { const l = rbm(0.22, 0.7, 0.22, dm, 0.06); l.position.set(x, 0.35, z); DOG.add(l); }
  const tl = rbm(0.6, 0.14, 0.14, dm, 0.05); tl.position.set(-0.95, 1.4, 0); tl.rotation.z = 0.7; DOG.add(tl); DOG.userData.tail = tl; }
const BAGS = [prop(rbm(0.9, 1.1, 0.5, sm("#f4e3c4"), 0.05)), prop(rbm(0.9, 1.1, 0.5, sm("#f4e3c4"), 0.05))];
const SAND = prop(rbm(0.7, 0.25, 0.5, sm("#e8b96a"), 0.1));
const PLATE = prop(new THREE.Group());
{ const p = mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.1, 24), sm("#fff")); PLATE.add(p); const f = mesh(new THREE.SphereGeometry(0.45, 14, 10), sm("#9aa66a")); f.scale.y = 0.35; f.position.y = 0.1; PLATE.add(f); }
const BENCH = prop(new THREE.Group());
{ const w = sm("#8a5a2a"); const s = rbm(5, 0.25, 1.2, w, 0.05); s.position.y = 1.4; BENCH.add(s); const bk = rbm(5, 1.0, 0.2, w, 0.05); bk.position.set(0, 2.2, -0.55); BENCH.add(bk); for (const x of [-2.2, 2.2]) { const l = rbm(0.2, 1.4, 1.0, sm("#333"), 0.03); l.position.set(x, 0.7, 0); BENCH.add(l); } }
const PADSIGN = prop(new THREE.Group());
{ const c_ = rbm(5, 2.2, 1.6, sm("#c0392b"), 0.1); c_.position.y = 1.1; PADSIGN.add(c_); const top = rbm(5.2, 0.2, 1.8, sm("#f4ede0"), 0.04); top.position.y = 2.3; PADSIGN.add(top);
  const sg = mesh(new THREE.PlaneGeometry(4.6, 1.0), sm("#fff", { map: signT("PADARIA", "#fff3c4", "#8a2a1a") }), false); sg.position.set(0, 1.3, 0.81); PADSIGN.add(sg);
  const pr = mesh(new THREE.PlaneGeometry(2.4, 1.2), sm("#fff", { map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#222"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("PÃO: R$ 1", w / 2, 50); g.fillStyle = "#ff6b6b"; g.fillText("NOTA < 5: R$ 2", w / 2, 98); }) }), false); pr.position.set(0, 4.2, -0.2); PADSIGN.add(pr);
  const pole = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), sm("#333")); pole.position.set(0, 3.0, -0.2); PADSIGN.add(pole);
  for (let i = 0; i < 3; i++) { const b = makeBaguette(); b.rotation.z = Math.PI / 2; b.position.set(-1.2 + i * 1.2, 2.55, 0); b.scale.setScalar(0.6); PADSIGN.add(b); } }
const CAM = prop(new THREE.Group());
{ const b = rbm(0.9, 0.6, 0.4, sm("#222"), 0.06); CAM.add(b); const l = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), sm("#555", { metalness: 0.6 })); l.rotation.x = Math.PI / 2; l.position.z = 0.3; CAM.add(l); }
const FLASH = () => { const f = document.getElementById("flash"); if (f) f.style.opacity = 0.9; };
RESETS.push(() => { const f = document.getElementById("flash"); if (f) f.style.opacity = 0; });
// helpers

const SMUG = { eyes: "happy", mouth: "smile" };
const SHINE = { eyes: "sparkle", mouth: "grin" };
const SHOCK = { eyes: "wide", mouth: "o", brows: "sad" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const STREET = (lt, z0 = -6) => { [kids[5], kids[6], kids[9]].forEach((w, i) => { const dir_ = i % 2 ? 1 : -1; put(w, "town", -3.5 + i * 3.4, 0, z0 - 10 + dir_ * ((lt * 1.2 + i * 4) % 16) - dir_ * 8, dir_ > 0 ? 0 : Math.PI, 1); walk(w, lt + i, 0.6); note(w, [7, 4, 9][i]); }); };
const HALLKIDS = (lt) => { kids.forEach((k, i) => { sitOn(k, REF.hallChairs[i + 2], Math.PI, KS * 1.1); note(k, [8, 6, 9, 7, 5, 8, 6, 9, 4, 7][i]); }); };
const HALLKIDS2 = (lt) => { kids.forEach((k, i) => { sitOn(k, REF.hallChairs[i + 2], Math.PI, KS * 1.1); note(k, [8, 6, 9, 7, 5, 8, 6, 9, 4, 7][i]); idle(k, lt + i, 0.3); }); };

// ===== P1 — the rule =====
S(0, "town", "day", 42, C("town", [3.4, 5.8, 15.0], [0, 4.4, -2], [2.6, 5.4, 12.6], [0, 4.4, -2]), (lt) => {
  STREET(lt, -4); put(kids[0], "town", -1.4, 0, 1.6, 0.2); idle(kids[0], lt); note(kids[0], 8); kids[0].face(SMUG); put(kids[1], "town", 1.6, 0, 1.0, -0.3); idle(kids[1], lt + 1); note(kids[1], 3); kids[1].face(FLAT);
  return [BP(V(0, 8.4, 0), "nota na testa 🏷️", c("testa") - 0.3, { kind: "gold", size: 44 })];
});
S(c("de") - 0.1, "town", "day", 38, F(kids[2], { d: 3.6, d1: 3.1, yaw: 0.15, dy: 0.25, ly: 0.2 }), (lt) => {
  put(kids[2], "town", 0, 0, 0, 0.2); idle(kids[2], lt, 0.3); kids[2].face({ eyes: "wide", mouth: "smile" }); note(kids[2], Math.min(10, Math.floor(lt * 11)));
  return [B(kids[2], "0 ➜ 10", 0.15, { kind: "gold", size: 46 })];
});
S(c("ela") - 0.1, "town", "day", 42, C("town", [2.6, 4.4, 8.6], [-0.4, 3.6, 0], [2.0, 4.2, 7.4], [-0.4, 3.6, 0]), (lt) => {
  put(kids[3], "town", -2.0, 0, 0, 0.9); idle(kids[3], lt); kids[3].face(JOY); note(kids[3], 9); kids[3].arms[1].rotation.set(-1.4, 0, -0.2);
  put(kids[4], "town", 1.2, 0, 0, -0.9); idle(kids[4], lt); kids[4].face({ eyes: "happy", mouth: "smile" }); note(kids[4], 8);
  return [B(kids[3], "Bom dia! 😊", 0.2, { size: 38 })];
});
S(c("ajudou") - 0.1, "town", "day", 40, C("town", [-5.5, 4.4, -3.0], [0.6, 3.0, -12], [-5.0, 4.2, -4.0], [0, 3.0, -12]), (lt) => {
  const t0 = c("ajudou") - 0.1, ts = c("sobe") - t0; const x = 2.6 - lt * 1.1;
  put(aluno, "town", x - 1.1, 0, -12, -Math.PI / 2, KS); walk(aluno, lt, 0.5); put(velha, "town", x, 0, -12, -Math.PI / 2); walk(velha, lt, 0.5); aluno.arms[1].rotation.set(-0.9, 0, 0.6); aluno.face(JOY); velha.face(SMUG);
  note(aluno, lt < ts ? 7 : 8); note(velha, 9);
  return [B(aluno, "+1 ⬆️", ts, { kind: "green", size: 48 })];
});
S(c("furou") - 0.1, "town", "day", 40, C("town", [-1.2, 5.0, -0.5], [-1.6, 3.2, -15], [-1.2, 4.8, -1.5], [-1.6, 3.2, -15]), (lt) => {
  const t0 = c("furou") - 0.1, td = c("desce") - t0; PADSIGN.visible = true; PADSIGN.position.set(X.town - 5.6, 0, -15); PADSIGN.rotation.y = Math.PI / 2;
  [kids[0], kids[1], kids[3]].forEach((k, i) => { put(k, "town", -2.6 + i * 1.7, 0, -15, -Math.PI / 2, KS * 1.15); idle(k, lt + i); note(k, [8, 6, 9][i]); k.face(i ? { eyes: "squint", mouth: "frown", brows: "angry" } : FLAT); });
  const k = clamp(lt / 0.9, 0, 1); put(furao, "town", lerp(-1.0, -4.0, k), 0, lerp(-12.0, -15.0, k), -Math.PI / 2 - 0.4 * (1 - k)); if (k < 1) walk(furao, lt, 0.8); else idle(furao, lt); furao.face({ eyes: "squint", mouth: "smirk" }); note(furao, lt < td ? 6 : 5);
  return [B(furao, "-1 ⬇️", td, { kind: "red", size: 48 })];
});
S(c("na", 2) - 0.1, "town", "day", 40, C("town", [-4.4, 4.8, -4.0], [-4.6, 3.6, -15.0], [-4.4, 4.6, -4.8], [-4.6, 3.6, -15.0]), (lt) => {
  PADSIGN.visible = true; PADSIGN.position.set(X.town - 4.6, 0, -15); PADSIGN.rotation.y = Math.PI / 2;
  put(padeiro, "town", -6.0, 0, -15.4, Math.PI / 2); padeiro.extras.hat.visible = true; idle(padeiro, lt); talk(padeiro, lt, { eyes: "squint", mouth: "smirk" }); note(padeiro, 7);
  put(furao, "town", -3.2, 0, -14.6, -Math.PI / 2); idle(furao, lt); furao.face(SHOCK); note(furao, 3);
  return [B(padeiro, "Nota 3? Paga o dobro! 🥖", 0.25, { size: 36 })];
});
S(c("no") - 0.1, "town", "day", 40, C("town", [5.0, 5.2, 12.0], [0, 3.8, -1.0], [4.2, 5.0, 10.8], [0, 3.8, -1.0]), (lt) => {
  ONIBUS.visible = true; ONIBUS.position.set(X.town - 1.0, 0, -1.0); ONIBUS.rotation.y = 0;
  [[kids[2], 10, -0.2], [kids[7], 4, 3.6], [kids[8], 2, -4.0]].forEach(([k, v, x], i) => { put(k, "town", x, 0.6, -1.2, 0, KS * 1.1); idle(k, lt + i); note(k, v); k.face(v === 10 ? SHINE : FLAT); });
  return [B(kids[2], "Janela VIP 😎", 0.3, { kind: "gold", size: 38 })];
});
// ===== P2 — Gabi =====
S(c("eu") - 0.1, "town", "morning", 40, F(gabi, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.4, ly: 0.4 }), (lt) => {
  STREET(lt, -6); put(gabi, "town", 0, 0, 4, 0.2, KS); idle(gabi, lt); const t0 = c("eu") - 0.1, td = c("dois") - t0;
  if (lt < td) gabi.face(SMUG); else gabi.face({ eyes: "open", mouth: "flat" }); note(gabi, 2);
  return [B(gabi, "Gabi, 11 anos", 0.4, { kind: "green", size: 42, life: td - 0.4 }), B(gabi, "nota 2 😶", td, { kind: "red", size: 46 })];
});
S(c("ninguem") - 0.1, "field", "day", 42, C("field", [9.6, 4.6, 10.5], [2.6, 2.4, 1.0], [9.0, 4.4, 9.6], [2.6, 2.4, 1.0]), (lt) => {
  BENCH.visible = true; BENCH.position.set(X.field + 5.0, 0, 2.0); BENCH.rotation.y = -0.4; put(gabi, "field", 5.0, 1.4 + 0.47 * KS - 2 * KS, 2.2, -0.4, KS); gabi.legs[0].rotation.x = gabi.legs[1].rotation.x = -Math.PI / 2; gabi.face(SAD); note(gabi, 2);
  [kids[0], kids[1], kids[3], kids[4]].forEach((k, i) => { put(k, "field", -5 + (i % 2) * 2.2, 0, -2 + Math.floor(i / 2) * 2.2, 0.6, KS); laugh(k, lt, i); note(k, [8, 7, 9, 8][i]); });
  return [B(gabi, "😔", 0.4, { size: 52 })];
});
S(c("ninguem", 2) - 0.1, "field", "day", 42, C("field", [0.4, 4.6, 14.0], [0.4, 2.6, 0], [0.4, 4.6, 13.0], [0.4, 2.6, 0]), (lt) => {
  put(kids[2], "field", -2.2, 0, -1.4, 0.5, KS); idle(kids[2], lt); talk(kids[2], lt, SMUG); point(kids[2], 1); note(kids[2], 9);
  [kids[5], kids[6]].forEach((k, i) => { put(k, "field", -0.4 + i * 1.5, 0, -2.4, -0.3, KS); idle(k, lt + i); k.face(SMUG); note(k, [7, 6, 8][i]); });
  put(gabi, "field", 2.6, 0, 1.6, -0.4, KS); idle(gabi, lt); gabi.face(SAD); note(gabi, 2); gabi.arms[1].rotation.set(-2.6, 0, -0.2);
  return [B(kids[2], "Escolho o Pedro! 👉", 0.15, { size: 36 }), B(gabi, "e eu? 🙋‍♀️", 0.7, { size: 38 })];
});
S(c("a", 7) - 0.1, "town", "day", 40, C("town", [2.4, 4.6, 6.0], [-2.0, 3.2, 0], [2.0, 4.4, 5.4], [-2.0, 3.2, 0]), (lt) => {
  const t0 = c("a", 7) - 0.1, tf = c("franja") - t0;
  put(gabi, "town", -2.2, 0, 0, Math.PI / 2 - 0.5, KS); idle(gabi, lt); note(gabi, 2); if (lt > tf) { gabi.extras.fringe.visible = true; gabi.extras.note.visible = false; gabi.face({ eyes: "open", mouth: "flat" }); } else gabi.face(SMUG);
  put(mae, "town", 1.8, 0, 0.6, -Math.PI / 2 - 0.2); idle(mae, lt); mae.face(SMUG); note(mae, 7); mae.arms[0].rotation.set(-1.5, 0, 0.3); mae.arms[1].rotation.set(-1.5, 0, -0.3);
  mae.root.updateMatrixWorld(true); CAM.visible = true; CAM.position.copy(headC(mae).add(V(-0.55, -0.9, 0.62))); CAM.rotation.y = -0.7;
  if (lt > tf + 0.6 && lt < tf + 0.75) FLASH();
  return [B(mae, "Franja! 📸", tf - 0.3, { size: 40 })];
});
S(c("mas") - 0.1, "town", "day", 38, F(gabi, { d: 3.0, d1: 2.6, yaw: -0.2, dy: 0.3, ly: 0.4 }), (lt) => {
  put(gabi, "town", 0, 0, 4, 0.2, KS); idle(gabi, lt, 0.3); gabi.face({ eyes: "open", mouth: "flat", brows: "sad" }); note(gabi, 2);
  return [B(gabi, "🤔", 0.3, { size: 56 })];
});
S(c("eu", 3) - 0.1, "town", "day", 40, C("town", [-0.6, 3.8, 2.6], [-0.4, 2.0, -4.7], [-0.6, 3.6, 1.8], [-0.4, 2.0, -4.7]), (lt) => {
  put(gabi, "town", 0.8, 0, -4.6, -1.6, KS); idle(gabi, lt); gabi.face(JOY); note(gabi, 2); gabi.arms[1].rotation.set(-1.3, 0, 0);
  DOG.visible = true; DOG.position.set(X.town - 1.6, 0, -4.8); DOG.rotation.y = 0; DOG.userData.tail.rotation.z = 0.7 + Math.sin(lt * 20) * 0.4; DOG.scale.setScalar(0.9);
  gabi.root.updateMatrixWorld(true); SAND.visible = true; SAND.position.copy(handPos(gabi, 1)); SAND.position.y -= 0.2;
  return [BP(V(-1.6, 2.6, -4.8), "🐶❤️", 0.4, { size: 46 })];
});
S(c("eu", 4) - 0.1, "town", "day", 40, C("town", [3.0, 4.6, -6.0], [-0.4, 2.8, -16.5], [2.8, 4.4, -6.6], [-0.4, 2.8, -15.5]), (lt) => {
  const z = -18 + lt * 1.2; put(gabi, "town", 0.6, 0, z, 0, KS); walk(gabi, lt, 0.6); gabi.face(SMUG); note(gabi, 2); gabi.arms[0].rotation.set(-0.3, 0, 0.2); gabi.arms[1].rotation.set(-0.3, 0, -0.2);
  put(viz, "town", -1.4, 0, z, 0); walk(viz, lt + 0.5, 0.6); viz.face(JOY); note(viz, 8);
  gabi.root.updateMatrixWorld(true); BAGS.forEach((b, i) => { b.visible = true; b.position.copy(handPos(gabi, i)); b.position.y -= 0.5; });
  return [B(viz, "Obrigada, Gabi! 🛍️", 0.3, { size: 36 })];
});
S(c("e", 3) - 0.1, "town", "day", 36, F(gabi, { d: 2.4, d1: 2.0, yaw: 0.1, dy: 0.2, ly: 0.25 }), (lt) => {
  put(gabi, "town", 0, 0, 4, 0.2, KS); idle(gabi, lt, 0.2); gabi.face({ eyes: "squint", mouth: "flat" }); note(gabi, 2);
  return [B(gabi, "2. 😑", c("dois", 2) - c("e", 3) - 0.1, { kind: "red", size: 52 })];
});
// ===== P3 — the director =====
S(c("o", 4) - 0.1, "town", "day", 44, C("town", [2.0, 8.6, -15], [0, 4.4, -30], [1.6, 8.2, -16.5], [0, 4.4, -30]), (lt) => {
  postersOn(); put(diretor, "town", 0, 0, -30, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); wave(diretor, lt, 1);
  kids.slice(0, 6).forEach((k, i) => { put(k, "town", -4.5 + i * 1.8, 0, -25.6 + (i % 2) * 1.0, Math.PI, KS * 1.1); cheer(k, lt, i); note(k, [8, 6, 9, 7, 5, 8][i]); });
  return [BP(V(0, 9.4, -30), "o mais amado 💛", 0.6, { kind: "gold", size: 42 })];
});
S(c("seu") - 0.1, "town", "day", 38, F(diretor, { d: 3.4, d1: 2.9, yaw: 0.25, dy: 0.2, ly: 0.3 }), (lt) => {
  postersOn(); put(diretor, "town", 0, 0, -30, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true);
  return [B(diretor, "seu Perfeito", 0.3, { kind: "green", size: 44 }), BP(V(1.6, 1.5, -30), "10 desde sempre ⭐", c("dez", 3) - c("seu") , { kind: "gold", size: 36 })];
});
S(c("ele") - 0.1, "town", "day", 44, C("town", [-4.0, 5.0, 6.0], [3.0, 4.4, -16], [-3.2, 5.6, 3.6], [3.0, 5.4, -16]), (lt) => {
  postersOn(); PED.visible = true; PED.position.set(X.town + 2.0, 0, -16); PED.rotation.y = -0.3;
  put(diretor, "town", 2.0, 2.2, -16, -0.3, 1.3); diretor.face(SHINE); note(diretor, 10, true); diretor.arms[1].rotation.set(-2.6, 0, -0.3);
  return [BP(V(2.0, 1.2, -14), "estátua 🗿", c("estatua") - c("ele"), { size: 38 })];
});
S(c("e", 5) - 0.1, "town", "day", 34, F(diretor, { d: 3.4, d1: 3.0, yaw: -0.15, dy: 0.1, ly: 0.2 }), (lt) => {
  put(diretor, "town", 0, 0, -30, 0); idle(diretor, lt, 0.2); diretor.face(SHINE); note(diretor, 10, true); postersOn();
  return [B(diretor, "✨😁✨", 0.4, { size: 50 })];
});
// ===== P4 — the drawer =====
const OFF = (lt) => { put(diretor, "office", 0, 0, -7.0, 0); };
S(c("um", 2) - 0.1, "office", "day", 44, C("office", [6.0, 6.0, 8.0], [0, 3.0, -4.0], [5.0, 5.6, 7.0], [0, 3.0, -4.0]), (lt) => {
  const k = clamp(lt / 1.2, 0, 1); put(gabi, "office", lerp(6.0, 2.6, k), 0, lerp(4.0, -1.0, k), -2.6, KS); if (k < 1) walk(gabi, lt, 0.6); else idle(gabi, lt); gabi.face(FLAT); note(gabi, 2);
  gabi.arms[1].rotation.set(-1.2, 0, 0);
  return [B(gabi, "Licença? 📄", 0.3, { size: 38 })];
});
S(c("e", 6) - 0.1, "office", "day", 40, LZ(() => C("office", [2.6, REF.deskTop + 3.6, 0.6], [0.6, REF.deskTop + 0.3, -3.6], [2.2, REF.deskTop + 3.2, 0.0], [0.6, REF.deskTop + 0.3, -3.6])), (lt) => {
  DRAWER.visible = true; DRAWER.position.set(X.office + 0.6, REF.deskTop + 0.02, -3.6); ROLL10.visible = true; ROLL10.position.copy(DRAWER.position).add(V(-0.7, 0.6, 0.1)); ROLL2.visible = true; ROLL2.position.copy(DRAWER.position).add(V(0.7, 0.6, 0.1));
  return [BP(DRAWER.position.clone().add(V(0, 1.6, 0)), "gaveta aberta 👀", 0.3, { size: 38 })];
});
S(c("la") - 0.1, "office", "day", 34, LZ(() => C("office", [0.6, REF.deskTop + 3.0, 0.4], [0.6, REF.deskTop + 0.4, -3.6], [0.6, REF.deskTop + 2.8, -0.2], [0.6, REF.deskTop + 0.4, -3.6])), (lt) => {
  DRAWER.visible = true; DRAWER.position.set(X.office + 0.6, REF.deskTop + 0.02, -3.6); ROLL10.visible = true; ROLL10.position.copy(DRAWER.position).add(V(-0.7, 0.6, 0.1)); ROLL2.visible = true; ROLL2.position.copy(DRAWER.position).add(V(0.7, 0.6, 0.1));
  const t0 = c("la") - 0.1;
  return [BP(BX("office", -0.1, REF.deskTop + 1.4, -3.4), "10", c("um", 4) - t0, { kind: "gold", size: 52, life: 3 }), BP(BX("office", 1.3, REF.deskTop + 1.4, -3.4), "2", c("e", 7) - t0, { kind: "red", size: 52 })];
});
S(c("entao") - 0.1, "office", "day", 36, F(gabi, { d: 2.8, d1: 2.3, yaw: 0.3, dy: 0.2, ly: 0.3 }), (lt) => {
  put(gabi, "office", 2.6, 0, -1.0, -2.6, KS); idle(gabi, lt, 0.3); gabi.face({ eyes: "wide", mouth: "o" }); note(gabi, 2);
  return [B(gabi, "😳", 0.25, { size: 56 })];
});
S(c("nao", 2) - 0.1, "office", "day", 34, F(diretor, { d: 3.2, d1: 2.8, yaw: 0.35, dy: 0.1, ly: 0.2 }), (lt) => {
  put(diretor, "office", 0, 0, -7.0, 0); idle(diretor, lt, 0.3); diretor.face(SMUG); note(diretor, 10, true); diretor.extras.note.rotation.z = Math.sin(lt * 3) * 0.04;
  return [B(diretor, "ADESIVO! 🏷️", c("adesivo") - c("nao", 2), { kind: "red", size: 46 })];
});
S(c("e", 8) - 0.1, "bed", "night", 42, F(kids[3], { d: 4.6, d1: 4.0, yaw: 0.55, dy: 0.8, ly: -0.2 }), (lt) => {
  sitBed(kids[3], KS, -4, -4.6); kids[3].neck.rotation.z = 0.35; kids[3].face({ eyes: "closed", mouth: "flat" }); const t0 = c("e", 8) - 0.1, ts = c("adesivo", 2) - t0;
  note(kids[3], lt < ts ? 8 : 2);
  const k = clamp(lt / 1.2, 0, 1); put(diretor, "bed", lerp(3.0, -1.4, k), 0, lerp(-1.0, -3.8, k), -1.6); if (k < 1) walk(diretor, lt, 0.4); else idle(diretor, lt); diretor.face({ eyes: "squint", mouth: "smirk" }); note(diretor, 10, true); if (k >= 1) point(diretor, 1);
  return [B(diretor, "shhh 🤫", 0.3, { size: 40, life: 1.4 }), B(kids[3], "2 😴", ts, { kind: "red", size: 44 })];
});
S(c("eu", 7) - 0.1, "house", "day", 40, F(gabi, { d: 4.0, d1: 3.4, yaw: 0.35, dy: 0.4, ly: 0.2 }), (lt) => {
  sitOn(gabi, REF.chairLily, Math.PI, KS); gabi.face({ eyes: "squint", mouth: "frown", brows: "angry" }); note(gabi, 7); PLATE.visible = true; PLATE.position.set(X.house, REF.tableTop + 0.06, 1.6);
  return [B(gabi, "Essa merenda tá ruim! 🤢", 0.15, { size: 36 }), BP(BX("house", 0, REF.tableTop + 2.6, 0.0), "➜ 2", 0.9, { kind: "red", size: 42 })];
});
// ===== P5 — the party =====
S(c("na", 7) - 0.1, "hall", "day", 46, C("hall", [0, 10.5, 18.0], [0, 3.0, -8], [0, 10.0, 16.0], [0, 3.0, -8]), (lt) => {
  HALLKIDS2(lt); put(diretor, "hall", 3.0, REF.stageY, -15, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); sitOn(gabi, REF.hallChairs[0], Math.PI, KS * 1.1); note(gabi, 2);
  return [BP(BX("hall", 0, 11.0, -15), "festa de fim de ano 🎉", 0.4, { kind: "gold", size: 40 })];
});
S(c("o", 6) - 0.1, "hall", "day", 40, F(diretor, { d: 5.0, d1: 4.2, yaw: 0.25, dy: 0.6, ly: 0.2 }), (lt) => {
  put(diretor, "hall", 0, REF.stageY, -14.4, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); const t0 = c("o", 6) - 0.1, tp = c("premio") - t0;
  if (lt > tp) { diretor.root.updateMatrixWorld(true); TROPHY.visible = true; TROPHY.position.copy(handPos(diretor, 1)); TROPHY.position.y += 0.2; diretor.arms[1].rotation.set(-2.6, 0, -0.2); }
  return [BP(BX("hall", 0, REF.stageY + 1.0, -14.4), "🏆 melhor pessoa da cidade", tp, { kind: "gold", size: 34 })];
});
S(c("eu", 8) - 0.1, "hall", "day", 42, C("hall", [7.0, 6.0, -4.0], [0, 3.6, -14.4], [6.2, 5.8, -5.0], [0, 3.6, -14.4]), (lt) => {
  put(diretor, "hall", 0, REF.stageY, -14.4, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); diretor.root.updateMatrixWorld(true); TROPHY.visible = true; TROPHY.position.copy(handPos(diretor, 1)); TROPHY.position.y += 0.2; diretor.arms[1].rotation.set(-2.6, 0, -0.2);
  const k = clamp(lt / 0.8, 0, 1); put(gabi, "hall", lerp(3.0, 1.1, k), REF.stageY * clamp(lt / 0.5, 0, 1), lerp(-10.4, -13.4, k), -2.6, KS); walk(gabi, lt, 0.9); gabi.face({ eyes: "squint", mouth: "flat", brows: "angry" }); note(gabi, 2);
  return [];
});
S(c("estiquei") - 0.1, "hall", "day", 38, C("hall", [0.6, 5.2, -7.6], [-0.6, 4.6, -14.0], [0.6, 5.0, -8.2], [-0.6, 4.8, -14.0]), (lt) => {
  const t0 = c("estiquei") - 0.1, tp = c("puxei") - t0 + 0.1;
  put(diretor, "hall", 0.2, REF.stageY, -14.4, -0.4); idle(diretor, lt, 0.3); diretor.face(lt < tp ? SHINE : SHOCK); diretor.root.updateMatrixWorld(true); TROPHY.visible = true; TROPHY.position.copy(handPos(diretor, 1)); TROPHY.position.y += 0.2; diretor.arms[1].rotation.set(-2.0, 0, -0.2);
  put(gabi, "hall", -1.7, REF.stageY + 0.5, -13.4, 1.7, KS); gabi.face({ eyes: "squint", mouth: "grin" }); note(gabi, 2); gabi.arms[1].rotation.set(-2.2 - (lt > tp ? 0.5 : 0), 0, -0.1);
  if (lt < tp) note(diretor, 10, true); else { note(diretor, 0); diretor.root.updateMatrixWorld(true); const p = headC(diretor).add(V(1.0 + (lt - tp) * 1.4, 0.5 + (lt - tp) * 1.6, 0.6)); STK.visible = true; STK.position.copy(p); STK.rotation.set(lt * 6, lt * 4, 0); }
  return [B(gabi, "👋", 0.1, { size: 44, life: tp }), BP(BX("hall", 0.9, REF.stageY + 4.6, -13.8), "RRRIP!", tp, { kind: "red", size: 46 })];
});
S(c("zero", 2) - 0.1, "hall", "day", 32, F(diretor, { d: 3.2, d1: 2.8, yaw: 0.2, dy: 0.1, ly: 0.3 }), (lt) => {
  put(diretor, "hall", 0, REF.stageY, -14.4, 0); diretor.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); note(diretor, 0); diretor.neck.rotation.x = -0.05;
  return [B(diretor, "ZERO 😱", 0.15, { kind: "red", size: 58 })];
});
S(c("silencio") - 0.1, "hall", "day", 46, C("hall", [0, 6.6, -12.5], [0, 3.0, -4], [0, 6.4, -11.8], [0, 3.0, -4]), (lt) => {
  kids.forEach((k, i) => { put(k, "hall", -4.5 + (i % 5) * 2.25 + (i >= 5 ? 1.1 : 0), 0, i < 5 ? -7.2 : -5.0, Math.PI, KS * 1.1); k.face(SHOCK); note(k, [8, 6, 9, 7, 5, 8, 6, 9, 4, 7][i]); }); put(diretor, "hall", 0, REF.stageY, -14.4, Math.PI); note(diretor, 0);
  return [BP(BX("hall", 0, 6.2, 0), "...", 0.2, { size: 54, life: 1.0 }), BP(BX("hall", 0, 6.2, 0), "🎤😳", c("ate") - c("silencio"), { size: 50 })];
});
S(c("depois") - 0.1, "hall", "day", 34, F(gabi, { d: 3.2, d1: 2.8, yaw: -0.5, dy: 0.25, ly: 0.3 }), (lt) => {
  put(gabi, "hall", 1.4, REF.stageY, -13.0, 0.2, KS); idle(gabi, lt, 0.3); const t0 = c("depois") - 0.1, ts = c("pontinha") - t0;
  gabi.face(lt < ts ? FLAT : { eyes: "wide", mouth: "o" }); note(gabi, 2, true); gabi.arms[1].rotation.set(-2.9, 0, -0.6);
  return [B(gabi, "hã? 🤨", ts, { size: 42 })];
});
S(c("eu", 10) - 0.1, "hall", "day", 36, F(gabi, { d: 4.4, d1: 3.8, yaw: -0.2, dy: 0.4, ly: 0.5 }), (lt) => {
  put(gabi, "hall", 1.4, REF.stageY, -13.0, 0.2, KS); idle(gabi, lt, 0.4); const t0 = c("eu", 10) - 0.1, td = c("dez", 6) - t0;
  if (lt < td) { note(gabi, 2, true); gabi.face({ eyes: "squint", mouth: "flat" }); gabi.arms[1].rotation.set(-2.9, 0, -0.6); }
  else { note(gabi, 10); gabi.face(SHINE); cheer(gabi, lt); gabi.root.updateMatrixWorld(true); STK.visible = true; STK.material.map = noteTex(2, true); STK.position.copy(headC(gabi).add(V(0.8 + (lt - td), 0.6 + (lt - td) * 1.2, 0.5))); STK.rotation.set(lt * 5, lt * 3, 0); }
  return [B(gabi, "DEZ! ⭐", td, { kind: "gold", size: 56 })];
});
RESETS.push(() => { STK.material.map = noteTex(10, true); });
// ===== P6 — today =====
S(c("hoje") - 0.1, "field", "day", 40, C("field", [11.0, 5.6, 13.0], [4.6, 3.0, 2.0], [10.4, 5.4, 12.0], [4.6, 3.0, 2.0]), (lt) => {
  BENCH.visible = true; BENCH.position.set(X.field + 5.0, 0, 2.0); BENCH.rotation.y = -0.4; put(diretor, "field", 5.0, 1.4 + 0.47 - 2, 2.2, -0.4); diretor.legs[0].rotation.x = diretor.legs[1].rotation.x = -Math.PI / 2; diretor.face(SAD); note(diretor, 0);
  [kids[0], kids[1], kids[3]].forEach((k, i) => { put(k, "field", -6 + i * 2, 0, -3, 0.5, KS); laugh(k, lt, i); note(k, [8, 7, 9][i]); });
  return [B(diretor, "😞", 0.4, { size: 50 })];
});
S(c("e", 10) - 0.1, "town", "morning", 40, C("town", [5.0, 5.4, 12.5], [0.4, 4.2, -1.0], [4.4, 5.2, 11.6], [0.4, 4.2, -1.0]), (lt) => {
  ONIBUS.visible = true; ONIBUS.position.set(X.town - 1.0, 0, -1.0); put(gabi, "town", -0.2, 0.6, -1.2, 0, KS * 1.1); idle(gabi, lt); gabi.face(JOY); note(gabi, 10);
  put(kids[7], "town", 3.4, 0.6, -1.2, 0, KS * 1.1); idle(kids[7], lt); kids[7].face(SMUG); note(kids[7], 8);
  return [B(gabi, "Janela! 😎", 0.3, { kind: "gold", size: 40 })];
});
S(c("e", 11) - 0.1, "town", "morning", 42, C("town", [2.4, 4.2, 9.0], [0, 3.2, 0], [3.0, 4.6, 10.2], [0, 3.2, 0]), (lt) => {
  STREET(lt, -6); put(gabi, "town", 0, 0, 0, 0.15, KS); idle(gabi, lt); wave(gabi, lt, -1); gabi.face(JOY); note(gabi, 10);
  const t0 = c("e", 11) - 0.1;
  return [BP(V(0, 7.0, 0), "Qual seria a sua nota? 🏷️", 0.3, { size: 40, life: c("se", 2) - t0 - 0.3 }), BP(V(0, 7.0, 0), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});

RESETS.push(() => { REF.blanket.visible = true; });
