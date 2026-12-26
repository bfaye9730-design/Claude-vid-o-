// 命の時計 — everyone wears a life clock on the wrist: a good deed +1 year, a mean one -1 year.
// The baker Gouda is the meanest man in town but has 300 years: every time he gives change, his finger steals a year from the customer's clock.
// Mei hands out gloves to the whole town. His clock crashes 300 -> 10; in a panic he gives his seat to a granny: +1.
import { THREE, V, clamp, lerp, seg, eio, makeChar, rbm, sm, mesh, cvTex, JF, rr, glowSprite, scene,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, headC, F, OTS, C, start } from "./lib.js";
import { ctex } from "./kit.js";
import { buildPlaza } from "./plaza.js";

// ---------------- characters ----------------
const apron = (g, w, h) => { g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.fillRect(w * 0.22, h * 0.18, w * 0.56, h * 0.82); g.strokeStyle = "#c9b48e"; g.lineWidth = 6; g.strokeRect(w * 0.22, h * 0.18, w * 0.56, h * 0.82); g.fillStyle = "#c0504d"; g.font = `900 46px ${JF}`; g.textAlign = "center"; g.fillText("パン", w / 2, h * 0.62); };
const hoodie = (c) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; for (const x of [w * 0.4, w * 0.6]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.4); g.stroke(); } };
const suit = (c, tie) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w / 2, h * 0.5); g.lineTo(w * 0.64, 0); g.fill(); g.fillStyle = tie; g.fillRect(w / 2 - 10, 6, 20, h * 0.55); };
const mei = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#2a1d16", bow: "#ffd23f", lashes: true, shirtColor: "#ff8a3d", sleeves: "long", pants: "#3b4f86", shoes: "#fff", seed: 81, shirt: hoodie("#ff8a3d") });
const gouda = makeChar({ skin: "#e8bf98", hair: "short", hairColor: "#3a2416", shirtColor: "#f4f1ea", sleeves: "long", pants: "#4a4a5a", shoes: "#222", seed: 82, shirt: apron });
const granny = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#e0e0e0", glasses: true, lashes: true, shirtColor: "#8e7cc3", sleeves: "long", pants: "#5a4a6e", shoes: "#5a3a2a", seed: 83 });
const salary = makeChar({ skin: "#eabf98", hair: "slick", hairColor: "#1a1a1a", shirtColor: "#3a4a6a", sleeves: "long", pants: "#3a4a6a", shoes: "#111", seed: 84, shirt: suit("#3a4a6a", "#e53935") });
const bro = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#1b1b20", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 85 });
const lil = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#1b1b20", shirtColor: "#7ec8e3", sleeves: "short", pants: "#3a5a9a", shoes: "#fff", seed: 86 });
const kidA = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#6b3e1f", lashes: true, shirtColor: "#ff9ec4", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 87 });
const kidB = makeChar({ skin: "#c99a70", hair: "curly", hairColor: "#1a1a1a", shirtColor: "#e53935", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 88 });
const cust = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#4a3020", lashes: true, shirtColor: "#43a047", sleeves: "long", pants: "#264653", shoes: "#e76f51", seed: 89 });
const cust2 = makeChar({ skin: "#d9a77c", hair: "short", hairColor: "#2a1d16", shirtColor: "#1e88e5", sleeves: "long", pants: "#3a3a3a", shoes: "#111", seed: 90 });
const CH = [mei, gouda, granny, salary, bro, lil, kidA, kidB, cust, cust2];
const K = 0.8;

