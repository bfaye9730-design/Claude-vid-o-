// ÉPISODE « SOUVENIR VENDU » (FR) : les souvenirs se vendent, sous forme d'orbes lumineuses.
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
const { W, cue, DUR } = window.EP, PI = Math.PI;
// ===== EPISODE SETTINGS (edit per episode) =====
// words that keep a capital letter in the captions (names, "I", "I'm" in English). lowercase, no punctuation.
const KEEP_CASE = new Set(["inès", "euros"]);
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
const txt = (s, size, y, col = "#fff") => (g, w) => { g.fillStyle = col; g.font = `900 ${size}px Montserrat, sans-serif`; g.textAlign = "center"; g.fillText(s, w / 2, y); };
const suit = (tie) => (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 130); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = tie; g.beginPath(); g.moveTo(w / 2 - 13, 18); g.lineTo(w / 2 + 13, 18); g.lineTo(w / 2 + 18, 100); g.lineTo(w / 2, 122); g.lineTo(w / 2 - 18, 100); g.fill(); };
const stripes = (col) => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 6; i++) g.fillRect(0, 44 + i * 36, w, 12); };
const heartPath = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.9, y - r * 1.5, x, y - r * 0.5); g.bezierCurveTo(x + r * 0.9, y - r * 1.5, x + r * 1.9, y - r * 0.2, x, y + r); g.fill(); };
const cardi = (g, w, h) => { g.fillStyle = "#fff6ea"; g.fillRect(w / 2 - 40, 0, 80, h); g.strokeStyle = "rgba(0,0,0,0.22)"; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 40, 0); g.lineTo(w / 2 + s * 40, h); g.stroke(); } g.fillStyle = "#f3c53c"; for (const y of [70, 125, 180]) { g.beginPath(); g.arc(w / 2 + 56, y, 7, 0, 7); g.fill(); } };
const INES = { skin: SKIN, hair: "pigtails", hairColor: "#4a2a18", bow: "#ff4f7b", lashes: true, seed: 5 };
const ines = makeChar({ ...INES, shirtColor: "#8a5bd6", sleeves: "short", pants: "#33508f", shoes: "#ffffff", shirt: (g, w) => { g.fillStyle = "#ffd6e4"; heartPath(g, w / 2, 135, 44); } });
const inesSick = makeChar({ ...INES, shirtColor: "#cfe6f2", sleeves: "short", pants: "#cfe6f2", shoes: "#ffffff", shirt: (g, w, h) => { g.fillStyle = "rgba(70,130,180,0.35)"; for (let y = 50; y < h; y += 40) for (let x = 24 + ((y / 40) % 2) * 20; x < w; x += 40) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } } });
const mom = makeChar({ skin: "#eebf95", hair: "long", hairColor: "#4a2a18", lashes: true, shirtColor: "#2f9a93", pants: "#4b4a5c", shoes: "#5a3a2a", shirt: cardi, seed: 9 });
const seller = makeChar({ skin: "#e6b58a", hair: "slick", hairColor: "#1d1a22", shirtColor: "#6b2f86", pants: "#33243f", shoes: "#1c1c1f", shirt: suit("#f3c53c"), seed: 3 });
const neigh = makeChar({ skin: "#f0c49c", hair: "short", hairColor: "#c96a25", shirtColor: "#e2883c", sleeves: "short", pants: "#3a4a5a", shoes: "#222", seed: 12, shirt: stripes("rgba(255,255,255,0.45)") });
const teacher = makeChar({ skin: "#d9a57c", hair: "slick", hairColor: "#8a8a92", glasses: true, shirtColor: "#4a6a8a", pants: "#4a3f35", shoes: "#3a2a1a", shirt: suit("#c0392b") });
const client = makeChar({ skin: "#8a5a3c", hair: "bun", hairColor: "#1b1412", lashes: true, shirtColor: "#f2b632", pants: "#2d3142", shoes: "#fff", seed: 22, shirt: stripes("rgba(255,255,255,0.35)") });
const kid1 = makeChar({ skin: "#e8b98e", hair: "curly", hairColor: "#1d1d22", shirtColor: "#2f6fe0", sleeves: "short", pants: "#333a48", shoes: "#d23b3b", seed: 4, shirt: txt("COOL", 60, 150) });
const kid2 = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#e2b04a", lashes: true, shirtColor: "#f3c623", sleeves: "short", pants: "#3a5a9a", shoes: "#333", seed: 8, shirt: stripes("rgba(255,255,255,0.6)") });
const kid3 = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 6, shirt: txt("23", 96, 165) });
const CH = [ines, inesSick, mom, seller, neigh, teacher, client, kid1, kid2, kid3];
for (const ch of CH) scene.add(ch.root);
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const msh = (geo, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (p) p.add(m); return m; };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
const euro = (n) => fmt(Math.round(n)) + " €";
{ // top hat + moustache for the merchant, party hat for the neighbour
  const hg = new THREE.Group(); seller.head.add(hg); const hm = sm("#2a1a36", { roughness: 0.6 });
  msh(new THREE.CylinderGeometry(1.12, 1.12, 0.1, 40), hm, 0, 1.18, 0, hg); msh(new THREE.CylinderGeometry(0.78, 0.74, 1.05, 40), hm, 0, 1.7, 0, hg); msh(new THREE.CylinderGeometry(0.765, 0.765, 0.24, 40), sm("#f3c53c"), 0, 1.36, 0, hg);
  const ph = new THREE.Group(); neigh.head.add(ph); neigh.extras.hat = ph;
  msh(new THREE.ConeGeometry(0.5, 1.15, 32), sm("#fff", { map: cvTex(128, 128, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#ffd23f" : "#ff4f7b"; g.fillRect(0, i * 22, w, 22); } }) }), 0, 1.95, 0, ph); msh(new THREE.SphereGeometry(0.16, 16, 12), sm("#ffffff", { roughness: 1 }), 0, 2.55, 0, ph);
}
// ---- THE RULE: a memory is a glowing orb with a picture inside ----
const girl = (g, x, y, k, o = {}) => { // little drawn portrait: Inès
  g.fillStyle = "#4a2a18"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 62 * k, y + 14 * k, 20 * k, 36 * k, s * -0.3, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y - 6 * k, 54 * k, 0, 7); g.fill();
  g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(x, y + 8 * k, 44 * k, 0, 7); g.fill(); g.fillStyle = "#4a2a18"; g.beginPath(); g.ellipse(x, y - 28 * k, 42 * k, 16 * k, 0, 0, 7); g.fill();
  g.strokeStyle = "#1a1a1a"; g.fillStyle = "#1a1a1a"; g.lineWidth = 6 * k; g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); if (o.laugh) { g.arc(x + s * 18 * k, y + 8 * k, 9 * k, PI, 0); g.stroke(); } else { g.arc(x + s * 18 * k, y + 5 * k, 6 * k, 0, 7); g.fill(); } }
  if (o.laugh) { g.fillStyle = "#7a1020"; g.beginPath(); g.arc(x, y + 20 * k, 18 * k, 0, PI); g.fill(); } else { g.beginPath(); g.arc(x, y + 18 * k, 14 * k, 0.3, PI - 0.3); g.stroke(); }
};
const lady = (g, x, y, k) => { g.fillStyle = "#4a2a18"; g.beginPath(); g.arc(x, y - 6 * k, 58 * k, 0, 7); g.fill(); g.fillRect(x - 58 * k, y - 6 * k, 116 * k, 72 * k); g.fillStyle = "#eebf95"; g.beginPath(); g.arc(x, y + 8 * k, 44 * k, 0, 7); g.fill(); g.fillStyle = "#4a2a18"; g.beginPath(); g.ellipse(x, y - 28 * k, 42 * k, 16 * k, 0, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 6 * k; g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 18 * k, y + 8 * k, 9 * k, PI, 0); g.stroke(); } g.beginPath(); g.arc(x, y + 18 * k, 14 * k, 0.3, PI - 0.3); g.stroke(); };
const cakeD = (g, x, y, k) => { g.fillStyle = "#fff3e0"; g.fillRect(x - 70 * k, y, 140 * k, 60 * k); g.fillStyle = "#ff7fa8"; g.fillRect(x - 70 * k, y, 140 * k, 20 * k); g.fillRect(x - 45 * k, y - 40 * k, 90 * k, 40 * k); for (const s of [-1, 0, 1]) { g.fillStyle = "#fff"; g.fillRect(x + s * 26 * k - 4 * k, y - 72 * k, 8 * k, 32 * k); g.fillStyle = "#ffb020"; g.beginPath(); g.ellipse(x + s * 26 * k, y - 84 * k, 7 * k, 13 * k, 0, 0, 7); g.fill(); } };
const KINDS = {
  cake: ["#ffd27a", "#ff9a3c", (g, x, y) => cakeD(g, x, y + 10, 1.1)],
  maths: ["#a8e6ff", "#2f8fd8", (g, x, y) => { g.fillStyle = "#0d3a66"; g.font = "900 78px Montserrat"; g.textAlign = "center"; g.fillText("7 x 8", x, y + 26); }],
  sad: ["#b9c2cc", "#5f6b7a", (g, x, y) => { g.strokeStyle = "#39424e"; g.lineWidth = 12; g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 40 - 14, y - 22); g.lineTo(x + s * 40 + 14, y - 22); g.stroke(); } g.beginPath(); g.arc(x, y + 60, 40, PI * 1.2, PI * 1.8); g.stroke(); }],
  sun: ["#fff0a0", "#ffb020", (g, x, y) => { g.fillStyle = "#39b5e0"; g.fillRect(x - 110, y + 14, 220, 90); g.fillStyle = "#ff7a1a"; g.beginPath(); g.arc(x, y + 14, 52, PI, 0); g.fill(); g.strokeStyle = "#ff7a1a"; g.lineWidth = 10; for (let i = 1; i < 6; i++) { const a = PI + (i * PI) / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * 68, y + 14 + Math.sin(a) * 68); g.lineTo(x + Math.cos(a) * 92, y + 14 + Math.sin(a) * 92); g.stroke(); } }],
  love: ["#ffd9e6", "#ff5f93", (g, x, y) => { lady(g, x - 42, y - 6, 0.95); girl(g, x + 52, y + 26, 0.75); }],
  name: ["#ffd9e6", "#ff5f93", (g, x, y) => { g.fillStyle = "#a01c50"; g.font = "700 116px Caveat"; g.textAlign = "center"; g.fillText("Inès", x, y + 34); }],
  laugh: ["#ffe9b0", "#ff9a3c", (g, x, y) => girl(g, x, y, 1.35, { laugh: true })],
  face: ["#d9e6ff", "#6f8fff", (g, x, y) => girl(g, x, y, 1.35)],
  walk: ["#c9f7c0", "#3fae5a", (g, x, y) => { g.fillStyle = "#2f7a4a"; g.fillRect(x - 110, y + 56, 220, 60); lady(g, x - 42, y - 4, 0.8); girl(g, x + 48, y + 16, 0.68, { laugh: true }); }],
  heart: ["#ffc9c9", "#e2473c", (g, x, y) => { g.fillStyle = "#c21f2f"; heartPath(g, x, y + 6, 62); }],
};
const orbTex = {}, haloTex = {};
const makeOrbs = () => { for (const k in KINDS) { const [a, b, d] = KINDS[k];
  orbTex[k] = cvTex(1024, 512, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); for (const x of [256, 768]) { const r = g.createRadialGradient(x, 256, 20, x, 256, 210); r.addColorStop(0, a); r.addColorStop(0.72, a); r.addColorStop(1, b); g.fillStyle = r; g.beginPath(); g.arc(x, 256, 210, 0, 7); g.fill(); g.save(); d(g, x, 256); g.restore(); } });
  haloTex[k] = cvTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 10, 64, 64, 62); r.addColorStop(0, b + "cc"); r.addColorStop(0.5, b + "55"); r.addColorStop(1, b + "00"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }); } for (const o of [...ORBS, ...SHELF]) dress(o, o.userData.kind); };
