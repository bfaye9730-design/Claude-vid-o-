// EPISODE "DÉFI PRÉNOM" (FR) — guess the first letter of your name; neon night studio, R6 host + 15 audience kids, animated LED board.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout, rng } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex, planks, paint, setMode, resolveLimbs } from "./world.js";

const { W, cue, DUR } = window.EP;
const c = cue;
// start time of the word just before a cue word (FR dates: "le 6 MAI" -> the board flips on "6")
const cp = (w, n = 1) => { const s = c(w, n); const i = W.findIndex((x) => x.s === s); return W[i - 1].s; };
// start time of the word just after a cue word ("lettre R" -> the "R")
const cn = (w, n = 1) => { const s = c(w, n); const i = W.findIndex((x) => x.s === s); return W[i + 1].s; };
// words that keep a capital letter in the captions
const KEEP_CASE = new Set(["notes", "partager", "r", "i", "k", "d", "g", "h", "b", "o", "y"]);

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
scene.background = new THREE.Color("#0d1240");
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

const hemi = new THREE.HemisphereLight("#fff4fb", "#2a3a8a", 1.5); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff2e0", 2.1); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 });
key.position.set(8, 30, 26); key.target.position.set(0, 2, -4);
scene.add(key); scene.add(key.target);
const spotA = new THREE.PointLight("#ff5fc8", 160, 40, 1.6); spotA.position.set(-12, 14, 4); scene.add(spotA);
const spotB = new THREE.PointLight("#5fd8ff", 160, 40, 1.6); spotB.position.set(12, 14, 4); scene.add(spotB);
const boardLight = new THREE.PointLight("#ffd27a", 60, 22, 1.5); boardLight.position.set(0, 12, -7); scene.add(boardLight);

const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const FONT = "Montserrat, sans-serif";

