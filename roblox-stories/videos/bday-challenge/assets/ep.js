// EPISODE "BIRTHDAY CHALLENGE" (EN) — elimination game short: host + crowd in a party room, HTML game board, share hooks.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex } from "./world.js";
const { W, cue, DUR } = window.EP;
const KEEP_CASE = new Set(["i", "i'll", "march", "october", "june", "april", "december", "august", "january", "may", "november", "whatsapp"]);
// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#2a0d4a");
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 500);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.7;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
composer.addPass(gtao);
composer.addPass(new OutputPass());
const hemi = new THREE.HemisphereLight("#fff2ff", "#a070b0", 1.45); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff4e6", 2.3); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -45, right: 45, top: 30, bottom: -30, near: 1, far: 160 });
key.position.set(10, 40, 40); key.target.position.set(12, 0, 0); scene.add(key); scene.add(key.target);
for (const [x, col] of [[-14, "#ff5fd2"], [14, "#4fd8ff"], [26, "#ff5fd2"], [40, "#ffd84f"]]) { const l = new THREE.PointLight(col, 60, 40, 1.4); l.position.set(x, 12, 4); scene.add(l); }
const REF = {};
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
// ---------------- characters ----------------
// HOST "Leo": ginger spiky hair, backwards red cap, teal hoodie with a lightning bolt
const host = makeChar({ skin: "#f1c29a", hair: "short", hairColor: "#e0662a", shirtColor: "#17b3a3", sleeves: "long", pants: "#2a2d3a", shoes: "#ffffff", seed: 31,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(140, 50); g.lineTo(92, 140); g.lineTo(128, 140); g.lineTo(108, 215); g.lineTo(170, 110); g.lineTo(134, 110); g.lineTo(156, 50); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 5; g.beginPath(); g.moveTo(104, 0); g.lineTo(100, 60); g.moveTo(152, 0); g.lineTo(156, 60); g.stroke(); } });
{
  const capM = sm("#e8262e", { roughness: 0.45 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.79, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), capM); dome.scale.set(1, 0.62, 1); dome.position.y = 1.2; dome.castShadow = true;
  const brim = rbm(1.05, 0.07, 0.75, capM, 0.03); brim.position.set(0, 1.22, -0.98);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), sm("#fff")); btn.position.y = 1.7;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 40, 1, true), sm("#b8141c")); band.position.y = 1.24;
  for (const m of [dome, brim, btn, band]) host.head.add(m);
}
// party hats
const hatTex = (c1, c2) => cvTex(128, 128, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24 + 12, 0); g.lineTo(i * 24 + 52, h); g.lineTo(i * 24 + 40, h); g.fill(); } g.fillStyle = "#fff"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i * 37) % w, (i * 53) % h, 5, 0, 7); g.fill(); } });
function partyHat(ch, c1, c2) {
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 32), new THREE.MeshStandardMaterial({ map: hatTex(c1, c2), roughness: 0.5 })); hat.position.set(0.12, 2.0, 0); hat.rotation.z = -0.18; hat.castShadow = true;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), sm("#fff7a8")); pom.position.set(0, 0.6, 0); hat.add(pom);
  ch.head.add(hat);
}
const SKINS = ["#f2c8a0", "#e8b98e", "#8a5a3c", "#c98d5f", "#f3cfae", "#6b4128", "#ffd9b8", "#d9a57c"];
const HAIRS = ["short", "pigtails", "spiky", "curly", "long", "slick", "bun", "short"];
const HAIRC = ["#1d1d22", "#f2bd4b", "#6b3e1f", "#c8502a", "#2a1a12", "#111", "#ff7ab8", "#3b2414", "#8a5cff"];
const SHIRTC = ["#ff6f91", "#ffd23f", "#4a90ff", "#46b45a", "#ff8a3d", "#b56fff", "#ffffff", "#2ec4b6", "#ff4f4f", "#8fd14f"];
const PANTS = ["#2c3e63", "#333a48", "#6fa8e8", "#5a3a6a", "#2c2c35", "#3a5a9a", "#7a4a3a"];
const WORDS = ["LOL", "YAY", "GG", "", "", "OMG", "", "NOOB", "", "PRO"];
const crowd = [];
const ROWS = [7, 7, 6];
for (let r = 0, k = 0; r < 3; r++) for (let i = 0; i < ROWS[r]; i++, k++) {
  const word = WORDS[k % WORDS.length], sc = SHIRTC[(k * 3 + r) % SHIRTC.length], hair = HAIRS[(k * 5 + 1) % HAIRS.length];
  const ch = makeChar({ skin: SKINS[(k * 3) % SKINS.length], hair, hairColor: HAIRC[(k * 7 + 2) % HAIRC.length], lashes: hair === "pigtails" || hair === "long" || hair === "bun",
    shirtColor: sc, sleeves: k % 3 ? "short" : "long", pants: PANTS[k % PANTS.length], shoes: k % 2 ? "#ffffff" : "#2a2a2e", seed: 40 + k,
    shirt: (g, w, h) => { if (word) { g.fillStyle = sc === "#ffffff" ? "#ff4f9a" : "rgba(255,255,255,0.92)"; g.font = "900 58px sans-serif"; g.textAlign = "center"; g.fillText(word, w / 2, 150); } else if (k % 2) { g.fillStyle = "rgba(255,255,255,0.3)"; for (let s = 0; s < 5; s++) g.fillRect(0, 30 + s * 46, w, 16); } else { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 120, 40, 0, 7); g.fill(); g.fillStyle = sc; g.beginPath(); g.arc(w / 2, 120, 22, 0, 7); g.fill(); } } });
  if (k % 3 !== 1) partyHat(ch, ["#ff4f9a", "#4fd8ff", "#ffd23f", "#8fd14f"][k % 4], ["#ffffff", "#ffe08a", "#b56fff"][k % 3]);
  const x = (i - (ROWS[r] - 1) / 2) * 2.7 + (r === 1 ? 0.0 : 0), z = -r * 2.9 + 1;
  ch.home = { x, z, ry: -x * 0.025, ph: rnd() * 6.28 };
  crowd.push(ch);
}
const CH = [host, ...crowd];
for (const ch of CH) scene.add(ch.root);
// eliminations: crowd members that vanish (in order). 5 survivors stay to the end.
const SURV = [3, 9, 15, 6, 12];
const CRIER = 2; // front-row girl shown crying at "ouch"
const ELIM_ORDER = [1, 5, CRIER, 0, 8, 4, 7, 11, 10, 13, 14, 16, 17, 18, 19].filter((i) => !SURV.includes(i));
// ---------------- set: party room ----------------
function buildSet() {
  const starTex = cvTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7d2fd0"); gr.addColorStop(1, "#9a45e6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s = 11; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 5 + r() * 9; g.fillStyle = `rgba(255,255,255,${0.55 + r() * 0.45})`; g.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(r() * w, r() * h, 2.5, 0, 7); g.fill(); }
  }, [10, 2]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(140, 40), new THREE.MeshStandardMaterial({ map: starTex, roughness: 0.8 })); wall.position.set(10, 20, -14); wall.receiveShadow = true; scene.add(wall);
  for (const [x, ry] of [[-34, Math.PI / 2], [64, -Math.PI / 2]]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: starTex, roughness: 0.8 })); sw.position.set(x, 20, 10); sw.rotation.y = ry; scene.add(sw); }
  const floorTex = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f6c6ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#efb2df"; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [36, 16]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35, metalness: 0.05 })); floor.rotation.x = -Math.PI / 2; floor.position.set(10, 0, 18); floor.receiveShadow = true; scene.add(floor);
  // pillars with light strips
  for (let x = -30; x <= 60; x += 9) { const p = rbm(1.6, 30, 1.2, sm("#5e1fb0", { roughness: 0.4 }), 0.2); p.position.set(x, 15, -13.2); scene.add(p); const s = new THREE.Mesh(new THREE.BoxGeometry(0.3, 28, 0.1), sm("#ffd6ff", { emissive: "#ff9cf0", emissiveIntensity: 1.5 })); s.position.set(x, 15, -12.55); scene.add(s); }
  // bunting
  const flagCols = ["#ff4f4f", "#ffd23f", "#4fd8ff", "#8fd14f", "#ff8fd8", "#ffffff"];
  for (let x = -30; x < 60; x += 1.6) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 3), sm(flagCols[Math.round(x / 1.6 + 40) % 6])); const y = 15.5 - 0.8 * Math.sin(((x + 30) % 9) / 9 * Math.PI); f.position.set(x, y, -12.2); f.rotation.set(0, 0, Math.PI); f.scale.z = 0.15; scene.add(f); }
  // balloons
  const balloonM = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.3 });
  const bal = (x, y, z, c, s = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), balloonM(c)); b.scale.set(0.85 * s, 1 * s, 0.85 * s); b.position.set(x, y, z); b.castShadow = true; scene.add(b); const k = new THREE.Mesh(new THREE.ConeGeometry(0.15 * s, 0.25 * s, 12), balloonM(c)); k.position.set(x, y - 1.05 * s, z); k.rotation.x = Math.PI; scene.add(k);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, y - 1.1 * s, 6), sm("#ffffff")); st.position.set(x, (y - 1.1 * s) / 2, z); scene.add(st); return b; };
  const BCOL = ["#ff4f9a", "#ffd23f", "#4fd8ff", "#8fd14f", "#b56fff", "#ff6f4f", "#c0c4cc"];
  for (const [cx, cz] of [[-20, -9], [20, -9], [21, -2], [39, -2], [26, -10], [36, -10]]) for (let i = 0; i < 6; i++) bal(cx + (rnd() - 0.5) * 3.2, 7 + rnd() * 3.5, cz + (rnd() - 0.5) * 2, BCOL[(i + Math.round(cx)) % BCOL.length], 0.9 + rnd() * 0.3);
  // gifts
  const gift = (x, z, s, c, rib) => { const g = rbm(2 * s, 2 * s, 2 * s, sm(c), 0.1 * s); g.position.set(x, s, z); g.rotation.y = rnd(); scene.add(g); for (const ry of [0, Math.PI / 2]) { const r = new THREE.Mesh(new THREE.BoxGeometry(2.04 * s, 2.04 * s, 0.35 * s), sm(rib)); r.rotation.y = ry; g.add(r); } const bow = new THREE.Mesh(new THREE.TorusGeometry(0.3 * s, 0.1 * s, 8, 20), sm(rib)); bow.position.y = 1.05 * s; bow.rotation.x = Math.PI / 2; g.add(bow); };
  for (const [x, z, s, c, rib] of [[-17, -6, 1, "#4fd8ff", "#ff4f9a"], [-14.5, -7.5, 0.7, "#8fd14f", "#ffd23f"], [17, -6, 0.9, "#ff4f9a", "#ffffff"], [19.5, -7, 0.6, "#ffd23f", "#4fd8ff"], [22, 2, 0.8, "#b56fff", "#ffd23f"], [38, 2.5, 0.9, "#4fd8ff", "#ff4f9a"], [24, -5, 0.6, "#ff6f4f", "#fff"], [36.5, -5.5, 0.7, "#8fd14f", "#ff4f9a"]]) gift(x, z, s, c, rib);
  // host stage (round yellow platform) at x = 30
  const st = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.6, 64), sm("#ffd23f", { roughness: 0.35 })); st.position.set(30, 0.3, 0); st.receiveShadow = st.castShadow = true; scene.add(st);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.18, 12, 64), sm("#ff4f9a", { emissive: "#ff4f9a", emissiveIntensity: 0.5 })); rim.rotation.x = Math.PI / 2; rim.position.set(30, 0.6, 0); scene.add(rim);
  // banner behind host
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(16, 3.2), new THREE.MeshStandardMaterial({ map: cvTex(1024, 205, (g, w, h) => { g.fillStyle = "#ffd23f"; g.beginPath(); g.roundRect(0, 0, w, h, 60); g.fill(); g.fillStyle = "#ff3d7f"; g.font = "900 120px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HAPPY BIRTHDAY!", w / 2, h / 2 + 6); }), transparent: true, roughness: 0.5 }));
  ban.position.set(30, 15.8, -12.4); scene.add(ban);
  // pizza (host prop)
  const pz = new THREE.Group();
  const pzTex = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#d9963f"; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = "#ffcf4a"; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.fillStyle = "#c8341f"; for (const [x, y] of [[90, 80], [160, 90], [120, 140], [70, 160], [180, 160], [130, 200], [150, 50]]) { g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); } g.strokeStyle = "rgba(120,60,10,0.5)"; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(128 + Math.cos(i * Math.PI / 4) * 128, 128 + Math.sin(i * Math.PI / 4) * 128); g.lineTo(128 - Math.cos(i * Math.PI / 4) * 128, 128 - Math.sin(i * Math.PI / 4) * 128); g.stroke(); } });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.14, 48), [sm("#d9963f"), new THREE.MeshStandardMaterial({ map: pzTex, roughness: 0.6 }), sm("#d9963f")]); pz.add(disc);
  scene.add(pz); REF.pizza = pz;
  // elimination puff
  REF.puffs = []; for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, roughness: 1 })); p.visible = false; scene.add(p); REF.puffs.push(p); }
}
// ---------------- helpers ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const d = 1.45 * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { p1 = p1 || p0; l1 = l1 || l0; return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }
const SPEAK = []; // host speaks during the whole VO
const speaking = (t) => W.some((w) => t >= w.s && t <= w.e + 0.05);
// host stance on the stage
function hostAt(t, mood = {}) { put(host, 30, 0.6, 0, 0, 1); idle(host, t, 1.3); if (speaking(t)) talk(host, t, mood, mood.open || "talk"); else host.face(mood); return host; }
const pointCam = (k = 1) => { host.arms[0].rotation.set(-1.5 * k, 0.1, 0.12); };
const raiseOne = (k = 1) => { host.arms[0].rotation.set(-2.7 * k, 0, 0.2 * k); };
const wave = (t) => { host.arms[1].rotation.set(0, 0, 2.5 + Math.sin(t * 9) * 0.35); };
const cheer = (ch, t, ph = 0) => { const j = Math.abs(Math.sin(t * 7 + ph)); ch.root.position.y += j * 0.7 * ch.scale; ch.arms[0].rotation.set(0, 0, -2.6 - j * 0.3); ch.arms[1].rotation.set(0, 0, 2.6 + j * 0.3); };
// ---------------- game timeline ----------------
const c = cue;
const DATES = [["march", "MARCH", 3], ["october", "OCTOBER", 21], ["june", "JUNE", 14], ["april", "APRIL", 8], ["december", "DECEMBER", 25], ["august", "AUGUST", 30], ["january", "JANUARY", 1], ["may", "MAY", 19], ["november", "NOVEMBER", 11]].map(([w, m, d]) => ({ t: c(w), m, d }));
const ELIM = [];
for (const D of DATES) ELIM.push(D.t + 0.62);
ELIM.push(c("three", 2) + 0.55, c("three", 2) + 0.75);
ELIM.push(c("out", 3) + 0.05, c("out", 3) + 0.25);
ELIM.push(c("out", 4) + 0.05, c("out", 4) + 0.25);
ELIM.sort((a, b) => a - b);
const elimTimeOf = (i) => { const k = ELIM_ORDER.indexOf(i); return k < 0 ? 1e9 : ELIM[k]; };
const outCount = (t) => ELIM.filter((e) => e <= t).length;
// crowd (always placed; eliminated members poof away)
function placeCrowd(t, opts = {}) {
  let np = 0;
  crowd.forEach((ch, i) => {
    const h = ch.home, et = elimTimeOf(i);
    if (t > et + 0.35 && !(opts.keep && opts.keep.includes(i))) return;
    put(ch, h.x, 0, h.z, h.ry, 1); idle(ch, t + h.ph, 1.2);
    ch.face({ eyes: "happy", mouth: (Math.floor(t * 0.7 + h.ph) % 3) ? "smile" : "grin" });
    const k = seg(t, et - 0.05, 0.3);
    if (k > 0 && !(opts.keep && opts.keep.includes(i))) {
      ch.face({ eyes: "sad", mouth: "o", tears: 1 }); ch.root.scale.setScalar(Math.max(0.001, 1 - eio(k))); ch.root.rotation.y += k * 6;
      if (np < REF.puffs.length) { const p = REF.puffs[np++]; p.visible = true; p.position.set(h.x, 2.6, h.z); p.scale.setScalar(0.4 + 2.4 * eout(seg(t, et + 0.1, 0.4))); p.material.opacity = 0.9 * (1 - seg(t, et + 0.2, 0.4)); }
    }
    if (opts.cheer && SURV.includes(i)) { const j = SURV.indexOf(i); ch.root.position.set([-5.4, -2.7, 0, 2.7, 5.4][[2, 1, 3, 0, 4].indexOf(j)], 0, 1 + (j % 2) * 0.6); ch.root.rotation.y = 0; cheer(ch, t, h.ph); ch.face({ eyes: "happy", mouth: "laugh" }); }
  });
}
// ---------------- SHOTS ----------------
const SH = [];
function S(t, cam, fn, o = {}) { SH.push({ t, cam, fn, fov: o.fov || 42, capY: o.capY ?? 1250, board: o.board || null }); }
const BOARDCAM = C([0, 10.5, 33], [0, 9.6, 0], [0, 10.2, 31.5], [0, 9.4, 0]);
const boardShot = (mode) => (lt, d, t) => { placeCrowd(t); return []; };
// 1 hook: host points at the viewer
S(0, F(host, { d: 6.09, d1: 4.78, dy: -0.2, ly: -0.5 }), (lt, d, t) => { hostAt(t, { eyes: "squint", brows: "up" }); pointCam(eio(seg(lt, 0, 0.3))); return []; });
S(c("out") - 0.1, BOARDCAM, boardShot(), { board: "q", capY: 1150 });
S(c("march") - 0.12, BOARDCAM, boardShot(), { board: "date", capY: 1150 });
// "ouch": crying girl
S(c("ouch") - 0.1, F(crowd[CRIER], { d: 4.64, d1: 3.92, dy: 0.1, ly: -0.3 }), (lt, d, t) => { placeCrowd(t, { keep: [CRIER] }); const g = crowd[CRIER]; g.face({ eyes: "sad", mouth: "wobble", tears: 1, brows: "sad" }); g.arms[0].rotation.set(-0.4, 0, -0.5); g.arms[1].rotation.set(-0.4, 0, 0.5); return [{ who: g, text: "NOOO!", at: 0.1, size: 54 }]; }, { capY: 1300 });
S(c("let's") - 0.1, F(host, { d: 6.67, yaw: 0.35, yaw1: 0.2, dy: -0.4, ly: -0.6 }), (lt, d, t) => { hostAt(t, { eyes: "happy" }); host.arms[1].rotation.set(-0.9, 0, 0.5); return []; });
S(c("if", 2) - 0.1, F(host, { d: 4.35, d1: 3.48, dy: 0, ly: -0.2 }), (lt, d, t) => { hostAt(t, { eyes: "squint", brows: "angry" }); pointCam(); return []; });
S(c("but") - 0.1, F(host, { d: 8.12, yaw: -0.25, dy: -0.8, ly: -1.2 }), (lt, d, t) => { hostAt(t, { eyes: "happy", brows: "up" }); raiseOne(eio(seg(lt, 0.3, 0.3))); return [{ tag: true, who: host, text: "+1 LIFE", at: c("one") - c("but") + 0.1, col: "#ff6b9a" }]; });
S(c("three") - 0.1, BOARDCAM, boardShot(), { board: "watch", capY: 1150 });
S(c("one", 2) - 0.12, BOARDCAM, boardShot(), { board: "count", capY: 1150 });
S(c("thank") - 0.1, F(host, { d: 6.38, d1: 5.51, dy: -0.4, ly: -0.6 }), (lt, d, t) => { hostAt(t, { eyes: "happy", blush: true }); wave(t); return [{ who: host, text: "THANK YOU!", at: 0.15 }]; });
S(c("april") - 0.12, BOARDCAM, boardShot(), { board: "date", capY: 1150 });
S(c("okay") - 0.1, F(host, { d: 6.96, yaw: -0.4, yaw1: -0.25, dy: -0.4, ly: -0.6 }), (lt, d, t) => { hostAt(t, { eyes: "open" }); host.arms[1].rotation.set(-2.0, 0, -0.25); return []; });
S(c("check") - 0.1, BOARDCAM, boardShot(), { board: "batt", capY: 1150 });
S(c("january") - 0.12, BOARDCAM, boardShot(), { board: "date", capY: 1150 });
S(c("still") - 0.1, F(host, { d: 5.4, d1: 4.6, dy: -0.1, ly: -0.4 }), (lt, d, t) => { hostAt(t, { eyes: "wide", brows: "up" }); return []; });
S(c("tap") - 0.12, BOARDCAM, boardShot(), { board: "share", capY: 1150 });
// survivors cheer
S(c("if", 5) - 0.1, C([0, 6.0, 31], [0, 4.6, 0], [0, 5.8, 28.5], [0, 4.5, 0]), (lt, d, t) => { placeCrowd(t, { cheer: true }); return [{ tag: true, who: crowd[3], text: "LEGENDS!", at: c("legend") - c("if", 5) }]; }, { capY: 520, fov: 44, board: "legend" });
// SHARE HOOK: send to your best friend
S(c("now") - 0.1, BOARDCAM, boardShot(), { board: "send", capY: 1150 });
// pizza
S(c("if", 6) - 0.1, F(host, { d: 6.38, d1: 5.65, dy: -0.6, ly: -0.9 }), (lt, d, t) => { hostAt(t, { eyes: "squint", mouth: "smirk" });
  const k = eout(seg(lt, c("pizza") - c("if", 6) - 0.25, 0.35)); host.arms[0].rotation.set(-1.35 * k, 0, 0.35 * k); host.arms[1].rotation.set(-1.35 * k, 0, -0.35 * k); REF.pizza.visible = k > 0; REF.pizza.scale.setScalar(Math.max(0.001, 0.78 * k)); REF.pizza.position.set(30, 3.1, 1.8); REF.pizza.rotation.set(1.25, 0, 0);
  return [{ who: host, text: "PAY UP!", at: c("pizza") - c("if", 6) + 0.3 }]; });
