// EPISODE "TON ANNIVERSAIRE" (FR) — game-show elimination format, Roblox-style studio.
// Studio + bleachers + R6 audience + host + giant LED screen. Everything is a pure function of t.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { V, clamp, lerp, seg, eio, eout, rng, rbox, box, cyl, sph, ctex, std } from "./sb.js";
import { makeChar } from "./char.js";

const { W, cue, DUR } = window.EP;
const KEEP_CASE = new Set(["snapchat"]);
const HILITE = new Set(["elimine", "elimines", "abonne", "survivant", "like", "1%", "99%"]);
const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
const FONT = (w, s) => `${w} ${s}px Montserrat, sans-serif`;

// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color("#1a0f2e");
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 400);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.7;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
composer.addPass(gtao);
composer.addPass(new OutputPass());

const hemi = new THREE.HemisphereLight("#e3f6ff", "#e9d6a6", 1.5); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff4de", 2.7); key.castShadow = true;
key.position.set(18, 34, 28); key.target.position.set(0, 3, -4);
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 });
scene.add(key); scene.add(key.target);
const fill = new THREE.PointLight("#fff0dd", 40, 40, 1.2); fill.position.set(0, 9, 16); scene.add(fill);
// sky
scene.background = ctex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3fa9f5"); gr.addColorStop(0.55, "#8fd3ff"); gr.addColorStop(1, "#e6f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog("#cfeeff", 70, 190);

// ---------------- island set ----------------
const HOST_Z = 6.5;
const STUDIO = new THREE.Group(); scene.add(STUDIO);
const ADD = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; STUDIO.add(m); return m; };
const glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, toneMapped: false });
const planks = (c1, c2, rep) => ctex(256, 256, (g, w, h) => { const r = rng(5); for (let i = 0; i < 8; i++) { g.fillStyle = r() > 0.5 ? c1 : c2; g.fillRect(0, i * 32, w, 32); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, i * 32 + 30, w, 2); g.strokeStyle = "rgba(0,0,0,0.07)"; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, i * 32 + 8 + k * 7 + r() * 3); g.lineTo(w, i * 32 + 8 + k * 7 + r() * 3); g.stroke(); } g.fillStyle = "rgba(0,0,0,0.25)"; const x = (r() * w) | 0; g.fillRect(x, i * 32, 2, 30); } }, { repeat: rep });
const woodM = (rep = [2, 1]) => new THREE.MeshStandardMaterial({ map: planks("#c98f52", "#b77d43", rep), roughness: 0.75 });
const strawTex = ctex(256, 256, (g, w, h) => { g.fillStyle = "#d9b45a"; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 900; i++) { g.strokeStyle = r() > 0.5 ? "rgba(140,95,30,0.5)" : "rgba(255,230,150,0.5)"; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 18 + r() * 10); g.stroke(); } }, { repeat: [3, 2] });
const strawM = new THREE.MeshStandardMaterial({ map: strawTex, roughness: 0.9 });

