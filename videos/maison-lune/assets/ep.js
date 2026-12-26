// ÉPISODE « Tu prends ta maison, et tu la poses sur la Lune » (FR). Moteur : kit Roblox Stories.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { loadModels, model, seatOf, topAt, cvTex, planks } from "./world.js";
const { W, cue, DUR } = window.EP;
// ===== EPISODE SETTINGS (edit per episode) =====
// words that keep a capital letter in the captions (names, "I", "I'm" in English). lowercase, no punctuation.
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
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1600);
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
// ---------------- petits outils ----------------
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const mb = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; return o; };
const cylm = (a, b, h, m, x = 0, y = 0, z = 0, n = 28) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);
const sphm = (r, m, x = 0, y = 0, z = 0) => mesh(new THREE.SphereGeometry(r, 28, 18), m, x, y, z);
const R = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }; // pseudo-aléatoire fixe
const FONT = (g, w, s) => { g.font = `${w} ${s}px Montserrat, sans-serif`; };
const board = (t, bg, fg, size, w = 1024, h = 220) => cvTex(w, h, (g) => { g.fillStyle = fg; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = fg; FONT(g, 900, size); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, h / 2 + size * 0.05); });
function plane(par, w, h, tex, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sm("#fff", { map: tex, roughness: 0.8, ...o })); m.position.set(x, y, z); par.add(m); return m; }
// ---------------- personnages ----------------
let me, as, n1, n2, CH = [];
const moonShirt = (g, w) => { g.fillStyle = "#fff4c2"; g.beginPath(); g.arc(w / 2, 130, 46, 0, 7); g.fill(); g.fillStyle = "#f5921e"; g.beginPath(); g.arc(w / 2 + 24, 116, 40, 0, 7); g.fill(); };
const suitDraw = (col) => (g, w) => { g.fillStyle = "#c9d2de"; g.fillRect(70, 96, 116, 74); g.fillStyle = col; g.fillRect(82, 108, 40, 22); g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(150, 119, 11, 0, 7); g.fill(); g.fillStyle = "#6db1ff"; g.fillRect(82, 142, 92, 14); g.fillStyle = col; g.fillRect(0, 214, w, 14); };
function suit(o) {
  const c = makeChar({ skin: o.skin, hair: o.hair, hairColor: o.hc, shirtColor: "#f2f4f8", pants: "#e4e8ef", shoes: o.col, shirt: suitDraw(o.col), seed: 3 });
  const g = new THREE.Group(); g.position.y = 0.72; c.head.add(g);
  const gl = mesh(new THREE.SphereGeometry(1.36, 40, 28), new THREE.MeshStandardMaterial({ color: "#cfe9ff", transparent: true, opacity: 0.13, roughness: 0.05, metalness: 0.1, depthWrite: false }), 0, 0, 0, false); g.add(gl);
  const hl = mesh(new THREE.TorusGeometry(1.2, 0.045, 8, 20, 0.8), mb("#ffffff", { transparent: true, opacity: 0.75 }), 0, 0, 0.42, false); hl.rotation.z = 1.9; g.add(hl);
  const col = mesh(new THREE.TorusGeometry(0.98, 0.15, 12, 36), sm(o.col), 0, -0.84, 0); col.rotation.x = Math.PI / 2; g.add(col);
  const bp = rbm(1.7, 1.9, 0.7, sm("#dfe4ec"), 0.18); bp.position.set(0, 1.05, -0.86); c.hips.add(bp);
  for (const s of [-1, 1]) c.hips.add(cylm(0.24, 0.24, 1.5, sm(o.col), s * 0.45, 1.1, -1.3));
  for (const a of c.arms) a.children[1].material = sm(o.col); c.helmet = g; return c;
}
function buildChars() {
  me = makeChar({ skin: "#f1d9bf", hair: "spiky", hairColor: "#6b3420", shirtColor: "#f5921e", pants: "#26335c", shoes: "#ffffff", shirt: moonShirt, seed: 4 });
  as = suit({ skin: "#f1d9bf", hair: "spiky", hc: "#6b3420", col: "#f5921e" });
  n1 = suit({ skin: "#8a5a3c", hair: "curly", hc: "#1d1512", col: "#3aa0ff" });
  n2 = suit({ skin: "#f7d3b5", hair: "bun", hc: "#e0b050", col: "#ff4f8b" });
  { // chaussures en plomb
    const g = new THREE.Group(); me.extras.lead = g;
    for (const [i, s] of [[0, -1], [1, 1]]) { const b = new THREE.Group(); b.position.set(0, -1.72, 0.1); const m = sm("#5a6270", { metalness: 0.55, roughness: 0.35 }); b.add(rbm(0.97, 0.62, 1.4, m, 0.14)); const p = plane(b, 0.86, 0.4, cvTex(256, 110, (c, w, h) => { c.fillStyle = "#5a6270"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; FONT(c, 900, 76); c.textAlign = "center"; c.fillText("20 KG", w / 2, 84); }), 0, 0, 0.705); me.legs[i].add(b); (me.leadB ||= []).push(b); }
    Object.defineProperty(g, "visible", { get() { return me.leadB[0].visible; }, set(v) { if (me.leadB) for (const b of me.leadB) b.visible = v; } });
  }
  { const p = new THREE.Group(); p.position.set(0, -1.62, 0.55); p.add(rbm(0.6, 0.12, 1.1, sm("#16161c"), 0.05)); const sc = mesh(new THREE.PlaneGeometry(0.5, 0.95), mb("#7fd0ff"), 0, 0.07, 0, false); sc.rotation.x = -Math.PI / 2; p.add(sc); me.arms[1].add(p); me.extras.phone = p; }
  { const b = rbm(3.6, 4.6, 3.0, new THREE.MeshStandardMaterial({ color: "#a8e4ff", transparent: true, opacity: 0.42, roughness: 0.08, depthWrite: false }), 0.25); b.position.set(0, 2.6, 0); b.castShadow = false; as.root.add(b); as.extras.ice = b; }
  { const t = new THREE.Group(); t.position.set(0, -1.7, 0.3); t.rotation.x = Math.PI / 2; t.add(cylm(0.2, 0.2, 1.0, sm("#2f3438"), 0, 0.2, 0)); t.add(cylm(0.36, 0.22, 0.4, sm("#ffcf3a"), 0, 0.8, 0)); t.add(cylm(0.3, 0.3, 0.05, mb("#fff6c8"), 0, 1.02, 0)); me.arms[0].add(t); me.extras.torch = t; }
  CH = [me, as, n1, n2]; for (const c of CH) scene.add(c.root);
}
const tint = (ch, col, k) => ch.skin.color.lerp(new THREE.Color(col), clamp(k, 0, 1));
// ---------------- réserves d'objets instanciés ----------------
const POOLS = [];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
class Pool {
  constructor(geo, mat, n, sh = true) { this.im = new THREE.InstancedMesh(geo, mat, n); this.im.frustumCulled = false; this.im.castShadow = this.im.receiveShadow = sh; this.n = n; this.im.setColorAt(0, _c.set("#fff")); scene.add(this.im); POOLS.push(this); this.reset(); }
  reset() { this.im.count = 0; this.im.visible = false; }
  add(x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, col) { _q.setFromEuler(_e.set(rx, ry, rz)); this.addQ(_p.set(x, y, z), _q, _s.set(sx, sy, sz), col); }
  addQ(p, q, s, col) { const i = this.im.count; if (i >= this.n) return; _m.compose(p, q, s); this.im.setMatrixAt(i, _m); this.im.setColorAt(i, _c.set(col || "#ffffff")); this.im.count = i + 1; this.im.visible = true; this.im.instanceMatrix.needsUpdate = true; this.im.instanceColor.needsUpdate = true; }
}
const P = {};
function buildPools() {
  P.puff = new Pool(new THREE.IcosahedronGeometry(1, 2), sm("#ffffff", { roughness: 1 }), 220);
  const cg = new THREE.IcosahedronGeometry(1, 3), a = cg.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const k = 0.72 + 0.42 * Math.abs(Math.sin(v.x * 3.1 + 1) * Math.sin(v.y * 3.7 + 2) * Math.cos(v.z * 2.9)) + 0.2 * Math.max(0, v.y); a.setXYZ(i, v.x * k, v.y * k, v.z * k); } cg.computeVertexNormals();
  P.corn = new Pool(cg, sm("#ffffff", { roughness: 0.85 }), 260);
  P.box = new Pool(new RoundedBoxGeometry(1, 1, 1, 2, 0.05), sm("#ffffff"), 260);
  P.arrow = new Pool(new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.17, 0.95], [0.42, 0.95], [0, 1.6]].map((q) => new THREE.Vector2(...q)), 20), sm("#ffffff", { roughness: 0.6 }), 60, false);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, t = (i / 10) * Math.PI * 2 + Math.PI / 2; st[i ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r); }
  P.star = new Pool(new THREE.ExtrudeGeometry(st, { depth: 0.25, bevelEnabled: false }).translate(0, 0, -0.12), mb("#ffffff"), 40, false);
  P.glow = new Pool(new THREE.SphereGeometry(1, 14, 10), mb("#ffffff"), 220, false);
}
const UP = V(0, 1, 0);
function arrow(x, y, z, dir, s = 1, col = "#ff3b3b") { _q.setFromUnitVectors(UP, dir.clone().normalize()); P.arrow.addQ(_p.set(x, y, z), _q, _s.set(s, s, s), col); }
function dust(set, x, z, lt, n = 26, rad = 7, s = 1, y0 = 0.2) { if (lt < 0 || lt > 2.2) return; const u = lt / 2.2; n *= 3; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + R(i) * 0.5, r = rad + eout(u) * (3 + R(i + 9) * 8) * s, k = (0.18 + R(i + 4) * 0.42) * s * Math.sin(Math.min(1, u * 6) * 1.57) * (1 - u * u); if (k > 0.02) P.puff.add(X[set] + x + Math.cos(a) * r, y0 + eout(u) * R(i + 2) * 3.2 * s * (1 - u * 0.4), z + Math.sin(a) * r, k, k * 0.8, k, 0, 0, 0, i % 3 ? "#c9ccdc" : "#b2b6cb"); } }
function corn(set, x, y, z, lt, n = 40, pw = 12, s = 0.6, sd = 0) { if (lt < 0) return; for (let i = 0; i < n; i++) { const a = R(i + sd) * 6.283, r = (0.3 + R(i + 50 + sd)) * pw * 0.6, vy = (0.5 + R(i + 80 + sd)) * pw, yy = Math.max(0.35, y + vy * lt - 6 * lt * lt), sc = s * (0.6 + R(i + 20 + sd) * 0.8) * Math.min(1, lt * 9); P.corn.add(X[set] + x + Math.cos(a) * r * lt, yy, z + Math.sin(a) * r * lt, sc, sc, sc, lt * 5 * R(i), lt * 6 * R(i + 1), 0, R(i + sd) > 0.3 ? "#fff6dc" : "#ffe08a"); } }

// ---------------- décors ----------------
const X = { home: 0, field: 1000, port: 2000, bak: 3000, ecole: 4000, foot: 5000, ice: 6000, green: 7000, in: 8000, space: 9000 };
const SETS = {}, REF = {};
function addSet(n) { const g = new THREE.Group(); g.position.x = X[n]; scene.add(g); SETS[n] = g; g.userData = { x: X[n], solids: [] }; g.updateMatrixWorld(true); return g; }
const regT = () => cvTex(512, 512, (g, w, h) => { g.fillStyle = "#b4b7c9"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = R(i) > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(70,72,110,0.10)"; const s = 2 + R(i + 5) * 5; g.fillRect(R(i + 11) * w, R(i + 23) * h, s, s); } for (let i = 0; i < 14; i++) { const x = 40 + R(i + 300) * (w - 80), y = 40 + R(i + 400) * (h - 80), r = 6 + R(i + 500) * 18; g.fillStyle = "rgba(80,82,120,0.22)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0.4, 2.9); g.stroke(); } }, [26, 26]);
const earthT = () => cvTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a7de0"); gr.addColorStop(0.5, "#2f9bf0"); gr.addColorStop(1, "#2a7de0"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#53c257"; const bl = (x, y, rx, ry, a) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
  for (const o of [0, 512]) { bl(120 + o, 170, 70, 52, 0.3); bl(175 + o, 215, 26, 40, -0.4); bl(200 + o, 310, 36, 74, 0.2); bl(385 + o, 150, 60, 34, 0.1); bl(400 + o, 262, 50, 76, -0.1); bl(470 + o, 185, 52, 44, 0.3); }
  g.fillStyle = "#e8c878"; for (const o of [0, 512]) { bl(392 + o, 226, 34, 16, 0); } g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 38, w, 38); g.globalAlpha = 0.85; for (let i = 0; i < 26; i++) bl(R(i) * w, 60 + R(i + 40) * (h - 120), 30 + R(i + 60) * 50, 7 + R(i + 80) * 9, 0); });
