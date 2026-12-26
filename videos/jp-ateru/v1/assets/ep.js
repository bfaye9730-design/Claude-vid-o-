// 当てたら即アウト SERIES — one engine, 4 themes picked by window.EP.THEME:
// 1 部屋 what are you doing · 2 食堂 favourite food · 3 風船 first letter + month · 4 中国庭園 Chinese name by month
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, eio, eout, rng } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex, planks, paint, resolveLimbs } from "./world.js";

const { LINES, DUR, THEME } = window.EP;
const TH = THEME;
const OFF = window.EP.OFF || 0, PETALS = TH === 4;
const FONT = '"MR", "Montserrat", sans-serif';

// ---------------- timing helpers (from the aligned script) ----------------
const LN = Object.fromEntries(LINES.map((l) => [l.k, l]));
const has = (k) => !!LN[k];
const Ls = (k) => LN[k].s;
const Le = (k) => LN[k].e;
function At(k, sub, n = 1) { const l = LN[k]; let i = -1; for (let j = 0; j < n; j++) { i = l.t.indexOf(sub, i + 1); if (i < 0) throw new Error(`At ${k} ${sub} ${n}`); } return l.c[i]; }
function items(k) { const l = LN[k], out = []; for (const m of l.t.matchAll(/[^、。！？…]+/g)) out.push({ text: m[0], s: l.c[m.index] }); return out; }

// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.98;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.36;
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

// per-theme look
const LOOK = {
  1: { bg: "#2a2350", hemi: ["#efe6ff", "#5a4a8a", 1.5], spots: ["#ffb066", "#8fa8ff"], wall: "#5d55a8", wallPat: "room", floor: ["#c99a6b", "#b8875a"], tiers: ["#ff9d5c", "#fff1dc", "#ff9d5c"], disc: "#ffb03a",
       board: { c0: "#3a4fb8", c1: "#151a4a", ray: "rgba(255,255,255,0.06)", banner: "#ffffff", bannerText: "#2a2f8a", title: "今なにしてる？", frame: "#15151c" } },
  2: { bg: "#ffe9b8", hemi: ["#fffaf0", "#a8733a", 1.6], spots: ["#ffb35a", "#ffe2b0"], wall: "#ffd873", wallPat: "check", floor: ["#d9a06a", "#c98c56"], tiers: ["#e2402f", "#fff6e4", "#e2402f"], disc: "#e2402f",
       board: { c0: "#ff7a3d", c1: "#b3260f", ray: "rgba(255,240,180,0.12)", banner: "#ffffff", bannerText: "#c8260f", title: "好きな食べ物", frame: "#8a4a1f" } },
  3: { bg: "#bfe8ff", hemi: ["#ffffff", "#7aa0c0", 1.6], spots: ["#ff9ad0", "#a8e8ff"], wall: "#8fd6f7", wallPat: "dots", floor: ["#f0d2a4", "#e3c08c"], tiers: ["#8e63d6", "#ffffff", "#ff5f9e"], disc: "#8e63d6",
       board: { c0: "#9a6cf0", c1: "#4a1f9c", ray: "rgba(255,255,255,0.09)", banner: "#ffffff", bannerText: "#5a2ab0", title: "名前＆誕生月", frame: "#ffd84d" } },
  4: { bg: "#7a1a1a", hemi: ["#fff0e0", "#8a3a2a", 1.6], spots: ["#ff7a4a", "#ffd890"], wall: "#c23a2e", wallPat: "cloud", floor: ["#b9b2a4", "#a8a192"], tiers: ["#2f8f7a", "#fff3d6", "#2f8f7a"], disc: "#e0a92e",
       board: { c0: "#1f8f7c", c1: "#0c4038", ray: "rgba(255,225,140,0.10)", banner: "#ffd45a", bannerText: "#8a1a10", title: "中国の名前", frame: "#e0a92e" } },
}[TH];
scene.background = new THREE.Color(LOOK.bg);
const hemi = new THREE.HemisphereLight(LOOK.hemi[0], LOOK.hemi[1], LOOK.hemi[2] * 0.62); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff2e0", 1.75); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 });
key.position.set(8, 30, 26); key.target.position.set(0, 2, -4);
scene.add(key); scene.add(key.target);
const spotA = new THREE.PointLight(LOOK.spots[0], 140, 40, 1.6); spotA.position.set(-12, 14, 4); scene.add(spotA);
const spotB = new THREE.PointLight(LOOK.spots[1], 140, 40, 1.6); spotB.position.set(12, 14, 4); scene.add(spotB);
const boardLight = new THREE.PointLight("#ffd27a", 60, 22, 1.5); boardLight.position.set(0, 12, -7); scene.add(boardLight);

const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// ---------------- characters ----------------
const HOSTS = {
  // 1: detective boy, beige trench coat, brown cap
  1: { skin: "#f2c8a0", hair: "short", hairColor: "#3a2214", shirtColor: "#d2ab72", sleeves: "long", pants: "#4a3a2c", shoes: "#2a1c14", seed: 141,
       shirt: (g, w, h) => { g.fillStyle = "#b98f56"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.42, 0); g.lineTo(w * 0.5, 90); g.lineTo(w * 0.2, 60); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.5, 90); g.lineTo(w * 0.8, 60); g.closePath(); g.fill(); g.fillStyle = "#8a5f30"; g.fillRect(0, h * 0.64, w, 30); g.fillStyle = "#ffd84d"; g.fillRect(w / 2 - 22, h * 0.62, 44, 40); g.fillStyle = "#5a3a1c"; for (const x of [-34, 34]) for (const y of [110, 150]) { g.beginPath(); g.arc(w / 2 + x, y, 8, 0, 7); g.fill(); } } },
  // 2: young cook, white jacket, red scarf, tall hat
  2: { skin: "#e0ac7e", hair: "curly", hairColor: "#2b1a10", shirtColor: "#ffffff", sleeves: "long", pants: "#2b3350", shoes: "#222222", seed: 142,
       shirt: (g, w, h) => { g.fillStyle = "#e2402f"; g.beginPath(); g.moveTo(w * 0.24, 0); g.lineTo(w * 0.76, 0); g.lineTo(w * 0.5, 70); g.closePath(); g.fill(); g.fillStyle = "#2b3350"; for (const x of [-32, 32]) for (const y of [100, 142, 184]) { g.beginPath(); g.arc(w / 2 + x, y, 9, 0, 7); g.fill(); } } },
  // 3: party girl, pink pigtails hair, purple top with a gold star, tiny crown
  3: { skin: "#f6d2b4", hair: "pigtails", hairColor: "#ff7fb5", bow: "#ffd84d", lashes: true, shirtColor: "#7a4fe0", sleeves: "short", pants: "#ffffff", shoes: "#ff5f9e", seed: 143,
       shirt: (g, w, h) => { g.fillStyle = "#ffd84d"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 68; g.lineTo(w / 2 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.closePath(); g.fill(); } },
  // 4: girl in a red silk jacket with gold trim, black bun
  4: { skin: "#f6d2b4", hair: "bun", hairColor: "#141414", bow: "#ffd45a", lashes: true, shirtColor: "#d4252a", sleeves: "long", pants: "#5a1016", shoes: "#e0a92e", seed: 144,
       shirt: (g, w, h) => { g.strokeStyle = "#ffd45a"; g.lineWidth = 12; g.beginPath(); g.moveTo(w * 0.3, 0); g.quadraticCurveTo(w * 0.5, 40, w * 0.5, 60); g.quadraticCurveTo(w * 0.55, 100, w * 0.85, 120); g.stroke(); g.fillStyle = "#ffd45a"; g.fillRect(0, h - 26, w, 14); for (const [x, y] of [[0.5, 62], [0.62, 104], [0.8, 122]]) { g.beginPath(); g.arc(w * x, y, 13, 0, 7); g.fill(); } g.fillStyle = "rgba(255,212,90,0.8)"; for (const [x, y] of [[70, 170], [w - 80, 190]]) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 9, 0, 7); g.fill(); } } },
}[TH];
const host = makeChar(HOSTS);
// hats
if (TH === 1) { const brown = sm("#8a5f34", { roughness: 0.8 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), brown); dome.scale.y = 0.72; dome.position.y = 1.2; dome.castShadow = true; host.head.add(dome);
  const bandM = new THREE.Mesh(new THREE.CylinderGeometry(0.875, 0.875, 0.14, 40, 1, true), sm("#4a2f18", { side: THREE.DoubleSide })); bandM.position.y = 1.26; host.head.add(bandM);
  for (const s of [1, -1]) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 28), brown); br.scale.z = 0.75; br.position.set(0, 1.2, s * 0.72); br.rotation.x = s * 0.18; br.castShadow = true; host.head.add(br); } }
