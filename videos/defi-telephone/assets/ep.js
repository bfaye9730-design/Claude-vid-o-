// ÉPISODE « SI TON TÉLÉPHONE FAIT ÇA, TU ES ÉLIMINÉ ». Moteur : plateau de jeu à trappes.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex } from "./world.js";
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
const crown = (g, w) => { g.fillStyle = "#ffe04a"; g.beginPath(); g.moveTo(84, 128); g.lineTo(78, 78); g.lineTo(106, 102); g.lineTo(128, 66); g.lineTo(150, 102); g.lineTo(178, 78); g.lineTo(172, 128); g.closePath(); g.fill(); FONT(g, 800, 38); g.textAlign = "center"; g.fillText("MAIRE", w / 2, 180); };
let me, PL = [], CH = [];
const HC = ["#1d1512", "#6b3420", "#e0b050", "#3b2414", "#d9622b", "#2b2b38"], SK = ["#f1d9bf", "#8a5a3c", "#f7d3b5", "#c98f63", "#5f3b28"], HS = ["short", "pigtails", "curly", "bun", "spiky", "long", "slick"];
const CO = ["#ff5d73", "#ffc93c", "#4cc9f0", "#7bd88f", "#ff9f45", "#f28ad0", "#5b8def", "#f5f1e6"], PA = ["#26335c", "#3a3f55", "#6a4a3a", "#2f6b5a", "#4a5fb0"], TX = ["GG", "WOW", "★", "OK", "7", "HEY", "♥", "BIM"];
function mkPlayer(i) {
  const col = CO[(i * 3 + (i >> 2)) % 8], ink = ["#ffc93c", "#f5f1e6"].includes(col) ? "#e8425a" : "#ffffff";
  const p = makeChar({ skin: SK[(i * 2 + (i >> 1)) % 5], hair: HS[(i * 3 + 1) % 7], hairColor: HC[(i * 5 + 2) % 6], shirtColor: col, pants: PA[(i * 2 + 1) % 5], shoes: i % 2 ? "#ffffff" : "#2a2a36", seed: i, shirt: (g, w) => { g.fillStyle = ink; FONT(g, 900, 74); g.textAlign = "center"; g.fillText(TX[(i * 3) % 8], w / 2, 150); } });
  if (i % 3 === 0) { const h = new THREE.Group(); h.position.set(0, 1.42, 0); h.add(mesh(new THREE.ConeGeometry(0.46, 1.1, 28), sm(CO[(i + 5) % 8]), 0, 0.5, 0)); h.add(sphm(0.15, sm("#ffffff"), 0, 1.08, 0)); p.head.add(h); }
  return p;
}
function cake(par, s, num) { // gâteau rose, bougie-chiffre
  const g = new THREE.Group(); g.scale.setScalar(s); par.add(g); const cr = sm("#fff6ea"), pk = sm("#ff8fb8");
  g.add(cylm(1.5, 1.5, 0.12, sm("#e8edf7"), 0, 0.06, 0)); g.add(cylm(1.2, 1.2, 0.8, pk, 0, 0.52, 0)); g.add(cylm(1.24, 1.24, 0.2, cr, 0, 0.98, 0));
  for (let i = 0; i < 12; i++) g.add(sphm(0.17, cr, Math.cos(i / 12 * 6.283) * 1.18, 0.86, Math.sin(i / 12 * 6.283) * 1.18));
  const m = new THREE.MeshStandardMaterial({ map: cvTex(200, 260, (c, w, h) => { FONT(c, 900, 250); c.textAlign = "center"; c.lineWidth = 26; c.lineJoin = "round"; c.strokeStyle = "#ffffff"; c.strokeText(num, w / 2, 222); c.fillStyle = "#ff3d6e"; c.fillText(num, w / 2, 222); }), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
  const q = mesh(new THREE.PlaneGeometry(1.0, 1.3), m, 0, 1.68, 0.2, false); g.add(q); return g;
}
function buildChars() {
  me = makeChar({ skin: "#f1d9bf", hair: "spiky", hairColor: "#6b3420", shirtColor: "#f5921e", pants: "#26335c", shoes: "#ffffff", shirt: crown, seed: 4 });
  { const z = new THREE.Group(); z.position.set(0, 0.35, 2.0); z.rotation.x = 0.85; z.scale.setScalar(0.86); const d = cylm(1.55, 1.55, 0.2, sm("#e39a45"), 0, 0, 0, 44); z.add(d); z.add(cylm(1.36, 1.36, 0.08, sm("#ffd766"), 0, 0.11, 0, 44)); for (let i = 0; i < 9; i++) { const a = i < 3 ? i * 2.094 : i * 1.047 + 0.4, r = i < 3 ? 0.42 : 1.0; z.add(cylm(0.22, 0.22, 0.06, sm("#d8382f"), Math.cos(a) * r, 0.17, Math.sin(a) * r)); } me.hips.add(z); me.extras.pizza = z; }
  for (let i = 0; i < 20; i++) PL.push(i === 2 ? null : mkPlayer(i + 3));
  { const g = new THREE.Group(); g.position.set(0, -1.7, 0.75); g.rotation.x = 1.25; const w = mesh(new THREE.ConeGeometry(0.42, 1.5, 28), sm("#d9984a"), 0, 0.1, 0); w.rotation.x = Math.PI; g.add(w); g.add(sphm(0.56, sm("#fff1c9"), 0, 1.05, 0)); g.add(sphm(0.46, sm("#ff8fb8"), 0, 1.75, 0)); g.add(sphm(0.16, sm("#ff2d3f"), 0, 2.25, 0)); me.arms[1].add(g); me.extras.glace = g; }
  CH = [me, ...PL.filter(Boolean)]; for (const ch of CH) scene.add(ch.root);
}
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
  g.userData = { hd, li, set: (on, face, pw = 60, bc) => { li.intensity = on ? pw : 0; bm.color.set(bc || (on ? "#fff3b8" : "#4a4f63")); fm.map = T[face]; fm.color.set(on ? "#ffffff" : "#c3c9dc"); fm.needsUpdate = true; } };
  g.userData.set(true, "open"); return g;
}
// ---------------- éliminations (temps absolus) ----------------
const wend = (word, n = 1) => { const s = cue(word, n); return W.find((w) => w.s === s && w.e > s).e; };
const OUT = {}; let PARTY = [1e9, 1e9];
{ const o = (t, ...ids) => { for (const i of ids) OUT[i] = t; };
o(q("cent ^elimine") + 0.08, 4, 12); o(q("double ^elimine") + 0.08, 0); o(q("encore ^elimine") + 0.08, 8); o(q("chat ^elimine") + 0.08, 16, 6); o(q("main ^elimine") + 0.08, 1); o(q("aie ^elimine") + 0.08, 14, 19); o(q("heures ^elimine") + 0.08, 5); o(q("branche ^elimine") + 0.14, 2); o(q("appele ^elimine") + 0.08, 10, 13, 17, 18);
PARTY = [q("alors") - 0.05, q("envoie") - 0.05];
}
const OT = Object.values(OUT).sort((a, b) => a - b);
// ---------------- décors ----------------
const X = { arena: 0, host: 1000 }, SETS = {}, REF = {};
function addSet(n) { const g = new THREE.Group(); g.position.x = X[n]; scene.add(g); SETS[n] = g; return g; }
const TOP = (i) => 7 + (i / 5 | 0) * 2.4, PX = (i) => ((i % 5) - 2) * 4.6 + ((i / 5 | 0) % 2 ? 0.9 : -0.7), PZ = (i) => -(i / 5 | 0) * 4.2, PS = 0.9;
const wallT = () => cvTex(1024, 1024, (g, w, h) => { g.fillStyle = "#5a4fd0"; g.fillRect(0, 0, w, h); g.fillStyle = "#6a60de"; for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; g.beginPath(); g.moveTo(w / 2, h * 0.42); g.lineTo(w / 2 + Math.cos(a) * 1500, h * 0.42 + Math.sin(a) * 1500); g.lineTo(w / 2 + Math.cos(a + 0.175) * 1500, h * 0.42 + Math.sin(a + 0.175) * 1500); g.fill(); } const cs = ["#ffe27a", "#ffffff", "#ff9fb8", "#9ff0e4"]; for (let i = 0; i < 90; i++) { g.save(); g.translate(R(i) * w, R(i + 200) * h); g.rotate(R(i + 400) * 6); g.fillStyle = cs[i % 4]; g.globalAlpha = 0.75; if (i % 2) g.fillRect(-7, -3, 14, 6); else { g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); } g.restore(); } });
const floorT = () => cvTex(512, 512, (g, w, h) => { g.fillStyle = "#e9ecff"; g.fillRect(0, 0, w, h); g.fillStyle = "#cfd6ff"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 128, j * 128, 128, 128); }, [8, 8]);
function bunting(par, x0, x1, y, z, n, sag, sz) { const cs = ["#ff5d73", "#ffc93c", "#ffffff", "#5b8def"]; const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, -1.1); const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, yy = y - Math.sin(u * Math.PI) * sag; pts.push(V(lerp(x0, x1, u), yy, z)); if (i < n) { const m = mesh(geo, sm(cs[i % 4]), lerp(x0, x1, (i + 0.5) / n), y - Math.sin(((i + 0.5) / n) * Math.PI) * sag, z, false); m.scale.setScalar(sz); par.add(m); } } par.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.06, 6), sm("#ffffff"), 0, 0, 0, false)); }
function balloon(par, x, y, z, col, s = 1, y0 = 0) { const g = new THREE.Group(); g.position.set(x, y, z); const b = sphm(1, sm(col, { roughness: 0.22 })); b.scale.set(s, s * 1.18, s); g.add(b); const k = mesh(new THREE.ConeGeometry(0.16 * s, 0.24 * s, 14), sm(col), 0, -1.24 * s, 0); g.add(k); const L0 = y - 1.3 * s - y0; g.add(cylm(0.025, 0.025, L0, sm("#ffffff"), 0, -1.3 * s - L0 / 2, 0, 6)); par.add(g); (REF.ball ||= []).push(g); }
const SW = 1050, SHH = 850; let scrG, scrTex;
async function buildSets() {
  { const g = addSet("arena");
    const w = mesh(new THREE.PlaneGeometry(130, 90), new THREE.MeshStandardMaterial({ map: wallT(), roughness: 0.9 }), 0, 38, -26, false); w.receiveShadow = true; g.add(w);
    const f = mesh(new THREE.PlaneGeometry(150, 150), new THREE.MeshStandardMaterial({ map: floorT(), roughness: 0.7 }), 0, 0, 40, false); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
    bunting(g, -34, 34, 46, -23, 26, 5, 2.2); bunting(g, -34, 34, 22, -24, 26, 4, 2);
    REF.cells = []; const rc = ["#ff8a5f", "#4cc9f0", "#ffd23f", "#7bd88f"];
    for (let i = 0; i < 20; i++) { const r = i / 5 | 0, H = TOP(i), c = new THREE.Group(); c.position.set(PX(i), 0, PZ(i)); g.add(c); const m = sm(rc[r], { roughness: 0.45 }), inn = sm("#4a3a78"), tr = sm("#ffffff");
      for (const s of [-1, 1]) { const a = rbm(0.2, H - 0.05, 3.5, m, 0.06); a.position.set(s * 2.05, H / 2 - 0.03, 0); c.add(a); const b = rbm(4.3, H - 0.05, 0.2, m, 0.06); b.position.set(0, H / 2 - 0.03, s * 1.65); c.add(b); const b2 = mesh(new THREE.PlaneGeometry(3.88, H - 0.5), inn, 0, H / 2, s * 1.53, false); if (s > 0) b2.rotation.y = Math.PI; c.add(b2);
        const t1 = rbm(0.26, 0.26, 3.56, tr, 0.08); t1.position.set(s * 2.05, H - 0.1, 0); c.add(t1); const t2 = rbm(4.36, 0.26, 0.26, tr, 0.08); t2.position.set(0, H - 0.1, s * 1.65); c.add(t2); }
      const np = plane(c, 2.2, 1.5, cvTex(220, 150, (q, w2, h2) => { q.fillStyle = "#ffffff"; q.beginPath(); q.roundRect(0, 0, w2, h2, 34); q.fill(); q.fillStyle = "#2b2f55"; FONT(q, 900, 110); q.textAlign = "center"; q.fillText(String(i + 1), w2 / 2, 114); }), 0, H - 1.35, 1.77); np.material.transparent = true;
      const fl = []; for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(0, H - 0.16, s * 1.5); const p = rbm(3.84, 0.16, 1.49, sm("#eef2ff", { roughness: 0.4 }), 0.04); p.position.set(0, 0.06, -s * 0.75); h.add(p); const st = rbm(3.4, 0.03, 0.22, sm("#ff3b4e"), 0.01); st.position.set(0, 0.145, -s * 1.3); h.add(st); c.add(h); fl.push([h, s]); } REF.cells.push({ c, fl }); }
    // écran géant
    const s = new THREE.Group(); s.position.set(0, 30.4, -17); g.add(s); REF.screen = s; s.add(rbm(23.4, 19.2, 1, sm("#ffc93c", { roughness: 0.35 }), 0.5)); const cv = document.createElement("canvas"); cv.width = SW; cv.height = SHH; scrG = cv.getContext("2d"); scrTex = new THREE.CanvasTexture(cv); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 8;
    s.add(mesh(new THREE.PlaneGeometry(21.6, 17.5), new THREE.MeshBasicMaterial({ map: scrTex, color: new THREE.Color(1.45, 1.45, 1.45) }), 0, 0, 0.52, false));
    for (const q of [-1, 1]) s.add(cylm(0.35, 0.35, 26, sm("#e8edf7"), q * 9, -19, -1.2));
    REF.mich = mkMichel(); g.add(REF.mich); }
  { const g = addSet("host"); g.add(mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: wallT(), roughness: 0.9 }), 0, 14, -12, false)); const f = mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: floorT(), roughness: 0.7 }), 0, 0, 20, false); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f);
    g.add(cylm(5.4, 5.7, 0.6, sm("#ff5d73"), 0, 0.3, 1.5, 60)); g.add(cylm(5.2, 5.2, 0.08, sm("#fff2cf"), 0, 0.62, 1.5, 60)); bunting(g, -14, 14, 15, -10.5, 14, 2.4, 1.5);
    const cs = ["#ff5d73", "#ffc93c", "#ffffff", "#5b8def", "#ff9f45", "#f28ad0"]; [[-7.2, 10.5, -6], [-5.4, 12.6, -7], [-8.8, 13, -8], [-6.8, 8, -7.5], [6.6, 12.2, -8], [8.6, 10.6, -7], [4.9, 14, -9]].forEach((p, i) => balloon(g, ...p, cs[i % 6], 1.25));
    // gros gâteau à étages
    const k = new THREE.Group(); k.position.set(6.6, 0, -5.2); g.add(k); const lay = [[3.2, 2.4, "#ff9fc4"], [2.3, 2.0, "#fff1dc"], [1.4, 1.6, "#ff9fc4"]]; let y = 0; for (const [r, h, c2] of lay) { k.add(cylm(r, r, h, sm(c2), 0, y + h / 2, 0, 48)); const n = Math.round(r * 7); for (let i = 0; i < n; i++) k.add(sphm(0.3, sm("#ffffff"), Math.cos(i / n * 6.283) * r, y + h, Math.sin(i / n * 6.283) * r)); y += h; } for (const q of [-0.7, 0, 0.7]) { k.add(cylm(0.12, 0.12, 1.1, sm("#5b8def"), q, y + 0.5, 0.2)); const fl = sphm(0.18, mb("#ffd84a"), q, y + 1.25, 0.2); fl.scale.y = 1.7; k.add(fl); }
    for (const [x, z, s, a, b] of [[-6.6, -3.6, 2.2, "#5b8def", "#ffffff"], [-4.4, -6, 1.7, "#ffc93c", "#ff5d73"], [-8.8, -5.6, 1.6, "#ff9f45", "#ffffff"]]) { const q = new THREE.Group(); q.position.set(x, 0, z); const bx = rbm(s, s, s, sm(a), 0.1); bx.position.y = s / 2; q.add(bx); const r1 = rbm(s * 0.2, s + 0.06, s + 0.06, sm(b), 0.03); r1.position.y = s / 2; q.add(r1); for (const e of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(s * 0.17, s * 0.05, 10, 20), sm(b), e * s * 0.17, s + s * 0.1, 0); q.add(t); } g.add(q); }
    const b = new THREE.Group(); b.position.set(1.5, 0.66, 3.05); b.add(rbm(1.7, 2.1, 1.3, sm("#ffffff"), 0.12)); b.children[0].position.y = 1.05; b.add(cylm(0.7, 0.74, 0.16, sm("#3a3f55"), 0, 2.17, 0)); const dm = sphm(0.6, sm("#ff2d3f", { roughness: 0.25 }), 0, 2.22, 0); dm.scale.y = 0.55; b.add(dm); REF.btn = b; REF.dome = dm; g.add(b);
    const hs = new THREE.Shape(); hs.moveTo(0, -0.9); hs.bezierCurveTo(-1.5, 0.1, -0.9, 1.1, 0, 0.45); hs.bezierCurveTo(0.9, 1.1, 1.5, 0.1, 0, -0.9); REF.heart = mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.35, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 4 }).translate(0, 0, -0.17), sm("#ff2d5b", { roughness: 0.25, emissive: "#ff2d5b", emissiveIntensity: 0.25 })); g.add(REF.heart); }
}
// ---------------- écran (redessiné à chaque image) ----------------
const popS = (k) => (k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1);
const RR = (x, y, w, h, r, f) => { scrG.fillStyle = f; scrG.beginPath(); scrG.roundRect(x, y, w, h, r); scrG.fill(); };
const TT = (t, x, y, s, f, w = 900) => { FONT(scrG, w, s); scrG.textAlign = "center"; scrG.fillStyle = f; scrG.fillText(t, x, y); };
function at(x, y, s, rot, fn) { if (s <= 0) return; scrG.save(); scrG.translate(x, y); scrG.rotate(rot); scrG.scale(s, s); fn(); scrG.restore(); }
function scrBg(a = "#1f8fb8", b = "#2f9fc8") { scrG.fillStyle = a; scrG.fillRect(0, 0, SW, SHH); scrG.fillStyle = b; for (let i = 0; i < 12; i++) { const q = (i / 12) * 6.283 + NOW * 0.12; scrG.beginPath(); scrG.moveTo(SW / 2, 380); scrG.lineTo(SW / 2 + Math.cos(q) * 1200, 380 + Math.sin(q) * 1200); scrG.lineTo(SW / 2 + Math.cos(q + 0.26) * 1200, 380 + Math.sin(q + 0.26) * 1200); scrG.fill(); } }
function cal(x, y, s, m, n, rot = 0) { at(x, y, s, rot, () => { scrG.shadowColor = "rgba(0,0,40,.35)"; scrG.shadowBlur = 30; scrG.shadowOffsetY = 12; RR(-230, -270, 460, 540, 48, "#fff"); scrG.shadowColor = "transparent"; scrG.fillStyle = "#ff4f7b"; scrG.beginPath(); scrG.roundRect(-230, -270, 460, 150, [48, 48, 0, 0]); scrG.fill(); for (const q of [-110, 110]) RR(q - 14, -304, 28, 76, 14, "#ffc93c"); TT(m, 0, -168, m.length > 7 ? 62 : 76, "#fff"); TT(n, 0, 178, 330, "#22264a"); }); }
function stamp(k, x = SW / 2, y = 400, s = 1) { if (k < 0) return; const z = k < 0.1 ? lerp(2.2, 1, k / 0.1) : 1; at(x, y, z * s, -0.2, () => { scrG.globalAlpha = Math.min(1, k * 14); RR(-330, -78, 660, 156, 26, "#ff1f3d"); scrG.lineWidth = 9; scrG.strokeStyle = "#fff"; scrG.beginPath(); scrG.roundRect(-314, -62, 628, 124, 18); scrG.stroke(); TT("ÉLIMINÉ", 0, 40, 114, "#fff"); }); }
const date = (m, n, tS) => (lt, t) => { scrBg(); cal(SW / 2, 360, popS(lt + 0.06), m, n, Math.sin(lt * 9) * 0.05 * Math.exp(-lt * 3)); stamp(t - tS); };
// ---------------- éclairages ----------------
let baseKey = [22, 40, 30];
function L(h, hg, hi, k, ki, env, exp, bk) { hemi.color.set(h); hemi.groundColor.set(hg); hemi.intensity = hi; key.color.set(k); key.intensity = ki; scene.environmentIntensity = env; renderer.toneMappingExposure = exp; baseKey = bk; }
function lightPreset(set, mode) { const ext = set === "arena" ? 34 : 17; if (key.shadow.camera.right !== ext) { Object.assign(key.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 260 }); key.shadow.camera.updateProjectionMatrix(); } scene.background = new THREE.Color("#5a4fd0"); if (mode === "red") L("#ffd9cf", "#c08a80", 0.95, "#ffd0b0", 1.7, 0.4, 0.98, [16, 40, 34]); else L("#fff8ea", "#c9a98a", 1.05, "#fff0d6", 1.9, 0.42, 1.0, [16, 40, 34]); }
function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }

