// Episode: "In this town, the richer you are, the higher you live" — HUSS.
import * as THREE from "three";
import { V, clamp, lerp, seg, eio, eout, rng, std, ctex, box, at, add, idle, walk, run, talk, wave, point, climb, shiver } from "./sb.js";
import * as P from "./props.js";
import * as C from "./chars.js";

const { cue: c, DUR } = window.EP;
const W1080 = 1080, H1920 = 1920;

// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W1080, H1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W1080 / H1920, 0.3, 6000);
const hemi = new THREE.HemisphereLight("#eaf4ff", "#8a7a68", 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff4e0", 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun); scene.add(sun.target);

// skies
function skyTex(stops, stars = 0) {
  return ctex(16 * 8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); for (const [p, col] of stops) gr.addColorStop(p, col); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(9); for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.fillRect(r() * w, r() * h * 0.85, r() > 0.9 ? 2 : 1, 1); }
  });
}
const SKY = {
  day: skyTex([[0, "#3f8fe0"], [0.6, "#86c3f2"], [1, "#d4efff"]]),
  morning: skyTex([[0, "#6c7fcf"], [0.45, "#d79bc0"], [0.8, "#ffb99a"], [1, "#ffd9a8"]]),
  space: skyTex([[0, "#010208"], [0.7, "#060a24"], [1, "#1e3d78"]], 260),
  inside: skyTex([[0, "#000"], [1, "#000"]]),
};
const FOG = { day: "#bfe2fb", morning: "#f2c0b0", space: "#0a1430", inside: "#000000" };

// ---------------- world ----------------
const world = new THREE.Group(); scene.add(world);
const REF = {};
world.add(P.ground());
const plat = P.platform(800, 700, 9); plat.position.z = -30; world.add(plat);
for (let x = -120; x <= 120; x += 30) { const l = P.streetLamp(); l.position.set(x, 9, -35.5); world.add(l); }
REF.box = P.hussBox(); world.add(REF.box);
REF.dump = P.dump(); REF.dump.position.set(-16, 0, -6); world.add(REF.dump);
REF.ladder = P.ladder(11, 4); REF.ladder.position.set(-6, 0, -29.4); REF.ladder.rotation.x = -0.12; world.add(REF.ladder);
{ const r = rng(21); const spots = [[-30, 6], [-42, -10], [-55, 14], [-28, 30], [-46, 38], [-64, -4], [-12, 34], [6, 46], [-70, 30], [-84, 10], [-20, 58], [-60, 56], [12, 70], [-36, 74], [-90, -16]];
  spots.forEach(([x, z], i) => { const s = P.shack(i + 1, 5 + r() * 3, 4.5 + r() * 2, 5 + r() * 2); s.position.set(x, 0, z); s.rotation.y = (r() - 0.5) * 0.5; world.add(s); }); }
// mansion landing lot (empty), right of the box
REF.mansion = P.mansion(1); REF.mansion.position.set(52, 0, -2); REF.mansion.rotation.y = -0.25; world.add(REF.mansion);
// small towers (10 floors)
REF.small = [];
{ const cols = ["#f4e3c4", "#cfe3f7", "#f7d0d8", "#e3f2cf", "#fff0b0"]; for (let i = 0; i < 9; i++) { const t = P.tower(10, { w: 13, d: 13, wall: cols[i % 5], glass: "#6fa8d8", trim: "#ffffff", seed: i + 3 }); t.position.set(-110 + i * 27, 9, -58 - (i % 2) * 8); world.add(t); REF.small.push(t); } }
// rich towers
REF.rich = [];
[[-70, -130, 210], [-25, -150, 260], [25, -125, 230], [75, -145, 245], [-115, -175, 280], [120, -170, 270]].forEach(([x, z, H], i) => { const t = P.richTower(H, i + 7, i % 2 ? "#e8b828" : "#ffffff"); t.position.set(x, 9, z); world.add(t); REF.rich.push(t); });
// friend tower (floor 200): court + dino on top
{ const t = P.tower(64, { w: 22, d: 30, wall: "#e2f0fa", glass: "#4f9fd8", trim: "#e8b828", bands: 36, seed: 40 }); t.position.set(150, 9, -110); world.add(t); REF.friendT = t;
  const top = new THREE.Group(); top.position.set(150, 9 + t.userData.H, -110); world.add(top); REF.top = top;
  add(top, at(box(24, 0.6, 32, std("#f3efe6")), 0, 0.3, 0));
  const ct = P.court(16, 24); ct.position.set(-2, 0.6, 1); top.add(ct);
  REF.dino = P.dino(); REF.dino.scale.setScalar(0.55); REF.dino.position.set(7, 0.6, 6); REF.dino.rotation.y = -0.6; top.add(REF.dino);
  REF.elev = P.elevator(); REF.elev.position.set(-8, 0.6, 12); top.add(REF.elev);
  const sign = ctex(512, 256, (g, w, h) => { g.fillStyle = "#1b2a4e"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8b828"; g.font = "900 64px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("FLOOR", w / 2, 90); g.font = "900 130px Montserrat, sans-serif"; g.fillText("200", w / 2, 215); });
  add(top, at(box(10, 5, 0.4, new THREE.MeshStandardMaterial({ map: sign, emissive: "#ffffff", emissiveMap: sign, emissiveIntensity: 0.3 })), 4, 8, -15.6));
  add(top, at(box(0.4, 5, 0.4, std("#2c3038")), 0, 3, -15.6), at(box(0.4, 5, 0.4, std("#2c3038")), 8, 3, -15.6));
  for (let x = -12; x <= 12; x += 2) add(top, at(box(0.15, 1.5, 0.15, std("#dfe3ea")), x, 1.35, 16));
  add(top, at(box(24, 0.15, 0.2, std("#dfe3ea")), 0, 2.1, 16)); }
