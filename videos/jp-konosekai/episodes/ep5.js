// EPISODE 5 「笑顔の電池」 — in this world every smile drains the battery on your chest.
// Sota's battery is always 100%. Papa never smiles. One night Sota sees a cord from papa's chest to his: papa has 1% left, every night since Sota was born.
import { THREE, V, clamp, lerp, seg, eio, makeChar, sign, rbm, sm, mesh, JF, rr, cvTex,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start } from "./lib.js";
import { chestPlate, batteryDraw, baby, cord, cake, ctex } from "./kit.js";

// ---------------- characters ----------------
const tee = (txt, col = "#fff") => (g, w, h) => { g.fillStyle = col; g.font = `bold 64px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const stripes = (c) => (g, w, h) => { g.fillStyle = c; for (let i = 0; i < 7; i++) g.fillRect(0, i * 38, w, 14); };
const sota = makeChar({ skin: "#f3cba5", hair: "spiky", hairColor: "#1b1b20", shirtColor: "#ff8a3d", sleeves: "short", pants: "#2c3446", shoes: "#fff", seed: 51 });
const sotaPJ = makeChar({ skin: "#f3cba5", hair: "spiky", hairColor: "#1b1b20", shirtColor: "#bfe3ff", sleeves: "long", pants: "#bfe3ff", shoes: "#bfe3ff", seed: 51, shirt: stripes("rgba(255,255,255,0.5)") });
const sotaSmall = makeChar({ skin: "#f3cba5", hair: "short", hairColor: "#1b1b20", shirtColor: "#ffe28a", sleeves: "long", pants: "#ffe28a", shoes: "#ffe28a", seed: 52 });
const tie = (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#24324f"; g.beginPath(); g.moveTo(w / 2 - 12, 10); g.lineTo(w / 2 + 12, 10); g.lineTo(w / 2 + 18, 170); g.lineTo(w / 2, 196); g.lineTo(w / 2 - 18, 170); g.fill(); };
const papa = makeChar({ skin: "#e8bb94", hair: "slick", hairColor: "#22201f", glasses: true, shirtColor: "#f4f6f8", pants: "#3a3f4a", shoes: "#1c1c1c", seed: 53, shirt: tie });
const papaPJ = makeChar({ skin: "#e8bb94", hair: "slick", hairColor: "#22201f", glasses: true, shirtColor: "#8a9bb8", sleeves: "long", pants: "#8a9bb8", shoes: "#5a4b40", seed: 53, shirt: stripes("rgba(255,255,255,0.22)") });
const comic = makeChar({ skin: "#eabf98", hair: "curly", hairColor: "#2b211b", shirtColor: "#e53935", sleeves: "long", pants: "#222", shoes: "#111", seed: 54,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(w / 2 - 30, 0, 60, h); g.fillStyle = "#111"; g.beginPath(); g.moveTo(w / 2, 24); g.lineTo(w / 2 - 34, 8); g.lineTo(w / 2 - 34, 40); g.fill(); g.beginPath(); g.moveTo(w / 2, 24); g.lineTo(w / 2 + 34, 8); g.lineTo(w / 2 + 34, 40); g.fill(); } });
const kidA = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#2a1d16", bow: "#ff6fa8", lashes: true, shirtColor: "#ff9ec4", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 55 });
const kidB = makeChar({ skin: "#eabf98", hair: "short", hairColor: "#3a2416", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 56 });
const kidC = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#1e1a18", lashes: true, shirtColor: "#7ec8e3", sleeves: "short", pants: "#3a5a9a", shoes: "#333", seed: 57 });
const CH = [sota, sotaPJ, sotaSmall, papa, papaPJ, comic, kidA, kidB, kidC];

// chest batteries (everyone has one)
const P = {}; for (const [n, c] of Object.entries({ sota, sotaPJ, sotaSmall, papa, papaPJ, comic, kidA, kidB, kidC })) P[n] = chestPlate(c, 1.15, 0.6, 0.4);
const bat = (pl, pct, o = {}) => { pct = Math.round(clamp(pct, 0, 100)); pl.set(`bat${pct}${o.bolt ? "b" : ""}${o.label || ""}`, 240, 125, batteryDraw(pct, o)); };
// papa keeps his battery taped over during the day
const tapeDraw = (g, w, h) => { batteryDraw(0, { label: "" })(g, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.25); g.fillStyle = "#d9c7a0"; g.fillRect(-w * 0.62, -h * 0.2, w * 1.24, h * 0.4); g.fillStyle = "rgba(0,0,0,0.12)"; for (let i = -6; i < 7; i++) g.fillRect(i * 22, -h * 0.2, 3, h * 0.4); g.restore(); };
const taped = () => P.papa.set("tape", 240, 125, tapeDraw);
const setAll = () => { bat(P.sota, 100); bat(P.sotaPJ, 100); bat(P.sotaSmall, 100); taped(); bat(P.papaPJ, 1); bat(P.comic, 3); bat(P.kidA, 76); bat(P.kidB, 64); bat(P.kidC, 58); };

// ---------------- props ----------------
const B = {};
function build() {
  const H = SETS.house, St = SETS.street, Bd = SETS.bed, Hs = SETS.hosp;
  // birthday cake on the dining table
  B.cake = cake("ソウタ 9さい"); B.cake.position.set(0, REF.tableTop, 0.4); H.add(B.cake);
  // breakfast plates
  for (const z of [-1.6, 1.6]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.08, 24), sm("#fff")); pl.position.set(0.6, REF.tableTop + 0.05, z); H.add(pl); const egg = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 20), sm("#fff8e8")); egg.position.set(0.6, REF.tableTop + 0.12, z); H.add(egg); const yk = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), sm("#ffb300")); yk.scale.y = 0.5; yk.position.set(0.6, REF.tableTop + 0.16, z); H.add(yk); }
  B.plates = true;
  // sports day: finish tape + banner + cones
  const pm = sm("#e8e8e8", { metalness: 0.3 });
  for (const z of [0.6, 4.4]) St.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 10), pm, 12.6, 1.9, z));
  B.tape = rbm(0.06, 0.12, 3.8, sm("#ff3b4a"), 0.02); B.tape.position.set(12.6, 2.9, 2.5); St.add(B.tape);
  for (const x of [6.0, 17.8]) St.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 6.4, 10), pm, x, 3.5, -0.3));
  sign(St, 11.9, 6.2, -0.28, 0, 11.6, 1.6, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53935"; g.fillRect(0, 0, w, 16); g.fillRect(0, h - 16, w, 16); g.fillStyle = "#1e3a8a"; g.font = `900 ${h * 0.52}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ひかり小学校 運動会", w / 2, h / 2 + 4); });
  for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 16), sm("#ff8a3d")); cn.position.set(3 + i * 3, 0.75, 4.6); St.add(cn); }
  B.flag = new THREE.Group(); { const st = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8), sm("#ccc"), 0, 0.8, 0); B.flag.add(st); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), sm("#fff", { side: THREE.DoubleSide, map: cvTex(160, 112, (g, w, h) => { g.fillStyle = "#ffd23f"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0392b"; g.font = `900 64px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1位", w / 2, h / 2 + 4); }) })); fl.position.set(0.5, 1.3, 0); B.flag.add(fl); }
  St.add(B.flag);
  // comedian mic
  B.mic = new THREE.Group(); B.mic.add(mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.6, 10), sm("#222"), 0, 0, 0)); B.mic.add(mesh(new THREE.SphereGeometry(0.14, 12, 10), sm("#9aa0a6", { metalness: 0.6, roughness: 0.3 }), 0, 0.36, 0)); comic.arms[1].add(B.mic); B.mic.position.set(0, -2.0, 0.35); B.mic.rotation.x = 1.3;
  // street charging cable (comedian -> vending machine) and the night cord (papa -> sota)
  B.cS = cord(St, "#ffd23f", 0.06);
  B.cB = cord(Bd, "#3ee06a", 0.07);
  B.cH = cord(Hs, "#3ee06a", 0.06);
  // stool next to sota's bed
  B.stool = rbm(1.4, 2.3, 1.4, sm("#c9a47a"), 0.1); B.stool.position.set(-0.1, 1.15, -4.6); Bd.add(B.stool);
  // hospital newborn + its tiny battery
  B.baby = baby("#cfe8ff"); B.baby.scale.setScalar(0.6); Hs.add(B.baby);
  B.bBat = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.39), new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff", emissiveIntensity: 0.35 })); B.bBat.rotation.set(-Math.PI / 2, 0, 0); B.baby.add(B.bBat); B.bBat.position.set(0, 0.62, -0.15); B.bBat.scale.setScalar(1.4);
  B.setBabyBat = (pct) => { const m = B.bBat.material; pct = Math.round(clamp(pct, 0, 100)); const t = ctex(`bat${pct}`, 240, 125, batteryDraw(pct)); if (m.map !== t) { m.map = m.emissiveMap = t; m.needsUpdate = true; } };
  // second baby for the "babies sleep all day" joke
  B.baby2 = baby("#ffd6e6"); B.baby2.scale.setScalar(0.6); Hs.add(B.baby2);
  B.bBat2 = B.bBat.clone(); B.bBat2.material = B.bBat.material.clone(); B.baby2.add(B.bBat2);
  B.setBabyBat2 = (pct) => { const m = B.bBat2.material; pct = Math.round(clamp(pct, 0, 100)); const t = ctex(`bat${pct}`, 240, 125, batteryDraw(pct)); if (m.map !== t) { m.map = m.emissiveMap = t; m.needsUpdate = true; } };
}

