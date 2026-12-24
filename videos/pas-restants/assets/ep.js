// ÉPISODE « PAS RESTANTS » (FR) — chacun naît avec un nombre de pas ; le compteur est au poignet.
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
const REF_BABY = {};
const SKIN = "#f2c8a0";
const txt = (s, size, y, col = "#fff") => (g, w) => { g.fillStyle = col; g.font = `900 ${size}px Montserrat, sans-serif`; g.textAlign = "center"; g.fillText(s, w / 2, y); };
const ballShirt = (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(0, 88, w, 14); g.fillRect(0, 196, w, 14); txt("10", 84, 180)(g, w); };
const knit = (g, w, h) => { g.fillStyle = "#f5f0e4"; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 50, 0); g.fill(); g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 90); g.lineTo(w / 2, h); g.stroke(); g.fillStyle = "#e9d9b0"; for (const y of [120, 165, 210]) { g.beginPath(); g.arc(w / 2 + 14, y, 7, 0, 7); g.fill(); } };
const suit = (tie) => (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 130); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = tie; g.beginPath(); g.moveTo(w / 2 - 13, 18); g.lineTo(w / 2 + 13, 18); g.lineTo(w / 2 + 18, 100); g.lineTo(w / 2, 122); g.lineTo(w / 2 - 18, 100); g.fill(); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 130); g.lineTo(w / 2, 256); g.stroke(); };
const stripes = (col) => (g, w, h) => { g.fillStyle = col; for (let i = 0; i < 6; i++) g.fillRect(0, 44 + i * 36, w, 12); };
const LEO = { skin: SKIN, hair: "spiky", hairColor: "#6b3d1e", seed: 5 };
const DAD = { skin: "#eebf95", hair: "short", hairColor: "#4a2c17", shirtColor: "#3f7d5c", pants: "#4b4a5c", shoes: "#5a3a2a", shirt: knit, seed: 9 };
const leo = makeChar({ ...LEO, shirtColor: "#e2473c", sleeves: "short", pants: "#33508f", shoes: "#ffffff", shirt: ballShirt });
const leoBig = makeChar({ ...LEO, hair: "short", shirtColor: "#24408e", pants: "#24408e", shoes: "#1c1c22", shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 60); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#f3c53c"; g.fillRect(64, 0, 34, h); g.fillRect(w - 98, 0, 34, h); } });
const dad = makeChar(DAD);
const dadNight = makeChar({ ...DAD, sleeves: "short" });
const dadSnow = makeChar({ ...DAD, shirtColor: "#2f5fa8", pants: "#39404f", shoes: "#4a3323", shirt: (g, w, h) => { g.fillStyle = "rgba(0,0,0,0.22)"; for (const y of [70, 130, 190]) g.fillRect(0, y, w, 7); g.fillStyle = "#ddd"; g.fillRect(w / 2 - 4, 0, 8, h); } });
const dadOld = makeChar({ ...DAD, hairColor: "#a3a3ab", shirtColor: "#3b4256", pants: "#3b4256", shoes: "#1c1c1f", shirt: suit("#c0392b") });
const coach = makeChar({ skin: "#d9a06f", hair: "slick", hairColor: "#2a1a10", shirtColor: "#ff7a1a", sleeves: "short", pants: "#23262e", shoes: "#e8e8e8", shirt: txt("COACH", 52, 150), seed: 2 });
const pizza = makeChar({ skin: "#f0c49c", hair: "short", hairColor: "#c96a25", shirtColor: "#d8322b", sleeves: "short", pants: "#2a2a33", shoes: "#222", shirt: txt("PIZZA", 56, 150), seed: 12 });
const teacher = makeChar({ skin: "#d9a57c", hair: "bun", hairColor: "#9a9aa2", lashes: true, glasses: true, shirtColor: "#7a3f86", pants: "#4a3f35", shoes: "#3a2a1a", shirt: suit("#e6d98a") });
const kid1 = makeChar({ skin: "#e8b98e", hair: "curly", hairColor: "#1d1d22", shirtColor: "#2f6fe0", sleeves: "short", pants: "#333a48", shoes: "#d23b3b", seed: 4, shirt: txt("COOL", 60, 150) });
const kid2 = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#c8502a", bow: "#46b45a", lashes: true, shirtColor: "#f3c623", sleeves: "short", pants: "#3a5a9a", shoes: "#333", seed: 8, shirt: stripes("rgba(255,255,255,0.6)") });
const kid3 = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 6, shirt: txt("23", 96, 165) });
const AUD = [["#f3cfae", "long", "#5b3421", "#c2547d"], ["#8a5a3c", "short", "#141414", "#3a7fb5"], ["#e8b98e", "bun", "#c9b7a0", "#5e8f57"], ["#f1c9a0", "slick", "#38322e", "#8a5a44"], ["#c98d62", "curly", "#22160f", "#d99a2b"], ["#f6d6b8", "long", "#e2b04a", "#6a5fc0"], ["#e0ab7c", "short", "#6e4422", "#a83b3b"], ["#7a4d33", "bun", "#1b1412", "#2f9a93"]].map(([skin, hair, hairColor, shirtColor], i) =>
  makeChar({ skin, hair, hairColor, shirtColor, lashes: hair === "long" || hair === "bun", pants: ["#2d3142", "#4a3f35", "#3a4a5a"][i % 3], shoes: "#222", seed: i + 20, shirt: i % 2 ? suit(["#2b6cb0", "#c0392b"][(i >> 1) % 2]) : stripes("rgba(255,255,255,0.22)") }));
const CH = [leo, leoBig, dad, dadNight, dadSnow, dadOld, coach, pizza, teacher, kid1, kid2, kid3, ...AUD];
for (const ch of CH) scene.add(ch.root);
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const msh = (geo, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (p) p.add(m); return m; };

