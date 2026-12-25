// EPISODE 6 「白い髪」 — in this world, each worry you take on for someone turns one of your hairs white.
// Kaito (15) is covered in white hair; Hina is ashamed. His diary: every white hair was one of Hina's worries (tests, loneliness, mama's illness).
import { THREE, V, clamp, lerp, seg, eio, makeChar, sign, rbm, sm, mesh, JF, rr, cvTex,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start } from "./lib.js";
import { strand } from "./char.js";
import { ctex, paper } from "./kit.js";

// ---------------- characters ----------------
const tee = (txt, col = "#fff") => (g, w, h) => { g.fillStyle = col; g.font = `bold 64px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const sailor = (c) => (g, w, h) => { g.fillStyle = "#1f2d5a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, 120); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(30, 0); g.lineTo(w - 30, 0); g.lineTo(w / 2, 96); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(w / 2 - 26, 110); g.lineTo(w / 2 + 26, 110); g.lineTo(w / 2, 150); g.fill(); };
const gakuran = (g, w, h) => { g.fillStyle = "#1c2030"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9c46a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 44, 7, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.fillRect(w / 2 - 34, 0, 68, 12); };
const hina = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#2a1d16", bow: "#ffb703", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#1f2d5a", shoes: "#e53935", seed: 61, shirt: sailor("#e53950") });
const hinaPJ = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#2a1d16", bow: "#ffb703", lashes: true, shirtColor: "#ffd6e6", sleeves: "long", pants: "#ffd6e6", shoes: "#ffd6e6", seed: 61, shirt: (g, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(30 + (i * 67) % 210, 30 + ((i * 41) % 200), 10, 0, 7); g.fill(); } } });
const kaito = makeChar({ skin: "#f3cba5", hair: "short", hairColor: "#e9eaee", shirtColor: "#1c2030", sleeves: "long", pants: "#1c2030", shoes: "#111", seed: 62, shirt: gakuran });
const kaitoPJ = makeChar({ skin: "#f3cba5", hair: "short", hairColor: "#e9eaee", shirtColor: "#5a6b8c", sleeves: "long", pants: "#3a4660", shoes: "#3a4660", seed: 62, shirt: tee("K") });
const teacher = makeChar({ skin: "#efc9a6", hair: "short", hairColor: "#f4f4f6", glasses: true, shirtColor: "#7aa6d8", pants: "#3a3f4a", shoes: "#1c1c1c", seed: 63, shirt: tee("") });
const gramps = makeChar({ skin: "#e3b48c", hair: "slick", hairColor: "#141414", shirtColor: "#ff7a59", sleeves: "short", pants: "#f1e3c6", shoes: "#8a5a3a", seed: 64,
  shirt: (g, w, h) => { g.fillStyle = "#ffe066"; for (let i = 0; i < 9; i++) { const x = 30 + (i * 73) % 200, y = 40 + ((i * 53) % 180); g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 10, 6, a, 0, 7); } g.fill(); } } });
const lady = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#3a2416", lashes: true, shirtColor: "#8ecae6", pants: "#3a5a9a", shoes: "#fff", seed: 65 });
const kidS = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#2a1d16", shirtColor: "#ffd23f", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 66 });
const kidA = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#3a2416", shirtColor: "#ffffff", sleeves: "short", pants: "#1f2d5a", shoes: "#fff", seed: 67, shirt: sailor("#3a7bd5") });
const kidB = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#1e1a18", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#1f2d5a", shoes: "#fff", seed: 68, shirt: sailor("#2a9d8f") });
const mom = makeChar({ skin: "#f6d3b5", hair: "bun", hairColor: "#3a2416", lashes: true, shirtColor: "#cfe8ff", sleeves: "long", pants: "#cfe8ff", shoes: "#cfe8ff", seed: 69 });
const CH = [hina, hinaPJ, kaito, kaitoPJ, teacher, gramps, lady, kidS, kidA, kidB, mom];

// white strand on a hair dome (azimuth a, 0 = front)
const WM = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.35, emissive: "#ffffff", emissiveIntensity: 0.25 });
const dome = (a, el, r = 0.77) => [Math.sin(a) * Math.cos(el) * r, 1.0 + Math.sin(el) * 0.52, Math.cos(a) * Math.cos(el) * r];
function addWhite(ch, a, name) { const s = strand([dome(a, 1.25, 0.79), dome(a, 0.85, 0.79), dome(a, 0.45, 0.79), dome(a, 0.1, 0.79), [Math.sin(a) * 0.82, 0.8, Math.cos(a) * 0.82]], 0.08, 0.06, WM); ch.head.add(s); ch.extras[name] = s; return s; }
const sparkle = []; // little stars that pop when a strand turns white
function addSpark(ch, a, name) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: "#fffbe0", toneMapped: false })); const p = dome(a + Math.sin(i * 2.1) * 0.25, 0.5 + i * 0.12, 0.92); m.position.set(...p); g.add(m); } ch.head.add(g); ch.extras[name] = g; }
addWhite(lady, 0.75, "w"); addSpark(lady, 0.75, "sp");
addWhite(hinaPJ, -0.3, "w"); addSpark(hinaPJ, -0.3, "sp");
// kaito: a few dark strands left in the white + his cap
{ const cm = sm("#20335c", { roughness: 0.6 }); const cap = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(0.84, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), cm); d.scale.y = 0.72; d.position.y = 1.02; cap.add(d); const br = rbm(1.15, 0.07, 0.62, cm, 0.03); br.position.set(0, 1.06, 0.92); cap.add(br); const lg = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), sm("#fff")); lg.position.set(0, 1.35, 0.76); lg.rotation.x = -0.5; cap.add(lg); kaito.head.add(cap); kaito.extras.cap = cap; }
// sunglasses for gramps
{ const sg = new THREE.Group(); const m = sm("#111", { roughness: 0.2 }); for (const s of [-1, 1]) { const l = rbm(0.42, 0.26, 0.06, m, 0.06); l.position.set(s * 0.25, 0.73, 0.7); sg.add(l); } gramps.head.add(sg); }

// ---------------- props ----------------
const B = {};
const diaryDraw = (n) => (g, w, h) => {
  g.fillStyle = "#fffdf4"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9e3d0"; g.fillRect(w / 2 - 3, 0, 6, h);
  g.strokeStyle = "#cfe0f0"; g.lineWidth = 2; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(20, 60 + i * 40); g.lineTo(w - 20, 60 + i * 40); g.stroke(); }
  g.fillStyle = "#2b2b2b"; g.font = `bold 34px ${JF}`; g.fillText("カイトの日記", 30, 44);
  const L = ["ヒナの、テストのこわさ。", "　　もらった。", "ヒナの、ひとりぼっちの", "　　さみしさ。もらった。", "ママの病気のこと。", "ヒナには言わない。", "　　全部もらう。"];
  const upto = [0, 2, 4, 7][n]; g.font = `800 30px ${JF}`;
  for (let i = 0; i < upto; i++) { g.fillStyle = i >= 4 ? "#b3243a" : "#1d3557"; g.fillText(L[i], i < 4 && i % 2 ? 40 : 30, 92 + i * 52); }
};
function build() {
  const Bd = SETS.house, Cl = SETS.class, St = SETS.street;
  // diary on kaito's desk
  B.diary = new THREE.Group(); Bd.add(B.diary); B.diary.position.set(1.4, REF.tableTop + 0.08, -1.3); B.diary.rotation.y = 0.1;
  B.diaryPg = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85, emissive: "#fff", emissiveIntensity: 0.0 })); B.diaryPg.rotation.x = -Math.PI / 2; B.diary.add(B.diaryPg);
  const cover = rbm(2.0, 0.08, 2.5, sm("#7b4b2a"), 0.03); cover.position.y = -0.05; B.diary.add(cover);
  B.setDiary = (n) => { const t = ctex("diary" + n, 480, 600, diaryDraw(n)); const m = B.diaryPg.material; if (m.map !== t) { m.map = m.emissiveMap = t; m.needsUpdate = true; } };
  // test paper on Hina's desk + teacher's paper stack
  const D = REF.desks;
  B.test = paper(1.3, 1.7, 260, 340, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#333"; g.font = `bold 30px ${JF}`; g.fillText("さんすう テスト", 20, 42); g.strokeStyle = "#ccc"; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20, 80 + i * 40); g.lineTo(w - 20, 80 + i * 40); g.stroke(); } g.strokeStyle = "#e63946"; g.lineWidth = 6; g.beginPath(); g.arc(w - 70, h - 70, 46, 0, 7); g.stroke(); g.fillStyle = "#e63946"; g.font = `900 40px ${JF}`; g.textAlign = "center"; g.fillText("100", w - 70, h - 56); });
  B.test.rotation.x = -Math.PI / 2; B.test.position.set(D[1].x, D[1].top + 0.02, D[1].z + 0.4); Cl.add(B.test);
  for (let i = 0; i < 9; i++) { const p = rbm(1.4, 0.04, 1.8, sm(i % 2 ? "#fff" : "#f4f1e8"), 0.01); p.position.set(1.6 + (i % 3) * 0.03, REF.tdeskTop + 0.03 + i * 0.05, -7 + (i % 2) * 0.05); p.rotation.y = i * 0.04; Cl.add(p); }
  // a bandage on the kid's knee for the hook (street)
}

// ---------------- helpers ----------------
const k = At, c0 = (t) => t - 0.08;
const HC = (p0, l0, p1, l1) => (u) => { const h = REF.hmattress; const f = (a) => [a[0], a[1] + h, a[2]]; return C("hosp", f(p0), f(l0), f(p1 || p0), f(l1 || l0))(u); };
const headCam = (ch, off, lo = [0, 0, 0]) => (u) => { const h = headC(ch); const a = ch.root.rotation.y; const o = V(off[0], off[1], off[2]).applyAxisAngle(V(0, 1, 0), a).multiplyScalar((1 - u * 0.12) * ch.scale); return { pos: h.clone().add(o), look: h.clone().add(V(...lo).multiplyScalar(ch.scale)) }; };
const pop = (lt, t0) => clamp((lt - t0) / 0.25, 0, 1);
const walkPair = (lt, gap = 1.4, sp = 1.0) => { const x = 6 + lt * 1.6 * sp; put(hina, "street", x + gap, 0.3, 2.6, Math.PI / 2, 0.78); walk(hina, lt, 1.1); put(kaito, "street", x, 0.3, 2.3, Math.PI / 2, 0.92); walk(kaito, lt + 0.4, 1.0); return x; };

// ---------------- shots ----------------
// 1 hook — a mother comforts her crying child; one hair turns white
S(0, "street", "day", 42, C("street", [11.6, 4.4, 12.6], [10.4, 3.0, 2.4], [11.2, 4.2, 11.4], [10.4, 3.0, 2.4]), (lt) => {
  put(lady, "street", 9.8, 0.3, 2.4, 0.6); put(kidS, "street", 11.8, 0.3, 3.6, -2.0, 0.7); idle(lady, lt); sob(kidS, lt);
  lady.arms[0].rotation.set(-1.3, 0, 0.4); lady.arms[1].rotation.set(-1.3, 0, -0.2); lady.face({ eyes: "sad", mouth: "flat", brows: "sad" }); kidS.face({ eyes: "closed", mouth: "wobble", tears: 1 });
  return [{ who: kidS, text: "えーん！", at: 0.2, size: 44 }];
});
S(c0(k("hook", "髪が")) - 0.3, "street", "day", 38, headCam(lady, [1.2, 1.5, 4.2], [0, -0.2, 0]), (lt) => {
  put(lady, "street", 9.8, 0.3, 2.4, 0.6); put(kidS, "street", 11.2, 0.3, 2.9, -2.2, 0.7); lady.arms[0].rotation.set(-1.3, 0, 0.4); lady.arms[1].rotation.set(-1.3, 0, -0.2);
  lady.face({ eyes: "sad", mouth: "smile", brows: "sad" }); const p = pop(lt, 0.5); lady.extras.w.visible = p > 0; lady.extras.w.scale.setScalar(0.6 + p * 0.4); lady.extras.sp.visible = p > 0 && lt < 1.6; lady.extras.sp.scale.setScalar(p * 1.2);
});
// 2 ex1 — teachers: white at thirty
S(c0(Ls("ex1")), "class", "day", 42, F(teacher, { d: 4.6, d1: 4.0, yaw: 0.1, dy: 0.5, ly: -1.2 }), (lt) => {
  put(teacher, "class", 4.0, 0, -4.4, 0.05); idle(teacher, lt); teacher.arms[1].rotation.set(-1.0, 0, 0); teacher.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); teacher.neck.rotation.x = 0.15;
  put(kidA, "class", -1.4, 0, -1.6, 0.9, 0.78); put(kidB, "class", -3.6, 0, -2.2, 0.8, 0.78); idle(kidA, lt, 2); idle(kidB, lt, 2); talk(kidA, lt, { eyes: "happy", mouth: "laugh" }, "laugh"); talk(kidB, lt + 0.2, { eyes: "happy", mouth: "laugh" }, "laugh");
  return [{ who: teacher, text: "はぁ……", at: 0.6, size: 42 }];
});
// 3 ex2 — carefree people stay black at eighty
S(c0(Ls("ex2")), "street", "day", 42, C("street", [-9.0, 4.0, 9.6], [-9.0, 2.6, 0.8], [-9.0, 3.8, 8.6], [-9.0, 2.6, 0.8]), (lt) => {
  put(gramps, "street", -9.0, 0.3 + 1.0, 0.9, 0); gramps.legs[0].rotation.x = gramps.legs[1].rotation.x = -Math.PI / 2; gramps.root.position.y = 0.3 + 1.75 + 0.47 - 2;
  gramps.arms[0].rotation.set(-2.9, 0, 0.3); gramps.arms[1].rotation.set(-2.9, 0, -0.3); gramps.face({ eyes: "happy", mouth: "grin" });
  return [{ who: gramps, text: "ま、いっか〜♪", at: 0.4, size: 42 }];
});
// 4 intro — Kaito, 15, covered in white hair
S(c0(Ls("intro")), "street", "day", 42, (u, lt) => { const x = X.street + 6 + lt * 1.6; return { pos: V(x + 1.8, 4.4, 13.2), look: V(x + 1.1, 3.0, 2.4) }; }, (lt) => {
  walkPair(lt, 2.2); hina.face({ eyes: "open", mouth: "smile" }); kaito.face({ eyes: "happy", mouth: "smile" });
});
S(c0(k("intro", "十五")), "street", "day", 36, headCam(kaito, [-1.6, 1.2, 4.8], [0, -0.3, 0]), (lt) => {
  put(kaito, "street", 10.0, 0.3, 2.3, 0.2, 0.92); idle(kaito, lt); kaito.face({ eyes: "open", mouth: "smile" });
});
// 5 laugh — classmates laugh at him
S(c0(Ls("laugh")), "class", "day", 44, C("class", [-0.6, 8.6, 6.4], [-0.6, 2.6, -2.4], [-0.6, 8.2, 5.6], [-0.6, 2.6, -2.4]), (lt) => {
  put(kaito, "class", 1.0, 0, -3.6, -0.3, 0.92); idle(kaito, lt); kaito.face({ eyes: "open", mouth: "smile" });
  put(hina, "class", 3.4, 0, -1.4, -0.4, 0.78); idle(hina, lt); hina.face({ eyes: "sad", mouth: "frown", brows: "sad", blush: true });
  for (const [c, x, z, r] of [[kidA, -2.4, -1.4, 0.5], [kidB, -4.6, -2.4, 0.7]]) { put(c, "class", x, 0, z, r, 0.78); idle(c, lt, 2); talk(c, lt + x, { eyes: "happy", mouth: "laugh" }, "laugh"); c.arms[1].rotation.set(-1.6, 0, 0.1); }
  return [{ who: kidA, text: "おじいちゃんみたい！", at: 0.3, size: 40 }];
});
// 6 walk — Hina walks far ahead
S(c0(Ls("walk")), "street", "day", 42, (u, lt) => { const x = X.street + 6 + lt * 1.6; return { pos: V(x + 2.1, 5.0, 17.0), look: V(x + 2.1, 2.6, 2.4) }; }, (lt) => {
  walkPair(lt, 4.2); hina.face({ eyes: "squint", mouth: "frown", brows: "angry" }); kaito.face({ eyes: "open", mouth: "flat" });
});
// 7 hat — "put a cap on! it's embarrassing!"
S(c0(Ls("hat")), "street", "day", 42, C("street", [11.2, 4.4, 11.0], [11.2, 3.4, 2.5], [11.2, 4.3, 10.4], [11.2, 3.4, 2.5]), (lt) => {
  put(hina, "street", 12.4, 0.3, 2.6, -Math.PI / 2 + 0.2, 0.78); put(kaito, "street", 9.8, 0.3, 2.4, Math.PI / 2 - 0.1, 0.92); idle(hina, lt, 2); idle(kaito, lt);
  talk(hina, lt, { eyes: "squint", mouth: "frown", brows: "angry" }, "open"); hina.arms[0].rotation.set(0.2, 0, -0.4); hina.arms[1].rotation.set(0.2, 0, 0.4);
  return [{ who: hina, text: "帽子かぶってよ！はずかしいから！", at: 0.1, size: 36 }];
});
// 8 quiet — Kaito silently puts it on
S(c0(Ls("quiet")), "street", "day", 40, F(kaito, { d: 4.6, d1: 4.0, yaw: -0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  put(hina, "street", 12.4, 0.3, 2.6, -Math.PI / 2 + 0.2, 0.78); put(kaito, "street", 9.8, 0.3, 2.4, Math.PI / 2 - 0.4, 0.92);
  const u = eio(seg(lt, 0.2, 0.9)); kaito.extras.cap.visible = u > 0.55; kaito.arms[1].rotation.set(-2.9 * (u < 0.55 ? u / 0.55 : 1 - (u - 0.55) / 0.45 * 0.9), 0, 0.2);
  kaito.face({ eyes: "sad", mouth: "smile" }); kaito.neck.rotation.x = 0.2;
});
// 9 none — Hina never had a worry
S(c0(Ls("none")), "bed", "day", 42, F(hina, { d: 5.6, d1: 5.0, yaw: 0.4, dy: 1.0, ly: -0.6 }), (lt) => {
  put(hina, "bed", -2.4, REF.mattress + 0.47 * 0.78 - 2 * 0.78, -1.4, Math.PI / 2, 0.78); hina.legs[0].rotation.x = hina.legs[1].rotation.x = -1.3; hina.arms[0].rotation.set(-1.2, 0, 0.2); hina.arms[1].rotation.set(-1.2, 0, -0.2);
  hina.face({ eyes: "happy", mouth: "grin" }); hina.neck.rotation.z = Math.sin(lt * 4) * 0.12;
  return [{ who: hina, text: "ふんふん♪", at: 0.3, size: 42 }];
});
// 10 even — before tests… and the day mama went to hospital
S(c0(Ls("even")), "class", "day", 40, F(hina, { d: 5.2, d1: 4.6, yaw: 0.5, dy: 1.6, ly: -1.3 }), (lt) => {
  sitOn(hina, REF.studentChairs[1], Math.PI, 0.78); hina.arms[0].rotation.x = hina.arms[1].rotation.x = -0.95; hina.face({ eyes: "happy", mouth: "smile" }); B.test.visible = true;
});
S(c0(k("even", "ママが")), "hosp", "day", 42, F(hina, { d: 5.8, d1: 5.2, yaw: -0.55, dy: 1.2, ly: -0.6 }), (lt) => {
  lie(mom, "hosp", -3.2, REF.hmattress + 0.45, -0.2, 1); mom.face({ eyes: "closed", mouth: "smile" }); REF.hblanket.position.z = 0.6;
  put(hina, "hosp", 0.8, 0, -0.4, 0.2, 0.78); idle(hina, lt); hina.face({ eyes: "happy", mouth: "smile" });
  put(kaito, "hosp", 0.8, 0, -3.4, -Math.PI / 2 + 0.3, 0.92); idle(kaito, lt); kaito.face({ eyes: "sad", mouth: "smile", brows: "sad" });
  return [{ who: hina, text: "ママ、すぐ治るよね！", at: 0.3, size: 38 }];
});
// 11 diary — Hina finds her brother's diary (he fell asleep at his desk)
const deskSleep = () => { sitOn(kaitoPJ, REF.chairA, 0, 0.92); kaitoPJ.arms[0].rotation.set(-1.45, 0, 0.3); kaitoPJ.arms[1].rotation.set(-1.45, 0, -0.3); kaitoPJ.neck.rotation.x = 0.75; kaitoPJ.face({ eyes: "closed", mouth: "flat" }); };
S(c0(Ls("diary")), "house", "night", 44, F(hinaPJ, { d: 5.6, d1: 5.0, yaw: 0.9, dy: 2.4, ly: -1.2 }), (lt) => {
  deskSleep(); B.setDiary(3); put(hinaPJ, "house", 3.6, 0, 1.8, -2.54, 0.78); idle(hinaPJ, lt); hinaPJ.face({ eyes: "wide", mouth: "o" });
});
// 12-14 diary lines
const dCam = (u) => { const t = REF.tableTop; return { pos: V(X.house + 1.5, t + 3.9 - u * 0.4, -1.3 + 1.7), look: V(X.house + 1.4, t, -1.75) }; };
S(c0(Ls("d1")), "house", "night", 40, dCam, (lt) => { deskSleep(); B.setDiary(1); });
S(c0(Ls("d2")), "house", "night", 40, dCam, (lt) => { deskSleep(); B.setDiary(2); });
S(c0(Ls("d3")), "house", "night", 40, dCam, (lt) => { deskSleep(); B.setDiary(3); });
S(c0(k("d3", "全部")), "hosp", "night", 42, F(kaito, { d: 5.2, d1: 4.6, yaw: -0.55, dy: 1.0, ly: -0.6 }), (lt) => {
  put(kaito, "hosp", 0.8, 0, -0.4, 0.2, 0.92); kaito.arms[0].rotation.set(-2.5, 0, 0.45); kaito.arms[1].rotation.set(-2.5, 0, -0.45); kaito.neck.rotation.x = 0.35; kaito.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 0.6 });
  lie(mom, "hosp", -3.2, REF.hmattress + 0.45, -0.2, 1); mom.face({ eyes: "closed", mouth: "flat" }); REF.hblanket.position.z = 0.6;
});
// 15 each — every white hair was one of Hina's worries
S(c0(Ls("each")), "house", "night", 40, F(kaitoPJ, { d: 3.4, d1: 3.0, yaw: 0.2, dy: 2.4, ly: -0.4 }), (lt) => {
  deskSleep(); B.setDiary(3);
});
S(c0(k("each", "ヒナの")), "house", "night", 40, F(hinaPJ, { d: 4.2, d1: 3.6, yaw: 0.6, dy: 1.4, ly: -0.6 }), (lt) => {
  deskSleep(); put(hinaPJ, "house", 3.6, 0, 1.8, -2.54, 0.78); hinaPJ.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.4 + eio(seg(lt, 0, 1.5)) * 0.6 }); sob(hinaPJ, lt);
});
// 16 take — next day, Hina gently takes off his cap
S(c0(Ls("take")), "street", "morning", 42, C("street", [11.2, 4.6, 11.0], [11.0, 3.4, 2.4], [11.0, 4.4, 10.0], [11.0, 3.4, 2.4]), (lt) => {
  put(kaito, "street", 10.0, 0.3, 2.4, Math.PI / 2 - 0.5, 0.92); put(hina, "street", 12.1, 0.3, 2.7, -Math.PI / 2 + 0.4, 0.78); idle(kaito, lt); idle(hina, lt);
  const u = eio(seg(lt, 0.8, 1.6)); kaito.extras.cap.visible = u < 0.6; hina.arms[1].rotation.set(-2.2 - u * 0.4, 0, 0.3 - u * 0.2);
  kaito.face({ eyes: u > 0.6 ? "wide" : "open", mouth: u > 0.6 ? "o" : "flat" }); hina.face({ eyes: "happy", mouth: "smile", tears: 0.3 });
});
// 17 cool — "you look cool, big brother"
S(c0(Ls("cool")), "street", "morning", 40, C("street", [11.0, 4.3, 10.6], [11.0, 3.3, 2.5], [11.0, 4.2, 10.0], [11.0, 3.3, 2.5]), (lt) => {
  put(kaito, "street", 10.0, 0.3, 2.4, Math.PI / 2 - 0.5, 0.92); put(hina, "street", 12.1, 0.3, 2.7, -Math.PI / 2 + 0.4, 0.78); idle(hina, lt);
  hina.arms[1].rotation.set(-0.9, 0, 0.1); talk(hina, lt, { eyes: "happy", mouth: "smile", tears: 0.3 }, "grin");
  return [{ who: hina, text: "かっこいいよ、お兄ちゃん", at: 0.1, size: 40 }];
});
// 18 end — that night: the first white hair on Hina's head; slow pull back
S(c0(Ls("end")), "bed", "night", 40, headCam(hinaPJ, [0.6, 0.7, 2.6], [0, 0, 0]), (lt) => {
  put(hinaPJ, "bed", -2.4, REF.mattress + 0.47 * 0.78 - 2 * 0.78, -1.4, Math.PI / 2, 0.78); hinaPJ.legs[0].rotation.x = hinaPJ.legs[1].rotation.x = -1.3; hinaPJ.arms[0].rotation.set(-0.5, 0, 0.1); hinaPJ.arms[1].rotation.set(-0.5, 0, -0.1);
  const p = pop(lt, 1.0); hinaPJ.extras.w.visible = p > 0; hinaPJ.extras.w.scale.setScalar(0.6 + p * 0.4); hinaPJ.extras.sp.visible = p > 0 && lt < 2.2; hinaPJ.extras.sp.scale.setScalar(p * 1.2);
  hinaPJ.face({ eyes: p > 0.5 ? "happy" : "closed", mouth: "smile" });
});
S(c0(Ls("end")) + 2.9, "bed", "night", 42, F(hinaPJ, { d: 3.6, d1: 6.2, yaw: 0.4, dy: 0.8, dy1: 2.4, ly: -0.6 }), (lt) => {
  put(hinaPJ, "bed", -2.4, REF.mattress + 0.47 * 0.78 - 2 * 0.78, -1.4, Math.PI / 2, 0.78); hinaPJ.legs[0].rotation.x = hinaPJ.legs[1].rotation.x = -1.3; hinaPJ.arms[0].rotation.set(-0.5, 0, 0.1); hinaPJ.arms[1].rotation.set(-0.5, 0, -0.1);
  hinaPJ.extras.w.visible = true; hinaPJ.face({ eyes: "happy", mouth: "smile" });
});

// ---------------- start ----------------
start(CH, { board: ["6月12日（金）", "さんすう テスト", "がんばろう"], classPlate: "2年3組", bedName: "ヒナ", bedColor: "#ff9ec4", bedWall: "#fff0f6", bedCurtain: "#ffb3c7", bedNameColor: "#e05780",
  familyPic: (g, w, h) => { g.fillStyle = "#ffe2b0"; g.fillRect(0, 0, w, h); } },
  { build,
    before: () => { for (const c of CH) c.lying = false; B.setDiary(0); B.test.visible = false; REF.blanket.position.z = -1.9; REF.blanket.scale.z = 1; REF.hblanket.position.z = -1.6; REF.hblanket.visible = true; if (REF.car) REF.car.visible = false; },
  });
