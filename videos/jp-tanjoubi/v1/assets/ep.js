// JP BIRTHDAY SERIES (誕生日チャレンジ) — one engine, 4 themes picked by window.EP.THEME:
// 1 さくら party · 2 教室 blood type · 3 神社 zodiac · 4 寿司屋 sushi fortune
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
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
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

// per-theme look
const LOOK = {
  1: { bg: "#ffd9ea", hemi: ["#fff4fb", "#b07a9a", 1.6], spots: ["#ff7fc0", "#ffd0e8"], wall: "#f7b3cf", wallPat: "sakura", floor: ["#e7c39a", "#d9b083"], tiers: ["#ff8fbf", "#ffffff", "#ffc2dc"], disc: "#ff5f9e",
       board: { c0: "#ff8db8", c1: "#c2185b", ray: "rgba(255,255,255,0.10)", banner: "#ffffff", bannerText: "#d81b60", title: "誕生日チャレンジ", frame: "#f2c14e" } },
  2: { bg: "#dfeefa", hemi: ["#ffffff", "#9a8a70", 1.7], spots: ["#fff1c9", "#cfe8ff"], wall: "#f3ead3", wallPat: "school", floor: ["#c99a62", "#b8874f"], tiers: ["#b98a55", "#a8794a", "#986b3e"], disc: "#3f7fd8",
       board: { c0: "#2f6b4f", c1: "#1d4a35", ray: "rgba(255,255,255,0.05)", banner: "#fff7d6", bannerText: "#1d4a35", title: "血液型チャレンジ", frame: "#8a5a2b", chalk: true } },
  3: { bg: "#12163a", hemi: ["#c9d4ff", "#3a2a40", 1.25], spots: ["#ff6a3d", "#ffd27a"], wall: "#1d2456", wallPat: "night", floor: ["#9a9488", "#8a8478"], tiers: ["#c8312b", "#e9e2d0", "#c8312b"], disc: "#c8312b",
       board: { c0: "#d23a2a", c1: "#6e1410", ray: "rgba(255,215,120,0.10)", banner: "#ffd45a", bannerText: "#8a1a10", title: "干支チャレンジ", frame: "#c8312b" } },
  4: { bg: "#3a2414", hemi: ["#fff3df", "#6a4a2a", 1.6], spots: ["#ffb35a", "#ffe2b0"], wall: "#c99c66", wallPat: "wood", floor: ["#6b4a2f", "#5b3e26"], tiers: ["#2f3e6b", "#ffffff", "#2f3e6b"], disc: "#e8463c",
       board: { c0: "#2f3e6b", c1: "#141c38", ray: "rgba(255,255,255,0.06)", banner: "#ffffff", bannerText: "#c8312b", title: "お寿司うらない", frame: "#6b4a2f" } },
}[TH];
scene.background = new THREE.Color(LOOK.bg);
const hemi = new THREE.HemisphereLight(...LOOK.hemi); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff2e0", TH === 3 ? 1.5 : 2.1); key.castShadow = true;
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
  // 1: boy, spiky black hair, white hachimaki with a red sun, red hoodie with 祝
  1: { skin: "#f2c8a0", hair: "spiky", hairColor: "#141414", shirtColor: "#e8323c", sleeves: "long", pants: "#2b2b35", shoes: "#ffffff", seed: 41, band: "#ffffff",
       shirt: (g, w, h) => { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(70, 170, w - 140, 60); g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 115, 62, 0, 7); g.fill(); g.fillStyle = "#e8323c"; g.font = `900 80px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("祝", w / 2, 118); } },
  // 2: girl, long black hair, sailor uniform (navy collar, red scarf), navy skirt
  2: { skin: "#f6d2b4", hair: "long", hairColor: "#16110e", shirtColor: "#ffffff", sleeves: "long", pants: "#26315e", shoes: "#3a2418", seed: 42, lashes: true,
       shirt: (g, w, h) => { g.fillStyle = "#26315e"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, 150); g.closePath(); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 8); g.lineTo(w / 2, 128); g.lineTo(w - 14, 8); g.stroke(); g.fillStyle = "#e5333f"; g.beginPath(); g.moveTo(w / 2 - 46, 120); g.lineTo(w / 2 + 46, 120); g.lineTo(w / 2 + 20, 200); g.lineTo(w / 2, 170); g.lineTo(w / 2 - 20, 200); g.closePath(); g.fill(); g.fillStyle = "#26315e"; g.fillRect(0, h - 26, w, 26); } },
  // 3: boy in a navy kimono with a crossed white collar, grey hakama
  3: { skin: "#e0ac7e", hair: "short", hairColor: "#1a1410", shirtColor: "#25306b", sleeves: "long", pants: "#7a7f8a", shoes: "#2a2a2a", seed: 43,
       shirt: (g, w, h) => { g.strokeStyle = "#f4f1e8"; g.lineWidth = 26; g.beginPath(); g.moveTo(w * 0.22, 0); g.lineTo(w * 0.62, h * 0.72); g.moveTo(w * 0.78, 0); g.lineTo(w * 0.42, h * 0.5); g.stroke(); g.fillStyle = "#c8312b"; g.fillRect(0, h * 0.72, w, 34); g.fillStyle = "rgba(255,255,255,0.18)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(30 + i * 50, 40 + (i % 2) * 60, 10, 0, 7); g.fill(); } } },
  // 4: sushi chef: white top with blue collar, blue twisted hachimaki, black apron
  4: { skin: "#c68a5e", hair: "slick", hairColor: "#141414", shirtColor: "#f7f5ef", sleeves: "long", pants: "#1d1d22", shoes: "#2a2a2a", seed: 44, band: "#2f5fd0",
       shirt: (g, w, h) => { g.strokeStyle = "#2f5fd0"; g.lineWidth = 20; g.beginPath(); g.moveTo(w * 0.25, 0); g.lineTo(w * 0.6, h * 0.62); g.moveTo(w * 0.75, 0); g.lineTo(w * 0.45, h * 0.45); g.stroke(); g.fillStyle = "#1d1d22"; g.fillRect(30, h * 0.62, w - 60, h * 0.38); g.fillStyle = "#fff"; g.font = `900 46px ${FONT}`; g.textAlign = "center"; g.fillText("寿司", w / 2, h * 0.86); } },
}[TH];
const host = makeChar(HOSTS);
// headband (hachimaki) for themes 1 & 4
if (HOSTS.band) {
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.2, 40, 1, true), sm(HOSTS.band, { side: THREE.DoubleSide }));
  band.position.y = 1.05; host.head.add(band);
  if (TH === 1) { const sun = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), sm("#e8323c")); sun.position.set(0, 1.05, 0.79); host.head.add(sun); }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), sm(HOSTS.band)); knot.position.set(0.3, 1.05, -0.72); host.head.add(knot);
  for (const s of [-1, 1]) { const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.04), sm(HOSTS.band)); tail.position.set(0.3 + s * 0.1, 0.85, -0.78); tail.rotation.z = s * 0.35; host.head.add(tail); }
}
// microphone in the host's right hand (arms[0])
{
  const mic = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 1.0, 20), sm("#222", { metalness: 0.4, roughness: 0.35 })); handle.position.y = 0.2; mic.add(handle);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 20), sm(LOOK.disc)); ring.position.y = 0.72; mic.add(ring);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), sm("#9a9aa6", { metalness: 0.7, roughness: 0.3 })); ball.position.y = 0.95; mic.add(ball);
  mic.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  host.arms[0].add(mic); host.extras.mic = mic;
}
const KIDS = [];
const HAIRS = ["spiky", "pigtails", "short", "bun", "long", "slick", "curly"];
const SKINS = ["#f6d2b4", "#f2c8a0", "#e0ac7e", "#f0bf98", "#c68a5e", "#f6d2b4", "#e8b890"];
const HAIRC = ["#141414", "#2b1a10", "#1d1d22", "#5b3421", "#141414", "#7a4b2a", "#e9a8c8", "#111111"];
const SHIRTS = {
  1: ["#ff8fbf", "#5bc0ff", "#ffd84d", "#46b45a", "#ffffff", "#ff7a3d", "#b07cff", "#ff5fa8", "#3fcf9a", "#6f7cff", "#ffc2dc", "#e8463c", "#2aa6a0", "#f3c623", "#8e63d6"],
  2: ["#ffffff", "#26315e", "#ffffff", "#ffffff", "#26315e", "#ffffff", "#f2f2f2", "#26315e", "#ffffff", "#ffffff", "#26315e", "#ffffff", "#ffffff", "#26315e", "#ffffff"],
  3: ["#c8312b", "#2f5fd0", "#ffd84d", "#e9e2d0", "#46b45a", "#ff8fbf", "#8e63d6", "#ff7a3d", "#2aa6a0", "#c8312b", "#5bc0ff", "#ffffff", "#f3c623", "#b07cff", "#e8463c"],
  4: ["#5bc0ff", "#ff8fbf", "#ffd84d", "#46b45a", "#ffffff", "#ff7a3d", "#b07cff", "#e8463c", "#3fcf9a", "#6f7cff", "#ffc2dc", "#2f5fd0", "#2aa6a0", "#f3c623", "#8e63d6"],
}[TH];
const PANTS = TH === 2 ? ["#26315e", "#2c2c35"] : ["#333a48", "#6fa8e8", "#2c2c35", "#3a5a9a", "#4a3f35", "#2b3a4a", "#5a4a8a"];
const stripes = (col) => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 5; i++) g.fillRect(0, 30 + i * 46, w, 16); };
const logo = (txt, col = "rgba(255,255,255,0.9)") => (g, w, h) => { g.fillStyle = col; g.font = `900 60px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, 125); };
const sailor = (g, w, h) => { g.fillStyle = "#26315e"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, 140); g.closePath(); g.fill(); g.fillStyle = "#e5333f"; g.beginPath(); g.moveTo(w / 2 - 36, 112); g.lineTo(w / 2 + 36, 112); g.lineTo(w / 2, 170); g.closePath(); g.fill(); };
const gakuran = (g, w, h) => { g.fillStyle = "#ffd84d"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 52, 9, 0, 7); g.fill(); } };
const KANJI = ["祝", "夢", "笑", "福", "愛", "楽", "元気", "友"];
for (let i = 0; i < 15; i++) {
  const hair = HAIRS[(i * 3) % HAIRS.length];
  const girl = hair === "pigtails" || hair === "long" || hair === "bun";
  let shirt = i % 3 === 0 ? stripes("rgba(255,255,255,0.35)") : i % 3 === 1 ? logo(KANJI[i % KANJI.length]) : null;
  if (TH === 2) shirt = SHIRTS[i] === "#26315e" ? gakuran : sailor;
  const kid = makeChar({ skin: SKINS[(i * 5) % SKINS.length], hair, hairColor: HAIRC[(i * 7) % HAIRC.length], bow: ["#ff4f9a", "#5bc0ff", "#ffd84d"][i % 3], lashes: girl,
    shirtColor: SHIRTS[i], sleeves: i % 2 ? "short" : "long", pants: PANTS[(i * 3) % PANTS.length], shoes: ["#fff", "#222", "#e8463c"][i % 3], seed: 60 + i * 3 + TH, shirt });
  if (TH === 1 && i % 2 === 0) {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 28, 1, true), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5,
      map: cvTex(256, 256, (g, w, h) => { g.fillStyle = ["#ff4f9a", "#5bc0ff", "#ffd84d", "#46b45a"][i % 4]; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let k = 0; k < 6; k++) { g.save(); g.translate(k * 50, 0); g.rotate(0.5); g.fillRect(0, -40, 18, 400); g.restore(); } }) }));
    hat.position.set(0.12, 1.72, 0); hat.rotation.z = -0.2; hat.castShadow = true; kid.head.add(hat);
  }
  if (TH === 3 && i % 3 === 0) { // fox / oni festival masks pushed on the side of the head
    const mask = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: cvTex(128, 128, (g, w, h) => { g.fillStyle = i % 2 ? "#fff" : "#e8463c"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = "#c8312b"; g.fillRect(30, 50, 22, 6); g.fillRect(76, 50, 22, 6); g.beginPath(); g.arc(64, 90, 10, 0, Math.PI); g.fill(); }) }));
    mask.position.set(0.62, 1.0, 0.25); mask.rotation.y = 1.1; kid.head.add(mask);
  }
  if (TH === 4 && i % 3 === 1) { // little paper chef hats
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
    if (LOOK.wallPat === "sakura") { for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s = 10 + r() * 12; g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.75)" : "rgba(255,140,190,0.6)"; for (let k = 0; k < 5; k++) { g.beginPath(); const a = (k / 5) * Math.PI * 2; g.ellipse(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.55, s * 0.36, a, 0, 7); g.fill(); } g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(x, y, s * 0.18, 0, 7); g.fill(); } }
    if (LOOK.wallPat === "school") { g.fillStyle = "#b98a55"; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = "rgba(0,0,0,0.08)"; for (let x = 0; x < w; x += 64) g.fillRect(x, h * 0.72, 3, h * 0.28); g.fillStyle = "#8a6038"; g.fillRect(0, h * 0.71, w, 10); }
    if (LOOK.wallPat === "night") { for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 2.2 + 0.5, 0, 7); g.fill(); } }
    if (LOOK.wallPat === "wood") { for (let x = 0; x < w; x += 42) { g.fillStyle = x % 84 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)"; g.fillRect(x, 0, 42, h); g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(x, 0, 2, h); } }
  }, [4, 2]);
}
async function buildSet() {
  const S = STAGE;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), new THREE.MeshStandardMaterial({ map: planks(LOOK.floor[0], LOOK.floor[1], [6, 6]), roughness: 0.45 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 5; floor.receiveShadow = true; S.add(floor);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.3, 48), sm(LOOK.disc, { roughness: 0.35 })); disc.position.set(-7, 0.15, 2); disc.receiveShadow = true; S.add(disc);
  const discTop = new THREE.Mesh(new THREE.CircleGeometry(3.7, 48), new THREE.MeshStandardMaterial({ roughness: 0.4, map: cvTex(512, 512, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = TH === 2 ? "#cfe0ff" : "#ffd0d6"; for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 260, (k / 16) * Math.PI * 2, ((k + 0.5) / 16) * Math.PI * 2); g.fill(); } g.fillStyle = "#e8323c"; g.beginPath(); g.arc(256, 256, 70, 0, 7); g.fill(); }) }));
  discTop.rotation.x = -Math.PI / 2; discTop.position.set(-7, 0.31, 2); S.add(discTop);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: 0.85 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), wallM); back.position.set(0, 15, -12); back.receiveShadow = true; S.add(back);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), wallM); side.position.set(s * 22, 15, 8); side.rotation.y = -s * Math.PI / 2; S.add(side); }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), wallM); front.position.set(0, 15, 28); front.rotation.y = Math.PI; S.add(front);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), sm(TH === 3 ? "#0c0f2a" : TH === 4 ? "#3a2414" : "#ffffff", { roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 30, 8); S.add(ceil);
  // bleachers: 3 tiers
  const tierM = LOOK.tiers.map((c) => sm(c, { roughness: 0.45 }));
  [{ y: 0.6, z: -4.2 }, { y: 1.9, z: -6.6 }, { y: 3.2, z: -9.0 }].forEach((t, k) => { const b = rbm(15, t.y, 2.4, tierM[k], 0.12); b.position.set(0, t.y / 2, t.z); S.add(b); });
  const backTier = rbm(15, 3.2, 1.6, tierM[2], 0.1); backTier.position.set(0, 1.6, -10.8); S.add(backTier);
  // ---- board ----
  const BW = 7.2, BH = 9.6, BY = 12.4, BZ = -11.4;
  const frame = rbm(BW + 1.1, BH + 1.1, 0.6, sm(LOOK.board.frame, { metalness: TH === 1 ? 0.6 : 0.1, roughness: 0.35 }), 0.25); frame.position.set(0, BY, BZ - 0.15); S.add(frame);
  REF.bulbs = [];
  if (TH === 1 || TH === 4) {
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
  if (TH === 1) {
    // sakura trees on both sides + petals + lanterns
    const tree = (x, z, s) => {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * s, 0.55 * s, 7 * s, 10), sm("#6b3e26", { roughness: 0.9 })); tr.position.set(x, 3.5 * s, z); tr.castShadow = true; S.add(tr);
      const r = rng(x * 7 + 3);
      for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.3 + r() * 0.9) * s, 1), sm(r() > 0.5 ? "#ffb7d2" : "#ffd3e4", { roughness: 0.8, flatShading: true })); b.position.set(x + (r() - 0.5) * 4 * s, (7 + r() * 2.4) * s, z + (r() - 0.5) * 2.6 * s); b.castShadow = true; S.add(b); }
    };
    tree(-16.5, -8.5, 1.15); tree(16.5, -8.5, 1.15); tree(-19.5, -2, 1); tree(19.5, -2, 1);
    for (const [x, y] of [[-12.5, 19], [-8.5, 20.5], [8.5, 20.5], [12.5, 19]]) lantern(x, y, -11, "#ff6a8a", "祝");
    for (let k = 0; k < 40; k++) { const x = -20 + k; const y = 23.5 - Math.abs(Math.sin((k / 40) * Math.PI * 3)) * 1.6; const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), sm("#fff", { emissive: BC[k % 6], emissiveIntensity: 1.8 })); b.position.set(x, y, -11.7); S.add(b); }
    const gift = (x, z, s, col, rib) => { const g = rbm(s, s, s, sm(col, { roughness: 0.4 }), 0.06); g.position.set(x, s / 2, z); S.add(g); for (const rr of [0, 1]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(rr ? s + 0.02 : 0.22, s + 0.02, rr ? 0.22 : s + 0.02), sm(rib)); rb.position.copy(g.position); S.add(rb); } };
    gift(-12.5, -1.5, 1.4, "#46b45a", "#ffd84d"); gift(-11.3, -2.6, 1.0, "#ff4f9a", "#fff"); gift(11.5, -1.8, 1.5, "#ff7a3d", "#fff"); gift(12.8, -3.0, 1.1, "#b07cff", "#ffd84d");
    // cake on a little table next to the host
    const tb = rbm(2.2, 2.4, 2.2, sm("#ffffff"), 0.1); tb.position.set(-11.8, 1.2, 1.5); S.add(tb);
    const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.8, 32), sm("#fff4f8")); ck.position.set(-11.8, 2.8, 1.5); S.add(ck);
    const cr = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.12, 10, 32), sm("#ff5f9e")); cr.rotation.x = Math.PI / 2; cr.position.set(-11.8, 3.2, 1.5); S.add(cr);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const st2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), sm("#e8323c")); st2.position.set(-11.8 + Math.cos(a) * 0.5, 3.3, 1.5 + Math.sin(a) * 0.5); S.add(st2); }
  }
  if (TH === 2) {
    // windows with sky on the side walls, clock, flags of desks behind the tiers
    for (const s of [-1, 1]) for (const z of [-4, 4]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ map: cvTex(256, 256, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, "#5fb0ff"); sk.addColorStop(1, "#cfe8ff"); g.fillStyle = sk; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (const [x, y] of [[60, 70], [180, 120]]) { g.beginPath(); g.arc(x, y, 26, 0, 7); g.arc(x + 30, y + 6, 22, 0, 7); g.arc(x - 30, y + 8, 18, 0, 7); g.fill(); } g.fillStyle = "#ffb7d2"; g.beginPath(); g.arc(40, 230, 60, 0, 7); g.fill(); g.strokeStyle = "#8a6038"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }) }));
      win.position.set(s * 21.9, 11, z); win.rotation.y = -s * Math.PI / 2; S.add(win);
    }
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshStandardMaterial({ map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; for (let k = 0; k < 12; k++) { g.save(); g.translate(128, 128); g.rotate((k / 12) * Math.PI * 2); g.fillRect(-4, -110, 8, 20); g.restore(); } g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(180, 140); g.stroke(); }) }));
    clock.position.set(-9.5, 21, -11.9); S.add(clock);
    // classroom banner
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshStandardMaterial({ map: cvTex(512, 136, (g, w, h) => { g.fillStyle = "#fff7d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#c8312b"; g.font = `900 84px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("3年A組", w / 2, h / 2 + 4); }) }));
    ban.position.set(9.8, 20.5, -11.9); S.add(ban);
    // teacher desk next to the host
    const dk = rbm(4, 2.6, 2.2, sm("#b98a55"), 0.08); dk.position.set(-12.4, 1.3, 1.2); S.add(dk);
    const bk = rbm(1.2, 0.3, 0.9, sm("#e8463c"), 0.04); bk.position.set(-12.6, 2.75, 1.2); S.add(bk);
    // chalk tray
    const tray = rbm(8.2, 0.25, 0.6, sm("#8a5a2b"), 0.04); tray.position.set(0, 7.0, -11.0); S.add(tray);
  }
  if (TH === 3) {
    // red torii around the board, stone lanterns, moon, paper lanterns
    const red = sm("#d23a2a", { roughness: 0.45 }), blk = sm("#1a1a1a");
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 21, 20), red); p.position.set(s * 5.6, 10.5, -10.6); p.castShadow = true; S.add(p); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.2, 20), blk); base.position.set(s * 5.6, 0.6, -10.6); S.add(base); }
    const kasagi = rbm(15.5, 1.0, 1.4, blk, 0.2); kasagi.position.set(0, 21.6, -10.6); S.add(kasagi);
    const shimaki = rbm(14.2, 0.8, 1.2, red, 0.15); shimaki.position.set(0, 20.6, -10.6); S.add(shimaki);
    const nuki = rbm(12.8, 0.6, 0.9, red, 0.1); nuki.position.set(0, 18.2, -10.6); S.add(nuki);
    const gaku = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.9), new THREE.MeshStandardMaterial({ map: cvTex(128, 176, (g, w, h) => { g.fillStyle = "#1a1a1a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd45a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#ffd45a"; g.font = `900 52px ${FONT}`; g.textAlign = "center"; g.fillText("干", w / 2, 72); g.fillText("支", w / 2, 132); }) }));
    gaku.position.set(0, 19.4, -10.0); S.add(gaku);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: "#fff2c0" })); moon.position.set(13, 22, -11.9); S.add(moon);
    const stoneM = sm("#8a8a86", { roughness: 0.95 });
    for (const x of [-12.5, 12.5]) { const b = rbm(1.2, 3, 1.2, stoneM, 0.1); b.position.set(x, 1.5, -1); S.add(b); const box2 = rbm(2, 1.4, 2, stoneM, 0.15); box2.position.set(x, 3.7, -1); S.add(box2); const lit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 2.05), sm("#ffd27a", { emissive: "#ffb040", emissiveIntensity: 1.4 })); lit.position.set(x, 3.7, -1); S.add(lit); const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.2, 4), stoneM); roof.rotation.y = Math.PI / 4; roof.position.set(x, 5.0, -1); S.add(roof); }
    for (let k = 0; k < 9; k++) lantern(-16 + k * 4, 24.5 - (k % 2) * 0.6, -6, k % 2 ? "#ff5a3c" : "#ffffff", "", 0.7);
    // shimenawa rope over the torii
    for (let k = 0; k < 5; k++) { const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.0), sm("#ffffff", { side: THREE.DoubleSide })); sh.position.set(-4 + k * 2, 17.3, -10.0); S.add(sh); }
  }
  if (TH === 4) {
    // noren curtains, conveyor belt in front of the audience, red lanterns
    const noren = (x, txt) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: cvTex(512, 236, (g, w, h) => { g.fillStyle = "#2f3e6b"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a2414"; for (let i = 1; i < 4; i++) g.fillRect((w / 4) * i - 2, 60, 4, h); g.fillStyle = "#fff"; g.font = `900 110px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 18); }) })); n.position.set(x, 20.5, -11.8); S.add(n); };
    noren(-12.5, "すし"); noren(12.5, "寿司");
    for (const [x, y] of [[-17.5, 14], [17.5, 14], [-9, 24], [9, 24]]) lantern(x, y, -10.5, "#e8463c", "寿", 1.1);
    const belt = rbm(17, 0.9, 1.6, sm("#c9ccd4", { metalness: 0.5, roughness: 0.3 }), 0.1); belt.position.set(0, 1.0, -2.2); S.add(belt);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(16.6, 1.2), sm("#3a3f4a", { roughness: 0.6 })); top.rotation.x = -Math.PI / 2; top.position.set(0, 1.46, -2.2); S.add(top);
    REF.plates = [];
    const PL = ["#e8463c", "#ffd84d", "#5bc0ff", "#46b45a"];
    for (let k = 0; k < 10; k++) {
      const p = new THREE.Group();
      p.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.1, 24), sm(PL[k % 4])), 0, 0.05, 0));
      p.add(at(rbm(0.6, 0.26, 0.32, sm("#fffaf0", { roughness: 0.8 }), 0.08), 0, 0.24, 0));
      p.add(at(rbm(0.68, 0.12, 0.36, sm(["#d8323a", "#ff8a4a", "#ffd84d", "#ff7a6a"][k % 4], { roughness: 0.4 }), 0.05), 0, 0.42, 0));
      p.position.set(-8 + k * 1.7, 1.5, -2.2); S.add(p); REF.plates.push(p);
    }
    // counter in front of the host
    const ct = rbm(3.6, 2.6, 2.0, sm("#d9b083"), 0.08); ct.position.set(-12.0, 1.3, 1.6); S.add(ct);
    const geta = rbm(1.8, 0.2, 0.9, sm("#a8743f"), 0.05); geta.position.set(-12.0, 2.7, 1.6); S.add(geta);
    for (let k = 0; k < 3; k++) { const ns = rbm(0.42, 0.22, 0.24, sm("#fffaf0"), 0.06); ns.position.set(-12.6 + k * 0.6, 2.92, 1.6); S.add(ns); const tp = rbm(0.46, 0.08, 0.26, sm(["#d8323a", "#ff8a4a", "#ffd84d"][k]), 0.03); tp.position.set(-12.6 + k * 0.6, 3.06, 1.6); S.add(tp); }
  }
  // falling particles (sakura petals / snow / confetti)
  REF.confetti = [];
  const r = rng(77);
  const PC = TH === 1 ? ["#ffb7d2", "#ffffff", "#ff8fbf"] : TH === 3 ? ["#ffd45a", "#ffffff", "#ff5a3c"] : BC;
  for (let k = 0; k < 160; k++) {
    const m = new THREE.Mesh(TH === 1 ? new THREE.CircleGeometry(0.13, 6) : new THREE.PlaneGeometry(0.22, 0.12), new THREE.MeshStandardMaterial({ color: PC[k % PC.length], side: THREE.DoubleSide, roughness: 0.5 }));
    m.userData = { x: -14 + r() * 22, z: -9 + r() * 14, y0: 18 + r() * 8, sp: 2.2 + r() * 1.8, ph: r() * 6, rot: r() * 6 };
    m.visible = false; S.add(m); REF.confetti.push(m);
  }
  STAGE.updateMatrixWorld(true);
}

