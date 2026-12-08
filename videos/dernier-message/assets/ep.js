// EPISODE "DERNIER MESSAGE" (FR) — complete furnished rooms, R6 avatars, limb collision, real mirror, TV render target.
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
import { loadModels, model, seatOf, topAt, room, picture, cvTex, planks, tiles, paint, setMode, resolveLimbs } from"./world.js";

const { W, cue, DUR } = window.EP;
// ===== EPISODE SETTINGS =====
const KEEP_CASE = new Set(["moussa", "aminata"]);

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
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4; Object.assign(key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); scene.add(key); scene.add(key.target);

// ---------------- characters ----------------
const wax = (c1, c2) => (g, w, h) => { g.fillStyle = c1; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(26 + x * 52 + (y % 2) * 26, 26 + y * 52, 14, 0, 7); g.fill(); } g.strokeStyle = c2; g.lineWidth = 6; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(26 + x * 52 + (y % 2) * 26, 26 + y * 52, 21, 0, 7); g.stroke(); } };
const pocket = (g, w, h) => { g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(150, 70, 56, 52); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(150, 70, 56, 6); g.fillStyle = "rgba(0,0,0,0.18)"; for (let i = 0; i < 5; i++) g.beginPath(), g.arc(w / 2, 40 + i * 44, 6, 0, 7), g.fill(); };
const moussa = makeChar({ skin: "#7b4b2a", hair: "short", hairColor: "#141210", shirtColor: "#d9a43a", pants: "#3b3f4a", shoes: "#3a2a1a", shirt: pocket, seed: 21 });
const aminata = makeChar({ skin: "#6b3f24", hair: "bun", hairColor: "#17100c", lashes: true, shirtColor: "#2a8f7a", pants: "#23705f", shoes: "#c9a227", shirt: wax("#f2c14e", "#e8603c"), seed: 22 });
const aminataRed = makeChar({ skin: "#6b3f24", hair: "bun", hairColor: "#17100c", lashes: true, shirtColor: "#d62c2c", pants: "#c22424", shoes: "#2a1a1a", seed: 22,
 shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(w / 2 - 60, 0); g.lineTo(w / 2, 60); g.lineTo(w / 2 + 60, 0); g.fill(); g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, 150, w, 14); } });
const aminataGown = makeChar({ skin: "#6b3f24", hair: "bun", hairColor: "#17100c", lashes: true, shirtColor: "#a9d6ea", pants: "#a9d6ea", shoes: "#ffffff", seed: 22,
 shirt: (g, w, h) => { g.fillStyle = "rgba(40,90,140,0.28)"; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) { g.beginPath(); g.arc(16 + x * 32, 16 + y * 32, 5, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.fillRect(w / 2 - 60, 0, 120, 14); } });
const coat = (g, w, h) => { g.fillStyle = "#e7ebee"; g.fillRect(w / 2 - 4, 40, 8, h); g.fillStyle = "#3a6fb0"; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, 70); g.lineTo(w / 2 + 50, 0); g.fill();
 g.strokeStyle = "#333"; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2 - 54, 6); g.quadraticCurveTo(w / 2 - 70, 140, w / 2 - 20, 160); g.stroke(); g.fillStyle = "#999"; g.beginPath(); g.arc(w / 2 - 16, 162, 14, 0, 7); g.fill();
 g.fillStyle = "#cfd6dc"; g.fillRect(150, 66, 60, 50); g.fillStyle = "#3a6fb0"; g.fillRect(162, 56, 6, 30); g.fillStyle = "#d33"; g.fillRect(176, 52, 6, 34); };
const doctor = makeChar({ skin: "#8a5a3c", hair: "slick", hairColor: "#111", glasses: true, shirtColor: "#f6f8fa", pants: "#2f4a6a", shoes: "#222", shirt: coat, seed: 31 });
const doctorHome = makeChar({ skin: "#8a5a3c", hair: "slick", hairColor: "#111", glasses: true, shirtColor: "#5a6f8e", pants: "#2f3440", shoes: "#222", shirt: pocket, seed: 31 });
const fatou = makeChar({ skin: "#5e3720", hair: "long", hairColor: "#120c0a", lashes: true, shirtColor: "#8e3fb0", pants: "#2b2240", shoes: "#111", shirt: wax("#c58be0", "#f2c14e"), seed: 41 });
const baker = makeChar({ skin: "#e0b48a", hair: "short", hairColor: "#6b4a2a", shirtColor: "#ffffff", pants: "#5a5a62", shoes: "#333", seed: 51,
 shirt: (g, w, h) => { g.fillStyle = "#f3eee4"; g.fillRect(40, 60, w - 80, h - 60); g.strokeStyle = "#c9b99a"; g.lineWidth = 6; g.strokeRect(40, 60, w - 80, h - 60); g.fillStyle = "#c98a3a"; g.beginPath(); g.ellipse(w / 2, 150, 54, 20, -0.3, 0, 7); g.fill(); g.strokeStyle = "#8a5a22"; g.lineWidth = 4; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(w / 2 + i * 24 - 8, 140); g.lineTo(w / 2 + i * 24 + 8, 160); g.stroke(); } } });
const mayor = makeChar({ skin: "#c98e62", hair: "slick", hairColor: "#8a8a92", shirtColor: "#22283a", pants: "#22283a", shoes: "#111", seed: 52,
 shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2, 100); g.lineTo(w / 2 + 40, 0); g.fill(); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.75); for (const [i, c] of [[-1, "#2a4fb8"], [0, "#ffffff"], [1, "#d62c2c"]]) { g.fillStyle = c; g.fillRect(-200, i * 18 - 9, 400, 18); } g.restore(); } });
const mayorWife = makeChar({ skin: "#f0c49c", hair: "long", hairColor: "#c8502a", lashes: true, shirtColor: "#e05a7a", pants: "#4a3050", shoes: "#fff", seed: 53, shirt: (g, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(40 + i * 36, 60 + (i % 2) * 90, 10, 0, 7); g.fill(); } } });
const postman = makeChar({ skin: "#9a6640", hair: "curly", hairColor: "#1d1d1d", shirtColor: "#2f5fb0", pants: "#24365e", shoes: "#222", seed: 54,
 shirt: (g, w, h) => { g.fillStyle = "#f3c623"; g.fillRect(0, 150, w, 22); g.fillStyle = "#fff"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("COURRIER", w / 2, 120); g.strokeStyle = "#5a3a1a"; g.lineWidth = 12; g.beginPath(); g.moveTo(20, 0); g.lineTo(w - 30, h); g.stroke(); } });
const postmanWife = makeChar({ skin: "#e8b98e", hair: "bun", hairColor: "#e0a83a", lashes: true, shirtColor: "#f3c623", pants: "#3a5a9a", shoes: "#c33", seed: 55, shirt: wax("#ffffff", "#e8603c") });
const CH = [moussa, aminata, aminataRed, aminataGown, doctor, doctorHome, fatou, baker, mayor, mayorWife, postman, postmanWife];
for (const ch of CH) scene.add(ch.root);
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
// pale(k): the skin loses its colour (Aminata "devenue toute pâle")
function pale(ch, k) { ch.skin.color.copy(ch.skinBase).lerp(new THREE.Color("#b3a294"), clamp(k, 0, 1) * 0.42); ch.skin.emissiveIntensity = 0; }

