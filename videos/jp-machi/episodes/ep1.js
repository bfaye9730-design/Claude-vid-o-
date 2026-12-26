// 声の色 — in this town every spoken word has a color: true = blue, lie = red. Haru was born mute: no color.
// The principal's words are always blue... because a blue lamp hidden in his tie colors them. Haru pulls the tie.
import { THREE, V, clamp, lerp, seg, eio, makeChar, rbm, sm, mesh, cvTex, JF, glowSprite, scene,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, headC, F, OTS, C, start } from "./lib.js";
import { gold } from "./plaza.js";

// ---------------- colors of words ----------------
const BLUE = { bg: "#2f6bff", fg: "#fff", glow: "#6fa0ff" }, RED = { bg: "#ff2e3a", fg: "#fff", glow: "#ff6b74" }, PINK = { bg: "#ff7d8a", fg: "#fff", glow: "#ffb0b8" }, GREY = { bg: "#d5d8dd", fg: "#8a8f98", glow: "#d5d8dd" };
const say = (who, text, col, at = 0.15, size = 42) => ({ who, text, at, size, ...col });

// ---------------- characters ----------------
const suit = (c, tie) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w / 2, h * 0.5); g.lineTo(w * 0.64, 0); g.fill();
  g.fillStyle = tie; g.beginPath(); g.moveTo(w / 2 - 12, 6); g.lineTo(w / 2 + 12, 6); g.lineTo(w / 2 + 18, h * 0.62); g.lineTo(w / 2, h * 0.7); g.lineTo(w / 2 - 18, h * 0.62); g.fill(); };
const hoodie = (c) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; for (const x of [w * 0.4, w * 0.6]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.4); g.stroke(); } g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(w * 0.25, h * 0.6, w * 0.5, h * 0.3); };
const haru = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#2a1d16", shirtColor: "#9aa3ad", sleeves: "long", pants: "#2c3446", shoes: "#fff", seed: 61, shirt: hoodie("#9aa3ad") });
const boss = makeChar({ skin: "#efcfae", hair: "slick", hairColor: "#b9b9b9", glasses: true, shirtColor: "#2a3346", sleeves: "long", pants: "#2a3346", shoes: "#111", seed: 62, shirt: suit("#2a3346", "#2f6bff") });
const kidA = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#4a3020", lashes: true, bow: "#ff6fa8", shirtColor: "#ff9ec4", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 63 });
const kidB = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#1b1b20", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 64 });
const kidC = makeChar({ skin: "#f3cfae", hair: "curly", hairColor: "#6b3e1f", shirtColor: "#ffb300", sleeves: "short", pants: "#33415c", shoes: "#fff", seed: 65 });
const teacher = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#3a2416", glasses: true, lashes: true, shirtColor: "#7ec8e3", sleeves: "long", pants: "#4a4a5a", shoes: "#333", seed: 66 });
const granny = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#d6d6d6", glasses: true, lashes: true, shirtColor: "#c27ba0", sleeves: "long", pants: "#6b4a6e", shoes: "#5a3a2a", seed: 67 });
const seller = makeChar({ skin: "#d9a77c", hair: "slick", hairColor: "#1a1a1a", shirtColor: "#e0a030", sleeves: "long", pants: "#5a3a2a", shoes: "#111", seed: 68, shirt: suit("#e0a030", "#c62828") });
const dad = makeChar({ skin: "#e8bf98", hair: "short", hairColor: "#2a1d16", shirtColor: "#4f6fae", sleeves: "long", pants: "#3a4250", shoes: "#222", seed: 69 });
const mom = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#4a3020", lashes: true, shirtColor: "#e57373", sleeves: "long", pants: "#264653", shoes: "#e76f51", seed: 70 });
const CH = [haru, boss, kidA, kidB, kidC, teacher, granny, seller, dad, mom];
const K = 0.8; // kid scale