// billionaire spires into space
REF.spires = [];
[[-60, -300, 900, 1], [60, -330, 980, 2], [-170, -360, 860, 3], [170, -380, 1000, 4], [0, -420, 1060, 5]].forEach(([x, z, H, s]) => { const sp = P.spire(H, s); sp.position.set(x, 9, z); world.add(sp); REF.spires.push(sp); });
// clouds layer
{ const r = rng(77); for (let i = 0; i < 70; i++) { const cl = P.cloud(i + 1, 1.4 + r() * 1.6); cl.position.set((r() - 0.5) * 900, 165 + r() * 40, -60 - r() * 600); world.add(cl); } }
// moon + floating pool
REF.moon = P.moon(70); REF.moon.position.set(-140, 1150, -520); world.add(REF.moon);
REF.fpool = new THREE.Group(); REF.fpool.position.set(-50, 1120, -470); world.add(REF.fpool);
{ const base = box(14, 3, 10, std("#ffffff")); base.position.y = -1.5; REF.fpool.add(base); const pl = P.pool(12, 8); REF.fpool.add(pl); }
// billboards with HUSS on towers (face +z)
REF.boards = [];
REF.rich.slice(0, 4).forEach((t, i) => { const b = P.screen(15, 8.4); b.position.set(t.position.x, 9 + 66 + i * 4, t.position.z + 8.6); world.add(b); REF.boards.push(b); });
REF.small.slice(1, 8, 2).forEach((t, i) => { });
// crowd (instanced) around the mansion
{
  const N = 1400, r = rng(5), bodyG = new THREE.BoxGeometry(1.6, 3.6, 0.9), headG = new THREE.CylinderGeometry(0.55, 0.55, 1.1, 10);
  const bodies = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.6 }), N), heads = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.6 }), N);
  bodies.castShadow = heads.castShadow = true; bodies.receiveShadow = true;
  const cols = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f", "#9b59b6", "#e67e22", "#1abc9c", "#ecf0f1", "#34495e", "#ff6fa5"], skins = ["#f2c8a0", "#c98d5e", "#8d5a3b", "#f0c49b"];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), P0 = [];
  let n = 0;
  while (n < N) {
    const x = -30 + r() * 170, z = -40 + r() * 140;
    const dx = (x - 52) / 40, dz = (z + 2) / 32; if (dx * dx + dz * dz < 1.15) continue; // not inside the mansion
    if (Math.abs(x) < 9 && Math.abs(z) < 12) continue; // keep the box clear
    if (z < -28) continue;
    const ang = Math.atan2(52 - x, -2 - z);
    P0.push([x, z, ang]); q.setFromEuler(new THREE.Euler(0, ang, 0));
    m.compose(V(x, 2.0, z), q, V(1, 1, 1)); bodies.setMatrixAt(n, m); bodies.setColorAt(n, new THREE.Color(cols[n % cols.length]));
    m.compose(V(x, 4.4, z), q, V(1, 1, 1)); heads.setMatrixAt(n, m); heads.setColorAt(n, new THREE.Color(skins[n % 4]));
    n++;
  }
  REF.crowd = new THREE.Group(); REF.crowd.add(bodies, heads); world.add(REF.crowd); REF.crowdP = P0; REF.crowdB = bodies; REF.crowdH = heads;
}
// mansions that come down at the end (above the clouds)
REF.falling = [[-40, -120], [30, -90], [100, -140], [-110, -160]].map(([x, z], i) => { const m = P.mansion(0.55); m.position.set(x, 230, z); m.rotation.y = i * 0.4; world.add(m); return m; });
// mansion hall interior (far away)
REF.dust = new THREE.Group(); world.add(REF.dust); { const r = rng(31); for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std("#c9a982", { roughness: 1 })); const a = r() * Math.PI * 2; b.userData.v = [Math.cos(a) * (0.6 + r()), 0.3 + r() * 0.8, Math.sin(a) * (0.6 + r())]; b.userData.s = 6 + r() * 8; REF.dust.add(b); } }
REF.dust.position.set(52, 0, -2);
REF.hall = P.hall(); REF.hall.position.set(3000, 0, 0); scene.add(REF.hall);

// ---------------- cast ----------------
const huss = C.hero(), fr = C.friend(), grd = C.guard(), bil = C.billionaire();
const poor = [0, 1, 2, 3].map(C.poor), rich = [0, 1, 2].map(C.rich);
const CH = [huss, fr, grd, bil, ...poor, ...rich];
for (const ch of CH) scene.add(ch.root);
const BALL = C.ball(); scene.add(BALL);
const KEY = P.key(); scene.add(KEY);
const BIGBALL = BALL;