// ---------------- what each card shows ----------------
// item lines: one card per "！"-separated item. elim: kids that drop when this item's stamp lands.
const CARDS = {
  1: { d1: [["cal", 3, 3, [10]], ["cal", 10, 21, [4]], ["cal", 6, 14, [12]]], d2: [["cal", 4, 8, [1]], ["cal", 12, 25, [14]], ["cal", 8, 30, [7]]], d3: [["cal", 1, 1, [3]], ["cal", 5, 19, [11]], ["cal", 11, 11, [5]]] },
  2: { d1: [["blood", "A", 0, [10, 4, 6, 0]], ["month", 1, 0, [12]], ["month", 7, 0, [8]]], d2: [["blood", "O", 0, [1, 14, 9]], ["month", 4, 0, [7]], ["month", 10, 0, []]], d3: [["blood", "B", 0, [5]], ["month", 2, 0, []], ["month", 12, 0, []]] },
  3: { d1: [["eto", "辰", "🐉", [10]], ["eto", "午", "🐴", [4]], ["eto", "寅", "🐯", [12]]], d2: [["eto", "卯", "🐰", [1]], ["eto", "巳", "🐍", [14]], ["eto", "申", "🐵", [7]]], d3: [["eto", "子", "🐭", [3]], ["eto", "酉", "🐔", [11]], ["eto", "亥", "🐗", [5]]] },
  4: { s1: [["sushi", "maguro", "1〜5日", "マグロ"]], s2: [["sushi", "salmon", "6〜10日", "サーモン"]], s3: [["sushi", "ebi", "11〜15日", "エビ"]], s4: [["sushi", "ikura", "16〜20日", "イクラ"]], s5: [["sushi", "tamago", "21〜25日", "玉子"]], s6: [["sushi", "wasabi", "26〜31日", "わさび"]] },
}[TH];
const ITEM_LINES = Object.keys(CARDS);
const CARDLIST = [];
for (const k of ITEM_LINES) {
  const its = items(k);
  CARDS[k].forEach((spec, j) => {
    const it = TH === 4 ? its[0] : its[j];
    const t = it.s - 0.1, next = TH === 4 ? Le(k) : (its[j + 1] ? its[j + 1].s : Le(k));
    const elim = TH === 4 ? [] : spec[3];
    CARDLIST.push({ k, j, spec, t, stamp: elim.length ? Math.min(t + 0.55, next - 0.05) : null, elim });
  });
}
// eliminations: cards + phone check (bat) + share check
const ELIM = CARDLIST.filter((c) => c.elim.length).map((c) => [c.stamp, c.elim]);
const outAt = (k) => { const l = LN[k]; const i = l.t.lastIndexOf("アウト"); return i >= 0 ? l.c[i] + 0.25 : l.e - 0.3; };
if (TH === 1 || TH === 3) { ELIM.push([outAt("bat"), [8]]); ELIM.push([outAt("share"), [2, 13]]); }
if (TH === 2) { ELIM.push([outAt("bat"), [11]]); ELIM.push([outAt("share"), [2]]); }
const OUT_AT = new Array(15).fill(Infinity);
for (const [t, ids] of ELIM) for (const i of ids) OUT_AT[i] = Math.min(OUT_AT[i], t);
const alive = (t) => OUT_AT.filter((x) => x > t).length;
// theme 4: which kids "are" each sushi (they jump when their card shows)
const SUSHI_KIDS = { s1: [0, 7, 12], s2: [3, 9], s3: [1, 5, 14], s4: [2, 10], s5: [4, 8, 13], s6: [6, 11] };
const MONTH_KANJI = (m) => `${m}月`;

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
const STROKE = { 1: "#9c1048", 2: "#0f2f22", 3: "#6e1410", 4: "#141c38" }[TH];
function cardBase(g, x, y, w, h, header, col) {
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, x + 10, y + 14, w, h, 34); g.fill();
  g.fillStyle = "#fff"; rr(g, x, y, w, h, 34); g.fill();
  if (header) { g.save(); rr(g, x, y, w, h, 34); g.clip(); g.fillStyle = col || "#e8463c"; g.fillRect(x, y, w, 120); g.restore();
    for (const s of [-1, 1]) { g.fillStyle = "#555"; rr(g, x + w / 2 + s * 100 - 12, y - 26, 24, 60, 12); g.fill(); }
    g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(header, x + w / 2, y + 64); }
}
function sushi(g, kind, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,0.18)"; g.beginPath(); g.ellipse(0, 70, 170, 34, 0, 0, 7); g.fill();
  g.fillStyle = "#fffaf0"; rr(g, -120, -10, 240, 90, 40); g.fill(); g.strokeStyle = "#e9e0cc"; g.lineWidth = 4; g.stroke();
  if (kind === "maguro") { g.fillStyle = "#d8323a"; rr(g, -140, -60, 280, 80, 36); g.fill(); g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 50 - 20, -54); g.lineTo(i * 50 + 20, 14); g.stroke(); } }
  if (kind === "salmon") { g.fillStyle = "#ff8a4a"; rr(g, -140, -60, 280, 80, 36); g.fill(); g.strokeStyle = "#ffe2c8"; g.lineWidth = 9; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 50 - 22, -54); g.quadraticCurveTo(i * 50, -20, i * 50 + 22, 14); g.stroke(); } }
  if (kind === "ebi") { g.fillStyle = "#ff7a6a"; g.beginPath(); g.moveTo(-150, -10); g.quadraticCurveTo(-40, -90, 120, -40); g.lineTo(160, -80); g.lineTo(170, -10); g.lineTo(120, -10); g.quadraticCurveTo(-40, 20, -150, -10); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 8; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 45, -55); g.lineTo(i * 45 + 8, 0); g.stroke(); } }
  if (kind === "ikura") { g.fillStyle = "#1d2a1d"; rr(g, -125, -30, 250, 110, 30); g.fill(); for (let i = 0; i < 16; i++) { const px = -95 + (i % 6) * 38 + (Math.floor(i / 6) % 2) * 18, py = -40 - Math.floor(i / 6) * 26; g.fillStyle = "#ff5a1f"; g.beginPath(); g.arc(px, py, 22, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(px - 7, py - 7, 6, 0, 7); g.fill(); } }
  if (kind === "tamago") { g.fillStyle = "#ffd84d"; rr(g, -140, -80, 280, 100, 24); g.fill(); g.fillStyle = "#f2c230"; g.fillRect(-140, -40, 280, 6); g.fillStyle = "#1d2a1d"; g.fillRect(-26, -84, 52, 168); }
  if (kind === "wasabi") { g.fillStyle = "#1d2a1d"; rr(g, -125, -30, 250, 110, 30); g.fill(); g.fillStyle = "#7ccf3a"; g.beginPath(); g.moveTo(-90, -30); for (let i = 0; i <= 8; i++) g.lineTo(-90 + i * 22.5, -30 - (i % 2 ? 70 : 40) - Math.sin(i) * 10); g.lineTo(90, -30); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-30, -64, 12, 0, 7); g.arc(30, -64, 12, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(-28, -62, 6, 0, 7); g.arc(32, -62, 6, 0, 7); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 5; g.beginPath(); g.moveTo(-46, -86); g.lineTo(-14, -78); g.moveTo(46, -86); g.lineTo(14, -78); g.stroke(); }
  g.restore();
}
function drawCard(g, cx, cy, spec, t) {
  const W2 = 420, H2 = 440, x = -W2 / 2, y = -H2 / 2;
  const [kind, a, b] = spec;
  if (kind === "cal") {
    cardBase(g, x, y, W2, H2, `${a}月`, "#e8463c");
    g.fillStyle = "#2b2b2b"; g.font = `900 ${b >= 10 ? 200 : 230}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(b), -30, 70);
    g.fillStyle = "#e8463c"; g.font = `900 80px ${FONT}`; g.fillText("日", b >= 10 ? 150 : 120, 110);
  } else if (kind === "month") {
    cardBase(g, x, y, W2, H2, "誕生月", "#3f7fd8");
    g.fillStyle = "#2b2b2b"; g.font = `900 ${a >= 10 ? 180 : 210}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${a}月`, 0, 75);
  } else if (kind === "blood") {
    const col = { A: "#e8463c", B: "#3f7fd8", O: "#f2a23a", AB: "#8e63d6" }[a];
    g.fillStyle = "rgba(0,0,0,0.3)"; g.save(); g.translate(10, 14); dropPath(g, 0, 10, 230); g.fill(); g.restore();
    g.fillStyle = col; dropPath(g, 0, 10, 230); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 12; g.stroke();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(-70, 20, 26, 46, -0.4, 0, 7); g.fill();
    bigText(g, `${a}型`, 0, 85, a.length > 1 ? 110 : 140, "#fff", "rgba(0,0,0,0.25)");
  } else if (kind === "eto") {
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(10, 14, 220, 0, 7); g.fill();
    g.fillStyle = "#fff7e0"; g.beginPath(); g.arc(0, 0, 220, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = "#ffd45a"; g.stroke(); g.lineWidth = 5; g.strokeStyle = "#c8312b"; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke();
    emoji(g, b, 0, -50, 170);
    g.fillStyle = "#c8312b"; g.font = `900 92px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${a}年`, 0, 120);
  } else if (kind === "sushi") {
    cardBase(g, x, y - 20, W2, H2 + 40, b, "#c8312b");
    sushi(g, a, 0, 60, 1.05);
    g.fillStyle = "#2b2b2b"; g.font = `900 78px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(spec[3], 0, 185);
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
function stampX(g, x, y, ks, s0 = 1) {
  if (ks <= 0) return;
  const s = (1.6 - 0.6 * eout(clamp(ks / 0.15, 0, 1))) * s0; g.save(); g.translate(x, y); g.rotate(-0.2); g.scale(s, s); g.globalAlpha = clamp(ks / 0.1, 0, 1);
  g.strokeStyle = "#e52b2b"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(-150, -150); g.lineTo(150, 150); g.moveTo(150, -150); g.lineTo(-150, 150); g.stroke(); g.restore();
  if (ks > 0.1) bigText(g, "アウト！", x, y + 250, 84, "#fff", "#c81e1e");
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
  g.fillStyle = "#fff"; g.font = `900 72px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(done ? "登録済み ✓" : "チャンネル登録", -5, -4);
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
  emoji(g, { 1: "🎂", 2: "🩸", 3: "🐉", 4: "🍣" }[TH], px + pw / 2 - 20, py + 220, 120);
  let finger = null;
  if (mode === "bat") {
    // battery check: the % ends with 7
    g.fillStyle = "#1b1b1f"; g.fillRect(px, py, pw, ph);
    g.fillStyle = "#fff"; g.font = `800 30px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("12:34", px + pw / 2, py + 70);
    const bx = px + 60, by = py + 170, bw = 200, bh = 100;
    g.strokeStyle = "#fff"; g.lineWidth = 8; rr(g, bx, by, bw, bh, 18); g.stroke(); g.fillStyle = "#fff"; rr(g, bx + bw + 4, by + 30, 16, 40, 6); g.fill();
    g.fillStyle = "#3fcf5a"; rr(g, bx + 10, by + 10, (bw - 20) * 0.47, bh - 20, 10); g.fill();
    bigText(g, "47%", px + pw / 2, py + 380, 110, "#fff", "#000");
    const tOut = outAt("bat") - 0.25;
    if (t > Ls("bat") + 0.9) { const u = clamp((t - Ls("bat") - 0.9) / 0.3, 0, 1); g.strokeStyle = "#ffd84d"; g.lineWidth = 8; g.globalAlpha = u; g.beginPath(); g.arc(px + pw / 2 - 4, py + 380, 48, 0, 7); g.stroke(); g.globalAlpha = 1; }
    g.restore();
    if (t > tOut) stampX(g, 360, 500, t - tOut, 0.8);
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
  if (TH !== 4) { const tOut = outAt("share") - 0.25; if (t > tOut) stampX(g, 360, 470, t - tOut, 0.8); }
  else { const tg = At("share", "友達") - 0.1; if (t > tg) { const u = eout(clamp((t - tg) / 0.3, 0, 1)); g.save(); g.globalAlpha = u; bigText(g, "友達に送って！📩", 360, 860, 60, "#fff", STROKE); g.restore(); } }
}
function drawBoard(t) {
  const g = REF.boardCanvas.getContext("2d"), w = 720, h = 960, B = LOOK.board;
  const bg = g.createRadialGradient(w / 2, h * 0.45, 60, w / 2, h * 0.5, 620); bg.addColorStop(0, B.c0); bg.addColorStop(1, B.c1); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (B.chalk) { g.fillStyle = "rgba(255,255,255,0.04)"; const r = rng(9); for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, 60 + r() * 120, 3); }
  g.save(); g.translate(w / 2, h * 0.52); g.rotate(t * 0.15); g.fillStyle = B.ray; for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -700); g.lineTo(60, -700); g.fill(); } g.restore();
  g.fillStyle = B.banner; rr(g, 110, 30, 500, 80, 22); g.fill(); g.strokeStyle = "#ffd84d"; g.lineWidth = 5; g.stroke();
  g.fillStyle = B.bannerText; g.font = `900 52px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(B.title, w / 2, 72);
  if (TH !== 4) drawPlayers(g, t);
  else { g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, 60, 128, 600, 70, 35); g.fill(); const sel = ITEM_LINES.filter((k) => t >= Ls(k) - 0.1).length; for (let i = 0; i < 6; i++) { g.globalAlpha = i < sel ? 1 : 0.3; emoji(g, "🍣", 110 + i * 100, 163, 46); } g.globalAlpha = 1; }
  const cx = w / 2, cy = 530;
  const cur = (() => { let k = null; for (const l of LINES) if (t >= l.s - 0.12) k = l.k; return k || "hook"; })();
  const lt = t - Ls(cur);
  let lastCard = null, prevCard = null; for (const c of CARDLIST) if (t >= c.t) { prevCard = lastCard; lastCard = c; }
  if (ITEM_LINES.includes(cur) || (lastCard && ["k1", "k2", "alive"].includes(cur))) { drawItemCard(g, cx, cy - 10, t, lastCard, prevCard); }
  else if (cur === "hook") {
    const u = eout(clamp(t / 0.4, 0, 1));
    g.save(); g.translate(cx, cy - 20); g.scale(0.85 + 0.15 * u, 0.85 + 0.15 * u);
    if (TH === 1) { cardBase(g, -210, -220, 420, 440, "誕生日", "#e8463c"); g.fillStyle = "#c9c9c9"; g.font = `900 230px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("？", 0, 70); }
    if (TH === 2) { g.fillStyle = "#e8463c"; dropPath(g, -90, 10, 150); g.fill(); g.fillStyle = "#3f7fd8"; dropPath(g, 100, 40, 130); g.fill(); bigText(g, "？型", -90, 80, 90, "#fff", "rgba(0,0,0,0.25)"); bigText(g, "？月", 100, 100, 80, "#fff", "rgba(0,0,0,0.25)"); }
    if (TH === 3) { const Z = ["🐭", "🐮", "🐯", "🐰", "🐉", "🐍", "🐴", "🐑", "🐵", "🐔", "🐶", "🐗"]; Z.forEach((e, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.6; emoji(g, e, Math.cos(a) * 200, Math.sin(a) * 200, 70); }); bigText(g, "干支", 0, 0, 120, "#fff", STROKE); }
    if (TH === 4) { sushi(g, "maguro", -40, 40, 0.8); sushi(g, "salmon", 60, 120, 0.7); bigText(g, "？", 150, -120, 160, "#fff", STROKE); }
    g.restore();
    bigText(g, TH === 4 ? "誕生日でわかる！" : "当てたら即アウト！", cx, 800, 66, "#fff", STROKE);
  }
  else if (cur === "sub") {
    const u = eout(clamp(lt / 0.3, 0, 1));
    subButton(g, cx, cy - 40, 0.95 * u, false); bell(g, cx + 210, cy - 210, 0.9 * u, t);
    bigText(g, TH === 4 ? "お寿司なし！？" : "登録してる？", cx, cy + 150, 78, "#fff", STROKE);
    if (TH === 4) { sushi(g, "maguro", cx, cy + 300, 0.55); stampX(g, cx, cy + 300, lt - 1.2, 0.35); }
  }
  else if (cur === "life") {
    const tl = TH === 4 ? Ls("life") : At("life", "ライフ") - 0.1, ts = At("life", "3秒") - 0.1;
    if (t < ts) { const u = eout(clamp((t - tl) / 0.3, 0, 1)); g.save(); g.translate(cx, cy - 40); g.scale(u, u); g.fillStyle = "#ff3b5c"; heartPath(g, 0, 40, 330); g.fill(); bigText(g, "+1", 0, -20, 150, "#fff", "#a01030"); g.restore(); bigText(g, "ライフ", cx, 800, 80, "#fff", STROKE); }
    else { const u = eout(clamp((t - ts) / 0.3, 0, 1)); g.save(); g.translate(cx, cy - 40); g.scale(0.9 * u, 0.9 * u);
      g.fillStyle = "#ddd"; rr(g, -30, -260, 60, 50, 10); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -20, 200, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = "#bbb"; g.stroke();
      g.fillStyle = "#333"; for (let k = 0; k < 12; k++) { g.save(); g.translate(0, -20); g.rotate((k / 12) * Math.PI * 2); g.fillRect(-4, -180, 8, 26); g.restore(); }
      const a = (t - ts) * 2.5; g.strokeStyle = "#e8463c"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -20); g.lineTo(Math.sin(a) * 150, -20 - Math.cos(a) * 150); g.stroke(); g.restore();
      bigText(g, "3秒！", cx, 800, 90, "#fff", STROKE); }
  }
  else if (cur === "cnt") {
    const marks = [At("cnt", "いち"), At("cnt", "に"), At("cnt", "さん")];
    let n = 0; for (const m of marks) if (t >= m - 0.08) n++; n = Math.max(n, 1);
    const k = t - (marks[n - 1] - 0.08), prog = clamp((t - marks[0] + 0.1) / (marks[2] + 0.5 - marks[0]), 0, 1);
    g.lineWidth = 34; g.strokeStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.arc(cx, cy - 40, 180, 0, 7); g.stroke();
    g.strokeStyle = "#ffd84d"; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy - 40, 180, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); g.stroke();
    const s = 1.3 - 0.3 * eout(clamp(k / 0.2, 0, 1));
    g.save(); g.translate(cx, cy - 40); g.scale(s, s); bigText(g, String(n), 0, 0, 210, "#fff", STROKE); g.restore();
    subButton(g, cx, 800, 0.7, false);
  }
  else if (cur === "thx") {
    const u = eout(clamp(lt / 0.3, 0, 1));
    g.save(); g.translate(cx, cy - 60); g.scale(u, u); g.fillStyle = "#ff3b5c"; heartPath(g, 0, 40, 300); g.fill(); g.restore();
    bigText(g, "ありがとう！", cx, cy + 170, 84, "#fff", STROKE); subButton(g, cx, 800, 0.7, true);
  }
  else if (cur === "bat") {
    if (TH === 1) drawPhone(g, t, "bat", Ls("bat"));
    if (TH === 2) {
      const tOut = outAt("bat") - 0.25;
      cardBase(g, cx - 260, cy - 250, 520, 470, "誕生日", "#3f7fd8");
      for (let d = 1; d <= 31; d++) { const i = d - 1, x = cx - 210 + (i % 7) * 70, y = cy - 80 + Math.floor(i / 7) * 66; const ev = d % 2 === 0 && t > Ls("bat") + 0.8;
        if (ev) { g.fillStyle = "#ffd3d3"; g.beginPath(); g.arc(x, y, 28, 0, 7); g.fill(); }
        g.fillStyle = ev ? "#e52b2b" : "#333"; g.font = `800 34px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(d), x, y); }
      bigText(g, "偶数＝アウト", cx, 800, 76, "#fff", STROKE);
      if (t > tOut) stampX(g, cx, cy, t - tOut, 0.7);
    }
    if (TH === 3) {
      const tOut = outAt("bat") - 0.25; const u = eout(clamp(lt / 0.3, 0, 1));
      g.save(); g.translate(cx, cy - 80); g.scale(u, u); emoji(g, "⛄", 0, 0, 260); g.restore();
      bigText(g, "12月・1月・2月", cx, cy + 150, 64, "#fff", STROKE); bigText(g, "冬生まれ＝アウト", cx, 800, 70, "#fff", STROKE);
      if (t > tOut) stampX(g, cx, cy - 40, t - tOut, 0.8);
    }
  }
  else if (cur === "share") drawPhone(g, t, "share", Ls("share") + 0.1);
  else if (cur === "leg") {
    const tw = TH === 2 ? At("leg", "生き残") - 0.1 : TH === 3 ? At("leg", "生き残") - 0.1 : Ls("leg");
    if (t < tw && TH === 2) { const u = eout(clamp(lt / 0.3, 0, 1)); g.save(); g.translate(cx, cy - 20); g.scale(u, u); drawCard(g, 0, 0, ["blood", "AB"], t); g.restore(); }
    else if (t < tw && TH === 3) { ["🐮", "🐑", "🐶"].forEach((e, i) => { const k = t - (Ls("leg") + i * 0.75); if (k > 0) { const s = eout(clamp(k / 0.25, 0, 1)); emoji(g, e, cx - 200 + i * 200, cy - 40, 150 * s); } }); }
    else {
      const u = eout(clamp((t - tw) / 0.4, 0, 1));
      g.save(); g.translate(cx, cy - 50); g.scale(0.9 * u, 0.9 * u);
      g.fillStyle = "rgba(255,240,180,0.25)"; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill();
      const gold = g.createLinearGradient(-120, -150, 120, 150); gold.addColorStop(0, "#fff2a0"); gold.addColorStop(0.5, "#ffc42e"); gold.addColorStop(1, "#c98a00");
      g.fillStyle = gold; g.beginPath(); g.moveTo(-120, -150); g.lineTo(120, -150); g.quadraticCurveTo(120, 40, 0, 60); g.quadraticCurveTo(-120, 40, -120, -150); g.fill();
      g.lineWidth = 22; g.strokeStyle = "#ffc42e"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 120, -80, 50, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, s < 0); g.stroke(); }
      g.fillStyle = gold; g.fillRect(-26, 55, 52, 70); rr(g, -100, 120, 200, 46, 10); g.fill();
      bigText(g, String(alive(t)), 0, -60, 120, "#fff", "#a86b00");
      g.restore();
      bigText(g, "伝説！", cx, 780, 100, "#ffd84d", "#a83a10");
    }
  }
  else if (cur === "friend") {
    const u = eout(clamp(lt / 0.3, 0, 1));
    g.save(); g.translate(cx, cy - 40); g.scale(u, u);
    if (TH === 4) { sushi(g, "maguro", -150, 40, 0.5); sushi(g, "salmon", 150, 40, 0.5); bigText(g, "？", 0, -40, 200, "#fff", STROKE); emoji(g, "🧑", -150, -150, 110); emoji(g, "👧", 150, -150, 110); }
    else { emoji(g, "🍜", 0, 0, 260); emoji(g, "😊", -230, -140, 100); emoji(g, "🤝", 230, -140, 100); }
    g.restore();
    bigText(g, TH === 4 ? "友達は何のお寿司？" : "ラーメンおごり！", cx, 800, TH === 4 ? 62 : 76, "#fff", STROKE);
  }
  else if (cur === "cmt") {
    const u = eout(clamp(lt / 0.3, 0, 1));
    g.save(); g.translate(cx, cy - 120); g.scale(u, u);
    if (TH === 4) emoji(g, "🍣", 0, 0, 220); else if (TH === 3) emoji(g, "🐉", 0, 0, 220); else if (TH === 2) { g.fillStyle = "#e8463c"; dropPath(g, 0, -10, 140); g.fill(); bigText(g, "？型", 0, 50, 80, "#fff", "rgba(0,0,0,0.25)"); } else emoji(g, "🎂", 0, 0, 220);
    g.restore();
    const msg = { 1: "3月3日 🎂", 2: "A型・3月3日", 3: "辰年・3月3日", 4: "マグロだった！" }[TH];
    const n = Math.floor(clamp((lt - 0.4) / 1.2, 0, 1) * [...msg].length);
    g.fillStyle = "#fff"; rr(g, 80, cy + 80, 560, 96, 48); g.fill();
    g.fillStyle = "#222"; g.font = `800 46px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText([...msg].slice(0, n).join("") + (Math.floor(t * 3) % 2 ? "|" : ""), 120, cy + 128);
    bigText(g, "コメントしてね！", cx, 800, 72, "#fff", STROKE);
  }
  else if (cur === "cta") {
    const u = eout(clamp(lt / 0.3, 0, 1)); const done = t > Ls("cta") + 1.1;
    subButton(g, cx, cy - 60, (1 + 0.04 * Math.sin(t * 8)) * u, done); bell(g, cx, cy - 260, 0.9 * u, t);
    bigText(g, "次も挑戦してね！", cx, cy + 150, 74, "#fff", STROKE);
    hand(g, cx + 120, cy - 30 + (done ? 0 : 40 * (1 - clamp((lt - 0.4) / 0.5, 0, 1))), 1.3, clamp((lt - 0.9) / 0.3, 0, 1));
  }
  else if (lastCard) drawItemCard(g, cx, cy - 10, t, lastCard, prevCard);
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
    if (TH === 4 && curS && SUSHI_KIDS[curS].includes(i)) { const kk = t - Ls(curS); kid.face({ eyes: "sparkle", mouth: "laugh" }); kid.arms[1].rotation.set(-2.9, 0, 0.25 + Math.sin(ph) * 0.15); kid.root.position.y += Math.abs(Math.sin(kk * 7)) * 0.35; return; }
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
const SUSHI_SAY = { s1: "マグロだ！", s2: "サーモン！", s3: "エビだ！", s4: "イクラ！", s5: "玉子！", s6: "わさび！？" };
let ouch = 0;
const CU = [boardCU(7.4, 6.4), boardMed(1.0, 0.2), boardCU(6.8, 6.0, -0.3, 0.2), boardCU(7.2, 6.3, 0.2, -0.1), boardMed(-0.6, 0.4), boardCU(6.8, 6.0)];
let cuI = 0;
for (const l of LINES) {
  const k = l.k, s = l.s;
  if (k === "hook") {
    S(0, 48, BOARD_WIDE, (lt, d, t) => crowd(t, "nervous"));
    const tq = TH === 4 ? At("hook", "お寿司") - 0.1 : At("hook", "即") - 0.1;
    S(tq, 40, hostCam(3.4, 3.0, 0.05, 0.1), (lt, d, t) => { hostPose(t, TH === 4 ? "sparkle" : "smirk", true, "point", lt); crowd(t, "nervous"); });
  } else if (ITEM_LINES.includes(k)) {
    const cards = CARDLIST.filter((c) => c.k === k);
    cards.forEach((c, j) => {
      S(c.t - 0.08, j % 2 ? 46 : 40, CU[cuI++ % CU.length], (lt, d, t) => crowd(t, TH === 4 ? "idle" : "nervous"));
    });
    if (TH === 4) { const kid = SUSHI_KIDS[k][0]; S(items(k)[2].s - 0.05, 42, kidCam(kid, 3.6, (kid % 5 - 2) * 0.12), (lt, d, t) => { crowd(t); clearFront(kid); return [{ who: KIDS[kid], at: 0.1, text: SUSHI_SAY[k], size: 48, up: 1.3, dx: 220 }]; }); }
    else {
      const last = [...cards].reverse().find((c) => c.elim.length);
      if (last) {
        if (last.elim.length > 2) S(last.stamp + 0.2, 48, CROWD_WIDE, (lt, d, t) => { crowd(t); return [{ who: KIDS[last.elim[0]], at: 0.15, text: "多すぎ！", size: 44, up: 1.3 }]; });
        else { const kid = last.elim[0]; const txt = OUCH[ouch++ % OUCH.length]; S(last.stamp + 0.25, 42, kidCam(kid, 3.6, (kid % 5 - 2) * 0.12), (lt, d, t) => { crowd(t); clearFront(kid); return [{ who: KIDS[kid], at: 0.12, text: txt, size: 48, up: 1.3, dx: 220 }]; }); }
      }
    }
  } else if (k === "k1" || k === "k2" || k === "alive") {
    S(s - 0.1, 42, hostCam(3.6, 3.1, k === "alive" ? 0.3 : 0.15), (lt, d, t) => { hostPose(t, k === "alive" ? "smirk" : "happy", true, "open"); crowd(t, k === "alive" ? "nervous" : "idle"); });
  } else if (k === "sub") {
    S(s - 0.1, 44, hostCam(4.6, 4.0, 0.35, -0.6), (lt, d, t) => { hostPose(t, "squint", true, "point", lt); crowd(t, "nervous"); });
    const ta = TH === 4 ? At("sub", "お寿司") - 0.1 : At("sub", "アウト") - 0.15;
    S(ta, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, "nervous"));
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
  } else if (k === "bat") {
    S(s - 0.1, 40, boardCU(6.6, 6.0), (lt, d, t) => crowd(t, "phone"));
    if (TH !== 4) { const kid = TH === 2 ? 11 : 8; S(outAt("bat") + 0.15, 42, kidCam(kid, 3.6, -0.2), (lt, d, t) => { crowd(t); clearFront(kid); return [{ who: KIDS[kid], at: 0.12, text: OUCH[ouch++ % OUCH.length], size: 48, up: 1.3, dx: 220 }]; }); }
  } else if (k === "share") {
    S(s - 0.1, 40, boardCU(6.6, 6.0), (lt, d, t) => crowd(t, "phone"));
    S(s + 1.0, 36, C([0.4, 12.6, 4.8], [0.4, 12.6, -11.4], [0.4, 12.6, 4.1], [0.4, 12.6, -11.4]), (lt, d, t) => crowd(t, "phone"));
    if (TH !== 4) S(outAt("share") + 0.1, 48, CROWD_WIDE, (lt, d, t) => { crowd(t); return [{ who: KIDS[2], at: 0.2, text: "LINEだった…", size: 42, up: 1.3 }]; });
  } else if (k === "leg") {
    S(s - 0.1, 46, BOARD_WIDE, (lt, d, t) => crowd(t, "cheer"));
  } else if (k === "friend") {
    S(s - 0.1, 40, hostCam(3.4, 2.9, 0.1, 0.15), (lt, d, t) => { hostPose(t, "sparkle", true, "point", lt); crowd(t, "cheer"); return [{ who: host, at: 0.5, text: TH === 4 ? "友達は何？🍣" : "🍜 おごりね！", size: 46 }]; });
    if (TH !== 4) S(At("friend", TH === 2 ? "血液型" : TH === 3 ? "干支" : "誕生日") - 0.1, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, "cheer"));
  } else if (k === "cmt") {
    S(s - 0.1, 40, boardCU(6.8, 6.0), (lt, d, t) => crowd(t, "phone"));
  } else if (k === "cta") {
    S(s - 0.1, 40, boardCU(7.4, 6.4), (lt, d, t) => crowd(t, "cheer"));
    S(s + 1.3, 48, C([-8.4, 6.0, 12.0], [-6.6, 6.2, -4], [-6.6, 7.6, 17], [-4.6, 8.0, -5]), (lt, d, t) => { hostPose(t, "happy", true, "wave", lt); crowd(t, "cheer"); REF.confettiOn = true; REF.confT = lt; });
  }
}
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
hookEl.innerHTML = { 1: "誕生日バレたら<br><b>即アウト😱</b>", 2: "血液型バレたら<br><b>即アウト😱</b>", 3: "干支バレたら<br><b>即アウト🐉</b>", 4: "誕生日でわかる！<br><b>あなたのお寿司🍣</b>" }[TH];
ctaEl.innerHTML = `<div class="c1">🔔 チャンネル登録してね！</div><div class="c2">${{ 1: "コメントに誕生日を書いて👇", 2: "血液型と誕生日をコメント👇", 3: "干支と誕生日をコメント👇", 4: "あなたのお寿司をコメント👇" }[TH]}</div>`;

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.confettiOn = TH === 1; REF.confT = t; // theme 1: gentle sakura petals all the time
  hostPose(t, "open", false);
  const res = sh.fn(lt, d, t) || [];
  drawBoard(t);
  REF.bulbs.forEach((m, k) => { m.emissiveIntensity = (Math.floor(t * 6 + k) % 3 === 0) ? 2.4 : 0.9; });
  if (REF.plates) REF.plates.forEach((p, k) => { p.position.x = -8 + (((k * 1.7 + t * 0.9) % 17) + 17) % 17; });
  for (const m of REF.confetti) {
    if (!REF.confettiOn) { m.visible = false; continue; }
    const u = m.userData, f = TH === 1 && sh.t < Ls("cta") ? (t * 0.35 + u.ph * 3) % 9 : REF.confT;
    m.visible = true; m.position.set(u.x + Math.sin(f * 2 + u.ph) * 0.6, u.y0 - f * u.sp * (TH === 1 && sh.t < Ls("cta") ? 1.2 : 3.2), u.z); m.rotation.set(f * 3 + u.rot, f * 2 + u.ph, u.rot);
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

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  const ALL = LINES.map((l) => l.t).join("") + Object.values(LOOK.board).join("") + "0123456789％%月日型年？！・＝〜：登録済み✓チャンネルありがとう次も挑戦してね伝説ライフ秒誕生月偶数冬生まれ共有友達に送ってラーメンおごりコメントお寿司なし何のマグロだった3年A組干支祝寿すし多すぎえーうそずるいなんでマジかやだLINEだった…";
  for (const wt of [800, 900]) await document.fonts.load(`${wt} 40px "MR"`, ALL);
  await document.fonts.load(`900 40px Montserrat`);
  await buildSet();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
