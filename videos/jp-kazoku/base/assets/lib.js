// jp-konosekai shared engine ("この世界では…" Roblox-style fables, Japanese).
// Renderer + GTAO, closed furnished rooms (street, classroom, house, bedroom, hospital, ramen shop), TV render target,
// shot helpers (put/sitOn/idle/walk/talk/F/OTS/C), Japanese captions (upper third) + Roblox chat bubbles, deterministic render.
import { CHARS } from "./fonts/chars.js";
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
export { THREE, V, clamp, lerp, seg, eio, eout, makeChar, model, topAt, picture, cvTex, planks, tiles, paint, seatOf };

const { LINES, DUR } = window.EP;
export { DUR };
// ---------------- timing (lines.json: per-character times) ----------------
export const LN = {}; for (const l of LINES) LN[l.k] = l;
export const Ls = (k) => LN[k].s;
export const Le = (k) => LN[k].e;
export function At(k, sub, n = 1) { const l = LN[k]; let i = -1; for (let j = 0; j < n; j++) { i = l.t.indexOf(sub, i + 1); if (i < 0) throw new Error(`At ${k} ${sub} ${n}`); } return l.c[i]; }

// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
export const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 600);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.75;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
composer.addPass(gtao);
// sprites and glow cards must not write into the AO normal/depth buffer (they would darken a square around them)
gtao._overrideVisibility = function () { const cache = this._visibilityCache; this.scene.traverse((o) => { if ((o.isPoints || o.isLine || o.isLine2 || o.isSprite || o.userData.noAO) && o.visible) { o.visible = false; cache.push(o); } }); };
composer.addPass(new OutputPass());
export const hemi = new THREE.HemisphereLight("#eef6ff", "#a08a70", 1.0); scene.add(hemi);
export const key = new THREE.DirectionalLight("#fff4e0", 2.0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 160 });
scene.add(key); scene.add(key.target);

// ---------------- small builders ----------------
export const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m); x.castShadow = x.receiveShadow = true; return x; };
export const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export const JF = '"MR", "Montserrat", sans-serif';
// every canvas texture is drawn with this font: load all the glyphs used before anything is built
await Promise.all([800, 900].map((w) => document.fonts.load(`${w} 40px "MR"`, CHARS + "¥ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789")));
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// sign: flat plane with Japanese text drawn on a canvas
export function sign(parent, x, y, z, ry, w, h, draw, opts = {}) {
  const t = cvTex(Math.round(w * 90), Math.round(h * 90), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), opts.basic ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!opts.transparent }) : sm("#fff", { map: t, roughness: 0.85, transparent: !!opts.transparent }));
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
// soft additive glow sprite
const glowTex = cvTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
export function glowSprite(color, size) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(size, size, 1); return s; }