function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1 = p0, l1 = l0) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const armsUp = (ch, lt, w = 10) => { ch.arms[0].rotation.set(-2.7, 0, -0.55 - Math.sin(lt * w) * 0.14); ch.arms[1].rotation.set(-2.7, 0, 0.55 + Math.sin(lt * w) * 0.14); };
const hipsArms = (ch) => { ch.arms[0].rotation.set(-0.3, 0, -0.5); ch.arms[1].rotation.set(-0.3, 0, 0.5); };
// ---------------- le plateau : tout l'état dépend du temps absolu ----------------
function players(t) {
  const last = OT.filter((x) => x <= t).at(-1) ?? -9, next = OT.find((x) => x > t) ?? 99, shock = t - last < 0.75, tense = next - t < 0.7, party = t > PARTY[0] && t < PARTY[1];
  for (let i = 0; i < 20; i++) {
    const cell = REF.cells[i], k = t - (OUT[i] ?? 1e9), a = k < 0 ? 0 : k < 0.12 ? (k / 0.12) : k < 1.1 ? 1 : 1 - seg(k, 1.1, 0.3); for (const [h, s] of cell.fl) h.rotation.x = -s * a * 1.55;
    const fall = k < 0.14 ? 0 : 26 * (k - 0.14) * (k - 0.14), y = TOP(i) - fall, ph = R(i) * 6;
    if (k > 0.35 && k < 1.0) for (let j = 0; j < 7; j++) { const q = (k - 0.35) / 0.65, z = 0.5 * Math.sin(q * 3.14) * (0.6 + R(j) * 0.6); P.puff.add(PX(i) + (R(j + i) - 0.5) * 3, TOP(i) + 0.3 + q * (1 + R(j + 7) * 2.4), PZ(i) + (R(j + 3) - 0.5) * 2, z, z, z, 0, 0, 0, "#ffffff"); }
    if (i === 2) { const m = REF.mich; m.visible = fall < 7.2; m.position.set(PX(i), y, PZ(i)); m.scale.setScalar(0.8); const red = shock || (k > -0.45 && k < 9); m.userData.set(true, k > -0.6 ? "worry" : shock ? "happy" : tense ? "blink" : "open", 0, red && k < 0 ? "#ff2d3f" : "#fff3b8"); m.userData.hd.rotation.z = Math.sin(t * 3) * 0.03; m.userData.hd.rotation.y = Math.sin(t * 0.8) * 0.15; continue; }
    const p = PL[i]; if (fall > 6.8) { p.root.visible = false; continue; }
    put(p, "arena", PX(i), y, PZ(i), 0, PS); idle(p, t + ph, 1.3);
    if (k >= 0) { p.arms[0].rotation.set(-3.0, 0, 0); p.arms[1].rotation.set(-3.0, 0, 0); p.face({ eyes: "wide", mouth: "open", brows: "sad" }); continue; }
    if (party) { const q = Math.abs(Math.sin(t * 7 + ph)); p.root.position.y += q * 1.1; armsUp(p, t + ph); p.arms[0].rotation.z = -0.1; p.arms[1].rotation.z = 0.1; p.face({ eyes: "happy", mouth: "laugh" }); }
    else if (shock) p.face({ eyes: "wide", mouth: "o" }); else if (tense) { p.face({ eyes: "open", mouth: "wobble", brows: "sad" }); p.root.position.x += Math.sin(t * 50 + ph) * 0.025; } else p.face({ eyes: i % 4 === 1 ? "sparkle" : "open", mouth: i % 3 ? "smile" : "flat", look: [0, -0.5] });
  }
}
const left = (t) => 20 - OT.filter((x) => x + 0.3 <= t).length;
const CAMS = { mid: [[0, 27, 50.5], [0, 23.4, -6], [0, 26.6, 48.5], [0, 23.4, -6]], lef: [[-12, 26, 49], [0, 23.4, -6], [-9, 26, 48.5], [0, 23.4, -6]], rig: [[12, 26, 49], [0, 23.4, -6], [9, 26, 48.5], [0, 23.4, -6]], low: [[0, 17, 52], [0, 23.8, -6], [0, 18, 50], [0, 23.6, -6]] };
let NOW = 0;
// ---------------- PLANS ----------------
const SH = []; const c = cue;
function A(t, cam, scr, o = {}) { if (!o.mute) snd("pop", t + 0.05); SH.push({ t, set: "arena", light: o.light || "day", fov: 46, cam: C("arena", ...CAMS[cam]), arena: true, fn: (lt, d) => { players(NOW); scr(lt, NOW); scrTex.needsUpdate = true; return o.fn ? o.fn(lt, d) : []; } }); }
function Z(t, fov, cam, fn, light = "day") { SH.push({ t, set: "arena", light, fov, cam, hud: true, fn: (lt, d) => { players(NOW); scrBg(); scrTex.needsUpdate = true; return fn ? fn(lt, d) : []; } }); }
function H(t, fov, cam, fn) { SH.push({ t, set: "host", light: "day", fov, cam, fn: (lt, d) => { put(me, "host", 0, 0.66, 1.5, 0); idle(me, lt); REF.ball.forEach((b, i) => { b.rotation.z = Math.sin(NOW * 1.4 + i) * 0.05; }); return fn(lt, d); } }); }
const point = (lt) => me.arms[1].rotation.set(-1.45 + Math.sin(lt * 12) * 0.05, 0, -0.3);
// repère une suite de mots ; ^mot = l'instant voulu (sinon le premier)
function q(ph, n = 1) { const nm = (x) => x.normalize("NFD").replace(/[^a-zA-Z0-9]/g, "").toLowerCase(), p = ph.split(" "), k = Math.max(0, p.findIndex((x) => x[0] === "^")), r = p.map((x) => x.replace("^", "")); for (let i = 0; i + r.length <= W.length; i++) if (r.every((x, j) => nm(W[i + j].w) === x) && --n === 0) return W[i + k].s; throw new Error("repère introuvable : " + ph); }
// ---------------- sons (exportés vers tools/sons.json) ----------------
const SND = []; const snd = (k, t) => SND.push({ k, t: +t.toFixed(3) }); window.__snd = SND;
// ---------------- dessins d'écran ----------------
const card = (x, y, w, h, r = 50, f = "#fff") => { scrG.shadowColor = "rgba(0,0,40,.3)"; scrG.shadowBlur = 28; scrG.shadowOffsetY = 12; RR(x - w / 2, y - h / 2, w, h, r, f); scrG.shadowColor = "transparent"; };
const INK = "#22264a", ROU = "#ff1f3d", JAU = "#ffe14a";
const circ = (x, y, r, f) => { scrG.fillStyle = f; scrG.beginPath(); scrG.arc(x, y, r, 0, 7); scrG.fill(); };
const line = (pts, w, col) => { scrG.lineWidth = w; scrG.lineCap = scrG.lineJoin = "round"; scrG.strokeStyle = col; scrG.beginPath(); pts.forEach((p, i) => scrG[i ? "lineTo" : "moveTo"](...p)); scrG.stroke(); };
const wob = (lt) => Math.sin(lt * 9) * 0.05 * Math.exp(-lt * 3);
const tile = (tx, tS, col = "#ff4f7b", o = {}) => (lt, t) => { scrBg(); if (o.top) TT(o.top, SW / 2, 105, 76, JAU); at(SW / 2, 390, popS(lt + 0.06), wob(lt), () => { card(0, 0, 470, 490, 64); TT(tx, 0, 144, 400, col); }); stamp(t - tS, SW / 2, 400); };
const smiley = (x, y, r, m, col = "#ffc93c") => { circ(x, y, r, col); for (const q of [-1, 1]) circ(x + q * r * 0.34, y - r * 0.18, r * 0.13, INK); scrG.lineWidth = r * 0.11; scrG.lineCap = "round"; scrG.strokeStyle = INK; scrG.beginPath(); if (m > 0) scrG.arc(x, y + r * 0.1, r * 0.45, 0.25, 2.89); else { scrG.moveTo(x - r * 0.3, y + r * 0.42); scrG.lineTo(x + r * 0.3, y + r * 0.42); } scrG.stroke(); };
const phone = (pc, red) => { RR(-190, -330, 380, 660, 60, INK); RR(-168, -308, 336, 616, 44, "#f4f7ff"); RR(-60, -296, 120, 26, 13, INK); scrG.lineWidth = 14; scrG.strokeStyle = INK; scrG.beginPath(); scrG.roundRect(-110, -170, 200, 110, 24); scrG.stroke(); RR(98, -138, 20, 46, 8, INK); RR(-96, -156, 1.72 * pc, 82, 14, red ? ROU : "#2fd07a"); TT(pc + "%", 0, 130, 140, red ? ROU : INK); };
// ---------------- plans réutilisables ----------------
const HOST = {
  point: (lt) => { point(lt); me.arms[0].rotation.set(-0.2, 0, -0.25); talk(me, lt, { eyes: "open", mouth: "smirk", brows: "angry" }); },
  lean: (lt) => { me.hips.rotation.x = 0.1; me.neck.rotation.z = 0.12; me.arms[0].rotation.set(-0.4, 0, -0.5); me.arms[1].rotation.set(-0.4, 0, 0.5); talk(me, lt, { eyes: "squint", mouth: "smirk", brows: "up" }); },
  shrug: (lt) => { me.arms[0].rotation.set(-0.5, 0, -0.75); me.arms[1].rotation.set(-0.5, 0, 0.75); me.neck.rotation.z = Math.sin(lt * 4) * 0.08; talk(me, lt, { eyes: "open", mouth: "smile", brows: "sad" }); },
  dark: (lt) => { me.arms[0].rotation.set(-0.7, 0, 0.35); me.arms[1].rotation.set(-0.7, 0, -0.35); me.neck.rotation.x = 0.06; talk(me, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }); },
  wave: (lt) => { me.arms[1].rotation.set(-2.6, 0, 0.2 + Math.sin(lt * 9) * 0.06); me.arms[0].rotation.set(-0.3, 0, -0.45); talk(me, lt, { eyes: "open", mouth: "smirk", brows: "up" }); },
  joy: (lt) => { armsUp(me, lt); me.face({ eyes: "happy", mouth: "laugh", blush: true }); },
  mind: (lt) => { me.arms[0].rotation.set(-1.0, 0, 0.3); me.arms[1].rotation.set(-1.0, 0, -0.3); me.neck.rotation.z = Math.sin(lt * 5) * 0.06; talk(me, lt, { eyes: "wide", mouth: "flat", brows: "angry" }); for (let i = 0; i < 9; i++) { const a = i * 0.7 + lt * 2.2; P.star.add(X.host + Math.cos(a) * 1.6, 6.5 + Math.sin(a) * 1.35, 0.4, 0.14, undefined, undefined, 0, 0, a, JAU); } },
};
function HH_(t, pose, o = {}) { H(t, 42, F2(() => me, { d: o.d || 6.5, d1: o.d1 || (o.d || 6.5) * 0.87, yaw: o.yaw || 0, dy: 0.1, ly: 0.35 }), (lt) => { HOST[pose](lt); return []; }); }
function button(t, hit) { snd("btn", t + hit); H(t, 44, C("host", [3.4, 6.6, 15], [0.6, 5.0, 1.5], [2.8, 6.2, 13], [0.7, 4.9, 1.5]), (lt) => { REF.btn.visible = true; const k = lt < hit ? lerp(-1.9, -2.3, seg(lt, 0, hit)) : lerp(-2.3, -0.98, eout(seg(lt, hit, 0.12))); me.arms[1].rotation.set(k, 0, 0); if (lt > hit + 0.1) REF.dome.scale.y = 0.3; talk(me, lt, { eyes: "sparkle", mouth: "grin", brows: "angry" }, "laugh"); return []; }); }
function life(ab, t0, n, mer, gn = c("gagnes"), vi = c("vie"), tg = "+1 VIE") { // abonne-toi, compte à rebours, merci
  snd("life", gn); n.forEach((q, i) => snd(i < 2 ? "beep" : "beep2", q)); snd("pop", n[1] + 0.3);
  H(ab - 0.1, 42, F2(() => me, { d: 7.4, d1: 6.7, yaw: 0.06, dy: 0.1, ly: 0.5 }), (lt) => { const k = popS(lt - (gn - ab)); REF.heart.visible = k > 0; REF.heart.scale.setScalar(Math.max(0.01, 0.5 * k * (1 + Math.sin(lt * 9) * 0.06))); REF.heart.position.set(-1.3, 6.35, 2.2); REF.heart.rotation.y = Math.sin(lt * 3) * 0.35; me.arms[1].rotation.set(-2.5, 0, 0.12); me.arms[0].rotation.set(-0.3, 0, -0.4); talk(me, lt, { eyes: "sparkle", mouth: "grin" }, "laugh"); return [{ tag: tg, col: "#ff2d5b", at: vi - ab }]; });
  const ok = n[1] + 0.3; A(t0, "low", (lt, t) => { scrBg("#ff7a3d", "#ff8d52"); const j = t >= n[2] - 0.04 ? 2 : t >= n[1] - 0.04 ? 1 : 0, q = clamp((t - n[0]) / (n[2] + 0.45 - n[0]), 0, 1); scrG.lineWidth = 34; scrG.strokeStyle = "rgba(255,255,255,.35)"; scrG.beginPath(); scrG.arc(SW / 2, 270, 180, 0, 7); scrG.stroke(); scrG.strokeStyle = JAU; scrG.beginPath(); scrG.arc(SW / 2, 270, 180, -1.571, -1.571 + 6.283 * (1 - q)); scrG.stroke(); at(SW / 2, 270, t < n[0] ? 1 : popS(t - n[j] + 0.05), 0, () => TT(["3", "2", "1"][j], 0, 92, 260, "#fff")); const on = t > ok, pr = Math.abs(t - ok) < 0.09 ? 0.92 : 1; at(SW / 2, 560, pr, 0, () => { RR(-290, -66, 580, 132, 66, on ? "#7a8096" : ROU); TT(on ? "ABONNÉ ✓" : "S'ABONNER", 0, 28, 78, "#fff"); }); }, { mute: true });
  HH_(mer - 0.06, "joy", { d: 8.6 });
}
const near = (i, dx, dz, dy = 3.6, z1 = 0.86) => C("arena", [PX(i) + dx, TOP(i) + dy + 1.4, PZ(i) + dz], [PX(i), TOP(i) + dy, PZ(i)], [PX(i) + dx * z1, TOP(i) + dy + 1.1, PZ(i) + dz * z1], [PX(i), TOP(i) + dy - 0.3, PZ(i)]);
const fallZ = (i, text, size = 64) => Z(OUT[i] - 0.2, 42, near(i, i % 5 < 2 ? 3.5 : -3.5, 19, 3.2), () => [{ pt: [PX(i), TOP(i) + 5.95, PZ(i)], text, at: 0.2, size }], "red");
const gulp = (t, text = "Gloups…") => Z(t, 36, C("arena", [-3.4, 12.4, 26], [-3.4, 12.6, 0], [-3.4, 12.2, 23.5], [-3.4, 12.4, 0]), () => [{ pt: [PX(1), TOP(1) + 5.7, 0], text, at: 0.12, size: 54 }]);
const survive = (t) => Z(t, 50, C("arena", [3, 24, 43], [0, 16.4, -7], [2, 23, 39.5], [0, 16.4, -7]), () => []);
const MC = (dx) => C("arena", [PX(2) + dx, 14, 18.5], [PX(2), 11.2, 0], [PX(2) + dx * 0.6, 13.4, 15.5], [PX(2), 10.8, 0]);
const mich = (t, dx, fn, light = "day", face) => Z(t, 40, MC(dx), (lt) => { if (face) REF.mich.userData.set(true, face, 0, "#fff3b8"); return fn ? fn(lt) : []; }, light);
const mb_ = (text, at = 0.1, size = 52) => ({ pt: [PX(2), 14.3, 0], text, at, size });
function legends(t, word, dr, n = "5") { snd("win", t); A(t, "low", (lt) => { scrBg("#7a3fe0", "#8b52ee"); at(SW / 2, 300, popS(lt - 0.05), Math.sin(lt * 6) * 0.05, dr || (() => { scrG.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 130 : 280, a = i * 0.6283 - 1.571; scrG.lineTo(Math.cos(a) * r, Math.sin(a) * r); } scrG.closePath(); scrG.fillStyle = "#fff"; scrG.fill(); TT(n, 0, 78, 220, "#ff4f7b"); })); at(SW / 2, 612, popS(lt - 0.25), 0, () => TT(word, 0, 40, word.length > 11 ? 112 : 132, "#fff")); }, { fn: (lt) => { const cs = ["#ff5d73", "#ffc93c", "#ffffff", "#5b8def", "#f28ad0"]; for (let i = 0; i < 170; i++) { const y = 46 - (lt * (9 + R(i) * 8) + R(i + 9) * 8 - 6); if (y > 1 && y < 48) P.box.add((R(i + 40) - 0.5) * 30, y, 3 + R(i + 70) * 14, 0.5, 0.3, 0.05, lt * 5 + i, lt * 4 * R(i), i, cs[i % 5]); } return []; } }); }
function send(t, l1, l2) { snd("whoosh", t + 0.3); A(t, "mid", (lt) => { scrBg(); TT(l1, SW / 2, 140, 92, "#fff"); TT(l2, SW / 2, 245, 104, JAU); const u = eio(seg(lt, 0.35, 0.9)); at(210, 480, popS(lt), 0, () => smiley(0, 0, 110, 1)); at(840, 480, popS(lt - 0.12), 0, () => smiley(0, 0, 110, u >= 1 ? 1 : 0, "#4cd8f0")); scrG.setLineDash([22, 20]); scrG.lineWidth = 9; scrG.strokeStyle = "#fff"; scrG.beginPath(); scrG.moveTo(340, 480); scrG.quadraticCurveTo(525, 330, 710, 480); scrG.stroke(); scrG.setLineDash([]); at(lerp(330, 720, u), 480 - Math.sin(u * 3.14) * 75, 1.2, lerp(-0.6, 0.6, u), () => { scrG.fillStyle = "#fff"; scrG.beginPath(); scrG.moveTo(70, 0); scrG.lineTo(-50, -46); scrG.lineTo(-24, 0); scrG.lineTo(-50, 46); scrG.fill(); }); }); }
function comment(t, title, s) { for (let i = 0; i < 8; i++) snd("key", t + 0.1 + i * 0.09); A(t, "mid", (lt) => { scrBg("#7a4fe0", "#8a60ee"); TT(title, SW / 2, 150, title.length > 15 ? 80 : 104, "#fff"); at(SW / 2, 370, popS(lt - 0.05), 0, () => { RR(-440, -100, 880, 200, 60, "#fff"); scrG.beginPath(); scrG.moveTo(-300, 90); scrG.lineTo(-330, 170); scrG.lineTo(-200, 90); scrG.fillStyle = "#fff"; scrG.fill(); const n = Math.min(s.length, Math.floor(lt * 11)); TT(s.slice(0, n) + (Math.sin(lt * 14) > 0 ? "|" : " "), 0, 38, s.length > 12 ? 84 : 108, INK, 800); }); }); }