// ---------------- characters ----------------
// Host: ginger slick hair, glasses, teal jacket with an "ABC" badge, dark jeans, yellow sneakers.
const host = makeChar({ skin: "#f0c49c", hair: "slick", hairColor: "#c8502a", glasses: true, shirtColor: "#22b8a8", sleeves: "long", pants: "#2c2c35", shoes: "#ffd84d", seed: 27,
  shirt: (g, w, h) => {
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(70, 170, w - 140, 60); // hoodie pocket
    g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 30, 10); g.lineTo(w / 2 - 34, 70); g.moveTo(w / 2 + 30, 10); g.lineTo(w / 2 + 34, 70); g.stroke(); // strings
    g.fillStyle = "#fff"; rr(g, w / 2 - 70, 96, 140, 64, 14); g.fill(); g.fillStyle = "#e8463c"; g.font = `900 44px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ABC", w / 2, 130);
  } });
// microphone in the host's right hand (arms[0])
{
  const mic = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 1.0, 20), sm("#222", { metalness: 0.4, roughness: 0.35 })); handle.position.y = 0.2; mic.add(handle);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 20), sm("#ff4f7a")); ring.position.y = 0.72; mic.add(ring);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), sm("#9a9aa6", { metalness: 0.7, roughness: 0.3 })); ball.position.y = 0.95; mic.add(ball);
  mic.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  mic.position.set(0, -1.75, 0.5); mic.rotation.x = Math.PI / 2 - 0.25;
  host.arms[0].add(mic); host.extras.mic = mic;
}
const KIDS = [];
const HAIRS = ["spiky", "pigtails", "short", "curly", "long", "bun", "slick"];
const SKINS = ["#f2c8a0", "#e0ac7e", "#8a5a3c", "#f6d2b4", "#c68a5e", "#6b4128", "#f0bf98"];
const HAIRC = ["#1d1d22", "#f2bd4b", "#5b3421", "#c8502a", "#111111", "#7a4b2a", "#e9e2d0", "#2b1a10"];
const SHIRTS = ["#2f6fe0", "#ff8fbf", "#46b45a", "#f3c623", "#8e63d6", "#ff7a3d", "#2aa6a0", "#e8463c", "#ffffff", "#5bc0ff", "#b7e36a", "#ff5fa8", "#ffd84d", "#6f7cff", "#3fcf9a"];
const PANTS = ["#333a48", "#6fa8e8", "#2c2c35", "#3a5a9a", "#4a3f35", "#2b3a4a", "#5a4a8a"];
const stripes = (col) => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 5; i++) g.fillRect(0, 30 + i * 46, w, 16); };
const logo = (txt) => (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.9)"; g.font = `800 52px ${FONT}`; g.textAlign = "center"; g.fillText(txt, w / 2, 140); };
for (let i = 0; i < 15; i++) {
  const hair = HAIRS[(i * 3) % HAIRS.length];
  const girl = hair === "pigtails" || hair === "long" || hair === "bun";
  const kid = makeChar({ skin: SKINS[(i * 5) % SKINS.length], hair, hairColor: HAIRC[(i * 7) % HAIRC.length], bow: ["#ff4f9a", "#5bc0ff", "#ffd84d"][i % 3], lashes: girl,
    shirtColor: SHIRTS[i], sleeves: i % 2 ? "short" : "long", pants: PANTS[(i * 3) % PANTS.length], shoes: ["#fff", "#222", "#e8463c"][i % 3], seed: 30 + i,
    shirt: i % 3 === 0 ? stripes("rgba(255,255,255,0.35)") : i % 3 === 1 ? logo(["GG", "WIN", "LOL", "YAY", "HI"][i % 5]) : null });
  // party hat on some kids
  if (i % 2 === 0) {
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 28, 1, true), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5,
      map: cvTex(256, 256, (g, w, h) => { g.fillStyle = ["#ff4f9a", "#5bc0ff", "#ffd84d", "#46b45a"][i % 4]; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let k = 0; k < 6; k++) { g.save(); g.translate(k * 50, 0); g.rotate(0.5); g.fillRect(0, -40, 18, 400); g.restore(); } }) }));
    hat.position.set(0.12, 1.72, 0); hat.rotation.z = -0.2; hat.castShadow = true; kid.head.add(hat);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), sm("#ffffff")); pom.position.set(0.22, 2.2, 0); kid.head.add(pom);
  }
  // red X badge (eliminated)
  const badge = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, depthWrite: false, transparent: true, map: cvTex(128, 128, (g, w, h) => { g.fillStyle = "#e52b2b"; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 10; g.stroke(); g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(40, 40); g.lineTo(88, 88); g.moveTo(88, 40); g.lineTo(40, 88); g.stroke(); }) }));
  badge.visible = false; kid.extras.badge = badge;
  KIDS.push(kid);
}
const CH = [host, ...KIDS];
for (const ch of CH) scene.add(ch.root);

// ---------------- stage set ----------------
const STAGE = new THREE.Group(); scene.add(STAGE);
const SOLIDS = [];
const REF = {};
async function buildSet() {
  const S = STAGE;
  // floor: glossy stage
  const floorT = planks("#1d2f7a", "#16245f", [6, 6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.35, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 5; floor.receiveShadow = true; S.add(floor);
  // front stage circle
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.3, 48), sm("#18c6e6", { roughness: 0.35 })); disc.position.set(-7, 0.15, 2); disc.receiveShadow = true; S.add(disc);
  const discTop = new THREE.Mesh(new THREE.CircleGeometry(3.7, 48), new THREE.MeshStandardMaterial({ roughness: 0.4, map: cvTex(512, 512, (g, w, h) => { g.fillStyle = "#ffd84d"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffb703"; for (let k = 0; k < 16; k++) { g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 260, (k / 16) * Math.PI * 2, ((k + 0.5) / 16) * Math.PI * 2); g.fill(); } }) }));
  discTop.rotation.x = -Math.PI / 2; discTop.position.set(-7, 0.31, 2); S.add(discTop);
  // walls: back (z=-12), sides (x=±22), front (z=26), ceiling
  const wallT = paint("#2140b8", [10, 5], "stars");
  const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.8 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), wallM); back.position.set(0, 15, -12); back.receiveShadow = true; S.add(back);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), wallM); side.position.set(s * 22, 15, 8); side.rotation.y = -s * Math.PI / 2; S.add(side); }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), wallM); front.position.set(0, 15, 28); front.rotation.y = Math.PI; S.add(front);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 40), sm("#0d1240", { roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 30, 8); S.add(ceil);
  // wall skirting (light strip)
  const strip = new THREE.Mesh(new THREE.BoxGeometry(44, 0.5, 0.3), sm("#ff8fd8", { emissive: "#ff4fc0", emissiveIntensity: 0.8 })); strip.position.set(0, 0.25, -11.85); S.add(strip);
  // vertical light columns on back wall
  for (const x of [-17, -11.5, 11.5, 17]) {
    const col = rbm(1.2, 22, 0.6, sm("#141f66", { roughness: 0.5 }), 0.2); col.position.set(x, 11, -11.6); S.add(col);
    for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), sm("#fff", { emissive: k % 2 ? "#5fd8ff" : "#ff5fc8", emissiveIntensity: 1.6 })); b.position.set(x, 2 + k * 2.3, -11.25); S.add(b); }
  }
  // bleachers: 3 tiers
  const tierM = [sm("#ff5fa8", { roughness: 0.45 }), sm("#5bc0ff", { roughness: 0.45 }), sm("#ffd84d", { roughness: 0.45 })];
  REF.tiers = [{ y: 0.6, z: -4.2 }, { y: 1.9, z: -6.6 }, { y: 3.2, z: -9.0 }];
  REF.tiers.forEach((t, k) => {
    const b = rbm(15, t.y, 2.4, tierM[k], 0.12); b.position.set(0, t.y / 2, t.z); S.add(b);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(15.05, 0.12, 0.12), sm("#fff", { emissive: "#ffffff", emissiveIntensity: 0.5 })); edge.position.set(0, t.y + 0.02, t.z + 1.2); S.add(edge);
  });
  const backTier = rbm(15, 3.2, 1.6, tierM[2], 0.1); backTier.position.set(0, 1.6, -10.8); S.add(backTier);

  // ---- LED board on back wall ----
  const BW = 7.2, BH = 9.6, BY = 12.4, BZ = -11.4;
  REF.board = { w: BW, h: BH, y: BY, z: BZ };
  const frame = rbm(BW + 1.1, BH + 1.1, 0.6, sm("#b8860b", { metalness: 0.6, roughness: 0.3 }), 0.25); frame.position.set(0, BY, BZ - 0.15); S.add(frame);
  const inner = rbm(BW + 0.3, BH + 0.3, 0.62, sm("#5a2a10", { roughness: 0.6 }), 0.1); inner.position.set(0, BY, BZ - 0.1); S.add(inner);
  REF.bulbs = [];
  const per = 2 * (BW + BH);
  for (let k = 0; k < 44; k++) {
    let d = (k / 44) * per, x, y;
    if (d < BW) { x = -BW / 2 + d; y = BH / 2; } else if ((d -= BW) < BH) { x = BW / 2; y = BH / 2 - d; } else if ((d -= BH) < BW) { x = BW / 2 - d; y = -BH / 2; } else { d -= BW; x = -BW / 2; y = -BH / 2 + d; }
    const m = new THREE.MeshStandardMaterial({ color: "#fff6d0", emissive: "#ffd36a", emissiveIntensity: 1.5 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), m); b.position.set(x * 1.07, BY + y * 1.055, BZ + 0.2); S.add(b); REF.bulbs.push(m);
  }
  const bc = document.createElement("canvas"); bc.width = 720; bc.height = 960;
  REF.boardCanvas = bc; REF.boardTex = new THREE.CanvasTexture(bc); REF.boardTex.colorSpace = THREE.SRGBColorSpace; REF.boardTex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: REF.boardTex, toneMapped: false }));
  screen.position.set(0, BY, BZ + 0.22); S.add(screen);

  // ---- neon sign + balloons behind the host ----
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.4), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: cvTex(1024, 352, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.textAlign = "center"; g.font = `900 120px ${FONT}`; g.shadowColor = "#ff4fc0"; g.shadowBlur = 40; g.fillStyle = "#ffd6f4";
    for (let k = 0; k < 3; k++) g.fillText("QUI EST-CE ?", w / 2, 200); }) }));
  neon.position.set(-15.5, 20, -11.9); S.add(neon);
  const neon2 = neon.clone(); neon2.position.set(15.5, 20, -11.9); S.add(neon2);
  const balloon = (x, y, z, col, s = 1) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.75 * s, 24, 18), sm(col, { roughness: 0.25 })); b.scale.y = 1.18; b.position.set(x, y, z); b.castShadow = true; S.add(b);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.12 * s, 0.2 * s, 10), sm(col)); knot.position.set(x, y - 0.92 * s, z); S.add(knot);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, y - 0.9 * s - 1, 4), sm("#eee")); str.position.set(x, (y - 0.9 * s + 1) / 2, z); S.add(str);
  };
  const BC = ["#ff4f9a", "#5bc0ff", "#ffd84d", "#46b45a", "#ff7a3d", "#b07cff"];
  [[-19, 6, -9], [-18, 7.2, -10], [-17.2, 5.6, -8.6], [-20, 7.8, -8], [-16, 6.8, -10.4], [-14, 5.8, -9.5], [-13.2, 7, -10.6],
   [19, 6, -9], [18, 7.2, -10], [17.2, 5.6, -8.6], [20, 7.8, -8], [16, 6.8, -10.4], [14, 5.8, -9.5], [13.2, 7, -10.6],
   [-12.5, 6.2, -6], [-11.6, 7.2, -7]].forEach(([x, y, z], k) => balloon(x, y, z, BC[k % BC.length], 1));
  // present boxes on the stage floor
  const gift = (x, z, s, col, rib) => { const g = rbm(s, s, s, sm(col, { roughness: 0.4 }), 0.06); g.position.set(x, s / 2, z); S.add(g); for (const r of [0, 1]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(r ? s + 0.02 : 0.22, s + 0.02, r ? 0.22 : s + 0.02), sm(rib)); rb.position.copy(g.position); S.add(rb); } };
  gift(-12.5, -1.5, 1.4, "#46b45a", "#ffd84d"); gift(-11.3, -2.6, 1.0, "#ff4f9a", "#fff"); gift(-13.6, -3.4, 1.8, "#5bc0ff", "#ff4f9a");
  gift(11.5, -1.8, 1.5, "#ff7a3d", "#fff"); gift(12.8, -3.0, 1.1, "#b07cff", "#ffd84d");
  // string lights across the top
  for (let k = 0; k < 40; k++) { const x = -20 + k; const y = 23.5 - Math.abs(Math.sin((k / 40) * Math.PI * 3)) * 1.6; const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), sm("#fff", { emissive: BC[k % 6], emissiveIntensity: 1.8 })); b.position.set(x, y, -11.7); S.add(b); }
  // confetti pieces (final shot), deterministic
  REF.confetti = [];
  const r = rng(77);
  for (let k = 0; k < 160; k++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.12), new THREE.MeshStandardMaterial({ color: BC[k % 6], side: THREE.DoubleSide, roughness: 0.5 }));
    m.userData = { x: -14 + r() * 22, z: -9 + r() * 14, y0: 18 + r() * 8, sp: 2.2 + r() * 1.8, ph: r() * 6, rot: r() * 6 };
    m.visible = false; S.add(m); REF.confetti.push(m);
  }
  STAGE.updateMatrixWorld(true);
}

// ---------------- board drawing (pure function of time) ----------------
const HEAD = "1RE LETTRE";
const DATES = [[3, 1], [4, 1], [5, 1], [6, 1], [7, 0], [8, 1], [9, 1], [10, 1], [11, 1]].map(([n, o]) => ({ d: W.find((x) => x.s === cn("lettre", n)).w.replace(/[^A-Za-z]/g, "").toUpperCase(), t: c("lettre", n) - 0.12, stamp: o ? cn("lettre", n) + 0.45 : null }));
const LT = (n) => cn("lettre", n); // time of the n-th "lettre X" letter
// elimination events: [time, kid indices]
const ELIM = [
  [LT(3) + 0.5, [10]], [LT(4) + 0.45, [4]], [LT(5) + 0.45, [12]],
  [c("elimine", 2) + 0.2, [8]],
  [LT(6) + 0.45, [1]], [LT(8) + 0.45, [14]],
  [c("elimine", 3) + 0.15, [7]],
  [LT(9) + 0.45, [3]], [LT(10) + 0.45, [11]], [LT(11) + 0.45, [5]],
  [c("elimine", 4) + 0.15, [2, 13]],
];
const OUT_AT = new Array(15).fill(Infinity);
for (const [t, ids] of ELIM) for (const i of ids) OUT_AT[i] = t;
const alive = (t) => OUT_AT.filter((x) => x > t).length;

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function heartPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35); g.closePath(); }
function hand(g, x, y, s, press) {
  // simple white pointing hand (finger tip at x,y)
  g.save(); g.translate(x, y); g.scale(s, s);
  if (press > 0) { g.strokeStyle = `rgba(255,255,255,${0.9 * press})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 26 + 22 * press, 0, 7); g.stroke(); }
  g.fillStyle = "#fff"; g.strokeStyle = "#222"; g.lineWidth = 4;
  rr(g, -11, -4, 22, 60, 11); g.fill(); g.stroke();
  rr(g, -20, 40, 66, 70, 22); g.fill(); g.stroke();
  for (const dx of [11, 26, 40]) { rr(g, dx - 2, 30, 16, 34, 8); g.fill(); g.stroke(); }
  g.restore();
}
function emojiFace(g, x, y, r, kind) {
  if (kind === "heart") { g.fillStyle = "#ff3b5c"; heartPath(g, x, y + r * 0.1, r * 1.3); g.fill(); return; }
  g.fillStyle = "#ffcc33"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "#c88a00"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#3a2410"; g.strokeStyle = "#3a2410"; g.lineWidth = r * 0.12; g.lineCap = "round";
  if (kind === "laugh") { for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.38, y - r * 0.15, r * 0.18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.beginPath(); g.arc(x, y + r * 0.1, r * 0.5, 0, Math.PI); g.fill(); g.fillStyle = "#5bc0ff"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.75, y + r * 0.05, r * 0.13, r * 0.22, 0, 0, 7); g.fill(); } }
  else if (kind === "wow") { for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.35, y - r * 0.2, r * 0.13, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x, y + r * 0.4, r * 0.2, r * 0.27, 0, 0, 7); g.fill(); }
  else if (kind === "sad") { for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.35, y - r * 0.15, r * 0.12, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y + r * 0.6, r * 0.35, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.fillStyle = "#5bc0ff"; g.beginPath(); g.ellipse(x + r * 0.42, y + r * 0.2, r * 0.1, r * 0.18, 0, 0, 7); g.fill(); }
  else if (kind === "angry") { g.fillStyle = "#ff6a3d"; g.beginPath(); g.arc(x, y, r * 0.98, 0, 7); g.fill(); g.fillStyle = "#3a2410"; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.35, y - r * 0.05, r * 0.12, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + s * r * 0.6, y - r * 0.45); g.lineTo(x + s * r * 0.15, y - r * 0.25); g.stroke(); } g.beginPath(); g.arc(x, y + r * 0.6, r * 0.3, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else { for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.35, y - r * 0.15, r * 0.12, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y + r * 0.05, r * 0.45, 0.2, Math.PI - 0.2); g.stroke(); }
}
function bigText(g, txt, x, y, size, col = "#fff", stroke = "#5a2a10") {
  g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.16; g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y);
}
function drawCalendar(g, cx, cy, t, date, prev) {
  const W2 = 400, H2 = 420;
  const k = date ? t - date.t : 1;
  // previous page flies off
  if (prev && k < 0.35) { const u = k / 0.35; g.save(); g.translate(cx - 120 * u, cy - 260 * u); g.rotate(-0.6 * u); g.globalAlpha = 1 - u; pageCal(g, -W2 / 2, -H2 / 2, W2, H2, prev, true); g.restore(); }
  const pop = date ? 0.8 + 0.2 * eout(clamp(k / 0.18, 0, 1)) + 0.06 * Math.sin(clamp(k / 0.3, 0, 1) * Math.PI) : 1;
  g.save(); g.translate(cx, cy); g.scale(pop, pop); pageCal(g, -W2 / 2, -H2 / 2, W2, H2, date, false); g.restore();
  // OUT stamp when someone is eliminated by this date
  if (date && date.stamp) {
    const ks = t - date.stamp;
    if (ks > 0) { const s = 1.6 - 0.6 * eout(clamp(ks / 0.15, 0, 1)); g.save(); g.translate(cx + 10, cy + 40); g.rotate(-0.2); g.scale(s, s); g.globalAlpha = clamp(ks / 0.1, 0, 1);
      g.strokeStyle = "#e52b2b"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(-150, -150); g.lineTo(150, 150); g.moveTo(150, -150); g.lineTo(-150, 150); g.stroke(); g.restore(); }
  }
}
function pageCal(g, x, y, w, h, date, crossed) {
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, x + 10, y + 14, w, h, 34); g.fill();
  g.fillStyle = "#fff"; rr(g, x, y, w, h, 34); g.fill();
  g.save(); rr(g, x, y, w, h, 34); g.clip(); g.fillStyle = "#e8463c"; g.fillRect(x, y, w, 120); g.restore();
  for (const s of [-1, 1]) { g.fillStyle = "#555"; rr(g, x + w / 2 + s * 100 - 12, y - 26, 24, 60, 12); g.fill(); }
  g.textAlign = "center"; g.textBaseline = "middle";
  if (!date) { g.fillStyle = "#fff"; g.font = `800 48px ${FONT}`; g.fillText("TA LETTRE", x + w / 2, y + 66); g.fillStyle = "#c9c9c9"; g.font = `900 230px ${FONT}`; g.fillText("?", x + w / 2, y + 275); return; }
  const M = HEAD; g.fillStyle = "#fff"; g.font = `800 44px ${FONT}`; g.fillText(M, x + w / 2, y + 66);
  g.fillStyle = "#2b2b2b"; g.font = `900 220px ${FONT}`; g.fillText(String(date.d), x + w / 2, y + 278);
}
function drawPlayers(g, t) {
  // row of 15 player heads + count
  const n = alive(t);
  g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, 40, 128, 640, 70, 35); g.fill();
  for (let i = 0; i < 15; i++) {
    const x = 78 + i * 37, y = 163, out = OUT_AT[i] <= t;
    g.fillStyle = out ? "#7a7a7a" : SKINS[(i * 5) % SKINS.length]; rr(g, x - 14, y - 16, 28, 32, 8); g.fill();
    g.fillStyle = "#111"; g.beginPath(); g.arc(x - 5, y - 3, 3, 0, 7); g.arc(x + 5, y - 3, 3, 0, 7); g.fill();
    if (out) { g.strokeStyle = "#e52b2b"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 13, y - 15); g.lineTo(x + 13, y + 15); g.moveTo(x + 13, y - 15); g.lineTo(x - 13, y + 15); g.stroke(); }
  }
  g.fillStyle = "#222"; rr(g, 618, 138, 54, 50, 14); g.fill(); g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 645, 164);
}
function drawPhone(g, t, mode) {
  // phone frame
  const px = 200, py = 220, pw = 320, ph = 570;
  g.fillStyle = "#111"; rr(g, px - 16, py - 16, pw + 32, ph + 32, 52); g.fill();
  g.save(); rr(g, px, py, pw, ph, 38); g.clip();
  const sky = g.createLinearGradient(0, py, 0, py + ph); sky.addColorStop(0, "#ffd9a0"); sky.addColorStop(0.55, "#ff9a6a"); sky.addColorStop(0.56, "#7a3f2a"); sky.addColorStop(1, "#4a2418"); g.fillStyle = sky; g.fillRect(px, py, pw, ph);
  g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(px + pw / 2, py + 240, 62, 0, 7); g.fill();
  g.fillStyle = "#3a1d12"; rr(g, px + pw / 2 - 14, py + 290, 28, 62, 6); g.fill(); g.beginPath(); g.arc(px + pw / 2, py + 280, 15, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,0.85)"; rr(g, px + 24, py + ph - 70, 170, 14, 7); g.fill(); rr(g, px + 24, py + ph - 46, 120, 12, 6); g.fill();
  // side action buttons
  const bx = px + pw - 40;
  const icons = [["heart", py + 300], ["comment", py + 370], ["save", py + 440], ["share", py + 510]];
  for (const [k, y] of icons) {
    g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineWidth = 5;
    if (k === "heart") { heartPath(g, bx, y, 30); g.fill(); }
    if (k === "comment") { g.beginPath(); g.ellipse(bx, y - 4, 22, 18, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(bx - 10, y + 10); g.lineTo(bx - 16, y + 22); g.lineTo(bx + 2, y + 12); g.fill(); g.fillStyle = "#555"; for (const d of [-9, 0, 9]) { g.beginPath(); g.arc(bx + d, y - 4, 3, 0, 7); g.fill(); } }
    if (k === "save") { g.beginPath(); g.moveTo(bx - 14, y - 20); g.lineTo(bx + 14, y - 20); g.lineTo(bx + 14, y + 20); g.lineTo(bx, y + 9); g.lineTo(bx - 14, y + 20); g.closePath(); g.fill(); }
    if (k === "share") { g.beginPath(); g.moveTo(bx - 20, y + 16); g.quadraticCurveTo(bx - 14, y - 8, bx + 4, y - 8); g.lineTo(bx + 4, y - 20); g.lineTo(bx + 24, y); g.lineTo(bx + 4, y + 18); g.lineTo(bx + 4, y + 6); g.quadraticCurveTo(bx - 10, y + 4, bx - 20, y + 16); g.fill(); }
  }
  let finger = null;
  if (mode.k === "comment") {
    const lt = t - mode.t0;
    const move = eio(clamp(lt / 0.7, 0, 1));
    finger = { x: lerp(px + pw / 2, bx, move), y: lerp(py + ph + 60, py + 372, move), press: lt > 0.8 ? clamp((lt - 0.8) / 0.8, 0, 1) : 0 };
    const showRow = t >= c("choisis") - 0.1;
    if (showRow) {
      const u = eout(clamp((t - (c("choisis") - 0.1)) / 0.25, 0, 1));
      g.fillStyle = "rgba(255,255,255,0.96)"; rr(g, px + 16, py + 260 - 30 * u, pw - 32, 86, 43); g.globalAlpha = u; g.fill();
      const kinds = ["heart", "laugh", "wow", "sad", "angry", "smile"];
      const pick = t >= c("celuila") - 0.1;
      kinds.forEach((kd, i) => {
        const ex = px + 50 + i * 48, ey = py + 303 - 30 * u;
        const big = pick && i === 1 ? 1.35 + 0.08 * Math.sin((t - c("celuila")) * 12) : 1;
        emojiFace(g, ex, ey, 19 * big, kd);
      });
      g.globalAlpha = 1;
      if (pick) { finger = { x: px + 50 + 48, y: py + 318 - 30 * u, press: clamp((t - c("celuila")) / 0.4, 0, 1) }; g.strokeStyle = "#e52b2b"; g.lineWidth = 6; g.beginPath(); g.arc(px + 98, py + 273, 34, 0, 7); g.stroke(); }
    }
  }
  if (mode.k === "share") {
    const lt = t - mode.t0;
    const tScroll = c("fais") - 0.1, tMore = c("plus", 1) - 0.25, tGrid = c("si", 3) - 0.1;
    if (t < tScroll) {
      const move = eio(clamp(lt / 0.6, 0, 1));
      finger = { x: lerp(px + pw / 2, bx + 2, move), y: lerp(py + ph + 60, py + 512, move), press: clamp((lt - 0.7) / 0.4, 0, 1) };
    } else if (t < tGrid) {
      // share sheet with a scrolling row of apps
      const u = eout(clamp((t - tScroll) / 0.25, 0, 1));
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(px, py, pw, ph);
      const sy = py + ph - 250 * u;
      g.fillStyle = "#fafafa"; rr(g, px, sy, pw, 300, 30); g.fill();
      g.fillStyle = "#333"; g.font = `800 22px ${FONT}`; g.textAlign = "center"; g.fillText("Partager", px + pw / 2, sy + 34);
      const scroll = eio(clamp((t - tScroll - 0.3) / 0.9, 0, 1)) * 230;
      const apps = ["#25d366", "#ff4f7a", "#5b7cff", "#1da1f2", "#ffb703", "#8e63d6", "#ff7a3d", "#9a9aa2"];
      apps.forEach((col, i) => { const ax = px + 50 + i * 72 - scroll; if (ax < px - 40 || ax > px + pw + 40) return; g.fillStyle = col; g.beginPath(); g.arc(ax, sy + 100, 27, 0, 7); g.fill(); if (i === 7) { g.fillStyle = "#fff"; for (const d of [-10, 0, 10]) { g.beginPath(); g.arc(ax + d, sy + 100, 4, 0, 7); g.fill(); } g.fillStyle = "#333"; g.font = `700 16px ${FONT}`; g.fillText("Plus", ax, sy + 150); } });
      const moreX = px + 50 + 7 * 72 - 230;
      finger = { x: t < tMore ? lerp(px + pw - 40, px + 60, eio(clamp((t - tScroll - 0.3) / 0.9, 0, 1))) : moreX, y: sy + 108, press: t > tMore ? clamp((t - tMore) / 0.35, 0, 1) : 0 };
      if (t > tMore + 0.4) { const v = eout(clamp((t - tMore - 0.4) / 0.25, 0, 1)); g.fillStyle = `rgba(250,250,250,${v})`; rr(g, px + 20, py + 120, pw - 40, 420 * v, 26); g.fill(); }
    } else {
      // app grid — the 3rd app highlighted
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(px, py, pw, ph);
      g.fillStyle = "#fafafa"; rr(g, px + 20, py + 120, pw - 40, 420, 26); g.fill();
      const cols = ["#25d366", "#ff4f7a", "#fffc00", "#5b7cff", "#1da1f2", "#8e63d6", "#ff7a3d", "#3fcf9a", "#9a9aa2"];
      cols.forEach((col, i) => {
        const gx = px + 72 + (i % 3) * 98, gy = py + 190 + Math.floor(i / 3) * 120;
        const hl = i === 2; const s = hl ? 1 + 0.1 * Math.sin((t - tGrid) * 10) : 1;
        g.fillStyle = col; rr(g, gx - 34 * s, gy - 34 * s, 68 * s, 68 * s, 18 * s); g.fill();
        if (hl) { g.strokeStyle = "#e52b2b"; g.lineWidth = 6; rr(g, gx - 44, gy - 44, 88, 88, 24); g.stroke(); }
        if (i < 3) { g.fillStyle = "#222"; g.beginPath(); g.arc(gx - 30, gy - 44, 14, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `900 18px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), gx - 30, gy - 43); }
      });
      finger = { x: px + 72 + 2 * 98 + 6, y: py + 205, press: clamp((t - tGrid - 0.4) / 0.4, 0, 1) };
    }
  }
  g.restore();
  if (finger) hand(g, finger.x, finger.y, 1, finger.press);
}
function drawBoard(t) {
  const g = REF.boardCanvas.getContext("2d"), w = 720, h = 960;
  const bg = g.createRadialGradient(w / 2, h * 0.45, 60, w / 2, h * 0.5, 620); bg.addColorStop(0, "#2f5be0"); bg.addColorStop(1, "#0e1a6a"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  // light rays
  g.save(); g.translate(w / 2, h * 0.52); g.rotate(t * 0.15); g.fillStyle = "rgba(255,220,150,0.08)"; for (let k = 0; k < 12; k++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -700); g.lineTo(60, -700); g.fill(); } g.restore();
  // title banner
  g.fillStyle = "#e8463c"; rr(g, 120, 34, 480, 72, 20); g.fill(); g.strokeStyle = "#ffd84d"; g.lineWidth = 5; g.stroke();
  g.fillStyle = "#fff"; g.font = `900 38px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DÉFI PRÉNOM", w / 2, 71);
  drawPlayers(g, t);
  const cx = w / 2, cy = 530;
  // which panel?
  const tStop = c("et", 1) - 0.1, tCount = c("un", 1) - 0.12, tCountEnd = c("merci", 1) + 0.3;
  const tComment = c("reste") - 0.12, tCommentEnd = c("lettre", 9) - 0.12;
  const tShare = c("appuie", 1) - 0.12, tTrophy = c("toujours") - 0.12, tPart2 = c("partie") - 0.12;
  if (t >= tPart2) {
    const u = eout(clamp((t - tPart2) / 0.35, 0, 1)); g.save(); g.translate(cx, cy - 40); g.scale(u, u);
    bigText(g, "PARTIE", 0, -150, 96, "#ffd84d", "#0e1a6a"); bigText(g, "2", 0, 30, 260, "#fff", "#0e1a6a"); bigText(g, "BIENTÔT", 0, 200, 64, "#ffd84d", "#0e1a6a"); g.restore();
  } else if (t >= tTrophy) {
    const u = eout(clamp((t - tTrophy) / 0.4, 0, 1));
    g.save(); g.translate(cx, cy - 50); g.scale(0.9 * u, 0.9 * u);
    g.fillStyle = "rgba(255,240,180,0.25)"; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill();
    const gold = g.createLinearGradient(-120, -150, 120, 150); gold.addColorStop(0, "#fff2a0"); gold.addColorStop(0.5, "#ffc42e"); gold.addColorStop(1, "#c98a00");
    g.fillStyle = gold; g.beginPath(); g.moveTo(-120, -150); g.lineTo(120, -150); g.quadraticCurveTo(120, 40, 0, 60); g.quadraticCurveTo(-120, 40, -120, -150); g.fill();
    g.lineWidth = 22; g.strokeStyle = "#ffc42e"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 120, -80, 50, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, s < 0); g.stroke(); }
    g.fillStyle = gold; g.fillRect(-26, 55, 52, 70); rr(g, -100, 120, 200, 46, 10); g.fill();
    bigText(g, String(alive(t)), 0, -60, 120, "#fff", "#a86b00");
    g.restore();
    bigText(g, "GAGNÉ !", cx, 750, 80, "#fff", "#0e1a6a");
  } else if (t >= tShare) {
    drawPhone(g, t, { k: "share", t0: tShare });
  } else if (t >= tComment && t < tCommentEnd) {
    drawPhone(g, t, { k: "comment", t0: tComment });
  } else if (t >= tCount && t < tCountEnd) {
    const marks = [c("un", 1), c("deux"), c("trois", 2)];
    let n = 0; for (const m of marks) if (t >= m - 0.08) n++;
    n = Math.max(n, 1);
    const k = t - (marks[n - 1] - 0.08), prog = clamp((t - tCount) / (marks[2] + 0.6 - tCount), 0, 1);
    g.lineWidth = 34; g.strokeStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.arc(cx, cy - 40, 180, 0, 7); g.stroke();
    g.strokeStyle = "#ffd84d"; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy - 40, 180, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); g.stroke();
    const s = 1.3 - 0.3 * eout(clamp(k / 0.2, 0, 1));
    g.save(); g.translate(cx, cy - 40); g.scale(s, s); bigText(g, String(n), 0, 0, 210, "#fff", "#0e1a6a"); g.restore();
    bigText(g, "ABONNE-TOI !", cx, 750, 66, "#fff", "#0e1a6a");
  } else if (t >= tStop && t < tCount) {
    // stopwatch
    const u = eout(clamp((t - tStop) / 0.3, 0, 1));
    g.save(); g.translate(cx, cy - 40); g.scale(0.9 * u, 0.9 * u);
    g.fillStyle = "#ddd"; rr(g, -30, -260, 60, 50, 10); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -20, 200, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = "#bbb"; g.stroke();
    g.fillStyle = "#333"; for (let k = 0; k < 12; k++) { g.save(); g.translate(0, -20); g.rotate((k / 12) * Math.PI * 2); g.fillRect(-4, -180, 8, 26); g.restore(); }
    const a = (t - tStop) * 2.5; g.strokeStyle = "#e8463c"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -20); g.lineTo(Math.sin(a) * 150, -20 - Math.cos(a) * 150); g.stroke();
    g.restore();
    bigText(g, "3 SECONDES", cx, 750, 72, "#fff", "#0e1a6a");
  } else {
    let cur = null, prev = null;
    for (const d of DATES) { if (t >= d.t) { prev = cur; cur = d; } }
    drawCalendar(g, cx, cy - 10, t, cur, prev);
  }
  REF.boardTex.needsUpdate = true;
}

// ---------------- helpers for shots ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }

// Host stands on the pink disc at front-left, facing the camera side.
const HOST = { x: -7, y: 0.3, z: 2, ry: 0.28 };
// microphone pose: right arm (arms[0]) raised to the mouth
function hostPose(t, mood = "happy", talking = true, gesture = null, gt = 0) {
  put(host, HOST.x, HOST.y, HOST.z, HOST.ry);
  idle(host, t, 1.2);
  host.arms[0].rotation.set(-1.75, 0, 0.36);
  host.extras.mic.visible = true;
  { const m = host.extras.mic; m.position.set(0, -1.85, 0); m.quaternion.setFromEuler(new THREE.Euler(-0.45, 0, 0)).premultiply(host.arms[0].quaternion.clone().invert()); m.translateY(-0.15); }
  if (gesture === "point") { host.arms[1].rotation.set(-1.4 + Math.sin(gt * 3) * 0.05, 0, 0.32); }
  else if (gesture === "wave") { host.arms[1].rotation.set(-2.7, 0, 0.35 + Math.sin(gt * 9) * 0.3); }
  else if (gesture === "up") { host.arms[1].rotation.set(-2.9, 0, 0.2); }
  else if (gesture === "open") { host.arms[1].rotation.set(-0.9, 0, 0.75); }
  else host.arms[1].rotation.set(-0.15 + Math.sin(t * 2) * 0.05, 0, 0.1);
  const faces = { happy: { eyes: "happy", mouth: "grin" }, open: { eyes: "open", mouth: "smile" }, squint: { eyes: "squint", mouth: "smirk", brows: "angry" }, smirk: { eyes: "open", mouth: "smirk", brows: "up" }, wide: { eyes: "wide", mouth: "grin", brows: "up" }, sparkle: { eyes: "sparkle", mouth: "grin" } };
  const f = faces[mood] || faces.happy;
  if (talking) talk(host, t, f, mood === "squint" ? "talk" : "grin"); else host.face(f);
}
// audience: 3 tiers x 5 kids, facing the camera; eliminated kids get a red X then drop through a trapdoor
const KPOS = [];
for (let k = 0; k < 15; k++) { const row = Math.floor(k / 5), col = k % 5; const tr = [{ y: 0.6, z: -4.2 }, { y: 1.9, z: -6.6 }, { y: 3.2, z: -9.0 }][row]; KPOS.push({ x: -5.6 + col * 2.8 + (row === 1 ? 1.0 : row === 2 ? -0.6 : 0), y: tr.y, z: tr.z }); }
function crowd(t, mood = "idle", focus = null) {
  KIDS.forEach((kid, i) => {
    const p = KPOS[i], out = OUT_AT[i], k = t - out;
    if (k > 1.05) { kid.root.visible = false; return; }
    put(kid, p.x, p.y, p.z, Math.sin(i * 1.7) * 0.15, 0.72);
    idle(kid, t + i * 0.37, 1.4);
    const ph = t * 6 + i;
    if (k >= 0) {
      kid.extras.badge.visible = true;
      kid.face({ eyes: k > 0.15 ? "sad" : "wide", mouth: k > 0.15 ? "frown" : "o", brows: "sad", tears: clamp(k * 1.2, 0, 0.6) });
      kid.arms[0].rotation.set(-2.6, 0, -0.4); kid.arms[1].rotation.set(-2.6, 0, 0.4);
      if (k > 0.7) { const d = eio(clamp((k - 0.7) / 0.35, 0, 1)); kid.root.position.y = p.y - d * 6; }
      return;
    }
    if (mood === "cheer") { kid.face({ eyes: i % 2 ? "happy" : "sparkle", mouth: "laugh" }); kid.arms[0].rotation.set(-2.8 + Math.sin(ph) * 0.25, 0, -0.3); kid.arms[1].rotation.set(-2.8 + Math.cos(ph) * 0.25, 0, 0.3); kid.root.position.y += Math.abs(Math.sin(ph * 0.8)) * 0.25; }
    else if (mood === "nervous") { kid.face({ eyes: "wide", mouth: i % 2 ? "wobble" : "flat", brows: "sad", look: [Math.sin(i) * 0.5, -0.6] }); kid.arms[0].rotation.set(-0.45, 0, 0.18); kid.arms[1].rotation.set(-0.45, 0, -0.18); }
    else if (mood === "relief") { kid.face({ eyes: "happy", mouth: "smile", blush: true }); }
    else if (mood === "phone") { kid.face({ eyes: "open", mouth: "o", look: [0, -0.8] }); kid.arms[0].rotation.set(-0.7, 0, 0.12); kid.arms[1].rotation.set(-0.3, 0, -0.1); }
    else kid.face({ eyes: i % 3 ? "open" : "happy", mouth: i % 4 ? "smile" : "grin", look: [Math.sin(i * 2.3) * 0.4, 0] });
  });
}

// ---------------- SHOTS ----------------
const SH = [];
function S(t, fov, cam, fn) { SH.push({ t, fov, cam, fn }); }
const B = REF; // board ref (filled in buildSet)
const BOARD_WIDE = C([0, 9.4, 10.5], [0, 10.6, -10], [0, 9.6, 9.3], [0, 10.8, -10]);
const boardCU = (z0 = 7.0, z1 = 5.8, x0 = 0, x1 = 0, y0 = 12.1, y1 = 12.1) => C([x0, y0, z0], [0, 12.3, -11.4], [x1, y1, z1], [0, 12.3, -11.4]);
const boardMed = (x0 = 0.5, x1 = -0.5) => C([x0, 8.0, 9.5], [0, 9.6, -10], [x1, 8.3, 8.5], [0, 9.8, -10]);
const kidCam = (i, d = 3.4, yaw = 0) => (u) => { const p = KPOS[i]; const h = V(p.x, p.y + 3.95, p.z); const a = yaw; const dd = lerp(d, d * 0.85, u) * 1.45; return { pos: h.clone().add(V(Math.sin(a) * dd, 0.25, Math.cos(a) * dd)), look: h.clone().add(V(0, -0.35, 0)) }; };

// 1 — "Si je devine la première lettre de ton prénom": wide on board + crowd
S(0, 48, BOARD_WIDE, (lt) => { crowd(lt, "nervous"); });
// 2 — "t'es éliminé": host points at camera
S(c("elimine", 1) - 0.35, 40, F(host, { k: 2.5, d: 3.4, d1: 3.0, yaw: 0.05, dy: 0.1, ly: -0.5 }), (lt) => { hostPose(lt, "smirk", true, "point", lt); crowd(lt); });
// 3 — "Écris ta lettre en commentaire !"
S(c("ecris") - 0.1, 44, F(host, { k: 2.5, d: 4.2, d1: 3.6, yaw: 0.3, dy: 0.2, ly: -0.5 }), (lt) => { hostPose(lt, "sparkle", true, "up"); crowd(lt); return [{ who: host, at: 0.1, text: "✍ TA LETTRE EN COMMENTAIRE !", size: 44 }]; });
// 4-6 — letters R, I, K
S(c("lettre", 3) - 0.18, 40, boardCU(7.4, 6.4), (lt, d, t) => { crowd(t, "nervous"); });
S(c("lettre", 4) - 0.12, 46, boardMed(1.0, 0.2), (lt, d, t) => { crowd(t, "nervous"); });
S(c("lettre", 5) - 0.12, 40, boardCU(6.8, 6.0, -0.3, 0.2), (lt, d, t) => { crowd(t, "nervous"); });
// 7 — kid 12 eliminated (close)
S(LT(5) + 0.38, 42, kidCam(12, 3.6, 0.2), (lt, d, t) => { crowd(t); return [{ who: KIDS[12], at: 0.12, text: "NOOON !", size: 46, up: 1.3, dx: 230 }]; });
// 8 — "Ha ha ha ! Ok, on continue."
S(c("ha", 1) - 0.08, 42, F(host, { k: 2.5, d: 3.6, d1: 3.1, yaw: 0.15, dy: 0.2, ly: -0.5 }), (lt) => { hostPose(lt, "happy", true, "open"); crowd(lt); });
// 9 — "Pas abonné ?"
S(c("pas") - 0.1, 44, F(host, { k: 2.5, d: 4.6, d1: 4.0, yaw: 0.35, dy: -0.6, ly: -0.6 }), (lt) => { hostPose(lt, "squint", true, "point", lt); crowd(lt, "nervous"); });
// 10 — "Éliminé !" (push in)
S(c("elimine", 2) - 0.1, 38, F(host, { k: 2.5, d: 3.0, d1: 2.5, yaw: 0.1, dy: 0.1, ly: -0.4 }), (lt) => { hostPose(lt, "squint", true, "point", lt); crowd(lt); });
// 11 — "Mais je suis gentil : une vie..."
S(c("mais") - 0.1, 44, F(host, { k: 2.5, d: 4.4, d1: 3.9, yaw: 0.4, dy: 0.3, ly: -0.7 }), (lt) => { hostPose(lt, "sparkle", true, "up"); crowd(lt, "relief"); return [{ who: host, at: c("vie") - c("mais") + 0.05, text: "+1 VIE ❤", size: 46 }]; });
// 12 — "et trois secondes pour t'abonner": stopwatch
S(c("et", 1) - 0.1, 40, boardCU(7.2, 6.3), (lt, d, t) => { crowd(t, "phone"); });
// 13-15 — countdown
S(c("un", 1) - 0.12, 40, boardCU(6.6, 6.1, 0.3, 0.1), (lt, d, t) => { crowd(t, "phone"); });
S(c("deux") - 0.1, 46, boardMed(-0.8, -0.2), (lt, d, t) => { crowd(t, "phone"); });
S(c("trois", 2) - 0.1, 38, boardCU(6.2, 5.6), (lt, d, t) => { crowd(t, "phone"); });
// 16 — "Merci !"
S(c("merci", 1) - 0.1, 42, F(host, { k: 2.5, d: 3.6, d1: 3.3, yaw: 0.2, dy: 0.2, ly: -0.5 }), (lt) => { hostPose(lt, "happy", true, "wave", lt); crowd(lt, "cheer"); });
// 17-19 — letters D, G, H
S(c("lettre", 6) - 0.12, 40, boardCU(7.2, 6.3, 0.2, -0.1), (lt, d, t) => { crowd(t, "nervous"); });
S(c("lettre", 7) - 0.12, 46, boardMed(-0.6, 0.4), (lt, d, t) => { crowd(t, "nervous"); });
S(c("lettre", 8) - 0.12, 40, boardCU(6.8, 6.0), (lt, d, t) => { crowd(t, "nervous"); });
// 20 — kid 14 eliminated (close)
S(LT(8) + 0.3, 42, kidCam(14, 3.6, -0.25), (lt, d, t) => { crowd(t); return [{ who: KIDS[14], at: 0.2, text: "PAS JUSTE !", size: 44, up: 1.3, dx: 230 }]; });
// 21 — "Ha ha ha ! Ok, on continue."
S(c("ha", 4) - 0.08, 42, F(host, { k: 2.5, d: 3.6, d1: 3.1, yaw: 0.25, dy: 0.2, ly: -0.5 }), (lt) => { hostPose(lt, "happy", true, "open"); crowd(lt); });
// 22 — "Reste appuyé sur le bouton commentaire"
S(c("reste") - 0.12, 40, boardCU(6.6, 6.0), (lt, d, t) => { crowd(t, "phone"); });
// 23 — "et choisis un emoji"
S(c("choisis") - 0.15, 38, boardCU(6.0, 5.6, -0.2, 0.1, 12.3, 12.6), (lt, d, t) => { crowd(t, "phone"); });
// 24 — "Si t'as pris celui-là"
S(c("si", 2) - 0.1, 34, C([-0.6, 12.4, 4.8], [-0.6, 12.4, -11.4], [-0.6, 12.4, 4.0], [-0.6, 12.4, -11.4]), (lt, d, t) => { crowd(t, "phone"); });
// 25 — "éliminé": kid 7 out (crowd medium)
S(c("elimine", 3) - 0.1, 46, C([1.4, 6.0, 7.5], [0.8, 4.6, -6.6], [1.0, 6.1, 6.8], [0.8, 4.6, -6.6]), (lt, d, t) => { crowd(t); return [{ who: KIDS[7], at: 0.3, text: "OH NON !", size: 44, up: 1.3, dx: 230 }]; });
// 26-28 — letters B, O, Y
S(c("lettre", 9) - 0.12, 40, boardCU(7.0, 6.2), (lt, d, t) => { crowd(t, "nervous"); });
S(c("lettre", 10) - 0.12, 46, boardMed(0.6, -0.4), (lt, d, t) => { crowd(t, "nervous"); });
S(c("lettre", 11) - 0.12, 40, boardCU(6.8, 6.0, -0.2, 0.2), (lt, d, t) => { crowd(t, "nervous"); });
// 29 — "Ha ha ha ! Ok, on continue."
S(c("ha", 7) - 0.08, 42, F(host, { k: 2.5, d: 3.8, d1: 3.3, yaw: 0.3, dy: 0.2, ly: -0.5 }), (lt) => { hostPose(lt, "happy", true, "point", lt); crowd(lt); });
// 30 — "Appuie sur partager"
S(c("appuie", 1) - 0.12, 40, boardCU(6.6, 6.0), (lt, d, t) => { crowd(t, "phone"); });
// 31 — "fais défiler, puis touche plus"
S(c("fais") - 0.12, 38, boardCU(6.2, 5.7, 0.2, 0), (lt, d, t) => { crowd(t, "phone"); });
// 32 — "Si ta troisième appli, c'est Notes"
S(c("si", 3) - 0.1, 36, C([0.6, 12.9, 4.8], [0.6, 12.9, -11.4], [0.6, 12.9, 4.1], [0.6, 12.9, -11.4]), (lt, d, t) => { crowd(t, "phone"); });
// 33 — "éliminé": two kids drop (crowd wide)
S(c("elimine", 4) - 0.1, 48, C([0, 6.4, 9.5], [0, 4.4, -6.6], [0, 6.6, 8.6], [0, 4.4, -6.6]), (lt, d, t) => { crowd(t); return [{ who: KIDS[2], at: 0.25, text: "NOOON !", size: 42, up: 1.3, dx: 230 }]; });
// 34 — "Toujours dans le jeu ? Bravo, t'as gagné !": trophy + survivors cheer
S(c("toujours") - 0.1, 46, BOARD_WIDE, (lt, d, t) => { crowd(t, "cheer"); REF.confettiOn = t >= c("bravo"); });
// 35 — "Envoie cette vidéo à un pote dont le prénom commence par K"
S(c("envoie") - 0.1, 40, F(host, { k: 2.5, d: 3.4, d1: 2.9, yaw: 0.1, dy: 0.15, ly: -0.5 }), (lt) => { hostPose(lt, "sparkle", true, "point", lt); crowd(lt, "cheer"); return [{ who: host, at: 0.15, text: "➜ ENVOIE À UN POTE EN « K » !", size: 42 }]; });
// 36 — "Et abonne-toi pour la partie 2 !"
S(c("abonnetoi") - 0.15, 42, boardCU(7.6, 6.6), (lt, d, t) => { crowd(t, "cheer"); });
// 37 — "Et maintenant...": pull back, confetti
S(c("maintenant") - 0.1, 50, C([-8.4, 6.0, 12.0], [-6.6, 6.2, -4], [-6.0, 8.6, 22], [-4.0, 8.8, -6]), (lt, d, t) => { hostPose(lt, "smirk", true, "wave", lt); crowd(t, "cheer"); REF.confettiOn = true; });

// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"]/g, ""), low = clean.toLowerCase();
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const XBS = [];
function xbEl(i) { if (!XBS[i]) { const d = document.createElement("div"); d.className = "xb"; d.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="44" fill="#e52b2b" stroke="#fff" stroke-width="8"/><path d="M32 32 L68 68 M68 32 L32 68" stroke="#fff" stroke-width="12" stroke-linecap="round"/></svg>'; bubLayer.appendChild(d); XBS[i] = d; } return XBS[i]; }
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
  REF.confettiOn = false;
  setMode("day");
  // host always present on stage (idle) unless a shot poses him
  hostPose(t, "open", false);
  const res = sh.fn(lt, d, t) || [];
  // board + bulbs
  drawBoard(t);
  REF.bulbs.forEach((m, k) => { m.emissiveIntensity = (Math.floor(t * 6 + k) % 3 === 0) ? 2.4 : 0.9; });
  // confetti
  for (const m of REF.confetti) {
    if (!REF.confettiOn) { m.visible = false; continue; }
    const u = m.userData, f = lt;
    m.visible = true; m.position.set(u.x + Math.sin(f * 2 + u.ph) * 0.6, u.y0 - f * u.sp * 3.2, u.z); m.rotation.set(f * 3 + u.rot, f * 2 + u.ph, u.rot);
  }
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
  for (const ch of vis) resolveLimbs(ch, [...SOLIDS, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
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
  // red X badges over eliminated kids (HTML overlay)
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
  caption(t);
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await document.fonts.load(`900 40px Montserrat`); await document.fonts.load(`700 40px Montserrat`);
  await buildSet();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