if (TH === 2) { const w = sm("#ffffff", { roughness: 0.8 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.55, 32), w); b.position.y = 1.5; host.head.add(b); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; const p = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), w); p.position.set(k ? Math.cos(a) * 0.45 : 0, 1.98, k ? Math.sin(a) * 0.45 : 0); p.castShadow = true; host.head.add(p); } }
if (TH === 3) { const gold = sm("#ffcf3a", { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 28, 1, true), gold); c.position.y = 1.62; host.head.add(c); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; const p = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 8), gold); p.position.set(Math.cos(a) * 0.4, 1.86, Math.sin(a) * 0.4); host.head.add(p); } }
if (TH === 4) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), sm(s > 0 ? "#ff5a6a" : "#ffd45a")); f.position.set(s * 0.5, 1.5, 0.45); host.head.add(f); }
// microphone in the host's right hand (arms[0])
{
  const mic = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.34, 20), sm("#222", { metalness: 0.4, roughness: 0.35 })); handle.position.y = 0.58; mic.add(handle);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 20), sm(LOOK.disc)); ring.position.y = 0.72; mic.add(ring);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), sm("#9a9aa6", { metalness: 0.7, roughness: 0.3 })); ball.position.y = 0.95; mic.add(ball);
  mic.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  host.arms[0].add(mic); host.extras.mic = mic;
}
const KIDS = [];
const HAIRS = ["spiky", "pigtails", "short", "bun", "long", "slick", "curly"];
const SKINS = ["#f6d2b4", "#f2c8a0", "#e0ac7e", "#f0bf98", "#c68a5e", "#f6d2b4", "#e8b890"];
const HAIRC = ["#141414", "#2b1a10", "#1d1d22", "#5b3421", "#141414", "#7a4b2a", "#e9a8c8", "#111111"];
const BASE = ["#ff8fbf", "#5bc0ff", "#ffd84d", "#46b45a", "#ffffff", "#ff7a3d", "#b07cff", "#ff5fa8", "#3fcf9a", "#6f7cff", "#ffc2dc", "#e8463c", "#2aa6a0", "#f3c623", "#8e63d6"];
const SHIRTS = BASE.map((_, i) => BASE[(i * 4 + TH * 3) % 15]);
const PANTS = ["#333a48", "#6fa8e8", "#2c2c35", "#3a5a9a", "#4a3f35", "#2b3a4a", "#5a4a8a"];
const stripes = (col) => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 5; i++) g.fillRect(0, 30 + i * 46, w, 16); };
const logo = (txt, col = "rgba(255,255,255,0.9)") => (g, w, h) => { g.fillStyle = col; g.font = `900 60px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, 125); };
const sailor = (g, w, h) => { g.fillStyle = "#26315e"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, 140); g.closePath(); g.fill(); g.fillStyle = "#e5333f"; g.beginPath(); g.moveTo(w / 2 - 36, 112); g.lineTo(w / 2 + 36, 112); g.lineTo(w / 2, 170); g.closePath(); g.fill(); };
const gakuran = (g, w, h) => { g.fillStyle = "#ffd84d"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 52, 9, 0, 7); g.fill(); } };
const KANJI = ["祝", "夢", "笑", "福", "愛", "楽", "元気", "友"];
for (let i = 0; i < 15; i++) {
  const hair = HAIRS[(i * 3 + TH) % HAIRS.length];
  const girl = hair === "pigtails" || hair === "long" || hair === "bun";
  let shirt = i % 3 === 0 ? stripes("rgba(255,255,255,0.35)") : i % 3 === 1 ? logo(KANJI[i % KANJI.length]) : null;
  const kid = makeChar({ skin: SKINS[(i * 5) % SKINS.length], hair, hairColor: HAIRC[(i * 7 + TH * 3) % HAIRC.length], bow: ["#ff4f9a", "#5bc0ff", "#ffd84d"][i % 3], lashes: girl,
    shirtColor: SHIRTS[i], sleeves: i % 2 ? "short" : "long", pants: PANTS[(i * 3) % PANTS.length], shoes: ["#fff", "#222", "#e8463c"][i % 3], seed: 160 + i * 3 + TH * 50, shirt });
  if (TH === 3 && i % 2 === 0) {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 28, 1, true), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5,
      map: cvTex(256, 256, (g, w, h) => { g.fillStyle = ["#ff4f9a", "#5bc0ff", "#ffd84d", "#46b45a"][i % 4]; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let k = 0; k < 6; k++) { g.save(); g.translate(k * 50, 0); g.rotate(0.5); g.fillRect(0, -40, 18, 400); g.restore(); } }) }));
    hat.position.set(0.12, 1.72, 0); hat.rotation.z = -0.2; hat.castShadow = true; kid.head.add(hat);
  }
  if (TH === 1 && i % 3 === 0) { // night caps
    const col = ["#5bc0ff", "#ff8fbf", "#46b45a"][(i / 3) % 3]; const cap = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.1, 28), sm(col, { roughness: 0.9 })); cap.position.set(0, 1.75, -0.08); cap.rotation.x = -0.25; cap.castShadow = true; kid.head.add(cap);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), sm("#ffffff", { roughness: 0.9 })); pom.position.set(0, 2.3, -0.24); kid.head.add(pom);
  }
  if (TH === 2 && i % 3 === 1) { // little paper chef hats
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.5, 24), sm("#ffffff")); hat.position.y = 1.55; kid.head.add(hat);
  }
  KIDS.push(kid);
}
const CH = [host, ...KIDS];
for (const ch of CH) scene.add(ch.root);

// ---------------- set (same stage layout, dressed per theme) ----------------
const STAGE = new THREE.Group(); scene.add(STAGE);
const REF = {};
function wallTex() {
  return cvTex(512, 512, (g, w, h) => {
    g.fillStyle = LOOK.wall; g.fillRect(0, 0, w, h);
    const r = rng(5);
    if (LOOK.wallPat === "room") for (let i = 0; i < 22; i++) { const x = 25 + (i % 5) * 105 + (Math.floor(i / 5) % 2) * 50, y = 50 + Math.floor(i / 5) * 105; g.fillStyle = i % 3 ? "rgba(255,255,255,0.22)" : "rgba(255,216,77,0.6)"; g.beginPath(); if (i % 3) for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, q = k % 2 ? 5 : 13; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } else { g.arc(x, y, 17, 0.6, 5.2); g.quadraticCurveTo(x - 6, y, x + 14, y + 9); } g.fill(); }
    if (LOOK.wallPat === "check") { g.fillStyle = "rgba(255,255,255,0.45)"; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64); }
    if (LOOK.wallPat === "dots") { const DC = ["#ffffff", "#ffd84d", "#ff9ad0", "#b7f0c0"]; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.fillStyle = DC[(x + y * 2) % 4]; g.globalAlpha = 0.6; g.beginPath(); g.arc(42 + x * 85 + (y % 2) * 40, 42 + y * 85, 15, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (LOOK.wallPat === "cloud") { g.strokeStyle = "rgba(255,212,90,0.4)"; g.lineWidth = 6; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { const X = 70 + x * 170 + (y % 2) * 85, Y = 70 + y * 128; g.beginPath(); g.arc(X, Y, 26, Math.PI, 0); g.arc(X + 44, Y + 4, 18, Math.PI, 0.3); g.moveTo(X - 26, Y); g.arc(X - 42, Y + 2, 16, 0, Math.PI, true); g.moveTo(X - 58, Y + 6); g.lineTo(X + 62, Y + 6); g.stroke(); } }
  }, [4, 2]);
}
async function buildSet() {
  const S = STAGE;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), new THREE.MeshStandardMaterial({ map: planks(LOOK.floor[0], LOOK.floor[1], [6, 6]), roughness: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 5; floor.receiveShadow = true; S.add(floor);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.3, 48), sm(LOOK.disc, { roughness: 0.35 })); disc.position.set(-7, 0.15, 2); disc.receiveShadow = true; S.add(disc);
  const discTop = new THREE.Mesh(new THREE.CircleGeometry(3.7, 48), new THREE.MeshStandardMaterial({ roughness: 0.4, map: cvTex(512, 512, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = { 1: "#ffe3b0", 2: "#ffd0c4", 3: "#dccbff", 4: "#ffe6a0" }[TH]; for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 260, (k / 16) * Math.PI * 2, ((k + 0.5) / 16) * Math.PI * 2); g.fill(); } g.fillStyle = LOOK.disc; g.beginPath(); g.arc(256, 256, 70, 0, 7); g.fill(); }) }));
  discTop.rotation.x = -Math.PI / 2; discTop.position.set(-7, 0.31, 2); S.add(discTop);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: 0.85 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), wallM); back.position.set(0, 15, -12); back.receiveShadow = true; S.add(back);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), wallM); side.position.set(s * 22, 15, 8); side.rotation.y = -s * Math.PI / 2; S.add(side); }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), wallM); front.position.set(0, 15, 28); front.rotation.y = Math.PI; S.add(front);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), sm({ 1: "#3a3478", 2: "#fff3d8", 3: "#ffffff", 4: "#7a1f18" }[TH], { roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 30, 8); S.add(ceil);
  // bleachers: 3 tiers
  const tierM = LOOK.tiers.map((c) => sm(c, { roughness: 0.45 }));
  [{ y: 0.6, z: -4.2 }, { y: 1.9, z: -6.6 }, { y: 3.2, z: -9.0 }].forEach((t, k) => { const b = rbm(15, t.y, 2.4, tierM[k], 0.12); b.position.set(0, t.y / 2, t.z); S.add(b); });
  const backTier = rbm(15, 3.2, 1.6, tierM[2], 0.1); backTier.position.set(0, 1.6, -10.8); S.add(backTier);
  // ---- board ----
  const BW = 7.2, BH = 9.6, BY = 12.4, BZ = -11.4;
  const frame = rbm(BW + 1.1, BH + 1.1, 0.6, sm(LOOK.board.frame, { metalness: TH >= 3 ? 0.5 : 0.1, roughness: 0.35 }), 0.25); frame.position.set(0, BY, BZ - 0.15); S.add(frame);
  REF.bulbs = [];
  if (TH !== 1) {
    const per = 2 * (BW + BH);
    for (let k = 0; k < 44; k++) {
      let d = (k / 44) * per, x, y;
      if (d < BW) { x = -BW / 2 + d; y = BH / 2; } else if ((d -= BW) < BH) { x = BW / 2; y = BH / 2 - d; } else if ((d -= BH) < BW) { x = BW / 2 - d; y = -BH / 2; } else { d -= BW; x = -BW / 2; y = -BH / 2 + d; }
      const m = new THREE.MeshStandardMaterial({ color: "#fff6d0", emissive: "#ffd36a", emissiveIntensity: 1.5 });
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), m); b.position.set(x * 1.07, BY + y * 1.055, BZ + 0.2); S.add(b); REF.bulbs.push(m);
    }
  }
  const bc = document.createElement("canvas"); bc.width = 720; bc.height = 960;
  REF.boardCanvas = bc; REF.boardTex = new THREE.CanvasTexture(bc); REF.boardTex.colorSpace = THREE.SRGBColorSpace; REF.boardTex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: REF.boardTex, toneMapped: false }));
  screen.position.set(0, BY, BZ + 0.22); S.add(screen);

  const BC = ["#ff4f9a", "#5bc0ff", "#ffd84d", "#46b45a", "#ff7a3d", "#b07cff"];
  const lantern = (x, y, z, col, txt, s = 1) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.8 * s, 24, 16), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.6,
      map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.12)"; for (let y2 = 8; y2 < h; y2 += 14) g.fillRect(0, y2, w, 2); if (txt) { g.fillStyle = "#111"; g.font = `900 52px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w * 0.25, h / 2); g.fillText(txt, w * 0.75, h / 2); } }) }));
    l.scale.y = 1.25; l.position.set(x, y, z); S.add(l);
    for (const dy of [1, -1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.42 * s, 0.16, 20), sm("#222")); cap.position.set(x, y + dy * 0.98 * s, z); S.add(cap); }
  };
  // ---- theme props ----
  const cyl = (r1, r2, h, m, x, y, z, seg = 28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; S.add(c); return c; };
  const box = (w, h, d, col, x, y, z, r = 0.08) => { const b = rbm(w, h, d, typeof col === "string" ? sm(col) : col, r); b.position.set(x, y, z); S.add(b); return b; };
  const ball = (r, col, x, y, z, o = {}) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), sm(col, o)); b.position.set(x, y, z); b.castShadow = true; S.add(b); return b; };
  const plane = (w, h, x, y, z, cw, chh, draw) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, map: cvTex(cw, chh, draw) })); p.position.set(x, y, z); S.add(p); return p; };
  const strip = (cols) => { for (let k = 0; k < 40; k++) { const x = -20 + k, y = 23.5 - Math.abs(Math.sin((k / 40) * Math.PI * 3)) * 1.6; ball(0.2, "#ffffff", x, y, -11.7, { emissive: cols[k % cols.length], emissiveIntensity: 1.6 }); } };
  const gift = (x, z, s, col, rib) => { box(s, s, s, col, x, s / 2, z, 0.06); for (const rr of [0, 1]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(rr ? s + 0.02 : 0.22, s + 0.02, rr ? 0.22 : s + 0.02), sm(rib)); rb.position.set(x, s / 2, z); S.add(rb); } };
  if (TH === 1) {
    strip(["#ffd36a", "#ff9ad0", "#8fc8ff"]);
    // night window
    plane(6.4, 7.4, -13, 16, -11.85, 300, 346, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#10164a"); k.addColorStop(1, "#4a5cc0"); g.fillStyle = k; g.fillRect(0, 0, w, h); const r = rng(4); g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.8, 3, 3); g.fillStyle = "#fff2b8"; g.beginPath(); g.arc(200, 90, 42, 0, 7); g.fill(); g.fillStyle = "#1a1f52"; for (let i = 0; i < 6; i++) g.fillRect(i * 52, h - 60 - (i * 37) % 70, 46, 140); g.strokeStyle = "#fff6e6"; g.lineWidth = 18; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
    for (const x of [-16.9, -9.1]) box(1.1, 8.6, 0.3, "#ff8a5c", x, 15.6, -11.7);
    // poster
    plane(5, 6.4, 13, 16.5, -11.85, 250, 320, (g, w, h) => { g.fillStyle = "#ffd84d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.font = `120px "Noto Color Emoji"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🔍", w / 2, 120); g.fillStyle = "#2a2350"; g.font = `900 54px ${FONT}`; g.fillText("見てるよ", w / 2, 250); });
    // bed
    box(6.2, 1.0, 8.4, "#8a5a34", 13.2, 0.7, -3.4); box(5.8, 0.9, 8.0, "#ffffff", 13.2, 1.6, -3.4, 0.25); box(6.0, 0.7, 5.4, "#5b7cff", 13.2, 2.0, -2.0, 0.25); box(6.4, 4.2, 0.5, "#a86c3e", 13.2, 2.1, -7.8, 0.2); box(3.4, 0.8, 1.6, "#fff1dc", 13.2, 2.4, -6.4, 0.35);
    // toilet next to the host
    const wc = sm("#ffffff", { roughness: 0.2 }); cyl(0.7, 0.55, 1.3, wc, -12.6, 0.65, 0.4); const seat = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.2, 14, 32), wc); seat.rotation.x = Math.PI / 2; seat.position.set(-12.6, 1.4, 0.5); seat.castShadow = true; S.add(seat); box(1.8, 1.7, 0.7, wc, -12.6, 2.1, -0.8, 0.15); cyl(0.35, 0.35, 0.5, sm("#fff8ea"), -10.9, 0.25, -0.6);
    // desk with homework + lamp
    box(4.2, 0.3, 2.2, "#b9793f", -15.4, 3.0, -8.6); for (const [x, z] of [[-17.2, -9.4], [-13.6, -9.4], [-17.2, -7.8], [-13.6, -7.8]]) box(0.3, 3, 0.3, "#8a5a34", x, 1.5, z, 0.04);
    box(1.4, 0.25, 1.0, "#e8463c", -15.0, 3.3, -8.4, 0.04); box(1.3, 0.22, 0.95, "#46b45a", -15.05, 3.54, -8.4, 0.04); cyl(0.08, 0.08, 1.6, sm("#333"), -16.7, 3.9, -8.8); const lampS = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.8, 24, 1, true), sm("#ffd84d", { emissive: "#ffb040", emissiveIntensity: 0.9, side: THREE.DoubleSide })); lampS.position.set(-16.7, 4.9, -8.8); S.add(lampS);
  }
  if (TH === 2) {
    // striped awning over the back wall
    for (let k = 0; k < 22; k++) { const m = rbm(2.0, 0.25, 3.4, sm(k % 2 ? "#ffffff" : "#e2402f"), 0.05); m.position.set(-21 + k * 2, 23.6, -10.4); m.rotation.x = 0.55; S.add(m); const sc = cyl(1.0, 1.0, 0.2, sm(k % 2 ? "#ffffff" : "#e2402f"), -21 + k * 2, 22.6, -8.95, 20); sc.rotation.x = Math.PI / 2; }
    // hanging menu strips
    ["ラーメン", "カレー", "お寿司"].forEach((w0, i) => { for (const s of [-1, 1]) { const txt = s < 0 ? w0 : ["餃子", "うどん", "焼肉"][i]; plane(1.7, 6.2, s * (8.6 + i * 3.1), 16.5, -11.8, 110, 400, (g, w, h) => { g.fillStyle = "#fff8e2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c8260f"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#c8260f"; g.font = `900 70px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; const c = [...txt]; c.forEach((ch, j) => { if (ch === "ー") { g.fillRect(w / 2 - 6, h / 2 + (j - (c.length - 1) / 2) * 84 - 28, 12, 56); } else g.fillText(ch, w / 2, h / 2 + (j - (c.length - 1) / 2) * 84); }); }); } });
    // giant ramen bowl (right)
    { const x = 12.8, z = -2.8; box(6, 1.0, 6, "#a8683a", x, 0.5, z, 0.15); cyl(2.9, 1.5, 2.6, sm("#e2402f", { roughness: 0.25 }), x, 2.3, z, 40); cyl(2.95, 2.95, 0.25, sm("#ffffff"), x, 3.62, z, 40); cyl(2.65, 2.65, 0.1, sm("#e09a45", { roughness: 0.25 }), x, 3.74, z, 40);
      for (let k = 0; k < 7; k++) { const t0 = new THREE.Mesh(new THREE.TorusGeometry(0.8 + (k % 3) * 0.42, 0.1, 8, 34), sm("#ffe6a0")); t0.rotation.x = Math.PI / 2; t0.position.set(x - 0.4 + (k % 2) * 0.5, 3.8 + k * 0.03, z + 0.3); S.add(t0); }
      for (const [dx, dz] of [[-1.1, -0.9], [0.4, -1.4]]) cyl(0.72, 0.72, 0.2, sm("#c98058"), x + dx, 3.98, z + dz); const egg = ball(0.62, "#ffffff", x + 1.3, 4.0, z + 0.5); egg.scale.y = 0.5; const yolk = ball(0.32, "#ff9a2a", x + 1.3, 4.18, z + 0.5); yolk.scale.y = 0.5; box(1.5, 2.2, 0.08, "#1d2a1d", x - 1.4, 4.6, z - 1.8, 0.03);
      for (const d of [0, 0.4]) { const c = cyl(0.09, 0.06, 6.5, sm("#8a2a1a"), x + 2.0 + d, 5.4, z + 0.2, 12); c.rotation.z = -0.9; } }
    // giant onigiri + soy bottle (left), counter with pizza near the host
    { const sh = new THREE.Shape(); sh.moveTo(-1.5, 0.3); sh.quadraticCurveTo(-1.7, 0, -1.2, 0); sh.lineTo(1.2, 0); sh.quadraticCurveTo(1.7, 0, 1.5, 0.3); sh.lineTo(0.4, 2.7); sh.quadraticCurveTo(0, 3.2, -0.4, 2.7); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 4 }), sm("#ffffff", { roughness: 0.95 })); o.position.set(-15.2, 0.25, -5.5); o.rotation.y = 0.3; o.scale.setScalar(1.35); o.castShadow = true; S.add(o); const nori = rbm(1.7, 1.7, 1.75, sm("#17231a", { roughness: 0.9 }), 0.05); nori.position.set(-15.0, 1.0, -4.9); nori.rotation.y = 0.3; S.add(nori); }
    box(3.6, 2.6, 2.4, "#c98c56", -12.4, 1.3, 1.2); cyl(1.15, 1.15, 0.12, sm("#ffffff"), -12.4, 2.68, 1.2, 36); cyl(1.02, 1.02, 0.14, sm("#e0a04a"), -12.4, 2.78, 1.2, 36); cyl(0.9, 0.9, 0.1, sm("#ffd45a"), -12.4, 2.86, 1.2, 36); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; cyl(0.17, 0.17, 0.06, sm("#d8322a"), -12.4 + Math.cos(a) * 0.55, 2.94, 1.2 + Math.sin(a) * 0.55, 16); }
  }
  if (TH === 3) {
    strip(["#ff5fa8", "#5bc0ff", "#ffd84d", "#46b45a"]);
    const KN = ["あ", "ゆ", "み", "た", "は", "り", "さ", "ま", "か", "な", "こ", "ひ"], KC = ["#ff5f9e", "#5b8cff", "#ffb03a", "#3fbf7a", "#9a6cf0", "#ff6a4a"];
    const balloon = (x, y, z, i, r = 1.25) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 30, 22), sm(KC[i % 6], { roughness: 0.25 })); b.scale.y = 1.15; b.position.set(x, y, z); b.castShadow = true; S.add(b);
      const lab = new THREE.Mesh(new THREE.CircleGeometry(r * 0.66, 30), new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = KC[i % 6]; g.font = `900 92px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(KN[i % 12], 64, 70); }) })); lab.position.set(x, y, z + r + 0.02); S.add(lab);
      const st = cyl(0.025, 0.025, y - r, sm("#ffffff"), x, (y - r) / 2, z, 6); st.castShadow = false; };
    [[-16.5, 9, -8], [-13.6, 11.5, -9], [-10.8, 8.8, -8.5], [-17.5, 13.5, -9.5], [-14.6, 15.6, -9.8], [-11.2, 14, -9.6], [16.5, 9.4, -8], [13.6, 11.2, -9], [10.8, 8.6, -8.5], [17.5, 14, -9.5], [14.4, 15.8, -9.8], [11.3, 13.8, -9.6]].forEach(([x, y, z], i) => balloon(x, y, z, i));
    // big birthday cake (right)
    cyl(3.0, 3.0, 1.8, sm("#fff4f8"), 13.2, 0.9, -2.6, 44); cyl(2.0, 2.0, 1.5, sm("#ff9ac8"), 13.2, 2.55, -2.6, 44); for (const [r0, y] of [[2.95, 1.8], [1.95, 3.3]]) { const to = new THREE.Mesh(new THREE.TorusGeometry(r0, 0.2, 12, 44), sm("#ff5f9e")); to.rotation.x = Math.PI / 2; to.position.set(13.2, y, -2.6); S.add(to); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, x = 13.2 + Math.cos(a) * 1.2, z = -2.6 + Math.sin(a) * 1.2; cyl(0.12, 0.12, 0.9, sm(KC[k]), x, 3.8, z, 12); ball(0.14, "#ffd84d", x, 4.4, z, { emissive: "#ff9a20", emissiveIntensity: 2 }); }
    // kana blocks (left)
    [[-12.8, 0.8, 0.6, 0], [-11.0, 0.8, -1.2, 1], [-12.6, 2.4, 0.3, 2]].forEach(([x, y, z, i]) => { const b = box(1.55, 1.55, 1.55, ["#ff5f9e", "#5b8cff", "#ffb03a"][i], x, y, z, 0.12); b.rotation.y = 0.35 - i * 0.12; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#333"; g.font = `900 96px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("あいう"[i], 64, 70); }) })); f.position.set(0, 0, 0.79); b.add(f); });
    gift(-15.8, -3.4, 1.6, "#46b45a", "#ffd84d"); gift(9.6, -0.6, 1.1, "#5b8cff", "#ffffff");
  }
  if (TH === 4) {
    const gold = sm("#e0a92e", { metalness: 0.5, roughness: 0.35 }), red = sm("#b3201c");
    // columns + beam around the board, round windows
    for (const s of [-1, 1]) { cyl(0.6, 0.65, 23, red, s * 6.4, 11.5, -10.7); cyl(0.8, 0.8, 0.5, gold, s * 6.4, 20.6, -10.7); cyl(0.85, 0.9, 0.9, sm("#8a8578"), s * 6.4, 0.45, -10.7); }
    box(17, 1.0, 1.4, "#1f6f60", 0, 22.0, -10.7, 0.15); box(15, 0.5, 1.5, gold, 0, 21.2, -10.7, 0.1);
    for (const s of [-1, 1]) { plane(6.4, 6.4, s * 13.4, 14, -11.85, 256, 256, (g, w) => { g.fillStyle = "#c23a2e"; g.fillRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(128, 128, 118, 0, 7); g.clip(); const k = g.createLinearGradient(0, 0, 0, w); k.addColorStop(0, "#9fdcf0"); k.addColorStop(1, "#f3f8ea"); g.fillStyle = k; g.fillRect(0, 0, w, w); g.fillStyle = "#7fb8a8"; g.beginPath(); g.moveTo(0, 210); g.lineTo(60, 110); g.lineTo(100, 180); g.lineTo(150, 80); g.lineTo(210, 170); g.lineTo(256, 130); g.lineTo(256, 256); g.lineTo(0, 256); g.fill(); g.restore(); g.strokeStyle = "#e0a92e"; g.lineWidth = 18; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); }); }
    for (const [x, y] of [[-17, 20], [-10, 20.5], [10, 20.5], [17, 20]]) { lantern(x, y, -9.8, "#ff4a2e", "福", 1.15); cyl(0.05, 0.05, 1.4, gold, x, y - 1.9, -9.8, 8); cyl(0.03, 0.03, 9, sm("#4a1a12"), x, y + 5.6, -9.8, 6); }
    // bamboo (right) and plum tree (left)
    const r2 = rng(31); for (let k = 0; k < 9; k++) { const x = 11.2 + (k % 5) * 1.5 + r2() * 0.5, z = -8.6 + Math.floor(k / 5) * 2 + r2(), h = 8 + r2() * 4; const gr = sm("#4fae4a"); cyl(0.24, 0.26, h, gr, x, h / 2, z, 12); for (let y = 1.4; y < h; y += 1.5) cyl(0.29, 0.29, 0.1, sm("#2f7f34"), x, y, z, 12); for (let j = 0; j < 6; j++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.6, 5), sm("#6cc95a")); const a = r2() * 6.283; lf.position.set(x + Math.cos(a) * 0.7, h - 0.4 - j * 0.6, z + Math.sin(a) * 0.5); lf.rotation.set(0, 0, -Math.cos(a) * 1.3); lf.castShadow = true; S.add(lf); } }
    { const x = -15.4, z = -6.5; cyl(0.4, 0.65, 7, sm("#5a3424", { roughness: 0.9 }), x, 3.5, z, 10); for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + r2() * 0.8, 1), sm(k % 2 ? "#ff9ac0" : "#ffc6dc", { roughness: 0.8, flatShading: true })); b.position.set(x + (r2() - 0.5) * 4.4, 7 + r2() * 2.6, z + (r2() - 0.5) * 2.6); b.castShadow = true; S.add(b); } }
    // tea table next to the host, gold ingots on the right
    cyl(1.6, 1.6, 0.2, sm("#7a2a1a"), -12.4, 2.4, 1.0, 36); cyl(0.3, 0.5, 2.3, sm("#5a1f14"), -12.4, 1.15, 1.0); ball(0.55, "#ffffff", -12.4, 3.0, 1.0, { roughness: 0.2 }); cyl(0.2, 0.3, 0.15, sm("#2f6fd0"), -12.4, 3.58, 1.0); for (const dx of [-0.9, 0.95]) cyl(0.24, 0.17, 0.3, sm("#ffffff"), -12.4 + dx, 2.65, 1.5);
    for (let k = 0; k < 4; k++) { const d = cyl(1.0 - k * 0.12, 1.0 - k * 0.12, 0.5, k % 2 ? gold : red, 11.6, 0.25 + k * 0.5, -1.4); d.castShadow = true; }
  }
  // falling particles (sakura petals / snow / confetti)
  REF.confetti = [];
  const r = rng(77);
  const PC = PETALS ? ["#ffb7d2", "#ffffff", "#ff8fbf"] : BC;
  for (let k = 0; k < 160; k++) {
    const m = new THREE.Mesh(PETALS ? new THREE.CircleGeometry(0.13, 6) : new THREE.PlaneGeometry(0.22, 0.12), new THREE.MeshStandardMaterial({ color: PC[k % PC.length], side: THREE.DoubleSide, roughness: 0.5 }));
    m.userData = { x: -14 + r() * 22, z: -9 + r() * 14, y0: 18 + r() * 8, sp: 2.2 + r() * 1.8, ph: r() * 6, rot: r() * 6 };
    m.visible = false; S.add(m); REF.confetti.push(m);
  }
  STAGE.updateMatrixWorld(true);
}