// ---------------- helpers ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); return ch; }
function headP(ch, up = 1.0) { ch.root.updateMatrixWorld(true); return ch.head.getWorldPosition(new THREE.Vector3()).add(V(0, up * ch.root.scale.x, 0)); }
// face camera: distance d in front of character ch, at yaw offset
function F(ch, o = {}) {
  const { d = 7, yaw = 0, dy = 0.4, ly = 0 } = o;
  const h = headP(ch, 0.6), a = ch.root.rotation.y + yaw, s = ch.root.scale.x;
  return { pos: h.clone().add(V(Math.sin(a) * d * s * 1.45, dy * s, Math.cos(a) * d * s * 1.45)), look: h.clone().add(V(0, ly * s - 0.1, 0)) };
}
const L = (p0, l0, p1 = p0, l1 = l0) => (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) });
function dribble(ch, t, beats = null, hand = 1) {
  ch.root.updateMatrixWorld(true);
  const ph = beats ? beats(t) : (t * 2.4) % 1;
  const arm = ch.arms[hand]; arm.rotation.x = -0.5 - 0.25 * Math.cos(ph * Math.PI * 2);
  const s = ch.root.scale.x, a = ch.root.rotation.y, side = hand ? 1 : -1;
  const hx = side * 1.6 * s, hz = 1.2 * s;
  const y = 0.62 * s + Math.abs(Math.cos(ph * Math.PI)) * 2.3 * s;
  BALL.visible = true; BALL.scale.setScalar(Math.max(1, s));
  BALL.position.set(ch.root.position.x + Math.cos(a) * hx + Math.sin(a) * hz, ch.root.position.y + y, ch.root.position.z - Math.sin(a) * hx + Math.cos(a) * hz);
  BALL.rotation.x = t * 6;
}
// phase that hits the floor on given times
const onBeats = (times) => (t) => { let k = 0; while (k < times.length - 1 && times[k + 1] <= t) k++; const dur = (times[k + 1] ?? times[k] + 0.45) - times[k]; const x = 0.5 + (t - times[k]) / Math.max(0.2, dur); return ((x % 1) + 1) % 1; };
const shake = { k: 0 };
function setCrowd(t, on, k = 1) {
  REF.crowd.visible = on; if (!on) return;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  REF.crowdP.forEach(([x, z, ang], i) => { const b = Math.abs(Math.sin(t * 6 + i)) * 0.25 * k; q.setFromEuler(new THREE.Euler(0, ang, 0)); m.compose(V(x, 2 + b, z), q, V(1, 1, 1)); REF.crowdB.setMatrixAt(i, m); m.compose(V(x, 4.4 + b, z), q, V(1, 1, 1)); REF.crowdH.setMatrixAt(i, m); });
  REF.crowdB.instanceMatrix.needsUpdate = true; REF.crowdH.instanceMatrix.needsUpdate = true;
}
function dust(k) { REF.dust.visible = true; REF.dust.children.forEach((b) => { const [vx, vy, vz] = b.userData.v, e = eout(clamp(k / 1.2, 0, 1)); b.position.set(vx * 45 * e, 3 + vy * 20 * e, vz * 45 * e); b.scale.setScalar(b.userData.s * (0.3 + e)); }); }
const scrModes = (mode, k) => { REF.hall.userData.screen.userData.set(mode, k); };

// ---------------- shots ----------------
// S(start, mode, fov, cam(u, lt) -> {pos, look}, fn(lt, t) -> bubbles[], opts)
const SH = [];
function S(t, mode, fov, cam, fn, o = {}) { SH.push({ t, mode, fov, cam, fn, ...o }); }
const T = (w, n = 1) => c(w, n) - 0.06;

