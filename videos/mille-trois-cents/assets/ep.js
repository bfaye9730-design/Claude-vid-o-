// EPISODE "MENSONGE ROUGE" (FR) — adapted from the LIE COLOR example.
// EPISODE EXAMPLE "LIE COLOR" (EN) — complete furnished rooms, R6 avatars, limb collision, real mirror, TV render target.
// Copy this file per episode: keep the renderer/mirror/TV/helpers/captions/render blocks, rewrite characters, sets and SHOTS.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { loadModels, model, seatOf, topAt, room, picture, cvTex, planks, tiles, paint, setMode, resolveLimbs } from "./world.js";
const { W, cue, DUR } = window.EP;
// ===== EPISODE SETTINGS (edit per episode) =====
// words that keep a capital letter in the captions (names, "I", "I'm" in English). lowercase, no punctuation.
const KEEP_CASE = new Set(["steevens", "seence", "agnide", "sébastien", "zohra", "vénérée", "queen", "beauty", "krÿswënd", "zakiza", "land", "badriwane", "kamituga"]);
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
scene.environmentIntensity = 0.45;
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 500);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.75;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
composer.addPass(gtao);
composer.addPass(new OutputPass());
const hemi = new THREE.HemisphereLight("#eef6ff", "#a08a70", 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff4e0", 2.0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;Object.assign(key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 });
scene.add(key); scene.add(key.target);
// ---------------- characters ----------------
const SKIN = "#f2c8a0";
const heart = (g, w, h) => { g.fillStyle = "#fff"; const x = w / 2, y = h / 2 + 10; g.beginPath(); g.moveTo(x, y + 40); g.bezierCurveTo(x - 70, y - 10, x - 40, y - 60, x, y - 25); g.bezierCurveTo(x + 40, y - 60, x + 70, y - 10, x, y + 40); g.fill(); };
const lily = makeChar({ skin: SKIN, hair: "pigtails", hairColor: "#f2bd4b", bow: "#ff4f9a", lashes: true, shirtColor: "#ff8fbf", sleeves: "short", pants: "#6fa8e8", shoes: "#ffffff", shirt: heart, seed: 3 });
const momStripes = (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.16)"; for (let i = 0; i < 6; i++) g.fillRect(0, 40 + i * 36, w, 9); };
const momHome = makeChar({ skin: SKIN, hair: "long", hairColor: "#5b3421", lashes: true, shirtColor: "#8e63d6", pants: "#34344f", shoes: "#5a3a2a", shirt: momStripes, seed: 11 });
const momWork = makeChar({ skin: SKIN, hair: "long", hairColor: "#5b3421", lashes: true, shirtColor: "#2aa6a0", pants: "#2b3a4a", shoes: "#222", seed: 11,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 56, 0); g.lineTo(w / 2, 46); g.lineTo(w / 2 + 56, 0); g.fill(); g.fillStyle = "#f6f6f6"; g.fillRect(58, 118, w - 116, 138); g.fillStyle = "#e3e3e3"; g.fillRect(58, 118, w - 116, 8); g.fillStyle = "#fff"; g.fillRect(150, 66, 66, 28); g.fillStyle = "#c33"; g.font = "bold 19px sans-serif"; g.fillText("ANNA", 156, 87); } });
const teacher = makeChar({ skin: "#d9a57c", hair: "bun", hairColor: "#9a9aa2", lashes: true, glasses: true, shirtColor: "#4f8a55", pants: "#4a3f35", shoes: "#3a2a1a",
  shirt: (g, w, h) => { g.fillStyle = "#f5f0e0"; g.fillRect(w / 2 - 28, 0, 56, h); g.fillStyle = "#e6d98a"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2 + 40, 50 + i * 50, 6, 0, 7); g.fill(); } } });
const kid1 = makeChar({ skin: "#e8b98e", hair: "spiky", hairColor: "#1d1d22", shirtColor: "#2f6fe0", pants: "#333a48", shoes: "#d23b3b", seed: 4,
  shirt: (g, w, h) => { g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(58, 160, w - 116, 70); g.fillStyle = "#fff"; g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.fillText("COOL", w / 2, 116); } });
const kid2 = makeChar({ skin: "#f3cfae", hair: "curly", hairColor: "#c8502a", shirtColor: "#f3c623", pants: "#3a5a9a", shoes: "#333", seed: 8,
  shirt: (g, w, h) => { g.lineWidth = 8; g.strokeStyle = "#222"; g.fillStyle = "#222"; g.beginPath(); g.arc(w / 2, 130, 52, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2 - 18, 118, 7, 0, 7); g.arc(w / 2 + 18, 118, 7, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, 136, 26, 0.2, Math.PI - 0.2); g.stroke(); } });
const kid3 = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#46b45a", pants: "#2c2c35", shoes: "#fff", seed: 6,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = "bold 70px sans-serif"; g.textAlign = "center"; g.fillText("23", w / 2, 160); } });
const politician = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#b9b9c0", shirtColor: "#1e2433", pants: "#1e2433", seed: 2,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 120); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#d11"; g.beginPath(); g.moveTo(w / 2 - 13, 18); g.lineTo(w / 2 + 13, 18); g.lineTo(w / 2 + 19, 150); g.lineTo(w / 2, 172); g.lineTo(w / 2 - 19, 150); g.fill(); g.fillStyle = "#ffd700"; g.beginPath(); g.arc(62, 62, 11, 0, 7); g.fill(); } });
const hero = makeChar({ skin: SKIN, hair: "spiky", hairColor: "#6b3a1f", shirtColor: "#ff7a1a", pants: "#2c3e63", shoes: "#ffffff", seed: 5,
  shirt: (g, w, h) => { g.fillStyle = "#ffd400"; g.beginPath(); g.moveTo(w / 2 - 44, 120); g.lineTo(w / 2 - 44, 70); g.lineTo(w / 2 - 22, 95); g.lineTo(w / 2, 60); g.lineTo(w / 2 + 22, 95); g.lineTo(w / 2 + 44, 70); g.lineTo(w / 2 + 44, 120); g.fill(); g.fillStyle = "#fff"; g.font = "900 40px sans-serif"; g.textAlign = "center"; g.fillText("MAIRE", w / 2, 175); } });
const mj = makeChar({ skin: "#e0ac82", hair: "short", hairColor: "#2a1a10", shirtColor: "#ffffff", pants: "#3a3a44", shoes: "#222", seed: 21,
  shirt: (g, w, h) => { g.fillStyle = "#f3e2c0"; g.fillRect(58, 100, w - 116, h - 100); g.fillStyle = "#c98a3c"; g.font = "900 44px sans-serif"; g.textAlign = "center"; g.fillText("M.J", w / 2, 175); } });
const lola = makeChar({ skin: "#f2c8a0", hair: "long", hairColor: "#e8b04a", lashes: true, shirtColor: "#ff6fb0", sleeves: "short", pants: "#ffffff", shoes: "#ff6fb0", seed: 22,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = "900 40px sans-serif"; g.textAlign = "center"; g.fillText("LOLA", w / 2, 150); } });
const nana = makeChar({ skin: "#9a6a48", hair: "pigtails", hairColor: "#1d1410", bow: "#ffd400", lashes: true, shirtColor: "#7a5cff", sleeves: "short", pants: "#3a5a9a", shoes: "#ffffff", shirt: heart, seed: 23 });
{ const hat = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.7, 24), w); hat.add(band);
  for (const [x, z] of [[0, 0], [0.35, 0.2], [-0.35, 0.2], [0, -0.35]]) { const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), w); puff.position.set(x, 0.55, z); hat.add(puff); }
  hat.position.set(0, 1.08, 0); mj.head.add(hat); }
