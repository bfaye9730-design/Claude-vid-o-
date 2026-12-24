// EPISODE 1 「光るお弁当」 — in this world a bento glows with the love put into it.
// Haruto thinks his far-away mama makes his bright bento; at 4 a.m. he finds papa, in mama's apron, making it. Mama died 3 years ago.
import { THREE, V, clamp, lerp, seg, eio, eout, makeChar, sign, glowSprite, rbm, sm, mesh, JF, rr, model, picture, cvTex,
  SETS, REF, X, Ls, Le, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start, tvScene, tvCam } from "./lib.js";

// ---------------- characters ----------------
const SK = "#f3cba5";
const tee = (txt, col = "#fff") => (g, w, h) => { g.fillStyle = col; g.font = `bold 64px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const haruto = makeChar({ skin: SK, hair: "spiky", hairColor: "#1b1b20", shirtColor: "#3a8dde", sleeves: "short", pants: "#2c3446", shoes: "#e8e8e8", seed: 4,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(0, 120, w, 22); g.fillStyle = "#fff"; g.font = `bold 60px ${JF}`; g.textAlign = "center"; g.fillText("ハ", w / 2, 96); } });
const harutoPJ = makeChar({ skin: SK, hair: "spiky", hairColor: "#1b1b20", shirtColor: "#9fc8f2", sleeves: "long", pants: "#9fc8f2", shoes: "#9fc8f2", seed: 4,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.45)"; for (let i = 0; i < 7; i++) g.fillRect(0, i * 38, w, 14); g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 60, 8, 0, 7); g.arc(w / 2, 120, 8, 0, 7); g.arc(w / 2, 180, 8, 0, 7); g.fill(); } });
const suit = (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9eef3"; g.fillRect(w / 2 - 3, 0, 6, h); g.fillStyle = "#1f3a70"; g.beginPath(); g.moveTo(w / 2 - 12, 10); g.lineTo(w / 2 + 12, 10); g.lineTo(w / 2 + 18, 160); g.lineTo(w / 2, 184); g.lineTo(w / 2 - 18, 160); g.fill(); g.fillStyle = "#c9d6e8"; for (let i = 0; i < 6; i++) g.fillRect(w / 2 - 14, 30 + i * 26, 28, 6); };
const papa = makeChar({ skin: "#e8bb94", hair: "slick", hairColor: "#22201f", shirtColor: "#f4f6f8", pants: "#3a3f4a", shoes: "#1c1c1c", seed: 9, shirt: suit });
const apron = (g, w, h) => { g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffb3c7"; g.beginPath(); rr(g, 14, 30, w - 28, h - 20, 26); g.fill(); g.fillStyle = "#fff"; for (let i = 0; i < 14; i++) { const x = 50 + (i * 53) % (w - 100), y = 70 + ((i * 37) % (h - 90)); g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 0, 7); } g.fill(); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = "#fff"; } g.fillStyle = "#ff8fb0"; g.fillRect(34, 46, w - 68, 10); g.fillStyle = "#ff8fb0"; g.fillRect(w / 2 - 40, 150, 80, 50); };
const papaApron = makeChar({ skin: "#e8bb94", hair: "slick", hairColor: "#22201f", shirtColor: "#f4f6f8", pants: "#3a3f4a", shoes: "#5a4b40", seed: 9, shirt: apron });
const kidA = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#2a1d16", bow: "#ff6fa8", lashes: true, shirtColor: "#ff9ec4", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 3, shirt: tee("♡") });
const kidB = makeChar({ skin: "#eabf98", hair: "short", hairColor: "#3a2416", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 6, shirt: tee("7") });
const kidC = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#1e1a18", lashes: true, shirtColor: "#f3c623", sleeves: "short", pants: "#3a5a9a", shoes: "#333", seed: 8, shirt: tee("★") });
const kidK = makeChar({ skin: "#e9c09c", hair: "curly", hairColor: "#2b211b", shirtColor: "#8d6be0", sleeves: "short", pants: "#333a48", shoes: "#d23b3b", seed: 12, shirt: tee("K") });
const wife = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#6b3b22", lashes: true, shirtColor: "#ffffff", pants: "#7aa6d8", shoes: "#e07a8a", seed: 21,
  shirt: (g, w, h) => { g.fillStyle = "#ff7aa2"; g.beginPath(); const x = w / 2, y = 120; g.moveTo(x, y + 40); g.bezierCurveTo(x - 70, y - 10, x - 40, y - 60, x, y - 25); g.bezierCurveTo(x + 40, y - 60, x + 70, y - 10, x, y + 40); g.fill(); } });
const husband = makeChar({ skin: "#e8bb94", hair: "short", hairColor: "#1f1a17", shirtColor: "#5fa8d3", pants: "#2c3446", shoes: "#222", seed: 22, shirt: tee("LOVE", "#fff") });
const CH = [haruto, harutoPJ, papa, papaApron, kidA, kidB, kidC, kidK, wife, husband];
const kids = [kidA, kidB, kidC];

// sunglasses for the husband (blinding bento)
{ const sg = new THREE.Group(); const m = sm("#111", { roughness: 0.2, metalness: 0.4 }); for (const s of [-1, 1]) { const l = rbm(0.42, 0.26, 0.06, m, 0.06); l.position.set(s * 0.25, 0.73, 0.7); sg.add(l); } const br = rbm(0.16, 0.06, 0.05, m, 0.02); br.position.set(0, 0.76, 0.71); sg.add(br); husband.head.add(sg); husband.extras.glasses = sg; }
// chopsticks in hand (haruto + papa)
for (const ch of [haruto, papaApron]) { const g = new THREE.Group(); for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.2, 8), sm("#b5793e")); st.position.set(s * 0.06, -2.1, 0.55); st.rotation.x = 1.25; g.add(st); } ch.arms[1].add(g); ch.extras.chop = g; }

// ---------------- bento props ----------------
const BENTOS = [];
function bento(o = {}) {
  const g = new THREE.Group(); const W = o.w || 1.5, D = o.d || 1.0;
  const shell = rbm(W, 0.42, D, sm(o.shell || "#1d1d22", { roughness: 0.25 }), 0.1); shell.position.y = 0.21; g.add(shell);
  const inner = rbm(W - 0.12, 0.08, D - 0.12, sm(o.inner || "#b3242a", { roughness: 0.4 }), 0.04); inner.position.y = 0.38; g.add(inner);
  const food = new THREE.Group(); food.position.y = 0.42; g.add(food);
  const emi = [];
  const fm = (c) => { const m = sm(c, { roughness: 0.6, emissive: c, emissiveIntensity: 0 }); emi.push(m); return m; };
  const rice = rbm(W * 0.46, 0.12, D - 0.2, fm("#fbfaf4"), 0.05); rice.position.set(-W * 0.22, 0.03, 0); food.add(rice);
  const ume = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), fm("#d8263a")); ume.position.set(-W * 0.22, 0.1, 0); food.add(ume);
  if (o.konbini) { const n = rbm(W * 0.44, 0.03, D - 0.24, fm("#1e2b1e"), 0.02); n.position.set(-W * 0.22, 0.1, 0); food.add(n); }
  for (let i = 0; i < 2; i++) { const tg = rbm(0.36, 0.2, 0.26, fm("#ffd54a"), 0.06); tg.position.set(W * 0.08, 0.06, -0.2 + i * 0.3); tg.rotation.y = o.crooked ? 0.3 * (i ? 1 : -1) : 0; food.add(tg); if (o.crooked) { const burn = rbm(0.37, 0.05, 0.27, sm("#5a3a1a"), 0.02); burn.position.set(W * 0.08, 0.17, -0.2 + i * 0.3); burn.rotation.y = tg.rotation.y; food.add(burn); } }
  for (let i = 0; i < 2; i++) { const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 12), fm("#e2453c")); sg.position.set(W * 0.32, 0.12, -0.18 + i * 0.32); food.add(sg); }
  const br = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), fm("#3c9b3c")); br.position.set(W * 0.34, 0.16, 0.3); food.add(br);
  if (o.heart) { const hs = new THREE.Shape(); hs.moveTo(0, -0.18); hs.bezierCurveTo(-0.3, 0.05, -0.15, 0.25, 0, 0.1); hs.bezierCurveTo(0.15, 0.25, 0.3, 0.05, 0, -0.18); const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.04, bevelEnabled: false }), fm("#ff4f7a")); hm.rotation.x = -Math.PI / 2; hm.position.set(-W * 0.22, 0.11, 0); food.add(hm); }
  if (o.onigiri) { const og = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 3), fm("#fbfaf4")); og.rotation.y = o.crooked ? 0.5 : 0; og.scale.set(1, 1, o.crooked ? 0.75 : 1); og.position.set(-W * 0.22, 0.14, 0.18); food.add(og); const nb = rbm(0.22, 0.03, 0.2, sm("#1e2b1e"), 0.02); nb.position.set(-W * 0.22, 0.2, 0.26); food.add(nb); }
  const lid = new THREE.Group(); lid.position.set(0, 0.44, -D / 2); g.add(lid);
  const lp = rbm(W + 0.04, 0.1, D + 0.04, sm(o.konbini ? "#dfeefa" : o.lid || "#1d1d22", { roughness: 0.2, transparent: !!o.konbini, opacity: o.konbini ? 0.45 : 1 }), 0.05); lp.position.set(0, 0.04, D / 2); lid.add(lp);
  if (o.konbini) { const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), sm("#fff", { map: cvTex(140, 60, (gg, w, h) => { gg.fillStyle = "#e53935"; gg.fillRect(0, 0, w, h); gg.fillStyle = "#fff"; gg.font = `bold 30px ${JF}`; gg.textAlign = "center"; gg.fillText("のり弁", w / 2, 42); }) })); lb.rotation.x = -Math.PI / 2; lb.position.set(0.3, 0.1, D / 2 + 0.1); lid.add(lb); }
  const light = new THREE.PointLight(o.color || "#ffd27a", 0, 14, 1.6); light.position.y = 1.2; g.add(light);
  const halo = glowSprite(o.color || "#ffd27a", 2); halo.position.y = 0.7; halo.material.opacity = 0; g.add(halo);
  const rays = new THREE.Group(); rays.position.y = 0.5; g.add(rays);
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(0.07, 2.4, 8, 1, true), new THREE.MeshBasicMaterial({ color: o.color || "#ffe29a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); r.position.y = 1.2; const p = new THREE.Group(); p.rotation.set(Math.sin(i * 2.4) * 0.45, i * 0.63, Math.cos(i * 1.7) * 0.45); p.add(r); r.rotation.x = Math.PI; rays.add(p); }
  const b = { g, lid, light, halo, rays, emi, k: 0 };
  b.set = (k, open = 1) => { b.k = k; light.intensity = k * 9; halo.material.opacity = Math.min(0.75, k * 0.45); halo.scale.setScalar(1.2 + k * 1.5); for (const m of emi) m.emissiveIntensity = k * 0.55; rays.children.forEach((p, i) => { p.children[0].material.opacity = clamp(k - 1.8, 0, 2) * 0.08; }); const oo = eio(clamp(open, 0, 1)); lid.rotation.x = -Math.sin(oo * Math.PI) * 0.9; lid.position.set(oo * (W + 0.15), 0.44 + Math.sin(oo * Math.PI) * 0.5 - oo * 0.4, -D / 2); lid.visible = open < 0.98 || !o.hideLidOpen; };
  b.set(0, 0);
  BENTOS.push(b); return b;
}
const B = {};
function place(b, set, x, y, z, ry = 0) { b.home = [x, y, z]; b.g.position.set(x, y, z); b.g.rotation.y = ry; SETS[set].add(b.g); }

function hooksBuild() {
  // classroom: haruto desk (0, 0.5) + other desks
  const D = REF.desks;
  B.h = bento({ onigiri: true, crooked: true }); place(B.h, "class", D[1].x, D[1].top, D[1].z + 0.45, 0);
  B.a = bento({ heart: true, shell: "#ff8fb0", inner: "#fff", color: "#ffd0e0" }); place(B.a, "class", D[0].x, D[0].top, D[0].z + 0.45, 0);
  B.b = bento({ shell: "#2f6fe0", inner: "#fff" }); place(B.b, "class", D[2].x, D[2].top, D[2].z + 0.45, 0);
  B.c = bento({ shell: "#46b45a", inner: "#fff" }); place(B.c, "class", D[3].x, D[3].top, D[3].z + 0.45, 0);
  B.k = bento({ konbini: true, shell: "#222", inner: "#fff" }); place(B.k, "class", D[4].x, D[4].top, D[4].z + 0.45, 0);
  B.c2 = bento({ shell: "#c0392b", inner: "#fff" }); place(B.c2, "class", D[5].x, D[5].top, D[5].z + 0.45, 0);
  // newlyweds (street bench)
  B.w = bento({ heart: true, shell: "#ff5c8a", inner: "#fff", color: "#ffe9a8" });
  SETS.street.add(B.w.g);
  // kitchen bento (papa at 4 a.m.)
  B.p = bento({ onigiri: true, crooked: true }); place(B.p, "house", -2.8, KY, KZ + 0.4, 0);
  // trash can full of crumpled practice letters + one letter on the counter
  const H = SETS.house;
  const tc = model(H, "trashcan", { h: 2.6, x: 5.4, z: -9.6 });
  const paper = sm("#f6f3ea", { roughness: 0.95 });
  for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34 + (i % 3) * 0.06, 0), paper); const a = i * 2.4, r = (i % 5) * 0.32; p.position.set(5.4 + Math.cos(a) * r, 2.4 + (i % 4) * 0.22 + (i > 12 ? 0.3 : 0), -9.6 + Math.sin(a) * r); p.rotation.set(i, i * 2, i * 3); p.castShadow = true; H.add(p); }
  for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), paper); p.position.set(4.3 + (i % 3) * 0.9, 0.3, -8.4 + Math.floor(i / 3) * 0.7); p.rotation.set(i, i * 2, 0); H.add(p); }
  const letterT = (crossed) => cvTex(300, 400, (g, w, h) => { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e9c9d3"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(20, 70 + i * 36); g.lineTo(w - 20, 70 + i * 36); g.stroke(); } g.fillStyle = "#333"; g.font = `bold 30px ${JF}`; g.fillText("ハルトへ", 24, 54); g.font = `800 26px ${JF}`; g.fillText("おべんとう、", 30, 128); g.fillText("ぜんぶ たべてね。", 30, 164); g.fillText("だいすきだよ。", 30, 236); g.fillStyle = "#e0507a"; g.font = `bold 34px ${JF}`; g.fillText("ママより ♡", 120, 340); if (crossed) { g.strokeStyle = "#555"; g.lineWidth = 5; g.beginPath(); g.moveTo(10, 10); g.lineTo(w - 10, h - 10); g.stroke(); } });
  REF.letter = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), sm("#fff", { map: letterT(false), roughness: 0.9 })); REF.letter.rotation.x = -Math.PI / 2; REF.letter.rotation.z = 0.15; REF.letter.position.set(0.6, KY + 0.02, KZ + 0.4); H.add(REF.letter);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.45), sm("#fff", { map: letterT(true), roughness: 0.9 })); l.rotation.set(-1.2, 0, 0.3 * (i - 1)); l.position.set(5.0 + i * 0.4, 3.35, -9.0 + i * 0.25); H.add(l); }
  // butsudan: side table + mama's photo with black ribbon + candle (only visible from shot "dead")
  const bt = new THREE.Group(); bt.position.set(-13.4, 0, -6.8); H.add(bt); REF.butsu = bt;
  model(bt, "sideTableDrawers", { h: 3, x: 0, z: 0, ry: Math.PI / 2 });
  const cab = rbm(1.3, 2.4, 1.9, sm("#3a2416", { roughness: 0.35 }), 0.06); cab.position.set(0.1, 4.2, 0); bt.add(cab);
  const gold = rbm(1.6, 1.9, 0.05, sm("#d4b25a", { metalness: 0.6, roughness: 0.3 }), 0.02); gold.position.set(0.1, 4.25, 0); gold.rotation.y = Math.PI / 2; gold.position.x = 0.77; bt.add(gold);
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), sm("#fff", { map: cvTex(200, 260, (g, w, h) => { g.fillStyle = "#cfe3f2"; g.fillRect(0, 0, w, h); g.fillStyle = "#f6d3b5"; g.fillRect(60, 70, 80, 80); g.fillStyle = "#5b3421"; g.beginPath(); g.ellipse(100, 82, 56, 40, 0, Math.PI, 0); g.fill(); g.fillRect(44, 80, 22, 110); g.fillRect(134, 80, 22, 110); g.fillStyle = "#ff9ec4"; g.fillRect(52, 160, 96, 100); g.fillStyle = "#111"; g.beginPath(); g.arc(85, 108, 6, 0, 7); g.arc(115, 108, 6, 0, 7); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 4; g.beginPath(); g.arc(100, 122, 14, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = "#111"; g.beginPath(); g.moveTo(0, 0); g.lineTo(60, 0); g.lineTo(0, 60); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(w - 60, 0); g.lineTo(w, 60); g.fill(); }) }));
  ph.rotation.y = Math.PI / 2; ph.position.set(0.81, 4.3, 0); bt.add(ph);
  const cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 10), sm("#fff")); cdl.position.set(0.5, 3.3, 0.6); bt.add(cdl);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), sm("#ffcf6a", { emissive: "#ffb43a", emissiveIntensity: 3 })); fl.scale.y = 1.6; fl.position.set(0.5, 3.66, 0.6); bt.add(fl);
  const cl = new THREE.PointLight("#ffb45a", 6, 6, 1.5); cl.position.set(0.9, 4, 0.6); bt.add(cl);
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), sm(["#fff", "#ffe066", "#fff"][i])); f.position.set(0.5, 3.4 + i * 0.12, -0.55 + i * 0.12); bt.add(f); }
}

const KZ = -12 + 1.96, KY = 3.92;
// ---------------- shots ----------------
const k = At, c0 = (t) => t - 0.08;
const desk = () => REF.desks[1];
const seatKids = () => { sitOn(kidA, REF.studentChairs[0], Math.PI, 0.78); sitOn(kidB, REF.studentChairs[2], Math.PI, 0.8); sitOn(kidC, REF.studentChairs[3], Math.PI, 0.78); sitOn(kidK, REF.studentChairs[4], Math.PI, 0.8); for (const c of [kidA, kidB, kidC, kidK]) { c.arms[0].rotation.x = c.arms[1].rotation.x = -0.95; } };
const bedLie = () => { lie(harutoPJ, "bed", -4, REF.mattress + 0.45, -2.4, 0.8); harutoPJ.lying = true; REF.blanket.position.z = -3.4; REF.blanket.scale.z = 0.7; };
const allBentos = (k) => { B.a.set(k * 0.7, 1); B.b.set(k * 0.6, 1); B.c.set(k * 0.65, 1); B.c2.set(k * 0.55, 1); B.k.set(0, 1); };

// 1 hook — close insert: a lid opens, golden light bursts out
S(0, "class", "day", 38, (u) => { const d = desk(); return { pos: V(100 + 0.6, d.top + 2.9 - u * 0.5, d.z + 3.6 - u * 0.6), look: V(100 + 0, d.top + 0.35, d.z + 0.45) }; }, (lt) => {
  sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95; haruto.face({ eyes: "sparkle", mouth: "o" });
  const o = eio(seg(lt, 0.3, 0.9)); B.h.set(o * 1.2, o);
});
// 2 the whole class glowing
S(c0(k("hook", "込")), "class", "day", 46, C("class", [7, 7.2, -6.4], [0, 2.4, 3.4], [5, 6.6, -5.4], [0, 2.4, 3.4]), (lt) => {
  seatKids(); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95;
  for (const c of [kidA, kidB, kidC, haruto]) c.face({ eyes: "happy", mouth: "grin" }); kidK.face({ eyes: "open", mouth: "flat" });
  allBentos(1); B.h.set(0.9, 1);
});
// 3 ex1 — konbini bento: nothing
S(c0(Ls("ex1")), "class", "day", 40, F(kidK, { d: 4.4, d1: 3.8, yaw: 0.25, dy: 0.3, ly: -0.5 }), (lt) => {
  seatKids(); allBentos(1); B.k.set(0, 1); kidK.face({ eyes: "sad", mouth: "flat", brows: "sad" }); kidK.neck.rotation.x = 0.3;
  return [{ who: kidK, text: "…", at: 0.6, size: 52 }];
});
// 4 ex2 — newlyweds on the street: too bright to see
S(c0(Ls("ex2")), "street", "day", 40, C("street", [-7.4, 4.6, 12.0], [-8.4, 3.6, 1.6], [-7.6, 4.4, 10.6], [-8.4, 3.6, 1.6]), (lt) => {
  put(wife, "street", -10.0, 0.3, 1.6, 0.9); put(husband, "street", -7.2, 0.3, 1.8, -1.2); idle(wife, lt); idle(husband, lt);
  wife.arms[0].rotation.set(-1.4, 0, 0.3); wife.arms[1].rotation.set(-1.4, 0, -0.3); wife.face({ eyes: "happy", mouth: "grin", blush: true });
  const o = eio(seg(lt, 0.4, 0.6)); B.w.g.position.set(-8.75, 3.75, 2.55); B.w.g.rotation.y = 0.9; B.w.set(o * 2.4, o);
  husband.extras.glasses.visible = lt > 1.4; husband.face({ eyes: lt > 1.0 ? "closed" : "open", mouth: lt > 1.0 ? "o" : "smile", brows: "up" }); husband.arms[0].rotation.set(lt > 1.0 ? -2.3 : 0, 0, 0.5); husband.root.position.z += lt > 1.0 ? -0.0 : 0;
  return [{ flash: clamp((lt - 0.6) / 0.25, 0, 1) * (1 - clamp((lt - 1.0) / 0.5, 0, 1)) * 0.85 }, { who: husband, text: "まぶしい！", at: 1.0, size: 48 }];
});
// 5 intro — haruto's bento: the brightest of the class
S(c0(Ls("intro")), "class", "day", 44, C("class", [3.2, 5.0, -3.6], [0, 2.6, 1.8], [2.4, 4.6, -2.6], [0, 2.6, 1.8]), (lt) => {
  seatKids(); allBentos(0.7); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95;
  const o = eio(seg(lt, 0.2, 0.6)); B.h.set(0.6 + o * 1.0, o); haruto.face({ eyes: "sparkle", mouth: "grin" });
  kidA.face({ eyes: "wide", mouth: "o" }); kidB.face({ eyes: "wide", mouth: "o" });
  return [{ who: kidA, text: "すごい！", at: 1.6, size: 44 }];
});
S(c0(k("intro", "一番")), "class", "day", 40, F(haruto, { d: 3.2, d1: 2.8, yaw: -0.2, dy: 0.4, ly: -0.6 }), (lt) => {
  seatKids(); allBentos(0.7); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = -0.95; haruto.arms[1].rotation.set(-1.5, 0, 0.2);
  B.h.set(1.6, 1); haruto.face({ eyes: "happy", mouth: "grin", blush: true });
});
// 6 mama — proud
S(c0(Ls("mama")), "class", "day", 40, F(haruto, { d: 3.0, d1: 2.6, yaw: 0.25, dy: 0.3, ly: -0.3 }), (lt) => {
  seatKids(); allBentos(0.7); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = -0.95; haruto.arms[1].rotation.set(-2.4, 0, 0.3);
  B.h.set(1.5, 1); talk(haruto, lt, { eyes: "happy", mouth: "grin", blush: true }, "grin");
  return [{ who: haruto, text: "ママが作ってくれるんだ！", at: 0.05, size: 42 }];
});
// 7 far — dinner at home: papa says mama works far away
S(c0(Ls("far")), "house", "night", 42, OTS(haruto, papa, { back: 2.2, side: 1.6, up: 1.4, ly: -0.2 }), (lt) => {
  sitOn(papa, REF.chairA, 0); sitOn(haruto, REF.chairB, Math.PI, 0.8); papa.arms[0].rotation.x = papa.arms[1].rotation.x = -0.95; haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95;
  talk(papa, lt, { eyes: "open", mouth: "flat" }); papa.neck.rotation.x = 0.15;
  return [{ who: papa, text: "ママは遠くで働いているんだ", at: 0.2, size: 38 }];
});
S(c0(k("far", "とパパ")), "house", "night", 40, F(haruto, { d: 3.2, d1: 2.9, yaw: 0.2, dy: 0.2 }), (lt) => {
  sitOn(papa, REF.chairA, 0); sitOn(haruto, REF.chairB, Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95;
  haruto.face({ eyes: "open", mouth: "smile", look: [0, -0.2] });
});
// 8 quiet — papa never talks
S(c0(Ls("quiet")), "house", "night", 40, F(papa, { d: 3.6, d1: 3.1, yaw: -0.2, dy: 0.2, ly: -0.4 }), (lt) => {
  sitOn(papa, REF.chairA, 0); sitOn(haruto, REF.chairB, Math.PI, 0.8); papa.arms[0].rotation.x = -0.95; papa.arms[1].rotation.x = -1.3;
  papa.face({ eyes: "open", mouth: "flat", look: [0, 0.6] }); papa.neck.rotation.x = 0.35;
});
// 9 three — おはよう (morning, papa reads, silent)
S(c0(Ls("three")), "house", "morning", 44, C("house", [6, 5.4, 9], [0, 3.6, 0], [5, 5.2, 8], [0, 3.6, 0]), (lt) => {
  sitOn(papa, REF.chairA, 0); papa.arms[0].rotation.set(-1.4, 0, 0.3); papa.arms[1].rotation.set(-1.4, 0, -0.3); papa.face({ eyes: "squint", mouth: "flat" });
  put(haruto, "house", 3.6, 0, 3.6, -2.4, 0.8); idle(haruto, lt); haruto.arms[1].rotation.set(-2.6, 0, 0.2); talk(haruto, lt, { eyes: "happy", mouth: "grin" }, "grin");
  return [{ who: haruto, text: "おはよう！", at: 0.1, size: 44 }];
});
// おかえり — haruto comes home, papa on the sofa, silent
S(c0(k("three", "おかえり")), "house", "day", 42, C("house", [11.8, 5.2, -3.4], [4.6, 3.0, 5.4], [11.2, 5.0, -2.6], [4.6, 3.0, 5.4]), (lt) => {
  put(papa, "house", 6.6, 0.1, 4, Math.PI / 2); papa.legs[0].rotation.x = papa.legs[1].rotation.x = -Math.PI / 2; papa.root.position.y = -0.4; papa.face({ eyes: "open", mouth: "flat", look: [0.5, 0] });
  put(haruto, "house", 2.4, 0, 7.8, 2.4, 0.8); idle(haruto, lt); haruto.arms[1].rotation.set(-2.6, 0, 0.2); haruto.face({ eyes: "open", mouth: "grin" });
  return [{ who: haruto, text: "ただいま！", at: 0.1, size: 44 }, { who: papa, text: "……", at: 0.7, size: 44 }];
});
// 好き — bedtime, papa just switches off the light
S(c0(k("three", "好き")), "bed", "night", 42, C("bed", [-1.2, 9.6, -1.6], [-4, 2.9, -5.6], [-1.6, 9.0, -2.2], [-4, 2.9, -5.6]), (lt) => {
  bedLie(); harutoPJ.face({ eyes: "open", mouth: "smile", look: [0.6, 0.2] }); harutoPJ.lying = true;
  put(papa, "bed", 4.8, 0, 6.2, Math.PI + 0.3); idle(papa, lt); papa.face({ eyes: "open", mouth: "flat" }); papa.arms[1].rotation.set(-1.6, 0, 0);
  return [{ who: harutoPJ, text: "おやすみ、パパ", at: 0.1, size: 40, pos: V(500 - 4, REF.mattress + 2.2, -6.1) }];
});
// 10 shout — "mama loves me, papa does nothing!"
S(c0(Ls("shout")), "house", "night", 44, C("house", [-0.6, 6.2, 2.4], [-5.6, 3.0, 8], [-1.2, 5.9, 3.0], [-5.6, 3.0, 8]), (lt) => {
  put(papa, "house", -7.6, 0, 8.6, Math.PI / 2 - 0.3); idle(papa, lt); papa.face({ eyes: "open", mouth: "flat" });
  put(haruto, "house", -3.6, 0, 7.2, -Math.PI / 2 - 0.3, 0.8); idle(haruto, lt, 2); haruto.face({ eyes: "squint", mouth: "frown", brows: "angry" }); haruto.arms[0].rotation.set(0.2, 0, -0.35); haruto.arms[1].rotation.set(0.2, 0, 0.35);
});
S(c0(k("shout", "「")), "house", "night", 40, F(haruto, { d: 3.2, d1: 2.7, yaw: 0.55, dy: 0.25 }), (lt) => {
  put(papa, "house", -7.6, 0, 8.6, Math.PI / 2 - 0.3); put(haruto, "house", -3.6, 0, 7.2, -Math.PI / 2 - 0.3, 0.8); idle(haruto, lt, 3);
  talk(haruto, lt, { eyes: "squint", mouth: "frown", brows: "angry", tears: 0.6 }, "open"); haruto.arms[0].rotation.set(-0.4, 0, -0.5); haruto.arms[1].rotation.set(-0.4, 0, 0.5);
  return [{ who: haruto, text: "パパは何もしない！", at: 0.9, size: 46 }];
});
// 11 silent
S(c0(Ls("silent")), "house", "night", 40, F(papa, { d: 3.4, d1: 2.8, yaw: -0.55, dy: 0.1, ly: -0.2 }), (lt) => {
  put(papa, "house", -7.6, 0, 8.6, Math.PI / 2 - 0.3); put(haruto, "house", -3.6, 0, 7.2, -Math.PI / 2 - 0.3, 0.8);
  papa.face({ eyes: "sad", mouth: "flat", brows: "sad", look: [0, 0.5] }); papa.neck.rotation.x = 0.3 + eio(seg(lt, 0.2, 1)) * 0.15;
});
// 12 four — the clock at 4:00, haruto wakes up
S(c0(Ls("four")), "house", "night", 36, C("house", [-11.2, 8.2, 2], [-14.6, 8.2, 2], [-12.2, 8.2, 2], [-14.6, 8.2, 2]), () => { });
S(c0(k("four", "台所")), "bed", "night", 40, C("bed", [-1.2, 9.6, -1.6], [-4, 2.9, -5.6], [-1.6, 9.0, -2.2], [-4, 2.9, -5.6]), (lt) => {
  const up = eio(seg(lt, 0.6, 0.7));
  bedLie();
  if (false) { put(harutoPJ, "bed", -4, REF.mattress - 1.15, -5.4, 0, 0.8); harutoPJ.legs[0].rotation.x = harutoPJ.legs[1].rotation.x = -Math.PI / 2; harutoPJ.lying = true; }
  harutoPJ.face({ eyes: up > 0.2 ? "wide" : "closed", mouth: "o", look: [0.6, 0] });
  return [{ who: harutoPJ, text: "…？", at: 0.9, size: 46, pos: V(500 - 4, REF.mattress + 2.2, -6.1) }];
});
// 13 papa — peeking at the kitchen
S(c0(Ls("papa")), "house", "night", 46, C("house", [9.0, 6.0, -3.6], [-2.8, 3.8, KZ + 2.3], [8.4, 5.8, -4.0], [-2.8, 3.8, KZ + 2.3]), (lt) => {
  put(harutoPJ, "house", 6.0, 0, -6.5, -Math.PI / 2 - 0.3, 0.8); harutoPJ.face({ eyes: "wide", mouth: "o" }); idle(harutoPJ, lt);
  put(papaApron, "house", -2.8, 0, KZ + 2.3, Math.PI); idle(papaApron, lt); papaApron.arms[0].rotation.x = papaApron.arms[1].rotation.x = -1.0;
  B.p.set(0.6, 1);
});
// 14 apron — mama's apron (papa turns, bento in hands)
const papaHold = (ry, k) => { put(papaApron, "house", -2.8, 0, KZ + 2.4, ry); papaApron.arms[0].rotation.set(-0.8, 0, 0.3); papaApron.arms[1].rotation.set(-0.8, 0, -0.3); papaApron.extras.chop.visible = false;
  B.p.g.position.set(-2.8 + Math.sin(ry) * 1.5, 2.6, KZ + 2.4 + Math.cos(ry) * 1.6); B.p.g.rotation.y = ry; B.p.set(k, 1); };
S(c0(Ls("apron")), "house", "night", 42, C("house", [-4.4, 4.6, -1.4], [-2.8, 3.0, KZ + 2.7], [-4.0, 4.4, -2.2], [-2.8, 3.0, KZ + 2.7]), (lt) => {
  put(papaApron, "house", -2.8, 0, KZ + 2.7, -0.3); idle(papaApron, lt); papaApron.arms[0].rotation.set(-0.3, 0, 0.15); papaApron.arms[1].rotation.set(-0.9, 0, -0.1); papaApron.extras.chop.visible = true;
  papaApron.face({ eyes: "open", mouth: "smile", look: [0.2, 0.4] }); B.p.set(0.6, 1);
});
S(c0(k("apron", "お弁当")), "house", "night", 38, C("house", [-1.6, 6.2, KZ + 2.6], [-2.8, KY, KZ + 0.4], [-2.2, 5.6, KZ + 2.2], [-2.8, KY, KZ + 0.4]), (lt) => {
  put(papaApron, "house", -2.8, 0, KZ + 2.3, Math.PI); papaApron.arms[0].rotation.set(-1.0, 0, 0.2); papaApron.arms[1].rotation.set(-1.15 + Math.sin(lt * 6) * 0.12, 0, -0.2); papaApron.extras.chop.visible = true;
  B.p.set(0.8 + lt * 0.2, 1);
});
// 15 glow — the bento shines in his hands
S(c0(Ls("glow")), "house", "night", 42, C("house", [-3.7, 6.0, -2.2], [-2.8, 3.6, KZ + 2.4], [-3.5, 5.8, -3.0], [-2.8, 3.6, KZ + 2.4]), (lt) => {
  papaHold(-0.35, 1.2 + eio(seg(lt, 0.4, 1.2)) * 1.3); papaApron.face({ eyes: "happy", mouth: "smile" });
});
S(c0(k("glow", "まぶしく")), "house", "night", 40, F(harutoPJ, { d: 3.0, d1: 2.6, yaw: -0.3, dy: 0.2 }), (lt) => {
  put(harutoPJ, "house", 6.0, 0, -6.5, -Math.PI / 2 - 0.3, 0.8); harutoPJ.face({ eyes: "wide", mouth: "o", brows: "up" });
  papaHold(-0.35, 2.4);
});
// 16 letters — trash can full of "ママより" drafts
S(c0(Ls("letters")), "house", "night", 40, C("house", [7.6, 5.4, -5.6], [5.2, 2.4, -9.4], [6.8, 4.6, -6.6], [5.2, 2.4, -9.4]), () => { B.p.set(1.6, 1); });
S(c0(k("letters", "山ほど")), "house", "night", 34, C("house", [0.8, KY + 2.6, KZ + 2.0], [0.6, KY, KZ + 0.4], [0.7, KY + 2.0, KZ + 1.4], [0.6, KY, KZ + 0.4]), () => { B.p.set(1.6, 1); });
// 17 dead — mama's photo with the black ribbon
S(c0(Ls("dead")), "house", "night", 38, C("house", [-5.6, 5.0, -5.6], [-12.6, 4.0, -6.8], [-7.6, 4.7, -6.2], [-12.6, 4.1, -6.8]), () => { });
S(c0(k("dead", "亡")), "house", "night", 40, F(harutoPJ, { d: 3.0, d1: 2.5, yaw: 0.2, dy: 0.2 }), (lt) => {
  put(harutoPJ, "house", 6.0, 0, -6.5, -Math.PI / 2 - 0.3, 0.8); harutoPJ.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: eio(seg(lt, 0, 1)) }); sob(harutoPJ, lt);
});
// 18 open — next day, haruto opens the bento (small voice)
S(c0(Ls("open")), "class", "day", 44, C("class", [3.2, 5.0, -3.6], [0, 2.6, 1.8], [2.4, 4.6, -2.6], [0, 2.6, 1.8]), (lt) => {
  seatKids(); allBentos(0.7); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95;
  const o = eio(seg(lt, 1.2, 1.2)); B.h.set(o * 1.4, o); haruto.face({ eyes: "sad", mouth: "smile", tears: 0.4 });
});
S(c0(k("open", "小さく")), "class", "day", 38, (u) => { const d = desk(); return { pos: V(100 + 0.3, d.top + 1.7 - u * 0.2, d.z + 2.6 - u * 0.4), look: V(100, d.top + 0.35, d.z + 0.45) }; }, (lt) => {
  seatKids(); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95; B.h.set(1.4, 1);
});
// 19 itadakimasu
S(c0(Ls("itad")), "class", "day", 40, F(haruto, { d: 3.0, d1: 2.5, yaw: 0.15, dy: 0.25, ly: -0.3 }), (lt) => {
  seatKids(); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.set(-1.5, 0, -0.55); haruto.arms[1].rotation.set(-1.5, 0, 0.55);
  B.h.set(1.5, 1); haruto.face({ eyes: "closed", mouth: "smile", tears: 0.8 });
  return [{ who: haruto, text: "いただきます、パパ", at: 0.05, size: 44 }];
});
// 20 end — the brightest ever; pull back on the class
S(c0(Ls("end")), "class", "day", 44, C("class", [2.0, 4.6, -2.0], [0, 2.8, 1.8], [7.5, 8.2, -9.6], [0, 2.6, 1.8]), (lt) => {
  seatKids(); sitOn(haruto, REF.studentChairs[1], Math.PI, 0.8); haruto.arms[0].rotation.x = haruto.arms[1].rotation.x = -0.95;
  const g = eio(seg(lt, 0.3, 1.6)); B.h.set(1.5 + g * 2.5, 1); allBentos(0.5);
  haruto.face({ eyes: "happy", mouth: "smile", tears: 0.6 }); for (const c of [kidA, kidB, kidC, kidK]) c.face({ eyes: "wide", mouth: "o" });
  return [{ flash: clamp((lt - 0.8) / 0.4, 0, 1) * (1 - clamp((lt - 1.4) / 0.8, 0, 1)) * 0.5 }];
});
S(c0(k("end", "まぶしく")), "house", "morning", 42, C("house", [-5.2, 5.8, -3.6], [-12.0, 4.0, -6.4], [-2.6, 8.4, -1.2], [-12.0, 3.4, -6.4]), (lt) => {
  put(papa, "house", -10.4, 0, -4.2, -2.0); idle(papa, lt); papa.face({ eyes: "happy", mouth: "smile", tears: 0.5 }); papa.neck.rotation.x = 0.1;
});

// ---------------- per-frame hooks ----------------
start(CH, { board: ["12月24日（木）", "きょうの きゅうしょく：なし", "おべんとうの日"], duty: "ハルト", classPlate: "4年2組", bedName: "ハルト",
  familyPic: (g, w, h) => { g.fillStyle = "#ffe2b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#ff9ec4"; g.fillRect(70, 90, 40, 90); g.fillStyle = "#f4f6f8"; g.fillRect(150, 70, 46, 110); g.fillStyle = "#3a8dde"; g.fillRect(122, 130, 24, 50); g.fillStyle = "#f3cba5"; g.beginPath(); g.arc(90, 76, 17, 0, 7); g.arc(173, 56, 19, 0, 7); g.arc(134, 116, 12, 0, 7); g.fill(); g.fillStyle = "#5b3421"; g.fillRect(70, 58, 40, 12); g.fillStyle = "#22201f"; g.fillRect(155, 34, 38, 12); } },
  { build: hooksBuild,
    before: () => { for (const c of CH) c.lying = false; for (const b of BENTOS) { b.set(0, 0); if (b.home) b.g.position.set(...b.home); } REF.butsu.visible = true; REF.blanket.position.z = -1.9; REF.blanket.scale.z = 1; REF.letter.visible = true; },
  });
