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

const hemi = new THREE.HemisphereLight("#e4dcff", "#4a3266", 1.35); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff3e6", 2.3); key.castShadow = true;
key.position.set(8, 26, 26); key.target.position.set(0, 3, -4);
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 });
scene.add(key); scene.add(key.target);
const rimL = new THREE.PointLight("#ff3fb4", 90, 60, 1.2); rimL.position.set(-16, 12, 0); scene.add(rimL);
const rimR = new THREE.PointLight("#3fd8ff", 90, 60, 1.2); rimR.position.set(16, 12, 0); scene.add(rimR);
const fill = new THREE.PointLight("#fff0dd", 40, 40, 1.2); fill.position.set(0, 9, 16); scene.add(fill);

// ---------------- studio ----------------
const STUDIO = new THREE.Group(); scene.add(STUDIO);
const ADD = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; STUDIO.add(m); return m; };
const glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, toneMapped: false });

// floor: dark glossy tiles
const floorTex = ctex(512, 512, (g, w, h) => {
  g.fillStyle = "#2a1846"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(170,120,255,0.25)"; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
}, { repeat: [12, 10] });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 80), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.28, metalness: 0.15 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; ADD(floor, 0, 0, 10);

// host stage disc with neon rings
const HOST_Z = 6.5;
const stage = cyl(5, 5.2, 0.4, std("#e9e4f5", { roughness: 0.3 }), 64); ADD(stage, 0, 0.2, HOST_Z);
const ringMats = [glow("#ff3fb4"), glow("#3fd8ff"), glow("#ffe14a")];
for (const [r, m, y] of [[5.25, 0, 0.35], [6.6, 1, 0.02], [8.2, 0, 0.02], [9.8, 1, 0.02]]) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.18, 96), ringMats[m]); ring.rotation.x = -Math.PI / 2; ADD(ring, 0, y + 0.01, HOST_Z);
}
const stageTop = new THREE.Mesh(new THREE.CircleGeometry(4.9, 64), new THREE.MeshStandardMaterial({ map: ctex(512, 512, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#d9d0ef"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#ff3fb4"; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#3fd8ff"; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2); g.stroke();
}), roughness: 0.3 }));
stageTop.rotation.x = -Math.PI / 2; stageTop.receiveShadow = true; ADD(stageTop, 0, 0.405, HOST_Z);

// LED wall (animated grid)
const ledCanvas = document.createElement("canvas"); ledCanvas.width = 700; ledCanvas.height = 460;
const ledTex = new THREE.CanvasTexture(ledCanvas); ledTex.colorSpace = THREE.SRGBColorSpace;
function drawLED(t) {
  const g = ledCanvas.getContext("2d"), N = 70, M = 46, s = 10;
  g.fillStyle = "#0b0614"; g.fillRect(0, 0, 700, 460);
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const dx = (i - N / 2) / N, dy = (j - M / 2) / M;
    const h = (((Math.atan2(dy, dx) / (Math.PI * 2)) + t * 0.08 + Math.hypot(dx, dy) * 0.6) % 1 + 1) % 1;
    const l = 46 + 14 * Math.sin(i * 0.7 + j * 0.45 + t * 3);
    g.fillStyle = `hsl(${(h * 360) | 0},90%,${l | 0}%)`;
    g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2);
  }
  ledTex.needsUpdate = true;
}
const led = new THREE.Mesh(new THREE.PlaneGeometry(72, 47), new THREE.MeshBasicMaterial({ map: ledTex, toneMapped: false, color: "#bdbdbd" }));
ADD(led, 0, 19, -19);
for (const s of [-1, 1]) {
  const side = new THREE.Mesh(new THREE.PlaneGeometry(40, 47), new THREE.MeshBasicMaterial({ map: ledTex, toneMapped: false, color: "#8a8a8a" }));
  ADD(side, s * 33, 19, 0, -s * Math.PI / 2 * 0.85);
}
// dark ceiling truss so nothing above is empty
const truss = new THREE.Mesh(new THREE.PlaneGeometry(100, 80), std("#140b24")); truss.rotation.x = Math.PI / 2; ADD(truss, 0, 42, 10);

