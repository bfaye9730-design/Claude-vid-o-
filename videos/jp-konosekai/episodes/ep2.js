// EPISODE 2 「残りの言葉」 — in this world, the number of words you can say in your life is shown on your wrist.
// Sakura was born with 0. Grandma gave her all her words and has been at 0 for ten years. Last line: 「だいすき」.
import { THREE, V, clamp, lerp, seg, eio, eout, makeChar, sign, glowSprite, rbm, sm, mesh, JF, rr, model, cvTex,
  SETS, REF, X, Ls, Le, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start } from "./lib.js";

// ---------------- characters ----------------
const tee = (txt, col = "#fff") => (g, w, h) => { g.fillStyle = col; g.font = `bold 64px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const sailor = (g, w, h) => { g.fillStyle = "#1f2d5a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, 120); g.lineTo(w, 0); g.lineTo(w, 30); g.lineTo(w / 2, 150); g.lineTo(0, 30); g.fill(); g.fillStyle = "#e53950"; g.beginPath(); g.moveTo(w / 2 - 30, 120); g.lineTo(w / 2 + 30, 120); g.lineTo(w / 2, 170); g.fill(); };
const sakura = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#1e1a18", bow: "#ff8fb0", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#1f2d5a", shoes: "#2b2b2b", seed: 31, shirt: sailor });
const sakuraPJ = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#1e1a18", bow: "#ff8fb0", lashes: true, shirtColor: "#ffd6e6", sleeves: "long", pants: "#ffd6e6", shoes: "#ffd6e6", seed: 31,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(30 + (i * 67) % (w - 40), 30 + ((i * 41) % (h - 40)), 10, 0, 7); g.fill(); } } });
const kimono = (g, w, h) => { g.fillStyle = "#6d7f9a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9e2d0"; g.beginPath(); g.moveTo(w / 2 - 60, 0); g.lineTo(w / 2 + 10, 150); g.lineTo(w / 2 + 30, 150); g.lineTo(w / 2 - 30, 0); g.fill(); g.fillStyle = "#4b5a72"; g.fillRect(0, 170, w, 40); g.fillStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < 6; i++) g.fillRect(i * 46, 0, 6, h); };
const grandma = makeChar({ skin: "#efc9a6", hair: "bun", hairColor: "#b9b6b2", glasses: true, shirtColor: "#6d7f9a", sleeves: "long", pants: "#4b5a72", shoes: "#5a4b40", seed: 41, shirt: kimono });
const grandmaB = makeChar({ skin: "#efc9a6", hair: "bun", hairColor: "#6a6560", glasses: true, shirtColor: "#8a6fb0", sleeves: "long", pants: "#4b4060", shoes: "#5a4b40", seed: 41,
  shirt: (g, w, h) => { g.fillStyle = "#8a6fb0"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(30 + (i * 71) % (w - 40), 40 + ((i * 53) % (h - 60)), 8, 0, 7); g.fill(); } } });
const suit = (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 8, 10, 16, 110); };
const teacher = makeChar({ skin: "#e8bb94", hair: "short", hairColor: "#2b2523", glasses: true, shirtColor: "#4a5568", pants: "#3a3f4a", shoes: "#1c1c1c", seed: 51, shirt: suit });
const youtuber = makeChar({ skin: "#f3cfae", hair: "spiky", hairColor: "#ff4fa0", shirtColor: "#ffd23f", pants: "#2c2c35", shoes: "#fff", seed: 61, shirt: (g, w, h) => { g.fillStyle = "#e53935"; g.beginPath(); rr(g, w / 2 - 60, 60, 120, 84, 22); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 16, 80); g.lineTo(w / 2 + 24, 102); g.lineTo(w / 2 - 16, 124); g.fill(); } });
const kidA = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#3a2416", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#1f2d5a", shoes: "#333", seed: 33, shirt: sailor });
const kidB = makeChar({ skin: "#eabf98", hair: "short", hairColor: "#2a1d16", shirtColor: "#1f2d5a", sleeves: "short", pants: "#1f2d5a", shoes: "#333", seed: 36, shirt: (g, w, h) => { g.fillStyle = "#d9b44a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 40, 7, 0, 7); g.fill(); } } });
const kidC = makeChar({ skin: "#f6d3b5", hair: "bun", hairColor: "#2b211b", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#1f2d5a", shoes: "#333", seed: 38, shirt: sailor });
const CH = [sakura, sakuraPJ, grandma, grandmaB, teacher, youtuber, kidA, kidB, kidC];

// ---------------- wrist counters (the rule, always visible) ----------------
const TEX = new Map();
function cntTex(txt, red) {
  const key = txt + (red ? "r" : ""); if (TEX.has(key)) return TEX.get(key);
  const t = cvTex(256, 128, (g, w, h) => { g.fillStyle = "#0d1524"; g.beginPath(); rr(g, 4, 4, w - 8, h - 8, 26); g.fill(); g.strokeStyle = red ? "#ff4d5e" : "#55e6ff"; g.lineWidth = 7; g.stroke();
    g.fillStyle = red ? "#ff4d5e" : "#7df0ff"; let fs = 84; g.font = `800 ${fs}px ${JF}`; while (g.measureText(txt).width > w - 40) { fs -= 4; g.font = `800 ${fs}px ${JF}`; } g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4); });
  TEX.set(key, t); return t;
}
const fmt = (n) => Math.max(0, Math.round(n)).toLocaleString("en-US");
function counter(ch, arm = 1) {
  const m = new THREE.SpriteMaterial({ map: cntTex("0"), transparent: true, depthWrite: false, toneMapped: false });
  const p = new THREE.Sprite(m); p.scale.set(1.3, 0.65, 1); p.position.set(0, -1.5, 0.95); p.renderOrder = 5; ch.arms[arm].add(p);
  const halo = glowSprite("#55e6ff", 1.4); halo.position.set(0, -1.5, 0.8); halo.material.opacity = 0.3; ch.arms[arm].add(halo);
  const band = rbm(1.12, 0.62, 1.12, sm("#d8c7a0", { roughness: 0.9 }), 0.08); band.position.set(0, -1.45, 0); band.visible = false; ch.arms[arm].add(band);
  ch.cnt = { spr: p, set(n, red) { const t = cntTex(typeof n === "string" ? n : fmt(n), red); m.map = t; halo.material.color.set(red ? "#ff4d5e" : "#55e6ff"); p.visible = true; halo.visible = true; },
    hide(b = true) { band.visible = b; p.visible = !b; halo.visible = !b; }, off() { band.visible = false; p.visible = false; halo.visible = false; } };
  ch.cnt.set(0);
}
for (const c of CH) counter(c);
const NUM = { sakura: 48213, grandma: 0, teacher: 312, kidA: 61530, kidB: 70214, kidC: 58876 };

// ---------------- props ----------------
const P = {};
function hooksBuild() {
  const H = SETS.house, Cl = SETS.class, B = SETS.bed, Hs = SETS.hosp, St = SETS.street;
  // test papers on student desks
  for (const d of REF.desks) { const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), sm("#fff", { map: cvTex(140, 100, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#333"; g.font = `bold 20px ${JF}`; g.fillText("テスト", 8, 24); g.fillStyle = "#bbb"; for (let i = 0; i < 4; i++) g.fillRect(8, 38 + i * 15, 110, 4); }) })); pp.rotation.x = -Math.PI / 2; pp.position.set(d.x, d.top + 0.02, d.z + 0.5); Cl.add(pp); }
  // selfie stick + phone for the youtuber
  { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), sm("#222")); st.position.y = -1.3; g.add(st); const ph = rbm(0.55, 0.95, 0.08, sm("#111", { roughness: 0.2 }), 0.06); ph.position.y = -2.7; g.add(ph); const lt = glowSprite("#ffffff", 0.6); lt.position.set(0, -2.7, 0.1); g.add(lt); g.position.set(0, -2.0, 0.3); g.rotation.x = Math.PI - 0.9; youtuber.arms[1].add(g); }
  // dinner bowls
  for (const [x, z] of [[0, -1.6], [0, 1.6]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.35, 0.45, 20), sm("#f4efe6")); b.position.set(x, REF.tableTop + 0.22, z); H.add(b); const r = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, 7, 0, 1.2), sm("#fbfaf4")); r.position.set(x, REF.tableTop + 0.28, z); H.add(r); }
  // certificate 賞状 (held by sakura)
  P.cert = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.15), sm("#fff", { side: THREE.DoubleSide, map: cvTex(320, 230, (g, w, h) => { g.fillStyle = "#fffdf4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d4af37"; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#222"; g.font = `800 60px ${JF}`; g.textAlign = "center"; g.fillText("賞状", w / 2, 88); g.font = `bold 26px ${JF}`; g.fillText("作文コンクール 金賞", w / 2, 140); g.fillText("サクラ どの", w / 2, 182); g.fillStyle = "#e53935"; g.beginPath(); g.arc(w - 50, h - 46, 20, 0, 7); g.fill(); }) }));
  H.add(P.cert);
  // birthday cake
  P.cake = new THREE.Group(); P.cake.position.set(0, REF.tableTop, 0.2); H.add(P.cake);
  { const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.8, 28), sm("#fff7f0")); c1.position.y = 0.4; P.cake.add(c1); const cr = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.1, 8, 28), sm("#ffd1dc")); cr.rotation.x = Math.PI / 2; cr.position.y = 0.8; P.cake.add(cr);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), sm("#e53935")); s.position.set(Math.cos(a) * 0.6, 0.9, Math.sin(a) * 0.6); P.cake.add(s); }
    for (let i = 0; i < 3; i++) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), sm(["#7ec8e3", "#ffd23f", "#ff8fb0"][i])); cd.position.set(-0.3 + i * 0.3, 1.05, 0); P.cake.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), sm("#ffcf6a", { emissive: "#ffb43a", emissiveIntensity: 3 })); fl.scale.y = 1.6; fl.position.set(-0.3 + i * 0.3, 1.36, 0); P.cake.add(fl); }
    const pl = new THREE.PointLight("#ffb45a", 4, 6, 1.5); pl.position.y = 1.8; P.cake.add(pl); }
  // old box + papers (house, near the bookcase)
  P.box = model(H, "cardboardBoxOpen", { w: 2.4, x: -8.0, z: 9.0, ry: 0.3 });
  const docT = cvTex(360, 480, (g, w, h) => { g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); g.fillStyle = "#2e7d6b"; g.fillRect(0, 0, w, 54); g.fillStyle = "#fff"; g.font = `800 32px ${JF}`; g.textAlign = "center"; g.fillText("さくら病院", w / 2, 38);
    g.fillStyle = "#222"; g.textAlign = "left"; g.font = `800 30px ${JF}`; g.fillText("出生記録", 24, 100); g.font = `bold 24px ${JF}`; g.fillText("名前：サクラ", 24, 146); g.fillText("言葉の数：", 24, 192);
    g.fillStyle = "#e53935"; g.font = `800 64px ${JF}`; g.fillText("0", 150, 206); g.fillStyle = "#222"; g.font = `bold 24px ${JF}`; g.fillText("言葉の移植 同意書", 24, 268); g.fillText("提供者：祖母", 24, 310); g.fillText("移す言葉：すべて", 24, 352);
    g.fillStyle = "#e53935"; g.beginPath(); g.arc(w - 70, h - 70, 40, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `800 34px ${JF}`; g.textAlign = "center"; g.fillText("印", w - 70, h - 58); });
  P.doc = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), sm("#fff", { map: docT, side: THREE.DoubleSide, roughness: 0.9 })); P.doc.rotation.x = -Math.PI / 2; P.doc.rotation.z = 0.25; P.doc.position.set(-5.6, 0.06, 8.8); H.add(P.doc);
  // baby in the hospital bed (flashback)
  P.baby = new THREE.Group(); Hs.add(P.baby);
  { const bl = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.0, 8, 16), sm("#ffd6e6", { roughness: 0.9 })); bl.rotation.x = Math.PI / 2; P.baby.add(bl); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 14), sm("#f6d3b5")); hd.position.set(0, 0.15, -1.0); P.baby.add(hd);
    const e = sm("#222"); for (const s of [-1, 1]) { const ey = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.02), e); ey.position.set(s * 0.16, 0.42, -1.1); ey.rotation.x = -1.2; P.baby.add(ey); }
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.4, 6, 10), sm("#f6d3b5")); arm.rotation.z = Math.PI / 2; arm.position.set(0.55, 0.45, -0.2); P.baby.add(arm);
    P.babyCnt = new THREE.SpriteMaterial({ map: cntTex("0", true), transparent: true, depthWrite: false, toneMapped: false });
    const bc = new THREE.Sprite(P.babyCnt); bc.scale.set(1.0, 0.5, 1); bc.position.set(0.62, 1.0, -0.2); P.baby.add(bc); }
  P.baby.position.set(-3.2, REF.hmattress + 0.45, -3.4); P.baby.rotation.y = Math.PI; P.baby.scale.setScalar(0.6);
  P.setBaby = (n, red) => { P.babyCnt.map = cntTex(typeof n === "string" ? n : fmt(n), red); };
  // word particles (grandma -> baby)
  P.flow = []; for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(i % 3 ? 0.12 : 0.18), new THREE.MeshBasicMaterial({ color: i % 2 ? "#7df0ff" : "#ffffff", toneMapped: false })); s.visible = false; Hs.add(s); P.flow.push(s); }
  // letters floating (texts) for the transfer
  P.chars = []; const kana = "ありがとうおやすみすごいねだいすきおめでとう"; for (let i = 0; i < 10; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cvTex(96, 96, (g, w, h) => { g.fillStyle = "#fff"; g.font = `800 70px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#55e6ff"; g.shadowBlur = 16; g.fillText(kana[i * 2 % kana.length], w / 2, h / 2); }), transparent: true, depthWrite: false })); sp.scale.setScalar(0.55); sp.visible = false; Hs.add(sp); P.chars.push(sp); }
}
const HC = (p0, l0, p1, l1) => (u) => { const h = REF.hmattress; const f = (a) => [a[0], a[1] + h, a[2]]; return C("hosp", f(p0), f(l0), f(p1 || p0), f(l1 || l0))(u); };
const hold = (ch, obj, set, d = 1.1, y = 2.6) => { const r = ch.root; const a = r.rotation.y; obj.position.set(r.position.x - X[set] + Math.sin(a) * d * ch.scale, y * ch.scale, r.position.z + Math.cos(a) * d * ch.scale); obj.rotation.set(0, a, 0); obj.visible = true; ch.arms[0].rotation.set(-1.3, 0, 0.3); ch.arms[1].rotation.set(-1.3, 0, -0.3); };