const orbGeo = new THREE.SphereGeometry(0.5, 40, 28), ORBS = [], SHELF = [];
function newOrb(parent, kind) {
  const g = new THREE.Group(), m = msh(orbGeo, sm("#ffffff", { roughness: 0.08, emissive: "#ffffff", emissiveIntensity: 0.55 }), 0, 0, 0, g); m.castShadow = false;
  const h = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3)), new THREE.PointsMaterial({ size: 2, transparent: true, depthWrite: false, toneMapped: false })); h.frustumCulled = false; g.add(h);
  g.userData = { m, h, kind }; parent.add(g); return g;
}
function dress(o, kind) { if (!orbTex[kind]) return; o.userData.kind = kind; const mm = o.userData.m.material; if (mm.map !== orbTex[kind]) { mm.map = mm.emissiveMap = orbTex[kind]; mm.needsUpdate = true; o.userData.h.material.map = haloTex[kind]; o.userData.h.material.needsUpdate = true; } }
for (let i = 0; i < 6; i++) ORBS.push(newOrb(scene, "love"));
function orb(i, kind, p, s = 1, glow = 1) { const o = ORBS[i]; dress(o, kind); o.visible = s > 0.01; o.position.copy(p); o.scale.setScalar(Math.max(s, 0.01)); o.userData.m.material.emissiveIntensity = 0.55 * glow; o.userData.h.visible = glow > 0.3; o.userData.h.material.size = 2.3 * s; return o; }
// ---- the receipt ----
const NEWS = new THREE.Group(); scene.add(NEWS);
const makeReceipt = () => {
  const t = cvTex(1024, 1360, (g, w, h) => {
    g.fillStyle = "#f3ead2"; g.fillRect(0, 0, w, h); let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 700; i++) { g.fillStyle = "rgba(120,90,40,0.05)"; g.fillRect(r() * w, r() * h, 14, 5); }
    g.fillStyle = "#2a2118"; g.textAlign = "center"; g.font = "900 74px Montserrat"; g.fillText("REÇU", w / 2, 100); g.font = "800 38px Montserrat"; g.fillText("BOUTIQUE DES SOUVENIRS", w / 2, 156);
    const dash = (y) => { for (let x = 50; x < w - 50; x += 34) g.fillRect(x, y, 20, 5); }; dash(190);
    g.fillStyle = "#c0281e"; g.font = "900 82px Montserrat"; g.fillText("VENDU :", w / 2, 300); g.fillStyle = "#2a2118"; g.font = "900 70px Montserrat"; g.fillText("TOUS LES SOUVENIRS", w / 2, 392, w - 90); g.fillText("DE MA FILLE", w / 2, 476); dash(530);
    g.fillStyle = "#c0281e"; g.font = "900 82px Montserrat"; g.fillText("MOTIF :", w / 2, 640); g.fillStyle = "#2a2118"; g.font = "900 70px Montserrat"; g.fillText("PAYER SON OPÉRATION", w / 2, 732, w - 90); g.fillText("DU CŒUR", w / 2, 816); dash(872);
    g.font = "800 44px Montserrat"; g.textAlign = "left"; g.fillText("TOTAL", 80, 946); g.textAlign = "right"; g.fillText("40 000 €", w - 80, 946); dash(984);
    g.save(); g.translate(w / 2, 1140); g.rotate(-0.035); g.fillStyle = "#1c3fb0"; g.textAlign = "center"; g.font = "700 122px Caveat"; g.fillText("Je vais l'oublier.", 0, 0); g.fillText("Mais elle vivra.", 0, 122); g.strokeStyle = "#1c3fb0"; g.lineWidth = 7; g.beginPath(); g.moveTo(-290, 150); g.quadraticCurveTo(0, 172, 290, 145); g.stroke(); g.restore();
  });
  const e = sm("#e2d6b6", { roughness: 1 }); msh(new THREE.BoxGeometry(1.7, 2.26, 0.04), [e, e, e, e, sm("#fff", { map: t, roughness: 0.95 }), e], 0, 0, 0, NEWS);
};
// ---- shoe box, cash case, cake, candles ----
const BOX = new THREE.Group(); scene.add(BOX); { const m = sm("#c98a4b", { roughness: 0.9 }), d = sm("#7a4d2b", { roughness: 1 }); const a = (w, h, dd, x, y, z, mm = m) => { const b = rbm(w, h, dd, mm, 0.03); b.position.set(x, y, z); BOX.add(b); return b; }; a(2.0, 0.08, 1.2, 0, 0.04, 0, d); a(2.0, 0.75, 0.08, 0, 0.38, 0.58); a(2.0, 0.75, 0.08, 0, 0.38, -0.58); a(0.08, 0.75, 1.2, 0.98, 0.38, 0); a(0.08, 0.75, 1.2, -0.98, 0.38, 0); const lid = new THREE.Group(); lid.position.set(0, 0.76, -0.62); BOX.add(lid); const l = rbm(2.12, 0.22, 1.32, sm("#e2473c", { roughness: 0.8 }), 0.04); l.position.set(0, 0.08, 0.62); lid.add(l); BOX.userData.lid = lid; const p = a(1.1, 0.03, 0.85, 0, 0.56, 0, sm("#f3ead2", { roughness: 1 })); p.rotation.y = 0.12; BOX.userData.paper = p; }
const billM = sm("#fff", { map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#7cc48a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f7a4a"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#2f7a4a"; g.font = "900 58px Montserrat"; g.textAlign = "center"; g.fillText("500 €", w / 2, 84); }), roughness: 0.8 }), billS = sm("#d8ecd9", { roughness: 0.9 });
const bundle = (p, x, y, z) => { const b = msh(new THREE.BoxGeometry(0.92, 0.26, 0.48), [billS, billS, billM, billS, billS, billS], x, y, z, p); const t = msh(new THREE.BoxGeometry(0.2, 0.275, 0.495), sm("#f3c53c"), x, y, z, p); t.castShadow = false; return b; };
const CASE = new THREE.Group(); scene.add(CASE); { const m = sm("#5a3a24", { roughness: 0.55 }), gd = sm("#d9b24a", { metalness: 0.7, roughness: 0.3 }); const b = rbm(3.2, 0.7, 1.9, m, 0.08); b.position.y = 0.35; CASE.add(b); const lid = rbm(3.2, 1.9, 0.3, m, 0.08); lid.position.set(0, 1.55, -1.2); lid.rotation.x = -0.25; CASE.add(lid); for (const s of [-1, 1]) { const q = rbm(0.24, 0.24, 0.1, gd, 0.02); q.position.set(s * 1.1, 0.5, 0.96); CASE.add(q); } for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) bundle(CASE, -0.98 + i * 0.98, 0.72 + k * 0.27, -0.56 + j * 0.55); }
const CASH = new THREE.Group(); scene.add(CASH); for (let i = 0; i < 9; i++) bundle(CASH, (i % 3) * 0.98 - 0.98, 0.14 + Math.floor(i / 6) * 0.27, (Math.floor(i / 3) % 2) * 0.55 - 0.27);
const CAKE = new THREE.Group(); scene.add(CAKE); { msh(new THREE.CylinderGeometry(1.35, 1.2, 0.12, 40), sm("#ffffff", { roughness: 0.2 }), 0, 0.06, 0, CAKE); msh(new THREE.CylinderGeometry(1.05, 1.05, 0.75, 40), sm("#fff0d8", { roughness: 0.8 }), 0, 0.5, 0, CAKE); msh(new THREE.CylinderGeometry(1.09, 1.09, 0.2, 40), sm("#ff7fa8", { roughness: 0.4 }), 0, 0.88, 0, CAKE); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; msh(new THREE.SphereGeometry(0.13, 12, 10), sm("#e2323c", { roughness: 0.25 }), Math.cos(a) * 0.88, 1.03, Math.sin(a) * 0.88, CAKE); } CAKE.userData.fl = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.3, x = Math.cos(a) * 0.45, z = Math.sin(a) * 0.45; msh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), sm(["#4aa3e0", "#ffd23f", "#8a5bd6"][i % 3]), x, 1.22, z, CAKE); const f = msh(new THREE.SphereGeometry(0.08, 10, 10), new THREE.MeshBasicMaterial({ color: "#ffb52e", toneMapped: false }), x, 1.6, z, CAKE); f.scale.y = 1.8; f.castShadow = false; CAKE.userData.fl.push(f); } }
const PROPS = [NEWS, BOX, CASE, CASH, CAKE, ...ORBS];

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
const SNOWFOG = new THREE.Fog("#b9cbe0", 14, 62);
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
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 })); gl.position.set(wx, wy, 4.69); h.add(gl);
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
      const lp = new THREE.Group(); lp.position.set(tx + 7, 0, 3.6); if (Math.abs(tx - 0) > 2) S.add(lp); // the post in front of the filmed area is left out
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
    }
    const car = new THREE.Group(); car.position.set(38, 0, 8); S.add(car);
    const cb = rbm(8, 1.8, 3.6, sm("#e8473a", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
    const ct = rbm(4.6, 1.5, 3.3, sm("#e8473a", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
    const cw = rbm(4.3, 1.1, 3.36, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.4); cw.position.set(-0.4, 3.0, 0); car.add(cw);
    for (const [x, z] of [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), sm("#1d1d1f")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.75, z); wh.castShadow = true; car.add(wh); }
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
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    const billT = cvTex(128, 160, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#bbb"; for (let i = 0; i < 8; i++) g.fillRect(14, 36 + i * 14, 100, 5); g.fillStyle = "#d32f2f"; g.font = "bold 18px sans-serif"; g.fillText("COURSES", 44, 24); });
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 26, 34, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: Math.PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    REF.sofa = model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: Math.PI / 2, colors: { carpet: "#4f6fae" } });
    model(S, "cabinetTelevision", { w: 7, x: 13.8, z: 4, ry: -Math.PI / 2 });
    REF.tvModel = model(S, "televisionModern", { w: 6.4, x: 13.9, y: 2.7, z: 4, ry: -Math.PI / 2 });
    model(S, "lampRoundFloor", { h: 8, x: 13.6, z: 9.8 });
    model(S, "pottedPlant", { h: 5.5, x: 13.3, z: -9.8 });
    model(S, "pottedPlant", { h: 5.5, x: -13.2, z: 10.5 });
    model(S, "coatRackStanding", { h: 6.8, x: -13.6, z: 1.6 });
    model(S, "rugDoormat", { w: 4, x: -13.2, z: 6, ry: Math.PI / 2 });
    model(S, "lampRoundFloor", { h: 7.5, x: 13.4, z: -1.4 }); lamp(S, 11.6, 7.0, -2.0, "#ffc98a", 34, 24, ["night"]);
    model(S, "sideTableDrawers", { h: 3, x: 13.4, z: -8.0, ry: -Math.PI / 2 }); model(S, "plantSmall1", { h: 1.8, x: 13.3, y: 3, z: -8.0 });
    model(S, "rugRound", { w: 8, x: 9.4, z: -5.2, colors: { carpet: "#7fa7c9", carpetDarker: "#5f88ad" } });
    lamp(S, -9, 9.5, 3.5, "#ffd9a0", 14, 26, ["night"]);
    REF.tvScreenPos = V(13.9 - 0.42, 2.7 + 2.15, 4);
    picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#ff8fbf"; g.fillRect(90, 90, 34, 80); g.fillStyle = "#8e63d6"; g.fillRect(140, 70, 44, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(107, 78, 16, 0, 7); g.arc(162, 56, 19, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(92, 60, 30, 10); g.fillStyle = "#5b3421"; g.fillRect(142, 34, 40, 12); });
    if (0) picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#e9f5e1"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 90, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2e7d32"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h - 30); g.lineTo(w / 2, 40); g.stroke(); });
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
    const bt = cvTex(1400, 500, (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 47, 0, 20, h); g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "700 118px Caveat, cursive"; g.fillText("Tables de 7", 110, 140); g.font = "700 92px Caveat, cursive"; g.fillText("7 x 6 = 42      7 x 7 = 49", 140, 280); g.fillText("7 x 8 = ?", 140, 400); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(1220, 360, 50, 0, 7); g.fill(); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), sm("#fff", { map: bt, roughness: 0.9 })); board.position.set(0, 6.6, -11.84); S.add(board);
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
    for (const [x, col, t] of [[-11, "#ff8a80", "LIRE !"], [11, "#82b1ff", "MATHS"]]) picture(S, x, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.fillText(t, w / 2, h / 2 + 18); }, "#ffffff");
    picture(S, 0, 10.2, -11.95, 0, 1.4, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 40); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 + 20); g.stroke(); }, "#333");
  }
  // ================= MEMORY SHOP =================
  {
    const S = addSet("shop", 600);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#8a5a3a", "#74492d", [5, 5]), roughness: 0.4 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#5d4a8a", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: planks("#6b4430", "#5a3826", [1, 1]), roughness: 0.6 });
    room(S, { cx: 0, cz: 0, w: 24, d: 22, h: 13, floor: floorM, wall: wallM, low: lowM, lowH: 3.2, trim: "#d9b24a", ceil: "#efe6f7",
      openings: [{ wall: "S", at: 0, w: 4, h: 8.4, y0: 0, kind: "door", color: "#8a5a34" }, { wall: "S", at: -7.4, w: 5, h: 5, y0: 3.6, kind: "window", curtains: "#b3283a" }, { wall: "S", at: 7.4, w: 5, h: 5, y0: 3.6, kind: "window", curtains: "#b3283a" }, { wall: "E", at: 3, w: 5, h: 5, y0: 3.6, kind: "window", curtains: "#b3283a" }] });
    const wd = sm("#7a4d2b", { roughness: 0.55 }), wd2 = sm("#94603a", { roughness: 0.5 }), gold = sm("#d9b24a", { metalness: 0.65, roughness: 0.3 });
    const shelf = (x, z, ry, L) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); const b = (w, h, d, m, a, y, c) => { const q = rbm(w, h, d, m, 0.04); q.position.set(a, y, c); g.add(q); }; b(L, 9.4, 0.15, wd, 0, 4.7, 0.1); for (const s of [-1, 1]) b(0.25, 9.4, 1.5, wd2, s * L / 2, 4.7, 0.75); const ks = Object.keys(KINDS).filter((k) => !["name", "laugh", "face", "love", "walk"].includes(k)); for (let r = 0; r < 5; r++) { const y = 0.9 + r * 1.95; b(L, 0.18, 1.5, wd2, 0, y, 0.75); if (r < 4) for (let i = 0; i < Math.floor(L / 1.45); i++) { const o = newOrb(g, ks[(i * 2 + r * 3 + Math.round(L)) % ks.length]); o.position.set(-L / 2 + 0.95 + i * 1.45, y + 0.72, 0.8); o.scale.setScalar(0.98); o.userData.h.material.size = 1.7; msh(new THREE.CylinderGeometry(0.2, 0.3, 0.2, 20), gold, o.position.x, y + 0.18, 0.8, g); SHELF.push(o); } } };
    shelf(-5.4, -11, 0, 9.6); shelf(5.4, -11, 0, 9.6); shelf(-12, -3, PI / 2, 9.6); shelf(12, -5.4, -PI / 2, 8.4);
    const sign = cvTex(1024, 200, (g, w, h) => { g.fillStyle = "#3a2550"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f3c53c"; g.lineWidth = 12; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#ffe08a"; g.font = "900 104px Montserrat"; g.textAlign = "center"; g.fillText("SOUVENIRS", w / 2, 138); });
    msh(new THREE.BoxGeometry(9.6, 1.9, 0.2), [wd, wd, wd, wd, sm("#fff", { map: sign, emissive: "#ffffff", emissiveMap: sign, emissiveIntensity: 0.35 }), wd], 0, 11.2, -10.7, S);
    const ct = rbm(9, 2.9, 1.9, wd, 0.08); ct.position.set(0, 1.45, -3); S.add(ct); const top = rbm(9.5, 0.25, 2.3, wd2, 0.06); top.position.set(0, 3.0, -3); S.add(top); for (let i = 0; i < 4; i++) { const p = rbm(1.8, 1.9, 0.08, wd2, 0.03); p.position.set(-3.3 + i * 2.2, 1.45, -2.02); S.add(p); }
    REF.ctTop = 3.13; S.userData.solids.push(new THREE.Box3(V(600 - 4.75, 0, -4.15), V(600 + 4.75, 3.12, -1.85)));
    const reg = new THREE.Group(); reg.position.set(-3.6, 3.13, -3.1); reg.rotation.y = 0.2; S.add(reg); const rb1 = rbm(1.5, 0.8, 1.2, sm("#b3283a", { roughness: 0.35 }), 0.08); rb1.position.y = 0.4; reg.add(rb1); const rb2 = rbm(1.3, 0.6, 0.4, sm("#b3283a", { roughness: 0.35 }), 0.08); rb2.position.set(0, 1.1, -0.3); reg.add(rb2); msh(new THREE.BoxGeometry(1.0, 0.36, 0.05), sm("#0d2a18", { emissive: "#3dff8b", emissiveIntensity: 0.25 }), 0, 1.1, -0.08, reg);
    const rug = msh(new THREE.PlaneGeometry(8, 9), sm("#a8283a", { roughness: 0.95 }), 0, 0.02, 3.6, S); rug.rotation.x = -PI / 2; rug.castShadow = false;
    model(S, "pottedPlant", { h: 5, x: 10.4, z: 9.4 }); model(S, "pottedPlant", { h: 5, x: -10.4, z: 9.4 }); ceilingLight(S, -5, 2, 13); ceilingLight(S, 5, 2, 13);
    lamp(S, 0, 10.5, 1, "#ffe2b0", 26, 40, ["day"]); lamp(S, 0, 9.5, 2, "#ffb4d0", 20, 34, ["night"]);
  }
  // ================= HOSPITAL =================
  {
    const S = addSet("hosp", 700);
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#e6eef0", "#d3e0e4", 6, "#c3d0d5", [5, 5]), roughness: 0.4 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#dcefee", [1, 1]), roughness: 0.85 }), lowM = new THREE.MeshStandardMaterial({ map: paint("#8fc7c4", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: 0, w: 22, d: 20, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff", openings: [{ wall: "W", at: -2, w: 5, h: 5, y0: 4, kind: "window", curtains: "#b9dfe6" }, { wall: "E", at: 5, w: 4, h: 8, y0: 0, kind: "door", color: "#c9dfe2" }, { wall: "N", at: 7, w: 4, h: 4.6, y0: 4, kind: "window", curtains: "#b9dfe6" }] });
    const wh = sm("#f7fafb"), mt = sm("#c3c8cf", { metalness: 0.8, roughness: 0.25 }), bl = sm("#6fb3d6", { roughness: 0.9 });
    const b = (w, h, d, m, x, y, z, r = 0.08) => { const q = rbm(w, h, d, m, r); q.position.set(x, y, z); S.add(q); return q; };
    b(4.0, 0.3, 7.2, mt, 0, 1.7, -5.8); b(3.8, 0.6, 7.0, wh, 0, 2.1, -5.8, 0.2); b(4.1, 3.4, 0.25, wh, 0, 2.9, -9.45); b(4.1, 1.7, 0.25, wh, 0, 2.2, -2.15); b(2.4, 0.45, 1.3, sm("#ffffff", { roughness: 1 }), 0, 2.6, -8.3, 0.2); b(3.9, 1.05, 3.6, bl, 0, 2.72, -4.05, 0.3); b(3.94, 0.3, 0.7, wh, 0, 3.14, -5.65, 0.14);
    for (const x of [-1.8, 1.8]) for (const z of [-9, -2.6]) msh(new THREE.CylinderGeometry(0.1, 0.1, 1.7, 10), mt, x, 0.85, z, S);
    const mon = cvTex(512, 340, (g, w, h) => { g.fillStyle = "#08140f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3dff8b"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); g.moveTo(10, 190); for (const k of [0, 1, 2]) { const x = 30 + k * 160; g.lineTo(x + 40, 190); g.lineTo(x + 58, 90); g.lineTo(x + 78, 270); g.lineTo(x + 94, 190); } g.lineTo(w - 10, 190); g.stroke(); g.fillStyle = "#ff4f5f"; heartPath(g, 60, 52, 24); });
    msh(new THREE.CylinderGeometry(0.1, 0.1, 5, 10), mt, -3.2, 2.5, -8.6, S); msh(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 24), mt, -3.2, 0.08, -8.6, S); const ms = msh(new THREE.BoxGeometry(2.3, 1.6, 0.3), [wh, wh, wh, wh, sm("#fff", { map: mon, emissive: "#fff", emissiveMap: mon, emissiveIntensity: 0.7 }), wh], -3.2, 5.6, -8.5, S); ms.rotation.y = 0.25;
    msh(new THREE.CylinderGeometry(0.06, 0.06, 7, 10), mt, 3.1, 3.5, -8.8, S); msh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 24), mt, 3.1, 0.08, -8.8, S); b(0.9, 1.3, 0.3, sm("#bfe6f5", { roughness: 0.1 }), 3.1, 6.4, -8.8, 0.14);
    picture(S, -7.5, 7, -9.95, 0, 3, 2.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e2473c"; heartPath(g, w / 2, h / 2, h * 0.26); }, "#ffffff");
    model(S, "pottedPlant", { h: 5, x: -9.2, z: -8.4 }); ceilingLight(S, -4, -3, 12); ceilingLight(S, 5, -3, 12); lamp(S, -2, 9, 0, "#ffe2c0", 20, 30, ["night"]);
  }
  // ---- bookcase of Inès' house: turned photos on top, books hiding a box ----
  {
    const S = SETS.house, G = new THREE.Group(); G.position.set(BC.x, 0, BC.z); S.add(G); const wd = sm("#8a5a34", { roughness: 0.6 }), wd2 = sm("#a56d40", { roughness: 0.55 });
    const b = (w, h, d, m, x, y, z, r = 0.04) => { const q = rbm(w, h, d, m, r); q.position.set(x, y, z); G.add(q); return q; };
    b(6.4, 7.4, 0.12, wd, 0, 3.7, -0.75); for (const s of [-1, 1]) b(0.22, 7.4, 1.6, wd2, s * 3.2, 3.7, 0); for (const y of [0.3, 2.5, 4.7, 7.4]) b(6.4, 0.2, 1.6, wd2, 0, y, 0);
    const cols = ["#c0392b", "#2b6cb0", "#46b45a", "#f2b632", "#8a5bd6", "#2f9a93", "#e2883c"]; REF.books = new THREE.Group(); G.add(REF.books);
    const book = (p, x, y, i) => { const h = 1.35 + ((i * 7) % 4) * 0.12, w = 0.34 + ((i * 3) % 3) * 0.05; const k = rbm(w, h, 0.95, sm(cols[(i * 3) % 7], { roughness: 0.8 }), 0.03); k.position.set(x, y + 0.1 + h / 2, 0.25); p.add(k); const st = msh(new THREE.BoxGeometry(w * 0.7, 0.1, 0.02), sm("#f3e6c0"), x, y + h * 0.8, 0.735, p); st.castShadow = false; };
    for (let i = 0; i < 13; i++) book(G, -2.85 + i * 0.475, 0.3, i + 2); for (let i = 0; i < 13; i++) { const x = -2.85 + i * 0.475; book(Math.abs(x) < 1.3 ? REF.books : G, x, 2.5, i); }
    const bk = sm("#6b4a2f", { roughness: 0.9 }), bd = sm("#b99872", { roughness: 1 }), fr = (x, k, ry) => { const f = new THREE.Group(); f.position.set(x, 4.82, 0.15); f.rotation.set(0.13, ry, 0, "YXZ"); f.scale.setScalar(k); G.add(f); const o = rbm(1.5, 1.85, 0.14, bk, 0.03); o.position.y = 0.92; f.add(o); const i = rbm(1.22, 1.55, 0.04, bd, 0.01); i.position.set(0, 0.92, 0.075); f.add(i); const st = rbm(0.32, 1.1, 0.06, bk, 0.02); st.position.set(0, 0.58, 0.24); st.rotation.x = 0.28; f.add(st); for (const s of [-1, 1]) msh(new THREE.BoxGeometry(0.16, 0.06, 0.03), sm("#d9b24a", { metalness: 0.6 }), s * 0.5, 1.5, 0.1, f); return f; };
    fr(-2.2, 1, 0.08); fr(-0.4, 1.08, -0.06); fr(1.35, 0.95, 0.1); REF.flip = fr(2.55, 0.7, -0.2);
    const pt = cvTex(256, 320, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#9fdcff"); q.addColorStop(1, "#ffe6b8"); g.fillStyle = q; g.fillRect(0, 0, w, h); lady(g, 88, 170, 1.15); girl(g, 180, 210, 0.9, { laugh: true }); }); const pm = msh(new THREE.PlaneGeometry(1.22, 1.55), sm("#fff", { map: pt }), 0, 0.92, -0.08, REF.flip); pm.rotation.y = PI;
  }
}
const BC = { x: 7.6, z: -11.05 };