// ---- THE RULE: step counter bracelet on the wrist (arms[1]) ----
const numCache = new Map();
function numTex(s, col) {
  const k = s + col;
  if (!numCache.has(k)) numCache.set(k, cvTex(256, 128, (g, w, h) => { g.fillStyle = "#0b0f14"; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 7; g.strokeRect(5, 5, w - 10, h - 10); g.shadowColor = col; g.shadowBlur = 12; g.fillStyle = col; g.font = `900 ${s.length > 4 ? 62 : s.length > 2 ? 84 : 106}px Montserrat, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, w / 2, h / 2 + 5); }));
  return numCache.get(k);
}
const numCol = (n) => (n <= 20 ? "#ff3b30" : n < 1000 ? "#ffb020" : "#3dff8b");
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
for (const ch of CH) {
  const g = new THREE.Group(); g.position.y = -1.42; ch.arms[1].add(g);
  g.add(rbm(1.1, 0.62, 1.1, sm("#15181d", { roughness: 0.3 }), 0.12));
  const m = new THREE.MeshBasicMaterial({ toneMapped: false });
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.48), m); const a = (i * Math.PI) / 2; p.position.set(Math.sin(a) * 0.556, 0, Math.cos(a) * 0.556); p.rotation.y = a; g.add(p); }
  ch.extras.count = g; g.visible = false;
  ch.count = (n) => { g.visible = true; m.map = numTex(fmt(n), numCol(n)); m.needsUpdate = true; };
}
// caps / hats / cap & gown / scarf
{
  const cap = (ch, col, label) => { const g = new THREE.Group(); ch.head.add(g); const d = msh(new THREE.SphereGeometry(0.8, 32, 16, 0, 7, 0, Math.PI / 2), sm(col), 0, 1.02, 0, g); d.scale.y = 0.75; const b = rbm(1.1, 0.1, 0.75, sm(col), 0.05); b.position.set(0, 1.08, 0.95); g.add(b); if (label) { const p = msh(new THREE.PlaneGeometry(0.7, 0.3), new THREE.MeshStandardMaterial({ map: cvTex(256, 110, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); txt(label, 62, 78, "#d8322b")(c, w); }) }), 0, 1.36, 0.77, g); p.rotation.x = -0.35; } };
  cap(coach, "#23262e"); cap(pizza, "#d8322b", "PIZZA");
  const wh = msh(new THREE.SphereGeometry(0.16, 16, 12), sm("#e8d24a", { metalness: 0.6, roughness: 0.3 }), 0, 1.25, 0.62, coach.hips);
  wh.scale.set(1, 0.8, 1);
  const cg = new THREE.Group(); leoBig.head.add(cg); leoBig.extras.cap = cg;
  msh(new THREE.CylinderGeometry(0.78, 0.8, 0.4, 32), sm("#1c3272"), 0, 1.3, 0, cg); const top = rbm(2.0, 0.1, 2.0, sm("#24408e"), 0.04); top.position.y = 1.55; cg.add(top);
  msh(new THREE.SphereGeometry(0.09, 12, 8), sm("#f3c53c"), 0, 1.62, 0, cg); const st = rbm(0.06, 0.05, 1.0, sm("#f3c53c"), 0.02); st.position.set(0.5, 1.62, 0); st.rotation.y = Math.PI / 2; cg.add(st); msh(new THREE.CylinderGeometry(0.05, 0.11, 0.6, 10), sm("#f3c53c"), 1.0, 1.3, 0, cg);
  const robe = rbm(2.1, 1.5, 1.14, sm("#24408e", { roughness: 0.8 }), 0.14); robe.position.y = -0.62; leoBig.hips.add(robe);
  const hat = msh(new THREE.SphereGeometry(0.83, 32, 16, 0, 7, 0, Math.PI / 2), sm("#c0392b", { roughness: 0.95 }), 0, 0.98, 0, dadSnow.head); hat.scale.y = 0.85;
  msh(new THREE.TorusGeometry(0.78, 0.13, 12, 32), sm("#f1ece2", { roughness: 1 }), 0, 1.0, 0, dadSnow.head).rotation.x = Math.PI / 2; msh(new THREE.SphereGeometry(0.2, 16, 12), sm("#f1ece2", { roughness: 1 }), 0, 1.75, 0, dadSnow.head);
  msh(new THREE.TorusGeometry(0.62, 0.2, 12, 32), sm("#c0392b", { roughness: 1 }), 0, 2.08, 0, dadSnow.hips).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const sn = msh(new THREE.SphereGeometry(0.5, 16, 10), sm("#ffffff", { roughness: 1 }), s * 1.45, 1.98, 0, dadSnow.hips); sn.scale.set(0.9, 0.25, 0.9); }
  // baby bundle held against dadSnow's chest
  const b = new THREE.Group(); b.position.set(0, 1.0, 1.15); dadSnow.hips.add(b); dadSnow.extras.baby = b;
  const w = msh(new THREE.CapsuleGeometry(0.46, 1.0, 8, 24), sm("#ffe9a8", { roughness: 0.95 }), 0, 0, 0, b); w.rotation.z = Math.PI / 2 - 0.25;
  const hd = new THREE.Group(); hd.position.set(-0.68, 0.32, 0.2); hd.rotation.z = 0.25; b.add(hd);
  msh(new THREE.SphereGeometry(0.42, 28, 20), sm(SKIN), 0, 0, 0, hd); const hood = msh(new THREE.SphereGeometry(0.5, 28, 20), sm("#ffd86b", { roughness: 0.95 }), 0, 0.05, -0.14, hd); hood.scale.z = 0.85;
  const fc = msh(new THREE.PlaneGeometry(0.6, 0.42), new THREE.MeshStandardMaterial({ transparent: true, map: cvTex(256, 180, (g) => { g.lineCap = "round"; g.lineWidth = 11; g.strokeStyle = "#111"; for (const x of [70, 186]) { g.beginPath(); g.arc(x, 66, 26, 0.4, Math.PI - 0.4); g.stroke(); } g.beginPath(); g.arc(128, 112, 20, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = "rgba(255,90,120,0.5)"; for (const x of [40, 216]) { g.beginPath(); g.ellipse(x, 112, 22, 13, 0, 0, 7); g.fill(); } }) }), 0, -0.02, 0.44, hd); fc.castShadow = false; REF_BABY.head = hd;
}
// leather ball, pizza boxes, water glass
const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 5), sm("#fff", { map: cvTex(512, 256, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#1b1b1f"; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.lineTo((i + (j % 2) * 0.5) * 85 + 20 + Math.cos(a) * 22, 32 + j * 64 + Math.sin(a) * 18); } g.fill(); } }) })); ball.castShadow = true; scene.add(ball);
const boxes = new THREE.Group(); scene.add(boxes);
for (let i = 0; i < 3; i++) { const b = rbm(2.9, 0.3, 2.0, [0, 1, 2, 3, 4, 5].map((k) => k === 2 ? sm("#fff", { map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f3e6cf"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8322b"; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.fill(); txt("PIZZA", 46, 144)(g, w); }) }) : sm("#e6d3b0")), 0.04); b.position.y = i * 0.32; b.rotation.y = (i % 2) * 0.08; boxes.add(b); }
const glass = new THREE.Group(); { msh(new THREE.CylinderGeometry(0.24, 0.2, 0.62, 20, 1, true), sm("#dff1ff", { transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide }), 0, 0, 0, glass); msh(new THREE.CylinderGeometry(0.21, 0.18, 0.4, 20), sm("#58b8f5", { roughness: 0.05 }), 0, -0.08, 0, glass); glass.position.set(0, -2.0, 0.42); glass.rotation.x = 1.3; leo.arms[1].add(glass); leo.extras.glass = glass; }
// ---- wheelchair (seat 2.2 high; R6 legs stay straight on a raised leg-rest) ----
const WC = new THREE.Group(); scene.add(WC); const WHEELS = [];
{
  const fr = sm("#c3c8cf", { metalness: 0.85, roughness: 0.25 }), blk = sm("#1b1d22", { roughness: 0.6 }), pad = sm("#27407c", { roughness: 0.85 });
  const add = (w, h, d, m, x, y, z, r = 0.06) => { const b = rbm(w, h, d, m, r); b.position.set(x, y, z); WC.add(b); return b; };
  add(2.3, 0.3, 2.0, pad, 0, 2.0, 0.15, 0.1); add(2.3, 2.3, 0.24, pad, 0, 3.4, -0.72, 0.1);
  for (const s of [-1, 1]) {
    add(0.12, 3.4, 0.12, fr, s * 1.12, 2.95, -0.86); add(0.16, 0.16, 0.7, blk, s * 1.12, 4.65, -1.15); add(0.12, 0.12, 3.4, fr, s * 1.0, 1.8, 0.75); add(0.12, 1.4, 0.12, fr, s * 1.0, 1.1, 1.5);
    const w = new THREE.Group(); w.position.set(s * 2.3, 1.62, -0.35); WC.add(w); WHEELS.push(w);
    msh(new THREE.TorusGeometry(1.5, 0.12, 12, 48), blk, 0, 0, 0, w).rotation.y = Math.PI / 2; msh(new THREE.TorusGeometry(1.3, 0.05, 8, 48), fr, s * 0.16, 0, 0, w).rotation.y = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const sp = msh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 6), fr, 0, 0, 0, w); sp.rotation.x = (i / 8) * Math.PI; }
    const hub = msh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 20), fr, 0, 0, 0, w); hub.rotation.z = Math.PI / 2;
    msh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 8), fr, s * 1.65, 1.62, -0.35, WC).rotation.z = Math.PI / 2;
    const c = msh(new THREE.TorusGeometry(0.36, 0.12, 10, 24), blk, s * 1.0, 0.48, 1.5, WC); c.rotation.y = Math.PI / 2;
  }
  WC.userData.rest = [add(2.1, 0.14, 0.3, fr, 0, 1.95, 2.2), add(2.1, 1.0, 0.12, blk, 0, 2.45, 2.82)];
}
// ---- the old newspaper ----
const NEWS = new THREE.Group(); scene.add(NEWS);
const makeNews = () => {
  const t = cvTex(1024, 1360, (g, w, h) => {
    g.fillStyle = "#eadfc2"; g.fillRect(0, 0, w, h); let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(120,90,40,0.05)"; g.fillRect(r() * w, r() * h, 14, 5); }
    g.textAlign = "center"; g.fillStyle = "#231c12"; g.font = "900 60px Montserrat"; g.fillText("LE JOURNAL", w / 2, 86); g.fillRect(40, 112, w - 80, 6);
    g.font = "900 78px Montserrat"; g.fillText("UN PÈRE MARCHE", w / 2, 205); g.fillText("3 JOURS DANS LA NEIGE", w / 2, 290, w - 80); g.font = "900 58px Montserrat"; g.fillText("POUR SAUVER SON BÉBÉ", w / 2, 365);
    const x = 70, y = 400, pw = w - 140, ph = 480; const gr = g.createLinearGradient(0, y, 0, y + ph); gr.addColorStop(0, "#77706a"); gr.addColorStop(1, "#cfc8ba"); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
    g.fillStyle = "#f0ebdf"; g.beginPath(); g.moveTo(x, y + ph); g.lineTo(x, y + 370); g.quadraticCurveTo(w / 2, y + 310, x + pw, y + 380); g.lineTo(x + pw, y + ph); g.fill();
    g.fillStyle = "#4b4640"; for (const tx of [150, 260, 800, 900]) { g.beginPath(); g.moveTo(tx, y + 130); g.lineTo(tx + 60, y + 380); g.lineTo(tx - 60, y + 380); g.fill(); }
    g.fillStyle = "#2f2b27"; g.fillRect(450, y + 180, 120, 130); g.fillRect(455, y + 305, 50, 110); g.fillRect(515, y + 305, 50, 110); g.fillStyle = "#b9ab97"; g.beginPath(); g.arc(510, y + 138, 44, 0, 7); g.fill(); g.fillStyle = "#3a3530"; g.beginPath(); g.arc(510, y + 122, 46, Math.PI, 0); g.fill(); g.fillStyle = "#f4ecd8"; g.beginPath(); g.ellipse(512, y + 235, 78, 36, -0.2, 0, 7); g.fill(); g.fillStyle = "#b9ab97"; g.beginPath(); g.arc(456, y + 238, 22, 0, 7); g.fill();
    g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(x + r() * pw, y + r() * ph, 2 + r() * 4, 0, 7); g.fill(); }
    g.fillStyle = "rgba(40,32,20,0.55)"; for (let c = 0; c < 3; c++) for (let i = 0; i < 6; i++) g.fillRect(70 + c * 305, 915 + i * 22, i === 5 ? 170 : 275, 9);
    g.save(); g.translate(w / 2, 1165); g.rotate(-0.035); g.fillStyle = "#1c3fb0"; g.font = "700 104px Caveat"; g.fillText("Mes 12 derniers pas :", 0, 0); g.fillText("pour son diplôme", 0, 108); g.strokeStyle = "#1c3fb0"; g.lineWidth = 7; g.beginPath(); g.moveTo(-300, 135); g.quadraticCurveTo(0, 158, 300, 130); g.stroke(); g.restore();
  });
  const m = sm("#fff", { map: t, roughness: 0.95 }), e = sm("#d9cba8", { roughness: 1 });
  const p = msh(new THREE.BoxGeometry(1.7, 2.26, 0.05), [e, e, e, e, m, sm("#fff", { roughness: 1, map: cvTex(256, 340, (g, w, h) => { g.fillStyle = "#dccfae"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(40,32,20,0.5)"; g.fillRect(20, 20, 216, 16); for (let c = 0; c < 3; c++) for (let i = 0; i < 24; i++) if (c !== 1 || i > 9) g.fillRect(20 + c * 74, 52 + i * 11, 66, 4); g.fillStyle = "#8b8272"; g.fillRect(94, 50, 66, 100); }) })], 0, 0, 0, NEWS); p.castShadow = true;
};
const PROPS = [ball, boxes, WC, NEWS];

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
    const plateM = sm("#ffffff", { roughness: 0.25 });
    const mkPlate = () => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 0.12, 32), plateM); p.castShadow = p.receiveShadow = true; g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 8, 32), plateM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.07; g.add(rim);
      const egg = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24), sm("#fffdf5")); egg.position.set(-0.22, 0.1, 0.05); g.add(egg); const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10), sm("#ffb21e", { roughness: 0.3 })); yolk.scale.y = 0.6; yolk.position.set(-0.22, 0.15, 0.05); g.add(yolk);
      for (let k = 0; k < 2; k++) { const b = rbm(0.55, 0.08, 0.16, sm("#b5442f"), 0.04); b.position.set(0.3, 0.12, -0.15 + k * 0.25); b.rotation.y = 0.3; g.add(b); }
      const toast = rbm(0.42, 0.1, 0.42, sm("#d9a55a"), 0.06); toast.position.set(0.2, 0.14, 0.35); toast.rotation.y = 0.5; g.add(toast); return g; };
    REF.plateA = mkPlate(); REF.plateB = mkPlate(); S.add(REF.plateA); S.add(REF.plateB);
    const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.1, REF.tableTop + 0.02, z); S.add(f); }
    for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    const billT = cvTex(128, 160, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#bbb"; for (let i = 0; i < 8; i++) g.fillRect(14, 36 + i * 14, 100, 5); g.fillStyle = "#d32f2f"; g.font = "bold 18px sans-serif"; g.fillText("COURSES", 44, 24); });
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 26, 34, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: Math.PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: Math.PI / 2, colors: { carpet: "#4f6fae" } });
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
    const bt = cvTex(1400, 500, (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 47, 0, 20, h); g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "700 118px Caveat, cursive"; g.fillText("Course de fin d'année", 110, 140); g.font = "700 92px Caveat, cursive"; g.fillText("2 + 2 = 4      7 x 3 = 21", 140, 280); g.fillText("Vendredi : sport !", 140, 400); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(1220, 360, 50, 0, 7); g.fill(); });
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
    for (const [x, col, t] of [[-11, "#ff8a80", "LIRE !"], [11, "#82b1ff", "MATHS"]]) picture(S, x, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.fillText(t, w / 2, h / 2 + 18); }, "#ffffff");
    picture(S, 0, 10.2, -11.95, 0, 1.4, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 40); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 + 20); g.stroke(); }, "#333");
  }
  // ================= SCHOOL HALL (graduation) =================
  {
    const S = addSet("stage", 600);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#a8703f", "#925c30", [5, 6]), roughness: 0.4 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f1e2c6", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: planks("#8a5a34", "#7a4d2b", [1, 1]), roughness: 0.6 });
    room(S, { cx: 0, cz: -1, w: 32, d: 36, h: 15, floor: floorM, wall: wallM, low: lowM, lowH: 4, trim: "#fff7e6",
      openings: [{ wall: "W", at: -4, w: 5, h: 6, y0: 5, kind: "window", curtains: "#b3282d" }, { wall: "W", at: 7, w: 5, h: 6, y0: 5, kind: "window", curtains: "#b3282d" }, { wall: "E", at: -4, w: 5, h: 6, y0: 5, kind: "window", curtains: "#b3282d" }, { wall: "E", at: 7, w: 5, h: 6, y0: 5, kind: "window", curtains: "#b3282d" }, { wall: "S", at: 0, w: 5, h: 8.4, y0: 0, kind: "door", color: "#9a6a3c" }] });
    const deck = new THREE.MeshStandardMaterial({ map: planks("#d8a869", "#c89555", [6, 2]), roughness: 0.35 }), side = sm("#7a4d2b");
    const pl = msh(new THREE.BoxGeometry(31.9, 1.6, 10.9), [side, side, deck, side, side, side], 0, 0.8, -13.5, S);
    for (let i = 0; i < 4; i++) { const h = 1.6 - (i + 1) * 0.4 + 0.0001; if (h > 0.01) { const st = rbm(8, h + 0.0, 0.62, deck.clone(), 0.03); st.position.set(0, h / 2, -8.05 + 0.31 + i * 0.6); S.add(st); } }
    const curT = cvTex(512, 256, (g, w, h) => { for (let i = 0; i < 32; i++) { const k = 0.5 + 0.5 * Math.sin(i * 1.57); g.fillStyle = `rgb(${120 + k * 70},${18 + k * 18},${28 + k * 16})`; g.fillRect(i * 16, 0, 16, h); } });
    msh(new THREE.PlaneGeometry(31.8, 12.6), sm("#fff", { map: curT, roughness: 0.95 }), 0, 7.9, -18.7, S);
    for (const s of [-1, 1]) { const cu = rbm(4.4, 13, 0.9, sm("#fff", { map: curT, roughness: 0.95 }), 0.2); cu.position.set(s * 13.7, 8.1, -9.4); S.add(cu); }
    const val = rbm(31.6, 2.2, 0.6, sm("#fff", { map: curT, roughness: 0.95 }), 0.1); val.position.set(0, 13.8, -9.0); S.add(val); const gold = rbm(31.6, 0.25, 0.7, sm("#e2b84a", { metalness: 0.5, roughness: 0.35 }), 0.05); gold.position.set(0, 12.7, -9.0); S.add(gold);
    const ban = msh(new THREE.PlaneGeometry(15, 3), sm("#fff", { map: cvTex(1500, 300, (g, w, h) => { g.fillStyle = "#24408e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f3c53c"; g.lineWidth = 16; g.strokeRect(18, 18, w - 36, h - 36); txt("REMISE DES DIPLÔMES", 112, 188)(g, w); }), roughness: 0.8 }), 0, 10.6, -18.5, S); ban.castShadow = false;
    const pod = rbm(2.8, 3.4, 1.7, sm("#7b4a28"), 0.1); pod.position.set(6.5, 3.3, -11.5); S.add(pod); const pt = rbm(3.1, 0.2, 2.0, sm("#5d3519"), 0.05); pt.position.set(6.5, 5.05, -11.5); S.add(pt);
    msh(new THREE.CircleGeometry(0.75, 32), sm("#f3c53c", { metalness: 0.4 }), 6.5, 3.6, -10.63, S); const mic = msh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), sm("#222"), 6.5, 5.55, -11.2, S); mic.rotation.x = 0.4; msh(new THREE.SphereGeometry(0.13, 12, 10), sm("#222"), 6.5, 6.0, -11.0, S);
    for (const x of [-11, -8.4, 10.6]) model(S, "pottedPlant", { h: 5, x, y: 1.6, z: -16.5 });
    [["#f3c53c", -6], ["#5fb2f0", -5], ["#e2473c", -6.6], ["#f3c53c", 11.6], ["#5fb2f0", 12.6], ["#e2473c", 11]].forEach(([col, x], i) => { const y = 7.2 + (i % 3) * 0.9, z = -15.5 + (i % 2) * 0.7; const b = msh(new THREE.SphereGeometry(0.72, 24, 18), sm(col, { roughness: 0.2 }), x, y, z, S); b.scale.y = 1.2; const l = y - 0.8 - 1.6; msh(new THREE.CylinderGeometry(0.02, 0.02, l, 5), sm("#eee"), x, 1.6 + l / 2, z, S); });
    const runner = msh(new THREE.PlaneGeometry(4.4, 22), sm("#a8283a", { roughness: 0.95 }), 0, 0.02, 5.2, S); runner.rotation.x = -Math.PI / 2; runner.castShadow = false;
    REF.aud = [];
    for (const z of [-1, 4.2, 9.4]) for (const x of [-4.7, 4.7, -9.0, 9.0, -13.3, 13.3]) REF.aud.push(model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x, z, ry: Math.PI, colors: { carpet: "#a8283a" } }));
    for (const x of [-9, 0, 9]) for (const z of [-2, 8]) ceilingLight(S, x, z, 15);
    lamp(S, 0, 11, -9, "#ffe2b0", 25, 40, ["day"]);
  }
  // ================= SNOW STORM =================
  {
    const S = addSet("snow", 700);
    msh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4c6590"); gr.addColorStop(0.5, "#a9bfd9"); gr.addColorStop(1, "#dfe9f4"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }), 0, 0, 0, S).castShadow = false;
    const snowM = sm("#ffffff", { map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#eef4fb"; g.fillRect(0, 0, w, h); let s = 4; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "#ffffff" : "#dfe9f5"; g.fillRect(r() * w, r() * h, 5, 3); } }, [40, 40]), roughness: 0.95 });
    const gd = msh(new THREE.PlaneGeometry(400, 400), snowM, 0, 0, 0, S); gd.rotation.x = -Math.PI / 2;
    const hill = sm("#f4f8fd", { roughness: 1 }), pine = sm("#2f5a4a", { roughness: 0.9, flatShading: true }), trunk = sm("#5a3f2a");
    for (const [x, z, r, h] of [[-26, -38, 26, 9], [20, -46, 32, 12], [48, -30, 24, 8], [-52, -20, 22, 7]]) { const m = msh(new THREE.SphereGeometry(r, 40, 20), hill, x, -1, z, S); m.scale.y = h / r; }
    for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, x = -34 + i * 3.3, z = -9 - ((i * 7) % 16), k = 1 + ((i * 5) % 4) * 0.18; const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); S.add(g); msh(new THREE.CylinderGeometry(0.35, 0.45, 2, 10), trunk, 0, 1, 0, g); for (let j = 0; j < 3; j++) { msh(new THREE.ConeGeometry(2.5 - j * 0.6, 2.8, 10), pine, 0, 3 + j * 1.7, 0, g); msh(new THREE.ConeGeometry(1.9 - j * 0.5, 1.7, 10), hill, 0, 3.75 + j * 1.7, 0, g); } }
    for (let i = 0; i < 14; i++) { const f = msh(new THREE.CircleGeometry(0.36, 16), sm("#b9cbe0"), -1.6 - i * 1.15, 0.02, (i % 2 ? 0.5 : -0.5), S); f.rotation.x = -Math.PI / 2; f.scale.x = 1.35; f.castShadow = false; }
    const N = 1500, P = new Float32Array(N * 3); REF.flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(P, 3)), new THREE.PointsMaterial({ size: 0.16, transparent: true, depthWrite: false, map: cvTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 15); r.addColorStop(0, "#fff"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }) })); REF.flakes.frustumCulled = false; S.add(REF.flakes);
  }
  // ================= BEACH =================
  {
    const S = addSet("beach", 800);
    msh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2f8be0"); gr.addColorStop(0.5, "#aee3ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }), 0, 0, 0, S).castShadow = false;
    const sand = msh(new THREE.PlaneGeometry(400, 200), sm("#fff", { map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f3dca6"; g.fillRect(0, 0, w, h); let s = 4; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? "#eacf92" : "#fae8bd"; g.fillRect(r() * w, r() * h, 3, 3); } }, [40, 20]), roughness: 1 }), 0, 0, 85, S); sand.rotation.x = -Math.PI / 2;
    const sea = msh(new THREE.PlaneGeometry(400, 190), sm("#fff", { map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#2fb4d8"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo((i * 71) % 200, i * 28 + 10); g.quadraticCurveTo((i * 71) % 200 + 28, i * 28, (i * 71) % 200 + 56, i * 28 + 10); g.stroke(); } }, [24, 12]), roughness: 0.2 }), 0, 0.02, -105, S); sea.rotation.x = -Math.PI / 2;
    const foam = msh(new THREE.PlaneGeometry(400, 1.2), sm("#fff", { roughness: 1 }), 0, 0.04, -10, S); foam.rotation.x = -Math.PI / 2;
    for (const [x, z, s] of [[-9, -5, 1], [10, -6, 1.15]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g); for (let i = 0; i < 7; i++) msh(new THREE.CylinderGeometry(0.36, 0.44, 1.4, 12), sm(i % 2 ? "#a87b4a" : "#946a3d"), i * i * 0.05, 0.7 + i * 1.3, 0, g); for (let i = 0; i < 8; i++) { const l = msh(new THREE.SphereGeometry(1, 16, 8), sm("#3fa34a"), 1.8 + Math.cos(i * 0.785) * 1.9, 9.0, Math.sin(i * 0.785) * 1.9, g); l.scale.set(2.2, 0.14, 0.55); l.rotation.set(0, -i * 0.785, 0); l.rotateZ(-0.35); } }
    const wd = sm("#c98d4e"), cl = sm("#ffffff", { map: cvTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ff6f61"; g.fillRect(i * 16, 0, 16, h); } }), roughness: 0.9 });
    const bed = rbm(4.4, 0.35, 7, wd, 0.08); bed.position.set(0, 1.2, 0); S.add(bed); const mat = rbm(4.1, 0.3, 6.8, cl, 0.12); mat.position.set(0, 1.5, 0); S.add(mat); for (const x of [-1.9, 1.9]) for (const z of [-3, 3]) { const l = rbm(0.3, 1.1, 0.3, wd, 0.04); l.position.set(x, 0.55, z); S.add(l); }
    msh(new THREE.CylinderGeometry(0.1, 0.1, 10, 12), sm("#fff"), 4.2, 5, -2.6, S); const par = msh(new THREE.ConeGeometry(4.6, 1.8, 16), sm("#fff", { map: cvTex(256, 32, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#ffb020"; g.fillRect(i * 16, 0, 16, 32); } }), side: THREE.DoubleSide }), 4.2, 10.2, -2.6, S);
    const tb = msh(new THREE.CylinderGeometry(1, 1, 0.2, 24), wd, 4.4, 2.1, 1, S); msh(new THREE.CylinderGeometry(0.12, 0.12, 2, 10), wd, 4.4, 1, 1, S); msh(new THREE.CylinderGeometry(0.32, 0.24, 0.9, 20), sm("#ff9f43", { roughness: 0.15 }), 4.4, 2.65, 1, S); const str = msh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8), sm("#e2473c"), 4.5, 3.2, 1, S); str.rotation.z = -0.2;
  }
}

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
  const dimHall = setName === "stage" ? 0.72 : 1;
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  hemi.intensity *= dimHall; key.intensity *= dimHall;
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}
const X = { street: 0, class: 100, house: 300, stage: 600, snow: 700, beach: 800 };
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
const ROOM = { house: [-14.2, 14.2, -11.2, 11.4], class: [-13.2, 13.2, -11.2, 11.4], stage: [-15.2, 15.2, -18, 16.4] };
function inRoom(set, p) { const b = ROOM[set]; if (!b) return; p.x = clamp(p.x, X[set] + b[0], X[set] + b[1]); p.z = clamp(p.z, b[2], b[3]); p.y = Math.min(p.y, set === "stage" ? 14 : 11.2); }
const plates = { a: 0, b: 0 };
// ---- episode helpers ----
const PI = Math.PI;
function sitWC(ch, set, x, y, z, ry, spin = 0) {
  put(ch, set, x, y + 0.67, z, ry); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -PI / 2; ch.free = true;
  ch.arms[0].rotation.set(-0.95, 0, 0.05); ch.arms[1].rotation.set(-0.95, 0, -0.05); parkWC(set, x, y, z, ry, spin); return ch;
}
function parkWC(set, x, y, z, ry, spin = 0) { WC.visible = true; for (const p of WC.userData.rest) p.visible = !(set === "stage" && z > -1); // leg-rest folded once he stands
  WC.position.set(X[set] + x, y, z); WC.rotation.y = ry; for (const w of WHEELS) w.rotation.x = spin; }
const loc = (ch, x, y, z) => { ch.root.updateMatrixWorld(true); return ch.root.localToWorld(V(x, y, z)); };
// camera on the wrist counter: k = distance along the screen normal, f = offset toward the hand
function W1(ch, o = {}) { return (u) => { const g = ch.extras.count; ch.root.updateMatrixWorld(true); const p = g.getWorldPosition(V(0, 0, 0)), q = g.getWorldQuaternion(new THREE.Quaternion()); const n = V(o.side || 0, 0, 1).normalize().applyQuaternion(q), h = V(0, -1, 0).applyQuaternion(q); return { pos: p.clone().addScaledVector(n, lerp(o.d || 4.5, o.d1 || o.d || 4.5, u)).addScaledVector(h, o.f ?? 1.6), look: p.clone().addScaledVector(h, o.lf || 0) }; }; }
// camera in a character's own frame
function L(ch, p0, l0, p1 = p0, l1 = l0, k = 1.3) { p0 = p0.map((v, i) => l0[i] + (v - l0[i]) * k); p1 = p1.map((v, i) => l1[i] + (v - l1[i]) * k); return (u) => ({ pos: loc(ch, ...p0).lerp(loc(ch, ...p1), u), look: loc(ch, ...l0).lerp(loc(ch, ...l1), u) }); }
const newsAt = (ch, x, y, z, rx) => { NEWS.visible = true; NEWS.position.copy(loc(ch, x, y, z)); NEWS.rotation.set(0, ch.root.rotation.y, 0); NEWS.rotateX(rx); };
const wristPos = (ch) => { ch.root.updateMatrixWorld(true); return ch.extras.count.getWorldPosition(V(0, 0, 0)); };
const ND = [9.4, -5.4, -1.15]; // night wheelchair place in the living room
const sleeping = (lt) => { sitWC(dadNight, "house", ND[0], 0, ND[1], ND[2]); dadNight.count(12); dadNight.neck.rotation.set(0.28 + Math.sin(lt * 1.6) * 0.02, 0, 0.14); dadNight.face({ eyes: "closed", mouth: "flat" }); dadNight.hips.position.y = 2 + Math.sin(lt * 1.6) * 0.02; };
const lapNews = () => newsAt(dadNight, 0, 2.67, 1.25, -PI / 2);
const audience = (tears, lt) => AUD.forEach((a, i) => { sitOn(a, REF.aud[[0, 1, 2, 3, 6, 7, 8, 9][i]], PI); a.arms[0].rotation.x = a.arms[1].rotation.x = -0.9; a.neck.rotation.x = Math.sin(lt * 1.4 + i) * 0.04; a.face(tears ? { eyes: i % 3 ? "sad" : "happy", mouth: i % 2 ? "wobble" : "smile", tears: 0.7 } : { eyes: "open", mouth: "smile" }); });
const stairY = (z) => clamp((-6.0 - z) / 2.0, 0, 1) * 1.6;
const dadWalk = (z, p) => { put(dadOld, "stage", 0, stairY(z - 0.3), z, PI); dadOld.legs[0].rotation.x = Math.sin(p) * 0.42; dadOld.legs[1].rotation.x = -Math.sin(p) * 0.42; dadOld.arms[0].rotation.set(-0.35 - Math.sin(p) * 0.2, 0, -0.35); dadOld.arms[1].rotation.set(-0.35 + Math.sin(p) * 0.2, 0, 0.35); dadOld.neck.rotation.z = Math.sin(p) * 0.05; dadOld.root.rotation.z = Math.sin(p) * 0.03; };
const grad = (lt) => { put(leoBig, "stage", 0, 1.6, -10.6, 0, 0.92); idle(leoBig, lt); leoBig.extras.cap.visible = true; leoBig.count(61204); };
const principal = (lt) => { put(teacher, "stage", 6.5, 1.6, -13.2, -0.15); idle(teacher, lt); teacher.face({ eyes: "happy", mouth: "smile" }); };
const HX = 0;
const hug = (lt, u) => {
  grad(lt); put(dadOld, "stage", 0, 1.6, -9.25, PI); dadOld.count(0);
  dadOld.arms[0].rotation.set(lerp(-0.4, -1.72, u), 0, 0.16 * u); dadOld.arms[1].rotation.set(lerp(-0.4, -1.72, u), 0, -0.16 * u);
  leoBig.arms[0].rotation.set(lerp(-0.4, -1.2, u), 0, 0.12 * u); leoBig.arms[1].rotation.set(lerp(-0.4, -1.2, u), 0, -0.12 * u);
  leoBig.extras.cap.visible = false; leoBig.free = dadOld.free = true; dadOld.neck.rotation.set(0.18, 0, 0.12); leoBig.neck.rotation.set(-0.1, 0, 0.12);
};
const carry = (set, x, y, z, ry, lt, sp) => {
  put(leoBig, set, x, y, z, ry, 0.92); walk(leoBig, lt, sp); for (const l of leoBig.legs) l.rotation.x *= 0.55; leoBig.arms[0].rotation.set(0.5, 0, 0); leoBig.arms[1].rotation.set(0.5, 0, 0); leoBig.count(61204 - Math.floor(lt * 2.6 * sp + 0.2)); leoBig.neck.rotation.x = 0.06; leoBig.free = dadOld.free = true;
  const by = Math.abs(Math.cos(lt * 7 * sp)) * 0.07; const b = loc(leoBig, 0, 0, -1.28);
  dadOld.root.visible = true; dadOld.root.position.set(b.x, y + 1.32 + by, b.z); dadOld.root.rotation.y = ry; dadOld.scale = 1; dadOld.count(0);
  dadOld.arms[0].rotation.set(-1.0, 0, 0.1); dadOld.arms[1].rotation.set(-1.0, 0, -0.1); dadOld.legs[0].rotation.x = -0.1 + Math.sin(lt * 7 * sp) * 0.06; dadOld.legs[1].rotation.x = -0.1 - Math.sin(lt * 7 * sp) * 0.06;
};
// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
// --- 1. the rule
S(0, "street", "day", 44, C("street", [8.6, 4.8, 13.5], [0.6, 3.6, 1.8], [8.8, 4.6, 12], [2.4, 3.6, 1.8]), (lt) => {
  const st = (ch, x, z, s, n, k) => { put(ch, "street", x + lt * 2.4, 0.3, z, PI / 2, s); walk(ch, lt + k, 0.9); const m = n - Math.floor(lt * 2.4 + k); ch.count(m); ch.arms[1].rotation.x = -0.9; return m; };
  const a = st(AUD[0], -3.2, 0.6, 1, 48213, 0), b = st(kid2, 1.6, 2.6, 0.8, 90412, 0.4); const d = st(AUD[1], 5.6, 0.2, 1, 7306, 0.7);
  AUD[0].face({ eyes: "open", mouth: "smile" }); kid2.face({ eyes: "happy", mouth: "grin" }); AUD[1].face({ eyes: "open", mouth: "flat" });
  return [{ num: fmt(a), who: AUD[0], n: a, at: 0 }, { num: fmt(b), who: kid2, n: b, at: 0 }, { num: fmt(d), who: AUD[1], n: d, at: 0 }];
});
S(c("pas") - 0.2, "street", "day", 40, C("street", [5.6, 1.5, 7.6], [1.6, 0.9, 2], [6.6, 1.5, 7.2], [3.4, 0.9, 2]), (lt) => {
  put(kid2, "street", 0.8 + lt * 2.6, 0.3, 2.2, PI / 2, 0.8); walk(kid2, lt); const n = 90405 - Math.floor(lt * 2.4); kid2.count(n);
  return [{ num: "-1", n: 5, at: 0.15, pos: V(2.0, 2.0, 2.6), dur: 0.4, size: 110 }, { num: "-1", n: 5, at: 0.6, pos: V(3.4, 2.0, 2.6), dur: 0.4, size: 110 }];
});
S(c("affiche") - 0.25, "street", "day", 42, L(kid3, [2.5, 6.0, 5.8], [0.7, 4.1, 1.0], [2.2, 5.7, 5.0], [0.8, 4.0, 1.1]), (lt) => {
  put(kid3, "street", 12, 0.3, 2.2, -0.2, 0.8); idle(kid3, lt, 0.5); kid3.count(75340); kid3.arms[1].rotation.set(-1.35, 0, -0.3); kid3.neck.rotation.set(0.25, 0.2, 0); kid3.face({ eyes: "open", mouth: "o", look: [0.4, 0.8] });
});
// --- 2. funny examples
S(c("prof") - 0.25, "street", "day", 44, C("street", [6.2, 4.8, 14.5], [-1.0, 4.3, 6], [11, 4.8, 14.5], [5.4, 4.3, 6]), (lt) => {
  put(coach, "street", -2.4 + lt * 5.2, 0.05, 6.4, PI / 2); walk(coach, lt, 2.1); coach.arms[0].rotation.x *= 1.6; coach.arms[1].rotation.x *= 1.6; coach.root.rotation.x = 0; coach.face({ eyes: "wide", mouth: "grin" });
  const n = Math.max(12, 640 - Math.floor(lt * 420)); coach.count(n); return [{ num: fmt(n), who: coach, n, at: 0, size: 96 }];
});
S(c("plat") - 0.3, "street", "day", 44, C("street", [5.6, 7.4, 2.6], [2.6, 0.8, -3.6], [5.2, 6.8, 2.0], [2.6, 0.8, -3.8]), (lt) => {
  put(coach, "street", 2.6, 0.55, -1.4, 0); coach.root.rotation.set(-PI / 2, 0, 0); coach.arms[0].rotation.z = -1.1; coach.arms[1].rotation.z = 1.1; coach.legs[0].rotation.z = -0.2; coach.legs[1].rotation.z = 0.2; coach.free = true; coach.count(0); coach.face({ eyes: "wide", mouth: "wobble", brows: "sad" });
  return [{ who: coach, text: "Oups…", at: 0.15, size: 60 }];
});
S(c("livreurs") - 0.25, "street", "day", 44, C("street", [7.8, 5.0, 10.2], [1.6, 4.5, 1.8], [8.6, 5.0, 9.8], [3.6, 4.5, 1.8]), (lt) => {
  put(pizza, "street", -0.6 + lt * 3.4, 0.3, 1.8, PI / 2); walk(pizza, lt, 1.4); pizza.arms[0].rotation.set(-1.0, 0, 0); pizza.arms[1].rotation.set(-1.0, 0, 0); pizza.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); pizza.free = true;
  const n = 1874 - Math.floor(lt * 7); pizza.count(n); boxes.visible = true; boxes.position.copy(loc(pizza, 0, 3.45, 1.95)); boxes.rotation.y = PI / 2;
  return [{ num: fmt(n), who: pizza, n, at: 0 }];
});
S(c("passent") + 0.05, "beach", "day", 46, C("beach", [6.6, 7.6, 10], [0.6, 2.0, -0.4], [5.8, 7.0, 9], [0.6, 2.0, -0.4]), (lt) => {
  put(pizza, "beach", 0, 2.17, 2.6, 0); pizza.root.rotation.set(-PI / 2, 0, 0); pizza.free = true; pizza.count(1702); pizza.face({ eyes: "closed", mouth: "smile", blush: true }); pizza.arms[0].rotation.z = -0.12; pizza.arms[1].rotation.z = 0.12;
  return [{ who: pizza, text: "Surtout, ne pas bouger.", at: 0.25, size: 46 }];
});
// --- 3. Léo's dad
const dayDad = (lt) => { sitWC(dad, "house", -8.2, 0, 1.6, 0.45); dad.neck.rotation.y = Math.sin(lt * 0.9) * 0.05; dad.neck.rotation.x = Math.sin(lt * 1.3) * 0.02; };
S(c("mais") - 0.12, "house", "day", 44, F(dad, { d: 6.4, d1: 5.2, yaw: 0.05, dy: 0.5, ly: -1.3, k: 1.6 }), (lt) => {
  dayDad(lt); dad.face({ eyes: "happy", mouth: "smile" });
  put(leo, "house", -4.9, 0, 0.4, -0.1, 0.8); idle(leo, lt); leo.face({ eyes: "open", mouth: "smile", look: [-0.6, 0] }); leo.count(80116);
});
S(c("marchait") - 0.35, "house", "day", 40, L(dad, [4.8, 2.6, 7.2], [0, 2.0, 0.9], [4.0, 2.4, 6.4], [0, 2.0, 1.1]), (lt) => { dayDad(lt); });
S(c("une") - 0.4, "house", "day", 42, F(dad, { d: 3.5, d1: 3.0, yaw: 0.2, dy: 0.1, ly: -0.1 }), (lt) => { dayDad(lt); dad.face({ eyes: "open", mouth: "smile", brows: "sad", look: [0.5, 0.3] }); });
S(c("restait") - 0.2, "street", "day", 46, C("street", [8.0, 5.0, 13.6], [0.4, 2.6, 2.0], [9.0, 4.8, 12.6], [2.2, 2.6, 2.0]), (lt) => {
  const x = -2 + lt * 1.7; sitWC(dad, "street", x, 0.3, 1.6, PI / 2, lt * 1.1); dad.arms[0].rotation.x = dad.arms[1].rotation.x = -0.45 + Math.sin(lt * 5) * 0.35; dad.face({ eyes: "open", mouth: "smile" });
  put(leo, "street", x + 4.4, 0.3, 1.9, PI / 2, 0.8); walk(leo, lt); leo.face({ eyes: "open", mouth: "flat" }); const n = 80102 - Math.floor(lt * 2.4); leo.count(n); return [{ num: fmt(n), who: leo, n, at: 0 }];
});
// --- 4. three refusals
S(c("papa", 2) - 0.12, "street", "day", 42, F(leo, { d: 4.8, d1: 4.3, yaw: 0.25, dy: 0.2, ly: -0.9 }), (lt) => {
  put(leo, "street", 4.6, 0.3, 2.2, 0.1, 0.8); idle(leo, lt, 1.3); talk(leo, lt, { eyes: "sparkle", mouth: "grin" }, "laugh"); leo.count(79880); leo.free = true; leo.arms[0].rotation.set(-1.25, 0, 0.42); leo.arms[1].rotation.set(-1.25, 0, -0.42);
  ball.visible = true; ball.position.copy(loc(leo, 0, 3.35, 2.25)); ball.rotation.set(0.3, lt, 0);
  return [{ who: leo, text: "On joue au foot ?", at: 0.08, size: 50 }];
});
S(c("desole") - 0.12, "house", "day", 40, F(dad, { d: 3.8, d1: 3.4, yaw: -0.25, dy: 0.15, ly: -0.2 }), (lt) => { dayDad(lt); talk(dad, lt, { eyes: "sad", mouth: "smile" }, "talk"); return [{ who: dad, text: "Désolé, champion.", at: 0.06, size: 48 }]; });
S(c("papa", 3) - 0.12, "house", "day", 44, F(leo, { d: 5.0, d1: 4.6, yaw: 0, dy: 0.3, ly: -0.7, k: 1.7 }), (lt) => {
  put(leo, "house", 9.4, Math.abs(Math.sin(lt * 8)) * 0.35, -4.6, 0.05 + Math.sin(lt * 4) * 0.3, 0.8); leo.free = true; leo.count(79512); leo.arms[0].rotation.set(-2.3 + Math.sin(lt * 8) * 0.4, 0, -0.5); leo.arms[1].rotation.set(-2.3 - Math.sin(lt * 8) * 0.4, 0, 0.5); leo.legs[0].rotation.z = -0.15 - Math.sin(lt * 8) * 0.12; leo.legs[1].rotation.z = 0.15 - Math.sin(lt * 8) * 0.12; leo.neck.rotation.z = Math.sin(lt * 8) * 0.15; leo.face({ eyes: "happy", mouth: "laugh", blush: true });
  return [{ who: leo, text: "Tu danses avec moi ?", at: 0.08, size: 48 }];
});
S(c("une", 2) - 0.12, "house", "day", 38, F(dad, { d: 3.3, d1: 3.0, yaw: 0.25, dy: 0.1, ly: -0.1 }), (lt) => { dayDad(lt); talk(dad, lt, { eyes: "sad", mouth: "flat", look: [0, 0.4] }, "talk"); return [{ who: dad, text: "Une autre fois…", at: 0.06, size: 48 }]; });
S(c("papa", 4) - 0.12, "street", "day", 44, C("street", [9.6, 4.0, 10.6], [4.2, 2.6, 2.0], [9.2, 3.8, 9.8], [4.4, 2.6, 2.0]), (lt) => {
  put(leo, "street", 4.6, 0.3, 2.3, PI / 2 - 0.35, 0.8); idle(leo, lt, 1.4); leo.legs[0].rotation.x = 0.4; leo.legs[1].rotation.x = -0.4; leo.arms[0].rotation.x = -0.9; leo.arms[1].rotation.x = 0.7; talk(leo, lt, { eyes: "sparkle", mouth: "grin" }, "laugh"); leo.count(79004);
  sitWC(dad, "street", 0.4, 0.3, 0.6, PI / 2); dad.face({ eyes: "sad", mouth: "smile" });
  return [{ who: leo, text: "On fait la course ?", at: 0.08, size: 50 }];
});
S(c("souriait") - 0.3, "house", "day", 38, F(dad, { d: 3.1, d1: 2.7, yaw: 0.05, dy: 0.05 }), (lt) => { dayDad(lt); dad.face({ eyes: "sad", mouth: "smile", blush: true }); });
S(c("cachait") - 0.3, "house", "day", 40, L(dad, [1.6, 5.9, 5.2], [0.45, 2.9, 1.1], [1.4, 5.5, 4.6], [0.45, 2.9, 1.1]), (lt) => {
  dayDad(lt); const u = eio(seg(lt, 0.1, 0.6)); dad.count(12); dad.extras.count.scale.setScalar(lerp(1, 0.8, u)); dad.extras.count.position.y = lerp(-1.42, -1.0, u); dad.arms[1].rotation.set(-1.15, 0, -0.18); dad.arms[0].rotation.set(lerp(-0.95, -1.42, u), 0, lerp(0.05, 0.62, u)); dad.neck.rotation.x = 0.25; dad.face({ eyes: "sad", mouth: "flat", look: [0.4, 0.8] });
});
// --- 5. doubt
S(c("leo", 2) - 0.1, "house", "day", 44, C("house", [-0.4, 4.4, 10.8], [-4.8, 3.0, 4.6], [-0.9, 4.3, 10.2], [-4.8, 3.0, 4.6]), (lt) => {
  dayDad(lt); dad.face({ eyes: "open", mouth: "flat" });
  put(leo, "house", -3.9, 0, 6.2, 0.55, 0.8); idle(leo, lt, 0.6); leo.count(78350); leo.arms[0].rotation.set(-0.25, 0, -0.3); leo.arms[1].rotation.set(-0.25, 0, 0.3); leo.neck.rotation.y = -0.25; leo.face({ eyes: "squint", mouth: "frown", brows: "angry" });
});
const cls = (lt, laugh) => { const b = Math.abs(Math.sin(lt * 9)) * 0.1 * laugh; [kid1, kid2, kid3].forEach((k, i) => { sitOn(k, REF.studentChairs[i], PI, 0.8); k.root.position.y += b * (0.8 + i * 0.15); k.count([64120, 90233, 75112][i]); k.arms[0].rotation.x = k.arms[1].rotation.x = -1.1; k.face({ eyes: "happy", mouth: "laugh" }); }); };
S(c("l'ecole") - 0.25, "class", "day", 58, C("class", [11.2, 5.4, -3.7], [2.9, 4.1, -2.6], [10.4, 5.3, -3.6], [2.9, 4.1, -2.6], 1), (lt) => {
  [[kid1, 2.7, -4.6], [kid2, 3.1, -2.6], [kid3, 2.7, -0.6]].forEach(([k, x, z], i) => { put(k, "class", x, Math.abs(Math.sin(lt * 9 + i)) * 0.12, z, PI / 2, 0.8); k.free = true; k.count([64120, 90233, 75112][i]); k.face({ eyes: "happy", mouth: "laugh" }); k.neck.rotation.x = -0.12; k.arms[0].rotation.x = k.arms[1].rotation.x = -0.35; }); kid1.arms[1].rotation.set(-1.45, 0, 0);
  return [{ who: kid1, text: "MDR", at: 0.35, size: 64 }, { who: kid3, text: "HAHA", at: 0.6, size: 60 }];
});
S(c("garde") - 0.6, "class", "day", 40, F(kid1, { d: 4.0, d1: 3.4, yaw: -0.25, dy: 0.15 }), (lt) => { cls(lt, 0.3); talk(kid1, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }, "laugh"); kid1.arms[1].rotation.set(-1.6, 0, 0.2); return [{ who: kid1, text: "Pour aller au frigo !", at: 0.3, size: 48 }]; });
S(c("aller") - 0.1, "class", "day", 40, F(leo, { d: 3.9, d1: 3.3, yaw: 0.2, dy: 0.1, ly: -0.2 }), (lt) => { put(leo, "class", 0.6, 0, -4.2, 0, 0.8); idle(leo, lt, 0.4); leo.count(78011); leo.neck.rotation.x = 0.2; leo.face({ eyes: "sad", mouth: "wobble", tears: seg(lt, 0.1, 0.8) * 0.4, blush: true, look: [0, 0.7] }); });
const fight = (lt) => { sitWC(dad, "house", -8.2, 0, 1.6, 0.9); put(leo, "house", -4.4, 0, 4.6, PI + 0.9, 0.8); leo.count(77950); };
S(c("soirla") - 0.2, "house", "night", 46, C("house", [-2.0, 6.0, 11.0], [-6.4, 3.0, 2.6], [-2.6, 5.7, 10.2], [-6.4, 3.0, 2.6]), (lt) => { fight(lt); dad.face({ eyes: "wide", mouth: "flat", brows: "sad" }); leo.face({ eyes: "squint", mouth: "open", brows: "angry" }); leo.arms[0].rotation.set(0.3, 0, -0.4); leo.arms[1].rotation.set(0.3, 0, 0.4); });
S(c("tu", 3) - 0.15, "house", "night", 40, F(leo, { d: 3.7, d1: 3.0, yaw: 0.35, dy: 0.1, ly: -0.1, k: 1.65 }), (lt) => { fight(lt); dad.root.visible = false; WC.visible = false; leo.root.position.x = X.house - 4.4; talk(leo, lt, { eyes: "sad", mouth: "frown", brows: "angry", tears: 0.7 }, "open"); leo.neck.rotation.x = -0.1; leo.arms[0].rotation.set(0.35, 0, -0.45); leo.arms[1].rotation.set(0.35, 0, 0.45); return [{ who: leo, text: "Même pas pour moi !", at: 0.4, size: 50 }]; });
S(c("baissa") - 0.45, "house", "night", 38, F(dad, { d: 3.6, d1: 3.0, yaw: 0.2, dy: 0.05, ly: -0.15 }), (lt) => { sitWC(dad, "house", -8.2, 0, 1.6, 0.6); const u = eio(seg(lt, 0.3, 0.6)); dad.neck.rotation.x = u * 0.32; dad.face({ eyes: "sad", mouth: "wobble", look: [0, u], tears: seg(lt, 0.9, 0.9) * 0.6 }); });
// --- 6. the night
S(c("nuitla") - 0.35, "house", "night", 46, C("house", [-4.6, 6.2, 0.4], [-11.0, 3.4, 6.2], [-4.9, 6.0, 0.8], [-10.2, 3.4, 6.0], 1.0), (lt) => { put(leo, "house", -12.0 + lt * 1.1, 0, 6.1, PI / 2, 0.8); walk(leo, lt, 0.6); leo.count(77941 - Math.floor(lt * 1.4)); leo.face({ eyes: "squint", mouth: "flat" }); });
S(c("boire") - 0.3, "house", "night", 42, F(leo, { d: 4.2, d1: 3.9, yaw: 0.3, dy: 0.9, ly: -0.3, k: 1.45 }), (lt) => { put(leo, "house", -4.6, 0, -6.6, 0.25, 0.8); leo.free = true; const u = eio(seg(lt, 0.1, 0.4)); leo.extras.glass.visible = true; leo.count(77920); leo.arms[1].rotation.set(lerp(-1.1, -1.55, u), 0, lerp(-0.1, -0.5, u)); leo.neck.rotation.x = -0.12 * u; leo.face({ eyes: "closed", mouth: "o" }); return [{ who: leo, text: "glou glou", at: 0.25, size: 42 }]; });
S(c("dormait") - 0.55, "house", "night", 46, C("house", [2.6, 8.0, 4.4], [8.9, 4.8, -3.9], [3.0, 7.6, 3.6], [8.9, 4.8, -3.9], 1), (lt) => { sleeping(lt); lapNews(); put(leo, "house", 9.6, 0, 0.2, PI + 0.1, 0.8); idle(leo, lt); leo.count(77902); return [{ who: dadNight, text: "zzz", at: 0.4, size: 44 }]; });
S(c("manche", 2) - 0.15, "house", "night", 40, L(dadNight, [2.8, 6.2, 6.0], [0.9, 2.9, 1.1], [2.5, 5.7, 5.2], [1.1, 2.8, 1.2]), (lt) => { sleeping(lt); lapNews(); });
S(c("poignet", 3) - 0.35, "house", "night", 36, W1(dadNight, { d: 5.0, d1: 3.1, f: 1.6 }), (lt) => { sleeping(lt); lapNews(); });
S(c("douze") - 0.15, "house", "night", 40, F(leo, { d: 3.3, d1: 2.8, yaw: -0.2, dy: 0.05, k: 1.75 }), (lt) => { sleeping(lt); dadNight.root.visible = true; put(leo, "house", 9.8, 0, -1.0, 0.1, 0.8); idle(leo, lt, 0.5); leo.count(77895); leo.face({ eyes: "wide", mouth: "o", brows: "up" }); return [{ who: leo, text: "12 ?!", at: 0.05, size: 72 }]; });
S(c("genoux") - 0.45, "house", "night", 40, L(dadNight, [0.9, 6.6, 5.0], [0, 2.6, 1.0], [0.5, 6.0, 4.0], [0, 2.6, 1.2]), (lt) => { sleeping(lt); lapNews(); });
const reading = (lt) => { sleeping(lt); put(leo, "house", 9.8, 0, -1.0, 0.08, 0.8); leo.free = true; leo.count(77890); leo.arms[0].rotation.set(-1.2, 0, 0.12); leo.arms[1].rotation.set(-1.2, 0, -0.12); leo.neck.rotation.x = 0.2; newsAt(leo, 0, 2.55, 2.1, -0.5); NEWS.rotateY(PI); NEWS.scale.setScalar(0.72); };
S(c("vieux") - 0.1, "house", "night", 42, L(leo, [1.6, 6.9, 7.4], [0, 4.6, 0.6], [1.4, 6.5, 6.6], [0, 4.6, 0.6]), (lt) => { reading(lt); leo.face({ eyes: "open", mouth: "o", brows: "up", look: [0, 0.6] }); });
const newsCam = (y0, y1, d0, d1) => (u) => { const q = NEWS.quaternion, n = V(0, 0, 1).applyQuaternion(q), up = V(0, 1, 0).applyQuaternion(q); const p = NEWS.position.clone().addScaledVector(up, lerp(y0, y1, u)); return { pos: p.clone().addScaledVector(n, lerp(d0, d1, u)), look: p }; };
const flatNews = () => { NEWS.visible = true; NEWS.position.set(X.house + 6.8, 4.2, -4.4); NEWS.rotation.set(-0.35, 0.05, 0.02); };
S(c("marche") - 0.5, "house", "night", 36, newsCam(0.7, 0.62, 6.6, 5.9), () => { flatNews(); });
// --- 7. flashback
S(c("trois") - 0.05, "snow", "day", 46, C("snow", [7.0, 4.6, 12.5], [0.6, 3.2, 0], [7.8, 4.4, 11.2], [2.0, 3.2, 0]), (lt) => { put(dadSnow, "snow", -0.4 + lt * 1.3, -0.25, 0, PI / 2); walk(dadSnow, lt, 0.65); snowDad(lt); const n = 9412 - Math.floor(lt * 380); dadSnow.count(n); return [{ num: fmt(n), who: dadSnow, n, at: 0, size: 96 }]; });
const snowDad = (lt) => { dadSnow.free = true; dadSnow.extras.baby.visible = true; dadSnow.arms[0].rotation.set(-0.95, 0, 0.42); dadSnow.arms[1].rotation.set(-0.95, 0, -0.42); dadSnow.root.rotation.x = 0; dadSnow.neck.rotation.x = 0.12; dadSnow.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); };
S(c("neige") - 0.1, "snow", "day", 42, F(dadSnow, { d: 4.8, d1: 4.2, yaw: 0.3, dy: 0.1, ly: -0.7 }), (lt) => { put(dadSnow, "snow", 0, -0.2, 0.3 + lt * 0.5, 0.15); walk(dadSnow, lt, 0.6); snowDad(lt); const n = 3120 - Math.floor(lt * 900); dadSnow.count(Math.max(n, 700)); });
S(c("sauver") - 0.15, "snow", "day", 40, L(dadSnow, [-1.0, 4.3, 5.4], [-0.35, 3.3, 1.2], [-0.9, 4.0, 4.4], [-0.45, 3.25, 1.2]), (lt) => { put(dadSnow, "snow", 0, -0.2, 0, 0); snowDad(lt); dadSnow.neck.rotation.x = 0.3; dadSnow.face({ eyes: "sad", mouth: "smile", look: [0, 0.8], tears: 0.3 }); dadSnow.count(214); });
S(c("c'etait") - 0.35, "house", "night", 38, F(leo, { d: 3.2, d1: 2.6, yaw: 0.15, dy: 0.05, k: 1.75 }), (lt) => { reading(lt); NEWS.visible = false; leo.arms[0].rotation.x = leo.arms[1].rotation.x = -0.5; leo.neck.rotation.x = 0.05; leo.face({ eyes: "wide", mouth: "wobble", brows: "sad", tears: seg(lt, 0.2, 0.7) * 0.7 }); });
S(c("dessous") - 0.3, "house", "night", 36, newsCam(-0.3, -0.62, 4.6, 3.6), () => { flatNews(); });
S(c("derniers") - 0.1, "house", "night", 40, F(leo, { d: 3.6, d1: 3.0, yaw: -0.15, dy: 0.05, k: 1.75 }), (lt) => { reading(lt); NEWS.visible = false; leo.arms[0].rotation.set(-0.5, 0, 0); leo.arms[1].rotation.set(-0.5, 0, 0); leo.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 0.9 }); });
S(c("garde", 2) - 0.1, "house", "night", 44, C("house", [3.6, 7.6, 3.2], [9.2, 4.0, -4.0], [3.0, 7.9, 4.0], [9.2, 4.0, -4.0], 1), (lt) => { sleeping(lt); lapNews(); put(leo, "house", 9.7, 0, -1.5, PI + 0.05, 0.8); leo.count(77880); leo.neck.rotation.x = 0.15; leo.arms[0].rotation.x = -0.9; leo.arms[0].rotation.z = 0.1; leo.face({ eyes: "closed", mouth: "wobble", tears: 0.8 }); });
// --- 8. ten years later
S(c("dix") - 0.1, "stage", "day", 48, C("stage", [2.4, 7.6, 7.0], [1.9, 5.6, -10.6], [2.2, 7.0, 4.6], [1.9, 5.5, -10.6], 1), (lt) => { audience(false, lt); grad(lt); leoBig.face({ eyes: "happy", mouth: "grin" }); leoBig.arms[1].rotation.set(-2.6, 0, 0.3 + Math.sin(lt * 7) * 0.15); principal(lt); talk(teacher, lt, { eyes: "happy", mouth: "smile" }, "talk"); return [{ who: teacher, text: "Léo !", at: 0.7, size: 56 }]; });
S(c("premier") - 0.15, "stage", "day", 44, C("stage", [3.4, 5.4, -7.6], [0, 4.2, 0], [2.8, 5.2, -6.8], [0, 4.2, 0]), (lt) => { audience(false, lt); sitWC(dadOld, "stage", 0, 0, -1.2, PI); dadOld.count(12); dadOld.face({ eyes: "happy", mouth: "smile", tears: 0.3 }); });
S(c("leva") - 0.45, "stage", "day", 46, C("stage", [3.6, 4.8, -9.6], [0, 4.0, -1.6], [3.2, 5.2, -9.0], [0, 4.7, -2.2]), (lt) => { audience(false, lt); parkWC("stage", 0, 0, -0.6, PI); const u = eio(seg(lt, 0.05, 0.75)); put(dadOld, "stage", 0, lerp(0.67, 0, u), lerp(-0.6, -2.9, u), PI); dadOld.free = true; dadOld.legs[0].rotation.x = dadOld.legs[1].rotation.x = -PI / 2 * (1 - u); dadOld.root.rotation.x = 0; dadOld.arms[0].rotation.set(-0.5 * (1 - u) - 0.2, 0, -0.25 * u); dadOld.arms[1].rotation.set(-0.5 * (1 - u) - 0.2, 0, 0.25 * u); dadOld.count(12); dadOld.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); });
S(c("pas", 7) - 0.2, "stage", "day", 44, C("stage", [6.4, 2.4, -5.4], [0, 2.2, -3.2], [6.0, 2.3, -5.4], [0, 2.2, -3.4], 1), (lt) => { audience(true, lt); parkWC("stage", 0, 0, -0.6, PI); const u = eio(seg(lt, 0, 0.35)); dadWalk(-2.9 - u * 0.7, lerp(0, PI / 2, u)); dadOld.count(11); return [{ num: "11", n: 11, at: 0.12, pos: V(600, 3.6, -3.3), size: 170 }]; });
S(c("deux") - 0.1, "stage", "day", 42, C("stage", [-3.0, 5.0, -10.4], [0, 4.7, -3.8], [-2.8, 5.0, -10.1], [0, 4.7, -4.1]), (lt) => { audience(true, lt); parkWC("stage", 0, 0, -0.6, PI); const u = eio(seg(lt, 0, 0.4)); dadWalk(-3.6 - u * 0.7, lerp(PI / 2, -PI / 2, u)); dadOld.count(10); dadOld.face({ eyes: "squint", mouth: "wobble", brows: "sad", tears: 0.3 }); return [{ num: "10", n: 10, at: 0.12, who: dadOld, size: 150 }]; });
S(c("trois", 2) - 0.1, "stage", "day", 40, F(dadOld, { d: 3.6, d1: 3.2, yaw: 0.2, dy: 0.05, ly: 0 }), (lt) => { audience(true, lt); parkWC("stage", 0, 0, -0.6, PI); const u = eio(seg(lt, 0, 0.4)); dadWalk(-4.3 - u * 0.7, lerp(-PI / 2, PI / 2, u)); dadOld.count(9); dadOld.face({ eyes: "happy", mouth: "smile", tears: 0.6 }); return [{ num: "9", n: 9, at: 0.12, who: dadOld, size: 170 }]; });
S(c("toute") - 0.1, "stage", "day", 46, C("stage", [-1.2, 6.0, -7.8], [-6.2, 4.2, 0.6], [-1.6, 5.8, -7.2], [-6.2, 4.2, 0.6]), (lt) => { audience(true, lt); parkWC("stage", 0, 0, -0.6, PI); return [{ who: AUD[2], text: "Snif…", at: 0.2, size: 50 }]; });
S(c("douzieme") - 0.25, "stage", "day", 50, C("stage", [8.2, 6.4, -4.2], [0, 6.1, -9.2], [7.8, 6.4, -4.5], [0, 6.1, -9.4], 1), (lt, d) => { audience(true, lt); parkWC("stage", 0, 0, -0.6, PI); grad(lt); leoBig.face({ eyes: "sad", mouth: "wobble", tears: 0.7 }); leoBig.arms[0].rotation.set(-0.9, 0, -0.3); leoBig.arms[1].rotation.set(-0.9, 0, 0.3); const u = seg(lt, 0, d); dadWalk(lerp(-7.0, -8.6, u), u * PI * 2); const n = u > 0.55 ? 1 : 2; dadOld.count(n); return [{ num: String(n), n, at: 0, who: dadOld, size: 150 }]; });
S(c("serra") - 0.3, "stage", "day", 42, C("stage", [7.2, 5.9, -7.8], [0, 5.3, -9.9], [6.2, 5.8, -8.1], [0, 5.3, -9.9]), (lt) => { hug(lt, eio(seg(lt, 0, 0.45))); dadOld.face({ eyes: "closed", mouth: "smile", tears: 0.8 }); leoBig.face({ eyes: "closed", mouth: "wobble", tears: 0.8 }); });
S(c("compteur") - 0.25, "stage", "day", 34, W1(dadOld, { d: 5.4, d1: 3.6, f: 1.7 }), (lt) => { hug(lt, 1); leoBig.extras.cap.visible = false; dadOld.count(lt < 0.55 ? 1 : 0); dadOld.face({ eyes: "closed", mouth: "smile", tears: 0.8 }); leoBig.face({ eyes: "closed", mouth: "wobble", tears: 0.8 }); });
S(c("alors") - 0.25, "stage", "day", 46, C("stage", [2.4, 5.6, 9.2], [0, 5.0, -2.8], [2.0, 5.6, 9.6], [0, 5.0, -1.4], 1), (lt) => { carry("stage", 0, 0, -3.0 + lt * 1.2, 0, lt, 0.6); leoBig.face({ eyes: "happy", mouth: "smile", tears: 0.4 }); dadOld.face({ eyes: "wide", mouth: "o", brows: "up", tears: 0.4 }); });
S(c("murmura") - 0.3, "street", "day", 42, L(leoBig, [2.6, 5.4, 8.4], [0, 4.9, -0.4], [2.2, 5.3, 7.6], [0, 5.0, -0.4]), (lt) => { carry("street", 2 + lt * 1.6, 0.3, 1.8, PI / 2 - 0.25, lt, 0.7); leoBig.root.updateMatrixWorld(true); talk(leoBig, lt, { eyes: "happy", mouth: "smile", tears: 0.3 }, "talk"); dadOld.face({ eyes: "happy", mouth: "smile", tears: 0.7, blush: true }); });
S(c("je", 2) - 0.12, "street", "day", 46, C("street", [10.5, 5.2, 11.5], [6.0, 3.9, 1.8], [14.5, 6.0, 16.0], [8.4, 3.9, 1.8]), (lt) => { carry("street", 5.4 + lt * 1.7, 0.3, 1.8, PI / 2, lt, 0.75); leoBig.face({ eyes: "happy", mouth: "grin" }); dadOld.face({ eyes: "closed", mouth: "smile", tears: 0.6, blush: true });  });
SH.sort((a, b) => a.t - b.t);

// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"]/g, ""), low = clean.toLowerCase();
    // KEEP_CASE: proper names (and "I" in English) keep a capital, every other word is lowercase
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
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
  dad.extras.count.scale.setScalar(1); dad.extras.count.position.y = -1.42;
  plates.a = 0; plates.b = 0;
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const T0 = REF.tableTop + 0.07;
  REF.plateA.position.set(lerp(0, 0.9, plates.a), T0, lerp(-1.3, -0.2, plates.a));
  REF.plateB.position.set(-lerp(0, 0.6, plates.b), T0, lerp(1.3, 0.15, plates.b));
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
  if (sh.set === "snow") { const P = REF.flakes.geometry.attributes.position; for (let k = 0; k < P.count; k++) { const h = (k * 0.61803) % 1, v = (k * 0.7548) % 1, q = (k * 0.5698) % 1; P.setXYZ(k, ((h * 44 - t * (5 + q * 3)) % 44 + 44) % 44 - 20, 16 - ((v * 16 + t * (3.5 + h * 2)) % 16), q * 26 - 12 + Math.sin(t * 2 + k) * 0.3); } P.needsUpdate = true; }
  composer.render();
  let n = 0, m = 0;
  for (const b of res) {
    const k = lt - b.at, pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    if (b.num) { // floating step counter (the rule of the world)
      const el = numEl(m++), p = project(b.pos || headC(b.who).add(V(0, 1.15 * b.who.scale, 0))); el.textContent = b.num; el.style.color = numCol(b.n); el.style.fontSize = (b.size || 72) + "px";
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
window.__renderAt = renderAt;
(async () => {
  // canvas textures use these fonts: load them first
  await Promise.all([document.fonts.load("900 40px Montserrat", "É0"), document.fonts.load("700 40px Montserrat", "É0"), document.fonts.load("700 40px Caveat", "é")]);
  numCache.clear(); makeNews(); await buildSets();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 288, (g, w, h) => { g.fillStyle = "#3f9d46"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i += 2) { g.fillStyle = "#48ad50"; g.fillRect(i * 64, 0, 64, h); } g.strokeStyle = "#fff"; g.lineWidth = 4; g.strokeRect(20, 20, w - 40, h - 40); g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w / 2, h - 20); g.arc(w / 2, h / 2, 44, 0, 7); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#e2473c" : "#fff"; g.fillRect(60 + ((i * 97) % 390), 50 + ((i * 61) % 180), 14, 22); } }) }));
  scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr);
  ready = true; window.__SH = SH.map((x) => x.t);
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
