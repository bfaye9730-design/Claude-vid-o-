// EPISODE "LE SOL PAYANT" (FR) — town where touching the ground costs 50 €. Same SailorBlox engine (rooms, R6 avatars, limb collision, mirror).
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
const KEEP_CASE = new Set(["noe", "noé"]);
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
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 900);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.75;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 10 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 10 });
composer.addPass(gtao);
{ const gs = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => gs(Math.round(w / 2), Math.round(h / 2)); gtao.setSize(1080, 1920); } // AO at half resolution (render time)
composer.addPass(new OutputPass());
const hemi = new THREE.HemisphereLight("#eef6ff", "#a08a70", 1.0); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff4e0", 2.0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
scene.add(key); scene.add(key.target);
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
let SEED = 1; const R = () => ((SEED = (SEED * 1664525 + 1013904223) >>> 0) / 4294967296);
// ---------------- characters ----------------
const SKIN = "#f2c8a0";
const noe = makeChar({ skin: "#e8b98e", hair: "curly", hairColor: "#4a2a17", shirtColor: "#ff8a1f", sleeves: "long", pants: "#2f4c86", shoes: "#ffffff", seed: 5,
  shirt: (g, w, h) => { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(64, 150, w - 128, 64); g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 22, 0); g.lineTo(w / 2 - 22, 70); g.moveTo(w / 2 + 22, 0); g.lineTo(w / 2 + 22, 70); g.stroke(); g.fillStyle = "#fff"; g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.fillText("N", w / 2, 142); } });
const voisin = makeChar({ skin: "#c98f62", hair: "short", hairColor: "#1b1b1b", shirtColor: "#2fa86a", sleeves: "short", pants: "#3b3b46", shoes: "#8a5a2a", seed: 9,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.2)"; for (let i = 0; i < 7; i++) g.fillRect(0, 20 + i * 34, w, 12); } });
const mamie = makeChar({ skin: "#f3d2b5", hair: "bun", hairColor: "#e4e4ea", lashes: true, glasses: true, shirtColor: "#b48ae0", sleeves: "long", pants: "#5a3f86", shoes: "#6b4a2f", seed: 11,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 60 + i * 50, 9, 0, 7); g.fill(); } g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 24, 0); g.lineTo(w / 2 - 24, h); g.moveTo(w / 2 + 24, 0); g.lineTo(w / 2 + 24, h); g.stroke(); } });
const facteur = makeChar({ skin: "#f0c49a", hair: "short", hairColor: "#6b4226", shirtColor: "#1f4fa8", sleeves: "long", pants: "#1b2f5e", shoes: "#111", seed: 4,
  shirt: (g, w, h) => { g.fillStyle = "#ffd23f"; g.fillRect(0, 150, w, 26); g.fillStyle = "#ffd23f"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("LA POSTE", w / 2, 110); } });