// ---- held props ----
function mkHammer() {
 const g = new THREE.Group();
 const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.3, 14), sm("#9a6a3a", { roughness: 0.6 })); handle.position.y = -0.85; handle.castShadow = true; g.add(handle);
 const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.8, 14), sm("#202024", { roughness: 0.8 })); grip.position.y = 0.0; g.add(grip);
 const head = rbm(0.42, 0.42, 1.25, sm("#8d939b", { metalness: 0.8, roughness: 0.3 }), 0.08); head.position.set(0, -2.05, 0.15); g.add(head);
 const claw = rbm(0.3, 0.3, 0.55, sm("#8d939b", { metalness: 0.8, roughness: 0.3 }), 0.06); claw.position.set(0, -1.95, -0.6); claw.rotation.x = -0.4; g.add(claw);
 return g;
}
function phoneScreenTex(kind) {
 return cvTex(360, 720, (g, w, h) => {
   const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1c2333"); gr.addColorStop(1, "#0e1320"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
   g.fillStyle = "#fff"; g.font = "bold 22px sans-serif"; g.textAlign = "left"; g.fillText("21:47", 22, 34); g.textAlign = "right"; g.fillText("76%", w - 20, 34);
   g.fillStyle = "#2a3248"; g.fillRect(0, 50, w, 92); g.fillStyle = "#7a8496"; g.beginPath(); g.arc(56, 96, 30, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("?", 56, 110);
   g.textAlign = "left"; g.font = "bold 28px sans-serif"; g.fillText("Numéro inconnu", 100, 92); g.fillStyle = "#9aa6bd"; g.font = "20px sans-serif"; g.fillText("+221 •• ••• •• ••", 100, 122);
   const bubble = (y, lines, size = 27) => { const bh = 26 + lines.length * (size + 8); g.fillStyle = "#3b4560"; g.beginPath(); g.roundRect(20, y, w - 70, bh, 22); g.fill(); g.fillStyle = "#fff"; g.font = `bold ${size}px sans-serif`; lines.forEach((l, i) => g.fillText(l, 38, y + 18 + size + i * (size + 8))); return y + bh + 14; };
   const photo = (y) => { g.fillStyle = "#3b4560"; g.beginPath(); g.roundRect(20, y, 250, 200, 22); g.fill(); g.fillStyle = "#14203a"; g.fillRect(32, y + 12, 226, 176); g.fillStyle = "#e8d9b0"; g.fillRect(150, y + 40, 80, 148); g.fillStyle = "#ffcf6a"; g.fillRect(160, y + 52, 60, 120); g.fillStyle = "#d62c2c"; g.fillRect(110, y + 100, 34, 70); g.fillStyle = "#6b3f24"; g.beginPath(); g.arc(127, y + 86, 16, 0, 7); g.fill(); g.fillStyle = "#17100c"; g.beginPath(); g.arc(127, y + 66, 9, 0, 7); g.fill(); g.fillStyle = "#5a6f8e"; g.fillRect(178, y + 96, 30, 76); g.fillStyle = "#8a5a3c"; g.beginPath(); g.arc(193, y + 82, 14, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(32, y + 12, 226, 176); return y + 214; };
   let y = 168;
   if (kind === "incoming") { g.fillStyle = "#9aa6bd"; g.font = "bold 24px sans-serif"; g.fillText("Nouveau message", 24, y + 20); y = bubble(y + 44, ["• • •"], 34); }
   if (kind === "msg" || kind === "msgPhoto" || kind === "msg3") { y = bubble(y, ["Sais-tu où est", "ta femme ?"], 30); }
   if (kind === "msgPhoto" || kind === "msg3") { y = photo(y); }
   if (kind === "msg3") { g.fillStyle = "#9aa6bd"; g.font = "20px sans-serif"; g.fillText("Jeudi suivant", 120, y + 8); y = bubble(y + 22, ["Sais-tu où est", "ta femme ?"], 30); y = photo(y); }
   if (kind === "final") { g.fillStyle = "#9aa6bd"; g.font = "20px sans-serif"; g.fillText("Maintenant", 140, y + 6); y = bubble(y + 22, ["Maintenant,", "demande-leur", "pourquoi ils", "s'embrassaient."], 31); }
 });
}
const PHONE_TEX = {};
function mkPhone() {
 const g = new THREE.Group();
 const body = rbm(0.62, 1.2, 0.09, sm("#15161a", { roughness: 0.3, metalness: 0.4 }), 0.04); g.add(body);
 const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.08), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })); scr.position.z = 0.047; g.add(scr);
 g.userData.screen = scr; return g;
}
function setScreen(ph, kind) { PHONE_TEX[kind] = PHONE_TEX[kind] || phoneScreenTex(kind); ph.userData.screen.material.map = PHONE_TEX[kind]; ph.userData.screen.material.needsUpdate = true; }
// Moussa's hammer + phone (shown per shot through ch.extras)
const hammer = mkHammer(); hammer.position.set(0, -1.8, 0.05); hammer.scale.setScalar(0.8); moussa.arms[1].add(hammer); moussa.extras.hammer = hammer;
const mPhone = mkPhone(); mPhone.position.set(0, -2.05, 0.42); mPhone.rotation.set(-Math.PI / 2, 0, 0); mPhone.scale.setScalar(0.85); moussa.arms[0].add(mPhone); moussa.extras.phone = mPhone;
const fPhone = mkPhone(); fPhone.position.set(0, -2.05, 0.42); fPhone.rotation.set(-Math.PI / 2, 0, 0); fPhone.scale.setScalar(0.85); fatou.arms[1].add(fPhone); fatou.extras.phone = fPhone;
const syringe = new THREE.Group(); {
 const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 14), sm("#e8f4ff", { transparent: true, opacity: 0.75, roughness: 0.1 })); barrel.rotation.x = Math.PI / 2; syringe.add(barrel);
 const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 12), sm("#ffd94a", { roughness: 0.2 })); liq.rotation.x = Math.PI / 2; liq.position.z = 0.15; syringe.add(liq);
 const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), sm("#d9dde2", { metalness: 1, roughness: 0.2 })); needle.rotation.x = Math.PI / 2; needle.position.z = 0.7; syringe.add(needle);
 const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), sm("#ffffff")); plunger.rotation.x = Math.PI / 2; plunger.position.z = -0.65; syringe.add(plunger);
 const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14), sm("#ffffff")); cap.rotation.x = Math.PI / 2; cap.position.z = -0.9; syringe.add(cap);
}
syringe.position.set(0, -2.1, 0.45); syringe.rotation.x = -Math.PI / 2; syringe.scale.setScalar(1.3); doctor.arms[1].add(syringe); doctor.extras.syringe = syringe;
const pot = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.8, 20), sm("#c0c4ca", { metalness: 0.8, roughness: 0.25 })); pot.add(b); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.5, 10), sm("#c0c4ca", { metalness: 0.8, roughness: 0.25 })); sp.position.set(0, 0.2, 0.42); sp.rotation.x = 1.0; pot.add(sp); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.33, 16, 8, 0, 7, 0, 1.2), sm("#2a2a2e")); lid.position.y = 0.38; pot.add(lid); }
pot.position.set(0, -2.15, 0.35); aminata.arms[1].add(pot); aminata.extras.pot = pot;


