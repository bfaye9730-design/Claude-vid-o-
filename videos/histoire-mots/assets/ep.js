// ÉPISODE « mots » (FR). Moteur : kit Roblox Stories.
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
const KEEP_CASE = new Set(["léo"]);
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
const TH = { board: (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.lineWidth = 11; g.lineCap = "round"; g.strokeStyle = "#ffe066"; g.beginPath(); g.arc(210, 150, 62, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(210 + Math.cos(a) * 86, 150 + Math.sin(a) * 86); g.lineTo(210 + Math.cos(a) * 116, 150 + Math.sin(a) * 116); g.stroke(); } g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(370, 250); g.lineTo(530, 250); g.moveTo(490, 210); g.lineTo(530, 250); g.lineTo(490, 290); g.stroke(); g.strokeStyle = "#7fe08a"; g.beginPath(); g.moveTo(700, 420); g.lineTo(700, 220); g.moveTo(700, 330); g.quadraticCurveTo(610, 310, 600, 240); g.moveTo(700, 300); g.quadraticCurveTo(790, 280, 800, 210); g.stroke(); g.strokeStyle = "#ff9fc0"; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.arc(700 + Math.cos(a) * 44, 160 + Math.sin(a) * 44, 26, 0, 7); g.stroke(); } g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(880, 250); g.lineTo(1000, 250); g.moveTo(965, 215); g.lineTo(1000, 250); g.lineTo(965, 285); g.stroke(); g.strokeStyle = "#ff8a7a"; g.beginPath(); g.arc(1190, 270, 96, 0, 7); g.stroke(); g.strokeStyle = "#9fe08a"; g.beginPath(); g.moveTo(1190, 170); g.quadraticCurveTo(1210, 120, 1260, 110); g.stroke(); g.strokeStyle = "#ffe066"; g.beginPath(); g.moveTo(160, 330); g.lineTo(210, 420); g.lineTo(260, 330); g.stroke(); }, bedWall: "#8fb8d8", bedCol: "#4f7fd0", shopWall: "#f3c8d4", shopLow: "#d9849c", jars: false };
let leo, mom, prof, coif, client, polit, mum1, mum2, kid1, kid2, baby;
function buildChars() {
  const txt = (s, col, sz = 90) => (g, w) => { g.fillStyle = col; g.font = `900 ${sz}px Montserrat, sans-serif`; g.textAlign = "center"; g.fillText(s, w / 2, 172); };
  leo = makeChar({ skin: "#f2cfa8", hair: "short", hairColor: "#6b3f22", shirtColor: "#2f7fe0", pants: "#33415f", shoes: "#ffffff", shirt: txt("★", "#ffe04a", 120) });
  mom = makeChar({ skin: "#f2cfa8", hair: "long", hairColor: "#6b3f22", shirtColor: "#b83f5e", pants: "#3b3550", shoes: "#7a2f45", lashes: true });
  prof = makeChar({ skin: "#e3b48c", hair: "bun", hairColor: "#2b2430", shirtColor: "#6a55c9", pants: "#3a3350", shoes: "#222", glasses: true, lashes: true });
  coif = makeChar({ skin: "#c98f63", hair: "curly", hairColor: "#2a1a14", shirtColor: "#222633", pants: "#222633", shoes: "#fff", shirt: txt("✂", "#ffffff", 120) });
  client = makeChar({ skin: "#f4d8bd", hair: "spiky", hairColor: "#d98a2b", shirtColor: "#f2f2f2", pants: "#4a5a7a", shoes: "#333" });
  polit = makeChar({ skin: "#efc9a6", hair: "slick", hairColor: "#4a4038", shirtColor: "#1f2b4d", pants: "#1f2b4d", shoes: "#111", shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(88, 0); g.lineTo(128, 130); g.lineTo(168, 0); g.fill(); g.fillStyle = "#d8283c"; g.beginPath(); g.moveTo(116, 10); g.lineTo(140, 10); g.lineTo(148, 110); g.lineTo(128, 136); g.lineTo(108, 110); g.fill(); } });
  mum1 = makeChar({ skin: "#8a5a3c", hair: "curly", hairColor: "#1c1310", shirtColor: "#f2a33a", pants: "#345a4a", shoes: "#fff", lashes: true });
  mum2 = makeChar({ skin: "#f6dcc4", hair: "long", hairColor: "#e0b04a", shirtColor: "#3fae8f", pants: "#4a5a8a", shoes: "#fff", lashes: true });
  kid1 = makeChar({ skin: "#8a5a3c", hair: "pigtails", hairColor: "#1c1310", shirtColor: "#ff7fa8", pants: "#5b4a8a", shoes: "#fff", bow: "#ffd23f", lashes: true });
  kid2 = makeChar({ skin: "#f6dcc4", hair: "spiky", hairColor: "#e0b04a", shirtColor: "#57b84a", pants: "#3a4a6a", shoes: "#e5383b" });
  baby = makeChar({ skin: "#f5d5b2", hair: "slick", hairColor: "#8a5a38", shirtColor: "#bfe4ff", pants: "#bfe4ff", shoes: "#bfe4ff" });
  for (const [c, n, s] of [[leo, 24311, 1], [prof, 9120, 1], [coif, 15204, 1], [client, 18750, 1], [polit, 412, 1], [mum1, 14002, 1], [mum2, 13377, 1], [kid1, 25040, 1], [kid2, 24870, 1], [mom, 9, 1]]) addCounter(c, n, s);
  CH = [leo, mom, prof, coif, client, polit, mum1, mum2, kid1, kid2, baby];
}
function buildProps() {
  REF.salon = prop(new THREE.Group()); REF.salon.position.set(X.shop, 0, -1.6); REF.salon.userData.ch = model(REF.salon, "chairCushion", { h: 4.2, sx: 1.35, sz: 1.35, colors: { carpet: "#e5383b" } });
  REF.pod = prop(new THREE.Group()); at3(rbm(3.4, 3.3, 1.5, sm("#8a5a35"), 0.1), 0, 1.65, 0, REF.pod); at3(rbm(3.8, 0.25, 1.9, sm("#5f3820"), 0.06), 0, 3.4, 0, REF.pod); plane(REF.pod, 2.8, 1.2, MTL("VOTEZ", 560, 240, "#1f2b4d", "#ffe04a", 130), 0, 2.0, 0.78); const mic = cyl(0.05, 0.05, 1.1, sm("#222")); mic.rotation.x = -0.4; mic.rotation.set(-0.4, 0, 0.3); at3(mic, -1.2, 3.8, 0.3, REF.pod); at3(sph(0.16, sm("#333")), -1.35, 4.3, 0.1, REF.pod);
  REF.cake = prop(new THREE.Group()); at3(cyl(1.5, 1.5, 0.12, sm("#eef3ff")), 0, 0.06, 0, REF.cake); at3(cyl(1.25, 1.25, 0.8, sm("#8a4f2c")), 0, 0.52, 0, REF.cake); at3(cyl(1.28, 1.28, 0.3, sm("#ffb3d1")), 0, 0.98, 0, REF.cake); REF.flames = []; for (let i = 0; i < 8; i++) { const a = i * 0.785; at3(cyl(0.05, 0.05, 0.5, sm(["#5b8def", "#ffd23f", "#7bd88f", "#fff"][i % 4])), Math.cos(a) * 0.85, 1.36, Math.sin(a) * 0.85, REF.cake); const f = sph(0.1, new THREE.MeshBasicMaterial({ color: "#ffb52e", toneMapped: false })); f.scale.y = 1.7; f.castShadow = false; at3(f, Math.cos(a) * 0.85, 1.74, Math.sin(a) * 0.85, REF.cake); REF.flames.push(f); }
  REF.sciss = new THREE.Group(); const me_ = sm("#d5dbe2", { metalness: 0.8, roughness: 0.2 }), rd = sm("#e5383b"); for (const s of [-1, 1]) { const b = rbm(0.1, 1.2, 0.06, me_, 0.02); b.rotation.z = s * 0.16; at3(b, s * 0.09, -0.6, 0, REF.sciss); const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 20), rd); at3(r, -s * 0.2, 0.16, 0, REF.sciss); } REF.sciss.position.set(0, -2.1, 0.45); REF.sciss.rotation.x = 0.0; coif.arms[1].add(REF.sciss); coif.extras.sc = REF.sciss;
  REF.puff = mkPuffs(12, "#f2f2f2");
  REF.open = prop(new THREE.Group()); { const w = sm("#b98352"), l = sm("#d8a673"); at3(rbm(5.4, 0.2, 3.8, l, 0.04), 0, 0.1, 0, REF.open); for (const [a, b, x, z] of [[5.4, 0.2, 0, -1.9], [5.4, 0.26, 0, 1.9], [0.2, 3.8, -2.7, 0], [0.2, 3.8, 2.7, 0]]) at3(rbm(a, 1.5, b, w, 0.05), x, 0.75, z, REF.open); for (const [x, z, c, r] of [[-1.7, -0.9, "#ffffff", 0.2], [-1.6, 0.8, "#bfe0ff", -0.15], [1.75, -0.9, "#ffd9e6", 0.1], [1.7, 0.9, "#fff3c0", -0.2], [0.1, 1.2, "#ffffff", 0.05]]) { const f = rbm(1.7, 0.34, 1.4, sm(c, { roughness: 0.95 }), 0.12); f.rotation.y = r; at3(f, x, 0.4, z, REF.open); } }
  REF.book = mkPaper(2.0, 1.5, (c, W_, H_) => { c.fillStyle = "#2f7fb0"; c.fillRect(0, 0, W_, H_); c.fillStyle = "#fff"; c.fillRect(70, 120, W_ - 140, 260); c.fillStyle = "#e5383b"; c.fillRect(W_ / 2 - 26, 430, 52, 150); c.fillRect(W_ / 2 - 75, 479, 150, 52); c.fillStyle = "#1d2440"; c.textAlign = "center"; c.font = "900 104px Montserrat"; c.fillText("HÔPITAL", W_ / 2, 235); c.font = "110px 'Patrick Hand'"; c.fillStyle = "#22357a"; c.fillText("Léo, 6 mois", W_ / 2, 350); });
  REF.page = mkPaper(3.0, 3.9, (c, W_, H_) => { lined(c, W_, H_, 330, 170); c.fillStyle = "#e5383b"; c.fillRect(90, 90, 44, 130); c.fillRect(47, 133, 130, 44); c.fillStyle = "#1d2440"; c.font = "900 92px Montserrat"; c.fillText("HÔPITAL", 220, 190); hand_(c, "Bébé Léo", 90, 480, 150); hand_(c, "Il ne se réveille plus.", 90, 650, 138); hand_(c, "Il a besoin", 90, 990, 190, "#c22b36"); hand_(c, "d'entendre", 90, 1160, 190, "#c22b36"); hand_(c, "une voix.", 90, 1330, 190, "#c22b36"); c.strokeStyle = "#22357a"; c.lineWidth = 7; c.beginPath(); c.moveTo(760, 1500); c.bezierCurveTo(840, 1380, 880, 1620, 960, 1470); c.bezierCurveTo(1000, 1420, 1030, 1560, 1130, 1480); c.stroke(); });
  REF.bras = prop(new THREE.Group()); { const sk = sm("#f2cfa8"), sl = sm("#b83f5e", { roughness: 0.7 }); const a = rbm(2.2, 0.9, 0.95, sk, 0.16); at3(a, 0.9, 0.45, 0, REF.bras); REF.manche = rbm(2.3, 1.05, 1.1, sl, 0.14); at3(REF.manche, -0.7, 0.5, 0, REF.bras); const c2 = document.createElement("canvas"); c2.width = 512; c2.height = 256; const g = c2.getContext("2d"); g.fillStyle = "#0b1420"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ff4d5e"; g.textAlign = "center"; g.font = "900 170px Montserrat"; g.fillText("9", 256, 158); g.font = "800 56px Montserrat"; g.fillText("JOURS", 256, 226); const tx = new THREE.CanvasTexture(c2); tx.colorSpace = THREE.SRGBColorSpace; at3(rbm(1.5, 1.02, 1.12, sm("#15171f"), 0.1), 0.75, 0.47, 0, REF.bras); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); p.rotation.x = -Math.PI / 2; at3(p, 0.75, 1.0, 0, REF.bras); }
}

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
    const tb = model(S, "tableRound", { h: 3.0, sx: 0.58, sz: 0.58, x: 0, z: -3.9, solid: true }); REF.fTop = topAt(tb, 2400, -3.9);
    REF.fChair = model(S, "chairCushion", { h: 4.4, sx: 1.25, sz: 1.25, x: -2.9, z: -4.6, ry: 1.2 });
    const ft = mkFridge(); ft.position.set(-5.7, 0, -5.4); ft.rotation.y = 0.0; S.add(ft); REF.fridge = ft;
    const wr = new THREE.Group(); wr.position.set(5.5, 0, -5.8); S.add(wr); REF.ward = wr; const wm = sm("#9a6a42", { roughness: 0.6 }), wi = sm("#c89a6c", { roughness: 0.7 });
    for (const [w, h, d, x, y, z] of [[0.2, 8, 2.4, -1.9, 4, 0], [0.2, 8, 2.4, 1.9, 4, 0], [4, 0.2, 2.4, 0, 8, 0], [4, 0.2, 2.4, 0, 0.1, 0], [4, 8, 0.15, 0, 4, -1.15], [3.7, 0.18, 2.1, 0, 5.6, 0], [3.7, 0.18, 2.1, 0, 2.6, 0]]) { const b = rbm(w, h, d, h === 8 && w === 4 ? wi : wm, 0.04); b.position.set(x, y, z); wr.add(b); }
    for (const [x, y, c] of [[-0.9, 3.0, "#e8a24a"], [0.9, 3.0, "#5b8def"], [-0.9, 3.65, "#7bd88f"], [0.9, 3.65, "#ff8fb1"], [-0.9, 5.98, "#c9b3ff"]]) { const f = rbm(1.6, 0.6, 1.6, sm(c, { roughness: 0.95 }), 0.2); f.position.set(x, y, 0); wr.add(f); }
    REF.wardD = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 1.95, 0, 1.25); wr.add(h); const d = rbm(1.9, 7.8, 0.16, wm, 0.04); d.position.set(-s * 0.95, 4, 0); h.add(d); const k = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), sm("#d4b25a", { metalness: 0.7 })); k.position.set(-s * 1.7, 4, 0.15); h.add(k); return h; });
    model(S, "loungeChair", { h: 4.2, x: -5.8, z: 2.6, ry: Math.PI / 2, colors: { carpet: "#8f7f6a" } }); model(S, "cardboardBoxClosed", { h: 1.8, x: 6.2, z: 3.6, ry: 0.3 }); model(S, "cardboardBoxClosed", { h: 1.4, x: 6.1, y: 1.8, z: 3.5, ry: 0.7 });
    const cr = cvTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#7a6c50"; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 0); g.lineTo(140, 60); g.lineTo(100, 110); g.lineTo(150, 170); g.lineTo(130, 256); g.moveTo(140, 60); g.lineTo(200, 90); g.moveTo(100, 110); g.lineTo(50, 140); g.stroke(); }); const ck = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ map: cr, transparent: true })); ck.position.set(2.8, 9, -7.45); S.add(ck);
    pendant(S, 0, -3.9, 11, "#d8c9a0"); lamp(S, 0, 7.8, -1.2, "#ffc98a", 34, 30, ["night"]);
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
const T_ = () => REF.tableTop;
function buildShots() {
  const T = REF.tableTop, BM = REF.mattress, HT = REF.hTop, FT = REF.fTop;
  const K = 0.72, up1 = (ch, a = -2.55) => ch.arms[1].rotation.set(a, 0, 0.12);
  const vis = (...a) => { for (const x of a) x.set(x.n0); };
  const minus = (ch, tx, at_) => ({ red: true, pos: headC(ch).add(V(1.9 * ch.scale, 0.35, 0)), text: tx, at: at_, size: 54 });
  const hide = () => { mom.cnt.visible = false; REF.chairLily.visible = false; };
  // 1 — la règle
  S(0, "street", "day", 40, C("street", [16.6, 5.0, 12.4], [16.3, 5.0, 2.2], [16.5, 5.0, 11.2], [16.3, 5.0, 2.2]), (lt) => { put(client, "street", 15.5, 0.3, 2.2, 0); idle(client, lt); client.arms[1].rotation.set(-2.75, 0, 0.1); client.arms[0].rotation.set(-0.2, 0, -0.1); const n = lt > 0.62 ? 18749 : 18750; client.set(n, lt > 0.62 && lt < 0.9); talk(client, lt, { eyes: lt > 0.7 ? "wide" : "happy", mouth: "smile", brows: "up" }); return [{ who: client, text: "Bonjour !", at: 0.05, size: 62 }, minus(client, "−1 JOUR", 0.62)]; }); snd("beep", 0.62);
  S(c("coute") - 0.15, "street", "day", 30, (u) => { const v = new THREE.Vector3(); client.cnt.getWorldPosition(v); return { pos: v.clone().add(V(0.3, 0.2, lerp(6.6, 5.0, u))), look: v }; }, (lt) => { put(client, "street", 15.5, 0.3, 2.2, 0); client.arms[1].rotation.set(-2.9, 0, 0.12); const n = 18749 - Math.floor(lt * 3.2); client.set(n, (lt * 3.2) % 1 < 0.35); client.face({ eyes: "wide", mouth: "o", brows: "sad", look: [1, -1] }); }); for (let i = 1; i < 5; i++) snd("beep", c("coute") - 0.15 + i / 3.2);
  S(c("les") - 0.08, "shop", "day", 44, C("shop", [0.4, 6.0, 9.0], [1.2, 5.0, -2], [0.6, 5.9, 8.0], [1.2, 5.0, -2]), (lt) => { show(REF.salon, "shop", 0, 0, -1.6); sitOn(client, REF.salon.userData.ch, 0, 1, 0.25); put(coif, "shop", 2.75, 0.0, -2.2, -0.75, 1); idle(client, lt); idle(coif, lt); vis(client, coif); coif.extras.sc.visible = true; coif.arms[0].rotation.set(-0.3, 0, -0.1); coif.arms[1].rotation.set(-2.2 + Math.sin(lt * 14) * 0.1, 0, 0.1); coif.neck.rotation.y = -0.2; coif.face({ eyes: "open", mouth: "flat" }); client.face({ eyes: "open", mouth: "flat", brows: "up", look: [Math.sin(lt * 4), 0] }); return [{ who: coif, text: "…", at: 0.2, size: 74 }]; });
  S(c("a") - 0.08, "class", "day", 46, C("class", [0.4, 7.2, 5.4], [-1.9, 5.5, -11], [-0.2, 7.0, 4.2], [-1.9, 5.5, -11]), (lt) => { put(prof, "class", -3.2, 0, -8.6, 0.35); idle(prof, lt); vis(prof); prof.arms[0].rotation.set(-2.4 + Math.sin(lt * 5) * 0.1, 0, -0.5); prof.face({ eyes: "happy", mouth: "smile" }); });
  S(c("lecon") - 0.1, "class", "day", 42, C("class", [-4.6, 7.0, 0.5], [-4.6, 6.6, -11.8], [4.4, 7.0, 0.5], [4.6, 6.6, -11.8]), (lt) => { });
  S(c("et") - 0.06, "street", "day", 42, C("street", [22.9, 6.4, 12.6], [22.6, 5.9, 1], [22.8, 6.3, 11.8], [22.6, 5.9, 1]), (lt) => { put(polit, "street", 22, 1.0, 1.0, 0); show(REF.pod, "street", 22, 0.3, 2.6); idle(polit, lt); up1(polit, -2.85); polit.arms[0].rotation.set(-1.2 + Math.sin(lt * 12) * 0.3, 0, -0.4); polit.set(Math.max(3, 412 - lt * 300), true); talk(polit, lt, { eyes: "open", mouth: "grin", brows: "up" }, "laugh"); return [{ who: polit, text: "Je promets que…", at: 0.05, size: 52 }]; });
  S(c("jamais") - 0.12, "street", "day", 42, C("street", [22.9, 6.2, 12.6], [22, 5.2, 1.4], [22.6, 6.0, 11.2], [22, 5.0, 1.4]), (lt) => { show(REF.pod, "street", 22, 0.3, 2.6); if (lt < 0.28) { put(polit, "street", 22, 1.0, 1.0, 0); up1(polit, -2.7); polit.set(0, true); polit.face({ eyes: "wide", mouth: "o", brows: "up" }); } puff(REF.puff, "street", 22, 4, 1.0, (lt - 0.2) / 0.9, 1.5); return lt < 0.3 ? [{ who: polit, text: "Oups.", at: 0, size: 60 }] : []; }); snd("whoosh", c("jamais") + 0.1);
  // 2 — Léo et sa maman
  S(c("leo") - 0.1, "house", "morning", 44, C("house", [2.0, 6.0, 9.0], [1.4, 4.8, -3], [1.8, 5.8, 8.2], [1.4, 4.8, -3]), (lt) => { hide(); sitOn(leo, REF.chairMom, 0, 0.8, 0.2); idle(leo, lt); vis(leo); put(mom, "house", 2.6, 0, -4.4, -0.2); idle(mom, lt); leo.neck.rotation.y = 0.3; leo.face({ eyes: "open", mouth: "smile" }); mom.face({ eyes: "open", mouth: "smile" }); });
  S(c("et", 2) - 0.06, "house", "morning", 40, F(mom, { d: 4.6, d1: 4.0, yaw: -0.15, dy: 0.1, ly: 0.4 }), (lt) => { hide(); put(mom, "house", 2.6, 0, -4.4, -0.2); idle(mom, lt); mom.face({ eyes: "sad", mouth: "flat" }); return [{ who: mom, text: "…", at: 0.3, size: 80 }]; });
  S(c("jamais", 2) - 0.08, "house", "morning", 40, F(leo, { d: 4.6, d1: 4.0, yaw: 0.2, dy: 0.1, ly: 0.35 }), (lt) => { hide(); sitOn(leo, REF.chairMom, 0, 0.8, 0.2); idle(leo, lt); vis(leo); leo.neck.rotation.y = 0.35; leo.face({ eyes: "sad", mouth: "frown", brows: "sad", look: [0.6, 0] }); });
  S(c("le") - 0.06, "house", "morning", 42, C("house", [-1.6, T + 4.4, 5.0], [1.0, T + 1.5, -2.4], [-1.2, T + 4.0, 5.0], [1.0, T + 1.5, -2.4]), (lt) => { hide(); REF.bowlB.visible = false; const k = eio(seg(lt, 0.3, 0.7)); REF.bowlA.position.set(0.0, T + 0.01 + 0.9 * (1 - k), -1.3); sitOn(leo, REF.chairMom, 0, 0.8, 0.2); vis(leo); leo.face({ eyes: "open", mouth: "flat", look: [0, 0.6] }); put(mom, "house", 2.5, 0, -3.2, -0.55); mom.arms[1].rotation.set(-1.0, 0, -0.5); mom.arms[0].rotation.set(-1.15 + 0.15 * k, 0, 0.55); mom.neck.rotation.x = 0.25; mom.face({ eyes: "open", mouth: "flat", look: [0, 0.6] }); });
  S(c("sans") + 0.02, "house", "morning", 40, C("house", [-2.6, 5.6, 5.4], [1.2, 4.7, -3.4], [-2.2, 5.5, 4.6], [1.2, 4.7, -3.4]), (lt) => { hide(); REF.bowlB.visible = false; sitOn(leo, REF.chairMom, 0, 0.8, 0.2); idle(leo, lt); vis(leo); leo.neck.rotation.y = 0.5; leo.face({ eyes: "sad", mouth: "flat", look: [0.8, -0.4] }); put(mom, "house", 2.9, 0, -4.2, -0.5); idle(mom, lt); mom.face({ eyes: "sad", mouth: "flat", look: [-0.7, 0.4] }); return [{ who: mom, text: "…", at: 0.1, size: 74 }]; });
  S(c("le", 2) - 0.06, "bed", "night", 52, C("bed", [-3.4, BM + 5.2, 3.4], [-2.6, BM + 2.0, -4.2], [-3.3, BM + 5.0, 2.8], [-2.6, BM + 2.0, -4.2]), (lt) => { hide(); lie(leo, "bed", -4, BM + 0.45, -2.6, 0.72); vis(leo); leo.face({ eyes: lt < 0.6 ? "open" : "sad", mouth: "flat" }); put(mom, "bed", -0.5, 1.1, -3.4, -Math.PI / 2 + 0.35); mom.hips.rotation.x = 0.22; mom.arms[0].rotation.set(-1.2 - Math.sin(lt * 4) * 0.08, 0, 0.1); mom.arms[1].rotation.set(-1.2 + Math.sin(lt * 4) * 0.08, 0, -0.1); mom.face({ eyes: "open", mouth: "smile" }); });
  S(c("sans", 2) - 0.04, "bed", "night", 42, (u) => ({ pos: V(1200 - 1.6, 8.2 - u * 0.5, -1.4), look: V(1196, BM + 0.8, -5.0) }), (lt) => { hide(); lie(leo, "bed", -4, BM + 0.45, -2.6, 0.72); leo.cnt.visible = false; leo.face({ eyes: "sad", mouth: "frown", brows: "sad" }); });
  const cakeSc = (lt, k) => { hide(); REF.bowlA.visible = REF.bowlB.visible = false; show(REF.cake, "house", 0, T + 0.02, 0.1); REF.flames.forEach((f, i) => { f.visible = lt > k + i * 0.09; f.scale.set(1, 1.7 + Math.sin(lt * 20 + i) * 0.3, 1); }); sitOn(leo, REF.chairMom, 0, 0.8, 0.2); vis(leo); put(mom, "house", 2.6, 0, -3.3, -0.6); mom.arms[0].rotation.set(-1.25, 0, 0.35); mom.arms[1].rotation.set(-1.0, 0, -0.35); };
  S(c("a", 2) - 0.06, "house", "night", 44, C("house", [-1.8, 7.2, 7.2], [0.4, 4.1, -2.0], [-1.4, 6.8, 6.2], [0.4, 4.1, -2.0]), (lt) => { cakeSc(lt, 0.8); leo.face({ eyes: "sparkle", mouth: "smile" }); mom.face({ eyes: "happy", mouth: "smile" }); });
  S(c("sans", 3) - 0.04, "house", "night", 40, C("house", [-1.7, 7.0, 3.6], [0, 4.6, -3.6], [-1.3, 6.8, 3.0], [0, 4.6, -3.6]), (lt) => { cakeSc(9, 0); leo.face({ eyes: "sad", mouth: "flat", brows: "sad", look: [0.8, 0] }); leo.neck.rotation.y = 0.35; });
  const cour = (lt) => { put(mum1, "street", 35.0, 0.3, 1.2, 0.5); put(kid1, "street", 36.9, 0.3, 2.4, -2.2, K); put(mum2, "street", 41.4, 0.3, 1.2, -0.5); put(kid2, "street", 39.5, 0.3, 2.4, 2.2, K); for (const x of [mum1, mum2, kid1, kid2]) { idle(x, lt); x.face({ eyes: "happy", mouth: "smile" }); } vis(mum1, mum2, kid1, kid2); };
  S(c("pourtant") - 0.08, "street", "day", 48, C("street", [38.2, 6.0, 20.6], [38.2, 4.9, 0], [38.2, 5.8, 19.0], [38.2, 4.8, 0]), cour);
  S(c("une") - 0.06, "street", "day", 40, C("street", [38.2, 5.0, 9.6], [35.7, 4.7, 1.4], [37.8, 5.0, 8.8], [35.7, 4.7, 1.4]), (lt) => { cour(lt); mum1.neck.rotation.x = 0.35; kid1.neck.rotation.x = -0.35; });
  S(c("disaient") + 0.3, "street", "day", 38, F(mum1, { d: 4.8, d1: 4.2, yaw: 0.0, dy: 0.05, ly: 0.35 }), (lt) => { put(mum1, "street", 35.0, 0.3, 1.2, 0.3); idle(mum1, lt); mum1.arms[1].rotation.set(-2.75, 0, 0.12); mum1.arms[0].rotation.set(-1.0, 0, 0.5); const n = Math.min(3, Math.floor(lt / 0.22)); mum1.set(14002 - n, lt < 0.8); talk(mum1, lt, { eyes: "happy", mouth: "smile", blush: true }, "laugh"); return [{ who: mum1, text: "Je t'aime.", at: 0.0, size: 60 }, minus(mum1, "−3 JOURS", 0.45)]; }); snd("beep", c("disaient") + 0.7);
  const recre = (lt) => { put(leo, "street", 40.2, 0.3, 1.4, 0, K); put(kid1, "street", 37.6, 0.3, 2.0, 0.9, K); put(kid2, "street", 42.8, 0.3, 2.0, -0.9, K); for (const x of [leo, kid1, kid2]) idle(x, lt); vis(leo, kid1, kid2); };
  S(c("a", 3) - 0.06, "street", "day", 44, C("street", [40.2, 4.6, 11.8], [40.2, 3.7, 1.4], [40.2, 4.4, 10.6], [40.2, 3.6, 1.4]), (lt) => { recre(lt); kid1.face({ eyes: "open", mouth: "smile", look: [1, 0] }); kid2.face({ eyes: "open", mouth: "smile", look: [-1, 0] }); leo.face({ eyes: "open", mouth: "flat" }); });
  S(c("tienne") - 0.2, "street", "day", 40, F(kid1, { d: 5.0, d1: 4.6, yaw: -0.35, dy: 0.1, ly: 0.4 }), (lt) => { recre(lt); talk(kid1, lt, { eyes: "open", mouth: "smile", brows: "up" }); kid1.arms[1].rotation.set(-1.2, 0, 0.2); return [{ who: kid1, text: "Et la tienne ?", at: 0.03, size: 56 }]; });
  S(c("il") - 0.08, "street", "day", 40, F(leo, { d: 4.8, d1: 4.0, yaw: 0, dy: -0.1, ly: 0.35 }), (lt) => { recre(lt); kid1.root.visible = kid2.root.visible = false; leo.neck.rotation.x = 0.5 * eio(seg(lt, 0.05, 0.5)); leo.face({ eyes: "sad", mouth: "frown", brows: "sad", look: [0, 0.8] }); });
  const salonN = () => { hide(); REF.bowlA.visible = REF.bowlB.visible = false; put(leo, "house", -9.4, 0, 7.4, 1.89, 0.75); put(mom, "house", -5.0, 0, 6.0, -1.25); vis(leo); };
  S(c("ce") - 0.06, "house", "night", 46, C("house", [-6.6, 7.0, -6.0], [-7.0, 4.6, 6.8], [-6.7, 6.8, -5.0], [-7.0, 4.6, 6.8]), (lt) => { salonN(); idle(leo, lt); idle(mom, lt); leo.face({ eyes: "squint", mouth: "frown", brows: "angry" }); mom.face({ eyes: "wide", mouth: "flat", brows: "up" }); });
  S(c("tu") - 0.08, "house", "night", 40, F(leo, { d: 4.4, d1: 3.8, yaw: 0.15, dy: 0.25, ly: 0.3 }), (lt) => { salonN(); mom.root.visible = false; leo.arms[0].rotation.set(-0.4, 0, -0.5); leo.arms[1].rotation.set(-0.5 + Math.sin(lt * 18) * 0.1, 0, 0.6); leo.set(24311 - Math.min(4, Math.floor(lt * 5)), lt < 0.8); talk(leo, lt, { eyes: "squint", mouth: "open", brows: "angry", tears: 0.6 }, "open"); return [{ who: leo, text: "Tu ne m'aimes pas !", at: 0.02, size: 58 }]; });
  S(c("ouvrit") - 0.65, "house", "night", 38, F(mom, { d: 4.4, d1: 3.6, yaw: -0.1, dy: 0.05, ly: 0.35 }), (lt) => { salonN(); leo.root.visible = false; mom.face({ eyes: "wide", mouth: lt > 0.65 ? "open" : "flat", brows: "sad" }); mom.arms[1].rotation.set(-0.9 * eio(seg(lt, 0.4, 0.5)), 0, 0.1); });
  S(c("puis") - 0.06, "house", "night", 36, F(mom, { d: 3.6, d1: 3.3, yaw: 0.12, dy: 0.0, ly: 0.35 }), (lt) => { salonN(); leo.root.visible = false; mom.face({ eyes: lt > 0.6 ? "sad" : "wide", mouth: lt > 0.35 ? "flat" : "open", brows: "sad" }); });
  S(c("pleura") - 0.25, "house", "night", 38, F(mom, { d: 4.0, d1: 3.4, yaw: -0.25, dy: 0.0, ly: 0.35 }), (lt) => { salonN(); leo.root.visible = false; cry(mom, lt); mom.arms[0].rotation.set(-0.5, 0, 0.3); mom.arms[1].rotation.set(-0.5, 0, -0.3); });
  // 3 — le carnet
  S(c("cette", 2) - 0.08, "bed", "night", 44, C("bed", [-1.6, 6.2, 7.0], [5.4, 3.4, 2.4], [-0.6, 5.9, 6.2], [5.6, 3.4, 2.4]), (lt) => { put(leo, "bed", 3.9, 0, 2.6, Math.PI / 2, 0.75); vis(leo); idle(leo, lt); leo.arms[0].rotation.set(-1.4 + Math.sin(lt * 9) * 0.2, 0, 0); leo.arms[1].rotation.set(-1.4 - Math.sin(lt * 9) * 0.2, 0, 0); leo.face({ eyes: "sad", mouth: "flat", tears: 0.5 }); leo.neck.rotation.x = 0.2; });
  const tir = (o = {}) => { REF.blanket.visible = true; show(REF.open, "bed", 2.4, 0.4, 2.2); };
  S(c("au") - 0.08, "bed", "night", 40, C("bed", [2.6, 8.2, 5.6], [2.4, 1.0, 2.2], [2.5, 7.0, 4.8], [2.4, 1.0, 2.2]), (lt) => { tir(); show(REF.book, "bed", 2.4, 1.12, 2.0, 0.08); });
  S(c("vieux") - 0.25, "bed", "night", 36, C("bed", [2.4, 7.2, 3.4], [2.4, 1.2, 2.0], [2.4, 5.8, 3.0], [2.4, 1.2, 2.0]), (lt) => { tir(); show(REF.book, "bed", 2.4, 1.12 + 0.8 * eio(seg(lt, 0, 0.6)), 2.0, 0.08 * (1 - lt)); });
  const hop = (lt, md = "s") => { lie(baby, "hosp", -2.5, HT + 0.42, -2.5, 0.52); baby.face({ eyes: "closed", mouth: "flat" }); sitOn(mom, REF.hChair, -Math.PI / 2, 1, 0.2); mom.arms[0].rotation.x = mom.arms[1].rotation.x = -0.9; mom.neck.rotation.x = 0.22; REF.beat(lt); };
  S(c("bebe") - 0.1, "hosp", "day", 42, C("hosp", [-0.6, HT + 6.4, 1.0], [-2.5, HT + 1.0, -4.2], [-1.2, HT + 5.4, 0.2], [-2.5, HT + 0.9, -4.4]), (lt) => { hop(lt); mom.root.visible = false; });
  S(c("le", 4) - 0.06, "bed", "night", 40, C("bed", [2.4, 9.0, 2.4], [2.4, 0.5, 2.1], [2.4, 8.6, 2.6], [2.4, 0.5, 2.3]), () => { show(REF.page, "bed", 2.4, 0.5, 2.2, 0.0); });
  S(c("besoin") - 0.1, "bed", "night", 30, C("bed", [2.25, 10.2, 2.7], [2.25, 0.5, 2.4], [2.2, 9.5, 2.8], [2.2, 0.5, 2.5]), () => { show(REF.page, "bed", 2.4, 0.5, 2.2, 0.0); });
  S(c("alors") - 0.06, "hosp", "day", 54, C("hosp", [0.4, 8.2, 6.2], [0.4, 5.3, -3.6], [0.4, 8.0, 5.4], [0.4, 5.3, -3.6]), (lt) => { hop(lt); mom.set(21040 - lt * 14); talk(mom, lt, { eyes: "sad", mouth: "smile" }); return [{ who: mom, text: "Mon petit Léo…", at: 0.15, size: 52 }]; });
  S(c("toute") - 0.05, "hosp", "night", 44, C("hosp", [-7.0, 8.6, 0.6], [0.4, 4.6, -3.6], [-6.6, 8.3, 0.2], [0.6, 4.6, -3.6]), (lt) => { hop(lt); mom.set(20310 - lt * 700); talk(mom, lt, { eyes: "open", mouth: "smile" }); });
  S(c("toutes") - 0.12, "hosp", "day", 52, C("hosp", [0.2, 11.2, 2.4], [0.5, 4.3, -3.6], [0.2, 10.8, 2.0], [0.5, 4.3, -3.6]), (lt) => { hop(lt); mom.set(16000 - lt * 3600); talk(mom, lt, { eyes: "open", mouth: "smile" }); return [{ who: mom, text: "bla bla bla bla", at: 0.1, size: 46 }]; });
  S(c("des") - 0.06, "hosp", "night", 40, F(mom, { d: 4.8, d1: 4.3, yaw: 0.45, dy: 0.1, ly: 0.35 }), (lt) => { hop(lt); mom.set(8000 - lt * 900); talk(mom, lt, { eyes: "happy", mouth: "smile" }); mom.neck.rotation.x = 0.05; return [{ who: mom, text: "Il était une fois…", at: 0.05, size: 52 }]; });
  S(c("des", 2) - 0.06, "hosp", "night", 40, F(mom, { d: 4.6, d1: 4.2, yaw: 0.1, dy: 0.1, ly: 0.35 }), (lt) => { hop(lt); mom.set(3200 - lt * 900); talk(mom, lt, { eyes: "closed", mouth: "smile" }, "open"); mom.neck.rotation.set(0.0, 0, Math.sin(lt * 6) * 0.12); return [{ who: mom, text: "♪ Dodo, l'enfant do ♪", at: 0.03, size: 50 }]; });
  S(c("des", 3) - 0.06, "hosp", "night", 32, (u) => { const v = new THREE.Vector3(); mom.cnt.getWorldPosition(v); return { pos: v.clone().add(V(0.7, 0.9, lerp(5.4, 4.4, u))), look: v }; }, (lt, d) => { hop(lt); mom.arms[1].rotation.set(-0.12, 0, 0.12); mom.set(lerp(2100, 9, eout(clamp(lt / (d * 0.85), 0, 1))), false); });
  S(c("courut") - 0.35 + 0.0 *c("leo", 4) - 0.06, "house", "night", 46, F(leo, { d: 5.4, d1: 5.0, yaw: 0.2, dy: 0.1, ly: 0.1 }), (lt) => { put(leo, "house", 1.0 - lt * 4.5, 0, 7.4, -Math.PI / 2, 0.75); walk(leo, lt, 1.7); vis(leo); leo.face({ eyes: "wide", mouth: "open", brows: "sad", tears: 0.7 }); });
  const dodo = (e) => { mom.cnt.visible = false; lie(mom, "bed", -4, BM + 0.28, -1.3, 0.94); mom.face(e || { eyes: "closed", mouth: "flat" }); };
  S(c("elle", 6) - 0.06, "bed", "night", 42, C("bed", [0.6, 8.0, 1.6], [-3.6, BM + 0.6, -4.2], [0.2, 7.6, 0.6], [-3.6, BM + 0.6, -4.4]), (lt) => { dodo(); return [{ who: mom, text: "zzz", at: 0.05, size: 56 }]; });
  const arm = (k) => { show(REF.bras, "bed", -3.3, BM + 0.86, -2.6, -0.12); REF.manche.position.x = lerp(0.95, -0.7, k); };
  S(c("souleva") - 0.25, "bed", "night", 46, C("bed", [-4.4, BM + 5.0, 3.0], [-1.35, BM + 1.6, -3.2], [-4.2, BM + 4.7, 2.2], [-1.35, BM + 1.6, -3.2]), (lt) => { dodo(); arm(eio(seg(lt, 0.3, 0.6))); put(leo, "bed", -0.2, 1.2, -2.7, -1.2, 0.8); vis(leo); leo.arms[0].rotation.set(-1.5, 0, 0.1); leo.arms[1].rotation.set(-1.5, 0, -0.1); leo.face({ eyes: "sad", mouth: "flat", tears: 0.6 }); leo.neck.rotation.x = 0.2; });
  S(c("regarda") - 0.15, "bed", "night", 34, C("bed", [-2.3, BM + 6.6, -1.2], [-2.6, BM + 1.4, -2.65], [-2.45, BM + 5.4, -1.5], [-2.55, BM + 1.4, -2.65]), () => { dodo(); arm(1); }); snd("beep", c("compteur") + 0.1);
  S(c("restait") - 0.35, "bed", "night", 38, F(leo, { d: 4.4, d1: 3.7, yaw: 0.2, dy: 0.05, ly: 0.35 }), (lt) => { put(leo, "bed", 0.1, 0, -2.6, 0.5, 0.8); vis(leo); cry(leo, lt + 0.4, { eyes: "wide" }); leo.arms[0].rotation.set(-0.3, 0, -0.1); leo.arms[1].rotation.set(-0.3, 0, 0.1); });
  // 4 — à son tour
  const lit = (lt) => { mom.cnt.visible = false; put(mom, "bed", -4.6, BM + 0.47 - 2, -5.5, 0.1); mom.legs[0].rotation.x = mom.legs[1].rotation.x = -Math.PI / 2; mom.arms[0].rotation.x = -0.7; mom.arms[1].rotation.x = -0.7; };
  const leoB = () => { put(leo, "bed", -2.55, BM + 0.25, -4.7, -1.35, 0.75); vis(leo); mom.arms[0].rotation.x = mom.arms[1].rotation.x = -0.12; leo.neck.rotation.y = 0.55; };
  S(c("elle", 7) - 0.06, "bed", "night", 40, F(mom, { d: 4.8, d1: 4.3, yaw: 0.2, dy: 0.2, ly: 0.3 }), (lt) => { lit(lt); mom.face({ eyes: lt < 0.3 ? "closed" : "wide", mouth: "o", brows: "up" }); });
  S(c("elle", 8) - 0.06, "bed", "night", 38, F(mom, { d: 4.2, d1: 3.8, yaw: 0.05, dy: 0.1, ly: 0.35 }), (lt) => { lit(lt); mom.neck.rotation.y = 0.4; mom.face({ eyes: "sad", mouth: lt > 0.5 ? "open" : "flat", brows: "sad" }); });
  S(c("mais") - 0.08, "bed", "night", 38, C("bed", [-3.0, BM + 4.4, 4.4], [-3.4, BM + 3.7, -5.0], [-3.1, BM + 4.2, 3.4], [-3.4, BM + 3.7, -5.0]), (lt) => { lit(lt); leoB(); mom.neck.rotation.y = 1.0; mom.face({ eyes: "wide", mouth: "flat", brows: "up" }); const k = eio(seg(lt, 0.2, 0.5)); leo.arms[1].rotation.set(-1.62 * k, 0, 0.0); leo.face({ eyes: "sad", mouth: "smile", tears: 0.5 }); return [{ who: leo, text: "Chut…", at: 0.75, size: 58 }]; });
  S(c("garde") - 0.08, "bed", "night", 38, F(leo, { d: 4.6, d1: 4.1, yaw: 0.95, dy: 0.1, ly: 0.35 }), (lt) => { lit(lt); mom.neck.rotation.y = 0.9; mom.face({ eyes: "sad", mouth: "flat", tears: 0.6 }); leoB(); leo.neck.rotation.y = 0.6; leo.set(24300 - Math.floor(lt * 2.8)); talk(leo, lt, { eyes: "sad", mouth: "smile", tears: 0.6, brows: "sad" }); return [{ who: leo, text: "Garde tes jours, maman.", at: 0.03, size: 48 }]; });
  S(c("maintenant") - 0.08, "bed", "night", 38, F(leo, { d: 3.9, d1: 3.6, yaw: 1.1, dy: 0.05, ly: 0.35 }), (lt) => { lit(lt); mom.neck.rotation.y = 0.9; mom.face({ eyes: "sad", mouth: "smile", tears: 0.8 }); leoB(); leo.neck.rotation.y = 0.7; talk(leo, lt, { eyes: "open", mouth: "smile", tears: 0.3 }); return [{ who: leo, text: "C'est moi qui parle.", at: 0.5, size: 50 }]; });
  S(c("cette", 3) - 0.2, "bed", "night", 40, F(mom, { d: 4.4, d1: 3.9, yaw: 0.1, dy: 0.05, ly: 0.35 }), (lt) => { lit(lt); mom.neck.rotation.y = 0.35; mom.face({ eyes: "happy", mouth: "smile", tears: 1, blush: true }); });
  S(c("raconta") - 0.4, "bed", "night", 44, C("bed", [-2.4, BM + 4.2, 3.4], [-3.4, BM + 3.5, -5.0], [-1.8, BM + 5.2, 6.4], [-3.2, BM + 3.6, -4.6]), (lt) => { lit(lt); leoB(); mom.neck.rotation.y = 0.9; mom.face({ eyes: "closed", mouth: "smile", blush: true }); leo.arms[1].rotation.set(-1.0 + Math.sin(lt * 6) * 0.2, 0, 0.35); leo.set(24280 - Math.floor(lt * 3)); talk(leo, lt, { eyes: "happy", mouth: "smile" }); return [{ who: leo, text: "Il était une fois…", at: 0.25, size: 52 }]; });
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
  REF.bowlA.userData.set(true); REF.bowlB.userData.set(true); REF.bowlA.visible = REF.bowlB.visible = REF.chairLily.visible = true; REF.bowlA.position.set(0, REF.tableTop + 0.01, -1.3); REF.myst.userData.hinge.rotation.y = 0; for (const o of PROPS) o.visible = false; rain.visible = false; for (const k in REF.houses) REF.houses[k].visible = true; for (const d of REF.wardD) d.rotation.y = 0; REF.fridge.userData.door.rotation.y = 0; REF.blanket.visible = true;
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
  if (sh.set === "street" || sh.set === "city") { const z = sh.set === "city" ? cm.look.z : 0; key.target.position.set(cm.look.x, 0, z); key.position.set(cm.look.x + baseKey[0], baseKey[1], z + baseKey[2]).sub(key.target.position).multiplyScalar(sh.set === "city" ? 2 : 1).add(key.target.position); }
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
  caption(t);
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