const maire = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#a8a8b0", shirtColor: "#1e2433", sleeves: "long", pants: "#1e2433", shoes: "#111", seed: 2,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 110); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#7b1fa2"; g.fillRect(w / 2 - 10, 14, 20, 120);
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.75); for (const [i, col] of [[0, "#1f4fd1"], [1, "#ffffff"], [2, "#e02424"]]) { g.fillStyle = col; g.fillRect(-220, -48 + i * 32, 440, 32); } g.restore(); } });
const riche = makeChar({ skin: "#f5cfaa", hair: "slick", hairColor: "#222", shirtColor: "#111318", sleeves: "long", pants: "#111318", shoes: "#f5cfaa", seed: 7,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2, 100); g.lineTo(w / 2 + 40, 0); g.fill(); g.fillStyle = "#d4af37"; g.beginPath(); g.arc(w / 2 + 60, 120, 12, 0, 7); g.fill(); } });
const riche2 = makeChar({ skin: "#f5cfaa", hair: "long", hairColor: "#f3d36b", lashes: true, shirtColor: "#8e24aa", sleeves: "long", pants: "#8e24aa", shoes: "#f5cfaa", seed: 12,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w / 2 + Math.cos(i * 0.7) * 60, 30 + Math.sin(i * 0.7) * 20 + i * 4, 8, 0, 7); g.fill(); } } });
const p1 = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#e53935", pants: "#2c2c35", shoes: "#fff", seed: 6 });
const p2 = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#c8502a", bow: "#2f6fe0", lashes: true, shirtColor: "#3fb6e0", pants: "#f3c623", shoes: "#fff", seed: 3 });
const p3 = makeChar({ skin: "#e3b48a", hair: "spiky", hairColor: "#2b1a12", shirtColor: "#f3c623", pants: "#3a5a9a", shoes: "#333", seed: 8 });
const p4 = makeChar({ skin: "#d9a57c", hair: "long", hairColor: "#3b2414", lashes: true, shirtColor: "#ff6f91", pants: "#34344f", shoes: "#5a3a2a", seed: 13 });
const CH = [noe, voisin, mamie, facteur, maire, riche, riche2, p1, p2, p3, p4];
for (const ch of CH) scene.add(ch.root);
for (const ch of [riche, riche2]) for (const l of ch.legs) { l.children[2].material = ch.skin; l.children[1].scale.y = 0.75; }
// --- accessories (extras are hidden by ch.reset())
function addExtra(ch, name, obj, parent) { (parent || ch.head).add(obj); ch.extras[name] = obj; obj.visible = false; return obj; }
{ // postman cap
  const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(0.78, 0.74, 0.45, 32), sm("#1f4fa8")); c.position.y = 1.42; g.add(c);
  const top = mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.12, 32), sm("#1b2f5e")); top.position.y = 1.66; g.add(top);
  const v = mesh(new THREE.BoxGeometry(1.1, 0.08, 0.55), sm("#111")); v.position.set(0, 1.22, 0.75); g.add(v);
  const b = mesh(new THREE.BoxGeometry(0.4, 0.22, 0.05), sm("#ffd23f", { metalness: 0.5 })); b.position.set(0, 1.45, 0.78); g.add(b);
  addExtra(facteur, "cap", g); facteur.extras.cap.userData.always = true;
}
{ // top hat
  const g = new THREE.Group(); const brim = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 32), sm("#111", { roughness: 0.3 })); brim.position.y = 1.45; g.add(brim);
  const crown = mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.2, 32), sm("#111", { roughness: 0.3 })); crown.position.y = 2.05; g.add(crown);
  const band = mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.22, 32), sm("#7b1fa2")); band.position.y = 1.6; g.add(band);
  addExtra(riche, "hat", g); g.userData.always = true;
  const pearls = new THREE.Group(); for (let i = 0; i < 14; i++) { const a = (i / 13) * Math.PI - Math.PI; const p = mesh(new THREE.SphereGeometry(0.09, 10, 8), sm("#fff", { roughness: 0.15 })); p.position.set(Math.cos(a) * 0.62, 1.86 + Math.sin(a) * 0.25 + 0.02, 0.52 + Math.sin(-a) * 0.0); pearls.add(p); }
  addExtra(riche2, "pearls", pearls, riche2.torso); pearls.position.y = -1.0; pearls.userData.always = true;
}
// balloons: cluster above a character, strings to the right hand
const BAL_COLS = ["#ff3b3b", "#ffd23f", "#3fb6e0", "#46c35a", "#ff6fb5", "#a46bff", "#ff8a1f", "#ffffff"];
const balGeo = new THREE.SphereGeometry(0.62, 20, 16); balGeo.scale(1, 1.18, 1);
const balMats = BAL_COLS.map((c) => sm(c, { roughness: 0.22, metalness: 0.05 }));
function balloonCluster(n, rad, seed) {
  const g = new THREE.Group(); let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pts = [];
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * rad, y = 7.5 + r() * rad * 1.1; const b = mesh(balGeo, balMats[i % balMats.length], false); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr * 0.8); const k = 0.85 + r() * 0.4; b.scale.setScalar(k); g.add(b); pts.push(b.position); }
  const sp = []; for (const p of pts.slice(0, Math.min(40, n))) { sp.push(0, 3.4, 0.6, p.x, p.y - 0.7, p.z); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: "#f4f4f4" })));
  return g;
}
const BAL = {};
for (const [ch, n, rad, sd] of [[noe, 70, 3.6, 7], [voisin, 18, 2.0, 3], [mamie, 18, 2.0, 5], [p1, 14, 1.8, 9], [p2, 14, 1.8, 11], [p3, 14, 1.8, 13], [p4, 14, 1.8, 15], [facteur, 14, 1.8, 17], [riche, 14, 1.8, 19]]) {
  const g = balloonCluster(n, rad, sd); ch.root.add(g); g.visible = false; ch.extras.balloons = g; BAL[ch.o.seed] = g;
}
// phone in the right hand
const phoneTex = (draw) => cvTex(256, 480, draw);
const PH = {
  bank150: phoneTex((g, w, h) => { g.fillStyle = "#0e2a47"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 26px sans-serif"; g.fillText("MA BANQUE", w / 2, 60); g.font = "bold 22px sans-serif"; g.fillStyle = "#9fb4d8"; g.fillText("Solde", w / 2, 170); g.fillStyle = "#46e07a"; g.font = "bold 64px sans-serif"; g.fillText("150 €", w / 2, 240); g.fillStyle = "#ff5a5a"; g.font = "bold 24px sans-serif"; for (let i = 0; i < 4; i++) g.fillText("Pas n°" + (37 - i) + "   -50 €", w / 2, 310 + i * 38); }),
  tax: phoneTex((g, w, h) => { g.fillStyle = "#f4f6f9"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, 90); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 30px sans-serif"; g.fillText("MAIRIE", w / 2, 58); g.fillStyle = "#e02424"; g.font = "bold 34px sans-serif"; g.fillText("NOUVELLE", w / 2, 170); g.fillText("TAXE", w / 2, 210); g.fillStyle = "#111"; g.font = "bold 52px sans-serif"; g.fillText("😀", w / 2, 300); g.font = "bold 30px sans-serif"; g.fillText("50 € / sourire", w / 2, 370); g.fillStyle = "#777"; g.font = "22px sans-serif"; g.fillText("Merci. — Le Maire", w / 2, 430); }),
};
function makePhone(tex) {
  const g = new THREE.Group();
  const body = rbm(0.62, 1.15, 0.1, sm("#1d1d22", { roughness: 0.3 }), 0.06); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.05), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.052; g.add(scr);
  g.userData.scr = scr; return g;
}
{ const ph = makePhone(PH.bank150); ph.position.set(0, -2.15, 0.25); noe.arms[1].add(ph); noe.extras.phone = ph; ph.visible = false; }
function phone(ch, tex) { const p = ch.extras.phone; p.visible = true; p.userData.scr.material.map = PH[tex]; ch.arms[1].rotation.set(-1.3, 0, 0.42); p.rotation.set(0.35, 0, 0); p.position.set(0, -1.75, 0.62); }
// handstand: hands on the floor, feet in the air
function handstand(ch, set, x, z, ry, t) { put(ch, set, x, 5.95, z, ry); ch.root.rotation.set(Math.PI, ry + Math.PI, 0, "YXZ"); ch.arms[0].rotation.set(0, 0, Math.PI); ch.arms[1].rotation.set(0, 0, Math.PI); ch.legs[0].rotation.x = 0.25 + Math.sin(t * 3) * 0.1; ch.legs[1].rotation.x = -0.25 - Math.sin(t * 3) * 0.1; ch.neck.rotation.x = -0.5; }
// ---------------- sets ----------------
const SETS = {}, REF = {};
function addSet(name, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); g.updateMatrixWorld(true); g.userData.x = x; g.userData.solids = []; g.userData.lamps = []; SETS[name] = g; return g; }
function lamp(set, x, y, z, color, power, dist = 34, modes = ["night"]) { const l = new THREE.PointLight(color, 0, dist, 1.4); l.position.set(x, y, z); set.add(l); set.userData.lamps.push({ l, power, modes }); return l; }
function pendant(set, x, z, h, shadeColor = "#fff2cc") {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), sm("#333")); cord.position.set(x, h - 1.1, z); set.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.0, 24, 1, true), sm(shadeColor, { side: THREE.DoubleSide, emissive: "#ffe9b0", emissiveIntensity: 0.35 })); shade.position.set(x, h - 2.6, z); set.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), sm("#fff", { emissive: "#fff3c0", emissiveIntensity: 2 })); bulb.position.set(x, h - 2.95, z); set.add(bulb);
}
function ceilingLight(set, x, z, h) {
  const d = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.3, 28), sm("#fff", { emissive: "#fff6e0", emissiveIntensity: 1.2 })); d.position.set(x, h - 0.15, z); set.add(d);
}
const txt = (w, h, draw) => cvTex(w, h, draw);
// sky dome with 3 modes
function skyTex(mode) {
  return cvTex(256, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (mode === "night") { gr.addColorStop(0, "#08103a"); gr.addColorStop(0.45, "#1d2a6b"); gr.addColorStop(0.5, "#3a3f7a"); gr.addColorStop(1, "#2a2440"); }
    else if (mode === "morning") { gr.addColorStop(0, "#5f8fd6"); gr.addColorStop(0.4, "#b8a8e0"); gr.addColorStop(0.5, "#ffc38a"); gr.addColorStop(1, "#ffd9a8"); }
    else { gr.addColorStop(0, "#2f7fe0"); gr.addColorStop(0.42, "#8fd0ff"); gr.addColorStop(0.5, "#e8f7ff"); gr.addColorStop(1, "#cfe8ff"); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s = 21; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    if (mode === "night") { g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.3 + r() * 0.7; g.fillRect(r() * w, r() * h * 0.45, 1.5, 1.5); } g.globalAlpha = 1; }
    else { for (let i = 0; i < 14; i++) { const x = r() * w, y = 140 + r() * 330; g.fillStyle = mode === "morning" ? "rgba(255,226,210,0.85)" : "rgba(255,255,255,0.95)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + k * 12 - 30, y + Math.sin(k * 1.7) * 6, 16 + r() * 10, 9 + r() * 6, 0, 0, 7); g.fill(); } } }
  });
}
const SKY = { day: skyTex("day"), night: skyTex("night"), morning: skyTex("morning") };
function addSky(S) { const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: SKY.day, fog: false })); S.add(sky); S.userData.sky = sky; return sky; }
// stone paving
const paveT = (rep) => cvTex(256, 256, (g, w, h) => { g.fillStyle = "#e9e1cf"; g.fillRect(0, 0, w, h); let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const c = 225 + r() * 18; g.fillStyle = `rgb(${c},${c - 8},${c - 22})`; g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); } g.fillStyle = "rgba(0,0,0,0.05)"; for (let i = 0; i < 500; i++) g.fillRect(r() * w, r() * h, 2, 2); }, rep);
// facade texture: plaster + stone ground floor bands
const plaster = (col) => cvTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); let s = 9; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"; g.fillRect(r() * w, r() * h, 3, 3); } }, [2, 2]);
const slateT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#56607a"; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x * 7 + y * 3) % 5 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.08)"; g.fillRect(x * 32 + (y % 2) * 16, y * 16, 30, 14); } }, [4, 4]);
const glassDay = sm("#9fd3f5", { roughness: 0.08, metalness: 0.35 });
const glassNight = sm("#ffd77a", { emissive: "#ffcf6a", emissiveIntensity: 1.1, roughness: 0.3 });
const WINDOWS = [];
const signT = (label, bg, fg) => cvTex(512, 96, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "bold 58px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 3); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16); });
// one Haussmann-ish town building. Facade faces +z in local space (rotate the group).
function building(parent, o) {
  const g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0; parent.add(g);
  const W = o.w, H = o.h, D = 12;
  const body = mesh(new THREE.BoxGeometry(W, H, D), sm("#fff", { map: plaster(o.col), roughness: 0.85 })); body.position.set(0, H / 2, -D / 2); g.add(body);
  const base = mesh(new THREE.BoxGeometry(W + 0.2, 5.6, 0.4), sm("#d9cdb3", { map: plaster("#d9cdb3"), roughness: 0.8 })); base.position.set(0, 2.8, 0.1); g.add(base);
  const cornice = mesh(new THREE.BoxGeometry(W + 0.6, 0.6, 0.9), sm("#f4ede0")); cornice.position.set(0, H - 0.3, 0.3); g.add(cornice);
  const band = mesh(new THREE.BoxGeometry(W + 0.3, 0.4, 0.6), sm("#f4ede0")); band.position.set(0, 5.8, 0.25); g.add(band);
  // roof (mansard-ish gable along x)
  const tri = new THREE.Shape(); tri.moveTo(-D / 2 - 0.4, 0); tri.lineTo(0, 5.2); tri.lineTo(D / 2 + 0.4, 0); tri.lineTo(-D / 2 - 0.4, 0);
  const roof = mesh(new THREE.ExtrudeGeometry(tri, { depth: W + 0.4, bevelEnabled: false }), sm("#fff", { map: slateT, roughness: 0.6 })); roof.rotation.y = Math.PI / 2; roof.position.set(-W / 2 - 0.2, H, -D / 2); g.add(roof);
  const ch = mesh(new THREE.BoxGeometry(1.3, 3.2, 1.3), sm("#b8644a")); ch.position.set(W * 0.3, H + 3.6, -D * 0.6); g.add(ch);
  const chT = mesh(new THREE.BoxGeometry(1.6, 0.3, 1.6), sm("#8a4a36")); chT.position.set(W * 0.3, H + 5.3, -D * 0.6); g.add(chT);
  // dormer
  const dorm = mesh(new THREE.BoxGeometry(2.2, 2.2, 1.6), sm("#f4ede0")); dorm.position.set(-W * 0.2, H + 1.4, -1.6); g.add(dorm);
  const dg = mesh(new THREE.PlaneGeometry(1.4, 1.4), glassDay, false); dg.position.set(-W * 0.2, H + 1.3, -0.79); g.add(dg); WINDOWS.push(dg);
  // upper windows: floors at 7.2, 11.2 (+15.2 if tall)
  const floors = H > 17 ? [7.2, 11.2, 15.0] : [7.2, 11.2];
  const n = Math.max(2, Math.round(W / 4.2)); const shut = sm(o.shut || "#2f6b8a");
  for (const fy of floors) for (let i = 0; i < n; i++) {
    const wx = -W / 2 + (W / n) * (i + 0.5);
    const fr = rbm(1.9, 2.9, 0.3, sm("#ffffff"), 0.04); fr.position.set(wx, fy + 1.2, 0.05); g.add(fr);
    const gl = mesh(new THREE.PlaneGeometry(1.5, 2.5), glassDay, false); gl.position.set(wx, fy + 1.2, 0.22); g.add(gl); WINDOWS.push(gl);
    const mu = mesh(new THREE.BoxGeometry(0.1, 2.5, 0.06), sm("#fff"), false); mu.position.set(wx, fy + 1.2, 0.26); g.add(mu);
    for (const s of [-1, 1]) { const sh = rbm(0.8, 2.8, 0.14, shut, 0.03); sh.position.set(wx + s * 1.35, fy + 1.2, 0.18); g.add(sh); for (let k = 0; k < 6; k++) { const sl = mesh(new THREE.BoxGeometry(0.66, 0.05, 0.05), sm("#000", { transparent: true, opacity: 0.18 }), false); sl.position.set(wx + s * 1.35, fy + 0.2 + k * 0.4, 0.27); g.add(sl); } }
    if (fy === 7.2) { // balcony + flower box
      const sl = rbm(2.6, 0.25, 1.1, sm("#e8e0d0"), 0.04); sl.position.set(wx, fy - 0.1, 0.6); g.add(sl);
      const rail = mesh(new THREE.BoxGeometry(2.5, 0.1, 0.1), sm("#1d1d1f", { metalness: 0.6 })); rail.position.set(wx, fy + 1.0, 1.1); g.add(rail);
      for (let k = 0; k < 9; k++) { const b = mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), sm("#1d1d1f", { metalness: 0.6 }), false); b.position.set(wx - 1.2 + k * 0.3, fy + 0.5, 1.1); g.add(b); }
    } else {
      const fb = rbm(1.9, 0.45, 0.5, sm("#8a5a3c"), 0.05); fb.position.set(wx, fy - 0.15, 0.45); g.add(fb);
      for (let k = 0; k < 5; k++) { const f = mesh(new THREE.IcosahedronGeometry(0.22, 0), sm(["#ff4f6a", "#ffd23f", "#ff8fbf", "#46c35a", "#ff4f6a"][k], { flatShading: true }), false); f.position.set(wx - 0.7 + k * 0.35, fy + 0.2, 0.5); g.add(f); }
    }
  }
  // shop front
  const shopW = Math.min(W - 2, 9);
  const win = mesh(new THREE.PlaneGeometry(shopW - 3.2, 3.2), glassDay, false); win.position.set(1.0, 2.4, 0.32); g.add(win); WINDOWS.push(win);
  const wf = rbm(shopW - 2.9, 3.5, 0.2, sm(o.shop || "#2f4f3a"), 0.05); wf.position.set(1.0, 2.4, 0.2); g.add(wf);
  const door = rbm(1.9, 4.2, 0.25, sm(o.shop || "#2f4f3a"), 0.05); door.position.set(-shopW / 2 + 0.6, 2.1, 0.25); g.add(door);
  const dk = mesh(new THREE.SphereGeometry(0.13, 10, 8), sm("#d4b25a", { metalness: 0.8 })); dk.position.set(-shopW / 2 + 1.2, 2.1, 0.45); g.add(dk);
  const sign = mesh(new THREE.BoxGeometry(shopW, 0.9, 0.2), [sm(o.shop), sm(o.shop), sm(o.shop), sm(o.shop), sm("#fff", { map: signT(o.label, o.shop || "#2f4f3a", "#f6e7b0") }), sm(o.shop)]); sign.position.set(0, 4.75, 0.45); g.add(sign);
  // awning
  const awT = cvTex(128, 64, (gg, w, h) => { for (let i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? "#ffffff" : o.awn || "#c0392b"; gg.fillRect(i * 16, 0, 16, h); } });
  const aw = mesh(new THREE.PlaneGeometry(shopW - 2.6, 2.0), sm("#fff", { map: awT, side: THREE.DoubleSide, roughness: 0.8 })); aw.position.set(1.0, 4.15, 0.95); aw.rotation.x = -1.0; g.add(aw);
  g.userData.top = H; return g;
}
function lampPost(S, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
  const pole = mesh(new THREE.CylinderGeometry(0.14, 0.22, 8, 10), sm("#1f2a24", { metalness: 0.5 })); pole.position.y = 4; g.add(pole);
  const arm = mesh(new THREE.TorusGeometry(0.6, 0.07, 8, 16, Math.PI), sm("#1f2a24", { metalness: 0.5 })); arm.position.set(0.6, 8, 0); g.add(arm);
  const head = mesh(new THREE.CylinderGeometry(0.25, 0.55, 0.9, 6), sm("#1f2a24")); head.position.set(1.2, 7.6, 0); g.add(head);
  const gl = mesh(new THREE.SphereGeometry(0.3, 12, 8), sm("#fff7d6", { emissive: "#ffe2a0", emissiveIntensity: 0.8 }), false); gl.position.set(1.2, 7.25, 0); g.add(gl);
  return g;
}
function treeAt(S, x, z, k = 1) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(k); S.add(t);
  const tr = mesh(new THREE.CylinderGeometry(0.3, 0.42, 4, 10), sm("#7a5233")); tr.position.y = 2; t.add(tr);
  for (let i = 0; i < 4; i++) { const b = mesh(new THREE.IcosahedronGeometry(1.5 + (i % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][i % 3], { flatShading: true })); b.position.set(Math.sin(i * 2.1) * 1.1, 4.6 + (i % 2) * 1.1, Math.cos(i * 2.1) * 1.1); t.add(b); }
  const grate = mesh(new THREE.BoxGeometry(2.2, 0.12, 2.2), sm("#3a3f44", { metalness: 0.5 })); grate.position.y = 0.06; t.add(grate);
  return t;
}
// display boards with changing canvas textures
function boardTex(lines, bg = "#111", glow = "#ffb000") { return cvTex(512, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = "#444"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.textAlign = "center"; for (const [t, y, s, c] of lines) { g.fillStyle = c || glow; g.font = `bold ${s}px monospace`; g.fillText(t, w / 2, y); } }); }
const BOARD = {
  rich: boardTex([["RECETTES DU JOUR", 60, 38, "#ffb000"], ["1 284 650 €", 150, 66, "#ff4040"], ["merci de votre passage", 215, 26, "#aaa"]]),
  zero: boardTex([["RECETTES DU JOUR", 60, 38, "#ffb000"], ["0 €", 150, 80, "#ff4040"], ["aucun pas détecté", 215, 26, "#aaa"]]),
};
const COUNTER = {
  red: boardTex([["50 €", 110, 96, "#ff3030"], ["LE PAS", 200, 60, "#ff3030"]], "#140808"),
  green: boardTex([["0 €", 110, 110, "#33ff77"], ["LE PAS", 200, 60, "#33ff77"]], "#06140a"),
};
function counterPost(S, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g);
  const p = mesh(new THREE.CylinderGeometry(0.15, 0.18, 4.2, 10), sm("#2b2f36", { metalness: 0.5 })); p.position.y = 2.1; g.add(p);
  const b = rbm(2.2, 1.6, 0.5, sm("#2b2f36"), 0.12); b.position.y = 4.9; g.add(b);
  const s = mesh(new THREE.PlaneGeometry(1.9, 1.15), new THREE.MeshBasicMaterial({ map: COUNTER.red, toneMapped: false }), false); s.position.set(0, 4.9, 0.26); g.add(s);
  const tag = mesh(new THREE.PlaneGeometry(1.4, 0.35), sm("#fff", { map: signT("MAIRIE", "#1f4fd1", "#fff") }), false); tag.position.set(0, 3.9, 0.12); g.add(tag);
  (REF.counters ||= []).push(s); return g;
}
// cables (zip lines) between two points
function cable(S, a, b, r = 0.05) { const A = V(...a), B = V(...b); const L = A.distanceTo(B); const c = mesh(new THREE.CylinderGeometry(r, r, L, 6), sm("#1d1d1f"), false); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); S.add(c); return c; }
// pigeon
const pigeonM = { body: sm("#8f97a8", { roughness: 0.6 }), neck: sm("#5f7a86", { roughness: 0.4, metalness: 0.2 }), beak: sm("#ffb020"), eye: sm("#111"), cap: sm("#1f4fd1") };
function makePigeon() {
  const g = new THREE.Group();
  const b = mesh(new THREE.SphereGeometry(0.5, 16, 12), pigeonM.body); b.scale.set(0.8, 0.75, 1.2); g.add(b);
  const n = mesh(new THREE.SphereGeometry(0.32, 14, 10), pigeonM.neck); n.position.set(0, 0.4, 0.45); g.add(n);
  const h = mesh(new THREE.SphereGeometry(0.26, 14, 10), pigeonM.body); h.position.set(0, 0.65, 0.6); g.add(h);
  const bk = mesh(new THREE.ConeGeometry(0.08, 0.3, 8), pigeonM.beak); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.6, 0.9); g.add(bk);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.05, 8, 6), pigeonM.eye, false); e.position.set(s * 0.17, 0.7, 0.78); g.add(e); }
  const cap = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 14), pigeonM.cap); cap.position.set(0, 0.9, 0.58); g.add(cap);
  const visor = mesh(new THREE.BoxGeometry(0.3, 0.03, 0.16), sm("#111")); visor.position.set(0, 0.84, 0.75); g.add(visor);
  const wings = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.32, 0.15, 0); g.add(piv); const w = mesh(new THREE.BoxGeometry(1.1, 0.06, 0.65), pigeonM.body); w.position.x = s * 0.55; piv.add(w); wings.push(piv); }
  const tail = mesh(new THREE.BoxGeometry(0.45, 0.05, 0.55), pigeonM.neck); tail.position.set(0, -0.05, -0.75); tail.rotation.x = 0.3; g.add(tail);
  g.userData.wings = wings; g.visible = false; scene.add(g); return g;
}
const PIGEONS = Array.from({ length: 10 }, makePigeon);
function flap(p, t, k = 1) { const a = Math.sin(t * 18 + k) * 0.8; p.userData.wings[0].rotation.z = a; p.userData.wings[1].rotation.z = -a; }
// coins (instanced) for the coin river and the vault
const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20); const coinMat = sm("#f2c230", { metalness: 0.85, roughness: 0.25, emissive: "#7a5200", emissiveIntensity: 0.25 });
const COINS = new THREE.InstancedMesh(coinGeo, coinMat, 2600); COINS.castShadow = false; COINS.frustumCulled = false; COINS.receiveShadow = true; COINS.count = 0; scene.add(COINS);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function coinAt(i, x, y, z, rx, ry, rz) { _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _m.compose(_p, _q, _s); COINS.setMatrixAt(i, _m); }
// red/green floor ring under a step
const ringMat = new THREE.MeshBasicMaterial({ color: "#ff2a2a", transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false });
const RINGS = Array.from({ length: 6 }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 32), ringMat); r.rotation.x = -Math.PI / 2; r.visible = false; scene.add(r); return r; });
let ringN = 0;
function ring(x, y, z, k = 1) { const r = RINGS[ringN++ % RINGS.length]; r.visible = true; r.position.set(x, y + 0.03, z); r.scale.setScalar(0.6 + 0.6 * k); r.material.opacity = 0.85 * (1 - k * 0.5); }
// bill paper
const billTex = cvTex(256, 360, (g, w, h) => { g.fillStyle = "#fdfdf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, 64); g.fillStyle = "#fff"; g.font = "bold 36px sans-serif"; g.textAlign = "center"; g.fillText("FACTURE", w / 2, 45); g.fillStyle = "#333"; g.textAlign = "left"; g.font = "22px monospace"; g.fillText("Atterrissage", 18, 110); g.fillText("(sur les fesses)", 18, 140); g.fillText("1 contact sol", 18, 190); g.fillText("  ....... 50 €", 18, 220); g.fillStyle = "#e02424"; g.font = "bold 40px monospace"; g.fillText("TOTAL 50 €", 18, 290); g.fillStyle = "#777"; g.font = "18px sans-serif"; g.fillText("— Le Maire", 120, 335); });
const BILL = mesh(new THREE.BoxGeometry(1.5, 2.1, 0.02), [sm("#fff"), sm("#fff"), sm("#fff"), sm("#fff"), sm("#fff", { map: billTex }), sm("#fff")], false); BILL.visible = false; scene.add(BILL);
// parcel
const PARCEL = rbm(1.1, 0.8, 0.8, sm("#c8955a", { map: cvTex(128, 128, (g, w, h) => { g.fillStyle = "#c8955a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8d6a8"; g.fillRect(w / 2 - 10, 0, 20, h); g.fillRect(0, h / 2 - 10, w, 20); g.fillStyle = "#e02424"; g.fillRect(14, 14, 30, 22); }) }), 0.05); PARCEL.visible = false; scene.add(PARCEL);

async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "rugRounded", "lampRoundFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",
    "desk", "chairDesk", "trashcan", "toilet", "bathtub", "bedSingle", "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "laptop", "kitchenBlender"]);
  // ================= TOWN (main street along -z, mairie at the end) =================
  {
    const S = addSet("town", 0); addSky(S);
    const ground = mesh(new THREE.PlaneGeometry(400, 400), sm("#fff", { map: paveT([90, 90]), roughness: 0.85 }), false); ground.rotation.x = -Math.PI / 2; S.add(ground);
    const cols = [["#f4e3c4", "BOULANGERIE", "#7a3b1f", "#c0392b", "#2f6b8a"], ["#f7d0d8", "PHARMACIE", "#1f7a4a", "#2fa86a", "#7a4d9e"], ["#cfe3f7", "CAFÉ DU PONT", "#1f3f7a", "#2b5fb0", "#3f5f9e"], ["#fff3b0", "FLEURS", "#8a3a6a", "#e05a9a", "#2f7a4a"],
      ["#e3f2cf", "TABAC PRESSE", "#8a1f1f", "#c0392b", "#8a5a3f"], ["#f9dcc0", "BANQUE", "#2b2f36", "#3a4a6a", "#2f6b8a"], ["#e6dcf4", "LIBRAIRIE", "#3a2a6a", "#6a4ab0", "#6b3f8a"]];
    REF.bld = [];
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
      const c = cols[(i + (side > 0 ? 3 : 0)) % cols.length], w = 11 + ((i * 5 + (side > 0 ? 2 : 0)) % 3) * 1.5, h = 16 + ((i * 7 + (side > 0 ? 1 : 0)) % 3) * 2.5;
      const z = 14 - i * 13.2;
      const b = building(S, { x: side * 11, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w: 13, h, col: c[0], label: c[1], shop: c[2], awn: c[3], shut: c[4] });
      REF.bld.push({ side, i, z, h });
    }
    // sidewalk curbs
    for (const side of [-1, 1]) { const curb = mesh(new THREE.BoxGeometry(0.5, 0.35, 120), sm("#cfc8b8"), false); curb.position.set(side * 6.2, 0.17, -30); S.add(curb); const sw = mesh(new THREE.BoxGeometry(4.6, 0.3, 120), sm("#fff", { map: paveT([3, 60]) }), false); sw.position.set(side * 8.7, 0.15, -30); S.add(sw); }
    // zip lines between facades (left x=-11, right x=+11)
    REF.zip = [];
    for (const [z0, z1, y0, y1] of [[8, 2, 13.5, 12.5], [-6, -14, 14.5, 13.0], [-22, -26, 13.0, 12.0], [-38, -44, 14.0, 13.2], [-52, -58, 13.5, 12.8]]) { cable(S, [-11, y0, z0], [11, y1, z1]); REF.zip.push([[-11, y0, z0], [11, y1, z1]]); }
    for (let k = 0; k < 6; k++) cable(S, [-11, 9 + (k % 2), -60 + k * 12], [11, 9.5 - (k % 2), -66 + k * 12], 0.035);
    // trees, lamps, counter posts, benches
    for (let i = 0; i < 5; i++) { treeAt(S, -8.2, 6 - i * 15, 0.9); treeAt(S, 8.2, -1 - i * 15, 0.9); lampPost(S, -7.5, -2 - i * 15); const lp = lampPost(S, 7.5, 5 - i * 15); lp.rotation.y = Math.PI; lamp(S, -6.3, 7.2, -2 - i * 15, "#ffd28a", 60, 26, ["night"]); lamp(S, 6.3, 7.2, 5 - i * 15, "#ffd28a", 60, 26, ["night"]); }
    counterPost(S, -6.9, 2.5, Math.PI / 2); counterPost(S, 6.9, -12, -Math.PI / 2); counterPost(S, -6.9, -30, Math.PI / 2); counterPost(S, 6.9, -48, -Math.PI / 2);
    // MAIRIE at the end of the street
    {
      const M = new THREE.Group(); M.position.set(0, 0, -96); S.add(M); REF.mairie = M;
      const stone = sm("#fff", { map: plaster("#efe6d2"), roughness: 0.8 });
      const body = mesh(new THREE.BoxGeometry(44, 22, 16), stone); body.position.set(0, 11, -8); M.add(body);
      const pedi = new THREE.Shape(); pedi.moveTo(-12, 0); pedi.lineTo(0, 5); pedi.lineTo(12, 0); pedi.lineTo(-12, 0);
      const ped = mesh(new THREE.ExtrudeGeometry(pedi, { depth: 1.2, bevelEnabled: false }), sm("#e4d8bf")); ped.position.set(0, 22, -0.4); M.add(ped);
      const roof = mesh(new THREE.BoxGeometry(44.5, 4, 16), sm("#fff", { map: slateT })); roof.position.set(0, 24, -8.4); roof.scale.set(1, 1, 1); M.add(roof);
      for (let i = 0; i < 6; i++) { const col = mesh(new THREE.CylinderGeometry(0.75, 0.85, 12, 20), sm("#f7f1e3")); col.position.set(-10 + i * 4, 7.5, 1.6); M.add(col); const cap = mesh(new THREE.BoxGeometry(2.1, 0.6, 2.1), sm("#f7f1e3")); cap.position.set(-10 + i * 4, 13.8, 1.6); M.add(cap); }
      const ent = mesh(new THREE.BoxGeometry(24, 1, 4.4), sm("#f7f1e3")); ent.position.set(0, 14.4, 1.4); M.add(ent);
      for (let i = 0; i < 4; i++) { const st = mesh(new THREE.BoxGeometry(26 - i * 0.8, 0.5, 2.0), sm("#e2d8c4"), false); st.position.set(0, 0.25 + i * 0.5, 5.2 - i * 1.0); M.add(st); }
      const lbl = mesh(new THREE.PlaneGeometry(14, 2.2), sm("#fff", { map: signT("MAIRIE", "#efe6d2", "#2b2b2b") }), false); lbl.position.set(0, 17.4, 0.02); M.add(lbl);
      const clockT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2b2b2b"; g.stroke(); g.fillStyle = "#2b2b2b"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 10, 8, 20); } g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(175, 150); g.stroke(); });
      const clk = mesh(new THREE.CircleGeometry(1.8, 40), sm("#fff", { map: clockT }), false); clk.position.set(0, 24.6, 0.85); M.add(clk);
      const door = rbm(5, 7.5, 0.4, sm("#5a3a22"), 0.1); door.position.set(0, 5.75, 0.2); M.add(door);
      for (const x of [-16, -12, 12, 16]) for (const y of [5, 15]) { const fr = rbm(2.4, 4.4, 0.3, sm("#fff"), 0.04); fr.position.set(x, y, 0.1); M.add(fr); const gl = mesh(new THREE.PlaneGeometry(1.9, 3.9), glassDay, false); gl.position.set(x, y, 0.27); M.add(gl); WINDOWS.push(gl); }
      // balcony above the entrance (mayor + pigeon cage)
      const bal = rbm(10, 0.4, 3, sm("#f7f1e3"), 0.05); bal.position.set(0, 14.9, 3.8); M.add(bal); REF.balY = 15.1;
      const br = mesh(new THREE.BoxGeometry(10, 0.15, 0.15), sm("#1d1d1f", { metalness: 0.6 })); br.position.set(0, 16.3, 5.25); M.add(br);
      for (let k = 0; k < 21; k++) { const b = mesh(new THREE.BoxGeometry(0.08, 1.3, 0.08), sm("#1d1d1f", { metalness: 0.6 }), false); b.position.set(-5 + k * 0.5, 15.7, 5.25); M.add(b); }
      // flags
      for (const s of [-1, 1]) { const pole = mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 8), sm("#ddd", { metalness: 0.8 })); pole.position.set(s * 3, 23, 1.2); pole.rotation.z = s * 0.5; M.add(pole);
        const fl = mesh(new THREE.PlaneGeometry(2.6, 1.7, 8, 2), sm("#fff", { side: THREE.DoubleSide, map: cvTex(96, 64, (g, w, h) => { g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w / 3, h); g.fillStyle = "#fff"; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = "#e02424"; g.fillRect((2 * w) / 3, 0, w / 3, h); }) })); fl.position.set(s * 4.6, 25.2, 1.2); M.add(fl); }
      // receipts board
      const bp = mesh(new THREE.CylinderGeometry(0.2, 0.2, 5, 10), sm("#2b2f36")); bp.position.set(15, 2.5, 7); M.add(bp);
      REF.board = mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: BOARD.rich, toneMapped: false }), false); REF.board.position.set(15, 6.6, 7.12); M.add(REF.board);
      const bb = rbm(7.4, 3.9, 0.25, sm("#2b2f36"), 0.08); bb.position.set(15, 6.6, 6.95); M.add(bb);
      // cage for the pigeons on the balcony
      const cage = new THREE.Group(); cage.position.set(3.2, 15.1, 4); M.add(cage); REF.cage = cage;
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const b = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), sm("#c9a86a", { metalness: 0.8 }), false); b.position.set(Math.cos(a) * 0.9, 1.1, Math.sin(a) * 0.9); cage.add(b); }
      const ctop = mesh(new THREE.ConeGeometry(1.0, 0.7, 20), sm("#c9a86a", { metalness: 0.8 })); ctop.position.y = 2.5; cage.add(ctop);
      const cbase = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.2, 20), sm("#8a6a45")); cbase.position.y = 0.1; cage.add(cbase);
      // secret hatch (night)
      REF.hatch = new THREE.Group(); REF.hatch.position.set(-14, 0.05, 6); M.add(REF.hatch);
      const hb = rbm(3.4, 0.2, 3.4, sm("#4a4f57", { metalness: 0.5, roughness: 0.4 }), 0.05); hb.position.set(0, 0.1, 0); REF.hatch.add(hb);
      const hole = mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ color: "#ffb347", toneMapped: false }), false); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.02; REF.hatch.add(hole);
      REF.hatchLid = new THREE.Group(); REF.hatchLid.position.set(0, 0.2, -1.7); REF.hatch.add(REF.hatchLid); const lid = rbm(3.4, 0.2, 3.4, sm("#5a5f67", { metalness: 0.5 }), 0.05); lid.position.set(0, 0, 1.7); REF.hatchLid.add(lid);
      lamp(S, -14, 2, -90 + 1, "#ffb347", 30, 10, ["night"]);
      for (const x of [-20, 20]) lamp(S, x, 9, -86, "#ffe0a0", 120, 40, ["night"]);
    }
    // CHURCH BELL TOWER (left, behind buildings) — grandma hangs from it
    {
      const T = new THREE.Group(); T.position.set(-30, 0, -56); S.add(T); REF.tower = T;
      const st = sm("#fff", { map: plaster("#e0d4bc") });
      const body = mesh(new THREE.BoxGeometry(8, 34, 8), st); body.position.y = 17; T.add(body);
      const belfry = mesh(new THREE.BoxGeometry(8.6, 1, 8.6), sm("#d4c6aa")); belfry.position.y = 34.5; T.add(belfry);
      for (const s of [-1, 1]) for (const ax of ["x", "z"]) { const arch = mesh(new THREE.PlaneGeometry(3, 5), sm("#2a2430"), false); arch.position.set(ax === "x" ? s * 4.02 : 0, 29, ax === "z" ? s * 4.02 : 0); arch.rotation.y = ax === "x" ? s * Math.PI / 2 : s > 0 ? 0 : Math.PI; T.add(arch); }
      const spire = mesh(new THREE.ConeGeometry(5.6, 14, 4), sm("#fff", { map: slateT })); spire.position.y = 42; spire.rotation.y = Math.PI / 4; T.add(spire);
      const cross = mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), sm("#d4b25a", { metalness: 0.8 })); cross.position.y = 50.2; T.add(cross);
      const cb = mesh(new THREE.BoxGeometry(1.4, 0.3, 0.3), sm("#d4b25a", { metalness: 0.8 })); cb.position.y = 50.6; T.add(cb);
      REF.towerTop = 35;
    }
    // back rows of roofs for depth (simple blocks)
    for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const h = 14 + (i % 3) * 3; const b = mesh(new THREE.BoxGeometry(12, h, 12), sm(["#f4e3c4", "#cfe3f7", "#f7d0d8", "#fff3b0"][i % 4])); b.position.set(side * 26, h / 2, 16 - i * 13); S.add(b); const r = mesh(new THREE.ConeGeometry(9, 5, 4), sm("#c0624a")); r.position.set(side * 26, h + 2.5, 16 - i * 13); r.rotation.y = Math.PI / 4; S.add(r); }
    // hills far away
    for (let i = 0; i < 8; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#7cc25a", { roughness: 0.95 }), false); h.scale.set(1.6, 0.45, 1); h.position.set(-160 + i * 45, -6, -190); S.add(h); }
  }
  // ================= POOL (piscine municipale) =================
  {
    const S = addSet("pool", 200); addSky(S);
    const g = mesh(new THREE.PlaneGeometry(300, 300), sm("#fff", { map: tiles("#f4f6f8", "#e6eef3", 8, "#c4ced6", [60, 60]), roughness: 0.4 }), false); g.rotation.x = -Math.PI / 2; S.add(g);
    const basin = mesh(new THREE.BoxGeometry(28, 0.5, 44), sm("#2aa7d8"), false); basin.position.set(0, -0.2, -10); S.add(basin);
    const waterT = cvTex(256, 256, (gg, w, h) => { gg.fillStyle = "#3cc0ea"; gg.fillRect(0, 0, w, h); gg.strokeStyle = "rgba(255,255,255,0.35)"; gg.lineWidth = 3; for (let i = 0; i < 18; i++) { gg.beginPath(); for (let x = 0; x <= w; x += 8) gg.lineTo(x, i * 15 + Math.sin(x * 0.08 + i) * 4); gg.stroke(); } }, [4, 6]);
    REF.water = mesh(new THREE.PlaneGeometry(28, 44), sm("#fff", { map: waterT, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.92 }), false); REF.water.rotation.x = -Math.PI / 2; REF.water.position.set(0, 0.05, -10); S.add(REF.water);
    for (const [x, z, w, d] of [[-14.6, -10, 1.2, 46.4], [14.6, -10, 1.2, 46.4], [0, 12.6, 30.4, 1.2], [0, -32.6, 30.4, 1.2]]) { const e = mesh(new THREE.BoxGeometry(w, 0.4, d), sm("#ffffff"), false); e.position.set(x, 0.2, z); S.add(e); }
    for (let i = 0; i < 5; i++) { const lane = mesh(new THREE.BoxGeometry(0.25, 0.2, 44), sm(i % 2 ? "#e02424" : "#ffd23f"), false); lane.position.set(-11 + i * 5.5, 0.12, -10); S.add(lane); }
    for (let i = 0; i < 8; i++) { const cab = rbm(3.2, 5, 3, sm(["#e02424", "#ffd23f", "#1f4fd1", "#46c35a"][i % 4]), 0.1); cab.position.set(-14 + i * 4, 2.5, -40); S.add(cab); const dr = mesh(new THREE.PlaneGeometry(2.2, 4), sm("#fff"), false); dr.position.set(-14 + i * 4, 2.3, -38.48); S.add(dr); }
    const sign = mesh(new THREE.PlaneGeometry(16, 2.4), sm("#fff", { map: signT("PISCINE MUNICIPALE", "#1f4fd1", "#ffffff") }), false); sign.position.set(0, 7, -38.4); S.add(sign);
    const chair = new THREE.Group(); chair.position.set(17, 0, -6); S.add(chair); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { const l = mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 8), sm("#fff")); l.position.set(x, 3, z); chair.add(l); } const seat = rbm(2, 0.3, 2, sm("#e02424"), 0.05); seat.position.y = 6; chair.add(seat);
    const um = new THREE.Group(); um.position.set(-19, 0, 2); S.add(um); const up = mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 8), sm("#ddd")); up.position.y = 3; um.add(up); const uc = mesh(new THREE.ConeGeometry(3.5, 1.4, 12), sm("#ff8a1f")); uc.position.y = 6.3; um.add(uc);
    for (let i = 0; i < 6; i++) treeAt(S, -30 + i * 12, -52, 1.3);
    // splash particles
    REF.splash = new THREE.Group(); S.add(REF.splash); for (let i = 0; i < 26; i++) { const d = mesh(new THREE.SphereGeometry(0.25, 8, 6), sm("#dff6ff", { roughness: 0.1, transparent: true, opacity: 0.85 }), false); REF.splash.add(d); }
    for (let i = 0; i < 6; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#7cc25a"), false); h.scale.set(1.6, 0.4, 1); h.position.set(-120 + i * 50, -8, -150); S.add(h); }
  }
  // ================= VAULT (secret room under the town hall, giant piggy bank) =================
  {
    const S = addSet("vault", 700);
    const stoneT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#6b5a4a"; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const c = 110 + ((x * 31 + y * 17) % 30); g.fillStyle = `rgb(${c},${c - 14},${c - 30})`; g.fillRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 26); } }, [6, 6]);
    const wallM = new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.9 });
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#8a7058", "#7a6450", 4, "#5a4a3a", [8, 8]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 64, d: 56, h: 34, floor: floorM, wall: wallM, trim: "#4a3a2c", ceil: "#4a3d33", openings: [{ wall: "S", at: 22, w: 5, h: 9, y0: 0, kind: "door", color: "#3a2a1c", open: -1.0 }] });
    // pig
    const P = new THREE.Group(); P.position.set(0, 0, -6); S.add(P); REF.pig = P;
    const pink = sm("#f4a6b8", { roughness: 0.32, metalness: 0.05 }); const pinkD = sm("#e88aa0", { roughness: 0.35 });
    const body = mesh(new THREE.SphereGeometry(10, 48, 32), pink); body.scale.set(1.45, 1.0, 1.0); body.position.y = 15; P.add(body);
    for (const [x, z] of [[-8, 5], [8, 5], [-8, -5], [8, -5]]) { const l = mesh(new THREE.CylinderGeometry(2.4, 2.6, 8, 28), pink); l.position.set(x, 4, z); P.add(l); const hf = mesh(new THREE.CylinderGeometry(2.65, 2.65, 0.8, 28), pinkD); hf.position.set(x, 0.4, z); P.add(hf); }
    const snout = mesh(new THREE.CylinderGeometry(3.6, 3.9, 3.0, 36), pinkD); snout.rotation.z = Math.PI / 2; snout.position.set(15.6, 15, 0); P.add(snout);
    for (const s of [-1, 1]) { const n = mesh(new THREE.SphereGeometry(0.8, 16, 12), sm("#b8607a")); n.scale.set(0.4, 1.2, 1); n.position.set(17.15, 15, s * 1.4); P.add(n); }
    for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(1.2, 20, 14), sm("#ffffff", { roughness: 0.2 })); e.position.set(12.3, 19.4, s * 4.2); P.add(e); const pu = mesh(new THREE.SphereGeometry(0.62, 16, 12), sm("#111", { roughness: 0.1 })); pu.position.set(13.2, 19.5, s * 4.3); P.add(pu); const ear = mesh(new THREE.ConeGeometry(2.6, 4.2, 4), pinkD); ear.position.set(9, 25, s * 5.2); ear.rotation.set(s * 0.4, 0, -0.5); P.add(ear); }
    const tail = mesh(new THREE.TorusGeometry(1.2, 0.35, 10, 24, Math.PI * 1.6), pinkD); tail.position.set(-14.8, 17, 0); tail.rotation.y = Math.PI / 2; P.add(tail);
    const slot = mesh(new THREE.BoxGeometry(5, 0.4, 0.9), sm("#3a1a22")); slot.position.set(0, 25.05, 0); P.add(slot);
    // plug (bouchon) under the belly
    REF.plug = new THREE.Group(); REF.plug.position.set(0, 6.0, 0); P.add(REF.plug);
    const corkT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#b9874f"; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? "#8a5e32" : "#d8a868"; g.fillRect((i * 37) % w, (i * 53) % h, 3, 3); } }, [2, 1]);
    const cork = mesh(new THREE.CylinderGeometry(2.0, 1.6, 2.4, 32), sm("#fff", { map: corkT, roughness: 0.95 })); REF.plug.add(cork);
    const ringP = mesh(new THREE.TorusGeometry(0.9, 0.18, 10, 24), sm("#d4b25a", { metalness: 0.9, roughness: 0.2 })); ringP.position.y = -1.6; ringP.rotation.y = Math.PI / 2; REF.plug.add(ringP);
    REF.rope = mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8), sm("#c9a86a")); REF.rope.position.y = -3.4; REF.plug.add(REF.rope);
    // pipes from the ceiling into the slot
    for (const x of [-1.5, 1.5]) { const pp = mesh(new THREE.CylinderGeometry(0.8, 0.8, 9, 16), sm("#8a8f96", { metalness: 0.7, roughness: 0.35 })); pp.position.set(x, 29.6, 0); P.add(pp); }
    // sign
    const sg = new THREE.Group(); sg.position.set(-10, 0, 12); sg.rotation.y = 0.35; S.add(sg); REF.sign = sg;
    const sp = mesh(new THREE.CylinderGeometry(0.15, 0.15, 4.8, 8), sm("#5a3a22")); sp.position.y = 2.4; sg.add(sp);
    const sb = mesh(new THREE.BoxGeometry(5, 3, 0.2), [sm("#fff"), sm("#fff"), sm("#fff"), sm("#fff"), sm("#fff", { map: cvTex(512, 300, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c62828"; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#c62828"; g.font = "bold 70px Georgia, serif"; g.textAlign = "center"; g.fillText("NE PAS", w / 2, 115); g.fillText("DÉBOUCHER", w / 2, 195); g.fillStyle = "#555"; g.font = "italic 28px Georgia, serif"; g.fillText("Merci. — Le Maire", w / 2, 255); }) }), sm("#fff")]);
    sb.position.y = 5.4; sg.add(sb);
    // screens on the back wall: town map with footsteps
    const mapT = cvTex(512, 300, (g, w, h) => { g.fillStyle = "#0b1622"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2a8bd6"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 30 + i * 32 + Math.sin(i) * 10); g.lineTo(w, 20 + i * 30); g.stroke(); g.beginPath(); g.moveTo(30 + i * 55, 0); g.lineTo(60 + i * 50, h); g.stroke(); } g.fillStyle = "#ff4040"; for (let i = 0; i < 70; i++) g.fillRect((i * 97) % w, (i * 61) % h, 5, 5); g.fillStyle = "#ffb000"; g.font = "bold 30px monospace"; g.fillText("PAS EN DIRECT", 20, 36); });
    for (const x of [-22, -12, 12, 22]) { const sc = mesh(new THREE.PlaneGeometry(9, 5.4), new THREE.MeshBasicMaterial({ map: mapT, toneMapped: false }), false); sc.position.set(x, 22, -27.6); S.add(sc); const fr = rbm(9.5, 5.9, 0.3, sm("#222"), 0.1); fr.position.set(x, 22, -27.85); S.add(fr); }
    const tot = mesh(new THREE.PlaneGeometry(18, 3.4), new THREE.MeshBasicMaterial({ map: boardTex([["2 456 850 €", 150, 110, "#ff4040"]], "#120808"), toneMapped: false }), false); tot.position.set(0, 30, -27.6); S.add(tot);
    // gold piles
    for (const [x, z, r] of [[-22, -16, 4], [22, -18, 5], [-24, 10, 3.5], [24, 12, 4]]) { const pile = mesh(new THREE.ConeGeometry(r, r * 0.9, 24), sm("#f2c230", { metalness: 0.8, roughness: 0.3, emissive: "#6a4a00", emissiveIntensity: 0.3 })); pile.position.set(x, r * 0.45, z); S.add(pile); }
    // torches
    for (const [x, z] of [[-31.5, -14], [-31.5, 10], [31.5, -14], [31.5, 10]]) { const tb = mesh(new THREE.CylinderGeometry(0.2, 0.15, 2, 8), sm("#3a2a1c")); tb.position.set(x, 12, z); S.add(tb); const fl = mesh(new THREE.ConeGeometry(0.5, 1.4, 10), sm("#ffb347", { emissive: "#ff9a2a", emissiveIntensity: 2.5 }), false); fl.position.set(x, 13.6, z); S.add(fl); lamp(S, x * 0.9, 14, z, "#ffae5a", 220, 50, ["night", "day", "morning"]); }
    lamp(S, 0, 30, 8, "#ffd9a0", 260, 70, ["night", "day", "morning"]);
    lamp(S, 0, 4, 14, "#ffc070", 90, 30, ["night", "day", "morning"]);
  }
  // ================= HOUSE / BATH / BED (kit rooms) =================
  // ================= HOUSE (kitchen + dining + living) =================
  {
    const S = addSet("house", 300);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#c08a52", "#a8743f", [5, 4]), roughness: 0.45 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f3e6d2", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 30, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",      openings: [{ wall: "N", at: -4.66, w: 5.2, h: 4.2, y0: 5.0, kind: "window" }, { wall: "S", at: -6, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" }, { wall: "S", at: 7, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" },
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
    const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.1, REF.tableTop + 0.02, z); S.add(f); }
    for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 150, 34, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: Math.PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    REF.sofa = model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: Math.PI / 2, colors: { carpet: "#4f6fae" } });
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
    room(S, { cx: 0, cz: 5.6, w: 24, d: 10, h: 12, floor: hFloor, wall: hWall, low: hLow, lowH: 3.6, trim: "#ffffff",      openings: [{ wall: "N", at: 0, w: 3.6, h: 8, y0: 0, kind: "gap" }, { wall: "N", at: -8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#f7c6d9" }, { wall: "W", at: 5.6, w: 3.8, h: 8, y0: 0, kind: "door" }, { wall: "S", at: 6, w: 4, h: 4.4, y0: 4, kind: "window", curtains: "#e8d3b0" }] });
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
    for (const [col, a] of [["#ff4f9a", 0.15], ["#3f8fd8", -0.15]]) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), sm(col)); tb.position.set(1.4 + a, vh + 0.75, vz - 0.8); tb.rotation.z = a; VG.add(tb); }    model(VG, "plantSmall2", { h: 1.3, x: -2.6, y: vh, z: vz - 0.6 });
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
    picture(S, 3.6, 6.4, 0.62, 0, 2.2, 1.6, (g, w, h) => { g.fillStyle = "#8e63d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText("HOME", w / 2, h / 2 + 14); }, "#ffffff");
    ceilingLight(S, -6, 5.6, 12);
    const nl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.1), sm("#fff", { emissive: "#9fd8ff", emissiveIntensity: 1.5 })); nl.position.set(-10, 1.2, 10.55); S.add(nl);
    lamp(S, -10, 1.6, 9.8, "#9fd8ff", 20, 10, ["night"]);
  }
  // ================= BEDROOM =================
  {
    const S = addSet("bed", 500);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#d9b892", "#c9a47a", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#d6e9ff", [1, 1], "dots"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",      openings: [{ wall: "N", at: 4.5, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: "#9cc4ff" }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#ffffff" }] });
    REF.bed = model(S, "bedSingle", { w: 5.8, sy: 1.7, x: -4, z: -8 + 4.8, ry: 0, colors: { carpet: "#3f7fe0", carpetWhite: "#ffffff" } });
    REF.mattress = topAt(REF.bed, 496, -3.2);
    { const bt = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#3f7fe0"; g.fillRect(0, 0, w, h); g.fillStyle = "#6fa3f0"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 26); });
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
    picture(S, -8.95, 6.6, 0.5, Math.PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#7ec8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff59d"; g.beginPath(); g.arc(w / 2, 110, 60, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("DREAM", w / 2, h - 50); }, "#ffffff");
    picture(S, -4, 8.4, -7.95, 0, 3, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53935"; g.font = "bold 70px 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText("NOÉ", w / 2, h / 2 + 24); }, "#3f7fe0");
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
  mirrorMat.uniforms.tm.value.copy(bias).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);  mirrorMesh.visible = false;
  renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -(zM + 0.02))];
  renderer.setRenderTarget(mirrorRT); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null);
  renderer.clippingPlanes = []; mirrorMesh.visible = true;
}
// ---------------- extra props (scene level, positioned per shot) ----------------
const PROPS = [];
const prop = (o) => { o.visible = false; scene.add(o); PROPS.push(o); return o; };
const CART = prop(new THREE.Group());
{ const wireT = cvTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#d9dde2"; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); } });
  const wm = new THREE.MeshStandardMaterial({ map: wireT, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.7, roughness: 0.3 });
  const bx = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 4.4), wm); bx.position.y = 2.9; CART.add(bx);
  const rim = mesh(new THREE.BoxGeometry(3.3, 0.15, 4.5), sm("#e02424")); rim.position.y = 4.0; CART.add(rim);
  const hd = mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.3, 10), sm("#e02424")); hd.rotation.z = Math.PI / 2; hd.position.set(0, 4.6, -2.6); CART.add(hd);
  for (const [x, z] of [[-1.3, 1.8], [1.3, 1.8], [-1.3, -1.8], [1.3, -1.8]]) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), sm("#c9ccd1", { metalness: 0.8 })); l.position.set(x, 1.0, z); CART.add(l); const wh = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 16), sm("#222")); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.32, z); CART.add(wh); } }