// spot beams
const beams = [];
for (let i = 0; i < 6; i++) {
  const geo = new THREE.ConeGeometry(2.6, 34, 24, 1, true); geo.translate(0, -17, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ["#ff6ad5", "#6af2ff", "#fff27a"][i % 3], transparent: true, opacity: 0.035, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  ADD(m, (i < 3 ? -1 : 1) * (11 + (i % 3) * 4.5), 38, -4); beams.push(m);
}

// bleachers
const TIERS = 5, COLS = 7, SP = 3.0;
const seat = (i, j) => ({ x: (j - (COLS - 1) / 2) * SP, y: 0.3 + i * 1.45, z: -2.2 - i * 2.8 });
const riserM = std("#3b2a5c", { roughness: 0.5 });
for (let i = 0; i < TIERS; i++) {
  const s = seat(i, 0), top = s.y;
  const b = rbox(COLS * SP + 2, top, 2.8, riserM, 0.05); ADD(b, 0, top / 2, s.z);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(COLS * SP + 2, 0.12, 0.12), glow(i % 2 ? "#3fd8ff" : "#ff3fb4")); ADD(strip, 0, top - 0.06, s.z + 1.42);
}
const backBlock = rbox(COLS * SP + 2, 6.4, 3.2, riserM, 0.05); ADD(backBlock, 0, 3.2, -16.4);

// podium textures
const podTex = {};
function podiumTex(c, x) {
  const k = c + x; if (podTex[k]) return podTex[k];
  return (podTex[k] = ctex(256, 200, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c); gr.addColorStop(1, new THREE.Color(c).multiplyScalar(0.6).getStyle()); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    if (x) { g.strokeStyle = "#fff"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(80, 50); g.lineTo(176, 150); g.moveTo(176, 50); g.lineTo(80, 150); g.stroke(); }
    else { g.fillStyle = "rgba(255,255,255,0.9)"; g.font = FONT(900, 64); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("♥", w / 2, h / 2 + 4); }
  }));
}

// ---------------- characters ----------------
const CH = [];
function bowtie(color) { return (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w * 0.3, 0); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.7, 0); g.fill(); g.fillStyle = "#ffcf3a"; g.beginPath(); g.moveTo(w * 0.22, 0); g.lineTo(w * 0.4, h * 0.55); g.lineTo(w * 0.32, 0); g.fill(); g.beginPath(); g.moveTo(w * 0.78, 0); g.lineTo(w * 0.6, h * 0.55); g.lineTo(w * 0.68, 0); g.fill(); g.fillStyle = color; g.beginPath(); g.moveTo(w / 2, 34); g.lineTo(w / 2 - 34, 14); g.lineTo(w / 2 - 34, 54); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w / 2, 34); g.lineTo(w / 2 + 34, 14); g.lineTo(w / 2 + 34, 54); g.closePath(); g.fill(); g.beginPath(); g.arc(w / 2, 34, 10, 0, 7); g.fill(); g.fillStyle = "#ffcf3a"; for (const y of [120, 170, 220]) { g.beginPath(); g.arc(w / 2, y, 9, 0, 7); g.fill(); } }; }
const host = makeChar({ skin: "#e8b48a", hair: "spiky", hairColor: "#f2c14b", shirtColor: "#2347d6", shirt: bowtie("#ff2d55"), pants: "#1c2a6e", shoes: "#151515", seed: 5 });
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