// ---------------- helpers ----------------
const k = At, c0 = (t) => t - 0.08;
const HC = (p0, l0, p1, l1) => (u) => { const h = REF.hmattress; const f = (a) => [a[0], a[1] + h, a[2]]; return C("hosp", f(p0), f(l0), f(p1 || p0), f(l1 || l0))(u); };
// camera on a chest plate: n = outward normal of the plate
const plateCam = (pl, d0, d1, up = 0.25, side = 0) => (u) => { const p = new THREE.Vector3(); pl.mesh.getWorldPosition(p); const q = new THREE.Quaternion(); pl.mesh.getWorldQuaternion(q); const n = V(0, 0, 1).applyQuaternion(q); const r = V(1, 0, 0).applyQuaternion(q); const d = lerp(d0, d1, u); return { pos: p.clone().addScaledVector(n, d).addScaledVector(r, side).add(V(0, up, 0)), look: p.clone() }; };
const platePos = (pl) => { const p = new THREE.Vector3(); pl.mesh.updateMatrixWorld(true); pl.mesh.getWorldPosition(p); return p; };
const midCam = (kid, off, lo = [0, 0, 0]) => (u) => { const a = platePos(P.papaPJ), b = platePos(P[kid]); const m = a.clone().lerp(b, 0.5); const o = V(...off).multiplyScalar(1 - u * 0.12); return { pos: m.clone().add(o), look: m.clone().add(V(...lo)) }; };
const dinner = (who = sota) => { sitOn(papa, REF.chairA, 0); sitOn(who, REF.chairB, Math.PI, 0.8); for (const c of [papa, who]) c.arms[0].rotation.x = c.arms[1].rotation.x = -0.95; };
// bedroom at night: kid lying (chest up), papa on the stool, cord between the two batteries
const bedKid = (kid = sotaPJ, s = 0.8) => { lie(kid, "bed", -4, REF.mattress + 0.45 * s / 0.8, -2.4, s); kid.lying = true; REF.blanket.position.z = -0.6; REF.blanket.scale.z = 0.55; kid.face({ eyes: "closed", mouth: "smile" }); };
const papaStool = () => { put(papaPJ, "bed", 0.1, 2.3 + 0.47 - 2, -4.6, -Math.PI / 2); papaPJ.legs[0].rotation.x = papaPJ.legs[1].rotation.x = -0.55; papaPJ.arms[0].rotation.set(-0.7, 0, 0.1); papaPJ.arms[1].rotation.set(-0.7, 0, -0.1); papaPJ.neck.rotation.x = 0.35; papaPJ.face({ eyes: "closed", mouth: "flat" }); };
const nightCord = (c, a, b, t, arc = 1.1) => { const pa = platePos(a), pb = platePos(b); const m = pa.clone().lerp(pb, 0.5); m.y = Math.max(pa.y, pb.y) + arc; pa.y -= 0.26; c.set([pa, pa.clone().add(V(-0.5, 0.15, 0)), pa.clone().lerp(m, 0.6).add(V(0, 0.3, 0)), m, pb.clone().lerp(m, 0.6).add(V(0, 0.3, 0)), pb.clone().add(V(0, 0.5, 0)), pb], t, 1); };