function mkHouse(wc, rc, dc) { // origine au centre du sol, façade vers +z
  const h = new THREE.Group(), fr = sm("#ffffff");
  const sid = cvTex(128, 128, (g, w, H) => { g.fillStyle = wc; g.fillRect(0, 0, w, H); g.fillStyle = "rgba(0,0,0,0.07)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 13, w, 3); }, [4, 3]);
  const shi = cvTex(128, 128, (g, w, H) => { g.fillStyle = rc; g.fillRect(0, 0, w, H); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 3 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.06)"; g.fillRect(x * 16 + (y % 2) * 8, y * 16, 15, 14); } }, [3, 3]);
  const base = rbm(12, 0.6, 10, sm("#cfd3dd"), 0.1); base.position.y = 0.3; h.add(base);
  h.add(mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sid, roughness: 0.8 }), 0, 4.4, 0));
  const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4, 0);
  h.add(mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: shi, roughness: 0.7 }), 0, 8.4, -5.2));
  h.add(mesh(new THREE.BoxGeometry(1.2, 3, 1.2), sm("#a0523d"), 3, 11, -1.5));
  const at = mesh(new THREE.CircleGeometry(0.85, 28), sm("#27314f"), 0, 9.9, 5.24, false), ar = mesh(new THREE.TorusGeometry(0.88, 0.14, 10, 32), fr, 0, 9.9, 5.24); h.add(at, ar);
  for (const [x, y, w, hh] of [[-3.55, 2.75, 0.3, 4.1], [-1.25, 2.75, 0.3, 4.1], [-2.4, 4.75, 2.6, 0.3]]) { const f = rbm(w, hh, 0.35, fr, 0.04); f.position.set(x, y, 4.6); h.add(f); }
  h.add(mesh(new THREE.PlaneGeometry(2.1, 3.9), sm("#3a2c28"), -2.4, 2.75, 4.53, false));
  const hinge = new THREE.Group(); hinge.position.set(-3.4, 0.8, 4.66); h.add(hinge);
  const door = rbm(2, 3.8, 0.2, sm(dc), 0.05); door.position.set(1, 1.9, 0); hinge.add(door);
  for (const y of [1.0, 2.75]) { const pn = rbm(1.4, 1.3, 0.06, sm(dc), 0.03); pn.position.set(1, y, 0.1); hinge.add(pn); }
  hinge.add(mesh(new THREE.SphereGeometry(0.13, 12, 10), sm("#d4b25a", { metalness: 0.8, roughness: 0.25 }), 1.72, 1.85, 0.2));
  const step = rbm(3.2, 0.5, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.25, 5.6); h.add(step);
  for (const [wx, wy] of [[2.4, 3.1], [2.4, 6.6], [-2.4, 6.6]]) {
    const wf = rbm(2.6, 2.2, 0.25, fr, 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
    h.add(mesh(new THREE.PlaneGeometry(2.1, 1.7), sm("#9fd3f5", { roughness: 0.1, metalness: 0.2, emissive: "#ffd27a", emissiveIntensity: 0.25 }), wx, wy, 4.69, false));
    h.add(mesh(new THREE.BoxGeometry(0.1, 1.7, 0.05), fr, wx, wy, 4.74));
    for (const s of [-1, 1]) { const q = rbm(0.6, 2.2, 0.15, sm(rc), 0.03); q.position.set(wx + s * 1.65, wy, 4.62); h.add(q); }
  }
  for (const s of [-1, 1]) { const pt = new THREE.Group(); pt.position.set(s * 4.9, 0.6, 5.6); h.add(pt); pt.add(cylm(0.45, 0.32, 0.7, sm("#c96a3a"), 0, 0.35, 0)); pt.add(mesh(new THREE.IcosahedronGeometry(0.62, 1), sm("#3f9a3a", { flatShading: true }), 0, 1.15, 0)); }
  h.userData = { hinge }; return h;
}
const DR = 6;
function mkDome(col, r = DR, o = {}) { // coque en panneaux, sas rond vers +z
  const g = new THREE.Group(), wh = sm("#f3f5fa", { roughness: 0.35 }), cm = sm(col, { roughness: 0.4 }), pans = [];
  const base = cylm(r + 0.5, r + 0.7, 0.6, sm("#8b93a8"), 0, 0.3, 0, 48); g.add(base);
  g.add(mesh(new THREE.SphereGeometry(r - 0.12, 36, 18, 0, 6.2832, 0, Math.PI / 2), sm("#59627a"), 0, 0.5, 0));
  const NB = 4, NW = 12;
  for (let b = 0; b < NB; b++) for (let k = 0; k < NW; k++) {
    const th0 = (b / NB) * Math.PI / 2, dt = Math.PI / 2 / NB, pg = new THREE.SphereGeometry(r, 5, 4, (k / NW) * 6.2832 + 0.012, 6.2832 / NW - 0.024, th0 + (b ? 0.012 : 0), dt - 0.02);
    const p = mesh(pg, (k % 3 === 0 && b > 0) || (b === 3) ? cm : wh, 0, 0.5, 0); p.userData = { b, k, a: ((k + 0.5) / NW) * 6.2832 }; g.add(p); pans.push(p);
  }
  const door = new THREE.Group(); door.position.set(0, 0, r - 1.1); g.add(door);
  const tub = cylm(2.05, 2.05, 2.8, wh, 0, 2.1, 0.6, 40); tub.rotation.x = Math.PI / 2; door.add(tub);
  door.add(mesh(new THREE.TorusGeometry(2.05, 0.24, 14, 44), cm, 0, 2.1, 2.0));
  const leaf = new THREE.Group(); leaf.position.set(-1.7, 2.1, 2.02); door.add(leaf);
  const dl = cylm(1.8, 1.8, 0.16, sm("#cfd6e4", { metalness: 0.3 }), 1.7, 0, 0, 40); dl.rotation.x = Math.PI / 2; leaf.add(dl);
  const win = mesh(new THREE.CircleGeometry(0.8, 30), sm("#8fd4ff", { emissive: "#ffcf7a", emissiveIntensity: 0.35, roughness: 0.15 }), 1.7, 0.35, 0.1, false); leaf.add(win); leaf.add(mesh(new THREE.TorusGeometry(0.84, 0.1, 10, 30), cm, 1.7, 0.35, 0.1));
  leaf.add(rbm(0.7, 0.16, 0.16, sm("#ffcf3a"), 0.06)); leaf.children.at(-1).position.set(1.7, -0.95, 0.14);
  for (const s of [-1, 1]) { const ph = new THREE.Group(); ph.position.y = 0.5; ph.rotation.set(0, s * 0.72, 0); g.add(ph); const q = new THREE.Group(); q.position.set(0, r * 0.52, r * 0.86); q.rotation.x = -0.55; ph.add(q); q.add(mesh(new THREE.TorusGeometry(0.95, 0.17, 12, 34), cm)); q.add(mesh(new THREE.CircleGeometry(0.92, 32), sm("#8fd4ff", { emissive: "#ffcf7a", emissiveIntensity: 0.35, roughness: 0.15 }), 0, 0, 0.04, false)); pans.push(Object.assign(ph, { late: true })); }
  g.userData = { pans, door, leaf, build: (u) => { door.visible = u > 0.8; const ds = eout(seg(u, 0.8, 0.12)); door.scale.setScalar(Math.max(0.01, ds)); g.children[1].visible = u > 0.75; for (const p of pans) { if (p.late) { p.visible = u > 0.88; continue; } const st = (3 - p.userData.b) * 0.17 + p.userData.k * 0.012, q = seg(u, st, 0.2); p.visible = q > 0; const e = 1 - eout(q), a = p.userData.a; p.position.set(-Math.cos(a) * e * 7, 0.5 + e * 7, Math.sin(a) * e * 7); } } };
  if (o.sign) { const s = rbm(9.4, 1.9, 0.35, sm(o.bg), 0.1); s.position.set(0, r + 2.0, 1.8); g.add(s); plane(g, 9.1, 1.6, board(o.sign, o.bg, o.fg || "#ffffff", o.fs || 130, 1250, 220), 0, r + 2.0, 1.99); for (const q of [-1, 1]) g.add(cylm(0.14, 0.14, 3, sm("#8b93a8"), q * 3.2, r - 0.1, 1.8)); }
  return g;
}
const faceM = (k) => cvTex(300, 210, (g, w, h) => { g.fillStyle = "#2b3040"; g.fillRect(0, 0, w, h); g.lineCap = "round"; g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.lineWidth = 13;
  for (const x of [88, 212]) { if (k === "x") { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x - 26, 84 - s * 26); g.lineTo(x + 26, 84 + s * 26); g.stroke(); } } else if (k === "happy") { g.beginPath(); g.arc(x, 98, 32, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else if (k === "blink") { g.beginPath(); g.moveTo(x - 30, 84); g.lineTo(x + 30, 84); g.stroke(); } else { g.beginPath(); g.arc(x, 84, 42, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(x + (k === "worry" ? 0 : 7), k === "worry" ? 70 : 90, 19, 0, 7); g.fill(); g.fillStyle = "#fff"; } }
  g.lineWidth = 11; g.beginPath(); if (k === "happy") g.arc(150, 142, 32, 0.25, 2.9); else if (k === "x" || k === "worry") g.arc(150, 188, 28, Math.PI * 1.15, Math.PI * 1.85); else { g.moveTo(126, 164); g.lineTo(174, 164); } g.stroke(); });
function mkMichel() {
  const g = new THREE.Group(), dk = sm("#2b3040", { roughness: 0.45 });
  g.add(cylm(0.75, 0.95, 0.4, dk, 0, 0.2, 0)); g.add(cylm(0.15, 0.2, 5.2, dk, 0, 2.8, 0));
  const hd = new THREE.Group(); hd.position.y = 6.5; g.add(hd); hd.add(rbm(2.3, 1.6, 1.6, dk, 0.22)); const cap = cylm(0.5, 1.35, 0.5, dk, 0, 1.0, 0); hd.add(cap);
  const fm = mb("#ffffff"); const f = mesh(new THREE.PlaneGeometry(1.95, 1.36), fm, 0, 0, 0.81, false); hd.add(f);
  const bm = mb("#fff3b8"); const bulb = mesh(new THREE.SphereGeometry(0.52, 24, 16), bm, 0, -1.05, 0, false); hd.add(bulb);
  const li = new THREE.PointLight("#ffdc96", 0, 40, 1.25); li.position.set(0, 5.6, 2.4); g.add(li);
  const T = { open: faceM("open"), happy: faceM("happy"), x: faceM("x"), blink: faceM("blink"), worry: faceM("worry") };
  g.userData = { hd, li, set: (on, face, pw = 60) => { li.intensity = on ? pw : 0; bm.color.set(on ? "#fff3b8" : "#4a4f63"); fm.map = T[face]; fm.color.set(on ? "#ffffff" : "#c3c9dc"); fm.needsUpdate = true; } };
  g.userData.set(true, "open"); return g;
}
function mkRocket() {
  const g = new THREE.Group(), wh = sm("#f5f6fa", { roughness: 0.3 }), rd = sm("#e8323c", { roughness: 0.35 });
  const pr = [[0, -3], [1.1, -3], [1.45, -1.5], [1.5, 0.5], [1.25, 2.2]].map((p) => new THREE.Vector2(...p)); g.add(mesh(new THREE.LatheGeometry(pr, 40), wh));
  const np = [[1.25, 2.2], [0.8, 3.4], [0.3, 4.2], [0, 4.45]].map((p) => new THREE.Vector2(...p)); g.add(mesh(new THREE.LatheGeometry(np, 40), rd));
  for (let i = 0; i < 4; i++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.5, -1.6); s.lineTo(1.5, -2.6); s.lineTo(0, -1.8); const f = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), rd, 0, 0, 0); const q = new THREE.Group(); q.rotation.y = (i / 4) * 6.2832 + 0.785; f.position.set(1.2, -1.2, -0.1); q.add(f); g.add(q); }
  g.add(mesh(new THREE.TorusGeometry(0.62, 0.13, 12, 32), rd, 0, 1.0, 1.42)); g.add(mesh(new THREE.CircleGeometry(0.6, 28), sm("#8fd4ff", { emissive: "#8fd4ff", emissiveIntensity: 0.4 }), 0, 1.0, 1.44, false));
  const pl = mesh(new THREE.PlaneGeometry(2.1, 0.8), sm("#fff", { map: cvTex(420, 160, (c, w, h) => { c.fillStyle = "#e8323c"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; FONT(c, 900, 118); c.textAlign = "center"; c.fillText("PIZZA", w / 2, 122); }) }), 0, -0.7, 1.55, false); g.add(pl);
  const fl = new THREE.Group(); fl.position.y = -3; g.add(fl); for (const [r, h, c] of [[0.9, 3.4, "#ff7a1a"], [0.55, 2.2, "#ffe14a"]]) { const k = mesh(new THREE.ConeGeometry(r, h, 24), mb(c), 0, -h / 2, 0, false); k.rotation.x = Math.PI; fl.add(k); }
  g.userData = { fl, pl, noz: (t, on) => { fl.visible = on; fl.scale.set(1, 1 + Math.sin(t * 47) * 0.18, 1); } }; return g;
}
const COLS = [["#f7e3c3", "#d9473f"], ["#cfe3f7", "#3f6fd0"], ["#f7d0d8", "#8a4fc0"], ["#e3f2cf", "#d9822e"], ["#fff3b0", "#2f9a5a"]];
function buildField() { // quartier instancié : maisons, dômes, dunes
  const S = SETS.field, N = 63, im = (g, m) => { const x = new THREE.InstancedMesh(g, m, N); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; S.add(x); for (let i = 0; i < N; i++) x.setColorAt(i, _c.set("#ffffff")); return x; };
  const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4, 0);
  const wg = new THREE.PlaneGeometry(2.1, 1.8), FW = () => sm("#9fd3f5", { roughness: 0.2, emissive: "#ffc860", emissiveIntensity: 0 });
  const H = { body: im(new THREE.BoxGeometry(11, 8, 9).translate(0, 4, 0), sm("#fff")), roof: im(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }).translate(0, 8, -5.2), sm("#fff")), door: im(new THREE.BoxGeometry(2, 4, 0.3).translate(-2.4, 2, 4.6), sm("#8f5a35")), w1: im(wg.clone().translate(2.4, 2.9, 4.56), FW()), w2: im(wg.clone().translate(2.4, 6.2, 4.56), FW()), w3: im(wg.clone().translate(-2.4, 6.2, 4.56), FW()) };
  const tub = new THREE.CylinderGeometry(2, 2, 3, 28).rotateX(Math.PI / 2).translate(0, 1.9, 5.6);
  const D = { base: im(new THREE.CylinderGeometry(6.5, 6.7, 0.6, 32).translate(0, 0.3, 0), sm("#8b93a8")), dome: im(new THREE.SphereGeometry(6, 28, 14, 0, 6.2832, 0, Math.PI / 2).translate(0, 0.5, 0), sm("#f3f5fa", { roughness: 0.35 })), band: im(new THREE.TorusGeometry(5.35, 0.28, 10, 40).rotateX(Math.PI / 2).translate(0, 3.2, 0), sm("#fff")), cap: im(new THREE.SphereGeometry(6.06, 28, 6, 0, 6.2832, 0, 0.42).translate(0, 0.5, 0), sm("#fff")), tub: im(tub, sm("#f3f5fa")), ring: im(new THREE.TorusGeometry(2, 0.28, 10, 32).translate(0, 1.9, 7.1), sm("#fff")), win: im(new THREE.CircleGeometry(1.75, 28).translate(0, 1.9, 7.14), FW()) };
  const mg = new THREE.SphereGeometry(8.6, 36, 14, 0, 6.2832, 0, Math.PI / 2), a = mg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.05 * Math.sin(x * 1.3 + z) + 0.04 * Math.sin(z * 1.9 + y); a.setXYZ(i, x * k, y * 0.92 * k, Math.min(z * k, 6.4)); } mg.computeVertexNormals();
  const M = { m: im(mg, new THREE.MeshStandardMaterial({ map: REF.reg2, color: "#ffffff", roughness: 1 })) };
  const pos = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) pos.push([(c - 3) * 17 + (r % 2 ? 2 : -2), 8 - r * 19, r * 7 + c]);
  pos.forEach(([, , i], k) => { const [w, rc] = COLS[(i * 3 + Math.floor(i / 7)) % 5]; H.body.setColorAt(k, _c.set(w)); H.roof.setColorAt(k, _c.set(rc)); for (const q of ["band", "cap", "ring"]) D[q].setColorAt(k, _c.set(rc)); });
  const setG = (G, f) => { for (const k in G) G[k].visible = !!f; if (!f) return; pos.forEach(([x, z], i) => { const r = f(i, x, z); const y = r ? r.y || 0 : 0, sx = r ? r.s ?? 1 : 0, sy = r ? r.sy ?? sx : 0; _m.compose(_p.set(x, y, z), _q.identity(), _s.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), Math.max(sx, 1e-4))); for (const k in G) G[k].setMatrixAt(i, _m); }); for (const k in G) G[k].instanceMatrix.needsUpdate = true; };
  REF.field = { pos, H: (f) => setG(H, f), D: (f) => setG(D, f), M: (f) => setG(M, f), lit: (k) => { for (const m of [H.w1, H.w2, H.w3, D.win]) { m.material.emissiveIntensity = k * 1.5; m.material.color.set(k > 0.5 ? "#ffd27a" : "#9fd3f5"); } } };
}
async function buildSets() {
  await loadModels(["loungeSofa", "rugRound", "pottedPlant", "tableRound", "chairCushion", "lampRoundFloor", "bookcaseOpen", "loungeChair", "sideTableDrawers"]);
  // fond commun : ciel, sol lunaire, collines, Terre
  const B = new THREE.Group(); scene.add(B); REF.base = B;
  const skyT = (a, b, c) => cvTex(2048, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(0.34, b); gr.addColorStop(0.5, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.globalAlpha = 0.35 + R(i) * 0.65; g.fillStyle = R(i + 7) > 0.8 ? "#ffe7a8" : "#ffffff"; g.beginPath(); g.arc(R(i + 1000) * w, R(i + 2000) * h, 0.8 + R(i + 3000) * 1.7, 0, 7); g.fill(); } });
  REF.skyT = { day: skyT("#141b57", "#2b3a94", "#6d7fd6"), night: skyT("#0b1038", "#1a2566", "#33428f") };
  REF.sky = mesh(new THREE.SphereGeometry(700, 40, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, map: REF.skyT.day }), 0, 0, 0, false); scene.add(REF.sky);
  const rt = regT(); REF.reg2 = regT(); REF.reg2.repeat.set(3, 1);
  const gd = mesh(new THREE.PlaneGeometry(1300, 1300), new THREE.MeshStandardMaterial({ map: rt, roughness: 1 }), 0, 0, 0); gd.rotation.x = -Math.PI / 2; gd.castShadow = false; rt.repeat.set(44, 44); B.add(gd);
  const rockM = sm("#a3a7bd", { roughness: 1, flatShading: true }), hillM = sm("#8f95b5", { roughness: 1, flatShading: true });
  const cp = [[0, 0.02], [0.72, 0.03], [0.84, 0.12], [0.95, 0.2], [1.05, 0.16], [1.3, 0]].map((p) => new THREE.Vector2(p[0], p[1] * 1.6)), cgm = new THREE.LatheGeometry(cp, 40), cfl = new THREE.CircleGeometry(0.8, 36), cm = sm("#bfc2d3", { roughness: 1, side: THREE.DoubleSide }), cf = sm("#8d92ae", { roughness: 1 });
  REF.craters = new THREE.Group(); B.add(REF.craters);
  for (const [x, z, r] of [[-34, 20, 5], [33, 14, 6], [-40, -30, 8], [44, -34, 9], [-22, -62, 7], [18, -58, 6], [60, 6, 7], [-62, 0, 8], [0, -90, 11], [-14, 34, 4], [16, 36, 4.5]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.set(r, r * 0.55, r); g.add(mesh(cgm, cm)); const f = mesh(cfl, cf, 0, 0.06, 0); f.rotation.x = -Math.PI / 2; g.add(f); REF.craters.add(g); }
  for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283, d = 330 + R(i) * 80, s = 34 + R(i + 9) * 44; const h = mesh(new THREE.IcosahedronGeometry(1, 2), hillM, Math.cos(a) * d, -s * 0.28, Math.sin(a) * d, false); h.scale.set(s * 1.7, s * 0.8, s * 1.3); h.rotation.y = i; B.add(h); }
  for (let i = 0; i < 26; i++) { const a = R(i + 60) * 6.283, d = 20 + R(i + 70) * 46; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 6 && Math.abs(x) < 22) continue; const r = mesh(new THREE.IcosahedronGeometry(0.4 + R(i + 5) * 1.1, 0), rockM, x, 0.2, z); r.rotation.set(i, i * 2, 0); REF.craters.add(r); }
  REF.earth = mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ map: earthT(), roughness: 0.9, emissive: "#ffffff", emissiveMap: earthT(), emissiveIntensity: 0.55 }), 0, 0, 0, false); scene.add(REF.earth);
  REF.halo = mesh(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: cvTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 80, 128, 128, 126); r.addColorStop(0, "rgba(120,190,255,0.75)"); r.addColorStop(1, "rgba(120,190,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }) }), 0, 0, 0, false); scene.add(REF.halo);
  REF.sun = mesh(new THREE.SphereGeometry(15, 32, 20), mb("#fff2b0"), 0, 0, 0, false); scene.add(REF.sun);
  for (const k of ["home", "field", "port", "bak", "ecole", "foot", "ice", "green", "in", "space"]) addSet(k);
  buildField();
  { // ===== HOME : maison, dôme, dune, accessoires
    const S = SETS.home;
    const h = mkHouse("#f7e3c3", "#d9473f", "#2c6fb0"); h.position.set(0, 0, -6); S.add(h); REF.house = h;
    REF.cables = new THREE.Group(); h.add(REF.cables); for (const [x, z] of [[-6.1, -4.9], [6.1, -4.9], [-6.1, 4.9], [6.1, 4.9]]) { REF.cables.add(cylm(0.09, 0.09, 80, sm("#1b1f33"), x, 48, z, 8)); REF.cables.add(cylm(0.28, 0.28, 0.5, sm("#ffcf3a"), x, 8.6, z, 12)); }
    REF.dome = mkDome("#d9473f"); REF.dome.position.set(0, 0, -6); S.add(REF.dome);
    const mg = new THREE.SphereGeometry(8.8, 48, 20, 0, 6.2832, 0, Math.PI / 2), a = mg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.05 * Math.sin(x * 1.3 + z) + 0.04 * Math.sin(z * 1.9 + y); a.setXYZ(i, x * k, y * 0.92 * k, Math.min(z * k, 6.1)); } mg.computeVertexNormals();
    REF.mound = mesh(mg, new THREE.MeshStandardMaterial({ map: REF.reg2, roughness: 1 }), 0, 0, -6); S.add(REF.mound);
    { const g = new THREE.Group(); S.add(g); REF.pump = g; g.add(rbm(3, 2.4, 2.2, sm("#3aa0ff"), 0.25)); g.children[0].position.y = 1.5; g.add(cylm(0.8, 0.8, 0.25, sm("#fff"), 0, 1.7, 1.15)); g.children[1].rotation.x = Math.PI / 2; plane(g, 1.9, 0.6, board("AIR", "#ffffff", "#1b3f8a", 170, 640, 200), 0, 3.05, 1.12); REF.pumpN = rbm(0.12, 0.7, 0.08, sm("#e8323c"), 0.02); REF.pumpN.position.set(0, 1.7, 1.32); g.add(REF.pumpN); g.position.set(8.0, 0, 2.2);
      const cv = new THREE.CatmullRomCurve3([V(7.2, 1.2, 1.8), V(5.6, 0.45, 2.6), V(3.8, 0.45, 1.6), V(3.2, 0.9, 0.0), V(3.0, 1.0, -1.6)]); REF.hoseC = cv; REF.hose = mesh(new THREE.TubeGeometry(cv, 60, 0.3, 12), sm("#ffcf3a")); S.add(REF.hose); }
    { const g = new THREE.Group(); S.add(g); REF.sqm = g; const y = mb("#ffd84a"); for (const [x, yy, w, hh] of [[0, 1.05, 2.3, 0.18], [0, -1.05, 2.3, 0.18], [-1.06, 0, 0.18, 2.2], [1.06, 0, 0.18, 2.2]]) g.add(mesh(new THREE.BoxGeometry(w, hh, 0.1), y, x, yy, 0, false)); g.position.set(0, 4.2, -1.25); }
    { const g = new THREE.Group(); S.add(g); REF.dozer = g; const ye = sm("#ffbf1f"), dk = sm("#2b3040"); const b = rbm(3.4, 1.7, 4.6, ye, 0.2); b.position.y = 2; g.add(b); const c = rbm(2.6, 2.1, 2.2, ye, 0.15); c.position.set(0, 3.8, 0.9); g.add(c); g.add(mesh(new THREE.PlaneGeometry(2.1, 1.3), sm("#9fd8ff"), 0, 4.0, -0.22, false)); g.children.at(-1).rotation.y = Math.PI; for (const s of [-1, 1]) { const t = rbm(1.0, 1.5, 5.4, dk, 0.5); t.position.set(s * 1.9, 0.8, 0); g.add(t); g.add(mesh(new THREE.PlaneGeometry(1.7, 1.3), sm("#9fd8ff"), s * 1.32, 4.0, 0.9, false)); g.children.at(-1).rotation.y = s * Math.PI / 2; const ar = rbm(0.3, 0.3, 3, dk, 0.08); ar.position.set(s * 1.5, 1.2, -3); g.add(ar); } const bl = rbm(5.6, 2.3, 0.4, sm("#c9ced9", { metalness: 0.5 }), 0.1); bl.position.set(0, 1.25, -4.4); g.add(bl); const ho = mesh(new THREE.SphereGeometry(0.35, 14, 10), mb("#ff8a1a"), 0, 5.05, 0.9); g.add(ho); }
    { const g = new THREE.Group(); S.add(g); REF.thermo = g; const wh = sm("#fff"); const b = rbm(1.5, 7, 0.5, wh, 0.5); b.position.y = 4.6; g.add(b); const bu = cylm(1.15, 1.15, 0.6, wh, 0, 1.4, 0, 36); bu.rotation.x = Math.PI / 2; g.add(bu); REF.merM = mb("#ff3b3b"); const bb = mesh(new THREE.CircleGeometry(0.85, 32), REF.merM, 0, 1.4, 0.32, false); g.add(bb); REF.mer = mesh(new THREE.BoxGeometry(0.5, 1, 0.06).translate(0, 0.5, 0), REF.merM, 0, 1.8, 0.29, false); g.add(REF.mer); for (let i = 0; i < 7; i++) g.add(mesh(new THREE.BoxGeometry(0.34, 0.08, 0.05), sm("#59627a"), 0.5, 3 + i * 0.75, 0.27, false)); }
    REF.michO = mkMichel(); REF.michO.position.set(5.2, 0, 2.6); S.add(REF.michO);
    { const g = new THREE.Group(); scene.add(g); REF.hand = g; const wh = sm("#f2f4f8", { roughness: 0.6 }), or = sm("#f5921e"); const th = rbm(0.62, 1.35, 0.5, wh, 0.24); th.position.y = 0; g.add(th); const f = rbm(1.35, 1.15, 0.9, wh, 0.25); f.position.set(0.22, -1.05, 0); g.add(f); for (let i = 0; i < 3; i++) { const q = rbm(0.28, 0.98, 0.3, wh, 0.12); q.position.set(0.5 + i * 0.02, -0.72 - i * 0.32, 0.36); q.rotation.z = Math.PI / 2; g.add(q); } const c = rbm(1.4, 0.35, 1.0, or, 0.12); c.position.set(0.22, -1.72, 0); g.add(c); const ar = rbm(1.25, 3.4, 0.9, wh, 0.2); ar.position.set(0.22, -3.5, 0); g.add(ar); }
  }
  { // ===== PORT SPATIAL
    const S = SETS.port; S.add(cylm(8, 8.6, 1, sm("#9aa2b8"), 0, 0.5, -6, 48)); const c = mesh(new THREE.RingGeometry(5.6, 6.6, 48), sm("#ffcf3a"), 0, 1.02, -6, false); c.rotation.x = -Math.PI / 2; S.add(c);
    const rk = mkRocket(); rk.scale.setScalar(1.7); rk.position.set(0, 7.2, -6); rk.userData.pl.visible = false; S.add(rk); REF.rkP = rk;
    const tw = new THREE.Group(); tw.position.set(6.4, 0, -8); S.add(tw); const tm = sm("#e8323c"); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tw.add(cylm(0.16, 0.16, 15, tm, x, 7.5, z, 10)); for (let i = 0; i < 7; i++) { const b = rbm(2.3, 0.2, 2.3, i % 2 ? sm("#fff") : tm, 0.05); b.position.y = 1.5 + i * 2.2; tw.add(b); } const ar = rbm(4, 0.4, 0.6, sm("#ffcf3a"), 0.08); ar.position.set(-2.6, 9.5, 0.6); tw.add(ar);
    const s = rbm(9.4, 1.9, 0.35, sm("#1b3f8a"), 0.1); s.position.set(-0.6, 3.4, 5); S.add(s); plane(S, 9.1, 1.6, board("PORT SPATIAL", "#1b3f8a", "#ffffff", 130, 1250, 220), -0.6, 3.4, 5.19); for (const q of [-1, 1]) S.add(cylm(0.16, 0.16, 2.8, sm("#8b93a8"), -0.6 + q * 3.6, 1.4, 4.95));
  }
  { const S = SETS.bak, d = mkDome("#c9622a", 6, { sign: "BOULANGERIE", bg: "#8a4524", fg: "#fff3dc", fs: 140 }); d.position.z = -6; S.add(d); // pain + étal
    const br = sm("#d9963f", { roughness: 0.7 }); const tb = rbm(4.6, 1.7, 1.8, sm("#8f5a35"), 0.1); tb.position.set(5.4, 0.85, 1.6); S.add(tb); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CapsuleGeometry(0.26, 1.5, 8, 16), br, 3.9 + i * 0.75, 2.0, 1.6); b.rotation.set(1.35, 0, 0.12); S.add(b); }
    const g = mesh(new THREE.TorusGeometry(1.1, 0.42, 14, 30, 4.3), br, -5.4, 1.5, 1.6); g.rotation.z = 2.55; S.add(g); }
  { const S = SETS.ecole, d = mkDome("#3f6fd0", 6, { sign: "ÉCOLE", bg: "#ffbf1f", fg: "#1b2a5a", fs: 165 }); d.position.z = -6; S.add(d);
    for (const [i, c] of ["#e8323c", "#2f9a5a", "#3aa0ff"].entries()) for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * (4.7 + i * 1.25), 0, 0.6 - i * 0.5); S.add(g); const h = 3 + ((i * 2) % 3) * 0.6; g.add(cylm(0.45, 0.45, h, sm(c), 0, h / 2, 0, 6)); g.add(mesh(new THREE.ConeGeometry(0.45, 0.8, 6), sm("#f2d2a0"), 0, h + 0.4, 0)); g.add(mesh(new THREE.ConeGeometry(0.17, 0.3, 6), sm(c), 0, h + 0.68, 0)); } }
  { // ===== FOOT
    const S = SETS.foot; const pt = cvTex(768, 1024, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#4fae4a" : "#5cc056"; g.fillRect(0, i * 128, w, 128); } g.strokeStyle = "#fff"; g.lineWidth = 9; g.strokeRect(24, 24, w - 48, h - 48); g.beginPath(); g.moveTo(24, h / 2); g.lineTo(w - 24, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 100, 0, 7); g.stroke(); g.strokeRect(w / 2 - 190, 24, 380, 150); });
    const p = mesh(new THREE.BoxGeometry(34, 0.2, 46), [sm("#4fae4a"), sm("#4fae4a"), sm("#fff", { map: pt, roughness: 0.9 }), sm("#4fae4a"), sm("#4fae4a"), sm("#4fae4a")], 0, 0.12, -6); p.castShadow = false; S.add(p);
    const wh = sm("#fff"); for (const x of [-5, 5]) S.add(cylm(0.2, 0.2, 5, wh, x, 2.7, -27)); const b = cylm(0.2, 0.2, 10.4, wh, 0, 5.2, -27); b.rotation.z = Math.PI / 2; S.add(b); plane(S, 10, 5, cvTex(400, 200, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 2; for (let i = 0; i <= 20; i++) { g.beginPath(); g.moveTo(i * 20, 0); g.lineTo(i * 20, h); g.stroke(); } for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(0, i * 20); g.lineTo(w, i * 20); g.stroke(); } }), 0, 2.7, -28, { transparent: true, side: THREE.DoubleSide });
    for (const [x, c] of [[-13, 1], [13, 4], [0, 2]]) { const d = mkDome(COLS[c][1], 6); d.position.set(x, 0, -42); S.add(d); }
    REF.ball = mesh(new THREE.SphereGeometry(0.75, 28, 20), sm("#fff", { map: cvTex(512, 256, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#16161c"; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; g.lineTo(i * 85 + (r % 2) * 42 + 22 + Math.cos(a) * 21, 50 + r * 78 + Math.sin(a) * 21); } g.fill(); } }) })); S.add(REF.ball); }
  { // ===== GLACE
    const S = SETS.ice; const im = new THREE.MeshStandardMaterial({ color: "#9be0ff", roughness: 0.12, flatShading: true, emissive: "#4fb8f0", emissiveIntensity: 0.25 }); REF.iceB = new THREE.Group(); REF.iceB.position.set(0, 3.2, -3.4); S.add(REF.iceB); const b = mesh(new THREE.IcosahedronGeometry(2.6, 1), im); b.scale.set(1, 0.92, 0.9); REF.iceB.add(b);
    for (const [x, z, s] of [[-7, -9, 3.4], [7.5, -10, 4], [-11, -15, 5], [1, -16, 5.5], [12, -17, 5]]) { const k = mesh(new THREE.ConeGeometry(s * 0.5, s * 1.9, 6), im, x, s * 0.85, z); k.rotation.set(0.08, x, 0.1); S.add(k); }
    const st = sm("#59627a", { metalness: 0.5 }); const pl = cylm(3.1, 3.1, 0.3, st, 0, 0.9, -3.4, 40); S.add(pl); for (let i = 0; i < 4; i++) S.add(cylm(0.14, 0.14, 0.9, st, Math.cos(i * 1.57 + 0.78) * 2.4, 0.4, -3.4 + Math.sin(i * 1.57 + 0.78) * 2.4, 8)); for (const r of [1, 1.8, 2.5]) { const t = mesh(new THREE.TorusGeometry(r, 0.13, 8, 40), mb("#ff6a2a"), 0, 1.1, -3.4, false); t.rotation.x = Math.PI / 2; S.add(t); }
    const pi = cylm(0.17, 0.17, 1.7, st, 1.5, 0.85, -0.6, 12); pi.rotation.x = 1.35; S.add(pi);
    const gl = new THREE.Group(); gl.position.set(1.5, 0, 1.2); S.add(gl); gl.add(mesh(new THREE.CylinderGeometry(1.0, 0.8, 2.6, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.3, side: THREE.DoubleSide, roughness: 0.05, depthWrite: false }), 0, 1.35, 0, false)); REF.water = mesh(new THREE.CylinderGeometry(0.9, 0.76, 2.2, 32).translate(0, 1.1, 0), sm("#3aa8ff", { emissive: "#2a90ff", emissiveIntensity: 0.35, roughness: 0.1 }), 0, 0.12, 0, false); gl.add(REF.water); }
  { // ===== SERRE
    const S = SETS.green; const fl = mesh(new THREE.BoxGeometry(18, 0.2, 60), new THREE.MeshStandardMaterial({ map: planks("#c98f57", "#b27b45", [3, 12]), roughness: 0.6 }), 0, 0, -16); S.add(fl);
    const wl = mesh(new THREE.CylinderGeometry(9, 9, 60, 40, 1, true, -Math.PI / 2, Math.PI), sm("#dfe8f5", { side: THREE.BackSide, roughness: 0.7 }), 0, 0, -16, false); wl.rotation.set(-Math.PI / 2, 0, 0); wl.receiveShadow = true; S.add(wl); REF.serre = wl;
    const bk = mesh(new THREE.CircleGeometry(9, 40), sm("#b9cbe6"), 0, 0, -45, false); S.add(bk);
    for (let i = 0; i < 9; i++) { const t = mesh(new THREE.TorusGeometry(8.9, 0.22, 10, 40, Math.PI), sm("#f5921e"), 0, 0, 2 - i * 5.6); S.add(t); }
    const gm = sm("#3f9a3a", { flatShading: true }), tm = sm("#ee2f2f", { roughness: 0.25 }); REF.toms = [];
    for (const s of [-1, 1]) { const tr = rbm(3, 1.4, 48, sm("#ffffff"), 0.12); tr.position.set(s * 4.4, 0.8, -16); S.add(tr); const lp = rbm(1.1, 0.25, 48, mb("#ffb3f0"), 0.08); lp.position.set(s * 4.2, 6.6, -16); lp.castShadow = false; S.add(lp);
      for (let i = 0; i < 13; i++) { const g = new THREE.Group(); g.position.set(s * 4.3, 1.5, 5 - i * 3.1); S.add(g); g.add(cylm(0.07, 0.09, 2.4, sm("#c9a86a"), 0, 1.2, 0, 8)); for (let k = 0; k < 3; k++) g.add(mesh(new THREE.IcosahedronGeometry(0.85 - k * 0.14, 1), gm, Math.sin(k * 2 + i) * 0.2, 0.55 + k * 0.85, Math.cos(k * 2 + i) * 0.2)); for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, t = sphm(0.33, tm, Math.cos(a) * 0.82 - s * 0.2, 0.55 + (k % 3) * 0.75, Math.sin(a) * 0.82); t.userData.d = R(i * 5 + k) * 0.5; g.add(t); REF.toms.push(t); } } } }
  { // ===== INTÉRIEUR DU DÔME
    const S = SETS.in; const fl = mesh(new THREE.CircleGeometry(10, 60), new THREE.MeshStandardMaterial({ map: planks("#c98f57", "#b27b45", [4, 4]), roughness: 0.55 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; S.add(fl);
    REF.wallM = sm("#e9eefb", { side: THREE.BackSide, roughness: 0.8 }); const w = mesh(new THREE.SphereGeometry(10, 48, 24, 0, 6.2832, 0, Math.PI / 2), REF.wallM, 0, 0, 0, false); w.scale.y = 0.88; w.receiveShadow = true; S.add(w); S.add(mesh(new THREE.SphereGeometry(45, 40, 24), REF.wallM, 0, 0, 0, false));
    const or = sm("#f5921e"); for (let i = 0; i < 5; i++) { const t = mesh(new THREE.TorusGeometry(9.85, 0.14, 8, 40, Math.PI / 2), or, 0, 0, 0, false); t.scale.y = 0.88; t.rotation.y = Math.PI * (0.1 + i * 0.2); S.add(t); } const sk = mesh(new THREE.CylinderGeometry(9.85, 9.85, 0.6, 48, 1, true, Math.PI / 2, Math.PI), sm("#f5921e", { side: THREE.BackSide }), 0, 0.3, 0, false); S.add(sk);
    const pq = new THREE.Group(); pq.position.set(-3.3, 4.6, -7.2); pq.rotation.order = "YXZ"; pq.rotation.set(0.6, 0.41, 0); S.add(pq); pq.add(mesh(new THREE.TorusGeometry(1.5, 0.24, 14, 40), sm("#8b93a8", { metalness: 0.4 }))); REF.ptSpace = cvTex(256, 256, (g) => { g.fillStyle = "#1a2566"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect(R(i) * 256, R(i + 50) * 256, 3, 3); g.fillStyle = "#2f9bf0"; g.beginPath(); g.arc(140, 118, 46, 0, 7); g.fill(); g.fillStyle = "#53c257"; g.beginPath(); g.ellipse(126, 106, 18, 12, 0.4, 0, 7); g.ellipse(156, 134, 12, 18, 0.2, 0, 7); g.fill(); }); REF.ptDirt = cvTex(256, 256, (g) => { g.fillStyle = "#8d92ae"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 120; i++) { g.fillStyle = R(i) > 0.5 ? "#a3a7bd" : "#777c9a"; g.beginPath(); g.arc(R(i + 9) * 256, R(i + 99) * 256, 5 + R(i) * 12, 0, 7); g.fill(); } }); REF.ptM = mb("#fff", { map: REF.ptSpace }); pq.add(mesh(new THREE.CircleGeometry(1.46, 40), REF.ptM, 0, 0, 0.03, false));
    const fu = new THREE.Group(); S.add(fu); REF.fu = fu; fu.userData = {};
    model(fu, "rugRound", { w: 9.5, x: 0, z: 0.6, y: 0.02, colors: { carpet: "#3f6fd0", carpetDarker: "#2f57ab" } }); REF.sofa = model(fu, "loungeSofa", { w: 7.6, x: 0, z: -4.6, colors: { carpet: "#2f9a7a" } }); model(fu, "pottedPlant", { h: 4, x: 6.6, z: -4.2 }); model(fu, "bookcaseOpen", { h: 5.4, x: -6.6, z: -3.6, ry: 1.0 });
    REF.table = model(fu, "tableRound", { h: 2.5, x: 0, z: 2.6 }); S.updateMatrixWorld(true); REF.tTop = topAt(REF.table, X.in, 2.6);
    const mk = (cold) => { const g = new THREE.Group(); g.add(cylm(1.55, 1.3, 0.14, sm("#ffffff"), 0, 0.07, 0, 44)); g.add(cylm(1.35, 1.35, 0.16, sm("#d9963f"), 0, 0.2, 0, 44)); g.add(cylm(1.18, 1.18, 0.05, sm("#ffd35a"), 0, 0.3, 0, 44)); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.25 + (i % 3) * 0.32; g.add(cylm(0.2, 0.2, 0.05, sm("#d9382e"), Math.cos(a) * r, 0.34, Math.sin(a) * r, 20)); } if (cold) { const ic = sm("#bfeeff", { roughness: 0.1, emissive: "#6fd0ff", emissiveIntensity: 0.3 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, c = mesh(new THREE.ConeGeometry(0.11, 0.5 + R(i) * 0.5, 8), ic, Math.cos(a) * 1.4, 0.0, Math.sin(a) * 1.4); c.rotation.x = Math.PI; c.position.y = 0.05; g.add(c); } for (let i = 0; i < 7; i++) { const a = i * 1.9, c = mesh(new THREE.IcosahedronGeometry(0.2 + R(i) * 0.12, 0), ic, Math.cos(a) * 0.75, 0.42, Math.sin(a) * 0.75); g.add(c); } } return g; };
    REF.pizza = mk(true); REF.pizza.position.set(0, REF.tTop + 0.35, 2.6); S.add(REF.pizza);
    REF.plate = new THREE.Group(); REF.plate.position.set(0, REF.tTop, 2.6); S.add(REF.plate); REF.plate.add(cylm(1.1, 0.8, 0.14, sm("#fff"), 0, 0.07, 0, 40)); const tm = sm("#ee2f2f", { roughness: 0.25 }); for (const [x, y, z] of [[-0.42, 0.44, 0], [0.42, 0.44, 0.1], [0, 0.44, 0.5], [0, 0.95, 0.12]]) { REF.plate.add(sphm(0.38, tm, x, y, z)); REF.plate.add(mesh(new THREE.ConeGeometry(0.18, 0.1, 5), sm("#2f8a3a"), x, y + 0.37, z)); }
    REF.scale = new THREE.Group(); S.add(REF.scale); REF.scale.add(rbm(3.4, 0.5, 2.6, sm("#ffffff"), 0.15)); REF.scale.children[0].position.y = 0.25; REF.scT = ["70 KG", "12 KG"].map((t, i) => cvTex(640, 200, (g, w, h) => { g.fillStyle = "#10142e"; g.fillRect(0, 0, w, h); g.fillStyle = i ? "#5dff8f" : "#ffd84a"; FONT(g, 900, 150); g.textAlign = "center"; g.fillText(t, w / 2, 152); })); const po = cylm(0.14, 0.14, 2.6, sm("#8b93a8"), 2.4, 1.3, 0.8, 12); REF.scale.add(po); const bx = rbm(3.0, 1.15, 0.4, sm("#3aa0ff"), 0.12); bx.position.set(2.4, 3.0, 0.8); REF.scale.add(bx); REF.scM = mb("#fff", { map: REF.scT[0] }); REF.scale.add(mesh(new THREE.PlaneGeometry(2.7, 0.85), REF.scM, 2.4, 3.0, 1.02, false)); REF.scale.position.set(-0.6, 0, 1.4);
    REF.michI = mkMichel(); REF.michI.position.set(3.6, 0, -0.6); S.add(REF.michI);
    REF.chair = model(fu, "loungeChair", { h: 3.6, x: -0.4, z: 0.4, sx: 1.25, sz: 1.25, colors: { carpet: "#f5921e" } });
    REF.torchL = new THREE.PointLight("#ffe9b0", 0, 16, 1.2); S.add(REF.torchL);
  }
  { // ===== ESPACE
    const S = SETS.space; REF.bigE = mesh(new THREE.SphereGeometry(13, 60, 40), REF.earth.material, -7, -24, -20, false); S.add(REF.bigE);
    const mt = regT(); mt.repeat.set(5, 3); REF.bigM = mesh(new THREE.SphereGeometry(6.5, 48, 32), new THREE.MeshStandardMaterial({ map: mt, roughness: 1, emissive: "#8f95b5", emissiveIntensity: 0.25 }), 7, 21, -20, false); S.add(REF.bigM);
    REF.rkS = mkRocket(); S.add(REF.rkS);
    const sh = new THREE.Group(); sh.position.set(-7, -10.6, -14.5); S.add(sh); REF.shop = sh; const b = rbm(6.4, 3.4, 3, sm("#fff3dc"), 0.12); b.position.y = 1.7; sh.add(b); const aw = cvTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#fff" : "#e8323c"; g.fillRect(i * 32, 0, 32, h); } }); const a = mesh(new THREE.BoxGeometry(6.8, 0.14, 1.6), sm("#fff", { map: aw }), 0, 2.7, 2.0); a.rotation.x = 0.4; sh.add(a); const s = rbm(7.4, 1.7, 0.4, sm("#1b3f8a"), 0.1); s.position.set(0, 4.2, 1.3); sh.add(s); plane(sh, 7.1, 1.4, board("AMPOULES", "#1b3f8a", "#ffe14a", 160, 1100, 217), 0, 4.2, 1.52); sh.add(mesh(new THREE.PlaneGeometry(1.4, 2.2), sm("#8f5a35"), -1.7, 1.1, 1.52, false)); for (let i = 0; i < 3; i++) { sh.add(sphm(0.36, mb("#fff3b8"), 0.3 + i * 0.95, 1.35, 1.5)); sh.add(cylm(0.16, 0.16, 0.3, sm("#8b93a8"), 0.3 + i * 0.95, 0.9, 1.5, 10)); }
    REF.michS = mkMichel(); REF.michS.scale.setScalar(0.85); REF.michS.position.set(7, 27.2, -18.6); S.add(REF.michS); }
}

// ---------------- éclairages ----------------
let baseKey = [22, 40, 30];
function L(h, hg, hi, k, ki, env, exp, bk) { hemi.color.set(h); hemi.groundColor.set(hg); hemi.intensity = hi; key.color.set(k); key.intensity = ki; scene.environmentIntensity = env; renderer.toneMappingExposure = exp; baseKey = bk; }
function lightPreset(set, mode) {
  const ext = set === "field" ? 95 : set === "foot" ? 34 : 24; if (key.shadow.camera.right !== ext) { Object.assign(key.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 320 }); key.shadow.camera.updateProjectionMatrix(); }
  const outd = !["in", "space", "green"].includes(set);
  REF.base.visible = outd; REF.sky.material.map = mode === "night" ? REF.skyT.night : REF.skyT.day; REF.craters.visible = !["foot", "ice"].includes(set); REF.base.position.x = REF.sky.position.x = X[set]; REF.sky.position.y = set === "space" ? 0 : -8;
  scene.background = new THREE.Color("#1a2566");
  if (mode === "day") L("#e6ebff", "#9a9ec4", 1.0, "#fff3dc", 2.5, 0.35, 0.98, [22, 40, 30]);
  else if (mode === "night") L("#9fb0ff", "#4a5290", 0.95, "#a9baff", 0.9, 0.18, 1.05, [-22, 42, 26]);
  else if (mode === "in") L("#fff3e2", "#b08a68", 1.15, "#ffe6c0", 1.5, 0.45, 1.0, [9, 26, 20]);
  else if (mode === "lamp") L("#8fa0e8", "#3a3a68", 0.5, "#b9c6ff", 0.35, 0.16, 1.05, [9, 26, 20]);
  else if (mode === "dark") L("#7f90e8", "#343a80", 0.62, "#8fa6ff", 0.2, 0.07, 1.0, [9, 26, 20]);
  else if (mode === "serre") L("#ffe3fb", "#b07ab0", 1.1, "#ffe0f4", 1.3, 0.4, 1.0, [6, 30, 16]);
  else L("#dfe6ff", "#6a73b8", 1.0, "#fff3dc", 2.2, 0.35, 1.0, [30, 26, 34]);
}
// ---------------- aides pour les plans ----------------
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
function C(set, p0, l0, p1 = p0, l1 = l0) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const earth = (set, x, y, z, s) => { REF.earth.visible = REF.halo.visible = true; REF.earth.position.set(X[set] + x, y, z); REF.earth.scale.setScalar(s); REF.earth.rotation.set(0.2, 2.2 + NOW * 0.05, 0.25); REF.halo.position.set(X[set] + x, y, z - 1); REF.halo.scale.setScalar(s); };
const earthAt = (sx, sy, dist, s) => { REF.eScr = [sx, sy, dist, s]; earth("home", 0, 0, 0, s); };
const sun = (set, x, y, z, s = 1) => { REF.sun.visible = true; REF.sun.position.set(X[set] + x, y, z); REF.sun.scale.setScalar(s); };
const armsUp = (ch, lt, w = 10) => { ch.arms[0].rotation.set(-2.7, 0, -0.55 - Math.sin(lt * w) * 0.14); ch.arms[1].rotation.set(-2.7, 0, 0.55 + Math.sin(lt * w) * 0.14); };
const hipsArms = (ch) => { ch.arms[0].rotation.set(-0.3, 0, -0.5); ch.arms[1].rotation.set(-0.3, 0, 0.5); };
let NOW = 0;
// ---------------- PLANS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
const only = (...n) => { for (const k of ["house", "dome", "mound", "pump", "hose", "sqm", "dozer", "thermo", "michO"]) REF[k].visible = n.includes(k); REF.cables.visible = false; };
function buildShots() {
  // 1. ACCROCHE — la maison descend du ciel
  const tP = c("poses");
  S(0, "home", "day", 44, C("home", [6, 3.2, 30], [0, 11.5, -6], [4, 3.0, 27], [0, 8.5, -6]), (lt, d) => { only("house"); REF.cables.visible = true; const u = lt / d; REF.house.position.y = lerp(11, 2.6, u); REF.house.rotation.set(Math.sin(lt * 2) * 0.02, Math.sin(lt * 1.3) * 0.05, Math.sin(lt * 2.3) * 0.035); earthAt(0.83, 0.1, 150, 11); put(as, "home", 4.6, 0, 5.5, 0.1); armsUp(as, lt); as.face({ eyes: "sparkle", mouth: "grin" }); });
  S(tP - 0.05, "home", "day", 44, C("home", [-7, 2.6, 23], [0, 6.4, -5], [-5, 3.4, 25], [0, 6.6, -5]), (lt) => { only("house"); REF.cables.visible = lt < 0.75; const h = 0.42; REF.house.position.y = lt < h ? 2.6 * (1 - Math.pow(lt / h, 2)) : 0; const q = lt > h ? Math.exp(-(lt - h) * 7) * Math.sin((lt - h) * 26) * 0.05 : 0; REF.house.scale.set(1 + q, 1 - q, 1 + q); dust("home", 0, -4, lt - h, 40, 6.5, 1.15); earthAt(0.17, 0.1, 150, 11); });
  // 2. les voisins
  S(c("demandes") - 0.15, "field", "day", 50, C("field", [4, 34, 50], [0, 2, -26], [0, 46, 58], [0, 0, -34]), (lt) => { REF.field.H((i, x, z) => { const s = 0.15 + ((i * 17) % 63) / 63 * 1.35, k = seg(lt, s, 0.45); return { y: 60 * (1 - k * k) }; }); for (let i = 0; i < 63; i += 1) { const s = 0.6 + ((i * 17) % 63) / 63 * 1.35, k = lt - s; if (k > 0 && k < 0.7) { const p = REF.field.pos[i]; for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; P.puff.add(X.field + p[0] + Math.cos(a) * (7 + k * 5), 0.8, p[1] + Math.sin(a) * (7 + k * 5), 0.8 * Math.sin((k / 0.7) * 3.14), undefined, undefined, 0, 0, 0, "#c3c6d8"); } } } });
  S(c("voila") - 0.1, "field", "day", 44, C("field", [2, 5.4, 34], [0.3, 6.6, 0], [1.4, 5.0, 30], [0.2, 6.6, 0]), (lt) => { REF.field.H(() => ({})); put(as, "field", 0, 0, 19.5, 0.05); idle(as, lt, 1.4); armsUp(as, lt); talk(as, lt, { eyes: "sparkle", mouth: "grin" }, "laugh"); earth("field", 10, 60, -160, 13); return [{ who: as, up: 1.45, text: "Salut les voisins !", at: 0.2, size: 52 }]; });
  // 3. pas d'air
  S(c("petit") - 0.1, "home", "day", 42, F2(() => me, { d: 7.2, d1: 6.3, yaw: 0.05, dy: 0.1, ly: 0.4 }), (lt) => { only("house"); put(me, "home", 1.2, 0, 4, 0); const k = seg(lt, 0.5, 1.3); tint(me, "#5a7dff", k * 0.85); me.neck.scale.setScalar(1 + k * 0.1 + Math.sin(lt * 20) * 0.008 * k); me.face({ eyes: "wide", mouth: k > 0.3 ? "wobble" : "o", brows: "sad" }); me.arms[0].rotation.set(-2.35, 0, 0.32); me.arms[1].rotation.set(-2.35, 0, -0.32); return [{ tag: "AIR : 0", col: "#ff4b4b", at: 0.7 }]; });
  S(c("fermes") - 0.25, "home", "day", 40, C("home", [-0.6, 4.2, 12], [-2.0, 4.0, -2], [-1.5, 3.9, 9.5], [-2.3, 3.7, -2]), (lt) => { only("house"); REF.house.userData.hinge.rotation.y = -1.75 * (1 - Math.pow(seg(lt, 0.1, 0.36), 2)); const k = lt - 0.46; if (k > 0) { REF.house.position.x = Math.exp(-k * 9) * Math.sin(k * 50) * 0.12; } });
  S(c("remplis") - 0.2, "home", "day", 44, C("home", [5, 6.6, 35], [2.0, 5.8, -3], [4, 6.2, 32], [2.0, 5.8, -3]), (lt, d) => { only("house", "pump", "hose"); const k = clamp(lt / (d * 0.85), 0, 1); const s = 1 + 0.045 * k + Math.sin(lt * 14) * 0.006; REF.house.scale.set(s, s, s); REF.pumpN.rotation.z = 1.2 - 2.4 * k; REF.pump.position.y = Math.abs(Math.sin(lt * 18)) * 0.08; for (let i = 0; i < 7; i++) { const p = REF.hoseC.getPointAt((i / 7 + lt * 0.9) % 1); P.glow.add(X.home + p.x, p.y, p.z, 0.44, 0.44, 0.44, 0, 0, 0, "#7fdcff"); } return [{ tag: `AIR : ${Math.round(k * 100)} %`, col: "#5dff8f", at: 0 }]; });
  // 4. la pression
  S(c("sauf") - 0.1, "home", "day", 44, C("home", [-9, 5, 27], [0, 6, -5], [-6, 5, 25], [0, 6, -5]), (lt) => { only("house"); const s = 1.05 + Math.sin(lt * 9) * 0.015; REF.house.scale.set(s, s, s); const a = 0.5 + Math.abs(Math.sin(lt * 5)) * 0.6, z = seg(lt, 0.35, 0.3) * 1.35; if (z > 0) { for (const y of [2.6, 6.6]) { arrow(X.home - 6.1 - a, y, -2.5, V(-1, 0, 0.15), z); arrow(X.home + 6.1 + a, y, -2.5, V(1, 0, 0.15), z); } arrow(X.home - 2.8, 11.6 + a, -1, V(-0.6, 1, 0), z); arrow(X.home + 2.8, 11.6 + a, -1, V(0.6, 1, 0), z); } return [{ tag: "DEHORS : 0 AIR", col: "#ff4b4b", at: 0.5 }]; });
  S(c("pousse") - 0.2, "home", "day", 42, C("home", [3.5, 5.2, 12], [0.1, 4.4, -1.5], [2.6, 5.0, 9.4], [0, 4.4, -1.5]), (lt) => { only("house", "sqm"); const s = 1.05 + Math.sin(lt * 10) * 0.01; REF.house.scale.set(s, s, s); const k = eout(seg(lt, 0.25, 0.3)); REF.sqm.scale.setScalar(Math.max(k, 0.01)); REF.sqm.position.z = -1.0; const a = Math.abs(Math.sin(lt * 5)) * 0.5; if (lt > 0.8) for (const [x, y] of [[-0.55, 3.7], [0.55, 3.7], [-0.55, 4.8], [0.55, 4.8]]) arrow(X.home + x, y, -0.9 + a, V(x > 0 ? 0.55 : -0.55, y > 4 ? 0.5 : -0.5, 1), 0.95); return [{ tag: lt > c("dix") - c("pousse") + 0.15 ? "1 m² = 10 TONNES" : "1 m²", col: "#ffd84a", at: 0.4 }]; });
  const burst = (lt) => { for (let i = 0; i < 90; i++) { const a = R(i) * 6.283, v = 5 + R(i + 100) * 13, vy = 6 + R(i + 200) * 13, sx = (R(i + 7) - 0.5) * 9, sy = 1 + R(i + 17) * 8, y = Math.max(0.3, sy + vy * lt - 6 * lt * lt), q = R(i + 3); P.box.add(X.home + sx + Math.cos(a) * v * lt, y, -6 + Math.sin(a) * v * lt * 0.9, 0.7 + q * 2, 0.35 + R(i + 33) * 0.9, 0.25, lt * 6 * q, lt * 5 * R(i + 1), i, ["#f7e3c3", "#d9473f", "#ffffff", "#f7e3c3", "#2c6fb0", "#c9b79a"][i % 6]); } corn("home", 0, 4, -6, lt, 90, 17, 0.75); dust("home", 0, -5, lt, 26, 3, 1.6); };
  S(c("eclatent") - 0.12, "home", "day", 46, C("home", [3, 4.4, 27], [0, 6.4, -5], [2, 4.6, 30], [0, 7.4, -5]), (lt) => { const h = 0.16; only(...(lt < h ? ["house"] : [])); if (lt < h) { const s = 1.06 + (lt / h) * 0.22; REF.house.scale.set(s, s, s); } else { burst(lt - h); if (lt < h + 0.12) P.star.add(X.home, 6, 2, 11 * (0.6 + (lt - h) * 4), undefined, 1, 0, 0, 0.3, "#fff3b8"); } });
  S(c("popcorn") - 0.18, "field", "day", 50, C("field", [6, 26, 44], [0, 3, -14], [2, 30, 50], [0, 4, -18]), (lt) => { const T = (i) => 0.05 + ((i * 23) % 63) / 63 * 0.75; REF.field.H((i) => (lt < T(i) ? { s: 1 + 0.18 * seg(lt, T(i) - 0.15, 0.15) } : null)); for (let i = 0; i < 28; i++) { const k = lt - T(i), p = REF.field.pos[i]; if (k > 0) corn("field", p[0], 4, p[1], k, 9, 19, 1.7, i * 9); } });
  // 5. les dômes
  S(c("reconstruis") - 0.3, "home", "day", 44, C("home", [7, 7, 25], [0, 4.4, -5], [-3, 6.4, 23], [0, 4.2, -5]), (lt, d) => { only("dome"); REF.dome.userData.build(clamp(lt / (d * 0.86), 0, 1)); put(as, "home", 2.9, 0, 6.6, -0.5); idle(as, lt); as.arms[0].rotation.set(-1.1 + Math.sin(lt * 9) * 0.3, 0, -0.1); as.arms[1].rotation.set(-1.1 - Math.sin(lt * 9) * 0.3, 0, 0.1); as.face({ eyes: "open", mouth: "open", brows: "up", look: [-0.6, -0.4] }); });
  S(c("bien") - 0.1, "field", "day", 48, C("field", [-5, 15, 40], [0, 3, -10], [3, 11, 34], [0, 3.4, -14]), (lt) => { REF.field.D((i) => { const k = seg(lt, ((i * 11) % 63) / 63 * 0.4, 0.3); return { s: k >= 1 ? 1 : k * (1.35 - 0.35 * k) }; }); });
  S(c("tres") - 0.1, "home", "day", 42, F2(() => as, { d: 7.0, d1: 6.3, yaw: 0.55, dy: 0.15, ly: 0.55 }), (lt) => { only("dome"); put(as, "home", 3.4, 0, 2.6, -0.4); idle(as, lt); as.arms[0].rotation.set(-1.75 + Math.max(0, Math.sin(lt * 17)) * 0.3, 0, -0.35); as.face({ eyes: "happy", mouth: "grin" }); return [{ who: as, up: 1.45, text: "Toc toc !", at: 0.12, size: 58 }]; });
  // 6. la gravité
  S(c("cette") - 0.1, "home", "day", 44, C("home", [-6, 4.4, 25], [0, 4.6, -4], [-3, 4.4, 22], [0, 4.6, -4]), (lt) => { only("dome"); const a = Math.abs(Math.sin(lt * 5)) * 0.5; for (let i = 0; i < 7; i++) { const t = 0.2 + (i / 6) * 2.74, r = 6.9 + a; arrow(X.home + Math.cos(t) * r, 0.8 + Math.sin(t) * r, -5, V(Math.cos(t), Math.sin(t), 0), 1.1, "#5dff8f"); } put(as, "home", 0, 0, 6.5, 0); as.arms[1].rotation.set(-2.5, 0, 0.5); as.arms[0].rotation.set(-0.3, 0, -0.5); as.face({ eyes: "happy", mouth: "grin" }); });
  S(c("mais") - 0.1, "in", "in", 44, C("in", [1.6, 5.4, 18], [0.5, 4.0, 0.6], [1.2, 5.2, 15.6], [0.5, 4.2, 0.6]), (lt) => { REF.scale.visible = true; put(me, "in", -0.6, 0.5, 1.4, 0.06); idle(me, lt); const k = lt > c("six") - c("mais"); REF.scM.map = REF.scT[k ? 1 : 0]; me.face(k ? { eyes: "sparkle", mouth: "grin", brows: "up", look: [0.6, 0] } : { eyes: "open", mouth: "o", look: [0.7, 0.2] }); if (k) armsUp(me, lt); });
  const cog = c("cognes") - c("sautes") + 0.15, jy = (k) => (k < 0 ? 0 : k < cog ? 3.1 * Math.sin((k / cog) * 1.5708) : Math.max(0, 3.1 - 1.6 * (k - cog) * (k - cog) - 0.4 * (k - cog)));
  S(c("sautes") - 0.1, "in", "in", 46, C("in", [0.8, 3.6, 17], [0, 4.4, 0], [0.4, 3.6, 16], [0, 5.8, 0]), (lt) => { put(me, "in", 0, jy(lt - 0.1), 0.6, 0); armsUp(me, lt, 6); me.arms[0].rotation.set(-0.5, 0, -1.2); me.arms[1].rotation.set(-0.5, 0, 1.2); me.legs[0].rotation.x = -0.5; me.legs[1].rotation.x = 0.5; me.face({ eyes: "happy", mouth: "laugh" }); });
  S(c("cognes") - 0.05, "in", "in", 44, C("in", [0.8, 5.0, 14.5], [0, 8.4, 0.4], [0.5, 5.0, 15.5], [0, 7.6, 0.4]), (lt) => { const k = lt - 0.2; put(me, "in", 0, jy(cog + k), 0.6, 0); me.arms[0].rotation.set(-0.4, 0, -1.0); me.arms[1].rotation.set(-0.4, 0, 1.0); me.face(k < 0 ? { eyes: "happy", mouth: "laugh" } : { eyes: "squint", mouth: "wobble", brows: "sad" }); me.hips.scale.y = k > 0 ? 1 - 0.12 * Math.exp(-k * 9) : 1; if (k > 0) for (let i = 0; i < 5; i++) { const a = i * 1.2566 + lt * 5; P.star.add(X.in + Math.cos(a) * 1.7, me.root.position.y + 5.2, 0.6 + Math.sin(a) * 1.7, 0.3, 0.3, 0.3, 0, lt * 3, 0, "#ffe14a"); } return [{ who: me, up: 1.55, text: "BONG !", at: 0.2, size: 74 }]; });
  S(c("mets") - 0.15, "in", "in", 40, C("in", [2.6, 2.6, 10.5], [0, 1.4, 0.6], [1.8, 2.0, 8.4], [0, 0.9, 0.6]), (lt) => { put(me, "in", 0, 0, 0.6, 0.1); me.extras.lead.visible = true; for (const i of [0, 1]) { const k = (lt * 2.3 + i * 0.5) % 1; me.legs[i].rotation.x = -Math.max(0, Math.sin(k * 6.283)) * 0.55; } me.arms[0].rotation.x = Math.sin(lt * 14) * 0.2; });
  // 7. la température
  S(c("dehors", 2) - 0.1, "home", "day", 44, C("home", [2.6, 4.6, 21], [1.1, 5.0, 0], [2.2, 4.4, 18.5], [1.1, 5.0, 0]), (lt, d) => { only("dome", "thermo"); hemi.color.set("#ffd9a8"); key.color.set("#ffcf8a"); key.intensity = 3.0; sun("home", -7, 34, -100, 0.75); const k = seg(lt, 0.4, d - 0.9); REF.thermo.position.set(3.7, 0, 3.6); REF.merM.color.set("#ff3b3b"); REF.mer.scale.y = lerp(1.6, 5.6, eout(k)); put(as, "home", -0.6, 0, 3.6, 0.08); as.red(k * 0.8); as.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); as.neck.rotation.z = Math.sin(lt * 3) * 0.1; as.arms[0].rotation.x = Math.sin(lt * 12) * 0.12 - 0.3; for (let i = 0; i < 6; i++) { const q = (lt * 1.3 + i / 6) % 1; P.glow.add(X.home - 0.6 + (i % 2 ? 1.7 : -1.7) + Math.sin(i * 2) * 0.3, 6.2 - q * 2.5, 4.4, 0.14 * (1 - q * 0.5), 0.2, 0.14, 0, 0, 0, "#8fe0ff"); } return [{ tag: `+${Math.round(k * 120)} °C`, col: "#ff6a3b", at: 0.25 }]; });
  S(c("moins", 2) - 0.12, "home", "night", 44, C("home", [2.2, 4.4, 18.5], [1.1, 5.0, 0], [2.6, 4.6, 20], [1.1, 5.0, 0]), (lt, d) => { only("dome", "thermo"); const k = seg(lt, 0, d - 0.6); REF.thermo.position.set(3.7, 0, 3.6); REF.merM.color.set("#5ac8ff"); REF.mer.scale.y = lerp(5.6, 0.35, eout(k)); put(as, "home", -0.6, 0, 3.6, 0.08); as.root.position.x += Math.sin(lt * 60) * 0.03; tint(as, "#6fb4ff", 0.75); as.extras.ice.visible = lt > 0.45; as.face({ eyes: "wide", mouth: "wobble", brows: "up" }); as.arms[0].rotation.set(-0.3, 0, -0.12); as.arms[1].rotation.set(-0.3, 0, 0.12); return [{ tag: `−${Math.round(k * 170)} °C`, col: "#7fd8ff", at: 0 }]; });
  S(c("nuit", 2) - 0.25, "field", "night", 48, C("field", [3, 12, 38], [0, 10, -20], [1, 11, 34], [0, 11, -20]), (lt, d) => { REF.field.D(() => ({})); REF.sky.rotation.y = lt * 0.35; earth("field", lerp(-26, 26, lt / d), 92, -190, 12); return [{ tag: `NUIT : JOUR ${1 + Math.min(13, Math.floor((lt / (d * 0.85)) * 14))}`, col: "#ffd84a", at: 0.1 }]; });
  S(c("enterres") - 0.3, "home", "day", 46, C("home", [6, 9, 31], [-1.0, 4.2, -2], [2, 8, 29], [-1.0, 4.2, -2]), (lt, d) => { only("dome", "mound", "dozer"); const k = clamp(lt / d, 0, 1); REF.mound.visible = true; REF.mound.scale.set(1, Math.max(0.02, eio(seg(lt, 0.15, d - 0.4)) * 1.0), 1); REF.dozer.position.set(-4.6, 0, lerp(13, 5.6, eout(k))); REF.dozer.rotation.y = -0.5; const px = X.home - 4.6 + 2.4, pz = REF.dozer.position.z - 5.2; for (let i = 0; i < 12; i++) P.puff.add(px + (R(i) - 0.5) * 5, 0.4 + R(i + 4) * 0.9, pz + (R(i + 8) - 0.5) * 1.6, 0.4 + R(i + 2) * 0.5, undefined, undefined, 0, 0, 0, "#b4b7c9"); for (let i = 0; i < 34; i++) { const q = (lt * 1.1 + R(i)) % 1; P.puff.add(X.home + lerp(-3.4, (R(i + 5) - 0.5) * 12, q), 1 + Math.sin(q * 3.14) * 10 + q * 3, lerp(2, -6, q), 0.12 + R(i + 1) * 0.24, undefined, undefined, 0, 0, 0, "#a3a7bd"); } });
  S(c("sous") - 0.1, "field", "day", 48, C("field", [-4, 24, 42], [0, 1, -14], [2, 17, 38], [0, 2, -14]), (lt) => { REF.field.D((i) => ({})); REF.field.M((i) => { const k = eio(seg(lt, ((i * 7) % 63) / 63 * 0.45, 0.4)); return { s: 1, sy: Math.max(0.01, k) }; }); });
  S(c("parfait") - 0.1, "home", "day", 42, F2(() => as, { d: 6.6, d1: 6.0, yaw: -0.1, dy: 0.1, ly: 0.55 }), (lt) => { only("dome", "mound"); put(as, "home", 1.4, 0, 4.6, 0); idle(as, lt); hipsArms(as); as.face({ eyes: "happy", mouth: "grin" }); return [{ who: as, up: 1.45, text: "Parfait !", at: 0.08, size: 58 }]; });
  // 8. Michel
  S(c("maintenant") - 0.5, "in", "dark", 42, F2(() => me, { d: 6.6, d1: 5.6, yaw: 0, dy: 0.1, ly: 0.35 }), (lt) => { REF.wallM.color.set("#3f4a94"); put(me, "in", -0.6, 0, 1.2, 0.05); idle(me, lt); me.faceMat.emissiveIntensity = 1.6; const b = lt % 0.8 < 0.1; me.face(b ? { eyes: "closed", mouth: "flat" } : { eyes: "wide", mouth: "wobble", look: [Math.sin(lt * 3) * 1.6, 0] }); return [{ who: me, up: 1.15, text: "Euh… allô ?", at: 0.7, size: 54 }]; });
  const tl = c("lampadaire") - c("installes") + 0.3;
  S(c("installes") - 0.2, "in", "lamp", 46, C("in", [1.0, 5.4, 20], [1.0, 4.8, 0], [1.0, 5.2, 18], [1.1, 4.8, 0]), (lt) => { const on = lt > tl; if (!on) { REF.wallM.color.set("#46508f"); L("#6f80d8", "#2a2f66", 0.42, "#8fa6ff", 0.2, 0.08, 1.0, [9, 26, 20]); me.faceMat.emissiveIntensity = 1.3; } REF.michI.visible = true; REF.michI.userData.set(on, on ? "open" : "blink"); REF.michI.position.y = on ? 0 : Math.max(0, 6 * (1 - seg(lt, 0, 0.32) ** 2)); put(me, "in", -1.2, 0, 1.0, 0.25); idle(me, lt); if (on) armsUp(me, lt); me.face(on ? { eyes: "sparkle", mouth: "grin", look: [0.6, -0.4] } : { eyes: "wide", mouth: "o", look: [1, -0.4] }); });
  S(c("l'appelles") - 0.15, "in", "lamp", 40, C("in", [2.6, 6.0, 11], [3.5, 6.9, -0.6], [3.0, 6.3, 8.6], [3.55, 7.0, -0.6]), (lt) => { REF.michI.visible = true; const f = lt < 0.7 ? (lt % 0.7 > 0.45 && lt < 0.6 ? "blink" : "open") : "happy"; REF.michI.userData.set(true, f, 45); REF.michI.userData.hd.rotation.z = Math.sin(lt * 4) * 0.06; return [{ at: 0.35, text: "Bonjour.", size: 60, pt: [X.in + 3.6, 7.9, 0] }]; });
  // 9. boire, manger, pizza
  S(c("pour") - 0.1, "ice", "day", 44, C("ice", [2.4, 5.6, 22], [-0.7, 3.8, -2], [1.4, 4.8, 18], [-0.6, 3.6, -1.5]), (lt, d) => { const k = seg(lt, 0.3, d - 0.4); REF.iceB.scale.set(1 - 0.35 * k, 1 - 0.55 * k, 1 - 0.35 * k); REF.iceB.position.y = 3.25 - 1.1 * k; REF.water.scale.y = 0.05 + 0.95 * k; for (let i = 0; i < 5; i++) { const q = (lt * 2.6 + i / 5) % 1; P.glow.add(X.ice + 1.5, 2.6 - q * 2.2 * (1 - k * 0.5), 1.0, 0.13, 0.2, 0.13, 0, 0, 0, "#5ac0ff"); } for (let i = 0; i < 8; i++) { const q = (lt * 0.8 + i / 8) % 1; P.puff.add(X.ice + (R(i) - 0.5) * 4, 4.6 + q * 4, -4, 0.45 * Math.sin(q * 3.14), undefined, undefined, 0, 0, 0, "#eef6ff"); } put(as, "ice", -3.6, 0, 0.6, 0.5); idle(as, lt); as.face({ eyes: "open", mouth: "smile", look: [0.8, 0] }); });
  S(c("pour", 2) - 0.1, "green", "serre", 46, C("green", [0, 5.4, 15], [0, 3.6, -8], [0, 4.6, 9], [0, 3.4, -10]), (lt, d) => { for (const t of REF.toms) t.scale.setScalar(Math.max(0.01, eout(seg(lt, 0.3 + t.userData.d, 0.5)) * 1.1)); put(me, "green", 0, 0, -2.5, 0); idle(me, lt); armsUp(me, lt); me.face({ eyes: "happy", mouth: "grin" }); });
  S(c("mais", 2) - 0.1, "in", "in", 42, C("in", [0.7, 6.0, 13.5], [0, 4.8, 1.2], [0.4, 5.8, 12], [0, 4.8, 1.2]), (lt) => { REF.plate.visible = REF.table.visible = true; put(me, "in", 0, 0, 0.2, 0); idle(me, lt, 0.6); me.neck.rotation.x = 0.1; me.face({ eyes: "sad", mouth: "frown", brows: "sad", look: [0, 0.9] }); return [{ who: me, up: 1.15, text: "Encore des tomates…", at: 0.15, size: 50 }]; });
  S(c("commandes") - 0.25, "in", "in", 42, C("in", [1.0, 5.8, 13.2], [0.75, 4.9, 0.6], [0.9, 5.7, 12.0], [0.75, 4.9, 0.6]), (lt) => { put(me, "in", 0, 0, 0.6, 0); idle(me, lt); me.arms[1].rotation.set(-2.15, 0, 0.12); me.extras.phone.visible = true; talk(me, lt, { eyes: "sparkle", mouth: "grin", look: [0.6, 0.2] }, "laugh"); return [{ who: me, up: 1.15, text: "Une pizza !", at: 0.12, size: 60 }]; });
  S(c("livraison") - 0.12, "space", "space", 46, C("space", [0, 0, 36], [0, 0, -16], [1, 2, 34], [0.6, 1.5, -16]), (lt, d) => { const k = clamp(lt / d, 0, 1), a = V(-5.5, -11, -12), b = V(5.6, 15, -14), m = V(-5, 5, -8), q = new THREE.QuadraticBezierCurve3(a, m, b), p = q.getPoint(k), t = q.getTangent(k); REF.rkS.visible = true; REF.rkS.position.copy(p); REF.rkS.scale.setScalar(1.25); REF.rkS.quaternion.setFromUnitVectors(UP, t.normalize()); REF.rkS.userData.noz(lt, true); return [{ tag: `JOUR ${Math.min(3, 1 + Math.floor(k * 3))}`, col: "#ffd84a", at: 0 }]; });
  S(c("elle") - 0.08, "in", "in", 42, C("in", [1.2, 6.8, 13.5], [0, 4.9, 1.2], [0.7, 6.2, 12], [0, 4.8, 1.2]), (lt) => { REF.pizza.visible = REF.table.visible = true; put(me, "in", 0, 0, 0.1, 0); idle(me, lt, 0.5); me.root.position.x += lt > 0.4 ? Math.sin(lt * 55) * 0.02 : 0; me.neck.rotation.x = 0.12; tint(me, "#8fc4ff", seg(lt, 0.3, 0.6) * 0.5); me.face({ eyes: "wide", mouth: "wobble", brows: "sad", look: [0, 0.9] }); return [{ who: me, up: 1.25, text: "Brrr !", at: 0.4, size: 64 }]; });
  // 10. la ville
  S(c("alors", 3) - 0.1, "port", "day", 46, C("port", [-5, 3.4, 33], [0.4, 9.5, -6], [-3, 3.2, 31], [0.4, 10.5, -6]), (lt) => { const k = Math.max(0, lt - 0.75); REF.rkP.position.y = 7.2 + 5 * k * k; REF.rkP.userData.noz(lt, lt > 0.35); dust("port", 0, -5, lt - 0.35, 44, 4, 1.6, 0.8); });
  const pop = (S_, lt) => { const k = seg(lt, 0, 0.28); SETS[S_].scale.set(1, k >= 1 ? 1 : Math.max(0.02, k * (1.5 - 0.5 * k)), 1); };
  S(c("boulangerie") - 0.2, "bak", "day", 46, C("bak", [2.4, 5, 25], [0, 5.4, -3], [1.4, 4.8, 23], [0, 5.4, -3]), (lt) => { pop("bak", lt); put(n1, "bak", 1.9, 0, 4.2, 0); idle(n1, lt); armsUp(n1, lt); n1.face({ eyes: "happy", mouth: "grin" }); });
  S(c("ecole") - 0.2, "ecole", "day", 46, C("ecole", [-2.4, 5, 25], [0, 5.4, -3], [-1.4, 4.8, 23], [0, 5.4, -3]), (lt) => { pop("ecole", lt); for (const [ch, x, s] of [[n2, -2.4, 0.72], [n1, 0, 0.62], [as, 2.4, 0.68]]) { put(ch, "ecole", x, 0, 4.4, 0, s); idle(ch, lt); ch.root.position.y = Math.abs(Math.sin(lt * 5 + x)) * 0.6; ch.face({ eyes: "happy", mouth: "grin" }); } });
  const kick = c("foot") - c("terrain") + 0.15;
  S(c("terrain") - 0.15, "foot", "day", 48, C("foot", [6, 7, 26], [0, 3.4, -2], [4.5, 5.6, 22], [0, 4.6, -2]), (lt) => { put(as, "foot", -0.9, 0.2, 5.6, Math.PI - 0.25); const k = lt - kick; as.legs[1].rotation.x = k < 0 ? 0.9 * seg(lt, kick - 0.35, 0.3) : lerp(-1.5, 0, seg(k, 0.15, 0.5)); as.arms[0].rotation.x = -0.6; as.arms[1].rotation.x = 0.6; put(n1, "foot", -5.4, 0.2, -5, 0.35); put(n2, "foot", 4.8, 0.2, -7, -0.35); for (const n of [n1, n2]) { idle(n, lt); n.face({ eyes: "wide", mouth: "open", look: [0, k > 0 ? -1 : 0] }); if (k > 0) n.neck.rotation.x = -0.35 * seg(k, 0, 0.4); } REF.ball.position.set(-0.4, k < 0 ? 0.95 : 0.95 + 22 * k, k < 0 ? 3.6 : 3.6 - 8 * k); REF.ball.rotation.x = -Math.max(0, k) * 9; });
  S(c("ballon") - 0.15, "foot", "day", 46, C("foot", [2, 26, 16], [0, 33, -6], [1.5, 38, 14], [0, 43, -6]), (lt) => { REF.ball.position.set(0, 31 + 14 * lt - 3 * lt * lt, -4); REF.ball.rotation.set(-lt * 6, lt * 2, 0); earth("foot", -14, 98, -100, 14); });
  S(c("fois", 3) - 0.1, "foot", "day", 46, C("foot", [0.5, 5.6, 26], [0, 5.6, 0], [0.3, 5.2, 21], [0, 5.4, 0]), (lt, d) => { for (const [ch, x, z] of [[n1, -3.7, 1.2], [as, 0, 2.4], [n2, 3.7, 1.2]]) { put(ch, "foot", x, 0.2, z, 0); idle(ch, lt); ch.neck.rotation.x = -0.28; ch.face({ eyes: ch === as ? "squint" : "open", mouth: "flat", look: [0, -1] }); } as.arms[0].rotation.set(-0.25, 0, -0.45); as.arms[1].rotation.set(-0.25, 0, 0.45); n2.legs[1].rotation.x = -Math.max(0, Math.sin(lt * 9)) * 0.22; REF.ball.position.set(1.7, Math.max(0.95, 24 - Math.max(0, lt - 0.9) * 24 / Math.max(0.2, d - 1.15)), 3.2); return [{ who: as, up: 1.45, text: "…", at: 0.25, size: 70 }]; });
  // 11. la Terre
  S(c("soir", 2) - 0.45, "home", "night", 46, C("home", [5, 4.6, 24], [0.4, 4.6, -3], [3.4, 4.4, 20], [0.4, 4.8, 0]), (lt, d) => { only("dome", "mound", "michO"); REF.michO.position.set(4.3, 0, 2.2); REF.michO.userData.set(true, "happy", 40); REF.dome.userData.leaf.rotation.y = -1.9 * eout(seg(lt, 0, 0.35)); put(as, "home", 0, 0, lerp(1.6, 6.2, lt / d), 0); walk(as, lt, 0.8); as.face({ eyes: "open", mouth: "smile" }); });
  S(c("leves") - 0.2, "home", "night", 46, C("home", [1.2, 4.6, 24], [0, 8.4, 0], [0.8, 4.4, 22], [0, 11.5, 0]), (lt, d) => { only(); earth("home", 0, 34, -72, 13.5); put(as, "home", 0, 0, 7.5, Math.PI); idle(as, lt); as.neck.rotation.x = -0.35 * eout(seg(lt, 0, 0.5)); });
  S(c("si") - 0.08, "home", "night", 44, C("home", [0, 5.6, 0], [0, 9.4, -20], [0, 5.6, 0], [0, 9.4, -20]), (lt) => { only(); earth("home", 0, 28.5, -120, 9); const k = eio(seg(lt, 0.2, c("cacher") - c("si") + 0.1)); REF.hand.visible = true; const dir = V(0, 22.9, -120).normalize(), p = V(X.home, 5.6, 0).addScaledVector(dir, 5.2); REF.hand.position.copy(p).add(V(lerp(1.2, 0, k), lerp(-3.4, -0.12, k) + Math.sin(lt * 3) * 0.02, 0)); REF.hand.rotation.set(0.18, 0, lerp(-0.3, 0, k)); REF.hand.scale.setScalar(1.35); });
  // 12. Luna-Ville, puis la panne
  S(c("bienvenue") - 0.08, "field", "night", 48, C("field", [0, 7, 40], [0, 5, -16], [0, 26, 48], [0, 6, -26]), (lt) => { REF.field.D(() => ({})); REF.field.M(() => ({})); REF.field.lit(1); earth("field", 0, 60, -190, 12); for (let r = 0; r < 9; r++) for (let q = 0; q < 6; q++) { const x = (q - 2.5) * 17, z = 16 - r * 19; P.box.add(X.field + x, 2.2, z, 0.28, 4.4, 0.28, 0, 0, 0, "#2b3040"); P.glow.add(X.field + x, 4.9, z, 0.62, 0.62, 0.62, 0, 0, 0, "#ffe9a0"); } return [{ tag: "63 MAISONS", col: "#ffd84a", at: 0.55 }]; });
  S(c("enfin") - 0.3, "in", "lamp", 44, C("in", [1.9, 5.8, 20], [1.3, 4.5, 0], [1.6, 5.4, 18], [1.3, 4.6, 0]), (lt) => { REF.michI.visible = true; REF.michI.userData.set(true, "happy", 55); REF.chair.visible = true; sitOn(me, REF.chair, 0, 1, 0.45); me.arms[0].rotation.set(-0.5, 0, -0.18); me.arms[1].rotation.set(-0.5, 0, 0.18); me.neck.rotation.z = Math.sin(lt * 2) * 0.06; me.face({ eyes: "happy", mouth: "smile", blush: true }); return [{ who: me, up: 1.15, text: "Ahhh…", at: 0.3, size: 56 }]; });
  const flick = (k) => Math.sin(k * 61) + Math.sin(k * 37) > -0.3;
  S(c("enfin", 2) - 0.1, "in", "lamp", 42, C("in", [2.6, 6.0, 13], [3.4, 6.6, -0.6], [3.0, 6.2, 9], [3.5, 6.9, -0.6]), (lt) => { REF.michI.visible = true; const on = lt < 0.35 || flick(lt); REF.michI.userData.set(on, "worry", 45); if (!on) L("#6f80d8", "#2a2f66", 0.5, "#8fa6ff", 0.25, 0.08, 1.0, [9, 26, 20]); REF.michI.userData.hd.rotation.z = Math.sin(lt * 40) * 0.02; });
  const tg = c("griller") - c("michel", 2) + 0.1;
  S(c("michel", 2) - 0.08, "in", "lamp", 40, C("in", [3.2, 6.2, 9], [3.55, 6.9, -0.6], [3.3, 6.2, 8.2], [3.58, 6.9, -0.6]), (lt) => { REF.michI.visible = true; const off = lt > tg, on = !off && flick(lt * 1.3); REF.michI.userData.set(on, off ? "x" : "worry", 50); if (!on) L("#7f90e0", "#2a2f66", off ? 0.62 : 0.5, "#8fa6ff", 0.35, 0.1, 1.0, [9, 26, 20]); if (off) { REF.wallM.color.set("#5a65a8"); const k = lt - tg; REF.michI.userData.hd.rotation.x = 0.2 * eout(seg(k, 0, 0.3)); for (let i = 0; i < 9; i++) { const q = clamp(k / 0.7, 0, 1), a = i * 0.7; if (q < 1) P.star.add(X.in + 3.6 + Math.cos(a) * q * 3, 5.4 + Math.sin(a) * q * 2.4, 0.9, 0.22 * (1 - q), undefined, undefined, 0, 0, a, "#ffe14a"); } return [{ text: "BZZT !", at: tg, size: 74, pt: [X.in + 3.6, 8.1, 0] }]; } });
  const tk = c("trois", 2) - c("magasin") + 0.2;
  S(c("magasin") - 0.25, "space", "space", 46, (u) => { const w = eio(clamp((NOW - c("magasin")) / (c("mille") - c("magasin")), 0, 1)); return { pos: V(X.space + lerp(-6, 0.4, w), lerp(-7, 6, w), lerp(12, 42, w)), look: V(X.space + lerp(-7, 0.4, w), lerp(-7.6, 9, w), -16) }; }, (lt, d) => { REF.shop.visible = REF.michS.visible = true; REF.michS.userData.set(false, "x"); const k = seg(lt, tk, c("mille") - c("trois", 2) + 0.4), a = V(-5.6, -5.5, -13), b = V(6.4, 29, -15), q = new THREE.QuadraticBezierCurve3(a, V(-6, 14, -10), b), n = 34; for (let i = 0; i <= n * k; i++) { const p = q.getPoint(i / n); P.glow.add(X.space + p.x, p.y, p.z, 0.24, 0.24, 0.24, 0, 0, 0, "#ffd84a"); } return [{ tag: `${Math.round(k * 384).toString()} 000 KM`.replace(/^0 000/, "0"), col: "#ffd84a", at: tk - 0.1 }]; });
  S(c("abonnetoi") - 0.12, "in", "dark", 42, C("in", [0.9, 5.6, 19.5], [0.8, 5.0, 0], [0.9, 5.4, 17.5], [0.8, 5.1, 0]), (lt, d) => { REF.wallM.color.set("#5a65a8"); L("#8f9fe8", "#33387a", 0.55, "#9fb4ff", 0.3, 0.1, 1.0, [9, 26, 20]); const on = lt > d - 0.32; REF.michI.visible = true; REF.michI.position.set(3.2, 0, 0.2); REF.michI.userData.set(on, on ? "happy" : "x", 60); REF.torchL.intensity = 34; REF.torchL.position.set(-1.6, 5.4, 5.2); put(me, "in", -0.6, 0, 1.4, 0.1); idle(me, lt); me.arms[0].rotation.set(-1.35, 0, 0.12); me.extras.torch.visible = true; me.arms[1].rotation.set(-2.65, 0, 0.4 + Math.sin(lt * 9) * 0.2); talk(me, lt, { eyes: "open", mouth: "grin", brows: "up" }, "laugh"); return [{ who: me, up: 1.15, text: "Abonne-toi !", at: 0.08, size: 66 }]; });
  SH.sort((a, b) => a.t - b.t);
}
function F2(get, o) { return (u) => F(get(), o)(u); }
// ---------------- sous-titres (mots importants en jaune) ----------------
const CAP = { lune: "Lune", michel: "Michel", terre: "Terre", "luna-ville": "Luna-Ville" };
const KEYW = /maison|lune|voisins|quartier|probleme|d'air|fermes|remplis|dehors|pousse|metre|tonnes|eclatent|pop-corn|domes|solides|tiennent|six fois|sautes|plafond|plomb|cent|vingt|soixante|jour|nuit|semaines|enterres|poussiere|parfait|noir|lampadaire|michel|boire|glace|manger|tomates|craques|pizza|trois|froide|port|boulangerie|ecole|foot|ballon|redescendre|yeux|terre|petite|cacher|pouce|bienvenue|calme|presque|griller|ampoule|mille|kilometres|abonne/;
const groups = [];
{
  let cur = []; const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const flush = () => { if (cur.length) { const text = cur.map((w) => w.t).join(" "); groups.push({ s: cur[0].s, text, k: KEYW.test(plain(text)) && !(groups.length > 1 && groups.at(-1).k && groups.at(-2).k) }); } cur = []; };
  for (const w of W) { const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»]/g, "").trim(), low = clean.toLowerCase(), t = CAP[low] || low; if (cur.length && (cur.map((q) => q.t).join(" ") + " " + t).length > 21) flush(); cur.push({ s: w.s, t }); if (/[.,!?;:«»]$/.test(raw) || cur.length >= 3) flush(); }
  flush();
}
const capEl = document.getElementById("cap"), tagEl = document.getElementById("tag");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; capEl.className = g && g.k ? "k" : ""; }