// ---------------- dessins de la série 2 ----------------
const SKN = "#e9a56b", SKD = "#8f5426";
const ell = (x, y, a, b, f, r = 0) => { scrG.fillStyle = f; scrG.beginPath(); scrG.ellipse(x, y, a, b, r, 0, 7); scrG.fill(); };
const poly = (pts, f) => { scrG.fillStyle = f; scrG.beginPath(); pts.forEach((p, i) => scrG[i ? "lineTo" : "moveTo"](...p)); scrG.closePath(); scrG.fill(); };
const cap = (t, o = {}) => TT(t, SW / 2, o.y || 118, o.s || (t.length > 15 ? 76 : t.length > 11 ? 88 : 100), o.c || "#fff");
// oeil : ouverture 0..1, regard, texte dans l'iris
function eye(open, px = 0, py = 0, tx) { const h = 235 * open; if (h < 24) { ell(0, 20, 400, 175, SKN); scrG.lineWidth = 22; scrG.strokeStyle = SKD; scrG.beginPath(); scrG.ellipse(0, 20, 400, 175, 0, 0, 7); scrG.stroke(); scrG.lineCap = "round"; scrG.lineWidth = 30; scrG.strokeStyle = INK; scrG.beginPath(); scrG.ellipse(0, -40, 390, 130, 0, 0.12, 3.02); scrG.stroke(); for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.535; line([[Math.cos(a) * 390, -40 + Math.sin(a) * 130], [Math.cos(a) * 455, -40 + Math.sin(a) * 215]], 22, INK); } return; }
  scrG.save(); scrG.beginPath(); scrG.ellipse(0, 0, 400, h, 0, 0, 7); scrG.fillStyle = "#fff"; scrG.fill(); scrG.clip(); circ(px, py, 178, "#2f9fe8"); circ(px, py, tx ? 128 : 92, INK); if (tx) TT(tx, px, py + 68, 190, JAU); else circ(px - 42, py - 44, 30, "#fff"); scrG.restore(); scrG.lineWidth = 22; scrG.strokeStyle = INK; scrG.beginPath(); scrG.ellipse(0, 0, 400, h, 0, 0, 7); scrG.stroke(); }