// 1 hook — city rising to the sky
S(0, "day", 50, L([0, 40, 160], [0, 80, -150], [0, 60, 120], [0, 160, -200]), () => { });
S(T("richer"), "day", 55, L([-20, 30, -80], [-25, 200, -150], [-20, 30, -80], [-25, 320, -160]), () => { });
S(T("higher"), "day", 60, (u) => ({ pos: V(0, 20 + u * 60, 40), look: V(0, 300 + u * 200, -380) }), () => { });
S(T("huss", 1), "day", 38, (u, lt) => ({ pos: V(3 + u * 2, 5.2, 19 - u * 2), look: V(0, 3.6, 6) }), (lt, t) => {
  put(huss, 0, 0, 6, 0.15); idle(huss, t); huss.face({ eyes: "happy", mouth: "grin" }); dribble(huss, t, onBeats([c("huss", 1), c("huss", 2), c("huss", 3), c("huss", 3) + 0.5]));
});
// poor families in tiny wooden shacks
S(T("you", 3), "day", 45, L([-10, 18, 70], [-40, 2, 10], [-30, 14, 65], [-45, 2, 10]), (lt, t) => {
  put(poor[0], -26, 0, 12, 0.3); idle(poor[0], t); poor[0].face({ eyes: "sad", mouth: "frown" });
  put(poor[1], -36, 0, 22, -0.2); walk(poor[1], t); poor[1].root.position.x += lt * 1.2;
  put(poor[2], -44, 0, -1, 0.5); idle(poor[2], t + 1); poor[2].face({ eyes: "sad", mouth: "flat" });
});
S(T("tiny", 1), "day", 36, L([-26, 5, 24], [-30, 3, 6], [-24, 4.4, 21], [-30, 3, 6]), (lt, t) => {
  put(poor[3], -30.5, 0, 10, 0.1); idle(poor[3], t); poor[3].face({ eyes: "sad", mouth: "wobble" });
});
// normal families: 10 floor tower
S(T("normal"), "day", 45, (u) => ({ pos: V(-25, 12 + u * 30, -10), look: V(-29, 18 + u * 20, -58) }), (lt, t) => {
  const tw = REF.small[3]; put(rich[1], tw.position.x - 2, 9 + 36.8, tw.position.z + 4, 0); wave(rich[1], t); rich[1].face({ eyes: "happy", mouth: "smile" });
  put(rich[0], tw.position.x + 3, 9 + 36.8, tw.position.z + 4, 0); idle(rich[0], t);
});
// rich families: hundreds of floors
S(T("rich", 1), "day", 50, (u) => ({ pos: V(-25 + 30 * u, 30 + eio(u) * 180, -95), look: V(-25, 60 + eio(u) * 220, -150) }), () => { });
S(T("giant", 1), "day", 42, L([12, 247, -100], [25, 240, -125], [18, 250, -104], [27, 240, -122]), (lt, t) => {
  const tw = REF.rich[2], y = 9 + tw.userData.H; put(rich[0], tw.position.x + 4, y + 0.7, tw.position.z + 4, 0.6, 1); rich[0].hips.position.y = 1.2; rich[0].face({ eyes: "happy", mouth: "smile" }); rich[0].arms[0].rotation.z = -1.2; rich[0].arms[1].rotation.z = 1.2;
  put(rich[2], tw.position.x - 4, y + 0.6, tw.position.z + 6, 0.4); wave(rich[2], t, 0); rich[2].face({ eyes: "happy", mouth: "grin" });
});
S(T("private"), "day", 40, (u, lt) => { const y = 60 + lt * 14; return { pos: V(-10, y + 3, -112), look: V(-25, y + 4, -141) }; }, (lt, t) => {
  const y = 60 + lt * 14; REF.elev.position.set(0, 0, 0);
  REF.cap = REF.cap || (() => { const e = P.elevator(); scene.add(e); return e; })(); REF.cap.visible = true; REF.cap.position.set(-25, y, -141 + 10.5);
  put(rich[1], -25, y + 0.6, -130.5, 0.2); idle(rich[1], t); rich[1].face({ eyes: "happy", mouth: "smirk" });
});
// billionaires — space
S(T("billionaires", 1), "space", 34, (u) => ({ pos: V(-60 + 10 * u, 912 + 1.8, -300 + 30 + 4 * u), look: V(-60, 912 + 3.6, -300) }), (lt, t) => {
  put(bil, -60, 912 + 0.1, -300 + 16, 0, 1); idle(bil, t); bil.face({ eyes: "squint", mouth: "smirk" }); bil.arms[1].rotation.x = -0.6;
}, { bubbles: (lt) => [{ who: bil, text: "Peasants.", at: 0.4 }] });
S(T("their"), "day", 60, (u) => ({ pos: V(0, 60 + u * 140, -200), look: V(0, 400 + u * 400, -360) }), () => { });
S(T("touch"), "space", 55, (u) => ({ pos: V(120, 700 + u * 80, -100), look: V(0, 900, -380) }), () => { });
S(T("one", 1), "space", 45, L([-24, 1126, -452], [-55, 1121, -472], [-28, 1125, -456], [-55, 1121, -472]), (lt, t) => {
  const p = REF.fpool.position; put(bil, p.x + 2.4, p.y + 0.2, p.z - 1, 0.5); bil.hips.position.y = 1.3; bil.face({ eyes: "happy", mouth: "grin" }); bil.arms[0].rotation.z = -1.3; bil.arms[1].rotation.z = 1.3;
});
// and me? HUSS
S(T("and", 3), "day", 34, (u) => F(huss, { d: 4.6 - u * 0.6, dy: 0.2 }), (lt, t) => { put(huss, 0, 0, 6, 0); idle(huss, t); huss.face({ eyes: "sad", mouth: "flat" }); });
S(T("im"), "day", 36, (u) => F(huss, { d: 7, yaw: 0.35, dy: -0.4, ly: -1.2 }), (lt, t) => { put(huss, 0, 0, 6, 0); idle(huss, t); talk(huss, t, { eyes: "happy" }, "grin"); dribble(huss, t); });
S(T("my", 1), "day", 42, (u) => ({ pos: V(4 + u * 6, 5 + u * 6, 22 + u * 14), look: V(0, 3.5, 0) }), (lt, t) => { put(huss, 0, 0, 7, 0.4); idle(huss, t); huss.face({ eyes: "open", mouth: "smile" }); huss.arms[0].rotation.x = -0.9; huss.arms[0].rotation.z = -0.4; });
S(T("next", 2), "day", 45, L([10, 14, 34], [-8, 2, -4], [14, 18, 40], [-8, 2, -4]), (lt, t) => { put(huss, 0, 0, 7, -0.6); idle(huss, t); huss.face({ eyes: "squint", mouth: "wobble" }); });
// every morning: rich kids, glass elevators
S(T("every", 1), "morning", 42, (u, lt) => { const y = 40 + lt * 12; return { pos: V(10, y + 2, -100), look: V(25, y + 4, -125 + 10.5) }; }, (lt, t) => {
  const y = 40 + lt * 12; const cap = REF.cap || (() => { const e = P.elevator(); scene.add(e); REF.cap = e; return e; })(); cap.visible = true; cap.position.set(25, y, -125 + 10.5);
  put(rich[0], 24, y + 0.6, -114.5, 0.1); idle(rich[0], t); rich[0].face({ eyes: "happy", mouth: "smile" });
  put(rich[2], 26.5, y + 0.6, -115.5, -0.3); wave(rich[2], t); rich[2].face({ eyes: "happy", mouth: "grin" });
});
S(T("while"), "morning", 40, (u, lt) => ({ pos: V(-1, 6 + lt, -14), look: V(-6, 6.5 + lt, -29) }), (lt, t) => {
  put(huss, -6, 0.6 + lt * 1.6, -27.9, Math.PI); climb(huss, t); huss.face({});
});
S(T("reach"), "morning", 40, (u) => ({ pos: V(-2, 13, -20 + u), look: V(-6, 11.5, -32) }), (lt, t) => {
  const y = 9 + Math.min(1, lt / 0.4) * 0.0; put(huss, -6, 9.0, -31.5 - lt * 0.8, 0.2); huss.face({ eyes: "closed", mouth: "o", sweat: 1 }); idle(huss, t, 2); huss.hips.rotation.x = 0.25;
});
S(T("huss", 5), "morning", 38, (u) => ({ pos: V(-1 + u, 13.5, -19), look: V(-6, 12, -33) }), (lt, t) => {
  put(huss, -6, 9, -33, 0.3); idle(huss, t); huss.face({ eyes: "happy", mouth: "grin" }); dribble(huss, t, onBeats([c("huss", 5), c("huss", 5) + 0.45, c("huss", 5) + 0.9]));
});
// best friend on floor 200
const TOP = () => REF.top.position;
S(T("my", 2), "day", 34, (u) => F(fr, { d: 5.5, yaw: -0.3 }), (lt, t) => { const p = TOP(); put(fr, p.x - 3, p.y + 0.6, p.z + 10, 0.2); idle(fr, t); wave(fr, t); fr.face({ eyes: "happy", mouth: "grin" }); });
S(T("floor"), "day", 48, L([175, 250, -60], [154, 248, -126], [168, 262, -70], [154, 248, -126]), (lt, t) => { const p = TOP(); put(fr, p.x - 3, p.y + 0.6, p.z + 10, 0.2); idle(fr, t); fr.face({ eyes: "happy", mouth: "smile" }); });
S(T("he", 1), "day", 44, L([138, 253, -90], [148, 243, -122], [134, 256, -92], [148, 243, -122]), (lt, t) => {
  const p = TOP(); put(fr, p.x - 2, p.y + 0.8, p.z - 2, Math.PI); idle(fr, t); dribble(fr, t);
});
S(T("pet"), "day", 40, L([166, 248, -88], [157, 246, -104]), (lt, t) => {
  const p = TOP(); put(fr, p.x + 1.5, p.y + 0.6, p.z + 9, 0.5); idle(fr, t); fr.face({ eyes: "happy", mouth: "grin" }); fr.arms[1].rotation.x = -2.5;
  REF.dino.userData.jaw.rotation.x = 0.1 + Math.max(0, Math.sin(lt * 7)) * 0.5; REF.dino.userData.head.rotation.y = Math.sin(lt * 3) * 0.2;
});
S(T("last", 1), "day", 36, (u) => F(fr, { d: 6, yaw: 0.25 }), (lt, t) => { const p = TOP(); put(fr, p.x - 6, p.y + 0.6, p.z + 13, -0.2); wave(fr, t); talk(fr, t, { eyes: "happy" }, "grin"); }, { bubbles: () => [{ who: fr, text: "Come up, bro!", at: 0.25 }] });
S(T("but", 1), "day", 32, (u) => F(grd, { d: 4.2 - u * 0.4, yaw: 0.1, dy: -0.4, ly: 0.2 }), (lt, t) => { const p = TOP(); put(grd, p.x - 8, p.y + 0.6, p.z + 6, 0); idle(grd, t, 0.4); grd.face({ eyes: "cool", mouth: "flat" }); grd.arms[0].rotation.z = -0.25; grd.arms[1].rotation.z = 0.25; });
S(T("look"), "day", 38, (u, lt) => ({ pos: V(TOP().x - 8.5, TOP().y + 6.5, TOP().z + 5.8), look: V(TOP().x - 8 - u * 0.5, TOP().y + 3 - u * 1.5, TOP().z + 12) }), (lt, t) => {
  const p = TOP(); put(grd, p.x - 8, p.y + 0.6, p.z + 6, 0); put(huss, p.x - 8, p.y + 0.6, p.z + 12, Math.PI); idle(huss, t); huss.face({ eyes: "wide", mouth: "smile", sweat: 1 });
}, { hideGuardHead: true });
S(T("threw"), "day", 46, (u, lt) => ({ pos: V(TOP().x + 8, TOP().y + 8, TOP().z + 34), look: V(TOP().x - 10, TOP().y + 3, TOP().z + 14) }), (lt, t) => {
  const p = TOP(); put(grd, p.x - 8, p.y + 0.6, p.z + 6, 0.3); grd.face({ eyes: "cool", mouth: "frown" }); point(grd, 1, 1.5 - lt);
  const k = clamp(lt / 1.0, 0, 1); put(huss, p.x - 8 - k * 4, p.y + 0.6 + Math.sin(k * Math.PI) * 4 - k * k * 4, p.z + 11 + k * 7, Math.PI); huss.root.rotation.x = k * 2.5; huss.face({ eyes: "wide", mouth: "open" }); huss.arms[0].rotation.z = -2.4; huss.arms[1].rotation.z = 2.4;
});
S(T("ground"), "day", 36, (u) => ({ pos: V(TOP().x - 8 + 5, TOP().y + 4, TOP().z + 15), look: V(TOP().x - 8, TOP().y + 4, TOP().z + 6) }), (lt, t) => {
  const p = TOP(); put(grd, p.x - 8, p.y + 0.6, p.z + 6, 0.35); talk(grd, t, { eyes: "cool" }, "open"); grd.arms[1].rotation.x = -0.6; grd.arms[1].rotation.z = 0.5;
}, { bubbles: () => [{ who: grd, text: "No ground people!", at: 0.1 }] });
// then one morning — earthquake
S(T("then", 1), "morning", 44, L([14, 9, 32], [-2, 3, 0], [12, 8, 28], [-2, 3, 0]), (lt, t) => { put(huss, 1, 0, 8, 0.3); idle(huss, t); huss.face({ eyes: "closed", mouth: "smile" }); huss.arms[0].rotation.x = -2.8; huss.arms[1].rotation.x = -2.8; });
S(T("whole"), "morning", 50, L([-10, 22, 70], [-30, 6, 0]), (lt, t) => {
  shake.k = 0.8;
  put(poor[0], -26, 0, 22, 0.8); run(poor[0], t); poor[0].root.position.x += lt * 8; poor[0].face({ eyes: "wide", mouth: "open" });
  put(poor[1], -40, 0, 26, 1.1); run(poor[1], t + 0.2); poor[1].root.position.x += lt * 9; poor[1].face({ eyes: "wide", mouth: "open" });
  put(huss, -6, 0, 30, 0.4); shiver(huss, t, 2); huss.face({ eyes: "wide", mouth: "wobble" });
});
S(T("boom"), "morning", 55, L([-30, 25, 110], [40, 10, -2], [-34, 28, 116], [40, 10, -2]), (lt, t) => { shake.k = 1.6 * Math.max(0, 1 - lt / 0.8); REF.mansion.position.y = 0; dust(lt + 0.2); }, { flash: 1 });
S(T("giant", 2), "morning", 55, (u, lt) => ({ pos: V(20, 30, 120), look: V(52, 60 + 140 * (1 - u), -2) }), (lt, t) => {
  REF.mansion.position.y = 260 * Math.max(0, 1 - lt / 2.4) ** 1.6; if (lt > 2.4) dust(lt - 2.4);
}, { mansionFall: 1 });
S(T("right", 1), "morning", 44, L([-22, 30, 72], [20, 6, -2], [-26, 33, 78], [20, 7, -2]), (lt, t) => { put(huss, 1, 0, 8, 0.9); idle(huss, t); huss.face({ eyes: "wide", mouth: "o" }); huss.neck.rotation.x = -0.3; });
S(T("thousands"), "morning", 50, (u) => ({ pos: V(10 + u * 20, 50, 130), look: V(55, 4, 10) }), (lt, t) => { setCrowd(t, true); }, { crowd: 1 });
S(T("but", 2), "morning", 34, L([20, 7, 52], [24, 4.5, 40], [22, 7, 50], [24, 4.5, 40]), (lt, t) => {
  setCrowd(t, true, 0.3);
  put(poor[0], 22, 0, 40, 2.6); poor[0].face({ eyes: "sad", mouth: "wobble", sweat: 1 }); idle(poor[0], t);
  put(poor[3], 27, 0, 41, 2.2); poor[3].face({ eyes: "wide", mouth: "o" }); idle(poor[3], t + 1); point(poor[3], 1, 1.3);
}, { crowd: 1, bubbles: (lt) => [{ who: poor[3], text: "You go!", at: 0.1 }, { who: poor[0], text: "No, YOU go!", at: 0.9 }] });
S(T("then", 2), "morning", 34, (u) => F(huss, { d: 4.6 - u * 0.8, dy: 0.1 }), (lt, t) => { put(huss, 1, 0, 9, 0.2); idle(huss, t); huss.face({ eyes: "wide", mouth: "o", look: [0, 0.6] }); huss.neck.rotation.x = 0.25; });
S(T("tiny", 2) - 0.3, "morning", 46, L([1.6, 3.4, 12.5], [0, 1.2, 4.6], [1.2, 2.6, 10.5], [0, 1.0, 4.6]), (lt, t) => { KEY.visible = true; KEY.position.set(0, 0.25, 4.6); KEY.rotation.set(Math.PI / 2, 0, lt * 0.6); });
S(T("huss", 6), "morning", 36, (u) => F(huss, { d: 7, yaw: 0.4, dy: 0.6, ly: 0.8 }), (lt, t) => {
  put(huss, 0, 0, 6.5, 0); huss.face({ eyes: "happy", mouth: "grin" }); const k = eout(clamp(lt / 0.4, 0, 1)); huss.arms[1].rotation.x = -0.4 - k * 2.4;
  huss.root.updateMatrixWorld(true); const hp = huss.arms[1].children[1].getWorldPosition(new THREE.Vector3()); KEY.visible = true; KEY.position.copy(hp).add(V(0, -1.1 + k * 0.0, 0)); KEY.position.y = lerp(0.25, hp.y + 0.9, k); KEY.rotation.set(0, lt * 3, 0.3);
});
S(T("mansion", 2) - 0.3, "morning", 46, L([40, 8, 70], [46, 12, 10], [42, 7, 55], [46, 12, 10]), (lt, t) => {
  const k = eio(clamp(lt / 1.2, 0, 1)); const [dl, dr] = REF.mansion.userData.doors; dl.rotation.y = -k * 1.6; dr.rotation.y = k * 1.6;
  put(huss, 38, 0, 40, Math.PI - 0.25 + Math.PI); huss.root.rotation.y = Math.PI - 0.25; walk(huss, t); huss.root.position.add(V(Math.sin(Math.PI - 0.25) * lt * 3, 0, Math.cos(Math.PI - 0.25) * lt * 3)); KEY.visible = false;
});
// mansion hall + screen
const HX = 3000;
S(T("giant", 3) - 0.1, "inside", 46, L([HX + 0, 8, 34], [HX, 14, -40], [HX, 9, 24], [HX, 15, -40]), (lt, t) => { scrModes("scan", clamp(lt / 1.4, 0, 1)); put(huss, HX, 0, 6, Math.PI); idle(huss, t); });
S(T("new"), "inside", 44, L([HX + 6, 6, 20], [HX, 15, -40], [HX + 4, 6.5, 16], [HX, 15, -40]), (lt, t) => { scrModes("owner"); put(huss, HX, 0, 6, Math.PI); idle(huss, t); });
S(T("face") - 0.2, "morning", 44, (u) => ({ pos: V(-58 + u * 30, 72 + u * 6, -88), look: V(-50 + u * 30, 74 + u * 6, -125) }), (lt, t) => { for (const b of REF.boards) b.userData.set("owner"); });
S(T("even"), "space", 34, (u) => F(bil, { d: 4.6, yaw: 0.55, dy: 0.3, ly: -0.6 }), (lt, t) => {
  put(bil, -60, 912.1, -284, 0); bil.face({ eyes: "wide", mouth: "o", brows: "up" }); bil.arms[0].rotation.x = -0.9; bil.arms[1].rotation.x = -0.9;
  REF.tab = REF.tab || (() => { const s = P.screen(1.5, 0.85); scene.add(s); return s; })(); REF.tab.visible = true; REF.tab.position.set(-60, 914.6, -282.3); REF.tab.rotation.y = 0; REF.tab.userData.set("owner");
});
S(T("then", 3), "inside", 55, L([HX + 3, 8, 34], [HX, 15, -40], [HX + 2, 9, 30], [HX, 15, -40]), (lt, t) => { scrModes("warn"); put(huss, HX, 0, 4, Math.PI); idle(huss, t); }, { red: 1 });
S(T("last", 2) - 0.2, "inside", 55, L([HX, 14, 34], [HX, 16, -40], [HX, 14, 30], [HX, 16, -40]), (lt, t) => { scrModes("fall"); }, { red: 1 });
S(T("he", 3), "inside", 32, (u) => F(huss, { d: 4.4 - u, dy: 0.2 }), (lt, t) => { scrModes("pushed"); put(huss, HX, 0, 6, 0); huss.face({ eyes: "wide", mouth: "wobble", sweat: 1, brows: "sad" }); shiver(huss, t, 1); }, { red: 1 });
S(T("every", 3), "day", 55, (u) => ({ pos: V(0, 120, 60), look: V(0, 200 - u * 30, -130) }), (lt, t) => {
  REF.falling.forEach((m, i) => { m.position.y = 240 - lt * (22 + i * 4); });
});
S(T("straight"), "day", 62, (u) => ({ pos: V(3, 2.6 - u, 20), look: V(6, 42, -40) }), (lt, t) => {
  put(huss, 1, 0, 11, Math.PI * 0.95); huss.face({ eyes: "wide", mouth: "open" }); huss.neck.rotation.x = -0.6; shiver(huss, t, 0.6);
  REF.falling.forEach((m, i) => { m.position.y = 150 - lt * 30 - i * 8; });
});
S(T("subscribe"), "day", 36, (u) => F(huss, { d: 7.5, dy: 0.2, ly: -0.8 }), (lt, t) => {
  put(huss, 0, 0, 6, 0); idle(huss, t); talk(huss, t, { eyes: "happy" }, "grin"); point(huss, 1, 1.4); huss.arms[1].rotation.z = 0.2; dribble(huss, t, null, 0);
}, { cta: 1 });