// ---------------- sets ----------------
export const SETS = {}, REF = {};
export const X = { street: 0, class: 100, house: 300, bed: 500, hosp: 650, shop: 800, plaza: 1000, yard: 1200, heaven: 1400, lib: 1600, field: 1800 };
export function addSet(name, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); g.updateMatrixWorld(true); g.userData.x = x; g.userData.solids = []; g.userData.lamps = []; SETS[name] = g; X[name] = x; return g; }
export function lamp(set, x, y, z, color, power, dist = 34, modes = ["night"]) { const l = new THREE.PointLight(color, 0, dist, 1.4); l.position.set(x, y, z); set.add(l); set.userData.lamps.push({ l, power, modes }); return l; }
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
function clockFace(hh, mm) {
  return cvTex(256, 256, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
    const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2; g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke(); g.fillStyle = "#c33"; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
}
export const CLOCK = { day: clockFace(7, 30), night: clockFace(4, 0) };
const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

// OPT (per episode): { board: [lines], boardDate, bedColor, bedWall, bedName, posters }
export async function buildSets(OPT = {}) {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "rugRounded", "lampRoundFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",
    "desk", "chairDesk", "chairModernCushion", "trashcan", "bedSingle", "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "laptop", "kitchenBlender",
    "kitchenBar", "kitchenBarEnd", "stoolBar", "bench", "computerScreen", "computerKeyboard", "cardboardBoxOpen", "cabinetBedDrawer", "lampRoundTable", "pillow"]);
  // ================= STREET (Japanese residential street) =================
  {
    const S = addSet("street", 0);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#8fd0ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
    S.add(sky); REF.sky = sky;
    const grassT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#68be47"; g.fillRect(0, 0, w, h); const r = seeded(2); for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "#5db23f" : "#78cf55"; g.fillRect(r() * w, r() * h, 3, 7); } }, [60, 40]);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; S.add(grass);
    const roadT = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); const r = seeded(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = "#f2f2f2"; for (let i = 0; i < 4; i++) g.fillRect(i * 128 + 24, h / 2 - 4, 72, 8); }, [40, 1]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.85 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 11); road.receiveShadow = true; S.add(road);
    const walkT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#dcdcd6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9b9b2"; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [130, 2]);
    const sw = new THREE.Mesh(new THREE.BoxGeometry(400, 0.3, 5), new THREE.MeshStandardMaterial({ map: walkT, roughness: 0.8 })); sw.position.set(0, 0.15, 1.5); sw.receiveShadow = true; S.add(sw);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(400, 0.45, 0.5), sm("#c8c8c2")); curb.position.set(0, 0.22, 4.1); curb.receiveShadow = true; S.add(curb);
    const houseCols = [["#f7efe0", "#3f4a5e"], ["#e9e4d8", "#5e3f3f"], ["#f3e9d2", "#2f5a4a"], ["#eef2f5", "#4a4f6e"], ["#f5e6cc", "#6b4a2f"]];
    const sidingT = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.06)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 13, w, 3); }, [4, 3]);
    const kawara = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let x = 0; x < 8; x++) { g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x * 16, 0, 6, h); g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x * 16 + 13, 0, 3, h); } for (let y = 0; y < 8; y++) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y * 16 + 14, w, 2); } }, [3, 3]);
    for (let i = 0; i < 9; i++) {
      const [wc, rc] = houseCols[i % 5], hx = -52 + i * 15;
      const h = new THREE.Group(); h.position.set(hx, 0, -12); S.add(h);
      const body = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sidingT(wc), roughness: 0.8 })); body.position.y = 4; body.castShadow = body.receiveShadow = true; h.add(body);
      const tri = new THREE.Shape(); tri.moveTo(-6.6, 0); tri.lineTo(0, 3.4); tri.lineTo(6.6, 0); tri.lineTo(-6.6, 0);
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.6, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: kawara(rc), roughness: 0.6 })); roof.position.set(0, 8, -5.3); roof.castShadow = true; h.add(roof);
      const door = rbm(2.2, 3.8, 0.3, sm(["#7a4b2a", "#8a8f96", "#5a4030"][i % 3]), 0.06); door.position.set(-2.4, 2.2, 4.6); h.add(door);
      for (let k = 0; k < 4; k++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.05), sm("#2b2b2b")); sl.position.set(-2.4, 0.9 + k * 0.9, 4.78); h.add(sl); }
      const step = rbm(3.2, 0.4, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.2, 5.1); h.add(step);
      for (const [wx, wy] of [[2.4, 2.7], [2.4, 6.2], [-2.4, 6.2]]) {
        const wf = rbm(2.6, 2.2, 0.25, sm("#d9d4c8"), 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 })); gl.position.set(wx, wy, 4.69); h.add(gl);
        const mu = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.7, 0.05), sm("#d9d4c8")); mu.position.set(wx, wy, 4.72); h.add(mu);
      }
      // block wall (Japanese "brock-bei")
      const bwT = cvTex(128, 64, (g, w, hh) => { g.fillStyle = "#c9c6bd"; g.fillRect(0, 0, w, hh); g.strokeStyle = "#a9a59b"; g.lineWidth = 3; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.strokeRect(x * 32 + (y % 2) * 16, y * 16, 32, 16); }, [3, 1]);
      for (const s of [-1, 1]) { const bw = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 0.5), new THREE.MeshStandardMaterial({ map: bwT, roughness: 0.9 })); bw.position.set(s === -1 ? -5.2 : 3.4, 1.1, 8.6); bw.castShadow = bw.receiveShadow = true; h.add(bw); }
      for (let b = 0; b < 2; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), sm("#3f9a3a", { flatShading: true })); bush.position.set(1.4 + b * 2.4, 0.7, 6.2); bush.castShadow = true; h.add(bush); }
      const path = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 9), sm("#d8d2c4")); path.position.set(-1.4, 0.04, 9.5); path.receiveShadow = true; h.add(path);
      sign(h, -0.4, 2.9, 4.62, 0, 0.9, 0.5, (g, w, hh) => { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, w, hh); g.fillStyle = "#222"; g.font = `bold ${hh * 0.62}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["田中", "佐藤", "鈴木", "高橋", "山本", "伊藤", "中村", "小林", "加藤"][i], w / 2, hh / 2 + 2); });
    }
    // utility poles + wires (Japanese street)
    const poleM = sm("#a7a39a", { roughness: 0.8 });
    for (let i = 0; i < 6; i++) {
      const px = -45 + i * 22;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 13, 12), poleM); p.position.set(px, 6.5, 4.6); p.castShadow = true; S.add(p);
      const arm = rbm(3.2, 0.25, 0.25, sm("#6d6a64"), 0.05); arm.position.set(px, 11.6, 4.6); S.add(arm);
      const tr = rbm(0.9, 1.3, 0.9, sm("#8d939b"), 0.12); tr.position.set(px + 0.6, 9.6, 4.25); S.add(tr);
      if (i < 5) for (const dz of [-1.3, 0, 1.3]) { const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 22, 4), sm("#222")); wire.rotation.z = Math.PI / 2; wire.position.set(px + 11, 11.75 - Math.abs(dz) * 0.1, 4.6 + dz * 0.25); S.add(wire); }
    }
    // vending machine
    const vm = new THREE.Group(); vm.position.set(7.5, 0.3, -0.6); S.add(vm); REF.vend = vm;
    const vb = rbm(2.4, 4.6, 1.6, sm("#e53935", { roughness: 0.35 }), 0.1); vb.position.y = 2.3; vm.add(vb);
    sign(vm, 0, 3.2, 0.81, 0, 2.0, 2.0, (g, w, h) => { g.fillStyle = "#f5f7fa"; g.fillRect(0, 0, w, h); const cols = ["#1e88e5", "#43a047", "#fbc02d", "#e53935", "#8e24aa", "#00acc1"]; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = 10 + c * (w - 20) / 6, y = 14 + r * h / 3; g.fillStyle = cols[(r * 2 + c) % 6]; rr(g, x + 3, y, (w - 20) / 6 - 8, h / 3 - 40, 6); g.fill(); g.fillStyle = "#333"; g.fillRect(x + 3, y + h / 3 - 32, (w - 20) / 6 - 8, 8); } });
    sign(vm, 0, 1.2, 0.81, 0, 1.8, 0.7, (g, w, h) => { g.fillStyle = "#222"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `bold ${h * 0.4}px ${JF}`; g.textAlign = "center"; g.fillText("つめた〜い", w / 2, h * 0.62); });
    for (let i = 0; i < 6; i++) {
      const tx = -46 + i * 21;
      const t = new THREE.Group(); t.position.set(tx, 0, -1.4); S.add(t);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; tr.castShadow = true; t.add(tr);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2); b.castShadow = true; t.add(b); }
    }
    // park bench
    REF.bench = model(S, "bench", { w: 4.6, x: -9, y: 0.3, z: 0.4, colors: {} });
    const car = new THREE.Group(); car.position.set(16, 0, 8); S.add(car); REF.car = car;
    const cb = rbm(8, 1.8, 3.6, sm("#f2f2f2", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
    const ct = rbm(4.6, 1.5, 3.3, sm("#f2f2f2", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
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
    REF.counterY = 3.92; REF.kz = kz;
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 3.2), new THREE.MeshStandardMaterial({ map: tiles("#e7f1f4", null, 6, "#c3cfd5", [6, 1]), roughness: 0.3 })); bs.position.set(-4.7, 5.5, -11.98); S.add(bs);
    const table = model(S, "tableCloth", { w: 8.6, x: 0, z: 0, solid: true, colors: { carpet: "#ffffff" } });
    REF.tableTop = topAt(table, 300 - 0.3, 0.1);
    REF.chairA = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 0, z: -3.7, ry: 0 });
    REF.chairB = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 0, z: 3.7, ry: Math.PI });
    model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -5.6, z: 0, ry: Math.PI / 2 });
    model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 5.6, z: 0, ry: -Math.PI / 2 });
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 150, 34, ["night"]);
    lamp(S, -4.6, 6.4, -8.6, "#ffe2b0", 90, 18, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: Math.PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: Math.PI / 2, colors: { carpet: "#4f6fae" } });
    model(S, "cabinetTelevision", { w: 7, x: 13.8, z: 4, ry: -Math.PI / 2 });
    model(S, "televisionModern", { w: 6.4, x: 13.9, y: 2.7, z: 4, ry: -Math.PI / 2 });
    model(S, "lampRoundFloor", { h: 8, x: 13.6, z: 9.8 });
    model(S, "pottedPlant", { h: 5.5, x: 13.3, z: -9.8 });
    model(S, "pottedPlant", { h: 5.5, x: -13.2, z: 10.5 });
    model(S, "bookcaseClosedWide", { h: 7.5, x: 0.5, z: 12 - 1.15, ry: Math.PI });
    model(S, "coatRackStanding", { h: 6.8, x: -13.6, z: 1.6 });
    model(S, "rugDoormat", { w: 4, x: -13.2, z: 6, ry: Math.PI / 2 });
    REF.tvScreenPos = V(13.9 - 0.42, 2.7 + 2.15, 4);
    REF.familyPic = picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, OPT.familyPic || ((g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); }));
    picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d32f2f"; g.fillRect(0, 0, w, 46); g.fillStyle = "#fff"; g.font = `bold 34px ${JF}`; g.textAlign = "center"; g.fillText("12月", w / 2, 36); g.fillStyle = "#333"; g.font = `bold 22px ${JF}`; for (let i = 0; i < 31; i++) g.fillText(String(i + 1), 24 + (i % 7) * 34, 84 + Math.floor(i / 7) * 34); });
    REF.clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), sm("#fff", { map: CLOCK.day })); REF.clock.position.set(-14.62, 8.2, 2); REF.clock.rotation.y = Math.PI / 2; S.add(REF.clock);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 10, 40), sm("#6b4a2f")); ring.position.copy(REF.clock.position); ring.rotation.y = Math.PI / 2; S.add(ring);
  }
  // ================= CLASSROOM (Japanese) =================
  {
    const S = addSet("class", 100);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#c99a62", "#b88a55", [6, 5]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f2efe6", [1, 1]), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#c9b48e", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: 0, w: 28, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.6, trim: "#ffffff",
      openings: [{ wall: "W", at: -6, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school", curtains: "#f3efe0" }, { wall: "W", at: 1.5, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "W", at: 9, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school", curtains: "#f3efe0" },
        { wall: "E", at: 8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#c8a46e" }] });
    const lines = OPT.board || ["12月24日（木）", "日直　サクラ"];
    const bt = cvTex(1400, 500, (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 47, 0, 20, h); g.fillStyle = "rgba(255,255,255,0.92)"; g.font = `bold 84px ${JF}`; g.fillText(lines[0], 90, 150); g.font = `bold 66px ${JF}`; if (lines[1]) g.fillText(lines[1], 110, 290); if (lines[2]) g.fillText(lines[2], 110, 410); g.save(); g.textAlign = "right"; g.font = `bold 54px ${JF}`; g.fillText("日直", 1330, 130); g.fillText(OPT.duty || "ハルト", 1330, 210); g.restore(); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(1220, 380, 40, 0, 7); g.fill(); });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), sm("#fff", { map: bt, roughness: 0.9 })); board.position.set(0, 6.6, -11.88); S.add(board);
    const bf = rbm(14.6, 5.6, 0.2, sm("#8a6a45"), 0.05); bf.position.set(0, 6.6, -11.97); S.add(bf);
    const tray = rbm(14, 0.2, 0.5, sm("#8a6a45"), 0.04); tray.position.set(0, 3.85, -11.75); S.add(tray);
    for (let i = 0; i < 4; i++) { const chk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), sm(["#fff", "#ffe066", "#ff9fb8", "#9fd8ff"][i])); chk.rotation.z = Math.PI / 2; chk.position.set(-4 + i * 0.8, 4.02, -11.7); S.add(chk); }
    const tdesk = model(S, "desk", { w: 7, x: 0, z: -7, ry: Math.PI, solid: true }); REF.tdeskTop = topAt(tdesk, 100, -7);
    model(S, "chairDesk", { h: 5, x: 0, z: -9.6 });
    model(S, "books", { w: 1.5, x: -2.2, y: REF.tdeskTop, z: -7 });
    REF.studentChairs = []; REF.desks = [];
    for (const z of [0.5, 6.5]) for (const x of [-8, 0, 8]) {
      const d = model(S, "desk", { h: 2.7, sx: 0.8, x, z, ry: Math.PI, solid: true }); REF.desks.push({ x, z, top: topAt(d, 100 + x, z) });
      REF.studentChairs.push(model(S, "chairModernCushion", { h: 4.0, sx: 1.4, sz: 1.4, x, z: z + 2.6, ry: Math.PI, colors: { carpetBlue: "#3a6fd6" } }));
    }
    model(S, "bookcaseOpen", { h: 7.5, x: 13.6 - 1.1, z: -6, ry: -Math.PI / 2 });
    model(S, "bookcaseOpen", { h: 7.5, x: 13.6 - 1.1, z: -1.5, ry: -Math.PI / 2 });
    model(S, "pottedPlant", { h: 5, x: -12.8, z: -10.8 });
    model(S, "trashcan", { h: 2.6, x: 5.6, z: -10.8 });
    ceilingLight(S, -7, -4, 12); ceilingLight(S, 7, -4, 12); ceilingLight(S, -7, 6, 12); ceilingLight(S, 7, 6, 12);
    for (const [x, col, t] of [[-11, "#ff8a80", "えがお"], [11, "#82b1ff", "なかよし"]]) picture(S, x, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `bold 50px ${JF}`; g.textAlign = "center"; g.fillText(t, w / 2, h / 2 + 18); }, "#ffffff");
    picture(S, 0, 10.2, -11.95, 0, 1.4, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 40); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 + 20); g.stroke(); }, "#333");
    // class number plate above door + speaker
    sign(S, 13.68, 9.2, 8, -Math.PI / 2, 2.4, 0.8, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#333"; g.lineWidth = 6; g.strokeRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `bold ${h * 0.6}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(OPT.classPlate || "4年2組", w / 2, h / 2 + 3); });
  }
  // ================= BEDROOM (kid) =================
  {
    const S = addSet("bed", 500);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#d9b892", "#c9a47a", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint(OPT.bedWall || "#dbe9ff", [1, 1], "dots"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "N", at: 4.5, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: OPT.bedCurtain || "#9cc4ff" }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#ffffff" }] });
    const bc = OPT.bedColor || "#6f9dff";
    REF.bed = model(S, "bedSingle", { w: 5.8, sy: 1.7, x: -4, z: -8 + 4.8, ry: 0, colors: { carpet: bc, carpetWhite: "#ffffff" } });
    REF.mattress = topAt(REF.bed, 496, -3.2);
    { const bt = cvTex(256, 256, (g, w, h) => { g.fillStyle = bc; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.28)"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 26); });
      REF.blanket = rbm(5.4, 0.9, 6.2, sm("#fff", { map: bt, roughness: 0.95 }), 0.3); REF.blanket.position.set(-4, REF.mattress + 0.42, -1.9); S.add(REF.blanket); }
    model(S, "sideTableDrawers", { h: 3, x: 0.6, z: -8 + 1.05 });
    model(S, "lampSquareTable", { h: 2.6, x: 0.6, y: 3, z: -8 + 1.0 });
    lamp(S, 0.6, 5, -6.6, "#ffcf8a", 70, 20, ["night"]);
    model(S, "bookcaseOpen", { h: 7.2, x: 8.9 - 1.05, z: -4.5, ry: -Math.PI / 2 });
    REF.bdesk = model(S, "desk", { w: 5.4, x: 8.9 - 1.5, z: 2.4, ry: -Math.PI / 2, solid: true }); REF.bdeskTop = topAt(REF.bdesk, 507.4, 2.4);
    REF.bchair = model(S, "chairDesk", { h: 4.4, x: 5.2, z: 2.4, ry: Math.PI / 2 });
    model(S, "rugRound", { w: 6.5, x: 2.4, z: 2.2, colors: { carpet: "#c9b3ff", carpetDarker: "#b59cf0" } });
    model(S, "bear", { h: 1.9, x: -1.6, z: 4.6, ry: -0.5 });
    picture(S, -8.95, 6.6, 0.5, Math.PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#7ec8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff59d"; g.beginPath(); g.arc(w / 2, 110, 60, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `bold 44px ${JF}`; g.textAlign = "center"; g.fillText("ゆめ", w / 2, h - 50); }, "#ffffff");
    picture(S, -4, 8.4, -7.95, 0, 3, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = OPT.bedNameColor || "#3a6fd6"; g.font = `bold 70px ${JF}`; g.textAlign = "center"; g.fillText(OPT.bedName || "ハルト", w / 2, h / 2 + 24); }, OPT.bedCurtain || "#9cc4ff");
    ceilingLight(S, 0, 0, 12);
  }
  // ================= HOSPITAL ROOM =================
  {
    const S = addSet("hosp", 650);
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#eef1ee", "#e2e8e4", 6, "#cdd6d0", [4, 4]), roughness: 0.4 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#e3f1ec", [1, 1]), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#b9d8cf", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.0, trim: "#ffffff",
      openings: [{ wall: "N", at: 3.5, w: 5.4, h: 4.6, y0: 4, kind: "window", curtains: "#f5f0e6" }, { wall: "E", at: 4.5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#d9e4ea" }] });
    REF.hbed = model(S, "bedSingle", { w: 5.8, sy: 1.9, x: -3.2, z: -8 + 4.8, ry: 0, colors: { carpet: "#ffffff", carpetWhite: "#ffffff" } });
    REF.hmattress = topAt(REF.hbed, 646.8, -3.2);
    REF.hblanket = rbm(5.4, 0.8, 5.8, sm("#dfeef7", { roughness: 0.95 }), 0.3); REF.hblanket.position.set(-3.2, REF.hmattress + 0.4, -1.6); S.add(REF.hblanket);
    // IV stand
    const iv = new THREE.Group(); iv.position.set(0.6, 0, -5.6); S.add(iv);
    const chrome = sm("#d9dde2", { metalness: 0.9, roughness: 0.2 });
    iv.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 7.4, 10), chrome, 0, 3.7, 0));
    iv.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.1, 5), chrome, 0, 0.1, 0));
    iv.add(mesh(new THREE.BoxGeometry(1.4, 0.06, 0.06), chrome, 0, 7.3, 0));
    const bag = rbm(0.7, 1.0, 0.25, sm("#eaf6ff", { transparent: true, opacity: 0.8, roughness: 0.1 }), 0.1); bag.position.set(0.5, 6.6, 0); iv.add(bag);
    // monitor
    const mon = rbm(1.8, 1.3, 0.4, sm("#2b2f36"), 0.1); mon.position.set(-7.6, 7.0, -7.4); S.add(mon);
    sign(S, -7.6, 7.0, -7.19, 0, 1.5, 1.0, (g, w, h) => { g.fillStyle = "#06140c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3dff7a"; g.lineWidth = 4; g.beginPath(); for (let x = 0; x < w; x++) { const k = x % 45; g.lineTo(x, h * 0.55 - (k > 18 && k < 24 ? (k - 18) * 10 : 0) + (k >= 24 && k < 28 ? (k - 24) * 12 : 0)); } g.stroke(); g.fillStyle = "#3dff7a"; g.font = `bold 26px sans-serif`; g.fillText("72", 10, 30); }, { basic: true });
    model(S, "sideTableDrawers", { h: 3, x: 1.6, z: -8 + 1.05 });
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(1.6, 3.45, -6.9); S.add(vase);
    for (let i = 0; i < 5; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ffffff", "#ff8c42", "#ffb3c7"][i])); fl.position.set(1.6 + Math.sin(i * 1.3) * 0.32, 4.25 + (i % 2) * 0.2, -6.9 + Math.cos(i * 1.3) * 0.3); S.add(fl); }
    REF.hchair = model(S, "chairCushion", { h: 4.6, sx: 1.35, sz: 1.35, x: 1.8, z: -1.8, ry: -Math.PI / 2, colors: { carpet: "#9fc2b8" } });
    // curtain rail + curtain
    const rail = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.05, 6, 40, Math.PI / 2), chrome); rail.rotation.x = Math.PI / 2; rail.position.set(-7.6, 10.6, 3.6); S.add(rail);
    const ct = cvTex(128, 256, (g, w, h) => { g.fillStyle = "#e9f3f7"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.12)"; g.fillRect(i * 16, 0, 16, h); } });
    const curt = rbm(0.2, 8.6, 3.0, sm("#fff", { map: ct, roughness: 0.95 }), 0.08); curt.position.set(-3.3, 6.2, 6.4); curt.rotation.y = 0.9; S.add(curt);
    ceilingLight(S, -2, -1, 12); lamp(S, -3, 9, -3, "#fff1d6", 70, 26, ["night", "day", "morning"]);
    sign(S, 8.68, 9.3, 4.5, -Math.PI / 2, 2.6, 0.8, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#2e7d6b"; g.font = `bold ${h * 0.55}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("305号室", w / 2, h / 2 + 3); });
  }
  // ================= RAMEN SHOP =================
  {
    const S = addSet("shop", 800);
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#5a4b40", "#4e4037", 6, "#3a2f28", [5, 4]), roughness: 0.6 });
    const wallM = new THREE.MeshStandardMaterial({ map: planks("#c9a06b", "#b78d5a", [3, 1]), roughness: 0.8 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#7a4a2a", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 22, d: 18, h: 11, floor: floorM, wall: wallM, low: lowM, lowH: 3.0, trim: "#4a2c18",
      openings: [{ wall: "S", at: -6, w: 4.4, h: 4, y0: 4, kind: "window" }, { wall: "W", at: 4, w: 3.8, h: 8, y0: 0, kind: "door", color: "#6b4a2f" }] });
    // back kitchen counter
    for (let i = 0; i < 5; i++) model(S, "kitchenCabinet", { s: 8.7, x: -7.5 + i * 3.74, z: -9 + 1.96, solid: true });
    // front bar counter (customers sit at z +)
    REF.bar = [];
    for (let i = 0; i < 5; i++) REF.bar.push(model(S, "kitchenBar", { s: 8.7, x: -7.5 + i * 3.74, z: -1.4, ry: Math.PI, solid: true }));
    REF.barTop = topAt(REF.bar[2], 800 + 0, -1.4);
    REF.stools = [];
    for (let i = 0; i < 4; i++) REF.stools.push(model(S, "stoolBar", { h: 3.3, x: -5.6 + i * 3.74, z: 1.6, colors: {} }));
    // noren curtain over the kitchen + menu boards
    const nr = cvTex(512, 200, (g, w, h) => { g.fillStyle = "#1d2a52"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4efe4"; g.font = `bold 120px ${JF}`; g.textAlign = "center"; g.fillText("らーめん", w / 2, 150); g.fillStyle = "#1d2a52"; for (let i = 1; i < 4; i++) g.fillRect(i * w / 4 - 3, 60, 6, h); });
    const noren = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.4), sm("#fff", { map: nr, side: THREE.DoubleSide, roughness: 0.9 })); noren.position.set(0, 8.6, -5.4); S.add(noren);
    for (let i = 0; i < 6; i++) sign(S, -9.6 + i * 1.5, 8.4, -8.95, 0, 1.3, 2.4, (g, w, h) => { g.fillStyle = "#f6eedb"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `bold 34px ${JF}`; g.textAlign = "center"; const t = ["醤油", "味噌", "塩", "豚骨", "餃子", "ライス"][i]; [...t].forEach((c, k) => g.fillText(c, w / 2, 50 + k * 40)); g.fillStyle = "#c62828"; g.font = `bold 24px ${JF}`; g.fillText("思い出1", w / 2, h - 20); });
    for (let i = 0; i < 3; i++) { const ch = new THREE.Group(); ch.position.set(-6 + i * 6, 9.6, 2); S.add(ch); const lan = new THREE.Mesh(new THREE.SphereGeometry(0.7, 20, 14), sm("#e53935", { emissive: "#ff6a3a", emissiveIntensity: 0.6 })); lan.scale.y = 1.3; ch.add(lan); }
    // pot + steam + bowls on the bar
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 1.4, 24), sm("#b0b4ba", { metalness: 0.8, roughness: 0.3 })); pot.position.set(-4, 4.6, -7.4); S.add(pot);
    REF.bowl = new THREE.Group(); S.add(REF.bowl);
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.55, 28, 1, true), sm("#c62828", { side: THREE.DoubleSide, roughness: 0.3 })); b.position.y = 0.28; REF.bowl.add(b);
      const soup = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), sm("#d9a24a", { roughness: 0.2 })); soup.rotation.x = -Math.PI / 2; soup.position.y = 0.48; REF.bowl.add(soup);
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), sm("#fff3d0")); egg.scale.y = 0.5; egg.position.set(0.25, 0.52, 0.1); REF.bowl.add(egg);
      const nori = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.02), sm("#1d2b1d")); nori.position.set(-0.3, 0.6, -0.3); nori.rotation.x = -0.4; REF.bowl.add(nori);
      for (let k = 0; k < 3; k++) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), sm("#a8643a")); ch.position.set(-0.1 + k * 0.15, 0.51, 0.25 - k * 0.1); REF.bowl.add(ch); } }
    REF.bowl.position.set(0, REF.barTop, -1.2);
    ceilingLight(S, -4, -2, 11); ceilingLight(S, 4, -2, 11); lamp(S, 0, 8, 0, "#ffcf8a", 80, 24, ["night", "day", "morning"]);
  }
}