// main : 5 doigts [pouce, index, majeur, annulaire, auriculaire], 1 = levé, 0 = plié
function hand(up, o = {}) { const ol = 13, F_ = (x, y, w, h, r) => { scrG.lineWidth = ol; scrG.strokeStyle = SKD; scrG.beginPath(); scrG.roundRect(x, y, w, h, r); scrG.stroke(); RR(x, y, w, h, r, SKN); };
  RR(-92, 190, 184, 110, 20, o.sleeve || "#f5921e"); for (let i = 1; i < 5; i++) if (up[i] > 0.05) at(-87 + (i - 1) * 58, 20, 1, (i - 2.5) * (o.spread ?? 0.11), () => { const L = lerp(40, [0, 205, 230, 212, 170][i], up[i]); F_(-28, -L, 56, L + 60, 28); });
  F_(-122, -10, 244, 215, 66); if (up[0] > 0.05) at(-100, 110, 1, -0.85, () => { const L = lerp(30, 150, up[0]); F_(-29, -L, 58, L + 40, 29); }); 
  for (let i = 1; i < 5; i++) if (up[i] <= 0.05) F_(-116 + (i - 1) * 59, -28, 55, 104, 26); if (up[0] <= 0.05) at(-20, 112, 1, 0.12, () => F_(-92, -30, 165, 60, 30)); }