const OAR = prop(new THREE.Group());
{ const sh = mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 8), sm("#a8743f")); OAR.add(sh); const bl = rbm(0.6, 1.6, 0.12, sm("#c0392b"), 0.05); bl.position.y = -3.4; OAR.add(bl); }
const CATA = prop(new THREE.Group());
{ const wood = sm("#9a6a3a", { roughness: 0.8 });
  for (const s of [-1, 1]) { const b = rbm(0.4, 0.4, 5, wood, 0.05); b.position.set(s * 1.2, 0.4, 0); CATA.add(b); const up = rbm(0.35, 3, 0.35, wood, 0.05); up.position.set(s * 1.2, 1.9, 0.4); up.rotation.x = -0.25; CATA.add(up); }
  const ax = mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.8, 8), sm("#555", { metalness: 0.6 })); ax.rotation.z = Math.PI / 2; ax.position.set(0, 1.4, 0.6); CATA.add(ax);
  const arm = new THREE.Group(); arm.position.set(0, 1.4, 0.6); CATA.add(arm); CATA.userData.arm = arm;
  const ab = rbm(0.35, 0.35, 4.4, wood, 0.05); ab.position.z = -1.6; arm.add(ab); const cup = mesh(new THREE.CylinderGeometry(0.6, 0.4, 0.4, 14), wood); cup.position.set(0, 0.25, -3.6); arm.add(cup);
  for (const [x, z] of [[-1.2, 2.2], [1.2, 2.2], [-1.2, -2.2], [1.2, -2.2]]) { const wh = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 14), wood); wh.rotation.z = Math.PI / 2; wh.position.set(x * 1.12, 0.45, z); CATA.add(wh); } }