// sea (animated texture)
const seaTex = ctex(512, 512, (g, w, h) => { g.fillStyle = "#24c3d8"; g.fillRect(0, 0, w, h); const r = rng(11); for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(255,255,255,${0.15 + r() * 0.25})`; g.lineWidth = 3; const x = r() * w, y = r() * h, l = 20 + r() * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); } }, { repeat: [14, 14] });
const sea = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: seaTex, color: "#9ff2ff", roughness: 0.15, metalness: 0.1 }));
sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; ADD(sea, 0, -0.7, 0);
const shallow = new THREE.Mesh(new THREE.RingGeometry(33, 46, 96), new THREE.MeshBasicMaterial({ color: "#8ff0e6", transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }));
shallow.rotation.x = -Math.PI / 2; ADD(shallow, 0, -0.62, -2);
// sand island
const sandTex = ctex(512, 512, (g, w, h) => { g.fillStyle = "#f3dca4"; g.fillRect(0, 0, w, h); const r = rng(21); for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? "rgba(190,150,90,0.35)" : "rgba(255,250,230,0.5)"; g.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [10, 10] });
const sand = new THREE.Mesh(new THREE.CylinderGeometry(34, 38, 1.3, 96), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95 }));
sand.receiveShadow = true; ADD(sand, 0, -0.65, -2);

// host deck
const deck = cyl(5, 5.2, 0.4, woodM([3, 1]), 48); ADD(deck, 0, 0.2, 6.5);
const deckTop = new THREE.Mesh(new THREE.CircleGeometry(4.95, 48), new THREE.MeshStandardMaterial({ map: planks("#d39a5c", "#c18748", [3, 3]), roughness: 0.7 }));
deckTop.rotation.x = -Math.PI / 2; deckTop.receiveShadow = true; ADD(deckTop, 0, 0.405, 6.5);
for (let k = 0; k < 4; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 12, 24), std(k % 2 ? "#ffffff" : "#ff3b3b", { roughness: 0.4 })); ring.rotation.x = -Math.PI / 2; const a = Math.PI / 4 + k * Math.PI / 2; ADD(ring, Math.cos(a) * 5.6, 0.2, 6.5 + Math.sin(a) * 5.6); }

// palms
function palm(h, lean, seed) {
  const g = new THREE.Group(), r = rng(seed);
  const trunkM = new THREE.MeshStandardMaterial({ map: ctex(64, 256, (c, w, hh) => { c.fillStyle = "#9c6b3c"; c.fillRect(0, 0, w, hh); c.fillStyle = "#7d5229"; for (let i = 0; i < 16; i++) c.fillRect(0, i * 16, w, 4); }), roughness: 0.9 });
  const N = 9; let x = 0, y = 0, top = V(0, 0, 0);
  for (let i = 0; i < N; i++) { const s = cyl(0.42 - i * 0.025, 0.46 - i * 0.025, h / N + 0.05, trunkM, 12); const u = i / N; const nx = lean * u * u * h * 0.35; s.position.set(nx, y + h / N / 2, 0); s.rotation.z = -lean * u * 0.7; g.add(s); y += h / N; top.set(nx, y, 0); }
  const leafM = std(["#3fbf4a", "#35ad43", "#4cd15a"][seed % 3], { roughness: 0.6, side: THREE.DoubleSide });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + r() * 0.3;
    const leaf = new THREE.Group();
    for (let j = 0; j < 5; j++) { const b = box(0.9 - j * 0.12, 0.08, 1.2, leafM); b.position.set(0, -j * j * 0.07, 0.6 + j * 1.05); b.rotation.x = j * 0.12; leaf.add(b); }
    leaf.position.copy(top); leaf.rotation.y = a; leaf.rotation.x = -0.25; g.add(leaf);
  }
  for (let k = 0; k < 3; k++) { const c = sph(0.32, std("#6b4423")); c.position.set(top.x + Math.cos(k * 2.1) * 0.4, top.y - 0.35, Math.sin(k * 2.1) * 0.4); g.add(c); }
  return g;
}
for (const [x, z, h, l, s] of [[-19, -10, 15, 0.6, 1], [-25, -2, 12, 0.9, 2], [-22, 8, 10, 0.7, 3], [19, -11, 16, -0.6, 4], [24, -1, 12, -0.9, 5], [22, 9, 10, -0.7, 6], [-12, -24, 13, 0.3, 7], [13, -24, 14, -0.3, 8], [-30, -16, 14, 0.5, 9], [30, -16, 13, -0.5, 10]]) ADD(palm(h, l, s), x, 0, z, (s * 1.3) % 6.28);
// straw huts
function hut(s) {
  const g = new THREE.Group();
  const wall = cyl(3, 3, 4, woodM([4, 1]), 24); wall.position.y = 2; g.add(wall);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6), std("#4a2c14")); door.position.set(0, 1.3, 3.01); g.add(door);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 3.4, 24), strawM); roof.position.y = 5.6; roof.castShadow = true; g.add(roof);
  g.scale.setScalar(s); return g;
}
ADD(hut(1.1), -24, 0, -9, 0.5); ADD(hut(1), 25, 0, -8, -0.5);
// distant islands
for (const [x, z, r] of [[-70, -120, 14], [60, -110, 10], [120, -60, 16], [-120, -50, 12]]) {
  const is = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std("#3ea84a", { roughness: 0.9 })); is.scale.y = 0.45; ADD(is, x, -0.7, z);
  const bs = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.15, 0.8, 32), std("#f3dca4")); ADD(bs, x, -0.6, z);
}

// bleachers (wooden)
const TIERS = 5, COLS = 7, SP = 3.0;
const seat = (i, j) => ({ x: (j - (COLS - 1) / 2) * SP, y: 0.3 + i * 1.45, z: -2.2 - i * 2.8 });
for (let i = 0; i < TIERS; i++) {
  const s = seat(i, 0), top = s.y;
  const b = rbox(COLS * SP + 2, top, 2.8, woodM([6, 1]), 0.05); ADD(b, 0, top / 2, s.z);
  const edge = box(COLS * SP + 2, 0.18, 0.18, std("#8a5a2b")); ADD(edge, 0, top - 0.09, s.z + 1.42);
  for (const sx of [-1, 1]) { const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), std(i % 2 ? "#ff3b3b" : "#ffd23f", { side: THREE.DoubleSide })); ADD(flag, sx * (COLS * SP / 2 + 0.6), top + 2.2, s.z + 1.2); const pole = cyl(0.05, 0.05, 2.6, std("#5a3a1a"), 8); ADD(pole, sx * (COLS * SP / 2 + 0.15), top + 1.3, s.z + 1.2); }
}
const backBlock = rbox(COLS * SP + 2, 6.4, 3.2, woodM([6, 2]), 0.05); ADD(backBlock, 0, 3.2, -16.4);

// podium textures
const podTex = {};
function podiumTex(c, x) {
  const k = c + x; if (podTex[k]) return podTex[k];
  return (podTex[k] = ctex(256, 200, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c); gr.addColorStop(1, new THREE.Color(c).multiplyScalar(0.7).getStyle()); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    if (x) { g.strokeStyle = "#fff"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(80, 50); g.lineTo(176, 150); g.moveTo(176, 50); g.lineTo(80, 150); g.stroke(); }
    else { g.strokeStyle = "#ff3b3b"; g.lineWidth = 22; g.beginPath(); g.arc(w / 2, h / 2, 46, 0, 7); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 22; g.setLineDash([24, 48]); g.beginPath(); g.arc(w / 2, h / 2, 46, 0, 7); g.stroke(); g.setLineDash([]); }
  }));
}

// ---------------- characters ----------------
const CH = [];
// hawaiian shirt with flowers + open collar
const hawaii = (g, w, h) => {
  const r = rng(17);
  for (let i = 0; i < 14; i++) { const x = r() * w, y = 30 + r() * (h - 40), s = 12 + r() * 10; g.fillStyle = "#2f9e44"; g.beginPath(); g.ellipse(x + s, y + s * 0.6, s * 1.1, s * 0.45, 0.6, 0, 7); g.fill(); g.fillStyle = r() > 0.5 ? "#ffffff" : "#ffe14a"; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7, s * 0.55, 0, 7); g.fill(); } g.fillStyle = "#ff3b6b"; g.beginPath(); g.arc(x, y, s * 0.35, 0, 7); g.fill(); }
  g.fillStyle = "#f0c49a"; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w / 2, h * 0.3); g.lineTo(w * 0.64, 0); g.fill();
  g.fillStyle = "#ffffff"; for (const y of [110, 160, 210]) { g.beginPath(); g.arc(w / 2, y, 7, 0, 7); g.fill(); }
};
const strawHat = (head) => { const m = new THREE.MeshStandardMaterial({ map: strawTex, roughness: 0.85 }); const top = cyl(0.62, 0.7, 0.55, m, 28); top.position.y = 1.72; head.add(top); const brim = cyl(1.25, 1.25, 0.08, m, 32); brim.position.set(0, 1.47, 0.05); head.add(brim); const band = cyl(0.71, 0.71, 0.14, std("#ff3b6b"), 28); band.position.y = 1.55; head.add(band); };
const host = makeChar({ skin: "#f0c49a", hair: "curly", hairColor: "#d9653b", glasses: true, shirtColor: "#ff7a2f", shirt: hawaii, sleeves: "short", pants: "#2fb6c9", shoes: "#ffffff", hat: strawHat, seed: 5 });

CH.push(host); STUDIO.add(host.root);
// microphone in the right hand
const mic = new THREE.Group();
{ const h = cyl(0.13, 0.09, 1.0, std("#1b1b1f", { roughness: 0.3, metalness: 0.4 }), 20); h.position.y = 0.35; mic.add(h);
  const b = sph(0.3, std("#b9bcc6", { roughness: 0.25, metalness: 0.8 })); b.position.y = 0.95; mic.add(b);
  const r = cyl(0.17, 0.17, 0.12, glow("#ff3fb4"), 20); r.position.y = 0.68; mic.add(r); }
mic.position.set(0, 0.1, 0.25); host.hands[0].add(mic);

const SKINS = ["#f2c8a0", "#e0a878", "#c98e62", "#8d5a3b", "#f5d6b8", "#b8784c", "#ffe0c4"];
const SHIRTS = ["#ff5d8f", "#ffd23f", "#3ec1ff", "#7cdb5a", "#b07cff", "#ff8a3d", "#ffffff", "#ff4747", "#2fd3b0", "#5f7bff"];
const HAIRS = ["short", "long", "pigtails", "spiky", "curly", "bun", "slick"];
const HC = ["#3b2414", "#f2bd4b", "#111111", "#8a4b23", "#d9653b", "#5b3421", "#f7e6a8", "#6a3fbf"];
const PODC = ["#ff3fb4", "#3fd8ff", "#ffd23f", "#7cdb5a", "#b07cff"];
const AUD = [];
{
  const r = rng(42);
  for (let i = 0; i < TIERS; i++) for (let j = 0; j < COLS; j++) {
    const hair = HAIRS[Math.floor(r() * HAIRS.length)];
    const sc = SHIRTS[Math.floor(r() * SHIRTS.length)];
    const pattern = Math.floor(r() * 4);
    const pc = ["#ffffff", "#111111", "#ffd23f", "#ff3fb4"][Math.floor(r() * 4)];
    const shirt = (g, w, h) => {
      g.fillStyle = sc === "#ffffff" ? "#ff3fb4" : "rgba(255,255,255,0.85)";
      if (pattern === 0) for (let k = 0; k < 5; k++) g.fillRect(0, 50 + k * 40, w, 12);
      else if (pattern === 1) { g.font = FONT(900, 120); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("★", w / 2, h / 2 + 10); }
      else if (pattern === 2) { g.beginPath(); g.arc(w / 2, h / 2 + 10, 50, 0, 7); g.fill(); g.fillStyle = sc; g.beginPath(); g.arc(w / 2, h / 2 + 10, 28, 0, 7); g.fill(); }
      else { g.font = FONT(900, 70); g.textAlign = "center"; g.fillText(String((i * COLS + j) % 10 + 1), w / 2, h / 2 + 34); }
    };
    const hatR = r();
    const ch = makeChar({ lite: true, skin: SKINS[Math.floor(r() * SKINS.length)], hair, hairColor: HC[Math.floor(r() * HC.length)], bow: pc, lashes: hair === "pigtails" || hair === "long" || hair === "bun",
      shirtColor: sc, shirt, sleeves: r() > 0.5 ? "short" : "long", pants: ["#2c3e63", "#3a3a3a", "#6fa8e8", "#5b3a29"][Math.floor(r() * 4)], shoes: "#ffffff", glasses: r() > 0.85,
      hat: hatR > 0.82 ? (head) => { const m = std(PODC[(i + j) % 5]); const c = cyl(0.62, 0.66, 0.5, m, 24); c.position.y = 1.62; head.add(c); const brim = cyl(0.95, 0.95, 0.08, m, 24); brim.position.set(0, 1.4, 0.2); head.add(brim); } : null });
    const s = seat(i, j);
    const podMat = new THREE.MeshStandardMaterial({ map: podiumTex(PODC[(i + j) % 5], false), emissive: "#ffffff", emissiveMap: podiumTex(PODC[(i + j) % 5], false), emissiveIntensity: 0.35, roughness: 0.4 });
    const pod = rbox(2.3, 1.75, 1.0, std("#f4f0ff", { roughness: 0.35 }), 0.12); ADD(pod, s.x, s.y + 0.875, s.z + 1.0);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.45), podMat); ADD(face, s.x, s.y + 0.86, s.z + 1.51);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 1.02), glow(PODC[(i + j) % 5])); ADD(lamp, s.x, s.y + 1.78, s.z + 1.0);
    STUDIO.add(ch.root);
    const a = { ch, i, j, s, podMat, color: PODC[(i + j) % 5], phase: r() * 6.28, look: [(r() - 0.5) * 0.8, 0], idx: i * COLS + j };
    AUD.push(a); CH.push(ch);
  }
}
const A = (i, j) => AUD[i * COLS + j];

// ---------------- giant screen (bamboo + tiki totems) ----------------
const SCR = { x: 0, y: 15, z: -16.2, w: 11, h: 15 };
const frame = rbox(SCR.w + 0.8, SCR.h + 0.8, 0.5, std("#2a1a0c", { roughness: 0.6 }), 0.2); ADD(frame, SCR.x, SCR.y, SCR.z - 0.3);
const bambooM = new THREE.MeshStandardMaterial({ map: ctex(64, 256, (g, w, h) => { g.fillStyle = "#d8b45c"; g.fillRect(0, 0, w, h); g.fillStyle = "#a9842f"; for (let i = 0; i < 5; i++) g.fillRect(0, i * 52, w, 6); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.2)"); gr.addColorStop(0.5, "rgba(255,255,255,0.15)"); gr.addColorStop(1, "rgba(0,0,0,0.2)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), roughness: 0.6 });
const bam = (len, r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16), bambooM); m.castShadow = true; return m; };
for (const sx of [-1, 1]) { const p = bam(SCR.h + 2, 0.32); ADD(p, sx * (SCR.w / 2 + 0.5), SCR.y, SCR.z + 0.05); }
for (const sy of [-1, 1]) { const p = bam(SCR.w + 2, 0.3); p.rotation.z = Math.PI / 2; ADD(p, SCR.x, SCR.y + sy * (SCR.h / 2 + 0.45), SCR.z + 0.1); }
// thatched A roof
for (const sx of [-1, 1]) { const r = rbox(8.6, 0.5, 2.4, strawM, 0.15); r.rotation.z = sx * -0.55; ADD(r, sx * 3.5, SCR.y + SCR.h / 2 + 2.4, SCR.z + 0.2); }
// tiki totems on both sides
const TIKI = ["#ff6b6b", "#ffd23f", "#3ec1ff", "#7cdb5a", "#b07cff", "#ff8a3d"];
const tikiTex = (c, k) => ctex(128, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, h - 10, w, 10); g.fillStyle = "#fff"; g.fillRect(24, 34, 30, 26); g.fillRect(74, 34, 30, 26); g.fillStyle = "#222"; g.fillRect(34, 42, 12, 14); g.fillRect(84, 42, 12, 14); g.fillStyle = "#222"; if (k % 3 === 0) g.fillRect(36, 84, 56, 16); else if (k % 3 === 1) { g.beginPath(); g.arc(64, 84, 22, 0, Math.PI); g.fill(); } else { g.fillRect(40, 80, 48, 26); g.fillStyle = "#fff"; g.fillRect(44, 82, 40, 8); } });
for (const sx of [-1, 1]) for (let k = 0; k < 8; k++) {
  const c = TIKI[(k * 2 + (sx > 0 ? 1 : 0)) % TIKI.length], m = std(c, { roughness: 0.55 });
  const face = new THREE.MeshStandardMaterial({ map: tikiTex(c, k + (sx > 0 ? 1 : 0)), roughness: 0.55 });
  const b = rbox(1.7, 1.75, 1.6, [m, m, m, m, face, m], 0.18); ADD(b, sx * (SCR.w / 2 + 1.75), 7.8 + k * 1.9, SCR.z + 0.1);
}
const scrCanvas = document.createElement("canvas"); scrCanvas.width = 660; scrCanvas.height = 900;
const scrTex = new THREE.CanvasTexture(scrCanvas); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 8;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCR.w, SCR.h), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
ADD(screen, SCR.x, SCR.y, SCR.z + 0.01);

// ---------------- confetti ----------------
const CONF_N = 700;
const conf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.04, 0.32), new THREE.MeshBasicMaterial({ toneMapped: false }), CONF_N);
conf.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
{ const r = rng(9), cols = ["#ff3fb4", "#3fd8ff", "#ffd23f", "#7cdb5a", "#ffffff", "#ff5d5d"].map((c) => new THREE.Color(c)); for (let i = 0; i < CONF_N; i++) conf.setColorAt(i, cols[Math.floor(r() * cols.length)]); }
conf.frustumCulled = false; scene.add(conf);
const confM = new THREE.Matrix4(), confQ = new THREE.Quaternion(), confE = new THREE.Euler(), confS = new THREE.Vector3(1, 1, 1), confP = new THREE.Vector3();

// ---------------- timeline data ----------------
const c = cue;
const T = {
  si1: c("si", 1), tes1: c("t", 1), d12: c("12"), d25: c("25"), d7: c("7"), ok1: c("ok", 1),
  si2: c("si", 2), tes2: c("t", 3), mais: c("mais"), et1: c("et", 1), n1: c("1", 1), n2: c("2", 1), n3: c("3", 2), merci: c("merci", 1),
  d1: c("1er"), d14: c("14"), d30: c("30"), ok2: c("ok", 2), reste: c("reste"), et2: c("et", 2), si3: c("si", 3), elim3: c("elimine", 3),
  d18: c("18"), d3: c("3", 3), d21: c("21"), ok3: c("ok", 3), appuie: c("appuie"), scroll: c("scroll"), clique: c("clique"), si4: c("si", 4),
  snap: c("snapchat"), elim4: c("elimine", 4), ok4: c("ok", 4), abonne: c("abonne", 2), like: c("like"), merci2: c("merci", 2),
};
// eliminations: [time, tier, col]
const ELIM = [
  [c("elimine", 1) + 0.05, 3, 5],
  [T.d25 + 0.3, 4, 3],
  [c("elimine", 2) + 0.05, 0, 5], [c("elimine", 2) + 0.2, 1, 1],
  [T.d30 + 0.3, 4, 1],
  [T.elim3 + 0.05, 2, 5],
  [T.d18 + 0.3, 4, 5],
  [T.elim4 + 0.05, 1, 3], [T.elim4 + 0.2, 0, 3], [T.elim4 + 0.35, 3, 2],
].map(([t, i, j]) => ({ t, a: A(i, j) }));
for (const e of ELIM) e.a.out = e.t;
const PCT = [[0, 100], [c("elimine", 1), 86], [T.d25 + 0.3, 74], [c("elimine", 2), 55], [T.d30 + 0.3, 44], [T.elim3, 32], [T.d18 + 0.3, 24], [T.elim4, 8], [c("toujours"), 1]];
const pctAt = (t) => { let p = 100; for (const [a, v] of PCT) if (t >= a) p = v; return p; };

// ---------------- screen drawing ----------------
const MONTH_C = { "SEPTEMBRE": "#e0663b", "MARS": "#57c23a",  "AOÛT": "#ff3f6c", "JANVIER": "#3f8cff", "MAI": "#2fbf71", "DÉCEMBRE": "#e23b3b", "TON ANNIV": "#ff3f6c", "FÉVRIER": "#b05cff", "JUILLET": "#ff9b22", "OCTOBRE": "#ff6a2a", "JUIN": "#18b8c9", "MARS": "#57c23a" };
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ctext(g, s, x, y, size, color, weight = 900, font) { g.font = font ? `${size}px ${font}` : FONT(weight, size); g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); }
function bg(g, w, h, c1 = "#2a0f4f", c2 = "#120725") { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
function header(g, w, pct) {
  g.fillStyle = "rgba(0,0,0,0.45)"; rr(g, 24, 22, w - 48, 74, 22); g.fill();
  ctext(g, "EN VIE", 104, 60, 30, "#fff");
  const bx = 170, bw = w - 170 - 150; g.fillStyle = "rgba(255,255,255,0.15)"; rr(g, bx, 46, bw, 28, 14); g.fill();
  const col = pct > 50 ? "#3ee07a" : pct > 20 ? "#ffcf2a" : "#ff3b4f"; g.fillStyle = col; rr(g, bx, 46, Math.max(28, bw * pct / 100), 28, 14); g.fill();
  ctext(g, pct + "%", w - 88, 61, 44, col);
}
function calendar(g, w, h, day, month) {
  const x = 120, y = 220, cw = w - 240, chh = 470;
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, x + 10, y + 18, cw, chh, 40); g.fill();
  g.fillStyle = "#fff"; rr(g, x, y, cw, chh, 40); g.fill();
  g.save(); rr(g, x, y, cw, chh, 40); g.clip(); g.fillStyle = MONTH_C[month] || "#ff3f6c"; g.fillRect(x, y, cw, 130); g.restore();
  for (const s of [-1, 1]) { g.fillStyle = "#ddd"; rr(g, w / 2 + s * 110 - 16, y - 36, 32, 76, 16); g.fill(); }
  ctext(g, month, w / 2, y + 70, month.length > 6 ? 62 : 74, "#fff");
  if (day === "?") { ctext(g, "🎂", w / 2, y + 290, 190, "#000", 400, EMO); ctext(g, "?", w / 2 + 140, y + 200, 110, "#ff3f6c"); }
  else ctext(g, day, w / 2, y + 300, 250, "#1b1b22");
}
function phone(g, w, h, st) {
  // vertical video UI (generic)
  const x = 90, y = 150, pw = w - 180, ph = h - 200;
  g.fillStyle = "#0d0d12"; rr(g, x - 14, y - 14, pw + 28, ph + 28, 54); g.fill();
  g.save(); rr(g, x, y, pw, ph, 42); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + ph); gr.addColorStop(0, "#5b2a86"); gr.addColorStop(0.55, "#ff9a5a"); gr.addColorStop(1, "#2a1446"); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
  g.fillStyle = "#fff2c8"; g.beginPath(); g.arc(x + pw * 0.42, y + ph * 0.42, 80, 0, 7); g.fill();
  g.fillStyle = "#24123d"; g.beginPath(); g.moveTo(x, y + ph * 0.7); g.lineTo(x + pw * 0.35, y + ph * 0.5); g.lineTo(x + pw * 0.7, y + ph * 0.66); g.lineTo(x + pw, y + ph * 0.55); g.lineTo(x + pw, y + ph); g.lineTo(x, y + ph); g.fill();
  g.fillStyle = "rgba(255,255,255,0.85)"; rr(g, x + 30, y + ph - 120, 260, 22, 11); g.fill(); rr(g, x + 30, y + ph - 82, 190, 18, 9); g.fill();
  // right rail icons
  const rx = x + pw - 64, icons = [["♥", 0], ["💬", 1], ["🔖", 2], ["➦", 3]];
  for (const [ic, k] of icons) {
    const iy = y + 250 + k * 110, hi = st.hi === k;
    g.fillStyle = hi ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.25)"; g.beginPath(); g.arc(rx, iy, hi ? 50 : 42, 0, 7); g.fill();
    if (ic === "♥" || ic === "➦") ctext(g, ic, rx, iy + 2, 56, "#fff"); else ctext(g, ic, rx, iy + 2, 46, "#fff", 400, EMO);
  }
  if (st.emoji) {
    const em = ["😂", "😍", "👍", "😭", "🔥"], ex = x + 40, ey = y + 360 + 110 - 120, sc = st.emoji;
    g.fillStyle = "rgba(255,255,255,0.95)"; rr(g, ex, ey - 50, (pw - 130) * sc, 100, 50); g.fill();
    g.save(); rr(g, ex, ey - 50, (pw - 130) * sc, 100, 50); g.clip();
    em.forEach((e, i) => { const big = st.pick === i; if (big) { g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(ex + 60 + i * 76, ey, 44, 0, 7); g.fill(); } ctext(g, e, ex + 60 + i * 76, ey + 3, big ? 70 : 54, "#000", 400, EMO); });
    g.restore();
  }
  if (st.sheet != null) {
    const sy = y + ph * 0.42; g.fillStyle = "#fff"; rr(g, x, sy, pw, 360, 36); g.fill();
    ctext(g, "Partager", x + pw / 2, sy + 44, 34, "#222", 800);
    const apps = [["#25d366", "💬"], ["#3b82f6", "✉️"], ["#ff4f7b", "📷"], ["#8b5cf6", "🔗"], ["#f59e0b", "📝"], ["#10b981", "📤"], ["#64748b", "•••"]];
    const off = -st.sheet * 330;
    apps.forEach(([col, ic], i) => {
      const ax = x + 70 + i * 116 + off; if (ax < x - 60 || ax > x + pw + 60) return;
      const plus = i === apps.length - 1; const hl = plus && st.tapPlus;
      g.fillStyle = hl ? "#ffe14a" : col; g.beginPath(); g.arc(ax, sy + 150, hl ? 52 : 46, 0, 7); g.fill();
      if (plus) ctext(g, "•••", ax, sy + 146, 34, "#fff"); else ctext(g, ic, ax, sy + 152, 44, "#000", 400, EMO);
      ctext(g, plus ? "Plus" : "", ax, sy + 230, 30, "#222", 800);
    });
  }
  g.restore();
  if (st.finger) { const [fx, fy, p] = st.finger; ctext(g, "👆", fx, fy + 70 - p * 14, 120 - p * 10, "#000", 400, EMO); }
}
function apps3(g, w, h, st) {
  
  const items = [["#25d366", "💬", "Messages"], ["#3b82f6", "✉️", "E-mail"], st.reveal ? ["#fffc00", "", "Snapchat"] : ["#8b5cf6", "?", "???"]];
  items.forEach(([col, ic, lab], i) => {
    const x = w / 2, y = 330 + i * 190, hl = i === 2;
    g.fillStyle = hl ? "rgba(255,225,74,0.25)" : "rgba(255,255,255,0.08)"; rr(g, 70, y - 80, w - 140, 160, 34); g.fill();
    if (hl) { g.strokeStyle = "#ffe14a"; g.lineWidth = 8; rr(g, 70, y - 80, w - 140, 160, 34); g.stroke(); }
    ctext(g, String(i + 1), 130, y, 64, "#fff");
    g.fillStyle = col; rr(g, 190, y - 60, 120, 120, 30); g.fill();
    if (ic === "?") ctext(g, "?", 250, y + 4, 80, "#fff"); else if (ic) ctext(g, ic, 250, y + 4, 64, "#000", 400, EMO);
    else { g.fillStyle = "#fff"; g.beginPath(); g.arc(250, y - 6, 30, Math.PI, 0); g.lineTo(280, y + 30); g.lineTo(220, y + 30); g.closePath(); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 5; g.stroke(); }
    g.font = FONT(800, 52); g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(lab, 340, y + 2);
  });
  if (st.stamp) {
    g.save(); g.translate(w / 2, 760); g.rotate(-0.14); g.scale(st.stamp, st.stamp);
    g.strokeStyle = "#ff2244"; g.lineWidth = 14; rr(g, -250, -70, 500, 140, 24); g.stroke(); ctext(g, "ÉLIMINÉ", 0, 4, 92, "#ff2244"); g.restore();
  }
}
// what the screen shows at time t -> [key, draw]
function screenState(t) {
  const P = pctAt(t);
  const H = (fn, k) => [k + "|" + P, (g, w, h) => { bg(g, w, h, "#1f8078", "#0e4a45"); fn(g, w, h); header(g, w, P); }];
  const q = (x) => Math.round(x * 20) / 20;
  const date = (d, m, x) => H((g, w, h) => { calendar(g, w, h, d, m); if (x) { g.strokeStyle = "#ff2244"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(170, 300); g.lineTo(490, 640); g.moveTo(490, 300); g.lineTo(170, 640); g.stroke(); } }, "date" + d + m + x);
  const OK = () => H((g, w) => { ctext(g, "✅", w / 2, 430, 220, "#000", 400, EMO); ctext(g, "SUIVANT", w / 2, 640, 90, "#fff"); }, "ok");
  if (t < T.d12 - 0.08) return date("?", "TON ANNIV");
  if (t < T.d25 - 0.08) return date("12", "MARS");
  if (t < T.d7 - 0.08) return date("25", "DÉCEMBRE", t >= T.d25 + 0.3);
  if (t < T.ok1 - 0.08) return date("7", "JUILLET");
  if (t < T.si2 - 0.1) return OK();
  if (t < T.mais - 0.1) return H((g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 420, 170, 0, 7); g.fill(); ctext(g, "🙂", w / 2, 410, 200, "#000", 400, EMO); g.fillStyle = "#ff2d55"; g.beginPath(); g.arc(w / 2, 590, 62, 0, 7); g.fill(); ctext(g, "+", w / 2, 584, 110, "#fff"); ctext(g, "ABONNÉ ?", w / 2, 760, 84, "#fff"); }, "sub");
  if (t < T.et1 - 0.08) return H((g, w) => { ctext(g, "❤️", w / 2, 430, 280, "#000", 400, EMO); ctext(g, "1 VIE", w / 2, 680, 110, "#fff"); }, "life");
  if (t < T.n1 - 0.1) return H((g, w) => { ctext(g, "⏱️", w / 2, 450, 300, "#000", 400, EMO); ctext(g, "3 SECONDES", w / 2, 720, 80, "#fff"); }, "watch");
  if (t < T.merci - 0.1) {
    const n = t < T.n2 - 0.05 ? 1 : t < T.n3 - 0.05 ? 2 : 3, a0 = n === 1 ? T.n1 : n === 2 ? T.n2 : T.n3, p = q(clamp((t - a0 + 0.1) / 0.45, 0, 1));
    return H((g, w) => { g.strokeStyle = "rgba(255,255,255,0.15)"; g.lineWidth = 34; g.beginPath(); g.arc(w / 2, 470, 210, 0, 7); g.stroke(); g.strokeStyle = "#ffd23f"; g.lineCap = "round"; g.beginPath(); g.arc(w / 2, 470, 210, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((n - 1 + p) / 3)); g.stroke(); ctext(g, String(n), w / 2, 480, 300, "#fff"); }, "count" + n + p);
  }
  if (t < T.d1 - 0.08) return H((g, w) => { ctext(g, "🥳", w / 2, 430, 260, "#000", 400, EMO); ctext(g, "MERCI !", w / 2, 680, 110, "#fff"); }, "merci");
  if (t < T.d14 - 0.08) return date("1er", "JANVIER");
  if (t < T.d30 - 0.08) return date("14", "FÉVRIER");
  if (t < T.ok2 - 0.08) return date("30", "OCTOBRE", t >= T.d30 + 0.3);
  if (t < T.reste - 0.1) return OK();
  if (t < T.si3 - 0.1) {
    const press = q(0.5 + 0.5 * Math.sin((t - T.reste) * 9)), em = t >= T.et2 - 0.05 ? q(eout(seg(t, T.et2 - 0.05, 0.35))) : 0;
    return H((g, w, h) => phone(g, w, h, { hi: 1, finger: [w - 160, 150 + 250 + 110 + 20, press], emoji: em }), "ph1" + press + em);
  }
  if (t < T.d18 - 0.08) { const pk = q(seg(t, T.si3, 0.3)); return H((g, w, h) => phone(g, w, h, { hi: 1, emoji: 1, pick: 0, finger: [w * 0.23, 400, pk] }), "ph2" + pk); }
  if (t < T.d3 - 0.08) return date("18", "AOÛT", t >= T.d18 + 0.3);
  if (t < T.d21 - 0.08) return date("3", "MAI");
  if (t < T.ok3 - 0.08) return date("21", "SEPTEMBRE");
  if (t < T.appuie - 0.1) return OK();
  if (t < T.scroll - 0.1) { const press = q(0.5 + 0.5 * Math.sin((t - T.appuie) * 9)); return H((g, w, h) => phone(g, w, h, { hi: 3, finger: [w - 160, 150 + 250 + 330 + 20, press] }), "ph3" + press); }
  if (t < T.si4 - 0.1) { const sc = q(eio(seg(t, T.scroll, T.clique - T.scroll - 0.05))), tap = t >= T.clique; return H((g, w, h) => phone(g, w, h, { sheet: sc, tapPlus: tap, finger: tap ? [90 + 70 + 6 * 116 - 330, 150 + (900 - 200) * 0.42 + 150 + 30, 1] : null }), "ph4" + sc + tap); }
  if (t < T.ok4 - 0.1) { const rv = t >= T.snap - 0.1, st = t >= T.elim4 - 0.1 ? q(1.3 - 0.3 * eout(seg(t, T.elim4 - 0.1, 0.2))) : 0; return H((g, w, h) => apps3(g, w, h, { reveal: rv, stamp: st }), "apps" + rv + st); }
  if (t < T.abonne - 0.1) return H((g, w) => { ctext(g, "🏆", w / 2, 420, 280, "#000", 400, EMO); ctext(g, "EN VIE !", w / 2, 680, 120, "#ffd23f"); }, "top");
  if (t < T.like - 0.1) return H((g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 420, 170, 0, 7); g.fill(); ctext(g, "🙂", w / 2, 410, 200, "#000", 400, EMO); g.fillStyle = "#ff2d55"; g.beginPath(); g.arc(w / 2, 590, 62, 0, 7); g.fill(); ctext(g, "+", w / 2, 584, 110, "#fff"); ctext(g, "ABONNE-TOI", w / 2, 760, 80, "#fff"); }, "sub2");
  if (t < T.merci2 - 0.1) return H((g, w) => { ctext(g, "❤️", w / 2, 450, 330, "#000", 400, EMO); ctext(g, "LIKE", w / 2, 720, 120, "#fff"); }, "like");
  return H((g, w) => { ctext(g, "🥳", w / 2, 430, 260, "#000", 400, EMO); ctext(g, "MERCI !", w / 2, 680, 110, "#fff"); }, "merci2");
}

let scrKey = "";
function drawScreen(t) {
  const [k, draw] = screenState(t);
  if (k === scrKey) return; scrKey = k;
  const g = scrCanvas.getContext("2d"); g.clearRect(0, 0, 660, 900); draw(g, 660, 900); scrTex.needsUpdate = true;
}

// ---------------- poses ----------------
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.03 * a; ch.arms[0].rotation.z = -0.06 - Math.sin(t * 2.2) * 0.03 * a; ch.arms[1].rotation.z = 0.06 + Math.sin(t * 2.2) * 0.03 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.06 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.03 * a; }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function speaking(t) { for (const w of W) { if (t >= w.s - 0.03 && t <= w.e + 0.03 && /[a-z0-9]/i.test(w.w)) return true; } return false; }

// host gestures
const G = {
  talk: (t) => { host.arms[1].rotation.set(-0.35 + Math.sin(t * 3.1) * 0.18, 0, 0.3 + Math.sin(t * 2.3) * 0.1); },
  point: () => { host.arms[1].rotation.set(-1.55, 0.15, -0.12); },
  ok: (t) => { host.arms[1].rotation.set(-0.4, 0, 2.25 + Math.sin(t * 6) * 0.06); },
  one: () => { host.arms[1].rotation.set(-2.7, 0, 0.1); },
  open: (t) => { host.arms[1].rotation.set(-0.3, 0, 0.95 + Math.sin(t * 5) * 0.05); host.arms[0].rotation.set(-0.3, 0, -0.95); },
  heart: () => { host.arms[0].rotation.set(-2.75, 0, -0.42); host.arms[1].rotation.set(-2.75, 0, 0.42); },
  cheer: (t) => { host.arms[0].rotation.set(0, 0, -2.6 - Math.sin(t * 8) * 0.15); host.arms[1].rotation.set(0, 0, 2.6 + Math.sin(t * 8 + 1) * 0.15); },
};
let hostState = { g: "talk", face: { eyes: "open", mouth: "smile" }, mic: true };
function poseHost(t) {
  host.reset();
  host.root.position.set(0, 0.4, HOST_Z); host.root.rotation.y = hostState.ry || 0;
  idle(host, t, 1.2);
  host.arms[0].rotation.set(-1.05, 0, -0.3);
  G[hostState.g](t);
  mic.visible = !!hostState.mic && hostState.g !== "heart" && hostState.g !== "open" && hostState.g !== "cheer";
  mic.rotation.set(-host.arms[0].rotation.x, 0, -host.arms[0].rotation.z * 0.8);
  const f = hostState.face;
  host.face(speaking(t) ? { ...f, mouth: Math.sin(t * 22) > -0.1 ? (f.open || "talk") : f.mouth } : f);
}
function cheering(t) { return (t > T.merci && t < T.d1) || t > T.ok4; }
function poseAudience(t) {
  const cheer = cheering(t);
  for (const a of AUD) {
    const ch = a.ch, s = a.s; ch.reset();
    ch.root.scale.setScalar(0.72); ch.scale = 0.72;
    ch.root.position.set(s.x, s.y, s.z - 0.15);
    ch.neck.rotation.y = a.look[0] * 0.4;
    idle(ch, t + a.phase, 1.4);
    const k = a.out != null ? t - a.out : -1;
    a.podMat.map = a.podMat.emissiveMap = podiumTex(k >= 0 ? "#ff2244" : a.color, k >= 0);
    if (k >= 1.4) { ch.root.visible = false; continue; }
    if (k >= 0) {
      // ejected!
      const kk = k;
      ch.root.position.y += 22 * kk + 6 * kk * kk; ch.root.position.z += 0.8 * kk;
      ch.root.rotation.set(kk * 6, kk * 3, kk * 4);
      ch.arms[0].rotation.z = -2.6; ch.arms[1].rotation.z = 2.6; ch.legs[0].rotation.x = 0.6; ch.legs[1].rotation.x = -0.6;
      ch.face({ eyes: "x", mouth: "o" });
      continue;
    }
    if (a.out != null && a.out - t < 0.45) { ch.face({ eyes: "wide", mouth: "o", brows: "up" }); ch.arms[0].rotation.z = -0.5; ch.arms[1].rotation.z = 0.5; ch.root.position.y += Math.abs(Math.sin(t * 40)) * 0.08; continue; }
    // reaction to nearby elimination
    let shock = false; for (const e of ELIM) { const d = t - e.t; if (d > 0 && d < 1.1 && Math.abs(e.a.i - a.i) <= 1 && Math.abs(e.a.j - a.j) <= 2) shock = true; }
    if (cheer) {
      const w = Math.sin(t * 8 + a.phase);
      ch.arms[0].rotation.z = -2.5 - w * 0.25; ch.arms[1].rotation.z = 2.5 + w * 0.25; ch.root.position.y += Math.max(0, Math.sin(t * 8 + a.phase)) * 0.25;
      ch.face({ eyes: a.idx % 3 ? "happy" : "sparkle", mouth: a.idx % 2 ? "laugh" : "grin" });
    } else if (shock) {
      ch.face({ eyes: "wide", mouth: "o", brows: "up", look: [Math.sign(a.j - 3) * -0.5, -0.4] });
      ch.arms[0].rotation.set(-2.2, 0, -0.3); ch.arms[1].rotation.set(-2.2, 0, 0.3);
    } else {
      const moods = [{ eyes: "open", mouth: "smile" }, { eyes: "happy", mouth: "grin" }, { eyes: "squint", mouth: "smirk" }, { eyes: "open", mouth: "flat", brows: "up" }, { eyes: "sparkle", mouth: "smile" }];
      ch.face({ ...moods[(a.idx * 7) % 5], look: a.look });
    }
  }
}
function poseConfetti(t) {
  let n = 0;
  const put = (p, rx, ry, rz) => { if (n >= CONF_N) return; confE.set(rx, ry, rz); confQ.setFromEuler(confE); confM.compose(p, confQ, confS); conf.setMatrixAt(n++, confM); };
  for (const e of ELIM) {
    const k = t - e.t; if (k < 0 || k > 1.6) continue;
    const r = rng(e.a.idx * 31 + 7), s = e.a.s;
    for (let i = 0; i < 40; i++) {
      const vx = (r() - 0.5) * 9, vy = 6 + r() * 9, vz = (r() - 0.2) * 7, sp = r() * 20;
      confP.set(s.x + vx * k, s.y + 2.2 + vy * k - 9 * k * k, s.z + 1 + vz * k); put(confP, sp * k, sp * 0.7 * k, sp * 0.4 * k);
    }
  }
  const rain = (t0) => { const r = rng(77); const k = t - t0; if (k < 0) return; for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * 34, z = -14 + r() * 32, y0 = 26 + r() * 14, sp = 1 + r() * 3, fall = 5 + r() * 3; const y = y0 - fall * k - (i % 7) * 2; if (y < 0.1) continue; confP.set(x + Math.sin(k * sp + i) * 0.6, y, z); put(confP, k * sp * 3 + i, k * sp * 2, i); } };
  rain(T.ok4 - 0.3);
  conf.count = n; conf.instanceMatrix.needsUpdate = true;
}

// ---------------- camera helpers ----------------
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }
// screen shot: distance d -> d1, lateral x, vertical offset
function SC(o) { return (u) => { const d = lerp(o.d, o.d1 ?? o.d, u) + 6.5, x = lerp(o.x || 0, o.x1 ?? (o.x || 0), u), y = lerp(o.y || 0, o.y1 ?? (o.y || 0), u); return { pos: V(SCR.x + x, SCR.y + y - 1, SCR.z + d), look: V(SCR.x + x * 0.25, SCR.y + 0.7 + (o.ly || 0) * 0.5 + y * 0.3, SCR.z) }; }; }
// audience member mid shot
function AM(a, o = {}) { return (u) => { const s = a.s, d = lerp(o.d ?? 7, o.d1 ?? (o.d ?? 7), u), side = lerp(o.side ?? 0, o.side1 ?? (o.side ?? 0), u); return { pos: V(s.x + side, s.y + (o.up ?? 4.2), s.z + d), look: V(s.x + side * 0.3, s.y + (o.ly ?? 2.6), s.z) }; }; }

// ---------------- SHOTS ----------------
const SH = [];
function S(t, fov, cam, fn) { SH.push({ t, fov, cam, fn: fn || (() => []) }); }
const H = (g, face, extra = {}) => () => { hostState = { g, face, mic: true, ...extra }; };
const BUB = (who, text, at, size) => ({ who, text, at, size });

// 1 "si je devine ton anniversaire" — wide push-in: island, screen, host
S(0, 44, C([0, 7.8, 30], [0, 8.6, -6], [0, 7.2, 22], [0, 8.4, -6]), H("point", { eyes: "squint", mouth: "smirk", brows: "angry" }));
// 2 "t'es éliminé"
S(T.tes1 - 0.1, 46, C([7, 9.5, 13], [4.5, 6.5, -9], [6, 9.3, 11.5], [4.5, 7, -9]), () => { hostState.g = "talk"; return [BUB(A(3, 5).ch, "NOOON 😭", 0.15, 46)]; });
// 3-5 dates
S(T.d12 - 0.08, 40, SC({ d: 21, d1: 19.5, y: -1.2, ly: -0.3 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.d25 - 0.08, 44, SC({ d: 20, d1: 19, x: -5, x1: -4, y: 0, ly: 0 }));
S(T.d7 - 0.08, 44, SC({ d: 20, d1: 19, x: 3, y: 0, ly: 0 }));
// 6 ok
S(T.ok1 - 0.08, 40, F(host, { d: 7.2, d1: 6.6, yaw: -0.3, ly: 0.6, dy: 0.4 }), () => { hostState = { g: "ok", face: { eyes: "happy", mouth: "grin" }, mic: true }; return [BUB(host, "OK ! 👌", 0.1, 50)]; });
// 7 si t'es pas abonné
S(T.si2 - 0.1, 38, F(host, { d: 5.6, d1: 5.1, yaw: 0, ly: -0.5, dy: -0.2 }), H("point", { eyes: "squint", mouth: "frown", brows: "angry" }));
// 8 t'es éliminé
S(T.tes2 - 0.1, 48, C([5.5, 10, 12.5], [-0.5, 3.5, -4.5], [5, 9.7, 11.5], [-0.5, 3.7, -4.5]), H("talk", { eyes: "squint", mouth: "smirk", brows: "angry" }));
// 9 une vie
S(T.mais - 0.1, 40, F(host, { d: 5.8, d1: 5.3, yaw: -0.2, yaw1: -0.1, ly: -0.3 }), H("one", { eyes: "open", mouth: "smile", brows: "up" }));
// 10 stopwatch, 11 countdown
S(T.et1 - 0.08, 40, SC({ d: 20, d1: 18.5, y: -1, ly: -0.2 }));
S(T.n1 - 0.1, 40, SC({ d: 19.5, d1: 17.5, y: -0.6, ly: 0 }), H("talk", { eyes: "wide", mouth: "o" }));
// 12 merci
S(T.merci - 0.1, 42, F(host, { d: 5.7, d1: 5.1, yaw: 0.2, ly: -0.6, dy: -0.2 }), () => { hostState = { g: "open", face: { eyes: "happy", mouth: "laugh", blush: true }, mic: false }; return []; });
// 13-15 dates
S(T.d1 - 0.08, 44, SC({ d: 20, d1: 19, x: 4, x1: 3, y: 0, ly: 0 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.d14 - 0.08, 40, SC({ d: 19.5, d1: 18.5, y: -1, ly: -0.2 }));
S(T.d30 - 0.08, 44, SC({ d: 20, d1: 19, x: -2, y: 0, ly: 0 }));
// 16 ok
S(T.ok2 - 0.08, 40, F(host, { d: 7.2, d1: 6.6, yaw: 0.35, ly: 0.6, dy: 0.4 }), () => { hostState = { g: "ok", face: { eyes: "happy", mouth: "grin" }, mic: true }; return [BUB(host, "SUIVANT ! 👉", 0.1, 48)]; });
// 17-19 phone comment + emoji
S(T.reste - 0.1, 40, SC({ d: 19.5, d1: 18, y: -0.6, ly: 0 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.et2 - 0.08, 38, SC({ d: 18, d1: 17, x: -0.5, y: 0.4, ly: 0.6 }));
S(T.si3 - 0.1, 38, SC({ d: 17, d1: 15.5, x: -1.6, y: 0.6, ly: 0.8 }));
// 20 t'es éliminé
S(T.elim3 - 0.3, 46, C([-8, 10.5, 11], [4.5, 5, -7.6], [-7, 10.2, 9.5], [4.5, 5.5, -7.6]), () => [BUB(A(2, 5).ch, "PAS MOI !! 😱", 0.35, 44)]);
// 21-23 dates
S(T.d18 - 0.08, 40, SC({ d: 19.5, d1: 18.5, y: -1, ly: -0.2 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.d3 - 0.08, 44, SC({ d: 20, d1: 19, x: -4, y: 0, ly: 0 }));
S(T.d21 - 0.08, 44, SC({ d: 20, d1: 19, x: 2, y: 0, ly: 0 }));
// 24 ok
S(T.ok3 - 0.08, 40, F(host, { d: 7.0, d1: 6.4, yaw: -0.15, ly: 0.6, dy: 0.4 }), () => { hostState = { g: "ok", face: { eyes: "sparkle", mouth: "grin" }, mic: true }; return [BUB(host, "ON CONTINUE ! 🔥", 0.1, 46)]; });
// 25-26 share + plus
S(T.appuie - 0.1, 40, SC({ d: 19.5, d1: 18, y: -0.6, ly: 0 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.scroll - 0.1, 40, SC({ d: 19, d1: 18, y: -0.4, ly: 0 }));
// 27-28 3rd app -> Snapchat
S(T.si4 - 0.1, 40, SC({ d: 19.5, d1: 18.5, y: 0, ly: 0 }));
S(T.snap - 0.25, 40, SC({ d: 19, d1: 17.8, y: 0, ly: 0 }));
// 29 big elimination
S(T.elim4 - 0.25, 50, C([-11, 13, 14], [0, 4, -7], [-9.5, 12.5, 12.5], [0, 4, -7]), () => { hostState = { g: "point", face: { eyes: "squint", mouth: "grin" }, mic: true }; return [BUB(A(0, 3).ch, "NOOON ! 😭", 0.3, 44)]; });
// 30 "ok si t'es toujours en vie" — survivors cheer
S(T.ok4 - 0.1, 48, C([10, 12.5, 16], [-1.5, 5, -8], [9, 11.5, 13], [-1.5, 5.5, -8]), H("cheer", { eyes: "happy", mouth: "laugh" }, { mic: false }));
// 31 abonne-toi — host points
S(T.abonne - 0.1, 40, F(host, { d: 5.8, d1: 5.2, yaw: 0.15, yaw1: 0.05, ly: -0.4, dy: -0.1 }), H("point", { eyes: "sparkle", mouth: "grin", brows: "up" }));
// 32 like — heart hands
S(T.like - 0.1, 42, F(host, { d: 7.0, d1: 6.4, yaw: -0.15, ly: 0.9, dy: 0.8 }), () => { hostState = { g: "heart", face: { eyes: "happy", mouth: "grin", blush: true }, mic: false }; return []; });
// 33 merci — final pull back
S(T.merci2 - 0.1, 46, C([0, 8, 15], [0, 6.5, -6], [0, 9, 24], [0, 8.5, -6]), H("cheer", { eyes: "happy", mouth: "laugh" }, { mic: false }));
SH.sort((a, b) => a.t - b.t);

// ---------------- captions ----------------
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const groups = [];
{
  // merge whisper tokens ("t" + "'es", "abonne" + "-toi", "99" + "%"), fix known mishears
  const toks = [];
  for (let i = 0; i < W.length; i++) {
    let raw = W[i].w.trim();
    if (!raw) continue;
    if (/^[!?.,;:]+$/.test(raw)) { if (toks.length) toks[toks.length - 1].end = true; continue; }
    if (/^['’-]/.test(raw) && toks.length) { toks[toks.length - 1].w += raw.replace(/^’/, "'"); if (/[.,!?;:]$/.test(raw)) toks[toks.length - 1].end = true; continue; }
    if (raw.startsWith("%") && toks.length) { toks[toks.length - 1].w += "%"; continue; }
    toks.push({ w: raw, s: W[i].s, end: false });
  }
  for (let i = 0; i < toks.length; i++) {
    if (norm(toks[i].w) === "a" && toks[i + 1] && norm(toks[i + 1].w).startsWith("appuyer")) { toks[i + 1].w = "appuyé"; toks[i + 1].s = toks[i].s; toks.splice(i, 1); }
    if (norm(toks[i].w).replace(/[^a-z]/g, "") === "scroll") toks[i].w = toks[i].w.replace(/scroll/i, "scrolle");
  }
  const BREAK = new Set(["ok", "mais", "si", "merci", "reste", "appuie", "abonne-toi"]);
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, html: cur.map((w) => w.h).join(" ") }); cur = []; };
  for (const tk of toks) {
    const clean = tk.w.replace(/[.,!?;:"«»]/g, ""), low = clean.toLowerCase();
    const txt = KEEP_CASE.has(norm(clean)) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    const base = norm(clean).replace(/^t'/, "").replace(/-toi$/, "");
    const h = HILITE.has(base) ? `<span class="y">${txt}</span>` : txt;
    if (cur.length && (/^\d/.test(clean) || BREAK.has(norm(clean)))) flush();
    cur.push({ s: tk.s, h });
    if (/^t'(es|as)$/.test(norm(clean)) === false && /elimine/.test(norm(clean))) { cur.length && flush(); continue; }
    if (tk.end || /[.,!?;:]$/.test(tk.w) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
let capKey = null;
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } const h = g ? g.html : ""; if (h !== capKey) { capEl.innerHTML = h; capKey = h; } const k = g ? t - g.s : 1; capEl.style.transform = `scale(${k < 0.1 ? 0.85 + 1.5 * k : 1})`; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }

// overlays: subscribe button, hearts, red flash
const subEl = document.getElementById("sub"), flashEl = document.getElementById("flash"), heartsEl = document.getElementById("hearts");
const HEARTS = []; for (let i = 0; i < 14; i++) { const e = document.createElement("i"); e.textContent = ["❤️", "💖", "💗"][i % 3]; heartsEl.appendChild(e); HEARTS.push(e); }
function overlays(t) {
  // subscribe chip
  const windows = [[T.si2 - 0.1, T.d1 - 0.1, T.merci - 0.05], [T.abonne - 0.1, DUR + 1, T.like - 0.05]];
  let shown = false;
  for (const [a, b, ok] of windows) if (t >= a && t < b) {
    const k = t - a, pop = k < 0.15 ? 0.5 + k / 0.15 * 0.6 : k < 0.25 ? 1.1 - (k - 0.15) : 1, bounce = t >= ok && t < ok + 0.3 ? 1 + 0.2 * Math.sin((t - ok) / 0.3 * Math.PI) : 1;
    subEl.style.opacity = 1; subEl.style.transform = `scale(${pop * bounce})`;
    const isOk = t >= ok; subEl.classList.toggle("ok", isOk); subEl.querySelector(".pl").textContent = isOk ? "✓" : "+";
    shown = true;
  }
  if (!shown) subEl.style.opacity = 0;
  // hearts
  const hw = [[T.merci - 0.05, 1.2], [T.like - 0.05, 2.6]];
  HEARTS.forEach((e, i) => {
    let op = 0, x = 0, y = 0, sc = 1;
    for (const [a, len] of hw) { const k = t - a - (i % 7) * 0.08; if (k >= 0 && k < len) { const r = rng(i * 13 + 5); const x0 = 560 + r() * 420, sp = 700 + r() * 500; x = x0 + Math.sin(k * 5 + i) * 50; y = 1750 - sp * k; sc = 0.6 + r() * 0.9; op = clamp(1 - k / len, 0, 1) * clamp(k / 0.1, 0, 1); } }
    e.style.opacity = op; e.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
  });
  // red flash on eliminations
  let fl = 0; for (const e of ELIM) { const k = t - e.t; if (k >= 0 && k < 0.3) fl = Math.max(fl, 0.16 * (1 - k / 0.3)); }
  flashEl.style.opacity = fl;
}

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  drawScreen(t);
  seaTex.offset.set(t * 0.02, t * 0.035);
  poseAudience(t);
  const res = sh.fn(lt, d) || [];
  poseHost(t);
  poseConfetti(t);
  scene.updateMatrixWorld(true);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.03; camera.position.y += Math.sin(t * 1.7 + 1) * 0.025;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t);
  overlays(t);
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await document.fonts.load("900 40px Montserrat");
  await document.fonts.load('40px "Noto Color Emoji"').catch(() => {});
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
