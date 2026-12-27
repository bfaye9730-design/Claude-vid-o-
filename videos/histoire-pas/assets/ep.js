// ÉPISODE « pas » (FR). Moteur : kit Roblox Stories.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout , faceTex} from "./sb.js";
import { makeChar } from "./char.js";
import { loadModels, model, seatOf, topAt, room, picture, cvTex, planks, tiles, paint, setMode, resolveLimbs } from "./world.js";
const { W, cue, DUR } = window.EP;
// ===== EPISODE SETTINGS (edit per episode) =====
// words that keep a capital letter in the captions (names, "I", "I'm" in English). lowercase, no punctuation.
const KEEP_CASE = new Set(["noé"]);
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
scene.environmentIntensity = 0.45; scene.fog = new THREE.Fog("#a9dbff", 5000, 9000);
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200);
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
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 });
scene.add(key); scene.add(key.target);
let CH = [];
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const TH = { boardless: 1, board: (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); }, bedWall: "#a9c4ea", bedCol: "#ff5a6e", shopWall: "#5b4a8a", shopLow: "#3f3266", jars: false,  sets: ["salle"], noTable: true };
let noe, pap, nob, noA, papA, ric, po1, po2, dan, m1, m2, bus1;
function buildChars() {
  const bal = (g) => { g.font = "120px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 66, 0, 7); g.fill(); g.fillStyle = "#1b2140"; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.arc(128 + Math.cos(a) * 44, 128 + Math.sin(a) * 44, 14, 0, 7); g.fill(); } g.beginPath(); g.arc(128, 128, 17, 0, 7); g.fill(); };
  const car = (col, l) => (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = l; g.lineWidth = 9; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 52, 0); g.lineTo(i * 52, h); g.moveTo(0, i * 52); g.lineTo(w, i * 52); g.stroke(); } };
  const N0 = { skin: "#c98f63", hair: "curly", hairColor: "#2a1a14", shoes: "#ffffff" }, P0 = { skin: "#b87d52", hair: "short", hairColor: "#241712", shoes: "#5b4433" };
  noe = makeChar({ ...N0, shirtColor: "#2f7fe0", pants: "#ffffff", shirt: bal });
  nob = makeChar({ ...N0, shirtColor: "#ffe08a", pants: "#ffe08a", shoes: "#ffe08a" });
  noA = makeChar({ ...N0, shirtColor: "#1f3f8f", pants: "#1b2f6a", shoes: "#111" });
  pap = makeChar({ ...P0, shirtColor: "#9a4a3a", pants: "#4a4a55", shirt: car("#9a4a3a", "#d08a72") });
  papA = makeChar({ ...P0, hairColor: "#c4c6cc", shirtColor: "#5b6b4a", pants: "#4a4a55", shirt: car("#5b6b4a", "#93a57c") });
  ric = makeChar({ skin: "#f6dcc4", hair: "slick", hairColor: "#d9b25a", shirtColor: "#5b2a86", pants: "#2c1c4a", shoes: "#111", shirt: letr("€", "#ffd23f", 150) });
  po1 = makeChar({ skin: "#d9a273", hair: "short", hairColor: "#22202c", shirtColor: "#e9ecf2", pants: "#22242c", shoes: "#111", shirt: letr("▼", "#22242c", 90) });
  po2 = makeChar({ skin: "#f3cfa8", hair: "short", hairColor: "#a5532a", shirtColor: "#e9ecf2", pants: "#22242c", shoes: "#111", shirt: letr("▼", "#22242c", 90) });
  dan = makeChar({ skin: "#f6dcc4", hair: "bun", hairColor: "#5a3422", shirtColor: "#ff8fb8", pants: "#ffd3e4", shoes: "#ff8fb8", lashes: true });
  m1 = makeChar({ skin: "#f6dcc4", hair: "short", hairColor: "#e0b04a", shirtColor: "#57b84a", pants: "#3a4a6a", shoes: "#e5383b" });
  m2 = makeChar({ skin: "#8a5a3c", hair: "pigtails", hairColor: "#1c1310", shirtColor: "#ff7fa8", pants: "#5b4a8a", shoes: "#fff", bow: "#ffd23f", lashes: true });
  bus1 = makeChar({ skin: "#d9a273", hair: "long", hairColor: "#3a2417", shirtColor: "#ffb23f", pants: "#4a5f9a", shoes: "#fff", lashes: true });
  CH = [noe, pap, nob, noA, papA, ric, po1, po2, dan, m1, m2, bus1];
}
function buildProps() {
  REF.fau = prop(mkFau()); { const g = REF.plaid = prop(new THREE.Group()), m = new THREE.MeshStandardMaterial({ roughness: 1, map: cvTex(256, 256, (c) => { c.fillStyle = "#3f7fc0"; c.fillRect(0, 0, 256, 256); c.fillStyle = "rgba(255,255,255,.45)"; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 22, 0, 14, 256); c.fillRect(0, i * 64 + 22, 256, 14); } }) }); at3(rbm(3.0, 1.35, 2.35, m, 0.3), 0, 0.55, 1.3, g); at3(rbm(3.0, 2.2, 0.36, m, 0.16), 0, -0.1, 2.45, g); } REF.gat = prop(mkGateau()); REF.sn = prop(mkSolN());
  { const g = REF.bus = prop(new THREE.Group()), y = sm("#ffc42e", { roughness: 0.35 }), k = sm("#22262e"), v = sm("#8fd0f0", { roughness: 0.08 }); at3(rbm(13, 4.6, 4.2, y, 0.45), 0, 3.3, 0, g); at3(rbm(13.1, 0.35, 4.3, k, 0.1), 0, 2.3, 0, g); for (let i = 0; i < 5; i++) for (const z of [-2.12, 2.12]) at3(rbm(1.9, 1.7, 0.12, v, 0.12), -4.9 + i * 2.35, 4.2, z, g); at3(rbm(0.12, 2.0, 3.3, v, 0.05), 6.5, 4.0, 0, g); at3(rbm(0.12, 2.0, 3.3, v, 0.05), -6.5, 4.0, 0, g); for (const x of [-4, 4]) for (const z of [-2, 2]) { const w = at3(cyl(1.0, 1.0, 0.6, k, 28), x, 1.0, z, g); w.rotation.x = Math.PI / 2; const h = at3(cyl(0.45, 0.45, 0.66, sm("#c9ccd1"), 20), x, 1.0, z, g); h.rotation.x = Math.PI / 2; } plane(g, 3.4, 0.8, MTL("BUS 12", 640, 150, "#1b2140", "#ffd23f", 108), 0, 5.3, 2.2); for (const z of [-1.4, 1.4]) at3(sph(0.24, sm("#ff4040", { emissive: "#ff2020", emissiveIntensity: 0.9 })), -6.5, 2.2, z, g); }
  { const g = REF.chz = prop(new THREE.Group()), o = sm("#e0b04a", { metalness: 0.6, roughness: 0.3 }), r = sm("#a8202f", { roughness: 0.8 }); at3(rbm(2.6, 0.35, 2.2, o, 0.1), 0, 0, 0, g); at3(rbm(2.3, 0.3, 1.9, r, 0.12), 0, 0.28, 0, g); at3(rbm(2.6, 3.4, 0.4, o, 0.15), 0, 1.7, -1.0, g); at3(rbm(2.1, 2.8, 0.42, r, 0.12), 0, 1.75, -0.94, g); for (const s of [-1, 1]) { const b = at3(cyl(0.13, 0.13, 9.5, sm("#7a4b2a")), s * 1.45, -0.05, 0, g); b.rotation.x = Math.PI / 2; } }
  { const g = REF.wc = prop(new THREE.Group()), b = sm("#3fae8f", { roughness: 0.5 }); at3(rbm(3.4, 7.0, 3.2, b, 0.12), 0, 3.5, 0, g); at3(rbm(3.8, 0.5, 3.6, sm("#2c7f68"), 0.12), 0, 7.2, 0, g); at3(rbm(2.3, 5.2, 0.2, sm("#f6f8fb"), 0.08), 0, 2.8, 1.62, g); at3(sph(0.14, sm("#d9b25a", { metalness: 0.8, roughness: 0.2 })), 0.85, 2.7, 1.8, g); plane(g, 1.7, 1.0, MTL("WC", 340, 200, "#1f4c94", "#ffffff", 150), 0, 4.4, 1.74); }
  { const g = REF.tutu = prop(new THREE.Group()), p = sm("#ffc4dd", { roughness: 1, side: THREE.DoubleSide }); for (let i = 0; i < 3; i++) { const c = at3(new THREE.Mesh(new THREE.ConeGeometry(2.0 - i * 0.15, 0.5 + i * 0.16, 26, 1, true), p), 0, i * 0.1, 0, g); c.castShadow = true; } }
  { const g = REF.ballon = prop(new THREE.Group()); at3(sph(0.55, sm("#ffffff", { roughness: 0.4 })), 0, 0, 0, g); for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 1 - (i + 0.5) / 6, r = Math.sqrt(1 - y * y); at3(sph(0.15, sm("#1b2140")), Math.cos(a) * r * 0.44, y * 0.44, Math.sin(a) * r * 0.44, g); } }
  { const g = REF.but = prop(new THREE.Group()), w = sm("#ffffff", { roughness: 0.4 }); for (const s of [-1, 1]) at3(cyl(0.16, 0.16, 5.4, w), s * 4.2, 2.7, 0, g); const b = at3(cyl(0.16, 0.16, 8.5, w), 0, 5.4, 0, g); b.rotation.z = Math.PI / 2; for (let i = 0; i < 17; i++) at3(cyl(0.025, 0.025, 5.4, w, 6), -4 + i * 0.5, 2.7, -0.6, g); for (let i = 0; i < 10; i++) { const h = at3(cyl(0.025, 0.025, 8.2, w, 6), 0, 0.4 + i * 0.5, -0.6, g); h.rotation.z = Math.PI / 2; } }
  { const g = REF.chaise = prop(new THREE.Group()), w = sm("#d99a4e", { roughness: 0.5 }); at3(rbm(1.9, 0.22, 1.8, w, 0.06), 0, 1.9, 0, g); at3(rbm(1.9, 2.2, 0.22, w, 0.06), 0, 3.1, -0.8, g); for (const x of [-0.78, 0.78]) for (const z of [-0.7, 0.7]) at3(cyl(0.1, 0.09, 1.9, w), x, 0.95, z, g); plane(g, 1.5, 0.55, MTL("RÉSERVÉ : PAPA", 600, 220, "#ffffff", "#c22b36", 66), 0, 3.3, -0.67); }
  REF.carn = (() => { const g = prop(new THREE.Group()); at3(rbm(1.3, 1.7, 0.22, sm("#7a3b1e", { roughness: 0.7 }), 0.05), 0, 0, 0, g); at3(rbm(1.18, 1.58, 0.24, sm("#fffaf0"), 0.02), 0.05, 0, 0, g); at3(rbm(0.12, 1.72, 0.28, sm("#c22b36"), 0.02), 0.45, 0, 0.0, g); plane(g, 0.8, 0.36, MTL("Mes pas", 400, 180, "#fff3dc", "#7a3b1e", 78), -0.12, 0.3, 0.125); return g; })();
  REF.pg1 = cahier(3.2, 3.9, (c, W_) => { hand_(c, "Noé a de la", 125, 270, 176, "#22357a"); hand_(c, "fièvre.", 125, 470, 176, "#22357a"); hand_(c, "Pas de voiture.", 125, 706, 158, "#22357a"); hand_(c, "L'hôpital est", 125, 942, 170, "#22357a"); hand_(c, "très loin.", 125, 1150, 200, "#c22b36"); });
  REF.pg2 = cahier(3.2, 3.9, (c, W_) => { hand_(c, "Cette nuit :", 125, 270, 170, "#5a4470"); hand_(c, "− 40 000 pas", 125, 500, 180, "#22357a"); c.textAlign = "center"; hand_(c, "Il m'en reste", W_ / 2, 780, 190, "#22357a"); c.font = "900 260px Montserrat"; c.fillStyle = "#e5203a"; c.fillText("12", W_ / 2, 1100); });
  { const g = REF.dipl = prop(new THREE.Group()), p = at3(cyl(0.16, 0.16, 1.5, sm("#fff8e8")), 0, 0, 0, g); p.rotation.z = Math.PI / 2; const r = at3(cyl(0.19, 0.19, 0.22, sm("#e5203a")), 0, 0, 0, g); r.rotation.z = Math.PI / 2; }
  { const mk = () => { const g = new THREE.Group(), n = sm("#16285e", { roughness: 0.7 }); at3(rbm(1.5, 0.42, 1.4, n, 0.08), 0, 0, 0, g); const b = at3(rbm(2.3, 0.12, 2.3, n, 0.04), 0, 0.27, 0, g); b.rotation.y = Math.PI / 4; at3(cyl(0.04, 0.04, 0.8, sm("#ffd23f")), 1.25, -0.1, 0.6, g); at3(sph(0.12, sm("#ffd23f")), 1.25, -0.5, 0.6, g); return prop(g); }; REF.toq = [mk(), mk(), mk()]; }
  REF.foule = mkCrowd(26, ["#e5483b", "#2f7fe0", "#57b84a", "#ffb23f", "#8f5fd0", "#ff7fa8"], {}); 
  REF.pied = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(() => { const g = prop(new THREE.Group()), d = sm("#b4c4de", { roughness: 1 }); at3(rbm(0.42, 0.06, 0.8, d, 0.03), 0, 0, 0, g); return g; });
  hudOf = btnAbo;
}

