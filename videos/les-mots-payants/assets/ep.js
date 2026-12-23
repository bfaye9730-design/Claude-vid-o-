// EPISODE "LES MOTS PAYANTS" (FR) — every word costs one euro, "je t'aime" costs a thousand. Same SailorBlox engine (rooms, R6 avatars, limb collision).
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
const KEEP_CASE = new Set(["tom"]);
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
// ---------------- characters ----------------
const SKIN = "#f2c8a0";
const lea = makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#3b2414", shirtColor: "#2f6fe0", sleeves: "long", pants: "#3a3f4a", shoes: "#ffffff", seed: 21,
  shirt: (g, w, h) => { g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 40, 0); g.lineTo(w / 2 - 30, 70); g.moveTo(w / 2 + 40, 0); g.lineTo(w / 2 + 30, 70); g.stroke();
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(w / 2 - 70, h - 110, 140, 70); g.fillStyle = "#ffd23f"; g.beginPath(); const x = w / 2, y = 120; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 14 : 32; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } });
const mamie = makeChar({ skin: "#e9b98d", hair: "bun", hairColor: "#4a2a17", lashes: true, shirtColor: "#3aa39a", sleeves: "long", pants: "#2c3e63", shoes: "#222", seed: 11,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, h - 60, w, 8); g.fillStyle = "#fff"; g.fillRect(w / 2 + 40, 60, 70, 34); g.fillStyle = "#3aa39a"; g.font = "bold 18px sans-serif"; g.fillText("NUIT", w / 2 + 50, 84);
    g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); } });
const maire = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#a8a8b0", shirtColor: "#1e2433", sleeves: "long", pants: "#1e2433", shoes: "#111", seed: 2,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 110); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#7b1fa2"; g.fillRect(w / 2 - 10, 14, 20, 120);
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.75); for (const [i, col] of [[0, "#1f4fd1"], [1, "#ffffff"], [2, "#e02424"]]) { g.fillStyle = col; g.fillRect(-220, -48 + i * 32, 440, 32); } g.restore(); } });
const boulanger = makeChar({ skin: "#f0c49a", hair: "short", hairColor: "#2b1a12", shirtColor: "#ffffff", sleeves: "short", pants: "#3a3f4a", shoes: "#111", seed: 31,
  shirt: (g, w, h) => { g.fillStyle = "#f1ece2"; g.fillRect(40, 60, w - 80, h - 60); g.strokeStyle = "#d9d2c4"; g.lineWidth = 4; g.strokeRect(40, 60, w - 80, h - 60); g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, 10); g.fillStyle = "#e02424"; g.fillRect(0, 10, w, 6); g.fillStyle = "#c08a52"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("PAIN", w / 2, 130); } });
