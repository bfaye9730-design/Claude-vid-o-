// EPISODE 7 「悪い夢の瓶」 — in this world, you can hand your bad dreams to someone else.
// Riku's mama is always sleepy. One night he finds jars of black smoke labelled with HIS nightmares: she has dreamt them all, for years.
import { THREE, V, clamp, lerp, seg, eio, makeChar, rbm, sm, JF,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start } from "./lib.js";
import { ctex } from "./kit.js";

// ---------------- characters ----------------
const tee = (txt, col = "#fff", bg) => (g, w, h) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = col; g.font = `bold 70px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const stars = (c) => (g, w, h) => { g.fillStyle = c; for (let i = 0; i < 10; i++) { const x = 25 + (i * 71) % 210, y = 30 + ((i * 47) % 200); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 14, a = k * 0.628 - 1.57; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } };
const riku = makeChar({ skin: "#f3cfae", hair: "spiky", hairColor: "#2a1d16", shirtColor: "#4cc9f0", sleeves: "short", pants: "#33415c", shoes: "#fff", seed: 71, shirt: tee("R") });
const rikuPJ = makeChar({ skin: "#f3cfae", hair: "spiky", hairColor: "#2a1d16", shirtColor: "#9ad1f5", sleeves: "long", pants: "#9ad1f5", shoes: "#9ad1f5", seed: 71, shirt: stars("#ffe066") });
const mama = makeChar({ skin: "#f6d3b5", hair: "bun", hairColor: "#3a2416", lashes: true, shirtColor: "#f4a261", sleeves: "long", pants: "#5a4a6a", shoes: "#3a2a2a", seed: 72 });
const mamaPJ = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#3a2416", lashes: true, shirtColor: "#c9b6e4", sleeves: "long", pants: "#c9b6e4", shoes: "#c9b6e4", seed: 72, shirt: stars("#fff") });
const director = makeChar({ skin: "#e3b48c", hair: "curly", hairColor: "#1a1a1a", glasses: true, shirtColor: "#222", sleeves: "long", pants: "#444", shoes: "#111", seed: 73, shirt: tee("CUT!", "#e63946") });
const boss = makeChar({ skin: "#efc9a6", hair: "slick", hairColor: "#555", shirtColor: "#ffffff", sleeves: "long", pants: "#2b2d42", shoes: "#111", seed: 74,
  shirt: (g, w, h) => { g.fillStyle = "#2b2d42"; g.fillRect(0, 0, 70, h); g.fillRect(w - 70, 0, 70, h); g.fillStyle = "#d62828"; g.beginPath(); g.moveTo(w / 2 - 14, 10); g.lineTo(w / 2 + 14, 10); g.lineTo(w / 2 + 8, 170); g.lineTo(w / 2, 190); g.lineTo(w / 2 - 8, 170); g.fill(); } });
const worker = makeChar({ skin: "#f3cba5", hair: "short", hairColor: "#2a2a2a", glasses: true, shirtColor: "#dfe7ef", sleeves: "long", pants: "#4a5568", shoes: "#222", seed: 75, shirt: tee("") });
const kidS = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#2a1d16", bow: "#ff6f91", lashes: true, shirtColor: "#ffd23f", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 76 });
const granny = makeChar({ skin: "#eac3a0", hair: "bun", hairColor: "#e9eaee", glasses: true, shirtColor: "#8e7dbe", sleeves: "long", pants: "#4a4060", shoes: "#3a2a2a", seed: 77 });
const teacher = makeChar({ skin: "#efc9a6", hair: "long", hairColor: "#2a1d16", lashes: true, shirtColor: "#90be6d", pants: "#33415c", shoes: "#222", seed: 78 });
const kidA = makeChar({ skin: "#eabf98", hair: "short", hairColor: "#3a2416", shirtColor: "#ff8c42", sleeves: "short", pants: "#1f2d5a", shoes: "#fff", seed: 79 });
const kidB = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#1e1a18", lashes: true, shirtColor: "#c77dff", sleeves: "short", pants: "#1f2d5a", shoes: "#fff", seed: 80 });
const CH = [riku, rikuPJ, mama, mamaPJ, director, boss, worker, kidS, granny, teacher, kidA, kidB];

// ---------------- jars of bad dreams ----------------
const GLASS = new THREE.MeshPhysicalMaterial({ color: "#e8f4ff", roughness: 0.08, transmission: 0, transparent: true, opacity: 0.16, depthWrite: false });
const SMOKE = new THREE.MeshStandardMaterial({ color: "#060608", roughness: 1.0 });
const labelDraw = (txt, sub, ico) => (g, w, h) => { g.fillStyle = "#fff7e0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b08a5a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = "#3a2a1a"; g.textAlign = "center"; g.font = `900 ${txt.length > 8 ? 34 : 40}px ${JF}`; g.fillText(txt, w / 2, 62); g.font = `800 ${sub.length > 8 ? 30 : 36}px ${JF}`; g.fillStyle = "#8b1e2d"; g.fillText(sub, w / 2, 116);
  if (ico === "fire") { g.fillStyle = "#ff7b00"; g.beginPath(); g.moveTo(w - 40, 140); g.quadraticCurveTo(w - 70, 110, w - 50, 80); g.quadraticCurveTo(w - 45, 105, w - 35, 95); g.quadraticCurveTo(w - 15, 120, w - 40, 140); g.fill(); }
  if (ico === "alone") { g.fillStyle = "#5a6b8c"; g.beginPath(); g.arc(w - 42, 96, 11, 0, 7); g.fill(); g.fillRect(w - 52, 108, 20, 28); } };
function jar(r = 0.32, h = 0.95, label) {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true), GLASS); gl.position.y = h / 2; g.add(gl);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(r, 24), GLASS); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.01; g.add(bot);
  const lid = rbm(r * 2.15, 0.16, r * 2.15, sm("#b07a4a", { roughness: 0.7 }), 0.05); lid.position.y = h + 0.06; g.add(lid);
  const puffs = []; for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.42 + (i % 3) * 0.1), 1), SMOKE); g.add(p); puffs.push(p); }
  g.userData.upd = (t) => { puffs.forEach((p, i) => { const a = t * (0.9 + i * 0.17) + i * 1.3; p.position.set(Math.sin(a) * r * 0.35, h * (0.25 + 0.12 * i) + Math.sin(a * 1.4) * 0.05, Math.cos(a) * r * 0.35); }); };
  if (label) { const lt = ctex("lab" + label.join(), 320, 160, labelDraw(...label)); const pl = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.0, r * 1.0), new THREE.MeshStandardMaterial({ map: lt, emissive: "#fff", emissiveMap: lt, emissiveIntensity: 0.25, roughness: 0.9 })); pl.position.set(0, h * 0.42, r + 0.012); g.add(pl); }
  g.userData.upd(0); return g;
}
const JARS = [];
const B = {};
function cloud(n = 6, s = 1) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 * s * (0.8 + (i % 3) * 0.25), 1), SMOKE); p.position.set(Math.sin(i * 2.4) * 0.45 * s, Math.cos(i * 1.7) * 0.16 * s, Math.cos(i * 2.4) * 0.3 * s); g.add(p); } return g; }

function build() {
  const Bd = SETS.bed, Cl = SETS.class, St = SETS.street;
  // shelf of jars in mama's room (back wall)
  B.shelf = new THREE.Group(); Bd.add(B.shelf); B.shelf.position.set(4.6, 0, -7.25);
  const wood = sm("#a47148", { roughness: 0.7 });
  for (const s of [-1, 1]) { const side = rbm(0.18, 5.4, 1.1, wood, 0.03); side.position.set(s * 2.3, 2.7, 0); B.shelf.add(side); }
  const labels = [["リク・五さい", "おばけの夢"], ["リク・六さい", "まいごの夢"], ["リク・七さい", "火事の夢", "fire"], ["リク・八さい", "いぬの夢"], ["リク・九さい", "ひとりぼっちの夢", "alone"], ["リク・九さい", "テストの夢"]];
  let li = 0;
  for (let lv = 0; lv < 3; lv++) {
    const bd = rbm(4.6, 0.14, 1.1, wood, 0.03); bd.position.set(0, 0.9 + lv * 1.6, 0); B.shelf.add(bd);
    for (let i = 0; i < 6; i++) { const lab = (lv === 1 && (i === 2 || i === 3)) ? labels[i === 2 ? 2 : 4] : (i % 2 ? labels[(i + lv) % 6] : null); const j = jar(0.3, 0.9, lab); j.position.set(-1.85 + i * 0.74, 0.97 + lv * 1.6, 0.05); B.shelf.add(j); JARS.push(j); if (lv === 1 && i === 2) B.j1 = j; if (lv === 1 && i === 3) B.j2 = j; }
  }
  // a few jars on the floor too
  for (let i = 0; i < 5; i++) { const j = jar(0.3, 0.9, i % 2 ? labels[i] : null); j.position.set(2.6 + i * 0.8, 0, -6.2 + (i % 2) * 0.3); Bd.add(j); JARS.push(j); B["fl" + i] = j; }
  // Riku's little jar for mama's pillow
  B.myJar = jar(0.24, 0.62, ["リクより", "ママへ"]); Bd.add(B.myJar); JARS.push(B.myJar);
  // dream cloud over mama while she sleeps
  B.mCloud = cloud(7, 1.1); mamaPJ.head.add(B.mCloud); B.mCloud.position.set(0, 0.7, 2.6); B.mCloud.rotation.x = -Math.PI / 2;
  // hook: kid's nightmare cloud and granny's jar
  B.kCloud = cloud(6, 0.9); St.add(B.kCloud);
  B.hJar = jar(0.3, 0.9); St.add(B.hJar); JARS.push(B.hJar);
  // director's jars (street) and boss's jar (class/office)
  B.dJars = []; for (let i = 0; i < 4; i++) { const j = jar(0.28, 0.8, null); St.add(j); B.dJars.push(j); JARS.push(j); }
  B.bJar = jar(0.3, 0.9); Cl.add(B.bJar); JARS.push(B.bJar);
  // piano for the recital (front of class)
  B.piano = new THREE.Group(); Cl.add(B.piano); B.piano.position.set(-5.2, 0, -3.6);
  const pb = rbm(3.6, 2.6, 1.4, sm("#151515", { roughness: 0.25 }), 0.08); pb.position.y = 1.3; B.piano.add(pb);
  const kb = rbm(3.4, 0.2, 0.7, sm("#fafafa"), 0.03); kb.position.set(0, 1.85, 0.95); B.piano.add(kb);
  for (let i = 0; i < 12; i++) { if (i % 7 === 2 || i % 7 === 6) continue; const k = rbm(0.12, 0.12, 0.4, sm("#111"), 0.02); k.position.set(-1.55 + i * 0.28, 2.0, 0.82); B.piano.add(k); }
  B.piano.rotation.y = 0.5;
}

// ---------------- helpers ----------------
const k = At, c0 = (t) => t - 0.08;
const hc = (ch, off, lo = [0, 0, 0], z = 0.12) => (u) => { const h = headC(ch); return { pos: h.clone().add(V(...off).multiplyScalar(1 - u * z)), look: h.clone().add(V(...lo)) }; };
const objCam = (obj, off, lo = [0, 0.4, 0], z = 0.15) => (u) => { const p = new THREE.Vector3(); obj.getWorldPosition(p); return { pos: p.clone().add(V(...off).multiplyScalar(1 - u * z)), look: p.clone().add(V(...lo)) }; };
const anim = (t) => { for (const j of JARS) j.userData.upd(t); };
const sleepy = (ch, lt, k0 = 0) => { const n = Math.max(0, Math.sin(lt * 2.4 + k0)); ch.neck.rotation.x = 0.1 + n * 0.45; ch.face({ eyes: n > 0.5 ? "closed" : "squint", mouth: n > 0.7 ? "o" : "flat", brows: "sad" }); };
const bedMama = (s = 1) => { lie(mamaPJ, "bed", -4, REF.mattress + 0.45 * s, -2.0, s); mamaPJ.lying = true; REF.blanket.position.z = -0.4; REF.blanket.scale.z = 0.55; };
const bedRiku = (s = 0.8) => { lie(rikuPJ, "bed", -4, REF.mattress + 0.45 * s / 0.8, -2.4, s); rikuPJ.lying = true; REF.blanket.position.z = -0.6; REF.blanket.scale.z = 0.55; };
const breakfast = () => { sitOn(mama, REF.chairA, 0); sitOn(riku, REF.chairB, Math.PI, 0.8); mama.arms[0].rotation.x = mama.arms[1].rotation.x = -0.95; riku.arms[0].rotation.x = riku.arms[1].rotation.x = -0.95; };

// ---------------- shots ----------------
// 1 hook — a girl's nightmare cloud floats into granny's jar
S(0, "street", "day", 42, C("street", [10.8, 4.4, 12.8], [10.6, 3.2, 2.4], [10.8, 4.2, 11.8], [10.6, 3.2, 2.4]), (lt) => {
  anim(lt); B.hJar.visible = true; put(kidS, "street", 9.4, 0.3, 2.6, 0.7, 0.72); put(granny, "street", 12.0, 0.3, 2.4, -0.7); idle(granny, lt); idle(kidS, lt, 2);
  kidS.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.4 }); granny.face({ eyes: "happy", mouth: "smile" });
  granny.arms[0].rotation.set(-1.2, 0, 0.25); granny.arms[1].rotation.set(-1.2, 0, -0.25);
  const hp = headC(granny), hk = headC(kidS); const jp = V(hp.x - 0.9, hp.y - 2.2, hp.z + 0.9); B.hJar.position.copy(SETS.street.worldToLocal(jp.clone()));
  const u = eio(seg(lt, 0.9, 2.2)); const cp = hk.clone().add(V(0, 1.0, 0)).lerp(jp.clone().add(V(0, 0.6, 0)), u); B.kCloud.visible = u < 0.98; B.kCloud.scale.setScalar(1 - u * 0.6); B.kCloud.position.copy(SETS.street.worldToLocal(cp));
  if (u > 0.9) kidS.face({ eyes: "happy", mouth: "grin" });
  return [{ who: kidS, text: "こわい夢みた…", at: 0.1, size: 40 }];
});
S(c0(k("hook", "他の人")), "street", "day", 38, objCam({ getWorldPosition: (v) => v.copy(headC(granny)).add(V(-0.9, -2.2, 0.9)) }, [0.6, 0.8, 3.2], [0, 0.4, 0]), (lt) => {
  anim(lt + 3); B.hJar.visible = true; put(kidS, "street", 9.4, 0.3, 2.6, 0.7, 0.72); put(granny, "street", 12.0, 0.3, 2.4, -0.7); granny.arms[0].rotation.set(-1.2, 0, 0.25); granny.arms[1].rotation.set(-1.2, 0, -0.25);
  granny.face({ eyes: "happy", mouth: "smile" }); kidS.face({ eyes: "happy", mouth: "grin" }); B.kCloud.visible = false;
  const jp = headC(granny).add(V(-0.9, -2.2, 0.9)); B.hJar.position.copy(SETS.street.worldToLocal(jp));
});
// 2 ex1 — the horror director buys everyone's nightmares
S(c0(Ls("ex1")), "street", "day", 42, F(director, { d: 4.6, d1: 4.0, yaw: 0.3, dy: 0.4, ly: -1.0 }), (lt) => {
  anim(lt); put(director, "street", 10.0, 0.3, 2.4, 0.2); idle(director, lt); director.arms[0].rotation.set(-1.1, 0, 0.3); director.arms[1].rotation.set(-1.1, 0, -0.3); talk(director, lt, { eyes: "sparkle", mouth: "grin" }, "laugh");
  const h = headC(director); B.dJars.forEach((j, i) => { j.visible = true; j.position.copy(SETS.street.worldToLocal(h.clone().add(V(-0.9 + i * 0.6, -2.4 + (i % 2) * 0.15, 1.0)))); });
  return [{ who: director, text: "最高の悪夢だ！", at: 0.3, size: 42 }];
});
// 3 ex2 — the boss hands all his nightmares to his staff
S(c0(Ls("ex2")), "class", "day", 42, C("class", [1.2, 5.0, 4.8], [1.2, 3.0, -3.0], [1.2, 4.8, 4.2], [1.2, 3.0, -3.0]), (lt) => {
  anim(lt); put(boss, "class", -0.4, 0, -3.4, 0.9); put(worker, "class", 2.8, 0, -3.0, -0.9); idle(boss, lt); idle(worker, lt);
  boss.arms[1].rotation.set(-1.4, 0, -0.2); boss.face({ eyes: "happy", mouth: "smirk" }); worker.face({ eyes: "sad", mouth: "wobble", brows: "sad" });
  const u = eio(seg(lt, 0.4, 1.4)); const a = headC(boss).add(V(0.9, -2.0, 0.6)), b = headC(worker).add(V(-0.7, -2.2, 0.6)); B.bJar.visible = true; B.bJar.position.copy(SETS.class.worldToLocal(a.lerp(b, u)));
  if (u > 0.9) worker.arms[0].rotation.set(-1.3, 0, 0.3);
  return [{ who: boss, text: "これ、よろしく", at: 0.2, size: 40 }];
});
// 4 intro — Riku's mama was always sleepy
S(c0(Ls("intro")), "house", "morning", 42, F(mama, { d: 5.6, d1: 5.0, yaw: -0.3, dy: 0.4, ly: -1.0 }), (lt) => {
  breakfast(); sleepy(mama, lt); riku.face({ eyes: "open", mouth: "flat" });
  return [{ who: mama, text: "ふぁ〜…", at: 0.4, size: 42 }];
});
S(c0(k("intro", "いつも")), "house", "morning", 40, OTS(riku, mama, { back: 2.6, side: 1.3, up: 0.9, ly: -0.4 }), (lt) => {
  breakfast(); mama.neck.rotation.x = 0.5; mama.face({ eyes: "closed", mouth: "o" }); riku.face({ eyes: "squint", mouth: "frown" });
  return [{ who: mama, text: "Zzz…", at: 0.3, size: 40 }];
});
// 5 t1 — class visit: nodding off at the back
S(c0(Ls("t1")), "class", "day", 42, F(mama, { d: 7.0, d1: 6.2, yaw: 0.45, dy: 1.2, ly: -1.4 }), (lt) => {
  sitOn(riku, REF.studentChairs[1], Math.PI, 0.8); riku.arms[0].rotation.x = riku.arms[1].rotation.x = -0.95;
  put(mama, "class", 2.2, 0, 10.0, Math.PI); idle(mama, lt); sleepy(mama, lt * 1.3); put(teacher, "class", 0, 0, -5.6, 0); idle(teacher, lt);
  return [{ text: "こっくり…", pos: headC(mama).add(V(1.4, 0.6, 0)), at: 0.4, size: 40 }];
});
S(c0(k("t1", "こっくり、こ")), "class", "day", 40, F(riku, { d: 4.0, d1: 3.6, yaw: 0.6, dy: 0.2, ly: -0.6 }), (lt) => {
  sitOn(riku, REF.studentChairs[1], Math.PI, 0.8); riku.arms[0].rotation.x = riku.arms[1].rotation.x = -0.95; riku.neck.rotation.y = 0.9; riku.face({ eyes: "squint", mouth: "frown", blush: true });
  put(mama, "class", 2.2, 0, 10.0, Math.PI); mama.neck.rotation.x = 0.55; mama.face({ eyes: "closed", mouth: "o" }); put(kidA, "class", -8, 0, 3.4, Math.PI, 0.8); talk(kidA, lt, { eyes: "happy", mouth: "laugh" }, "laugh");
});
// 6 t2 — fell asleep at the piano recital too
S(c0(Ls("t2")), "class", "day", 42, F(riku, { d: 4.2, d1: 3.7, yaw: -0.4, dy: 0.6, ly: -1.0 }), (lt) => {
  const p = B.piano; const a = p.rotation.y; put(riku, "class", p.position.x - Math.sin(a) * 1.2 * -1 * 0, 0, 0, 0, 0.8);
  const fx = p.position.x + Math.sin(a) * 1.9, fz = p.position.z + Math.cos(a) * 1.9; put(riku, "class", fx, 0, fz, a + Math.PI, 0.8);
  riku.arms[0].rotation.set(-1.25 + Math.sin(lt * 14) * 0.12, 0, 0.15); riku.arms[1].rotation.set(-1.25 + Math.cos(lt * 13) * 0.12, 0, -0.15); riku.face({ eyes: "open", mouth: "smile" });
  return [{ text: "♪ ♫ ♪", pos: headC(riku).add(V(0.4, 0.9, 0)), at: 0.2, size: 44 }];
});
S(c0(k("t2", "寝て")), "class", "day", 40, F(mama, { d: 4.0, d1: 3.5, yaw: 0.3, dy: 0.4, ly: -0.7 }), (lt) => {
  sitOn(mama, REF.studentChairs[1], Math.PI); mama.arms[0].rotation.x = mama.arms[1].rotation.x = -0.4; mama.neck.rotation.x = 0.6; mama.neck.rotation.z = 0.25; mama.face({ eyes: "closed", mouth: "o" });
  for (const [c, i] of [[kidA, 0], [kidB, 2]]) { sitOn(c, REF.studentChairs[i], Math.PI, 0.8); c.face({ eyes: "open", mouth: "smile" }); }
  return [{ who: mama, text: "Zzz…", at: 0.3, size: 42 }];
});
// 7 cry — "you don't have to come, mama!"
S(c0(Ls("cry")), "street", "day", 42, C("street", [11.3, 4.8, 12.6], [11.3, 3.6, 2.5], [11.3, 4.7, 12.0], [11.3, 3.6, 2.5]), (lt) => {
  put(riku, "street", 10.0, 0.3, 2.6, 0.9, 0.8); put(mama, "street", 12.6, 0.3, 2.4, -1.0); idle(mama, lt); sob(riku, lt);
  riku.face({ eyes: "closed", mouth: "open", brows: "angry", tears: 1 }); mama.face({ eyes: "sad", mouth: "o", brows: "sad" });
  return [{ who: riku, text: "ママなんか来なくていい！", at: 0.1, size: 40 }];
});
// 8 sorry
S(c0(Ls("sorry")), "street", "day", 40, C("street", [13.6, 4.8, 10.2], [12.4, 4.0, 2.4], [13.5, 4.7, 9.6], [12.4, 4.0, 2.4]), (lt) => {
  put(riku, "street", 10.0, 0.3, 2.6, 0.9, 0.8); put(mama, "street", 12.6, 0.3, 2.4, -1.0); idle(mama, lt); sob(riku, lt);
  mama.face({ eyes: "sad", mouth: "smile", brows: "sad" }); mama.neck.rotation.x = 0.2;
  return [{ who: mama, text: "ごめんね", at: 0.5, size: 42 }];
});
// 9 never — Riku never had a single bad dream
S(c0(Ls("never")), "bed", "night", 40, (u) => hc(rikuPJ, [1.0, 3.4, 1.6], [0, -0.3, 0.4])(u), (lt) => {
  bedRiku(); B.shelf.visible = false; rikuPJ.face({ eyes: "closed", mouth: "smile" });
  return [{ text: "すぅ…すぅ…", pos: V(X.bed - 2.4, REF.mattress + 2.8, -6.4), at: 0.3, size: 38 }];
});
// 10 jars — one night, in mama's room, many jars
S(c0(Ls("jars")), "bed", "night", 42, C("bed", [-0.6, 5.6, 2.2], [4.4, 2.8, -6.6], [0.0, 5.4, 1.4], [4.4, 2.8, -6.6]), (lt) => {
  anim(lt); put(rikuPJ, "bed", 2.0, 0, -3.0, 2.61, 0.8); idle(rikuPJ, lt); rikuPJ.face({ eyes: "wide", mouth: "o" });
});
S(c0(k("jars", "たくさん")), "bed", "night", 40, C("bed", [4.6, 3.6, -1.2], [4.6, 2.8, -7.2], [4.6, 3.4, -2.0], [4.6, 2.8, -7.2]), (lt) => { anim(lt + 2); });
// 11 smoke — black smoke and a label
S(c0(Ls("smoke")), "bed", "night", 38, (u) => objCam(B.j1, [0.4, 0.6, 2.6], [0.35, 0.45, 0])(u), (lt) => { anim(lt * 1.5); });
// 12-13 labels
S(c0(Ls("l1")), "bed", "night", 30, (u) => objCam(B.j1, [0, 0.4, 2.9], [0, 0.45, 0], 0.2)(u), (lt) => { anim(lt * 1.5); });
S(c0(Ls("l2")), "bed", "night", 30, (u) => objCam(B.j2, [0, 0.4, 2.9], [0, 0.45, 0], 0.2)(u), (lt) => { anim(lt * 1.5 + 4); });
// 14 all — mama dreams all of Riku's nightmares, every night
S(c0(Ls("all")), "bed", "night", 40, (u) => hc(mamaPJ, [3.4, 4.8, 3.8], [0, 0.8, 0])(u), (lt) => {
  anim(lt); bedMama(); B.shelf.visible = true; B.mCloud.visible = true; B.mCloud.rotation.z = lt * 0.4;
  mamaPJ.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 0.3 }); mamaPJ.neck.rotation.z = Math.sin(lt * 3) * 0.2;
});
S(c0(k("all", "全部")), "bed", "night", 42, C("bed", [2.8, 6.2, 2.4], [-2.4, 2.6, -4.4], [2.4, 6.0, 1.8], [-2.4, 2.6, -4.4]), (lt) => {
  anim(lt); bedMama(); B.mCloud.visible = true; put(rikuPJ, "bed", -0.4, 0, -2.8, -Math.PI / 2 + 0.5, 0.8); rikuPJ.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.6 }); sob(rikuPJ, lt);
});
// 15 years — that's why she hadn't slept properly for years
S(c0(Ls("years")), "house", "morning", 42, F(mama, { d: 4.2, d1: 3.6, yaw: 0.4, dy: 0.2, ly: -0.8 }), (lt) => {
  put(mama, "house", -4.0, 0, -8.6, Math.PI); idle(mama, lt); mama.arms[0].rotation.set(-1.0, 0, 0.1); mama.arms[1].rotation.set(-1.0, 0, -0.1); sleepy(mama, lt * 1.6, 1);
});
S(c0(k("years", "ちゃんと")), "house", "night", 40, F(mama, { d: 3.6, d1: 3.1, yaw: -0.3, dy: 0.1, ly: -0.6 }), (lt) => {
  sitOn(mama, REF.chairA, 0); mama.arms[0].rotation.set(-1.6, 0, 0.4); mama.arms[1].rotation.set(-1.6, 0, -0.4); mama.neck.rotation.x = 0.4; mama.face({ eyes: "closed", mouth: "flat", brows: "sad" });
});
// 16 put — Riku places a little jar by her pillow
const putScene = (lt, u) => { anim(lt); bedMama(); B.mCloud.visible = false; put(rikuPJ, "bed", -0.2, 0, -5.6, -Math.PI / 2, 0.8); idle(rikuPJ, lt);
  rikuPJ.arms[1].rotation.set(-1.3 + u * 0.3, 0, 0.1); const st = V(X.bed - 1.0, REF.mattress + 0.05, -6.8); const hand = headC(rikuPJ).add(V(-1.2, -1.9, -0.3)); B.myJar.visible = true; B.myJar.position.copy(SETS.bed.worldToLocal(hand.lerp(st, u))); };
S(c0(Ls("put")), "bed", "night", 42, C("bed", [-0.4, 5.8, 1.4], [-1.4, 2.6, -6.0], [-0.6, 5.6, 0.8], [-1.4, 2.6, -6.0]), (lt) => {
  putScene(lt, eio(seg(lt, 0.8, 1.6))); rikuPJ.face({ eyes: "open", mouth: "smile" }); mamaPJ.face({ eyes: "closed", mouth: "flat", brows: "sad" });
});
S(c0(k("put", "小さな")), "bed", "night", 36, (u) => objCam(B.myJar, [-0.5, 1.1, 2.1], [0, 0.3, 0])(u), (lt) => {
  putScene(lt + 3, 1); mamaPJ.face({ eyes: "closed", mouth: "flat", brows: "sad" });
});
// 17 mine — "I'll take today's bad dream"
S(c0(Ls("mine")), "bed", "night", 40, F(rikuPJ, { d: 3.8, d1: 3.3, yaw: -0.3, dy: 0.3, ly: -0.6 }), (lt) => {
  putScene(lt + 4, 1); rikuPJ.root.rotation.y = 0.2; rikuPJ.arms[1].rotation.set(-0.2, 0, 0.1); rikuPJ.face({ eyes: "happy", mouth: "smile" });
  return [{ who: rikuPJ, text: "今日の悪い夢は、ぼくがもらうね", at: 0.2, size: 34 }];
});
// 18 end — for the first time in years, mama sleeps soundly; slow pull back
S(c0(Ls("end")), "bed", "night", 40, (u) => hc(mamaPJ, lerpA([1.4, 2.0, 1.8], [3.6, 7.4, 5.2], eio(u)), [0, -0.4, 0], 0)(0), (lt) => {
  putScene(lt + 6, 1); put(rikuPJ, "bed", -0.2, 0, -5.6, -Math.PI / 2, 0.8); rikuPJ.root.visible = false;
  mamaPJ.face({ eyes: "closed", mouth: "smile" }); mamaPJ.neck.rotation.z = 0;
  return [{ text: "すぅ…", pos: headC(mamaPJ).add(V(0.9, 1.1, 0)), at: 1.0, size: 38 }];
});
function lerpA(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }

// ---------------- start ----------------
start(CH, { board: ["授業参観", "6月20日（土）", "ピアノ発表会"], classPlate: "3年1組", bedName: "ママ", bedColor: "#b8a8dc", bedWall: "#f1ecf9", bedCurtain: "#9d8ac7", bedNameColor: "#6a55a8",
  familyPic: (g, w, h) => { g.fillStyle = "#dbe8ff"; g.fillRect(0, 0, w, h); } },
  { build,
    before: () => { for (const c of CH) c.lying = false; B.shelf.visible = true; B.myJar.visible = false; B.mCloud.visible = false; B.kCloud.visible = false; B.hJar.visible = false; B.bJar.visible = false; for (const j of B.dJars) j.visible = false;
      REF.blanket.position.z = -1.9; REF.blanket.scale.z = 1; if (REF.car) REF.car.visible = false; },
  });
