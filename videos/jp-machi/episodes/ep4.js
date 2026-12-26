// 一回の願い — one wish per life, kept as a glowing star on the chest; use it and it's gone.
// A man in a black hat trades candy for children's stars, wishes to be king and demands every star in town.
// Only Yui's star is left. She wishes: "May every wish go back to its owner." All he keeps is one candy.
import { THREE, V, clamp, lerp, seg, eio, makeChar, sm, mesh, cvTex, JF, rr, scene, glowSprite,
  SETS, REF, X, Ls, At, S, put, idle, walk, talk, sob, headC, F, OTS, C, start } from "./lib.js";
import { buildPlaza, crowdPose } from "./plaza.js";

// ---------------- characters ----------------
const coat = (g, w, h) => { g.fillStyle = "#16161c"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2a34"; g.fillRect(w / 2 - 4, 0, 8, h); g.fillStyle = "#c9a227"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2 + 22, 40 + i * 50, 8, 0, 7); g.fill(); } };
const yui = makeChar({ skin: "#f6d3b5", hair: "bun", hairColor: "#2a1d16", bow: "#7ec8e3", lashes: true, shirtColor: "#ff8fb1", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 101 });
const man = makeChar({ skin: "#e0b48c", hair: "slick", hairColor: "#111", shirtColor: "#16161c", sleeves: "long", pants: "#16161c", shoes: "#111", seed: 102, shirt: coat });
const kenta5 = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#1b1b20", shirtColor: "#ffd23f", sleeves: "short", pants: "#2c6fbb", shoes: "#fff", seed: 103 });
const kenta40 = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#2a2a2a", shirtColor: "#ffd23f", sleeves: "short", pants: "#2c6fbb", shoes: "#555", seed: 104 });
const kidA = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#1b1b20", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 105 });
const kidB = makeChar({ skin: "#c99a70", hair: "pigtails", hairColor: "#1a1a1a", lashes: true, shirtColor: "#e53935", sleeves: "short", pants: "#3a5a9a", shoes: "#fff", seed: 106 });
const kidC = makeChar({ skin: "#f6d3b5", hair: "curly", hairColor: "#6b3e1f", shirtColor: "#8e7cc3", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 107 });
const granny = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#e0e0e0", glasses: true, lashes: true, shirtColor: "#43a047", sleeves: "long", pants: "#5a4a6e", shoes: "#5a3a2a", seed: 108 });
const CH = [yui, man, kenta5, kenta40, kidA, kidB, kidC, granny];
const K = 0.8, KIDS = [kidA, kidB, kidC];

// ---------------- stars ----------------
const starTex = cvTex(128, 128, (g, w, h) => { g.translate(w / 2, h / 2); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 54, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
  g.fillStyle = "#ffd400"; g.shadowColor = "#fff2a0"; g.shadowBlur = 16; g.fill(); g.fillStyle = "#fff8c8"; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); });
const starSprite = (s = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(s, s, 1); return sp; };
function chestStar(ch) { const g = new THREE.Group(); ch.torso.add(g); g.position.set(0, 0.1, 0.62); const s = starSprite(1.0); g.add(s); ch.star = g; ch.starGl = s; }
for (const c of [yui, kenta5, ...KIDS, granny]) chestStar(c);
const starOn = (ch, on, pulse = 0) => { ch.star.visible = on; if (on) ch.starGl.scale.setScalar(1.0 + Math.sin(pulse * 5) * 0.12); };
// the man's chest: 3x3 grid of small stars
const manStars = []; { const g = new THREE.Group(); man.torso.add(g); g.position.set(0, 0.1, 0.62); for (let i = 0; i < 9; i++) { const s = starSprite(0.62); s.position.set(-0.62 + (i % 3) * 0.62, 0.55 - Math.floor(i / 3) * 0.6, 0.02); g.add(s); manStars.push(s); } man.starGrid = g; }
const manFill = (n) => manStars.forEach((s, i) => (s.visible = i < n));
const chestW = (ch) => { const p = new THREE.Vector3(); ch.torso.localToWorld(p.set(0, 0.1, 0.7)); return p; };