// ---------------- giant screen ----------------
const SCR = { x: 0, y: 15, z: -16.2, w: 11, h: 15 };
const frame = rbox(SCR.w + 1.0, SCR.h + 1.0, 0.6, std("#16101f", { roughness: 0.4 }), 0.25); ADD(frame, SCR.x, SCR.y, SCR.z - 0.32);
const frameGlow = new THREE.Mesh(new THREE.PlaneGeometry(SCR.w + 1.4, SCR.h + 1.4), glow("#ff3fb4")); ADD(frameGlow, SCR.x, SCR.y, SCR.z - 0.7);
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
  hook: 0, elim0: c("elimines") + 0.1, si1: c("si", 1), tes1: c("t", 1), d15: c("15"), d3: c("3", 1), d27: c("27"), ok1: c("ok", 1),
  si2: c("si", 2), tes2: c("t", 3), mais: c("mais"), et1: c("et", 1), n1: c("1", 1), n2: c("2", 1), n3: c("3", 3), merci: c("merci"),
  d9: c("9"), d22: c("22"), d4: c("4"), ok2: c("ok", 2), reste: c("reste"), et2: c("et", 2), si3: c("si", 3), elim3: c("elimine", 3),
  d18: c("18"), d11: c("11"), d30: c("30"), ok3: c("ok", 3), appuie: c("appuie"), scroll: c("scroll"), clique: c("clique"), si4: c("si", 4),
  snap: c("snapchat"), elim4: c("elimine", 4), si5: c("si", 5), dans: c("dans"), ecris: c("ecris"), abonne: c("abonne", 2), like: c("like"), prouver: c("prouver"),
};
// eliminations: [time, tier, col]
const ELIM = [
  [T.elim0, 0, 1], [T.elim0 + 0.16, 1, 4], [T.elim0 + 0.32, 2, 2],
  [c("elimine", 1) + 0.05, 3, 5],
  [T.d27 + 0.3, 4, 3],
  [c("elimine", 2) + 0.05, 0, 5], [c("elimine", 2) + 0.2, 1, 1],
  [T.d4 + 0.3, 4, 1],
  [T.elim3 + 0.05, 2, 5],
  [T.d30 + 0.3, 4, 5],
  [T.elim4 + 0.05, 1, 3], [T.elim4 + 0.2, 0, 3], [T.elim4 + 0.35, 3, 2],
].map(([t, i, j]) => ({ t, a: A(i, j) }));
for (const e of ELIM) e.a.out = e.t;
const PCT = [[0, 100], [T.elim0, 88], [c("elimine", 1), 76], [T.d27 + 0.3, 68], [c("elimine", 2), 52], [T.d4 + 0.3, 41], [T.elim3, 30], [T.d30 + 0.3, 22], [T.elim4, 8], [T.dans, 1]];
const pctAt = (t) => { let p = 100; for (const [a, v] of PCT) if (t >= a) p = v; return p; };