const PFC = { PIERRE: [0, 0, 0, 0, 0], FEUILLE: [1, 1, 1, 1, 1], CISEAUX: [0, 1, 1, 0, 0] };
const play_ = (k, s = 1) => () => { scrG.save(); scrG.scale(s, s); hand(PFC[k], { spread: k === "CISEAUX" ? 0.34 : 0.11 }); scrG.restore(); };
// petit personnage carré (buste)
function pers(col, hair, m = 1, o = {}) { RR(-105, 78, 210, 190, 34, col); RR(-158, 92, 48, 160, 24, col); RR(110, 92, 48, 160, 24, col); if (o.long) RR(-108, -118, 216, 230, 60, hair); RR(-84, -92, 168, 172, 46, SKN); RR(-92, -118, 184, 62, 30, hair); if (o.bun) circ(0, -138, 42, hair); if (o.halo) { scrG.lineWidth = 16; scrG.strokeStyle = JAU; scrG.beginPath(); scrG.ellipse(0, -170, 90, 24, 0, 0, 7); scrG.stroke(); }
  for (const q of [-1, 1]) if (o.sleep) line([[q * 36 - 17, -8], [q * 36 + 17, -8]], 10, INK); else circ(q * 36, -8, 12, INK); if (o.glass) for (const q of [-1, 1]) { scrG.lineWidth = 9; scrG.strokeStyle = INK; scrG.beginPath(); scrG.arc(q * 38, -8, 30, 0, 7); scrG.stroke(); } if (o.stache) RR(-42, 18, 84, 20, 10, hair); scrG.lineWidth = 10; scrG.lineCap = "round"; scrG.strokeStyle = INK; scrG.beginPath(); if (m === 2) { ell(0, 42, 24, 20, INK); } else { if (m > 0) scrG.arc(0, 22, 26, 0.3, 2.84); else if (m < 0) scrG.arc(0, 62, 26, 3.5, 5.9); else { scrG.moveTo(-20, 46); scrG.lineTo(20, 46); } scrG.stroke(); } if (o.letter) TT(o.letter, 0, 205, 90, "#fff"); }