// ---------------- shots ----------------
// 1 hook — a girl laughs; every laugh takes a bite out of her battery
S(0, "class", "day", 42, F(kidA, { d: 5.2, d1: 4.6, yaw: 0.3, dy: 0.2, ly: -1.3 }), (lt) => {
  put(kidA, "class", 3.2, 0, -3.6, 0.15, 0.8); idle(kidA, lt); put(kidB, "class", 6.0, 0, -3.2, -1.2, 0.8); idle(kidB, lt);
  talk(kidA, lt, { eyes: "happy", mouth: "laugh" }, "laugh"); kidB.face({ eyes: "happy", mouth: "grin" }); kidA.arms[1].rotation.set(-0.6, 0, 0.6);
  bat(P.kidA, 76 - Math.floor(lt * 2.2) * 6);
  return [{ who: kidA, text: "あははは！", at: 0.2, size: 46 }];
});
S(c0(k("hook", "胸")), "class", "day", 34, plateCam(P.kidA, 3.0, 2.5, 0.3, 0.3), (lt) => {
  put(kidA, "class", 3.2, 0, -3.6, 0.15, 0.8); idle(kidA, lt, 0.3); kidA.face({ eyes: "happy", mouth: "laugh" });
  bat(P.kidA, 58 - Math.floor(lt * 3) * 7);
});
// 2 ex1 — comedians need a charge every night
S(c0(Ls("ex1")), "street", "night", 42, F(comic, { d: 5.2, d1: 4.6, yaw: 0.3, dy: 0.2, ly: -1.2 }), (lt) => {
  put(comic, "street", 10.4, 0.3, 2.4, 0.2); idle(comic, lt); comic.arms[1].rotation.set(-1.9, 0, 0.1); comic.arms[0].rotation.set(-0.4, 0, -0.6);
  talk(comic, lt, { eyes: "happy", mouth: "laugh" }, "laugh"); bat(P.comic, 9 - lt * 4);
  return [{ who: comic, text: "なんでやねん！", at: 0.15, size: 46 }];
});
S(c0(k("ex1", "充電")), "street", "night", 44, C("street", [12.4, 4.6, 10.0], [9.0, 2.4, 1.0], [12.0, 4.4, 9.2], [9.0, 2.4, 1.0]), (lt, d, t) => {
  put(comic, "street", 10.2, 0.3, 1.8, 0.35); comic.arms[1].rotation.set(-0.3, 0, 0); comic.face({ eyes: "closed", mouth: "smile" }); comic.neck.rotation.x = 0.25;
  bat(P.comic, 3, { bolt: true });
  const a = platePos(P.comic); const b = V(X.street + 8.3, 1.4, 0.25);
  B.cS.set([a, a.clone().add(V(-0.2, -0.9, 0.7)), V(X.street + 9.6, 0.45, 2.9), V(X.street + 8.2, 0.45, 1.6), b], t, -1);
});
// 3 ex2 — babies laugh so much they sleep all day
S(c0(Ls("ex2")), "hosp", "day", 40, HC([-3.0, 4.2, 1.6], [-3.7, 0.3, -3.8], [-3.0, 3.8, 1.0], [-3.7, 0.3, -3.8]), (lt) => {
  REF.hblanket.visible = false; B.baby.visible = true; B.baby2.visible = true; B.baby.setFace("laugh"); B.baby2.setFace("laugh"); B.setBabyBat(60 - lt * 30); B.setBabyBat2(45 - lt * 22);
  return [{ pos: V(X.hosp - 3.6, REF.hmattress + 1.6, -3.4), text: "きゃっきゃっ！", at: 0.2, size: 40 }];
});
S(c0(k("ex2", "一日中")), "hosp", "day", 40, HC([-4.4, 3.4, 0.6], [-3.7, 0.3, -4.0], [-4.3, 3.2, 0.2], [-3.7, 0.3, -4.0]), (lt) => {
  REF.hblanket.visible = false; B.baby.visible = true; B.baby2.visible = true; B.baby.setFace("sleep"); B.baby2.setFace("sleep"); B.setBabyBat(2); B.setBabyBat2(1);
  return [{ pos: V(X.hosp - 3.6, REF.hmattress + 1.6, -3.6), text: "Zzz…", at: 0.3, size: 40 }];
});
// 4 intro — Sota: always 100%
S(c0(Ls("intro")), "class", "day", 44, C("class", [4.4, 5.0, 5.4], [4.0, 2.8, -3.6], [4.3, 4.8, 4.2], [4.0, 2.8, -3.6]), (lt) => {
  put(sota, "class", 4.0, 0, -3.6, 0, 0.8); idle(sota, lt); sota.face({ eyes: "happy", mouth: "grin" }); sota.arms[1].rotation.set(-2.6, 0, 0.2);
  put(kidA, "class", 1.2, 0, -4.4, 0.6, 0.8); idle(kidA, lt); kidA.face({ eyes: "happy", mouth: "smile" }); put(kidC, "class", 7.2, 0, -4.6, -0.5, 0.8); idle(kidC, lt); kidC.face({ eyes: "happy", mouth: "laugh" });
  bat(P.sota, 100);
  return [{ who: sota, text: "あはは！", at: 0.4, size: 44 }];
});
S(c0(k("intro", "百")), "class", "day", 34, plateCam(P.sota, 2.0, 1.6, 0.15, -0.2), (lt) => {
  put(sota, "class", 4.0, 0, -3.6, 0, 0.8); idle(sota, lt, 0.3); sota.face({ eyes: "happy", mouth: "laugh" }); bat(P.sota, 100);
});
// 5 never — papa never smiled
S(c0(Ls("never")), "house", "night", 40, F(papa, { d: 5.04, d1: 4.34, yaw: -0.25, dy: 0.1, ly: -0.8 }), (lt) => {
  dinner(); papa.face({ eyes: "open", mouth: "flat", look: [0, 0.3] }); sota.face({ eyes: "happy", mouth: "grin" }); taped();
});
// 6 t1 — sports day: first place… papa doesn't smile
S(c0(Ls("t1")), "street", "day", 42, (u, lt) => { const x = X.street + 7.2 + lt * 2.6; return { pos: V(x + 1.2, 4.0, 12.4), look: V(x + 1.0, 2.4, 2.4) }; }, (lt) => {
  const x = 7.2 + lt * 2.6; put(sota, "street", x, 0.3, 2.4, Math.PI / 2, 0.8); walk(sota, lt, 1.6); sota.face({ eyes: "squint", mouth: "grin" });
  put(kidB, "street", x - 2.6, 0.3, 3.4, Math.PI / 2, 0.8); walk(kidB, lt + 0.3, 1.6); kidB.face({ eyes: "squint", mouth: "open" });
  B.tape.visible = x < 12.3; bat(P.sota, 100);
});
S(c0(k("t1", "一位")), "street", "day", 40, F(sota, { d: 4.76, d1: 4.2, yaw: -0.35, dy: 0.1, ly: -0.6 }), (lt) => {
  put(sota, "street", 13.6, 0.3, 2.4, 0.3, 0.8); idle(sota, lt); sota.arms[1].rotation.set(-2.7, 0, 0.1); sota.face({ eyes: "happy", mouth: "laugh" }); B.tape.visible = false;
  B.flag.position.set(X.street * 0 + 13.6 + 0.0, 0, 0); B.flag.visible = false; bat(P.sota, 100);
  return [{ who: sota, text: "パパ！見て！一位！", at: 0.1, size: 40 }];
});
S(c0(k("t1", "笑わない")), "street", "day", 40, F(papa, { d: 5.04, d1: 4.34, yaw: 0.35, dy: 0.1, ly: -0.7 }), (lt) => {
  put(papa, "street", 16.6, 0.3, 1.2, -0.9); idle(papa, lt, 0.3); papa.face({ eyes: "open", mouth: "flat" }); papa.arms[0].rotation.set(0.05, 0, -0.05); taped(); B.tape.visible = false;
  put(sota, "street", 13.6, 0.3, 2.4, 0.9, 0.8); sota.arms[1].rotation.set(-2.7, 0, 0.1); sota.face({ eyes: "happy", mouth: "grin" });
});
// 7 t2 — birthday cake… no smile
S(c0(Ls("t2")), "house", "night", 42, OTS(sota, papa, { back: 2.6, side: 1.4, up: 1.4, ly: -1.2 }), (lt) => {
  dinner(); B.cake.visible = true; sota.face({ eyes: "happy", mouth: "grin" }); papa.face({ eyes: "open", mouth: "flat" }); taped();
  return [{ who: sota, text: "ありがとう、パパ！", at: 0.3, size: 40 }];
});
S(c0(k("t2", "笑わない")), "house", "night", 40, F(papa, { d: 4.76, d1: 4.06, yaw: -0.3, dy: 0.1, ly: -0.6 }), (lt) => {
  dinner(); B.cake.visible = true; papa.face({ eyes: "open", mouth: "flat" }); taped();
  return [{ who: papa, text: "……", at: 0.3, size: 44 }];
});
// 8 sad — Sota on his bed
const bedSit = (ch, s = 0.8) => { put(ch, "bed", -2.4, REF.mattress + 0.47 * s - 2 * s, -1.6, Math.PI / 2, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -1.3; };
S(c0(Ls("sad")), "bed", "night", 42, F(sota, { d: 4.76, d1: 4.2, yaw: 0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  bedSit(sota); sota.arms[0].rotation.set(-0.6, 0, 0.2); sota.arms[1].rotation.set(-0.6, 0, -0.2); sota.neck.rotation.x = 0.3; sota.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.5 }); bat(P.sota, 100);
  return [{ who: sota, text: "パパは、ぼくといても楽しくないんだ", at: 0.2, size: 34 }];
});
// 9 friend — "your dad is scary"
S(c0(Ls("friend")), "class", "day", 42, F(kidB, { d: 5.0, d1: 4.4, yaw: 0.55, dy: 0.3, ly: -0.8 }), (lt) => {
  put(sota, "class", 2.6, 0, -3.4, Math.PI / 2, 0.8); put(kidB, "class", 5.6, 0, -3.4, -Math.PI / 2, 0.8); idle(sota, lt); idle(kidB, lt);
  talk(kidB, lt, { eyes: "squint", mouth: "smirk" }); sota.face({ eyes: "sad", mouth: "flat" }); bat(P.sota, 100);
  return [{ who: kidB, text: "お前のパパ、こわいよな", at: 0.5, size: 38 }];
});
// 10 night — Sota wakes up to go to the toilet
S(c0(Ls("night")), "bed", "night", 42, C("bed", [-4.0, 7.6, 2.4], [-4.0, 2.4, -5.6], [-4.0, 7.0, 1.4], [-4.0, 2.4, -5.6]), (lt) => {
  bedKid(); B.stool.visible = false; sotaPJ.face({ eyes: lt > 0.8 ? "open" : "closed", mouth: "flat", look: [0.4, 0] });
  return [{ who: sotaPJ, text: "…トイレ", at: 1.2, size: 40, pos: V(X.bed - 4, REF.mattress + 2.4, -6.0) }];
});
// 11 papa — papa sitting by the bed
S(c0(Ls("papa")), "bed", "night", 48, midCam("sotaPJ", [-1.2, 4.6, 7.4], [0, 0.4, 0]), (lt, d, t) => {
  bedKid(); papaStool(); sotaPJ.face({ eyes: "squint", mouth: "flat", look: [0.6, 0] }); nightCord(B.cB, P.papaPJ, P.sotaPJ, t);
});
// 12 cord — the two chests joined by a cord
S(c0(Ls("cord")), "bed", "night", 40, midCam("sotaPJ", [-0.4, 5.4, 6.6], [0, -0.1, 0]), (lt, d, t) => {
  bedKid(); papaStool(); nightCord(B.cB, P.papaPJ, P.sotaPJ, t); bat(P.sotaPJ, 97);
});
// 13 flow — papa's charge flows into Sota
S(c0(Ls("flow")), "bed", "night", 38, midCam("sotaPJ", [2.2, 4.8, 5.4], [-0.4, -0.2, 0]), (lt, d, t) => {
  bedKid(); papaStool(); nightCord(B.cB, P.papaPJ, P.sotaPJ, t * 2); bat(P.sotaPJ, 92 + Math.min(8, lt * 3), { bolt: true }); bat(P.papaPJ, 3);
});
// 14 one — papa: 1% left
S(c0(Ls("one")), "bed", "night", 34, (u) => { const a = platePos(P.papaPJ); return { pos: a.clone().add(V(-2.5, 0.9, 0.9).multiplyScalar(1 - u * 0.15)), look: a }; }, (lt, d, t) => {
  bedKid(); papaStool(); nightCord(B.cB, P.papaPJ, P.sotaPJ, t * 2); bat(P.papaPJ, lt % 0.8 < 0.55 ? 1 : 0, lt % 0.8 < 0.55 ? {} : { label: "1%" });
});
// 15 every — since the day he was born: hospital, then a smaller Sota
S(c0(Ls("every")), "hosp", "night", 42, HC([-6.6, 4.6, 2.2], [-1.4, 1.2, -4.2], [-6.2, 4.4, 1.8], [-1.4, 1.2, -4.2]), (lt, d, t) => {
  REF.hblanket.visible = false; B.baby.visible = true; B.baby.setFace("sleep"); B.setBabyBat(100);
  put(papaPJ, "hosp", 0.0, 0, -4.2, -Math.PI / 2); papaPJ.arms[0].rotation.set(-0.5, 0, 0.1); papaPJ.arms[1].rotation.set(-0.5, 0, -0.1); papaPJ.face({ eyes: "happy", mouth: "flat" }); papaPJ.neck.rotation.x = 0.3; bat(P.papaPJ, 40);
  const a = platePos(P.papaPJ); const b = new THREE.Vector3(); B.bBat.updateMatrixWorld(true); B.bBat.getWorldPosition(b); const m = a.clone().lerp(b, 0.5); m.y = Math.max(a.y, b.y) + 0.9; B.cH.set([a, a.clone().add(V(-0.5, 0.15, 0)), m, b.clone().add(V(0, 0.6, 0)), b], t * 2, 1);
});
S(c0(k("every", "毎晩")), "bed", "night", 48, midCam("sotaSmall", [-1.2, 4.6, 7.4], [0, 0.4, 0]), (lt, d, t) => {
  bedKid(sotaSmall, 0.6); papaStool(); bat(P.papaPJ, 12); bat(P.sotaSmall, 100); nightCord(B.cB, P.papaPJ, P.sotaSmall, t * 2);
});
// 16 face — next morning: a silly face for papa
const breakfast = () => { sitOn(papaPJ, REF.chairA, 0); sitOn(sotaPJ, REF.chairB, Math.PI, 0.8); papaPJ.arms[0].rotation.x = papaPJ.arms[1].rotation.x = -0.95; };
S(c0(Ls("face")), "house", "morning", 42, OTS(papaPJ, sotaPJ, { back: 2.6, side: -1.3, up: 0.8, ly: -0.4 }), (lt) => {
  breakfast(); bat(P.papaPJ, 0); bat(P.sotaPJ, 100); papaPJ.face({ eyes: "open", mouth: "flat" });
  const up = eio(seg(lt, 0.6, 0.5)); sotaPJ.arms[0].rotation.set(-0.95 - up * 1.75, 0, up * 0.55); sotaPJ.arms[1].rotation.set(-0.95 - up * 1.75, 0, -up * 0.55);
  sotaPJ.face(up > 0.5 ? { eyes: "squint", mouth: "laugh", brows: "up" } : { eyes: "open", mouth: "smile" });
  return [{ who: sotaPJ, text: "べろべろばー！", at: 1.0, size: 46 }];
});
S(c0(k("face", "変な")), "house", "morning", 40, F(sotaPJ, { d: 4.2, d1: 3.64, yaw: 0.2, dy: 0.1, ly: -0.3 }), (lt) => {
  breakfast(); bat(P.papaPJ, 0); bat(P.sotaPJ, 100); sotaPJ.arms[0].rotation.set(-2.7, 0, 0.55); sotaPJ.arms[1].rotation.set(-2.7, 0, -0.55);
  sotaPJ.face({ eyes: "squint", mouth: "laugh", brows: "up" }); sotaPJ.neck.rotation.z = Math.sin(lt * 8) * 0.12;
});
// 17 empty — papa's battery should be empty
S(c0(Ls("empty")), "house", "morning", 34, plateCam(P.papaPJ, 3.6, 3.0, 0.4, 0.3), (lt) => {
  breakfast(); bat(P.papaPJ, 0); papaPJ.face({ eyes: "open", mouth: "flat" });
});
// 18 end — papa laughs; slow pull back
S(c0(Ls("end")), "house", "morning", 42, (u) => { const f = F(papaPJ, { d: 3.92, d1: 7.56, yaw: -0.2, yaw1: -0.45, dy: 0.1, dy1: 1.6, ly: -0.5 }); return f(u); }, (lt) => {
  breakfast(); bat(P.papaPJ, 0); bat(P.sotaPJ, 100); papaPJ.face(lt > 0.25 ? { eyes: "happy", mouth: "laugh", tears: 0.4 } : { eyes: "open", mouth: "smile" });
  sotaPJ.face({ eyes: "wide", mouth: "o" }); sotaPJ.arms[0].rotation.x = sotaPJ.arms[1].rotation.x = -0.95;
});