// ---------------- props ----------------
const B = {};
let crowd = [];
function build() {
  const r = buildPlaza({ stage: true, crowd: true }); crowd = r.crowd;
  for (const d of crowd) { const s = starSprite(0.8); s.position.set(0, 3.2, 0.62); d.add(s); d.userData.star = s; }
  // black top hat / crown
  B.hat = new THREE.Group(); man.head.add(B.hat); B.hat.position.y = 1.15; B.hat.add(mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.12, 28), sm("#111"), 0, 0, 0)); B.hat.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 28), sm("#16161c"), 0, 0.68, 0)); B.hat.add(mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.22, 28), sm("#8a1c1c"), 0, 0.2, 0));
  B.crown = new THREE.Group(); man.head.add(B.crown); B.crown.position.y = 1.1; const gold = sm("#f2b632", { metalness: 0.85, roughness: 0.22, emissive: "#6b4500", emissiveIntensity: 0.3 });
  B.crown.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.45, 28, 1, true), gold, 0, 0.2, 0)); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const sp = mesh(new THREE.ConeGeometry(0.16, 0.5, 8), gold, Math.sin(a) * 0.76, 0.66, Math.cos(a) * 0.76); B.crown.add(sp); B.crown.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), sm("#e53935", { emissive: "#600" }), Math.sin(a) * 0.79, 0.25, Math.cos(a) * 0.79)); }
  // cape for the king
  B.cape = mesh(new THREE.BoxGeometry(2.3, 3.6, 0.12), sm("#b71c1c", { roughness: 0.8 }), 0, -0.4, -0.62); man.torso.add(B.cape);
  // candy
  const candy = () => { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.32, 16, 12), sm("#ff5fa2", { roughness: 0.25 }))); for (const s of [-1, 1]) { const w = mesh(new THREE.ConeGeometry(0.22, 0.4, 10), sm("#ff9ec4"), s * 0.46, 0, 0); w.rotation.z = s * Math.PI / 2; g.add(w); } return g; };
  B.candyM = candy(); man.arms[1].add(B.candyM); B.candyM.position.set(0, -2.15, 0.35);
  B.candies = KIDS.map((c) => { const k = candy(); c.arms[1].add(k); k.position.set(0, -2.1, 0.35); return k; });
  // a big bag of candy
  B.bag = new THREE.Group(); man.arms[0].add(B.bag); B.bag.position.set(0, -2.6, 0.2); B.bag.add(mesh(new THREE.SphereGeometry(0.9, 16, 12), sm("#c9a47a", { roughness: 0.9 }), 0, -0.4, 0)); for (let i = 0; i < 5; i++) { const k = candy(); k.scale.setScalar(0.6); k.position.set(-0.4 + i * 0.2, 0.4, (i % 2) * 0.2); B.bag.add(k); }
  // ice cream pile (street)
  B.ice = new THREE.Group(); SETS.street.add(B.ice);
  for (let i = 0; i < 40; i++) { const g = new THREE.Group(); const a = i * 2.4, r = 1.2 + (i % 7) * 0.42; g.position.set(Math.cos(a) * r, 0.3 + Math.floor(i / 14) * 0.5, Math.sin(a) * r * 0.6); g.rotation.z = Math.sin(i) * 0.6;
    g.add(mesh(new THREE.ConeGeometry(0.28, 0.8, 12), sm("#d9a05a"), 0, 0.4, 0)); const b = mesh(new THREE.SphereGeometry(0.32, 14, 10), sm(["#fff4e0", "#ff9ec4", "#7a4a2a", "#a8e6a3"][i % 4]), 0, 0.92, 0); g.children[0].rotation.x = Math.PI; B.ice.add(g); g.add(b); }
  // flying stars (world)
  B.fly = []; for (let i = 0; i < 60; i++) { const s = starSprite(0.9); scene.add(s); B.fly.push(s); }
  B.burst = glowSprite("#fff2a0", 10); scene.add(B.burst);
}
const flyHide = () => B.fly.forEach((s) => (s.visible = false));
// stars travelling from A[i] to B[i] (world vectors), progress f with an arc
function flyStars(from, to, f, arc = 3, sz = 0.9) { from.forEach((a, i) => { const s = B.fly[i]; if (!s) return; const ff = clamp(f * 1.3 - (i % 7) * 0.04, 0, 1); s.visible = ff > 0 && ff < 1; s.position.copy(a).lerp(to[i], eio(ff)).add(V(0, Math.sin(ff * Math.PI) * arc, 0)); s.scale.setScalar(sz); }); }
const crowdStars = (on) => crowd.forEach((d) => (d.userData.star.visible = on));
const crowdOn = (on) => crowd.forEach((d) => (d.visible = on));
const dChest = (d) => { const p = new THREE.Vector3(); d.userData.star.getWorldPosition(p); return p; };