// ---------------- shots ----------------
const k = At, c0 = (t) => t - 0.08;
const cnts = () => { sakura.cnt.set(NUM.sakura); sakuraPJ.cnt.set(NUM.sakura); teacher.cnt.set(NUM.teacher); kidA.cnt.set(NUM.kidA); kidB.cnt.set(NUM.kidB); kidC.cnt.set(NUM.kidC); grandma.cnt.hide(true); grandmaB.cnt.set(52814); youtuber.cnt.set(999); };
const wrist = (ch, arm = 1, dd = 2.6) => (u) => { const v = new THREE.Vector3(); ch.cnt.spr.getWorldPosition(v); const a = ch.root.rotation.y + 0.35; const n = V(Math.sin(a), 0, Math.cos(a)); return { pos: v.clone().addScaledVector(n, dd - u * 0.4).add(V(0, 0.9, 0)), look: v.clone().add(V(0, -0.2, 0)) }; };
const dinner = () => { sitOn(grandma, REF.chairA, 0); sitOn(sakura, REF.chairB, Math.PI, 0.78); for (const c of [grandma, sakura]) c.arms[0].rotation.x = c.arms[1].rotation.x = -0.95; };

// 1 hook — wrist counter close-up, numbers ticking
S(0, "class", "day", 40, wrist(sakura, 1, 3.6), (lt) => {
  sitOn(sakura, REF.studentChairs[1], Math.PI, 0.78); sakura.arms[0].rotation.x = -0.95; sakura.arms[1].rotation.set(-1.9, 0, -0.35); sakura.face({ eyes: "sparkle", mouth: "o", look: [0.3, 0.3] });
  sakura.cnt.set(NUM.sakura + 3 - Math.min(3, Math.floor(lt * 1.6)));
});
S(c0(k("hook", "手首")), "class", "day", 46, C("class", [0.2, 7.0, -1.6], [-0.6, 3.0, 2.6], [0.0, 6.6, -1.0], [-0.6, 3.0, 2.6]), (lt) => {
  sitOn(sakura, REF.studentChairs[1], Math.PI, 0.78); sakura.arms[0].rotation.x = -0.95; sakura.arms[1].rotation.set(-1.3, 0, 0);
  sakura.face({ eyes: "open", mouth: "smile", look: [0.3, 0.6] });
});
// 2 ex1 — the teacher saves words for the test
S(c0(Ls("ex1")), "class", "day", 44, C("class", [2.6, 6.2, -1.4], [0, 4.6, -9.0], [2.2, 6.0, -2.2], [0, 4.8, -9.0]), (lt) => {
  put(teacher, "class", 0, 0, -9.2, 0); idle(teacher, lt); teacher.arms[1].rotation.set(-2.3, 0, 0.55); teacher.face({ eyes: "squint", mouth: "flat" });
  sitOn(sakura, REF.studentChairs[1], Math.PI, 0.78); sakura.arms[0].rotation.x = sakura.arms[1].rotation.x = -0.95;
  return [{ who: teacher, text: "……", at: 0.5, size: 50 }];
});
S(c0(k("ex1", "節約")), "class", "day", 40, wrist(teacher, 0, 3.4), (lt) => {
  put(teacher, "class", 0, 0, -9.2, 0); teacher.arms[0].rotation.set(-1.3, 0, 0.2); teacher.arms[1].rotation.set(-2.3, 0, 0.55); teacher.face({ eyes: "squint", mouth: "flat" });
  teacher.cnt.set(NUM.teacher);
});
// 3 ex2 — the youtuber runs out of words at twenty
S(c0(Ls("ex2")), "street", "day", 40, C("street", [4.6, 4.4, 10.5], [4.4, 3.6, 2.4], [4.4, 4.2, 9.2], [4.4, 3.6, 2.4]), (lt) => {
  put(youtuber, "street", 4.4, 0.3, 2.4, 0.15); idle(youtuber, lt, 2); youtuber.arms[0].rotation.set(-0.4 + Math.sin(lt * 9) * 0.3, 0, 0.4);
  const n = Math.max(0, 999 - lt * 520); youtuber.cnt.set(n, n < 1); if (n > 0) talk(youtuber, lt, { eyes: "happy", mouth: "grin" }, "open"); else youtuber.face({ eyes: "wide", mouth: "flat", brows: "up" });
  return [{ who: youtuber, text: n > 0 ? "どうも〜！今日はね〜！" : "……！", at: 0, size: 40 }];
});
S(c0(k("ex2", "言葉が")), "street", "day", 36, wrist(youtuber, 0), (lt) => {
  put(youtuber, "street", 4.4, 0.3, 2.4, 0.15); youtuber.arms[0].rotation.set(-1.6, 0, 0.3); youtuber.face({ eyes: "wide", mouth: "o", brows: "up" }); youtuber.cnt.set(0, true);
});
// 4 intro — sakura and grandma, dinner for two
S(c0(Ls("intro")), "house", "night", 44, C("house", [6.2, 7.0, -8.4], [0, 3.0, 1.4], [5.4, 6.6, -7.6], [0, 3.0, 1.4]), (lt) => {
  dinner(); sakura.face({ eyes: "open", mouth: "smile" }); grandma.face({ eyes: "squint", mouth: "flat" });
});
// 5 never — grandma never speaks
S(c0(Ls("never")), "house", "night", 40, F(grandma, { d: 3.4, d1: 3.0, yaw: 0.25, dy: 0.2, ly: -0.3 }), (lt) => {
  dinner(); grandma.face({ eyes: "squint", mouth: "flat", look: [0, 0.4] });
  return [{ who: grandma, text: "……", at: 0.3, size: 48 }];
});
// 6 t1 — おやすみ
S(c0(Ls("t1")), "bed", "night", 44, C("bed", [-2.4, 7.8, 5.0], [-2.4, 3.4, -5.0], [-2.4, 7.4, 4.2], [-2.4, 3.4, -5.0]), (lt) => {
  lie(sakuraPJ, "bed", -4, REF.mattress + 0.45, -2.4, 0.78); sakuraPJ.lying = true; sakuraPJ.cnt.off(); REF.blanket.position.z = -3.4; REF.blanket.scale.z = 0.7; sakuraPJ.face({ eyes: "open", mouth: "smile", look: [0.6, 0] });
  put(grandma, "bed", -0.5, 0, -5.0, -Math.PI / 2 + 0.3); idle(grandma, lt); grandma.face({ eyes: "squint", mouth: "flat" }); grandma.neck.rotation.x = 0.25 * Math.max(0, Math.sin(lt * 3));
  return [{ who: sakuraPJ, text: "おやすみ、おばあちゃん", at: 0.05, size: 38, pos: V(500 - 4, REF.mattress + 2.4, -6.0) }];
});
// 7 t2 — the prize: no すごいね
S(c0(Ls("t2")), "house", "day", 44, C("house", [8.4, 5.2, 0.8], [3.2, 3.2, 6.4], [7.8, 5.0, 1.6], [3.2, 3.2, 6.4]), (lt) => {
  put(sakura, "house", 4.6, 0, 5.4, -0.9, 0.78); idle(sakura, lt); hold(sakura, P.cert, "house", 1.2, 3.0); sakura.face({ eyes: "sparkle", mouth: "grin" });
  put(grandma, "house", 1.6, 0, 7.2, 2.2); idle(grandma, lt); grandma.face({ eyes: "squint", mouth: "flat" }); grandma.neck.rotation.x = 0.3 * Math.max(0, Math.sin(lt * 3));
  return [{ who: sakura, text: "金賞とったよ！", at: 0.05, size: 42 }];
});
S(c0(k("t2", "「")), "house", "day", 40, F(sakura, { d: 3.2, d1: 2.8, yaw: -0.3, dy: 0.2, ly: -0.5 }), (lt) => {
  put(sakura, "house", 4.6, 0, 5.4, -0.9, 0.78); hold(sakura, P.cert, "house", 1.2, 3.0); sakura.arms[0].rotation.x = sakura.arms[1].rotation.x = -0.6;
  sakura.face({ eyes: "sad", mouth: "flat", brows: "sad" });
});
// 8 t3 — birthday: just a nod
S(c0(Ls("t3")), "house", "night", 42, C("house", [4.2, 7.2, -9.4], [0, 3.0, 1.4], [3.6, 6.8, -8.6], [0, 3.0, 1.4]), (lt) => {
  dinner(); P.cake.visible = true; sakura.face({ eyes: "happy", mouth: "grin" }); grandma.face({ eyes: "squint", mouth: "flat" }); grandma.neck.rotation.x = 0.3 * Math.max(0, Math.sin(lt * 3.5));
  return [{ who: sakura, text: "9さいになったよ！", at: 0.05, size: 40 }, { who: grandma, text: "（うなずく）", at: 0.9, size: 36 }];
});
// 9 cry
S(c0(Ls("cry")), "house", "night", 40, F(sakura, { d: 3.0, d1: 2.6, yaw: 0.3, dy: 0.2 }), (lt) => {
  put(sakura, "house", -6.4, 0, 7.4, 2.3, 0.78); sakura.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.8 }); sob(sakura, lt);
  return [{ who: sakura, text: "おばあちゃんは、私のこと好きじゃないんだ", at: 0.1, size: 34 }];
});
S(c0(k("cry", "サクラは泣")), "bed", "night", 40, C("bed", [-1.0, 8.6, -1.0], [-4, 2.9, -5.4], [-1.6, 8.0, -1.8], [-4, 2.9, -5.4]), (lt) => {
  lie(sakuraPJ, "bed", -4, REF.mattress + 0.45, -2.4, 0.78); sakuraPJ.lying = true; sakuraPJ.cnt.off(); REF.blanket.position.z = -3.4; REF.blanket.scale.z = 0.7; sakuraPJ.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 1 });
});
// 10 laugh — friends laugh: "she saves her words"
S(c0(Ls("laugh")), "class", "day", 44, F(kidA, { d: 3.8, d1: 3.4, yaw: 0.55, dy: 0.3, ly: -0.3 }), (lt) => {
  sitOn(sakura, REF.studentChairs[1], Math.PI, 0.78); sakura.arms[0].rotation.x = sakura.arms[1].rotation.x = -0.95; sakura.face({ eyes: "sad", mouth: "flat", brows: "sad" });
  put(kidA, "class", -2.4, 0, 1.8, 1.07, 0.78); put(kidC, "class", 2.4, 0, 1.8, -1.07, 0.78); idle(kidA, lt); idle(kidC, lt); kidA.face({ eyes: "happy", mouth: "grin" }); kidC.face({ eyes: "happy", mouth: "open" });
  kidA.arms[1].rotation.set(-1.2, 0, 0.4); sakura.cnt.off(); kidC.cnt.off();
});
S(c0(k("laugh", "「")), "class", "day", 40, F(kidA, { d: 3.2, d1: 2.8, yaw: 0.3, dy: 0.2 }), (lt) => {
  sitOn(sakura, REF.studentChairs[1], Math.PI, 0.78); put(kidA, "class", -2.4, 0, 1.8, 1.07, 0.78); put(kidC, "class", 2.4, 0, 1.8, -1.07, 0.78);
  talk(kidA, lt, { eyes: "happy", mouth: "grin" }, "open"); kidA.arms[1].rotation.set(-1.2, 0, 0.4); sakura.cnt.off(); kidC.cnt.off();
  return [{ who: kidA, text: "言葉がもったいないんでしょ", at: 0.05, size: 38 }];
});
// 11 box — that night, an old box
S(c0(Ls("box")), "house", "night", 42, C("house", [-3.0, 5.0, 4.6], [-7.4, 1.6, 8.6], [-3.6, 4.7, 5.2], [-7.4, 1.6, 8.6]), (lt) => {
  put(sakuraPJ, "house", -6.6, -1.0, 7.4, -0.72, 0.78); sakuraPJ.legs[0].rotation.x = sakuraPJ.legs[1].rotation.x = -Math.PI / 2; sakuraPJ.arms[0].rotation.set(-1.0, 0, 0.2); sakuraPJ.arms[1].rotation.set(-1.0, 0, -0.2);
  sakuraPJ.face({ eyes: "open", mouth: "o", look: [0, 0.6] });
});
// 12 paper — hospital papers
S(c0(Ls("paper")), "house", "night", 34, C("house", [-5.5, 3.9, 9.9], [-5.6, 0, 8.8], [-5.5, 3.3, 9.6], [-5.6, 0, 8.8]), () => { });
// 13 zero — at birth, the wrist read 0
S(c0(Ls("zero")), "hosp", "morning", 40, HC([-1.4, 2.2, 0.6], [-3.4, 0.7, -3.2], [-1.7, 2.0, 0.2], [-3.4, 0.7, -3.2]), (lt) => {
  P.baby.visible = true; REF.hblanket.visible = false; P.setBaby("0", true);
  return [{ pos: V(650 - 3.2, REF.hmattress + 1.6, -2.6), text: "おぎゃあ！", at: 0.3, size: 38 }];
});
S(c0(k("zero", "手首")), "hosp", "morning", 32, HC([-5.8, 2.0, -1.6], [-3.6, 1.0, -3.3], [-5.5, 1.9, -1.8], [-3.6, 1.0, -3.3]), (lt) => { P.baby.visible = true; REF.hblanket.visible = false; P.setBaby("0", true); });
// 14 gave — all of grandma's words move to sakura
S(c0(Ls("gave")), "hosp", "morning", 44, HC([-7.4, 4.6, -0.6], [-1.0, 1.0, -3.4], [-7.0, 4.4, -0.9], [-1.0, 1.0, -3.4]), (lt, d) => {
  P.baby.visible = true; REF.hblanket.visible = false; put(grandmaB, "hosp", 0.6, 0, -3.6, -Math.PI / 2); grandmaB.root.position.y += 1.1; grandmaB.arms[1].rotation.set(-1.4, 0, 0.3); grandmaB.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  const u = clamp(lt / (d - 0.3), 0, 1); grandmaB.cnt.set(52814 * (1 - u), u > 0.99); P.setBaby(52814 * u);
  const a = new THREE.Vector3(0, -1.45, 0.6); grandmaB.arms[1].localToWorld(a); a.x -= 650; const b = V(-3.57, REF.hmattress + 1.05, -3.28);
  P.flow.forEach((s, i) => { const f = ((lt * 0.9 + i / P.flow.length) % 1); s.visible = u < 0.99; s.position.lerpVectors(a, b, f); s.position.y += Math.sin(f * Math.PI) * 1.2; });
  P.chars.forEach((s, i) => { const f = ((lt * 0.6 + i / P.chars.length) % 1); s.visible = false; s.position.lerpVectors(a, b, f); s.position.y += Math.sin(f * Math.PI) * 1.8 + 0.2; });
});
S(c0(k("gave", "サクラに")), "hosp", "morning", 40, HC([-4.2, 3.4, -1.4], [0.6, 1.2, -3.6], [-3.8, 3.2, -1.6], [0.6, 1.2, -3.6]), (lt, d) => {
  P.baby.visible = true; REF.hblanket.visible = false; put(grandmaB, "hosp", 0.6, 0, -3.6, -Math.PI / 2); grandmaB.root.position.y += 1.1; grandmaB.arms[1].rotation.set(-1.4, 0, 0.3); grandmaB.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  const u = clamp(lt / 1.2, 0, 1); grandmaB.cnt.set(Math.round(1200 * (1 - u)), u >= 1);
});
// 15 gzero — present: grandma's wrist under the band: 0 for ten years
S(c0(Ls("gzero")), "house", "night", 40, F(grandma, { d: 4.6, d1: 4.0, yaw: 0.45, dy: 0.5, ly: -1.3 }), (lt) => {
  put(grandma, "house", 6.6, 0.1, 4.6, Math.PI / 2); grandma.legs[0].rotation.x = grandma.legs[1].rotation.x = -Math.PI / 2; grandma.root.position.y = -0.4; grandma.face({ eyes: "closed", mouth: "flat" }); grandma.neck.rotation.x = 0.35;
  grandma.arms[1].rotation.set(-0.9, 0, 0); grandma.cnt.hide(lt < 0.8); grandma.cnt.set("0", true);
  put(sakuraPJ, "house", 9.6, 0, 6.0, -2.4, 0.78); sakuraPJ.face({ eyes: "wide", mouth: "o", brows: "up" });
});
S(c0(k("gzero", "ゼロ")), "house", "night", 32, wrist(grandma, 1), (lt) => {
  put(grandma, "house", 6.6, 0.1, 4.6, Math.PI / 2); grandma.legs[0].rotation.x = grandma.legs[1].rotation.x = -Math.PI / 2; grandma.root.position.y = -0.4; grandma.arms[1].rotation.set(-0.9, 0, 0); grandma.cnt.hide(false); grandma.cnt.set("0", true);
});
// 16 hosp — grandma holds sakura's hand
const hospPose = (lt) => { lie(grandma, "hosp", -3.2, REF.hmattress + 0.85, -1.0); grandma.lying = true; grandma.arms[0].rotation.set(0, 0, 0.15); grandma.arms[1].rotation.set(0, 0, -0.15); grandma.cnt.hide(false); grandma.cnt.set("0", true); grandma.cnt.spr.scale.set(0.8, 0.4, 1);
  sitOn(sakura, REF.hchair, -Math.PI / 2, 0.78); sakura.arms[0].rotation.set(-1.25, 0, 0.1); sakura.arms[1].rotation.set(-1.25, 0, -0.1); REF.hblanket.position.z = -0.2; };