// ---------------- sets ----------------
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
 const r = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 32), sm("#c9a86a", { metalness: 0.6, roughness: 0.3
})); r.rotation.x = Math.PI / 2; r.position.set(x, h - 0.3, z); set.add(r);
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
   const grassT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#68be47"; g.fillRect(0, 0, w, h); let s = 2; const r= () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1600; i++) { g.fillStyle = r() >0.5 ? "#5db23f" : "#78cf55"; g.fillRect(r() * w, r() * h, 3, 7); } }, [60, 40]);
   const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; S.add(grass);
   const roadT = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); let s = 3; const r= () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = "#f2d24b"; for(let i = 0; i < 4; i++) g.fillRect(i * 128 + 24, h / 2 - 4, 72, 8); }, [40, 1]);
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
       const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3
})); gl.position.set(wx, wy, 4.69); h.add(gl);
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
     for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k% 2) * 1.2, Math.cos(k * 2.1) * 1.2); b.castShadow = true; t.add(b); }
     const lp = new THREE.Group(); lp.position.set(tx + 7, 0, 3.6); S.add(lp);
     const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
     const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
     const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
   }
   const car = new THREE.Group(); car.position.set(14, 0, 8); S.add(car);
   const cb = rbm(8, 1.8, 3.6, sm("#e8473a", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
   const ct = rbm(4.6, 1.5, 3.3, sm("#e8473a", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
   const cw = rbm(4.3, 1.1, 3.36, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.4); cw.position.set(-0.4, 3.0, 0); car.add(cw);
   for (const [x, z] of [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), sm("#1d1d1f")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.75, z); wh.castShadow = true; car.add(wh); }
   // --- night additions: night sky, warm street lamps, lit windows ---
   REF.skyDay = sky.material.map;
   REF.skyNight = cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#070c24"); gr.addColorStop(0.55, "#16234f"); gr.addColorStop(1, "#2c3d70"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
   REF.sky = sky;
   for (let i = 0; i < 8; i++) lamp(S, -46 + i * 15 + 7, 6.4, 3.6, "#ffcf8a", 90, 26, ["night"]);
   for (let i = 0; i < 9; i++) lamp(S, -52 + i * 15 - 2.4, 3.2, -5.6, "#ffd9a0", 35, 12, ["night"]);
   // friend's porch light (house #4 at x = 8, door at x = 5.6)
   const pl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), sm("#fff3c4", { emissive: "#ffd27a", emissiveIntensity: 2 })); pl.position.set(5.6, 4.6, -7.25); S.add(pl);
   lamp(S, 5.6, 4.4, -6.4, "#ffd08a", 60, 14, ["night"]);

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
     const toast = rbm(0.42, 0.1, 0.42, sm("#d9a55a"), 0.06); toast.position.set(0.2, 0.14, 0.35); toast.rotation.y= 0.5; g.add(toast); return g; };
   REF.plateA = mkPlate(); REF.plateB = mkPlate(); S.add(REF.plateA); S.add(REF.plateB);
   const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
   for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.1, REF.tableTop + 0.02, z); S.add(f); }
   for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
   const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
   for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) *0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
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
   picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, (g, w, h) => { g.fillStyle = "#f6e7c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#bfe0f5"; g.fillRect(0, 0, w, h * 0.6); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(140, 70); g.lineTo(110, 190); g.lineTo(190, 190); g.fill(); g.fillStyle = "#6b3f24"; g.beginPath(); g.arc(150, 62, 17, 0, 7); g.fill(); g.fillStyle = "#fff"; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(160, 70, 22, 34, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = "#22283a"; g.fillRect(70, 80, 40, 110); g.fillStyle = "#7b4b2a"; g.beginPath(); g.arc(90, 62, 18, 0, 7); g.fill(); g.fillStyle = "#141210"; g.fillRect(74, 42, 32, 10); g.fillStyle = "#ff6f91"; g.beginPath(); g.arc(125, 130, 12, 0, 7); g.fill(); g.fillStyle = "#6b4a2f"; g.font = "bold 22px Georgia, serif"; g.textAlign = "center"; g.fillText("Moussa & Aminata", w / 2, 222); }, "#d4b25a");
   picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#e9f5e1"; g.fillRect(0, 0, w, h); g.fillStyle= "#4caf50"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 90, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2e7d32"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h - 30); g.lineTo(w / 2, 40); g.stroke(); });
   const clockFace = (hh, mm) => cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) *Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
     const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2; g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke(); g.fillStyle = "#c33"; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
   REF.clockDay = clockFace(7, 30); REF.clockNight = clockFace(2, 0);
   REF.clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), sm("#fff", { map: REF.clockDay })); REF.clock.position.set(-14.62, 8.2, 2); REF.clock.rotation.y = Math.PI / 2; S.add(REF.clock);
   const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 10, 40), sm("#6b4a2f")); ring.position.copy(REF.clock.position); ring.rotation.y = Math.PI / 2; S.add(ring);
 }

 // ================= CAFE (village café) =================
 {
   const S = addSet("cafe", 600);
   const floorM = new THREE.MeshStandardMaterial({ map: tiles("#efe6d6", "#3a3a40", 8, "#cfc6b3", [5, 4]), roughness: 0.4 });
   const wallM = new THREE.MeshStandardMaterial({ map: paint("#f2d7a6", [1, 1], "stripes"), roughness: 0.85 });
   const lowM = new THREE.MeshStandardMaterial({ map: planks("#7a4b2a", "#6a3f22", [1, 1]), roughness: 0.6 });
   room(S, { cx: 0, cz: 0, w: 26, d: 20, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 4, trim: "#5a3a22",
     openings: [{ wall: "S", at: -6, w: 6, h: 5, y0: 3.2, kind: "window", curtains: "#c0392b" }, { wall: "S", at: 6, w: 6, h: 5, y0: 3.2, kind: "window", curtains: "#c0392b" },
       { wall: "W", at: 2, w: 5, h: 5, y0: 3.2, kind: "window", curtains: "#c0392b" }, { wall: "E", at: 4, w: 3.8, h: 8, y0: 0, kind: "door", color: "#8a5a32" }] });
   const kz = -10 + 1.96;
   for (const x of [-9.5, -5.76, -2.02, 1.72]) model(S, "kitchenCabinet", { s: 8.7, x, z: kz, solid: true, colors: { wood: "#7a4b2a" } });
   model(S, "kitchenCoffeeMachine", { s: 8.7, x: -5.4, y: 3.92, z: kz - 0.4 });
   model(S, "kitchenCoffeeMachine", { s: 8.7, x: -2.2, y: 3.92, z: kz - 0.4 });
   // bottles shelf
   const shelf = rbm(12, 0.25, 1.0, sm("#6a3f22"), 0.05); shelf.position.set(-4, 7.2, -9.4); S.add(shelf);
   for (let i = 0; i < 12; i++) { const col = ["#2e7d32", "#8d6e63", "#c62828", "#f9a825", "#1565c0"][i % 5]; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.0 + (i % 3) * 0.2, 14), sm(col, { roughness: 0.15, transparent: true, opacity: 0.85 })); b.position.set(-9.3 + i * 0.95, 7.85 + (i % 3) * 0.1, -9.4); S.add(b); }
   for (let i = 0; i < 6; i++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.42, 18), sm("#ffffff", { roughness: 0.25 })); cup.position.set(-8 + i * 1.2, 4.12, kz + 0.4); S.add(cup); }
   picture(S, 6.5, 7.6, -9.95, 0, 5.2, 2.6, (g, w, h) => { g.fillStyle = "#2b2f2a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 44px 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText("CAFÉ DE LA PLACE", w / 2, 60); g.font = "32px 'Comic Sans MS', cursive"; g.fillText("Café ...... 1€", w / 2, 120); g.fillText("Thé ...... 1€", w / 2, 165); g.fillText("Croissant ...... 1€", w / 2, 210); }, "#5a3a22");
   picture(S, 12.95, 7.4, -4.5, -Math.PI / 2, 3, 2.2, (g, w, h) => { g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.fillRect(0, h * 0.65, w, h); g.fillStyle = "#fff3b0"; g.fillRect(60, 70, 120, 90); g.fillStyle = "#b9473f"; g.beginPath(); g.moveTo(50, 70); g.lineTo(120, 20); g.lineTo(190, 70); g.fill(); }, "#5a3a22");
   // tables (friends' table A + table B)
   const tA = model(S, "tableCloth", { w: 8.6, x: 3, z: 2.5, solid: true, colors: { carpet: "#f4efe4" } });
   REF.cafeTop = topAt(tA, 603, 2.5);
   REF.cafeChairs = [
     model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 3, z: 2.5 - 3.7, ry: 0, colors: { carpet: "#c0392b" } }),
     model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 3 - 5.6, z: 2.5, ry: Math.PI / 2, colors: { carpet: "#c0392b" } }),
     model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 3 + 5.6, z: 2.5, ry: -Math.PI / 2, colors: { carpet: "#c0392b" } }),
   ];
   model(S, "tableCloth", { w: 7, x: -8, z: 5.5, solid: true, colors: { carpet: "#f4efe4" } });
   model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -8, z: 5.5 - 3.3, ry: 0, colors: { carpet: "#c0392b" } });
   model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -8, z: 5.5 + 3.3, ry: Math.PI, colors: { carpet: "#c0392b" } });
   for (const [x, z] of [[1.6, 1.4], [4.6, 2.2], [2.6, 3.6], [-8.6, 5.0]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.45, 18), sm("#ffffff", { roughness: 0.25 })); cup.position.set(x, REF.cafeTop + 0.23, z); cup.castShadow = true; S.add(cup); const cf = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), sm("#4a2c1a")); cf.rotation.x = -Math.PI / 2; cf.position.set(x, REF.cafeTop + 0.44, z); S.add(cf); const sau = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 20), sm("#ffffff")); sau.position.set(x, REF.cafeTop + 0.02, z); S.add(sau); }
   model(S, "pottedPlant", { h: 5.5, x: 11.8, z: 8.6 });
   model(S, "pottedPlant", { h: 5.5, x: -11.8, z: -2 });
   model(S, "coatRackStanding", { h: 6.8, x: 11.6, z: 0.6 });
   pendant(S, 3, 2.5, 12, "#e8a040"); pendant(S, -8, 5.5, 12, "#e8a040"); pendant(S, -4, -6.5, 12, "#e8a040");
   lamp(S, 3, 8.6, 2.5, "#ffd9a0", 110, 30, ["night", "day"]); lamp(S, -6, 8.6, -5, "#ffd9a0", 80, 26, ["night", "day"]);
 }

 // ================= FRIEND'S HOUSE: exam room (N) + hallway (S) =================
 {
   const S = addSet("clinic", 700);
   const eFloor = new THREE.MeshStandardMaterial({ map: tiles("#eef3f6", "#dde7ee", 8, "#c4ced6", [4, 3]), roughness: 0.3 });
   const eWall = new THREE.MeshStandardMaterial({ map: paint("#e6f1f3", [1, 1]), roughness: 0.8 });
   const eLow = new THREE.MeshStandardMaterial({ map: paint("#b9dce3", [1, 1]), roughness: 0.6 });
   room(S, { cx: 0, cz: -5, w: 18, d: 10, h: 12, floor: eFloor, wall: eWall, low: eLow, lowH: 3.6, trim: "#ffffff",
     openings: [{ wall: "N", at: 4.5, w: 4.6, h: 4.6, y0: 4, kind: "window", curtains: "#7fb7c9" }, { wall: "S", at: 0, w: 3.8, h: 8, y0: 0, kind: "door", color: "#f2ede4" }],
     onDoor: (h) => { REF.door = h; } });
   const hFloor = new THREE.MeshStandardMaterial({ map: planks("#a8743f", "#8c5f33", [5, 2]), roughness: 0.45 });
   const hWall = new THREE.MeshStandardMaterial({ map: paint("#d9c3a4", [1, 1], "stripes"), roughness: 0.85 });
   const hLow = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
   room(S, { cx: 0, cz: 5.6, w: 22, d: 10, h: 12, floor: hFloor, wall: hWall, low: hLow, lowH: 3.6, trim: "#ffffff",
     openings: [{ wall: "N", at: 0, w: 3.8, h: 8, y0: 0, kind: "gap" }, { wall: "W", at: 6, w: 3.8, h: 8, y0: 0, kind: "door", color: "#8a5a32" }, { wall: "S", at: -5, w: 4, h: 4.4, y0: 4, kind: "window", curtains: "#a0522d" }] });
   // exam room: exam bed, IV stand, cabinet, analyses on a small table
   REF.examBed = model(S, "bedSingle", { w: 5.8, sy: 1.5, x: -5.6, z: -6.2, ry: 0, colors: { carpet: "#e8f4f8", carpetWhite: "#ffffff" } });
   const iv = new THREE.Group(); iv.position.set(-8.2, 0, -2.6); S.add(iv);
   const ivp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8, 10), sm("#d9dde2", { metalness: 0.9, roughness: 0.2 })); ivp.position.y = 4; iv.add(ivp);
   for (let i = 0; i < 4; i++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), sm("#d9dde2", { metalness: 0.9 })); leg.rotation.z = Math.PI / 2; leg.rotation.y = i * Math.PI / 2; leg.position.y = 0.15; iv.add(leg); }
   const bag = rbm(0.8, 1.1, 0.25, sm("#e8f6ff", { transparent: true, opacity: 0.8, roughness: 0.1 }), 0.15); bag.position.set(0.35, 7.2, 0); iv.add(bag);
   const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4, 6), sm("#e8f6ff")); tube.position.set(0.4, 4.8, 0.2); tube.rotation.z = 0.12; iv.add(tube);
   model(S, "bookcaseClosedWide", { h: 7.5, x: 9 - 1.15, z: -6, ry: -Math.PI / 2, colors: { wood: "#f4f4f4" } });
   const crossT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d62c2c"; g.fillRect(48, 18, 32, 92); g.fillRect(18, 48, 92, 32); });
   const kit = rbm(2.2, 1.6, 0.6, sm("#ffffff", { map: crossT }), 0.1); kit.position.set(0, 8.6, -9.6); S.add(kit);
   const tbl = model(S, "tableCloth", { w: 5, sy: 1.6, x: 5.4, z: -4.6, solid: true, colors: { carpet: "#ffffff" } });
   REF.examTop = topAt(tbl, 705.4, -4.6);
   const repT = cvTex(320, 420, (g, w, h) => { g.fillStyle = "#fdfdf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d3d6b"; g.font = "bold 30px sans-serif"; g.fillText("ANALYSES", 24, 46); g.fillStyle = "#333"; g.font = "bold 20px sans-serif"; g.fillText("Patient : MOUSSA D.", 24, 84); g.fillStyle = "#999"; for (let i = 0; i < 5; i++) g.fillRect(24, 104 + i * 18, 240 - (i % 2) * 60, 6);
     g.fillStyle = "#b8b0a8"; g.beginPath(); g.ellipse(100, 260, 46, 70, 0.2, 0, 7); g.fill(); g.fillStyle = "#a33"; g.beginPath(); g.ellipse(216, 260, 46, 70, -0.2, 0, 7); g.fill(); g.fillStyle = "#555"; g.font = "bold 18px sans-serif"; g.fillText("REIN G.", 66, 350); g.fillText("REIN D.", 182, 350);
     g.save(); g.translate(150, 392); g.rotate(-0.08); g.strokeStyle = "#d50000"; g.lineWidth = 5; g.strokeRect(-130, -22, 260, 40); g.fillStyle = "#d50000"; g.font = "bold 21px sans-serif"; g.textAlign = "center"; g.fillText("GREFFE URGENTE", 0, 6); g.restore(); });
   const don = cvTex(320, 420, (g, w, h) => { g.fillStyle = "#fdfdf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d3d6b"; g.font = "bold 28px sans-serif"; g.fillText("DONNEUR", 24, 46); g.fillStyle = "#333"; g.font = "bold 20px sans-serif"; g.fillText("Aminata D.", 24, 84); g.fillStyle = "#999"; for (let i = 0; i < 7; i++) g.fillRect(24, 110 + i * 22, 250 - (i % 3) * 50, 6); g.fillStyle = "#2e7d32"; g.font = "bold 34px sans-serif"; g.fillText("COMPATIBLE ✓", 24, 330); });
   REF.papers = new THREE.Group(); REF.papers.position.set(5.4, REF.examTop + 0.02, -4.6); S.add(REF.papers);
   const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.02, 2.1), sm("#fff", { map: repT, roughness: 0.9 })); p1.position.set(-0.5, 0.01, 0.1); p1.rotation.y = 0.12; REF.papers.add(p1);
   const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.02, 2.1), sm("#fff", { map: don, roughness: 0.9 })); p2.position.set(0.9, 0.03, -0.1); p2.rotation.y = -0.18; REF.papers.add(p2);
   for (let i = 0; i < 4; i++) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 10), sm(["#c62828", "#c62828", "#ffd94a", "#7fb7c9"][i], { roughness: 0.2 })); tb.position.set(4.6 + i * 0.25, REF.examTop + 0.37, -2.6); S.add(tb); }
   picture(S, -4.5, 7.2, -9.95, 0, 3, 3.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d3d6b"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("LE REIN", w / 2, 40); g.fillStyle = "#b5443a"; g.beginPath(); g.ellipse(w / 2 - 50, 170, 44, 76, 0.25, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2 + 50, 170, 44, 76, -0.25, 0, 7); g.fill(); g.strokeStyle = "#3a6fb0"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 30, 230); g.lineTo(w / 2, 280); g.lineTo(w / 2 + 30, 230); g.stroke(); }, "#ffffff");
   ceilingLight(S, -3, -5, 12); ceilingLight(S, 4, -5, 12);
   lamp(S, 0, 9.5, -5, "#f4fbff", 100, 34, ["night", "day", "morning"]);
   lamp(S, -6, 6, -3, "#fff1d6", 60, 18, ["night"]);
   // hallway: chair with the red dress, rug, frames, lamp table
   REF.dressChair = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -4.2, z: 1.9, ry: 0, colors: { carpet: "#e6dccb" } });
   { const st = seatOf(REF.dressChair); const dm = sm("#d62c2c", { roughness: 0.7 }); const lay = rbm(2.0, 0.22, 1.9, dm, 0.1); lay.position.set(st.x - 700, st.y + 0.12, st.z + 0.1); S.add(lay);
     const hang = rbm(1.9, 2.6, 0.2, dm, 0.1); hang.position.set(st.x - 700, st.y + 1.3, st.z - 1.0); hang.rotation.x = -0.1; S.add(hang);
     const drape = rbm(1.9, 1.6, 0.2, dm, 0.1); drape.position.set(st.x - 700, st.y - 0.6, st.z + 1.1); drape.rotation.x = 0.15; S.add(drape); }
   model(S, "rugRectangle", { w: 14, x: 0, z: 6, colors: { carpet: "#7a3a4a", carpetDarker: "#5a2a3a" } });
   model(S, "sideTableDrawers", { h: 3.2, x: 6.5, z: 1.7 });
   model(S, "lampSquareTable", { h: 2.6, x: 6.5, y: 3.2, z: 1.6 });
   lamp(S, 6.5, 5.2, 2.6, "#ffcf8a", 55, 18, ["night"]);
   model(S, "coatRackStanding", { h: 6.8, x: 9.8, z: 9.2 });
   model(S, "pottedPlant", { h: 5, x: -9.8, z: 9.4 });
   picture(S, 4.2, 6.6, 0.75, 0, 2.6, 2, (g, w, h) => { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a5a3c"; g.fillRect(70, 80, 40, 90); g.fillStyle = "#8e3fb0"; g.fillRect(130, 80, 40, 90); g.fillStyle = "#5e3720"; g.beginPath(); g.arc(90, 64, 18, 0, 7); g.arc(150, 64, 18, 0, 7); g.fill(); }, "#5a3a22");
   picture(S, -8, 6.6, 10.55, Math.PI, 2.8, 2, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.beginPath(); g.moveTo(0, h); g.lineTo(90, 60); g.lineTo(180, h); g.fill(); }, "#5a3a22");
   ceilingLight(S, -4, 5.6, 12);
   // light leaking under the closed door (hallway side)
   REF.leak = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.4), new THREE.MeshBasicMaterial({ color: "#fff1c8", transparent: true, opacity: 0.45, toneMapped: false })); REF.leak.rotation.x = -Math.PI / 2; REF.leak.position.set(0, 0.02, 1.1); S.add(REF.leak);
 }
}