S(c("comment") - 0.12, BOARDCAM, boardShot(), { board: "comment", capY: 1150 });
SH.sort((a, b) => a.t - b.t);
// ---------------- board (HTML) ----------------
const boardEl = document.getElementById("board"), modesEl = document.getElementById("modes"), plEl = document.getElementById("players"), arrowEl = document.getElementById("arrow"), confEl = document.getElementById("conf");
const NPL = 20;
plEl.innerHTML = Array.from({ length: NPL }, () => '<div class="pl"></div>').join("") + '<div class="cnt">20</div>';
const PL = [...plEl.querySelectorAll(".pl")], CNT = plEl.querySelector(".cnt");
const handSVG = '<svg viewBox="0 0 120 150" width="120" height="150"><path d="M42 10c0-6 5-10 10-10s10 4 10 10v52c2-5 6-8 11-8 6 0 10 4 10 10v4c2-4 6-6 10-6 6 0 10 4 10 10v4c2-3 5-5 9-5 6 0 9 4 9 10v38c0 22-17 36-38 36H64c-12 0-22-6-28-16L8 86c-4-6-2-13 4-16s12-1 16 4l14 18z" fill="#fff" stroke="#222" stroke-width="5" stroke-linejoin="round"/></svg>';
const calHTML = '<div class="cal"><div class="top"></div><div class="num"></div><div class="xs"><i></i><i></i></div></div>';
modesEl.innerHTML = `
<div class="mode" id="m-q">${calHTML}</div>
<div class="mode" id="m-date">${calHTML}</div>
<div class="mode" id="m-watch"><svg class="ring" viewBox="0 0 560 560" style="top:20px"><rect x="250" y="40" width="60" height="50" rx="12" fill="#e8e8ee"/><circle cx="280" cy="310" r="220" fill="#f4f4f8" stroke="#c8c8d2" stroke-width="22"/>${Array.from({ length: 12 }, (_, i) => `<line x1="280" y1="110" x2="280" y2="${i % 3 ? 135 : 150}" stroke="#333" stroke-width="${i % 3 ? 6 : 10}" transform="rotate(${i * 30} 280 310)"/>`).join("")}<line id="wHand" x1="280" y1="310" x2="280" y2="140" stroke="#e8261e" stroke-width="12" stroke-linecap="round"/><circle cx="280" cy="310" r="18" fill="#e8261e"/></svg><div class="big" style="bottom:40px;font-size:96px">3 SECONDS</div></div>
<div class="mode" id="m-count"><svg class="ring" viewBox="0 0 560 560"><circle cx="280" cy="280" r="230" fill="rgba(80,10,0,0.35)" stroke="rgba(255,255,255,0.25)" stroke-width="40"/><circle id="cArc" cx="280" cy="280" r="230" fill="none" stroke="#ffd23f" stroke-width="40" stroke-linecap="round" stroke-dasharray="1445" stroke-dashoffset="1445" transform="rotate(-90 280 280)"/><text id="cNum" x="280" y="372" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="280" fill="#fff" stroke="#9c2a0c" stroke-width="10" paint-order="stroke"></text></svg>
  <div style="position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;align-items:center;gap:22px"><div id="subBtn" style="background:#ff0033;color:#fff;font-weight:900;font-size:62px;padding:18px 44px;border-radius:60px;box-shadow:0 8px 0 #9a0020">SUBSCRIBE</div></div><div class="hand" id="cHand" style="left:690px;top:720px">${handSVG}</div></div>
<div class="mode" id="m-batt"><div class="phone" style="height:700px;background:linear-gradient(#2b2d42,#111)"><div style="position:absolute;top:28px;left:50%;width:120px;height:34px;margin-left:-60px;background:#000;border-radius:20px"></div>
  <div style="position:absolute;left:70px;top:210px;width:270px;height:140px;border:14px solid #fff;border-radius:30px"><div id="bLvl" style="position:absolute;left:10px;top:10px;bottom:10px;width:150px;border-radius:12px;background:#3ddc6a"></div></div><div style="position:absolute;left:354px;top:255px;width:22px;height:50px;background:#fff;border-radius:0 10px 10px 0"></div>
  <div id="bPct" style="position:absolute;left:0;right:0;top:400px;text-align:center;color:#fff;font-weight:900;font-size:150px"></div></div><div class="big" id="bX" style="top:250px;font-size:420px;color:#ff2020;text-shadow:0 10px 0 #7a0000">X</div></div>
<div class="mode" id="m-share"><div class="phone"><div style="position:absolute;inset:0;background:linear-gradient(#ffb36b,#c25a2a 60%,#5a2a10)"></div><div style="position:absolute;left:150px;top:230px;width:140px;height:140px;border-radius:50%;background:#fff3d6"></div><div style="position:absolute;left:206px;top:330px;width:28px;height:200px;background:#2a1408;border-radius:10px"></div>
  ${["M0 0", "", "", ""].map((_, i) => `<div style="position:absolute;right:22px;top:${330 + i * 100}px;width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,0.22)" ${i === 3 ? 'id="shBtn"' : ""}><svg viewBox="0 0 64 64" width="64" height="64">${["<path d='M32 46l-14-13a8 8 0 0 1 14-9 8 8 0 0 1 14 9z' fill='#fff'/>", "<path d='M16 18h32v20H28l-8 8v-8h-4z' fill='#fff'/>", "<path d='M20 16h24v32l-12-8-12 8z' fill='#fff'/>", "<path d='M36 14l16 16-16 16v-9c-12 0-18 4-22 12 1-14 8-22 22-24z' fill='#fff'/>"][i]}</svg></div>`).join("")}
  <div style="position:absolute;left:24px;bottom:60px;width:220px;height:16px;background:#fff;border-radius:8px"></div><div style="position:absolute;left:24px;bottom:30px;width:150px;height:14px;background:rgba(255,255,255,0.7);border-radius:8px"></div>
  <div id="sheet" style="position:absolute;left:0;right:0;bottom:0;height:300px;background:#fff;border-radius:36px 36px 0 0;transform:translateY(320px)"><div style="text-align:center;font-weight:800;font-size:30px;padding-top:24px;color:#222">Share to</div>
    <div style="position:absolute;left:28px;top:90px;display:flex;gap:26px">${["#25d366", "#e4405f", "#1d9bf0", "#fffc00"].map((col, i) => `<div style="text-align:center"><div style="width:74px;height:74px;border-radius:50%;background:${col};position:relative" ${i === 0 ? 'id="app1"' : ""}>${i === 0 ? '<svg viewBox="0 0 74 74" width="74" height="74"><circle cx="37" cy="36" r="19" fill="none" stroke="#fff" stroke-width="5"/><path d="M22 52l4-10 8 6z" fill="#fff"/></svg>' : ""}</div><div style="font-size:16px;font-weight:700;color:#444;margin-top:8px">${["WhatsApp", "Insta", "X", "Snap"][i]}</div></div>`).join("")}</div></div></div>
  <div class="hand" id="sHand" style="left:600px;top:700px">${handSVG}</div><div class="big" id="sX" style="top:200px;font-size:420px;color:#ff2020;text-shadow:0 10px 0 #7a0000">X</div></div>
<div class="mode" id="m-send"><div class="big" style="top:10px;font-size:76px;line-height:1.05">SEND THIS TO<br><span style="color:#ffe14d">YOUR BEST FRIEND</span></div>
  <div style="position:absolute;left:50%;top:300px;width:600px;margin-left:-300px;height:330px">${[0, 1].map((i) => `<div style="position:absolute;left:${i ? 380 : 0}px;top:40px;width:220px;height:220px;border-radius:50%;background:${i ? "#4fd8ff" : "#ffd23f"};box-shadow:0 10px 0 rgba(0,0,0,0.25)"><div style="position:absolute;left:58px;top:80px;width:22px;height:36px;background:#222;border-radius:12px;box-shadow:82px 0 0 #222"></div><div style="position:absolute;left:62px;top:136px;width:96px;height:44px;border:9px solid #222;border-top:none;border-radius:0 0 60px 60px"></div></div>`).join("")}
  <svg id="plane" viewBox="0 0 120 120" width="150" height="150" style="position:absolute;left:225px;top:80px"><path d="M10 60L110 15 80 105 60 70z" fill="#fff" stroke="#222" stroke-width="5" stroke-linejoin="round"/><path d="M60 70L110 15" stroke="#222" stroke-width="5"/></svg></div>
  <div class="big" style="top:560px;font-size:60px">if I guess their birthday...<br><span style="color:#ffe14d;font-size:84px">THEY OWE YOU</span></div></div>