// ---------------- what each card shows ----------------
// item lines: one card per "！"-separated item. elim: kids that drop when this item's stamp lands.
const CARDS = {
  1: { d1: [["em", "🛏️", "ゴロゴロ", [10]], ["em", "📱", "片手スマホ", [4]], ["em", "🚽", "トイレ", [12]]], d2: [["em", "📚", "本当は勉強", [1]], ["em", "🍿", "食べながら", [14]], ["em", "🙉", "聞くフリ", [7]]], d3: [["em", "🦵", "足を組んでる", []], ["em", "🫣", "こっそり", [3]], ["em", "😏", "ニヤッ", [11]]], d4: [["em", "🥱", "パジャマ", [9]], ["em", "📝", "宿題まだ", []]] },
  2: { d1: [["em", "🍜", "ラーメン", [10, 4]], ["em", "🍣", "お寿司", []], ["em", "🍛", "カレー", [12]]], d2: [["em", "🥩", "焼肉", [1]], ["em", "🍗", "からあげ", [14]], ["em", "🍖", "ハンバーグ", [7]]], d3: [["em", "🍕", "ピザ", [3]], ["em", "🍳", "オムライス", []], ["em", "🥟", "餃子", [11]]], d4: [["em", "🐙", "たこ焼き", []], ["em", "🐷", "とんかつ", []], ["em", "🥢", "うどん", [13]]] },
  3: { d1: [["kana", "あ", 0, [10]], ["month", 3, "🌸", [4]], ["kana", "ゆ", 1, []], ["month", 8, "🌻", [12]]], d2: [["kana", "み", 2, [1]], ["month", 12, "🎄", []], ["kana", "た", 3, [14]], ["month", 6, "☔", [7]]], d3: [["kana", "は", 4, [3]], ["month", 10, "🎃", []], ["kana", "り", 5, []], ["month", 2, "⛄", [11]]], d4: [["kana", "さ", 1, [9]], ["month", 7, "🎋", []], ["kana", "ま", 0, [13]]] },
  4: Object.fromEntries([["雪梅", "シュエメイ", "❄️"], ["迎春", "インチュン", "🌱"], ["桃花", "タオホア", "🌸"], ["思雨", "スーユー", "🌧️"], ["小蘭", "シャオラン", "🌷"], ["若蓮", "ルオリエン", "🪷"], ["星宇", "シンユー", "🌟"], ["海波", "ハイボー", "🌊"], ["明月", "ミンユエ", "🌕"], ["秋菊", "チウジュー", "🌼"], ["小楓", "シャオフォン", "🍁"], ["冬陽", "ドンヤン", "🌞"]].map((x, i) => [`m${i + 1}`, [["name", x[0], x[1], x[2], i + 1]]])),
}[TH];
// lines where one rule eliminates kids (board drawing in drawBoard)
const RULES = { 1: { bat: [8], bday: [5], share: [2, 13] }, 2: { summer: [8], winter: [5], fridge: [9], still: [6], share: [2] }, 3: { bday: [8], count: [5], still: [6], share: [2] }, 4: {} }[TH];
const ITEM_LINES = Object.keys(CARDS);
const CARDLIST = [];
for (const k of ITEM_LINES) {
  const its = items(k);
  CARDS[k].forEach((spec, j) => {
    const it = TH === 4 ? its[0] : its[j];
    const t = it.s - 0.1, next = TH === 4 ? Le(k) : (its[j + 1] ? its[j + 1].s : Le(k));
    const elim = TH === 4 ? [] : spec[3];
    CARDLIST.push({ k, j, spec, t, stamp: elim.length ? Math.min(t + 0.5, next - 0.05) : null, elim });
  });
}
const ELIM = CARDLIST.filter((c) => c.elim.length).map((c) => [c.stamp, c.elim]);
const outAt = (k) => { const l = LN[k]; const i = l.t.lastIndexOf("アウト"); return i >= 0 ? l.c[i] + 0.25 : l.e - 0.3; };
for (const [k, ids] of Object.entries(RULES)) ELIM.push([outAt(k), ids]);
const OUT_AT = new Array(15).fill(Infinity);
for (const [t, ids] of ELIM) for (const i of ids) OUT_AT[i] = Math.min(OUT_AT[i], t);
const alive = (t) => OUT_AT.filter((x) => x > t).length;
// theme 4: which kids are born in each month (they jump when their card shows)
const MKIDS = { m1: [0, 12], m2: [3, 9], m3: [1, 14], m4: [2, 10], m5: [4, 13], m6: [6, 11], m7: [7, 0], m8: [8, 3], m9: [1, 5], m10: [2, 9], m11: [4, 12], m12: [3, 7] };