// ---------------- captions + bubbles + overlays ----------------
const capEl = document.getElementById("cap");
const words = window.EP.W.map((w, i, A) => ({ ...w, t: w.w.replace(/[.,;:]+$/, ""), end: i < A.length - 1 ? Math.min(A[i + 1].s, w.e + 0.6) : w.e + 0.8 }));
function caption(t) {
  let g = null; for (const w of words) { if (w.s <= t + 0.02 && t < w.end) g = w; if (w.s > t) break; }
  const txt = g ? g.t : "";
  const isH = /^huss!?$/i.test(txt), isSub = /^subscribe/i.test(txt);
  capEl.textContent = isH ? "HUSS!" : txt;
  capEl.style.fontSize = isH || isSub ? "76px" : "60px";
  capEl.style.color = isSub ? "#ffd400" : "#fff";
  if (g) { const k = clamp((t - g.s) / 0.08, 0, 1); capEl.style.transform = `scale(${0.85 + 0.15 * k})`; }
}
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
function project(p) { const v = p.clone().project(camera); return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920]; }
const flash = document.getElementById("flash"), cta = document.getElementById("cta"), red = document.getElementById("red");

// ---------------- render ----------------
const HIDE = [REF.cap, REF.tab];
function renderAt(t) {
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  BALL.visible = false; KEY.visible = false; shake.k = 0;
  if (REF.cap) REF.cap.visible = false; if (REF.tab) REF.tab.visible = false;
  REF.mansion.position.y = (t < c("giant", 2) - 0.06) ? -200 : 0; // mansion only exists after it lands
  for (const [dl, dr] of [REF.mansion.userData.doors]) { dl.rotation.y = 0; dr.rotation.y = 0; }
  REF.falling.forEach((m) => { m.position.y = 240; });
  for (const b of REF.boards) { const on = t > c("face") - 0.3; b.visible = on; if (on) b.userData.set("owner"); }
  REF.crowd.visible = false;
  REF.dust.visible = false;
  REF.dino.userData.jaw.rotation.x = 0.1;
  setCrowd(t, !!sh.crowd || (t > c("thousands") && t < c("then", 2)));
  // light & sky
  const mode = sh.mode;
  scene.background = SKY[mode];
  scene.fog = mode === "inside" ? null : new THREE.Fog(FOG[mode], 300, mode === "space" ? 5000 : 1500);
  hemi.intensity = mode === "inside" ? 1.1 : mode === "space" ? 0.7 : 1.0;
  hemi.color.set(mode === "morning" ? "#ffe4d6" : "#eaf4ff");
  sun.intensity = mode === "inside" ? 1.4 : mode === "morning" ? 2.0 : 2.3;
  sun.color.set(mode === "morning" ? "#ffd2b0" : "#fff4e0");
  const res = (sh.fn && sh.fn(lt, t)) || [];
  const cm = sh.cam(eio(clamp(lt / d, 0, 1)), lt);
  // shadow box centred on what the camera looks at
  const focus = cm.look.clone(); const span = Math.min(260, Math.max(30, cm.pos.distanceTo(cm.look) * 1.1));
  sun.target.position.copy(focus); sun.position.copy(focus).add(V(span * 0.6, span * 1.2, span * 0.8));
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: span * 4 }); sun.shadow.camera.updateProjectionMatrix();
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.015; camera.position.y += Math.sin(t * 1.7 + 1) * 0.012;
  if (shake.k) { camera.position.x += Math.sin(t * 61) * 0.5 * shake.k; camera.position.y += Math.sin(t * 47 + 2) * 0.4 * shake.k; }
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sun.target.updateMatrixWorld();
  if (sh.hideGuardHead) grd.head.visible = false; else grd.head.visible = true;
  renderer.render(scene, camera);
  // overlays
  flash.style.opacity = sh.flash ? Math.max(0, 1 - lt / 0.5) : 0;
  red.style.opacity = sh.red ? 0.18 + 0.12 * Math.sin(t * 12) : 0;
  const bubs = sh.bubbles ? sh.bubbles(lt) : [];
  let n = 0;
  for (const b of bubs) {
    const k = lt - b.at; if (k < 0) continue;
    const el = bubbleEl(n++);
    el.querySelector(".b").textContent = b.text;
    const p = project(headP(b.who, 1.3));
    const pop = k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    el.style.transform = `translate(${clamp(p[0] - w / 2, 30, 1050 - w)}px, ${clamp(p[1] - h - 30, 260, 900)}px) scale(${pop})`; el.style.opacity = 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  // CTA
  if (sh.cta) {
    const k = lt; cta.style.opacity = clamp(k / 0.2, 0, 1);
    const pop = k < 0.25 ? 0.5 + (k / 0.25) * 0.6 : k < 0.4 ? 1.1 - ((k - 0.25) / 0.15) * 0.1 : 1;
    cta.style.transform = `translateX(-50%) scale(${pop})`;
    const clicked = k > 1.35;
    cta.classList.toggle("done", clicked);
    const hand = document.getElementById("hand"); const hk = clamp((k - 0.6) / 0.7, 0, 1);
    hand.style.transform = `translate(${lerp(260, 120, eout(hk))}px, ${lerp(220, 40, eout(hk)) + (k > 1.3 && k < 1.45 ? 14 : 0)}px)`;
    document.getElementById("bell").style.transform = `rotate(${clicked ? Math.sin(k * 30) * 25 * Math.max(0, 1 - (k - 1.35)) : 0}deg)`;
  } else cta.style.opacity = 0;
  caption(t);
}
window.renderAt = renderAt;
window.SHOTS = SH.map((s) => s.t);
(async () => { await document.fonts.ready; renderAt(0); window.__ready = true; })();