const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
// ---------------- rendu ----------------
let ready = false;
const popS = (k) => (k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1);
function resetAll() {
  for (const p of POOLS) p.reset();
  for (const ch of CH) { ch.reset(); ch.root.visible = false; ch.neck.scale.setScalar(1); ch.hips.scale.setScalar(1); ch.faceMat.emissiveIntensity = 0.3; }
  REF.earth.visible = REF.halo.visible = REF.sun.visible = REF.hand.visible = false; REF.sky.rotation.y = 0; REF.eScr = null; REF.halo.quaternion.identity();
  REF.house.position.set(0, 0, -6); REF.house.rotation.set(0, 0, 0); REF.house.scale.setScalar(1); REF.house.userData.hinge.rotation.y = 0;
  REF.dome.userData.build(1); REF.dome.userData.leaf.rotation.y = 0; REF.mound.scale.setScalar(1); REF.pump.position.y = 0;
  REF.field.H(null); REF.field.D(null); REF.field.M(null); REF.field.lit(0);
  REF.wallM.color.set("#e9eefb"); REF.ptM.map = NOW > cue("parfait") ? REF.ptDirt : REF.ptSpace;
  for (const k of ["pizza", "plate", "table", "scale", "michI", "chair", "rkS", "shop", "michS"]) REF[k].visible = false;
  REF.michI.position.set(3.6, 0, -0.6); REF.michI.userData.hd.rotation.set(0, 0, 0); REF.torchL.intensity = 0;
  for (const m of [REF.michI, REF.michO, REF.michS]) m.userData.li.intensity = 0;
}
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001); NOW = t;
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const k in SETS) SETS[k].visible = k === sh.set;
  resetAll(); lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  for (const ch of CH) if (ch.root.visible) ch.root.updateMatrixWorld(true);
  const cm = sh.cam(eio(clamp(lt / d, 0, 1)));
  camera.fov = sh.fov; camera.position.copy(cm.pos); camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (REF.eScr) { const [ex, ey, ed, es] = REF.eScr; const q = V(ex * 2 - 1, 1 - ey * 2, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(ed).add(camera.position); REF.earth.position.copy(q); REF.halo.position.copy(q).addScaledVector(q.clone().sub(camera.position).normalize(), es * 0.3); REF.halo.quaternion.copy(camera.quaternion); }
  const kz = sh.set === "field" ? -30 : sh.set === "foot" ? -4 : -1, kx = X[sh.set], ks = sh.set === "field" ? 2.4 : 1.4;
  key.target.position.set(kx, 0, kz); key.position.set(kx + baseKey[0] * ks, baseKey[1] * ks, kz + baseKey[2] * ks); key.target.updateMatrixWorld();
  composer.render();
  let n = 0, tag = null;
  for (const b of res) {
    if (b.tag) { tag = b; continue; } if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at, p = project(b.pt ? V(...b.pt) : headC(b.who).add(V(0, (b.up || 1.05) * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100, x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${popS(k)})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  if (tag) { const k = popS(lt - tag.at); tagEl.textContent = tag.tag; tagEl.style.borderColor = tag.col; tagEl.style.opacity = k ? 1 : 0; tagEl.style.transform = `translateX(-50%) scale(${k})`; } else tagEl.style.opacity = 0;
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await Promise.all([document.fonts.load("800 40px Montserrat"), document.fonts.load("900 40px Montserrat")]);
  buildChars(); buildPools(); await buildSets(); buildShots();
  await document.fonts.ready;
  ready = true; window.__shotMids = SH.map((s, i) => s.t + ((SH[i + 1] ? SH[i + 1].t : DUR) - s.t) * 0.6);
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})().catch((e) => { console.error("EP", e.stack); });