// ---------------- screen drawing ----------------
const MONTH_C = { "AOÛT": "#ff3f6c", "JANVIER": "#3f8cff", "MAI": "#2fbf71", "DÉCEMBRE": "#e23b3b", "FÉVRIER": "#b05cff", "JUILLET": "#ff9b22", "OCTOBRE": "#ff6a2a", "JUIN": "#18b8c9", "MARS": "#57c23a" };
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
  const H = (fn, k) => [k + "|" + P, (g, w, h) => { bg(g, w, h); fn(g, w, h); header(g, w, P); }];
  const q = (x) => Math.round(x * 20) / 20;
  const date = (d, m) => H((g, w, h) => calendar(g, w, h, d, m), "date" + d + m);
  if (t < T.si1 - 0.1) return H((g, w, h) => { const p = q(eout(seg(t, 0.1, 0.5))); ctext(g, "99%", w / 2, 520, 230 * (0.6 + 0.4 * p), "#ff3b4f"); ctext(g, "ÉLIMINÉS", w / 2, 690, 86, "#fff"); ctext(g, "💀", w / 2, 815, 120, "#000", 400, EMO); }, "pct" + q(eout(seg(t, 0.1, 0.5))));
  if (t < T.d15 - 0.08) return date("?", "TON ANNIV");
  if (t < T.d3 - 0.08) return date("15", "AOÛT");
  if (t < T.d27 - 0.08) return date("3", "JANVIER");
  if (t < T.ok1 - 0.08) return date("27", "MAI");
  if (t < T.si2 - 0.1) return H((g, w) => { ctext(g, "✅", w / 2, 430, 220, "#000", 400, EMO); ctext(g, "SUIVANT", w / 2, 640, 90, "#fff"); }, "ok");
  if (t < T.mais - 0.1) return H((g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 420, 170, 0, 7); g.fill(); ctext(g, "🙂", w / 2, 410, 200, "#000", 400, EMO); g.fillStyle = "#ff2d55"; g.beginPath(); g.arc(w / 2, 590, 62, 0, 7); g.fill(); ctext(g, "+", w / 2, 584, 110, "#fff"); ctext(g, "ABONNÉ ?", w / 2, 760, 84, "#fff"); }, "sub");
  if (t < T.et1 - 0.08) return H((g, w) => { ctext(g, "❤️", w / 2, 430, 280, "#000", 400, EMO); ctext(g, "1 VIE", w / 2, 680, 110, "#fff"); }, "life");
  if (t < T.n1 - 0.1) return H((g, w) => { ctext(g, "⏱️", w / 2, 450, 300, "#000", 400, EMO); ctext(g, "3 SECONDES", w / 2, 720, 80, "#fff"); }, "watch");
  if (t < T.merci - 0.1) {
    const n = t < T.n2 - 0.05 ? 1 : t < T.n3 - 0.05 ? 2 : 3, a0 = n === 1 ? T.n1 : n === 2 ? T.n2 : T.n3, p = q(clamp((t - a0 + 0.1) / 0.45, 0, 1));
    return H((g, w) => { g.strokeStyle = "rgba(255,255,255,0.15)"; g.lineWidth = 34; g.beginPath(); g.arc(w / 2, 470, 210, 0, 7); g.stroke(); g.strokeStyle = "#ffd23f"; g.lineCap = "round"; g.beginPath(); g.arc(w / 2, 470, 210, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((n - 1 + p) / 3)); g.stroke(); ctext(g, String(n), w / 2, 480, 300, "#fff"); }, "count" + n + p);
  }
  if (t < T.d9 - 0.08) return H((g, w) => { ctext(g, "🥳", w / 2, 430, 260, "#000", 400, EMO); ctext(g, "MERCI !", w / 2, 680, 110, "#fff"); }, "merci");
  if (t < T.d22 - 0.08) return date("9", "DÉCEMBRE");
  if (t < T.d4 - 0.08) return date("22", "FÉVRIER");
  if (t < T.ok2 - 0.08) return date("4", "JUILLET");
  if (t < T.reste - 0.1) return H((g, w) => { ctext(g, "✅", w / 2, 430, 220, "#000", 400, EMO); ctext(g, "SUIVANT", w / 2, 640, 90, "#fff"); }, "ok");
  if (t < T.si3 - 0.1) {
    const press = q(0.5 + 0.5 * Math.sin((t - T.reste) * 9)), em = t >= T.et2 - 0.05 ? q(eout(seg(t, T.et2 - 0.05, 0.35))) : 0;
    return H((g, w, h) => phone(g, w, h, { hi: 1, finger: [w - 160, 150 + 250 + 110 + 20, press], emoji: em }), "ph1" + press + em);
  }
  if (t < T.d18 - 0.08) { const pk = q(seg(t, T.si3, 0.3)); return H((g, w, h) => phone(g, w, h, { hi: 1, emoji: 1, pick: 0, finger: [w * 0.23 + 0, 400, pk] }), "ph2" + pk); }
  if (t < T.d11 - 0.08) return date("18", "OCTOBRE");
  if (t < T.d30 - 0.08) return date("11", "JUIN");
  if (t < T.ok3 - 0.08) return date("30", "MARS");
  if (t < T.appuie - 0.1) return H((g, w) => { ctext(g, "✅", w / 2, 430, 220, "#000", 400, EMO); ctext(g, "SUIVANT", w / 2, 640, 90, "#fff"); }, "ok");
  if (t < T.scroll - 0.1) { const press = q(0.5 + 0.5 * Math.sin((t - T.appuie) * 9)); return H((g, w, h) => phone(g, w, h, { hi: 3, finger: [w - 160, 150 + 250 + 330 + 20, press] }), "ph3" + press); }
  if (t < T.si4 - 0.1) { const sc = q(eio(seg(t, T.scroll, T.clique - T.scroll - 0.05))), tap = t >= T.clique; return H((g, w, h) => phone(g, w, h, { sheet: sc, tapPlus: tap, finger: tap ? [90 + 70 + 6 * 116 - 330, 150 + (900 - 200) * 0.42 + 150 + 30, 1] : null }), "ph4" + sc + tap); }
  if (t < T.si5 - 0.1) { const rv = t >= T.snap - 0.1, st = t >= T.elim4 - 0.1 ? q(1.3 - 0.3 * eout(seg(t, T.elim4 - 0.1, 0.2))) : 0; return H((g, w, h) => apps3(g, w, h, { reveal: rv, stamp: st }), "apps" + rv + st); }
  if (t < T.ecris - 0.1) return H((g, w) => { ctext(g, "🏆", w / 2, 420, 280, "#000", 400, EMO); ctext(g, "TOP 1%", w / 2, 680, 120, "#ffd23f"); }, "top");
  if (t < T.abonne - 0.1) {
    const word = "survivant", n = Math.min(word.length, Math.floor((t - T.ecris) / 0.11) + 1);
    return H((g, w) => { ctext(g, "💬 Commentaires", w / 2, 300, 52, "#fff"); g.fillStyle = "#fff"; rr(g, 60, 420, w - 120, 150, 75); g.fill(); g.font = FONT(800, 74); g.fillStyle = "#111"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(word.slice(0, n) + (n < word.length ? "|" : " 🏆"), 110, 498); g.fillStyle = "#ff2d55"; g.beginPath(); g.arc(w - 140, 680, 60, 0, 7); g.fill(); ctext(g, "➤", w - 136, 682, 60, "#fff"); }, "type" + n);
  }
  if (t < T.like - 0.1) return H((g, w) => { ctext(g, "PARTIE", w / 2, 360, 120, "#fff"); ctext(g, "2", w / 2, 590, 330, "#ffd23f"); ctext(g, "BIENTÔT", w / 2, 790, 64, "#fff"); }, "p2");
  if (t < T.prouver - 0.1) return H((g, w) => { ctext(g, "❤️", w / 2, 450, 330, "#000", 400, EMO); ctext(g, "LIKE", w / 2, 720, 120, "#fff"); }, "like");
  return H((g, w) => { ctext(g, "🏆", w / 2, 400, 260, "#000", 400, EMO); ctext(g, "SURVIVANT", w / 2, 640, 96, "#ffd23f"); ctext(g, "DU JOUR", w / 2, 750, 64, "#fff"); }, "end");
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
function cheering(t) { return (t > T.merci && t < T.d9) || (t > T.si5 && t < T.ecris) || t > T.like; }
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
  rain(T.si5 - 0.3);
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