const hat = (ch, parts) => { const g = new THREE.Group(); for (const [geo, col, x, y, z, rx] of parts) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); m.position.set(x, y, z); m.rotation.x = rx || 0; m.castShadow = true; g.add(m); } g.position.set(0, 1.0, 0); ch.head.add(g); return g; };
const txt = (t, col, size = 40, y = 175, bg) => (g, w, h) => { if (bg) bg(g, w, h); g.fillStyle = col; g.font = "900 " + size + "px sans-serif"; g.textAlign = "center"; g.fillText(t, w / 2, y); };
const suit = (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 120); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#d11"; g.beginPath(); g.moveTo(w / 2 - 13, 18); g.lineTo(w / 2 + 13, 18); g.lineTo(w / 2 + 19, 150); g.lineTo(w / 2, 172); g.lineTo(w / 2 - 19, 150); g.fill(); g.fillStyle = "#ffd700"; g.beginPath(); g.arc(62, 62, 11, 0, 7); g.fill(); };
const doc = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#ffffff", pants: "#6fa8c8", shoes: "#fff", seed: 31, shirt: (g, w, h) => { g.fillStyle = "#d7262e"; g.fillRect(w / 2 - 14, 70, 28, 84); g.fillRect(w / 2 - 42, 98, 84, 28); g.fillStyle = "#6fa8c8"; g.fillRect(w / 2 - 6, 0, 12, 60); } });
const cop = makeChar({ skin: "#e0ac82", hair: "short", hairColor: "#2a1a10", shirtColor: "#2b4c9b", pants: "#1d2a4a", shoes: "#111", seed: 32, shirt: txt("POLICE", "#fff", 46, 175, (g) => { g.fillStyle = "#f2d24b"; g.beginPath(); g.arc(70, 70, 16, 0, 7); g.fill(); }) });
hat(cop, [[new THREE.CylinderGeometry(0.68, 0.62, 0.42, 24), "#1d2a4a", 0, 0.1, 0], [new THREE.BoxGeometry(1.1, 0.07, 0.55), "#111", 0, -0.08, 0.6], [new THREE.BoxGeometry(0.3, 0.2, 0.05), "#f2d24b", 0, 0.12, 0.66]]);
const gend = makeChar({ skin: "#9a6a48", hair: "short", hairColor: "#111", shirtColor: "#1f2a44", pants: "#1f2a44", shoes: "#111", seed: 33, shirt: txt("GENDARMERIE", "#fff", 30, 170) });
hat(gend, [[new THREE.CylinderGeometry(0.56, 0.62, 0.75, 24), "#1f2a44", 0, 0.25, 0], [new THREE.CylinderGeometry(0.57, 0.57, 0.12, 24), "#c9a23a", 0, 0.05, 0], [new THREE.BoxGeometry(1.0, 0.07, 0.5), "#111", 0, -0.1, 0.55]]);
const pomp = makeChar({ skin: "#f2c8a0", hair: "short", hairColor: "#7a4a2a", shirtColor: "#c62828", pants: "#2b2b33", shoes: "#111", seed: 34, shirt: txt("POMPIERS", "#ffd400", 38, 175, (g, w) => { g.fillStyle = "#ffd400"; g.fillRect(0, 196, w, 14); }) });
hat(pomp, [[new THREE.SphereGeometry(0.74, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), "#d7262e", 0, -0.05, 0], [new THREE.CylinderGeometry(0.95, 0.95, 0.06, 24), "#d7262e", 0, -0.05, 0.08], [new THREE.BoxGeometry(0.18, 0.5, 0.3), "#ffd400", 0, 0.5, 0.55]]);
const zohra = makeChar({ skin: "#c98e64", hair: "long", hairColor: "#1d1410", lashes: true, shirtColor: "#ffffff", pants: "#3a3a44", shoes: "#222", seed: 35, shirt: txt("ZOHRA", "#c98a3c", 40, 175, (g, w, h) => { g.fillStyle = "#f3e2c0"; g.fillRect(58, 100, w - 116, h - 100); }) });
hat(zohra, [[new THREE.CylinderGeometry(0.62, 0.62, 0.7, 24), "#fff", 0, 0.25, 0], [new THREE.SphereGeometry(0.5, 16, 12), "#fff", 0, 0.75, 0], [new THREE.SphereGeometry(0.45, 16, 12), "#fff", 0.3, 0.7, 0.15], [new THREE.SphereGeometry(0.45, 16, 12), "#fff", -0.3, 0.7, 0.15]]);
const ven = makeChar({ skin: "#7a4a30", hair: "long", hairColor: "#e8b04a", lashes: true, shirtColor: "#ff5fa8", sleeves: "short", pants: "#fff", shoes: "#ff5fa8", seed: 36, shirt: txt("QUEEN", "#fff", 44, 150) });
const krys = makeChar({ skin: "#e8b98e", hair: "spiky", hairColor: "#f2f2f2", shirtColor: "#151515", pants: "#151515", shoes: "#fff", seed: 37, shirt: txt("K", "#d4b25a", 110, 180) });
const vet = makeChar({ skin: "#f3cfae", hair: "curly", hairColor: "#c8502a", shirtColor: "#3fae6a", pants: "#2c3e63", shoes: "#fff", seed: 38, shirt: (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, 140, 30, 0, 7); g.fill(); for (const [x, y] of [[-34, 96], [-12, 84], [12, 84], [34, 96]]) { g.beginPath(); g.arc(w / 2 + x, y, 12, 0, 7); g.fill(); } } });
const bank = makeChar({ skin: "#9a6a48", hair: "bun", hairColor: "#111", lashes: true, shirtColor: "#4a4f5c", pants: "#2a2d35", shoes: "#111", seed: 39, shirt: txt("€", "#f2d24b", 110, 180) });
const rap = makeChar({ skin: "#6e4630", hair: "short", hairColor: "#111", shirtColor: "#111", pants: "#2c2c35", shoes: "#d23b3b", seed: 40, shirt: txt("MIC", "#ffd400", 56, 160) });
hat(rap, [[new THREE.CylinderGeometry(0.66, 0.66, 0.35, 24), "#d23b3b", 0, 0.05, 0], [new THREE.BoxGeometry(1.0, 0.07, 0.6), "#d23b3b", 0, -0.05, -0.6]]);
const PRES = [["#efc39b", "slick", "#b9b9c0"], ["#8a5a3c", "short", "#111"], ["#f3cfae", "long", "#e8b04a"], ["#c98e64", "spiky", "#2a1a10"], ["#e0ac82", "curly", "#5b3421"]].map(([sk, hr, hc], i) => makeChar({ skin: sk, hair: hr, hairColor: hc, lashes: hr === "long", shirtColor: "#1e2433", pants: "#1e2433", shoes: "#111", seed: 50 + i, shirt: suit }));
const CH = [hero, doc, cop, gend, pomp, zohra, ven, krys, vet, bank, rap, ...PRES];
for (const ch of CH) scene.add(ch.root);
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const cloth = rbm(0.62, 0.16, 0.52, sm("#ffffff", { roughness: 0.9 }), 0.06); cloth.position.set(0, -2.05, 0.3); momHome.arms[1].add(cloth); momHome.extras.cloth = cloth;
const sponge = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), sm("#f3c9a8", { roughness: 0.95 })); sponge.scale.set(1, 0.6, 1); sponge.position.set(0, -2.05, 0.3); momHome.arms[1].add(sponge); momHome.extras.sponge = sponge;// ---------------- sets ----------------
const SETS = {}, REF = {};
function addSet(name, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); g.updateMatrixWorld(true); g.userData.x = x; g.userData.solids = []; g.userData.lamps = []; SETS[name] = g; return g; }
function lamp(set, x, y, z, color, power, dist = 34, modes = ["night"]) { const l = new THREE.PointLight(color, 0, dist, 1.4); l.position.set(x, y, z); set.add(l); set.userData.lamps.push({ l, power, modes }); return l; }
function pendant(set, x, z, h, shadeColor = "#fff2cc") {
  const g = new THREE.Group(); g.position.set(x, 0, z); set.add(g);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), sm("#222")); cord.position.y = h - 1.1; g.add(cord);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.4, 1.1, 32, 1, true), sm(shadeColor, { side: THREE.DoubleSide, emissive: "#ffd28a", emissiveIntensity: 0.25 })); shade.position.y = h - 2.6; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), sm("#fff", { emissive: "#fff1c8", emissiveIntensity: 2 })); bulb.position.y = h - 2.9; g.add(bulb);
}
function ceilingLight(set, x, z, h) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.3, 32), sm("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 1.2 })); b.position.set(x, h - 0.15, z); set.add(b);
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 32), sm("#c9a86a", { metalness: 0.6, roughness: 0.3 })); r.rotation.x = Math.PI / 2; r.position.set(x, h - 0.3, z); set.add(r);
}
async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "rugRounded", "lampRoundFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",
    "desk", "chairDesk", "chairModernCushion", "trashcan", "toilet", "bathtub", "bedSingle", "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "laptop", "kitchenBlender"]);
  // ================= STREET =================
  {
    const S = addSet("street", 0);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#8fd0ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
    S.add(sky);
    const grassT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#68be47"; g.fillRect(0, 0, w, h); let s = 2; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "#5db23f" : "#78cf55"; g.fillRect(r() * w, r() * h, 3, 7); } }, [60, 40]);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; S.add(grass);
    const roadT = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = "#f2d24b"; for (let i = 0; i < 4; i++) g.fillRect(i * 128 + 24, h / 2 - 4, 72, 8); }, [40, 1]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.85 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 11); road.receiveShadow = true; S.add(road);
    const walkT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#dcdcd6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9b9b2"; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [130, 2]);
    const sw = new THREE.Mesh(new THREE.BoxGeometry(400, 0.3, 5), new THREE.MeshStandardMaterial({ map: walkT, roughness: 0.8 })); sw.position.set(0, 0.15, 1.5); sw.receiveShadow = true; S.add(sw);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(400, 0.45, 0.5), sm("#c8c8c2")); curb.position.set(0, 0.22, 4.1); curb.receiveShadow = true; S.add(curb);
    const houseCols = [["#f7e3c3", "#b9473f"], ["#cfe3f7", "#3f5f9e"], ["#f7d0d8", "#6b3f8a"], ["#e3f2cf", "#8a5a3f"], ["#fff3b0", "#2f7a4a"]];
    const sidingT = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.07)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 13, w, 3); }, [4, 3]);
    const shingle = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 3 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.06)"; g.fillRect(x * 16 + (y % 2) * 8, y * 16, 15, 14); } }, [3, 3]);
    for (let i = 0; i < 9; i++) {
      const [wc, rc] = houseCols[i % 5], hx = -52 + i * 15;
      const h = new THREE.Group(); h.position.set(hx, 0, -12); S.add(h);
      const body = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sidingT(wc), roughness: 0.8 })); body.position.y = 4; body.castShadow = body.receiveShadow = true; h.add(body);
      const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4, 0);
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: shingle(rc), roughness: 0.7 })); roof.position.set(0, 8, -5.2); roof.castShadow = true; h.add(roof);
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 1.2), sm("#a0523d")); chim.position.set(3, 10.5, -1.5); chim.castShadow = true; h.add(chim);
      const door = rbm(2, 3.8, 0.3, sm(["#7a4b2a", "#c0392b", "#2c5f8a"][i % 3]), 0.06); door.position.set(-2.4, 2.2, 4.6); h.add(door);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), sm("#d4b25a", { metalness: 0.8 })); knob.position.set(-1.7, 2.2, 4.8); h.add(knob);
      const step = rbm(3.2, 0.4, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.2, 5.1); h.add(step);
      for (const [wx, wy] of [[2.4, 2.7], [2.4, 6.2], [-2.4, 6.2]]) {
        const wf = rbm(2.6, 2.2, 0.25, sm("#ffffff"), 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 })); gl.position.set(wx, wy, 4.69); h.add(gl); (REF.glass ||= []).push({ m: gl, i });
        const mu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 0.05), sm("#fff")); mu.position.set(wx, wy, 4.72); h.add(mu);
        for (const s of [-1, 1]) { const sh = rbm(0.6, 2.2, 0.15, sm(rc), 0.03); sh.position.set(wx + s * 1.65, wy, 4.62); h.add(sh); }
      }
      for (let b = 0; b < 3; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), sm("#3f9a3a", { flatShading: true })); bush.position.set(1 + b * 1.6, 0.7, 5.6); bush.castShadow = true; h.add(bush); }
      const path = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 9), sm("#d8d2c4")); path.position.set(-2.4, 0.04, 9.5); path.receiveShadow = true; h.add(path);
      const mb = new THREE.Group(); mb.position.set(4.5, 0, 12.6); h.add(mb);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), sm("#6b4a2f")); post.position.y = 1.2; mb.add(post);
      const mbox = rbm(0.8, 0.7, 1.2, sm(["#2b6cb0", "#c0392b", "#444"][i % 3]), 0.2); mbox.position.y = 2.6; mb.add(mbox);
    }
    for (let i = 0; i < 8; i++) {
      const tx = -46 + i * 15;
      const t = new THREE.Group(); t.position.set(tx, 0, -1.6); S.add(t);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; tr.castShadow = true; t.add(tr);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2); b.castShadow = true; t.add(b); }
      const lp = new THREE.Group(); lp.position.set(tx + 7, 0, 3.6); S.add(lp);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
    }
    const car = new THREE.Group(); car.position.set(14, 0, 8); S.add(car); car.visible = false;
    const cb = rbm(8, 1.8, 3.6, sm("#e8473a", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
    const ct = rbm(4.6, 1.5, 3.3, sm("#e8473a", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
    const cw = rbm(4.3, 1.1, 3.36, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.4); cw.position.set(-0.4, 3.0, 0); car.add(cw);
    for (const [x, z] of [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), sm("#1d1d1f")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.75, z); wh.castShadow = true; car.add(wh); }
    // ---------- ZERO HABITANT additions ----------
    REF.sky = sky; REF.skyTex = { day: sky.material.map,
      night: cvTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1236"); gr.addColorStop(0.55, "#22336e"); gr.addColorStop(1, "#4a5a9a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(r() * w, r() * h * 0.45, 3, 3); } g.globalAlpha = 1; }),
      morning: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#6fa8e0"); gr.addColorStop(0.55, "#ffd2a0"); gr.addColorStop(1, "#ffb27a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) };
    // entrance sign "VILLE : ??? / HABITANTS : 0"
    {
      const g = new THREE.Group(); g.position.set(-16, 0.3, 2.2); S.add(g); REF.sign = g;
      for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.6, 12), sm("#8a8f96", { metalness: 0.6, roughness: 0.35 })); p.position.set(s * 2.7, 2.8, -0.05); p.castShadow = true; g.add(p); }
      const drawSign = (c, w, h, n, l3, col) => {
        c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d7262e"; c.lineWidth = 34; c.strokeRect(30, 30, w - 60, h - 60);
        c.fillStyle = "#111"; c.textAlign = "center"; c.font = "900 120px Montserrat, sans-serif"; c.fillText("VILLE : ???", w / 2, 220);
        c.fillStyle = "#d7262e"; c.fillRect(110, 270, w - 220, 10);
        c.fillStyle = "#111"; c.font = "800 92px Montserrat, sans-serif"; c.fillText("HABITANTS : " + n, w / 2, 400);
        c.fillStyle = col || "#555"; c.font = (col ? "900 52px" : "700 54px") + " Montserrat, sans-serif"; c.fillText(l3, w / 2, 488);
      };
      const signT = cvTex(1024, 576, (c, w, h) => drawSign(c, w, h, 47, "OBJECTIF : 10 000"));
      REF.setSign = (n, l3, col) => { const k = n + "|" + l3; if (REF.signKey === k) return; REF.signKey = k; const cv = signT.image; drawSign(cv.getContext("2d"), cv.width, cv.height, n, l3, col); signT.needsUpdate = true; };
      const board = rbm(6.4, 3.6, 0.18, [sm("#ddd"), sm("#ddd"), sm("#ddd"), sm("#ddd"), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.5 }), sm("#c8c8c8")], 0.06);
      board.position.set(0, 4.3, 0.12); g.add(board);
    }
    // bakery on house 3 (x = -7)
    {
      const bT = cvTex(512, 128, (c, w, h) => { c.fillStyle = "#7a3e1d"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f3d9a4"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#fff3d6"; c.textAlign = "center"; c.font = "900 64px Montserrat, sans-serif"; c.fillText("BOULANGERIE", w / 2, 88); });
      const b = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.2, 0.2), [sm("#7a3e1d"), sm("#7a3e1d"), sm("#7a3e1d"), sm("#7a3e1d"), new THREE.MeshStandardMaterial({ map: bT, roughness: 0.6 }), sm("#7a3e1d")]);
      b.position.set(-7, 5.0, -7.3); b.castShadow = true; S.add(b);
      const fT = cvTex(256, 112, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c0392b"; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#c0392b"; c.textAlign = "center"; c.font = "900 58px Montserrat, sans-serif"; c.fillText("FERMÉ", w / 2, 76); });
      const oT = cvTex(256, 112, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1f9a4a"; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#1f9a4a"; c.textAlign = "center"; c.font = "900 54px Montserrat, sans-serif"; c.fillText("OUVERT", w / 2, 76); });
      const fg = new THREE.Group(); fg.position.set(-9.4, 3.0, -7.14); S.add(fg); REF.plate = fg;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.62), new THREE.MeshStandardMaterial({ map: fT, roughness: 0.6 })); fg.add(f);
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.62), new THREE.MeshStandardMaterial({ map: oT, roughness: 0.6 })); o.rotation.y = Math.PI; fg.add(o);
      // Lola's beauty salon on house 2 (x = -22)
      const lT = cvTex(512, 128, (c, w, h) => { c.fillStyle = "#ff6fb0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "900 60px Montserrat, sans-serif"; c.fillText("QUEEN BEAUTY", w / 2, 86); });
      const lb = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.2, 0.2), [sm("#ff6fb0"), sm("#ff6fb0"), sm("#ff6fb0"), sm("#ff6fb0"), new THREE.MeshStandardMaterial({ map: lT, roughness: 0.6 }), sm("#ff6fb0")]);
      lb.position.set(-22, 5.0, -7.3); lb.castShadow = true; S.add(lb);
      const aw2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.15, 1.3), new THREE.MeshStandardMaterial({ map: cvTex(128, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#fff" : "#ff6fb0"; c.fillRect(i * 16, 0, 16, h); } }), roughness: 0.7 }));
      const kT = cvTex(512, 128, (c, w, h) => { c.fillStyle = "#151515"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d4b25a"; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#d4b25a"; c.textAlign = "center"; c.font = "900 66px Montserrat, sans-serif"; c.fillText("KRŸSWËND", w / 2, 88); });
      const kb = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.2, 0.2), [sm("#151515"), sm("#151515"), sm("#151515"), sm("#151515"), new THREE.MeshStandardMaterial({ map: kT, roughness: 0.6 }), sm("#151515")]);
      kb.position.set(23, 5.0, -7.3); kb.castShadow = true; S.add(kb);
      aw2.position.set(-19.6, 4.15, -6.75); aw2.rotation.x = 0.35; aw2.castShadow = true; S.add(aw2);
      // awning stripes above the shop window
      const aw = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.15, 1.3), new THREE.MeshStandardMaterial({ map: cvTex(128, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#fff" : "#d7262e"; c.fillRect(i * 16, 0, 16, h); } }), roughness: 0.7 }));
      aw.position.set(-4.6, 4.15, -6.75); aw.rotation.x = 0.35; aw.castShadow = true; S.add(aw);
    }
    // bench on the sidewalk facing the houses
    {
      const g = new THREE.Group(); g.position.set(-34.5, 0.3, 2.5); g.rotation.y = Math.PI; S.add(g); REF.bench = g;
      const wood = sm("#b0763f", { roughness: 0.7 }), iron = sm("#2f3438", { metalness: 0.5, roughness: 0.4 });
      const seat = rbm(4.2, 0.22, 1.3, wood, 0.06); seat.position.set(0, 1.45, 0); g.add(seat);
      const back = rbm(4.2, 1.1, 0.18, wood, 0.06); back.position.set(0, 2.35, -0.62); back.rotation.x = -0.12; g.add(back);
      for (const s of [-1, 1]) { const l = rbm(0.18, 1.45, 1.2, iron, 0.04); l.position.set(s * 1.8, 0.72, 0); g.add(l); }
    }
    // football
    {
      const bt = cvTex(256, 128, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = i * 44 + (j % 2) * 22 + 10, y = j * 44 + 20; c.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; c.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); } c.fill(); } });
      REF.ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.5 })); REF.ball.castShadow = true; S.add(REF.ball);
    }
    // park across the road: swing set + bushes
    {
      const g = new THREE.Group(); g.position.set(10, 0, 22); S.add(g);
      const red = sm("#d7262e", { roughness: 0.4, metalness: 0.2 });
      for (const s of [-1, 1]) for (const k of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6.0, 10), red); leg.position.set(s * 3.4, 2.8, k * 0.9); leg.rotation.x = -k * 0.32; leg.castShadow = true; g.add(leg); }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 7.2, 12), red); bar.rotation.z = Math.PI / 2; bar.position.y = 5.65; bar.castShadow = true; g.add(bar);
      REF.swings = [];
      for (const sx of [-1.4, 1.4]) {
        const p = new THREE.Group(); p.position.set(sx, 5.6, 0); g.add(p); REF.swings.push(p);
        for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.2, 6), sm("#555")); r.position.set(s * 0.6, -2.1, 0); p.add(r); }
        const st = rbm(1.5, 0.14, 0.6, sm(sx < 0 ? "#2b6cb0" : "#f2b632", { roughness: 0.4 }), 0.05); st.position.y = -4.25; p.add(st);
      }
      const sand = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 0.08, 32), sm("#e8d49a", { roughness: 0.95 })); sand.position.y = 0.04; sand.receiveShadow = true; g.add(sand);
      for (let b = 0; b < 6; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0 + (b % 2) * 0.3, 1), sm(["#3f9a3a", "#4caf50"][b % 2], { flatShading: true })); bush.position.set(-9 + b * 3.6, 0.9, 6 + (b % 3)); bush.castShadow = true; g.add(bush); }
      for (let b = 0; b < 3; b++) { const t = new THREE.Group(); t.position.set(-14 + b * 14, 0, 9); g.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; t.add(tr); for (let k = 0; k < 4; k++) { const bb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true })); bb.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2); bb.castShadow = true; t.add(bb); } }
    }
    // town hall at the end of the street + flag "?"
    {
      const g = new THREE.Group(); g.position.set(90, 0, -15); S.add(g);
      const stone = new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (c, w, h) => { c.fillStyle = "#efe6d4"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(0,0,0,0.06)"; for (let y = 0; y < 8; y++) c.fillRect(0, y * 16 + 14, w, 2); }, [6, 4]), roughness: 0.8 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 12), stone); body.position.y = 6; body.castShadow = body.receiveShadow = true; g.add(body);
      const tri = new THREE.Shape(); tri.moveTo(-12, 0); tri.lineTo(0, 4); tri.lineTo(12, 0); tri.lineTo(-12, 0);
      const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }), sm("#f7f1e3")); ped.position.set(0, 12, 6.2); ped.castShadow = true; g.add(ped);
      const roof = rbm(23, 0.6, 13, sm("#5a6270"), 0.1); roof.position.y = 12.2; g.add(roof);
      for (let i = 0; i < 6; i++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 10.5, 16), sm("#fbf7ee")); col.position.set(-9 + i * 3.6, 5.6, 7.4); col.castShadow = true; g.add(col); }
      const steps = rbm(16, 0.6, 3, sm("#d8d2c4"), 0.05); steps.position.set(0, 0.3, 8.6); g.add(steps);
      const door = rbm(3.6, 5.6, 0.3, sm("#6b3a1f"), 0.08); door.position.set(0, 2.8, 6.1); g.add(door);
      const mT = cvTex(512, 96, (c, w, h) => { c.fillStyle = "#1f2a44"; c.fillRect(0, 0, w, h); c.fillStyle = "#f2d24b"; c.textAlign = "center"; c.font = "900 70px Montserrat, sans-serif"; c.fillText("MAIRIE", w / 2, 74); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.3), new THREE.MeshStandardMaterial({ map: mT, roughness: 0.6 })); m.position.set(0, 13.4, 7.45); g.add(m);
      for (const s of [-1, 1]) for (const wy of [3, 8]) { const wdw = rbm(2.6, 2.8, 0.2, sm("#1e2533", { roughness: 0.1 }), 0.05); wdw.position.set(s * 6, wy, 6.05); g.add(wdw); }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 9, 12), sm("#c9ccd2", { metalness: 0.7, roughness: 0.3 })); pole.position.set(0, 16.9, 4); pole.castShadow = true; g.add(pole);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), sm("#d4b25a", { metalness: 0.8, roughness: 0.25 })); knob.position.set(0, 21.5, 4); g.add(knob);
      const fT = cvTex(384, 256, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = "#d7262e"; c.textAlign = "center"; c.font = "900 210px Montserrat, sans-serif"; c.fillText("?", w / 2, 205); });
      const fg = new THREE.PlaneGeometry(4.2, 2.8, 16, 4); fg.translate(2.1, 0, 0);
      REF.flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: fT, side: THREE.DoubleSide, roughness: 0.8 })); REF.flag.position.set(0.12, 19.9, 4); REF.flag.castShadow = true; g.add(REF.flag);
      REF.flagBase = fg.attributes.position.array.slice();
    }
    // lamps for the night shots (street lamps) + the lit house's interior light
    for (const lx of [-39, -24, 6]) lamp(S, lx, 6.4, 3.6, "#ffd59a", 55, 26, ["night"]);
    {
      const g = new THREE.Group(); g.position.set(33, 0.3, 2.2); S.add(g);
      for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.4, 12), sm("#6b4a2f")); p.position.set(sx * 2.9, 4.7, -0.05); p.castShadow = true; g.add(p); }
      const PAGE = { elect: ["ÉLECTION", ["À 2 000", "HABITANTS", "", "QUI SERA", "PRÉSIDENT ?"], "ABONNE-TOI POUR VOTER !"], vote: ["NOM DE LA VILLE ?", ["ZAKIZA LAND", "BADRIWANE", "KAMITUGA"], "VOTE EN COMMENTAIRE !"] };
      const draw = (c, w, h, key) => {
        const [pg, hi] = String(key).split(":"), P = PAGE[pg] || PAGE.vote, list = P[1];
        c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.fillStyle = "#1f2a44"; c.fillRect(0, 0, w, 190); c.fillStyle = "#f2d24b"; c.textAlign = "center"; c.font = "900 " + (P[0].length > 12 ? 86 : 118) + "px Montserrat, sans-serif"; c.fillText(P[0], w / 2, 135);
        if (pg === "elect") { list.forEach((t, k) => { c.fillStyle = k < 2 ? "#d7262e" : "#111"; c.font = "900 " + (k < 2 ? 130 : 104) + "px Montserrat, sans-serif"; c.fillText(t, w / 2, 350 + k * 150); }); }
        else list.forEach((t, k) => { const y = 260 + k * 230; if (String(k) === hi) { c.fillStyle = "#ffd400"; c.fillRect(40, y, w - 80, 190); } c.strokeStyle = "#1f2a44"; c.lineWidth = 12; c.strokeRect(80, y + 45, 100, 100); c.fillStyle = "#111"; c.textAlign = "left"; c.font = "900 96px Montserrat, sans-serif"; c.fillText(t, 220, y + 130); });
        c.fillStyle = "#d7262e"; c.textAlign = "center"; c.font = "900 66px Montserrat, sans-serif"; c.fillText(P[2], w / 2, 1140);
        c.strokeStyle = "#6b4a2f"; c.lineWidth = 24; c.strokeRect(12, 12, w - 24, h - 24);
      };
      const bT = cvTex(1024, 1216, (c, w, h) => draw(c, w, h, "vote:-1"));
      const board = rbm(6.4, 7.6, 0.2, [sm("#6b4a2f"), sm("#6b4a2f"), sm("#6b4a2f"), sm("#6b4a2f"), new THREE.MeshStandardMaterial({ map: bT, roughness: 0.55 }), sm("#6b4a2f")], 0.06);
      board.position.set(0, 5.6, 0.12); g.add(board);
      REF.setBoard = (hi) => { if (REF.boardHi === hi) return; REF.boardHi = hi; const cv = bT.image; draw(cv.getContext("2d"), cv.width, cv.height, hi); bT.needsUpdate = true; };
    }
    REF.shopLamps = [[3, -6.0], [2, -21.0]].map(([i, lx]) => { const l = new THREE.PointLight("#ffc46b", 0, 16, 1.4); l.position.set(lx, 3.2, -5.6); S.add(l); return { i, l }; });
    REF.litLamp = new THREE.PointLight("#ffc46b", 0, 16, 1.4); REF.litLamp.position.set(10.4, 3.2, -8.6); S.add(REF.litLamp);
    // mailbox label "TOI ?" on the lit house (house 4, x = 8)
    {
      const lT = cvTex(256, 160, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "900 92px Montserrat, sans-serif"; c.fillText("TOI ?", w / 2, 112); });
      const l = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.42), new THREE.MeshStandardMaterial({ map: lT, roughness: 0.6 })); l.position.set(12.5, 2.62, 1.215); S.add(l);
      for (const [lx, a, b] of [[27.5, "FRUITA", "STORY"], [42.5, "OBST", "FLIX"]]) {
        const nT = cvTex(256, 192, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "900 66px Montserrat, sans-serif"; c.fillText(a, w / 2, 82); c.fillText(b, w / 2, 160); });
        const n = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.52), new THREE.MeshStandardMaterial({ map: nT, roughness: 0.6 })); n.position.set(lx, 2.62, 1.215); S.add(n);
      }
    }
  }
  // ================= MEGA: 100 x 100 houses, 47 lit =================
  {
    const S = addSet("mega", 600), N = 100, SP = 9;
    let sd = 47; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    REF.megaSky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, depthWrite: false, depthTest: false, map: REF.skyTex.night }));
    REF.megaSky.renderOrder = -1; S.add(REF.megaSky);
    const gT = cvTex(64, 64, (c, w, h) => { c.fillStyle = "#55575e"; c.fillRect(0, 0, w, h); c.fillStyle = "#4f9a3c"; c.fillRect(11, 11, w - 22, h - 22); c.fillStyle = "#cfcfc8"; c.fillRect(9, 9, w - 18, 2); c.fillRect(9, h - 11, w - 18, 2); c.fillRect(9, 9, 2, h - 18); c.fillRect(w - 11, 9, 2, h - 18); }, [N, N]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(N * SP, N * SP), new THREE.MeshStandardMaterial({ map: gT, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; S.add(ground);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), sm("#3c6e30", { roughness: 1 })); under.rotation.x = -Math.PI / 2; under.position.y = -0.05; S.add(under);
    const IM = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; S.add(m); return m; };
    const body = IM(new THREE.BoxGeometry(5.2, 4, 5.2).translate(0, 2, 0), new THREE.MeshStandardMaterial({ color: "#8a93b8", roughness: 0.85 }), N * N);
    const roof = IM(new THREE.ConeGeometry(4.3, 2.6, 4).rotateY(Math.PI / 4).translate(0, 5.3, 0), new THREE.MeshStandardMaterial({ color: "#7a84a8", roughness: 0.7, flatShading: true }), N * N);
    const darkM = new THREE.MeshStandardMaterial({ color: "#1b2130", roughness: 0.2 }), litM = new THREE.MeshBasicMaterial({ color: "#ffc85a" });
    const winZ = new THREE.BoxGeometry(1.3, 1.1, 5.24).translate(1.0, 2.5, 0), winX = new THREE.BoxGeometry(5.24, 1.1, 1.3).translate(0, 2.5, 0);
    const doorG = new THREE.BoxGeometry(1.0, 1.9, 5.25).translate(-1.3, 0.95, 0);
    const dz = IM(winZ, darkM, N * N), dx = IM(winX, darkM, N * N), door = IM(doorG, sm("#6b4a2f"), N * N);
    const lz = IM(new THREE.BoxGeometry(1.34, 1.14, 5.3).translate(1.0, 2.5, 0), litM, 1400), lx = IM(new THREE.BoxGeometry(5.3, 1.14, 1.34).translate(0, 2.5, 0), litM, 1400);
    const poolT = cvTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,205,100,1)"); g.addColorStop(0.35, "rgba(255,180,70,0.55)"); g.addColorStop(1, "rgba(255,160,40,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const pool = IM(new THREE.PlaneGeometry(17, 17).rotateX(-Math.PI / 2).translate(0, 0.08, 0), new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 1400);
    const wc = ["#f7e3c3", "#cfe3f7", "#f7d0d8", "#e3f2cf", "#fff3b0"].map((x) => new THREE.Color(x)), rc = ["#b9473f", "#3f5f9e", "#6b3f8a", "#8a5a3f", "#2f7a4a"].map((x) => new THREE.Color(x));
    const d = new THREE.Object3D(), mats = [];
    for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
      const k = iz * N + ix; d.position.set((ix - 49.5) * SP, 0, (iz - 49.5) * SP); d.rotation.y = Math.floor(r() * 4) * Math.PI / 2; d.updateMatrix(); mats.push(d.matrix.clone());
      for (const m of [body, roof, dz, dx, door]) m.setMatrixAt(k, d.matrix);
      const ci = Math.floor(r() * 5); body.setColorAt(k, wc[ci]); roof.setColorAt(k, rc[(ci + Math.floor(r() * 2)) % 5]);
    }
    // the house of the final shot: ix 50, iz 49, door facing +z
    const TK = 49 * N + 50; d.position.set(0.5 * SP, 0, -0.5 * SP); d.rotation.y = 0; d.updateMatrix(); mats[TK] = d.matrix.clone(); for (const m of [body, roof, dz, dx, door]) m.setMatrixAt(TK, d.matrix);
    const lit = new Set(); for (const k of [52 * N + 47, 47 * N + 53, 53 * N + 53, 46 * N + 46, 51 * N + 44]) lit.add(k);
    while (lit.size < 1300) { const ix = 50 + Math.round((r() - 0.5) * 64), iz = 50 + Math.round((r() - 0.5) * 64), k = iz * N + ix; if (Math.abs(ix - 50) > 2 || Math.abs(iz - 49) > 2) lit.add(k); }
    [...lit, TK].forEach((k, j) => { for (const m of [lz, lx, pool]) m.setMatrixAt(j, mats[k]); });
    REF.megaLit = [lz, lx, pool];
  }
  // ================= HOUSE (kitchen + dining + living) =================
  {
    const S = addSet("house", 300);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#c08a52", "#a8743f", [5, 4]), roughness: 0.45 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f3e6d2", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 30, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: -4.66, w: 5.2, h: 4.2, y0: 5.0, kind: "window" }, { wall: "S", at: -6, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" }, { wall: "S", at: 7, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" },
        { wall: "E", at: -5, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" }, { wall: "W", at: 6, w: 3.8, h: 8, y0: 0, kind: "door", open: 0 }] });
    const kz = -12 + 1.96;
    model(S, "kitchenFridge", { s: 8.7, x: -12.2, z: -12 + 1.3, solid: true });
    model(S, "kitchenCabinet", { s: 8.7, x: -8.4, z: kz, solid: true });
    model(S, "kitchenSink", { s: 8.7, x: -4.66, z: kz, solid: true });
    model(S, "kitchenStove", { s: 8.7, x: -0.92, z: kz, solid: true });
    model(S, "kitchenCabinet", { s: 8.7, x: 2.82, z: kz, solid: true });
    model(S, "kitchenCabinetUpper", { s: 8.7, x: -8.4, y: 7.2, z: -12 + 0.96 });
    model(S, "kitchenCabinetUpper", { s: 8.7, x: 2.82, y: 7.2, z: -12 + 0.96 });
    model(S, "hoodModern", { s: 8.7, x: -0.92, y: 6.9, z: -12 + 1.25 });
    model(S, "kitchenMicrowave", { s: 8.7, x: -8.4, y: 3.92, z: kz - 0.2 });
    model(S, "kitchenCoffeeMachine", { s: 8.7, x: 3.3, y: 3.92, z: kz - 0.4 });
    model(S, "toaster", { s: 8.7, x: 1.4, y: 3.92, z: kz });
    model(S, "kitchenBlender", { s: 8.7, x: -6.4, y: 3.92, z: kz - 0.6 });
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 3.2), new THREE.MeshStandardMaterial({ map: tiles("#e7f1f4", null, 6, "#c3cfd5", [6, 1]), roughness: 0.3 })); bs.position.set(-4.7, 5.5, -11.98); S.add(bs);
    const table = model(S, "tableCloth", { w: 8.6, x: 0, z: 0, solid: true, colors: { carpet: "#ffffff" } });
    REF.tableTop = topAt(table, 300 - 0.3, 0.1);
    REF.chairMom = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 0, z: -3.7, ry: 0 });
    REF.chairLily = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 0, z: 3.7, ry: Math.PI });
    model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -5.6, z: 0, ry: Math.PI / 2 });
    model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 5.6, z: 0, ry: -Math.PI / 2 });
    const plateM = sm("#ffffff", { roughness: 0.25 });
    const mkPlate = () => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 0.12, 32), plateM); p.castShadow = p.receiveShadow = true; g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 8, 32), plateM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.07; g.add(rim);
      const egg = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), sm("#fffdf5")); egg.position.set(-0.22, 0.1, 0.05); g.add(egg); const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10), sm("#ffb21e", { roughness: 0.3 })); yolk.scale.y = 0.6; yolk.position.set(-0.22, 0.15, 0.05); g.add(yolk);
      for (let k = 0; k < 2; k++) { const b = rbm(0.55, 0.08, 0.16, sm("#b5442f"), 0.04); b.position.set(0.3, 0.12, -0.15 + k * 0.25); b.rotation.y = 0.3; g.add(b); }
      const toast = rbm(0.42, 0.1, 0.42, sm("#d9a55a"), 0.06); toast.position.set(0.2, 0.14, 0.35); toast.rotation.y = 0.5; g.add(toast); return g; };
    REF.plateA = mkPlate(); REF.plateB = mkPlate(); S.add(REF.plateA); S.add(REF.plateB);
    const mkBowl = () => { const g = new THREE.Group(); const prof = [[0, 0], [0.5, 0], [0.75, 0.12], [0.82, 0.55], [0.76, 0.55], [0.68, 0.16], [0, 0.14]].map(([r, y]) => new THREE.Vector2(r, y)); const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), sm("#ffffff", { roughness: 0.25 })); b.castShadow = b.receiveShadow = true; g.add(b); const milk = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), sm("#fbfbf6", { roughness: 0.3 })); milk.rotation.x = -Math.PI / 2; milk.position.y = 0.42; g.add(milk); for (let k = 0; k < 14; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.04, 6, 12), sm(["#f2b632", "#e8743a", "#c0392b", "#7ac143"][k % 4], { roughness: 0.6 })); c.rotation.x = Math.PI / 2 + (k % 3) * 0.4; c.position.set(Math.sin(k * 2.4) * 0.45 * ((k % 5) / 5 + 0.3), 0.45, Math.cos(k * 2.4) * 0.45 * ((k % 5) / 5 + 0.3)); g.add(c); } const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 1.2), sm("#c9ccd2", { metalness: 0.8, roughness: 0.25 })); sp.position.set(0.4, 0.62, 0.2); sp.rotation.set(0.35, 0.5, 0); g.add(sp); return g; };
    REF.bowlA = mkBowl(); REF.bowlA.position.set(0, REF.tableTop + 0.02, -1.4); S.add(REF.bowlA);
    REF.bowlB = mkBowl(); REF.bowlB.position.set(0, REF.tableTop + 0.02, 1.3); S.add(REF.bowlB);
    const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.1, REF.tableTop + 0.02, z); S.add(f); }
    for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    const billT = cvTex(128, 160, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#bbb"; for (let i = 0; i < 8; i++) g.fillRect(14, 36 + i * 14, 100, 5); g.fillStyle = "#d32f2f"; g.font = "bold 18px sans-serif"; g.fillText("FACTURE", 44, 24); });
    REF.billHouse = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 1.3), sm("#fff", { map: billT })); b.position.y = i * 0.025; b.rotation.y = i * 0.3; REF.billHouse.add(b); } REF.billHouse.position.set(-2.6, REF.tableTop + 0.02, -1.3); S.add(REF.billHouse);
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 150, 34, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: Math.PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: Math.PI / 2, colors: { carpet: "#4f6fae" } });
    model(S, "cabinetTelevision", { w: 7, x: 13.8, z: 4, ry: -Math.PI / 2 });
    REF.tvModel = model(S, "televisionModern", { w: 6.4, x: 13.9, y: 2.7, z: 4, ry: -Math.PI / 2 });
    model(S, "lampRoundFloor", { h: 8, x: 13.6, z: 9.8 });
    model(S, "pottedPlant", { h: 5.5, x: 13.3, z: -9.8 });
    model(S, "pottedPlant", { h: 5.5, x: -13.2, z: 10.5 });
    model(S, "bookcaseClosedWide", { h: 7.5, x: 0.5, z: 12 - 1.15, ry: Math.PI });
    model(S, "coatRackStanding", { h: 6.8, x: -13.6, z: 1.6 });
    model(S, "rugDoormat", { w: 4, x: -13.2, z: 6, ry: Math.PI / 2 });
    REF.tvScreenPos = V(13.9 - 0.42, 2.7 + 2.15, 4);
    picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#ff8fbf"; g.fillRect(90, 90, 34, 80); g.fillStyle = "#8e63d6"; g.fillRect(140, 70, 44, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(107, 78, 16, 0, 7); g.arc(162, 56, 19, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(92, 60, 30, 10); g.fillStyle = "#5b3421"; g.fillRect(142, 34, 40, 12); });
    picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#e9f5e1"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 90, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2e7d32"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h - 30); g.lineTo(w / 2, 40); g.stroke(); });
    const clockFace = (hh, mm) => cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
      const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2; g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke(); g.fillStyle = "#c33"; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
    REF.clockDay = clockFace(7, 30); REF.clockNight = clockFace(2, 0);
    REF.clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), sm("#fff", { map: REF.clockDay })); REF.clock.position.set(-14.62, 8.2, 2); REF.clock.rotation.y = Math.PI / 2; S.add(REF.clock);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 10, 40), sm("#6b4a2f")); ring.position.copy(REF.clock.position); ring.rotation.y = Math.PI / 2; S.add(ring);
  }
  // ================= CLASSROOM =================
  {
    const S = addSet("class", 100);
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#e9e2d3", "#dcd3c0", 6, "#cfc6b3", [6, 5]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#d6ecd9", [1, 1]), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#9fc9a8", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: 0, w: 28, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.6, trim: "#ffffff",
      openings: [{ wall: "W", at: -6, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "W", at: 1.5, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "W", at: 9, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" },
        { wall: "E", at: 8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#c8a46e" }] });
    const bt = cvTex(1400, 500, (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 47, 0, 20, h); g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "bold 78px 'Comic Sans MS', cursive"; g.fillText("Devoirs pour demain !", 110, 140); g.font = "60px 'Comic Sans MS', cursive"; g.fillText("2 + 2 = 4      7 x 3 = 21", 140, 280); g.fillText("Exposé : vendredi", 140, 400); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(1220, 360, 50, 0, 7); g.fill(); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), sm("#fff", { map: bt, roughness: 0.9 })); board.position.set(0, 6.6, -11.88); S.add(board);
    const bf = rbm(14.6, 5.6, 0.2, sm("#8a6a45"), 0.05); bf.position.set(0, 6.6, -11.97); S.add(bf);
    const tray = rbm(14, 0.2, 0.5, sm("#8a6a45"), 0.04); tray.position.set(0, 3.85, -11.75); S.add(tray);
    for (let i = 0; i < 4; i++) { const chk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), sm(["#fff", "#ffe066", "#ff9fb8", "#9fd8ff"][i])); chk.rotation.z = Math.PI / 2; chk.position.set(-4 + i * 0.8, 4.02, -11.7); S.add(chk); }
    const tdesk = model(S, "desk", { w: 7, x: 0, z: -7, ry: Math.PI, solid: true }); REF.tdeskTop = topAt(tdesk, 100, -7);
    model(S, "chairDesk", { h: 5, x: 0, z: -9.6 });
    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), sm("#e53935", { roughness: 0.3 })); apple.position.set(2.2, REF.tdeskTop + 0.32, -6.8); S.add(apple);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 6), sm("#5d4037")); stem.position.set(2.2, REF.tdeskTop + 0.7, -6.8); S.add(stem);
    model(S, "books", { w: 1.5, x: -2.2, y: REF.tdeskTop, z: -7 });
    const globe = new THREE.Group(); globe.position.set(-0.2, REF.tdeskTop, -7.2); S.add(globe);
    const gs = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), sm("#3f8fd8", { map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#3f8fd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#5bbf5b"; for (const [x, y, rx, ry] of [[50, 50, 30, 22], [120, 60, 22, 30], [190, 45, 34, 18], [200, 95, 14, 10]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); } }) })); gs.position.y = 0.95; globe.add(gs);
    const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.15, 16), sm("#8a6a45")); gb.position.y = 0.08; globe.add(gb);
    const ga = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), sm("#c9a86a", { metalness: 0.6 })); ga.position.y = 0.35; globe.add(ga);
    REF.studentChairs = [];
    for (const z of [0.5, 6.5]) for (const x of [-8, 0, 8]) {
      model(S, "desk", { h: 2.7, sx: 0.8, x, z, ry: Math.PI, solid: true });
      REF.studentChairs.push(model(S, "chairModernCushion", { h: 4.0, sx: 1.4, sz: 1.4, x, z: z + 2.6, ry: Math.PI, colors: { carpetBlue: "#3a6fd6" } }));
    }
    model(S, "bookcaseOpen", { h: 7.5, x: 13.6 - 1.1, z: -6, ry: -Math.PI / 2 });
    model(S, "bookcaseOpen", { h: 7.5, x: 13.6 - 1.1, z: -1.5, ry: -Math.PI / 2 });
    model(S, "pottedPlant", { h: 5, x: -12.8, z: -10.8 });
    model(S, "trashcan", { h: 2.6, x: 5.6, z: -10.8 });
    model(S, "rugRectangle", { w: 9, x: -8, z: -6.5, colors: { carpet: "#f2c14e", carpetDarker: "#e0a93a" } });
    ceilingLight(S, -7, -4, 12); ceilingLight(S, 7, -4, 12); ceilingLight(S, -7, 6, 12); ceilingLight(S, 7, 6, 12);
    for (const [x, col, t] of [[-11, "#ff8a80", "LIS !"], [11, "#82b1ff", "MATHS"]]) picture(S, x, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.fillText(t, w / 2, h / 2 + 18); }, "#ffffff");
    picture(S, 0, 10.2, -11.95, 0, 1.4, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 40); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 + 20); g.stroke(); }, "#333");
  }
  // ================= BATHROOM + HALLWAY =================
  {
    const S = addSet("bath", 400);
    const bFloor = new THREE.MeshStandardMaterial({ map: tiles("#f4f6f8", "#dde7ee", 8, "#c4ced6", [4, 3]), roughness: 0.3 });
    const bLow = new THREE.MeshStandardMaterial({ map: tiles("#ffffff", "#eef5f8", 6, "#cdd8de", [1, 1]), roughness: 0.25 });
    const bWall = new THREE.MeshStandardMaterial({ map: paint("#bfe5dd", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: -5, w: 14, d: 10, h: 12, floor: bFloor, wall: bWall, low: bLow, lowH: 5, trim: "#ffffff",
      openings: [{ wall: "S", at: 0, w: 3.6, h: 8, y0: 0, kind: "door", open: -1.35 }] });
    const hFloor = new THREE.MeshStandardMaterial({ map: planks("#b98250", "#9c6a3a", [5, 2]), roughness: 0.45 });
    const hWall = new THREE.MeshStandardMaterial({ map: paint("#e9dcc6", [1, 1]), roughness: 0.85 });
    const hLow = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 5.6, w: 24, d: 10, h: 12, floor: hFloor, wall: hWall, low: hLow, lowH: 3.6, trim: "#ffffff",
      openings: [{ wall: "N", at: 0, w: 3.6, h: 8, y0: 0, kind: "gap" }, { wall: "N", at: -8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#f7c6d9" }, { wall: "W", at: 5.6, w: 3.8, h: 8, y0: 0, kind: "door" }, { wall: "S", at: 6, w: 4, h: 4.4, y0: 4, kind: "window", curtains: "#e8d3b0" }] });
    const VG = new THREE.Group(); VG.position.x = -1.5; S.add(VG);
    const vz = -10 + 1.35, vw = 6.4, vh = 3.6;
    const cab = rbm(vw, vh - 0.3, 2.5, sm("#ffffff", { roughness: 0.4 }), 0.06); cab.position.set(0, (vh - 0.3) / 2, vz); VG.add(cab);
    for (let i = 0; i < 4; i++) { const dpan = rbm(vw / 4 - 0.25, vh - 0.9, 0.08, sm("#f4f7f9", { roughness: 0.35 }), 0.04); dpan.position.set(-vw / 2 + vw / 8 + (i * vw) / 4, (vh - 0.3) / 2 + 0.1, vz + 1.27); VG.add(dpan); const hd = rbm(0.08, 0.6, 0.12, sm("#c9ccd1", { metalness: 0.9, roughness: 0.2 }), 0.03); hd.position.set(-vw / 2 + vw / 8 + (i * vw) / 4 + (i % 2 ? -0.7 : 0.7), (vh - 0.3) / 2 + 0.6, vz + 1.36); VG.add(hd); }
    const marble = cvTex(512, 256, (g, w, h) => { g.fillStyle = "#f4f2ef"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,120,130,0.25)"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 60, 0); g.bezierCurveTo(i * 60 + 40, 80, i * 60 - 30, 160, i * 60 + 20, h); g.stroke(); } });
    const top = rbm(vw + 0.3, 0.3, 2.8, sm("#fff", { map: marble, roughness: 0.15 }), 0.05); top.position.set(0, vh - 0.15, vz + 0.1); VG.add(top);
    REF.vTop = vh; S.userData.solids.push(new THREE.Box3(V(398.5 - vw / 2 - 0.15, 0, vz - 1.3), V(398.5 + vw / 2 + 0.15, vh, vz + 1.5)));
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 0.35, 32), sm("#ffffff", { roughness: 0.1 })); basin.scale.z = 0.75; basin.position.set(0, vh + 0.05, vz + 0.1); VG.add(basin);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), sm("#dbe8ee", { roughness: 0.05 })); water.rotation.x = -Math.PI / 2; water.scale.y = 0.75; water.position.set(0, vh + 0.12, vz + 0.1); VG.add(water);
    const chrome = sm("#d9dde2", { metalness: 1, roughness: 0.15 });
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 16), chrome); fp.position.set(0, vh + 0.45, vz - 0.9); VG.add(fp);
    const fs = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 12), chrome); fs.rotation.x = Math.PI / 2; fs.position.set(0, vh + 0.85, vz - 0.6); VG.add(fs);
    for (const s of [-1, 1]) { const hk = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), chrome); hk.position.set(s * 0.45, vh + 0.4, vz - 0.9); VG.add(hk); }
    const soap = rbm(0.45, 0.6, 0.45, sm("#ffb6c9", { roughness: 0.2 }), 0.1); soap.position.set(-1.5, vh + 0.3, vz - 0.7); VG.add(soap);
    const cupT = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.55, 16), sm("#9fd8ff", { roughness: 0.3 })); cupT.position.set(1.4, vh + 0.28, vz - 0.8); VG.add(cupT);
    for (const [col, a] of [["#ff4f9a", 0.15], ["#3f8fd8", -0.15]]) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), sm(col)); tb.position.set(1.4 + a, vh + 0.75, vz - 0.8); tb.rotation.z = a; VG.add(tb); }
    model(VG, "plantSmall2", { h: 1.3, x: -2.6, y: vh, z: vz - 0.6 });
    {
      const tub = new THREE.Group(); tub.position.set(1.9, vh, vz + 0.3); VG.add(tub); REF.tub = tub;
      const prof = []; for (const [r, y] of [[0, 0], [0.58, 0], [0.62, 0.04], [0.62, 0.62], [0.58, 0.66], [0.54, 0.66], [0.54, 0.08], [0, 0.08]]) prof.push(new THREE.Vector2(r, y));
      const label = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#f1dccd"; g.fillRect(0, 0, w, h); g.fillStyle = "#c9a27e"; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 12, w, 12); g.fillStyle = "#6b4630"; g.textAlign = "center"; for (const cx of [128, 384]) { g.font = "bold 40px Georgia, serif"; g.fillText("COVER+", cx, 66); g.font = "bold 22px sans-serif"; g.fillText("COUVRANCE TOTALE", cx, 100); } });
      const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), sm("#f1dccd", { map: label, roughness: 0.35 })); body.castShadow = true; tub.add(body);
      const inside = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.56, 48, 1, true), sm("#e9cdb6", { side: THREE.BackSide, roughness: 0.6 })); inside.position.y = 0.36; tub.add(inside);
      const rest = new THREE.Mesh(new THREE.CircleGeometry(0.53, 48), sm("#e2b48f", { roughness: 0.9 })); rest.rotation.x = -Math.PI / 2; rest.position.y = 0.1; tub.add(rest);
      for (let i = 0; i < 5; i++) { const swl = new THREE.Mesh(new THREE.TorusGeometry(0.2 + i * 0.05, 0.02, 6, 20, 1.6), sm("#d7a27c", { roughness: 0.9 })); swl.rotation.x = -Math.PI / 2; swl.rotation.z = i * 1.3; swl.position.y = 0.12; tub.add(swl); }
      const lid = new THREE.Group(); lid.position.set(1.15, 0, 0.35); tub.add(lid);
      const lidb = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.22, 48), sm("#2b2b2e", { roughness: 0.25 })); lidb.position.y = 0.11; lidb.castShadow = true; lid.add(lidb);
      const lidr = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 48), sm("#d4b25a", { metalness: 0.9, roughness: 0.2 })); lidr.rotation.x = Math.PI / 2; lidr.position.y = 0.2; lid.add(lidr);
      const brush = new THREE.Group(); brush.position.set(-0.4, 0.1, 0.9); brush.rotation.y = 0.6; tub.add(brush);
      const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 12), sm("#1d1d1f", { roughness: 0.3 })); bh.rotation.z = Math.PI / 2; brush.add(bh);
      const bfz = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 12), sm("#e8c6a8", { roughness: 0.95 })); bfz.rotation.z = Math.PI / 2; bfz.position.x = 0.9; brush.add(bfz);
      const bfr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12), sm("#d4b25a", { metalness: 0.9, roughness: 0.2 })); bfr.rotation.z = Math.PI / 2; bfr.position.x = 0.62; brush.add(bfr);
    }
    {
      const billTex = cvTex(256, 320, (g, w, h) => { g.fillStyle = "#fdfdf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#9a9a9a"; for (let i = 0; i < 10; i++) g.fillRect(24, 120 + i * 18, 200 - (i % 3) * 30, 7); g.fillStyle = "#333"; g.font = "bold 20px sans-serif"; g.fillText("MONTANT DÛ : 1 240 €", 24, 300); g.save(); g.translate(w / 2, 70); g.rotate(-0.12); g.strokeStyle = "#d50000"; g.lineWidth = 7; g.strokeRect(-110, -36, 220, 72); g.fillStyle = "#d50000"; g.font = "bold 33px sans-serif"; g.textAlign = "center"; g.fillText("DERNIER AVIS", 0, 12); g.restore(); });
      const pile = new THREE.Group(); pile.position.set(-1.9, vh, vz + 0.4); VG.add(pile); REF.pile = pile;
      for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.025, 1.6), sm("#fff", { map: billTex, roughness: 0.9 })); b.position.y = 0.02 + i * 0.03; b.rotation.y = ((i * 0.37) % 0.7) - 0.35; b.castShadow = b.receiveShadow = true; pile.add(b); }
      const env = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 0.9), sm("#f1e3c4")); env.position.set(0.5, 0.24, 0.6); env.rotation.y = 0.5; pile.add(env);
    }
    REF.mirrorZ = -10 + 0.12; REF.mirrorY = 7.1; REF.mirrorW = 6.2; REF.mirrorH = 4.4;
    const mf = rbm(REF.mirrorW + 0.5, REF.mirrorH + 0.5, 0.2, sm("#d8b98a", { metalness: 0.5, roughness: 0.3 }), 0.12); mf.position.set(0, REF.mirrorY, -10 + 0.02); VG.add(mf);
    const bar = rbm(REF.mirrorW, 0.4, 0.4, sm("#e0e0e0", { metalness: 0.6, roughness: 0.3 }), 0.1); bar.position.set(0, REF.mirrorY + REF.mirrorH / 2 + 0.7, -9.75); VG.add(bar);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), sm("#fff", { emissive: "#fff3d6", emissiveIntensity: 1.6 })); b.position.set(-2.4 + i * 1.6, REF.mirrorY + REF.mirrorH / 2 + 0.45, -9.5); VG.add(b); }
    model(S, "toilet", { h: 3.4, x: -5.4, z: -2.8, ry: Math.PI / 2 });
    model(S, "bathtub", { w: 8.4, x: 4.9, z: -5.6, ry: -Math.PI / 2 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9.4, 12), chrome); rod.rotation.x = Math.PI / 2; rod.position.set(2.9, 8.4, -5.3); S.add(rod);
    const curtT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#8fd3ff"; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(20 + i * 44 + (j % 2) * 22, 20 + j * 44, 8, 0, 7); g.fill(); } for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.1)"; g.fillRect(i * 32, 0, 32, h); } });
    const curt = rbm(0.25, 6.6, 3.2, sm("#fff", { map: curtT, roughness: 0.9 }), 0.1); curt.position.set(2.9, 5.0, -8.3); S.add(curt);
    const tbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 10), chrome); tbar.rotation.x = Math.PI / 2; tbar.position.set(-6.8, 6.2, -7.4); S.add(tbar);
    const towel = rbm(0.35, 2.6, 2.6, sm("#ff9fb8", { roughness: 1 }), 0.12); towel.position.set(-6.75, 5.0, -7.4); S.add(towel);
    const towel2 = rbm(0.3, 0.4, 2.7, sm("#ffffff", { roughness: 1 }), 0.1); towel2.position.set(-6.7, 4.0, -7.4); S.add(towel2);
    model(S, "rugRounded", { w: 4.2, x: 0, z: -5.6, colors: { carpet: "#8fd3ff", carpetDarker: "#6cbbe8" } });
    model(S, "trashcan", { h: 1.8, x: -5.9, z: -5.2 });
    ceilingLight(S, 0, -5, 12);
    lamp(S, 0, 9.5, -6.5, "#fff1d6", 120, 30, ["night", "morning", "day"]);
    model(S, "sideTableDrawers", { h: 3.2, x: 6.5, z: 0.6 + 1.05 });
    model(S, "lampSquareTable", { h: 2.6, x: 5.4, y: 3.2, z: 0.6 + 1.0 });
    lamp(S, 5.4, 5.2, 2.2, "#ffcf8a", 45, 18, ["night"]);
    model(S, "plantSmall1", { h: 1.8, x: 7.6, y: 3.2, z: 0.6 + 1.0 });
    model(S, "pottedPlant", { h: 5, x: 10.9, z: 9.6 });
    model(S, "rugRectangle", { w: 14, x: 0, z: 6, colors: { carpet: "#a8475a", carpetDarker: "#8a3a4a" } });
    picture(S, -3.6, 6.2, 10.55, Math.PI, 3, 2.2, (g, w, h) => { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2d24b"; g.beginPath(); g.arc(200, 50, 26, 0, 7); g.fill(); g.fillStyle = "#4caf50"; g.beginPath(); g.moveTo(0, h); g.lineTo(80, 80); g.lineTo(170, h); g.fill(); g.fillStyle = "#66bb6a"; g.beginPath(); g.moveTo(100, h); g.lineTo(190, 100); g.lineTo(w, h); g.fill(); });
    picture(S, -11.95, 6.2, 8.6, Math.PI / 2, 2.2, 2.8, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff8fbf"; g.fillRect(70, 110, 40, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(90, 90, 24, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(66, 62, 48, 14); });
    picture(S, 3.6, 6.4, 0.62, 0, 2.2, 1.6, (g, w, h) => { g.fillStyle = "#8e63d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText("MAISON", w / 2, h / 2 + 14); }, "#ffffff");
    ceilingLight(S, -6, 5.6, 12);
    const nl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.1), sm("#fff", { emissive: "#9fd8ff", emissiveIntensity: 1.5 })); nl.position.set(-10, 1.2, 10.55); S.add(nl);
    lamp(S, -10, 1.6, 9.8, "#9fd8ff", 20, 10, ["night"]);
  }
  // ================= BEDROOM =================
  {
    const S = addSet("bed", 500);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#d9b892", "#c9a47a", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#ffd9e8", [1, 1], "dots"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: 4.5, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: "#ff9cc4" }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#ffffff" }] });
    REF.bed = model(S, "bedSingle", { w: 5.8, sy: 1.7, x: -4, z: -8 + 4.8, ry: 0, colors: { carpet: "#ff8fbf", carpetWhite: "#ffffff" } });
    REF.mattress = topAt(REF.bed, 496, -3.2);
    { const bt = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#ff8fbf"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffb6d5"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 26); });
      REF.blanket = rbm(5.4, 0.9, 6.2, sm("#fff", { map: bt, roughness: 0.95 }), 0.3); REF.blanket.position.set(-4, REF.mattress + 0.42, -1.9); S.add(REF.blanket); }
    model(S, "sideTableDrawers", { h: 3, x: 0.6, z: -8 + 1.05 });
    model(S, "lampSquareTable", { h: 2.6, x: 0.6, y: 3, z: -8 + 1.0 });
    lamp(S, 0.6, 5, -6.6, "#ffcf8a", 70, 20, ["night"]);
    model(S, "bookcaseOpen", { h: 7.2, x: 8.9 - 1.05, z: -4.5, ry: -Math.PI / 2 });
    model(S, "desk", { w: 5.4, x: 8.9 - 1.5, z: 2.4, ry: -Math.PI / 2 });
    model(S, "chairDesk", { h: 4.4, x: 5.2, z: 2.4, ry: Math.PI / 2 });
    model(S, "rugRound", { w: 6.5, x: 2.4, z: 2.2, colors: { carpet: "#c9b3ff", carpetDarker: "#b59cf0" } });
    model(S, "bear", { h: 1.9, x: -1.6, z: 4.6, ry: -0.5 });
    model(S, "laptop", { w: 1.6, x: 7.6, y: 3.0, z: 2.4, ry: -Math.PI / 2 });
    picture(S, -8.95, 6.6, 0.5, Math.PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#7ec8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff59d"; g.beginPath(); g.arc(w / 2, 110, 60, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("RÊVE", w / 2, h - 50); }, "#ffffff");
    picture(S, -4, 8.4, -7.95, 0, 3, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4f9a"; g.font = "bold 70px 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText("LÉA", w / 2, h / 2 + 24); }, "#ff9cc4");
    ceilingLight(S, 0, 0, 12);
  }
}
// ---------------- mirror (planar reflection) ----------------
const mirrorRT = new THREE.WebGLRenderTarget(1024, 768, { samples: 4 }); mirrorRT.texture.colorSpace = THREE.SRGBColorSpace;
const mirrorCam = new THREE.PerspectiveCamera();
const mirrorMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: mirrorRT.texture }, tm: { value: new THREE.Matrix4() } },
  vertexShader: "uniform mat4 tm; varying vec4 vU; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vU = tm * wp; gl_Position = projectionMatrix * viewMatrix * wp; }",
  fragmentShader: "uniform sampler2D tex; varying vec4 vU; void main(){ vec4 c = texture2DProj(tex, vU); gl_FragColor = vec4(c.rgb * vec3(0.93,0.97,1.0) + 0.03, 1.0); }",
});
let mirrorMesh = null;
function renderMirror() {
  const zM = REF.mirrorZ;
  mirrorCam.copy(camera); mirrorCam.position.z = 2 * zM - camera.position.z;
  const tgt = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position); tgt.z = 2 * zM - tgt.z;
  mirrorCam.up.set(0, 1, 0); mirrorCam.lookAt(tgt); mirrorCam.updateMatrixWorld(); mirrorCam.updateProjectionMatrix();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  mirrorMat.uniforms.tm.value.copy(bias).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  mirrorMesh.visible = false;
  renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -(zM + 0.02))];
  renderer.setRenderTarget(mirrorRT); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null);
  renderer.clippingPlanes = []; mirrorMesh.visible = true;
}
// ---------------- TV (politician studio) ----------------
const tvScene = new THREE.Scene(), tvCam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
const tvRT = new THREE.WebGLRenderTarget(960, 540, { samples: 4 }); tvRT.texture.colorSpace = THREE.SRGBColorSpace;{
  tvScene.background = new THREE.Color("#173a8a");
  tvScene.add(new THREE.HemisphereLight("#ffffff", "#334", 1.6));
  const d = new THREE.DirectionalLight("#fff", 2.2); d.position.set(4, 8, 10); tvScene.add(d);
  tvScene.environment = scene.environment;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ map: cvTex(512, 256, (g, w, h) => { g.fillStyle = "#1b3f95"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#c62828" : "#f5f5f5"; g.fillRect(0, 150 + i * 12, w, 12); } g.fillStyle = "#fff"; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(30 + (i % 10) * 48, 30 + Math.floor(i / 10) * 36, 7, 0, 7); g.fill(); } }) }));
  back.position.set(0, 5, -4); tvScene.add(back);
  const pod = rbm(3.4, 3.4, 1.7, sm("#5b3a22"), 0.1); pod.position.set(0, 1.7, 1.4); tvScene.add(pod);
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), sm("#e8c547", { metalness: 0.4 })); seal.position.set(0, 2.2, 2.26); tvScene.add(seal);
  for (const s of [-1, 1]) { const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), sm("#222")); mic.position.set(s * 0.45, 3.7, 1.2); mic.rotation.set(0.5, 0, -s * 0.2); tvScene.add(mic); }
  const lower = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.45), new THREE.MeshBasicMaterial({ map: cvTex(1024, 140, (g, w, h) => { g.fillStyle = "#c40f0f"; g.fillRect(0, 0, 300, h); g.fillStyle = "#fff"; g.fillRect(300, 0, w - 300, h); g.font = "bold 54px sans-serif"; g.fillText("DIRECT", 70, 92); g.fillStyle = "#111"; g.font = "bold 50px sans-serif"; g.fillText("\"JAMAIS MENTI !\"", 330, 92); }), toneMapped: false }));
  tvScene.userData.lower = lower; tvScene.add(lower);
  tvScene.add(politician.root);
}
// ---------------- lighting presets ----------------
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  if (REF.billHouse) REF.billHouse.visible = mode === "night";
  if (setName === "mega") { scene.background = new THREE.Color("#1a2350"); hemi.color.set("#8ea0e0"); hemi.groundColor.set("#2a3040"); hemi.intensity = 0.5; key.intensity = 0.35; key.color.set("#a8bcff"); key.position.set(x - 20, 45, 30); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.18; renderer.toneMappingExposure = 1.0; return; }
  if (setName === "street") {
    if (REF.sky) { REF.sky.material.map = REF.skyTex[mode] || REF.skyTex.day; REF.sky.material.needsUpdate = true; }
    if (mode === "night") { scene.background = new THREE.Color("#1a2350"); hemi.color.set("#8ea0e0"); hemi.groundColor.set("#2a3040"); hemi.intensity = 0.75; key.intensity = 0.6; key.color.set("#a8bcff"); key.position.set(x - 20, 45, 30); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 1.1; return; }
    if (mode === "morning") { scene.background = new THREE.Color("#ffd2a0"); hemi.color.set("#ffe8cc"); hemi.groundColor.set("#8a9a60"); hemi.intensity = 1.25; key.intensity = 2.6; key.color.set("#ffc890"); key.position.set(x - 40, 25, 30); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.0; return; }
    scene.background = new THREE.Color("#8fd0ff"); hemi.color.set("#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.3;
    key.intensity = 2.9; key.color.set("#fff3dc"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}
// ---------------- helpers for shots ----------------
const X = { street: 0, class: 100, house: 300, bath: 400, bed: 500, mega: 600 };
function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function sitOn(ch, chair, ry, s = 1, fwd = 0.25) {
  if (!chair.userData.seat) chair.userData.seat = seatOf(chair);
  const st = chair.userData.seat;
  ch.root.visible = true; ch.root.scale.setScalar(s); ch.scale = s; ch.root.rotation.y = ry;
  ch.root.position.set(st.x + Math.sin(ry) * fwd, st.y + 0.47 * s - 2 * s, st.z + Math.cos(ry) * fwd);
  ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2;
  return ch;
}
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const plates = { a: 0, b: 0 };
// ---------------- SHOTS (ZÉRO HABITANT) ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
const wave = (ch, lt, side = 1) => { const a = ch.arms[side]; a.rotation.set(-2.7, 0, (side ? 0.6 : -0.6) + Math.sin(lt * 10) * 0.25); };
const heroAt = (x, z, ry, lt, face) => { put(hero, "street", x, 0.3, z, ry, 0.8); idle(hero, lt); if (face) hero.face(face); };
const benchSit = (lt, face) => { sitOn(hero, REF.bench, Math.PI, 0.8); idle(hero, lt, 0.5); hero.face(face); hero.arms[0].rotation.x = hero.arms[1].rotation.x = -0.5; };
const G = (p0, l0, p1, l1, ease) => (u) => { const k = ease ? ease(u) : u; return { pos: V(p0[0] + 600, p0[1], p0[2]).lerp(V(p1[0] + 600, p1[1], p1[2]), k), look: V(l0[0] + 600, l0[1], l0[2]).lerp(V(l1[0] + 600, l1[1], l1[2]), k) }; };
const jump = (lt) => { hero.root.position.y += Math.abs(Math.sin(lt * 7)) * 0.7; hero.arms[0].rotation.set(-2.6, 0, -0.7); hero.arms[1].rotation.set(-2.6, 0, 0.7); };
const stand = (ch, x, z, ry, lt, face, s = 0.8, y = 0.3) => { put(ch, "street", x, y, z, ry, s); idle(ch, lt + x * 0.37); if (face) ch.face(face); };
const tag = (who, text, at = 0.05, size = 40) => ({ who, text, at, size });
const JOBC = [doc, cop, gend, pomp, zohra, ven, krys, vet, bank, rap];
const happy = { eyes: "happy", mouth: "grin" };
// 0 HOOK: the sign counts 0 -> 1 300 in one second
S(0, "street", "night", 40, C("street", [-16, 4.3, 16.5], [-16, 4.3, 2.2], [-16, 4.3, 14.5], [-16, 4.25, 2.2]), (lt) => {
  REF.litAll = 1; REF.setSign(Math.round(1300 * eout(seg(lt, 0.05, 1.1))), "OBJECTIF : 10 000");
});
// 1 "en une seule nuit": aerial, 1 300 lights pop on
S(c("en") - 0.1, "mega", "night", 46, (u) => { const a = -0.45 + u * 0.3; return { pos: V(600 + Math.sin(a) * 160, 115, Math.cos(a) * 160), look: V(600, 0, -10) }; }, (lt, d) => { REF.megaN = Math.round(1300 * eio(seg(lt, 0.0, d * 0.75))); });
// 2 "Hier, j'étais seul": alone on the bench, dark windows
S(c("hier") - 0.1, "street", "night", 44, F(hero, { d: 7.5, d1: 6.5, yaw: 0.45, dy: 0.9, ly: -0.2 }), (lt) => { REF.litAll = 0; benchSit(lt, { eyes: "sad", mouth: "flat" }); });
// 3 "Ce soir, 1 300 maisons sont allumées": low street of the giant town, all lit
S(c("soir") - 0.1, "mega", "night", 50, G([0, 16, 34], [0, 1, -30], [0, 12, 24], [0, 1, -30]), () => {});
// 4 "Et vous avez tous choisi un métier": the crowd in uniforms around the mayor
S(c("vous") - 0.25, "street", "day", 48, C("street", [3.6, 7.6, 19], [3.6, 2.8, 0], [3.6, 7.0, 16.5], [3.6, 2.8, 0]), (lt) => {
  REF.litH = [3]; REF.plate.rotation.y = Math.PI;
  [[doc, 0.5, -1.8, 0], [cop, 2.5, -1.8, 0], [gend, 4.5, -1.8, 0], [pomp, 6.5, -1.8, 0], [zohra, 8.5, -1.8, 0], [ven, 1.5, 1.6, 0.3], [krys, 3.0, 1.0, 0.3], [vet, 6.0, 1.0, 0.3], [rap, 7.5, 1.6, 0.3]].forEach(([ch, x, z, y], i) => { stand(ch, x, z, 0, lt, happy, 0.8, y); if (i % 2) wave(ch, lt + i); });
  stand(hero, 4.5, 3.4, 0, lt, { eyes: "sparkle", mouth: "grin" }); wave(hero, lt);
});
// 5..8 close-ups with name tags
const close = (word, ch, x, name, extra) => S(c(word) - 0.15, "street", "day", 40, F(ch, { d: 4.4, d1: 3.9, yaw: 0.25, dy: 0.25, ly: 0.2 }), (lt) => {
  stand(ch, x, 2.0, 0, lt, null); talk(ch, lt, happy, "grin"); if (extra) extra(lt); else wave(ch, lt);
  return [tag(ch, name, 0.05, 54)];
});
close("steevens", doc, 2.0, "Dr Steevens");
close("seence", cop, 9.0, "Seence", (lt) => { cop.arms[1].rotation.set(-2.9, 0, 0.5); });
close("agnide", gend, 16.0, "Agnide", (lt) => { gend.arms[1].rotation.set(-2.9, 0, 0.5); });
close("sebastien", pomp, 27.0, "Sébastien");
// 9 "Zohra tient la boulangerie": bakery OUVERT
S(c("zohra") - 0.15, "street", "day", 42, C("street", [-5.2, 4.6, 6.5], [-8.4, 3.4, -6.5], [-5.8, 4.4, 5.2], [-8.4, 3.4, -6.5]), (lt) => {
  REF.litH = [3]; REF.plate.rotation.y = Math.PI; stand(zohra, -9.0, -4.6, 0.3, lt, happy, 0.8, 0); wave(zohra, lt);
  return [tag(zohra, "Zohra", 0.05, 54)];
});
// 10 "Vénérée ouvre son institut, Queen Beauty"
S(c("veneree") - 0.15, "street", "day", 42, C("street", [-21, 6.4, 3.5], [-22, 5.0, -7.3], [-21.6, 4.6, 4.0], [-22.6, 3.4, -6]), (lt) => {
  REF.litH = [2, 3]; stand(ven, -21.6, -4.4, 0.2, lt, null, 0.8, 0); talk(ven, lt, happy, "grin"); wave(ven, lt);
  return [tag(ven, "Vénérée", 0.25, 54)];
});
// 11 "Et Krÿswënd lance sa marque de vêtements"
S(c("et", 2) - 0.1, "street", "day", 42, C("street", [24, 6.4, 3.5], [23, 5.0, -7.3], [23.4, 4.6, 4.0], [22.4, 3.4, -6]), (lt) => {
  REF.litH = [5]; stand(krys, 22.4, -4.4, -0.2, lt, { eyes: "squint", mouth: "smile" }, 0.8, 0); krys.arms[0].rotation.set(-0.4, 0, -0.9); krys.arms[1].rotation.set(-0.4, 0, 0.9);
  return [tag(krys, "Krÿswënd", 0.3, 54)];
});
// 12 "un vétérinaire, une banquière, un rappeur"
S(c("il") - 0.1, "street", "day", 46, C("street", [43, 6.0, 15], [43, 3.2, 0], [43, 5.6, 13.5], [43, 3.2, 0]), (lt) => {
  const t = c("il") - 0.1 + lt;
  stand(vet, 40.6, 2.0, 0.3, lt, happy); stand(bank, 43.0, 2.0, 0, lt, happy); stand(rap, 45.4, 2.0, -0.3, lt, happy);
  if (t > c("veterinaire") - 0.1) wave(vet, lt); if (t > c("banquiere") - 0.1) wave(bank, lt); if (t > c("rappeur") - 0.1) { rap.arms[1].rotation.set(-2.2, 0, 0.9); rap.arms[0].rotation.set(-1.2, 0, -0.6); }
  return [t > c("veterinaire") - 0.1 ? tag(vet, "Vétérinaire", 0, 34) : {}, t > c("banquiere") - 0.1 ? tag(bank, "Banquière", 0, 34) : {}, t > c("rappeur") - 0.1 ? tag(rap, "Rappeur", 0, 34) : {}];
});
// 13 "et beaucoup trop de présidents !"
S(c("et", 3) - 0.1, "street", "day", 46, C("street", [33, 6.5, 21], [33, 3.4, 2.2], [33, 6.0, 18.5], [33, 3.4, 2.2]), (lt) => {
  REF.setBoard("elect"); PRES.forEach((ch, i) => { stand(ch, 29.4 + i * 1.8, 3.4, 0, lt, { eyes: i % 2 ? "squint" : "happy", mouth: "grin" }); if (i % 2) wave(ch, lt + i * 0.3, 1); });
  return [tag(PRES[2], "MOI !", 0.2, 40), tag(PRES[0], "NON, MOI !", 0.6, 36)];
});
// 14 "Alors à 2 000 habitants, on fait une élection"
S(c("alors") - 0.1, "street", "day", 40, C("street", [33, 5.6, 19.5], [33, 5.6, 2.2], [33, 5.6, 18.3], [33, 5.6, 2.2]), () => { REF.setBoard("elect"); });
// 15 "Pour le nom de la ville… Zakiza Land, Badriwane, Kamituga"
S(c("pour") - 0.1, "street", "day", 40, C("street", [33, 5.6, 19.5], [33, 5.6, 2.2], [33, 5.6, 18.3], [33, 5.6, 2.2]), (lt) => {
  const t = c("pour") - 0.1 + lt; REF.setBoard("vote:" + (t >= c("kamituga") - 0.05 ? 2 : t >= c("badriwane") - 0.05 ? 1 : t >= c("zakiza") - 0.05 ? 0 : -1));
});
// 16 "Votez en commentaire !"
S(c("votez") - 0.1, "street", "day", 42, F(hero, { d: 4.6, d1: 4.0, yaw: -0.25, dy: 0.25, ly: 0.2 }), (lt) => {
  heroAt(29.0, 2.6, 0, lt, null); talk(hero, lt, { eyes: "sparkle", mouth: "grin" }, "grin"); hero.arms[1].rotation.set(-1.6, 0, 0.1);
  return [tag(hero, "VOTEZ !", 0.05, 64)];
});
// 17 "Mais quelqu'un m'a écrit": night, the lights go off one by one around the mayor
S(c("mais") - 0.1, "street", "night", 46, C("street", [-7, 9, 22], [-7, 3.5, -6], [-7, 8, 19], [-7, 3.5, -6]), (lt, d) => {
  REF.litAll = 1 - seg(lt, 0.1, d * 0.9); heroAt(-7, 2.4, 0, lt, { eyes: "open", mouth: "flat", brows: "sad" });
});
// 18 "« Et si c'est toi qui as disparu ? »": slow push on the scared mayor
S(c("et", 4) - 0.1, "street", "night", 38, F(hero, { d: 4.8, d1: 3.4, yaw: 0, dy: 0.2, ly: 0.2 }), (lt) => {
  heroAt(-7, 2.4, 0, lt, { eyes: "wide", mouth: "o", brows: "sad" }); hero.neck.rotation.y = Math.sin(lt * 3) * 0.15;
});
// 19 "Depuis, je n'arrive plus à dormir": alone on the bench, eyes open
S(c("depuis") - 0.1, "street", "night", 40, F(hero, { d: 4.2, d1: 3.7, yaw: 0.35, dy: 0.2, ly: 0.2 }), (lt) => { benchSit(lt, { eyes: "wide", mouth: "flat", brows: "sad" }); });
// 20 "Il reste 8 700 maisons": up over the giant town
S(c("il", 2) - 0.1, "mega", "night", 46, G([0, 70, 40], [0, 0, -6], [0, 150, 75], [0, 0, -10]), () => {});
// 21 "Abonne-toi…"
S(c("abonnetoi") - 0.1, "street", "night", 42, F(hero, { d: 4.6, d1: 4.0, yaw: 0.2, dy: 0.25, ly: 0.2 }), (lt) => {
  REF.litAll = 1; heroAt(8.5, 2.6, 0, lt, null); talk(hero, lt, { eyes: "sparkle", mouth: "grin" }, "grin"); wave(hero, lt);
  return [tag(hero, "Abonne-toi !", 0.1, 54)];
});
// 22 "et allume la tienne": one more house lights up
S(c("allume") - 0.25, "mega", "night", 44, G([4.5, 23, 17], [4.6, 1.5, -3.5], [4.5, 19.5, 13.5], [4.6, 1.5, -3.5]), (lt) => { REF.megaN = lt > 0.7 ? 1301 : 1300; });
SH.sort((a, b) => a.t - b.t);
// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"]/g, ""), low = clean.toLowerCase();
    // KEEP_CASE: proper names (and "I" in English) keep a capital, every other word is lowercase
    const t = low === "mj" ? "M.J" : KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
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
  for (const k in SETS) SETS[k].visible = k === sh.set;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; ch.arms[0].visible = ch.arms[1].visible = true; }
  plates.a = 0; plates.b = 0;
  lightPreset(sh.set, sh.light);
  REF.litOn = 0; REF.sign.visible = true; REF.litH = []; REF.plate.rotation.y = 0; REF.setBoard("vote:-1"); REF.litAll = 0; REF.flagY = 19.9; REF.megaN = 1300; REF.setSign(0, "JOUR 1"); for (const sw of REF.swings) sw.rotation.x = Math.sin(t * 1.1) * 0.03; REF.ball.position.set(-3.5, 0.75, 1.6); REF.ball.rotation.set(0, 0, 0);
  const res = sh.fn(lt, d) || [];
  for (const gq of REF.glass) { const lit = Math.max(gq.i === 4 ? REF.litOn : 0, REF.litH.includes(gq.i) ? 1 : 0, clamp(REF.litAll * REF.glass.length - REF.glass.indexOf(gq), 0, 1)); gq.m.material.color.set(lit > 0.01 ? "#ffc85a" : "#1b2130"); gq.m.material.emissive.set("#ff9d1a"); gq.m.material.emissiveIntensity = 2.2 * lit; gq.m.material.metalness = 0.1; }
  for (const L of REF.shopLamps) L.l.intensity = REF.litH.includes(L.i) && sh.light === "night" ? 45 : 0;
  REF.litLamp.intensity = 40 * Math.max(REF.litOn, REF.litAll > 0.5 ? 1 : 0);
  REF.flag.position.y = REF.flagY; for (const m of REF.megaLit) m.count = REF.megaN;
  scene.fog = sh.set === "mega" ? (REF.fog ||= new THREE.FogExp2("#1a2350", 0.0035)) : null; camera.far = sh.set === "mega" ? 1500 : 500;
  { const P = REF.flag.geometry.attributes.position, B = REF.flagBase; for (let k = 0; k < P.count; k++) { const x0 = B[k * 3], y0 = B[k * 3 + 1]; P.setXYZ(k, x0, y0 - x0 * 0.04, Math.sin(x0 * 1.6 - t * 5) * 0.18 * (x0 / 4.2)); } P.needsUpdate = true; REF.flag.geometry.computeVertexNormals(); }
  const T0 = REF.tableTop + 0.07;
  REF.plateA.position.set(lerp(0, 0.9, plates.a), T0, lerp(-1.3, -0.2, plates.a));
  REF.plateB.position.set(-lerp(0, 0.6, plates.b), T0, lerp(1.3, 0.15, plates.b));
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) { ch.root.updateMatrixWorld(true); }
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
  for (const ch of vis) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (sh.set === "mega") REF.megaSky.position.set(camera.position.x - 600, camera.position.y, camera.position.z);
  key.target.updateMatrixWorld();
  if (sh.set === "house") {
    politician.reset(); politician.red(1); idle(politician, t, 1.2);
    politician.face({ eyes: "squint", mouth: Math.sin(t * 20) > 0 ? "grin" : "smile" }); politician.arms[1].rotation.set(-1.6 + Math.sin(t * 4) * 0.3, 0, -0.2);
    tvCam.position.set(0, 4.6, 9); tvCam.lookAt(0, 3.9, 0); tvCam.updateMatrixWorld();
    const L = tvScene.userData.lower; L.quaternion.copy(tvCam.quaternion); L.position.copy(tvCam.position).add(new THREE.Vector3(0, -0.85, -4).applyQuaternion(tvCam.quaternion));
    renderer.setRenderTarget(tvRT); renderer.render(tvScene, tvCam); renderer.setRenderTarget(null);
  }
  if (sh.set === "bath") renderMirror();
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b || !b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = b.tv ? project(V(313.4, 7.4, 4)) : project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  try { await Promise.all(["900 100px Montserrat", "800 100px Montserrat", "700 100px Montserrat"].map((f) => document.fonts.load(f))); } catch (e) {}
  await buildSets();
  const H = SETS.house;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ map: tvRT.texture, toneMapped: false }));
  scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; H.add(scr);
  mirrorMesh = new THREE.Mesh(new THREE.PlaneGeometry(REF.mirrorW, REF.mirrorH), mirrorMat); mirrorMesh.position.set(-1.5, REF.mirrorY, REF.mirrorZ); SETS.bath.add(mirrorMesh);
  REF.plateA.visible = REF.plateB.visible = false; if (REF.billHouse) REF.billHouse.visible = false;
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