// ---------------- lighting presets ----------------
function lightPreset(setName, mode) {
 const S = SETS[setName], x = S.userData.x;
 setMode(mode);
 for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
 if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
 if (REF.sky) REF.sky.material.map = mode === "night" ? REF.skyNight : REF.skyDay;
 if (setName === "street") {
   if (mode === "night") {
     scene.background = new THREE.Color("#0b1430"); hemi.color.set("#7d90cc"); hemi.groundColor.set("#2a2a3a"); hemi.intensity = 0.6;
     key.intensity = 0.5; key.color.set("#9fb4ff"); key.position.set(x - 20, 45, 30); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.18; renderer.toneMappingExposure = 1.0; return;
   }
   scene.background = new THREE.Color("#8fd0ff"); hemi.color.set("#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.3;
   key.intensity = 2.9; key.color.set("#fff3dc"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; return;
 }
 scene.background = new THREE.Color("#000000");
 if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
 else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
 else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
 key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}

// ---------------- rain (deterministic, follows the camera) ----------------
const RAIN_N = 2200;
const rainGeo = new THREE.BufferGeometry(); const rainPos = new Float32Array(RAIN_N * 6); rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: "#c9d8ff", transparent: true, opacity: 0.55, toneMapped: false })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
const RAIN_SEED = []; { let s = 77; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < RAIN_N; i++) RAIN_SEED.push([r() * 26 - 13, r() * 16, r() * 26 - 13, 0.5 + r() * 0.5]); }
function updateRain(t, c) {
 for (let i = 0; i < RAIN_N; i++) { const [x, y0, z, sp] = RAIN_SEED[i]; const y = (((y0 - t * 26 * sp) % 16) + 16) % 16; const X0 = c.x + x, Z0 = c.z + z;
   rainPos.set([X0, y, Z0, X0 + 0.08, y + 0.75, Z0], i * 6); }
 rainGeo.attributes.position.needsUpdate = true;
}