S(c0(Ls("hosp")), "hosp", "day", 50, HC([0.2, 6.6, 2.2], [-1.4, 0.6, -4.0], [-0.2, 6.2, 1.4], [-1.4, 0.6, -4.0]), (lt) => {
  hospPose(lt); grandma.face({ eyes: "squint", mouth: "smile", look: [0.6, 0] }); sakura.face({ eyes: "sad", mouth: "flat", tears: 0.5 });
});
S(c0(k("hosp", "サクラの手")), "hosp", "day", 40, HC([-5.2, 3.6, -7.0], [0.6, 1.0, -2.0], [-4.8, 3.4, -6.6], [0.6, 1.0, -2.0]), (lt) => {
  hospPose(lt); grandma.face({ eyes: "squint", mouth: "smile" }); sakura.face({ eyes: "sad", mouth: "wobble", tears: 0.8 });
});
// 17 one — sakura's number drops by one
S(c0(Ls("one")), "hosp", "day", 34, (u) => { const v = new THREE.Vector3(); sakura.cnt.spr.getWorldPosition(v); return { pos: v.clone().add(V(2.2 - u * 0.3, 1.5, 1.6 - u * 0.2)), look: v }; }, (lt) => {
  hospPose(lt); sakura.cnt.set(lt > 1.0 ? NUM.sakura - 1 : NUM.sakura);
});
// 18 love — 「だいすき」, slow pull back
S(c0(Ls("love")), "hosp", "day", 42, HC([-1.6, 5.0, -0.4], [-2.4, 0.9, -5.0], [3.6, 7.6, 5.4], [-1.8, 0.6, -3.6]), (lt) => {
  hospPose(lt); sakura.cnt.set(NUM.sakura - 1); talk(sakura, lt * 0.5, { eyes: "happy", mouth: "smile", tears: 0.9 }, "open"); grandma.face({ eyes: "happy", mouth: "smile", tears: 0.7, look: [0.6, 0] });
  return [{ who: sakura, text: "だいすき", at: 0.05, size: 52 }];
});

start(CH, { board: ["12月24日（木）", "テスト中　しずかに"], duty: "サクラ", classPlate: "3年1組", bedName: "サクラ", bedNameColor: "#e0507a", bedWall: "#ffe3ec",
  familyPic: (g, w, h) => { g.fillStyle = "#ffe2b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#6d7f9a"; g.fillRect(70, 80, 50, 110); g.fillStyle = "#ffd6e6"; g.fillRect(150, 120, 36, 70); g.fillStyle = "#efc9a6"; g.beginPath(); g.arc(95, 66, 20, 0, 7); g.arc(168, 104, 14, 0, 7); g.fill(); g.fillStyle = "#b9b6b2"; g.beginPath(); g.arc(95, 46, 12, 0, 7); g.fill(); } },
  { build: hooksBuild,
    before: () => { for (const c of CH) { c.lying = false; c.cnt.spr.scale.set(1.3, 0.65, 1); } cnts(); for (const k of ["cert", "cake", "baby"]) P[k].visible = false; for (const s of P.flow) s.visible = false; for (const s of P.chars) s.visible = false; REF.blanket.position.z = -1.9; REF.blanket.scale.z = 1; REF.hblanket.position.z = -1.6; REF.hblanket.visible = true; },
  });
