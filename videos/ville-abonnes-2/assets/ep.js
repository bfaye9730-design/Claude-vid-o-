// EPISODE "LA VILLE DES ABONNÉS 2" (FR) — the commenters get their houses, then every resident must pick a job before midnight.
// Police, bakery, gym, fire brigade, hospital, flowers, school, video channel… and Tom, still jobless at 23:59.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, eio, eout, rng, tree } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex, planks } from "./world.js";

const { W, cue, DUR } = window.EP;
const c = cue;
const KEEP_CASE = new Set(["tom", "chloé", "ousmane", "jaël", "charlotte", "aria", "maïcha", "prunella", "mireille", "youtube"]);

// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const skyTex = (dusk) => cvTex(256, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  if (dusk) { s.addColorStop(0, "#3b3f8f"); s.addColorStop(0.45, "#c86a9a"); s.addColorStop(0.75, "#ff9a5a"); s.addColorStop(1, "#ffd08a"); }
  else { s.addColorStop(0, "#3d8de0"); s.addColorStop(0.6, "#8cc8f5"); s.addColorStop(1, "#d6f0ff"); }
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = dusk ? "rgba(255,210,200,0.55)" : "rgba(255,255,255,0.92)";
  for (const [x, y, k] of [[40, 70, 1], [180, 130, 0.8], [110, 220, 0.7], [220, 40, 0.6]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + i * 14 * k, y + Math.sin(i * 2) * 6 * k, (14 + (i % 2) * 6) * k, 0, 7); g.fill(); }
});
const SKY = { day: skyTex(false), dusk: skyTex(true) };
scene.background = SKY.day;
scene.fog = new THREE.Fog("#cfe9ff", 140, 320);
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 800);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.6;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
composer.addPass(gtao);
composer.addPass(new OutputPass());