// ---------------- helpers for shots ----------------
const X = { street: 0, class: 100, house: 300, bath: 400, bed: 500, cafe: 600, clinic: 700 };

function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function sitOn(ch, chair, ry, s = 1, fwd = 0.25) {
 if (!chair.userData.seat) chair.userData.seat = seatOf(chair);
 const st = chair.userData.seat;
 ch.root.visible = true; ch.root.scale.setScalar(s); ch.scale = s; ch.root.rotation.y = ry;
 ch.root.position.set(st.x + Math.sin(ry) * fwd, st.y + 0.47 * s - 2 * s, st.z + Math.cos(ry) * fwd);
 ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2;
 return ch;
}
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 -Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth ||"smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look= hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] +dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const plates = { a: 0, b: 0 };
// phone insert (big phone held by a hand, placed in the current set)
const insert = new THREE.Group(); scene.add(insert); insert.visible = false;
const iPhone = mkPhone(); insert.add(iPhone);
{ const sk = sm("#7b4b2a", { roughness: 0.5 }); const palm = rbm(0.9, 0.9, 0.35, sk, 0.14); palm.position.set(0.05, -0.62, -0.18); insert.add(palm); const thumb = rbm(0.24, 0.55, 0.24, sk, 0.1); thumb.position.set(-0.38, -0.3, 0.06); thumb.rotation.z = -0.5; insert.add(thumb); for (let i = 0; i < 3; i++) { const f = rbm(0.2, 0.42, 0.22, sk, 0.09); f.position.set(0.36, -0.2 + i * 0.26, 0.02); insert.add(f); }
 const slv = rbm(1.0, 1.0, 0.9, sm("#d9a43a", { roughness: 0.6 }), 0.14); slv.position.set(0.1, -1.4, -0.3); insert.add(slv); }
function phoneShot(set, x, y, z, kind, d0 = 2.5, d1 = 2.1, tilt = 0.12) {
 return { cam: C(set, [x + 0.15, y + 0.4, z + d0 + 0.5], [x, y + 0.3, z], [x + 0.05, y + 0.35, z + d1 + 0.5], [x, y + 0.3, z]), on: () => { insert.visible = true; insert.position.set(X[set] + x, y, z); insert.rotation.set(-tilt, 0.08, -0.06); setScreen(iPhone, kind); } };
}
let flashK = 0;
const dropHammer = mkHammer(); dropHammer.visible = false; scene.add(dropHammer);

// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn, extra = {}) { SH.push({ t, set, light, fov, cam, fn, ...extra }); }
const c = cue;
const happy = { eyes: "happy", mouth: "smile" };

// ===== P1: the town =====
// 1. establishing street, Moussa walks alone with flowers-free hands, townsfolk around
S(0, "street", "day", 44, C("street", [1.2, 5.0, 14.5], [-2.0, 3.4, 1.2], [1.4, 5.0, 13.4], [-1.0, 3.4, 1.2]), (lt) => {
 put(moussa, "street", -3 + lt * 1.8, 0.3, 1.6 + lt * 1.0, Math.PI / 2 - 0.55); walk(moussa, lt); moussa.face({ eyes: "happy", mouth: "smile" });
 put(postman, "street", 6 - lt * 2.0, 0.3, 0.6, -Math.PI / 2); walk(postman, lt + 0.3); postman.face({ eyes: "open", mouth: "smirk" });
 put(baker, "street", -9.8, 0, -5.6, 0.5); idle(baker, lt); baker.face({ eyes: "squint", mouth: "smirk", blush: true });
 put(mayorWife, "street", -8.4, 0, -5.4, -0.5); idle(mayorWife, lt); mayorWife.face({ eyes: "happy", mouth: "smile", blush: true });
});
// 2. "chaque homme dort avec la femme de quelqu'un" — the baker sneaks out of the mayor's house
S(c("chaque") - 0.12, "street", "day", 44, C("street", [-19.2, 5.6, 7.0], [-23.9, 3.6, -5.4], [-19.8, 5.4, 6.0], [-23.9, 3.6, -5.4]), (lt) => {
 put(baker, "street", -24.6 + lt * 0.6, 0, -5.6 + lt * 0.8, 0.5); walk(baker, lt, 0.5); baker.face({ eyes: "squint", mouth: "smirk" }); baker.neck.rotation.y = -0.6;
 put(mayorWife, "street", -23.0, 0, -6.2, -0.3); idle(mayorWife, lt); mayorWife.face({ eyes: "happy", mouth: "o", blush: true }); mayorWife.arms[1].rotation.set(-2.2, 0, -0.4);
 return [{ who: mayorWife, text: "Chut !", at: 0.3, size: 52 }];
});
// 3. "sauf moi"
S(c("sauf") - 0.1, "street", "day", 40, F(moussa, { d: 6.2, d1: 5.4, yaw: 0.25, dy: 0.4, ly: -0.5 }), (lt) => {
 put(moussa, "street", -2, 0.3, 1.6, 0.1); idle(moussa, lt); moussa.face({ eyes: "happy", mouth: "smile", blush: true });
 moussa.arms[0].rotation.set(-1.1, 0, 0.55); moussa.arms[1].rotation.set(-0.3, 0, -0.5);
});
// 4. "le boulanger, la femme du maire"
S(c("le") - 0.05, "street", "day", 40, C("street", [-20.5, 5.4, 1.2], [-23.9, 4.2, -5.4], [-21.2, 5.2, 0.2], [-23.9, 4.2, -5.4]), (lt) => {
 put(baker, "street", -24.6, 0, -5.4, 0.45); idle(baker, lt); baker.face({ eyes: "squint", mouth: "smirk", blush: true });
 put(mayorWife, "street", -23.2, 0, -5.2, -0.35); idle(mayorWife, lt); talk(mayorWife, lt, { eyes: "happy", mouth: "smile", blush: true }, "grin"); mayorWife.neck.rotation.y = -0.3;
 baker.arms[1].rotation.set(-0.7, 0, -0.6); mayorWife.arms[0].rotation.set(-0.7, 0, 0.6);
 return [{ who: baker, text: "Ton mari est parti ?", at: 0.1, size: 42 }];
});
// 5. "le maire, la femme du facteur"
S(c("le", 2) - 0.05, "street", "day", 40, C("street", [-7.0, 5.2, 4.8], [-12.2, 4.0, -3.4], [-7.6, 5.0, 4.0], [-12.2, 4.0, -3.4]), (lt) => {
 put(mayor, "street", -12.8, 0, -3.6, 0.5); idle(mayor, lt); mayor.face({ eyes: "squint", mouth: "grin", blush: true });
 put(postmanWife, "street", -11.5, 0, -3.3, -0.5); idle(postmanWife, lt); talk(postmanWife, lt, { eyes: "happy", mouth: "smile", blush: true }, "laugh");
 mayor.arms[1].rotation.set(-0.3, 0, -0.2); postmanWife.arms[0].rotation.set(-0.3, 0, 0.2);
 return [{ who: postmanWife, text: "Monsieur le maire !", at: 0.1, size: 42 }];
});
// 6. "le facteur ? il a arrêté de compter"
S(c("le", 3) - 0.05, "street", "day", 40, F(postman, { d: 5.0, d1: 4.4, yaw: -0.3, dy: 0.3, ly: -0.3 }), (lt) => {
 put(postman, "street", 3, 0.3, 1.2, -0.1); idle(postman, lt); postman.face({ eyes: "squint", mouth: "flat", brows: "up", look: [0.5, -0.6] });
 postman.arms[1].rotation.set(-2.3 + Math.sin(lt * 6) * 0.15, 0, -0.3); postman.arms[0].rotation.set(-1.0, 0, 0.3);
 return [{ who: postman, text: "1, 2, 3, 4... ?", at: 0.15, size: 46 }];
});
// 7. café — they laugh at Moussa
const cafeFriends = (lt, faceAll, bob = 0) => {
 const b = Math.abs(Math.sin(lt * 9)) * bob;
 sitOn(mayor, REF.cafeChairs[0], 0); mayor.root.position.y += b; sitOn(baker, REF.cafeChairs[1], Math.PI / 2); baker.root.position.y += b * 0.8; sitOn(postman, REF.cafeChairs[2], -Math.PI / 2); postman.root.position.y += b * 1.1;
 for (const k of [mayor, baker, postman]) { k.arms[0].rotation.x = k.arms[1].rotation.x = -0.95; k.face(faceAll); }
};
S(c("au") - 0.08, "cafe", "day", 46, C("cafe", [12.0, 8.8, 7.5], [-3.5, 3.2, -2.0], [11.2, 8.5, 7.0], [-3.5, 3.2, -2.0]), (lt) => {
 cafeFriends(lt, { eyes: "happy", mouth: "laugh" }, 0.1); baker.arms[0].rotation.set(-2.4, 0, 0.2); postman.arms[1].rotation.set(-1.6, 0, -0.4);
 put(moussa, "cafe", -6, 0, -5.0, 0.55); idle(moussa, lt); moussa.face({ eyes: "open", mouth: "smile" });
 return [{ who: baker, text: "HAHA", at: 0.05, size: 60 }, { who: postman, text: "LOL", at: 0.3, size: 60 }];
});
// 8. mayor: "Toujours la même, Moussa ?"
S(c("toujours") - 0.12, "cafe", "day", 40, F(mayor, { d: 4.8, d1: 4.2, yaw: 0.35, dy: 0.4, ly: -0.4 }), (lt) => {
 cafeFriends(lt, { eyes: "happy", mouth: "grin" }); idle(mayor, lt); talk(mayor, lt, { eyes: "squint", mouth: "smirk" }, "grin"); mayor.arms[1].rotation.set(-0.95, 0, 0);
 return [{ who: mayor, text: "Toujours la même, Moussa ?", at: 0.05, size: 40 }];
});
// 9. Moussa proud: "Toujours."
S(c("toujours", 2) - 0.1, "cafe", "day", 40, F(moussa, { d: 5.4, d1: 4.8, yaw: -0.35, dy: 0.35, ly: -0.4 }), (lt) => {
 put(moussa, "cafe", -6, 0, -5.0, 0.55); idle(moussa, lt); talk(moussa, lt, { eyes: "happy", mouth: "smile", blush: true }, "grin");
 moussa.arms[0].rotation.set(-0.4, 0, 0.3);
 return [{ who: moussa, text: "Toujours.", at: 0.05, size: 48 }];
});
// 10. "vingt ans" — wedding photo on the wall
S(c("vingt") - 0.1, "house", "day", 36, C("house", [-7.6, 6.6, -1.0], [-14.6, 6.4, -4], [-8.6, 6.5, -2.0], [-14.6, 6.4, -4]), () => {});
// 11. "Aminata."
S(c("aminata") - 0.1, "house", "day", 38, F(aminata, { d: 4.4, d1: 3.8, yaw: 0.25, dy: 0.3, ly: -0.3 }), (lt) => {
 put(aminata, "house", -4.6, 0, -6.0, 0.2); idle(aminata, lt, 0.6); aminata.face({ eyes: "happy", mouth: "smile", blush: true });
});
// 12. "chaque matin, elle me sert mon café"
S(c("chaque", 2) - 0.12, "house", "morning", 44, C("house", [6.6, 6.2, -3.8], [-1.8, 4.4, 2.6], [6.0, 6.1, -3.2], [-1.8, 4.4, 2.6]), (lt) => {
 sitOn(moussa, REF.chairLily, Math.PI); moussa.face({ eyes: "happy", mouth: "smile" }); moussa.arms[0].rotation.x = moussa.arms[1].rotation.x = -0.95;
 put(aminata, "house", -2.7, 0, 2.6, Math.PI / 2 - 0.3); idle(aminata, lt); talk(aminata, lt, happy, "grin"); aminata.extras.pot.visible = true; aminata.arms[1].rotation.set(-1.35, 0, -0.2 + Math.sin(lt * 2) * 0.05);
 return [{ who: aminata, text: "Ton café, chéri !", at: 0.2, size: 44 }];
});
// 13. "chaque soir, elle m'attend à la fenêtre"
S(c("chaque", 3) - 0.12, "house", "night", 42, C("house", [4.6, 6.8, 0.4], [14.5, 5.6, -5.0], [5.6, 6.7, -0.4], [14.5, 5.6, -5.0]), (lt) => {
 put(aminata, "house", 12.8, 0, -5.0, Math.PI / 2); idle(aminata, lt, 0.5); aminata.face({ eyes: "open", mouth: "smile", look: [0.6, 0] });
 aminata.arms[0].rotation.set(-0.3, 0, 0.2); aminata.arms[1].rotation.set(-1.9, 0, -0.1);
});

