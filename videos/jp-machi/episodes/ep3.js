// 影の声 — in this town, shadows say what people really think.
// The mayor has no shadow: whenever he goes out the sky clouds over (no sun for 3 years).
// Sora sees him releasing black clouds from a bottle, grabs it and shuts the lid. The sun comes out,
// a giant shadow appears at his feet and shouts: "All the town's money is in my safe!"
import { THREE, V, clamp, lerp, seg, eio, makeChar, sm, mesh, cvTex, JF, rr, scene, key, hemi,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, headC, F, OTS, C, start } from "./lib.js";
import { buildPlaza, crowdPose } from "./plaza.js";
import { faceTex } from "./sb.js";

// ---------------- characters ----------------
const suit = (c, tie) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w / 2, h * 0.5); g.lineTo(w * 0.64, 0); g.fill(); g.fillStyle = tie; g.fillRect(w / 2 - 10, 6, 20, h * 0.55); };
const mayorShirt = (g, w, h) => { suit("#23263a", "#c62828")(g, w, h); g.save(); g.translate(w * 0.5, h * 0.5); g.rotate(-0.6); g.fillStyle = "#c62828"; g.fillRect(-w, -26, w * 2, 52); g.fillStyle = "#fff"; g.font = `900 34px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("町長", -20, 2); g.restore(); };
const dots = (g, w, h) => { g.fillStyle = "#ff3df0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = ["#39ff14", "#ffe600", "#00e5ff"][i % 3]; g.beginPath(); g.arc((i * 53) % w, (i * 97) % h, 14 + (i % 3) * 6, 0, 7); g.fill(); } };
const sora = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#2a1d16", bow: "#ff6f91", lashes: true, shirtColor: "#ffd23f", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 91 });
const mayor = makeChar({ skin: "#eabf98", hair: "slick", hairColor: "#8a8a8a", glasses: true, shirtColor: "#23263a", sleeves: "long", pants: "#23263a", shoes: "#111", seed: 92, shirt: mayorShirt });
const ladyA = makeChar({ skin: "#f3cfae", hair: "curly", hairColor: "#6a2c70", lashes: true, shirtColor: "#222", sleeves: "long", pants: "#222", shoes: "#c62828", seed: 93 });
const ladyB = makeChar({ skin: "#e8bf98", hair: "bun", hairColor: "#4a3020", lashes: true, shirtColor: "#ff3df0", sleeves: "short", pants: "#00e5ff", shoes: "#ffe600", seed: 94, shirt: dots });
const teacher = makeChar({ skin: "#eabf98", hair: "short", hairColor: "#2a1d16", glasses: true, shirtColor: "#5d7a5a", sleeves: "long", pants: "#3a3a3a", shoes: "#111", seed: 95, shirt: suit("#5d7a5a", "#ffd23f") });
const salary = makeChar({ skin: "#d9a77c", hair: "slick", hairColor: "#1a1a1a", shirtColor: "#3a4a6a", sleeves: "long", pants: "#3a4a6a", shoes: "#111", seed: 96, shirt: suit("#3a4a6a", "#1e88e5") });
const kidA = makeChar({ skin: "#f3cfae", hair: "spiky", hairColor: "#1b1b20", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 97 });
const kidB = makeChar({ skin: "#c99a70", hair: "pigtails", hairColor: "#1a1a1a", lashes: true, shirtColor: "#7ec8e3", sleeves: "short", pants: "#3a5a9a", shoes: "#fff", seed: 98 });
const granny = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#e0e0e0", glasses: true, lashes: true, shirtColor: "#8e7cc3", sleeves: "long", pants: "#5a4a6e", shoes: "#5a3a2a", seed: 99 });
const CH = [sora, mayor, ladyA, ladyB, teacher, salary, kidA, kidB, granny];
const K = 0.8;
mayor.root.traverse((o) => { o.castShadow = false; });

// ---------------- bubbles ----------------
const SHD = { bg: "#15151c", fg: "#fff", glow: "rgba(0,0,0,0.6)" };
const say = (who, text, at = 0.15, size = 44, col = {}) => ({ who, text, at, size, ...col });
// sun direction (towards the light). Default: low sun from the left so shadows stretch along the ground to the right
let SUN = V(-1, 0.95, 0.12).normalize();
function sunAt(set, x, z, dir = V(-1, 0.95, 0.12)) { SUN = dir.clone().normalize(); const p = V(X[set] + x, 0, z); key.target.position.copy(p); key.position.copy(p).addScaledVector(SUN, 50); }
// where a character's head lands in its shadow (ground at gy, or a wall at z = wz)
const FS = []; let fsN = 0; let DIR = V(1, 0, 0.12).normalize();
const feet = (ch) => { const p = new THREE.Vector3(); ch.root.getWorldPosition(p); return p; };
// flat silhouette on the ground from the character's feet (or upright on the board wall when wz is given)
function shadowOf(ch, gy, wz = null, len = 1.25) { const m = FS[fsN++]; m.visible = true; const L = 5.6 * ch.scale * len; m.scale.set(L * 0.4, L, 1); const f = feet(ch);
  if (wz === null) { m.rotation.set(-Math.PI / 2, 0, Math.atan2(DIR.z, DIR.x) - Math.PI / 2); m.position.copy(f).addScaledVector(DIR, L / 2 + 0.2).setY(gy + 0.03); return f.clone().addScaledVector(DIR, L * 0.9).setY(gy); }
  m.rotation.set(0, 0, 0); m.scale.set(L * 0.32, L * 0.8, 1); m.position.set(f.x - 0.8, 1.0 + L * 0.4, wz + 0.04); return V(f.x - 0.8, 1.0 + L * 0.72, wz + 0.1); }
function shadowHead(ch, gy, wz = null, up = 0) { return shadowOf(ch, gy, wz).add(V(0, up, 0)); }
const sb = (ch, text, gy, at = 0.2, size = 44, wz = null, up = 0.9) => ({ pos: shadowHead(ch, gy, wz, up), text, at, size, ...SHD });

// ---------------- weather ----------------
const B = {};
let P;
function weather(set, k) {
  B.dome.visible = k > 0.01; B.dome.position.set(X[set], 0, 0); B.dome.material.opacity = 0.92 * k;
  B.clouds.visible = k > 0.01; B.clouds.position.set(X[set], 0, 0); B.clouds.children.forEach((c) => (c.material.opacity = k));
  key.intensity *= 1 - 0.88 * k; hemi.intensity *= 1 - 0.25 * k; hemi.color.lerp(new THREE.Color("#9aa3b0"), k);
}
// the giant shadow (flat silhouette lying on the ground)
function silTex(mouth) { return cvTex(256, 640, (g, w, h) => { g.fillStyle = "#000"; const hx = w / 2;
  g.beginPath(); g.arc(hx, 70, 58, 0, 7); g.fill(); rr(g, hx - 70, 122, 140, 230, 20); g.fill();
  g.save(); g.translate(hx - 70, 140); g.rotate(-0.5); rr(g, -26, -10, 40, 170, 18); g.fill(); g.restore(); g.save(); g.translate(hx + 70, 140); g.rotate(0.5); rr(g, -14, -10, 40, 170, 18); g.fill(); g.restore();
  rr(g, hx - 66, 340, 58, 280, 18); g.fill(); rr(g, hx + 8, 340, 58, 280, 18); g.fill();
  g.fillStyle = "#fff"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * 12, 60); g.lineTo(hx + s * 44, 44); g.lineTo(hx + s * 40, 72); g.closePath(); g.fill(); }
  if (mouth) { g.beginPath(); g.ellipse(hx, 100, 26, 14, 0, 0, 7); g.fill(); } }); }
function build() {
  { const r = buildPlaza({ stage: true, crowd: true }); P = r.P; B.crowd = r.crowd; }
  B.stare = faceTex({ eyes: "wide", mouth: "o" });
  // cloud dome + cloud clumps (world, moved to the active set)
  B.dome = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ color: "#7c8490", side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false })); B.dome.renderOrder = -1; scene.add(B.dome);
  B.clouds = new THREE.Group(); scene.add(B.clouds);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(9 + (i % 4) * 3, 16, 10), new THREE.MeshBasicMaterial({ color: i % 3 ? "#5b6270" : "#4a505c", transparent: true, depthWrite: false, toneMapped: false }));
    m.position.set(-90 + ((i * 37) % 180), 46 + (i % 5) * 4, -80 + ((i * 53) % 150)); m.scale.y = 0.45; B.clouds.add(m); }
  // bottle: one in the mayor's hand, one in Sora's
  const bottle = (cork) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 20), new THREE.MeshStandardMaterial({ color: "#9fb6c8", transparent: true, opacity: 0.55, roughness: 0.1 }), 0, 0, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 16), sm("#2a2d36"), 0, -0.1, 0)); g.add(mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.4, 16), new THREE.MeshStandardMaterial({ color: "#9fb6c8", transparent: true, opacity: 0.55 }), 0, 0.75, 0));
    const c = mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.3, 14), sm("#a0703f"), 0, 1.05, 0); g.add(c); g.userData.cork = c; return g; };
  B.botM = bottle(); mayor.arms[1].add(B.botM); B.botM.position.set(0, -2.05, 0.45);
  B.botS = bottle(); sora.arms[1].add(B.botS); B.botS.position.set(0, -2.05, 0.45);
  // black cloud puffs coming out of the bottle (world)
  B.puffs = new THREE.Group(); scene.add(B.puffs); for (let i = 0; i < 14; i++) B.puffs.add(new THREE.Mesh(new THREE.SphereGeometry(0.5 + (i % 3) * 0.25, 12, 8), new THREE.MeshStandardMaterial({ color: "#22252c", roughness: 1, transparent: true })));
  { const t = cvTex(256, 640, (g, w, h) => { g.fillStyle = "#000"; const hx = w / 2; g.beginPath(); g.arc(hx, 70, 58, 0, 7); g.fill(); rr(g, hx - 70, 122, 140, 230, 20); g.fill(); for (const sx of [-1, 1]) { rr(g, hx + sx * 86 - 22, 130, 44, 200, 18); g.fill(); } rr(g, hx - 66, 340, 58, 290, 18); g.fill(); rr(g, hx + 8, 340, 58, 290, 18); g.fill(); });
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: "#000" })); m.material.color.set("#ffffff"); m.material.opacity = 0.82; scene.add(m); FS.push(m); } }
  // giant shadow
  B.silA = silTex(false); B.silB = silTex(true);
  B.sil = new THREE.Group(); scene.add(B.sil);
  B.silM = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 16), new THREE.MeshBasicMaterial({ map: B.silA, color: "#000", transparent: true, opacity: 0.96, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  B.silM.material.color.set("#ffffff"); B.silM.rotation.x = -Math.PI / 2; B.silM.position.set(0, 0.04, -8); B.sil.add(B.silM);
  // "3年" calendar on the street
  B.cal = new THREE.Group(); SETS.street.add(B.cal); B.cal.position.set(13.0, 0.3, -1.2);
  B.cal.add(mesh(new THREE.BoxGeometry(0.2, 4.4, 0.2), sm("#555"), 0, 2.2, 0));
  { const t = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; rr(g, 0, 0, w, h, 20); g.fill(); g.fillStyle = "#c62828"; g.fillRect(0, 0, w, 60); g.fillStyle = "#fff"; g.font = `900 40px ${JF}`; g.textAlign = "center"; g.fillText("太陽なし", w / 2, 45); g.fillStyle = "#111"; g.font = `900 120px ${JF}`; g.fillText("3年", w / 2, 190); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(0, 4.6, 0.12); B.cal.add(m); B.cal.add(mesh(new THREE.BoxGeometry(2.5, 2.5, 0.12), sm("#888"), 0, 4.6, 0)); }
}
// silhouette laid from the mayor's feet away from the sun
function giant(x, z, grow, open) { B.sil.visible = true; B.sil.position.set(X.plaza + x, 0, z); const d = V(-SUN.x, 0, -SUN.z).normalize(); B.sil.rotation.y = Math.atan2(-d.x, -d.z); B.sil.scale.setScalar(Math.max(0.05, grow)); B.silM.material.map = open ? B.silB : B.silA; }
const silHead = (x, z, s = 1) => { const d = V(-SUN.x, 0, -SUN.z).normalize(); return V(X.plaza + x, 0, z).addScaledVector(d, 14.4 * s); };
const crowdOn = (on) => B.crowd.forEach((d) => (d.visible = on));
const crowdFace = (x, z) => B.crowd.forEach((d) => { d.rotation.y = Math.atan2(X.plaza + x - (d.position.x + X.plaza), z - d.position.z); });
const crowdReset = () => B.crowd.forEach((d, n) => { d.rotation.y = Math.PI + Math.sin(n * 1.7) * 0.25; });

// ---------------- shots ----------------
const k = At, c0 = (t) => t - 0.08;
const FF = (ch, o) => F(ch, { k: 1.9, ...o });
const SPOT = [-23.2, 22.0]; // the mayor's hiding spot (alley between two shops, plaza left side)

// hook — shadows say what people really feel
S(0, "street", "day", 46, C("street", [11.4, 8.0, 19.0], [11.8, 1.2, 2.2], [11, 7.6, 17.6], [11.8, 1.2, 2.2]), (lt) => {
  sunAt("street", 10, 2); put(salary, "street", 8.8, 0.3, 1.4, 0.3); idle(salary, lt); salary.face({ eyes: "happy", mouth: "grin" });
  put(sora, "street", 12.6 + lt * 0.6, 0.3, 2.6, Math.PI / 2, K); walk(sora, lt, 0.7); sora.face({ eyes: "happy", mouth: "smile" });
  shadowOf(sora, 0.3); return [say(salary, "元気です！", 0.1, 44), sb(salary, "…つかれた", 0.3, 0.45, 44)];
});
S(c0(k("hook", "本当")), "street", "day", 40, (u) => { const p = shadowHead(salary, 0.3); return { pos: p.clone().add(V(-0.6 + u * 0.3, 7.4, 8.0)), look: p.clone().add(V(-2.4, 0, -0.4)) }; }, (lt) => {
  sunAt("street", 10, 2); put(salary, "street", 8.8, 0.3, 1.4, 0.3); idle(salary, lt); salary.face({ eyes: "happy", mouth: "grin" });
  return [sb(salary, "帰って寝たい…", 0.3, 0.1, 50)];
});
// ex1 — "nice clothes" / shadow: "lame!"
S(c0(Ls("ex1")), "street", "day", 40, C("street", [9.7, 4.2, 11.0], [9.7, 3.6, 1.6], [9.7, 4.0, 10.0], [9.7, 3.6, 1.6]), (lt) => {
  sunAt("street", 10, 2); put(ladyA, "street", 8, 0.3, 1.6, Math.PI / 2 - 0.2); put(ladyB, "street", 11.4, 0.3, 1.6, -Math.PI / 2 + 0.2);
  idle(ladyA, lt); idle(ladyB, lt); talk(ladyA, lt, { eyes: "happy", mouth: "smile" }); ladyB.face({ eyes: "happy", mouth: "grin" });
  return [say(ladyA, "すてきな服ね", 0.1, 46)];
});
S(c0(k("ex1", "影")), "street", "day", 46, C("street", [9.6, 8.8, 17.0], [11, 1.0, 2.2], [9.4, 8.4, 16.0], [11, 1.0, 2.2]), (lt) => {
  sunAt("street", 10, 2); put(ladyA, "street", 8, 0.3, 1.6, Math.PI / 2 - 0.2); put(ladyB, "street", 11.4, 0.3, 1.6, -Math.PI / 2 + 0.2);
  idle(ladyA, lt); idle(ladyB, lt); ladyA.face({ eyes: "happy", mouth: "smile" }); ladyB.face({ eyes: "happy", mouth: "grin" });
  shadowOf(ladyB, 0.3); return [say(ladyA, "すてきな服ね", 0.0, 38), sb(ladyA, "ダサッ", 0.3, 0.3, 60)];
});
S(c0(k("ex1", "言う", 2)), "street", "day", 40, FF(ladyB, { d: 3.8, d1: 3.4, yaw: 0.3, dy: 0.3, ly: -1.0 }), (lt) => {
  sunAt("street", 10, 2); put(ladyB, "street", 11.4, 0.3, 1.6, -0.3); idle(ladyB, lt); ladyB.face({ eyes: "happy", mouth: "laugh" }); ladyB.arms[1].rotation.set(-2.5, 0, 0.3);
  return [say(ladyB, "ありがとう♪", 0.1, 44)];
});
// ex2 — teacher: "looking forward to the test" / shadow on the board: "I want to go home"
const clsT = (lt, face) => { put(teacher, "class", -4.6, 0, -9.8, 0.25); idle(teacher, lt); teacher.face(face);
  sitOn(kidA, REF.studentChairs[0], Math.PI, K); sitOn(kidB, REF.studentChairs[1], Math.PI, K); kidA.face({ eyes: "sad", mouth: "frown" }); kidB.face({ eyes: "squint", mouth: "flat" }); };
S(c0(Ls("ex2")), "class", "day", 40, FF(teacher, { d: 4.2, d1: 3.8, yaw: -0.35, dy: 0.2, ly: -1.0 }), (lt) => {
  sunAt("class", -3.6, -9.4, V(0.4, 0.8, 1)); clsT(lt, { eyes: "happy", mouth: "grin" }); talk(teacher, lt, { eyes: "happy", mouth: "grin" }, "open"); teacher.arms[1].rotation.set(-2.4, 0, 0.2);
  return [say(teacher, "テスト、楽しみですね！", 0.1, 42)];
});
S(c0(k("ex2", "先生")), "class", "day", 46, C("class", [5.2, 6.0, 4.0], [-3.0, 3.0, -9.0], [4.6, 5.8, 3.2], [-3.0, 3.0, -9.0]), (lt) => {
  sunAt("class", -3.6, -9.4, V(0.4, 0.8, 1)); clsT(lt, { eyes: "happy", mouth: "grin" });
});
S(c0(k("ex2", "影")), "class", "day", 40, (u) => { const p = shadowHead(teacher, 0, -11.85); return { pos: p.clone().add(V(-1.6 + u * 0.4, -0.4, 10.6)), look: p.clone().add(V(1.0, -1.6, 0)) }; }, (lt) => {
  sunAt("class", -3.6, -9.4, V(0.4, 0.8, 1)); clsT(lt, { eyes: "happy", mouth: "grin" });
  return [sb(teacher, "早く帰りたい", 0, 0.2, 52, -11.85, 1.2)];
});
// me — Sora's shadow always says "I love everyone"
S(c0(Ls("me")), "street", "day", 42, FF(sora, { d: 4.4, d1: 3.8, yaw: 0.5, dy: 0.5, ly: -1.2 }), (lt) => {
  sunAt("street", 10, 2); put(sora, "street", 10.4, 0.3, 2.0, 0.4, K); idle(sora, lt); sora.face({ eyes: "happy", mouth: "grin" }); sora.arms[1].rotation.set(-2.7, 0, 0.3);
  put(granny, "street", 14.6, 0.3, 1.0, -0.8); idle(granny, lt); granny.face({ eyes: "happy", mouth: "smile" });
  return [say(sora, "おはよう！", 0.1, 44)];
});
S(c0(k("me", "いつも")), "street", "day", 44, C("street", [11.8, 7.4, 15.0], [12.2, 0.9, 2.4], [11.6, 7.0, 14.0], [12.2, 0.9, 2.4]), (lt) => {
  sunAt("street", 10, 2); put(sora, "street", 10.4, 0.3, 2.0, 0.4, K); idle(sora, lt); sora.face({ eyes: "happy", mouth: "grin" }); sora.arms[1].rotation.set(-2.7, 0, 0.3);
  return [sb(sora, "みんな大好き！", 0.3, 0.15, 52)];
});
// mayor — but the mayor had no shadow (on the stage, the crowd's shadows are everywhere)
const onStage = (lt, face = { eyes: "happy", mouth: "smile" }) => { put(mayor, "plaza", 0, REF.stageY, -10.0, 0); idle(mayor, lt); mayor.face(face); put(salary, "plaza", 3.0, REF.stageY, -10.0, -0.2); idle(salary, lt); salary.face({ eyes: "open", mouth: "smile" }); };
S(c0(Ls("mayor")), "plaza", "day", 44, C("plaza", [7.0, 10.6, 2.0], [1.8, 1.0, -8.0], [6.4, 10.0, 1.2], [1.8, 1.0, -8.0]), (lt) => {
  sunAt("plaza", 0, -6); crowdOn(true); crowdReset(); onStage(lt); talk(mayor, lt, { eyes: "happy", mouth: "smile" }); mayor.arms[1].rotation.set(-2.3, 0, 0.3); weather("plaza", 0); DIR = V(0.15, 0, 1).normalize(); shadowOf(salary, REF.stageY, null, 0.5);
  return [{ pos: V(X.plaza + 0.2, 1.6, -7.8), text: "影がない！？", at: 0.35, size: 44, bg: "#ffd23f", fg: "#111" }];
});
// cloud — whenever he goes out, the sky clouds over
S(c0(Ls("cloud")), "plaza", "day", 50, C("plaza", [2.4, 1.6, 2.0], [0, 7.0, -14.0], [2.0, 1.6, 1.4], [0, 8.0, -14.0]), (lt, d) => {
  sunAt("plaza", 0, -6); crowdOn(true); crowdReset(); const w = eio(seg(lt / d, 0.05, 0.8));
  put(mayor, "plaza", 0, REF.stageY, -12.6 + lt * 0.9, 0); walk(mayor, lt, 0.7); mayor.face({ eyes: "happy", mouth: "smirk" }); weather("plaza", w);
});
S(c0(k("cloud", "空")), "plaza", "day", 60, C("plaza", [0, 2.0, 18.0], [0, 30, -30], [0, 2.0, 18.0], [0, 34, -30]), (lt) => {
  sunAt("plaza", 0, -6); crowdOn(true); crowdReset(); onStage(lt); weather("plaza", 1); crowdPose(B.crowd, lt, 0);
});
// sun — no sun for three years
S(c0(Ls("sun")), "street", "day", 44, C("street", [16.4, 4.6, 14.0], [13, 3.6, 0.4], [15.8, 4.4, 13.0], [13, 3.6, 0.4]), (lt) => {
  sunAt("street", 10, 2); weather("street", 1); B.cal.visible = true;
  put(granny, "street", 10.2, 0.3, 1.6, 0.4); idle(granny, lt); granny.face({ eyes: "sad", mouth: "frown", brows: "sad" });
  put(kidA, "street", 15.6, 0.3, 2.0, -0.5, K); idle(kidA, lt); kidA.face({ eyes: "sad", mouth: "o", look: [0, 0.6] }); kidA.neck.rotation.x = -0.5;
});
S(c0(k("sun", "太陽")), "street", "day", 40, FF(kidA, { d: 4.6, d1: 4.2, yaw: -0.3, dy: 0.3, ly: 0.5 }), (lt) => {
  sunAt("street", 10, 2); weather("street", 1); B.cal.visible = true;
  put(kidA, "street", 15.6, 0.3, 2.0, -0.3, K); idle(kidA, lt); kidA.face({ eyes: "sad", mouth: "o", look: [0, 0.6] }); kidA.neck.rotation.x = -0.4;
  return [say(kidA, "太陽ってなに？", 0.3, 46)];
});
// see — one day Sora saw the mayor releasing black clouds from a bottle
const spot = (lt, open = 1) => { put(mayor, "plaza", SPOT[0], 0, SPOT[1], 1.9); idle(mayor, lt); mayor.face({ eyes: "squint", mouth: "smirk" }); mayor.arms[1].rotation.set(-1.4, 0, 0.1); B.botM.rotation.x = 1.4; B.botM.visible = true; B.botM.userData.cork.visible = !open; };
const puffs = (lt) => { const bp = new THREE.Vector3(); B.botM.updateMatrixWorld(true); B.botM.getWorldPosition(bp); B.puffs.visible = true;
  B.puffs.children.forEach((m, i) => { const f = (lt * 0.5 + i / 14) % 1; m.position.copy(bp).add(V(Math.sin(i * 2.3) * f * 1.6, 1.0 + f * 6, Math.cos(i * 1.7) * f * 1.2)); m.scale.setScalar(0.4 + f * 1.4); m.material.opacity = 1 - f * 0.6; }); };
const peek = (lt, x = -20.4, z = 19.4) => { put(sora, "plaza", x, 0, z, -0.5, K); idle(sora, lt); sora.face({ eyes: "wide", mouth: "o" }); };
S(c0(Ls("see")), "plaza", "day", 40, FF(sora, { d: 4.0, d1: 3.5, yaw: 0.9, dy: 0.3, ly: -1.0 }), (lt) => {
  sunAt("plaza", -20, 21); crowdOn(false); weather("plaza", 1); peek(lt); spot(lt); puffs(lt);
});
S(c0(k("see", "町長")), "plaza", "day", 40, OTS(sora, mayor, { back: 4.6, side: 2.6, up: 1.6, ly: -1.2 }), (lt) => {
  sunAt("plaza", -20, 21); crowdOn(false); weather("plaza", 1); peek(lt); spot(lt); puffs(lt);
});
S(c0(k("see", "黒い雲")), "plaza", "day", 44, (u) => { const p = new THREE.Vector3(); B.botM.updateMatrixWorld(true); B.botM.getWorldPosition(p); return { pos: p.clone().add(V(6.4, 1.6 + u * 0.6, 5.4)), look: p.clone().add(V(0, 2.2 + u * 0.6, 0)) }; }, (lt) => {
  sunAt("plaza", -20, 21); crowdOn(false); weather("plaza", 1); spot(lt); puffs(lt);
  return [{ pos: V(X.plaza + SPOT[0], 6.6, SPOT[1]), text: "モクモク…", at: 0.2, size: 40, ...SHD }];
});
// grab — Sora snatches the bottle and shuts the lid
S(c0(Ls("grab")), "plaza", "day", 46, C("plaza", [-14, 5.0, 29.4], [-22, 2.4, 21], [-14.6, 4.8, 28.6], [-22, 2.4, 21]), (lt) => {
  sunAt("plaza", -20, 21); crowdOn(false); weather("plaza", 1); const r = eio(seg(lt, 0.0, 0.9));
  put(sora, "plaza", lerp(-20.4, -21.6, r), 0, lerp(19.4, 21.2, r), lerp(-0.5, -1.2, r), K); if (r < 1) walk(sora, lt, 1.6); else idle(sora, lt); sora.face({ eyes: "squint", mouth: "open", brows: "angry" }); sora.arms[1].rotation.set(-1.6 * r, 0, 0);
  put(mayor, "plaza", SPOT[0], 0, SPOT[1], 1.9); idle(mayor, lt); mayor.arms[1].rotation.set(-1.4, 0, 0.1); B.botM.rotation.x = 1.4; B.botS.rotation.x = 1.6 * r;
  const got = lt > 0.9; B.botM.visible = !got; B.botS.visible = got; B.botS.userData.cork.visible = false; mayor.face(got ? { eyes: "wide", mouth: "o" } : { eyes: "squint", mouth: "smirk" }); if (!got) puffs(lt);
  return [say(sora, "えいっ！", 0.85, 46)];
});
S(c0(k("grab", "ふた")), "plaza", "day", 36, (u) => { const p = new THREE.Vector3(); B.botS.updateMatrixWorld(true); B.botS.getWorldPosition(p); return { pos: p.clone().add(V(2.4, 1.2, 2.0 - u * 0.3)), look: p.clone().add(V(0, 0.4, 0)) }; }, (lt) => {
  sunAt("plaza", -20, 21); crowdOn(false); weather("plaza", 1);
  put(sora, "plaza", -21.6, 0, 21.2, -1.2, K); idle(sora, lt); sora.face({ eyes: "squint", mouth: "grin" }); sora.arms[1].rotation.set(-1.6, 0, 0); sora.arms[0].rotation.set(-1.9, 0, -0.5);
  B.botS.visible = true; B.botS.rotation.x = 1.6; const c = B.botS.userData.cork; c.visible = true; const r = eio(seg(lt, 0.1, 0.5)); c.position.y = lerp(2.0, 1.05, r);
  return [{ pos: V(X.plaza - 21.6, 3.2, 21.2), text: "キュッ！", at: 0.5, size: 44 }];
});
// sunout — the sun, for the first time in three years
const mayorOut = (lt, face) => { put(mayor, "plaza", -19, 0, 22, 0.9); idle(mayor, lt); mayor.face(face); put(sora, "plaza", -20.8, 0, 24.4, 0.6, K); idle(sora, lt); sora.face({ eyes: "happy", mouth: "grin" }); B.botS.visible = true; B.botS.userData.cork.visible = true; sora.arms[1].rotation.set(-1.2, 0, 0); B.botS.rotation.x = 1.2; };
S(c0(Ls("sunout")), "plaza", "day", 54, C("plaza", [-9.0, 2.2, 33.0], [-19.0, 8.0, 18.0], [-9.4, 2.2, 32.4], [-19.0, 11.0, 18.0]), (lt, d) => {
  sunAt("plaza", -19, 14, V(0.1, 0.9, 1)); crowdOn(true); crowdReset(); crowdPose(B.crowd, lt, 1); weather("plaza", 1 - eio(clamp(lt / d * 1.6, 0, 1)));
  mayorOut(lt, { eyes: "wide", mouth: "o" });
  return [{ pos: V(X.plaza - 17.4, 5.2, 24.6), text: "太陽だ！", at: 0.3, size: 48, bg: "#ffd23f", fg: "#111" }];
});
// shadow — a huge shadow appears at the mayor's feet
S(c0(Ls("shadow")), "plaza", "day", 50, C("plaza", [-16.5, 10.0, 30.5], [-19, 0.0, 14.0], [-16.5, 11.0, 30.8], [-19, 0.0, 13.0]), (lt, d) => {
  sunAt("plaza", -19, 14, V(0.1, 0.9, 1)); crowdOn(true); crowdReset(); mayorOut(lt, { eyes: "wide", mouth: "o" }); giant(-19.0, 22.0, eio(seg(lt / d, 0.1, 0.8)), false);
});
S(c0(k("shadow", "大きな")), "plaza", "day", 44, C("plaza", [-13.6, 4.4, 30.0], [-19.5, 2.0, 17.0], [-14.0, 4.4, 29.4], [-19.5, 2.0, 17.0]), (lt) => {
  sunAt("plaza", -19, 14, V(0.1, 0.9, 1)); crowdOn(true); crowdReset(); mayorOut(lt, { eyes: "wide", mouth: "open", brows: "sad" }); mayor.arms[0].rotation.set(-0.4, 0, -0.8); mayor.arms[1].rotation.set(-0.4, 0, 0.8); giant(-19.0, 22.0, 1, false);
});
// shout — the shadow shouts
S(c0(Ls("shout")), "plaza", "day", 50, C("plaza", [-17.0, 12.0, 29.6], [-19, 0.0, 10.0], [-17.2, 11.4, 29.0], [-19, 0.0, 10.0]), (lt) => {
  sunAt("plaza", -19, 14, V(0.1, 0.9, 1)); crowdOn(true); crowdReset(); mayorOut(lt, { eyes: "wide", mouth: "open", brows: "sad" }); giant(-19.0, 22.0, 1, Math.sin(lt * 16) > 0);
  return [{ pos: silHead(-19.0, 22.0).add(V(0, 1.4, 0)), text: "町のお金は――", at: 0.4, size: 52, ...SHD }];
});
S(c0(k("shout", "ぜんぶ")), "plaza", "day", 44, C("plaza", [-14.6, 8.0, 19.0], [-19, 0.0, 8.0], [-14.8, 7.4, 18.4], [-19, 0.0, 8.0]), (lt) => {
  sunAt("plaza", -19, 14, V(0.1, 0.9, 1)); crowdOn(true); crowdReset(); mayorOut(lt, { eyes: "wide", mouth: "open", brows: "sad" }); giant(-19.0, 22.0, 1, Math.sin(lt * 16) > 0);
  return [{ pos: silHead(-19.0, 22.0).add(V(0, 1.4, 0)), text: "ぜんぶわしの金庫だ！", at: 0.05, size: 60, ...SHD }];
});
// all — the whole town stares at the mayor
S(c0(Ls("all")), "plaza", "day", 46, (u) => { const h = headC(mayor); return { pos: h.clone().add(V(1.6 - u * 0.4, 2.6, 5.8)), look: V(X.plaza - 2, 3.4, 8) }; }, (lt) => {
  sunAt("plaza", -19, 14, V(0.1, 0.9, 1)); crowdOn(true); crowdFace(-19, 22); mayorOut(lt, { eyes: "wide", mouth: "wobble", brows: "sad" }); giant(-19.0, 22.0, 1, false);
  for (const d of B.crowd) d.userData.face.material.map = B.stare;
  return [{ pos: V(X.plaza - 2, 7.2, 8), text: "じーっ", at: 0.2, size: 50 }];
});
// end — now the mayor only goes out at night (slow pull back)
S(c0(Ls("end")), "street", "night", 46, C("street", [8, 3.6, 10.4], [7.4, 2.6, 2.0], [16, 8.0, 26.0], [8.4, 2.2, 1.6]), (lt) => {
  put(mayor, "street", 6 + lt * 0.55, 0.3, 2.2, Math.PI / 2 - 0.2); walk(mayor, lt, 0.6); mayor.face({ eyes: "squint", mouth: "frown", brows: "sad", look: [0.5, 0] }); hemi.intensity = 0.4; key.intensity = 0.25; scene.environmentIntensity = 0.1;
});

// ---------------- start ----------------
start(CH, {}, {
  build,
  before: () => { B.botM.rotation.x = 0; B.botS.rotation.x = 0; fsN = 0; DIR = V(1, 0, 0.12).normalize(); for (const m of FS) m.visible = false; B.sil.visible = false; B.botM.visible = false; B.botS.visible = false; B.puffs.visible = false; B.cal.visible = false; B.dome.visible = false; B.clouds.visible = false; REF.car.visible = false;
    if (B.crowd) for (const d of B.crowd) d.userData.face.material.map = d.userData.face0 || (d.userData.face0 = d.userData.face.material.map); },
});