// ---------------- accessoires de la série « abonne-toi » ----------------
const nrm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'").replace(/[^a-z0-9'^]/gi, "").toLowerCase();
function q(ph, from = 0) { const p = ph.split(" ").map(nrm).filter(Boolean), m = Math.max(0, p.findIndex((x) => x[0] === "^")), g = p.map((x) => x.replace("^", "")); const K = W.map((w) => nrm(w.w)); for (let i = 0; i + g.length <= K.length; i++) if (W[i].s >= from && g.every((x, j) => K[i + j] === x)) return W[i + m].s; throw new Error("phrase " + ph); }
const at = (ph, d = 0.07) => q(ph) - d;
function hold(o, ch, side, off = [0, 0, 0], rot = [0, 0, 0], s = 1) { ch.root.updateMatrixWorld(true); const v = new THREE.Vector3(0, -1.85, 0); ch.arms[side].localToWorld(v); o.visible = true; o.position.copy(v).add(V(...off)); o.rotation.set(...rot); o.scale.setScalar(s); return o; }
const toque = (ch) => { const h = new THREE.Group(), m = sm("#ffffff", { roughness: 0.8 }); h.position.y = 1.2; at3(cyl(0.74, 0.72, 0.55, m, 32), 0, 0.25, 0, h); const t = at3(sph(0.92, m), 0, 0.85, 0, h); t.scale.y = 0.62; ch.head.add(h); };
const beret = (ch, col) => { const h = new THREE.Group(), m = sm(col, { roughness: 0.85 }); h.position.y = 1.32; const b = at3(sph(1.0, m), 0.12, 0.12, 0, h); b.scale.y = 0.3; h.rotation.z = -0.14; at3(cyl(0.06, 0.06, 0.25, m), 0.12, 0.45, 0, h); ch.head.add(h); };
const casque = (ch, col) => { const h = new THREE.Group(), m = sm(col, { roughness: 0.35, metalness: 0.2 }); h.position.y = 1.02; const b = new THREE.Mesh(new THREE.SphereGeometry(0.93, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), m); b.castShadow = true; h.add(b); at3(cyl(1.08, 1.08, 0.1, m, 36), 0, 0.02, 0, h); ch.head.add(h); };
const apron = (txt, col = "#fff") => (g, w, h) => { g.fillStyle = col; g.fillRect(48, 60, 160, 196); g.fillRect(74, 0, 22, 70); g.fillRect(160, 0, 22, 70); if (txt) { g.fillStyle = "#c0392b"; g.font = "900 34px Montserrat"; g.textAlign = "center"; g.fillText(txt, 128, 130); } };
const letr = (s, col, sz = 90) => (g, w) => { g.fillStyle = col; g.font = `900 ${sz}px Montserrat, sans-serif`; g.textAlign = "center"; g.fillText(s, w / 2, 165); };
const CR = "#d98f3c", CR2 = "#b8682a";
const mkBag = (l = 3, col = CR) => { const g = new THREE.Group(), m = sm(col, { roughness: 0.7 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, l - 0.54, 8, 18), m); b.rotation.z = Math.PI / 2; b.castShadow = true; g.add(b); const k = sm(col === CR ? "#f4d29a" : "#555", { roughness: 0.8 }); for (let i = 0; i < 5; i++) { const c = at3(rbm(0.42, 0.06, 0.1, k, 0.03), -l / 2 + 0.5 + (i * (l - 1)) / 4, 0.25, 0, g); c.rotation.y = 0.6; } return g; };
const mkPac = () => { const g = new THREE.Group(), m = sm(CR, { roughness: 0.55 }), d = sm(CR2, { roughness: 0.6 }), ch = sm("#3b1d10", { roughness: 0.35 }); at3(rbm(1.7, 0.8, 1.15, m, 0.32), 0, 0.42, 0, g); for (let i = 0; i < 4; i++) at3(rbm(0.12, 0.84, 1.17, d, 0.05), -0.52 + i * 0.35, 0.43, 0, g); for (const s of [-1, 1]) for (const z of [-0.24, 0.24]) { const c = at3(cyl(0.13, 0.13, 0.1, ch, 16), s * 0.85, 0.42, z, g); c.rotation.z = Math.PI / 2; } return g; };
const mkCroi = () => { const g = new THREE.Group(), m = sm("#e0983f", { roughness: 0.55 }), d = sm(CR2); for (let i = 0; i <= 10; i++) { const a = -1.25 + i * 0.25, r = 0.12 + 0.32 * Math.cos((i / 10 - 0.5) * 2.7); const b = at3(sph(r, i % 2 ? d : m), Math.sin(a) * 0.95, 0.35, Math.cos(a) * 0.95 - 0.6, g); b.scale.set(0.85, 1, 1.05); } return g; };
const mkCass = () => { const g = new THREE.Group(), t = sm("#a4502c", { roughness: 0.4, side: THREE.DoubleSide }); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.72, 0.8, 32, 1, true), t); b.position.y = 0.4; b.castShadow = true; g.add(b); at3(cyl(0.72, 0.7, 0.08, t), 0, 0.04, 0, g); at3(cyl(0.95, 0.9, 0.1, sm("#c96a2a", { roughness: 0.6 }), 32), 0, 0.66, 0, g); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.78 * Math.sqrt(i / 16); const f = at3(sph(0.13, sm(i % 4 ? "#f0d9ac" : "#b5432b")), Math.cos(a) * r, 0.76, Math.sin(a) * r, g); f.scale.x = 1.5; f.rotation.y = i; } for (const s of [-1, 1]) at3(rbm(0.35, 0.16, 0.5, t, 0.06), s * 1.08, 0.6, 0, g); return g; };
const mkKey = () => { const g = new THREE.Group(), m = sm("#ffcf3a", { metalness: 0.75, roughness: 0.25, emissive: "#ffb000", emissiveIntensity: 0.35 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 14, 36), m); r.castShadow = true; at3(r, 0, 0.62, 0, g); at3(cyl(0.1, 0.1, 1.5, m), 0, -0.5, 0, g); at3(rbm(0.42, 0.15, 0.15, m, 0.03), 0.24, -1.12, 0, g); at3(rbm(0.3, 0.15, 0.15, m, 0.03), 0.2, -0.82, 0, g); return g; };
const mkBtn = (col) => { const g = new THREE.Group(); at3(cyl(0.95, 1.05, 0.3, sm("#33363f", { metalness: 0.4 }), 36), 0, 0.15, 0, g); const b = at3(cyl(0.68, 0.72, 0.42, sm(col, { emissive: col, emissiveIntensity: 0.55, roughness: 0.25 }), 36), 0, 0.46, 0, g); g.userData.b = b; g.userData.press = (k) => (b.position.y = 0.46 - 0.24 * k); return g; };
// foule légère (instances) : pts = [[x, z, ry, taille], …]
function mkCrowd(n, cols, o = {}) { const g = new THREE.Group(); const G = [[new RoundedBoxGeometry(2, 2, 1, 2, 0.14), 0, 3, 0, "c"], [new RoundedBoxGeometry(1.95, 2, 0.98, 2, 0.12), 0, 1, 0, "p"], [new RoundedBoxGeometry(0.95, 2, 0.95, 2, 0.12), -1.5, 3, 0, "c", 1], [new RoundedBoxGeometry(0.95, 2, 0.95, 2, 0.12), 1.5, 3, 0, "c", 1], [new THREE.CylinderGeometry(0.62, 0.62, 1.2, 20), 0, 4.62, 0, "s"], [new THREE.SphereGeometry(0.76, 20, 12, 0, 7, 0, 1.75), 0, 4.95, -0.05, o.hat ? "h" : "r"]]; const SK = ["#f3cfa8", "#c98f63", "#8a5a3c", "#f6dcc4"], HR = ["#2a1a14", "#7a4b2a", "#e0b04a", "#1c1310", "#a5532a"], PT = ["#2c3e63", "#4a4038", "#333a55"]; const cl = new THREE.Color(); const ms = G.map(([ge, , , , k]) => { const m = new THREE.InstancedMesh(ge, sm("#ffffff", { roughness: 0.55 }), n); m.castShadow = true; m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, cl.set({ c: cols[i % cols.length], p: PT[i % 3], s: SK[(i * 7 + 1) % 4], r: HR[(i * 3) % 5], h: o.hat }[k])); g.add(m); return m; });
  const ft = cvTex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = "#111"; for (const x of [40, 88]) { c.beginPath(); c.ellipse(x, 52, 9, 13, 0, 0, 7); c.fill(); } c.lineWidth = 7; c.strokeStyle = "#111"; c.beginPath(); if (o.mad) { c.moveTo(22, 28); c.lineTo(52, 40); c.moveTo(106, 28); c.lineTo(76, 40); c.moveTo(46, 92); c.lineTo(82, 92); } else if (o.sad) c.arc(64, 106, 20, 3.6, 5.8); else c.arc(64, 74, 20, 0.4, 2.7); c.stroke(); }); const fm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshBasicMaterial({ map: ft, transparent: true }), n); fm.frustumCulled = false; g.add(fm);
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), L = new THREE.Matrix4(); g.userData.set = (set, pts, t = 0, hop = 0, armUp = 0) => { g.visible = true; g.position.set(X[set], 0, 0); for (let i = 0; i < n; i++) { const p = pts[i]; if (!p) { M.makeScale(0, 0, 0); for (const m of [...ms, fm]) m.setMatrixAt(i, M); continue; } const s = p[3] || 1, y = (p[4] || 0) + Math.abs(Math.sin(t * 9 + i * 1.7)) * hop; R.makeRotationY(p[2] || 0).scale(V(s, s, s)).setPosition(p[0], y, p[1]); ms.forEach((m, j) => { const [, x, yy, z, , arm] = G[j]; L.makeTranslation(x, yy, z); if (arm && armUp) { const a = -2.6 * armUp + Math.sin(t * 8 + i) * 0.25; L.makeRotationX(a).setPosition(x, 3.9 - Math.cos(a) * 0.95, -Math.sin(a) * 0.95); } M.multiplyMatrices(R, L); m.setMatrixAt(i, M); }); L.makeTranslation(0, 4.6, 0.66); M.multiplyMatrices(R, L); fm.setMatrixAt(i, M); } for (const m of [...ms, fm]) m.instanceMatrix.needsUpdate = true; }; return prop(g); }
const signP = (l1, l2, bg, fg, w = 3.4, h = 2) => { const g = new THREE.Group(); at3(cyl(0.09, 0.09, 3.2, sm("#8a5a35")), 0, 1.6, 0, g); at3(rbm(w + 0.2, h + 0.2, 0.16, sm("#ffffff"), 0.08), 0, 3.4 + h / 2 - 0.6, 0, g); const t = cvTex(w * 200, h * 200, (c, a, b) => { c.fillStyle = bg; c.fillRect(0, 0, a, b); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; const f = (s, y, m) => { let z = 150; do { z -= 4; c.font = `900 ${z}px Montserrat`; } while (c.measureText(s).width > a * 0.88 || z > m); c.fillText(s, a / 2, y); }; if (l2) { f(l1, b * 0.32, b * 0.36); f(l2, b * 0.68, b * 0.36); } else f(l1, b * 0.52, b * 0.6); }); plane(g, w, h, t, 0, 3.4 + h / 2 - 0.6, 0.1); return g; };
// ---------- habillage à l'écran ----------
const HUD = document.createElement("div"); HUD.style.cssText = "position:absolute;inset:0;font-family:Montserrat,sans-serif"; document.getElementById("caps").appendChild(HUD);
const popK = (k) => (k <= 0 ? 0 : k < 0.14 ? 0.5 + (k / 0.14) * 0.62 : k < 0.24 ? 1.12 - ((k - 0.14) / 0.1) * 0.12 : 1);
const subBtn = (t, click, end, after = "ABONNÉ ✓", y = 1390) => { if (t > end) return ""; const on = t >= click, k = (t < 0.01 ? 1 : popK(t + 0.14)) * (on ? 1 + 0.14 * Math.max(0, 1 - (t - click) * 5) : t > click - 0.15 ? 0.93 : 1) * (t > end - 0.15 ? Math.max(0, (end - t) / 0.15) : 1); const hx = 640, hy = y + 70 + Math.max(0, click - t) * 260; return `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center"><div style="display:inline-block;transform:scale(${k});background:${on ? "#23c26b" : "#ff2f45"};color:#fff;font-weight:900;font-size:78px;padding:34px 74px;border-radius:100px;box-shadow:0 14px 34px rgba(0,0,0,.4);border:7px solid #fff">${on ? after : "S'ABONNER"}</div></div>` + (t < click + 0.35 ? `<div style="position:absolute;left:${hx}px;top:${hy}px;font-size:150px;line-height:1">👆</div>` : ""); };
const chip = (html, y = 210, st = "") => `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center"><div style="display:inline-block;background:rgba(18,20,34,.88);color:#fff;font-weight:900;font-size:56px;padding:20px 46px;border-radius:44px;border:5px solid #fff;${st}">${html}</div></div>`;
const duelBar = (l, r, cl, cr, k, y = 210, pulse = 1) => `<div style="position:absolute;left:70px;top:${y}px;width:940px;transform:scale(${pulse})"><div style="display:flex;justify-content:space-between;color:#fff;font-weight:900;font-size:40px;text-shadow:0 3px 8px rgba(0,0,0,.8);margin-bottom:12px"><span>${l}</span><span>${r}</span></div><div style="position:relative;height:64px;border-radius:40px;border:6px solid #fff;overflow:hidden;background:${cr};box-shadow:0 8px 24px rgba(0,0,0,.35)"><div style="position:absolute;left:0;top:0;bottom:0;width:${k * 100}%;background:${cl}"></div><div style="position:absolute;left:calc(${k * 100}% - 5px);top:0;bottom:0;width:10px;background:#fff"></div></div></div>`;
let hudOf = () => ""; let hudLast = null; function drawHud(t) { const h = hudOf(t); if (h !== hudLast) HUD.innerHTML = hudLast = h; }
// ---------------- accessoires « Dans ce monde » ----------------
// étiquette au-dessus d'une tête (taille en cm, nombre de pas…)
const TAGS = []; function tag(ch, txt, o = {}) { TAGS.push({ ch, txt, ...o }); }
const tagsHtml = () => TAGS.splice(0).map((g) => { g.ch.root.updateMatrixWorld(true); const p = project(g.pos || headC(g.ch).add(V(0, (g.up || 1.05) * g.ch.scale, 0))), z = g.z || 62, h = z * 1.75, w = g.txt.length * z * 0.62 + z * 1.3; let y = p[1] - h - 14 + (g.dy || 0); if (y + h > 445 && y < 600) y = 445 - h; const x = clamp(p[0], w / 2 + 24, 1056 - w / 2); y = clamp(y, 160, 1700); return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translateX(-50%);white-space:nowrap;background:${g.col || "#1b2140"};color:#fff;font-weight:900;font-size:${z}px;line-height:1;padding:${z * 0.3}px ${z * 0.6}px;border-radius:${z}px;border:6px solid #fff;box-shadow:0 8px 22px rgba(0,0,0,.35)">${g.txt}</div>`; }).join("");
const RED = "#e5203a", GRN = "#1f9d55";
const nb = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, " ");
// assis sur un siège de hauteur h
const assis = (ch, set, x, z, ry, s, h) => { put(ch, set, x, h + 0.47 * s - 2 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; ch.arms[0].rotation.x = ch.arms[1].rotation.x = -0.55; return ch; };
const parTerre = (ch, set, x, z, ry, s) => assis(ch, set, x, z, ry, s, 0.05);
const penche = (ch, k) => { ch.hips.rotation.x = k; ch.legs[0].rotation.x = ch.legs[1].rotation.x = -k; };
// silhouette (ombre) peinte sur un mur
const silT = (draw) => cvTex(900, 1200, (g) => { g.clearRect(0, 0, 900, 1200); g.fillStyle = "#fff"; g.strokeStyle = "#fff"; g.lineCap = "round"; g.lineJoin = "round"; g.shadowColor = "#fff"; g.shadowBlur = 14; draw(g); });
const mkSil = (draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 8.4), new THREE.MeshBasicMaterial({ map: silT(draw), color: "#0c0a18", transparent: true, opacity: 0.72, toneMapped: false, depthWrite: false })); m.geometry.translate(0, 4.2, 0); m.isLine2 = true; return prop(m); };
const R_ = (g, x, y, w, h, r = 22) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const L_ = (g, x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const SIL = {
  heros: (g) => { g.beginPath(); g.moveTo(330, 420); g.lineTo(570, 420); g.quadraticCurveTo(720, 760, 860, 900); g.quadraticCurveTo(640, 960, 560, 1010); g.lineTo(330, 1000); g.fill(); R_(g, 360, 200, 180, 180, 50); R_(g, 330, 400, 240, 330, 24); L_(g, 290, 440, 120, 610, 96); L_(g, 120, 610, 300, 700, 90); L_(g, 610, 440, 760, 130, 96); L_(g, 400, 740, 350, 1120, 108); L_(g, 510, 740, 570, 1120, 108); },
  ballet: (g) => { R_(g, 370, 260, 160, 160, 60); g.beginPath(); g.arc(450, 236, 52, 0, 7); g.fill(); R_(g, 370, 430, 160, 230, 30); L_(g, 360, 460, 250, 280, 66); L_(g, 250, 280, 420, 120, 60); L_(g, 540, 460, 650, 280, 66); L_(g, 650, 280, 480, 120, 60); g.beginPath(); g.ellipse(450, 680, 300, 74, 0, 0, 7); g.fill(); L_(g, 440, 700, 440, 1120, 78); L_(g, 440, 1120, 440, 1165, 40); L_(g, 480, 720, 730, 860, 78); L_(g, 730, 860, 470, 960, 62); },
  guitare: (g) => { R_(g, 350, 230, 190, 180, 44); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(340 + i * 30, 270); g.lineTo(330 + i * 38, 120 + (i % 2) * 40); g.lineTo(385 + i * 28, 270); g.fill(); } R_(g, 330, 430, 230, 300, 24); L_(g, 300, 470, 190, 640, 90); L_(g, 190, 640, 360, 740, 84); L_(g, 590, 470, 740, 520, 90); L_(g, 340, 760, 800, 420, 46); R_(g, 770, 350, 90, 110, 18); g.beginPath(); g.ellipse(330, 770, 170, 118, -0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(420, 690, 110, 90, -0.6, 0, 7); g.fill(); L_(g, 390, 740, 280, 1120, 108); L_(g, 500, 740, 640, 1120, 108); },
  lion: (g) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * 6.2832, r = i % 2 ? 236 : 292; g.lineTo(330 + Math.cos(a) * r, 520 + Math.sin(a) * r); } g.fill(); g.beginPath(); g.ellipse(560, 880, 270, 170, 0, 0, 7); g.fill(); for (const x of [370, 470, 690, 780]) L_(g, x, 930, x, 1130, 88); g.lineWidth = 36; g.beginPath(); g.moveTo(800, 830); g.quadraticCurveTo(900, 700, 820, 560); g.stroke(); g.beginPath(); g.arc(815, 540, 52, 0, 7); g.fill(); },
  astro: (g) => { g.beginPath(); g.arc(450, 270, 215, 0, 7); g.fill(); R_(g, 210, 440, 480, 420, 50); R_(g, 300, 450, 300, 370, 40); L_(g, 270, 540, 130, 800, 130); L_(g, 630, 540, 770, 800, 130); L_(g, 370, 820, 350, 1090, 150); L_(g, 530, 820, 550, 1090, 150); R_(g, 250, 1070, 190, 100, 30); R_(g, 460, 1070, 190, 100, 30); g.shadowBlur = 0; g.globalCompositeOperation = "destination-out"; g.lineWidth = 16; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(450, 280, 140, 112, 0, 0, 7); g.stroke(); g.globalAlpha = 0.5; R_(g, 390, 560, 120, 86, 14); },
};
// fil rouge : tube qui passe par des points du monde
let FILS_; const FILS = () => FILS_ ||= [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#ff1f3d", emissive: "#ff1030", emissiveIntensity: 0.9, roughness: 0.4 })); m.frustumCulled = false; m.castShadow = true; return prop(m); });
const fil = (pts, r = 0.055, i = 0) => { const m = FILS()[i]; m.visible = true; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), Math.min(600, pts.length * 22), r, 7); };
const P_ = (set, ...a) => a.map((p) => V(X[set] + p[0], p[1], p[2]));
const wri = (ch, side = 1, off = 0) => { ch.root.updateMatrixWorld(true); return ch.arms[side].localToWorld(new THREE.Vector3(0, -1.55, off)); };
const bra = (ch, side = 1, i = 0) => { const b = (REF.brac ||= [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.26, 1.12), new THREE.MeshStandardMaterial({ color: "#ff1f3d", emissive: "#ff1030", emissiveIntensity: 0.7 })); return prop(m); }))[i]; const p = wri(ch, side); b.visible = true; b.position.copy(p); ch.arms[side].getWorldQuaternion(b.quaternion); b.scale.setScalar(ch.scale); return p; };
const spire = (set, x, y, z, r, h, n, a0 = 0) => Array.from({ length: n * 10 + 1 }, (_, i) => { const a = a0 + (i / 10) * 6.2832; return V(X[set] + x + Math.cos(a) * r, y + (i / (n * 10)) * h, z + Math.sin(a) * r); });
const mkChat = (col = "#e8963c", bl = "#fff3e0") => { const g = new THREE.Group(), m = sm(col, { roughness: 0.75 }), w = sm(bl, { roughness: 0.8 }); at3(rbm(1.1, 1.0, 1.9, m, 0.35), 0, 0.95, 0, g); at3(rbm(1.25, 1.05, 1.0, m, 0.32), 0, 1.75, 0.95, g); at3(rbm(0.55, 0.36, 0.2, w, 0.1), 0, 1.5, 1.44, g); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4), m); e.castShadow = true; at3(e, s * 0.4, 2.42, 0.95, g); at3(sph(0.13, sm("#101010", { roughness: 0.1 })), s * 0.3, 1.86, 1.42, g); for (const z of [-0.65, 0.65]) at3(rbm(0.32, 0.75, 0.34, m, 0.12), s * 0.33, 0.38, z, g); } at3(sph(0.08, sm("#ff7f9a")), 0, 1.66, 1.55, g); const q_ = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 1.2, -0.9), V(0, 1.7, -1.5), V(0.1, 2.5, -1.5), V(0.3, 2.9, -1.3)]), 24, 0.13, 10), m); q_.castShadow = true; g.add(q_); return g; };
const mkBalai = () => { const g = new THREE.Group(); at3(cyl(0.09, 0.09, 5.4, sm("#c98a4a")), 0, 3.3, 0, g); at3(rbm(1.5, 0.35, 0.5, sm("#2f7fd8"), 0.08), 0, 0.75, 0, g); at3(rbm(1.4, 0.65, 0.4, sm("#f2d27a", { roughness: 1 }), 0.05), 0, 0.33, 0, g); return g; };
const mkLampe = () => { const g = new THREE.Group(); at3(cyl(0.42, 0.5, 0.14, sm("#3a72c0")), 0, 0.07, 0, g); at3(cyl(0.07, 0.07, 1.3, sm("#c9ccd1", { metalness: 0.7 })), 0, 0.75, 0, g); at3(cyl(0.4, 0.72, 0.75, sm("#ffe9a8", { emissive: "#ffcf5a", emissiveIntensity: 1.3 })), 0, 1.65, 0, g); const l = new THREE.PointLight("#ffd48a", 26, 18, 1.4); l.position.set(0, 1.5, 1.1); g.add(l); g.userData.l = l; return g; };
let neige; const doSnow = (set, x, z, lt) => { if (!neige) { neige = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 6, 5), new THREE.MeshBasicMaterial({ color: "#ffffff" }), 800); neige.frustumCulled = false; prop(neige); } neige.visible = true; neige.position.set(0, 0, 0); const M = new THREE.Matrix4(); for (let i = 0; i < 800; i++) { const rx = ((i * 0.618034) % 1) * 28 - 14, rz = ((i * 0.754877) % 1) * 24 - 12, y = 15 - ((((i * 0.569841) % 1) * 15 + lt * 3.2) % 15); M.makeTranslation(X[set] + x + rx + Math.sin(lt * 1.4 + i) * 0.35, y, z + rz); neige.setMatrixAt(i, M); } neige.instanceMatrix.needsUpdate = true; };
const mkSolN = () => { const g = new THREE.Group(), m = sm("#eef4ff", { roughness: 1 }); at3(new THREE.Mesh(new THREE.BoxGeometry(160, 0.5, 90), m), 0, 0.24, 22, g).receiveShadow = true; for (let i = 0; i < 26; i++) { const b = sph(1, m); b.scale.set(2 + (i % 3), 0.55, 1.5); at3(b, -32 + i * 2.6 + Math.sin(i * 7) * 2, 0.4, -2.2 - Math.abs(Math.sin(i * 3)) * 2.4, g); } return g; };
// fauteuil (assise à 2,1)
const mkFau = (col = "#a5423a") => { const g = new THREE.Group(), m = sm(col, { roughness: 0.85 }), d = sm("#8a322c", { roughness: 0.85 }), w = sm("#5b3421"); at3(rbm(4.4, 0.8, 3.2, m, 0.25), 0, 1.7, 0.1, g); at3(rbm(4.6, 0.9, 3.2, d, 0.15), 0, 0.95, 0, g); at3(rbm(5.4, 4.6, 0.9, m, 0.35), 0, 2.9, -1.75, g); for (const s of [-1, 1]) { at3(rbm(0.85, 2.3, 3.5, m, 0.32), s * 2.62, 1.75, 0, g); for (const z of [-1.4, 1.3]) at3(cyl(0.16, 0.12, 0.5, w), s * 2.3, 0.25, z, g); } return g; };
const mkGateau = () => { const g = new THREE.Group(); at3(cyl(1.3, 1.3, 0.1, sm("#eef3ff"), 40), 0, 0.05, 0, g); at3(cyl(1.0, 1.0, 0.75, sm("#fff3dc"), 40), 0, 0.46, 0, g); at3(cyl(1.03, 1.03, 0.25, sm("#ff8fb1"), 40), 0, 0.86, 0, g); for (let i = 0; i < 7; i++) { at3(cyl(0.05, 0.05, 0.45, sm("#5b8def")), Math.cos(i * 0.9) * 0.65, 1.2, Math.sin(i * 0.9) * 0.65, g); const f = sph(0.09, new THREE.MeshBasicMaterial({ color: "#ffb52e", toneMapped: false })); f.scale.y = 1.7; at3(f, Math.cos(i * 0.9) * 0.65, 1.53, Math.sin(i * 0.9) * 0.65, g); } return g; };
const cahier = (w, h, draw) => mkPaper(w, h, (c, W_, H_) => { lined(c, W_, H_, 150, 118); c.fillStyle = "#e9a0a0"; c.fillRect(W_ * 0.09, 0, 5, H_); c.textAlign = "left"; draw(c, W_, H_); }, "#fffaf0");
const btnAbo = (t) => subBtn(t, 1.0, 1.9) + tagsHtml();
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
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 32), sm("#c9a86a", { metalness: 0.6, roughness: 0.3 })); r.rotation.x = Math.PI / 2; r.position.set(x, h - 0.3, z); set.add(r);
}
const MTL = (t, w, h, bg, fg, size, border) => cvTex(w, h, (g) => { g.fillStyle = border || bg; g.fillRect(0, 0, w, h); if (border) { g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); } g.fillStyle = fg; g.font = `800 ${size}px Montserrat, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, h / 2 + size * 0.05); });
function plane(parent, w, h, tex, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, ...o })); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; }
function mkBowl(full) {
  const g = new THREE.Group(), w = sm("#fbfbfd", { roughness: 0.25, side: THREE.DoubleSide });
  const prof = [[0, 0], [0.42, 0], [0.45, 0.06], [0.72, 0.28], [0.9, 0.6], [0.93, 0.62], [0.9, 0.64], [0.84, 0.6], [0.66, 0.3], [0.4, 0.12], [0, 0.1]].map((p) => new THREE.Vector2(...p));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), w); b.castShadow = b.receiveShadow = true; g.add(b);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.915, 0.03, 8, 56), sm("#3f8fd8")); stripe.rotation.x = Math.PI / 2; stripe.position.y = 0.62; g.add(stripe);
  const cer = new THREE.Group(); g.add(cer); g.userData.cer = cer;
  const milk = new THREE.Mesh(new THREE.CircleGeometry(0.79, 48), sm("#fffdf6", { roughness: 0.2 })); milk.rotation.x = -Math.PI / 2; milk.position.y = 0.5; cer.add(milk);
  const cols = ["#e5383b", "#ff9f1c", "#ffd60a", "#70c541", "#c0392b"];
  for (let i = 0; i < 30; i++) { const r = 0.7 * Math.sqrt((i + 0.5) / 30), a = i * 2.39996; const l = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.042, 10, 20), sm(cols[i % 5], { roughness: 0.7 })); l.position.set(Math.cos(a) * r, 0.53 + (i % 3) * 0.015, Math.sin(a) * r); l.rotation.set(-Math.PI / 2 + Math.sin(i * 3.1) * 0.35, Math.cos(i * 1.7) * 0.35, 0); l.castShadow = true; cer.add(l); }
  const left = new THREE.Group(); g.add(left); g.userData.left = left;
  const pud = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), sm("#fff6df", { roughness: 0.1 })); pud.rotation.x = -Math.PI / 2; pud.position.y = 0.125; left.add(pud);
  for (const [x, z, c] of [[0.12, 0.05, "#e5383b"], [-0.16, 0.12, "#70c541"]]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.042, 10, 20), sm(c)); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.16, z); left.add(l); }
  const met = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
  const sp = new THREE.Group(); sp.position.set(0.55, 0.62, -0.25); sp.rotation.set(0, 0.5, 0.42); g.add(sp); const hd = rbm(1.15, 0.04, 0.1, met, 0.015); hd.position.x = 0.3; sp.add(hd);
  g.userData.set = (f) => { cer.visible = f; left.visible = !f; }; g.userData.set(full); return g;
}
// ---------------- accessoires ----------------
const PROPS = [], BILL = [];
const prop = (o) => { o.visible = false; scene.add(o); PROPS.push(o); return o; };
function show(o, set, x, y, z, ry = 0, s = 1) { o.visible = true; o.position.set(X[set] + x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); return o; }
const cyl = (a, b, h, m, n = 24) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m); x.castShadow = x.receiveShadow = true; return x; };
const sph = (r, m) => { const x = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m); x.castShadow = true; return x; };
const at3 = (o, x, y, z, p) => { o.position.set(x, y, z); p && p.add(o); return o; };
const glow = (col, k = 0.7) => sm(col, { emissive: col, emissiveIntensity: k, roughness: 0.25 });
function mkJar(n, cols, s = 1) { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.7, 28, 1, true), new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 0.85; g.add(gl); const bt = cyl(0.62, 0.62, 0.08, sm("#cfe8f2", { roughness: 0.1 })); bt.position.y = 0.04; g.add(bt); const lid = cyl(0.56, 0.6, 0.24, sm("#c9963f", { metalness: 0.5, roughness: 0.35 })); lid.position.y = 1.82; g.add(lid); g.userData.lid = lid; g.userData.balls = []; for (let i = 0; i < n; i++) { const a = i * 2.4, r = i % 4 === 3 ? 0 : 0.32; const b = sph(0.23, glow(cols[i % cols.length], 0.75)); b.position.set(Math.cos(a) * r, 0.3 + Math.floor(i / 4) * 0.38 + (i % 4) * 0.05, Math.sin(a) * r); g.add(b); g.userData.balls.push(b); } g.scale.setScalar(s); return g; }
function mkFridge() { const g = new THREE.Group(), w = sm("#eef1f2", { roughness: 0.35 }), ins = sm("#f8fbfc", { roughness: 0.4, emissive: "#dff2ff", emissiveIntensity: 0.25 }); for (const [a, b, c, x, y, z] of [[0.22, 7.4, 2.4, -1.6, 3.8, 0], [0.22, 7.4, 2.4, 1.6, 3.8, 0], [3.4, 0.22, 2.4, 0, 7.4, 0], [3.4, 0.3, 2.4, 0, 0.2, 0], [3.4, 7.4, 0.18, 0, 3.8, -1.1]]) at3(rbm(a, b, c, w, 0.05), x, y, z, g); for (const y of [1.9, 3.5, 5.1]) at3(rbm(3.0, 0.1, 2.0, ins, 0.03), 0, y, 0, g);
  at3(sph(0.28, sm("#ffe14a", { roughness: 0.5 })), 0.5, 3.83, 0.2, g).scale.set(1.25, 1, 1); const mk = at3(rbm(0.55, 1.2, 0.55, sm("#ffffff"), 0.06), -0.7, 5.75, 0.2, g); plane(g, 0.5, 0.4, MTL("LAIT", 200, 160, "#4c8fe0", "#fff", 70), -0.7, 5.75, 0.49); const h = new THREE.Group(); h.position.set(1.65, 0, 1.25); g.add(h); at3(rbm(3.4, 7.4, 0.3, w, 0.08), -1.7, 3.8, 0, h); at3(rbm(0.12, 1.6, 0.16, sm("#9aa4ab", { metalness: 0.6 }), 0.04), -3.05, 4.4, 0.24, h); g.userData.door = h; return g; }
// feuille : dessin à plat
function mkPaper(w, h, draw, col = "#fffdf2") { const g = new THREE.Group(); const t = cvTex(Math.round(w * 420), Math.round(h * 420), (c, W_, H_) => { c.fillStyle = col; c.fillRect(0, 0, W_, H_); draw(c, W_, H_); }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, h), [sm("#e9e4d2"), sm("#e9e4d2"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), sm("#e9e4d2"), sm("#e9e4d2"), sm("#e9e4d2")]); m.castShadow = m.receiveShadow = true; g.add(m); return prop(g); }
const lined = (c, W_, H_, y0 = 200, st = 118) => { c.strokeStyle = "#b9d3ee"; c.lineWidth = 3; for (let y = y0; y < H_; y += st) { c.beginPath(); c.moveTo(0, y); c.lineTo(W_, y); c.stroke(); } };
const hand_ = (c, t, x, y, s, col = "#22357a") => { c.fillStyle = col; c.font = `${s}px 'Patrick Hand'`; c.fillText(t, x, y); };
// particules : fumée / braises / éclats
const mkPuffs = (n, col, em = 0) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = sph(1, new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.8, roughness: 1, emissive: col, emissiveIntensity: em, depthWrite: false })); p.castShadow = false; g.add(p); } return prop(g); };
function puff(g, set, x, y, z, k, s = 1) { show(g, set, x, y, z); g.children.forEach((p, i) => { const a = i * 2.4, r = (0.3 + 1.2 * eout(clamp(k, 0, 1))) * s; p.position.set(Math.cos(a) * r, (i % 3) * 0.5 * s + k * 1.2 * s, Math.sin(a) * r * 0.6); p.scale.setScalar(Math.max(0.001, (0.35 + 0.35 * k) * s * (1 - clamp(k, 0, 1) * 0.5))); p.material.opacity = 0.85 * (1 - clamp(k, 0, 1)); }); if (k >= 1 || k < 0) g.visible = false; }
let rain; function doRain(set, x, z, lt) { rain.visible = true; const M = new THREE.Matrix4(); for (let i = 0; i < 700; i++) { const rx = ((i * 0.618034) % 1) * 26 - 13, rz = ((i * 0.754877) % 1) * 22 - 11, y = 14 - ((((i * 0.569841) % 1) * 14 + lt * 26) % 14); M.makeTranslation(X[set] + x + rx, y, z + rz); rain.setMatrixAt(i, M); } rain.instanceMatrix.needsUpdate = true; }
const CARDS = {}; // petites images rondes (souvenirs)
const pic = { lundi: (g) => { g.fillStyle = "#fff"; g.fillRect(56, 60, 144, 136); g.fillStyle = "#e5383b"; g.fillRect(56, 60, 144, 40); g.fillStyle = "#1d2440"; g.font = "900 44px Montserrat"; g.textAlign = "center"; g.fillText("LUN", 128, 160); }, plage: (g) => { g.fillStyle = "#6fd0ff"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffe04a"; g.beginPath(); g.arc(180, 78, 32, 0, 7); g.fill(); g.fillStyle = "#2f8fe8"; g.fillRect(0, 130, 256, 50); g.fillStyle = "#ffe0a0"; g.fillRect(0, 172, 256, 90); g.fillStyle = "#e5383b"; g.beginPath(); g.moveTo(50, 150); g.arc(98, 150, 48, Math.PI, 0); g.fill(); g.fillStyle = "#7a4b2a"; g.fillRect(95, 150, 6, 62); }, maison: (g) => { g.fillStyle = "#9fe0a0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff3dc"; g.fillRect(76, 124, 104, 80); g.fillStyle = "#d8403a"; g.beginPath(); g.moveTo(58, 128); g.lineTo(128, 64); g.lineTo(198, 128); g.fill(); g.fillStyle = "#7a4b2a"; g.fillRect(114, 156, 28, 48); }, enfance: (g) => { g.fillStyle = "#6fc3e8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#e5383b"; g.beginPath(); g.ellipse(168, 84, 30, 36, 0, 0, 7); g.fill(); g.strokeStyle = "#555"; g.lineWidth = 4; g.beginPath(); g.moveTo(168, 120); g.lineTo(142, 176); g.stroke(); g.fillStyle = "#f1d0a8"; g.fillRect(84, 100, 46, 44); g.fillStyle = "#5b3421"; g.fillRect(80, 90, 54, 18); g.fillStyle = "#3f7fe0"; g.fillRect(78, 146, 58, 48); g.fillStyle = "#222"; g.beginPath(); g.arc(97, 124, 4, 0, 7); g.arc(117, 124, 4, 0, 7); g.fill(); }, mariage: (g) => { g.fillStyle = "#c9b3ff"; g.fillRect(0, 0, 256, 256); g.lineWidth = 15; g.strokeStyle = "#ffcf3a"; for (const x of [102, 154]) { g.beginPath(); g.arc(x, 146, 40, 0, 7); g.stroke(); } g.fillStyle = "#ff4f7a"; g.font = "72px sans-serif"; g.textAlign = "center"; g.fillText("♥", 128, 92); }, noel: (g) => { g.fillStyle = "#27408f"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2fae5a"; for (const [y, w] of [[50, 44], [86, 60], [126, 76]]) { g.beginPath(); g.moveTo(128, y); g.lineTo(128 + w, y + 66); g.lineTo(128 - w, y + 66); g.fill(); } g.fillStyle = "#ffe04a"; g.beginPath(); g.arc(128, 50, 14, 0, 7); g.fill(); g.fillStyle = "#e5383b"; for (const [x, y] of [[110, 110], [148, 130], [108, 168], [150, 172]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } }, zoe: (g) => { g.fillStyle = "#ffe08a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c4622d"; g.fillRect(70, 62, 116, 120); g.fillStyle = "#f6d3b0"; g.fillRect(86, 90, 84, 80); g.fillStyle = "#222"; g.beginPath(); g.arc(110, 124, 7, 0, 7); g.arc(146, 124, 7, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = "#222"; g.beginPath(); g.arc(128, 134, 18, 0.3, 2.84); g.stroke(); } };
function mkMem(name) { const t = cvTex(256, 256, (g) => { g.save(); g.beginPath(); g.arc(128, 128, 116, 0, 7); g.clip(); pic[name](g); const r = g.createRadialGradient(96, 80, 10, 128, 128, 124); r.addColorStop(0, "rgba(255,255,255,0.45)"); r.addColorStop(0.45, "rgba(255,255,255,0)"); r.addColorStop(1, "rgba(255,240,190,0.65)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.restore(); g.lineWidth = 11; g.strokeStyle = "#fff6cf"; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); const g = new THREE.Group(); g.add(m); const h = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: cvTex(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 20, 64, 64, 63); q.addColorStop(0, "rgba(255,232,150,0.75)"); q.addColorStop(1, "rgba(255,232,150,0)"); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }) })); h.position.z = -0.02; g.add(h); BILL.push(g); return prop(g); }
// trajet d'un souvenir : de la tête de `ch` vers p1 (coordonnées du décor)
function fly(m, ch, set, p1, k, s = 1) { if (k <= 0) return; const a = headC(ch).add(V(0, 0.9 * ch.scale, 0.3)), b = V(X[set] + p1[0], p1[1], p1[2]), u = eio(clamp(k, 0, 1)); m.visible = true; m.position.lerpVectors(a, b, u); m.position.y += Math.sin(u * Math.PI) * 1.3; m.scale.setScalar(s * clamp(k * 6, 0.01, 1) * lerp(1, 0.45, seg(u, 0.72, 0.28))); }
// compteur de jours au poignet
function addCounter(ch, n0, side = 1) { const cvs = document.createElement("canvas"); cvs.width = 512; cvs.height = 236; const tx = new THREE.CanvasTexture(cvs); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const g = new THREE.Group(); g.position.y = -1.18; const b = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.56, 1.1, 3, 0.08), sm("#15171f", { roughness: 0.35 })); b.castShadow = true; g.add(b); const m = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }); for (const [x, z, ry, rz] of [[0, 0.56, 0, 0], [0, -0.56, Math.PI, Math.PI], [side * 0.56, 0, side * Math.PI / 2, 0], [-side * 0.56, 0, -side * Math.PI / 2, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.47), m); p.position.set(x, 0, z); p.rotation.set(0, ry, rz); g.add(p); } ch.arms[side > 0 ? 1 : 0].add(g); ch.cnt = g; ch.n0 = n0; ch.set = (n, red) => { g.visible = true; const k = Math.round(n) + (red ? "r" : ""); if (k === ch.cntK) return; ch.cntK = k; const c = cvs.getContext("2d"); c.fillStyle = red ? "#ff2f45" : "#0b1420"; c.fillRect(0, 0, 512, 236); c.fillStyle = red ? "#fff" : n < 100 ? "#ff4d5e" : "#46ffa0"; c.textAlign = "center"; c.font = "900 132px Montserrat"; c.fillText(Math.round(n).toLocaleString("fr-FR").replace(/\s/g, " "), 256, 138); c.font = "800 52px Montserrat"; c.fillText(n < 2 ? "JOUR" : "JOURS", 256, 206); tx.needsUpdate = true; }; }
// trois étoiles au-dessus de la tête
function addStars(ch, n0) { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.17 : 0.37; sh[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); const g = new THREE.Group(); g.position.y = 2.18; ch.head.add(g); ch.extras.stars = g; ch.stars = g; ch.n0 = n0; g.userData.m = [0, 1, 2].map((i) => { const m = new THREE.Mesh(geo, sm("#ffd23f", { emissive: "#ffb800", emissiveIntensity: 1.0, roughness: 0.3 })); m.position.set((i - 1) * 0.84, i === 1 ? 0.18 : 0, -0.06); g.add(m); return m; }); ch.star = (n, t = 0, pop = 9) => { g.visible = true; g.userData.m.forEach((m, i) => { const on = clamp(n - i, 0, 1), k = clamp(pop - i, 0, 1); m.material.color.set("#6b7080").lerp(new THREE.Color("#ffd23f"), on); m.material.emissiveIntensity = 1.0 * on; m.scale.setScalar(Math.max(0.001, k * (0.78 + 0.22 * on + (on > 0.05 && on < 0.95 ? Math.sin(on * 40) * 0.2 : 0)))); m.rotation.y = Math.sin(t * 2 + i) * 0.25; }); }; }
const lie = (ch, set, x, y, z, s) => { put(ch, set, x, y, z, 0, s); ch.root.rotation.set(-Math.PI / 2, 0, 0); };
// photo d'un personnage assis au sol, etc.
const hug = (ch, k = 1) => { ch.arms[0].rotation.set(-1.35 * k, 0, 0.55 * k); ch.arms[1].rotation.set(-1.35 * k, 0, -0.55 * k); };
const cry = (ch, lt, o = {}) => { ch.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: clamp(0.4 + lt * 0.6, 0, 1), ...o }); ch.neck.rotation.x = 0.18 + Math.sin(lt * 9) * 0.03; };
const SND = []; const snd = (k, t) => SND.push({ k, t: +t.toFixed(3) });

async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "lampRoundFloor", "pottedPlant", "plantSmall1", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",
    "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "kitchenBlender", "tableRound", "loungeChair", "bedSingle", "desk", "chairModernCushion", "trashcan", "cardboardBoxClosed"]);
  // ================= STREET =================
  {
    const S = addSet("street", 0);
    const skyT = (a, b, c, stars) => cvTex(stars ? 1024 : 64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(0.42, b); gr.addColorStop(0.52, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (stars) { g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.3 + ((i * 37) % 60) / 90; g.fillRect((i * 197.3) % w, (i * 83.7) % (h * 0.45), 1.6, 1.6); } } });
    REF.skyT = { day: skyT("#3d8fe0", "#8fd0ff", "#e8f7ff"), dusk: skyT("#3a3f8f", "#e88a6a", "#ffc98a"), night: skyT("#070d2e", "#1a2a6b", "#2a3d86", true) };
    REF.sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, map: REF.skyT.day })); S.add(REF.sky);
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
    const windows = [];
    const mkHouse = (hx, hz, ry, wc, rc, i, sp) => {
      const h = new THREE.Group(); h.position.set(hx, 0, hz); h.rotation.y = ry; S.add(h);
      const body = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sidingT(wc), roughness: 0.8 })); body.position.y = 4; body.castShadow = body.receiveShadow = true; h.add(body);
      const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4, 0);
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: shingle(rc), roughness: 0.7 })); roof.position.set(0, 8, -5.2); roof.castShadow = true; h.add(roof);
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 1.2), sm("#a0523d")); chim.position.set(3, 10.5, -1.5); chim.castShadow = true; h.add(chim);
      const fr = sm("#ffffff");
      for (const [x, y, w, hh] of [[-3.55, 2.35, 0.3, 4.1], [-1.25, 2.35, 0.3, 4.1], [-2.4, 4.35, 2.6, 0.3]]) { const f = rbm(w, hh, 0.35, fr, 0.04); f.position.set(x, y, 4.6); h.add(f); }
      const hinge = new THREE.Group(); hinge.position.set(-3.4, 0.4, 4.62); h.add(hinge);
      const door = rbm(2, 3.8, 0.2, sm(["#7a4b2a", "#c0392b", "#2c5f8a"][i % 3]), 0.05); door.position.set(1, 1.9, 0); hinge.add(door);
      for (const y of [1.0, 2.75]) { const pn = rbm(1.4, 1.3, 0.06, sm(["#8f5a35", "#d5493a", "#3a72a2"][i % 3]), 0.03); pn.position.set(1, y, 0.1); hinge.add(pn); }
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), sm("#d4b25a", { metalness: 0.8, roughness: 0.25 })); knob.position.set(1.72, 1.85, 0.2); hinge.add(knob);
      const step = rbm(3.2, 0.4, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.2, 5.3); h.add(step);
      for (const [wx, wy] of [[2.4, 2.7], [2.4, 6.2], [-2.4, 6.2]]) {
        const wf = rbm(2.6, 2.2, 0.25, fr, 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
        const gm = sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }); windows.push({ gm, sp });
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), gm); gl.position.set(wx, wy, 4.69); h.add(gl);
        const mu = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.7, 0.05), fr); mu.position.set(wx, wy, 4.74); h.add(mu);
        for (const s of [-1, 1]) { const sh = rbm(0.6, 2.2, 0.15, sm(rc), 0.03); sh.position.set(wx + s * 1.65, wy, 4.62); h.add(sh); }
      }
      for (let b = 0; b < 3; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), sm("#3f9a3a", { flatShading: true })); bush.position.set(1 + b * 1.45, 0.5, 5.7); bush.castShadow = true; h.add(bush); }
      if (hz < 0) { const path = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 5.2), sm("#d8d2c4")); path.position.set(-2.4, 0.04, 8.4); path.receiveShadow = true; h.add(path); }
      h.userData = { hinge }; return h;
    };
    for (let i = 0; i < 9; i++) {
      const [wc, rc] = houseCols[i % 5], hx = -52 + i * 15;
      if (i !== 6) { const h = mkHouse(hx, -12, 0, wc, rc, i, i === 1); (REF.houses ||= {})[i] = h;
        if (i === 1) REF.myst = h; if (i === 3) REF.bak = h; }
      mkHouse(hx + 4, 33, Math.PI, ...houseCols[(i + 2) % 5], i + 1, false);
    }
    REF.windows = windows;
    for (let i = 0; i < 8; i++) {
      const tx = -46 + i * 15;
      const t = new THREE.Group(); t.position.set(tx, 0, -4.6); t.scale.setScalar(0.85); S.add(t);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; tr.castShadow = true; t.add(tr);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2); b.castShadow = true; t.add(b); }
      if (i === 1 || i === 4) continue; const lp = new THREE.Group(); lp.position.set(tx + 1.5, 0.3, 3.5); S.add(lp);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
    }
    { // maison mystère : lueur derrière la porte + silhouette à la fenêtre
      const h = REF.myst;
      REF.glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 3.8), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(128, 256, (g, w, hh) => { const gr = g.createRadialGradient(w / 2, hh * 0.55, 10, w / 2, hh * 0.55, 170); gr.addColorStop(0, "#fff0b8"); gr.addColorStop(0.5, "#ffc65a"); gr.addColorStop(1, "#b86a20"); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }) })); REF.glow.position.set(-2.4, 2.3, 4.53); h.add(REF.glow);
      const st = cvTex(256, 208, (g, w, hh) => { g.clearRect(0, 0, w, hh); g.fillStyle = "#2a1a16"; g.beginPath(); g.roundRect(88, 66, 80, 76, 24); g.fill(); g.fillRect(66, 140, 124, 68); g.beginPath(); g.arc(74, 92, 21, 0, 7); g.arc(182, 92, 21, 0, 7); g.fill(); });
      REF.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), new THREE.MeshBasicMaterial({ map: st, transparent: true, toneMapped: false })); 
      lamp(S, -39.4, 3.0, -5.2, "#ffc06a", 0, 20, []); REF.doorLamp = S.userData.lamps.pop().l;
      lamp(S, -34.6, 2.6, -4.2, "#ffb24d", 9, 16, ["dusk", "night"]);
    }
    { // boulangerie
      const h = REF.bak;
      const bs = rbm(7.4, 1.3, 0.3, sm("#7a3b1e"), 0.08); bs.position.set(0.3, 4.95, 4.95); h.add(bs);
      plane(h, 7.1, 1.05, MTL("BOULANGERIE", 1024, 152, "#8a4524", "#fff3dc", 104), 0.3, 4.95, 5.12);
      const aw = cvTex(256, 64, (g, w, hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e5383b"; g.fillRect(i * 32, 0, 32, hh); } });
      const a = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 1.5), sm("#fff", { map: aw })); a.position.set(2.4, 3.95, 5.35); a.rotation.x = 0.45; a.castShadow = true; h.add(a);
      if (0) plane(h, 1.5, 0.62, MTL("FERMÉ", 360, 150, "#ffffff", "#e5383b", 82, "#e5383b"), -2.4, 2.75, 4.86);
    }
    { // mairie
      const m = new THREE.Group(); m.position.set(38, 0, -12); S.add(m); REF.mairie = m;
      const st = sm("#efe9dc", { roughness: 0.8 }), dk = sm("#1d2440");
      const b = rbm(14, 8.4, 9, st, 0.1); b.position.y = 4.6; m.add(b);
      for (let i = 0; i < 3; i++) { const s = rbm(15 - i * 0.6, 0.3, 4 - i * 0.9, sm("#d9d3c6"), 0.04); s.position.set(0, 0.15 + i * 0.3, 6.6 - i * 0.45); m.add(s); }
      for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 6.4, 24), st); c.position.set(-6 + i * 2.4, 4.1, 5.6); c.castShadow = true; m.add(c); }
      const ent = rbm(14.6, 1.5, 2.8, st, 0.06); ent.position.set(0, 8.0, 5.2); m.add(ent);
      const tri = new THREE.Shape(); tri.moveTo(-7.7, 0); tri.lineTo(0, 3); tri.lineTo(7.7, 0); tri.lineTo(-7.7, 0);
      const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 11, bevelEnabled: false }), sm("#e4dccb")); pd.position.set(0, 8.75, -4.3); pd.castShadow = true; m.add(pd);
      plane(m, 5.6, 1.1, MTL("ÉCOLE", 760, 150, "#1d2440", "#ffe04a", 104), 0, 8.0, 6.63);
      const d = rbm(2.6, 5, 0.25, sm("#8a3b1e"), 0.06); d.position.set(0, 3.4, 4.6); m.add(d);
      for (const x of [-4.8, 4.8]) { const w = rbm(1.7, 3, 0.2, dk, 0.05); w.position.set(x, 4, 4.55); m.add(w); }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 12), sm("#c9ccd1", { metalness: 0.7 })); pole.position.set(0, 14, 5); m.add(pole);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1, 20, 1), new THREE.MeshStandardMaterial({ map: MTL("ABC", 340, 210, "#ffffff", "#2f7fd8", 110), side: THREE.DoubleSide, roughness: 0.9 })); fl.position.set(1.75, 15.8, 5); fl.castShadow = true; m.add(fl); REF.flag = fl;
    }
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
    REF.bowlA = mkBowl(true); REF.bowlB = mkBowl(true); REF.bowlA.position.set(0, REF.tableTop + 0.01, -1.3); REF.bowlB.position.set(0, REF.tableTop + 0.01, 1.3); S.add(REF.bowlA); S.add(REF.bowlB);
    const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.25, REF.tableTop + 0.02, z); S.add(f); }
    for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffc98a", 38, 34, ["night"]);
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
    picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#ff8fbf"; g.fillRect(90, 90, 34, 80); g.fillStyle = "#8e63d6"; g.fillRect(140, 70, 44, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(107, 78, 16, 0, 7); g.arc(162, 56, 19, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(92, 60, 30, 10); g.fillStyle = "#5b3421"; g.fillRect(142, 34, 40, 12); });
    picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#e9f5e1"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 90, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2e7d32"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h - 30); g.lineTo(w / 2, 40); g.stroke(); });
    const clockFace = (hh, mm) => cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
      const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2; g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke(); g.fillStyle = "#c33"; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
    REF.clockDay = clockFace(7, 30); REF.clockNight = clockFace(2, 0);
    REF.clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), sm("#fff", { map: REF.clockDay })); REF.clock.position.set(-14.62, 8.2, 2); REF.clock.rotation.y = Math.PI / 2; S.add(REF.clock);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 10, 40), sm("#6b4a2f")); ring.position.copy(REF.clock.position); ring.rotation.y = Math.PI / 2; S.add(ring);
  }
  const matT = (map, r = 0.8) => new THREE.MeshStandardMaterial({ map, roughness: r });
  // ================= ÉCOLE (classe) =================
  {
    const S = addSet("class", 900);
    room(S, { cx: 0, cz: 0, w: 28, d: 24, h: 12, floor: matT(tiles("#e9e2d3", "#dcd3c0", 6, "#cfc6b3", [6, 5]), 0.5), wall: matT(paint("#d6ecd9", [1, 1])), low: matT(paint("#9fc9a8", [1, 1])), lowH: 3.6, trim: "#ffffff",
      openings: [{ wall: "W", at: -6, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "W", at: 1.5, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "E", at: 8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#c8a46e" }] });
    plane(S, 14, 5, cvTex(1400, 500, TH.board), 0, 6.6, -11.8);
    const bf = rbm(14.6, 5.6, 0.2, sm("#8a6a45"), 0.05); bf.position.set(0, 6.6, -11.95); S.add(bf);
    const tray = rbm(14, 0.2, 0.5, sm("#8a6a45"), 0.04); tray.position.set(0, 3.85, -11.75); S.add(tray);
    REF.studentChairs = [];
    for (const z of [0.5, 6.5]) for (const x of [-8, 0, 8]) { model(S, "desk", { h: 2.7, sx: 0.8, x, z, ry: Math.PI, solid: true }); REF.studentChairs.push(model(S, "chairModernCushion", { h: 4.0, sx: 1.4, sz: 1.4, x, z: z + 2.6, ry: Math.PI, colors: { carpetBlue: "#3a6fd6" } })); }
    model(S, "bookcaseOpen", { h: 7.5, x: 12.5, z: -6, ry: -Math.PI / 2 }); model(S, "pottedPlant", { h: 5, x: -12.6, z: -10.6 }); model(S, "trashcan", { h: 2.6, x: 10.4, z: -10.8 });
    ceilingLight(S, -7, -4, 12); ceilingLight(S, 7, -4, 12); lamp(S, 0, 10, -3, "#fff0d0", 50, 40, ["night"]);
    picture(S, -10.6, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = "#ff8a80"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "800 96px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("ABC", w / 2, h / 2 + 34); }, "#ffffff");
    picture(S, 10.6, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = "#82b1ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "800 96px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("123", w / 2, h / 2 + 34); }, "#ffffff");
  }
  // ================= CHAMBRE =================
  {
    const S = addSet("bed", 1200);
    REF.bedWall = [];
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: matT(planks("#d9b892", "#c9a47a", [4, 4]), 0.5), wall: matT(paint(TH.bedWall, [1, 1], "stars")), low: matT(paint("#ffffff", [1, 1])), lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: 4.5, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: TH.bedCol }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#ffffff" }] });
    REF.bed = model(S, "bedSingle", { w: 5.8, sy: 1.7, x: -4, z: -3.2, colors: { carpet: TH.bedCol, carpetWhite: "#ffffff" } }); REF.mattress = topAt(REF.bed, 1196, -3.2);
    REF.blanket = rbm(5.4, 0.9, 6.2, matT(cvTex(256, 256, (g, w, h) => { g.fillStyle = TH.bedCol; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.28)"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 26); }), 0.95), 0.3); REF.blanket.position.set(-4, REF.mattress + 0.42, -1.9); S.add(REF.blanket);
    model(S, "sideTableDrawers", { h: 3, x: 0.6, z: -6.95 }); model(S, "lampSquareTable", { h: 2.6, x: 0.6, y: 3, z: -7 }); lamp(S, 0.6, 5, -6.4, "#ffcf8a", 60, 22, ["night"]); lamp(S, 2, 9.5, 3, "#8ea8ff", 22, 26, ["night"]);
    model(S, "bookcaseOpen", { h: 7.2, x: 7.85, z: -4.5, ry: -Math.PI / 2 }); model(S, "rugRound", { w: 6.5, x: 2.4, z: 2.2, colors: { carpet: "#c9b3ff", carpetDarker: "#b59cf0" } }); model(S, "bear", { h: 1.9, x: -7.6, z: 5.6, ry: 0.8 });
    // commode au tiroir ouvert
    const cm = new THREE.Group(); cm.position.set(7.3, 0, 2.6); cm.rotation.y = -Math.PI / 2; S.add(cm); const wd = sm("#b98352", { roughness: 0.6 }), wl = sm("#d8a673", { roughness: 0.6 });
    const bd = rbm(5.6, 4.2, 2.6, wd, 0.1); bd.position.y = 2.1; cm.add(bd); for (const y of [0.9, 2.1, 3.3]) { const f = rbm(5.0, 1.0, 0.14, wl, 0.05); f.position.set(0, y, 1.34); cm.add(f); const k = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), sm("#d4b25a", { metalness: 0.7 })); k.position.set(0, y, 1.5); cm.add(k); }
    ceilingLight(S, 0, 0, 12);
    picture(S, -8.95, 6.6, 0.5, Math.PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#7ec8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff59d"; g.beginPath(); g.arc(w / 2, 130, 66, 0, 7); g.fill(); g.fillStyle = "#5fb544"; g.fillRect(0, h - 80, w, 80); }, "#ffffff");
  }
  // ================= HÔPITAL =================
  {
    const S = addSet("hosp", 1500);
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: matT(tiles("#eef4f6", "#dbe8ee", 6, "#c8d6dc", [4, 4]), 0.35), wall: matT(paint("#d3ebf2", [1, 1])), low: matT(paint("#8fc7d6", [1, 1])), lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: 4.5, w: 4.4, h: 4.4, y0: 4, kind: "window" }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#dfeaf0" }] });
    const b = model(S, "bedSingle", { w: 5.0, sy: 1.9, x: -2.5, z: -3.6, colors: { carpet: "#ffffff", carpetWhite: "#ffffff" } }); REF.hTop = topAt(b, 1497.5, -3.2);
    REF.hBlanket = rbm(4.6, 0.55, 4.6, sm("#9fd6e8", { roughness: 0.95 }), 0.25); REF.hBlanket.position.set(-2.5, REF.hTop + 0.3, -1.4); S.add(REF.hBlanket);
    REF.hChair = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 2.2, z: -3.0, ry: -Math.PI / 2, colors: { carpet: "#ffffff" } });
    const mo = new THREE.Group(); mo.position.set(-6.6, 0, -6.2); mo.rotation.y = 0.3; S.add(mo); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 12), sm("#aab4bf", { metalness: 0.6 })); pl.position.y = 2.5; mo.add(pl); const sc = rbm(3.0, 2.2, 0.5, sm("#e8edf0"), 0.12); sc.position.set(0, 6.0, 0); mo.add(sc);
    REF.ecg = cvTex(480, 340, () => {}); const em = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ map: REF.ecg, toneMapped: false })); em.position.set(0, 6.0, 0.27); mo.add(em);
    REF.beat = (lt, on = true) => { const g = REF.ecg.image.getContext("2d"), w = 480, h = 340; g.fillStyle = "#08222c"; g.fillRect(0, 0, w, h); g.strokeStyle = on ? "#3dff9a" : "#ff5d5d"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); for (let x = 0; x <= w; x += 6) { const p = ((x / w) * 2.2 + 10 - lt * 1.1) % 1; let y = 0; if (on) { if (p > 0.42 && p < 0.47) y = -30; else if (p >= 0.47 && p < 0.53) y = 95; else if (p >= 0.53 && p < 0.58) y = -55; } g.lineTo(x, h * 0.55 - y); } g.stroke(); g.fillStyle = on ? "#3dff9a" : "#ff5d5d"; g.font = "80px sans-serif"; g.fillText("♥", 20, 80); REF.ecg.needsUpdate = true; };
    lamp(S, 0, 9, 0, "#ffd9a8", 34, 34, ["night"]); ceilingLight(S, 0, 0, 12); model(S, "pottedPlant", { h: 5, x: 7.4, z: -6.4 });
    picture(S, -8.95, 6.8, 0, Math.PI / 2, 3, 2.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e5383b"; g.fillRect(w / 2 - 22, 34, 44, h - 68); g.fillRect(w / 2 - (h - 68) / 2, h / 2 - 22, h - 68, 44); }, "#ffffff");
  }
  // ================= BOUTIQUE =================
  {
    const S = addSet("shop", 1800);
    room(S, { cx: 0, cz: 0, w: 20, d: 18, h: 12, floor: matT(planks("#8a5a3a", "#74482c", [4, 4]), 0.45), wall: matT(paint(TH.shopWall, [1, 1], "stripes")), low: matT(paint(TH.shopLow, [1, 1])), lowH: 3.4, trim: "#e9cf9a",
      openings: [{ wall: "E", at: 3, w: 4.4, h: 4.4, y0: 4, kind: "window" }, { wall: "W", at: 3, w: 3.8, h: 8, y0: 0, kind: "door", color: "#a8623a" }] });
    const wd = sm("#7a4b2a", { roughness: 0.55 }); for (const y of [4.6, 7.0, 9.4]) { const sh = rbm(17, 0.28, 1.6, wd, 0.05); sh.position.set(0, y, -8.1); S.add(sh); }
    const cl = ["#ffd23f", "#ff6f91", "#4cc9f0", "#7bd88f", "#c77dff", "#ff9f45"];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const y = 4.74 + r * 2.4, x = -7.4 + i * 1.85; const j = TH.jars ? mkJar(7, [cl[(i + r * 2) % 6], cl[(i * 2 + r) % 6]], 0.62) : (() => { const g = new THREE.Group(), m = sm(cl[(i * 2 + r) % 6], { roughness: 0.25 }); const b = rbm(0.75, 1.3, 0.75, m, 0.18); b.position.y = 0.65; g.add(b); const c = rbm(0.4, 0.35, 0.4, sm("#fff"), 0.06); c.position.y = 1.45; g.add(c); return g; })(); j.position.set(x, y, -8.1); S.add(j); }
    if (TH.jars) { const ct = rbm(9, 3.4, 2.2, sm("#8f5a35", { roughness: 0.5 }), 0.12); ct.position.set(0, 1.7, -3.2); S.add(ct); const tp = rbm(9.6, 0.3, 2.8, sm("#5f3820", { roughness: 0.35 }), 0.08); tp.position.set(0, 3.5, -3.2); S.add(tp); S.updateMatrixWorld(true); S.userData.solids.push(new THREE.Box3().setFromObject(ct)); REF.count = 3.66; }
    lamp(S, 0, 9, 0, "#ffc98a", 60, 36, ["night"]); ceilingLight(S, -5, 1, 12); ceilingLight(S, 5, 1, 12);
  }
  // ================= PETIT APPARTEMENT =================
  {
    const S = addSet("flat", 2400);
    room(S, { cx: 0, cz: 0, w: 15, d: 15, h: 11, floor: matT(planks("#a98a68", "#957653", [3, 3]), 0.6), wall: matT(paint("#d9cdb4", [1, 1])), low: matT(paint("#b9aa8c", [1, 1])), lowH: 3.4, trim: "#efe6d2",
      openings: [{ wall: "N", at: 0, w: 3.4, h: 3.4, y0: 4.6, kind: "window", curtains: "#c08a7a" }, { wall: "S", at: 4, w: 3.8, h: 8, y0: 0, kind: "door", color: "#a9865e" }] });
    const tb = model(S, "tableRound", { h: 3.0, sx: 0.58, sz: 0.58, x: 0, z: -3.9, solid: !TH.noTable }); REF.fTop = topAt(tb, 2400, -3.9); tb.visible = !TH.noTable;
    REF.fChair = model(S, "chairCushion", { h: 4.4, sx: 1.25, sz: 1.25, x: -2.9, z: -4.6, ry: 1.2 }); REF.fChair.visible = !TH.noTable;
    const ft = mkFridge(); ft.position.set(-5.7, 0, -5.4); ft.rotation.y = 0.0; S.add(ft); REF.fridge = ft;
    const wr = new THREE.Group(); wr.position.set(5.5, 0, -5.8); S.add(wr); REF.ward = wr; const wm = sm("#9a6a42", { roughness: 0.6 }), wi = sm("#c89a6c", { roughness: 0.7 });
    for (const [w, h, d, x, y, z] of [[0.2, 8, 2.4, -1.9, 4, 0], [0.2, 8, 2.4, 1.9, 4, 0], [4, 0.2, 2.4, 0, 8, 0], [4, 0.2, 2.4, 0, 0.1, 0], [4, 8, 0.15, 0, 4, -1.15], [3.7, 0.18, 2.1, 0, 5.6, 0], [3.7, 0.18, 2.1, 0, 2.6, 0]]) { const b = rbm(w, h, d, h === 8 && w === 4 ? wi : wm, 0.04); b.position.set(x, y, z); wr.add(b); }
    for (const [x, y, c] of [[-0.9, 3.0, "#e8a24a"], [0.9, 3.0, "#5b8def"], [-0.9, 3.65, "#7bd88f"], [0.9, 3.65, "#ff8fb1"], [-0.9, 5.98, "#c9b3ff"]]) { const f = rbm(1.6, 0.6, 1.6, sm(c, { roughness: 0.95 }), 0.2); f.position.set(x, y, 0); wr.add(f); }
    REF.wardD = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 1.95, 0, 1.25); wr.add(h); const d = rbm(1.9, 7.8, 0.16, wm, 0.04); d.position.set(-s * 0.95, 4, 0); h.add(d); const k = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), sm("#d4b25a", { metalness: 0.7 })); k.position.set(-s * 1.7, 4, 0.15); h.add(k); return h; });
    model(S, "loungeChair", { h: 4.2, x: -5.8, z: 2.6, ry: Math.PI / 2, colors: { carpet: "#8f7f6a" } }); model(S, "cardboardBoxClosed", { h: 1.8, x: 6.2, z: 3.6, ry: 0.3 }); model(S, "cardboardBoxClosed", { h: 1.4, x: 6.1, y: 1.8, z: 3.5, ry: 0.7 });
    const cr = cvTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#7a6c50"; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 0); g.lineTo(140, 60); g.lineTo(100, 110); g.lineTo(150, 170); g.lineTo(130, 256); g.moveTo(140, 60); g.lineTo(200, 90); g.moveTo(100, 110); g.lineTo(50, 140); g.stroke(); }); const ck = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: cr, transparent: true })); ck.position.set(2.8, 9, -7.45); S.add(ck);
    pendant(S, 0, -3.9, 11, "#d8c9a0"); lamp(S, 0, 7.8, -1.2, "#ffc98a", 34, 30, ["night"]);
  }
  const NEED = new Set(TH.sets || []);
  // ================= BOULANGERIE (intérieur) =================
  if (NEED.has("bak")) {
    const S = addSet("bak", 2700), P = TH.poor;
    room(S, { cx: 0, cz: 0, w: 20, d: 18, h: 11, floor: matT(tiles(P ? "#cdbfa6" : "#f4ead8", P ? "#b3a387" : "#e2b48f", 6, "#bba98c", [5, 4]), 0.45), wall: matT(paint(P ? "#d9c9a8" : "#ffe9c4", [1, 1])), low: matT(paint(P ? "#a98a68" : "#c9603f", [1, 1])), lowH: 3.4, trim: P ? "#cbb28a" : "#ffffff",
      openings: [{ wall: "E", at: 2, w: 4.6, h: 4.6, y0: 3.6, kind: "window" }, { wall: "W", at: 4, w: 3.8, h: 8, y0: 0, kind: "door", color: "#8a5a35" }] });
    const wd = sm(P ? "#7a5a3f" : "#a8683a", { roughness: 0.55 }), tp = sm(P ? "#5d4330" : "#6b3d22", { roughness: 0.35 });
    const ct = rbm(9, 3.2, 2.2, wd, 0.12); ct.position.set(0, 1.6, -2.4); S.add(ct); const t2 = rbm(9.6, 0.3, 2.8, tp, 0.08); t2.position.set(0, 3.32, -2.4); S.add(t2); for (let i = 0; i < 5; i++) { const p = rbm(1.5, 2.2, 0.1, tp, 0.05); p.position.set(-3.5 + i * 1.75, 1.6, -1.27); S.add(p); }
    S.updateMatrixWorld(true); S.userData.solids.push(new THREE.Box3().setFromObject(ct)); REF.ctop = 3.48;
    for (const y of [4.7, 7.1]) { const sh = rbm(9.5, 0.26, 1.6, wd, 0.05); sh.position.set(4.2, y, -8.1); S.add(sh); }
    if (!P) for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const y = 4.85 + r * 2.4, x = 0.1 + i * 1.02; if (r) { const b = mkBag(1.9); b.rotation.set(0.12, 0, Math.PI / 2 - 0.05); b.position.set(x, y + 0.95, -8.1); S.add(b); } else { const b = i % 2 ? mkPac() : mkCroi(); b.scale.setScalar(0.52); b.position.set(x, y, -7.8); S.add(b); } }
    else for (const [x, y] of [[1.2, 4.85], [6.6, 4.85], [4, 7.25]]) { const b = mkBag(1.7, "#a98a5c"); b.position.set(x, y + 0.27, -8.0); S.add(b); }
    const ov = new THREE.Group(); ov.position.set(-5.8, 0, -7.4); S.add(ov); const br = matT(cvTex(256, 256, (g) => { g.fillStyle = P ? "#8d5a45" : "#b5563c"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#e0c7a8"; g.lineWidth = 5; for (let y = 0; y < 8; y++) { g.beginPath(); g.moveTo(0, y * 32); g.lineTo(256, y * 32); g.stroke(); for (let x = 0; x < 4; x++) { g.beginPath(); g.moveTo(x * 64 + (y % 2) * 32, y * 32); g.lineTo(x * 64 + (y % 2) * 32, y * 32 + 32); g.stroke(); } } }, [1.5, 2])); const bd = rbm(5.4, 8, 3, br, 0.08); bd.position.y = 4; ov.add(bd);
    const mo = rbm(3.6, 2.6, 0.1, sm("#120c0a"), 0.3); mo.position.set(0, 4.3, 1.52); ov.add(mo); REF.ember = plane(ov, 3.2, 2.2, cvTex(128, 96, (g, w, h) => { const q_ = g.createRadialGradient(64, 90, 6, 64, 80, 80); q_.addColorStop(0, "#ffe28a"); q_.addColorStop(0.45, "#ff8a2a"); q_.addColorStop(1, "#3a0f06"); g.fillStyle = q_; g.fillRect(0, 0, w, h); }), 0, 4.3, 1.6); REF.ember.material = new THREE.MeshBasicMaterial({ map: REF.ember.material.map, toneMapped: false }); REF.ember.visible = !P;
    const dr = new THREE.Group(); dr.position.set(-1.9, 5.7, 1.75); ov.add(dr); const dp = rbm(3.9, 0.35, 0.3, sm("#4a4d55", { metalness: 0.5 }), 0.06); dp.position.set(1.9, 0.15, 0); dr.add(dp); if (P) { const pl = rbm(3.8, 2.6, 0.2, sm("#4a4d55", { metalness: 0.5, roughness: 0.5 }), 0.06); pl.position.set(1.9, -1.35, 0.1); dr.add(pl); dr.rotation.z = -0.32; }
    ceilingLight(S, -5, 2, 11); ceilingLight(S, 5, 2, 11); lamp(S, 0, 8, 1, "#ffc98a", P ? 22 : 46, 34, ["night"]);
    if (P) { const cr = cvTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#7a6c50"; g.lineWidth = 6; g.beginPath(); g.moveTo(120, 0); g.lineTo(140, 60); g.lineTo(100, 110); g.lineTo(150, 170); g.lineTo(130, 256); g.moveTo(140, 60); g.lineTo(200, 90); g.stroke(); }); const ck = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), new THREE.MeshStandardMaterial({ map: cr, transparent: true })); ck.position.set(-1.6, 8.6, -8.94); S.add(ck); }
  }
  // ================= TRIBUNAL =================
  if (NEED.has("court")) {
    const S = addSet("court", 3600), wd = sm("#8a5432", { roughness: 0.5 }), dk = sm("#5d3620", { roughness: 0.45 }), gd = sm("#e8b93c", { metalness: 0.6, roughness: 0.3 });
    room(S, { cx: 0, cz: 0, w: 26, d: 26, h: 13, floor: matT(planks("#9a6a42", "#855735", [5, 5]), 0.45), wall: matT(paint("#e8dcc4", [1, 1])), low: matT(planks("#7a4b2a", "#6b4023", [6, 1]), 0.5), lowH: 5, trim: "#6b4023", openings: [{ wall: "W", at: -4, w: 4.6, h: 5, y0: 6, kind: "window" }, { wall: "E", at: -4, w: 4.6, h: 5, y0: 6, kind: "window" }] });
    const bx = (w, h, d, x, y, z, m = wd, so) => { const b = rbm(w, h, d, m, 0.08); b.position.set(x, y, z); S.add(b); if (so) { S.updateMatrixWorld(true); S.userData.solids.push(new THREE.Box3().setFromObject(b)); } return b; };
    bx(11, 1.8, 6, 0, 0.9, -9.6, dk); bx(9, 5, 1.6, 0, 2.5, -6.2, wd, true); bx(9.6, 0.3, 2.2, 0, 5.1, -6.2, dk); for (let i = 0; i < 4; i++) bx(1.7, 3.2, 0.12, -3.2 + i * 2.13, 2.6, -5.35, dk);
    const em = plane(S, 5.4, 4, cvTex(540, 400, (g) => { g.clearRect(0, 0, 540, 400); g.fillStyle = "#e8b93c"; g.font = "330px sans-serif"; g.textAlign = "center"; g.fillText("⚖", 270, 320); }), 0, 9.7, -12.75, { transparent: true });
    for (const [x, t] of [[-7.6, "ACCUSÉ"], [7.6, "TÉMOIN"]]) { bx(4.2, 3, 0.3, x, 1.5, -1.4, wd, true); bx(4.5, 0.2, 0.6, x, 3.05, -1.4, dk); for (const s of [-1, 1]) bx(0.3, 3, 3.4, x + s * 2.1, 1.5, -3.0, wd); plane(S, 3.0, 0.8, MTL(t, 520, 140, "#3a2114", "#ffd76a", 90), x, 1.9, -1.23); }
    for (const z of [5.2, 8.4]) for (const x of [-6.2, 6.2]) { bx(7.6, 0.35, 1.6, x, 2.0, z, wd); bx(7.6, 2.6, 0.25, x, 3.2, z + 0.85, wd); for (const s of [-1, 1]) bx(0.3, 3.9, 1.8, x + s * 3.8, 1.95, z + 0.05, dk); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 8), new THREE.MeshBasicMaterial({ color: "#fff3cf", toneMapped: false })); gl.position.set(0, 4, 12.8); gl.rotation.y = Math.PI; S.add(gl); bx(6.4, 0.5, 0.6, 0, 8.2, 12.6, dk); for (const s of [-1, 1]) bx(0.5, 8.2, 0.6, s * 3.0, 4.1, 12.6, dk);
    REF.cDoor = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 2.75, 0, 12.4); S.add(h); const d = rbm(2.72, 7.9, 0.25, wd, 0.06); d.position.set(-s * 1.36, 3.97, 0); h.add(d); for (const y of [2.2, 5.6]) { const p = rbm(1.8, 2.6, 0.1, dk, 0.05); p.position.set(-s * 1.36, y, -0.15); h.add(p); } const k = sph(0.16, gd); k.position.set(-s * 2.4, 4, -0.25); h.add(k); return h; });
    ceilingLight(S, -6, 0, 13); ceilingLight(S, 6, 0, 13); lamp(S, 0, 10, 0, "#ffd9a0", 60, 40, ["night"]);
  }
  // ================= LES PORTES =================
  const numT = (n) => cvTex(300, 200, (g) => { g.fillStyle = "#14161f"; g.fillRect(0, 0, 300, 200); g.fillStyle = "#ffe04a"; g.font = "900 150px Montserrat"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 150, 108); });
  if (NEED.has("hall")) {
    const S = addSet("hall", 3900), wM = matT(paint("#ffffff", [1, 1])), fM = matT(tiles("#ffffff", "#c9c9c9", 6, "#999999", [3, 4]), 0.35), dM = sm("#ffffff", { roughness: 0.45 }), dM2 = sm("#ffffff", { roughness: 0.5 }), tr = sm("#ffffff"); REF.hM = [wM, fM, dM, dM2];
    const bx = (w, h, d, x, y, z, m) => { const b = rbm(w, h, d, m, 0.03); b.position.set(x, y, z); S.add(b); return b; };
    bx(13, 0.4, 20, 0, -0.2, 1, fM); bx(13, 0.4, 6, 0, -0.2, -11.9, fM); bx(13, 0.4, 20, 0, 11.2, 1, tr); bx(0.4, 11.2, 20, -6.2, 5.5, 1, wM); bx(0.4, 11.2, 20, 6.2, 5.5, 1, wM); bx(13, 11.2, 0.4, 0, 5.5, 11, wM); bx(4.4, 11.2, 0.4, -4.1, 5.5, -8, wM); bx(4.4, 11.2, 0.4, 4.1, 5.5, -8, wM); bx(4, 3.8, 0.4, 0, 9.2, -8, wM);
    for (const s of [-1, 1]) bx(0.4, 7.5, 0.7, s * 2.05, 3.7, -7.9, tr); bx(4.5, 0.4, 0.7, 0, 7.45, -7.9, tr); for (const s of [-1, 1]) { bx(0.14, 0.6, 18, s * 5.95, 0.3, 1, tr); }
    const h = new THREE.Group(); h.position.set(-1.85, 0, -7.85); S.add(h); REF.hDoor = h; const d = rbm(3.7, 7.2, 0.28, dM, 0.06); d.position.set(1.85, 3.62, 0); h.add(d); for (const y of [2.1, 5.3]) for (const x of [1.0, 2.7]) { const p = rbm(1.3, 2.4, 0.08, dM2, 0.05); p.position.set(x, y, 0.16); h.add(p); } const lk = rbm(0.42, 0.95, 0.1, sm("#d9b23c", { metalness: 0.7, roughness: 0.3 }), 0.08); lk.position.set(3.25, 3.6, 0.17); h.add(lk); const kn = sph(0.19, sm("#ffd76a", { metalness: 0.8, roughness: 0.2 })); kn.position.set(3.25, 3.85, 0.34); h.add(kn); const ho = cyl(0.07, 0.07, 0.04, sm("#111")); ho.rotation.x = Math.PI / 2; ho.position.set(3.25, 3.36, 0.23); h.add(ho);
    const nb = rbm(1.9, 1.3, 0.1, sm("#ffffff"), 0.06); nb.position.set(1.85, 5.35, 0.26); h.add(nb); REF.hNum = {}; for (const n of [1, 2, 3, 4, 5, 9, 10]) { const p = plane(h, 1.68, 1.12, numT(n), 1.85, 5.35, 0.33); p.material = new THREE.MeshBasicMaterial({ map: p.material.map, toneMapped: false }); REF.hNum[n] = p; }
    REF.hGlow = new THREE.Mesh(new THREE.PlaneGeometry(9, 12), new THREE.MeshBasicMaterial({ color: "#fff3cf", toneMapped: false })); REF.hGlow.position.set(0, 5, -12.6); S.add(REF.hGlow);
    const inS = (o) => { o.visible = false; S.add(o); PROPS.push(o); return o; };
    const sidePl = (w, hh, tex, s, y, z) => { const p = plane(S, w, hh, tex, s * 5.96, y, z); p.rotation.y = -s * Math.PI / 2; p.visible = false; PROPS.push(p); return p; };
    REF.hMsg = sidePl(4.0, 4.6, cvTex(600, 690, (g) => { g.clearRect(0, 0, 600, 690); g.fillStyle = "#b3172a"; g.font = "165px 'Patrick Hand'"; g.textAlign = "center"; g.fillText("Ne te", 300, 170); g.fillText("retourne", 300, 330); g.fillText("pas.", 300, 490); g.fillRect(90, 540, 420, 9); for (const [x, l] of [[170, 70], [310, 110], [440, 50]]) g.fillRect(x, 545, 8, l); }), -1, 5.4, -1); REF.hMsg.material.transparent = true;
    REF.hLost = sidePl(2.6, 1.4, MTL("PERDU", 660, 350, "#e01f35", "#ffffff", 170, "#ffffff"), 1, 5.6, -1);
    // mur de photos
    const port = (g, x, y, w, hh, i, lab) => { const sk = ["#f3cfa8", "#c98f63", "#8a5a3c", "#f6dcc4"][i % 4], hr = ["#2a1a14", "#e0b04a", "#7a4b2a", "#a5532a", "#1c1310"][(i * 3) % 5], sh = ["#5b8def", "#e5533b", "#57b84a", "#ffb23f", "#8f5fd0"][(i * 2 + 1) % 5]; g.fillStyle = "#fff"; g.fillRect(x, y, w, hh); g.fillStyle = ["#cfe3f7", "#f7e3c3", "#e3f2cf", "#f7d0d8"][i % 4]; g.fillRect(x + w * 0.07, y + w * 0.07, w * 0.86, hh * 0.76); const cx = x + w / 2, u = w / 10; g.fillStyle = lab ? "#ff2f45" : sh; g.fillRect(cx - 3 * u, y + hh * 0.6, 6 * u, hh * 0.76 + w * 0.07 - hh * 0.6); g.fillStyle = lab ? "#f1d0a8" : sk; g.fillRect(cx - 1.7 * u, y + hh * 0.27, 3.4 * u, hh * 0.32); g.fillStyle = lab ? "#5b3421" : hr; g.fillRect(cx - 2 * u, y + hh * 0.2, 4 * u, hh * 0.13); g.fillStyle = "#111"; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 0.85 * u, y + hh * 0.42, 0.3 * u, 0, 7); g.fill(); } g.lineWidth = 0.25 * u; g.strokeStyle = "#111"; g.beginPath(); g.arc(cx, y + hh * 0.56, 0.75 * u, 3.6, 5.8); g.stroke(); if (lab) { g.fillStyle = "#222"; g.font = `${hh * 0.12}px 'Patrick Hand'`; g.textAlign = "center"; g.fillText(lab, cx, y + hh * 0.94); } };
    REF.hPh = sidePl(13, 8.4, cvTex(1950, 1260, (g) => { g.clearRect(0, 0, 1950, 1260); let i = 0; for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { g.save(); const x = 30 + k * 240, y = 20 + r * 310; g.translate(x + 105, y + 140); g.rotate(Math.sin(i * 5) * 0.05); if (i === 31) { g.restore(); i++; continue; } port(g, -105, -140, 210, 280, i++); g.restore(); } }), -1, 5.4, 0); REF.hPh.material.transparent = true;
    const pf = new THREE.Group(); const p0 = rbm(3.6, 4.7, 0.16, sm("#e8b93c", { metalness: 0.5 }), 0.08); pf.add(p0); plane(pf, 3.3, 4.4, cvTex(660, 880, (g) => port(g, 0, 0, 660, 880, 0, "il y a 10 ans")), 0, 0, 0.1); REF.hLast = prop(pf);
    lamp(S, 0, 8.5, 0, "#fff0d0", 40, 34, ["night"]);
    REF.hall = (n, wall, door, open = 0, glow_ = "#fff3cf") => { wM.color.set(wall); fM.color.set(wall).lerp(new THREE.Color("#ffffff"), 0.35); dM.color.set(door); dM2.color.set(door).multiplyScalar(0.82); h.rotation.y = -1.75 * open; h.rotation.y *= -1; for (const k in REF.hNum) REF.hNum[k].visible = +k === n; REF.hGlow.material.color.set(glow_); };
    // tricoteuse
    REF.hChairL = model(S, "loungeChair", { h: 4.6, x: 0, z: -4.4, ry: 0, colors: { carpet: "#8f5fa8" } }); PROPS.push(REF.hChairL);
  }
  if (NEED.has("run")) {
    const S = addSet("run", 4200), cs = ["#7a8cff", "#ff8a5c", "#46c08a", "#c77dff"]; REF.rD = [];
    for (let i = 0; i < 4; i++) { const zc = -2 - i * 16, w = matT(paint(cs[i], [1, 1])), f = matT(tiles("#e8e8ee", "#c4c6d2", 6, "#a9abb8", [2, 4]), 0.35); for (const s of [-1, 1]) { const b = rbm(0.4, 9.4, 16, w, 0.02); b.position.set(s * 4, 4.6, zc); S.add(b); } const g = rbm(8, 0.4, 16, f, 0.02); g.position.set(0, -0.2, zc); S.add(g); const c = rbm(8, 0.4, 16, sm("#f7f7fb"), 0.02); c.position.set(0, 9.3, zc); S.add(c); const lt = rbm(2.4, 0.12, 5, sm("#fff", { emissive: "#fff6e0", emissiveIntensity: 1.2 }), 0.05); lt.position.set(0, 9.05, zc); S.add(lt); }
    for (let i = 0; i < 4; i++) { const z = -10 - i * 16, tr = sm("#ffffff"); for (const [w, hh, x, y] of [[2.1, 9.4, -3, 4.6], [2.1, 9.4, 3, 4.6], [4, 2, 0, 8.3]]) { const b = rbm(w, hh, 0.5, tr, 0.03); b.position.set(x, y, z); S.add(b); } if (i < 3) for (const s of [-1, 1]) { const p = plane(S, 1.9, 1.27, numT(6 + i), 0, 8.25, z + s * 0.28); if (s < 0) p.rotation.y = Math.PI; p.material = new THREE.MeshBasicMaterial({ map: p.material.map, toneMapped: false }); } const h = new THREE.Group(); h.position.set(-1.95, 0, z); S.add(h); const d = rbm(3.9, 7.25, 0.26, sm(["#d8403a", "#2f7fd8", "#ffb23f", "#222633"][i]), 0.05); d.position.set(1.95, 3.63, 0); h.add(d); for (const s of [-1, 1]) for (const y of [2.1, 5.3]) { const p = rbm(2.8, 2.5, 0.08, sm(["#b8322d", "#2566b0", "#d9922a", "#181b25"][i]), 0.05); p.position.set(1.95, y, s * 0.15); h.add(p); } REF.rD.push(h); }
    const e = rbm(8.4, 9.6, 0.4, sm("#7a8cff"), 0.02); e.position.set(0, 4.6, 6); S.add(e);
  }
  if (NEED.has("cent")) {
    const S = addSet("cent", 4500); const w = rbm(60, 80, 1, sm("#2a2d45", { roughness: 0.9 }), 0.02); w.position.set(0, 20, -1); S.add(w); const pc = ["#d8403a", "#2f7fd8", "#ffb23f", "#46c08a", "#c77dff", "#ff8a5c", "#7a8cff", "#f2d24b"]; const c = new THREE.Color(), M = new THREE.Matrix4();
    const mk = (g, z, f, dx = 0, dy = 0) => { const m = new THREE.InstancedMesh(g, sm("#ffffff"), 120); m.castShadow = m.receiveShadow = true; for (let i = 0; i < 120; i++) { M.makeTranslation(((i % 10) - 4.5) * 3 + dx, Math.floor(i / 10) * 5 + 2.4 + dy, z); m.setMatrixAt(i, M); m.setColorAt(i, c.set(f(i))); } S.add(m); }; const cc = (i) => (i === 57 ? "#2fff8a" : pc[(i * 5 + Math.floor(i / 10) * 3) % 8]);
    mk(new RoundedBoxGeometry(2.4, 4.3, 0.3, 2, 0.05), -0.4, () => "#ffffff"); mk(new RoundedBoxGeometry(2.0, 3.9, 0.3, 2, 0.05), -0.25, cc); mk(new RoundedBoxGeometry(1.4, 1.4, 0.1, 2, 0.04), -0.06, (i) => "#" + c.set(cc(i)).multiplyScalar(0.8).getHexString(), 0, 0.9); mk(new RoundedBoxGeometry(1.4, 1.4, 0.1, 2, 0.04), -0.06, (i) => "#" + c.set(cc(i)).multiplyScalar(0.8).getHexString(), 0, -0.9); mk(new THREE.SphereGeometry(0.13, 12, 8), 0.02, () => "#ffd76a", 0.8, 0);
    const hl = plane(S, 7, 9, cvTex(256, 320, (g) => { const q_ = g.createRadialGradient(128, 160, 20, 128, 160, 128); q_.addColorStop(0, "rgba(80,255,160,.95)"); q_.addColorStop(1, "rgba(80,255,160,0)"); g.fillStyle = q_; g.fillRect(0, 0, 256, 320); }), 7.5, 27.4, -0.45); hl.material = new THREE.MeshBasicMaterial({ map: hl.material.map, transparent: true, toneMapped: false, depthWrite: false }); const cp = plane(S, 2.0, 0.8, MTL("SORTIE", 400, 160, "#0f7a3f", "#fff", 90), 7.5, 27.9, 0.1);
  }
  // le terrain vague au fond de la rue sert de champ de bataille
  if (NEED.has("front")) {
    const S = SETS.street, Z = -70; const brF = (rep) => matT(cvTex(256, 256, (g) => { g.fillStyle = "#c98a6a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#f0dcc4"; g.lineWidth = 6; for (let y = 0; y < 8; y++) { g.beginPath(); g.moveTo(0, y * 32); g.lineTo(256, y * 32); g.stroke(); for (let x = 0; x < 4; x++) { g.beginPath(); g.moveTo(x * 64 + (y % 2) * 32, y * 32); g.lineTo(x * 64 + (y % 2) * 32, y * 32 + 32); g.stroke(); } } }, rep)), br = brF([9, 2]), be = brF([0.4, 2]), bm = [br, br, br, br, be, be];
    const w = new THREE.Group(); REF.mur = w; S.add(w); PROPS.push(w); const b = rbm(1.2, 7, 44, bm, 0.05); b.position.set(0, 3.5, Z - 18); w.add(b); for (let i = 0; i < 18; i++) { const c = rbm(1.4, 0.9, 1.3, sm("#b87a5a", { roughness: 0.9 }), 0.04); c.position.set(0, 7.3, Z + 3 - i * 2.4); w.add(c); }
    for (const [s, col, t1, t2] of [[-1, "#2f7fe0", "PAIN AU", "CHOCOLAT"], [1, "#ff8a1f", "CHOCO", "LATINE"]]) { const f = new THREE.Group(); f.position.set(s * 4.6, 0, Z - 2.5); w.add(f); const p = cyl(0.12, 0.12, 11, sm("#eeeeee")); p.position.y = 5.5; f.add(p); const t = signP(t1, t2, col, "#ffffff", 4.4, 2.8).children[2]; t.position.set(s * 0.4, 9.4, 0); t.material.side = THREE.DoubleSide; f.add(t); }
  }
  X.bak = 2700; X.court = 3600; X.hall = 3900; X.run = 4200; X.cent = 4500;
  X.salle = 4800; X.usine = 5100;
  // ================= SALLE DES DIPLÔMES =================
  if (NEED.has("salle")) {
    const S = addSet("salle", 4800), red = sm("#a8202f", { roughness: 0.9 }), wd = sm("#a86f3f", { roughness: 0.45 });
    room(S, { cx: 0, cz: 0, w: 30, d: 34, h: 14, floor: matT(planks("#9a6a42", "#855735", [5, 6]), 0.45), wall: matT(paint("#e9dfcf", [1, 1])), low: matT(planks("#7a4b2a", "#6b4023", [6, 1]), 0.5), lowH: 4, trim: "#6b4023", openings: [{ wall: "S", at: 0, w: 5, h: 8, y0: 0, kind: "door", color: "#8a5a35" }] });
    const bx = (w, h, d, x, y, z, m, r = 0.06) => { const b = rbm(w, h, d, m, r); b.position.set(x, y, z); S.add(b); return b; };
    bx(24, 1.6, 8, 0, 0.8, -12.6, wd); bx(24.4, 0.16, 8.3, 0, 1.62, -12.6, sm("#c98f52", { roughness: 0.35 })); for (let i = 0; i < 3; i++) bx(7, 0.4 * (i + 1), 0.9, 0, 0.2 * (i + 1), -6.2 - i * 0.85, sm("#c98f52"));
    for (let i = 0; i < 22; i++) { const x = -12.4 + i * 1.18; const c = cyl(0.62, 0.68, 12.4, red, 16); c.position.set(x, 7.8, -16.1); S.add(c); } bx(27, 1.6, 0.8, 0, 13, -15.2, sm("#7d1522", { roughness: 0.9 }), 0.3);
    const bn = plane(S, 12, 2.4, MTL("REMISE DES DIPLÔMES", 1500, 300, "#1f3f8f", "#ffe04a", 116, "#ffe04a"), 0, 9.9, -15.2); bn.castShadow = true;
    ceilingLight(S, -7, -4, 14); ceilingLight(S, 7, -4, 14); ceilingLight(S, -7, 7, 14); ceilingLight(S, 7, 7, 14); lamp(S, 0, 11, -4, "#ffe0b0", 80, 44, ["night"]);
  }
  // ================= USINE =================
  if (NEED.has("usine")) {
    const S = addSet("usine", 5100), gr = sm("#7d8894", { metalness: 0.5, roughness: 0.4 }), dk = sm("#39424e", { metalness: 0.4, roughness: 0.45 }), yl = sm("#ffc42e", { roughness: 0.45 });
    room(S, { cx: 0, cz: 0, w: 24, d: 24, h: 13, floor: matT(tiles("#8b929a", "#7f868e", 6, "#6d747c", [5, 5]), 0.5), wall: matT(paint("#93a4b3", [1, 1])), low: matT(paint("#5b6b7a", [1, 1])), lowH: 3.6, trim: "#ffc42e", openings: [{ wall: "N", at: 6.5, w: 5, h: 4, y0: 6, kind: "window" }] });
    const bx = (w, h, d, x, y, z, m, r = 0.08) => { const b = rbm(w, h, d, m, r); b.position.set(x, y, z); S.add(b); return b; };
    REF.gears = []; const gear = (r, x, y, z, m) => { const g = new THREE.Group(); const c = cyl(r, r, 0.6, m, 40); c.rotation.x = Math.PI / 2; g.add(c); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, t = rbm(r * 0.3, r * 0.34, 0.6, m, 0.05); t.position.set(Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0); t.rotation.z = a; g.add(t); } const h = cyl(r * 0.28, r * 0.28, 0.8, dk, 24); h.rotation.x = Math.PI / 2; g.add(h); g.position.set(x, y, z); S.add(g); REF.gears.push(g); };
    for (const x of [-7.5, 0]) { bx(6, 7, 3.4, x, 3.5, -9.6, gr, 0.2); bx(6.2, 0.5, 3.6, x, 7.1, -9.6, yl); } gear(1.7, -8.4, 4.4, -7.6, yl); gear(1.15, -5.75, 5.6, -7.55, sm("#e5533b", { roughness: 0.4 })); gear(1.5, 0.2, 4.6, -7.6, sm("#46a0e0", { roughness: 0.4 }));
    for (let i = 0; i < 3; i++) { const l = sph(0.22, sm(["#ff4d4d", "#ffd23f", "#4dff88"][i], { emissive: ["#ff2020", "#ffb800", "#20ff60"][i], emissiveIntensity: 1.2 })); l.position.set(2.2, 6.1 - i * 0.7, -7.8); S.add(l); }
    bx(20, 0.5, 2.6, 0, 2.6, -3.8, dk); for (let i = 0; i < 5; i++) bx(0.5, 2.4, 2, -8 + i * 4, 1.2, -3.8, gr); REF.caisses = [0, 1, 2, 3, 4].map((i) => bx(1.7, 1.5, 1.6, -8 + i * 4, 3.6, -3.8, sm("#c9935a", { roughness: 0.9 })));
    for (const x of [-10, 10]) { const p = cyl(0.6, 0.6, 13, yl, 20); p.position.set(x, 6.5, -6); S.add(p); } plane(S, 5, 1.2, MTL("⚠ USINE", 700, 168, "#ffc42e", "#1b1b1b", 110), 6.6, 4.8, -11.75);
    lamp(S, 0, 10, 1, "#ffd9a0", 70, 40, ["night"]); lamp(S, -6, 8, -4, "#ff9f5a", 26, 20, ["night"]); ceilingLight(S, -5, 2, 13); ceilingLight(S, 5, 2, 13);
  }
}
// ---------------- lighting presets ----------------
let baseKey = [25, 45, 35];
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  REF.doorLamp.intensity = 0;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  const ext = setName === "city" ? 90 : 24; if (key.shadow.camera.right !== ext) { Object.assign(key.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 260 }); key.shadow.camera.updateProjectionMatrix(); }
  scene.fog.near = 5000; scene.fog.far = 9000;
  if (setName === "street" || setName === "city") {
    REF.sky.material.map = REF.skyT[mode] || REF.skyT.day; 
    for (const w of REF.windows) { const lit = w.sp && mode !== "day"; w.gm.color.set(mode === "day" ? "#9fd3f5" : lit ? "#ffd27a" : "#27314f"); w.gm.emissive.set(lit ? "#ffb84a" : "#000000"); w.gm.emissiveIntensity = lit ? 1.1 : 0; w.gm.roughness = lit ? 0.8 : 0.1; }
    REF.glow.visible = mode !== "day"; REF.shadow.visible = false;
    if (setName === "city") { const c = mode === "night" ? "#101b4d" : "#a9dbff"; scene.background = new THREE.Color(c); scene.fog.color.set(c); scene.fog.near = mode === "night" ? 90 : 160; scene.fog.far = mode === "night" ? 520 : 760; }
    else scene.background = new THREE.Color("#8fd0ff");
    if (mode === "night") { hemi.color.set("#7f93e0"); hemi.groundColor.set("#2a3050"); hemi.intensity = 0.6; key.intensity = 0.6; key.color.set("#8fa6ff"); scene.environmentIntensity = 0.12; renderer.toneMappingExposure = 1.05; baseKey = [-22, 45, 30]; }
    else if (mode === "dusk") { hemi.color.set("#c9b2e8"); hemi.groundColor.set("#5a5060"); hemi.intensity = 1.0; key.intensity = 1.7; key.color.set("#ffae78"); scene.environmentIntensity = 0.32; renderer.toneMappingExposure = 1.02; baseKey = [40, 26, 34]; }
    else { hemi.color.set("#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.1; key.intensity = 2.3; key.color.set("#fff3dc"); scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 0.95; baseKey = [25, 45, 35]; }
    return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.65; key.intensity = 0.5; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.18; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.0; key.intensity = 1.6; key.color.set("#ffdcae"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.02; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}

// ---------------- helpers for shots ----------------
const X = { street: 0, house: 300, class: 900, bed: 1200, hosp: 1500, shop: 1800, flat: 2400 };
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
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
function buildShots() {
  const T = REF.tableTop, BM = REF.mattress;
  const K = 0.76, cmp = (ch, n, o) => tag(ch, nb(n) + " pas", o);
  const FX = 0.6, FZ_ = -3.2;
  const fau = (lt, x = FX, z = FZ_, who = pap, set = "flat", s = 0.95) => { show(REF.fau, set, x, 0, z, 0, 0.92); assis(who, set, x, z + 0.35, 0, s, 1.93); show(REF.plaid, set, x, 2.0, z + 0.3, 0, 0.95); who.neck.rotation.z = Math.sin(lt) * 0.02; };
  const toq = (ch, i) => { ch.root.updateMatrixWorld(true); const o = REF.toq[i]; o.visible = true; o.position.copy(ch.head.localToWorld(new THREE.Vector3(0, 1.62, 0))); ch.head.getWorldQuaternion(o.quaternion); o.scale.setScalar(ch.scale); };
  // 0 — un bébé naît avec un nombre de pas
  S(0, "hosp", "day", 46, C("hosp", [-1.6, 9.2, 1.4], [-2.5, 3.3, -3.9], [-1.9, 8.6, 0.6], [-2.5, 3.3, -3.9]), (lt) => { lie(nob, "hosp", -2.5, REF.hTop + 0.75, -0.9, 0.62); nob.arms[0].rotation.set(-2.4 + Math.sin(lt * 9) * 0.3, 0, -0.3); nob.arms[1].rotation.set(-2.4 - Math.sin(lt * 9) * 0.3, 0, 0.3); nob.legs[0].rotation.x = -0.6 + Math.sin(lt * 9) * 0.3; nob.legs[1].rotation.x = -0.6 - Math.sin(lt * 9) * 0.3; nob.face({ eyes: "happy", mouth: "laugh" }); const k = eout(seg(lt, 0.7, 0.9)); cmp(nob, Math.round(lerp(0, 90000, k) / 100) * 100, { z: 84, col: GRN }); }); snd("beep", at("tu nais") + 0.2); snd("win", at("nombre de pas"));
  const t0 = at("tes jambes") - at("à zéro tes") + 0.25;
  S(at("à zéro tes"), "street", "day", 50, C("street", [-21.4, 4.8, 13.6], [-22, 3.2, 3], [-21.7, 4.4, 11.8], [-22, 3.0, 3]), (lt) => { const f = Math.min(lt, t0); put(m1, "street", -22.6 + f * 0.9, 0.3, 2.6, 0.5, 0.82); if (lt < t0) walk(m1, lt, 1.2); else { m1.arms[0].rotation.set(-0.8, 0, -0.7); m1.arms[1].rotation.set(-0.8, 0, 0.7); m1.hips.rotation.z = Math.sin(lt * 14) * 0.05; } m1.face(lt < t0 ? { eyes: "happy", mouth: "smile" } : { eyes: "wide", mouth: "o", brows: "sad" }); cmp(m1, Math.max(0, 3 - Math.floor((lt / t0) * 3.01)), { col: RED, z: 78 }); return lt > t0 ? [{ who: m1, up: 2.0, text: "Oh non…", at: t0, size: 54 }] : []; }); snd("alarm", at("tes jambes") + 0.2);
  // le bus
  S(at("alors personne ne"), "street", "day", 62, C("street", [-21.3, 4.6, 21.0], [-21.4, 3.7, 6], [-21.4, 4.4, 19.8], [-21.3, 3.7, 6]), (lt) => { show(REF.bus, "street", -18.5 + lt * lt * 1.5, 0, 7.6, 0, 0.95); [[bus1, -22.9, 0.4], [m1, -20.4, -0.1]].forEach(([k, x, r], i) => { put(k, "street", x, 0, 11.4 + i * 0.5, r, 0.8); idle(k, lt + i); k.face({ eyes: "squint", mouth: "flat", brows: i ? "sad" : null }); }); bus1.arms[1].rotation.set(-2.6, 0, 0.3 + Math.sin(lt * 8) * 0.2); cmp(bus1, 41200); return [{ who: m1, text: "Tant pis…", at: 0.5, size: 52 }]; }); snd("whoosh", at("le bus"));
  // le riche
  S(at("les riches"), "street", "day", 60, C("street", [-20.0, 5.4, 16.8], [-21.6, 4.0, 2], [-20.4, 5.1, 15.4], [-21.6, 4.0, 2]), (lt) => { const x = -23.6 + lt * 0.75, b = 2.5 + Math.abs(Math.sin(lt * 7)) * 0.08; show(REF.wc, "street", -18.2, 0.3, 0.4, 0.0, 0.92); show(REF.chz, "street", x, b, 4.0, 1.35, 0.8); assis(ric, "street", x, 4.0, 1.0, 0.72, b + 0.34); const d = V(Math.sin(1.35), 0, Math.cos(1.35)); for (const [p, s] of [[po1, 1], [po2, -1]]) { put(p, "street", x + d.x * s * 3.0, 0.0, 4.0 + d.z * s * 3.0, 1.2, 0.8); walk(p, lt, 1.1); p.arms[0].rotation.set(-0.5, 0, 0); p.arms[1].rotation.set(-0.5, 0, 0); p.face({ eyes: "closed", mouth: "wobble", brows: "sad" }); } ric.arms[1].rotation.set(-1.4, 0, 0); ric.face({ eyes: "happy", mouth: "smirk" }); return [{ who: ric, text: "Plus vite !", at: 0.35, size: 54 }]; });
  // la danseuse
  S(at("et les danseurs"), "salle", "day", 58, C("salle", [0.5, 4.6, 4.2], [0, 4.4, -10], [0.3, 4.5, 2.6], [0, 4.6, -10]), (lt) => { put(dan, "salle", 0, 1.7, -10.2, lt * 5, 0.95); dan.arms[0].rotation.set(0, 0, -2.6); dan.arms[1].rotation.set(0, 0, 2.6); dan.legs[1].rotation.x = -0.9; show(REF.tutu, "salle", 0, 1.7 + 1.85, -10.2, lt * 5, 0.95); dan.face({ eyes: "closed", mouth: "smile", blush: true }); cmp(dan, Math.max(0, 400 - Math.floor(lt * 190)), { col: RED }); }); snd("life", at("et les danseurs") + 0.2);
  // le papa et son fauteuil
  S(at("le papa de noé"), "flat", "day", 48, C("flat", [0.8, 5.4, 6.4], [0.6, 3.3, -3], [0.7, 5.0, 5.2], [0.6, 3.3, -3]), (lt) => { fau(lt); pap.arms[0].rotation.set(-0.75, 0, -0.35); pap.arms[1].rotation.set(-0.75, 0, 0.35); pap.face({ eyes: "open", mouth: "smile" }); });
  S(at("ne quittait jamais"), "flat", "day", 54, C("flat", [4.4, 5.0, 3.0], [0.8, 3.7, -2.6], [4.0, 4.9, 2.6], [0.8, 3.7, -2.6]), (lt) => { fau(lt); pap.arms[0].rotation.set(-0.75, 0, -0.35); pap.arms[1].rotation.set(-0.75, 0, 0.35); pap.neck.rotation.y = 0.35; pap.face({ eyes: "sad", mouth: "smile", look: [0.4, 0] }); });
  S(at("il ratait les matchs"), "street", "day", 60, C("street", [-22, 4.0, 14.2], [-22, 3.0, 0], [-22, 3.9, 12.8], [-22, 3.0, 0]), (lt) => { show(REF.but, "street", -22, 0.3, 0.2); put(noe, "street", -23.4, 0, 6.6, 0.25, K); const u = eout(seg(lt, 0.25, 0.4)); show(REF.ballon, "street", lerp(-22.6, -20.2, u), lerp(0.6, 3.3, u), lerp(6.6, 0.6, u)); REF.ballon.rotation.x = -lt * 9; noe.arms[0].rotation.set(-2.7, 0, -0.3); noe.arms[1].rotation.set(-2.7, 0, 0.3); noe.neck.rotation.y = 0.3; noe.face({ eyes: "sad", mouth: "flat", brows: "sad" }); return [{ who: noe, text: "Papa ?", at: 0.3, size: 58 }]; }); snd("thud", at("il ratait les matchs") + 0.25);
  S(at("il ratait les anniversaires"), "house", "day", 46, C("house", [0.4, T + 2.7, 6.0], [0.1, T + 1.6, -2], [0.3, T + 2.5, 5.2], [0.1, T + 1.6, -2]), (lt) => { REF.bowlA.visible = REF.bowlB.visible = false; REF.chairLily.visible = false; sitOn(noe, REF.chairMom, 0, 0.82, 0.1); idle(noe, lt); show(REF.gat, "house", 0, T + 0.01, -0.7, 0, 0.85); noe.face({ eyes: "sad", mouth: "frown", brows: "sad", look: [0.8, 0] }); noe.neck.rotation.y = 0.35; });
  S(at("il disait toujours"), "flat", "day", 40, C("flat", [0.5, 5.2, 4.2], [0.6, 4.7, -3], [0.55, 5.1, 3.4], [0.6, 4.7, -3]), (lt) => { fau(lt); talk(pap, lt, { eyes: "sad", mouth: "smile", brows: "sad" }, "open"); return lt > at("pas aujourd'hui") - at("il disait toujours") - 0.1 ? [{ who: pap, text: "Pas aujourd'hui, mon grand.", at: at("pas aujourd'hui") - at("il disait toujours"), size: 50 }] : []; });
  // les moqueries
  S(at("les autres riaient"), "street", "day", 52, C("street", [38.3, 5.0, 13.0], [38.2, 3.1, 1], [38.2, 4.8, 12.0], [38.2, 3.1, 1]), (lt) => { put(m1, "street", 36.9, 0.3, 2.6, 0.2, K); put(m2, "street", 39.4, 0.3, 2.6, -0.2, K); [m1, m2].forEach((k, i) => { idle(k, lt + i); k.hips.position.y += Math.abs(Math.sin(lt * 11 + i)) * 0.14; }); m2.face({ eyes: "happy", mouth: "laugh" }); m1.arms[1].rotation.set(-1.2, 0, 0); talk(m1, lt, { eyes: "squint", mouth: "laugh" }, "laugh"); return lt > at("ton père est") - at("les autres riaient") - 0.1 ? [{ pos: V(38.1, 5.0, 2.6), text: "Ton père est paresseux !", at: at("ton père est") - at("les autres riaient"), size: 54, red: true }] : []; });
  const colere = (lt) => { fau(lt, 1.6, -3.4); put(noe, "flat", -1.6, 0, -1.2, 0.5, K); idle(noe, lt); };
  S(at("un soir noé"), "flat", "night", 56, C("flat", [0.0, 5.0, 6.0], [0.1, 3.1, -2], [0.0, 4.8, 5.4], [0.1, 3.1, -2]), (lt) => { colere(lt); noe.arms[0].rotation.set(-0.3, 0, -0.5); noe.arms[1].rotation.set(-0.3, 0, 0.5); noe.neck.rotation.y = 0.6; noe.hips.position.y += Math.abs(Math.sin(lt * 14)) * 0.05; noe.face({ eyes: "squint", mouth: "wobble", brows: "angry" }); pap.face({ eyes: "wide", mouth: "flat", brows: "sad" }); });
  S(at("tu ne te lèves"), "flat", "night", 40, F(noe, { d: 4.8, d1: 4.2, yaw: -0.2, dy: 0.1, ly: 0.35 }), (lt) => { put(noe, "flat", -1.0, 0, -1.2, 0.1, K); talk(noe, lt, { eyes: "squint", mouth: "open", brows: "angry", tears: 0.7 }, "open"); return [{ who: noe, text: "Jamais pour moi !", at: 0.3, size: 56, red: true }]; }); snd("thud", at("tu ne te lèves"));
  S(at("son papa baissa"), "flat", "night", 40, C("flat", [0.7, 5.0, 4.4], [0.6, 4.2, -3], [0.65, 4.9, 3.4], [0.6, 4.2, -3]), (lt) => { fau(lt); pap.neck.rotation.x = 0.4 * eio(seg(lt, 0.1, 0.7)); pap.face({ eyes: lt > 0.8 ? "closed" : "sad", mouth: "frown", brows: "sad", tears: seg(lt, 1.0, 0.7) * 0.7 }); });
  // le carnet
  S(at("un petit carnet"), "flat", "night", 40, C("flat", [1.2, 4.6, 2.6], [0.45, 0.6, -0.9], [1.0, 3.9, 1.9], [0.45, 0.6, -0.9]), (lt) => { show(REF.fau, "flat", FX, 0, FZ_ - 0.6, 0, 0.92); show(REF.carn, "flat", 0.45, 0.16, -0.8, 0.15, 1.15); REF.carn.rotation.x = -1.5; });
  S(at("cette nuit-là noé"), "flat", "night", 54, C("flat", [2.6, 4.6, 4.8], [0.4, 1.9, -2.4], [2.3, 4.2, 4.0], [0.4, 1.7, -2.4]), (lt) => { show(REF.fau, "flat", FX, 0, FZ_ - 0.6, 0, 0.92); put(noe, "flat", -1.5, 0, -1.0, 1.3, K); penche(noe, 0.85); noe.neck.rotation.x = -0.2; noe.arms[0].rotation.x = noe.arms[1].rotation.x = -1.2; const u = eio(seg(lt, 0.6, 0.6)); show(REF.carn, "flat", lerp(0.7, 0.35, u), lerp(0.2, 0.9, u), lerp(-2.0, -0.6, u), 0.5, 0.9); REF.carn.rotation.x = lerp(-1.5, -0.6, u); noe.face({ eyes: "wide", mouth: "o", brows: "up" }); }); snd("pop", at("un petit carnet"));
  const page = (o) => { REF.bowlA.visible = REF.bowlB.visible = false; show(o, "house", 0, T + 0.05, 0.6, 0, 0.9); };
  const plg = (a, b, fov = 56) => [fov, C("house", [0, T + a, 1.6], [0, T, 0.28], [0, T + b, 1.4], [0, T, 0.28])];
  S(at("à la première page"), "house", "night", ...plg(5.0, 4.5), () => page(REF.pg1)); snd("key", at("à la première page"));
  S(at("pas de voiture"), "house", "night", ...plg(4.3, 3.9), () => page(REF.pg1));
  S(at("l'hôpital est"), "street", "night", 58, C("street", [-22, 6.4, 18.0], [-22, 5.0, 0], [-22, 5.8, 16.0], [-22, 4.8, 0]), (lt) => { neigeS(lt); port(lt, -22, 8.5, Math.PI, false); });
  // la neige
  function neigeS(lt) { show(REF.sn, "street", 0, 0, 0); REF.sn.position.x = X.street - 22 + 22; doSnow("street", -22, -1, lt); }
  function port(lt, x, z, ry, av = true) { put(pap, "street", x, 0.45, z, ry, 0.95); walk(pap, lt, 0.75); pap.hips.rotation.x = 0.12; pap.arms[0].rotation.set(-0.95, 0, 0.12); pap.arms[1].rotation.set(-0.95, 0, -0.12); const c = Math.cos(ry), s = Math.sin(ry), f = 1.5, w = 1.25; put(nob, "street", x + s * f + c * w, 3.55, z + c * f - s * w, 0, 0.47); nob.root.quaternion.setFromAxisAngle(V(0, 1, 0), ry).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2))); nob.neck.rotation.z = 0; nob.neck.rotation.y = 0; nob.arms[0].rotation.set(0, 0, -0.05); nob.arms[1].rotation.set(-0.7, 0, 0.0); nob.face({ eyes: "closed", mouth: "frown", blush: true }); pap.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); }
  S(at("alors il l'avait"), "street", "night", 50, C("street", [-21.2, 5.6, 16.0], [-22, 4.5, 6], [-21.5, 5.4, 15.2], [-22, 4.5, 6.5]), (lt) => { neigeS(lt); port(lt, -22, 7 + lt * 0.5, 0); return [{ who: pap, text: "Tiens bon, Noé !", at: 0.4, size: 52 }]; });
  S(at("toute la nuit sous"), "street", "night", 56, C("street", [-16.5, 4.4, 17.0], [-22, 3.4, 6], [-16.0, 4.2, 16.0], [-20.8, 3.4, 6]), (lt) => { neigeS(lt); port(lt, -23 + lt * 1.3, 7, Math.PI / 2 - 0.25); for (let i = 0; i < 12; i++) show(REF.pied[i], "street", -24.2 + lt * 0 - i * 0.75, 0.52, 7 + (i % 2 ? 0.35 : -0.35), Math.PI / 2); });
  S(at("quarante mille"), "street", "night", 46, C("street", [-21.7, 5.4, 15.4], [-22, 4.7, 7], [-21.8, 5.3, 14.6], [-22, 4.7, 7]), (lt) => { neigeS(lt); port(lt, -22, 7.4, 0); const n = Math.round(lerp(40012, 12, eio(seg(lt, 0.1, 1.2)))); cmp(pap, n, { col: RED, z: 88 }); pap.face({ eyes: "squint", mouth: "wobble", brows: "sad", tears: 0.6 }); }); snd("drop", at("quarante mille") + 0.2);
  S(at("et en bas de"), "house", "night", ...plg(5.0, 4.6), () => page(REF.pg2)); snd("key", at("et en bas de"));
  S(at("il m'en reste"), "house", "night", 46, C("house", [0, T + 4.4, 2.0], [0, T, 1.0], [0, T + 3.9, 1.9], [0, T, 1.0]), () => page(REF.pg2)); snd("thud", at("reste douze"));
  // le diplôme
  const scene_ = (lt, foule = true) => { const L = []; for (let i = 0; i < 26; i++) { const r = Math.floor(i / 6), c = i % 6; L.push([(c < 3 ? -1 : 1) * (3.6 + (c % 3) * 2.5), 1.0 + r * 2.9, Math.PI, 0.72, 0]); } if (foule) REF.foule.userData.set("salle", L, lt, 0.1, 0); };
  const pup = (lt, z = -10.0) => { put(noA, "salle", 0, 1.7, z, 0, 0.92); idle(noA, lt); toq(noA, 0); };
  S(at("dix ans plus tard"), "salle", "day", 58, C("salle", [0.4, 5.6, 5.6], [0, 5.0, -10], [0.3, 5.4, 3.6], [0, 5.0, -10]), (lt) => { put(m1, "salle", -2.7, 1.7, -10.8, 0.15, 0.86); put(m2, "salle", 2.7, 1.7, -10.8, -0.15, 0.86); idle(m1, lt); idle(m2, lt); pup(lt); toq(m1, 1); toq(m2, 2); noA.arms[1].rotation.set(-2.6, 0, 0.25); toq(noA, 0); const h = wri(noA, 1); REF.dipl.visible = true; REF.dipl.position.copy(h).add(V(0, 0.3, 0)); REF.dipl.rotation.set(0, 0, 0.2); REF.dipl.scale.setScalar(1); noA.face({ eyes: "happy", mouth: "laugh" }); m1.face({ eyes: "happy", mouth: "smile" }); m2.face({ eyes: "happy", mouth: "smile" }); tag(noA, "10 ans plus tard", { up: 2.1, pos: V(4800, 8.2, -10) }); }); snd("win", at("dix ans plus tard") + 0.9);
  S(at("il chercha son papa"), "salle", "day", 38, F(noA, { d: 4.8, d1: 4.3, yaw: 0.05, dy: 0.1, ly: 0.35 }), (lt) => { pup(lt); noA.neck.rotation.y = Math.sin(lt * 2.4) * 0.45; toq(noA, 0); noA.face({ eyes: "open", mouth: "flat", brows: "up", look: [Math.sin(lt * 2.4) * 0.8, 0.2] }); return [{ who: noA, up: 2.3, text: "Papa ?", at: 0.6, size: 56 }]; });
  S(at("son fauteuil était"), "salle", "day", 60, C("salle", [2.2, 6.8, -10.2], [0, 3.0, 1.5], [1.8, 6.4, -9.0], [0, 2.9, 1.5]), (lt) => { scene_(lt); show(REF.fau, "salle", 0, 0, 0.4, Math.PI, 0.92); });
  S(at("mais il était vide"), "salle", "day", 54, C("salle", [0.3, 6.0, -9.6], [0, 3.2, 0.8], [0.2, 5.6, -8.6], [0, 3.0, 0.8]), (lt) => { scene_(lt); show(REF.fau, "salle", 0, 0, 0.4, Math.PI, 0.92); }); snd("thud", at("mais il était vide") + 0.4);
  // les douze pas
  const compte = (n, col = RED) => tag(papA, n + (n > 1 ? " pas" : " pas"), { col, z: 88 });
  S(at("un pas"), "salle", "day", 50, C("salle", [2.6, 1.7, -7.0], [0, 1.3, -1.2], [2.4, 1.6, -7.2], [0, 1.3, -1.6]), (lt) => { scene_(lt); put(papA, "salle", 0, 0, -1.0 - eio(seg(lt, 0.2, 0.4)) * 0.8, Math.PI, 0.95); papA.legs[0].rotation.x = -0.5 * Math.sin(seg(lt, 0.2, 0.4) * Math.PI); show(REF.fau, "salle", 0, 0, 1.4, Math.PI, 0.92); tag(papA, lt > 0.55 ? "11 pas" : "12 pas", { col: RED, z: 96, pos: V(4800, 2.7, -1.6) }); }); snd("thud", at("un pas") + 0.4);
  S(at("puis deux"), "salle", "day", 40, F(papA, { d: 6.0, d1: 5.4, yaw: 0.25, dy: 0.1, ly: 0.1 }), (lt) => { scene_(lt); put(papA, "salle", 0, 0, -2.2 - lt * 0.7, Math.PI, 0.95); walk(papA, lt, 0.6); show(REF.fau, "salle", 0, 0, 1.4, Math.PI, 0.92); papA.face({ eyes: "squint", mouth: "wobble", brows: "angry" }); compte(10); }); snd("thud", at("puis deux") + 0.15);
  S(at("puis dix"), "salle", "day", 42, F(papA, { d: 5.2, d1: 4.6, yaw: -0.15, dy: 0.1, ly: 0.2 }), (lt) => { scene_(lt); put(papA, "salle", 0, 0.9, -7.0 - lt * 0.4, Math.PI, 0.95); walk(papA, lt, 0.6); papA.face({ eyes: "happy", mouth: "wobble", brows: "sad", tears: 0.6 }); compte(2); }); snd("thud", at("puis dix") + 0.15);
  S(at("son papa montait"), "salle", "day", 60, C("salle", [6.6, 5.2, -5.4], [0, 4.6, -9.4], [6.2, 5.1, -5.8], [0, 4.6, -9.5]), (lt) => { put(papA, "salle", 0, lerp(1.2, 1.7, seg(lt, 0, 0.8)), -7.4 - lt * 0.5, Math.PI, 0.95); walk(papA, lt, 0.6); put(noA, "salle", 0, 1.7, -11.4, 0, 0.92); noA.arms[0].rotation.set(-0.9, 0, -0.5); noA.arms[1].rotation.set(-0.9, 0, 0.5); toq(noA, 0); noA.face({ eyes: "wide", mouth: "o", brows: "up", tears: 0.7 }); compte(1); });
  const bras = (lt) => { const u = eio(seg(lt, 0.1, 0.5)); put(papA, "salle", 0.6, 1.7, lerp(-9.2, -9.98, u), Math.PI, 0.95); put(noA, "salle", -0.35, 1.7, -11.3, 0, 0.92); hug(noA, 0.75); hug(papA, 0.75); papA.hips.rotation.x = 0.16 * u; papA.legs[0].rotation.x = papA.legs[1].rotation.x = -0.05 * u; };
  S(at("au douzième"), "salle", "day", 56, C("salle", [7.0, 5.4, -8.6], [0, 4.7, -10.6], [6.2, 5.3, -9.0], [0, 4.8, -10.6]), (lt) => { bras(lt); noA.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 1 }); papA.face({ eyes: "closed", mouth: "smile", tears: 0.8 }); compte(0, GRN); }); snd("thud", at("au douzième") + 0.5);
  S(at("je les gardais"), "salle", "day", 50, C("salle", [2.6, 6.4, -14.4], [0.35, 5.7, -10.4], [2.3, 6.3, -14.0], [0.4, 5.75, -10.4]), (lt) => { bras(9); papA.neck.rotation.y = -0.4; talk(papA, lt, { eyes: "happy", mouth: "smile", tears: 1, blush: true }, "open"); return [{ who: papA, text: "Je les gardais pour aujourd'hui.", at: 0.05, size: 54 }]; }); snd("life", at("pour aujourd'hui") + 0.1);
  SH.sort((a, b) => a.t - b.t);
}

// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»]/g, ""), low = clean.toLowerCase();
    // KEEP_CASE: proper names (and "I" in English) keep a capital, every other word is lowercase
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:«»]$/.test(raw) || cur.length >= 3) flush();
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
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.bowlA.userData.set(true); REF.bowlB.userData.set(true); REF.bowlA.visible = REF.bowlB.visible = REF.chairLily.visible = true; REF.bowlA.position.set(0, REF.tableTop + 0.01, -1.3); REF.myst.userData.hinge.rotation.y = 0; for (const o of PROPS) o.visible = false; rain.visible = false; for (const k in REF.houses) REF.houses[k].visible = true; for (const d of REF.wardD) d.rotation.y = 0; REF.fridge.userData.door.rotation.y = 0; REF.blanket.visible = true; if (REF.cDoor) for (const d of REF.cDoor) d.rotation.y = 0;
  { const p = REF.flag.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin((p.getX(k) + 1.7) * 2 - t * 6) * 0.14 * (p.getX(k) + 1.7) / 1.7); p.needsUpdate = true; REF.flag.geometry.computeVertexNormals(); }
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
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
  key.target.updateMatrixWorld();
  if (sh.set === "street" || sh.set === "city") { const z = sh.set === "city" || cm.look.z < -30 ? cm.look.z : 0; key.target.position.set(cm.look.x, 0, z); key.position.set(cm.look.x + baseKey[0], baseKey[1], z + baseKey[2]).sub(key.target.position).multiplyScalar(sh.set === "city" ? 2 : 1).add(key.target.position); }
  key.target.updateMatrixWorld();
  for (const b of BILL) if (b.visible) b.quaternion.copy(camera.quaternion);
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(b.pos ? b.pos : headC(b.who).add(V(0, (b.up || (b.who.stars && b.who.stars.visible ? 2.05 : 1.05)) * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.whiteSpace = "pre"; el.querySelector(".b").style.fontSize = (b.size || 52) + "px"; el.querySelector(".b").style.background = b.red ? "#ff2f45" : ""; el.querySelector(".b").style.color = b.red ? "#fff" : ""; el.querySelector(".tail").style.display = b.red || b.pos ? "none" : "";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30 + (b.dy || 0), 620, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t); drawHud(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await Promise.all([document.fonts.load("800 40px Montserrat"), document.fonts.load("900 40px Montserrat"), document.fonts.load("40px 'Patrick Hand'")]);
  rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), new THREE.MeshBasicMaterial({ color: "#cfe2ff", transparent: true, opacity: 0.55 }), 700); rain.frustumCulled = false; scene.add(rain); buildChars(); for (const ch of CH) scene.add(ch.root); await buildSets(); buildProps(); buildShots(); window.__snd = SND;
  await document.fonts.ready;
  ready = true; window.__shotMids = SH.map((s, i) => s.t + ((SH[i + 1] ? SH[i + 1].t : DUR) - s.t) * 0.6);
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})().catch((e) => { console.error("EP", e.stack); });