// ---------------- lighting presets ----------------
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  
  scene.fog = setName === "snow" ? SNOWFOG : null;
  if (setName === "snow") {
    scene.background = new THREE.Color("#a9bfd9"); hemi.color.set("#dce9ff"); hemi.groundColor.set("#a9b8cc"); hemi.intensity = 1.25;
    key.intensity = 1.5; key.color.set("#e6efff"); key.position.set(x + 18, 40, 30); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.4; renderer.toneMappingExposure = 0.92; return;
  }
  if (setName === "street" || setName === "beach") {
    scene.background = new THREE.Color("#8fd0ff"); hemi.color.set("#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.3;
    key.intensity = 2.9; key.color.set("#fff3dc"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; return;
  }
  scene.background = new THREE.Color(mode === "night" ? "#16224f" : "#9ccdf0");
  const dimHall = setName === "shop" ? 0.8 : 1;
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  hemi.intensity *= dimHall; key.intensity *= dimHall;
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}
const X = { street: 0, class: 100, house: 300, shop: 600, hosp: 700 };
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
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.9; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, ((o.ly || 0) + 0.32) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1, k = 1.35) { const w = (p, l) => p.map((v, i) => l[i] + (v - l[i]) * k); p0 = w(p0, l0); p1 = w(p1, l1); const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, Math.max(p0[1], 0.5), p0[2]).lerp(V(p1[0] + dx, Math.max(p1[1], 0.5), p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const ROOM = { house: [-14.2, 14.2, -11.2, 11.4], class: [-13.2, 13.2, -11.2, 11.4], shop: [-10.2, 10.2, -9.3, 10.6], hosp: [-10.4, 10.4, -9.4, 9.4] };
function inRoom(set, p) { const b = ROOM[set]; if (!b) return; p.x = clamp(p.x, X[set] + b[0], X[set] + b[1]); p.z = clamp(p.z, b[2], b[3]); p.y = Math.min(p.y, set === "shop" ? 12.2 : 11.2); }
// ---- episode helpers ----
const loc = (ch, x, y, z) => { ch.root.updateMatrixWorld(true); return ch.root.localToWorld(V(x, y, z)); };
function L(ch, p0, l0, p1 = p0, l1 = l0, k = 1.3) { p0 = p0.map((v, i) => l0[i] + (v - l0[i]) * k); p1 = p1.map((v, i) => l1[i] + (v - l1[i]) * k); return (u) => ({ pos: loc(ch, ...p0).lerp(loc(ch, ...p1), u), look: loc(ch, ...l0).lerp(loc(ch, ...l1), u) }); }
const at = (set, x, y, z) => V(X[set] + x, y, z);
const GOLD = "#ffd23f", GREY = "#c3ccd6", RED = "#ff5a4d";
const arms = (ch, a, b, za = 0, zb = 0) => { ch.arms[0].rotation.set(a, 0, za); ch.arms[1].rotation.set(b, 0, zb); };
const sell = (lt, face) => { put(seller, "shop", 0.4, 0, -5.6, 0); idle(seller, lt); seller.face(face || { eyes: "squint", mouth: "grin", brows: "up" }); };
const headTop = (ch, y = 1.3) => headC(ch).add(V(0, y * ch.scale, 0));
const bob = (lt, i = 0) => Math.sin(lt * 2.4 + i * 1.7) * 0.09;
const paper = (ch, y = 2.75, z = 1.75, k = 0.62) => { NEWS.visible = true; NEWS.position.copy(loc(ch, 0, y, z)); NEWS.rotation.set(0, ch.root.rotation.y + PI, 0); NEWS.rotateX(-0.45); NEWS.scale.setScalar(k); };
const holdPaper = (lt) => { ines.free = true; arms(ines, -1.15, -1.15, 0.22, -0.22); ines.neck.rotation.x = 0.18; paper(ines); };
const flat = () => { NEWS.visible = true; NEWS.position.set(X.house + 6.4, 4.4, -3.4); NEWS.rotation.set(-0.3, 0.04, 0.02); };
const newsCam = (y0, y1, d0, d1, up0 = 0.35) => (u) => { const q = NEWS.quaternion, n = V(0, 0, 1).applyQuaternion(q), up = V(0, 1, 0).applyQuaternion(q); const p = NEWS.position.clone().addScaledVector(up, lerp(y0, y1, u) + up0); return { pos: p.clone().addScaledVector(n, lerp(d0, d1, u)), look: p }; };
// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
// --- 1. the rule
S(0, "shop", "day", 50, C("shop", [6.6, 6.4, 10.2], [-0.1, 4.9, -2.4], [5.8, 6.1, 8.8], [-0.1, 4.9, -2.4], 1), (lt) => {
  sell(lt); put(client, "shop", -1.4, 0, 0.3, PI / 2 + 0.35); idle(client, lt); client.face({ eyes: "closed", mouth: "smile" }); arms(client, -0.25, -0.25); seller.arms[0].rotation.set(-1.15, 0, 0); seller.arms[1].rotation.set(-1.15, 0, 0);
  const u = eio(seg(lt, 0.0, 1.3)), a = headTop(client, 0.75), b = at("shop", 0.3, 5.2, -3.4); const p = a.lerp(b, u); p.y += Math.sin(u * PI) * 0.9; orb(0, "sun", p, lerp(0.75, 1.35, u));
  return [{ num: "+ 500 €", col: GOLD, pos: p.clone().add(V(0, 0.8, 0)), at: 0.25, size: 104 }];
});
S(c("plus") - 0.15, "shop", "day", 40, C("shop", [0.5, 5.4, 6.2], [0, 4.5, -2.9], [0.3, 5.2, 5.2], [0, 4.5, -2.9], 1), (lt) => {
  const k = eout(seg(lt, 0.75, 0.35));
  const a = at("shop", -0.95, 3.85 + bob(lt) * 0.3, -2.7), b = at("shop", 0.85, 4.0 + bob(lt, 1) * 0.3, -2.7); orb(0, "sad", a, 1.35, 0.2); orb(1, "love", b, 1.35 + 0.35 * k, 1);
  return [{ num: "2 €", col: GREY, pos: a.clone().add(V(0, 0.8, 0)), at: 0.05, size: 92 }, { num: "90 000 €", col: GOLD, pos: b.clone().add(V(0, 1.0, 0)), at: 0.75, size: 92 }];
});
// --- 2. funny examples
S(c("voisin") - 0.25, "shop", "day", 42, C("shop", [4.6, 5.8, -8.4], [0.0, 4.9, 0.4], [4.0, 5.7, -7.4], [0.0, 4.9, 0.4], 1), (lt) => {
  put(neigh, "shop", 0, 0, 0.6, PI - 0.35); idle(neigh, lt); neigh.face({ eyes: "happy", mouth: "grin" }); const u = eio(seg(lt, 0.15, 0.9)); const p = headTop(neigh, 0.7).add(V(-0.75 * u, 0.55 * u, -0.8 * u)); orb(0, "cake", p, 0.6 + 0.65 * u); arms(neigh, -0.4, -0.4, -0.2, 0.2);
  CASH.visible = true; CASH.position.set(600 + 0.1, REF.ctTop, -3); return [{ num: "+ 800 €", col: GOLD, pos: headTop(neigh, 1.2).add(V(1.0, 0, 0)), at: 0.5, size: 84 }];
});
S(c("depuis") - 0.1, "house", "day", 44, C("house", [2.0, 6.6, 6.6], [0, 5.6, -2.8], [1.4, 6.4, 5.8], [0, 5.6, -2.8], 1), (lt) => {
  sitOn(neigh, REF.chairMom, 0, 1); neigh.extras.hat.visible = true; CAKE.visible = true; CAKE.position.set(300, REF.tableTop, -0.9); CAKE.scale.setScalar(0.72); const b = seg(lt, 0.75, 0.2) > 0.5; for (const f of CAKE.userData.fl) f.visible = !b; neigh.free = true; arms(neigh, -0.75, -0.75, 0.05, -0.05);
  neigh.neck.rotation.x = b ? -0.05 : 0.2; neigh.face(lt < 0.55 ? { eyes: "open", mouth: "smile" } : b && lt > 1.15 ? { eyes: "sparkle", mouth: "grin", blush: true } : { eyes: "closed", mouth: "o" });
  return [{ who: neigh, text: "Encore mon anniversaire !", at: 1.05, size: 46 }];
});
const board = (lt) => { put(teacher, "class", -1.4, 0, -4.4, 0.12); idle(teacher, lt); };
S(c("prof") - 0.25, "class", "day", 46, C("class", [1.2, 6.0, 5.6], [-0.7, 5.3, -5], [0.8, 5.9, 4.6], [-0.7, 5.3, -5], 1), (lt) => { board(lt); teacher.free = true; teacher.arms[0].rotation.set(-2.7, 0, -0.35); teacher.arms[1].rotation.set(-0.3, 0, 0.15); talk(teacher, lt, { eyes: "wide", mouth: "wobble", brows: "up" }, "o"); return [{ who: teacher, text: "7 x 8 = euh…", at: 0.4, size: 54 }]; });
S(c("maintenant") - 0.1, "class", "day", 40, F(teacher, { d: 4.6, d1: 3.9, yaw: 0.1, dy: 0.1, ly: -0.65, k: 1.6 }), (lt) => { board(lt); teacher.free = true; const n = Math.floor(lt / 0.32) % 2; arms(teacher, -2.0 - n * 0.3, -2.0 - (1 - n) * 0.3, 0.12, -0.12); teacher.neck.rotation.set(0.1, n ? 0.25 : -0.25, 0); teacher.face({ eyes: "squint", mouth: "wobble", brows: "sad", look: [n ? 0.9 : -0.9, 0.3] }); return [{ who: teacher, text: lt < 0.65 ? "1…" : lt < 1.15 ? "1… 2…" : "1… 2… 14 ?", at: 0.1, size: 56 }]; });
// --- 3. the mother who forgot
const home = (lt) => { put(mom, "house", -8.4, 0, 1.6, 0.5); idle(mom, lt, 0.7); };
S(c("mais") - 0.12, "house", "day", 54, C("house", [-3.2, 5.4, 11.2], [-6.9, 3.8, 1.8], [-3.8, 5.2, 10.4], [-6.9, 3.8, 1.8], 1), (lt) => { home(lt); mom.face({ eyes: "open", mouth: "smile", look: [-0.7, 0] }); put(ines, "house", -5.6, 0, 2.6, -0.7, 0.8); ines.neck.rotation.x = -0.15; idle(ines, lt); ines.face({ eyes: "sad", mouth: "smile", look: [-0.5, -0.4] }); });
S(c("oublie") - 0.1, "house", "day", 40, F(mom, { d: 3.9, d1: 3.3, yaw: 0.1, dy: 0.1, ly: -0.1 }), (lt) => { home(lt); mom.neck.rotation.z = 0.1; mom.face({ eyes: "open", mouth: "flat", brows: "up", look: [0, -0.5] }); return [{ who: mom, text: "…?", at: 0.35, size: 72 }]; });
S(c("prenom") - 0.35, "shop", "night", 42, C("shop", [0, 5.6, 8.0], [0, 4.5, -2.9], [0, 5.4, 7.2], [0, 4.5, -2.9], 1), (lt) => {
  const T = [c("prenom"), c("rire"), c("visage")].map((x) => x - c("prenom") + 0.25), P = [["name", -1.35, 3.8], ["laugh", 0, 3.8], ["face", 1.35, 3.8]]; const out = [];
  P.forEach(([k, x, y], i) => { const g = seg(lt, T[i] + 0.25, 0.25), p = at("shop", x, y + bob(lt, i) * 0.4, -2.7); orb(i, k, p, 1.15 * eout(seg(lt, T[i] - 0.35, 0.25)), 1); if (g > 0) out.push({ num: "VENDU", col: RED, pos: p.clone().add(V(0, 0.75, 0)), at: T[i] + 0.1, size: 58 }); }); return out;
});
S(c("maman", 2) - 0.12, "house", "day", 42, F(ines, { d: 4.4, d1: 3.9, yaw: 0.15, dy: 0.15, ly: -0.55, k: 1.7 }), (lt) => { put(ines, "house", -6.0, 0, 5.2, 0.7, 0.8); idle(ines, lt); ines.free = true; arms(ines, -1.3, -1.3, -0.35, 0.35); talk(ines, lt, { eyes: "sparkle", mouth: "grin", brows: "up" }, "laugh"); return [{ who: ines, text: "Maman, c'est moi !", at: 0.06, size: 52 }]; });
S(c("bonjour") - 0.12, "house", "day", 40, F(mom, { d: 3.8, d1: 3.4, yaw: -0.15, dy: 0.1, ly: -0.15 }), (lt) => { home(lt); talk(mom, lt, { eyes: "open", mouth: "smile", brows: "up", look: [0, 0.5] }, "talk"); mom.neck.rotation.x = 0.12; mom.arms[1].rotation.set(-0.3, 0, 0.2); return [{ who: mom, text: "Bonjour, petite.", at: 0.06, size: 52 }]; });
S(c("tu", 2) - 0.12, "house", "day", 38, F(ines, { d: 3.4, d1: 2.7, yaw: 0.1, dy: 0.05, k: 1.75 }), (lt) => { put(ines, "house", -6.0, 0, 5.2, 0.7, 0.8); const u = eio(seg(lt, 0.1, 0.5)); arms(ines, lerp(-0.8, -0.1, u), lerp(-0.8, -0.1, u)); ines.neck.rotation.x = 0.15 * u; ines.face(u < 0.5 ? { eyes: "wide", mouth: "smile" } : { eyes: "sad", mouth: "wobble", tears: seg(lt, 0.35, 0.6) * 0.6, look: [0, 0.4] }); });
S(c("l'etagere") - 0.35, "house", "day", 42, C("house", [6.0, 6.6, -3.4], [7.0, 5.7, -11], [7.8, 6.5, -4.4], [8.4, 5.7, -11], 1), (lt) => {});
S(c("etaient") - 0.1, "house", "day", 42, C("house", [4.0, 6.0, -3.6], [7.7, 4.9, -10.2], [4.4, 5.9, -4.3], [7.7, 4.9, -10.2], 1), (lt) => { put(ines, "house", 7.2, 0, -8.5, PI - 0.1, 0.8); idle(ines, lt); ines.root.rotation.y = -1.1; ines.face({ eyes: "sad", mouth: "frown" }); });
// --- 4. doubt
S(c("ines") - 0.12, "house", "day", 40, F(ines, { d: 3.6, d1: 3.1, yaw: -0.2, dy: 0.08, k: 1.7 }), (lt) => { put(ines, "house", 7.2, 0, -7.6, 0.15, 0.8); idle(ines, lt, 0.5); ines.arms[0].rotation.z = -0.2; ines.face({ eyes: "squint", mouth: "frown", brows: "angry", look: [0.6, 0] }); });
S(c("vendue") - 0.3, "shop", "day", 46, C("shop", [4.6, 6.4, 10.2], [0.6, 4.9, -2.2], [4.0, 6.2, 9.6], [0.6, 4.9, -2.2], 1), (lt) => { // what Inès imagines
  sell(lt, { eyes: "happy", mouth: "grin" }); seller.root.position.x = 602.0; put(mom, "shop", -0.9, 0, -0.1, 0.75); idle(mom, lt, 1.4); mom.free = true; arms(mom, -2.5 + Math.sin(lt * 9) * 0.2, -2.5 - Math.sin(lt * 9) * 0.2, -0.3, 0.3); mom.face({ eyes: "happy", mouth: "laugh" }); CASH.visible = true; CASH.position.set(601.5, REF.ctTop, -2.6); orb(0, "love", at("shop", 3.6, 3.75, -2.9), 1.1);
  const o = []; for (let i = 0; i < 4; i++) o.push({ num: "€", col: GOLD, pos: at("shop", -1.8 + i * 1.1, 6.0 + (i % 2) * 0.8, 0.2), at: 0.15 + i * 0.18, dur: 0.8, size: 110 }); return o;
});
const row = (lt) => [[kid1, 2.7, -4.6], [kid2, 3.1, -2.6], [kid3, 2.7, -0.6]].forEach(([k, x, z], i) => { put(k, "class", x, Math.abs(Math.sin(lt * 9 + i)) * 0.12, z, PI / 2, 0.8); k.free = true; k.face({ eyes: "happy", mouth: "laugh" }); k.neck.rotation.x = -0.12; k.arms[0].rotation.x = k.arms[1].rotation.x = -0.35; });
S(c("l'ecole") - 0.2, "class", "day", 58, C("class", [11.2, 5.4, -3.7], [2.9, 4.1, -2.6], [10.4, 5.3, -3.6], [2.9, 4.1, -2.6], 1), (lt) => { row(lt); kid1.arms[1].rotation.set(-1.45, 0, 0); return [{ who: kid1, text: "MDR", at: 0.3, size: 64 }, { who: kid3, text: "HAHA", at: 0.5, size: 60 }]; });
S(c("t'a") - 0.4, "class", "day", 40, F(kid1, { d: 4.0, d1: 3.5, yaw: 0.2, dy: 0.15 }), (lt) => { row(lt); kid2.root.visible = kid3.root.visible = false; kid1.root.position.y = 0; kid1.root.position.z = -1.6; talk(kid1, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }, "laugh"); kid1.arms[1].rotation.set(-1.5, 0, 0.1); return [{ who: kid1, text: "Contre une télé !", at: 0.35, size: 52 }]; });
S(c("tele") - 0.1, "class", "day", 40, F(ines, { d: 3.7, d1: 3.2, yaw: 0.15, dy: 0.1, ly: -0.15 }), (lt) => { put(ines, "class", 0.6, 0, -4.2, 0, 0.8); idle(ines, lt, 0.4); ines.neck.rotation.x = 0.2; ines.face({ eyes: "sad", mouth: "wobble", tears: seg(lt, 0, 0.5) * 0.5, blush: true, look: [0, 0.7] }); });
const fight = (lt) => { put(mom, "house", -8.4, 0, 1.6, 0.8); idle(mom, lt, 0.5); put(ines, "house", -5.4, 0, 4.7, PI + 0.8, 0.8); };
S(c("soirla") - 0.2, "house", "night", 46, C("house", [-1.6, 5.8, 10.6], [-7.2, 3.6, 2.9], [-2.2, 5.6, 9.8], [-7.2, 3.6, 2.9], 1), (lt) => { fight(lt); mom.face({ eyes: "wide", mouth: "flat", brows: "sad" }); ines.face({ eyes: "squint", mouth: "open", brows: "angry" }); arms(ines, 0.3, 0.3, -0.4, 0.4); });
S(c("tu", 3) - 0.12, "house", "night", 40, F(ines, { d: 3.6, d1: 2.9, yaw: 0.3, dy: 0.1, ly: -0.1, k: 1.7 }), (lt) => { fight(lt); mom.root.visible = false; talk(ines, lt, { eyes: "sad", mouth: "frown", brows: "angry", tears: 0.75 }, "open"); ines.neck.rotation.x = -0.12; arms(ines, 0.35, 0.35, -0.45, 0.45); return [{ who: ines, text: "Tu m'as vendue !", at: 0.06, size: 54 }]; });
S(c("mere", 3) - 0.25, "house", "night", 38, F(mom, { d: 3.6, d1: 2.9, yaw: 0.15, dy: 0.05, ly: -0.1 }), (lt) => { put(mom, "house", -8.4, 0, 1.6, 0.8); const u = eio(seg(lt, 0.35, 0.5)); mom.neck.rotation.x = u * 0.28; mom.face({ eyes: "sad", mouth: lt > 1 ? "wobble" : "flat", brows: "sad", look: [0, u] }); });
// --- 5. the night
const inBC = (lt, z = -8.4) => { put(ines, "house", BC.x, 0, z, PI, 0.8); };
S(c("nuitla") - 0.3, "house", "night", 46, C("house", [1.8, 6.6, -1.2], [7.0, 3.5, -8.6], [2.4, 6.4, -1.8], [7.4, 3.5, -8.8], 1), (lt) => { const u = seg(lt, 0, 1.25), k = eio(seg(lt, 1.1, 0.35)); put(ines, "house", lerp(4.3, 6.4, u), 0, lerp(-5.8, -8.0, u), lerp(2.4, PI - 0.5, k), 0.8); ines.free = true; walk(ines, Math.min(lt, 1.25), 0.8); for (const m of [...ines.legs, ...ines.arms]) m.rotation.x *= 1 - k; ines.arms[1].rotation.x += k * (-1.35 + Math.sin(lt * 9) * 0.15); ines.arms[0].rotation.x += k * (-1.15 - Math.sin(lt * 9) * 0.15); ines.face({ eyes: "squint", mouth: "flat" }); });
S(c("derriere") - 0.12, "house", "night", 42, C("house", [6.4, 5.4, -4.6], [7.6, 3.5, -10.6], [6.9, 5.0, -5.8], [7.6, 3.4, -10.6], 1), (lt) => { const u = eio(seg(lt, 0.1, 0.7)); REF.books.position.set(0, -0.2 * u, 0); REF.books.children.forEach((b, i) => { b.position.x += 0; }); REF.books.visible = u < 0.98; REF.books.position.z = 1.5 * u; REF.books.position.y = -2.2 * u * u; BOX.visible = true; BOX.position.set(300 + BC.x, 2.6, BC.z); BOX.scale.setScalar(1); });
const boxUp = (lt, op) => { put(ines, "house", 7.4, 0, -6.4, 0.1, 0.8); ines.free = true; arms(ines, -1.05, -1.05, 0.05, -0.05); ines.neck.rotation.x = 0.28; BOX.visible = true; BOX.position.copy(loc(ines, 0, 2.05, 2.15)); BOX.rotation.y = 0.1; BOX.userData.lid.rotation.x = -op * 1.9; };
S(c("boite") - 0.45, "house", "night", 42, L(ines, [1.6, 5.9, 8.0], [0, 3.6, 0.9], [1.4, 5.7, 7.2], [0, 3.6, 0.9], 1.15), (lt) => { boxUp(lt, 0); ines.face({ eyes: "wide", mouth: "o", brows: "up", look: [0, 0.9] }); });
S(c("dedans") - 0.1, "house", "night", 40, L(ines, [1.2, 8.2, 5.4], [0, 2.7, 1.8], [0.9, 7.6, 4.8], [0, 2.7, 1.9], 1.1), (lt) => { boxUp(lt, eio(seg(lt, 0.1, 0.5))); ines.face({ eyes: "open", mouth: "o", look: [0, 1] }); });
S(c("vieux") - 0.05, "house", "night", 42, L(ines, [1.6, 5.8, 7.4], [0, 4.0, 0.6], [1.4, 5.6, 6.6], [0, 4.1, 0.6], 1.2), (lt) => { put(ines, "house", 7.4, 0, -6.4, 0.1, 0.8); holdPaper(lt); ines.face({ eyes: "open", mouth: "flat", brows: "up", look: [0, 0.7] }); });
S(c("vendu", 3) - 0.12, "house", "night", 36, newsCam(0.3, 0.25, 6.4, 5.7), () => flat());
// --- 6. the truth
const given = (lt, z = 0.2) => { sell(lt, { eyes: "open", mouth: "flat" }); seller.neck.rotation.x = 0.15; put(mom, "shop", -0.9, 0, z, PI / 2 + 0.25); };
S(c("souvenirs", 2) - 0.15, "shop", "night", 46, C("shop", [5.4, 6.0, 7.4], [0.0, 5.3, -1.4], [4.8, 5.9, 6.4], [0.0, 5.3, -1.4], 1), (lt) => { given(lt); mom.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 0.8 }); arms(mom, -0.9, -0.9, 0.1, -0.1); const u = eio(seg(lt, 0, 1.1)); orb(0, "love", headTop(mom, 0.7).add(V(0.4 * u, 0.9 * u, -1.0 * u)), 0.7 + 0.8 * u); });
S(c("motif") - 0.1, "house", "night", 36, newsCam(-0.2, -0.25, 6.0, 5.3), () => flat());
S(c("operation") - 0.35, "hosp", "night", 50, C("hosp", [4.6, 8.0, 4.4], [-1.3, 3.9, -6.4], [3.8, 7.7, 3.2], [-1.3, 3.9, -6.6], 1), (lt) => {
  put(inesSick, "hosp", 0, 2.75, -5.0, 0, 0.8); inesSick.root.rotation.set(-PI / 2, 0, 0); inesSick.free = true; inesSick.neck.rotation.x = 0.22; inesSick.arms[0].rotation.z = -0.1; inesSick.arms[1].rotation.z = 0.1; inesSick.face({ eyes: "closed", mouth: "flat", brows: "sad" });
  put(mom, "hosp", -3.4, 0, -6.2, PI / 2); mom.free = true; idle(mom, lt, 0.5); mom.arms[0].rotation.set(-0.95, 0, 0.1); mom.arms[1].rotation.set(-0.3, 0, 0); mom.neck.rotation.x = 0.28; mom.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.8, look: [0, 0.7] });
});
S(c("ines", 4) - 0.15, "house", "night", 40, F(ines, { d: 4.1, d1: 3.3, yaw: 0.12, dy: 0.1, ly: -0.55, k: 1.65 }), (lt) => { put(ines, "house", 7.4, 0, -6.4, 0.1, 0.8); ines.free = true; const u = eio(seg(lt, 0.2, 0.5)); ines.arms[0].rotation.set(-0.15, 0, -0.05); ines.arms[1].rotation.set(lerp(-0.2, -1.12, u), 0, lerp(0, -0.72, u)); ines.neck.rotation.x = 0.22; ines.face({ eyes: "wide", mouth: "wobble", brows: "sad", tears: seg(lt, 0.5, 0.8) * 0.8, look: [0, 0.6] }); });
S(c("dessous") - 0.3, "house", "night", 36, newsCam(-0.95, -1.0, 5.4, 4.7), () => flat());
S(c("l'oublier") - 0.15, "shop", "night", 40, F(mom, { d: 4.9, d1: 4.4, yaw: -0.08, dy: 0.45, ly: -0.7, k: 1.75 }), (lt) => { put(mom, "shop", -0.5, 0, 3.2, 0.3); mom.free = true; arms(mom, -1.0, -1.0, 0.1, -0.1); mom.neck.rotation.x = 0.1; mom.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.9, look: [0, 0.4] }); orb(0, "love", loc(mom, 0, 3.3 + bob(lt) * 0.4, 1.9), 1.2); });
S(c("mais", 2) - 0.1, "house", "night", 38, F(ines, { d: 3.2, d1: 2.6, yaw: -0.1, dy: 0.05, k: 1.75 }), (lt) => { put(ines, "house", 7.4, 0, -6.4, 0.1, 0.8); arms(ines, -0.3, -0.3); ines.neck.rotation.x = 0.1; ines.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 0.95 }); });
// --- 7. new memories
const table2 = (lt) => { sitOn(mom, REF.chairMom, 0, 1); sitOn(ines, REF.chairLily, PI, 0.8); mom.free = ines.free = true; arms(mom, -0.7, -0.7); arms(ines, -0.8, -0.8); mom.neck.rotation.x = 0.08; ines.neck.rotation.x = -0.1; };
S(c("lendemain") - 0.12, "house", "morning", 52, C("house", [11.4, 8.2, 9.8], [0, 4.0, -0.2], [10.6, 7.9, 9.2], [0, 4.0, -0.2], 1), (lt) => { REF.sofa.visible = false; table2(lt); const u = eout(seg(lt, 0.5, 0.45)); ines.root.position.y += (1 - u) * 0.5; ines.root.position.z += (1 - u) * 0.7; mom.face({ eyes: "open", mouth: "flat", brows: "up" }); ines.face({ eyes: "open", mouth: "smile" }); });
S(c("bonjour", 2) - 0.12, "house", "morning", 40, F(ines, { d: 3.6, d1: 3.1, yaw: 0.3, dy: 0.2, ly: -0.1, k: 1.65 }), (lt) => { table2(lt); mom.root.visible = false; talk(ines, lt, { eyes: "happy", mouth: "smile", tears: 0.35, blush: true }, "talk"); return [{ who: ines, text: "Je m'appelle Inès.", at: 0.3, size: 52 }]; });
S(c("on") - 0.1, "house", "morning", 40, F(mom, { d: 3.7, d1: 3.2, yaw: -0.3, dy: 0.15, ly: -0.1 }), (lt) => { table2(lt); ines.root.visible = false; const u = lt > 0.45; mom.neck.rotation.z = -0.08; mom.face(u ? { eyes: "happy", mouth: "smile", blush: true } : { eyes: "open", mouth: "o", brows: "up" }); return [{ who: mom, text: "Avec plaisir !", at: 0.5, size: 52 }]; });
S(c("gateau") - 0.25, "house", "day", 46, C("house", [0.9, 6.4, 7.4], [0, 4.9, -2.4], [0.6, 6.3, 6.6], [0, 4.9, -2.4], 1), (lt) => { REF.chairMom.visible = false; put(mom, "house", -1.15, 0, -3.0, 0.15); put(ines, "house", 1.35, 0.5, -3.0, -0.15, 0.8); idle(mom, lt, 1.5); idle(ines, lt, 1.5); mom.free = ines.free = true; arms(mom, -1.1, -0.4); arms(ines, -0.3, -2.7 + Math.sin(lt * 12) * 0.2, 0, 0.3); CAKE.visible = true; CAKE.position.set(300.2, REF.tableTop, -0.6); CAKE.scale.setScalar(0.62); mom.face({ eyes: "happy", mouth: "grin", blush: true }); ines.face({ eyes: "happy", mouth: "laugh", blush: true }); });
S(c("balade") - 0.25, "street", "day", 50, C("street", [9.0, 5.0, 12.6], [2.0, 3.7, 1.8], [10.0, 4.9, 11.6], [3.4, 3.7, 1.8], 1), (lt) => { put(mom, "street", 3.1 + lt * 2.0, 0.3, 0.9, PI / 2); put(ines, "street", 0.7 + lt * 2.0, 0.3, 2.3, PI / 2, 0.8); walk(mom, lt, 0.8); walk(ines, lt + 0.3, 1.1); mom.neck.rotation.y = -0.45; ines.neck.rotation.y = 0.3; mom.face({ eyes: "happy", mouth: "smile" }); ines.face({ eyes: "happy", mouth: "grin" }); });
S(c("fou") - 0.2, "house", "day", 44, C("house", [10.4, 5.8, 6.4], [9.3, 3.9, -5.2], [10.2, 5.6, 5.4], [9.3, 3.9, -5.2], 1), (lt) => { put(mom, "house", 7.8, 0, -5.2, 0.2); put(ines, "house", 10.75, 0, -5.0, -0.2, 0.8); const s = Math.abs(Math.sin(lt * 10)); mom.root.position.y = s * 0.1; ines.root.position.y = (1 - s) * 0.12; mom.free = ines.free = true; arms(mom, -0.8, -0.8, 0.12, -0.12); arms(ines, -0.8, -0.8, 0.12, -0.12); mom.neck.rotation.set(-0.15, 0, 0.08); ines.neck.rotation.set(-0.2, 0, -0.1); mom.face({ eyes: "happy", mouth: "laugh", blush: true, tears: 0.25 }); ines.face({ eyes: "happy", mouth: "laugh", blush: true }); return [{ who: ines, text: "HAHAHA", at: 0.1, size: 60 }]; });
// --- 8. one year later
const deal = (lt) => { sell(lt); seller.root.position.x = 600.2; CASE.visible = true; CASE.position.set(600.6, REF.ctTop, -3.0); CASE.rotation.y = 0; put(mom, "shop", -1.2, 0, 0.6, PI - 0.4); put(ines, "shop", 1.2, 0, 0.9, PI + 0.1, 0.8); idle(mom, lt, 0.6); idle(ines, lt, 0.6); };
const newMem = (lt, ctr) => { const h = ctr || headC(mom); [["cake", -1.15, 2.0], ["walk", 0, 2.75], ["laugh", 1.15, 2.0]].forEach(([k, x, y], i) => orb(i, k, h.clone().add(V(x, y + bob(lt, i), 0)), 1.05)); };
S(c("an") - 0.2, "shop", "day", 56, C("shop", [5.2, 7.0, 10.6], [0.5, 5.1, -1.8], [4.6, 6.7, 9.8], [0.5, 5.1, -1.8], 1), (lt) => { deal(lt); newMem(lt, at("shop", 0.1, 4.3, 0.6)); seller.root.position.x = 603.1; CASE.position.x = 600.2; mom.face({ eyes: "open", mouth: "smile" }); ines.face({ eyes: "open", mouth: "smile" }); });
S(c("marchand") - 0.15, "shop", "day", 42, F(seller, { d: 4.6, d1: 4.0, yaw: 0.15, dy: 0.3, ly: 0.1 }), (lt) => { deal(lt); mom.root.visible = ines.root.visible = false; seller.root.position.x = 599.6; CASE.position.set(602.3, REF.ctTop, -2.9); CASE.rotation.y = -0.25; seller.free = true; arms(seller, -0.7, -0.7, -0.35, 0.35); talk(seller, lt, { eyes: "sparkle", mouth: "grin", brows: "up" }, "laugh"); return [{ who: seller, text: "1 000 000 € !", at: 0.35, size: 60 }]; });
S(c("ces") - 0.15, "shop", "day", 42, F(mom, { d: 5.0, d1: 4.5, yaw: 0.1, dy: 0.5, ly: 1.0, k: 1.7 }), (lt) => { put(mom, "shop", 0, 0, 1.2, PI); idle(mom, lt, 0.5); newMem(lt); mom.face({ eyes: "open", mouth: "smile", look: [0, -0.8] }); });
S(c("mere", 5) - 0.2, "shop", "day", 42, C("shop", [2.9, 6.0, -8.6], [0.1, 4.6, -1.2], [2.6, 5.9, -8.0], [0.1, 4.7, -1.0], 1), (lt) => { deal(lt); seller.root.visible = false; mom.root.rotation.y = PI - 0.15; CASE.rotation.y = 0; CASE.position.set(600.2, REF.ctTop, -3.0); CASE.rotation.y = PI * 0; mom.root.position.x = 599.6; ines.root.position.x = 602.4; mom.neck.rotation.x = 0.25; mom.face({ eyes: "open", mouth: "flat", look: [0.2, 0.9] }); ines.face({ eyes: "sad", mouth: "wobble", brows: "sad", look: [-0.6, -0.4] }); CASE.children[1].visible = false; });
const hug = (lt, u) => { put(mom, "shop", 0, 0, 0.8, PI / 2); put(ines, "shop", 1.28, 0, 0.8, -PI / 2, 0.8); mom.free = ines.free = true; arms(mom, lerp(-0.3, -0.92, u), lerp(-0.3, -0.92, u), 0.1 * u, -0.1 * u); arms(ines, lerp(-0.4, -1.15, u), lerp(-0.4, -1.15, u), 0.05, -0.05); mom.neck.rotation.x = 0.14; ines.neck.rotation.set(0, 0.95 * u, 0); mom.neck.rotation.y = -0.45 * u; };
S(c("puis") - 0.1, "shop", "day", 44, C("shop", [1.8, 5.8, 8.6], [0.6, 4.2, 0.8], [1.4, 5.5, 7.4], [0.6, 4.2, 0.8], 1), (lt) => { hug(lt, eio(seg(lt, 0.1, 0.5))); mom.face({ eyes: "closed", mouth: "smile", tears: 0.5, blush: true }); ines.face({ eyes: "closed", mouth: "smile", tears: 0.6, blush: true }); });
S(c("repondit") - 0.2, "shop", "day", 40, F(mom, { d: 3.6, d1: 3.0, yaw: 0.15, dy: 0.08, ly: -0.05 }), (lt) => { put(mom, "shop", 0, 0, 1.2, PI); idle(mom, lt, 0.4); const s = lt > 0.3; if (s) talk(mom, lt, { eyes: "happy", mouth: "smile" }, "talk"); else mom.face({ eyes: "open", mouth: "smile" }); return [{ who: mom, text: "Non, merci.", at: 0.3, size: 56 }]; });
S(c("sont", 2) - 0.12, "shop", "day", 50, C("shop", [1.0, 6.0, 10.4], [0, 5.2, -1.6], [0.8, 6.1, 10.6], [0, 5.2, -1.2], 1), (lt) => { sell(lt, { eyes: "wide", mouth: "o", brows: "up" }); seller.root.position.x = 600.35; CASE.visible = true; CASE.position.set(603.2, REF.ctTop, -3); const z = -0.35 + lt * 0.75; mom.free = ines.free = true; put(mom, "shop", -1.35, 0, z, 0.03); put(ines, "shop", 1.4, 0, z + 0.2, -0.03, 0.8); walk(mom, lt, 0.6); walk(ines, lt + 0.2, 0.75); newMem(lt, at("shop", 0, 4.15, z)); mom.face({ eyes: "happy", mouth: "smile", blush: true }); ines.face({ eyes: "happy", mouth: "laugh", blush: true }); });
SH.sort((a, b) => a.t - b.t);

// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"]/g, ""), low = clean.toLowerCase();
    // KEEP_CASE: proper names (and "I" in English) keep a capital, every other word is lowercase
    const t = low.replace("inès", "Inès");
    cur.push({ s: w.s, t }); if (/[.,!?;:]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const NUMS = [];
function numEl(i) { if (!NUMS[i]) { const d = document.createElement("div"); d.className = "num"; bubLayer.appendChild(d); NUMS[i] = d; } return NUMS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
// ---------------- render ----------------
let ready = false, lastT = -1;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  if (t === lastT) return; lastT = t; // same instant sought twice: the canvas is already right
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const k in SETS) SETS[k].visible = k === sh.set;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; ch.free = false; }
  for (const p of PROPS) { p.visible = false; p.scale.setScalar(1); }
  REF.books.visible = true; REF.books.position.set(0, 0, 0); REF.chairMom.visible = REF.sofa.visible = true; CASE.children[1].visible = true; BOX.rotation.set(0, 0, 0); BOX.userData.lid.rotation.x = 0; CASE.rotation.set(0, 0, 0); for (const f of CAKE.userData.fl) f.visible = true;
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) { ch.root.updateMatrixWorld(true); }
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
  for (const ch of vis) if (!ch.free) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u); inRoom(sh.set, cm.pos);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  for (const o of ORBS) if (o.visible) o.lookAt(camera.position);
  if (sh.set === "shop") for (const o of SHELF) o.lookAt(camera.position);
  if (window.__noRender) return; // tools/jumps.cjs: logic only
  composer.render();
  let n = 0, m = 0;
  for (const b of res) {
    const k = lt - b.at, pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    if (b.num) { // floating step counter (the rule of the world)
      const el = numEl(m++), p = project(b.pos || headC(b.who).add(V(0, 1.15 * b.who.scale, 0))); el.textContent = b.num; el.style.color = b.col; el.style.fontSize = (b.size || 72) + "px";
      const w = el.offsetWidth, h = el.offsetHeight, up = b.dur ? seg(k, 0, b.dur) : 0;
      el.style.transform = `translate(${clamp(p[0] - w / 2, 20, 1060 - w)}px, ${clamp(p[1] - h - up * 60, 600, 1750)}px) scale(${b.at === 0 ? 1 : pop})`; el.style.opacity = k < 0 || p[0] < -80 || p[0] > 1160 ? 0 : 1 - up * up; continue;
    }
    if (!b.text) continue;
    const el = bubbleEl(n++), p = project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  for (let j = m; j < NUMS.length; j++) NUMS[j].style.opacity = 0;
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt; window.__pose = () => { let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= lastT) i++; return { i, set: SH[i].set, ch: CH.map((c, k) => (c.root.visible ? [k, ...c.root.position.toArray(), ...c.arms.flatMap((a) => [a.rotation.x, a.rotation.z])] : null)).filter(Boolean) }; };
(async () => {
  // canvas textures use these fonts: load them first
  await Promise.all([document.fonts.load("900 40px Montserrat", "É0"), document.fonts.load("700 40px Montserrat", "É0"), document.fonts.load("700 40px Caveat", "é")]);
  makeReceipt(); await buildSets(); makeOrbs();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 288, (g, w, h) => { g.fillStyle = "#3f9d46"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i += 2) { g.fillStyle = "#48ad50"; g.fillRect(i * 64, 0, 64, h); } g.strokeStyle = "#fff"; g.lineWidth = 4; g.strokeRect(20, 20, w - 40, h - 40); g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w / 2, h - 20); g.arc(w / 2, h / 2, 44, 0, 7); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#e2473c" : "#fff"; g.fillRect(60 + ((i * 97) % 390), 50 + ((i * 61) % 180), 14, 22); } }) }));
  scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr);
  ready = true; window.__SH = SH.map((x) => x.t);
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