// ---------------- life clocks ----------------
const wDraw = (txt, col) => (g, w, h) => { g.fillStyle = "#15181f"; rr(g, 0, 0, w, h, 26); g.fill(); g.strokeStyle = "#c9ced6"; g.lineWidth = 10; rr(g, 5, 5, w - 10, h - 10, 22); g.stroke();
  g.fillStyle = col; g.font = `900 ${txt.length > 4 ? 66 : 82}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = col; g.shadowBlur = 18; g.fillText(txt, w / 2, h / 2 + 4); };
const W = {}; // per character: { face, mat }
function watch(ch) { const g = new THREE.Group(); ch.arms[0].add(g); g.position.set(0, -1.45, 0.53);
  g.add(mesh(new THREE.BoxGeometry(1.12, 0.36, 1.12), sm("#2b2f36", { roughness: 0.4 }), 0, 0, -0.52));
  const m = new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff", emissiveIntensity: 0.5, roughness: 0.4 });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), m); f.position.z = 0.06; g.add(f); g.add(mesh(new THREE.BoxGeometry(1.08, 0.7, 0.1), sm("#c9ced6", { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.0));
  ch.watch = { g, m }; }
const GREEN = "#6dffa8", RED = "#ff4b4b", YEL = "#ffd23f";
const setW = (ch, n, col = GREEN) => { const txt = `${Math.round(n)}年`; const t = ctex(`w${txt}${col}`, 300, 186, wDraw(txt, col)); if (ch.watch.m.map !== t) { ch.watch.m.map = ch.watch.m.emissiveMap = t; ch.watch.m.needsUpdate = true; } };
const wPos = (ch) => { const p = new THREE.Vector3(); ch.watch.g.updateMatrixWorld(true); ch.watch.g.getWorldPosition(p); return p; };
const wNorm = (ch) => { const q = new THREE.Quaternion(); ch.watch.g.getWorldQuaternion(q); return V(0, 0, 1).applyQuaternion(q); };
// camera on a watch face
const wCam = (ch, d0, d1, up = 0.15, side = 0) => (u) => { const p = wPos(ch), n = wNorm(ch); const r = V(1, 0, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n)); return { pos: p.clone().addScaledVector(n, lerp(d0, d1, u)).add(V(0, up, 0)).addScaledVector(r, side), look: p }; };
const tag = (ch, text, bg, at = 0.2, size = 46) => ({ pos: wPos(ch).add(V(0, 0.5 * ch.scale, 0)), text, at, size, bg, fg: bg === YEL ? "#111" : "#fff" });
const FF = (ch, o) => F(ch, { k: 1.9, ...o });
// show the wrist: left arm raised in front of the chest, watch toward camera
const showWrist = (ch, a = 1) => { ch.arms[0].rotation.set(-1.25 * a, 0, -0.55 * a); };

// ---------------- props ----------------
const B = {};
function bread(c) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.7, 6, 12), sm(c, { roughness: 0.7 })); b.rotation.z = Math.PI / 2; b.castShadow = true; return b; }
function build() {
  buildPlaza({ stage: false, crowd: false });
  const P = SETS.plaza;
  // bakery stall in front of the パン屋 (plaza building at x -30, z -18)
  B.stall = new THREE.Group(); P.add(B.stall); B.stall.position.set(-20, 0, 2.0);
  B.stall.add(mesh(new THREE.BoxGeometry(7, 2.4, 1.8), sm("#a0703f", { roughness: 0.6 }), 0, 1.2, 0));
  B.stall.add(mesh(new THREE.BoxGeometry(7.3, 0.16, 2.1), sm("#f4efe4"), 0, 2.48, 0));
  for (let i = 0; i < 7; i++) { const b = bread(["#d9a05a", "#c98a45", "#e0b070"][i % 3]); b.position.set(-2.8 + i * 0.95, 2.82, (i % 2) * 0.4 - 0.2); B.stall.add(b); }
  B.coin = new THREE.Group(); scene.add(B.coin); B.coin.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), sm("#d9d9d9", { metalness: 0.9, roughness: 0.2 })));
  // the stolen year: a glowing spark travelling from the customer's clock to Gouda's
  B.spark = glowSprite("#6dffa8", 1.4); scene.add(B.spark);
  // cat
  B.cat = new THREE.Group(); P.add(B.cat); { const f = sm("#f2a541"); B.cat.add(mesh(new THREE.BoxGeometry(1.2, 0.7, 0.6), f, 0, 0.55, 0)); const hd = mesh(new THREE.BoxGeometry(0.62, 0.56, 0.56), f, 0.75, 0.95, 0); B.cat.add(hd);
    for (const z of [-0.18, 0.18]) { const e = mesh(new THREE.ConeGeometry(0.13, 0.26, 4), f, 0.78, 1.32, z); B.cat.add(e); for (const x of [-0.42, 0.42]) B.cat.add(mesh(new THREE.BoxGeometry(0.16, 0.36, 0.16), f, x, 0.18, z)); }
    const tl = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8), f, -0.75, 0.95, 0); tl.rotation.z = 0.6; B.cat.add(tl);
    for (const z of [-0.14, 0.14]) B.cat.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), sm("#111"), 1.06, 1.0, z)); }
  // broom for Gouda
  B.broom = new THREE.Group(); gouda.arms[1].add(B.broom); B.broom.position.set(0, -1.9, 0.2); B.broom.rotation.x = 1.4;
  B.broom.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), sm("#8a6a45"), 0, 1.0, 0)); B.broom.add(mesh(new THREE.ConeGeometry(0.45, 0.9, 12), sm("#e0c070"), 0, -0.9, 0));
  // pudding (house)
  B.pud = new THREE.Group(); SETS.house.add(B.pud); B.pud.add(mesh(new THREE.CylinderGeometry(0.34, 0.45, 0.5, 20), sm("#ffd56a"), 0, 0.3, 0)); B.pud.add(mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.12, 20), sm("#7a3f12"), 0, 0.6, 0)); B.pud.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 24), sm("#fff"), 0, 0.03, 0));
  B.pud.position.set(0, REF.tableTop, -2.4);
  // gloves: white mittens on the left hand of the townspeople
  B.gl = {}; for (const c of [cust, cust2, granny, kidA, salary]) { const gv = rbm(1.06, 0.72, 1.06, sm("#ffffff", { roughness: 0.9 }), 0.2); c.arms[0].add(gv); gv.position.set(0, -1.95, 0); B.gl[CH.indexOf(c)] = gv; }
  B.box = new THREE.Group(); mei.arms[1].add(B.box); B.box.position.set(0, -1.9, 0.6); B.box.add(mesh(new THREE.BoxGeometry(1.4, 0.9, 1.0), sm("#c9a47a"), 0, 0, 0)); for (let i = 0; i < 3; i++) B.box.add(mesh(new THREE.BoxGeometry(0.4, 0.3, 0.4), sm("#fff"), -0.4 + i * 0.4, 0.55, 0));
  // chef hat
  B.hat = new THREE.Group(); gouda.head.add(B.hat); B.hat.position.y = 1.25; B.hat.add(mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.6, 24), sm("#fff", { roughness: 0.8 }), 0, 0.3, 0)); B.hat.add(mesh(new THREE.SphereGeometry(0.95, 20, 12), sm("#fff", { roughness: 0.8 }), 0, 0.95, 0));
  { const s = new THREE.Group(); gouda.head.add(s); s.position.set(0, 0.36, 0.64); for (const x of [-1, 1]) { const m = mesh(new THREE.CapsuleGeometry(0.09, 0.36, 4, 10), sm("#3a2416"), x * 0.2, 0, 0); m.rotation.z = x * 1.25; s.add(m); } }
}
for (const c of CH) watch(c);

// ---------------- helpers ----------------
const k = At, c0 = (t) => t - 0.08;
const stall = (lt, face = { eyes: "squint", mouth: "frown", brows: "angry" }) => { put(gouda, "plaza", -20, 0, 0.4, 0, 1.08); idle(gouda, lt); gouda.face(face); };
const buyer = (c, lt, x = -20.4) => { put(c, "plaza", x, 0, 4.0, Math.PI); idle(c, lt); };
const glove = (on) => { for (const g of Object.values(B.gl)) g.visible = on; };
const benchSit = (c, s = 1) => { put(c, "street", -9, 0.3 + 1.15 * s - 2 * s + 0.95, 1.0, 0, s); c.legs[0].rotation.x = c.legs[1].rotation.x = -1.45; };

// ---------------- shots ----------------
// hook — everyone wears a life clock
S(0, "street", "morning", 44, C("street", [12.4, 4.2, 11.4], [10.4, 2.2, 1.8], [11.6, 4.0, 10.2], [10.0, 2.2, 1.8]), (lt) => {
  put(mei, "street", 8.6 + lt * 0.9, 0.3, 2.0, Math.PI / 2 - 0.3, K); walk(mei, lt, 0.9); mei.face({ eyes: "happy", mouth: "smile" }); setW(mei, 99);
  put(salary, "street", 13.6 - lt * 0.6, 0.3, 2.8, -Math.PI / 2 - 0.4); walk(salary, lt, 0.8); salary.face({ eyes: "open", mouth: "flat" }); setW(salary, 41);
});
S(c0(k("hook", "命")), "street", "morning", 34, wCam(mei, 2.4, 2.0, 0.2, 0.2), (lt) => {
  put(mei, "street", 10.4, 0.3, 2.0, 0.2, K); idle(mei, lt); showWrist(mei); mei.face({ eyes: "happy", mouth: "smile" }); setW(mei, 99);
});
// r1 — good deed +1, mean -1
S(c0(Ls("r1")), "street", "morning", 42, FF(kidA, { d: 4.0, d1: 3.6, yaw: -0.45, dy: 0.4, ly: -1.0 }), (lt) => {
  put(kidA, "street", 7.0, 0.3, 2.2, 0.3, K); idle(kidA, lt); showWrist(kidA); kidA.arms[1].rotation.set(-1.0, 0, 0.3); kidA.face({ eyes: "happy", mouth: "grin" }); setW(kidA, lt < 0.6 ? 70 : 71);
  put(lil, "street", 8.8, 0.3, 2.6, -0.8, 0.6); idle(lil, lt); lil.face({ eyes: "happy", mouth: "smile" });
  return [tag(kidA, "+1年", "#1fbf5f", 0.6, 50)];
});
S(c0(k("r1", "いじわる")), "street", "morning", 42, FF(kidB, { d: 4.0, d1: 3.6, yaw: -0.35, dy: 0.4, ly: -1.0 }), (lt) => {
  put(kidB, "street", 7.0, 0.3, 2.2, -0.2, K); idle(kidB, lt); showWrist(kidB); kidB.face({ eyes: "squint", mouth: "smirk" }); setW(kidB, lt < 0.6 ? 70 : 69, lt < 0.6 ? GREEN : RED);
  put(lil, "street", 4.8, 0.3, 2.4, 0.9, 0.6); sob(lil, lt); lil.face({ eyes: "sad", mouth: "wobble", tears: 0.6 });
  return [tag(kidB, "−1年", "#ff2e3a", 0.6, 50)];
});
// ex1 — granny who gives up her seat: 120 and still fit
S(c0(Ls("ex1")), "street", "morning", 44, C("street", [-3.6, 5.2, 14.0], [-8.2, 2.8, 1.0], [-4.0, 5.0, 13.0], [-8.2, 2.8, 1.0]), (lt) => {
  const up = eio(seg(lt, 0.1, 0.6)); put(granny, "street", -9.8 + up * 2.6, 0.3, 1.6 + up * 0.6, 0.4); idle(granny, lt); granny.face({ eyes: "happy", mouth: "smile" }); setW(granny, up < 0.9 ? 30 : 31);
  benchSit(salary); if (up < 0.5) salary.root.visible = false; else { salary.face({ eyes: "happy", mouth: "smile" }); }
  return [{ who: granny, text: "どうぞ", at: 0.3, size: 44 }];
});
S(c0(k("ex1", "百二十")), "street", "morning", 40, FF(granny, { d: 3.8, d1: 3.4, yaw: 0.3, dy: 0.3, ly: -0.8 }), (lt) => {
  put(granny, "street", -7.2, 0.3, 2.2, 0.3); idle(granny, lt); granny.arms[1].rotation.set(-2.7, 0, 0.1); showWrist(granny); granny.face({ eyes: "happy", mouth: "grin" }); setW(granny, 31);
  return [{ who: granny, text: "百二十歳！", at: 0.15, size: 48 }, tag(granny, "+1年", "#1fbf5f", 0.0, 40)];
});
// ex2 — big brother eats little brother's pudding: -1 again today
S(c0(Ls("ex2")), "house", "day", 42, OTS(lil, bro, { back: 3.0, side: 1.4, up: 1.4, ly: -1.0 }), (lt) => {
  sitOn(bro, REF.chairA, 0, K); sitOn(lil, REF.chairB, Math.PI, 0.7); bro.arms[1].rotation.set(-1.3, 0, 0); bro.face({ eyes: "happy", mouth: lt % 0.5 < 0.25 ? "o" : "smile" }); B.pud.visible = true;
  lil.face({ eyes: "wide", mouth: "o" }); setW(bro, 64);
});
S(c0(k("ex2", "今日")), "house", "day", 34, wCam(bro, 2.4, 2.0, 0.2, 0.1), (lt) => {
  sitOn(bro, REF.chairA, 0, K); showWrist(bro); bro.face({ eyes: "squint", mouth: "smile" }); B.pud.visible = true; setW(bro, lt < 0.4 ? 64 : 63, lt < 0.4 ? GREEN : RED);
  return [tag(bro, "−1年", "#ff2e3a", 0.45, 44)];
});
// me — Mei: 99 years
S(c0(Ls("me")), "street", "morning", 40, FF(mei, { d: 4.0, d1: 3.5, yaw: 0.25, dy: 0.3, ly: -0.9 }), (lt) => {
  put(mei, "street", 10.4, 0.3, 2.0, 0.1, K); idle(mei, lt); showWrist(mei); mei.arms[1].rotation.set(-2.6, 0, 0.2); mei.face({ eyes: "happy", mouth: "grin" }); setW(mei, 99);
  return [tag(mei, "99年", YEL, 0.6, 48)];
});
// baker — but the meanest man in town, the baker Gouda: 300 years
S(c0(Ls("baker")), "plaza", "day", 44, C("plaza", [-14.0, 6.0, 13.6], [-20, 3.4, 1.0], [-14.6, 5.6, 12.4], [-20, 3.4, 1.0]), (lt) => {
  stall(lt); setW(gouda, 300); buyer(cust, lt); cust.face({ eyes: "sad", mouth: "flat" });
  return [{ who: gouda, text: "さっさと買え！", at: 0.5, size: 42 }];
});
S(c0(k("baker", "三百")), "plaza", "day", 34, wCam(gouda, 2.6, 2.2, 0.2, -0.1), (lt) => {
  stall(lt); showWrist(gouda); setW(gouda, 300);
  return [tag(gouda, "300年", YEL, 0.2, 50)];
});
// mean — shouts at children, chases the cat… never loses a year
S(c0(Ls("mean")), "plaza", "day", 42, OTS(kidB, gouda, { back: 5.0, side: 2.4, up: 2.4, ly: -1.6 }), (lt) => {
  stall(lt); talk(gouda, lt, { eyes: "squint", mouth: "open", brows: "angry" }, "open"); gouda.arms[1].rotation.set(-1.6, 0, 0.1); setW(gouda, 300);
  put(kidB, "plaza", -21.2, 0, 4.8, Math.PI - 0.3, K); put(kidA, "plaza", -18.8, 0, 5.0, Math.PI + 0.3, K); for (const c of [kidA, kidB]) { idle(c, lt); c.face({ eyes: "sad", mouth: "o" }); }
  return [{ who: gouda, text: "うるさい！", at: 0.1, size: 50 }];
});
S(c0(k("mean", "ねこ")), "plaza", "day", 40, C("plaza", [-9.6, 4.8, 14.4], [-17.6, 2.4, 4.2], [-10.0, 4.6, 13.6], [-17.6, 2.4, 4.2]), (lt) => {
  put(gouda, "plaza", -20.4, 0, 4.0, 1.2, 1.08); idle(gouda, lt); gouda.face({ eyes: "squint", mouth: "open", brows: "angry" }); B.broom.visible = true; gouda.arms[1].rotation.set(-1.2 + Math.sin(lt * 10) * 0.5, 0, -0.2); setW(gouda, 300); showWrist(gouda, 0.6);
  B.cat.visible = true; B.cat.position.set(-17.6 + lt * 2.2, 0, 4.6); B.cat.rotation.y = 0;
  return [{ who: gouda, text: "シッ！シッ！", at: 0.1, size: 44 }, tag(gouda, "300年", YEL, 0.5, 40)];
});
// watch — Mei keeps an eye on the bakery
S(c0(Ls("watch")), "plaza", "day", 40, (u) => { const h = headC(mei); return { pos: h.clone().add(V(-5.2 + u * 0.4, 0.6, -1.6)), look: h.clone().add(V(0, -0.3, 0)) }; }, (lt) => {
  put(mei, "plaza", -12.6, 0, 8.4, -2.28, K); idle(mei, lt); mei.face({ eyes: "squint", mouth: "flat" }); stall(lt); setW(mei, 99);
});
// change — when he hands back change, his finger brushes the customer's clock
S(c0(Ls("change")), "plaza", "day", 40, C("plaza", [-13.6, 5.0, 5.4], [-20.2, 3.4, 2.2], [-14.0, 4.9, 5.0], [-20.2, 3.4, 2.2]), (lt) => {
  stall(lt, { eyes: "happy", mouth: "smirk" }); buyer(cust, lt, -20.6); setW(cust, 40); setW(gouda, 300);
  const r = eio(seg(lt, 0.2, 0.6)); gouda.arms[1].rotation.set(-1.45 * r, 0, -0.2 * r); cust.arms[0].rotation.set(-1.45 * r, 0, 0.15 * r);
  B.coin.visible = true; const hp = new THREE.Vector3(); gouda.arms[1].localToWorld(hp.set(0, -2.0, 0.2)); B.coin.position.copy(hp);
});
S(c0(k("change", "そっと")), "plaza", "day", 30, (u) => { const p = wPos(cust); return { pos: p.clone().add(V(2.6, 0.9, 0.4 - u * 0.2)), look: p.clone().add(V(0, 0, -0.5)) }; }, (lt) => {
  stall(lt, { eyes: "happy", mouth: "smirk" }); buyer(cust, lt, -20.6); setW(cust, 40); setW(gouda, 300);
  gouda.arms[1].rotation.set(-1.45, 0, -0.32); cust.arms[0].rotation.set(-1.45, 0, 0.15); B.coin.visible = false;
});
// steal — each time, one year jumps from the customer's clock to Gouda's
S(c0(Ls("steal")), "plaza", "day", 36, C("plaza", [-12.6, 5.6, 7.4], [-20.2, 3.4, 2.2], [-13.0, 5.4, 7.0], [-20.2, 3.4, 2.2]), (lt) => {
  stall(lt, { eyes: "happy", mouth: "grin" }); buyer(cust, lt, -20.6); gouda.arms[1].rotation.set(-1.45, 0, -0.32); cust.arms[0].rotation.set(-1.45, 0, 0.15); showWrist(gouda, 0.7);
  const f = clamp((lt - 0.4) / 0.8, 0, 1); setW(cust, f > 0.05 ? 39 : 40, f > 0.05 ? RED : GREEN); setW(gouda, f > 0.95 ? 301 : 300);
  B.spark.visible = f > 0 && f < 1; B.spark.position.copy(wPos(cust).lerp(wPos(gouda), f)).add(V(0, Math.sin(f * Math.PI) * 0.8, 0));
  return [tag(cust, "−1年", "#ff2e3a", 0.5, 38)];
});
S(c0(k("steal", "ゴウダ")), "plaza", "day", 34, wCam(gouda, 2.6, 2.2, 0.2, 0), (lt) => {
  stall(lt, { eyes: "happy", mouth: "grin" }); showWrist(gouda); setW(gouda, 301);
  return [tag(gouda, "+1年", "#1fbf5f", 0.1, 46)];
});
// plan — next day Mei hands gloves to the whole town
S(c0(Ls("plan")), "plaza", "day", 44, C("plaza", [-3.6, 5.0, 15.0], [-8.4, 2.6, 6.6], [-4.0, 4.8, 14.0], [-8.4, 2.6, 6.6]), (lt) => {
  put(mei, "plaza", -7.4, 0, 7.6, -1.2, K); idle(mei, lt); mei.face({ eyes: "happy", mouth: "grin" }); B.box.visible = true; mei.arms[1].rotation.set(-1.0, 0, 0); setW(mei, 99); glove(true);
  for (const [c, x, z, r] of [[cust, -10.2, 6.4, 1.2], [granny, -9.8, 9.0, 1.9], [kidA, -8.2, 4.8, 0.4]]) { put(c, "plaza", x, 0, z, r, c === kidA ? K : 1); idle(c, lt); c.face({ eyes: "happy", mouth: "smile" }); showWrist(c, 0.7); }
  return [{ who: mei, text: "手袋どうぞ！", at: 0.3, size: 42 }];
});
// glove — through a glove, time can't be stolen
S(c0(Ls("glove")), "plaza", "day", 30, (u) => { const p = wPos(cust); return { pos: p.clone().add(V(3.4, 1.8, 2.6 - u * 0.3)), look: p.clone().add(V(-0.2, -0.2, -0.6)) }; }, (lt) => {
  glove(true); stall(lt, { eyes: "wide", mouth: "o" }); buyer(cust, lt, -20.6); gouda.arms[1].rotation.set(-1.45, 0, -0.32); cust.arms[0].rotation.set(-1.45, 0, 0.15); setW(cust, 40); setW(gouda, 300);
  return [{ pos: wPos(cust).add(V(0, 0.9, -0.6)), text: "✕", at: 0.2, size: 60, bg: "#ff2e3a", fg: "#fff" }];
});
// drop — Gouda's clock starts crashing
S(c0(Ls("drop")), "plaza", "day", 40, FF(gouda, { d: 4.0, d1: 3.4, yaw: 0.25, dy: 0.2, ly: -1.1 }), (lt) => {
  glove(true); stall(lt, { eyes: "wide", mouth: "open", brows: "sad" }); showWrist(gouda); gouda.arms[1].rotation.set(-2.6, 0, 0.6); setW(gouda, 300 - lt * 30, RED);
  return [{ who: gouda, text: "な、なんだ！？", at: 0.4, size: 42 }];
});
// num — 300. 100. 10.
S(c0(Ls("num")), "plaza", "day", 34, wCam(gouda, 3.4, 3.0, 0.2, 0), (lt) => { glove(true); stall(lt, { eyes: "wide", mouth: "o" }); showWrist(gouda); setW(gouda, 300, RED); });
S(c0(k("num", "百年", 2)), "plaza", "day", 30, wCam(gouda, 2.9, 2.6, 0.1, 0.2), (lt) => { glove(true); stall(lt, { eyes: "wide", mouth: "o" }); showWrist(gouda); setW(gouda, 100, RED); });
S(c0(k("num", "十年")), "plaza", "day", 26, wCam(gouda, 2.5, 2.2, 0.1, -0.2), (lt) => { glove(true); stall(lt, { eyes: "wide", mouth: "o" }); showWrist(gouda); setW(gouda, 10, RED); });
// seat — in a panic, Gouda gives his seat to the granny
S(c0(Ls("seat")), "street", "day", 44, C("street", [-3.0, 5.6, 15.6], [-8.4, 2.8, 1.0], [-3.4, 5.4, 14.6], [-8.4, 2.8, 1.0]), (lt) => {
  glove(true); B.hat.visible = true; const up = eio(seg(lt, 0.15, 0.5));
  benchSit(gouda, 1.08); gouda.root.position.y -= up * 0.03; gouda.root.position.x -= up * 1.6; gouda.root.position.z += up * 1.6; gouda.legs[0].rotation.x = gouda.legs[1].rotation.x = -1.45 * (1 - up);
  gouda.face({ eyes: "wide", mouth: "open", brows: "sad" }); gouda.arms[1].rotation.set(-1.3, 0, -0.6); setW(gouda, 10, RED);
  if (lt > 1.2) { benchSit(granny); granny.face({ eyes: "happy", mouth: "smile" }); setW(granny, 31); } else { put(granny, "street", -6.0, 0.3, 2.4, -0.6); idle(granny, lt); granny.face({ eyes: "wide", mouth: "o" }); }
  return [{ who: gouda, text: "ど、どうぞ！", at: 0.4, size: 44 }];
});
// end — the clock: +1 year. slow pull back
S(c0(Ls("end")), "street", "day", 40, (u) => { const p = wPos(gouda); return { pos: p.clone().add(V(lerp(0.6, 5.0, u), lerp(0.3, 4.6, u), lerp(2.2, 12.0, u))), look: p.clone().add(V(lerp(0, -1.4, u), lerp(0, 0.4, u), 0)) }; }, (lt) => {
  glove(true); put(gouda, "street", -7.2, 0.3, 2.2, 0.15, 1.08); idle(gouda, lt); showWrist(gouda); gouda.face({ eyes: "squint", mouth: "flat" }); setW(gouda, lt < 0.5 ? 10 : 11, lt < 0.5 ? RED : GREEN);
  benchSit(granny); granny.face({ eyes: "happy", mouth: "smile" }); setW(granny, 32);
  return [tag(gouda, "+1年", "#1fbf5f", 0.55, 42)];
});

// ---------------- start ----------------
start(CH, {}, {
  build,
  before: () => { glove(false); B.coin.visible = false; B.spark.visible = false; B.cat.visible = false; B.broom.visible = false; B.box.visible = false; B.pud.visible = false; B.hat.visible = true; REF.car.visible = false;
    for (const c of CH) { setW(c, 50 + ((CH.indexOf(c) * 7) % 30)); c.arms[0].rotation.set(0, 0, 0); } },
});