<div class="mode" id="m-comment"><div class="big" style="top:10px;font-size:84px;line-height:1.05">COMMENT<br><span style="color:#ffe14d">YOUR BIRTHDAY</span></div>
  <svg viewBox="0 0 300 260" width="390" height="338" style="position:absolute;left:285px;top:230px"><rect x="40" y="120" width="220" height="110" rx="18" fill="#ff8fc8"/><rect x="40" y="120" width="220" height="30" rx="14" fill="#fff"/><path d="M40 150q27 25 55 0t55 0 55 0 55 0" fill="#fff"/><rect x="60" y="60" width="180" height="70" rx="16" fill="#ffd23f"/><rect x="60" y="60" width="180" height="20" rx="10" fill="#fff"/>${[100, 150, 200].map((x) => `<rect x="${x - 7}" y="18" width="14" height="44" rx="5" fill="#4fd8ff"/><path d="M${x} 0q10 12 0 20q-10-8 0-20z" fill="#ffb020"/>`).join("")}<rect x="20" y="228" width="260" height="16" rx="8" fill="#e0e0ea"/></svg>
  <div style="position:absolute;left:70px;right:70px;top:620px;height:110px;background:#fff;border-radius:60px;box-shadow:0 8px 0 rgba(0,0,0,0.2);display:flex;align-items:center;padding:0 40px;font-size:46px;font-weight:700;color:#222"><span id="cmTxt"></span><span id="cmCur" style="display:inline-block;width:5px;height:52px;background:#1d9bf0;margin-left:4px"></span></div></div>