// ---------------- shots ----------------
const k = At, c0 = (t) => t - 0.08;
const FF = (ch, o) => F(ch, { k: 1.9, ...o });
const kidsAt = (lt, face = { eyes: "happy", mouth: "smile" }) => { [[kidA, -3.0, 6.4, 0.4], [kidB, -0.8, 7.4, 0.1], [kidC, 1.4, 6.6, -0.3]].forEach(([c, x, z, r]) => { put(c, "plaza", x, 0, z, r, K); idle(c, lt); c.face(face); }); };
const manAt = (lt, x = 0.2, z = 1.6, ry = Math.PI, face = { eyes: "squint", mouth: "smirk" }) => { put(man, "plaza", x, 0, z, ry, 1.05); idle(man, lt); man.face(face); B.hat.visible = true; };

// hook — one wish per life
S(0, "plaza", "day", 46, C("plaza", [2.0, 5.0, 20.0], [0.4, 2.6, 6.6], [1.6, 4.6, 18.6], [0.4, 2.6, 6.6]), (lt) => {
  crowdOn(false); kidsAt(lt); for (const c of KIDS) starOn(c, true, lt); put(yui, "plaza", 4.0, 0, 7.8, -0.4, K); idle(yui, lt); yui.face({ eyes: "happy", mouth: "grin" }); starOn(yui, true, lt);
  put(granny, "plaza", -5.6, 0, 7.6, 0.5); idle(granny, lt); granny.face({ eyes: "happy", mouth: "smile" }); starOn(granny, true, lt);
});
S(c0(k("hook", "願い")), "plaza", "day", 30, (u) => { const p = chestW(yui); return { pos: p.clone().add(V(0.6, 0.6, 3.6 - u * 0.6)), look: p }; }, (lt) => {
  put(yui, "plaza", 4.0, 0, 7.8, 0, K); idle(yui, lt); yui.face({ eyes: "happy", mouth: "grin" }); starOn(yui, true, lt);
  return [{ pos: chestW(yui).add(V(0, 1.2, 0)), text: "一生に一回", at: 0.2, size: 42, bg: "#ffd400", fg: "#111" }];
});
// r1 — the wish is the star on your chest; use it and it vanishes
S(c0(Ls("r1")), "plaza", "day", 40, FF(kidA, { d: 4.0, d1: 3.5, yaw: 0.3, dy: 0.2, ly: -1.3 }), (lt) => {
  put(kidA, "plaza", -3.0, 0, 6.4, 0.2, K); idle(kidA, lt); kidA.face({ eyes: "happy", mouth: "grin" }); starOn(kidA, true, lt); kidA.arms[1].rotation.set(-1.0, 0, 0.4);
});
S(c0(k("r1", "使う")), "plaza", "day", 40, FF(kidB, { d: 4.0, d1: 3.6, yaw: -0.3, dy: 0.2, ly: -1.3 }), (lt) => {
  put(kidB, "plaza", -0.8, 0, 7.4, -0.1, K); idle(kidB, lt); const gone = lt > 0.7; starOn(kidB, !gone, lt); kidB.face(gone ? { eyes: "wide", mouth: "o" } : { eyes: "closed", mouth: "smile" });
  B.burst.visible = lt > 0.6 && lt < 1.0; B.burst.position.copy(chestW(kidB)); B.burst.scale.setScalar(2 + (lt - 0.6) * 12); B.burst.material.opacity = 1 - (lt - 0.6) * 2.5;
  return [{ who: kidB, text: "消えた！", at: 0.9, size: 44 }];
});
// ex1 — Kenta, age 5: "100 ice creams please!"
S(c0(Ls("ex1")), "street", "day", 40, FF(kenta5, { d: 4.0, d1: 3.6, yaw: 0.3, dy: 0.3, ly: -1.2 }), (lt) => {
  put(kenta5, "street", 10, 0.3, 2.0, 0.1, 0.65); idle(kenta5, lt); kenta5.face({ eyes: "closed", mouth: "smile" }); starOn(kenta5, true, lt); kenta5.arms[0].rotation.set(-1.4, 0, -0.3); kenta5.arms[1].rotation.set(-1.4, 0, 0.3);
  return [{ pos: V(10, 0.3, 2).add(V(-0.4, 5.6, 0)), text: "5さい", at: 0.1, size: 40 }];
});
S(c0(k("ex1", "アイス")), "street", "day", 46, C("street", [12.6, 5.2, 12.6], [10, 1.6, 2.0], [12.2, 5.0, 11.6], [10, 1.6, 2.0]), (lt) => {
  put(kenta5, "street", 10, 0.3, 2.0, 0.1, 0.65); idle(kenta5, lt); const g = lt > 0.9; starOn(kenta5, !g, lt); kenta5.face(g ? { eyes: "sparkle", mouth: "laugh" } : { eyes: "closed", mouth: "open" }); kenta5.arms[0].rotation.set(-2.6, 0, -0.3); kenta5.arms[1].rotation.set(-2.6, 0, 0.3);
  B.ice.visible = g; B.ice.position.set(10, 0, 2.2);
  return [{ who: kenta5, text: "アイス百個ください！", at: 0.05, size: 40 }];
});
// ex2 — now he's 40 and regrets it
S(c0(Ls("ex2")), "street", "day", 42, FF(kenta40, { d: 4.2, d1: 3.8, yaw: 0.35, dy: 0.3, ly: -1.2 }), (lt) => {
  put(kenta40, "street", 10, 0.3, 2.0, 0.1, 1.1); sob(kenta40, lt); kenta40.face({ eyes: "sad", mouth: "frown", brows: "sad" });
  return [{ pos: V(10, 0.3, 2).add(V(-0.9, 7.0, 0)), text: "40さい", at: 0.1, size: 40 }];
});
S(c0(k("ex2", "後悔")), "street", "day", 34, FF(kenta40, { d: 3.0, d1: 2.7, yaw: -0.2, dy: 0.1, ly: -0.6 }), (lt) => {
  put(kenta40, "street", 10, 0.3, 2.0, 0.1, 1.1); sob(kenta40, lt); kenta40.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.7 });
  return [{ who: kenta40, text: "なんでアイス…", at: 0.3, size: 42 }];
});
// me — Yui, 8: her star still shines
S(c0(Ls("me")), "plaza", "day", 40, FF(yui, { d: 4.0, d1: 3.5, yaw: 0.3, dy: 0.2, ly: -1.2 }), (lt) => {
  crowdOn(false); put(yui, "plaza", 4.0, 0, 7.8, -0.2, K); idle(yui, lt); yui.face({ eyes: "happy", mouth: "grin" }); starOn(yui, true, lt); yui.arms[1].rotation.set(-2.6, 0, 0.3);
  return [{ who: yui, text: "8さい！", at: 0.1, size: 44 }];
});
S(c0(k("me", "星")), "plaza", "day", 28, (u) => { const p = chestW(yui); return { pos: p.clone().add(V(-0.4, 0.4, 2.8 - u * 0.4)), look: p }; }, (lt) => {
  put(yui, "plaza", 4.0, 0, 7.8, 0, K); idle(yui, lt); yui.face({ eyes: "happy", mouth: "smile" }); starOn(yui, true, lt * 2);
});
// man — one day a man in a black hat came to town
S(c0(Ls("man")), "plaza", "day", 46, C("plaza", [-6.0, 4.0, 18.0], [3.0, 2.6, 2.0], [-5.4, 3.8, 17.0], [2.0, 2.6, 2.0]), (lt) => {
  crowdOn(false); put(man, "plaza", 10 - lt * 1.6, 0, 1.0 + lt * 0.1, -Math.PI / 2 - 0.3, 1.05); walk(man, lt, 0.6); man.face({ eyes: "squint", mouth: "smirk" }); B.bag.visible = true; man.arms[0].rotation.x = 0;
  kidsAt(lt, { eyes: "open", mouth: "o" }); for (const c of KIDS) starOn(c, true, lt);
});
S(c0(k("man", "黒い")), "plaza", "day", 40, FF(man, { d: 3.6, d1: 3.2, yaw: 0.25, dy: 0.1, ly: -0.6 }), (lt) => {
  crowdOn(false); manAt(lt, 2.2, 1.4, 0.2); B.bag.visible = true;
});
// candy — "one star for one candy"
S(c0(Ls("candy")), "plaza", "day", 42, OTS(kidB, man, { back: 4.6, side: 2.0, up: 1.4, ly: -1.2 }), (lt) => {
  crowdOn(false); manAt(lt); B.bag.visible = true; B.candyM.visible = true; man.arms[1].rotation.set(-1.4, 0, 0); talk(man, lt, { eyes: "squint", mouth: "smirk" }, "open");
  kidsAt(lt, { eyes: "wide", mouth: "o" }); for (const c of KIDS) starOn(c, true, lt);
  return [{ who: man, text: "星ひとつと、あめひとつ", at: 0.1, size: 40 }];
});
// kids — the hungry kids sold their stars
S(c0(Ls("kids")), "plaza", "day", 46, C("plaza", [8.4, 5.6, 17.4], [-0.4, 2.8, 4.0], [7.8, 5.4, 16.4], [-0.4, 2.8, 4.0]), (lt, d) => {
  crowdOn(false); manAt(lt); B.bag.visible = true; man.arms[1].rotation.set(-1.2, 0, 0); const f = clamp(lt / 1.6, 0, 1);
  kidsAt(lt, { eyes: "sad", mouth: "frown" }); KIDS.forEach((c) => starOn(c, f < 0.05, lt));
  flyStars(KIDS.map(chestW), KIDS.map(() => chestW(man)), f, 1.5); manFill(Math.round(f * 3));
  return [{ pos: V(X.plaza - 0.8, 6.4, 7.4), text: "おなかすいた…", at: 0.0, size: 38 }];
});
S(c0(k("kids", "売った")), "plaza", "day", 40, FF(kidC, { d: 4.2, d1: 3.8, yaw: -0.4, dy: 0.2, ly: -1.2 }), (lt) => {
  crowdOn(false); kidsAt(lt, { eyes: "happy", mouth: "o" }); KIDS.forEach((c, i) => { starOn(c, false); B.candies[i].visible = true; c.arms[1].rotation.set(-2.0 + Math.sin(lt * 6 + i) * 0.2, 0, 0.2); });
});
// full — his chest, full of stars
S(c0(Ls("full")), "plaza", "day", 34, (u) => { const p = chestW(man); return { pos: p.clone().add(V(0.8, 0.8, 7.4 - u * 1.0)), look: p.clone().add(V(0, 0.8, 0)) }; }, (lt) => {
  crowdOn(false); manAt(lt, 0.2, 1.6, 0, { eyes: "happy", mouth: "grin" }); manFill(9); man.arms[0].rotation.set(-0.3, 0, -0.5); man.arms[1].rotation.set(-0.3, 0, 0.5);
  return [{ who: man, text: "ククク…", at: 0.3, size: 40 }];
});
// king — he wished: "I want to be king of this town"
S(c0(Ls("king")), "plaza", "day", 40, FF(man, { d: 5.0, d1: 4.4, yaw: 0.2, dy: 0.2, ly: -1.2 }), (lt) => {
  crowdOn(false); manAt(lt, 0.2, 1.6, 0, { eyes: "closed", mouth: "smirk" }); manFill(lt < 1.4 ? 9 : 8); man.arms[0].rotation.set(-1.3, 0, 0.5); man.arms[1].rotation.set(-1.3, 0, -0.5);
});
S(c0(k("king", "王様")), "plaza", "day", 46, C("plaza", [2.6, 8.4, -1.6], [-2.2, 3.6, -9.6], [2.2, 8.0, -2.4], [-2.2, 3.6, -9.6]), (lt) => {
  crowdOn(true); crowdStars(true); put(man, "plaza", -2.4, REF.stageY, -9.6, 0, 1.05); idle(man, lt); man.face({ eyes: "happy", mouth: "laugh" }); B.hat.visible = false; B.crown.visible = true; B.cape.visible = true; manFill(8); man.arms[1].rotation.set(-2.6, 0, 0.3);
  B.burst.visible = lt < 0.5; B.burst.position.copy(headC(man)); B.burst.scale.setScalar(4 + lt * 16); B.burst.material.opacity = 1 - lt * 2;
  return [{ who: man, text: "わしが王様だ！", at: 0.2, size: 46 }];
});
// order — "Hand over all the remaining stars!"
S(c0(Ls("order")), "plaza", "day", 40, FF(man, { d: 4.2, d1: 3.6, yaw: -0.3, dy: 0.0, ly: -0.6 }), (lt) => {
  crowdOn(true); crowdStars(true); put(man, "plaza", -2.4, REF.stageY, -9.6, 0, 1.05); idle(man, lt); B.hat.visible = false; B.crown.visible = true; B.cape.visible = true; manFill(8); man.arms[1].rotation.set(-1.6, 0, 0); talk(man, lt, { eyes: "squint", mouth: "open", brows: "angry" }, "open");
  return [{ who: man, text: "残りの星も、ぜんぶよこせ！", at: 0.3, size: 42 }];
});
S(c0(k("order", "ぜんぶ")), "plaza", "day", 50, C("plaza", [10.0, 9.0, 16.0], [-1.0, 1.8, 1.0], [9.4, 9.4, 15.0], [-1.0, 1.8, -1.0]), (lt, d) => {
  crowdOn(true); put(man, "plaza", -2.4, REF.stageY, -9.6, 0, 1.05); idle(man, lt); B.hat.visible = false; B.crown.visible = true; B.cape.visible = true; manFill(9); man.face({ eyes: "happy", mouth: "laugh" }); man.arms[0].rotation.set(-2.4, 0, -0.3); man.arms[1].rotation.set(-2.4, 0, 0.3);
  const f = clamp(lt / (d * 0.8), 0, 1); crowdStars(false); const ds = crowd.slice(0, 60); flyStars(ds.map(dChest), ds.map(() => chestW(man)), f, 4, 0.8); crowdPose(crowd, lt, 0);
  put(yui, "plaza", 0, 0, 2.0, Math.PI, K); idle(yui, lt); starOn(yui, true, lt); yui.arms[0].rotation.set(-0.9, 0, 0.4); yui.arms[1].rotation.set(-0.9, 0, -0.4);
});
// yui — only Yui's star is left
S(c0(Ls("yui")), "plaza", "day", 44, C("plaza", [0.6, 6.0, 9.0], [0, 2.2, 2.0], [0.4, 5.4, 7.6], [0, 2.2, 2.0]), (lt) => {
  crowdOn(true); crowdStars(false); put(yui, "plaza", 0, 0, 2.0, 0, K); idle(yui, lt); yui.face({ eyes: "sad", mouth: "flat" }); starOn(yui, true, lt); yui.arms[0].rotation.set(-0.9, 0, 0.4); yui.arms[1].rotation.set(-0.9, 0, -0.4);
  put(man, "plaza", -2.4, REF.stageY, -9.6, 0, 1.05); idle(man, lt); B.hat.visible = false; B.crown.visible = true; B.cape.visible = true; manFill(9); man.face({ eyes: "squint", mouth: "smirk" });
});
S(c0(k("yui", "ユイ")), "plaza", "day", 40, OTS(yui, man, { back: 3.0, side: 1.4, up: 1.2, ly: -0.6 }), (lt) => {
  crowdOn(true); crowdStars(false); put(yui, "plaza", 0, 0, 2.0, Math.PI, K); idle(yui, lt); starOn(yui, true, lt);
  put(man, "plaza", -2.4, REF.stageY, -9.6, 0, 1.05); idle(man, lt); B.hat.visible = false; B.crown.visible = true; B.cape.visible = true; manFill(9); man.face({ eyes: "squint", mouth: "smirk" }); man.arms[1].rotation.set(-1.6, 0, 0);
  return [{ who: man, text: "その星もよこせ", at: 0.3, size: 40 }];
});
// wish — Yui closes her eyes and wishes
S(c0(Ls("wish")), "plaza", "day", 36, FF(yui, { d: 3.4, d1: 2.9, yaw: 0, dy: 0.1, ly: -1.0 }), (lt) => {
  crowdOn(true); crowdStars(false); put(yui, "plaza", 0, 0, 2.0, Math.PI, K); idle(yui, lt * 0.3); yui.face({ eyes: "closed", mouth: "flat" }); starOn(yui, true, lt * 3); yui.starGl.scale.setScalar(1.0 + lt * 0.3);
  yui.arms[0].rotation.set(-1.5, 0, 0.55); yui.arms[1].rotation.set(-1.5, 0, -0.55);
});
// say — "May every wish go back to its owner"
S(c0(Ls("say")), "plaza", "day", 44, C("plaza", [1.6, 3.6, -3.4], [0, 3.2, 2.0], [1.2, 3.4, -2.6], [0, 3.2, 2.0]), (lt) => {
  crowdOn(true); crowdStars(false); put(yui, "plaza", 0, 0, 2.0, Math.PI, K); idle(yui, lt * 0.3); yui.face({ eyes: "closed", mouth: "talk" }); starOn(yui, true, lt * 3); yui.starGl.scale.setScalar(1.6 + lt * 0.3);
  yui.arms[0].rotation.set(-1.5, 0, 0.55); yui.arms[1].rotation.set(-1.5, 0, -0.55);
  return [{ who: yui, text: "すべての願いが、持ち主に帰りますように", at: 0.2, size: 38, bg: "#ffd400", fg: "#111", glow: "#fff2a0" }];
});
// fly — stars fill the sky
S(c0(Ls("fly")), "plaza", "day", 58, C("plaza", [2.0, 9.0, 17.0], [-1.0, 13.0, -6.0], [2.0, 9.0, 17.0], [-1.0, 17.0, -6.0]), (lt, d) => {
  crowdOn(true); crowdStars(lt > d * 0.85); crowdPose(crowd, lt, 1); put(man, "plaza", -2.4, REF.stageY, -9.6, 0, 1.05); idle(man, lt); B.hat.visible = false; B.crown.visible = true; B.cape.visible = true; manFill(0); man.face({ eyes: "wide", mouth: "o" });
  put(yui, "plaza", 0, 0, 2.0, Math.PI, K); idle(yui, lt); yui.face({ eyes: "happy", mouth: "grin" }); starOn(yui, false);
  const src = chestW(man); const f = clamp(lt / (d * 0.95), 0, 1); const to = B.fly.map((_, i) => V(X.plaza - 30 + ((i * 37) % 60), 14 + ((i * 13) % 14), -20 + ((i * 29) % 40)));
  flyStars(B.fly.map(() => src), to, f, 6, 1.4);
});
// end — all that's left in his pocket: one candy (slow pull back)
S(c0(Ls("end")), "plaza", "day", 40, (u) => { const h = headC(man); return { pos: h.clone().add(V(lerp(1.0, 6.0, u), lerp(-1.0, 5.0, u), lerp(6.6, 16.0, u))), look: h.clone().add(V(lerp(0, -0.8, u), lerp(-1.6, -1.2, u), 0)) }; }, (lt) => {
  crowdOn(false); put(man, "plaza", 0.2, 0, 1.6, 0, 1.05); idle(man, lt); B.hat.visible = true; B.crown.visible = false; B.cape.visible = false; manFill(0); man.face({ eyes: "sad", mouth: "flat", brows: "sad" });
  B.candyM.visible = true; man.arms[1].rotation.set(-1.3, 0, 0.1);
  return [{ pos: chestW(man).add(V(0.9, 0.2, 1.2)), text: "あめ1つ", at: 0.6, size: 38 }];
});

// ---------------- start ----------------
start(CH, {}, {
  build,
  before: () => { flyHide(); B.burst.visible = false; B.burst.material.opacity = 1; B.ice.visible = false; B.hat.visible = false; B.crown.visible = false; B.cape.visible = false; B.candyM.visible = false; B.bag.visible = false; B.candies.forEach((c) => (c.visible = false)); manFill(0); REF.car.visible = false;
    for (const c of [yui, kenta5, ...KIDS, granny]) { starOn(c, false); c.starGl.scale.setScalar(1.0); } crowdStars(true); },
});