// ===== P2: the messages =====
// 14. "jeudi, mon téléphone a vibré"
S(c("jeudi") - 0.1, "house", "day", 42, F(moussa, { d: 4.4, d1: 3.8, yaw: 0.3, dy: 0.4, ly: -0.4 }), (lt) => {
 sitOn(moussa, REF.chairLily, Math.PI); idle(moussa, lt, 0.5); moussa.extras.phone.visible = true; setScreen(moussa.extras.phone, "incoming");
 moussa.arms[0].rotation.set(-1.75 + Math.sin(lt * 40) * 0.02 * (lt < 0.8), 0, 0.55); moussa.arms[1].rotation.x = -0.95;
 moussa.face({ eyes: "open", mouth: "o", brows: "up", look: [0, 0.6] });
 return [{ who: moussa, text: "Bzzz... bzzz...", at: 0.05, size: 40 }];
});
// 15-17. phone inserts
{ const p = phoneShot("house", 0.4, 4.9, 3.0, "incoming"); S(c("numero") - 0.1, "house", "day", 34, p.cam, () => p.on()); }
{ const p = phoneShot("house", 0.4, 4.9, 3.0, "msg", 2.3, 2.0); S(c("saistu") - 0.1, "house", "day", 34, p.cam, () => p.on()); }
{ const p = phoneShot("house", 0.4, 4.9, 3.0, "msgPhoto", 2.6, 2.1, 0.05); S(c("une") - 0.08, "house", "day", 36, p.cam, () => p.on()); }
// 18. the photo: Aminata in a red dress, entering his best friend's house
S(c("aminata", 2) - 0.12, "street", "night", 44, C("street", [13.5, 5.0, 8.5], [5.8, 3.6, -6.0], [13.0, 5.0, 8.0], [5.8, 3.6, -6.0]), (lt) => {
 put(doctorHome, "street", 4.6, 0.2, -6.5, 0.45); idle(doctorHome, lt); doctorHome.face({ eyes: "open", mouth: "smile" }); doctorHome.arms[1].rotation.set(-1.2, 0, -0.4);
 put(aminataRed, "street", 6.6, 0, -5.0, Math.PI - 0.6); idle(aminataRed, lt); aminataRed.neck.rotation.y = -1.1; aminataRed.face({ eyes: "open", mouth: "flat", brows: "sad", look: [0.5, 0] });
}, { flash: true });
// 19. "je n'ai rien dit"
S(c("je") - 0.1, "house", "day", 38, F(moussa, { d: 3.6, d1: 3.1, yaw: -0.2, dy: 0.25 }), (lt) => {
 sitOn(moussa, REF.chairLily, Math.PI); idle(moussa, lt, 0.3); moussa.face({ eyes: "sad", mouth: "flat", brows: "sad" }); moussa.neck.rotation.x = 0.15;
 moussa.extras.phone.visible = true; setScreen(moussa.extras.phone, "msgPhoto"); moussa.arms[0].rotation.set(-1.0, 0, 0.3); moussa.arms[1].rotation.x = -0.95;
});
// 20. "elle a souri au dîner, comme toujours"
S(c("elle", 3) - 0.12, "house", "night", 44, OTS(moussa, aminata, { back: 1.8, back1: 1.5, side: 1.7, up: 1.6, ly: -0.6 }), (lt) => {
 sitOn(aminata, REF.chairMom, 0); idle(aminata, lt); talk(aminata, lt, happy, "grin"); aminata.arms[0].rotation.x = aminata.arms[1].rotation.x = -0.95;
 sitOn(moussa, REF.chairLily, Math.PI); moussa.face({ eyes: "open", mouth: "flat" }); moussa.arms[0].rotation.x = moussa.arms[1].rotation.x = -0.95;
 return [{ who: aminata, text: "Bon appétit, mon chéri !", at: 0.1, size: 42 }];
});
// 21. "la semaine d'après, même message"
{ const p = phoneShot("house", 0.4, 4.9, 3.0, "msg3", 2.5, 2.1, 0.08); S(c("semaine") - 0.15, "house", "night", 36, p.cam, () => p.on()); }
// 22. "et la suivante aussi"
S(c("et") - 0.08, "house", "night", 40, F(moussa, { d: 3.6, d1: 3.0, yaw: 0.35, dy: 0.3, ly: -0.2 }), (lt) => {
 sitOn(moussa, REF.chairLily, Math.PI); idle(moussa, lt, 0.4); moussa.face({ eyes: "squint", mouth: "frown", brows: "angry", tears: 0.25, look: [0, 0.5] });
 moussa.extras.phone.visible = true; setScreen(moussa.extras.phone, "msg3"); moussa.arms[0].rotation.set(-1.75, 0, 0.55); moussa.arms[1].rotation.x = -0.95;
});
// 23. "au café, plus personne ne riait"
S(c("au", 3) - 0.12, "cafe", "day", 42, F(mayor, { d: 5.4, d1: 4.8, yaw: 0.45, dy: 0.45, ly: -0.5 }), (lt) => {
 put(moussa, "cafe", -6, 0, -5.0, 0.55); idle(moussa, lt, 0.3); moussa.face({ eyes: "sad", mouth: "flat", brows: "sad" });
 cafeFriends(lt, { eyes: "open", mouth: "flat", brows: "sad", look: [-0.6, 0] });
 baker.neck.rotation.y = -0.9; postman.neck.rotation.y = 0.9;
 return [{ who: mayor, text: "...", at: 0.3, size: 56 }];
});
// 24. "ce soir, j'ai pris un marteau"
S(c("ce") - 0.12, "house", "night", 42, F(moussa, { d: 6.2, d1: 5.4, yaw: 0.35, dy: -0.4, ly: -1.4 }), (lt) => {
 put(moussa, "house", -9.5, 0, -4.6, 0.5); idle(moussa, lt, 0.6); moussa.face({ eyes: "squint", mouth: "frown", brows: "angry" });
 moussa.extras.hammer.visible = true; moussa.arms[1].rotation.set(lerp(-0.1, -0.55, eout(seg(lt, 0.2, 0.6))), 0, -0.15);
});
// 25. "j'ai traversé la ville sous la pluie"
S(c("j'ai", 2) - 0.12, "street", "night", 44, C("street", [3.5, 4.4, 8.6], [-2, 3.6, 1.4], [7.2, 4.6, 8.2], [2.0, 3.6, 1.4]), (lt) => {
 put(moussa, "street", -3.4 + lt * 2.7, 0.3, 1.5, Math.PI / 2); walk(moussa, lt, 1.2); moussa.face({ eyes: "squint", mouth: "frown", brows: "angry" });
 moussa.extras.hammer.visible = true; moussa.arms[1].rotation.x *= 0.4;
}, { rain: true });