// ---------------- start ----------------
start(CH, { board: ["10月10日（土）", "うんどうかい", "がんばろう！"], classPlate: "3年1組", bedName: "ソウタ", bedColor: "#ff9f5a", bedWall: "#fff1df", bedCurtain: "#ffb27a",
  familyPic: (g, w, h) => { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4f6f8"; g.fillRect(70, 70, 50, 110); g.fillStyle = "#ff8a3d"; g.fillRect(150, 110, 36, 70); g.fillStyle = "#e8bb94"; g.beginPath(); g.arc(95, 56, 20, 0, 7); g.arc(168, 96, 15, 0, 7); g.fill(); } },
  { build,
    before: () => { for (const c of CH) c.lying = false; setAll(); for (const k2 of ["cake", "baby", "baby2", "flag"]) B[k2].visible = false; B.tape.visible = true; B.stool.visible = true; B.cS.hide(); B.cB.hide(); B.cH.hide(); REF.blanket.position.z = -1.9; REF.blanket.scale.z = 1; REF.hblanket.visible = true; B.baby.position.set(-2.9, REF.hmattress + 0.45, -4.4); B.baby.rotation.y = 0; B.baby2.position.set(-4.6, REF.hmattress + 0.45, -4.6); B.baby2.rotation.y = 0; REF.car.visible = false; },
  });