`;
const M = {}; for (const id of ["q", "date", "watch", "count", "batt", "share", "send", "comment"]) M[id] = document.getElementById("m-" + id);
const calOf = (m) => m.querySelector(".cal");
function setCal(m, month, num, flip, xk) {
  const cal = calOf(m); cal.querySelector(".top").textContent = month; cal.querySelector(".num").textContent = num;
  cal.style.transform = `perspective(1400px) rotateX(${(1 - flip) * -80}deg) scale(${0.85 + 0.15 * flip})`;
  const xs = cal.querySelectorAll(".xs i");
  xs[0].style.transform = `rotate(45deg) scaleX(${clamp(xk * 2, 0, 1)})`; xs[1].style.transform = `rotate(-45deg) scaleX(${clamp(xk * 2 - 1, 0, 1)})`;
}
const ord = (d) => d + (d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th");
let lastMode = null;
function renderBoard(t, mode, lt) {
  // players strip
  const out = outCount(t); PL.forEach((p, i) => p.classList.toggle("x", i >= NPL - out)); CNT.textContent = NPL - out;
  const show = mode && mode !== "legend";
  boardEl.style.opacity = show ? 1 : 0;
  const pop = show ? (lt < 0.18 ? 0.92 + 0.08 * eout(lt / 0.18) : 1) : 1;
  boardEl.style.transform = `scale(${pop})`;
  for (const k in M) M[k].style.display = k === mode ? "block" : "none";
  arrowEl.style.opacity = 0;
  if (!show) return;
  if (mode === "q") { setCal(M.q, "BIRTHDAY", "?", 1, 0); calOf(M.q).style.transform += ` rotate(${Math.sin(t * 9) * 3}deg)`; }
  if (mode === "date") {
    let D = DATES[0]; for (const x of DATES) if (x.t - 0.05 <= t) D = x;
    const k = t - D.t; setCal(M.date, D.m, D.d, eout(clamp((k + 0.05) / 0.22, 0, 1)), clamp((k - 0.45) / 0.25, 0, 1));
  }
  if (mode === "watch") document.getElementById("wHand").setAttribute("transform", `rotate(${lt * 120} 280 310)`);
  if (mode === "count") {
    const T1 = c("one", 2), T2 = c("two"), T3 = c("three", 2); const n = t >= T3 ? 3 : t >= T2 ? 2 : 1;
    document.getElementById("cNum").textContent = n;
    const p = clamp((t - T1) / (T3 + 0.5 - T1), 0, 1); document.getElementById("cArc").setAttribute("stroke-dashoffset", 1445 * (1 - p));
    const tap = seg(t, T3 + 0.2, 0.25); const btn = document.getElementById("subBtn"); btn.textContent = tap > 0.5 ? "SUBSCRIBED" : "SUBSCRIBE"; btn.style.background = tap > 0.5 ? "#888" : "#ff0033"; btn.style.transform = `scale(${1 + 0.06 * Math.sin(t * 10) * (1 - tap)})`;
    const hand = document.getElementById("cHand"); hand.style.transform = `translate(${-40 * eio(seg(t, T1, 0.5))}px, ${-200 + 160 * eio(seg(t, T1, 0.5)) - 20 * Math.sin(Math.PI * tap)}px)`;
  }
  if (mode === "batt") {
    const T7 = c("seven"), TO = c("out", 3); const roll = t < T7 ? Math.floor(t * 18) % 10 : 7;
    const p = document.getElementById("bPct"); p.innerHTML = `4<span style="color:${t >= T7 ? "#ff3030" : "#fff"}">${roll}</span>%`;
    document.getElementById("bLvl").style.width = (60 + 90 * (0.5 + 0.5 * Math.sin(t * 3))) + "px";
    const x = document.getElementById("bX"); const k = seg(t, TO, 0.2); x.style.opacity = k; x.style.transform = `scale(${1.6 - 0.6 * eout(k)})`;
  }
  if (mode === "share") {
    const TS = c("share"), TB = c("button"), TW = c("whatsapp"), TO = c("out", 4);
    const hand = document.getElementById("sHand"); const hk = eio(seg(t, TS - 0.4, 0.4)); const tap = Math.sin(Math.PI * seg(t, TS, 0.25));
    hand.style.transform = `translate(${-40 * hk}px, ${200 - 330 * hk + 18 * tap}px)`; hand.style.opacity = t < TB + 0.3 ? 1 : 1 - seg(t, TB + 0.3, 0.2);
    document.getElementById("shBtn").style.background = tap > 0.1 || t > TS + 0.25 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.22)";
    document.getElementById("sheet").style.transform = `translateY(${320 * (1 - eout(seg(t, TB, 0.35)))}px)`;
    const a1 = document.getElementById("app1"); const hl = seg(t, TW, 0.15); a1.style.boxShadow = hl > 0 ? `0 0 0 ${8 * hl}px #ff2020` : "none"; a1.style.transform = `scale(${1 + 0.15 * hl + 0.05 * Math.sin(t * 14) * hl})`;
    const x = document.getElementById("sX"); const k = seg(t, TO, 0.2); x.style.opacity = k; x.style.transform = `scale(${1.6 - 0.6 * eout(k)})`;
  }
  if (mode === "send") {
    const pl = document.getElementById("plane"); const k = (lt * 0.8) % 1; pl.style.transform = `translate(${-160 + 320 * k}px, ${-60 * Math.sin(Math.PI * k)}px) rotate(${-10 + 20 * k}deg)`; pl.style.opacity = k < 0.1 ? k * 10 : k > 0.9 ? (1 - k) * 10 : 1;
    // arrow to the share button of the app (right side)
    arrowEl.style.opacity = 1; const b = Math.sin(t * 9) * 18;
    arrowEl.innerHTML = '<div style="color:#fff;font-weight:900;font-size:54px;text-align:right;text-shadow:0 4px 0 #000,0 0 12px #000">TAP SHARE</div><svg viewBox="0 0 200 120" width="240" height="144" style="display:block;margin-left:auto"><path d="M10 30 Q120 20 150 90" fill="none" stroke="#ffe14d" stroke-width="16" stroke-linecap="round"/><path d="M118 82 L158 108 L168 60z" fill="#ffe14d"/></svg>';
    arrowEl.style.transform = `translate(${640 + b * 0.6}px, ${1300 + b}px)`;
  }
  if (mode === "comment") {
    const full = "my birthday is..."; const n = Math.floor(clamp((lt - 0.6) * 9, 0, full.length));
    document.getElementById("cmTxt").textContent = full.slice(0, n); document.getElementById("cmCur").style.opacity = Math.floor(t * 3) % 2 ? 1 : 0;
  }
}
// confetti for the survivors
const CONF = []; { const cols = ["#ff4f9a", "#ffd23f", "#4fd8ff", "#8fd14f", "#ffffff", "#b56fff"]; let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 90; i++) { const d = document.createElement("i"); d.style.background = cols[i % cols.length]; confEl.appendChild(d); CONF.push({ d, x: r() * 1080, sp: 500 + r() * 500, ph: r() * 6.28, d0: r() * 2200, rot: r() * 600 }); } }
function renderConf(on, lt) { for (const p of CONF) { if (!on) { p.d.style.opacity = 0; continue; } const y = -60 - p.d0 * 0.6 + lt * p.sp; p.d.style.opacity = 1; p.d.style.transform = `translate(${p.x + Math.sin(lt * 3 + p.ph) * 40}px, ${y}px) rotate(${p.rot + lt * 300}deg)`; } }
// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"]/g, ""), low = clean.toLowerCase();
    const t = KEEP_CASE.has(low) ? (low === "whatsapp" ? "WhatsApp" : clean[0].toUpperCase() + clean.slice(1).toLowerCase()) : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [], TAGS = [];