const voisin = makeChar({ skin: "#c98f62", hair: "short", hairColor: "#1b1b1b", shirtColor: "#2fa86a", sleeves: "short", pants: "#3b3b46", shoes: "#8a5a2a", seed: 9,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.2)"; for (let i = 0; i < 7; i++) g.fillRect(0, 20 + i * 34, w, 12); } });
const p1 = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#e53935", pants: "#2c2c35", shoes: "#fff", seed: 6 });
const p2 = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#c8502a", bow: "#2f6fe0", lashes: true, shirtColor: "#3fb6e0", pants: "#f3c623", shoes: "#fff", seed: 3 });
const p3 = makeChar({ skin: "#e3b48a", hair: "spiky", hairColor: "#2b1a12", shirtColor: "#46c35a", pants: "#3a5a9a", shoes: "#333", seed: 8 });
const p4 = makeChar({ skin: "#d9a57c", hair: "long", hairColor: "#3b2414", lashes: true, shirtColor: "#ff6f91", pants: "#34344f", shoes: "#5a3a2a", seed: 13 });
const CH = [lea, mamie, maire, boulanger, voisin, p1, p2, p3, p4];
for (const ch of CH) scene.add(ch.root);
function addExtra(ch, name, obj, parent) { (parent || ch.head).add(obj); ch.extras[name] = obj; obj.visible = false; return obj; }
{ // baker's hat (toque)
  const g = new THREE.Group(); const band = mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.6, 32), sm("#ffffff", { roughness: 0.8 })); band.position.y = 1.45; g.add(band);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const b = mesh(new THREE.SphereGeometry(0.5, 16, 12), sm("#ffffff", { roughness: 0.85 })); b.position.set(Math.cos(a) * 0.42, 2.05, Math.sin(a) * 0.42); g.add(b); }
  const tp = mesh(new THREE.SphereGeometry(0.6, 16, 12), sm("#ffffff", { roughness: 0.85 })); tp.position.y = 2.2; g.add(tp);
  addExtra(boulanger, "toque", g); g.userData.always = true;
}
// phone in the right hand (mamie: a phone as big as her)
const phoneTex = (draw) => cvTex(256, 480, draw);
const PH = {
  call: phoneTex((g, w, h) => { g.fillStyle = "#11331f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 28px sans-serif"; g.fillText("APPEL EN COURS", w / 2, 70); g.font = "bold 40px sans-serif"; g.fillText("SERVICE", w / 2, 190); g.fillText("CLIENT", w / 2, 235); g.fillStyle = "#ffb000"; g.font = "bold 30px sans-serif"; g.fillText("attente : 47 min", w / 2, 300); g.fillStyle = "#e02424"; g.beginPath(); g.arc(w / 2, 400, 40, 0, 7); g.fill(); }),
};
function makePhone(tex) {
  const g = new THREE.Group();
  const body = rbm(0.62, 1.15, 0.1, sm("#1d1d22", { roughness: 0.3 }), 0.06); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.05), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.052; g.add(scr);
  g.userData.scr = scr; return g;
}
{ const ph = makePhone(PH.call); ph.position.set(0, -2.15, 0.25); mamie.arms[1].add(ph); mamie.extras.phone = ph; ph.visible = false; }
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
// red/green floor ring under a step
const ringMat = new THREE.MeshBasicMaterial({ color: "#ff2a2a", transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false });
const RINGS = Array.from({ length: 6 }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 32), ringMat); r.rotation.x = -Math.PI / 2; r.visible = false; scene.add(r); return r; });
let ringN = 0;
function ring(x, y, z, k = 1) { const r = RINGS[ringN++ % RINGS.length]; r.visible = true; r.position.set(x, y + 0.03, z); r.scale.setScalar(0.6 + 0.6 * k); r.material.opacity = 0.85 * (1 - k * 0.5); }
function boardTex(lines, bg = "#111", glow = "#ffb000") { return cvTex(512, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = "#444"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.textAlign = "center"; for (const [t, y, s, c] of lines) { g.fillStyle = c || glow; g.font = `bold ${s}px monospace`; g.fillText(t, w / 2, y); } }); }
// ---------------- props ----------------
const PROPS = [];
const prop = (o) => { o.visible = false; scene.add(o); PROPS.push(o); return o; };
const crustT = cvTex(256, 64, (g, w, h) => { g.fillStyle = "#c98a3f"; g.fillRect(0, 0, w, h); g.fillStyle = "#a8682a"; for (let i = 0; i < 400; i++) g.fillRect((i * 37) % w, (i * 53) % h, 2, 2); g.fillStyle = "#f0c27a"; for (let i = 0; i < 5; i++) { g.save(); g.translate(30 + i * 48, h / 2); g.rotate(-0.5); g.fillRect(-16, -5, 32, 10); g.restore(); } });
function makeBaguette() { const m = mesh(new THREE.CapsuleGeometry(0.2, 2.2, 8, 16), sm("#fff", { map: crustT, roughness: 0.75 })); return m; }
const BAGUETTE = prop(makeBaguette());
// shoe box (open), with a lid aside
const boxM = sm("#e85d3a", { roughness: 0.7 }), boxIn = sm("#f2e6d4", { roughness: 0.9 });
function makeShoeBox(w = 2.4, d = 1.5, h = 0.9) {
  const g = new THREE.Group(); const t = 0.05;
  const bot = mesh(new THREE.BoxGeometry(w, t, d), boxIn); bot.position.y = t / 2; g.add(bot);
  for (const [x, z, ww, dd] of [[0, d / 2, w, t], [0, -d / 2, w, t], [w / 2, 0, t, d], [-w / 2, 0, t, d]]) { const s = mesh(new THREE.BoxGeometry(ww, h, dd), [boxM, boxM, boxM, boxM, boxM, boxM]); s.position.set(x, h / 2, z); g.add(s); }
  const logo = mesh(new THREE.PlaneGeometry(w * 0.6, h * 0.5), sm("#fff", { map: cvTex(256, 96, (gg, ww, hh) => { gg.fillStyle = "#e85d3a"; gg.fillRect(0, 0, ww, hh); gg.fillStyle = "#fff"; gg.font = "bold 44px sans-serif"; gg.textAlign = "center"; gg.fillText("CHAUSSURES", ww / 2, 64); }) }), false); logo.position.set(0, h / 2, d / 2 + 0.03); g.add(logo);
  g.userData.w = w; g.userData.d = d; g.userData.h = h; return g;
}
const SHOEBOX = prop(makeShoeBox());
const LBOX = prop(makeShoeBox(2.0, 1.3, 0.8)); // box of letters (bedroom)
{ const pm = sm("#fbf8ef", { roughness: 0.9 }); for (let i = 0; i < 16; i++) { const p = mesh(new THREE.BoxGeometry(1.5, 0.02, 0.95), pm, false); p.position.set(((i * 37) % 5) * 0.05 - 0.1, 0.12 + i * 0.04, ((i * 53) % 5) * 0.04 - 0.08); p.rotation.y = ((i * 29) % 7) * 0.05 - 0.15; LBOX.add(p); } }
// letters (close-up inserts)
const letterTex = (lines) => cvTex(512, 700, (g, w, h) => { g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(80,120,200,0.25)"; g.lineWidth = 2; for (let y = 120; y < h - 30; y += 52) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); } g.fillStyle = "#1d2a5a"; g.textAlign = "left"; let y = 105; for (const [t, s, c] of lines) { g.fillStyle = c || "#1d2a5a"; g.font = `italic bold ${s}px Georgia, serif`; g.fillText(t, 44, y); y += s + 22; } });
const LETTERS = [
  letterTex([["Monsieur le Maire,", 40], ["", 8], ["le bus ne passe pas", 38], ["chez Léa.", 38], ["", 10], ["JE PROTESTE !", 46, "#c62828"], ["", 30], ["        Jeannette", 36]]),
  letterTex([["Madame la Directrice,", 38], ["", 8], ["Léa n'a pas de place", 38], ["à la cantine.", 38], ["", 10], ["C'EST UN SCANDALE !", 40, "#c62828"], ["", 30], ["        Jeannette", 36]]),
  letterTex([["Docteur,", 40], ["", 8], ["Léa a besoin", 38], ["de lunettes.", 38], ["Tout de suite !", 38], ["", 10], ["J'EXIGE !", 46, "#c62828"], ["", 30], ["        Jeannette", 36]]),
];
const LETTER = prop(mesh(new THREE.BoxGeometry(1.6, 2.2, 0.01), [sm("#fbf8ef"), sm("#fbf8ef"), sm("#fbf8ef"), sm("#fbf8ef"), sm("#fff", { map: LETTERS[0], roughness: 0.9 }), sm("#fbf8ef")], false));
// a letter as big as mamie (posting it)
const ENV = prop(rbm(1.6, 1.1, 0.06, sm("#fff", { map: cvTex(256, 176, (g, w, h) => { g.fillStyle = "#fbf3e0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d8c8a8"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h / 2); g.lineTo(w, 0); g.stroke(); g.fillStyle = "#e02424"; g.fillRect(w - 52, 12, 38, 46); g.fillStyle = "#1d2a5a"; g.font = "italic bold 22px Georgia, serif"; g.fillText("M. le Maire", 30, 130); }) }), 0.02));
// yellow French mailbox
const MAILBOX = prop(new THREE.Group());
{ const y = sm("#f3c623", { roughness: 0.4 }); const b = rbm(1.6, 1.9, 1.1, y, 0.15); b.position.y = 3.0; MAILBOX.add(b); const top = mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 20, 1, false, 0, Math.PI), y); top.rotation.z = Math.PI / 2; top.position.y = 3.95; MAILBOX.add(top);
  const pole = mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.1, 10), sm("#2b2f36")); pole.position.y = 1.05; MAILBOX.add(pole);
  const slot = mesh(new THREE.BoxGeometry(1.0, 0.12, 0.05), sm("#2b2f36")); slot.position.set(0, 3.55, 0.56); MAILBOX.add(slot);
  const lbl = mesh(new THREE.PlaneGeometry(1.3, 0.5), sm("#fff", { map: signT("LA POSTE", "#f3c623", "#1f3f9a") }), false); lbl.position.set(0, 2.9, 0.56); MAILBOX.add(lbl); }
// city bus
const BUS = prop(new THREE.Group());
{ const body = rbm(4.6, 4.6, 17, sm("#f4f4f2", { roughness: 0.35 }), 0.35); body.position.y = 3.0; BUS.add(body);
  const stripe = mesh(new THREE.BoxGeometry(4.66, 0.6, 16.4), sm("#2b7de0")); stripe.position.y = 1.6; BUS.add(stripe);
  const gl = sm("#2a3a4a", { roughness: 0.1, metalness: 0.4 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const w = mesh(new THREE.PlaneGeometry(2.6, 1.8), gl, false); w.position.set(s * 2.32, 3.9, -6 + i * 3); w.rotation.y = s * Math.PI / 2; BUS.add(w); }
  const ws = mesh(new THREE.PlaneGeometry(3.9, 2.2), gl, false); ws.position.set(0, 3.8, 8.52); BUS.add(ws);
  const dst = mesh(new THREE.PlaneGeometry(3.2, 0.6), new THREE.MeshBasicMaterial({ map: boardTex([["LIGNE 12  ·  CENTRE", 150, 60, "#ffb000"]]), toneMapped: false }), false); dst.position.set(0, 5.05, 8.53); BUS.add(dst);
  for (const [x, z] of [[-2.2, 5.5], [2.2, 5.5], [-2.2, -5.5], [2.2, -5.5]]) { const wh = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.6, 20), sm("#222")); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.85, z); BUS.add(wh); }
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.3, 16), sm("#fff", { emissive: "#fff6d0", emissiveIntensity: 1.5 }), false); hl.position.set(s * 1.6, 1.5, 8.52); BUS.add(hl); } }