// ---------------- props ----------------
const B = {};
function medal(i) { const g = new THREE.Group(); const d = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 28), gold); d.rotation.x = Math.PI / 2; g.add(d);
  const rb = mesh(new THREE.BoxGeometry(0.18, 0.7, 0.02), sm(["#2f6bff", "#e53935", "#43a047"][i % 3]), 0, 0.5, 0); g.add(rb); return g; }
function build() {
  const Cl = SETS.class;
  // trophy case (left of the board) with gold medals
  B.case = new THREE.Group(); Cl.add(B.case); B.case.position.set(-9.6, 0, -10.2);
  B.case.add(mesh(new THREE.BoxGeometry(4.2, 3.0, 1.6), sm("#8a6a45"), 0, 1.5, 0));
  B.case.add(mesh(new THREE.BoxGeometry(4.0, 0.1, 1.4), sm("#c62828", { roughness: 0.9 }), 0, 3.05, 0));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 1.6), new THREE.MeshStandardMaterial({ color: "#d8f1ff", transparent: true, opacity: 0.07, roughness: 0.05, depthWrite: false })); glass.position.y = 4.2; B.case.add(glass);
  B.medals = []; for (let i = 0; i < 5; i++) { const m = medal(i); m.position.set(-1.6 + i * 0.8, 3.7, 0.1); B.case.add(m); B.medals.push(m); }
  B.caseSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), sm("#fff", { map: cvTex(320, 60, (g, w, h) => { g.fillStyle = "#fff8e1"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a6a45"; g.font = `900 40px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("金メダル", w / 2, h / 2 + 2); }) })); B.caseSign.position.set(0, 2.4, 0.82); B.case.add(B.caseSign);
  // the blue lamp in the principal's tie
  B.lamp = new THREE.Group(); boss.torso.add(B.lamp); B.lamp.position.set(0, -0.15, 0.56);
  B.lampBox = mesh(new THREE.BoxGeometry(0.22, 0.32, 0.12), sm("#2f6bff", { emissive: "#1e50ff", emissiveIntensity: 1.1 })); B.lamp.add(B.lampBox);
  B.lampGlow = glowSprite("#4f86ff", 2.4); B.lamp.add(B.lampGlow);
  B.lampF = new THREE.Group(); scene.add(B.lampF); B.lampF.add(mesh(new THREE.BoxGeometry(0.22, 0.32, 0.12), sm("#2f6bff", { emissive: "#1e50ff", emissiveIntensity: 1.1 }))); B.lampF.add(glowSprite("#4f86ff", 1.8));
  // the principal's bag
  B.bag = new THREE.Group(); Cl.add(B.bag);
  B.bag.add(mesh(new THREE.BoxGeometry(1.8, 1.2, 0.6), sm("#5a3a22", { roughness: 0.5 }), 0, 0.6, 0));
  B.lid = new THREE.Group(); B.bag.add(B.lid); B.lid.position.set(0, 1.2, -0.3); B.lid.add(mesh(new THREE.BoxGeometry(1.84, 0.12, 0.64), sm("#4a2e1a"), 0, 0.06, 0.3));
  B.bag.add(mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 16, Math.PI), sm("#2a1a10"), 0, 1.25, 0));
  B.spill = []; for (let i = 0; i < 5; i++) { const m = medal(i + 1); B.bag.add(m); B.spill.push(m); }
  // dinner soup
  B.bowl = new THREE.Group(); SETS.house.add(B.bowl);
  { B.bowl.add(mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.55, 28, 1, true), sm("#f4f1ea", { side: THREE.DoubleSide, roughness: 0.3 }), 0, 0.28, 0)); const so = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), sm("#c0693a", { roughness: 0.3 })); so.rotation.x = -Math.PI / 2; so.position.y = 0.46; B.bowl.add(so); }
  B.bowl.position.set(0, REF.tableTop, -2.0);
}