const STEPS3 = prop(new THREE.Group());
for (let i = 0; i < 3; i++) { const t = mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: cvTex(128, 128, (g, w, h) => { g.strokeStyle = "#ff3030"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#ffb000"; g.font = "bold 80px sans-serif"; g.textAlign = "center"; g.fillText(String(i + 1), w / 2, 95); }) }), false); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.04, -i * 2.8); STEPS3.add(t); }
const TAG = prop(mesh(new THREE.PlaneGeometry(1.3, 0.75), sm("#fff", { map: cvTex(256, 148, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e02424"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#111"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("PETIT-DÉJ", w / 2, 55); g.fillStyle = "#e02424"; g.font = "bold 50px sans-serif"; g.fillText("50 €", w / 2, 118); }) }), false));
const NPHONE = prop(makePhone(PH.tax));
// ---------------- lighting presets ----------------
const OUTDOOR = { town: 1, pool: 1 };
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  for (const w of WINDOWS) w.material = mode === "night" ? glassNight : glassDay;
  if (REF.counters) for (const c of REF.counters) c.material.map = COUNTER.red;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  if (OUTDOOR[setName]) {
    S.userData.sky.material.map = SKY[mode]; scene.background = null;
    if (mode === "night") { hemi.color.set("#7f96e0"); hemi.groundColor.set("#2a2840"); hemi.intensity = 0.7; key.intensity = 0.8; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 1.1; }
    else if (mode === "morning") { hemi.color.set("#ffe8cf"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.6; key.color.set("#ffcf98"); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.02; }
    else { hemi.color.set("#dff1ff"); hemi.groundColor.set("#b8a888"); hemi.intensity = 1.35; key.intensity = 2.9; key.color.set("#fff3dc"); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; }
    return;
  }
  scene.background = new THREE.Color("#000000");
  if (setName === "vault") { hemi.color.set("#ffc890"); hemi.groundColor.set("#3a2a20"); hemi.intensity = 0.9; key.intensity = 0.6; key.color.set("#ffcf98"); scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 1.1; key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2); return; }
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}
// key light follows the camera target outdoors (shadow frustum is 60 wide)
function keyFollow(set, look, mode) { if (!OUTDOOR[set]) return; const dir = mode === "morning" ? V(-30, 40, 20) : V(25, 50, 30); key.position.copy(look).add(dir); key.target.position.copy(look); }
// ---------------- helpers for shots ----------------
const X = { town: 0, pool: 200, house: 300, bath: 400, bed: 500, vault: 700 };
function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.set(0, ry, 0); ch.root.scale.setScalar(s); ch.scale = s; return ch; }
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
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
// walking that pays: a red "-50 €" pops at each foot strike + a red ring on the floor
function paidWalk(ch, lt, sp, label = "-50 €", y0 = 0, maxN = 9) {
  walk(ch, lt, sp); const per = Math.PI / (7 * sp), out = [];
  for (let i = 0; i < maxN; i++) { const at = (i + 0.5) * per; if (at > lt + 0.01) break; const k = (lt - at) / 0.6; if (k < 1) { const f = ch.legs[i % 2]; const v = new THREE.Vector3(); f.getWorldPosition(v); ring(v.x, y0, v.z + Math.cos(ch.root.rotation.y) * 0.3, k); } }
  for (let i = 0; i < maxN; i++) out.push({ who: ch, text: label, at: (i + 0.5) * per, kind: "red", life: 0.85, size: 46, dx: i % 2 ? 70 : -70 });
  return out;
}
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
const GRUMPY = { eyes: "squint", mouth: "frown", brows: "angry" };
const HAPPY = { eyes: "happy", mouth: "grin" };
// zip-line pose: hanging from a pulley, arms up
function zipPose(ch, set, i, u, s = 1) { const [A, B] = REF.zip[i]; const p = V(...A).lerp(V(...B), u); put(ch, set, p.x, p.y - 5.4 * s, p.z, Math.atan2(B[0] - A[0], B[2] - A[2]), s); ch.arms[0].rotation.set(-3.0, 0, 0.15); ch.arms[1].rotation.set(-3.0, 0, -0.15); ch.legs[0].rotation.x = -0.4; ch.legs[1].rotation.x = 0.2; }
function floatPose(ch, t, k = 1) { ch.extras.balloons.visible = true; ch.arms[1].rotation.set(-2.9, 0, -0.2); ch.legs[0].rotation.x = Math.sin(t * 2 + k) * 0.35; ch.legs[1].rotation.x = -Math.sin(t * 2 + k) * 0.35; ch.arms[0].rotation.z = -0.5 - Math.sin(t * 2.4 + k) * 0.2; }
function fallPose(ch, t) { ch.arms[0].rotation.set(-2.6 + Math.sin(t * 20) * 0.5, 0, -0.4); ch.arms[1].rotation.set(-2.6 - Math.sin(t * 20) * 0.5, 0, 0.4); ch.legs[0].rotation.x = Math.sin(t * 16) * 0.7; ch.legs[1].rotation.x = -Math.sin(t * 16) * 0.7; }
function cheer(ch, t, k = 0) { ch.arms[0].rotation.set(-2.8 + Math.sin(t * 9 + k) * 0.25, 0, 0.3); ch.arms[1].rotation.set(-2.8 - Math.sin(t * 9 + k) * 0.25, 0, -0.3); ch.hips.position.y = 2 + Math.abs(Math.sin(t * 6 + k)) * 0.5; }
// ===== P1 =====
S(0, "town", "day", 46, C("town", [-1.5, 3.4, 26], [0, 6.0, -10], [-0.6, 4.0, 21], [0, 6.5, -10]), (lt) => {
  put(p1, "town", -1.5, 0, 8 + lt * 1.4, 0); const b = paidWalk(p1, lt, 0.75); p1.face({ eyes: "wide", mouth: "o", brows: "sad" });
  zipPose(voisin, "town", 0, 0.25 + lt * 0.12); voisin.face(HAPPY);
  zipPose(p2, "town", 1, 0.6 - lt * 0.1, 0.8); p2.face({ eyes: "open", mouth: "smile" });
  put(p3, "town", 4.5, 0, -6, 0.3); idle(p3, lt); p3.face({ eyes: "open", mouth: "flat" });
  return b;
});
S(c("toucher") - 0.12, "town", "day", 40, C("town", [3.6, 2.6, 10.5], [0.3, 1.3, 2.0], [3.2, 2.4, 9.6], [0.3, 1.2, 2.0]), (lt) => {
  put(p3, "town", 0.3, 0, 4.0 - lt * 1.2, Math.PI); const b = paidWalk(p3, lt, 0.7, "-50 €", 0, 4); p3.face({ eyes: "wide", mouth: "o" });
  return b.map((x) => ({ ...x, size: 64 }));
});
S(c("sol", 2) - 0.1, "town", "day", 48, C("town", [3, 4.0, -40], [0, 14, -96], [2, 4.6, -50], [0, 14.5, -96]), (lt) => {
  REF.board.material.map = BOARD.rich;
  put(p1, "town", -3, 0, -70 + lt * 1.2, 0); walk(p1, lt, 0.7); put(p2, "town", 4, 0, -74 + lt, 0.2, 0.8); walk(p2, lt, 0.8);
  put(maire, "town", 0, 4.6 - 2.0 + 0.0, -92.6 + 3.8 - 3.8, 0); maire.root.position.y = REF.balY; maire.root.position.z = -96 + 4.2; idle(maire, lt); maire.face({ eyes: "happy", mouth: "grin" }); maire.arms[1].rotation.set(-2.2 + Math.sin(lt * 6) * 0.3, 0, -0.4);
});
S(c("chaque") - 0.12, "town", "day", 44, C("town", [2.2, 3.4, -10], [-0.5, 3.2, -22], [1.8, 3.4, -11.5], [-0.5, 3.2, -22]), (lt) => {
  put(p4, "town", -0.5, 0, -24 + lt * 1.6, 0); const b = paidWalk(p4, lt, 0.9); p4.face({ eyes: "wide", mouth: "wobble", brows: "sad" });
  return b;
});
S(c("moins") - 0.1, "town", "day", 38, F(p4, { d: 4.2, d1: 3.7, yaw: 0.35, dy: 0.2 }), (lt) => {
  put(p4, "town", -0.5, 0, -18, 0.2); idle(p4, lt); p4.face({ eyes: "wide", mouth: "o", brows: "up" }); p4.arms[0].rotation.set(-0.5, 0, 0.35); p4.arms[1].rotation.set(-0.5, 0, -0.35);
  return [{ who: p4, text: "SOLDE : -350 €", at: 0.15, kind: "red", size: 50 }];
});
S(c("matin") - 0.05, "bed", "morning", 44, C("bed", [6.5, 6.2, 1.5], [-0.5, 2.6, -4.5], [6.0, 5.8, 0.8], [-0.3, 2.4, -4.5]), (lt, d) => {
  const u = eio(seg(lt, 0.1, d * 0.7));
  put(noe, "bed", lerp(-4, 1.0, u), lerp(REF.mattress + 0.47 * 0.8 - 1.6, 0, u), lerp(-5.6, -4.0, u), Math.PI / 2 * u, 0.8);
  if (u < 0.6) { noe.legs[0].rotation.x = noe.legs[1].rotation.x = -Math.PI / 2 * (1 - u); }
  noe.face({ eyes: u < 0.3 ? "closed" : "open", mouth: "flat" }); noe.arms[0].rotation.z = -0.3;
  if (u > 0.95) { ring(X.bed + 1.0 + 0.4, 0, -4.0 + 0.3, seg(lt, d * 0.8, 0.5)); return [{ who: noe, text: "-50 €", at: d * 0.8, kind: "red", size: 60 }]; }
});
S(c("moins", 2) - 0.12, "bed", "morning", 38, F(noe, { d: 3.9, d1: 3.4, yaw: -0.3, dy: 0.25 }), (lt) => {
  put(noe, "bed", 1.0, 0, -4.0, Math.PI / 2 - 0.6, 0.8); idle(noe, lt); noe.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); noe.neck.rotation.x = 0.35;
  return [{ who: noe, text: "-50 €", at: 0.0, kind: "red", size: 60 }];
});
S(c("salle") - 0.12, "bath", "morning", 50, C("bath", [4.6, 7.6, -2.8], [-1.0, 2.4, -6.5], [4.3, 7.4, -3.2], [-1.2, 2.3, -7.0]), (lt) => {
  put(noe, "bath", lerp(-0.2, -1.2, seg(lt, 0, 1.6)), 0, -2.2 - lt * 3.0, Math.PI, 0.8); const b = paidWalk(noe, lt, 0.8, "-50 €", 0, 4); noe.face({ eyes: "squint", mouth: "frown", brows: "sad" });
  return [...b, { who: noe, text: "-200 €", at: 1.15, kind: "red", size: 58 }];
});
S(c("arrive") - 0.12, "house", "morning", 48, C("house", [3.0, 6.0, 10.6], [-8, 3.0, 4.5], [2.2, 5.8, 9.8], [-6.5, 3.0, 4.5]), (lt) => {
  put(noe, "house", lerp(-12, -6, seg(lt, 0, 1.6)), 0, 4.5, Math.PI / 2 + 0.3, 0.8); const b = paidWalk(noe, lt, 0.8, "-50 €", 0, 5); noe.face({ eyes: "squint", mouth: "wobble", brows: "sad" });
  return b;
});
S(c("depense") - 0.1, "house", "morning", 36, C("house", [6.5, 8.5, 5.5], [0.3, 4.0, 1.0], [6.0, 8.2, 5.0], [0.3, 4.0, 1.0]), (lt) => {
  TAG.visible = true; TAG.position.set(X.house + 1.2, REF.tableTop + 0.7, 1.8); TAG.rotation.set(-0.4, 0.5, 0);
  sitOn(noe, REF.chairLily, Math.PI, 0.8); noe.arms[0].rotation.x = noe.arms[1].rotation.x = -0.95; noe.face({ eyes: "sad", mouth: "frown", brows: "sad" });
  noe.face(lt > c("douze") - c("depense") ? { eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.4 } : { eyes: "sad", mouth: "frown", brows: "sad" });
  return [{ pos: V(X.house + 0.0, REF.tableTop + 2.2, 0.8), text: "-600 €", at: 0.2, kind: "red", size: 62 }, { pos: V(X.house - 0.3, REF.tableTop + 4.6, 3.7), text: "x12 😩", at: c("douze") - c("depense"), size: 56 }];
});
S(c("alors") - 0.12, "town", "day", 50, C("town", [0, 18, 26], [0, 10, -20], [0, 17, 22], [0, 9.5, -20]), (lt) => {
  zipPose(voisin, "town", 0, 0.1 + lt * 0.18); voisin.face(HAPPY);
  zipPose(p1, "town", 1, 0.8 - lt * 0.15); p1.face({ eyes: "open", mouth: "smile" });
  zipPose(p4, "town", 2, 0.3 + lt * 0.15); p4.face(HAPPY);
  zipPose(p3, "town", 3, 0.7 - lt * 0.12); p3.face({ eyes: "open", mouth: "o" });
  zipPose(p2, "town", 4, 0.4 + lt * 0.1, 0.8); p2.face(HAPPY);
});
S(c("voisin") - 0.12, "town", "day", 44, (u) => { const [A, B] = REF.zip[0]; const p = V(...A).lerp(V(...B), 0.25 + u * 0.3); return { pos: p.clone().add(V(-1, -5.5, 9)), look: p.clone().add(V(0, -3.2, 0)) }; }, (lt, d) => {
  zipPose(voisin, "town", 0, 0.25 + eio(clamp(lt / d, 0, 1)) * 0.3); voisin.face({ eyes: "happy", mouth: "laugh" });
  return [{ who: voisin, text: "Wiiiii !", at: 0.3, size: 50 }];
});
S(c("grandmere") - 0.12, "town", "day", 44, C("town", [3.6, 5.2, -21], [0, 3.4, -10], [3.0, 5.0, -20], [0, 3.4, -12]), (lt) => {
  const z = -9 - lt * 2.2;
  CART.visible = true; CART.position.set(0, 0, z); CART.rotation.y = Math.PI;
  put(mamie, "town", 0, 1.9, z + 0.2, Math.PI); mamie.legs[0].rotation.x = mamie.legs[1].rotation.x = -1.4; mamie.face({ eyes: "happy", mouth: "smile" });
  const r = Math.sin(lt * 5); mamie.arms[0].rotation.set(-1.2 + r * 0.6, 0, -0.3); mamie.arms[1].rotation.set(-1.2 + r * 0.6, 0, 0.3);
  OAR.visible = true; OAR.position.set(-2.1, 2.5, z + r * 1.2); OAR.rotation.set(0.6 * r, 0, -0.55);
  return [{ who: mamie, text: "Hop ! Hop !", at: 0.4, size: 46 }];
});
S(c("facteur") - 0.12, "town", "day", 46, C("town", [6.5, 5.0, -3], [-0.8, 2.8, -13], [6.0, 5.2, -4], [-0.8, 3.4, -13]), (lt, d) => {
  CATA.visible = true; CATA.position.set(0, 0, -14); CATA.rotation.y = Math.PI / 2 + 0.6;
  const u = seg(lt, d * 0.45, 0.25); CATA.userData.arm.rotation.x = lerp(0.35, -1.6, eout(u));
  put(facteur, "town", -1.8, 0, -11.6, Math.PI * 0.75); facteur.extras.cap.visible = true; facteur.face({ eyes: "squint", mouth: "smirk" }); facteur.arms[1].rotation.set(-1.4, 0, 0.2);
  PARCEL.visible = true; if (u <= 0) { const v = new THREE.Vector3(0, 0.6, -3.6); CATA.userData.arm.localToWorld(v); PARCEL.position.copy(v); } else { const k = seg(lt, d * 0.45, d * 0.55); PARCEL.position.set(lerp(0, -9, k), 3 + Math.sin(k * Math.PI) * 9 + k * 5, -14 - k * 3); PARCEL.rotation.set(k * 8, k * 5, 0); }
});
S(c("courrier") - 0.1, "town", "day", 42, C("town", [-1.5, 10.5, -10], [-9.5, 9.5, -17], [-2.2, 10.6, -11], [-9.5, 9.0, -17]), (lt) => {
  PARCEL.visible = true; const k = seg(lt, 0, 0.35); PARCEL.position.set(lerp(-5, -9.2, k), lerp(12, 8.2, k), -17); PARCEL.rotation.set(k * 3, 0, 0);
  put(p2, "town", -10.0, 7.1, -17.2, Math.PI / 2, 0.8); idle(p2, lt); p2.arms[0].rotation.set(-1.4, 0, 0.3); p2.arms[1].rotation.set(-1.4, 0, -0.3); p2.face({ eyes: "wide", mouth: "o" });
  return [{ pos: V(-8.6, 9.6, -17), text: "TOC !", at: 0.3, size: 56 }];
});
S(c("marcher") - 0.12, "town", "day", 46, C("town", [4.5, 3.2, -2], [0, 2.6, -12], [4.0, 3.0, -3.5], [0, 2.4, -12]), (lt) => {
  handstand(p3, "town", 0, -12 + lt * 0.8, 0, lt); p3.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  const per = 0.45; const out = []; for (let i = 0; i < 6; i++) { out.push({ who: p3, text: "-50 €", at: 0.2 + i * per, kind: "red", life: 0.8, size: 44, dx: i % 2 ? 60 : -60, low: true }); const k = (lt - 0.2 - i * per) / 0.5; if (k > 0 && k < 1) ring(i % 2 ? 1 : -1, 0, -12 + lt * 0.8, k); }
  return out;
});
S(c("j'ai") - 0.1, "town", "day", 40, C("town", [3.6, 2.6, -4.6], [0, 2.4, -11.2], [3.2, 2.5, -5.4], [0, 2.4, -11.2]), (lt) => {
  handstand(p3, "town", 0, -11.2, 0.4, lt); p3.face({ eyes: "wide", mouth: "wobble", brows: "sad" });
  return [{ pos: V(0.4, 3.6, -11), text: "-100 €", at: 0.35, kind: "red", size: 64 }];
});
S(c("riches") - 0.12, "town", "day", 44, C("town", [-1.5, 4.0, -18], [1.2, 3.4, -30], [-1.0, 4.0, -19.5], [1.2, 3.4, -30]), (lt) => {
  put(riche, "town", 0, 0, -30 + lt * 1.3, 0); riche.extras.hat.visible = true; const b = paidWalk(riche, lt, 0.6); riche.face({ eyes: "happy", mouth: "laugh" });
  put(riche2, "town", 2.6, 0, -30.4 + lt * 1.3, 0); riche2.extras.pearls.visible = true; walk(riche2, lt + 0.2, 0.6); riche2.face({ eyes: "happy", mouth: "smile" });
  return b;
});
S(c("normalement") - 0.05, "town", "day", 36, C("town", [3.2, 1.8, -20.0], [0.4, 1.0, -26], [3.0, 1.8, -19.6], [0.4, 1.0, -25.4]), (lt) => {
  put(riche, "town", 0, 0, -27 + lt * 1.3, 0); riche.extras.hat.visible = true; walk(riche, lt, 0.6); for (let i = 0; i < 4; i++) { const k = (lt - 0.15 - i * 0.37) / 0.5; if (k > 0 && k < 1) ring(i % 2 ? 0.5 : -0.5, 0, -27 + lt * 1.3, k); }
  return [{ pos: V(0.2, 1.6, -26.4 + lt * 1.3), text: "pieds nus 🦶", at: 0.2, size: 44 }];
});
S(c("pour") - 0.12, "town", "day", 38, F(riche, { d: 4.6, d1: 4.0, yaw: 0.4, dy: 0.5, ly: -0.3 }), (lt) => {
  put(riche, "town", 0, 0, -24, 0.2); riche.extras.hat.visible = true; idle(riche, lt, 1.6); talk(riche, lt, { eyes: "happy", mouth: "laugh" }, "laugh"); riche.arms[0].rotation.set(-0.8, 0, -0.3);
  return [{ who: riche, text: "Ça chatouille !", at: 0.2, size: 46 }];
});
S(c("moi") - 0.12, "town", "day", 40, F(noe, { d: 4.4, d1: 3.8, yaw: 0.35, dy: 0.35, ly: -0.3 }), (lt) => {
  put(noe, "town", -9.8, 5.6 + 0.3 - 0.3, -3.2, Math.PI / 2 - 0.3, 0.8); noe.root.position.y = 0.3; idle(noe, lt); noe.face({ eyes: "open", mouth: "smile" }); noe.arms[0].rotation.set(-0.3, 0, -0.2);
  return [{ who: noe, text: "Salut, moi c'est Noé.", at: 0.2, size: 42 }];
});
S(c("restait") - 0.5, "town", "day", 34, (u) => { const ph = new THREE.Vector3(); noe.extras.phone.getWorldPosition(ph); const hc = headC(noe); const a = noe.root.rotation.y; return { pos: hc.clone().add(V(-Math.sin(a) * 1.5 + Math.cos(a) * 0.7, lerp(0.9, 0.7, u), -Math.cos(a) * 1.5 - Math.sin(a) * 0.7)), look: ph }; }, (lt) => {
  put(noe, "town", -7.6, 0.3, -3.2, Math.PI / 2 - 0.3, 0.8); idle(noe, lt, 0.3); phone(noe, "bank150"); noe.neck.rotation.x = 0.35; noe.face({ eyes: "sad", mouth: "flat", look: [0, 0.6] });
});
S(c("cinquante", 4) + 0.25, "town", "day", 46, C("town", [-0.5, 9.5, 10.5], [-2, 0, -0.5], [-0.5, 9.0, 9.5], [-2, 0, -0.8]), (lt) => {
  STEPS3.visible = true; STEPS3.position.set(-2, 0, 2.2); STEPS3.rotation.y = 0;
  put(noe, "town", -2, 0, 4.6, Math.PI, 0.8); idle(noe, lt); noe.neck.rotation.x = 0.5; noe.face({ eyes: "sad", mouth: "wobble" });
  return [{ pos: V(-2, 1.5, -1), text: "3 pas = 150 €", at: 0.3, kind: "red", size: 50 }];
});
S(c("alors", 2) - 0.12, "town", "day", 46, C("town", [3.5, 3.0, 11], [-2, 6.5, 0], [3.0, 3.4, 9.5], [-2, 8.0, 0]), (lt) => {
  put(noe, "town", -2, 0, 0, 0.4, 0.8); floatPose(noe, lt * 0.3); noe.face({ eyes: "sparkle", mouth: "grin" });
  const k = clamp(lt / 1.4, 0, 1); noe.extras.balloons.scale.setScalar(0.4 + 0.6 * eout(k));
  return [{ pos: V(-2, 13.5, 0), text: Math.round(lerp(60, 200, eout(k))) + " ballons", at: 0, size: 54 }];
});
S(c("j'ai", 3) - 0.1, "town", "day", 48, C("town", [3.5, 3.0, 11], [-2, 6.0, 0], [3.5, 9.5, 12], [-1, 16.0, 0]), (lt, d) => {
  const u = eio(seg(lt, 0.1, d)); put(noe, "town", -2 + u * 1.5, u * 12, 0, 0.4, 0.8); floatPose(noe, lt); noe.face({ eyes: "happy", mouth: "laugh" });
  return [{ who: noe, text: "YOUHOU !", at: 0.3, size: 50 }];
});
// ===== P2 =====
S(c("lendemain") + 0.1, "town", "day", 52, C("town", [0, 16, 28], [0, 20, -20], [0, 18, 22], [0, 21, -20]), (lt) => {
  const fl = [[noe, -2, 22, -4], [voisin, 4, 19, -14], [mamie, -4, 24, -24], [p1, 3, 26, -34], [p2, -5, 18, -8], [p3, 6, 23, -40], [p4, 0, 21, -30], [facteur, -6, 25, -46], [riche, 5, 17, -2]];
  fl.forEach(([ch, x, y, z], i) => { put(ch, "town", x, y + Math.sin(lt * 1.2 + i) * 0.4, z, Math.PI * 0.1 * i, ch === noe || ch === p2 ? 0.8 : 1); floatPose(ch, lt, i); ch.face(HAPPY); });
  facteur.extras.cap.visible = true; riche.extras.hat.visible = true;
});
S(c("mairie", 2) - 0.1, "town", "day", 44, C("town", [8, 6.2, -74], [15, 6.4, -89], [9, 6.4, -76], [15, 6.6, -89]), (lt) => {
  REF.board.material.map = BOARD.zero;
  put(maire, "town", 11.2, 0, -87, 0.5); idle(maire, lt); maire.face({ eyes: "wide", mouth: "o", brows: "angry" }); maire.neck.rotation.y = -0.6;
});
S(c("alors", 3) - 0.12, "town", "day", 44, C("town", [-4, 13.5, -74], [1.5, 16.8, -92], [-3, 14.5, -77], [1.5, 17.5, -92]), (lt) => {
  put(maire, "town", -0.5, REF.balY, -92.2, 0.25); maire.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); maire.arms[1].rotation.set(-1.6, 0, -0.6);
  PIGEONS.forEach((p, i) => { if (i > 6) return; const k = clamp(lt * 0.9 - i * 0.08, 0, 2); p.visible = true; p.position.set(3.2 + Math.sin(i * 2.3) * k * 4, REF.balY + 1.4 + k * 4 + i * 0.25, -92 + k * 6 + Math.cos(i * 1.7) * k * 2); p.rotation.y = 0.2 * i; flap(p, lt, i); p.scale.setScalar(1.4); });
  return [{ who: maire, text: "Allez, mes petits !", at: 0.15, size: 44 }];
});
S(c("pigeons") - 0.1, "town", "day", 40, C("town", [3, 21, -42], [1, 22, -62], [3, 21.5, -45], [1, 22.5, -62]), (lt) => {
  PIGEONS.forEach((p, i) => { if (i > 5) return; p.visible = true; p.position.set(-3 + (i % 3) * 3, 20.5 + Math.floor(i / 3) * 2.2 + Math.sin(lt * 4 + i) * 0.3, -62 - (i % 2) * 2 + lt * 3); p.rotation.set(-0.2, 0, 0); flap(p, lt, i); p.scale.setScalar(1.5); });
});
S(c("crever") - 0.12, "town", "day", 40, C("town", [5, 20.5, -7], [-1, 22.5, -20], [4.4, 21, -8.5], [-1, 23, -20]), (lt) => {
  put(p1, "town", -1, 17, -20, 0.4); const popped = lt > 0.45; floatPose(p1, lt); p1.face(popped ? { eyes: "wide", mouth: "o", brows: "up" } : HAPPY);
  p1.extras.balloons.scale.setScalar(popped ? 0.55 : 1);
  const pg = PIGEONS[0]; pg.visible = true; pg.position.set(lerp(4, -0.4, clamp(lt / 0.45, 0, 1)), 26.2, -19.5); pg.rotation.y = -Math.PI / 2; flap(pg, lt); pg.scale.setScalar(1.4);
  return [{ pos: V(-0.6, 26.5, -20), text: "POP !", at: 0.45, size: 64 }];
});
S(c("chute") - 0.12, "town", "day", 48, C("town", [4, 10, -8], [-1, 9, -20], [4, 5, -8], [-1, 2.5, -20]), (lt, d) => {
  const u = eio(seg(lt, 0, d * 0.8)); put(p1, "town", -1, lerp(14, 0, u), -20, 0.4); if (u < 1) fallPose(p1, lt); else { p1.legs[0].rotation.x = p1.legs[1].rotation.x = -Math.PI / 2; p1.hips.position.y = 0.6; }
  p1.extras.balloons.visible = u < 0.3; p1.extras.balloons.scale.setScalar(0.3); p1.face({ eyes: "wide", mouth: "o", brows: "up" });
  if (u >= 1) ring(X.town - 1, 0, -20, seg(lt, d * 0.8, 0.5));
  return [{ who: p1, text: "AAAAH !", at: 0.1, size: 48 }];
});
S(c("donc") - 0.1, "town", "day", 34, C("town", [2.6, 4.4, -14.4], [-0.8, 2.0, -19.4], [2.3, 4.2, -15.0], [-0.8, 2.0, -19.4]), (lt) => {
  put(p1, "town", -1, 0, -20, 0.4); p1.legs[0].rotation.x = p1.legs[1].rotation.x = -Math.PI / 2; p1.hips.position.y = 0.6; p1.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.5 });
  p1.arms[0].rotation.set(-1.2, 0, 0.2); p1.arms[1].rotation.set(-1.2, 0, -0.2);
  BILL.visible = true; BILL.position.set(-0.55, 2.55 + Math.sin(lt * 3) * 0.02, -18.6); BILL.rotation.set(-0.25, 0.4, 0.04);
});
S(c("panique") - 0.12, "town", "day", 50, C("town", [0, 7, 14], [0, 6, -20], [0, 7.5, 10], [0, 6, -20]), (lt) => {
  const out = [];
  [[p2, -3, -6, 0.8], [p3, 3, -12, 1], [p4, -2, -18, 1], [facteur, 4, -24, 1]].forEach(([ch, x, z, s], i) => {
    const u = clamp(lt * 0.9 - i * 0.2, 0, 1); put(ch, "town", x, lerp(16 + i * 2, 0, eio(u)), z, i, s); if (u < 1) fallPose(ch, lt + i); else { ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; ch.hips.position.y = 0.6; }
    ch.face({ eyes: "wide", mouth: "o", brows: "up" }); if (u >= 1) out.push({ who: ch, text: "-50 €", at: lt - 0.01, kind: "red", size: 42 });
  });
  facteur.extras.cap.visible = true;
  out.push({ who: p3, text: "AU SECOURS !", at: 0.2, size: 44 });
  return out;
});
S(c("voisin", 2) - 0.12, "pool", "day", 46, C("pool", [8, 7, 10], [0, 2, -6], [7, 6.5, 8], [0, 2, -6]), (lt, d) => {
  const u = eio(seg(lt, 0, d * 0.5)); put(voisin, "pool", 0, lerp(16, -2.4, u), -6, 0.6); if (u < 1) fallPose(voisin, lt); else { voisin.arms[0].rotation.set(-2.8, 0, 0.5 + Math.sin(lt * 8) * 0.3); voisin.arms[1].rotation.set(-2.8, 0, -0.5 - Math.sin(lt * 8) * 0.3); }
  voisin.face(u < 1 ? { eyes: "wide", mouth: "o" } : { eyes: "squint", mouth: "wobble", brows: "sad" });
  const k = seg(lt, d * 0.5, 0.8); REF.splash.visible = k > 0 && k < 1; REF.splash.children.forEach((s, i) => { const a = i * 2.4; s.position.set(Math.cos(a) * k * (2 + (i % 4)), Math.sin(k * Math.PI) * (3 + (i % 5)), -6 + Math.sin(a) * k * (2 + (i % 3))); });
  return [{ pos: V(X.pool, 4, -6), text: "PLOUF !", at: d * 0.5, size: 60 }];
});
S(c("grandmere", 2) - 0.12, "town", "day", 46, C("town", [-13, 26, -42], [-25.4, 31.5, -54.8], [-14, 27, -44], [-25.4, 31.5, -54.8]), (lt) => {
  put(mamie, "town", -30 + 4.6, REF.towerTop - 5.9 + 0.2, -56 + 1.2, Math.PI / 2 + Math.PI); mamie.root.rotation.y = -Math.PI / 2 + Math.PI; mamie.arms[0].rotation.set(-3.0, 0, 0.2); mamie.arms[1].rotation.set(-3.0, 0, -0.2); mamie.legs[0].rotation.x = Math.sin(lt * 3) * 0.3; mamie.legs[1].rotation.x = -Math.sin(lt * 3) * 0.3; mamie.face({ eyes: "open", mouth: "o" });
});
S(c("vue") - 0.4, "town", "day", 40, F(mamie, { d: 4.8, d1: 4.2, yaw: 0.35, dy: 0.4, ly: -0.6 }), (lt) => {
  put(mamie, "town", -30 + 4.6, REF.towerTop - 5.9 + 0.2, -56 + 1.2, Math.PI / 2); mamie.arms[0].rotation.set(-3.0, 0, 0.2); mamie.arms[1].rotation.set(-3.0, 0, -0.2); mamie.face({ eyes: "happy", mouth: "smile", blush: true });
  return [{ who: mamie, text: "Quelle vue ! ✨", at: 0.1, size: 48 }];
});
S(c("c'est", 2) - 0.12, "town", "day", 40, F(noe, { d: 3.8, d1: 3.2, yaw: -0.5, dy: 0.3, ly: -0.3 }), (lt) => {
  const b = REF.bld[2]; put(noe, "town", -11 + 1.2, b.h + 2.4, b.z - 3, Math.PI / 2 + 0.2, 0.8); noe.legs[0].rotation.x = noe.legs[1].rotation.x = -1.2; noe.hips.position.y = 1.3; noe.neck.rotation.x = 0.4; noe.face({ eyes: "squint", mouth: "flat", brows: "angry", look: [0.4, 0.5] });
  return [{ who: noe, text: "Hmm...", at: 0.3, size: 44 }];
});
S(c("maire", 2) - 0.12, "town", "day", 46, C("town", [-3, 4.4, -26], [1, 3.2, -38], [-2.4, 4.4, -28], [1, 3.2, -38]), (lt) => {
  put(maire, "town", 1, 0, -40 + lt * 1.3, 0); walk(maire, lt, 0.6); maire.face({ eyes: "happy", mouth: "smirk" });
  put(p4, "town", -3.6, 0, -35, 0.6, 1); p4.legs[0].rotation.x = p4.legs[1].rotation.x = -Math.PI / 2; p4.hips.position.y = 0.6; p4.face({ eyes: "wide", mouth: "o" });
});
S(c("compteur") - 0.12, "town", "day", 38, F(maire, { d: 4.4, d1: 3.9, yaw: 0.3, dy: 0.3, ly: -0.3 }), (lt) => {
  put(maire, "town", 1, 0, -36, 0.1); walk(maire, lt, 0.5); maire.face({ eyes: "happy", mouth: "smirk" });
  return [{ who: maire, text: "0 €", at: 0.25, kind: "green", size: 62 }];
});
S(c("soir") - 0.12, "town", "night", 48, (u) => { const hn = headC(noe), hm = headC(maire); return { pos: hn.clone().add(V(-3.2, 2.6, lerp(3.4, 2.6, u))), look: hn.clone().lerp(hm, 0.75) }; }, (lt) => {
  const b = REF.bld[3]; put(noe, "town", -17, b.h + 5.2 - 0.9, -22 - lt * 1.0, Math.PI * 0.85, 0.8); noe.legs[0].rotation.x = noe.legs[1].rotation.x = -0.9; noe.hips.position.y = 1.5; noe.neck.rotation.x = 0.6; noe.face({ eyes: "squint", mouth: "flat", brows: "angry" });
  put(maire, "town", 1, 0, -34 - lt * 1.2, Math.PI); walk(maire, lt, 0.5); maire.face({ eyes: "open", mouth: "smirk" });
});
S(c("par", 3) - 0.1, "town", "night", 50, F(noe, { d: 6.0, d1: 6.5, yaw: -1.3, yaw1: -1.6, dy: 2.5, ly: -0.6 }), (lt, d) => {
  const u = seg(lt, 0, d); const z = lerp(-24, -40, u); const b1 = REF.bld[3], b2 = REF.bld[4]; const k = clamp((u - 0.4) / 0.2, 0, 1); const h = lerp(b1.h, b2.h, k) + 5.2;
  put(noe, "town", -17, h - 0.3 + Math.sin(k * Math.PI) * 3.0, z, Math.PI, 0.8); walk(noe, lt, 1.3); noe.face({ eyes: "squint", mouth: "grin", brows: "angry" });
});
S(c("sous") - 0.12, "town", "night", 44, C("town", [-4, 7.5, -77], [-13, 1.8, -90], [-5, 7.0, -80], [-13, 1.6, -90]), (lt) => {
  REF.hatchLid.rotation.x = -lerp(0, 1.9, eio(seg(lt, 0.1, 1.0)));
  put(maire, "town", -12.2, lerp(0, -1.6, seg(lt, 1.0, 0.8)), -89.6, -Math.PI / 2 - 0.4); idle(maire, lt); maire.face({ eyes: "squint", mouth: "smirk" });
});
S(c("dedans") - 0.12, "vault", "night", 60, C("vault", [27, 10, 25], [0, 13, -6], [24, 11, 22], [0, 14, -6]), (lt) => {
  put(noe, "vault", 15, 0, 14, Math.PI + 0.6, 0.8); idle(noe, lt); noe.face({ eyes: "wide", mouth: "o", brows: "up" });
});
S(c("cochon") - 0.12, "vault", "night", 50, C("vault", [17, 2.6, 20], [3, 14, -6], [16, 2.4, 18.5], [3, 16, -6]), (lt) => {
  put(noe, "vault", 10, 0, 9, Math.PI + 0.5, 0.8); idle(noe, lt); noe.neck.rotation.x = -0.6; noe.face({ eyes: "wide", mouth: "o", brows: "up" });
  return [{ pos: V(X.vault + 0, 29, -6), text: "10 MÈTRES", at: 0.3, size: 54 }];
});
S(c("avalait") - 0.12, "vault", "night", 42, C("vault", [10, 30, 14], [0, 25, -6], [9, 29, 12], [0, 25.5, -6]), (lt) => {
  let n = 0; for (let i = 0; i < 160; i++) { const ph = ((lt * 1.6 + i * 0.137) % 1); const x = (i % 2 ? 1.5 : -1.5) + Math.sin(i * 7.1) * 0.4; coinAt(n++, X.vault + x, 34 - ph * 9, -6 + Math.cos(i * 3.3) * 0.4, i, i * 2.1, 0); } COINS.count = n;
});
S(c("ventre") - 0.12, "vault", "night", 48, C("vault", [7, 2.0, 10], [0, 5.5, -6], [6, 1.8, 8.5], [0, 5.8, -6]), (lt) => {
  put(noe, "vault", -4, 0, 4, Math.PI + 0.6, 0.8); idle(noe, lt); noe.neck.rotation.x = -0.5; noe.face({ eyes: "sparkle", mouth: "o" });
});
S(c("pas", 4) - 0.12, "vault", "night", 54, C("vault", [-26, 24, 22], [4, 6, -6], [-24, 22, 18], [4, 6, -6]), (lt) => {
  put(noe, "vault", lerp(12, 7, seg(lt, 0, 2.2)), 0, lerp(14, 6, seg(lt, 0, 2.2)), Math.PI + 0.6 + Math.PI * 0.0, 0.8); walk(noe, lt, 0.5); noe.root.rotation.y = Math.atan2(-5, -8); noe.face({ eyes: "squint", mouth: "flat" });
  return [{ pos: V(X.vault - 4, 26, -6), text: "personne...", at: 0.4, size: 44 }];
});
S(c("panneau") - 0.12, "vault", "night", 36, C("vault", [-5.0, 6.4, 21.5], [-10, 5.4, 12], [-5.6, 6.2, 20.6], [-10, 5.4, 12]), () => {});
S(c("debouche") - 0.12, "vault", "night", 46, C("vault", [8, 4.0, 9], [0, 4.0, -6], [7, 3.8, 7.5], [0, 4.2, -6]), (lt, d) => {
  const u = eio(seg(lt, 0.2, d * 0.7)); REF.plug.position.y = 6 - u * 4.6; REF.plug.rotation.z = u * 0.6;
  put(noe, "vault", 0.8 + u * 1.8, 0, -4.4 + u * 1.5, -Math.PI / 2 - 0.9, 0.8); noe.arms[0].rotation.set(-2.6, 0, 0.1); noe.arms[1].rotation.set(-2.6, 0, -0.1); noe.hips.rotation.x = -0.25 * u; noe.face({ eyes: "squint", mouth: "grin", brows: "angry" });
  return [{ who: noe, text: "HMMMPF !", at: 0.1, size: 48 }];
});
S(c("pieces") - 0.1, "vault", "night", 50, C("vault", [20, 9, 24], [2, 5, -2], [22, 10, 26], [2, 4, 0]), (lt) => {
  REF.plug.position.y = 1.4; REF.plug.rotation.z = 0.6; REF.plug.position.x = 6;
  let n = 0; for (let i = 0; i < 1400; i++) { const ph = ((lt * 0.9 + (i * 0.6180339) % 1) % 1); const spread = ph * 9; const a = i * 2.39996; const x = Math.cos(a) * spread * 0.9 + ph * 6, z = -6 + Math.sin(a) * spread * 0.6 + ph * 22; const y = Math.max(0.05 + (i % 5) * 0.08, 5 - ph * 30 + Math.sin(ph * 3) * 2); coinAt(n++, X.vault + x, y, z, i * 0.7, i, i * 0.3); } COINS.count = n;
  put(noe, "vault", 10, 0, 10, Math.PI / 2 + 1.6, 0.8); noe.root.rotation.y = -0.5 + Math.PI; cheer(noe, lt); noe.face({ eyes: "wide", mouth: "laugh" });
});
S(c("rues") - 0.5, "town", "night", 48, C("town", [3, 3.2, 14], [0, 0.8, -20], [2.2, 2.4, 10], [0, 0.6, -20]), (lt) => {
  let n = 0; for (let i = 0; i < 2400; i++) { const ph = ((lt * 0.35 + (i * 0.6180339) % 1) % 1); const x = Math.sin(i * 12.9898) * 5.4; const z = -70 + ph * 80; const y = 0.08 + (i % 7) * 0.12 + Math.abs(Math.sin(i * 3.7 + lt * 4)) * 0.3; coinAt(n++, x, y, z, i * 0.7 + lt * 3, i, i * 0.3); } COINS.count = n;
});
S(c("compteurs") - 0.12, "town", "night", 36, C("town", [-3.2, 5.2, 6.2], [-6.9, 4.9, 2.5], [-3.6, 5.0, 5.4], [-6.9, 4.9, 2.5]), (lt) => {
  if (lt > 0.35) for (const c2 of REF.counters) c2.material.map = COUNTER.green;
  let n = 0; for (let i = 0; i < 600; i++) { const ph = ((lt * 0.35 + (i * 0.6180339) % 1) % 1); coinAt(n++, Math.sin(i * 12.9898) * 5.4, 0.08 + (i % 7) * 0.12, -20 + ph * 30, i, i, 0); } COINS.count = n;
});
S(c("gens", 2) - 0.12, "town", "morning", 46, C("town", [8, 6.5, 17], [0, 5, -2], [7.4, 6.0, 15.5], [0, 3.8, -2]), (lt, d) => {
  for (const c2 of REF.counters) c2.material.map = COUNTER.green;
  const u = eio(seg(lt, 0.2, d * 0.6)); const [A, B] = REF.zip[0]; const p = V(...A).lerp(V(...B), 0.5);
  put(voisin, "town", p.x, lerp(p.y - 5.4, 0, u), p.z, 0); if (u < 0.05) zipPose(voisin, "town", 0, 0.5); else if (u < 1) fallPose(voisin, lt); voisin.face(HAPPY);
  return u >= 1 ? [{ who: voisin, text: "0 €", at: lt, kind: "green", size: 56 }] : [];
});
S(c("grandmere", 3) - 0.12, "town", "morning", 44, C("town", [4, 4.5, 2], [0, 3.0, -10], [3.6, 4.4, 0.5], [0, 3.0, -11]), (lt) => {
  for (const c2 of REF.counters) c2.material.map = COUNTER.green;
  CART.visible = true; CART.position.set(3, 0, -14 - lt * 1.0); CART.rotation.y = Math.PI;
  put(mamie, "town", -0.5, 0, -10 + lt * 1.1, 0); walk(mamie, lt, 0.6); mamie.face({ eyes: "happy", mouth: "smile" }); mamie.arms[1].rotation.set(-0.4, 0, -0.6);
  return [{ who: mamie, text: "Bon débarras !", at: 0.3, size: 44 }];
});
S(c("premiere") - 0.12, "town", "morning", 50, C("town", [0, 6, 16], [0, 3, -12], [0, 5.5, 12], [0, 3, -12]), (lt) => {
  for (const c2 of REF.counters) c2.material.map = COUNTER.green;
  [[p1, -3, -4], [p2, 2.5, -2, 0.8], [p3, -1, -12], [p4, 3.5, -16], [facteur, -4, -20], [riche, 1, -26], [mamie, -2, -30]].forEach(([ch, x, z, s = 1], i) => { put(ch, "town", x, 0, z + lt * 1.4, 0, s); walk(ch, lt + i * 0.3, 0.6); ch.face(HAPPY); });
  facteur.extras.cap.visible = true; riche.extras.hat.visible = true;
  return [{ who: p3, text: "GRATUIT !", at: 0.4, kind: "green", size: 50 }];
});
S(c("j'etais") - 0.12, "town", "morning", 46, C("town", [0, 4.5, 6], [0, 5, -6], [0, 4.0, 4.5], [0, 5.6, -6]), (lt) => {
  put(noe, "town", 0, 2.6 + Math.abs(Math.sin(lt * 5)) * 1.2, -6, 0, 0.8); cheer(noe, lt); noe.hips.position.y = 2; noe.face({ eyes: "happy", mouth: "laugh", blush: true });
  [[p1, -2.2, -7.6], [p3, 2.2, -7.6], [p4, -3.4, -5], [voisin, 3.4, -5]].forEach(([ch, x, z], i) => { put(ch, "town", x, 0, z, Math.atan2(-x, -6 - z), 1); cheer(ch, lt, i); ch.face({ eyes: "happy", mouth: "laugh" }); });
  return [{ who: noe, text: "BRAVO NOÉ !", at: 0.25, size: 52 }];
});
S(c("nuit") - 0.4, "town", "morning", 36, F(noe, { d: 3.2, d1: 2.6, yaw: 0.25, dy: 0.2 }), (lt) => {
  put(noe, "town", 0, 0, -6, 0.2, 0.8); idle(noe, lt); noe.face({ eyes: "happy", mouth: "smile", blush: true }); noe.arms[0].rotation.set(0, 0, -0.5); noe.arms[1].rotation.set(0, 0, 0.5);
});
// ===== P3 =====
S(c("lendemain", 2) - 0.12, "bed", "morning", 40, C("bed", [5.0, 7.6, 4.5], [-1.6, 2.8, -5.6], [4.4, 7.2, 3.6], [-1.4, 2.8, -5.6]), (lt) => {
  put(noe, "bed", -4, REF.mattress + 0.47 * 0.8 - 1.6, -5.6, 0, 0.8); noe.legs[0].rotation.x = noe.legs[1].rotation.x = -Math.PI / 2; noe.face({ eyes: lt > 0.5 ? "open" : "closed", mouth: "flat" }); noe.neck.rotation.y = 0.5;
  NPHONE.visible = true; NPHONE.position.set(X.bed + 1.6 + Math.sin(lt * 60) * 0.04, 3.08, -6.6); NPHONE.rotation.set(-Math.PI / 2, 0, Math.sin(lt * 50) * 0.08);
  return [{ pos: V(X.bed + 1.6, 4.0, -6.6), text: "Bzzz bzzz", at: 0.1, size: 44 }];
});
S(c("nouvelle") - 0.12, "bed", "morning", 34, (u) => { const ph = new THREE.Vector3(); noe.extras.phone.getWorldPosition(ph); const hc = headC(noe); const a = noe.root.rotation.y; return { pos: hc.clone().add(V(-Math.sin(a) * 1.5 + Math.cos(a) * 0.7, lerp(0.9, 0.7, u), -Math.cos(a) * 1.5 - Math.sin(a) * 0.7)), look: ph }; }, (lt) => {
  put(noe, "bed", 1.8, 0, -1.0, 0.2, 0.8); idle(noe, lt, 0.3); phone(noe, "tax"); noe.neck.rotation.x = 0.35; noe.face({ eyes: "wide", mouth: "o", look: [0, 0.6] });
});
S(c("cinquante", 5) - 0.12, "bed", "morning", 38, F(noe, { d: 3.0, d1: 2.6, yaw: 0.2, dy: 0.15 }), (lt) => {
  put(noe, "bed", 1.8, 0, -1.0, 0.2, 0.8); idle(noe, lt); const sm1 = lt < 0.7; noe.face(sm1 ? { eyes: "happy", mouth: "grin" } : { eyes: "squint", mouth: "frown", brows: "angry" });
  return [{ who: noe, text: "-50 €", at: 0.35, kind: "red", size: 62 }];
});
S(c("depuis") - 0.12, "town", "day", 48, C("town", [0, 5, 18], [0, 3.5, -14], [0, 5, 14], [0, 3.5, -14]), (lt) => {
  [[p1, -3, -4], [p2, 2.5, -2, 0.8], [p3, -1, -12], [p4, 3.5, -16], [voisin, -4, -20], [riche, 1, -26], [mamie, -2, -30], [facteur, 4, -8]].forEach(([ch, x, z, s = 1], i) => { put(ch, "town", x, 0, z + lt * 1.1, 0, s); walk(ch, lt + i * 0.3, 0.5); ch.face(GRUMPY); });
  facteur.extras.cap.visible = true; riche.extras.hat.visible = true;
});
S(c("fait") - 0.8, "town", "day", 40, C("town", [1.2, 5.0, 4], [0.4, 4.2, -4], [1.0, 4.8, 3], [0.4, 4.2, -4]), (lt) => {
  put(p1, "town", -1.4, 0, -4.6, 0.2); idle(p1, lt); p1.face(GRUMPY); put(p4, "town", 2.0, 0, -5.4, -0.2); idle(p4, lt); p4.face({ eyes: "squint", mouth: "frown", brows: "sad" }); put(p2, "town", 0.4, 0, -3.0, 0, 0.8); idle(p2, lt); p2.face(GRUMPY);
  p1.arms[0].rotation.set(-1.2, 0, 0.9); p1.arms[1].rotation.set(-1.2, 0, -0.9);
});
S(c("sauf") - 0.12, "town", "day", 42, C("town", [0, 12, -72], [0, 17, -92], [0, 13.5, -78], [0, 17, -92]), (lt) => {
  REF.board.material.map = BOARD.rich; put(maire, "town", 0, REF.balY, -92.2, 0); idle(maire, lt); maire.face({ eyes: "open", mouth: "smirk" });
});
S(c("lui", 2) - 0.12, "town", "day", 40, F(maire, { d: 3.0, d1: 5.6, yaw: 0.15, dy: 0.1, dy1: 0.6 }), (lt) => {
  REF.board.material.map = BOARD.rich; put(maire, "town", 0, REF.balY, -92.2, 0); idle(maire, lt, 1.4); maire.face({ eyes: "happy", mouth: "grin" }); maire.arms[1].rotation.set(-2.4 + Math.sin(lt * 5) * 0.3, 0, -0.4);
  return [{ who: maire, text: "😁", at: 0.3, size: 70 }];
});
SH.sort((a, b) => a.t - b.t);
// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»]/g, ""), low = clean.toLowerCase();
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
// sentence ends come from the script (the aligned words carry no punctuation): flush on known sentence starts
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920, tmpV.z]; }
// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const k in SETS) SETS[k].visible = k === sh.set;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; if (ch.extras.balloons) ch.extras.balloons.scale.setScalar(1); }
  for (const p of PROPS) p.visible = false; for (const p of PIGEONS) p.visible = false; for (const r of RINGS) r.visible = false; ringN = 0;
  BILL.visible = false; PARCEL.visible = false; COINS.count = 0;
  if (REF.plug) { REF.plug.position.set(0, 6, 0); REF.plug.rotation.set(0, 0, 0); }
  if (REF.hatchLid) REF.hatchLid.rotation.x = 0;
  if (REF.splash) REF.splash.visible = false;
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  COINS.instanceMatrix.needsUpdate = true;
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  if (sh.set !== "town" && sh.set !== "pool") { const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])]; for (const ch of vis) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]); }
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  keyFollow(sh.set, cm.look, sh.light); key.target.updateMatrixWorld();
  if (sh.set === "bath") renderMirror();
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const k = lt - b.at; if (b.life && k > b.life) continue;
    const el = bubbleEl(n++);
    const anchor = b.pos ? b.pos.clone() : b.low ? (() => { const v = new THREE.Vector3(); b.who.hips.getWorldPosition(v); return v.add(V(0, 0.2, 0)); })() : headC(b.who).add(V(0, 1.05 * b.who.scale, 0));
    const p = project(anchor);
    el.className = "bub" + (b.kind ? " " + b.kind : "");
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const rise = b.life ? -clamp(k, 0, b.life) * 160 : 0;
    const x = clamp(p[0] - w / 2 + (b.dx || 0), 30, 1050 - w), y = clamp(p[1] - h - 30 + rise, 640, 1700);
    const fade = b.life ? clamp((b.life - k) / 0.25, 0, 1) : 1;
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 || p[2] > 1 ? 0 : fade;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await buildSets();
  mirrorMesh = new THREE.Mesh(new THREE.PlaneGeometry(REF.mirrorW, REF.mirrorH), mirrorMat); mirrorMesh.position.set(-1.5, REF.mirrorY, REF.mirrorZ); SETS.bath.add(mirrorMesh);
  if (REF.tvScreenPos) { const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 288, (g, w, h) => { g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("MAIRIE TV", w / 2, 90); g.fillStyle = "#ffd23f"; g.font = "bold 60px sans-serif"; g.fillText("50 € LE PAS", w / 2, 180); g.fillStyle = "#fff"; g.font = "28px sans-serif"; g.fillText("Merci de votre passage !", w / 2, 240); }) })); scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr); }
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