// ---------------- TV (render target, content set by the episode) ----------------
export const tvScene = new THREE.Scene(); export const tvCam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
const tvRT = new THREE.WebGLRenderTarget(960, 540, { samples: 4 }); tvRT.texture.colorSpace = THREE.SRGBColorSpace;
tvScene.add(new THREE.HemisphereLight("#ffffff", "#334", 1.6));
{ const d = new THREE.DirectionalLight("#fff", 2.2); d.position.set(4, 8, 10); tvScene.add(d); }
tvScene.environment = scene.environment;

// ---------------- lighting presets ----------------
export function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power * (mode === "night" ? 0.3 : 1) : 0;
  if (REF.clock) REF.clock.material.map = mode === "night" ? CLOCK.night : CLOCK.day;
  if (["street", "plaza", "yard", "heaven", "field"].includes(setName)) {
    const SK = SETS[setName].userData.sky; if (SK) SK.material.color.set(mode === "night" ? "#2a3466" : mode === "morning" ? "#ffd9b8" : "#ffffff");
    if (setName === "street") REF.sky.material.color.set(mode === "night" ? "#2a3466" : mode === "morning" ? "#ffd9b8" : "#ffffff");
    hemi.color.set(mode === "night" ? "#7f8fc8" : "#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = mode === "night" ? 0.6 : 1.3;
    key.intensity = mode === "night" ? 0.7 : 2.9; key.color.set(mode === "night" ? "#9fb4ff" : "#fff3dc"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; return;
  }
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.62; key.intensity = 0.55; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.18; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}

// ---------------- helpers for shots ----------------
export function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
export function sitOn(ch, chair, ry, s = 1, fwd = 0.25) {
  if (!chair.userData.seat) chair.userData.seat = seatOf(chair);
  const st = chair.userData.seat;
  ch.root.visible = true; ch.root.scale.setScalar(s); ch.scale = s; ch.root.rotation.y = ry;
  ch.root.position.set(st.x + Math.sin(ry) * fwd, st.y + 0.47 * s - 2 * s, st.z + Math.cos(ry) * fwd);
  ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2;
  return ch;
}
export function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
export function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
export function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
export function sob(ch, t) { ch.hips.position.y = 2 + Math.abs(Math.sin(t * 9)) * 0.05; ch.neck.rotation.x = 0.25 + Math.sin(t * 9) * 0.04; }
export function lie(ch, set, x, y, z, s = 1) { put(ch, set, x, y, z, 0, s); ch.root.rotation.set(-Math.PI / 2, 0, 0); }
export function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
export function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
export function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
export function C(set, p0, l0, p1, l1) { const dx = X[set]; p1 = p1 || p0; l1 = l1 || l0; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }

// ---------------- shots ----------------
export const SH = [];
export function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }

// ---------------- captions (Japanese phrases, upper third) + bubbles ----------------
const groups = [];
for (const l of LINES) for (const m of l.t.matchAll(/[^、。！？…]+[、。！？…」]*/g)) { let txt = m[0].replace(/[、。]+$/, ""); if (txt.includes("」") !== txt.includes("「")) txt = txt.replace(/[「」]/g, ""); if (txt.trim() && l.c[m.index] != null) groups.push({ s: l.c[m.index], text: txt }); }
groups.sort((a, b) => a.s - b.s);
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } const txt = g ? g.text : ""; capEl.textContent = txt; const n = [...txt].length; capEl.style.fontSize = (n > 14 ? Math.max(44, Math.floor(860 / n)) : 60) + "px"; }
export const ALLTEXT = groups.map((g) => g.text).join("");
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const tmpV = new THREE.Vector3();
export function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }

// ---------------- render ----------------
let ready = false, CH = [], HOOKS = {};
const flashEl = document.getElementById("flash");
export function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const k in SETS) SETS[k].visible = k === sh.set;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  HOOKS.before && HOOKS.before(t, sh);
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d, t) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible && !c.noCollide);
  for (const ch of CH) if (ch.root.visible) ch.root.updateMatrixWorld(true);
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
  for (const ch of vis) if (!ch.lying) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u, lt);
  // keep the camera inside closed rooms: slide it towards the target and widen the lens to keep the same framing
  let fov = sh.fov; { const b = { bed: [8.4, 7.4, 11.4], house: [14.4, 11.4, 11.4], class: [13.4, 11.4, 11.4], hosp: [8.4, 7.4, 11.4], shop: [10.4, 8.4, 10.4] }[sh.set]; if (b) { const L = cm.look, P = cm.pos.clone(), x0 = SETS[sh.set].userData.x; let f = 1; const lim = (v, l, lo, hi) => { if (v > hi) f = Math.min(f, (hi - l) / (v - l)); if (v < lo) f = Math.min(f, (lo - l) / (v - l)); }; lim(P.x, L.x, x0 - b[0], x0 + b[0]); lim(P.z, L.z, -b[1], b[1]); lim(P.y, L.y, 0.3, b[2]); if (f < 1) { f = Math.max(0.2, f); cm.pos = L.clone().lerp(P, f); fov = Math.min(66, 2 * Math.atan(Math.tan((fov * Math.PI) / 360) / f) * 180 / Math.PI); } } }
  camera.fov = fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  HOOKS.after && HOOKS.after(t, sh, lt);
  if (sh.set === "house" && HOOKS.tv) { HOOKS.tv(t); renderer.setRenderTarget(tvRT); renderer.render(tvScene, tvCam); renderer.setRenderTarget(null); }
  composer.render();
  let n = 0, flash = 0;
  for (const b of res) {
    if (b.flash != null) { flash = Math.max(flash, b.flash); continue; }
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = b.pos ? project(b.pos) : project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 46) + "px"; { const bg = b.bg || "rgba(255,255,255,0.96)"; const be = el.querySelector(".b"); be.style.background = bg; be.style.color = b.fg || "#111"; be.style.boxShadow = b.bg ? `0 0 34px ${b.glow || b.bg}, 0 8px 22px rgba(0,0,0,0.25)` : ""; el.querySelector(".tail").style.borderTopColor = bg; }
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  flashEl.style.opacity = flash;
  caption(t);
}
export async function start(chars, opt, hooks = {}) {
  CH = chars; HOOKS = hooks;
  for (const ch of CH) scene.add(ch.root);
  await buildSets(opt);
  hooks.build && hooks.build();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ map: tvRT.texture, toneMapped: false }));
  scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr);
  SH.sort((a, b) => a.t - b.t);
  await document.fonts.ready;
  ready = true;
  window.addEventListener("hf-seek", (e) => renderAt(e.detail.time + (window.EP.OFF || 0)));
  window.__renderAt = renderAt;
  renderAt((window.__hfThreeTime || 0) + (window.EP.OFF || 0));
  window.__sceneReady && window.__sceneReady();
}