const speech = (x, y, w, h, tx, s, dx = -60) => { RR(x - w / 2, y - h / 2, w, h, 44, "#fff"); poly([[x + dx - 34, y + h / 2 - 8], [x + dx + 34, y + h / 2 - 8], [x + dx - 40, y + h / 2 + 58]], "#fff"); TT(tx, x, y + s * 0.36, s, INK); };
const scene_ = (cols, fn) => (lt, t) => { scrBg(...(cols || [])); fn(lt, t); };
const HB = (t, pose, text, at_ = 0.15, o = {}) => H(t, 42, F2(() => me, { d: o.d || 6.5, d1: o.d1 || (o.d || 6.5) * 0.87, yaw: o.yaw || 0, dy: 0.1, ly: 0.35 }), (lt) => { HOST[pose](lt); if (o.face) me.face(o.face(lt)); return [{ who: me, up: 1.15, text, at: at_, size: o.size || 60 }]; });
function buildShots() {
  for (const x of new Set(OT)) snd("out", x);
// téléphone : cadre + contenu découpé dans l'écran (340 x 600 autour de 0,0)
const tel = (bg, dr, o = {}) => { RR(-190, -330, 380, 660, 60, o.body || INK); scrG.save(); scrG.beginPath(); scrG.roundRect(-168, -308, 336, 616, 44); scrG.clip(); scrG.fillStyle = bg; scrG.fillRect(-168, -308, 336, 616); dr && dr(); scrG.restore(); RR(-60, -296, 120, 24, 12, INK); };
const T_ = (cols, y, k, dr, tS, o = {}) => scene_(cols, (lt, t) => { at(o.x || SW / 2, y, k * popS(lt + 0.06), o.r ? o.r(lt, t) : wob(lt), () => dr(lt, t)); if (o.over) o.over(lt, t); if (tS) stamp(t - tS, SW / 2, o.sy || 400); });
const batt = (pc) => { scrG.lineWidth = 16; scrG.strokeStyle = INK; scrG.beginPath(); scrG.roundRect(-120, -90, 220, 120, 26); scrG.stroke(); RR(106, -55, 22, 50, 8, INK); RR(-106, -76, 1.92 * pc, 92, 16, pc <= 20 ? ROU : "#2fd07a"); TT(pc + "%", 0, 170, 130, pc <= 20 ? ROU : INK); };
const catF = (x, y, s, c = "#ff9f45") => at(x, y, s, 0, () => { poly([[-85, -40], [-75, -125], [-20, -80]], c); poly([[85, -40], [75, -125], [20, -80]], c); circ(0, 0, 95, c); for (const q of [-1, 1]) { circ(q * 36, -14, 14, INK); line([[q * 50, 26], [q * 118, 14]], 6, INK); line([[q * 50, 38], [q * 116, 44]], 6, INK); } poly([[-14, 14], [14, 14], [0, 30]], "#ff6f91"); line([[-22, 48], [0, 36], [22, 48]], 8, INK); });
const crack = () => { for (const a of [[[-20, -60], [-90, -160], [-70, -240], [-150, -300]], [[-20, -60], [70, -150], [60, -230], [150, -290]], [[-20, -60], [-120, -20], [-165, 40]], [[-20, -60], [60, 30], [40, 120], [130, 220]], [[-20, -60], [-50, 60], [-130, 160], [-110, 290]], [[60, 30], [165, 0]], [[-90, -160], [-165, -140]], [[-50, 60], [40, 120]]]) line(a, 9, "#22264a"); circ(-20, -60, 20, "#22264a"); };
HH_(0, "point", { yaw: 0.05 });
A(q("ton ^telephone") - 0.02, "mid", T_(null, 385, 0.95, (lt) => tel("#eaf6ff", () => { for (let i = 0; i < 12; i++) RR(-138 + (i % 3) * 98, -230 + (i / 3 | 0) * 118, 80, 80, 22, ["#ff5d73", "#ffc93c", "#5b8def", "#4fcf8f", "#b48cf2", "#ff9f45"][(i * 5) % 6]); }), q("elimine"), { r: (lt) => Math.sin(lt * 14) * 0.05 })); snd("thud", q("elimine"));
gulp(q("regarde") - 0.06, "Aïe aïe aïe…");
A(q("ta ^batterie") - 0.05, "low", T_(null, 385, 0.95, (lt) => tel("#fff", () => batt(Math.max(18, Math.round(86 - lt * 110))))));
A(q("moins") - 0.02, "rig", T_(["#d9304a", "#e64460"], 385, 0.95, (lt) => { const p = 1 + Math.sin(lt * 14) * 0.03; scrG.scale(p, p); tel("#fff", () => batt(19)); }, OUT[4]));
HB(q("tu cherches") - 0.06, "mind", "Où est-il ?!", 0.12, { yaw: -0.08, face: () => ({ eyes: "wide", mouth: "wobble", brows: "up" }) });
A(q("ton ^chargeur") - 0.1, "mid", scene_(["#e06a12", "#ea7a26"], (lt, t) => { at(SW / 2, 370, popS(lt + 0.05), Math.sin(lt * 5) * 0.06, () => { RR(-130, -190, 260, 230, 40, "#fff"); for (const s of [-1, 1]) RR(s * 58 - 15, -260, 30, 80, 8, "#aab4cf"); scrG.lineWidth = 24; scrG.lineCap = "round"; scrG.strokeStyle = "#fff"; scrG.beginPath(); scrG.moveTo(0, 40); scrG.bezierCurveTo(0, 220, 260, 60, 250, 230); scrG.stroke(); RR(222, 220, 56, 80, 12, "#aab4cf"); poly([[20, -160], [-50, -60], [-6, -60], [-22, 10], [52, -90], [6, -90]], JAU); }); stamp(t - q("double") - 0.05, SW / 2, 290, 0.95); stamp(t - OUT[0], SW / 2, 480, 0.95); })); snd("thud", q("double") + 0.05);
A(q("ton ecran") - 0.06, "lef", T_(["#5a3fc0", "#6a50d0"], 385, 0.95, (lt, t) => tel("#bfe6ff", () => { if (t > q("^casse") - 0.12) crack(); }))); snd("thud", q("casse") - 0.12);
HB(q("tu dis") - 0.06, "shrug", "Ça marche !", 0.35, { yaw: 0.08 });
A(q("ca ^marche encore") - 0.1, "rig", T_(["#5a3fc0", "#6a50d0"], 385, 0.95, () => tel("#bfe6ff", crack), OUT[8]));
A(q("tu as plus") - 0.06, "mid", scene_(["#2f9f7a", "#3caf89"], (lt) => { for (let i = 0; i < 18; i++) { const k = popS(lt * 1.6 - i * 0.07); at(150 + (i % 6) * 150, 230 + (i / 6 | 0) * 165, k, (R(i) - 0.5) * 0.3, () => { RR(-66, -66, 132, 132, 14, "#fff"); RR(-54, -54, 108, 88, 6, ["#8fd0ff", "#ffd27a", "#b5e8a0", "#ffb3c8"][i % 4]); if (i % 4 === 0) poly([[-54, 34], [-10, -20], [24, 34]], "#5fae5a"); else if (i % 4 === 1) circ(10, -8, 24, "#ff8a3d"); else if (i % 4 === 2) circ(0, 0, 26, "#e8508a"); else RR(-24, -14, 48, 48, 6, "#5b8def"); }); } TT("1 000 PHOTOS", SW / 2, 118, 100, "#fff"); }));
A(q("dont neuf") - 0.06, "low", scene_(["#2f9f7a", "#3caf89"], (lt, t) => { for (let i = 0; i < 8; i++) at(170 + (i % 4) * 236, 280 + (i / 4 | 0) * 240, popS(lt * 1.6 - i * 0.05), Math.sin(lt * 5 + i) * 0.1, () => { RR(-105, -112, 210, 224, 18, "#fff"); catF(0, 14, 0.8, ["#ff9f45", "#8a94ad", "#f2c14e", "#5b4636"][(i * 3) % 4]); }); TT("900 DE TON CHAT", SW / 2, 118, 90, JAU); stamp(t - OUT[16], SW / 2, 420); }));
life(q("abonnetoi"), q("^trois deux un") - 0.2, [q("^trois deux un"), q("trois ^deux un"), q("trois deux ^un")], q("merci"));
button(q("deuxieme") - 0.05, q("manche") - q("deuxieme") + 0.05);
HB(q("tu as deja cherche") - 0.06, "mind", "Il est perdu !", 0.3, { yaw: 0.08, d: 7 });
A(q("avec ton") - 0.06, "mid", scene_(null, (lt, t) => { at(SW / 2, 380, popS(lt + 0.05), Math.sin(lt * 5) * 0.04, () => { at(-30, -40, 0.85, -0.16, () => tel("#eaf6ff", () => { TT("ALLÔ ?", 0, 10, 88, "#5b8def"); })); at(60, 170, 1.0, 0, () => { scrG.lineWidth = 13; const F_ = (x, y, w, h, r) => { scrG.lineWidth = 13; scrG.strokeStyle = SKD; scrG.beginPath(); scrG.roundRect(x, y, w, h, r); scrG.stroke(); RR(x, y, w, h, r, SKN); }; F_(-250, -10, 330, 150, 60); for (let i = 0; i < 4; i++) F_(-270, -150 + i * 62, 120, 58, 28); }); }); stamp(t - OUT[1], SW / 2, 420); }));
fallZ(1, "Dans ma main ?!", 56);
{ const b = q("ton ^visage"); snd("whoosh", b - 0.3); snd("thud", b + 0.1); A(q("il est deja") - 0.06, "mid", scene_(["#2a3570", "#36427f"], (lt, t) => { const u = seg(t, b - 0.35, 0.45), hit = u >= 1; RR(120, 520, 810, 90, 30, "#fff"); at(SW / 2, 455, 1.15, 0, () => { circ(0, 0, 150, "#ffc93c"); if (hit) { for (const s of [-1, 1]) { line([[s * 75 - 24, -30], [s * 75 + 24, 10]], 14, INK); line([[s * 75 + 24, -30], [s * 75 - 24, 10]], 14, INK); } ell(0, 80, 32, 26, INK); } else { circ(-50, -20, 17, INK); circ(50, -20, 17, INK); line([[-35, 55], [35, 55]], 13, INK); } }); at(SW / 2, lerp(140, 330, u * u), 0.62, hit ? 0.3 : 0, () => { scrG.scale(1, 0.55); tel("#8fd0ff", null); }); if (hit) for (let i = 0; i < 6; i++) at(SW / 2 + Math.cos(i * 1.05 + lt * 3) * 330, 330 + Math.sin(i * 1.05 + lt * 3) * 150, 1, lt * 4, () => TT("★", 0, 30, 90, JAU)); }), { mute: true }); }
HB(q("aie") - 0.08, "mind", "AÏE !", 0.02, { d: 5.8, size: 78, face: () => ({ eyes: "closed", mouth: "open", brows: "sad", tears: 0.4 }) });
fallZ(14, "Mon nez !", 60);
A(q("tu as deja dit") - 0.06, "lef", T_(["#5a3fc0", "#6a50d0"], 385, 0.95, (lt) => tel("#16203f", () => { const p = (lt * 1.1) % 1; for (let i = -1; i < 2; i++) { const y = i * 616 + (1 - eio(p)) * 616 - 616; RR(-168, y - 308, 336, 616, 0, ["#ff7a9a", "#4cc9f0", "#ffc93c"][(i + 3) % 3]); poly([[-40, y - 60], [-40, y + 60], [66, y]], "#fff"); } })));
HB(q("^encore une video") - 0.08, "lean", "Encore une !", 0.05, { yaw: -0.08 });
A(q("cetait il") - 0.06, "mid", scene_(["#2a3570", "#36427f"], (lt, t) => { at(SW / 2, 375, popS(lt + 0.05), 0, () => { circ(0, 0, 275, "#ffb52e"); circ(0, 0, 240, "#fff"); for (let i = 0; i < 12; i++) at(0, 0, 1, i * 0.5236, () => RR(-8, -222, 16, 40, 6, INK)); const a = lt * 9; at(0, 0, 1, a, () => RR(-10, -190, 20, 205, 10, ROU)); at(0, 0, 1, a / 12 + 1, () => RR(-13, -130, 26, 145, 12, INK)); circ(0, 0, 24, INK); }); stamp(t - OUT[5], SW / 2, 420); }));
mich(q("michel") - 0.08, 2.2, () => [{ tag: "0 TÉLÉPHONE", col: "#ffd84a", at: 0.5 }], "day", "open");
A(q("mais il est") - 0.06, "mid", scene_(null, (lt, t) => { const k = eio(seg(t, q("toujours"), 0.3)); RR(610, 170, 310, 350, 40, "#fff"); circ(715, 345, 26, INK); circ(825, 345, 26, INK); at(lerp(-170, 0, k), 0, 1, 0, () => { line([[-140, 560], [120, 560], [180, 345], [400, 345]], 28, INK); RR(400, 255, 190, 180, 40, "#ff8a1f"); if (k < 0.97) { RR(588, 290, 80, 26, 10, "#c9d3e8"); RR(588, 372, 80, 26, 10, "#c9d3e8"); } }); if (k > 0.97) for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.35; line([[770 + Math.cos(a) * 230, 330 + Math.sin(a) * 205], [770 + Math.cos(a) * 285, 330 + Math.sin(a) * 260]], 14, JAU); } }));
mich(OUT[2] - 0.24, 1.5, () => [mb_("Oh non.", 0.05)], "red");
HH_(q("derniere") - 0.1, "dark", { d: 6.2, d1: 5 });
const ring = (tS) => T_(["#16a86c", "#22b87a"], 385, 0.95, (lt) => tel("#22324f", () => { circ(0, -110, 92, "#ffc93c"); for (const s of [-1, 1]) circ(s * 30, -126, 11, INK); scrG.lineWidth = 11; scrG.strokeStyle = INK; scrG.lineCap = "round"; scrG.beginPath(); scrG.arc(0, -98, 38, 0.3, 2.84); scrG.stroke(); TT("MAMAN", 0, 62, 70, "#fff"); const p = 1 + Math.sin(lt * 12) * 0.08; at(-82, 200, p, 0, () => { circ(0, 0, 56, ROU); line([[-22, -22], [22, 22]], 14, "#fff"); line([[22, -22], [-22, 22]], 14, "#fff"); }); at(82, 200, p, 0, () => { circ(0, 0, 56, "#2fd07a"); line([[-24, 4], [-6, 22], [26, -18]], 14, "#fff"); }); }), tS, { r: (lt) => Math.sin(lt * 34) * 0.05 * (Math.sin(lt * 5) > -0.3 ? 1 : 0), over: (lt) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) if ((lt * 3 | 0) % 4 > i) { scrG.lineWidth = 15; scrG.strokeStyle = "#fff"; scrG.beginPath(); const c0 = s > 0 ? 0 : 3.1416; scrG.arc(SW / 2 + s * 150, 385, 110 + i * 65, c0 - 0.55, c0 + 0.55); scrG.stroke(); } } });
A(q("quelquun") - 0.06, "mid", ring()); for (let i = 0; i < 4; i++) snd("beep", q("quelquun") + i * 0.22);
HB(q("tu regardes") - 0.06, "lean", "Je réponds pas.", 0.25, { yaw: 0.1, size: 54, face: () => ({ eyes: "squint", mouth: "flat", brows: "up" }) });
A(q("tu attends") - 0.06, "low", ring()); snd("beep", q("tu attends") + 0.1); snd("beep", q("tu attends") + 0.4);
A(q("puis tu") - 0.06, "rig", T_(["#1f8fb8", "#2f9fc8"], 385, 0.95, (lt, t) => tel("#eef3ff", () => { RR(-150, -230, 210, 84, 34, "#fff"); TT("Appel manqué", -45, -178, 30, ROU, 700); const n = Math.floor(clamp((t - q("ecris")) * 9, 0, 1) * 3) ; if (t > q("ecris") + 0.1) at(0, 0, popS(t - q("ecris") - 0.1), 0, () => { RR(-128, -90, 280, 150, 40, "#2f8fe8"); TT("Tu m'as", 12, -24, 58, "#fff"); TT("appelé ?", 12, 38, 58, "#fff"); }); }), OUT[10])); for (let i = 0; i < 5; i++) snd("key", q("puis tu") + 0.1 + i * 0.09);
survive(q("tu es encore") - 0.06);
legends(q("alors") - 0.06, "À TOUCHES !", () => { RR(-120, -250, 240, 470, 50, "#4a5a86"); RR(-92, -215, 184, 150, 16, "#b9e0a0"); TT("SNAKE", 0, -125, 46, "#2f4a26"); for (let i = 0; i < 12; i++) RR(-92 + (i % 3) * 66, -40 + (i / 3 | 0) * 58, 52, 44, 14, "#eef3ff"); });
send(q("envoie") - 0.02, "ENVOIE À CELUI QUI", "RÉPOND JAMAIS");
comment(q("et ecris") - 0.08, "TA BATTERIE ?", "Moi : 3 %");
HH_(q("le plus petit") - 0.06, "dark", { d: 6, d1: 4.9 });
  SH.sort((a, b) => a.t - b.t);
}
function F2(get, o) { return (u) => F(get(), o)(u); }
// ---------------- sous-titres (mots importants en jaune) ----------------
const CAP = { michel: "Michel" };
const KEYW = /telephone|batterie|chargeur|casse|photos|visage|aie|heures|branche|touches|perdu|voler|invisible|^vole|mer$|montagne|fromage|bizarre|jour$|nuit$|million|euro$|double|genie|vu$|elimine|michel|abonne|vie$|trois|deux|^un$|cinq|quatre|merci|commentaire|cligne|yeux|stop|ballon|boum|tarte|splash|baille|courant|point rouge|gauche|droite|disparait|poisson|pierre|feuille|ciseaux|doigt|case|champion|vaisselle|revanche|plat$|pizza|frites|pates|burger|sushis|poulet|dessert|chocolat|glace|frigo|ananas|chef|sauve|laine|aine|dernier|milieu|unique|chat$|prenom|chien|tele|part$|meres|table|jarrive|parfait|famille|ecole|heure|cahier|sac$|stylo|maman|bus$|lumiere|rire|prof$/;
const groups = [];
{
  let cur = []; const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const flush = () => { if (cur.length) { const text = cur.map((w) => w.t).join(" "); groups.push({ s: cur[0].s, text, k: KEYW.test(plain(text)) }); } cur = []; };
  for (const w of W) { const raw = w.w.trim(), clean = raw.replace(/[.,!?;:…"«»]/g, "").trim(), low = clean.toLowerCase(), t = /^[B-Z]$|^A$/.test(clean) ? clean : CAP[low] || low; if (cur.length && (cur.map((q) => q.t).join(" ") + " " + t).length > 21) flush(); cur.push({ s: w.s, t }); if (/[.,!?;:…«»]$/.test(raw) || cur.length >= 3) flush(); }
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
function resetAll() {
  for (const p of POOLS) p.reset();
  for (const ch of CH) { ch.reset(); ch.root.visible = false; ch.faceMat.emissiveIntensity = 0.3; }
  REF.btn.visible = REF.heart.visible = false; REF.dome.scale.y = 0.55;
}
const hudEl = document.getElementById("hud"), hudN = hudEl.querySelector("b"), hudP = [...hudEl.querySelectorAll("i")];
function hud(sh, t) { const on = sh.arena || sh.hud; hudEl.style.opacity = on ? 1 : 0; if (!on) return; const n = left(t), k = t - ([...OT].reverse().find((x) => x + 0.3 <= t) ?? -9) - 0.3; hudN.textContent = n; hudN.style.transform = `scale(${1 + 0.45 * Math.max(0, 1 - k / 0.25)})`; hudN.style.color = k < 0.45 ? "#ff3b4e" : "#22264a"; hudP.forEach((e, i) => { e.className = i < n ? "" : "x"; }); }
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
  // { const [ex, ey, ed, es] = REF.eScr; const q = V(ex * 2 - 1, 1 - ey * 2, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(ed).add(camera.position); REF.earth.position.copy(q); REF.halo.position.copy(q).addScaledVector(q.clone().sub(camera.position).normalize(), es * 0.3); REF.halo.quaternion.copy(camera.quaternion); }
  const kz = sh.set === "arena" ? -6 : 0, ky = sh.set === "arena" ? 12 : 3, kx = X[sh.set], ks = 1.4;
  key.target.position.set(kx, ky, kz); key.position.set(kx + baseKey[0] * ks, ky + baseKey[1] * ks, kz + baseKey[2] * ks); key.target.updateMatrixWorld();
  composer.render();
  let n = 0, tag = null;
  for (const b of res) {
    if (b.tag) { tag = b; continue; } if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at, p = project(b.pt ? V(...b.pt) : headC(b.who).add(V(0, (b.up || 1.05) * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100, x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, sh.hud ? 540 : 606, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${popS(k)})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  if (tag) { tagEl.style.top = sh.hud ? "1000px" : ""; const k = popS(lt - tag.at); tagEl.textContent = tag.tag; tagEl.style.borderColor = tag.col; tagEl.style.opacity = k ? 1 : 0; tagEl.style.transform = `translateX(-50%) scale(${k})`; } else tagEl.style.opacity = 0;
  capEl.style.top = (sh.arena ? project(V(0, 23.2, -16.4))[1] - 38 : sh.hud ? 420 : 500) + "px"; hud(sh, t); caption(t);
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