// ===== the friend's house =====
// 26. "sa robe rouge était sur une chaise"
S(c("sa") - 0.1, "clinic", "night", 38, C("clinic", [0.8, 6.6, 9.0], [-4.3, 3.0, 1.9], [0.2, 6.3, 8.2], [-4.3, 3.0, 1.9]), () => {});
// 27. "sa voix tremblait derrière la porte"
S(c("sa", 2) - 0.12, "clinic", "night", 44, C("clinic", [4.4, 6.0, 7.4], [-1.0, 4.6, 1.0], [3.8, 5.8, 6.6], [-1.0, 4.6, 1.0]), (lt) => {
 put(moussa, "clinic", -0.3, 0, 1.6, Math.PI / 2); idle(moussa, lt, 0.4); moussa.neck.rotation.set(0, 0, 0.18); moussa.face({ eyes: "wide", mouth: "flat", brows: "sad", look: [-0.7, 0] });
 moussa.extras.hammer.visible = true;
 return [{ pos: V(699.2, 7.2, 0.2), text: "*voix qui tremble*", at: 0.4, size: 36 }];
});
// 28. "il ne doit jamais savoir."
S(c("il", 2) - 0.12, "clinic", "night", 38, F(moussa, { d: 3.2, d1: 2.8, yaw: -0.65, dy: 0.15 }), (lt) => {
 put(moussa, "clinic", -0.3, 0, 1.6, Math.PI / 2); idle(moussa, lt, 0.4); moussa.neck.rotation.set(0, 0, 0.18);
 moussa.face({ eyes: "wide", mouth: "wobble", brows: "angry", tears: seg(lt, 0.4, 0.6) * 0.5, look: [-0.7, 0] }); moussa.extras.hammer.visible = true;
 return [{ pos: V(698.8, 8.0, 0.0), text: "Il ne doit jamais savoir.", at: 0.05, size: 40 }];
});
// door hinge state, set per shot (0 = closed, broken = swung open)
let doorOpen = 0;
// 29. "j'ai défoncé la porte"
S(c("j'ai", 3) - 0.12, "clinic", "night", 48, C("clinic", [-2.0, 8.2, 8.0], [-0.2, 3.6, -5.5], [-1.6, 7.8, 7.0], [-0.2, 3.6, -5.5]), (lt) => {
 put(moussa, "clinic", 0.4, 0, 2.6, Math.PI); moussa.extras.hammer.visible = true; moussa.face({ eyes: "squint", mouth: "open", brows: "angry" });
 const hit = seg(lt, 0.15, 0.2); moussa.arms[1].rotation.set(lerp(-2.7, -1.2, hit), 0, -0.1); doorOpen = eout(seg(lt, 0.3, 0.35));
 if (lt < 0.3) moussa.root.position.z += 0.0; else moussa.root.position.z -= eout(seg(lt, 0.3, 0.5)) * 0.8;
 sitOn(aminataGown, REF.examBed, Math.PI / 2, 1, 2.0); aminataGown.face({ eyes: "wide", mouth: "o", brows: "up" });
 put(doctor, "clinic", -0.6, 0, -6.4, -Math.PI / 2 + 0.6); doctor.face({ eyes: "wide", mouth: "o", brows: "up" }); doctor.extras.syringe.visible = true; doctor.arms[1].rotation.set(-1.2, 0, 0);
 return [{ who: moussa, text: "AMINATA !", at: 0.3, size: 56 }];
}, { flash: 0.3 });
const examRoom = (o = {}) => {
 doorOpen = 1;
 sitOn(aminataGown, REF.examBed, Math.PI / 2, 1, 2.0); aminataGown.arms[0].rotation.x = aminataGown.arms[1].rotation.x = -0.4;
 put(doctor, "clinic", -0.4, 0, -6.4, -Math.PI / 2 + 0.6); doctor.extras.syringe.visible = true; doctor.arms[1].rotation.set(-1.25, 0, -0.1);
 if (o.moussa !== false) { put(moussa, "clinic", 0.6, 0, -1.3, Math.PI + 0.25); moussa.extras.hammer.visible = o.hammer !== false; }
};
// 30. "elle portait une blouse d'hôpital"
S(c("elle", 4) - 0.12, "clinic", "night", 42, F(aminataGown, { d: 5.4, d1: 4.8, yaw: 0.35, dy: 0.5, ly: 0.5 }), (lt) => {
 examRoom(); idle(aminataGown, lt, 1.4); aminataGown.face({ eyes: "wide", mouth: "o", brows: "up" }); aminataGown.arms[0].rotation.set(-1.4, 0, 0.6);
 return [{ who: aminataGown, text: "Moussa ?!", at: 0.15, size: 50 }];
});
// 31. "mon ami, le médecin, tenait une seringue"
S(c("mon", 4) - 0.1, "clinic", "night", 40, C("clinic", [-2.4, 6.0, -1.8], [-0.5, 5.0, -6.4], [-2.0, 5.8, -2.6], [-0.5, 5.0, -6.4]), (lt) => {
 examRoom(); idle(doctor, lt); doctor.face({ eyes: "wide", mouth: "flat", brows: "up" }); doctor.arms[1].rotation.set(-1.0, 0, -0.1);
});
// 32. "sur la table, mes analyses"
S(c("sur", 2) - 0.1, "clinic", "night", 36, (u) => C("clinic", [6.3, REF.examTop + 4.4, -2.2], [5.5, REF.examTop, -4.6], [6.0, REF.examTop + 3.8, -2.6], [5.5, REF.examTop, -4.6])(u), () => { examRoom({ moussa: false }); });
// 33. "il me restait un rein malade"
S(c("il", 3) - 0.1, "clinic", "night", 38, F(moussa, { d: 4.4, d1: 3.8, yaw: 0.15, dy: 0.3, ly: 0.3 }), (lt) => {
 examRoom(); idle(moussa, lt, 0.4); moussa.face({ eyes: "wide", mouth: "o", brows: "sad" });
});
// 34. "elle me préparait le sien"
S(c("elle", 5) - 0.1, "clinic", "night", 38, F(aminataGown, { d: 4.4, d1: 3.8, yaw: 0.3, dy: 0.35, ly: 0.4 }), (lt, d) => {
 examRoom(); idle(aminataGown, lt, 0.5); aminataGown.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.3 + seg(lt, 0, d) * 0.5 });
 aminataGown.arms[1].rotation.set(-0.6, 0, -0.7);
});
// 35. "depuis des mois, elle passait ses tests en secret" (flashback, morning)
S(c("depuis") - 0.1, "clinic", "morning", 50, C("clinic", [5.8, 8.8, -0.6], [-3.8, 3.4, -6.4], [5.4, 8.5, -1.0], [-3.8, 3.4, -6.4]), (lt) => {
 doorOpen = 0;
 sitOn(aminata, REF.examBed, Math.PI / 2, 1, 2.0); aminata.face({ eyes: "closed", mouth: "flat", brows: "sad" }); aminata.arms[1].rotation.set(-1.3, 0, 0.1); aminata.arms[0].rotation.x = -0.4;
 put(doctor, "clinic", -1.0, 0, -6.0, -Math.PI / 2 + 0.3); idle(doctor, lt); doctor.face({ eyes: "open", mouth: "flat", brows: "sad" }); doctor.extras.syringe.visible = true; doctor.arms[1].rotation.set(-1.2, 0, 0.2);
 return [{ who: doctor, text: "Il ne doit rien savoir ?", at: 0.2, size: 38 }, { who: aminata, text: "Jamais.", at: 0.9, size: 44 }];
});
// 36. "le marteau est tombé de ma main"
S(c("marteau", 2) - 0.15, "clinic", "night", 42, C("clinic", [2.4, 3.6, -6.4], [1.0, 1.6, -1.8], [2.3, 3.3, -6.0], [1.0, 1.3, -1.8]), (lt) => {
 examRoom({ hammer: false }); doctor.extras.syringe.visible = false; moussa.face({ eyes: "wide", mouth: "o", brows: "sad" }); moussa.arms[1].rotation.set(-0.3, 0, -0.3);
 const u = Math.min(1, (lt / 0.45) ** 2); dropHammer.visible = true; dropHammer.scale.setScalar(0.8);
 const hp = new THREE.Vector3(); moussa.arms[1].updateWorldMatrix(true, false); hp.set(0, -1.8, 0.05).applyMatrix4(moussa.arms[1].matrixWorld);
 dropHammer.position.set(1.15, lerp(4.2, 0.35, u), -2.5); dropHammer.position.x += 700; dropHammer.rotation.set(0, Math.PI + 0.25, lerp(0, Math.PI / 2, u));
});
// 37. "qui m'a envoyé ces photos ?"
S(c("qui") - 0.1, "clinic", "night", 40, F(moussa, { d: 3.6, d1: 3.1, yaw: 0.2, dy: 0.2 }), (lt) => {
 examRoom({ hammer: false }); idle(moussa, lt, 0.6); talk(moussa, lt, { eyes: "sad", mouth: "frown", brows: "sad", tears: 0.8 }, "open");
 moussa.extras.phone.visible = true; setScreen(moussa.extras.phone, "msgPhoto"); moussa.arms[0].rotation.set(-1.4, 0, 0.3);
 return [{ who: moussa, text: "Qui m'a envoyé ces photos ?", at: 0.05, size: 40 }];
});
// 38. "Aminata est devenue toute pâle"
S(c("aminata", 3) - 0.1, "clinic", "night", 36, F(aminataGown, { d: 3.4, d1: 2.6, yaw: 0.3, dy: 0.2 }), (lt, d) => {
 examRoom(); idle(aminataGown, lt, 0.3); pale(aminataGown, eout(seg(lt, 0.2, d * 0.6))); aminataGown.face({ eyes: "wide", mouth: "flat", brows: "sad" });
});
// 39. "mon ami a regardé par la fenêtre"
S(c("mon", 5) - 0.1, "clinic", "night", 42, C("clinic", [2.4, 6.0, -1.6], [4.4, 5.8, -10], [2.7, 5.9, -2.4], [4.4, 5.8, -10]), (lt) => {
 examRoom({ moussa: false }); put(doctor, "clinic", 4.0, 0, -7.6, lerp(-0.6, Math.PI - 0.2, eio(seg(lt, 0, 0.6)))); doctor.face({ eyes: "open", mouth: "flat", brows: "sad" }); doctor.extras.syringe.visible = false;
});
// 40. "sa femme à lui souriait"
S(c("sa", 3) - 0.1, "street", "night", 38, F(fatou, { d: 4.4, d1: 3.6, yaw: 0.25, dy: 0.25 }), (lt) => {
 put(fatou, "street", -22.6, 0.3, 2.4, 0.05); idle(fatou, lt, 0.4); fatou.face({ eyes: "squint", mouth: "smirk" });
 fatou.extras.phone.visible = true; setScreen(fatou.extras.phone, "final"); fatou.arms[1].rotation.set(-1.0, 0, -0.35);
}, { rain: true });
// 41. "son téléphone à la main"
S(c("son") - 0.1, "street", "night", 34, F(fatou, { d: 4.4, d1: 3.9, yaw: 0.3, dy: 0.0, ly: -0.7 }), (lt) => {
 put(fatou, "street", -22.6, 0.3, 2.4, 0.05); idle(fatou, lt, 0.4); fatou.face({ eyes: "squint", mouth: "smirk", look: [0.2, 0.6] });
 fatou.extras.phone.visible = true; setScreen(fatou.extras.phone, "final"); fatou.arms[1].rotation.set(-1.35, 0, -0.45 + Math.sin(lt * 14) * 0.03);
}, { rain: true });
// 42. "elle m'a écrit un dernier message"
S(c("elle", 7) - 0.12, "clinic", "night", 40, C("clinic", [3.6, 6.4, -5.2], [0.7, 5.0, -1.3], [3.2, 6.2, -4.6], [0.7, 5.0, -1.3]), (lt) => {
 examRoom({ hammer: false }); idle(moussa, lt, 0.4); moussa.face({ eyes: "wide", mouth: "o", brows: "sad", tears: 0.6, look: [0, 0.6] });
 moussa.extras.phone.visible = true; setScreen(moussa.extras.phone, "incoming"); moussa.arms[0].rotation.set(-1.3 + Math.sin(lt * 40) * 0.02 * (lt < 0.6), 0, 0.35);
 return [{ who: moussa, text: "Bzzz...", at: 0.05, size: 40 }];
});
// 43. final message
{ const p = phoneShot("clinic", 1.4, 4.9, -3.4, "final", 2.6, 2.1, 0.06); S(c("maintenant") - 0.12, "clinic", "night", 36, p.cam, () => { examRoom({ moussa: false }); p.on(); }); }
// 44. slow pull back on the two of them
S(c("pourquoi") - 0.15, "clinic", "night", 52, C("clinic", [3.8, 7.2, -2.4], [-2.6, 5.2, -7.0], [6.2, 7.8, -0.8], [-2.6, 5.0, -7.0]), (lt) => {
 examRoom({ moussa: false }); pale(aminataGown, 1); aminataGown.face({ eyes: "wide", mouth: "flat", brows: "sad", look: [0.7, 0] }); aminataGown.neck.rotation.y = 0.35;
 put(doctor, "clinic", -1.4, 0, -8.6, 0.9); doctor.extras.syringe.visible = false; doctor.arms[1].rotation.set(0, 0, 0); doctor.face({ eyes: "open", mouth: "flat", brows: "sad", look: [-0.6, 0.3] }); doctor.neck.rotation.x = 0.25;
});
SH.sort((a, b) => a.t - b.t);


// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"]/g, "").trim(), low = clean.toLowerCase();
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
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
const flashEl = document.getElementById("flash");

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
 if (!ready) return;
 t = clamp(t, 0, DUR - 0.001);
 let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
 const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
 for (const k in SETS) SETS[k].visible = k === sh.set;
 for (const ch of CH) { ch.reset(); ch.root.visible = false; }
 insert.visible = false; dropHammer.visible = false; doorOpen = 0;
 lightPreset(sh.set, sh.light);
 const res = sh.fn(lt, d) || [];
 if (REF.door) REF.door.rotation.y = lerp(0, 1.45, doorOpen);
 if (REF.leak) REF.leak.visible = doorOpen < 0.05;
 const solids = SETS[sh.set].userData.solids;
 const vis = CH.filter((c) => c.root.visible);
 for (const ch of vis) { ch.root.updateMatrixWorld(true); }
 const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
 for (const ch of vis) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
 for (const ch of vis) { ch.root.updateMatrixWorld(true); }
 const u = eio(clamp(lt / d, 0, 1));
 const cm = sh.cam(u);
 camera.fov = sh.fov; camera.position.copy(cm.pos);
 camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
 camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
 key.target.updateMatrixWorld();
 rain.visible = !!sh.rain; if (sh.rain) updateRain(t, cm.look.clone().lerp(cm.pos, 0.5));
 composer.render();
 // camera-flash: photo shot (white pop) / door broken (hit)
 const fl = sh.flash === true ? Math.max(0, 1 - lt / 0.35) * 0.85 : typeof sh.flash === "number" ? (lt >= sh.flash ? Math.max(0, 1 - (lt - sh.flash) / 0.25) * 0.6 : 0) : 0;
 flashEl.style.opacity = fl;
 let n = 0;
 for (const b of res) {
   if (!b.text) continue;
   const el = bubbleEl(n++), k = lt - b.at;
   const p = b.pos ? project(b.pos) : project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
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
 await buildSets();
 const H = SETS.house;
 const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), sm("#0c0d10", { roughness: 0.15, metalness: 0.3 }));
 scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; H.add(scr);
 await document.fonts.ready;
 const T0 = REF.tableTop + 0.07; REF.plateA.position.set(0, T0, -1.3); REF.plateB.position.set(0, T0, 1.3);
 ready = true;
 renderAt(window.__hfThreeTime || 0);
 window.__sceneReady && window.__sceneReady();
})();