// ---------------- helpers ----------------
const FF = (ch, o) => F(ch, { k: 1.9, ...o });
const k = At, c0 = (t) => t - 0.08;
const bossFront = (lt, face = { eyes: "happy", mouth: "smile" }) => { put(boss, "class", 0, 0, -3.0, 0); idle(boss, lt); boss.face(face); B.bag.position.set(2.2, 0, -3.4); };
const pupils = (lt, look = 0) => { // kids at their desks, backs to camera, facing the board
  sitOn(kidA, REF.studentChairs[0], Math.PI, K); sitOn(kidB, REF.studentChairs[2], Math.PI, K); sitOn(kidC, REF.studentChairs[3], Math.PI, K); sitOn(haru, REF.studentChairs[1], Math.PI, K);
  for (const c of [kidA, kidB, kidC]) { c.neck.rotation.y = look ? (c === kidA ? -0.9 : c === kidB ? 0.9 : 0.5) : 0; c.face(look ? { eyes: "wide", mouth: "o" } : { eyes: "open", mouth: "smile" }); } };
const lampAt = (on) => { B.lamp.visible = on; };

// ---------------- shots ----------------
// hook — on the street every word floats in color
S(0, "street", "morning", 44, C("street", [12.6, 4.4, 12.0], [10.6, 2.4, 1.6], [11.8, 4.2, 10.6], [10.2, 2.4, 1.6]), (lt) => {
  put(kidA, "street", 9.0 + lt * 0.6, 0.3, 2.0, Math.PI / 2, K); walk(kidA, lt, 0.8); put(kidB, "street", 11.6 + lt * 0.6, 0.3, 2.4, -Math.PI / 2 + 0.6, K); idle(kidB, lt);
  talk(kidA, lt, { eyes: "happy", mouth: "smile" }); kidB.face({ eyes: "happy", mouth: "grin" });
  return [say(kidA, "おはよう！", BLUE, 0.4), say(kidB, "おはよう！", BLUE, 1.3)];
});
S(c0(k("hook", "色")), "street", "morning", 40, FF(kidB, { d: 4.4, d1: 3.9, yaw: -0.3, dy: 0.3, ly: -0.6 }), (lt) => {
  put(kidB, "street", 12.0, 0.3, 2.4, -0.4, K); idle(kidB, lt); talk(kidB, lt, { eyes: "happy", mouth: "smile" }); put(kidA, "street", 9.8, 0.3, 2.0, 0.9, K); kidA.face({ eyes: "happy", mouth: "smile" });
  return [say(kidB, "いい天気だね", BLUE, 0.1, 46)];
});
// r1 — true = blue, lie = red
S(c0(Ls("r1")), "street", "morning", 42, FF(granny, { d: 4.6, d1: 4.1, yaw: 0.35, dy: 0.2, ly: -0.8 }), (lt) => {
  put(granny, "street", -6.4, 0.3, 1.8, 0.2); idle(granny, lt); talk(granny, lt, { eyes: "happy", mouth: "smile" });
  return [say(granny, "今日は寒いねえ", BLUE, 0.1, 44)];
});
S(c0(k("r1", "うそ")), "street", "morning", 42, FF(seller, { d: 4.8, d1: 4.2, yaw: -0.5, dy: 0.2, ly: -0.8 }), (lt) => {
  put(seller, "street", 13.2, 0.3, 4.2, 0.5); idle(seller, lt); seller.arms[1].rotation.set(-1.3, 0, -0.3); talk(seller, lt, { eyes: "happy", mouth: "grin" }); REF.car.visible = true;
  return [say(seller, "この車、新品です！", RED, 0.1, 44)];
});
// ex1 — "I did my homework" = bright red
S(c0(Ls("ex1")), "class", "day", 42, C("class", [-1.6, 4.8, -0.6], [4.2, 3.0, -6.6], [-1.2, 4.6, -1.2], [4.2, 3.0, -6.6]), (lt) => {
  put(teacher, "class", 5.0, 0, -8.2, -0.5); idle(teacher, lt); teacher.face({ eyes: "open", mouth: "flat" }); put(kidC, "class", 3.4, 0, -5.0, Math.PI - 0.5, K); idle(kidC, lt); talk(kidC, lt, { eyes: "happy", mouth: "grin" }); kidC.arms[1].rotation.set(-0.3, 0, 0.4);
  return [say(kidC, "宿題やったよ！", RED, 0.2, 46)];
});
S(c0(k("ex1", "真っ赤")), "class", "day", 40, FF(teacher, { d: 4.2, d1: 3.7, yaw: 0.25, dy: 0.2, ly: -0.5 }), (lt) => {
  put(teacher, "class", 5.0, 0, -8.2, -0.5); idle(teacher, lt); teacher.face({ eyes: "squint", mouth: "flat", brows: "angry" }); teacher.arms[1].rotation.set(-0.9, 0, -0.6); teacher.arms[0].rotation.set(-0.9, 0, 0.6);
  put(kidC, "class", 3.4, 0, -5.0, Math.PI - 0.5, K); kidC.face({ eyes: "wide", mouth: "o" });
  return [say(kidC, "宿題やったよ！", RED, -1, 40), { pos: V(X.class + 5.0, 7.4, -8.2), text: "…ほんとに？", at: 0.4, size: 40 }];
});
// ex2 — papa: "delicious" = a bit red
S(c0(Ls("ex2")), "house", "night", 42, FF(dad, { d: 4.8, d1: 4.2, yaw: -0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  sitOn(dad, REF.chairA, 0); dad.arms[0].rotation.x = dad.arms[1].rotation.x = -0.95; B.bowl.visible = true; talk(dad, lt, { eyes: "happy", mouth: "smile", brows: "up" });
  dad.neck.rotation.x = Math.sin(lt * 3) * 0.05;
  return [say(dad, "おいしいよ…", PINK, 0.3, 44)];
});
S(c0(k("ex2", "ちょっと")), "house", "night", 42, OTS(dad, mom, { back: 2.6, side: -1.3, up: 1.4, ly: -0.8 }), (lt) => {
  sitOn(dad, REF.chairA, 0); dad.arms[0].rotation.x = dad.arms[1].rotation.x = -0.95; B.bowl.visible = true; dad.face({ eyes: "happy", mouth: "smile" });
  put(mom, "house", 3.6, 0, 1.6, -Math.PI / 2 - 0.5); idle(mom, lt); mom.face({ eyes: "squint", mouth: "flat", brows: "angry" }); mom.arms[0].rotation.set(-0.4, 0, 0.9); mom.arms[1].rotation.set(-0.4, 0, -0.9);
  return [say(dad, "おいしいよ…", PINK, -1, 40)];
});
// me — Haru can't speak: no color
S(c0(Ls("me")), "class", "day", 44, C("class", [9.4, 4.4, 9.4], [4.2, 2.6, 3.4], [8.8, 4.2, 8.6], [4.2, 2.6, 3.4]), (lt) => {
  pupils(lt); put(haru, "class", 4.0, 0, 3.6, 0.35, K); idle(haru, lt); haru.face({ eyes: "open", mouth: lt % 1.2 < 0.6 ? "o" : "flat", brows: "sad" }); haru.arms[1].rotation.set(-0.6, 0, 0.3);
  put(kidB, "class", 6.6, 0, 3.2, -1.2, K); idle(kidB, lt); talk(kidB, lt, { eyes: "happy", mouth: "smile" });
  return [say(kidB, "ハル、おはよう！", BLUE, 0.1, 40), say(haru, "……", GREY, 1.0, 48)];
});
S(c0(k("me", "だから")), "class", "day", 38, FF(haru, { d: 3.6, d1: 3.2, yaw: 0.2, dy: 0.2, ly: -0.3 }), (lt) => {
  put(haru, "class", 4.0, 0, 3.6, 0.35, K); idle(haru, lt); haru.face({ eyes: "sad", mouth: "flat", brows: "sad" }); put(kidB, "class", 6.6, 0, 3.2, -1.2, K);
  return [say(haru, "　", GREY, 0.2, 48)];
});
// boss — only the principal's words are always blue
S(c0(Ls("boss")), "class", "day", 46, C("class", [3.4, 6.0, 6.0], [0, 3.6, -3.0], [3.0, 5.8, 5.2], [0, 3.6, -3.0]), (lt) => {
  bossFront(lt); talk(boss, lt, { eyes: "happy", mouth: "smile" }); pupils(lt);
  return [say(boss, "みなさん、おはようございます", BLUE, 0.2, 38)];
});
S(c0(k("boss", "いつも")), "class", "day", 40, FF(boss, { d: 4.4, d1: 3.9, yaw: -0.25, dy: 0.2, ly: -0.6 }), (lt) => {
  bossFront(lt); talk(boss, lt, { eyes: "happy", mouth: "smile" }); boss.arms[1].rotation.set(-2.4, 0, 0.2);
  return [say(boss, "私は、うそをつきません", BLUE, 0.1, 40)];
});
// med — the gold medals vanish
S(c0(Ls("med")), "class", "day", 36, C("class", [-5.4, 5.6, -1.8], [-9.6, 4.0, -10.2], [-5.8, 5.4, -2.6], [-9.6, 4.0, -10.2]), (lt) => {
  bossFront(lt);
});
S(c0(k("med", "ぜんぶ")), "class", "day", 36, C("class", [-5.4, 5.6, -1.8], [-9.6, 4.0, -10.2], [-5.8, 5.4, -2.6], [-9.6, 4.0, -10.2]), (lt) => {
  bossFront(lt); B.medals.forEach((m) => (m.visible = false)); return [{ pos: V(X.class - 9.6, 5.6, -10.2), text: "ない！", at: 0.3, size: 52, ...BLUE }];
});
// acc — "the culprit is Haru" (blue)
S(c0(Ls("acc")), "class", "day", 44, OTS(haru, boss, { back: 2.8, side: 1.4, up: 1.6, ly: -1.2 }), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "squint", mouth: "flat" }); boss.root.rotation.y = 0.2; put(haru, "class", 1.0, 0, 1.6, Math.PI - 0.15, K); idle(haru, lt);
});
S(c0(k("acc", "「")), "class", "day", 40, FF(boss, { d: 4.2, d1: 3.7, yaw: 0.35, dy: 0.2, ly: -0.6 }), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt); boss.root.rotation.y = 0.2; talk(boss, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }); boss.arms[1].rotation.set(-1.6, 0, 0.1);
  return [say(boss, "犯人は、ハルくんです", BLUE, 0.1, 42)];
});
// blue — and the words glowed blue
S(c0(Ls("blue")), "class", "day", 30, (u) => { const h = headC(boss); return { pos: h.clone().add(V(2.4, 1.2, 7.4 - u * 0.6)), look: h.clone().add(V(0, 0.4, 0)) }; }, (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "squint", mouth: "smirk" }); boss.root.rotation.y = 0.2; boss.arms[1].rotation.set(-1.6, 0, 0.1);
  return [say(boss, "犯人は、ハルくんです", BLUE, -1, 50)];
});
// all — everyone looks at Haru; Haru can't say a thing
S(c0(Ls("all")), "class", "day", 46, C("class", [4.0, 6.4, -4.0], [4.0, 2.0, 4.4], [4.0, 6.0, -3.2], [4.0, 2.0, 4.4]), (lt) => {
  B.medals.forEach((m) => (m.visible = false));
  for (const [c, x, z, r] of [[kidA, 2.0, 1.4, 0.9], [kidB, 6.2, 1.8, -0.9], [kidC, 2.0, 6.0, 2.6], [teacher, 6.4, 6.4, -2.4]]) { put(c, "class", x, 0, z, r, c === teacher ? 1 : K); idle(c, lt); c.face({ eyes: "squint", mouth: "flat", brows: "angry" }); }
  put(haru, "class", 4.0, 0, 3.8, Math.PI, K); idle(haru, lt); haru.face({ eyes: "wide", mouth: "o" });
});
S(c0(k("all", "ハルは")), "class", "day", 38, FF(haru, { d: 3.8, d1: 3.3, yaw: -0.2, dy: 0.1, ly: -0.3 }), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); put(haru, "class", 4.0, 0, 3.8, Math.PI, K); idle(haru, lt); sob(haru, lt); haru.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.6 });
  return [say(haru, "……", GREY, 0.2, 52)];
});
// cough — even his cough glows blue
S(c0(Ls("cough")), "class", "day", 40, FF(haru, { d: 3.8, d1: 3.4, yaw: 0.3, dy: 0.1, ly: -0.3 }), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); put(haru, "class", 4.0, 0, 3.8, Math.PI + 0.3, K); idle(haru, lt); haru.face({ eyes: "squint", mouth: "flat", look: [0, 0.2] });
});
S(c0(k("cough", "せき")), "class", "day", 40, FF(boss, { d: 4.4, d1: 3.9, yaw: -0.2, dy: 0.2, ly: -0.6 }), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "closed", mouth: "o" }); boss.arms[0].rotation.set(-2.2, 0, 0.6); boss.neck.rotation.x = 0.2 + Math.abs(Math.sin(lt * 7)) * 0.12;
  return [say(boss, "ゴホッ、ゴホッ", BLUE, 0.2, 44)];
});
// tie — it's not the words, it's the tie
S(c0(Ls("tie")), "class", "day", 34, (u) => { const p = new THREE.Vector3(); B.lamp.getWorldPosition(p); return { pos: p.clone().add(V(0.6, 0.6, 3.6 - u * 0.6)), look: p.clone().add(V(0, 0.3, 0)) }; }, (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "open", mouth: "smile" }); B.lampGlow.material.opacity = 0.6 + Math.sin(lt * 6) * 0.3; B.lampBox.visible = lt > 0.8;
});
S(c0(k("tie", "ネクタイ")), "class", "day", 30, (u) => { const p = new THREE.Vector3(); B.lamp.getWorldPosition(p); return { pos: p.clone().add(V(0.2, 0.3, 2.2 - u * 0.3)), look: p }; }, (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "open", mouth: "smile" }); B.lampGlow.material.opacity = 0.9; B.lampBox.visible = true;
});
// pull — Haru pulls the tie
S(c0(Ls("pull")), "class", "day", 42, C("class", [-7.2, 5.0, 0.6], [0.2, 2.8, -2.4], [-6.8, 4.9, 0.2], [0.2, 2.8, -2.4]), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "wide", mouth: "o" }); B.lampBox.visible = true; const p = eio(seg(lt, 0.2, 0.6));
  put(haru, "class", 0.15, 0, lerp(-0.2, -1.55, p), Math.PI, K); walk(haru, lt * (1 - p), 1); haru.arms[1].rotation.set(lerp(0, -1.75, p), 0, 0.1); haru.face({ eyes: "squint", mouth: "flat", brows: "angry" });
  boss.neck.rotation.x = p * 0.35; boss.hips.rotation.x = p * 0.12;
});
// lamp — a tiny blue light falls out
S(c0(Ls("lamp")), "class", "day", 36, C("class", [-4.0, 1.6, -2.6], [-0.7, 0.5, -2.2], [-3.7, 1.4, -2.5], [-0.7, 0.4, -2.2]), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "wide", mouth: "o" }); put(haru, "class", 0.15, 0, -1.55, Math.PI, K); haru.arms[1].rotation.set(-1.0, 0, 0.1); haru.face({ eyes: "wide", mouth: "o" });
  lampAt(false); B.lampF.visible = true; const f = clamp(lt / 0.55, 0, 1); B.lampF.position.set(X.class + lerp(0.0, -0.7, f), lerp(3.2, 0.1, f * f), lerp(-2.45, -2.2, f)); B.lampF.rotation.z = f * 2.4;
});
// red — "I didn't steal!" … bright red
S(c0(Ls("red")), "class", "day", 40, FF(boss, { d: 4.4, d1: 3.8, yaw: 0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt); lampAt(false); B.lampF.visible = true; B.lampF.position.set(X.class - 0.7, 0.1, -2.2);
  talk(boss, lt, { eyes: "wide", mouth: "open", brows: "sad" }, "open"); boss.arms[0].rotation.set(-0.4, 0, 1.0); boss.arms[1].rotation.set(-0.4, 0, -1.0);
  return [say(boss, "わ、私は盗んでいない！", RED, 0.1, 42)];
});
S(c0(k("red", "言葉は")), "class", "day", 46, C("class", [-2.0, 6.0, 9.4], [0, 3.2, -2.6], [-1.6, 5.6, 8.4], [0, 3.2, -2.6]), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "wide", mouth: "open", brows: "sad" }); lampAt(false); B.lampF.visible = true; B.lampF.position.set(X.class - 0.7, 0.1, -2.2);
  pupils(lt); for (const c of [kidA, kidB, kidC, haru]) c.neck.rotation.y = 0;
  return [say(boss, "わ、私は盗んでいない！", RED, -1, 40)];
});
// bag — the medals spill out of his bag
S(c0(Ls("bag")), "class", "day", 38, C("class", [6.2, 3.6, 2.2], [2.6, 0.6, -3.0], [5.8, 3.4, 1.6], [2.6, 0.6, -3.0]), (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "wide", mouth: "o" }); lampAt(false);
  const o = eio(seg(lt, 0.15, 0.4)); B.lid.rotation.x = -o * 1.9; B.bag.rotation.z = o * 0.35;
  B.spill.forEach((m, i) => { m.visible = true; const f = clamp((lt - 0.35 - i * 0.08) / 0.5, 0, 1); m.position.set(0.3 + f * (0.6 + i * 0.35), lerp(1.0, 0.08, f * f) + Math.sin(f * Math.PI) * 0.6, lerp(0, 0.6 + (i % 3) * 0.4, f)); m.rotation.set(f > 0.95 ? -Math.PI / 2 : f * 4, i, 0); });
});
// end — since that day the principal never says a word; slow pull back
S(c0(Ls("end")), "class", "day", 44, (u) => { const h = headC(boss); return { pos: h.clone().add(V(lerp(1.0, 4.0, u), lerp(0.4, 4.0, u), lerp(4.6, 14.0, u))), look: h.clone().add(V(0, lerp(-0.6, -1.8, u), 0)) }; }, (lt) => {
  B.medals.forEach((m) => (m.visible = false)); bossFront(lt, { eyes: "sad", mouth: "flat", brows: "sad" }); lampAt(false); B.lid.rotation.x = -1.9; B.bag.rotation.z = 0.35;
  B.spill.forEach((m, i) => { m.visible = true; m.position.set(0.9 + i * 0.35, 0.08, 0.6 + (i % 3) * 0.4); m.rotation.set(-Math.PI / 2, i, 0); });
  boss.arms[0].rotation.set(-2.6, 0, 0.5); boss.arms[1].rotation.set(-2.6, 0, -0.5);
  put(haru, "class", 3.0, 0, -0.8, Math.PI - 0.5, K); idle(haru, lt); haru.face({ eyes: "happy", mouth: "smile" });
  for (const [c, x, z, r] of [[kidA, -3.4, 0.6, 2.7], [kidB, 4.6, 0.8, -2.6], [kidC, -1.4, 2.8, 3.0]]) { put(c, "class", x, 0, z, r, K); idle(c, lt); c.face({ eyes: "happy", mouth: "grin" }); }
  return [say(boss, "……", GREY, 0.8, 48)];
});

// ---------------- start ----------------
start(CH, { board: ["12月26日（土）", "しずかに", "せいじつに"], classPlate: "4年2組", duty: "ハル" },
  { build,
    before: () => { B.medals.forEach((m) => (m.visible = true)); B.lamp.visible = true; B.lampF.visible = false; B.lampGlow.material.opacity = 0.3; B.lampBox.visible = false; B.lid.rotation.x = 0; B.bag.rotation.z = 0; B.spill.forEach((m) => (m.visible = false)); B.bowl.visible = false; REF.car.visible = false; B.bag.position.set(2.2, 0, -3.4); },
  });
