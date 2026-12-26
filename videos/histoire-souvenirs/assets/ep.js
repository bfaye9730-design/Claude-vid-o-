// ÉPISODE « souvenirs » (FR). Moteur : kit Roblox Stories.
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
const KEEP_CASE = new Set(["zoé"]);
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
const TH = { board: (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "120px 'Patrick Hand'"; g.fillText("Mes vacances", 130, 170); }, bedWall: "#f2b8c6", bedCol: "#e0637f", shopWall: "#5b4a8a", shopLow: "#3f3266", jars: true };
let zoe, papa, march, cli, mr, kid1, kid2, bb, zz;
function buildChars() {
  const txt = (s, col, sz = 90) => (g, w) => { g.fillStyle = col; g.font = `900 ${sz}px Montserrat, sans-serif`; g.textAlign = "center"; g.fillText(s, w / 2, 172); };
  const zo = { skin: "#f6d3b0", hair: "long", hairColor: "#c4622d", shoes: "#ffffff", lashes: true };
  zoe = makeChar({ ...zo, shirtColor: "#3fae8f", pants: "#4a5f9a", shirt: txt("Z", "#ffe04a", 120) });
  papa = makeChar({ skin: "#f1c9a2", hair: "short", hairColor: "#a5532a", shirtColor: "#5a7fc0", pants: "#4a4038", shoes: "#5a3a2a" });
  march = makeChar({ skin: "#e8dcd0", hair: "slick", hairColor: "#22202c", shirtColor: "#3a1f4d", pants: "#22202c", shoes: "#111", glasses: true, shirt: (g, w) => { g.fillStyle = "#ffcf3a"; g.beginPath(); g.moveTo(80, 40); g.lineTo(128, 66); g.lineTo(176, 40); g.lineTo(176, 92); g.lineTo(128, 66); g.lineTo(80, 92); g.fill(); for (const y of [130, 170, 210]) { g.beginPath(); g.arc(128, y, 9, 0, 7); g.fill(); } } });
  cli = makeChar({ skin: "#c98f63", hair: "curly", hairColor: "#2a1a14", shirtColor: "#ff9f45", pants: "#3a4a6a", shoes: "#fff" });
  mr = makeChar({ skin: "#f4d8bd", hair: "slick", hairColor: "#8a8a92", shirtColor: "#b8443a", pants: "#333a55", shoes: "#222" });
  kid1 = makeChar({ skin: "#8a5a3c", hair: "pigtails", hairColor: "#1c1310", shirtColor: "#ff7fa8", pants: "#5b4a8a", shoes: "#fff", bow: "#ffd23f", lashes: true });
  kid2 = makeChar({ skin: "#f6dcc4", hair: "spiky", hairColor: "#e0b04a", shirtColor: "#57b84a", pants: "#3a4a6a", shoes: "#e5383b" });
  bb = makeChar({ ...zo, shirtColor: "#dff2ff", pants: "#dff2ff", shoes: "#dff2ff" });
  CH = [zoe, papa, march, cli, mr, kid1, kid2, bb];
}
function buildProps() {
  { const h = new THREE.Group(); h.position.y = 1.28; march.head.add(h); const k = sm("#1c1826", { roughness: 0.6 }); at3(cyl(1.15, 1.15, 0.12, k, 36), 0, 0, 0, h); at3(cyl(0.78, 0.72, 1.25, k, 36), 0, 0.66, 0, h); at3(cyl(0.755, 0.745, 0.24, sm("#ffcf3a"), 36), 0, 0.2, 0, h); }
  REF.mem = {}; for (const k in pic) REF.mem[k] = mkMem(k);
  REF.jar = prop(mkJar(0, ["#fff"], 1.25)); REF.jarF = [0, 1, 2, 3].map((i) => { const j = mkJar(9, ["#ffd23f", "#ff6f91", "#4cc9f0", "#7bd88f", "#c77dff"], 1.25); j.userData.balls.forEach((b, n) => (b.visible = n < i * 3)); return prop(j); });
  { const g = REF.pain = prop(new THREE.Group()), m = sm("#d9953f", { roughness: 0.7 }), l = sm("#f2c98a"); const b = rbm(2.6, 0.85, 0.95, m, 0.4); at3(b, 0, 0.45, 0, g); for (let i = 0; i < 4; i++) { const c = at3(rbm(0.14, 0.12, 0.8, l, 0.05), -0.8 + i * 0.53, 0.86, 0, g); c.rotation.y = 0.5; } }
  { const g = REF.bill = prop(new THREE.Group()); const t = cvTex(420, 210, (c) => { c.fillStyle = "#8fd6a0"; c.fillRect(0, 0, 420, 210); c.strokeStyle = "#2f8a4f"; c.lineWidth = 14; c.strokeRect(14, 14, 392, 182); c.fillStyle = "#2f8a4f"; c.font = "900 120px Montserrat"; c.textAlign = "center"; c.fillText("50 €", 210, 148); }); const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.04), [0, 0, 0, 0, 1, 1].map((k) => sm(k ? "#fff" : "#8fd6a0", k ? { map: t } : {}))); m.castShadow = true; g.add(m); }
  { const g = REF.velo = prop(new THREE.Group()), r = sm("#e5383b", { roughness: 0.3, metalness: 0.3 }), k = sm("#1d1d22"), m = sm("#c9ccd1", { metalness: 0.7 }); const tube = (a, b, w, mt) => { const A = V(...a), B = V(...b), c = cyl(w, w, A.distanceTo(B), mt, 12); c.position.copy(A).lerp(B, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); g.add(c); }; for (const x of [-1.6, 1.6]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.13, 14, 44), k); t.castShadow = true; at3(t, x, 1.18, 0, g); for (let i = 0; i < 4; i++) { const a = i * 0.785; tube([x + Math.cos(a), 1.18 + Math.sin(a), 0], [x - Math.cos(a), 1.18 - Math.sin(a), 0], 0.018, m); } } tube([-1.6, 1.18, 0], [-0.7, 2.6, 0], 0.09, r); tube([-0.7, 2.6, 0], [1.1, 2.7, 0], 0.1, r); tube([-0.15, 1.15, 0], [-0.8, 2.95, 0], 0.09, r); tube([-0.15, 1.15, 0], [1.1, 2.6, 0], 0.1, r); tube([-1.6, 1.18, 0], [-0.15, 1.15, 0], 0.08, r); tube([1.6, 1.18, 0], [1.0, 3.25, 0], 0.09, r); at3(rbm(0.95, 0.2, 0.4, k, 0.1), -0.85, 3.05, 0, g); tube([1.0, 3.25, -0.65], [1.0, 3.25, 0.65], 0.07, m); for (const z of [-0.6, 0.6]) tube([1.0, 3.25, z], [0.7, 3.25, z], 0.09, k); }
  { const g = REF.chat = prop(new THREE.Group()), st = sm("#d8d3c8", { roughness: 0.85 }), rf = sm("#3f5fb0", { roughness: 0.6 }), dk = sm("#3a3340"); const cren = (x0, x1, y, z, ax) => { for (let i = x0; i <= x1; i += 1.6) at3(rbm(0.9, 1, 0.9, st, 0.05), ax ? z : i, y, ax ? i : z, g); }; at3(rbm(18, 9, 8, st, 0.05), 0, 4.5, -2, g); cren(-8, 8, 9.4, 1.6); at3(rbm(8, 13, 7, st, 0.05), 0, 6.5, -3, g); cren(-3.2, 3.2, 13.4, 0.1); for (const [x, z, h, r] of [[-9.5, 2, 13, 2.2], [9.5, 2, 13, 2.2], [-4.2, 0.2, 17, 1.5], [4.2, 0.2, 17, 1.5]]) { at3(cyl(r, r * 1.05, h, st, 28), x, h / 2, z, g); const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.3, r * 2.4, 28), rf); c.castShadow = true; at3(c, x, h + r * 1.2, z, g); at3(rbm(0.7, 1.6, 0.3, dk, 0.1), x, h * 0.66, z + r * 1.0, g); const f = plane(g, 1.6, 0.9, MTL("★", 160, 90, "#e5383b", "#ffe04a", 70), x + 0.8, h + r * 2.4 + 0.9, z); f.material.side = THREE.DoubleSide; at3(cyl(0.05, 0.05, 1.8, dk), x, h + r * 2.4 + 0.5, z, g); } const dr = rbm(4, 5.4, 0.5, sm("#6b4326"), 0.1); at3(dr, 0, 2.7, 2.1, g); const ar = cyl(2, 2, 0.5, sm("#6b4326"), 36); ar.rotation.x = Math.PI / 2; at3(ar, 0, 5.4, 2.1, g); for (const x of [-6, 6]) at3(rbm(1.2, 2.4, 0.3, dk, 0.2), x, 5.4, 2.05, g); }
  { const g = REF.cake = prop(new THREE.Group()); at3(cyl(1.3, 1.3, 0.1, sm("#eef3ff"), 40), 0, 0.05, 0, g); at3(cyl(1.0, 1.0, 0.75, sm("#fff3dc"), 40), 0, 0.46, 0, g); at3(cyl(1.03, 1.03, 0.25, sm("#ff8fb1"), 40), 0, 0.86, 0, g); for (let i = 0; i < 7; i++) { at3(cyl(0.05, 0.05, 0.45, sm("#5b8def")), Math.cos(i * 0.9) * 0.65, 1.2, Math.sin(i * 0.9) * 0.65, g); const f = sph(0.09, new THREE.MeshBasicMaterial({ color: "#ffb52e", toneMapped: false })); f.scale.y = 1.7; at3(f, Math.cos(i * 0.9) * 0.65, 1.53, Math.sin(i * 0.9) * 0.65, g); } }
  { const g = REF.sel = prop(new THREE.Group()); at3(cyl(0.42, 0.5, 1.3, sm("#f5f8fb", { roughness: 0.2 })), 0, 0, 0, g); at3(cyl(0.44, 0.44, 0.3, sm("#c9ccd1", { metalness: 0.8 })), 0, 0.76, 0, g); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.6, 28, 1, true, -1, 2), sm("#fff", { map: MTL("SEL", 300, 170, "#3f7fe0", "#fff", 120) })); at3(p, 0, -0.1, 0.0, g); g.userData.g = new THREE.Group(); }
  REF.grain = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), sm("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.4 }), 90); REF.grain.frustumCulled = false; prop(REF.grain);
  { const g = REF.eau = prop(new THREE.Group()); at3(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 1.0, 28, 1, true), new THREE.MeshStandardMaterial({ color: "#e6f6ff", transparent: true, opacity: 0.35, side: THREE.DoubleSide, roughness: 0.05, depthWrite: false })), 0, 0.5, 0, g); at3(cyl(0.32, 0.29, 0.65, sm("#8fd0f5", { roughness: 0.05, transparent: true, opacity: 0.8 })), 0, 0.35, 0, g); }
  const fac = (c, W_, H_, part) => { c.fillStyle = "#3a1f4d"; c.fillRect(0, 0, W_, 190); c.fillStyle = "#ffcf3a"; c.textAlign = "center"; c.font = "900 92px Montserrat"; c.fillText("FACTURE", W_ / 2, 130); c.textAlign = "left"; hand_(c, "Opération de Zoé,", 80, 330, 142); hand_(c, "3 ans.", 80, 470, 142); c.fillStyle = "#c9b98a"; c.fillRect(80, 530, W_ - 160, 7); c.fillStyle = "#6b4a2f"; c.font = "900 84px Montserrat"; c.fillText("LE PRIX :", 80, 650); ["son enfance", "son mariage", "tous ses étés", "tous ses Noëls"].forEach((t, i) => { c.fillStyle = "#c22b36"; c.font = "90px sans-serif"; c.fillText("✔", 80, 790 + i * 128); hand_(c, t, 190, 790 + i * 128, 122); }); c.fillStyle = "#c9b98a"; c.fillRect(80, 1235, W_ - 160, 7); hand_(c, "Il manque encore un peu.", 80, 1370, 114, "#5a2f7a"); hand_(c, "« Alors, prenez tout. »", 80, 1540, 126, "#c22b36"); };
  REF.fact = mkPaper(3.0, 3.95, (c, W_, H_) => fac(c, W_, H_), "#fff4d8");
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
  const K = 0.74, CY = REF.count, M = REF.mem;
  const jar = (x, z, n = 1) => { const j = REF.jarF[n]; show(j, "shop", x, CY, z); return j; };
  const bout = (lt, who, x = 0) => { put(march, "shop", -1.9, 0.0, -5.6, 0.25); idle(march, lt); put(who, "shop", 2.6 + x, 0, -5.6 + 0, -0.25); idle(who, lt); };
  // marchand derrière le comptoir, client à côté : on les voit tous les deux de face
  S(0, "shop", "night", 56, C("shop", [0.4, 6.4, 7.2], [0.35, 5.3, -5], [0.38, 6.2, 6.2], [0.35, 5.3, -5]), (lt) => { bout(lt, cli); show(REF.bill, "shop", 1.45, 4.9, -4.0, 0.1); REF.bill.position.x += -0.3 * eio(seg(lt, 0, 0.4)); cli.arms[0].rotation.set(-1.45, 0, 0.1); march.neck.rotation.y = 0.25 + Math.sin(lt * 9) * 0.35; march.arms[1].rotation.set(-1.9, 0, 0.2 + Math.sin(lt * 9) * 0.1); march.face({ eyes: "open", mouth: "smirk", brows: "up" }); cli.face({ eyes: "wide", mouth: "o", brows: "up" }); jar(0.1, -2.6, 1); return [{ who: march, dy: -110, text: "Non, non.", at: 0.35, size: 54 }]; });
  S(c("on", 2) - 0.08, "shop", "night", 46, C("shop", [1.5, 6.3, 4.2], [1.3, 5.4, -5], [1.3, 6.0, 3.4], [1.2, 5.3, -5]), (lt) => { bout(lt, cli); march.arms[1].rotation.set(-1.0, 0, 0); march.face({ eyes: "happy", mouth: "smirk" }); cli.face({ eyes: "closed", mouth: "flat", brows: "sad" }); jar(0.4, -2.6, 1); fly(M.zoe && M.plage, cli, "shop", [0.4, CY + 1.6, -2.6], (lt - 0.05) / 1.0, 1.1); }); snd("life", c("souvenirs") - 0.3); snd("drop", c("souvenirs") + 0.5);
  S(c("un") - 0.08, "shop", "night", 54, C("shop", [1.1, 6.6, 5.0], [1.0, 5.2, -3.8], [1.0, 6.5, 4.2], [1.0, 5.2, -3.8]), (lt) => { bout(lt, cli); show(REF.pain, "shop", 1.8, CY, -2.5, -0.1, 0.85); jar(-0.7, -2.7, 1); march.arms[1].rotation.set(-1.0, 0, 0); march.face({ eyes: "happy", mouth: "smirk" }); cli.face({ eyes: "wide", mouth: "smile" }); fly(M.lundi, cli, "shop", [-0.7, CY + 1.6, -2.7], (lt - 0.5) / 1.0, 1.1); return [{ who: cli, text: "Un pain !", at: 0.05, size: 52 }]; }); snd("drop", c("lundi") + 0.35);
  S(c("un", 3) - 0.08, "shop", "day", 48, C("shop", [0.6, 5.8, 9.4], [0.4, 4.4, -0.6], [0.5, 5.6, 8.4], [0.4, 4.4, -0.6]), (lt) => { show(REF.velo, "shop", 0.2, 0, 2.2, 0.12); put(kid2, "shop", 0.0, 0, 0.4, 0, 0.86); idle(kid2, lt); hug(kid2, 0.5); kid2.arms[0].rotation.set(-2.7, 0, -0.2); kid2.arms[1].rotation.set(-2.7, 0, 0.2); kid2.face({ eyes: "sparkle", mouth: "laugh" }); show(REF.jarF[2], "shop", 2.9, 0.0, 1.4, 0, 1.5); fly(M.plage, kid2, "shop", [2.9, 2.9, 1.4], (lt - 0.6) / 0.95, 1.15); }); snd("drop", c("vacances") + 0.45);
  const cha = () => { show(REF.chat, "street", 120, 0, -16); };
  S(c("et") - 0.08, "street", "day", 48, C("street", [120.5, 7.0, 25], [120, 9.0, -8], [120.3, 6.4, 22.5], [120, 8.6, -8]), (lt) => { cha(); put(mr, "street", 120, 0.3, 2.0, 0); idle(mr, lt); mr.arms[0].rotation.set(-2.6, 0, -0.35); mr.arms[1].rotation.set(-2.6, 0, 0.35); mr.face({ eyes: "happy", mouth: "laugh" }); fly(M.maison, mr, "street", [124.5, 10, 6], (lt - 0.9) / 1.2, 1.4); return [{ who: mr, text: "Mon château !", at: 0.1, size: 54 }]; });
  S(c("il") - 0.08, "street", "day", 44, F(mr, { d: 6.4, d1: 5.8, yaw: 0.0, dy: 0.1, ly: 0.55 }), (lt) => { cha(); put(mr, "street", 120, 0.3, 2.0, 0); idle(mr, lt); mr.neck.rotation.y = Math.sin(lt * 5) * 0.6; mr.arms[0].rotation.set(-0.7, 0, -0.8); mr.arms[1].rotation.set(-0.7, 0, 0.8); mr.face({ eyes: "wide", mouth: "o", brows: "sad" }); return [{ who: mr, text: "C'est où, chez moi ?", at: 0.15, size: 50 }]; });
  // 2 — Zoé et son papa
  S(c("zoe") - 0.1, "street", "day", 44, C("street", [-39.6, 5.6, 14.0], [-39.4, 4.6, 0], [-39.5, 5.4, 12.6], [-39.4, 4.6, 0]), (lt) => { put(zoe, "street", -41.0, 0.3, 1.8, 0.2, K); put(papa, "street", -38.2, 0.3, 1.2, -0.15); idle(zoe, lt); idle(papa, lt); zoe.face({ eyes: "happy", mouth: "smile" }); papa.face({ eyes: "open", mouth: "smile" }); });
  S(c("et", 2) - 0.08, "street", "day", 40, F(papa, { d: 5.4, d1: 4.8, yaw: 0.1, dy: 0.1, ly: 0.4 }), (lt) => { put(papa, "street", -38.2, 0.3, 1.2, 0); idle(papa, lt); papa.neck.rotation.z = 0.16; papa.arms[1].rotation.set(-2.75, 0, -0.35); papa.face({ eyes: "wide", mouth: "flat", brows: "up", look: [0.5, -0.8] }); return [{ who: papa, text: "Euh…", at: 0.3, size: 62 }]; });
  S(c("il", 3) - 0.08, "street", "day", 44, C("street", [40.6, 5.2, 12.2], [40.2, 4.3, 1.6], [40.4, 5.0, 11.2], [40.2, 4.3, 1.6]), (lt) => { put(zoe, "street", 38.8, 0.3, 2.0, 0.5, K); put(papa, "street", 41.6, 0.3, 1.4, -0.4); idle(zoe, lt); idle(papa, lt); zoe.arms[0].rotation.set(-1.3, 0, 0.1); zoe.arms[1].rotation.set(-1.3, 0, -0.1); zoe.face({ eyes: "sad", mouth: "flat", brows: "sad" }); papa.arms[0].rotation.set(-0.7, 0, -0.7); papa.arms[1].rotation.set(-0.7, 0, 0.7); papa.face({ eyes: "wide", mouth: "o", brows: "up" }); return [{ who: zoe, text: "Mon goûter ?", at: 0.1, size: 48 }]; });
  S(c("il", 4) - 0.08, "house", "night", 42, C("house", [0.7, 7.0, 5.0], [0, 4.7, -2.6], [0.5, 6.7, 4.2], [0, 4.7, -2.6]), (lt) => { REF.chairLily.visible = REF.bowlA.visible = REF.bowlB.visible = false; show(REF.cake, "house", 0, T + 0.02, -0.7); sitOn(zoe, REF.chairMom, 0, 0.82, 0.1); idle(zoe, lt); zoe.face({ eyes: "sad", mouth: "frown", brows: "sad", tears: 0.5 * seg(lt, 0.4, 0.8) }); });
  S(c("il", 5) - 0.08, "house", "morning", 42, C("house", [-1.4, 7.2, 5.2], [0.7, 4.8, -2.2], [-1.1, 6.9, 4.4], [0.7, 4.8, -2.2]), (lt) => { REF.chairLily.visible = REF.bowlB.visible = false; sitOn(zoe, REF.chairMom, 0, 0.82, 0.1); idle(zoe, lt); zoe.neck.rotation.y = 0.25; zoe.face({ eyes: "wide", mouth: "wobble", brows: "up", look: [0.4, 0.7] }); put(papa, "house", 2.9, 0, -3.3, -0.65); papa.arms[0].rotation.set(-1.75, 0, 0.45); papa.face({ eyes: "happy", mouth: "smile" }); const sh = Math.sin(lt * 20) * 0.12; show(REF.sel, "house", 0.95, T + 2.75 + sh, -1.35); REF.sel.rotation.set(0, 0, 2.3); REF.grain.visible = true; REF.grain.position.set(X.house, 0, 0); const mx = new THREE.Matrix4(); for (let i = 0; i < 90; i++) { const p = (lt * 2.4 + i / 90) % 1; mx.makeTranslation(0.25 + (Math.abs(Math.sin(i * 91.7) * 437.5) % 1 - 0.5) * 0.55, T + 2.1 - p * 1.5, -1.35 + (Math.abs(Math.sin(i * 37.3) * 951.1) % 1 - 0.5) * 0.55); REF.grain.setMatrixAt(i, mx); } REF.grain.instanceMatrix.needsUpdate = true; });
  const moq = (lt) => { put(zoe, "street", 40.2, 0.3, 1.4, 0, K); put(kid1, "street", 37.4, 0.3, 2.2, 0.85, K); put(kid2, "street", 43.0, 0.3, 2.2, -0.85, K); for (const x of [zoe, kid1, kid2]) idle(x, lt); };
  S(c("les", 2) - 0.08, "street", "day", 44, C("street", [40.2, 4.6, 12.4], [40.2, 4.0, 1.4], [40.2, 4.4, 11.4], [40.2, 4.0, 1.4]), (lt) => { moq(lt); for (const k of [kid1, kid2]) { k.face({ eyes: "happy", mouth: "laugh" }); k.hips.position.y += Math.abs(Math.sin(lt * 12)) * 0.15; } kid1.arms[1].rotation.set(-1.4, 0, 0.1); kid2.arms[0].rotation.set(-1.4, 0, -0.1); zoe.face({ eyes: "sad", mouth: "frown", brows: "sad", look: [0, 0.7] }); return [{ who: kid1, text: "Ha ha ha !", at: 0.1, size: 48 }]; });
  S(c("ton") - 0.08, "street", "day", 40, F(kid2, { d: 5.0, d1: 4.6, yaw: 0.3, dy: 0.1, ly: 0.4 }), (lt) => { moq(lt); zoe.root.visible = false; talk(kid2, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }, "laugh"); return [{ who: kid2, text: "Ton père a tout vendu !", at: 0.03, size: 48 }]; });
  S(c("il", 6) - 0.08, "street", "day", 40, F(kid1, { d: 5.0, d1: 4.6, yaw: -0.3, dy: 0.1, ly: 0.4 }), (lt) => { moq(lt); zoe.root.visible = false; talk(kid1, lt, { eyes: "open", mouth: "smirk", brows: "up" }, "laugh"); kid1.arms[0].rotation.set(-0.7, 0, -0.7); kid1.arms[1].rotation.set(-0.7, 0, 0.7); return [{ who: kid1, text: "Il doit être très riche !", at: 0.03, size: 48 }]; });
  S(c("mais") - 0.08, "street", "day", 50, C("street", [-36.6, 7.0, 16.0], [-37.4, 5.4, -6], [-36.8, 6.6, 14.4], [-37.4, 5.2, -6]), (lt) => { put(zoe, "street", -36.4, 0.3, 2.0, Math.PI, 0.8); idle(zoe, lt); zoe.neck.rotation.y = Math.sin(lt * 4) * 0.4; zoe.arms[0].rotation.set(-0.5, 0, -0.5); zoe.arms[1].rotation.set(-0.5, 0, 0.5); });
  const att = (lt) => { put(zoe, "street", 38, 0.3, 1.4, 0, 0.8); idle(zoe, lt); };
  S(c("un", 6) - 0.08, "street", "dusk", 48, C("street", [38.6, 5.6, 17.0], [38, 5.2, 0], [38.4, 5.4, 15.4], [38, 5.0, 0]), (lt) => { att(lt); zoe.neck.rotation.y = Math.sin(lt * 3) * 0.5; zoe.face({ eyes: "open", mouth: "flat" }); });
  S(c("une") - 0.06, "street", "dusk", 40, F(zoe, { d: 5.4, d1: 5.0, yaw: 0.2, dy: 0.1, ly: 0.35 }), (lt) => { att(lt); zoe.face({ eyes: "sad", mouth: "flat", look: [0.8, 0] }); });
  S(c("deux") - 0.06, "street", "night", 40, F(zoe, { d: 4.8, d1: 4.5, yaw: -0.2, dy: 0.1, ly: 0.35 }), (lt) => { att(lt); zoe.face({ eyes: "sad", mouth: "frown", brows: "sad", look: [-0.8, 0.3] }); hug(zoe, 0.7); });
  S(c("sous") - 0.06, "street", "night", 44, C("street", [38.4, 4.6, 10.6], [38, 3.6, 1.4], [38.3, 4.4, 9.8], [38, 3.6, 1.4]), (lt) => { att(lt); doRain("street", 38, 2, lt); hug(zoe, 0.8); cry(zoe, lt); }); snd("rain", c("sous") - 0.1);
  // la porte
  const por = (lt, k) => { REF.myst.userData.hinge.rotation.y = -1.6 * k; REF.doorLamp.intensity = 13 * k; };
  S(c("quand") - 0.06, "street", "night", 46, C("street", [-37.4, 5.6, 8.4], [-38.8, 3.6, -5], [-37.8, 5.3, 6.6], [-38.9, 3.5, -5.4]), (lt) => { por(lt, eio(seg(lt, 0.75, 0.5))); doRain("street", -38.5, 3, lt); put(zoe, "street", -39.2, 0.1, lerp(1.2, -3.4, eio(seg(lt, 0, 0.8))), Math.PI, 0.56); if (lt < 0.8) walk(zoe, lt, 1.6); if (lt > 0.75) { put(papa, "street", -39.4, 0.4, -6.75, 0, 0.72); papa.arms[0].rotation.z = 0.1; papa.arms[1].rotation.z = -0.1; papa.face({ eyes: "open", mouth: "smile", look: [0, 0.6] }); } }); snd("thud", c("ouvrit") + 0.05);
  const face_ = (lt) => { por(lt, 1); put(zoe, "street", -39.3, 0.1, -3.4, Math.PI, 0.56); put(papa, "street", -39.4, 0.4, -6.75, 0, 0.72); papa.arms[0].rotation.z = 0.1; papa.arms[1].rotation.z = -0.1; };
  S(c("bonjour") - 0.08, "street", "night", 36, C("street", [-38.7, 4.6, -0.2], [-39.4, 3.75, -6.6], [-38.8, 4.4, -1.0], [-39.4, 3.75, -6.6]), (lt) => { face_(lt); zoe.root.visible = false; talk(papa, lt, { eyes: "open", mouth: "smile", brows: "up", look: [0, 0.6] }); return [{ who: papa, text: lt < 0.62 ? "Bonjour." : "Tu cherches quelqu'un ?", at: lt < 0.62 ? 0.03 : 0.62, size: 50 }]; });
  S(c("cria") - 0.35, "street", "night", 40, C("street", [-39.0, 3.5, -6.2], [-39.3, 3.1, 0.4], [-39.1, 3.4, -5.6], [-39.3, 3.05, 0.4]), (lt) => { por(lt, 1); REF.glow.visible = false; doRain("street", -39.3, 4, lt); put(zoe, "street", -39.3, 0.3, 0.6, Math.PI, 0.56); REF.myst.userData.hinge.rotation.y = -2.4; zoe.arms[0].rotation.set(-0.5, 0, -0.5); zoe.arms[1].rotation.set(-0.5, 0, 0.5); talk(zoe, lt, { eyes: "squint", mouth: "open", brows: "angry", tears: 1 }, "open"); return [{ who: zoe, text: "Tu m'as oubliée !", at: c("m'as") - c("cria") + 0.25, size: 54 }]; });
  S(c("claqua") - 0.3, "bed", "night", 44, C("bed", [4.0, 5.2, -4.2], [5, 4.6, 7.4], [4.2, 5.0, -2.8], [5, 4.4, 7.4]), (lt) => { put(zoe, "bed", 5, 0, 6.6, Math.PI, 0.8); const j = lt > 0.2 && lt < 0.45 ? Math.sin(lt * 90) * 0.06 : 0; zoe.root.position.x += j; cry(zoe, lt, { eyes: lt < 0.8 ? "squint" : "closed", brows: lt < 0.8 ? "angry" : "sad" }); return lt > 0.18 && lt < 1.0 ? [{ red: true, pos: V(1205, 6.9, 7), text: "BAM !", at: 0.18, size: 80 }] : []; }); snd("thud", c("claqua") - 0.08); snd("thud", c("claqua") - 0.06);
  // 3 — la facture
  S(c("cette", 2) - 0.08, "house", "night", 46, F(zoe, { d: 4.6, d1: 4.2, yaw: 0.0, dy: 0.1, ly: 0.2 }), (lt) => { put(zoe, "house", -9.6 + lt * 1.9, 0, 6.6, Math.PI / 2, 0.8); walk(zoe, lt, 0.7); zoe.face({ eyes: "sad", mouth: "flat" }); });
  S(c("boire") - 0.15, "house", "night", 40, F(zoe, { d: 4.4, d1: 4.1, yaw: 0.05, dy: 0.1, ly: 0.3 }), (lt) => { REF.chairMom.visible = true; put(zoe, "house", -8.4, 0, 4.4, 0.15, 0.8); idle(zoe, lt); zoe.arms[1].rotation.set(-1.2, 0, -0.4); show(REF.eau, "house", -8.4 + 0.72, 2.45, 4.4 + 1.62, 0, 0.8); zoe.face({ eyes: "open", mouth: "o", look: [0.4, 0.6] }); });
  const tb = (n) => { REF.bowlA.visible = REF.bowlB.visible = false; show(REF.fact, "house", 0, T + 0.05, 0.4, 0.04); };
  S(c("sur") - 0.08, "house", "night", 44, C("house", [1.6, T + 7.2, 6.2], [0.1, T + 0.6, -0.2], [1.0, T + 6.6, 4.2], [0.05, T + 0.2, 0.2]), (lt) => { tb(); REF.chairLily.visible = false; put(zoe, "house", -2.9, 0, -3.4, 0.6, 0.8); zoe.face({ eyes: "open", mouth: "flat", look: [0.5, 0.8] }); zoe.neck.rotation.x = 0.3; });
  S(c("operation") - 0.15, "house", "night", 56, C("house", [-0.12, T + 5.9, 0.1], [-0.12, T, -0.1], [-0.12, T + 5.4, -0.1], [-0.12, T, -0.3]), () => tb());
  S(c("zoe", 4) - 0.12, "hosp", "day", 50, C("hosp", [-0.1, 8.6, 4.4], [-0.5, 5.4, -4.2], [-0.1, 8.4, 3.8], [-0.5, 5.4, -4.2]), (lt) => { lie(bb, "hosp", -2.5, HT + 0.42, -2.2, 0.62); bb.face({ eyes: "closed", mouth: "flat" }); REF.beat(lt); put(papa, "hosp", 1.3, 0, -4.3, -0.9); idle(papa, lt); hug(papa, 0.7); papa.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.9, look: [-0.5, 0.5] }); });
  S(c("dessous") - 0.3, "house", "night", 56, C("house", [-0.12, T + 5.6, 0.6], [-0.12, T, 0.4], [-0.12, T + 5.3, 0.9], [-0.12, T, 0.7]), () => tb());
  const pay = (lt, mem, n, e) => { put(papa, "shop", 2.4, 0, -5.6, -0.2); put(march, "shop", -1.9, 0, -5.6, 0.25); idle(papa, lt); idle(march, lt); march.arms[1].rotation.set(-1.0, 0, 0); march.face({ eyes: "open", mouth: "smirk" }); papa.face(e || { eyes: "closed", mouth: "flat", brows: "sad", tears: 0.5 }); jar(0.3, -2.6, n); if (mem) fly(M[mem], papa, "shop", [0.3, CY + 1.6, -2.6], (lt - 0.02) / 0.85, 1.3); };
  const cS = (y = 0) => C("shop", [1.3, 6.2 - y, 3.6 - y], [1.1, 5.4, -5], [1.2, 6.1 - y, 3.1 - y], [1.1, 5.4, -5]);
  S(c("enfance") - 0.4, "shop", "night", 46, cS(), (lt) => pay(lt, "enfance", 0)); snd("drop", c("enfance") + 0.3);
  S(c("mariage") - 0.35, "shop", "night", 44, C("shop", [1.0, 6.3, 3.8], [1.0, 5.5, -5], [0.9, 6.2, 3.3], [1.0, 5.5, -5]), (lt) => pay(lt, "mariage", 1)); snd("drop", c("mariage") + 0.3);
  S(c("tous") - 0.06, "shop", "night", 38, C("shop", [0.6, 6.8, 4.0], [0.7, 5.6, -2.6], [0.55, 6.7, 3.4], [0.7, 5.6, -2.6]), (lt) => pay(lt, "plage", 2)); snd("drop", c("etes") + 0.35);
  S(c("tous", 2) - 0.06, "shop", "night", 46, cS(0.5), (lt) => pay(lt, "noel", 3, { eyes: "open", mouth: "flat", brows: "sad", tears: 0.8 })); snd("drop", c("noels") + 0.35);
  S(c("en", 2) - 0.1, "house", "night", 56, C("house", [-0.12, T + 5.4, 1.3], [-0.12, T, 1.1], [-0.12, T + 5.1, 1.5], [-0.12, T, 1.35]), () => tb());
  S(c("manque") - 0.25, "shop", "night", 40, F(march, { d: 5.6, d1: 5.0, yaw: 0.1, dy: 0.05, ly: 0.75 }), (lt) => { pay(lt, null, 3); papa.root.visible = false; march.arms[1].rotation.set(-1.9, 0, 0.15 + Math.sin(lt * 7) * 0.15); talk(march, lt, { eyes: "open", mouth: "smirk", brows: "up" }); return [{ who: march, dy: -150, text: "Il manque un peu…", at: 0.05, size: 50 }]; });
  S(c("et", 6) - 0.06, "shop", "night", 40, F(papa, { d: 5.0, d1: 4.4, yaw: 0.1, dy: 0.05, ly: 0.4 }), (lt) => { pay(lt, null, 3); march.root.visible = false; papa.neck.rotation.x = 0.3 * (1 - eio(seg(lt, 0.5, 0.5))); papa.face({ eyes: lt < 0.6 ? "closed" : "open", mouth: "flat", brows: lt < 0.6 ? "sad" : "angry", tears: 0.7 }); });
  S(c("alors") - 0.08, "shop", "night", 46, C("shop", [1.4, 6.6, 3.6], [1.3, 5.7, -5], [1.3, 6.5, 3.0], [1.2, 5.7, -5]), (lt) => { pay(lt, null, 3, { eyes: "closed", mouth: "smile", brows: "sad", tears: 1 }); ["enfance", "mariage", "maison", "noel", "lundi", "zoe"].forEach((k, i) => { fly(M[k], papa, "shop", [0.3, CY + 1.6, -2.6], (lt - 0.3 - i * 0.14) / 0.75, 1.0); if (lt - 0.3 - i * 0.14 > 0.75) M[k].visible = false; }); return [{ who: papa, text: "Prenez tout.", at: 0.35, size: 58 }]; }); for (let i = 0; i < 5; i++) snd("drop", c("prenez") + 0.2 + i * 0.14);
  // 4 — recommencer
  const tab = (lt) => { REF.bowlA.visible = REF.bowlB.visible = false; sitOn(papa, REF.chairMom, 0, 1, 0.1); sitOn(zoe, REF.chairLily, Math.PI, 0.84, 0.2); papa.arms[0].rotation.x = papa.arms[1].rotation.x = -0.6; zoe.arms[0].rotation.x = zoe.arms[1].rotation.x = -0.6; };
  S(c("lendemain") - 0.2, "house", "morning", 50, C("house", [4.0, 7.2, 10.2], [0.2, 4.6, -1.0], [3.6, 7.0, 9.6], [0.2, 4.6, -1.0]), (lt) => { tab(lt); idle(papa, lt); idle(zoe, lt); papa.face({ eyes: "open", mouth: "flat" }); zoe.face({ eyes: "open", mouth: "smile" }); });
  S(c("tendit") - 0.4, "house", "morning", 40, F(zoe, { d: 4.6, d1: 4.2, yaw: 0.12, dy: 0.15, ly: 0.35 }), (lt) => { tab(lt); papa.root.visible = false; REF.chairMom.visible = false; idle(zoe, lt); zoe.arms[1].rotation.set(-1.55 * eio(seg(lt, 0.05, 0.4)), 0, -0.05); zoe.face({ eyes: "open", mouth: "smile", tears: 0.4 }); });
  S(c("bonjour", 2) - 0.08, "house", "morning", 40, F(zoe, { d: 4.4, d1: 3.9, yaw: -0.1, dy: 0.1, ly: 0.35 }), (lt) => { tab(lt); papa.root.visible = false; REF.chairMom.visible = false; zoe.arms[1].rotation.set(-1.55, 0, -0.05); talk(zoe, lt, { eyes: "happy", mouth: "smile", tears: 0.5 }); const k = c("moi") - c("bonjour", 2) + 0.02; return [{ who: zoe, text: lt < k ? "Bonjour." : "Moi, c'est Zoé.", at: lt < k ? 0.03 : k, size: 56 }]; });
  S(c("regarda") - 0.35, "house", "morning", 38, F(papa, { d: 5.0, d1: 4.2, yaw: 0.05, dy: 0.05, ly: 0.4 }), (lt) => { tab(lt); zoe.root.visible = false; REF.chairLily.visible = false; papa.face({ eyes: "open", mouth: "flat", brows: "up", look: [0, 0.3] }); });
  S(c("puis") - 0.08, "house", "morning", 36, F(papa, { d: 4.4, d1: 4.0, yaw: -0.1, dy: 0.05, ly: 0.4 }), (lt) => { tab(lt); zoe.root.visible = false; REF.chairLily.visible = false; papa.face(lt < 0.45 ? { eyes: "open", mouth: "flat" } : { eyes: "happy", mouth: "smile", blush: true }); });
  S(c("c'est", 2) - 0.08, "house", "morning", 40, F(papa, { d: 5.0, d1: 4.6, yaw: 0.15, dy: 0.05, ly: 0.4 }), (lt) => { tab(lt); zoe.root.visible = false; REF.chairLily.visible = false; talk(papa, lt, { eyes: "open", mouth: "smile", brows: "up" }); return [{ who: papa, text: "C'est bizarre.", at: 0.03, size: 54 }]; });
  S(c("je") - 0.08, "house", "morning", 38, F(zoe, { d: 4.4, d1: 4.0, yaw: 0.1, dy: 0.1, ly: 0.4 }), (lt) => { tab(lt); papa.root.visible = false; REF.chairMom.visible = false; zoe.face({ eyes: "sad", mouth: "flat", brows: "sad", tears: 0.7 }); });
  S(c("mais", 2) - 0.08, "house", "morning", 38, F(papa, { d: 4.6, d1: 3.9, yaw: 0.0, dy: 0.05, ly: 0.4 }), (lt) => { tab(lt); zoe.root.visible = false; REF.chairLily.visible = false; papa.arms[1].rotation.set(-0.95, 0, -0.85); talk(papa, lt, { eyes: "happy", mouth: "smile", tears: 0.5, blush: true }); });
  S(c("t'aimer") - 0.12, "house", "morning", 50, C("house", [4.6, 7.0, 9.6], [-0.2, 5.4, -1.6], [4.3, 6.9, 8.9], [-0.2, 5.4, -1.6]), (lt) => { tab(lt); papa.arms[0].rotation.set(-1.4, 0, 0); zoe.arms[1].rotation.set(-1.4, 0, 0); papa.face({ eyes: "happy", mouth: "smile", blush: true }); zoe.face({ eyes: "happy", mouth: "smile", tears: 0.8, blush: true }); const m = M.zoe, k = eout(seg(lt, 0.3, 0.6)); if (k > 0) { m.visible = true; m.position.copy(headC(papa)).add(V(0, 1.5 + 0.3 * k + Math.sin(lt * 3) * 0.06, 0)); m.scale.setScalar(1.15 * k); } }); snd("life", c("depuis") + 0.05);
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