function tagEl(i) { if (!TAGS[i]) { const d = document.createElement("div"); d.className = "tag"; bubLayer.appendChild(d); TAGS[i] = d; } return TAGS[i]; }
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.pizza.visible = false; for (const p of REF.puffs) p.visible = false;
  const res = sh.fn(lt, d, t) || [];
  for (const ch of CH) if (ch.root.visible) ch.root.updateMatrixWorld(true);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  composer.render();
  renderBoard(t, sh.board, lt);
  renderConf(sh.board === "legend", lt);
  let n = 0, nt = 0;
  for (const b of res) {
    if (!b.text) continue;
    if (b.tag) {
      const el = tagEl(nt++), k = lt - b.at; const p = project(headC(b.who).add(V(0, 1.9 * b.who.scale, 0)));
      el.textContent = b.text; el.style.color = b.col || "#ffe14d";
      const w = el.offsetWidth || 200, rise = clamp(k, 0, 1.5) * 38, pop = k < 0 ? 0 : k < 0.15 ? 0.5 + (k / 0.15) * 0.5 : 1;
      el.style.transform = `translate(${clamp(p[0] - w / 2, 20, 1060 - w)}px, ${clamp(p[1] - 70 - rise, 200, 1700)}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
      continue;
    }
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 200, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  for (let j = nt; j < TAGS.length; j++) TAGS[j].style.opacity = 0;
  capEl.style.top = sh.capY + "px";
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  buildSet();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