const hemi = new THREE.HemisphereLight("#eaf6ff", "#5a8a4a", 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff3dc", 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 });
scene.add(sun); scene.add(sun.target);

const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const FONT = "Montserrat, sans-serif";
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const letter = (txt, bg, col, y = 128) => (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.arc(w / 2, y, 52, 0, 7); g.fill(); g.fillStyle = col; g.font = `900 70px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, y + 3); };


// ---------------- characters ----------------
const tom = makeChar({ skin: "#f2c8a0", hair: "spiky", hairColor: "#5b3421", shirtColor: "#ff7a3d", sleeves: "long", pants: "#3a5a9a", shoes: "#ffffff", seed: 41, shirt: letter("7", "#fff", "#ff7a3d") });
const mayor = makeChar({ skin: "#f0bf98", hair: "slick", hairColor: "#cfcfcf", glasses: true, shirtColor: "#7a1f3d", sleeves: "long", pants: "#4a1426", shoes: "#1a1a1a", seed: 43,
  shirt: (g, w, h) => {
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2 + 46, 0); g.lineTo(w / 2, h * 0.42); g.fill();
    g.fillStyle = "#c81e2b"; g.beginPath(); g.moveTo(w / 2 - 12, 8); g.lineTo(w / 2 + 12, 8); g.lineTo(w / 2 + 16, h * 0.4); g.lineTo(w / 2, h * 0.47); g.lineTo(w / 2 - 16, h * 0.4); g.fill();
    g.save(); g.translate(w / 2, h / 2); g.rotate(0.72); for (const [k, col] of [[-1, "#1f4fbf"], [0, "#ffffff"], [1, "#d8202f"]]) { g.fillStyle = col; g.fillRect(-w, k * 16 - 8, 2 * w, 16); } g.restore();
  } });
{ const m = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.14, 0.12, 2, 0.05), sm("#9a9a9a")); m.position.set(0, 0.5, 0.66); mayor.head.add(m); }
const hatOn = (ch, parts) => { const g = new THREE.Group(); for (const p of parts) g.add(p); g.traverse((x) => { if (x.isMesh) x.castShadow = true; }); ch.head.add(g); return g; };
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; return o; };
// Ousmane — police
const ousmane = makeChar({ skin: "#6b4128", hair: "short", hairColor: "#111111", shirtColor: "#22407a", sleeves: "long", pants: "#1b2a4a", shoes: "#111", seed: 81,
  shirt: (g, w, h) => { g.fillStyle = "#ffd84d"; g.beginPath(); g.moveTo(w * 0.68, 40); g.lineTo(w * 0.78, 52); g.lineTo(w * 0.76, 86); g.lineTo(w * 0.68, 96); g.lineTo(w * 0.6, 86); g.lineTo(w * 0.58, 52); g.fill();
    g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.fillText("POLICE", w / 2, h * 0.7); } });
{ const navy = sm("#1b2a4a"); const cap = hatOn(ousmane, [mesh(new THREE.CylinderGeometry(0.72, 0.66, 0.42, 28), navy, 0, 1.3, 0), mesh(new THREE.BoxGeometry(1.0, 0.08, 0.6), sm("#111"), 0, 1.12, 0.72),
  mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 6), sm("#ffd84d", { metalness: 0.6, roughness: 0.3 }), 0, 1.36, 0.69)]); cap.children[2].rotation.x = Math.PI / 2; ousmane.extras.cap = cap; }
// Chloé — bakery
const chloe = makeChar({ skin: "#f6d2b4", hair: "long", hairColor: "#7a4b2a", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#333a48", shoes: "#fff", seed: 82,
  shirt: (g, w, h) => { g.fillStyle = "#ff8fbf"; rr(g, w * 0.22, h * 0.32, w * 0.56, h * 0.7, 18); g.fill(); g.fillRect(w * 0.3, 0, 14, h * 0.34); g.fillRect(w * 0.7 - 14, 0, 14, h * 0.34); } });
{ const m = sm("#ffffff", { roughness: 0.8 }); const p = mesh(new THREE.SphereGeometry(0.85, 24, 16), m, 0, 1.72, 0); p.scale.set(1, 0.5, 1); chloe.extras.hat = hatOn(chloe, [mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.5, 32), m, 0, 1.36, 0), p]); }
// Charlotte — gym coach
const charlotte = makeChar({ skin: "#e0ac7e", hair: "pigtails", hairColor: "#2b1a10", bow: "#ff4f9a", lashes: true, shirtColor: "#ff4f9a", sleeves: "short", pants: "#222", shoes: "#5bc0ff", seed: 83,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = `900 40px ${FONT}`; g.textAlign = "center"; g.fillText("COACH", w / 2, h * 0.55); } });
hatOn(charlotte, [(() => { const t = mesh(new THREE.TorusGeometry(0.74, 0.09, 10, 32), sm("#ffffff"), 0, 0.82, 0); t.rotation.x = Math.PI / 2; return t; })()]);
// Jaël — fire brigade
const jael = makeChar({ skin: "#c68a5e", hair: "curly", hairColor: "#1d1d22", shirtColor: "#2c2c35", sleeves: "long", pants: "#2c2c35", shoes: "#111", seed: 84,
  shirt: (g, w, h) => { g.fillStyle = "#ffd84d"; g.fillRect(0, h * 0.55, w, 22); g.fillStyle = "#c9c9c9"; g.fillRect(0, h * 0.55 + 22, w, 10); g.fillStyle = "#e8463c"; g.font = `900 30px ${FONT}`; g.textAlign = "center"; g.fillText("POMPIER", w / 2, h * 0.35); } });
{ const red = sm("#e01e1e", { roughness: 0.35 }); const dome = mesh(new THREE.SphereGeometry(0.82, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 1.02, 0);
  hatOn(jael, [dome, mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.08, 28), red, 0, 1.04, 0.08), mesh(new THREE.BoxGeometry(0.42, 0.34, 0.06), sm("#ffd84d"), 0, 1.38, 0.78)]);
  const hose = new THREE.Group(); hose.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.6, 10), sm("#d8d8d8", { metalness: 0.5, roughness: 0.3 }), 0, -0.4, 0)); hose.position.set(0, -1.85, 0.2); jael.arms[1].add(hose); jael.extras.hose = hose; }
// Maïcha — hospital
const maicha = makeChar({ skin: "#8a5a3c", hair: "bun", hairColor: "#111111", lashes: true, shirtColor: "#ffffff", sleeves: "long", pants: "#5bc0ff", shoes: "#fff", seed: 85,
  shirt: (g, w, h) => { g.fillStyle = "#5bc0ff"; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2 + 40, 0); g.lineTo(w / 2, h * 0.3); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h * 0.25, 70, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = "#555"; g.beginPath(); g.arc(w / 2 + 40, h * 0.5, 16, 0, 7); g.fill(); g.fillStyle = "#e8463c"; g.fillRect(w * 0.22, h * 0.36, 36, 12); g.fillRect(w * 0.22 + 12, h * 0.36 - 12, 12, 36); } });
// Prunella — flowers
const prunella = makeChar({ skin: "#f0bf98", hair: "long", hairColor: "#c8502a", lashes: true, shirtColor: "#b7e36a", sleeves: "short", pants: "#4a3f35", shoes: "#fff", seed: 86,
  shirt: (g, w, h) => { g.fillStyle = "#3f8f5a"; rr(g, w * 0.24, h * 0.3, w * 0.52, h * 0.72, 16); g.fill(); g.fillStyle = "#ff8fbf"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * 0.38 + i * 40, h * 0.6, 12, 0, 7); g.fill(); } } });
{ const b = new THREE.Group(); b.add(mesh(new THREE.ConeGeometry(0.42, 1.2, 12), sm("#fff3d6"), 0, -0.2, 0)); b.children[0].rotation.x = Math.PI;
  const cols = ["#ff4f9a", "#ffd84d", "#e8463c", "#c08bff", "#ff8fbf"]; for (let i = 0; i < 7; i++) { const a = i * 0.9; b.add(mesh(new THREE.SphereGeometry(0.2, 10, 8), sm(cols[i % 5]), Math.cos(a) * 0.28, 0.45 + (i % 2) * 0.12, Math.sin(a) * 0.28)); }
  b.position.set(0, -1.9, 0.45); b.rotation.x = Math.PI / 2 + 0.4; prunella.arms[1].add(b); prunella.extras.flowers = b; }
// Aria — school
const aria = makeChar({ skin: "#f6d2b4", hair: "bun", hairColor: "#f2bd4b", lashes: true, glasses: true, shirtColor: "#8e63d6", sleeves: "long", pants: "#333a48", shoes: "#222", seed: 87,
  shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.font = `900 46px ${FONT}`; g.textAlign = "center"; g.fillText("ABC", w / 2, h * 0.58); } });
{ const bk = mesh(new THREE.BoxGeometry(0.9, 0.2, 1.2), sm("#e8463c"), 0, -1.95, 0.4); aria.arms[0].add(bk); aria.extras.book = bk; }
// Mireille — video channel
const mireille = makeChar({ skin: "#6b4128", hair: "pigtails", hairColor: "#111111", bow: "#ffd84d", lashes: true, shirtColor: "#e8463c", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 88,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; rr(g, w / 2 - 56, h * 0.4, 112, 78, 20); g.fill(); g.fillStyle = "#e8463c"; g.beginPath(); g.moveTo(w / 2 - 16, h * 0.4 + 18); g.lineTo(w / 2 + 22, h * 0.4 + 39); g.lineTo(w / 2 - 16, h * 0.4 + 60); g.fill(); } });
{ const cam = new THREE.Group(); cam.add(mesh(new THREE.BoxGeometry(0.9, 0.6, 0.6), sm("#222")), mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.4, 16), sm("#444", { metalness: 0.4 }), 0, 0, 0.45)); cam.children[1].rotation.x = Math.PI / 2;
  cam.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), sm("#ff2a2a", { emissive: "#ff2a2a", emissiveIntensity: 1 }), 0.32, 0.22, 0.31)); cam.position.set(0, -1.9, 0.4); cam.rotation.x = Math.PI / 2; mireille.arms[1].add(cam); mireille.extras.cam = cam; }
// sign held by Tom at the end
{ const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, map: cvTex(512, 316, (g, w, h) => { g.fillStyle = "#fff6d0"; rr(g, 6, 6, w - 12, h - 12, 22); g.fill(); g.strokeStyle = "#7a4b2a"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#222"; g.font = `900 70px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MON MÉTIER", w / 2, 112); g.fillStyle = "#e52b2b"; g.font = `900 110px ${FONT}`; g.fillText("???", w / 2, 222); }) }));
  sg.position.set(0, 2.55, 1.35); sg.rotation.x = -0.08; sg.castShadow = true; tom.root.add(sg); tom.extras.sign = sg; }
{ const ph = mesh(new THREE.BoxGeometry(0.55, 0.1, 0.95), sm("#111", { roughness: 0.3 }), 0, -1.95, 0.4); ph.add(mesh(new THREE.PlaneGeometry(0.46, 0.84), sm("#9fd6ff", { emissive: "#5bc0ff", emissiveIntensity: 0.8 }), 0, 0.06, 0)); ph.children[0].rotation.x = -Math.PI / 2; tom.arms[1].add(ph); tom.extras.phone = ph; }
const n1 = makeChar({ skin: "#c68a5e", hair: "short", hairColor: "#2b1a10", shirtColor: "#9a9a9a", sleeves: "long", pants: "#4a3f35", shoes: "#222", seed: 46 });
const n2 = makeChar({ skin: "#f0bf98", hair: "bun", hairColor: "#c8502a", lashes: true, shirtColor: "#5bc0ff", sleeves: "short", pants: "#333a48", shoes: "#fff", seed: 47 });
const SKINS = ["#f2c8a0", "#e0ac7e", "#8a5a3c", "#f6d2b4", "#c68a5e", "#6b4128", "#f0bf98"];
const HAIRC = ["#1d1d22", "#f2bd4b", "#5b3421", "#c8502a", "#111111", "#7a4b2a", "#e9e2d0", "#2b1a10"];
const SHIRTS = ["#2f6fe0", "#ff8fbf", "#46b45a", "#f3c623", "#8e63d6", "#ff7a3d", "#2aa6a0", "#e8463c", "#ffffff", "#5bc0ff", "#b7e36a", "#ff5fa8"];
const PANTS = ["#333a48", "#6fa8e8", "#2c2c35", "#3a5a9a", "#4a3f35", "#2b3a4a", "#5a4a8a"];
const HAIRS = ["spiky", "pigtails", "short", "curly", "long", "bun", "slick"];
const CROWD = [];
for (let i = 0; i < 12; i++) {
  const hair = HAIRS[(i * 3) % HAIRS.length], girl = ["pigtails", "long", "bun"].includes(hair);
  CROWD.push(makeChar({ skin: SKINS[(i * 5) % SKINS.length], hair, hairColor: HAIRC[(i * 7) % HAIRC.length], bow: ["#ff4f9a", "#5bc0ff", "#ffd84d"][i % 3], lashes: girl,
    shirtColor: SHIRTS[i % SHIRTS.length], sleeves: i % 2 ? "short" : "long", pants: PANTS[(i * 3) % PANTS.length], shoes: ["#fff", "#222", "#e8463c"][i % 3], seed: 60 + i }));
}
const WALKERS = CROWD.slice(0, 6);
const JOBS = [ousmane, chloe, charlotte, jael, maicha, prunella, aria, mireille];
const CH = [tom, mayor, n1, n2, ...JOBS, ...CROWD];
for (const ch of CH) scene.add(ch.root);

// ---------------- timeline values ----------------
const T = {
  disp: c("disparait"), mais: c("mais"), alors1: c("alors", 1), b1: c("boum", 1), b2: c("boum", 2), b3: c("boum", 3),
  police: c("police"), badge: c("badge"), arrest: c("premiere", 1), motif: c("motif"), deux: c("deuxieme", 1), chloe2: c("chloe", 2), ca: c("ca", 1), elle: c("elle"), haha: c("haha"),
  charl2: c("charlotte", 2), voila: c("voila"), eleve: c("premiere", 2), dix: c("10"), tombe: c("tombe"), jael2: c("jael", 2), huit: c("8h"),
  maicha2: c("maicha", 2), prun2: c("prunella", 2), aria2: c("aria", 2), mir2: c("mireille", 2), minuit2: c("minuit", 2), tout: c("tout"), sauf: c("sauf"), alors2: c("alors", 2), partie: c("partie"),
};
T.end = T.partie + 0.85;
// the 8 commenters' houses pop out of the ground on their name
const RISE = { "CHLOÉ": T.b1 + 0.05, "OUSMANE": T.b2 + 0.05, "JAËL": c("jael", 1), "CHARLOTTE": c("charlotte", 1), "ARIA": c("aria", 1), "MAÏCHA": c("maicha", 1), "PRUNELLA": c("prunella", 1), "MIREILLE": c("mireille", 1) };

// ---------------- town ----------------
const REF = { houses: [], drops: [], puffs: [], splash: [], hose: [], lamps: [] };
const H_W = 8, H_H = 5.6;
function fitText(g, txt, max, size) { let s = size; do { g.font = `900 ${s}px ${FONT}`; s -= 2; } while (g.measureText(txt).width > max && s > 12); }
function houseFront(wall, name, kind, o = {}) {
  return cvTex(512, 360, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,0.05)"; for (let y = 18; y < h; y += 24) g.fillRect(0, y, w, 3);
    if (kind === "bakery") {
      g.fillStyle = "#8a4b2a"; g.fillRect(0, h - 26, w, 26);
      g.fillStyle = "#bfe3ff"; rr(g, 30, 140, 280, 180, 10); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 10; g.stroke();
      for (let i = 0; i < 5; i++) { g.fillStyle = "#d79a52"; rr(g, 50 + i * 50, 250 + (i % 2) * 18, 34, 54, 16); g.fill(); }
      g.fillStyle = "#e9a95a"; g.beginPath(); g.ellipse(120, 205, 60, 16, 0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(230, 210, 60, 16, -0.1, 0, 7); g.fill();
      g.fillStyle = "#7a4b2a"; rr(g, 360, 150, 110, 196, 8); g.fill(); g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(450, 250, 7, 0, 7); g.fill();
      g.fillStyle = "#fff6e0"; rr(g, 60, 26, 392, 72, 14); g.fill(); g.strokeStyle = "#8a4b2a"; g.lineWidth = 6; g.stroke();
      g.fillStyle = "#8a4b2a"; g.font = `900 48px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BOULANGERIE", w / 2, 64);
      return;
    }
    if (kind === "shop") {
      // big sign + shop window with an icon + door
      g.fillStyle = o.sc || "#e8463c"; rr(g, 40, 20, 432, 86, 16); g.fill();
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, o.sign, 400, 56); g.fillText(o.sign, w / 2, 65);
      g.fillStyle = "#fff"; rr(g, 30, 132, 290, 196, 12); g.fill(); g.fillStyle = "#bfe3ff"; rr(g, 40, 142, 270, 176, 8); g.fill();
      o.icon(g, 175, 230);
      g.fillStyle = "#fff"; rr(g, 350, 140, 132, 220, 10); g.fill(); g.fillStyle = o.door || "#7a4b2a"; rr(g, 360, 150, 112, 210, 8); g.fill(); g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(456, 260, 7, 0, 7); g.fill();
      return;
    }
    for (const x of [44, 360]) { g.fillStyle = "#fff"; rr(g, x - 8, 112, 124, 112, 8); g.fill(); g.fillStyle = "#9fd6ff"; g.fillRect(x, 120, 108, 96); g.fillStyle = "#fff"; g.fillRect(x + 50, 120, 8, 96); g.fillRect(x, 164, 108, 8);
      g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(x + 8, 210); g.lineTo(x + 40, 124); g.lineTo(x + 56, 124); g.lineTo(x + 24, 210); g.fill(); }
    g.fillStyle = "#fff"; rr(g, 196, 156, 120, 204, 10); g.fill(); g.fillStyle = kind || "#b5443a"; rr(g, 206, 166, 100, 194, 8); g.fill();
    g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(290, 268, 7, 0, 7); g.fill();
    g.fillStyle = "#fff"; rr(g, 136, 46, 240, 78, 14); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#222"; g.textAlign = "center"; g.textBaseline = "middle"; fitText(g, name, 216, 52); g.fillText(name, w / 2, 87);
  });
}
function makeHouse(o) {
  const grp = new THREE.Group(); const body = new THREE.Group(); grp.add(body);
  const wallM = sm(o.wall, { roughness: 0.8 });
  const b = rbm(H_W, H_H, 8, wallM, 0.1); b.position.y = H_H / 2; body.add(b);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(H_W - 0.1, H_H - 0.1), new THREE.MeshStandardMaterial({ map: houseFront(o.wall, o.name || "", o.kind || o.door, o), roughness: 0.8 }));
  front.position.set(0, H_H / 2, 4.02); body.add(front);
  const sh = new THREE.Shape(); sh.moveTo(-H_W / 2 - 0.6, 0); sh.lineTo(H_W / 2 + 0.6, 0); sh.lineTo(0, 3.2); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 8.8, bevelEnabled: false }); rg.translate(0, 0, -4.4);
  const roof = new THREE.Mesh(rg, sm(o.roof, { roughness: 0.55 })); roof.position.y = H_H; roof.castShadow = roof.receiveShadow = true; body.add(roof);
  const ch = rbm(0.9, 1.8, 0.9, sm("#8a6a5a")); ch.position.set(2.2, H_H + 2.2, -1.5); body.add(ch);
  if (o.kind === "bakery" || o.awning) {
    const ac = o.awning || "#e8463c";
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(H_W, 1.8), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: cvTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#fff" : ac; g.fillRect(i * 32, 0, 32, h); } }) }));
    aw.position.set(0, 3.0, 4.75); aw.rotation.x = 0.75; aw.castShadow = true; body.add(aw);
  }
  grp.position.set(o.x, 0, o.z); grp.rotation.y = o.face ?? (o.x > 0 ? -Math.PI / 2 : Math.PI / 2);
  scene.add(grp);
  return { grp, body, ...o };
}
// shops for the montage (row at z = 60, facing the camera side)
const SHOPS = [
  { x: -27, sign: "HÔPITAL", sc: "#e8463c", wall: "#ffffff", roof: "#5bc0ff", icon: (g, x, y) => { g.fillStyle = "#e8463c"; g.fillRect(x - 22, y - 62, 44, 124); g.fillRect(x - 62, y - 22, 124, 44); } },
  { x: -9, sign: "FLEURS", sc: "#3f8f5a", wall: "#ffe3ef", roof: "#ff8fbf", awning: "#3f8f5a", icon: (g, x, y) => { const cols = ["#ff4f9a", "#ffd84d", "#e8463c", "#c08bff"]; for (let i = 0; i < 9; i++) { const px = x - 90 + (i % 5) * 45, py = y - 20 + Math.floor(i / 5) * 60; g.fillStyle = "#3f8f5a"; g.fillRect(px - 3, py, 6, 50); g.fillStyle = cols[i % 4]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(px + Math.cos(k * 1.26) * 12, py + Math.sin(k * 1.26) * 12, 10, 0, 7); g.fill(); } g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); } } },
  { x: 9, sign: "ÉCOLE", sc: "#2f6fe0", wall: "#fff3b0", roof: "#d9733f", icon: (g, x, y) => { g.fillStyle = "#2e4a3a"; rr(g, x - 110, y - 70, 220, 140, 8); g.fill(); g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("A B C", x, y - 10); g.font = `800 34px ${FONT}`; g.fillText("1+1=2", x, y + 44); } },
  { x: 27, sign: "MA CHAÎNE", sc: "#222", wall: "#f7d0d8", roof: "#7a4d9e", icon: (g, x, y) => { g.fillStyle = "#e8463c"; rr(g, x - 80, y - 54, 160, 108, 30); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x - 22, y - 30); g.lineTo(x + 34, y); g.lineTo(x - 22, y + 30); g.fill(); } },
];
function buildTown() {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#6cc24a"; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "#79cf55" : "#5fb33f"; g.fillRect(r() * w, r() * h, 3, 6); } }, [90, 90]), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 160), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(128, 512, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 600; i++) { g.fillStyle = r() > 0.5 ? "#53565e" : "#42454c"; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = "#ffd84d"; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 3, y, 6, 34); g.fillStyle = "#fff"; g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h); }, [1, 8]) }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -35); road.receiveShadow = true; scene.add(road);
  for (const s of [-1, 1]) { const sw = rbm(3, 0.25, 160, sm("#d6d6d2", { roughness: 0.85 }), 0.05); sw.position.set(s * 6.5, 0.12, -35); scene.add(sw); }
  const NAMES = ["NOAH", "INÈS", "ADAM", "JADE", "LÉO", "ZOÉ", "YANIS", "MILA", "NATHAN", "ROSE", "LUCAS"];
  const walls = ["#f4e3c4", "#cfe3f7", "#f7d0d8", "#e3f2cf", "#fff3b0", "#e7d6f7", "#ffd9b8"], roofs = ["#c0504d", "#4d6fc0", "#7a4d9e", "#9e6b4d", "#3f8f5a", "#d9733f"];
  const NEW = { "15,6": "CHLOÉ", "-15,6": "OUSMANE", "-15,-22": "JAËL", "15,-36": "CHARLOTTE", "-15,-36": "ARIA", "-15,-50": "MAÏCHA", "15,-50": "PRUNELLA", "15,-64": "MIREILLE" };
  let k = 0;
  for (const z of [20, 6, -8, -22, -36, -50, -64]) for (const x of [-15, 15]) {
    let o = { x, z, wall: walls[k % walls.length], roof: roofs[k % roofs.length], name: NAMES[k % NAMES.length], door: ["#b5443a", "#3f6fb5", "#3f8f5a"][k % 3] };
    if (x === -15 && z === -8) o = { ...o, kind: "bakery", wall: "#fbe8cf", roof: "#8a4b2a", name: "" };
    if (x === 15 && z === -22) o = { ...o, name: "TOM", wall: "#ffd9b8", roof: "#c0504d" };
    if (x === -15 && z === -64) o = { ...o, kind: "shop", sign: "SALLE DE SPORT", sc: "#ff4f9a", wall: "#e3f2cf", roof: "#222", door: "#2f6fe0", rt: T.voila,
      icon: (g, x2, y2) => { g.fillStyle = "#333"; g.fillRect(x2 - 80, y2 - 8, 160, 16); for (const s of [-1, 1]) { rr(g, x2 + s * 80 - 18, y2 - 52, 36, 104, 8); g.fill(); rr(g, x2 + s * 112 - 12, y2 - 36, 24, 72, 6); g.fill(); } } };
    const nm = NEW[`${x},${z}`]; if (nm) o = { ...o, name: nm, rt: RISE[nm] };
    REF.houses.push(makeHouse(o)); k++;
  }
  for (const s of SHOPS) REF.houses.push(makeHouse({ ...s, z: 60, kind: "shop", face: 0, door: "#7a4b2a" }));
  let s = 0;
  for (const z of [13, -1, -15, -29, -43, -57]) for (const x of [-9.6, 9.6]) { if (z === 13) continue; const t = tree(1.15, 3 + s++); t.position.set(x, 0, z); scene.add(t); }
  for (const z of [27, -22, -71]) for (const x of [-8.2, 8.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#3a3f4a")); p.position.set(x, 3.5, z); p.castShadow = true; scene.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), sm("#fff7d0", { emissive: "#ffe9a0", emissiveIntensity: 0.6 })); l.position.set(x, 7.1, z); scene.add(l); REF.lamps.push(l); }
  const mb = new THREE.Group(); const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 0.25), sm("#fff")); post.position.y = 1.3; mb.add(post);
  const box = rbm(1.1, 0.8, 0.8, new THREE.MeshStandardMaterial({ map: cvTex(128, 96, (g, w, h) => { g.fillStyle = "#e8463c"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("7", w / 2, h / 2 + 3); }) }), 0.15); box.position.y = 2.9; mb.add(box);
  mb.position.set(9.2, 0, -19.5); mb.rotation.y = -Math.PI / 2; scene.add(mb);
  // ---- town square ----
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(50, 44), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(256, 256, (g, w, h) => { const s = 32; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#e9dcc6" : "#ddcdb2"; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = "#c9b897"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }, [8, 8]) }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, -98); plaza.receiveShadow = true; scene.add(plaza);
  const hall = new THREE.Group(); hall.position.set(0, 0, -121);
  const hb = rbm(36, 15, 9, sm("#f2ead8", { roughness: 0.8 }), 0.1); hb.position.y = 7.5; hall.add(hb);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(36, 15), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(1024, 426, (g, w, h) => {
    g.fillStyle = "#f2ead8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#2f4f93"; rr(g, w / 2 - 230, 26, 460, 92, 16); g.fill(); g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MAIRIE", w / 2, 74);
    for (let i = 0; i < 6; i++) { const x = 90 + i * 170; g.fillStyle = "#e3d8c0"; g.fillRect(x - 18, 140, 36, h - 140); g.fillStyle = "#cfc2a6"; g.fillRect(x - 28, 140, 56, 16); }
    for (let i = 0; i < 5; i++) { const x = 175 + i * 170; if (i === 2) { g.fillStyle = "#7a4b2a"; rr(g, x - 50, 230, 100, 196, 10); g.fill(); continue; } g.fillStyle = "#9fd6ff"; rr(g, x - 40, 190, 80, 120, 8); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = ["#1f4fbf", "#fff", "#d8202f"][i % 3]; g.beginPath(); g.moveTo(40 + i * 110, 130); g.lineTo(150 + i * 110, 130); g.lineTo(95 + i * 110, 160); g.fill(); }
  }) }));
  hf.position.set(0, 7.5, 4.52); hall.add(hf);
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 8), sm("#ccc")); flagPole.position.set(0, 19, 0); hall.add(flagPole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: cvTex(96, 64, (g) => { g.fillStyle = "#1f4fbf"; g.fillRect(0, 0, 32, 64); g.fillStyle = "#fff"; g.fillRect(32, 0, 32, 64); g.fillStyle = "#d8202f"; g.fillRect(64, 0, 32, 64); }) }));
  flag.position.set(2.2, 21.6, 0); hall.add(flag); REF.flag = flag;
  // town clock on the town hall
  const clk = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshStandardMaterial({ map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = "#2f4f93"; g.lineWidth = 12; g.stroke(); g.fillStyle = "#222"; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 10, 8, 20); } g.fillRect(124, 30, 8, 100); g.fillRect(124, 52, 8, 78); }), emissive: "#fff3c0", emissiveIntensity: 0.15 }));
  clk.position.set(0, 12.2, 4.6); hall.add(clk);
  scene.add(hall);
  const pod = rbm(12, 1.5, 6, sm("#2f4f93"), 0.12); pod.position.set(0, 0.75, -108); scene.add(pod);
  const podF = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.5), new THREE.MeshStandardMaterial({ map: cvTex(512, 64, (g, w, h) => { for (let i = 0; i < 3; i++) { g.fillStyle = ["#1f4fbf", "#fff", "#d8202f"][i]; g.fillRect(i * w / 3, 0, w / 3, h); } }) }));
  podF.position.set(0, 0.75, -104.98); scene.add(podF);
  const lect = rbm(2.4, 3.2, 1.2, sm("#7a4b2a"), 0.1); lect.position.set(0, 3.1, -106.2); scene.add(lect);
  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), sm("#333", { metalness: 0.5 })); mic.position.set(0, 5.1, -106.1); scene.add(mic);
  // the speech scroll, fully unrolled down the lectern (still way too long)
  const scrollTex = cvTex(256, 1024, (g, w, h) => {
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.fillStyle = "#c81e2b"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.fillText("LES 80", w / 2, 60); g.fillText("RAISONS", w / 2, 100);
    g.fillStyle = "#2f4f93"; g.font = `800 20px ${FONT}`; g.fillText("D'AIMER VOTRE MAIRE", w / 2, 134);
    const R = ["Il est beau", "Il est très beau", "Sa moustache", "Son écharpe", "Il est encore beau", "Il compte bien", "Il est ponctuel", "Il aime la ville", "Il aime l'eau", "Sa voix", "Ses discours", "Ses longs discours"];
    g.textAlign = "left"; g.fillStyle = "#333"; g.font = `700 19px ${FONT}`; R.forEach((s, i) => g.fillText(`${i + 1}. ${s}`, 22, 186 + i * 62));
  });
  const scroll = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 8.4), new THREE.MeshStandardMaterial({ map: scrollTex, side: THREE.DoubleSide, roughness: 0.9 }));
  scroll.geometry.translate(0, -4.2, 0); scroll.position.set(0, 4.6, -105.5); scroll.rotation.x = -0.12; scene.add(scroll); REF.scroll = scroll;
  // fountain
  const F0 = V(12, 0, -92); REF.F0 = F0;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.5, 1.2, 40), sm("#c9c4bb", { roughness: 0.7 })); basin.position.set(F0.x, 0.6, F0.z); basin.castShadow = basin.receiveShadow = true; scene.add(basin);
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.85, 40), sm("#4fb6ec", { roughness: 0.15, metalness: 0.1, emissive: "#1a6aa0", emissiveIntensity: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.set(F0.x, 1.22, F0.z); scene.add(water);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 3.2, 20), sm("#c9c4bb")); col.position.set(F0.x, 1.6, F0.z); col.castShadow = true; scene.add(col);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.8, 0.5, 28), sm("#c9c4bb")); bowl.position.set(F0.x, 3.3, F0.z); bowl.castShadow = true; scene.add(bowl);
  const dropM = sm("#8fd6ff", { roughness: 0.1, emissive: "#3a9ad0", emissiveIntensity: 0.4 });
  for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), dropM); scene.add(d); REF.drops.push(d); }
  for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), dropM); d.visible = false; scene.add(d); REF.hose.push(d); }
  for (const [x, z] of [[-20, -88], [-20, -102], [22, -104]]) { const t = tree(1.3, 20 + x); t.position.set(x, 0, z); scene.add(t); }
  const r = rng(11);
  for (let i = 0; i < 22; i++) {
    const hgt = 30 + r() * 60, x = -150 + i * 14 + r() * 6, z = -200 - r() * 40;
    const bm = new THREE.Mesh(new THREE.BoxGeometry(10 + r() * 6, hgt, 10), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(64, 128, (g, w, h) => { g.fillStyle = ["#9fb7d9", "#c3b2d9", "#e6b8c8", "#a9d3d0"][i % 4]; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.55)"; for (let y = 6; y < h; y += 12) for (let xx = 6; xx < w; xx += 14) g.fillRect(xx, y, 7, 6); }) }));
    bm.position.set(x, hgt / 2, z); scene.add(bm);
  }
  // fire truck
  const tr = new THREE.Group(); const red = sm("#e01e1e", { roughness: 0.35 }), chrome = sm("#d8d8d8", { metalness: 0.6, roughness: 0.25 });
  const bodyT = rbm(3.4, 2.6, 7.6, new THREE.MeshStandardMaterial({ roughness: 0.4, map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#e01e1e"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect(0, 74, w, 14); g.fillStyle = "#ffd84d"; g.fillRect(0, 88, w, 6); }) }), 0.2); bodyT.position.set(0, 2.1, 0.8); tr.add(bodyT);
  const cab = rbm(3.4, 2.4, 2.6, red, 0.25); cab.position.set(0, 2.6, -4.2); tr.add(cab);
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.0), sm("#9fd6ff", { roughness: 0.1, metalness: 0.3 })); wind.position.set(0, 3.2, -5.52); wind.rotation.y = Math.PI; tr.add(wind);
  for (const [x, z] of [[-1.6, -3.9], [1.6, -3.9], [-1.6, 2.6], [1.6, 2.6]]) { const wh = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.6, 20), sm("#1d1d22"), x, 0.85, z); wh.rotation.z = Math.PI / 2; tr.add(wh); const hub = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.64, 12), chrome, x, 0.85, z); hub.rotation.z = Math.PI / 2; tr.add(hub); }
  for (const x of [-0.7, 0.7]) tr.add(mesh(new THREE.BoxGeometry(0.15, 0.15, 7.2), chrome, x, 3.6, 0.6));
  for (let i = 0; i < 10; i++) tr.add(mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), chrome, 0, 3.6, -2.6 + i * 0.72));
  const lb = mesh(new THREE.BoxGeometry(1.8, 0.3, 0.5), sm("#3a7bff", { emissive: "#3a7bff", emissiveIntensity: 0.8 }), 0, 3.95, -4.4); tr.add(lb); REF.lightbar = lb;
  for (const x of [-1.2, 1.2]) tr.add(mesh(new THREE.CircleGeometry(0.28, 14), sm("#fff7d0", { emissive: "#fff2b0", emissiveIntensity: 1 }), x, 1.7, -5.52)).children;
  tr.children.slice(-2).forEach((m) => (m.rotation.y = Math.PI));
  tr.traverse((x) => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
  tr.visible = false; scene.add(tr); REF.truck = tr;
  // puff pool (white smoke)
  for (let i = 0; i < 24; i++) {
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.35, transparent: true, roughness: 1 });
    for (let k = 0; k < 8; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), m); const a = (k / 8) * Math.PI * 2; s.userData = { x: Math.cos(a), y: 0.6 + Math.sin(k * 1.7) * 0.5, z: Math.sin(a) }; g.add(s); }
    g.userData.m = m; g.visible = false; scene.add(g); REF.puffs.push(g);
  }
}
const SKY2 = { night: cvTex(256, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#0b1030"); s.addColorStop(0.6, "#1f2a66"); s.addColorStop(1, "#3b4a8f"); g.fillStyle = s; g.fillRect(0, 0, w, h); const r = rng(9); g.fillStyle = "#fff"; for (let i = 0; i < 120; i++) { g.globalAlpha = 0.4 + r() * 0.6; g.fillRect(r() * w, r() * h * 0.7, 2, 2); } g.globalAlpha = 1; g.fillStyle = "#fff6d0"; g.beginPath(); g.arc(196, 70, 26, 0, 7); g.fill(); g.fillStyle = "#0f1538"; g.beginPath(); g.arc(184, 62, 24, 0, 7); g.fill(); }) };

function houseLevel(h, t) { return h.rt == null ? 1 : eout(clamp((t - h.rt) / 0.45, 0, 1)); }
function count(t) { let n = 1240; for (const k in RISE) if (t >= RISE[k]) n++; return n; }
const PUFFS = [];
const addPuff = (t0, p, s = 1) => PUFFS.push({ t0, p, s });

// ---------------- helpers ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = Math.sin(t * 7 * sp); ch.legs[0].rotation.x = p * 0.55; ch.legs[1].rotation.x = -p * 0.55; ch.arms[0].rotation.x = -p * 0.45; ch.arms[1].rotation.x = p * 0.45; ch.hips.position.y = 2 + Math.abs(Math.cos(t * 7 * sp)) * 0.08; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function wave(ch, t, arm = 1) { ch.arms[arm].rotation.set(-2.7, 0, (arm ? 1 : -1) * (0.35 + Math.sin(t * 9) * 0.3)); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 2.5; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }
const SH = [];
function S(t, fov, cam, fn, o = {}) { SH.push({ t, fov, cam, fn, ...o }); }
const MOOD = { happy: { eyes: "happy", mouth: "grin" }, open: { eyes: "open", mouth: "smile" }, angry: { eyes: "squint", mouth: "frown", brows: "angry" }, smirk: { eyes: "open", mouth: "smirk", brows: "up" }, shock: { eyes: "wide", mouth: "o", brows: "up" }, proud: { eyes: "sparkle", mouth: "grin" }, sad: { eyes: "sad", mouth: "frown", brows: "sad" } };
function street(t, skip = -1) {
  WALKERS.forEach((w, i) => {
    if (i === skip) return;
    const side = i % 2 ? 6.5 : -6.5, dir = i % 2 ? -1 : 1, z0 = [24, 10, 0, -12, -26, -40][i];
    put(w, side, 0.25, z0 + dir * ((t * 1.6) % 12), dir > 0 ? 0 : Math.PI, 0.9); walk(w, t + i, 0.9); w.face({ eyes: "open", mouth: "smile" });
  });
}
function mayorWet(t, mood) { put(mayor, 12, 0.3, -90, 0.05); mayor.legs[0].rotation.x = -1.4; mayor.legs[1].rotation.x = -1.4; mayor.hips.position.y = 1.6; mayor.arms[0].rotation.set(-0.5, 0, -0.9); mayor.arms[1].rotation.set(-0.5, 0, 0.9); mayor.face(mood); }
const SHOP_AT = (i) => SHOPS[i].x;
function shopShot(t0, i, ch, setup) {
  const x = SHOP_AT(i);
  S(t0, 44, C([x + 5, 6.0, 81], [x - 0.3, 4.0, 63], [x + 4, 5.8, 79.5], [x - 0.3, 4.0, 63]), (lt, d, t) => { put(ch, x - 1.2, 0.05, 66.2, 0.35); idle(ch, t); setup(t); }, { job: i + 4 });
}

// ---------------- SHOTS ----------------
// 1 — HOOK: "Nouvelle règle… celui qui n'a pas de métier à minuit… disparaît." (a jobless walker goes pouf)
const W0 = { x: -2.2, z0: 14 };
S(0, 46, C([1.5, 7.5, 30], [-1, 3.2, 8], [1.2, 6.8, 27], [-1, 3.0, 6]), (lt, d, t) => {
  street(t);
  if (t < T.disp + 0.15) { put(n1, W0.x, 0.05, W0.z0 + t * 1.3, 0.05); walk(n1, t, 0.8); n1.face(t > T.disp - 1.2 ? MOOD.shock : { eyes: "open", mouth: "flat" });
    return [{ who: n1, at: 0.8, text: "Moi ? Sans métier…", size: 42 }]; }
});
// 2 — "Mais d'abord, vous avez écrit vos prénoms en commentaire." (Tom reads the comments on his phone)
S(T.mais - 0.1, 40, F(tom, { d: 5.6, d1: 5.0, yaw: 0.35, dy: 0.5, ly: 2.2 }), (lt, d, t) => {
  put(tom, 8.2, 0.25, -18.6, -Math.PI / 2 + 0.55); idle(tom, t); tom.extras.phone.visible = true; tom.arms[1].rotation.set(-1.05, 0, -0.45); tom.arms[0].rotation.set(-0.9, 0, 0.3); tom.neck.rotation.x = 0.25;
  tom.face(lt > 1.2 ? { eyes: "sparkle", mouth: "o", brows: "up" } : { eyes: "open", mouth: "smile", look: [0, 0.4] });
}, { comments: true });
// 3 — "Alors, promesse tenue."
S(T.alors1 - 0.1, 40, F(tom, { d: 3.2, d1: 2.7, yaw: 0.1, dy: 0.1, ly: -0.6 }), (lt, d, t) => {
  put(tom, 8.2, 0.25, -18.6, -Math.PI / 2 + 0.55); idle(tom, t); talk(tom, t, MOOD.proud, "grin"); tom.arms[1].rotation.set(-1.9, 0, 0.2); tom.arms[0].rotation.set(-1.6, 0, -0.5);
});
// 4 — "Boum : Chloé !"
S(T.b1 - 0.1, 44, C([-1.5, 6.4, 22], [12, 4.2, 6], [-0.5, 6.0, 20.5], [12, 4.0, 6]), (lt, d, t) => {
  const k = t - RISE["CHLOÉ"] - 0.3;
  if (k > 0) { put(chloe, 10.6 - Math.min(k, 0.6) * 1.4, 0.25, 6, -Math.PI / 2 + 0.6); idle(chloe, t); wave(chloe, t); chloe.face(MOOD.proud); return [{ who: chloe, at: RISE["CHLOÉ"] + 0.4 - (T.b1 - 0.1), text: "Ma maison !", size: 44 }]; }
}, { counter: true });
// 5 — "Boum : Ousmane !"
S(T.b2 - 0.1, 44, C([1.5, 6.4, 22], [-12, 4.2, 6], [0.5, 6.0, 20.5], [-12, 4.0, 6]), (lt, d, t) => {
  const k = t - RISE["OUSMANE"] - 0.3;
  if (k > 0) { put(ousmane, -10.6 + Math.min(k, 0.6) * 1.4, 0.25, 6, Math.PI / 2 - 0.6); idle(ousmane, t); ousmane.arms[0].rotation.set(-2.7, 0, -0.4); ousmane.arms[1].rotation.set(-2.7, 0, 0.4); ousmane.face(MOOD.happy); }
}, { counter: true });
// 6 — "Boum, boum, boum : Jaël, Charlotte, Aria, Maïcha, Prunella, Mireille !" (aerial, names pop)
S(T.b3 - 0.1, 62, C([0, 86, -30], [0, 0, -43], [0, 80, -33], [0, 0, -43]), (lt, d, t) => { street(t); }, { counter: true, tags: true });
// 7 — "Premier métier : la police. Ousmane prend le badge."
S(c("premier") - 0.1, 40, F(ousmane, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.2, ly: -0.5 }), (lt, d, t) => {
  put(ousmane, -10.2, 0.25, 6.8, Math.PI / 2 - 0.55); idle(ousmane, t);
  const k = t - T.badge - 0.1;
  if (k > 0) { ousmane.extras.cap.visible = true; ousmane.extras.cap.position.y = Math.max(0, 1.5 - k * 6); ousmane.arms[1].rotation.set(-2.6, 0, -0.9); ousmane.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); }
  else { ousmane.face({ eyes: "open", mouth: "o", brows: "up" }); ousmane.arms[1].rotation.set(-1.2, 0, 0.1); }
}, { job: 0 });
// 8 — "Première arrestation : le maire. Motif : discours trop long."
S(T.arrest - 0.1, 42, C([-2.2, 6.6, -96], [1.4, 4.8, -107], [-1.6, 6.3, -97.5], [1.4, 4.8, -107]), (lt, d, t) => {
  put(mayor, 0, 1.5, -107.4, 0.35); idle(mayor, t);
  ousmane.extras.cap.visible = true; put(ousmane, 3.6, 1.5, -106.6, -Math.PI / 2 + 0.5); idle(ousmane, t);
  if (t < T.motif) { talk(mayor, t, MOOD.proud); mayor.arms[0].rotation.set(-0.9, 0, 0.2); mayor.arms[1].rotation.set(-0.9 + Math.sin(t * 3) * 0.1, 0, -0.2); ousmane.arms[0].rotation.set(-1.55, 0, 0); ousmane.face(MOOD.angry); }
  else { mayor.arms[0].rotation.set(-3.0, 0, -0.25); mayor.arms[1].rotation.set(-3.0, 0, 0.25); mayor.face(MOOD.shock); ousmane.arms[1].rotation.set(-1.6, 0, 0); talk(ousmane, t, MOOD.angry, "open"); }
  return [{ who: mayor, at: 0.1, text: "Raison n°61 : ma moustache…", size: 38 }, ...(t >= T.motif ? [{ who: ousmane, at: T.motif - (T.arrest - 0.1), text: "STOP ! Discours trop long !", size: 42, dx: 40 }] : [])].filter((b) => b.who !== mayor || t < T.motif);
});
// 9 — "Deuxième métier : la boulangerie."
S(T.deux - 0.1, 42, C([0.5, 6.2, 6], [-9, 3.8, -7.8], [-0.5, 5.6, 4.5], [-9, 3.8, -7.8]), (lt, d, t) => {
  put(chloe, -9.4, 0.25, -6.0, Math.PI / 2 + 0.45); idle(chloe, t); chloe.extras.hat.visible = true; chloe.face(MOOD.proud); chloe.arms[1].rotation.set(-2.5, 0, 0.6); chloe.arms[0].rotation.set(-0.3, 0, -0.5);
}, { job: 1 });
// 10 — "Chloé ouvre, et me dit : « Ça fera deux euros cinq. » … Elle n'a pas disparu."
S(T.chloe2 - 0.1, 40, C([-0.5, 5.2, 5], [-7.4, 3.6, -7.8], [-1.3, 5.0, 3.5], [-7.4, 3.6, -7.8]), (lt, d, t) => {
  put(tom, -5.6, 0.25, -7.2, -Math.PI / 2 - 0.35); idle(tom, t);
  put(chloe, -9.2, 0.25, -8.4, Math.PI / 2 + 0.3); idle(chloe, t); chloe.extras.hat.visible = true; chloe.arms[1].rotation.set(-1.45, 0, -0.1);
  const t0 = T.chloe2 - 0.1, after = T.ca + 0.75;
  if (t < after) { talk(chloe, t, MOOD.happy); tom.face({ eyes: "open", mouth: "smile" }); tom.arms[0].rotation.set(-0.9, 0, 0.1); return [{ who: chloe, at: T.ca - t0, text: "Ça fera 2,5 €.", size: 46 }]; }
  if (t < T.elle + 0.1) { chloe.face(MOOD.happy); tom.face({ eyes: "closed", mouth: "wobble", brows: "sad" }); tom.arms[0].rotation.set(-2.2, 0, 0.6); tom.arms[1].rotation.set(-2.2, 0, -0.6); return [{ who: chloe, at: T.ca - t0, text: "Ça fera 2,5 €.", size: 46 }]; }
  chloe.face(MOOD.proud); tom.face(MOOD.shock); return [{ who: tom, at: T.elle + 0.1 - t0, text: "…toujours là ?!", size: 44 }];
});
// 11 — "Haha, ça, c'est une vraie abonnée." (Chloé close-up + sticker)
S(T.haha - 0.1, 40, F(chloe, { d: 3.4, d1: 2.9, yaw: -0.2, dy: 0.2, ly: -0.6 }), (lt, d, t) => {
  put(chloe, -9.2, 0.25, -8.4, Math.PI / 2 + 0.3); idle(chloe, t); chloe.extras.hat.visible = true; chloe.face(MOOD.happy); wave(chloe, t, 0);
  return [{ who: chloe, at: 0.3, text: "VRAIE ABONNÉE ✔", size: 48, green: true }];
});
// 12 — "Charlotte voulait une salle de sport : la voilà."
S(T.charl2 - 0.1, 44, C([1.5, 6.4, -46], [-12, 4.2, -64], [0.5, 6.0, -47.5], [-12, 4.0, -64]), (lt, d, t) => {
  put(charlotte, -9.4, 0.25, -61.5, Math.PI / 2 - 0.5); idle(charlotte, t);
  if (t > T.voila + 0.2) { charlotte.arms[0].rotation.set(-2.7, 0, -0.5); charlotte.arms[1].rotation.set(-2.7, 0, 0.5); charlotte.face(MOOD.proud); } else { charlotte.face({ eyes: "open", mouth: "o", brows: "up" }); charlotte.arms[1].rotation.set(-1.6, 0, 0.3); }
  street(t);
}, { job: 2 });
// 13 — "Première élève : le maire. Dix pompes… il tombe à la deuxième."
S(T.eleve - 0.1, 46, C([5, 5.6, -58.5], [-8.6, 2.2, -63.6], [4.2, 5.2, -59.5], [-8.6, 2.0, -63.6]), (lt, d, t) => {
  put(charlotte, -8.6, 0.25, -59.8, Math.PI - 0.5); idle(charlotte, t); talk(charlotte, t, { eyes: "open", mouth: "grin", brows: "up" }, "open"); charlotte.arms[1].rotation.set(-2.4 + Math.sin(t * 6) * 0.2, 0, 0.3);
  put(mayor, -8.6, 0.25, -67.0, 0);
  const tf = T.tombe + 0.1;
  if (t < T.dix - 0.2) { mayor.root.rotation.x = 0.35; mayor.face({ eyes: "open", mouth: "flat" }); mayor.arms[0].rotation.set(-0.4, 0, 0.2); mayor.arms[1].rotation.set(-0.4, 0, -0.2); }
  else if (t < tf) { const ph = Math.max(0, Math.sin((t - T.dix) * 4.5)); mayor.root.rotation.x = 1.28 + ph * 0.0; mayor.root.position.y = 0.25 + ph * 0.35;
    mayor.arms[0].rotation.set(-1.25 - ph * 0.2, 0, 0.25); mayor.arms[1].rotation.set(-1.25 - ph * 0.2, 0, -0.25); mayor.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); mayor.red(clamp((t - T.dix) / 1.2, 0, 0.6)); }
  else { const u = eio(clamp((t - tf) / 0.25, 0, 1)); mayor.root.rotation.x = lerp(1.28, 1.5, u); mayor.root.position.y = 0.25 - u * 0.05; mayor.arms[0].rotation.set(-0.3, 0, 1.4 * u); mayor.arms[1].rotation.set(-0.3, 0, -1.4 * u); mayor.face({ eyes: "closed", mouth: "wobble", brows: "sad" }); mayor.red(0.6); }
  const reps = t < T.dix ? 0 : t < tf ? Math.min(2, 1 + Math.floor((t - T.dix) * 4.5 / Math.PI)) : 2;
  return [{ who: charlotte, at: T.dix - (T.eleve - 0.1), text: `${reps}… sur 10 !`, size: 44 }];
});
// 14 — "Jaël prend le camion de pompiers." (truck drives toward the square)
S(T.jael2 - 0.1, 44, C([7.5, 4.2, -44], [1.5, 2.8, -22], [7.0, 3.9, -46], [2, 2.8, -30]), (lt, d, t) => {
  street(t); const z = lerp(-8, -34, clamp(lt / d, 0, 1));
  REF.truck.visible = true; REF.truck.position.set(2.5, 0, z); REF.truck.rotation.y = 0;
  put(jael, 4.55, 0.9, z - 1.2, Math.PI / 2 + 0.9); jael.arms[1].rotation.set(-2.7, 0, 0.5 + Math.sin(t * 8) * 0.3); jael.arms[0].rotation.set(-0.3, 0, -0.6); jael.face(MOOD.proud);
}, { job: 3 });
// 15 — "8 h pile : « Le maire est encore dans la fontaine ! »" (Jaël sprays the mayor… even more)
S(T.huit - 0.1, 46, C([2, 7.5, -72], [9, 2.6, -88.5], [3, 7.0, -74], [9.5, 2.6, -89]), (lt, d, t) => {
  REF.truck.visible = true; REF.truck.position.set(1.5, 0, -80); REF.truck.rotation.y = 0.2;
  mayorWet(t, { eyes: "squint", mouth: "wobble", brows: "sad" }); REF.spray = t > T.huit + 0.9;
  put(jael, 5.8, 0.05, -90.2, Math.PI / 2); idle(jael, t); jael.extras.hose.visible = true; jael.arms[1].rotation.set(-1.45, 0, 0); jael.arms[0].rotation.set(-1.3, 0, 0.35); jael.face({ eyes: "squint", mouth: "grin" });
  put(n2, -0.8, 0.05, -82.5, 2.0); idle(n2, t); talk(n2, t, MOOD.shock, "open"); n2.arms[0].rotation.set(-1.4, 0, -0.2);
  return [{ who: n2, at: T.huit + 0.6 - (T.huit - 0.1), text: "Le maire est encore dans la fontaine !", size: 34 }];
}, { clock: "08:00" });
// 16-19 — montage: hospital, flowers, school, video channel
shopShot(T.maicha2 - 0.1, 0, maicha, (t) => { maicha.face(MOOD.proud); maicha.arms[1].rotation.set(-1.4, 0, -0.2); maicha.arms[0].rotation.set(-2.6, 0, -0.5); });
shopShot(T.prun2 - 0.1, 1, prunella, (t) => { prunella.extras.flowers.visible = true; prunella.face(MOOD.happy); prunella.arms[1].rotation.set(-1.6, 0, -0.1); });
shopShot(T.aria2 - 0.1, 2, aria, (t) => { aria.extras.book.visible = true; aria.face({ eyes: "open", mouth: "smirk", brows: "up" }); aria.arms[0].rotation.set(-1.2, 0, 0.2); aria.arms[1].rotation.set(-2.6 + Math.sin(t * 7) * 0.15, 0, 0.2); });
shopShot(T.mir2 - 0.15, 3, mireille, (t) => { mireille.extras.cam.visible = true; mireille.face(MOOD.proud); mireille.arms[1].rotation.set(-2.3, 0, -0.2); mireille.arms[0].rotation.set(-2.7, 0, -0.5 + Math.sin(t * 9) * 0.3); });
// 20 — "Il est minuit moins une." (night aerial, town clock)
S(T.minuit2 - 0.4, 46, C([0, 16, -60], [0, 9, -118], [0, 15, -66], [0, 10, -118]), (lt, d, t) => {}, { sky: "night", clock: "tick" });
// 21 — "Tout le monde a un métier…" (the line-up on the square)
const LINE = [ousmane, chloe, charlotte, jael, maicha, prunella, aria, mireille, tom];
function lineup(t) {
  LINE.forEach((ch, i) => { put(ch, -13 + i * 3.25, 0.05, -80, 0.0); idle(ch, t + i);
    if (ch === tom) { tom.face(t > T.sauf ? MOOD.sad : { eyes: "open", mouth: "flat" }); return; }
    ch.face(MOOD.proud); for (const k in ch.extras) if (k !== "hose") ch.extras[k].visible = true; ch.arms[1].rotation.set(-0.5, 0, 0.2); });
  chloe.arms[1].rotation.set(-0.2, 0, 0.2); ousmane.arms[1].rotation.set(-2.6, 0, -0.9); prunella.arms[1].rotation.set(-1.4, 0, 0); mireille.arms[1].rotation.set(-2.2, 0, -0.2); aria.arms[0].rotation.set(-1.1, 0, 0.2);
}
S(T.tout - 0.1, 44, C([-12, 5.4, -65], [-6, 3.4, -80], [8, 5.4, -66], [10, 3.4, -80]), (lt, d, t) => { lineup(t); }, { sky: "night", clock: "tick" });
// 22 — "…sauf moi. Tom, habitant numéro 7."
S(T.sauf - 0.1, 40, F(tom, { d: 3.6, d1: 3.0, yaw: -0.15, dy: 0.15, ly: -0.6 }), (lt, d, t) => { lineup(t); tom.neck.rotation.x = 0.2; }, { sky: "night", clock: "tick" });
// 23 — "Alors vite : écris en commentaire le métier que je dois faire… et ton prénom. Ta maison sera dans la partie 3."
S(T.alors2 - 0.1, 40, F(tom, { d: 6.0, d1: 5.2, yaw: 0.05, dy: 0.4, ly: 0.9 }), (lt, d, t) => {
  lineup(t); tom.extras.sign.visible = true; tom.arms[0].rotation.set(-1.25, 0, 0.35); tom.arms[1].rotation.set(-1.25, 0, -0.35);
  talk(tom, t, { eyes: "wide", mouth: "o", brows: "sad" }, "open");
}, { sky: "night", clock: "tick", cta: true });

// ---------------- events ----------------
addPuff(T.disp + 0.15, V(W0.x, 3, W0.z0 + (T.disp + 0.15) * 1.3));

// ---------------- captions + overlays ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»]/g, "").trim(), low = clean.toLowerCase();
    if (!clean) continue;
    const t = low === "youtube" ? "YouTube" : KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:»—]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const HOOK_END = T.disp + 0.55;
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = t < HOOK_END || t > T.end ? "" : g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const el = (css, html) => { const d = document.createElement("div"); d.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;font-family:Montserrat,sans-serif;" + css; d.innerHTML = html || ""; bubLayer.appendChild(d); return d; };
// residents counter
const cnt = el("width:1080px;display:flex;justify-content:center;opacity:0", '<div style="margin-top:220px;background:#fff;border-radius:30px;padding:14px 64px 12px;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.35)"><div style="font-weight:800;font-size:42px;color:#2a63d6;letter-spacing:.02em">HABITANTS :</div><div class="n" style="font-weight:900;font-size:120px;line-height:1.02;color:#1f9a4a">1 240</div></div>');
const cntN = cnt.querySelector(".n"), cntCard = cnt.firstChild;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
// hook (first seconds)
const hook = el("width:1080px;text-align:center;font-weight:900;color:#fff;line-height:1.02;letter-spacing:-.01em;text-shadow:0 7px 0 #000,0 0 26px rgba(0,0,0,.55);-webkit-text-stroke:3px #000",
  '<div class="p2" style="display:inline-block;margin-top:210px;background:#e52b2b;color:#fff;-webkit-text-stroke:0;text-shadow:none;font-size:46px;padding:8px 30px;border-radius:18px;box-shadow:0 8px 20px rgba(0,0,0,.35)">PARTIE 2</div><div class="l1" style="font-size:80px;margin-top:34px">PAS DE MÉTIER<br>À MINUIT ?</div><div class="l2" style="font-size:118px;margin-top:22px;color:#ffd400">TU DISPARAIS !</div>');
const hookP = hook.querySelector(".p2"), hookL1 = hook.querySelector(".l1"), hookL2 = hook.querySelector(".l2");
// comments panel (shot 2)
const COMMENTS = [["Chloé", "Moi aussi je suis abonnée ❤", "#ff8fbf"], ["Ousmane", "je suis abonné !", "#46b45a"], ["Jaël", "Jaël, je suis abonné", "#2aa6a0"], ["Charlotte", "Je veux une maison avec une salle de gym", "#ff4f9a"],
  ["Aria", "Aria", "#8e63d6"], ["Maïcha", "je suis abonnée Maïcha", "#f3c623"], ["Prunella", "Prunella", "#3fcf9a"], ["Mireille", "YouTube et TikTok !", "#e8463c"]];
const panel = el("left:70px;top:250px;width:940px;background:rgba(255,255,255,.97);border-radius:36px;padding:26px 34px 18px;box-shadow:0 18px 40px rgba(0,0,0,.35);opacity:0",
  '<div style="font-weight:900;font-size:40px;color:#222;margin-bottom:12px">Commentaires <span style="color:#999;font-weight:800">· 36</span></div>' +
  COMMENTS.map(([n, txt, col]) => `<div class="cm" style="display:flex;align-items:center;gap:22px;padding:11px 0;opacity:0"><div style="flex:none;width:70px;height:70px;border-radius:50%;background:${col};color:#fff;font-weight:900;font-size:36px;display:flex;align-items:center;justify-content:center">${n[0]}</div><div><div style="font-weight:800;font-size:30px;color:#888">${n}</div><div style="font-weight:700;font-size:34px;color:#222;line-height:1.15">${txt}</div></div></div>`).join(""));
const cms = [...panel.querySelectorAll(".cm")];
// job card
const JOBCARDS = [["MÉTIER N°1", "POLICE", "#2a4fa0"], ["MÉTIER N°2", "BOULANGERIE", "#d9733f"], ["MÉTIER N°3", "COACH SPORTIF", "#ff4f9a"], ["MÉTIER N°4", "POMPIER", "#e01e1e"],
  ["MÉTIER N°5", "HÔPITAL", "#2aa6a0"], ["MÉTIER N°6", "FLEURISTE", "#3f8f5a"], ["MÉTIER N°7", "ÉCOLE", "#2f6fe0"], ["MÉTIER N°8", "CHAÎNE YOUTUBE", "#222"]];
const job = el("width:1080px;display:flex;justify-content:center;opacity:0", '<div class="c" style="margin-top:230px;text-align:center;border-radius:30px;padding:14px 56px 16px;box-shadow:0 14px 34px rgba(0,0,0,.35);border:6px solid #fff"><div class="a" style="font-weight:800;font-size:40px;color:#fff;opacity:.9;letter-spacing:.04em"></div><div class="b" style="font-weight:900;font-size:92px;line-height:1.04;color:#fff"></div></div>');
const jobC = job.querySelector(".c"), jobA = job.querySelector(".a"), jobB = job.querySelector(".b");
// clock
const clock = el("width:1080px;display:flex;justify-content:center;opacity:0", '<div class="c" style="margin-top:220px;background:#111;border-radius:28px;padding:12px 48px;border:6px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.45);font-weight:900;font-size:120px;line-height:1.05;font-variant-numeric:tabular-nums;letter-spacing:.02em"></div>');
const clockC = clock.querySelector(".c");
// house name tags (aerial)
const TAGS = {}; for (const n in RISE) TAGS[n] = el("opacity:0;background:#fff;border-radius:22px;padding:6px 22px;font-weight:900;font-size:40px;color:#222;box-shadow:0 8px 18px rgba(0,0,0,.35);border:4px solid #ffd400;white-space:nowrap", n);
// CTA (end)
const cta = el("width:1080px;text-align:center;opacity:0;font-weight:900;color:#fff;-webkit-text-stroke:3px #000;text-shadow:0 7px 0 #000,0 0 26px rgba(0,0,0,.55);line-height:1.04",
  '<div class="x" style="font-size:78px;margin-top:300px">ÉCRIS SON MÉTIER<br><span style="color:#ffd400">+ TON PRÉNOM 👇</span></div><div class="y" style="display:inline-block;margin-top:24px;font-size:48px;background:#e52b2b;-webkit-text-stroke:0;text-shadow:none;padding:10px 30px;border-radius:20px;opacity:0">TA MAISON DANS LA PARTIE 3</div>');
const ctaX = cta.querySelector(".x"), ctaY = cta.querySelector(".y");
// end card
const endC = el("width:1080px;height:1920px;background:#05060f;opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:900",
  '<div class="k" style="font-size:150px;color:#e52b2b;font-variant-numeric:tabular-nums">00:00</div><div style="font-size:84px;margin-top:30px">À SUIVRE…</div><div style="font-size:44px;margin-top:26px;color:#ffd400">Tom va-t-il disparaître ?</div>');
const flash = document.getElementById("flash");
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
const pop = (k) => k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.truck.visible = false; REF.spray = false;
  const night = sh.sky === "night";
  scene.background = night ? SKY2.night : SKY.day; scene.fog.color.set(night ? "#1c2556" : "#cfe9ff");
  hemi.color.set(night ? "#8a9be0" : "#eaf6ff"); hemi.intensity = night ? 0.9 : 1.6; sun.color.set(night ? "#a9b8ff" : "#fff3dc"); sun.intensity = night ? 0.9 : 2.6;
  scene.environmentIntensity = night ? 0.25 : 0.45;
  for (const l of REF.lamps) l.material.emissiveIntensity = night ? 2.2 : 0.6;
  for (const h of REF.houses) { const up = houseLevel(h, t); h.grp.visible = up > 0.01; h.body.position.y = -(H_H + 3.6) * (1 - up); h.body.scale.y = 1 + Math.sin(clamp(up, 0, 1) * Math.PI) * 0.08 * (up < 1 ? 1 : 0); }
  REF.flag.rotation.y = Math.sin(t * 2) * 0.15;
  REF.lightbar.material.color.set(Math.sin(t * 14) > 0 ? "#3a7bff" : "#ff2a2a"); REF.lightbar.material.emissive.copy(REF.lightbar.material.color);
  REF.drops.forEach((m, k) => { const ph = ((t * 0.9 + k / 24) % 1), a = k * 0.26 * Math.PI; m.position.set(REF.F0.x + Math.cos(a) * (0.6 + ph * 1.6), 3.6 + ph * 1.2 - ph * ph * 3.2, REF.F0.z + Math.sin(a) * (0.6 + ph * 1.6)); });
  const res = sh.fn(lt, d, t) || [];
  // hose water arc from Jaël's nozzle to the mayor
  REF.hose.forEach((m, k) => { m.visible = !!REF.spray; if (!m.visible) return; const ph = (t * 1.6 + k / REF.hose.length) % 1; const a = V(8.2, 3.3, -90.0), b = V(11.6, 3.2, -90.0);
    m.position.set(lerp(a.x, b.x, ph), lerp(a.y, b.y, ph) + Math.sin(ph * Math.PI) * 1.4, lerp(a.z, b.z, ph)); });
  // puffs: walker + every rising house
  const live = [...PUFFS];
  for (const h of REF.houses) if (h.rt != null) live.push({ t0: h.rt, p: V(h.x, 0.6, h.z), s: 2.2 });
  let pi = 0;
  for (const e of live) {
    const k = t - e.t0; if (k < 0 || k > 0.7 || pi >= REF.puffs.length) continue;
    const g = REF.puffs[pi++]; g.visible = true; g.position.copy(e.p); const s = e.s * (0.5 + eout(k / 0.7) * 1.3); g.scale.setScalar(s);
    g.userData.m.opacity = 1 - clamp((k - 0.2) / 0.5, 0, 1);
    g.children.forEach((m) => { m.position.set(m.userData.x * (0.4 + k * 1.6), m.userData.y + k * 0.8, m.userData.z * (0.4 + k * 1.6)); });
  }
  for (; pi < REF.puffs.length; pi++) REF.puffs[pi].visible = false;
  // camera
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sun.target.position.copy(cm.look); sun.position.copy(cm.look).add(V(22, 42, 26)); sun.target.updateMatrixWorld();
  for (const ch of CH) if (ch.root.visible) ch.root.updateMatrixWorld(true);
  composer.render();
  // speech bubbles
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const e = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, (b.up ?? 1.05) * b.who.scale, 0)));
    const bb = e.querySelector(".b"); bb.textContent = b.text; bb.style.fontSize = (b.size || 44) + "px"; bb.style.background = b.green ? "#1f9a4a" : ""; bb.style.color = b.green ? "#fff" : "";
    e.querySelector(".tail").style.borderTopColor = b.green ? "#1f9a4a" : "";
    const w = e.offsetWidth || 400, h = e.offsetHeight || 100;
    const x = clamp(p[0] - w / 2 + (b.dx || 0), 30, 1050 - w), y = clamp(p[1] - h - 30, 420, 1200);
    e.style.transform = `translate(${x}px, ${y}px) scale(${pop(k)})`; e.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  // counter
  if (sh.counter) { cnt.style.opacity = 1; cntN.textContent = fmt(count(t)); const kk = t - Math.max(...Object.values(RISE).filter((x) => x <= t), sh.t); cntCard.style.transform = `scale(${kk < 0.15 ? 1.12 - kk * 0.8 : 1})`; } else cnt.style.opacity = 0;
  // name tags over the rising houses (aerial)
  for (const nm in RISE) { const tg = TAGS[nm]; const h = REF.houses.find((x) => x.name === nm); const k = t - RISE[nm] - 0.25;
    if (!sh.tags || k < 0) { tg.style.opacity = 0; continue; }
    const p = project(V(h.x, H_H + 5.5, h.z)); const w = tg.offsetWidth || 200; tg.style.opacity = 1; tg.style.transform = `translate(${clamp(p[0] - w / 2, 16, 1064 - w)}px, ${p[1] - 40}px) scale(${pop(k)})`; }
  // comments panel
  if (sh.comments) { panel.style.opacity = clamp(lt / 0.2, 0, 1); panel.style.transform = `translateY(${(1 - eout(clamp(lt / 0.3, 0, 1))) * 60}px)`; cms.forEach((m, k) => { const q = clamp((lt - 0.25 - k * 0.2) / 0.2, 0, 1); m.style.opacity = q; m.style.transform = `translateX(${(1 - q) * 50}px)`; }); } else panel.style.opacity = 0;
  // job card
  if (sh.job != null) { const [a, b, col] = JOBCARDS[sh.job]; const k = lt - (sh.job === 0 ? T.police - sh.t : 0.1); jobA.textContent = a; jobB.textContent = b; jobC.style.background = col; jobC.style.transform = `scale(${pop(k)}) rotate(-2deg)`; job.style.opacity = k < 0 ? 0 : 1; } else job.style.opacity = 0;
  // clock
  if (sh.clock) {
    let txt = sh.clock, col = "#5bc0ff";
    if (sh.clock === "tick") { const s = Math.min(59, Math.floor(lerp(0, 59, clamp((t - (T.minuit2 - 0.4)) / (T.end - (T.minuit2 - 0.4)), 0, 1)))); txt = `23:59:${String(s).padStart(2, "0")}`; col = "#ff3b3b"; }
    clockC.textContent = txt; clockC.style.color = col; clock.style.opacity = sh.cta ? 0 : 1; clockC.style.transform = `scale(${1 + (sh.clock === "tick" ? Math.max(0, Math.sin(t * Math.PI * 2)) * 0.04 : 0)})`;
  } else clock.style.opacity = 0;
  // CTA
  if (sh.cta) { const k = lt - 0.15; cta.style.opacity = k < 0 ? 0 : 1; ctaX.style.transform = `scale(${pop(k) * (1 + Math.sin(t * 6) * 0.02)})`; const k2 = t - T.partie + 0.1; ctaY.style.opacity = k2 < 0 ? 0 : 1; ctaY.style.transform = `scale(${pop(k2)})`; } else cta.style.opacity = 0;
  // hook
  hook.style.opacity = t < HOOK_END ? (t > HOOK_END - 0.25 ? (HOOK_END - t) / 0.25 : 1) : 0;
  const p0 = clamp(t / 0.15, 0, 1), p1 = clamp((t - 0.15) / 0.18, 0, 1), p2 = clamp((T.disp - 0.1 - t) / -0.18, 0, 1);
  hookP.style.transform = `scale(${0.6 + p0 * 0.4})`; hookP.style.opacity = p0;
  hookL1.style.transform = `scale(${p1 < 1 ? 0.6 + p1 * 0.5 : 1 + Math.sin(t * 5) * 0.015})`; hookL1.style.opacity = p1;
  const q2 = clamp((t - 0.55) / 0.18, 0, 1);
  hookL2.style.transform = `scale(${q2 < 1 ? 0.5 + q2 * 0.65 : 1.04 + Math.sin(t * 6) * 0.03 + (t > T.disp ? 0.06 * Math.max(0, 1 - (t - T.disp) * 4) : 0)}) rotate(-2deg)`; hookL2.style.opacity = q2;
  // midnight: flash + end card
  const ke = t - T.end; flash.style.opacity = ke < 0 ? 0 : Math.max(0, 1 - ke / 0.25);
  endC.style.opacity = ke < 0 ? 0 : 1; endC.querySelector(".k").style.transform = `scale(${1 + Math.max(0, Math.sin(t * 8)) * 0.05})`;
  caption(t);
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await document.fonts.load(`900 40px Montserrat`); await document.fonts.load(`700 40px Montserrat`);
  buildTown();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