async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "rugRounded", "lampRoundFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",
    "desk", "chairDesk", "trashcan", "toilet", "bathtub", "bedSingle", "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "laptop", "kitchenBlender"]);
  // ================= TOWN (main street along -z, mairie at the end) =================
  {
    const S = addSet("town", 0); addSky(S);
    const ground = mesh(new THREE.PlaneGeometry(400, 400), sm("#fff", { map: paveT([90, 90]), roughness: 0.85 }), false); ground.rotation.x = -Math.PI / 2; S.add(ground);
    const cols = [["#f4e3c4", "BOULANGERIE", "#7a3b1f", "#c0392b", "#2f6b8a"], ["#f7d0d8", "PHARMACIE", "#1f7a4a", "#2fa86a", "#7a4d9e"], ["#cfe3f7", "CAFÉ DU PONT", "#1f3f7a", "#2b5fb0", "#3f5f9e"], ["#f4ead8", "ÉCOLE", "#1f4fd1", "#e02424", "#1f4fd1"],
      ["#fff3c4", "LA POSTE", "#1f3f9a", "#f3c623", "#1f3f9a"], ["#f9dcc0", "BANQUE", "#2b2f36", "#3a4a6a", "#2f6b8a"], ["#e6dcf4", "LIBRAIRIE", "#3a2a6a", "#6a4ab0", "#6b3f8a"]];
    REF.bld = [];
    for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
      const c = cols[(i + (side > 0 ? 3 : 0)) % cols.length], w = 11 + ((i * 5 + (side > 0 ? 2 : 0)) % 3) * 1.5, h = 16 + ((i * 7 + (side > 0 ? 1 : 0)) % 3) * 2.5;
      const z = 14 - i * 13.2;
      const b = building(S, { x: side * 11, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w: 13, h, col: c[0], label: c[1], shop: c[2], awn: c[3], shut: c[4] });
      REF.bld.push({ side, i, z, h });
    }
    // sidewalk curbs
    for (const side of [-1, 1]) { const curb = mesh(new THREE.BoxGeometry(0.5, 0.35, 120), sm("#cfc8b8"), false); curb.position.set(side * 6.2, 0.17, -30); S.add(curb); const sw = mesh(new THREE.BoxGeometry(4.6, 0.3, 120), sm("#fff", { map: paveT([3, 60]) }), false); sw.position.set(side * 8.7, 0.15, -30); S.add(sw); }
    for (let k = 0; k < 6; k++) cable(S, [-11, 9 + (k % 2), -60 + k * 12], [11, 9.5 - (k % 2), -66 + k * 12], 0.035);
    // trees, lamps
    for (let i = 0; i < 5; i++) { treeAt(S, -8.2, 6 - i * 15, 0.9); treeAt(S, 8.2, -1 - i * 15, 0.9); lampPost(S, -7.5, -2 - i * 15); const lp = lampPost(S, 7.5, 5 - i * 15); lp.rotation.y = Math.PI; lamp(S, -6.3, 7.2, -2 - i * 15, "#ffd28a", 60, 26, ["night"]); lamp(S, 6.3, 7.2, 5 - i * 15, "#ffd28a", 60, 26, ["night"]); }

    // BUS STOP + bench (left sidewalk) — the bench appears only at the end
    { const B = new THREE.Group(); B.position.set(-8.4, 0, -13); B.rotation.y = Math.PI / 2; S.add(B); REF.busStop = B;
      const pole = mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 10), sm("#2b2f36", { metalness: 0.5 })); pole.position.set(3.4, 3, 0.6); B.add(pole);
      const pan = mesh(new THREE.BoxGeometry(1.8, 1.2, 0.1), [sm("#2b7de0"), sm("#2b7de0"), sm("#2b7de0"), sm("#2b7de0"), sm("#fff", { map: cvTex(192, 128, (g, w, h) => { g.fillStyle = "#2b7de0"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.fillText("BUS", w / 2, 80); g.font = "bold 24px sans-serif"; g.fillText("ligne 12", w / 2, 116); }) }), sm("#2b7de0")]); pan.position.set(3.4, 5.6, 0.6); B.add(pan);
      const roof = rbm(6.4, 0.2, 2.6, sm("#e8eef2", { transparent: true, opacity: 0.7, roughness: 0.1 }), 0.05); roof.position.set(0, 5.2, -0.4); B.add(roof);
      for (const x of [-3, 3]) { const p = mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.2, 8), sm("#c9ccd1", { metalness: 0.8 })); p.position.set(x, 2.6, -1.4); B.add(p); }
      const back = mesh(new THREE.PlaneGeometry(6, 4.2), sm("#cfe8f6", { transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide }), false); back.position.set(0, 2.9, -1.5); B.add(back);
      const bench = new THREE.Group(); B.add(bench); REF.bench = bench; const wood = sm("#b8743a", { roughness: 0.6 });
      for (let i = 0; i < 3; i++) { const sl = rbm(4.4, 0.16, 0.42, wood, 0.05); sl.position.set(0, 1.55, -0.55 + i * 0.46); bench.add(sl); }
      for (let i = 0; i < 2; i++) { const bk = rbm(4.4, 0.16, 0.42, wood, 0.05); bk.position.set(0, 2.2 + i * 0.5, -0.95); bk.rotation.x = Math.PI / 2 - 0.15; bench.add(bk); }
      for (const x of [-1.9, 1.9]) { const lg = rbm(0.16, 1.55, 1.4, sm("#2b2f36", { metalness: 0.6 }), 0.04); lg.position.set(x, 0.78, -0.1); bench.add(lg); }
      const pl = mesh(new THREE.PlaneGeometry(2.6, 0.34), sm("#fff", { map: cvTex(384, 50, (g, w, h) => { g.fillStyle = "#d4b25a"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a2a10"; g.font = "bold 26px Georgia, serif"; g.textAlign = "center"; g.fillText("BANC DE JEANNETTE", w / 2, 35); }) }), false); pl.position.set(0, 1.3, 0.46); bench.add(pl);
      REF.benchSeatY = 1.63; }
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
  // ================= OFFICE (bureau du maire) =================
  {
    const S = addSet("office", 900);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#9a6a3a", "#85582e", [5, 4]), roughness: 0.4 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#e9e1f0", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#5a3a22", [1, 1]), roughness: 0.6 });
    room(S, { cx: 0, cz: 0, w: 24, d: 20, h: 13, floor: floorM, wall: wallM, low: lowM, lowH: 3.6, trim: "#f4ede0",
      openings: [{ wall: "N", at: -6.5, w: 4.4, h: 6, y0: 3.6, kind: "window", curtains: "#b01f2e" }, { wall: "N", at: 6.5, w: 4.4, h: 6, y0: 3.6, kind: "window", curtains: "#b01f2e" }, { wall: "S", at: 6, w: 4, h: 8.4, y0: 0, kind: "door", color: "#5a3a22", open: -1.2 }] });
    REF.desk = model(S, "desk", { w: 7.6, x: 0, z: -4.2, solid: true, colors: {} });
    REF.deskTop = topAt(REF.desk, 900, -4.2);
    REF.officeChair = model(S, "chairDesk", { h: 5.2, x: 0, z: -7.4, ry: 0 });
    model(S, "bookcaseClosedWide", { h: 8, x: -9.5, z: -10 + 1.1 });
    model(S, "pottedPlant", { h: 5.5, x: 10.5, z: -8.5 });
    model(S, "rugRectangle", { w: 12, x: 0, z: -1, colors: { carpet: "#b01f2e", carpetDarker: "#8a1823" } });
    // flags behind the desk + emblem
    for (const [x, cols] of [[-2.6, ["#1f4fd1", "#ffffff", "#e02424"]], [2.6, ["#1f3f9a", "#1f3f9a", "#1f3f9a"]]]) { const pole = mesh(new THREE.CylinderGeometry(0.07, 0.07, 8, 8), sm("#d4b25a", { metalness: 0.8 })); pole.position.set(x, 4, -9.2); S.add(pole);
      const fl = mesh(new THREE.BoxGeometry(1.6, 2.6, 0.05), sm("#fff", { map: cvTex(48, 96, (g, w, h) => { for (let i = 0; i < 3; i++) { g.fillStyle = cols[i]; g.fillRect(0, (i * h) / 3, w, h / 3 + 1); } if (x > 0) { g.fillStyle = "#f3c623"; for (let i = 0; i < 12; i++) { const a = (i / 12) * 7; g.fillRect(w / 2 + Math.cos(a) * 14 - 2, h / 2 + Math.sin(a) * 14 - 2, 4, 4); } } }) })); fl.position.set(x + 0.85, 6.6, -9.2); fl.rotation.z = Math.PI / 2 * 0; fl.scale.set(1, 1, 1); S.add(fl); }
    picture(S, 0, 8.2, -9.95, 0, 3.4, 2.4, (g, w, h) => { g.fillStyle = "#f4ede0"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f3f9a"; g.font = "bold 26px Georgia, serif"; g.textAlign = "center"; g.fillText("LIBERTÉ", w / 2, 60); g.fillText("ÉGALITÉ", w / 2, 110); g.fillText("FRATERNITÉ", w / 2, 160); g.fillStyle = "#e02424"; g.fillRect(40, 180, w - 80, 8); }, "#d4b25a");
    // name plate + papers on the desk
    const np = mesh(new THREE.BoxGeometry(2.2, 0.5, 0.3), [sm("#3a2a10"), sm("#3a2a10"), sm("#3a2a10"), sm("#3a2a10"), sm("#fff", { map: signT("LE MAIRE", "#d4b25a", "#2b1a08") }), sm("#3a2a10")]); np.position.set(0, REF.deskTop + 0.25, -3.0); S.add(np);
    for (let i = 0; i < 4; i++) { const p = mesh(new THREE.BoxGeometry(1.3, 0.03, 1.7), sm("#fbf8ef"), false); p.position.set(-2.2 + i * 0.05, REF.deskTop + 0.02 + i * 0.03, -4.2); p.rotation.y = i * 0.12; S.add(p); }
    REF.stamp = rbm(0.4, 0.6, 0.4, sm("#b01f2e"), 0.08); REF.stamp.position.set(2.4, REF.deskTop + 0.3, -4.0); S.add(REF.stamp);
    ceilingLight(S, 0, -2, 13); lamp(S, 0, 10, 0, "#fff1d6", 110, 40, ["day", "morning", "night"]);
  }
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
    REF.chairSide = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 5.6, z: 0, ry: -Math.PI / 2 });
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
    model(S, "bear", { h: 1.9, x: 2.6, z: 6.4, ry: -0.5 });
    model(S, "laptop", { w: 1.6, x: 7.6, y: 3.0, z: 2.4, ry: -Math.PI / 2 });
    picture(S, -8.95, 6.6, 0.5, Math.PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#7ec8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff59d"; g.beginPath(); g.arc(w / 2, 110, 60, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("DREAM", w / 2, h - 50); }, "#ffffff");
    picture(S, -4, 8.4, -7.95, 0, 3, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53935"; g.font = "bold 70px 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText("LÉA", w / 2, h / 2 + 24); }, "#ff3d6e");

    // WARDROBE (placard) on the west wall, front facing +x; the left door opens and shows height marks inside
    { const Wd = new THREE.Group(); Wd.position.set(-7.75, 0, 5.0); Wd.rotation.y = Math.PI / 2; S.add(Wd); REF.ward = Wd;
      const wood = sm("#f4efe6", { roughness: 0.6 }), inner = sm("#e8dcc8", { roughness: 0.8 });
      const body = new THREE.Group(); Wd.add(body);
      for (const [x, y, z, w, h, d, m] of [[0, 4.4, -1.1, 4.8, 8.8, 0.15, inner], [-2.35, 4.4, 0, 0.12, 8.8, 2.3, wood], [2.35, 4.4, 0, 0.12, 8.8, 2.3, wood], [0, 8.8, 0, 4.85, 0.15, 2.3, wood], [0, 0.2, 0, 4.8, 0.4, 2.3, wood], [0, 4.6, -0.1, 4.6, 0.1, 2.0, inner], [0, 2.4, -0.1, 4.6, 0.1, 2.0, inner]]) { const p = mesh(new THREE.BoxGeometry(w, h, d), m); p.position.set(x, y, z); body.add(p); }
      // right door (closed)
      const dr = rbm(2.3, 8.3, 0.12, wood, 0.04); dr.position.set(1.17, 4.5, 1.12); Wd.add(dr);
      const hk = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8), sm("#c9a86a", { metalness: 0.8 })); hk.position.set(0.3, 4.5, 1.25); Wd.add(hk);
      // left door, hinged at x=-2.35 — inner face carries the marks
      const marks = cvTex(256, 900, (g, w, h) => { g.fillStyle = "#f6f0e4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2b2b"; g.fillStyle = "#1d2a5a"; g.textAlign = "left";
        const labels = ["Léa — le bus", "Léa — la cantine", "Léa — lunettes", "Léa", "Léa — l'école", "Léa", "Léa — dentiste", "Léa", "Léa — la piscine", "Léa", "Léa", "Léa — le médecin", "Léa", "Léa", "Léa"];
        for (let i = 0; i < labels.length; i++) { const y = 70 + i * 52; g.lineWidth = 6; g.beginPath(); g.moveTo(18, y); g.lineTo(80, y); g.stroke(); g.font = "italic bold 25px Georgia, serif"; g.fillText(labels[i], 92, y + 9); }
        g.fillStyle = "#c62828"; g.font = "bold 28px sans-serif"; g.fillText("-1 cm", 150, 30); });
      const dl = new THREE.Group(); dl.position.set(-2.35, 4.5, 1.18); Wd.add(dl); REF.wardDoor = dl;
      const doorM = [wood, wood, wood, wood, wood, sm("#fff", { map: marks, roughness: 0.8 })];
      const dlm = rbm(2.3, 8.3, 0.12, wood, 0.04); dlm.position.set(1.15, 0, 0); dl.add(dlm);
      const mk = mesh(new THREE.PlaneGeometry(2.0, 7.2), sm("#fff", { map: marks, roughness: 0.8 }), false); mk.position.set(1.15, 0.2, -0.07); mk.rotation.y = Math.PI; dl.add(mk);
      dl.rotation.y = -2.0;
      // clothes on the rail
      for (let i = 0; i < 5; i++) { const c = rbm(0.25, 2.6, 1.6, sm(["#ff6f91", "#3fb6e0", "#ffd23f", "#46c35a", "#b48ae0"][i]), 0.08); c.position.set(-1.6 + i * 0.7, 6.9, -0.2); body.add(c); }
      REF.wardShelfY = 2.45; }
    ceilingLight(S, 0, 0, 12);
  }
}
// ---------------- lighting presets ----------------
const OUTDOOR = { town: 1 };
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  for (const w of WINDOWS) w.material = mode === "night" ? glassNight : glassDay;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  if (OUTDOOR[setName]) {
    S.userData.sky.material.map = SKY[mode]; scene.background = null;
    if (mode === "night") { hemi.color.set("#7f96e0"); hemi.groundColor.set("#2a2840"); hemi.intensity = 0.7; key.intensity = 0.8; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 1.1; }
    else if (mode === "morning") { hemi.color.set("#ffe8cf"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.6; key.color.set("#ffcf98"); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.02; }
    else { hemi.color.set("#dff1ff"); hemi.groundColor.set("#b8a888"); hemi.intensity = 1.35; key.intensity = 2.9; key.color.set("#fff3dc"); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; }
    return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}
// key light follows the camera target outdoors (shadow frustum is 60 wide)
function keyFollow(set, look, mode) { if (!OUTDOOR[set]) return; const dir = mode === "morning" ? V(-30, 40, 20) : V(25, 50, 30); key.position.copy(look).add(dir); key.target.position.copy(look); }
// ---------------- helpers for shots ----------------
const X = { town: 0, house: 300, bed: 500, office: 900 };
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
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
const GRUMPY = { eyes: "squint", mouth: "frown", brows: "angry" };
const HAPPY = { eyes: "happy", mouth: "grin" };
function cheer(ch, t, k = 0) { ch.arms[0].rotation.set(-2.8 + Math.sin(t * 9 + k) * 0.25, 0, 0.3); ch.arms[1].rotation.set(-2.8 - Math.sin(t * 9 + k) * 0.25, 0, -0.3); ch.hips.position.y = 2 + Math.abs(Math.sin(t * 6 + k)) * 0.5; }// ---------------- extra helpers ----------------
const LZ = (f) => (u) => f()(u);
const tom = lea, maman = mamie, TS = 0.72; // Tom is 10
function point(ch, side = 1) { ch.arms[side > 0 ? 1 : 0].rotation.set(-1.55, 0, side > 0 ? -0.15 : 0.15); }
function laugh(ch, t, k = 0) { ch.face({ eyes: "happy", mouth: "laugh" }); ch.hips.position.y = 2 + Math.abs(Math.sin(t * 10 + k)) * 0.08; ch.neck.rotation.x = -0.15 + Math.sin(t * 10 + k) * 0.05; }
const MPHONE = prop(makePhone(PH.call));
// coins
const coinGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.07, 24), coinMat = new THREE.MeshStandardMaterial({ color: "#f5c242", metalness: 0.85, roughness: 0.28 });
const COIN = prop(mesh(coinGeo, coinMat));
const PILE = prop(new THREE.Group());
{ let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 1.1, h = Math.max(0, 0.75 - rr * 0.65); const m = mesh(coinGeo, coinMat); m.position.set(Math.cos(a) * rr, r() * h + 0.04, Math.sin(a) * rr); m.rotation.set((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7); PILE.add(m); } }
const CAKE = prop(new THREE.Group());
{ const b = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.55, 32), sm("#fbe3ec", { roughness: 0.6 })); b.position.y = 0.28; CAKE.add(b);
  const ic = mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.12, 32), sm("#ff6f91", { roughness: 0.5 })); ic.position.y = 0.58; CAKE.add(ic);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const cd = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 8), sm("#7ec8ff")); cd.position.set(Math.cos(a) * 0.45, 0.8, Math.sin(a) * 0.45); CAKE.add(cd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffcf4a", toneMapped: false })); fl.scale.y = 1.6; fl.position.set(Math.cos(a) * 0.45, 1.03, Math.sin(a) * 0.45); CAKE.add(fl); } }
const CANDY = prop(new THREE.Group());
{ const c1 = mesh(new THREE.SphereGeometry(0.22, 16, 12), sm("#ff4f9a", { roughness: 0.3 })); CANDY.add(c1); const st = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), sm("#fff")); st.position.y = -0.4; CANDY.add(st); }
{ // mop for maman (night shift)
  const g = new THREE.Group(); const st = mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 10), sm("#c9a26b")); st.position.y = -1.6; g.add(st);
  const hd = mesh(new THREE.BoxGeometry(1.2, 0.25, 0.4), sm("#3d7bd9")); hd.position.y = -3.9; g.add(hd);
  g.position.set(0, -2.0, 0.2); mamie.arms[1].add(g); mamie.extras.mop = g; g.visible = false;
}
// the rich man (gold suit) is an extra cast member
const riche = makeChar({ skin: "#f0c8a8", hair: "slick", hairColor: "#c9a64a", glasses: true, shirtColor: "#d4a017", sleeves: "long", pants: "#1e1e24", shoes: "#111", seed: 41,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 100); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#111"; g.fillRect(w / 2 - 8, 10, 16, 110); g.strokeStyle = "#fff3"; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 22, 0); g.lineTo(i * 22, h); g.stroke(); } } });
CH.push(riche); scene.add(riche.root);
// "-1 €" coins popping out of a speaker's mouth
const pay = (who, at, n = 1, gap = 0.35, dx = 0) => Array.from({ length: n }, (_, i) => ({ who, text: "-1 €", at: at + i * gap, kind: "gold", life: 0.9, size: 40, dx: dx + (i % 2 ? 70 : -40) }));
const HAPPYT = { eyes: "happy", mouth: "smile", tears: 0.7 };
const ZIP = { eyes: "open", mouth: "flat" };
// ===== P1 — hook =====
S(0, "town", "morning", 40, F(tom, { d: 3.2, d1: 2.7, yaw: 0.35, dy: 0.25 }), (lt) => {
  put(tom, "town", 1.0, 0, 6.0, -0.3, TS); idle(tom, lt); talk(tom, lt < 1.0 ? lt : 0, { eyes: "open", mouth: "smile" });
  return [{ who: tom, text: "Salut !", at: 0.3, size: 46 }, ...pay(tom, c("coute") - 0.05)];
});
S(c("et", 1) - 0.05, "town", "morning", 42, C("town", [4.2, 3.6, 11.6], [0.2, 3.0, 5.4], [3.6, 3.4, 10.6], [0.2, 3.0, 5.4]), (lt) => {
  put(tom, "town", 1.0, 0, 6.0, -0.6, TS); idle(tom, lt); tom.face({ eyes: "sad", mouth: "flat" }); tom.neck.rotation.x = -0.2;
  put(maman, "town", -0.8, 0, 4.6, 0.9); idle(maman, lt); maman.face({ eyes: "open", mouth: "smile" });
  return [{ who: tom, text: "« Je t'aime »", at: 0.2, size: 46 }, { who: tom, text: "= 1000 €", at: c("mille", 1) - c("et", 1) + 0.05, kind: "gold", size: 62, dx: 0, low: true }];
});
// ===== silence everywhere =====
S(c("alors", 1) - 0.1, "town", "day", 44, C("town", [1.8, 5.6, 24.0], [-0.2, 3.0, 4], [1.4, 5.4, 22.8], [-0.2, 3.0, 4]), (lt) => {
  const W_ = [[p1, -2.4, 11.0, Math.PI], [p2, 1.8, 7.5, Math.PI], [voisin, -0.4, 2.0, 0], [p3, 2.6, 0.0, 0]];
  W_.forEach(([ch, x, z, ry], i) => { put(ch, "town", x, 0, z + (ry === 0 ? lt * 1.6 : -lt * 1.6), ry); walk(ch, lt + i); ch.face(ZIP); });
  return [{ who: voisin, text: "🤐", at: 0.3, size: 56 }];
});
S(c("boulangerie") - 0.35, "town", "day", 44, C("town", [2.6, 4.8, 21.5], [-7.4, 3.2, 14.2], [2.0, 4.6, 20.6], [-7.4, 3.2, 14.2]), (lt) => {
  put(boulanger, "town", -9.0, 0, 15.6, Math.PI / 2 + 0.3); idle(boulanger, lt); boulanger.face({ eyes: "open", mouth: "flat" }); boulanger.arms[1].rotation.set(-1.2, 0, -0.2);
  BAGUETTE.visible = true; BAGUETTE.position.set(-7.8, 3.3, 14.4); BAGUETTE.rotation.set(0, 0.3, 0.1);
  put(p4, "town", -6.4, 0, 13.0, -Math.PI / 2 - 0.3); idle(p4, lt); p4.face(ZIP); point(p4, 1);
  return [{ who: p4, text: "👉🥖", at: 0.3, size: 52 }];
});
S(c("table", 1) - 0.25, "house", "day", 44, C("house", [3.0, 10.0, 12.5], [0, 3.4, -1.8], [2.7, 9.8, 11.8], [0, 3.4, -1.8]), (lt) => {
  sitOn(voisin, REF.chairMom, 0); idle(voisin, lt, 0.3); voisin.face(ZIP); voisin.arms[1].rotation.set(-1.2, 0, 0);
  sitOn(p2, REF.chairLily, Math.PI, 0.8); idle(p2, lt, 0.3); p2.face(ZIP); p2.arms[0].rotation.set(-1.2, 0, 0);
  REF.plateA.visible = REF.plateB.visible = true;
  return [{ pos: V(X.house, REF.tableTop + 3.2, 0), text: "…", at: 0.4, size: 52 }];
});
S(c("riches") - 0.2, "town", "day", 42, C("town", [0.8, 4.4, 16.5], [-0.2, 3.4, 4], [0.4, 4.2, 15.2], [-0.2, 3.4, 4]), (lt) => {
  put(riche, "town", -1.2, 0, 4, 0.25); idle(riche, lt); talk(riche, lt, { eyes: "happy", mouth: "grin" }, "open"); riche.arms[1].rotation.set(-0.9 + Math.sin(lt * 7) * 0.4, 0, -0.3);
  put(voisin, "town", 2.4, 0, 3.0, -0.9); idle(voisin, lt); voisin.face({ eyes: "wide", mouth: "o" });
  return [{ who: riche, text: "Bla bla bla !", at: 0.15, size: 44, dx: -170 }, ...pay(riche, 0.5, 7, 0.32, 170)];
});
// ===== Tom =====
S(c("tom", 1) - 0.1, "town", "morning", 40, F(tom, { d: 3.4, d1: 3.0, yaw: -0.3, dy: 0.25 }), (lt) => {
  put(tom, "town", 1.0, 0, 6.0, 0.2, TS); idle(tom, lt); tom.face({ eyes: "open", mouth: "smile" });
  return [{ who: tom, text: "Tom, 10 ans", at: 0.4, kind: "green", size: 44 }];
});
S(c("et", 2) - 0.1, "office", "night", 44, C("office", [8.0, 6.2, 4.4], [0, 3.2, -2.0], [7.4, 6.0, 4.0], [0, 3.2, -2.0]), (lt) => {
  put(maman, "office", 0.4 + Math.sin(lt * 1.6) * 0.3, 0, -1.0, 0.6); idle(maman, lt, 0.6); maman.face({ eyes: "sad", mouth: "flat", brows: "sad" }); maman.neck.rotation.x = 0.25;
  maman.extras.mop.visible = true; maman.arms[1].rotation.set(-0.55 + Math.sin(lt * 4) * 0.25, 0, -0.1); maman.arms[0].rotation.set(-0.7 + Math.sin(lt * 4) * 0.2, 0, 0.3);
  return [{ who: maman, text: "2 h du matin…", at: 0.4, size: 40 }];
});
S(c("dire") - 0.2, "town", "day", 44, C("town", [-1.6, 4.4, 7.8], [7.2, 3.0, 12.4], [-1.0, 4.2, 8.2], [7.2, 3.0, 12.4]), (lt) => {
  put(p4, "town", 8.6, 0, 13.4, -Math.PI / 2 - 0.4); idle(p4, lt); p4.face({ eyes: "happy", mouth: "smile" });
  put(tom, "town", 6.0, 0, 11.0, Math.PI / 2 - 0.5, TS); idle(tom, lt); talk(tom, lt < 1.0 ? lt : 0, { eyes: "happy", mouth: "grin" });
  return [{ who: tom, text: "Bonjour maîtresse !", at: 0.25, size: 42 }, ...pay(tom, 0.6, 2, 0.3, 230)];
});
// ===== saving =====
S(c("chaque", 2) - 0.1, "bed", "night", 42, C("bed", [1.6, 3.6, 6.2], [-3.8, 1.3, 4.0], [1.2, 3.4, 5.8], [-3.8, 1.2, 4.0]), (lt) => {
  put(tom, "bed", -4.7, -1.15 * TS / 0.8, 4.0, Math.PI / 2, TS); tom.legs[0].rotation.x = tom.legs[1].rotation.x = -Math.PI / 2; tom.face({ eyes: "open", mouth: "flat" }); tom.neck.rotation.x = 0.35;
  SHOEBOX.visible = true; SHOEBOX.position.set(-2.8, 0.02, 4.0); SHOEBOX.rotation.y = Math.PI / 2;
  const k = seg(lt, 0.4, 0.5); tom.arms[1].rotation.set(-1.1, 0, -0.1);
  COIN.visible = k < 1; COIN.position.set(X.bed - 3.0, lerp(1.9, 0.5, k * k), 4.0); COIN.rotation.set(lt * 4, 0, 0.3);
  return [{ pos: V(X.bed - 2.8, 1.6, 4.0), text: "+1 €", at: 0.9, kind: "gold", life: 0.9, size: 40 }];
});
S(c("pas", 1) - 0.1, "town", "day", 40, C("town", [3.4, 3.2, 12.6], [5.6, 2.6, 9.6], [3.2, 3.1, 12.2], [5.6, 2.6, 9.6]), (lt) => {
  put(tom, "town", 5.0, 0, 9.4, 0.9, TS); idle(tom, lt); tom.face({ eyes: "sad", mouth: "flat" }); tom.neck.rotation.y = Math.sin(lt * 9) * 0.35;
  put(p1, "town", 7.0, 0, 10.2, -Math.PI / 2 - 0.3, TS); idle(p1, lt); p1.face({ eyes: "happy", mouth: "grin" }); p1.arms[1].rotation.set(-1.5, 0, -0.1);
  CANDY.visible = true; CANDY.position.set(X.town + 6.15, 2.7, 9.75);
  return [{ who: tom, text: "Non merci…", at: 0.5, size: 38 }];
});
S(c("ses") - 0.1, "town", "day", 44, C("town", [-1.2, 4.0, 7.4], [7.0, 2.4, 12.6], [-0.8, 3.8, 7.8], [7.0, 2.4, 12.6]), (lt) => {
  put(p1, "town", 8.6, 0, 12.4, -Math.PI / 2 - 0.2, TS); laugh(p1, lt); point(p1, 1);
  put(p3, "town", 8.8, 0, 14.8, -Math.PI / 2 + 0.3, TS); laugh(p3, lt, 2.1); point(p3, 1);
  put(tom, "town", 6.0, 0, 10.0, 0.7, TS); idle(tom, lt); tom.face({ eyes: "sad", mouth: "frown" }); tom.neck.rotation.x = 0.25;
  const t0 = c("ses") - 0.1;
  return [{ who: p1, text: "Le muet ! 😂", at: c("muet") - t0 - 0.1, size: 40, dx: -120 }, ...pay(p1, c("muet") - t0 + 0.3, 2, 0.3, -120),
    { who: p3, text: "Le radin ! 😂", at: c("radin") - t0 - 0.1, size: 40 }, ...pay(p3, c("radin") - t0 + 0.3, 2, 0.3)];
});
S(c("tom", 3) - 0.1, "town", "day", 38, F(tom, { d: 2.8, d1: 2.4, yaw: 0.2, dy: 0.2 }), (lt) => {
  put(tom, "town", 6.0, 0, 10.0, 0.7, TS); idle(tom, lt, 0.3); tom.face({ eyes: "squint", mouth: "frown", brows: "angry" }); tom.arms[0].rotation.set(0, 0, 0.2); tom.arms[1].rotation.set(0, 0, -0.2);
});
S(c("il", 2) - 0.1, "bed", "night", 40, C("bed", [-0.6, 3.0, 5.6], [-3.2, 0.9, 4.0], [-0.9, 2.8, 5.2], [-3.2, 0.9, 4.0]), (lt) => {
  put(tom, "bed", -4.7, -1.15 * TS / 0.8, 4.0, Math.PI / 2, TS); tom.legs[0].rotation.x = tom.legs[1].rotation.x = -Math.PI / 2; tom.face({ eyes: "squint", mouth: "flat" }); tom.neck.rotation.x = 0.4;
  SHOEBOX.visible = true; SHOEBOX.position.set(-2.8, 0.02, 4.0); SHOEBOX.rotation.y = Math.PI / 2;
  PILE.visible = true; PILE.position.set(X.bed - 2.8, 0.55, 4.0); PILE.scale.setScalar(0.45);
  tom.arms[1].rotation.set(-1.0 + Math.sin(lt * 6) * 0.15, 0, -0.1);
  const n = 400 + Math.floor(lt * 120);
  return [{ pos: V(X.bed - 2.8, 2.2, 4.0), text: n + " €", at: 0.2, kind: "gold", size: 44 }];
});
// ===== P3 — birthday (maman on her chair, Tom on the side chair) =====
const PX = 1.6, PZ = -0.6; // coin pile on the table
const setTable = (lt) => {
  sitOn(maman, REF.chairMom, 0); idle(maman, lt, 0.4);
  CAKE.visible = true; CAKE.position.set(X.house - 1.6, REF.tableTop, 0.4);
};
const pile = () => { PILE.visible = true; PILE.position.set(X.house + PX, REF.tableTop, PZ); PILE.scale.setScalar(0.8); };
const tomSit = () => { sitOn(tom, REF.chairSide, -Math.PI / 2, 0.8); };
S(c("jour") - 0.1, "house", "night", 46, C("house", [10.4, 8.0, 6.4], [2.8, 3.8, -2.6], [9.8, 7.8, 5.8], [2.8, 3.8, -2.6]), (lt) => {
  setTable(lt); maman.face({ eyes: "sad", mouth: "smile", brows: "sad" }); maman.neck.rotation.y = 0.5;
  const k = clamp(lt / 1.6, 0, 1); put(tom, "house", lerp(9.0, 6.8, k), 0, lerp(-5.0, -1.8, k), -0.6, 0.8); if (k < 1) walk(tom, lt * 0.8); tom.face({ eyes: "open", mouth: "smile" });
  tom.arms[0].rotation.set(-1.4, 0, 0.3); tom.arms[1].rotation.set(-1.4, 0, -0.3);
  const hp = V(0, 0, 0); tom.root.updateMatrixWorld(true); tom.arms[1].localToWorld(hp.set(0.9, -2.0, 0));
  SHOEBOX.visible = true; SHOEBOX.position.copy(hp); SHOEBOX.rotation.y = tom.root.rotation.y;
});
S(c("vide") - 0.25, "house", "night", 42, LZ(() => C("house", [PX + 1.8, REF.tableTop + 3.6, 4.2], [PX + 0.6, REF.tableTop + 0.6, PZ], [PX + 1.5, REF.tableTop + 3.4, 3.8], [PX + 0.6, REF.tableTop + 0.6, PZ])), (lt) => {
  setTable(lt); tomSit(); tom.face({ eyes: "open", mouth: "smile" }); tom.arms[0].rotation.set(-1.5, 0, 0.2); tom.arms[1].rotation.set(-1.5, 0, -0.2);
  const k = eout(seg(lt, 0.2, 0.9));
  SHOEBOX.visible = true; SHOEBOX.position.set(X.house + PX + 1.6, REF.tableTop + 1.3, PZ); SHOEBOX.rotation.set(0, Math.PI / 2, 2.2 * k);
  PILE.visible = k > 0.05; PILE.position.set(X.house + PX, REF.tableTop, PZ); PILE.scale.set(0.8, 0.8 * k, 0.8);
});
S(c("neuf", 1) - 0.1, "house", "night", 38, LZ(() => C("house", [PX + 2.0, REF.tableTop + 2.4, PZ + 2.6], [PX, REF.tableTop + 0.3, PZ], [PX + 1.7, REF.tableTop + 2.2, PZ + 2.2], [PX, REF.tableTop + 0.3, PZ])), (lt) => {
  setTable(lt); pile();
  return [{ pos: V(X.house + PX, REF.tableTop + 1.5, PZ), text: "999 €", at: 0.2, kind: "gold", size: 72 }];
});
S(c("il", 3) - 0.1, "house", "night", 38, F(tom, { d: 2.7, d1: 2.4, yaw: -0.25, dy: 0.35 }), (lt) => {
  setTable(lt); pile(); tomSit(); tom.face({ eyes: "sad", mouth: "wobble", tears: 0.4 }); tom.neck.rotation.x = 0.2;
  return [{ who: tom, text: "Il manque 1 €…", at: 0.4, kind: "red", size: 44 }];
});
S(c("sa", 4) - 0.1, "house", "night", 40, F(maman, { d: 2.8, d1: 2.5, yaw: 0.45, dy: 0.25 }), (lt) => {
  setTable(lt); pile(); maman.face({ eyes: "sad", mouth: "flat", brows: "sad" }); maman.neck.rotation.y = 0.5;
  tomSit(); tom.face({ eyes: "sad", mouth: "wobble", tears: 0.4 });
});
S(c("alors", 2) - 0.1, "house", "night", 42, LZ(() => C("house", [PX + 3.0, REF.tableTop + 3.8, 3.6], [0.6, REF.tableTop + 0.8, -1.8], [PX + 2.6, REF.tableTop + 3.6, 3.2], [0.6, REF.tableTop + 0.8, -1.8])), (lt) => {
  setTable(lt); pile(); tomSit(); tom.face({ eyes: "wide", mouth: "o" }); maman.face({ eyes: "happy", mouth: "smile", brows: "sad" });
  const t0 = c("alors", 2) - 0.1, a = c("sort") - t0, b = c("pose") - t0;
  const ka = eio(seg(lt, a, 0.6)), kb = eio(seg(lt, b - 0.4, 0.6));
  maman.arms[1].rotation.set(lerp(0, -1.1, ka) + lerp(0, -0.3, kb), 0, lerp(0, -0.5, kb));
  const hp = V(0, 0, 0); maman.root.updateMatrixWorld(true); maman.arms[1].localToWorld(hp.set(0, -2.0, 0.2));
  COIN.visible = lt > a; COIN.position.copy(kb > 0 ? hp.clone().lerp(V(X.house + PX, REF.tableTop + 0.85, PZ), kb) : hp); COIN.rotation.set(Math.PI / 2 * (1 - kb), 0, 0);
  return [{ pos: V(X.house + PX, REF.tableTop + 1.7, PZ), text: "1000 €", at: b + 0.25, kind: "green", size: 72 }];
});
S(c("tom", 5) - 0.1, "house", "night", 36, F(tom, { d: 2.5, d1: 2.0, yaw: -0.2, dy: 0.3 }), (lt) => {
  setTable(lt); pile(); tomSit(); idle(tom, lt, 0.3);
  tom.face(lt > 0.5 ? { eyes: "open", mouth: "o" } : { eyes: "wide", mouth: "flat" });
});
S(c("je", 2) - 0.1, "house", "night", 36, F(tom, { d: 2.3, d1: 2.1, yaw: -0.15, dy: 0.3 }), (lt) => {
  setTable(lt); pile(); tomSit(); talk(tom, lt < 0.9 ? lt : 0, { eyes: "happy", mouth: "smile", tears: 0.6 });
  return [{ who: tom, text: "Je t'aime, maman.", at: 0.1, size: 52 }];
});
S(c("maman", 4) + 0.35, "house", "night", 40, F(maman, { d: 2.6, d1: 2.3, yaw: 0.4, dy: 0.25 }), (lt) => {
  setTable(lt); pile(); maman.face({ eyes: "happy", mouth: "wobble", tears: 1 }); maman.arms[0].rotation.set(-2.2, 0, 0.6); maman.neck.rotation.y = 0.5;
  tomSit(); tom.face(HAPPYT);
});
S(c("ville") - 0.3, "town", "night", 46, C("town", [0.8, 6.4, 27], [0, 5.0, 0], [0.6, 6.2, 25], [0, 5.6, 0]), (lt) => {
  const P_ = [[p1, -2.4, 9], [p2, 2.2, 7], [p3, -1.0, 4], [voisin, 1.4, 2], [boulanger, -2.8, 0], [riche, 2.6, -2]];
  P_.forEach(([ch, x, z], i) => { put(ch, "town", x, 0, z, Math.PI + (i % 2 ? 0.3 : -0.3)); idle(ch, lt + i, 0.2); ch.face({ eyes: "open", mouth: "smile" }); ch.neck.rotation.x = -0.2; });
});
S(c("silence", 2) - 0.2, "house", "night", 44, C("house", [5.8, 6.8, 1.8], [1.0, 4.2, -4.0], [5.4, 6.6, 1.4], [1.0, 4.2, -4.0]), (lt) => {
  setTable(lt); pile(); maman.face({ eyes: "closed", mouth: "smile", tears: 0.8 }); maman.neck.rotation.y = 0.4;
  put(tom, "house", 1.9, 0, -4.4, -Math.PI / 2 + 0.2, 0.8); tom.face({ eyes: "closed", mouth: "smile" }); tom.arms[0].rotation.set(-1.5, 0, 0.6); tom.arms[1].rotation.set(-1.5, 0, -0.6);
  maman.arms[0].rotation.set(-1.3, 0, 0.7);
});
// ===== CTA =====
S(c("et", 5) - 0.1, "house", "night", 38, F(tom, { d: 2.6, d1: 2.3, yaw: -0.1, dy: 0.3 }), (lt) => {
  setTable(lt); pile(); tomSit(); tom.face({ eyes: "happy", mouth: "smile" });
  return [{ who: tom, text: "Et toi ? 💬", at: 0.15, size: 50 }];
});
S(c("ecris") - 0.1, "house", "night", 40, F(tom, { d: 2.9, d1: 2.6, yaw: -0.25, dy: 0.3 }), (lt) => {
  setTable(lt); pile(); tomSit(); tom.face({ eyes: "happy", mouth: "grin" }); point(tom, 1);
  return [{ who: tom, text: "Commentaire = GRATUIT 😉", at: 0.2, kind: "green", size: 44 }];
});
S(c("abonne") - 0.1, "house", "night", 44, C("house", [10.4, 8.0, 6.4], [2.8, 4.0, -2.6], [9.8, 7.8, 5.8], [2.8, 4.0, -2.6]), (lt) => {
  setTable(lt); maman.face({ eyes: "happy", mouth: "grin" }); maman.arms[1].rotation.set(-2.6, 0, -0.3 + Math.sin(lt * 9) * 0.35);
  pile(); tomSit(); tom.face({ eyes: "happy", mouth: "grin" }); tom.arms[1].rotation.set(-2.6, 0, -0.3 + Math.sin(lt * 9 + 1) * 0.35);
  return [{ who: tom, text: "ABONNE-TOI 🔔", at: 0.1, kind: "red", size: 58 }];
});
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
  for (const ch of CH) { ch.reset(); ch.root.visible = false; ch.root.rotation.set(0, 0, 0); }
  for (const p of PROPS) p.visible = false; for (const p of PIGEONS) p.visible = false; for (const r of RINGS) r.visible = false; ringN = 0;
  REF.wardDoor.rotation.y = -2.0; REF.bench.visible = false; REF.stamp.position.y = REF.deskTop + 0.3; MPHONE.scale.setScalar(1);
  for (const p of PIGEONS) p.scale.setScalar(1);
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  if (sh.set !== "town") { const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])]; for (const ch of vis) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]); }
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  keyFollow(sh.set, cm.look, sh.light); key.target.updateMatrixWorld();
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
  if (REF.tvScreenPos) { const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 288, (g, w, h) => { g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("MÉTÉO", w / 2, 90); g.fillStyle = "#ffd23f"; g.font = "bold 70px sans-serif"; g.fillText("☀ 21°", w / 2, 185); }) })); scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr); }
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