// ---------------- board drawing ----------------
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heartPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); g.closePath(); }
function hand(g, x, y, s, press) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (press > 0) { g.strokeStyle = `rgba(255,255,255,${0.9 * press})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 26 + 22 * press, 0, 7); g.stroke(); }
  g.fillStyle = "#fff"; g.strokeStyle = "#222"; g.lineWidth = 4;
  rr(g, -11, -4, 22, 60, 11); g.fill(); g.stroke(); rr(g, -20, 40, 66, 70, 22); g.fill(); g.stroke();
  for (const dx of [11, 26, 40]) { rr(g, dx - 2, 30, 16, 34, 8); g.fill(); g.stroke(); }
  g.restore();
}
function bigText(g, txt, x, y, size, col = "#fff", stroke = "#5a2a10", wt = 900) {
  g.font = `${wt} ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.16; g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y);
}
function fitText(g, txt, x, y, size, maxW, col, stroke) { g.font = `900 ${size}px ${FONT}`; const w = g.measureText(txt).width; bigText(g, txt, x, y, w > maxW ? size * maxW / w : size, col, stroke); }
function emoji(g, e, x, y, size) { g.font = `${size}px "Noto Color Emoji", "Apple Color Emoji", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, x, y); }
const STROKE = { 1: "#12164a", 2: "#7a1a08", 3: "#36127a", 4: "#0a332c" }[TH];
function cardBase(g, x, y, w, h, header, col) {
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, x + 10, y + 14, w, h, 34); g.fill();
  g.fillStyle = "#fff"; rr(g, x, y, w, h, 34); g.fill();
  if (header) { g.save(); rr(g, x, y, w, h, 34); g.clip(); g.fillStyle = col || "#e8463c"; g.fillRect(x, y, w, 120); g.restore();
    for (const s of [-1, 1]) { g.fillStyle = "#555"; rr(g, x + w / 2 + s * 100 - 12, y - 26, 24, 60, 12); g.fill(); }
    g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(header, x + w / 2, y + 64); }
}
const KANAC = ["#ff5f9e", "#5b8cff", "#ff9a2a", "#2fae6a", "#9a6cf0", "#ff6a4a"];
function drawCard(g, cx, cy, spec, t) {
  const W2 = 460, H2 = 470, x = -W2 / 2, y = -H2 / 2;
  const [kind, a, b] = spec;
  const txt = (s, X, Y, size, col, maxW = 420) => { g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width; if (w > maxW) g.font = `900 ${size * maxW / w}px ${FONT}`; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, X, Y); };
  if (kind === "em") {
    cardBase(g, x, y, W2, H2); g.fillStyle = TH === 2 ? "#fff0d2" : "#e6eaff"; g.beginPath(); g.arc(0, -55, 150, 0, 7); g.fill();
    emoji(g, a, 0, -50 + Math.sin(t * 7) * 6, 200); txt(b, 0, 160, 84, "#2b2b2b");
  } else if (kind === "kana") {
    const c = KANAC[b]; g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(12, 16, 225, 240, 0, 0, 7); g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 225, 240, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-26, 262); g.lineTo(26, 262); g.lineTo(0, 232); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(-110, -120, 34, 60, 0.6, 0, 7); g.fill(); bigText(g, a, 0, 10, 270, "#fff", "rgba(0,0,0,0.28)");
  } else if (kind === "month") {
    cardBase(g, x, y, W2, H2, "誕生月", "#8e63d6"); txt(`${a}月`, 0, 50, 180, "#2b2b2b"); emoji(g, b, 0, 180, 76);
  } else if (kind === "name") {
    cardBase(g, x - 10, y - 30, W2 + 20, H2 + 70, `${spec[4]}月`, "#d4252a"); g.strokeStyle = "#e0a92e"; g.lineWidth = 6; rr(g, x + 8, y + 108, W2 - 16, H2 - 88, 18); g.stroke();
    emoji(g, spec[3], 0, -60, 110); txt(a, 0, 75, 165, "#1c1c1c"); txt(b, 0, 200, 62, "#d4252a");
  }
}
function dropPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.2, y - s * 0.6, x + s * 0.85, y - s * 0.1, x + s * 0.85, y + s * 0.35); g.arc(x, y + s * 0.35, s * 0.85, 0, Math.PI); g.bezierCurveTo(x - s * 0.85, y - s * 0.1, x - s * 0.2, y - s * 0.6, x, y - s); g.closePath(); }
function drawItemCard(g, cx, cy, t, cur, prev) {
  const k = t - cur.t;
  if (prev && k < 0.35) { const u = k / 0.35; g.save(); g.translate(cx - 120 * u, cy - 260 * u); g.rotate(-0.6 * u); g.globalAlpha = 1 - u; drawCard(g, 0, 0, prev.spec, t); g.restore(); }
  const pop = 0.8 + 0.2 * eout(clamp(k / 0.18, 0, 1)) + 0.06 * Math.sin(clamp(k / 0.3, 0, 1) * Math.PI);
  g.save(); g.translate(cx, cy); g.scale(pop, pop); drawCard(g, 0, 0, cur.spec, t); g.restore();
  if (cur.stamp) stampX(g, cx + 10, cy + 30, t - cur.stamp);
}
function stampX(g, x, y, ks, s0 = 1, word = true) {
  if (ks <= 0) return;
  const s = (1.6 - 0.6 * eout(clamp(ks / 0.15, 0, 1))) * s0; g.save(); g.translate(x, y); g.rotate(-0.2); g.scale(s, s); g.globalAlpha = clamp(ks / 0.1, 0, 1);
  g.strokeStyle = "#e52b2b"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(-150, -150); g.lineTo(150, 150); g.moveTo(150, -150); g.lineTo(-150, 150); g.stroke(); g.restore();
  if (ks > 0.1 && word) bigText(g, "アウト！", x, y + 250, 84, "#fff", "#c81e1e");
}
const KSK = ["#f6d2b4", "#f2c8a0", "#e0ac7e", "#f0bf98", "#c68a5e", "#f6d2b4", "#e8b890"];
function drawPlayers(g, t) {
  const n = alive(t);
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, 40, 128, 640, 70, 35); g.fill();
  for (let i = 0; i < 15; i++) {
    const x = 78 + i * 37, y = 163, out = OUT_AT[i] <= t;
    g.fillStyle = out ? "#7a7a7a" : KSK[(i * 5) % KSK.length]; rr(g, x - 14, y - 16, 28, 32, 8); g.fill();
    g.fillStyle = "#111"; g.beginPath(); g.arc(x - 5, y - 3, 3, 0, 7); g.arc(x + 5, y - 3, 3, 0, 7); g.fill();
    if (out) { g.strokeStyle = "#e52b2b"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 13, y - 15); g.lineTo(x + 13, y + 15); g.moveTo(x + 13, y - 15); g.lineTo(x - 13, y + 15); g.stroke(); }
  }
  g.fillStyle = "#222"; rr(g, 618, 138, 54, 50, 14); g.fill(); g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 645, 164);
}
function subButton(g, cx, cy, s, done) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,0.3)"; rr(g, -250, -70, 510, 150, 75); g.fill();
  g.fillStyle = done ? "#8a8a8a" : "#e52b2b"; rr(g, -260, -80, 510, 150, 75); g.fill();
  g.fillStyle = "#fff"; g.font = `900 60px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(done ? "登録済み ✓" : "チャンネル登録", -5, -4);
  g.restore();
}
function bell(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 14) * 0.25); g.scale(s, s);
  g.fillStyle = "#ffd84d"; g.beginPath(); g.moveTo(-60, 40); g.quadraticCurveTo(-60, -70, 0, -70); g.quadraticCurveTo(60, -70, 60, 40); g.lineTo(78, 60); g.lineTo(-78, 60); g.closePath(); g.fill(); g.strokeStyle = "#a86b00"; g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(0, 72, 18, 0, 7); g.fill(); g.stroke(); g.restore();
}
function drawPhone(g, t, mode, t0) {
  const px = 200, py = 210, pw = 320, ph = 570;
  g.fillStyle = "#111"; rr(g, px - 16, py - 16, pw + 32, ph + 32, 52); g.fill();
  g.save(); rr(g, px, py, pw, ph, 38); g.clip();
  const sky = g.createLinearGradient(0, py, 0, py + ph); sky.addColorStop(0, "#ffd9e8"); sky.addColorStop(1, "#ff9ac0"); g.fillStyle = sky; g.fillRect(px, py, pw, ph);
  emoji(g, { 1: "👀", 2: "🍜", 3: "🎈", 4: "🏮" }[TH], px + pw / 2 - 20, py + 220, 120);
  let finger = null;
  if (mode === "bat") {
    // battery check: the % ends with 7
    g.fillStyle = "#1b1b1f"; g.fillRect(px, py, pw, ph);
    g.fillStyle = "#fff"; g.font = `800 30px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("12:34", px + pw / 2, py + 70);
    const bx = px + 60, by = py + 170, bw = 200, bh = 100;
    g.strokeStyle = "#fff"; g.lineWidth = 8; rr(g, bx, by, bw, bh, 18); g.stroke(); g.fillStyle = "#fff"; rr(g, bx + bw + 4, by + 30, 16, 40, 6); g.fill();
    g.fillStyle = "#ffb03a"; rr(g, bx + 10, by + 10, (bw - 20) * 0.42, bh - 20, 10); g.fill();
    bigText(g, "42%", px + pw / 2, py + 380, 110, "#fff", "#000");
    const tOut = outAt("bat") - 0.25;
    g.restore();
    if (t > tOut) stampX(g, 360, 470, t - tOut, 0.8, false);
    bigText(g, "50%以下＝アウト", 360, 860, 62, "#fff", STROKE);
    return;
  }
  // share sheet: first app = LINE
  const bxx = px + pw - 40;
  for (const [k, y] of [["heart", py + 300], ["comment", py + 370], ["share", py + 450]]) {
    g.fillStyle = "#fff";
    if (k === "heart") { heartPath(g, bxx, y, 30); g.fill(); }
    if (k === "comment") { g.beginPath(); g.ellipse(bxx, y - 4, 22, 18, 0, 0, 7); g.fill(); }
    if (k === "share") { g.beginPath(); g.moveTo(bxx - 20, y + 16); g.quadraticCurveTo(bxx - 14, y - 8, bxx + 4, y - 8); g.lineTo(bxx + 4, y - 20); g.lineTo(bxx + 24, y); g.lineTo(bxx + 4, y + 18); g.lineTo(bxx + 4, y + 6); g.quadraticCurveTo(bxx - 10, y + 4, bxx - 20, y + 16); g.fill(); }
  }
  const lt = t - t0, tSheet = t0 + 1.0;
  if (t < tSheet) { const move = eio(clamp(lt / 0.6, 0, 1)); finger = { x: lerp(px + pw / 2, bxx + 2, move), y: lerp(py + ph + 60, py + 452, move), press: clamp((lt - 0.65) / 0.35, 0, 1) }; }
  else {
    const u = eout(clamp((t - tSheet) / 0.25, 0, 1));
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(px, py, pw, ph);
    const sy = py + ph - 260 * u;
    g.fillStyle = "#fafafa"; rr(g, px, sy, pw, 300, 30); g.fill();
    g.fillStyle = "#333"; g.font = `800 26px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("共有", px + pw / 2, sy + 34);
    const apps = [["#06c755", "LINE"], ["#ff4f7a", ""], ["#5b7cff", ""], ["#1d1d1d", ""]];
    apps.forEach(([col, lab], i) => { const ax = px + 56 + i * 72, ay = sy + 105; const hl = i === 0 && t > tSheet + 0.4; const s = hl ? 1 + 0.08 * Math.sin((t - tSheet) * 10) : 1;
      g.fillStyle = col; rr(g, ax - 28 * s, ay - 28 * s, 56 * s, 56 * s, 16 * s); g.fill();
      if (i === 0) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(ax, ay - 2, 19, 14, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(ax - 6, ay + 8); g.lineTo(ax - 10, ay + 18); g.lineTo(ax + 4, ay + 10); g.fill(); g.fillStyle = "#333"; g.font = `800 17px ${FONT}`; g.fillText(lab, ax, ay + 52); }
      if (hl) { g.strokeStyle = "#e52b2b"; g.lineWidth = 6; rr(g, ax - 38, ay - 38, 76, 76, 22); g.stroke(); } });
    g.fillStyle = "#222"; g.beginPath(); g.arc(px + 56 - 26, sy + 105 - 34, 14, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `900 18px ${FONT}`; g.fillText("1", px + 56 - 26, sy + 105 - 33);
    finger = { x: px + 64, y: sy + 120, press: clamp((t - tSheet - 0.4) / 0.4, 0, 1) };
  }
  g.restore();
  if (finger) hand(g, finger.x, finger.y, 1, finger.press);
  { const tOut = outAt("share") - 0.25; if (t > tOut) stampX(g, 360, 470, t - tOut, 0.8); }

}
function drawBoard(t) {
  const g = REF.boardCanvas.getContext("2d"), w = 720, h = 960, B = LOOK.board;
  const bg = g.createRadialGradient(w / 2, h * 0.45, 60, w / 2, h * 0.5, 620); bg.addColorStop(0, B.c0); bg.addColorStop(1, B.c1); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (B.chalk) { g.fillStyle = "rgba(255,255,255,0.04)"; const r = rng(9); for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, 60 + r() * 120, 3); }
  g.save(); g.translate(w / 2, h * 0.52); g.rotate(t * 0.15); g.fillStyle = B.ray; for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -700); g.lineTo(60, -700); g.fill(); } g.restore();
  if (t >= HOOK_END) { g.fillStyle = B.banner; rr(g, 110, 30, 500, 80, 22); g.fill(); g.strokeStyle = "#ffd84d"; g.lineWidth = 5; g.stroke();
  g.fillStyle = B.bannerText; g.font = `900 52px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(B.title, w / 2, 72); }
  if (t < HOOK_END) {} else if (TH !== 4) drawPlayers(g, t);
  else { g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, 40, 128, 640, 70, 35); g.fill(); for (let i = 0; i < 12; i++) { const k = `m${i + 1}`, on = t >= Ls(k) - 0.1, x = 82 + i * 50.5; g.fillStyle = on ? "#ffd45a" : "rgba(255,255,255,0.18)"; g.beginPath(); g.arc(x, 163, 22, 0, 7); g.fill(); g.fillStyle = on ? "#8a1a10" : "rgba(255,255,255,0.6)"; g.font = `900 25px ${FONT}`; g.fillText(String(i + 1), x, 165); } }
  const cx = w / 2, cy = 530;
  const cur = (() => { let k = null; for (const l of LINES) if (t >= l.s - 0.12) k = l.k; return k || "hook"; })();
  const lt = t - Ls(cur), pop = (t0, dd = 0.3) => eout(clamp((t - t0) / dd, 0, 1));
  const with_ = (x, y, s, fn) => { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); };
  const foot = (txt, col = "#fff", size = 70) => fitText(g, txt, cx, 810, size, 660, col, STROKE);
  const ruleStamp = (y = cy - 40, s = 0.85) => { const tOut = outAt(cur) - 0.25; if (t > tOut) stampX(g, cx, y, t - tOut, s, false); };
  let lastCard = null, prevCard = null; for (const c of CARDLIST) if (t >= c.t) { prevCard = lastCard; lastCard = c; }
  if (ITEM_LINES.includes(cur) || (lastCard && ["k1", "k2", "alive"].includes(cur))) { drawItemCard(g, cx, cy - 10, t, lastCard, prevCard); }
  else if (cur === "hook") {
    with_(cx, cy - 20, 0.85 + 0.15 * pop(0, 0.4), () => {
      if (TH === 1) { emoji(g, "👀", 0, -30 + Math.sin(t * 5) * 8, 300); bigText(g, "？", 210, -150, 130, "#ffd84d", STROKE); }
      if (TH === 2) ["🍜", "🍣", "🍛", "🍕", "🥟", "🍗"].forEach((e, i) => { const a = i / 6 * 6.283 + t * 0.7; emoji(g, e, Math.cos(a) * 200, Math.sin(a) * 200, 120); });
      if (TH === 3) { with_(-120, -10, 0.72, () => drawCard(g, 0, 0, ["kana", "？", 0], t)); with_(140, 40, 0.68, () => drawCard(g, 0, 0, ["month", "？", "🎂"], t)); }
      if (TH === 4) { with_(0, -20, 0.88, () => drawCard(g, 0, 0, ["name", "？？", "あなたの名前", "🏮", "？"], t)); }
      if (TH === 2) bigText(g, "？", 0, 0, 200, "#fff", STROKE);
    });
    foot(TH === 4 ? "何月生まれ？" : "当てたら即アウト！");
  }
  else if (cur === "sub") {
    const u = pop(Ls("sub"));
    subButton(g, cx, cy - 40, 0.95 * u, false); bell(g, cx + 210, cy - 210, 0.9 * u, t);
    if (TH === 2 && t > At("sub", "デザート") - 0.1) { emoji(g, "🍰", cx, cy + 210, 190); const k = t - At("sub", "抜き"); if (k > 0) stampX(g, cx, cy + 210, k, 0.6, false); }
    else if (TH === 4 && t > At("sub", "名前") - 0.1) { bigText(g, "名前なし！", cx, cy + 180, 110, "#ffd84d", "#8a1a10"); }
    else bigText(g, "登録してる？", cx, cy + 150, 78, "#fff", STROKE);
  }
  else if (cur === "life") {
    const tl = TH === 4 ? Ls("life") : At("life", "ライフ") - 0.1, ts = At("life", "3秒") - 0.1;
    if (t < ts) { with_(cx, cy - 40, pop(tl), () => { g.fillStyle = "#ff3b5c"; heartPath(g, 0, 40, 330); g.fill(); bigText(g, "+1", 0, -20, 150, "#fff", "#a01030"); }); foot("ライフ", "#fff", 80); }
    else { with_(cx, cy - 40, 0.9 * pop(ts), () => {
      g.fillStyle = "#ddd"; rr(g, -30, -260, 60, 50, 10); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -20, 200, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = "#bbb"; g.stroke();
      g.fillStyle = "#333"; for (let k = 0; k < 12; k++) { g.save(); g.translate(0, -20); g.rotate((k / 12) * Math.PI * 2); g.fillRect(-4, -180, 8, 26); g.restore(); }
      const a = (t - ts) * 2.5; g.strokeStyle = "#e8463c"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -20); g.lineTo(Math.sin(a) * 150, -20 - Math.cos(a) * 150); g.stroke(); });
      foot("3秒！", "#fff", 90); }
  }
  else if (cur === "cnt") {
    const marks = [At("cnt", "いち"), At("cnt", "に"), At("cnt", "さん")];
    let n = 0; for (const m of marks) if (t >= m - 0.08) n++; n = Math.max(n, 1);
    const k = t - (marks[n - 1] - 0.08), prog = clamp((t - marks[0]) / 3, 0, 1);
    g.lineWidth = 34; g.strokeStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.arc(cx, cy - 40, 180, 0, 7); g.stroke();
    g.strokeStyle = "#ffd84d"; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy - 40, 180, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); g.stroke();
    with_(cx, cy - 40, 1.3 - 0.3 * eout(clamp(k / 0.2, 0, 1)), () => bigText(g, String(n), 0, 0, 210, "#fff", STROKE));
    subButton(g, cx, 800, 0.7, false);
  }
  else if (cur === "thx") {
    with_(cx, cy - 60, pop(Ls("thx")), () => { g.fillStyle = "#ff3b5c"; heartPath(g, 0, 40, 300); g.fill(); });
    bigText(g, "ありがとう！", cx, cy + 170, 84, "#fff", STROKE); subButton(g, cx, 800, 0.7, true);
  }
  else if (cur === "bat") drawPhone(g, t, "bat", Ls("bat"));
  else if (cur === "bday" && TH === 1) {
    if (t < At("bday", "1月") - 0.1) { with_(cx, cy - 40, pop(Ls("bday")), () => emoji(g, "🎂", 0, 0, 300)); foot("次は誕生日！"); }
    else { ["1月", "5月", "9月"].forEach((m, i) => with_(cx - 215 + i * 215, cy - 30, pop(At("bday", m) - 0.08, 0.2), () => { cardBase(g, -95, -130, 190, 250); g.fillStyle = "#e8463c"; g.font = `900 80px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(m, 0, 40); emoji(g, ["🎍", "🎏", "🎑"][i], 0, -65, 80); })); foot("この月＝アウト"); ruleStamp(); }
  }
  else if (cur === "summer" || cur === "winter") {
    const sm0 = cur === "summer", tf = At(cur, sm0 ? "かき氷" : "おでん") - 0.1;
    if (t < tf) { with_(cx, cy - 40, pop(Ls(cur)), () => { emoji(g, sm0 ? "🌻" : "⛄", 0, 0, 270); }); foot(sm0 ? "6月・7月・8月" : "12月・1月・2月"); }
    else { with_(cx, cy - 30, pop(tf), () => drawCard(g, 0, 0, ["em", sm0 ? "🍧" : "🍢", sm0 ? "かき氷" : "おでん"], t)); foot(sm0 ? "夏生まれ＝アウト" : "冬生まれ＝アウト"); ruleStamp(cy - 20); }
  }
  else if (cur === "fridge") {
    const op = eio(clamp((lt - 0.7) / 0.5, 0, 1)), tm = At("fridge", "マヨ") - 0.1;
    g.fillStyle = "#0d0d12"; rr(g, 205, 225, 330, 520, 30); g.fill(); g.fillStyle = "#e9f6ff"; rr(g, 215, 235, 310, 500, 24); g.fill();
    g.fillStyle = "#b8d4e6"; for (const y of [385, 545]) g.fillRect(215, y, 310, 12);
    emoji(g, "🥬", 285, 340, 78); emoji(g, "🥚", 370, 345, 70); emoji(g, "🥛", 455, 338, 80); emoji(g, "🍅", 285, 502, 74); emoji(g, "🧀", 460, 502, 74); emoji(g, "🍎", 280, 665, 80); emoji(g, "🍇", 465, 660, 80);
    with_(370, 620, t > tm ? 1 + 0.35 * pop(tm) + 0.04 * Math.sin(t * 9) : 0.9, () => { g.fillStyle = "#e52b2b"; rr(g, -17, -128, 34, 34, 8); g.fill(); g.fillStyle = "#fff3b8"; g.beginPath(); g.moveTo(-18, -94); g.quadraticCurveTo(-54, -60, -52, 0); g.lineTo(-46, 88); g.quadraticCurveTo(0, 104, 46, 88); g.lineTo(52, 0); g.quadraticCurveTo(54, -60, 18, -94); g.fill(); g.strokeStyle = "#e0c860"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#e52b2b"; rr(g, -44, -22, 88, 58, 8); g.fill(); g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("マヨ", 0, 8); });
    if (op < 1) { g.fillStyle = "#e2402f"; rr(g, 205, 225, 330 * (1 - op) + 24, 520, 24); g.fill(); g.fillStyle = "#fff"; rr(g, 205 + 290 * (1 - op), 420, 14, 130, 7); g.fill(); }
    foot("マヨネーズ＝アウト"); ruleStamp(cy - 30, 0.85);
  }
  else if (cur === "bday" && TH === 3) {
    const u = pop(Ls("bday")), t2 = At("bday", "足して") + 0.25, t3 = At("bday", "20") - 0.1;
    with_(cx - 160, cy - 110, 0.55 * u, () => { cardBase(g, -190, -190, 380, 380, "月", "#8e63d6"); bigText(g, "8", 0, 50, 200, "#2b2b2b", "#fff"); }); with_(cx + 160, cy - 110, 0.55 * u, () => { cardBase(g, -190, -190, 380, 380, "日", "#ff5f9e"); bigText(g, "15", 0, 50, 200, "#2b2b2b", "#fff"); });
    bigText(g, "+", cx, cy - 100, 110, "#ffd84d", STROKE); with_(cx, cy + 110, pop(t2), () => bigText(g, "= 23", 0, 0, 170, "#fff", STROKE)); if (t > t3) foot("20より大きい＝アウト"); ruleStamp(cy - 60);
  }
  else if (cur === "count") {
    [..."あゆみ"].forEach((c, i) => { const t0 = Ls("count") + 0.35 + i * 0.42; with_(cx - 210 + i * 210, cy - 60, pop(t0, 0.2), () => { g.fillStyle = KANAC[i]; rr(g, -92, -110, 184, 220, 30); g.fill(); bigText(g, c, 0, 0, 140, "#fff", "rgba(0,0,0,0.25)"); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 165, 38, 0, 7); g.fill(); g.fillStyle = "#222"; g.font = `900 46px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), 0, 168); }); });
    foot("3文字＝アウト"); ruleStamp(cy - 40);
  }
  else if (cur === "still") {
    if (TH === 1) { const tm = At("still", "いま") - 0.1; if (t < tm) { with_(cx, cy - 40, pop(Ls("still")), () => { emoji(g, "🤫", 0, 0, 290); }); g.fillStyle = "rgba(0,0,0,0.4)"; rr(g, 100, 740, 520, 36, 18); g.fill(); g.fillStyle = "#ffd84d"; rr(g, 100, 740, Math.max(36, 520 * (1 - clamp(lt / (tm - Ls("still")), 0, 1))), 36, 18); g.fill(); fitText(g, "動かないで！", cx, 850, 78, 660, "#fff", STROKE); } else { with_(cx, cy - 40, pop(tm), () => emoji(g, "🫵", 0, 0, 290)); foot("動いたらアウト"); ruleStamp(); } }
    if (TH === 2) { with_(cx, cy - 40, pop(Ls("still")), () => { emoji(g, "🥢", -90, -20, 230); g.save(); g.translate(120, 20); g.scale(-1, 1); emoji(g, "✋", 0, 0, 220); g.restore(); }); foot("左きき＝アウト"); ruleStamp(); }
    if (TH === 3) { [..."〇〇こ"].forEach((c, i) => with_(cx - 210 + i * 210, cy - 40, pop(Ls("still") + i * 0.15) * (i === 2 ? 1 + 0.06 * Math.sin(t * 9) : 0.9), () => { g.fillStyle = i === 2 ? "#ff5f9e" : "rgba(255,255,255,0.3)"; rr(g, -95, -115, 190, 230, 30); g.fill(); bigText(g, c, 0, 0, 140, "#fff", "rgba(0,0,0,0.25)"); })); foot("最後が「こ」＝アウト"); ruleStamp(cy - 20); }
    if (TH === 4) { const tl = At("still", "とって") - 0.1; with_(cx, cy - 60, pop(Ls("still")), () => { emoji(g, "🎂", 0, 0, 280); if (t > tl) { emoji(g, "🎉", -220, -140, 120); emoji(g, "🎊", 220, -140, 120); } }); bigText(g, t > tl ? "ラッキー！" : "今月が誕生日？", cx, 780, t > tl ? 110 : 76, "#ffd84d", "#8a1a10"); }
  }
  else if (cur === "joke") { with_(cx, cy - 40, pop(Ls("joke")), () => emoji(g, "😜", 0, 0, 290)); foot(TH === 1 ? "うそだよ！" : "まだ早い！", "#ffd84d", 90); }
  else if (cur === "share") drawPhone(g, t, "share", Ls("share") + 0.1);
  else if (cur === "leg") {
    const tw = At("leg", "生き残") - 0.1;
    if (t < tw) { with_(cx, cy - 40, pop(Ls("leg")), () => bigText(g, `残り${alive(t)}人`, 0, 0, 150, "#ffd84d", STROKE)); }
    else {
      with_(cx, cy - 50, 0.9 * pop(tw, 0.4), () => {
      g.fillStyle = "rgba(255,240,180,0.25)"; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill();
      const gold = g.createLinearGradient(-120, -150, 120, 150); gold.addColorStop(0, "#fff2a0"); gold.addColorStop(0.5, "#ffc42e"); gold.addColorStop(1, "#c98a00");
      g.fillStyle = gold; g.beginPath(); g.moveTo(-120, -150); g.lineTo(120, -150); g.quadraticCurveTo(120, 40, 0, 60); g.quadraticCurveTo(-120, 40, -120, -150); g.fill();
      g.lineWidth = 22; g.strokeStyle = "#ffc42e"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 120, -80, 50, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, s < 0); g.stroke(); }
      g.fillStyle = gold; g.fillRect(-26, 55, 52, 70); rr(g, -100, 120, 200, 46, 10); g.fill();
      bigText(g, String(alive(t)), 0, -60, 120, "#fff", "#a86b00"); });
      bigText(g, "伝説！", cx, 780, 100, "#ffd84d", "#a83a10");
    }
  }
  else if (cur === "friend") {
    with_(cx, cy - 40, pop(Ls("friend")), () => { if (TH === 4) { emoji(g, "🧑", -150, 0, 200); emoji(g, "👧", 150, 0, 200); emoji(g, "🏮", 0, -170, 120); } else { emoji(g, { 1: "🍕", 2: "🍱", 3: "🎂" }[TH], 0, 0, 260); emoji(g, "😊", -230, -140, 100); emoji(g, "🤝", 230, -140, 100); } });
    foot({ 1: "ピザおごり！", 2: "ごはんおごり！", 3: "ケーキおごり！", 4: "新しい名前で呼んで！" }[TH], "#fff", 80);
  }
  else if (cur === "cmt") {
    with_(cx, cy - 120, pop(Ls("cmt")), () => emoji(g, "💬", 0, 0, 230));
    const msg = { 1: "ベッド・5月2日！", 2: "ラーメン・5月2日！", 3: "「あ」・5月2日！", 4: "私は桃花！" }[TH];
    const n = Math.floor(clamp((lt - 0.4) / 1.2, 0, 1) * [...msg].length);
    g.fillStyle = "#fff"; rr(g, 80, cy + 80, 560, 96, 48); g.fill();
    g.fillStyle = "#222"; g.font = `800 46px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText([...msg].slice(0, n).join("") + (Math.floor(t * 3) % 2 ? "|" : ""), 120, cy + 128);
    foot("コメントしてね！");
  }
  else if (cur === "cta") {
    const u = pop(Ls("cta")), done = t > Ls("cta") + 1.1;
    subButton(g, cx, cy - 60, (1 + 0.04 * Math.sin(t * 8)) * u, done); bell(g, cx, cy - 260, 0.9 * u, t);
    fitText(g, { 1: "次はあなた！", 2: "次はスイーツ！", 3: "次は一番に当てる！", 4: "次は英語の名前！" }[TH], cx, cy + 150, 84, 660, "#ffd84d", STROKE);
    hand(g, cx + 120, cy - 30 + (done ? 0 : 40 * (1 - clamp((lt - 0.4) / 0.5, 0, 1))), 1.3, clamp((lt - 0.9) / 0.3, 0, 1));
  }
  REF.boardTex.needsUpdate = true;
}

// ---------------- shot helpers ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 2.5; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }
const HOST = { x: -7, y: 0.3, z: 2, ry: 0.28 };
function hostPose(t, mood = "happy", talking = true, gesture = null, gt = 0) {
  put(host, HOST.x, HOST.y, HOST.z, HOST.ry);
  idle(host, t, 1.2);
  host.arms[0].rotation.set(-1.75, 0, 0.36);
  host.extras.mic.visible = true;
  { const m = host.extras.mic; m.position.set(0, -1.85, 0); m.quaternion.setFromEuler(new THREE.Euler(-0.45, 0, 0)).premultiply(host.arms[0].quaternion.clone().invert()); m.translateY(-0.15); }
  if (gesture === "point") host.arms[1].rotation.set(-1.4 + Math.sin(gt * 3) * 0.05, 0, 0.32);
  else if (gesture === "wave") host.arms[1].rotation.set(-2.7, 0, 0.35 + Math.sin(gt * 9) * 0.3);
  else if (gesture === "up") host.arms[1].rotation.set(-2.9, 0, 0.2);
  else if (gesture === "open") host.arms[1].rotation.set(-0.9, 0, 0.75);
  else host.arms[1].rotation.set(-0.15 + Math.sin(t * 2) * 0.05, 0, 0.1);
  const faces = { happy: { eyes: "happy", mouth: "grin" }, open: { eyes: "open", mouth: "smile" }, squint: { eyes: "squint", mouth: "smirk", brows: "angry" }, smirk: { eyes: "open", mouth: "smirk", brows: "up" }, wide: { eyes: "wide", mouth: "grin", brows: "up" }, sparkle: { eyes: "sparkle", mouth: "grin" } };
  const f = faces[mood] || faces.happy;
  if (talking) talk(host, t, f, mood === "squint" ? "talk" : "grin"); else host.face(f);
}
const KPOS = [];
for (let k = 0; k < 15; k++) { const row = Math.floor(k / 5), col = k % 5; const tr = [{ y: 0.6, z: -4.2 }, { y: 1.9, z: -6.6 }, { y: 3.2, z: -9.0 }][row]; KPOS.push({ x: -5.6 + col * 2.8 + (row === 1 ? 1.0 : row === 2 ? -0.6 : 0), y: tr.y, z: tr.z }); }
function crowd(t, mood = "idle") {
  const curS = ITEM_LINES.find((k) => t >= Ls(k) - 0.1 && t < Le(k));
  KIDS.forEach((kid, i) => {
    const p = KPOS[i], out = OUT_AT[i], k = t - out;
    if (k > 1.6) { kid.root.visible = false; return; }
    put(kid, p.x, p.y, p.z, Math.sin(i * 1.7) * 0.15, 0.72);
    idle(kid, t + i * 0.37, 1.4);
    const ph = t * 6 + i;
    if (k >= 0) {
      kid.face({ eyes: k > 0.15 ? "sad" : "wide", mouth: k > 0.15 ? "frown" : "o", brows: "sad", tears: clamp(k * 1.2, 0, 0.6) });
      kid.arms[0].rotation.set(-2.6, 0, -0.4); kid.arms[1].rotation.set(-2.6, 0, 0.4);
      if (k > 1.25) { const d = eio(clamp((k - 1.25) / 0.35, 0, 1)); kid.root.position.y = p.y - d * 6; }
      return;
    }
    if (TH === 4 && curS && MKIDS[curS].includes(i)) { const kk = t - Ls(curS); kid.face({ eyes: "sparkle", mouth: "laugh" }); kid.arms[1].rotation.set(-2.9, 0, 0.25 + Math.sin(ph) * 0.15); kid.root.position.y += Math.abs(Math.sin(kk * 7)) * 0.35; return; }
    if (mood === "cheer") { kid.face({ eyes: i % 2 ? "happy" : "sparkle", mouth: "laugh" }); kid.arms[0].rotation.set(-2.8 + Math.sin(ph) * 0.25, 0, -0.3); kid.arms[1].rotation.set(-2.8 + Math.cos(ph) * 0.25, 0, 0.3); kid.root.position.y += Math.abs(Math.sin(ph * 0.8)) * 0.25; }
    else if (mood === "nervous") { kid.face({ eyes: "wide", mouth: i % 2 ? "wobble" : "flat", brows: "sad", look: [Math.sin(i) * 0.5, -0.6] }); kid.arms[0].rotation.set(-0.45, 0, 0.18); kid.arms[1].rotation.set(-0.45, 0, -0.18); }
    else if (mood === "relief") kid.face({ eyes: "happy", mouth: "smile", blush: true });
    else if (mood === "phone") { kid.face({ eyes: "open", mouth: "o", look: [0, -0.8] }); kid.arms[0].rotation.set(-0.7, 0, 0.12); kid.arms[1].rotation.set(-0.3, 0, -0.1); }
    else kid.face({ eyes: i % 3 ? "open" : "happy", mouth: i % 4 ? "smile" : "grin", look: [Math.sin(i * 2.3) * 0.4, 0] });
  });
}

// ---------------- SHOTS (built from the script lines) ----------------
const SH = [];
function S(t, fov, cam, fn) { SH.push({ t, fov, cam, fn }); }
const BOARD_WIDE = C([0, 9.4, 10.5], [0, 10.6, -10], [0, 9.6, 9.3], [0, 10.8, -10]);
const boardCU = (z0 = 7.0, z1 = 5.8, x0 = 0, x1 = 0, y0 = 12.1, y1 = 12.1) => C([x0, y0, z0], [0, 12.3, -11.4], [x1, y1, z1], [0, 12.3, -11.4]);
const boardMed = (x0 = 0.5, x1 = -0.5) => C([x0, 8.0, 9.5], [0, 9.6, -10], [x1, 8.3, 8.5], [0, 9.8, -10]);
function clearFront(i) { const p = KPOS[i]; KIDS.forEach((k, j) => { const q = KPOS[j]; if (q.z > p.z + 1 && Math.abs(q.x - p.x) < 3.2) k.root.visible = false; }); }
const kidCam = (i, d = 3.4, yaw = 0) => (u) => { const p = KPOS[i]; const h = V(p.x, p.y + 3.95, p.z); const dd = lerp(d, d * 0.85, u) * 1.45; return { pos: h.clone().add(V(Math.sin(yaw) * dd, 0.25, Math.cos(yaw) * dd)), look: h.clone().add(V(0, -0.35, 0)) }; };
const CROWD_MED = C([1.4, 6.0, 7.5], [0.8, 4.6, -6.6], [1.0, 6.1, 6.8], [0.8, 4.6, -6.6]);
const CROWD_WIDE = C([0, 6.4, 9.5], [0, 4.4, -6.6], [0, 6.6, 8.6], [0, 4.4, -6.6]);
const hostCam = (d, d1, yaw, dy = 0.2) => F(host, { d, d1, yaw, dy, ly: -0.5 });
const OUCH = ["えー！", "うそ！", "ずるい！", "なんで！？", "マジか！", "やだー！"];
const SAY = { m1: "1月は私！", m2: "かっこいい！", m3: "かわいい！", m4: "すてき！", m5: "私だ！", m6: "きれい！", m7: "最高！", m8: "海だ！", m9: "うれしい！", m10: "いい名前！", m11: "もみじ！", m12: "あったかい！" };
let ouch = 0;
const CU = [boardCU(7.4, 6.4), boardMed(1.0, 0.2), boardCU(6.8, 6.0, -0.3, 0.2), boardCU(7.2, 6.3, 0.2, -0.1), boardMed(-0.6, 0.4), boardCU(6.8, 6.0)];
let cuI = 0;
const kidShot = (t0, kid, text) => S(t0, 42, kidCam(kid, 3.6, (kid % 5 - 2) * 0.12), (lt, d, t) => { crowd(t); clearFront(kid); return [{ who: KIDS[kid], at: 0.1, text, size: 48, up: 1.3, dx: 220 }]; });
const nextOuch = () => OUCH[ouch++ % OUCH.length];
for (const l of LINES) {
  const k = l.k, s = l.s;
  if (k === "hook") {
    S(0, 48, BOARD_WIDE, (lt, d, t) => crowd(t, "nervous"));
    const tq = At("hook", TH === 4 ? "中国" : "即") - 0.1;
    S(tq, 40, hostCam(3.4, 3.0, 0.05, 0.1), (lt, d, t) => { hostPose(t, TH === 4 ? "sparkle" : "smirk", true, "point", lt); crowd(t, "nervous"); });
  } else if (ITEM_LINES.includes(k)) {
    const cards = CARDLIST.filter((c) => c.k === k);
    cards.forEach((c, j) => S(c.t - 0.08, j % 2 ? 46 : 40, CU[cuI++ % CU.length], (lt, d, t) => crowd(t, TH === 4 ? "idle" : "nervous")));
    if (TH === 4) kidShot(items(k)[2].s - 0.05, MKIDS[k][0], SAY[k]);
    else {
      const last = [...cards].reverse().find((c) => c.elim.length), nx = cards[last.j + 1];
      if (!nx) kidShot(last.stamp + 0.25, last.elim[0], nextOuch());
      else if (nx.t - last.stamp > 0.95) { kidShot(last.stamp + 0.2, last.elim[0], nextOuch()); }
    }
  } else if (["k1", "k2", "alive", "joke"].includes(k)) {
    S(s - 0.1, 42, hostCam(3.6, 3.1, k === "alive" ? 0.3 : 0.15), (lt, d, t) => { hostPose(t, k === "alive" || k === "joke" ? "smirk" : "happy", t < l.v, k === "joke" ? "point" : "open", lt); crowd(t, k === "alive" ? "nervous" : "idle"); });
    if (k !== "k2" && l.e - s > 2.2) { const g = groupsOf(l).slice(-1)[0]; if (g.s - s > 0.8) S(g.s - 0.1, 48, k === "joke" ? CROWD_MED : CROWD_WIDE, (lt, d, t) => crowd(t, k === "joke" ? "relief" : "nervous")); }
  } else if (k === "sub") {
    S(s - 0.1, 44, hostCam(4.6, 4.0, 0.35, -0.6), (lt, d, t) => { hostPose(t, "squint", true, "point", lt); crowd(t, "nervous"); });
    S(At("sub", TH === 4 ? "名前" : TH === 2 ? "デザート" : "アウト") - 0.15, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, "nervous"));
  } else if (k === "life") {
    if (TH === 4) S(s - 0.1, 40, boardCU(7.2, 6.3), (lt, d, t) => crowd(t, "phone"));
    else {
      S(s - 0.1, 44, hostCam(4.4, 3.9, 0.4, 0.3), (lt, d, t) => { hostPose(t, "sparkle", true, "up"); crowd(t, "relief"); return [{ who: host, at: At("life", "ライフ") - s + 0.05, text: "+1 ライフ ❤", size: 48 }]; });
      S(At("life", "3秒") - 0.12, 40, boardCU(7.2, 6.3), (lt, d, t) => crowd(t, "phone"));
    }
  } else if (k === "cnt") {
    S(At("cnt", "いち") - 0.12, 40, boardCU(6.6, 6.1, 0.3, 0.1), (lt, d, t) => crowd(t, "phone"));
    S(At("cnt", "に") - 0.1, 46, boardMed(-0.8, -0.2), (lt, d, t) => crowd(t, "phone"));
    S(At("cnt", "さん") - 0.1, 38, boardCU(6.2, 5.6), (lt, d, t) => crowd(t, "phone"));
  } else if (k === "thx") {
    S(s - 0.1, 42, hostCam(3.6, 3.3, 0.2), (lt, d, t) => { hostPose(t, "happy", true, "wave", lt); crowd(t, "cheer"); });
  } else if (k === "share") {
    S(s - 0.1, 40, boardCU(6.6, 6.0), (lt, d, t) => crowd(t, "phone"));
    S(s + 1.0, 36, C([0.4, 12.6, 4.8], [0.4, 12.6, -11.4], [0.4, 12.6, 4.1], [0.4, 12.6, -11.4]), (lt, d, t) => crowd(t, "phone"));
    S(outAt("share") + 0.1, 48, CROWD_WIDE, (lt, d, t) => { crowd(t); return [{ who: KIDS[2], at: 0.2, text: "LINEだった…", size: 42, up: 1.3 }]; });
  } else if (RULES[k] || k === "still") {
    S(s - 0.1, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, k === "still" && TH === 1 ? "nervous" : "phone"));
    if (TH === 4) S(At("still", "お誕生日") - 0.1, 46, CROWD_WIDE, (lt, d, t) => { crowd(t, "cheer"); REF.confettiOn = true; REF.confT = lt + 1.5; return [{ who: KIDS[7], at: 0.2, text: "おめでとう！🎉", size: 46, up: 1.3 }]; });
    else {
      const o = outAt(k);
      if (o - s > 2.7) { const g = groupsOf(l)[1]; S(g.s - 0.1, 38, boardCU(6.4, 5.7, 0.3, 0), (lt, d, t) => crowd(t, "nervous")); }
      if (RULES[k]) kidShot(o + 0.15, RULES[k][0], nextOuch());
    }
  } else if (k === "leg") {
    S(s - 0.1, 44, kidCam(0, 4.2, -0.1), (lt, d, t) => { crowd(t, "cheer"); return [{ who: KIDS[0], at: 0.15, text: "残った！", size: 52, up: 1.5 }]; });
    S(At("leg", "生き残") - 0.1, 44, BOARD_WIDE, (lt, d, t) => crowd(t, "cheer"));
  } else if (k === "friend") {
    S(s - 0.1, 40, hostCam(3.4, 2.9, 0.1, 0.15), (lt, d, t) => { hostPose(t, "sparkle", true, "point", lt); crowd(t, "cheer"); return [{ who: host, at: 0.5, text: { 1: "親友に送って！📩", 2: "親友に送って！📩", 3: "親友に送って！📩", 4: "親友は何月？" }[TH], size: 46 }]; });
    S(At("friend", { 1: "今して", 2: "好きな", 3: "最初", 4: "新しい" }[TH]) - 0.1, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, "cheer"));
  } else if (k === "cmt") {
    S(s - 0.1, 40, boardCU(6.8, 6.0), (lt, d, t) => crowd(t, "phone"));
  } else if (k === "cta") {
    S(s - 0.1, 40, boardCU(7.4, 6.6), (lt, d, t) => crowd(t, "cheer"));
    S(s + 1.35, 48, C([-8.4, 6.0, 12.6], [-6.6, 3.6, -4], [-6.6, 7.6, 18], [-3.6, 4.8, -5]), (lt, d, t) => { hostPose(t, "happy", t < l.v, "wave", lt); crowd(t, "cheer"); REF.confettiOn = true; REF.confT = lt; });
  }
}
function groupsOf(l) { const o = []; for (const m of l.t.matchAll(/[^、。！？…]+[、。！？…]*/g)) o.push({ s: l.c[m.index], text: m[0] }); return o; }
SH.sort((a, b) => a.t - b.t);

// ---------------- captions + bubbles + overlays ----------------
const groups = [];
for (const l of LINES) for (const m of l.t.matchAll(/[^、。！？…]+[、。！？…]*/g)) { const txt = m[0].replace(/[、。]+$/, ""); if (txt.trim()) groups.push({ s: l.c[m.index], text: txt }); }
groups.sort((a, b) => a.s - b.s);
const capEl = document.getElementById("cap");
const HOOK_END = 2.6;
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; capEl.style.fontSize = (g && [...g.text].length > 13 ? Math.max(50, Math.floor(910 / [...g.text].length)) : 70) + "px"; capEl.style.opacity = t < HOOK_END ? 0 : 1; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const XBS = [];
function xbEl(i) { if (!XBS[i]) { const d = document.createElement("div"); d.className = "xb"; d.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="44" fill="#e52b2b" stroke="#fff" stroke-width="8"/><path d="M32 32 L68 68 M68 32 L32 68" stroke="#fff" stroke-width="12" stroke-linecap="round"/></svg>'; bubLayer.appendChild(d); XBS[i] = d; } return XBS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
const hookEl = document.getElementById("hook"), ctaEl = document.getElementById("cta");
hookEl.innerHTML = { 1: "今なにしてるか<br><b>バレたら即アウト👀</b>", 2: "好きな食べ物<br><b>バレたら即アウト🍜</b>", 3: "最初の文字か誕生月<br><b>バレたら即アウト🎂</b>", 4: "誕生月でわかる！<br><b>あなたの中国名🏮</b>" }[TH];
hookEl.querySelector("b").style.fontSize = { 1: "104px", 2: "104px", 3: "104px", 4: "112px" }[TH]; hookEl.querySelector("b").style.whiteSpace = "nowrap";
ctaEl.innerHTML = `<div class="c1">🔔 チャンネル登録してね！</div><div class="c2">${{ 1: "今なにしてた？コメント👇", 2: "好きな食べ物をコメント👇", 3: "最初の文字をコメント👇", 4: "あなたの中国名をコメント👇" }[TH]}</div>`;

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.confettiOn = PETALS; REF.confT = t;
  hostPose(t, "open", false);
  const res = sh.fn(lt, d, t) || [];
  drawBoard(t);
  REF.bulbs.forEach((m, k) => { m.emissiveIntensity = (Math.floor(t * 6 + k) % 3 === 0) ? 2.4 : 0.9; });
  if (REF.plates) REF.plates.forEach((p, k) => { p.position.x = -8 + (((k * 1.7 + t * 0.9) % 17) + 17) % 17; });
  for (const m of REF.confetti) {
    if (!REF.confettiOn) { m.visible = false; continue; }
    const u = m.userData, f = PETALS && sh.t < Ls("cta") ? (t * 0.35 + u.ph * 3) % 9 : REF.confT;
    m.visible = true; m.position.set(u.x + Math.sin(f * 2 + u.ph) * 0.6, u.y0 - f * u.sp * (PETALS && sh.t < Ls("cta") ? 1.2 : 3.2), u.z); m.rotation.set(f * 3 + u.rot, f * 2 + u.ph, u.rot);
  }
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
  for (const ch of vis) resolveLimbs(ch, vis.filter((o) => o !== ch).flatMap(bodyBox));
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, (b.up ?? 1.05) * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2 + (b.dx || 0), 30, 1050 - w), y = clamp(p[1] - h - 30, 420, 1200);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  let nb = 0;
  KIDS.forEach((kid, ki) => {
    if (!kid.root.visible || OUT_AT[ki] > t) return;
    const k = t - OUT_AT[ki];
    const el = xbEl(nb++); const p = project(headC(kid).add(V(0, 1.25 * kid.scale, 0)));
    const dist = camera.position.distanceTo(headC(kid)); const sz = clamp(900 / dist, 50, 170);
    const pop = k < 0.12 ? 0.5 + (k / 0.12) * 0.6 : k < 0.2 ? 1.1 - ((k - 0.12) / 0.08) * 0.1 : 1;
    el.style.width = el.style.height = sz + "px"; el.style.transform = `translate(${p[0] - sz / 2}px, ${p[1] - sz}px) scale(${pop})`; el.style.opacity = 1;
  });
  for (let j = nb; j < XBS.length; j++) XBS[j].style.opacity = 0;
  // hook text (first seconds) and end-card CTA
  { const k = t / 0.25; const s = t < 0.25 ? 0.6 + 0.4 * eout(k) : 1 + 0.03 * Math.sin(t * 9); hookEl.style.opacity = t < HOOK_END ? 1 : Math.max(0, 1 - (t - HOOK_END) / 0.2); hookEl.style.transform = `translateX(-50%) scale(${s})`; }
  { const tc = Ls("cta") - 0.1, k = t - tc; ctaEl.style.opacity = k < 0 ? 0 : clamp(k / 0.25, 0, 1); ctaEl.style.transform = `translateX(-50%) scale(${k < 0 ? 0.7 : 0.7 + 0.3 * eout(clamp(k / 0.3, 0, 1))})`; }
  caption(t);
  capEl.style.opacity = (t < HOOK_END || t > Ls("cta") - 0.1) ? 0 : 1;
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time + OFF));
window.__renderAt = renderAt;
(async () => {
  const ALL = window.EP.CHARS;
  for (const wt of [800, 900]) await document.fonts.load(`${wt} 40px "MR"`, ALL);
  await document.fonts.load(`900 40px Montserrat`);
  await buildSet();
  await document.fonts.ready;
  ready = true;
  renderAt((window.__hfThreeTime || 0) + OFF);
  window.__sceneReady && window.__sceneReady();
})();