// 1 hook — wide push-in on the 99% screen with host
S(0, 44, C([0, 7.6, 30], [0, 8.6, -6], [0, 7.2, 23], [0, 8.4, -6]), (lt) => { hostState = { g: "point", face: { eyes: "open", mouth: "grin", brows: "up" }, mic: true }; return []; });
// 2 eliminations burst over the audience
S(T.elim0 - 0.2, 48, C([11, 13, 13], [-1, 4.5, -7], [9.5, 12.5, 11.5], [-1, 4.5, -7]), H("talk", { eyes: "squint", mouth: "smirk" }));
// 3 host close: "si je dis ton anniversaire"
S(T.si1 - 0.1, 40, F(host, { d: 5.0, d1: 4.6, yaw: 0.2, yaw1: 0.1, ly: -0.5, dy: -0.2 }), H("point", { eyes: "squint", mouth: "smirk", brows: "angry" }));
// 4 "t'es éliminé" — audience member ejected
S(T.tes1 - 0.1, 46, C([7, 9.5, 13], [4.5, 6.5, -9], [6, 9.3, 11.5], [4.5, 7, -9]), (lt) => { hostState.g = "talk"; return [BUB(A(3, 5).ch, "NOOON 😭", 0.15, 46)]; });
// 5-7 dates
S(T.d15 - 0.08, 40, SC({ d: 21, d1: 19.5, y: -1.2, ly: -0.3 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.d3 - 0.08, 44, SC({ d: 20, d1: 19, x: -5, x1: -4, y: 0, ly: 0 }));
S(T.d27 - 0.08, 46, SC({ d: 20, d1: 19, x: 1.5, y: 0, ly: 0 }));
// 8 ok on continue
S(T.ok1 - 0.08, 40, F(host, { d: 7.2, d1: 6.6, yaw: -0.3, ly: 0.6, dy: 0.4 }), () => { hostState = { g: "ok", face: { eyes: "happy", mouth: "grin" }, mic: true }; return [BUB(host, "OK ! 👌", 0.1, 50)]; });
// 9 si t'es pas abonné — host points at camera
S(T.si2 - 0.1, 38, F(host, { d: 4.3, d1: 3.8, yaw: 0, ly: -0.5, dy: -0.2 }), H("point", { eyes: "squint", mouth: "frown", brows: "angry" }));
// 10 t'es éliminé — front rows ejected
S(T.tes2 - 0.1, 48, C([5.5, 10, 12.5], [-0.5, 3.5, -4.5], [5, 9.7, 11.5], [-0.5, 3.7, -4.5]), H("talk", { eyes: "squint", mouth: "smirk", brows: "angry" }));
// 11 mais je te laisse une vie
S(T.mais - 0.1, 40, F(host, { d: 4.7, d1: 4.2, yaw: -0.2, yaw1: -0.1, ly: -0.3 }), H("one", { eyes: "open", mouth: "smile", brows: "up" }));
// 12 3 secondes — stopwatch
S(T.et1 - 0.08, 40, SC({ d: 20, d1: 18.5, y: -1, ly: -0.2 }));
// 13 countdown 1 2 3
S(T.n1 - 0.1, 40, SC({ d: 19.5, d1: 17.5, y: -0.6, ly: 0 }), H("talk", { eyes: "wide", mouth: "o" }));
// 14 merci
S(T.merci - 0.1, 42, F(host, { d: 5.7, d1: 5.1, yaw: 0.2, ly: -0.6, dy: -0.2 }), () => { hostState = { g: "open", face: { eyes: "happy", mouth: "laugh", blush: true }, mic: false }; return []; });
// 15-17 dates
S(T.d9 - 0.08, 44, SC({ d: 20, d1: 19, x: 4, x1: 3, y: 0, ly: 0 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.d22 - 0.08, 40, SC({ d: 19.5, d1: 18.5, y: -1, ly: -0.2 }));
S(T.d4 - 0.08, 46, SC({ d: 20, d1: 19, x: -2, y: 0, ly: 0 }));
// 18 ok on continue (other side)
S(T.ok2 - 0.08, 40, F(host, { d: 7.2, d1: 6.6, yaw: 0.35, ly: 0.6, dy: 0.4 }), () => { hostState = { g: "ok", face: { eyes: "happy", mouth: "grin" }, mic: true }; return [BUB(host, "SUIVANT ! 👉", 0.1, 48)]; });
// 19-21 phone: comment + emoji
S(T.reste - 0.1, 40, SC({ d: 19.5, d1: 18, y: -0.6, ly: 0 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.et2 - 0.08, 38, SC({ d: 18, d1: 17, x: -0.5, y: 0.4, ly: 0.6 }));
S(T.si3 - 0.1, 38, SC({ d: 17, d1: 15.5, x: -1.6, y: 0.6, ly: 0.8 }));
// 22 t'es éliminé
S(T.elim3 - 0.3, 46, C([-8, 10.5, 11], [4.5, 5, -7.6], [-7, 10.2, 9.5], [4.5, 5.5, -7.6]), () => [BUB(A(2, 5).ch, "PAS MOI !! 😱", 0.35, 44)]);
// 23-25 dates
S(T.d18 - 0.08, 40, SC({ d: 19.5, d1: 18.5, y: -1, ly: -0.2 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.d11 - 0.08, 44, SC({ d: 20, d1: 19, x: -4, y: 0, ly: 0 }));
S(T.d30 - 0.08, 46, SC({ d: 20, d1: 19, x: 2, y: 0, ly: 0 }));
// 26 ok on continue
S(T.ok3 - 0.08, 40, F(host, { d: 7.0, d1: 6.4, yaw: -0.15, ly: 0.6, dy: 0.4 }), () => { hostState = { g: "ok", face: { eyes: "sparkle", mouth: "grin" }, mic: true }; return [BUB(host, "ON CONTINUE ! 🔥", 0.1, 46)]; });
// 27-28 phone: share + Plus
S(T.appuie - 0.1, 40, SC({ d: 19.5, d1: 18, y: -0.6, ly: 0 }), H("talk", { eyes: "open", mouth: "smile" }));
S(T.scroll - 0.1, 40, SC({ d: 19, d1: 18, y: -0.4, ly: 0 }));
// 29-30 3rd app -> Snapchat
S(T.si4 - 0.1, 40, SC({ d: 19.5, d1: 18.5, y: 0, ly: 0 }));
S(T.snap - 0.25, 40, SC({ d: 19, d1: 17.8, y: 0, ly: 0 }));
// 31 big elimination
S(T.elim4 - 0.25, 50, C([-11, 13, 14], [0, 4, -7], [-9.5, 12.5, 12.5], [0, 4, -7]), () => { hostState = { g: "point", face: { eyes: "squint", mouth: "grin" }, mic: true }; return [BUB(A(0, 3).ch, "NOOON ! 😭", 0.3, 44)]; });
// 32 survivors cheer
S(T.si5 - 0.1, 48, C([10, 12.5, 16], [-1.5, 5, -8], [9, 11.5, 13], [-1.5, 5.5, -8]), H("cheer", { eyes: "happy", mouth: "laugh" }, { mic: false }));
// 33 1% trophy
S(T.dans - 0.1, 40, SC({ d: 19.5, d1: 17.5, y: -0.8, ly: 0 }), H("cheer", { eyes: "happy", mouth: "laugh" }, { mic: false }));
// 34 comment "survivant"
S(T.ecris - 0.1, 40, SC({ d: 18.5, d1: 17.5, y: 0.2, ly: 0.4 }), H("talk", { eyes: "open", mouth: "grin" }));
// 35 abonne-toi partie 2 — host points
S(T.abonne - 0.1, 40, F(host, { d: 4.7, d1: 4.1, yaw: 0.15, yaw1: 0.05, ly: -0.4, dy: -0.1 }), H("point", { eyes: "sparkle", mouth: "grin", brows: "up" }));
// 36 like — heart hands
S(T.like - 0.1, 42, F(host, { d: 7.0, d1: 6.4, yaw: -0.15, ly: 0.9, dy: 0.8 }), () => { hostState = { g: "heart", face: { eyes: "happy", mouth: "grin", blush: true }, mic: false }; return []; });
// 37 final pull back
S(T.prouver - 0.1, 46, C([0, 8, 15], [0, 6.5, -6], [0, 9, 27], [0, 8.5, -6]), H("cheer", { eyes: "happy", mouth: "laugh" }, { mic: false }));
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
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, html: cur.map((w) => w.h).join(" ") }); cur = []; };
  for (const tk of toks) {
    const clean = tk.w.replace(/[.,!?;:"«»]/g, ""), low = clean.toLowerCase();
    const txt = KEEP_CASE.has(norm(clean)) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    const base = norm(clean).replace(/^t'/, "").replace(/-toi$/, "");
    const h = HILITE.has(base) ? `<span class="y">${txt}</span>` : txt;
    cur.push({ s: tk.s, h });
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
  const windows = [[T.si2 - 0.1, T.d9 - 0.1, T.merci - 0.05], [T.abonne - 0.1, DUR + 1, T.like - 0.05]];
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
  drawLED(Math.floor(t * 15) / 15);
  drawScreen(t);
  beams.forEach((b, k) => { b.rotation.set(Math.sin(t * 0.9 + k) * 0.3, 0, (k < 3 ? 0.25 : -0.25) + Math.sin(t * 0.7 + k * 1.7) * 0.2); });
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
