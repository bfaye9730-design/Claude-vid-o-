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
const CH = [];
function addCh(ch) { CH.push(ch); scene.add(ch.root); return ch; }
const RESETS = [];
function addExtra(ch, name, obj, parent) { (parent || ch.head).add(obj); ch.extras[name] = obj; obj.visible = false; return obj; }
// phone in the right hand (mamie: a phone as big as her)
const phoneTex = (draw) => cvTex(256, 480, draw);
const PH = {
  call: phoneTex((g, w, h) => { g.fillStyle = "#11331f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 28px sans-serif"; g.fillText("LIGANDO...", w / 2, 70); g.font = "bold 40px sans-serif"; g.fillText("MÃE", w / 2, 190); g.fillText("❤", w / 2, 235); g.fillStyle = "#ffb000"; g.font = "bold 30px sans-serif"; g.fillText("00:12", w / 2, 300); g.fillStyle = "#e02424"; g.beginPath(); g.arc(w / 2, 400, 40, 0, 7); g.fill(); }),
};
function makePhone(tex) {
  const g = new THREE.Group();
  const body = rbm(0.62, 1.15, 0.1, sm("#1d1d22", { roughness: 0.3 }), 0.06); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.05), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.052; g.add(scr);
  g.userData.scr = scr; return g;
}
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
  const logo = mesh(new THREE.PlaneGeometry(w * 0.6, h * 0.5), sm("#fff", { map: cvTex(256, 96, (gg, ww, hh) => { gg.fillStyle = "#e85d3a"; gg.fillRect(0, 0, ww, hh); gg.fillStyle = "#fff"; gg.font = "bold 44px sans-serif"; gg.textAlign = "center"; gg.fillText("SAPATOS", ww / 2, 64); }) }), false); logo.position.set(0, h / 2, d / 2 + 0.03); g.add(logo);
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
  const lbl = mesh(new THREE.PlaneGeometry(1.3, 0.5), sm("#fff", { map: signT("CORREIOS", "#f3c623", "#1f3f9a") }), false); lbl.position.set(0, 2.9, 0.56); MAILBOX.add(lbl); }
// city bus
const BUS = prop(new THREE.Group());
{ const body = rbm(4.6, 4.6, 17, sm("#f4f4f2", { roughness: 0.35 }), 0.35); body.position.y = 3.0; BUS.add(body);
  const stripe = mesh(new THREE.BoxGeometry(4.66, 0.6, 16.4), sm("#2b7de0")); stripe.position.y = 1.6; BUS.add(stripe);
  const gl = sm("#2a3a4a", { roughness: 0.1, metalness: 0.4 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const w = mesh(new THREE.PlaneGeometry(2.6, 1.8), gl, false); w.position.set(s * 2.32, 3.9, -6 + i * 3); w.rotation.y = s * Math.PI / 2; BUS.add(w); }
  const ws = mesh(new THREE.PlaneGeometry(3.9, 2.2), gl, false); ws.position.set(0, 3.8, 8.52); BUS.add(ws);
  const dst = mesh(new THREE.PlaneGeometry(3.2, 0.6), new THREE.MeshBasicMaterial({ map: boardTex([["AEROPORTO ✈", 150, 60, "#ffb000"]]), toneMapped: false }), false); dst.position.set(0, 5.05, 8.53); BUS.add(dst);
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
    const cols = [["#f4e3c4", "PADARIA", "#7a3b1f", "#c0392b", "#2f6b8a"], ["#f7d0d8", "FARMÁCIA", "#1f7a4a", "#2fa86a", "#7a4d9e"], ["#cfe3f7", "LANCHONETE", "#1f3f7a", "#2b5fb0", "#3f5f9e"], ["#f4ead8", "ESCOLA", "#1f4fd1", "#e02424", "#1f4fd1"],
      ["#fff3c4", "CORREIOS", "#1f3f9a", "#f3c623", "#1f3f9a"], ["#f9dcc0", "BANCO", "#2b2f36", "#3a4a6a", "#2f6b8a"], ["#e6dcf4", "MERCADO", "#3a2a6a", "#6a4ab0", "#6b3f8a"]];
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
      const pan = mesh(new THREE.BoxGeometry(1.8, 1.2, 0.1), [sm("#2b7de0"), sm("#2b7de0"), sm("#2b7de0"), sm("#2b7de0"), sm("#fff", { map: cvTex(192, 128, (g, w, h) => { g.fillStyle = "#2b7de0"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.fillText("BUS", w / 2, 80); g.font = "bold 24px sans-serif"; g.fillText("linha 12", w / 2, 116); }) }), sm("#2b7de0")]); pan.position.set(3.4, 5.6, 0.6); B.add(pan);
      const roof = rbm(6.4, 0.2, 2.6, sm("#e8eef2", { transparent: true, opacity: 0.7, roughness: 0.1 }), 0.05); roof.position.set(0, 5.2, -0.4); B.add(roof);
      for (const x of [-3, 3]) { const p = mesh(new THREE.CylinderGeometry(0.09, 0.09, 5.2, 8), sm("#c9ccd1", { metalness: 0.8 })); p.position.set(x, 2.6, -1.4); B.add(p); }
      const back = mesh(new THREE.PlaneGeometry(6, 4.2), sm("#cfe8f6", { transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide }), false); back.position.set(0, 2.9, -1.5); B.add(back);
      const bench = new THREE.Group(); B.add(bench); REF.bench = bench; const wood = sm("#b8743a", { roughness: 0.6 });
      for (let i = 0; i < 3; i++) { const sl = rbm(4.4, 0.16, 0.42, wood, 0.05); sl.position.set(0, 1.55, -0.55 + i * 0.46); bench.add(sl); }
      for (let i = 0; i < 2; i++) { const bk = rbm(4.4, 0.16, 0.42, wood, 0.05); bk.position.set(0, 2.2 + i * 0.5, -0.95); bk.rotation.x = Math.PI / 2 - 0.15; bench.add(bk); }
      for (const x of [-1.9, 1.9]) { const lg = rbm(0.16, 1.55, 1.4, sm("#2b2f36", { metalness: 0.6 }), 0.04); lg.position.set(x, 0.78, -0.1); bench.add(lg); }
      const pl = mesh(new THREE.PlaneGeometry(2.6, 0.34), sm("#fff", { map: cvTex(384, 50, (g, w, h) => { g.fillStyle = "#d4b25a"; g.fillRect(0, 0, w, h); g.fillStyle = "#3a2a10"; g.font = "bold 26px Georgia, serif"; g.textAlign = "center"; g.fillText("PRAÇA", w / 2, 35); }) }), false); pl.position.set(0, 1.3, 0.46); bench.add(pl);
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
      const lbl = mesh(new THREE.PlaneGeometry(14, 2.2), sm("#fff", { map: signT("PREFEITURA", "#efe6d2", "#2b2b2b") }), false); lbl.position.set(0, 17.4, 0.02); M.add(lbl);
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
        const fl = mesh(new THREE.PlaneGeometry(2.6, 1.7, 8, 2), sm("#fff", { side: THREE.DoubleSide, map: cvTex(96, 64, (g, w, h) => { if (window.FLAG_JP) { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#bc002d"; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, 7); g.fill(); return; } g.fillStyle = "#16a34a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3c623"; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 8, h / 2); g.lineTo(w / 2, h - 6); g.lineTo(8, h / 2); g.fill(); g.fillStyle = "#1f3f9a"; g.beginPath(); g.arc(w / 2, h / 2, h / 4, 0, 7); g.fill(); }) })); fl.position.set(s * 4.6, 25.2, 1.2); M.add(fl); }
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
    for (const [x, cols] of [[-2.6, ["#16a34a", "#f3c623", "#16a34a"]], [2.6, ["#1f3f9a", "#1f3f9a", "#1f3f9a"]]]) { const pole = mesh(new THREE.CylinderGeometry(0.07, 0.07, 8, 8), sm("#d4b25a", { metalness: 0.8 })); pole.position.set(x, 4, -9.2); S.add(pole);
      const fl = mesh(new THREE.BoxGeometry(1.6, 2.6, 0.05), sm("#fff", { map: cvTex(48, 96, (g, w, h) => { for (let i = 0; i < 3; i++) { g.fillStyle = cols[i]; g.fillRect(0, (i * h) / 3, w, h / 3 + 1); } if (x > 0) { g.fillStyle = "#f3c623"; for (let i = 0; i < 12; i++) { const a = (i / 12) * 7; g.fillRect(w / 2 + Math.cos(a) * 14 - 2, h / 2 + Math.sin(a) * 14 - 2, 4, 4); } } }) })); fl.position.set(x + 0.85, 6.6, -9.2); fl.rotation.z = Math.PI / 2 * 0; fl.scale.set(1, 1, 1); S.add(fl); }
    picture(S, 0, 8.2, -9.95, 0, 3.4, 2.4, (g, w, h) => { g.fillStyle = "#f4ede0"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f3f9a"; g.font = "bold 26px Georgia, serif"; g.textAlign = "center"; g.fillText("ORDEM", w / 2, 60); g.fillText("E", w / 2, 110); g.fillText("PROGRESSO", w / 2, 160); g.fillStyle = "#e02424"; g.fillRect(40, 180, w - 80, 8); }, "#d4b25a");
    // name plate + papers on the desk
    const np = mesh(new THREE.BoxGeometry(2.2, 0.5, 0.3), [sm("#3a2a10"), sm("#3a2a10"), sm("#3a2a10"), sm("#3a2a10"), sm("#fff", { map: signT("DIRETOR", "#d4b25a", "#2b1a08") }), sm("#3a2a10")]); np.position.set(0, REF.deskTop + 0.25, -3.0); S.add(np);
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
    picture(S, -8.95, 6.6, 0.5, Math.PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#7ec8e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff59d"; g.beginPath(); g.arc(w / 2, 110, 60, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.fillText("SONHO", w / 2, h - 50); }, "#ffffff");
    picture(S, -4, 8.4, -7.95, 0, 3, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53935"; g.font = "bold 70px 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText(window.KIDNAME || "", w / 2, h / 2 + 24); }, "#ff3d6e");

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
        const labels = [];
        for (let i = 0; i < labels.length; i++) { const y = 70 + i * 52; g.lineWidth = 6; g.beginPath(); g.moveTo(18, y); g.lineTo(80, y); g.stroke(); g.font = "italic bold 25px Georgia, serif"; g.fillText(labels[i], 92, y + 9); }
        g.fillStyle = "#c62828"; g.font = "bold 28px sans-serif";  });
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
  // ================= BEACH =================
  {
    const S = addSet("beach", 1300); addSky(S);
    const sandT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f3dca8"; g.fillRect(0, 0, w, h); let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(150,110,60,0.12)"; g.fillRect(r() * w, r() * h, 2, 2); } }, [60, 60]);
    const sand = mesh(new THREE.PlaneGeometry(400, 400), sm("#fff", { map: sandT, roughness: 0.95 }), false); sand.rotation.x = -Math.PI / 2; S.add(sand);
    const seaT = cvTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1f78c8"); gr.addColorStop(1, "#3fc2d8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, i * 22 + Math.sin(x * 0.08 + i) * 4); g.stroke(); } }, [20, 8]);
    const sea = mesh(new THREE.PlaneGeometry(600, 300), sm("#fff", { map: seaT, roughness: 0.15, metalness: 0.1 }), false); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.06, -170); S.add(sea); REF.sea = sea;
    const foam = mesh(new THREE.PlaneGeometry(600, 2.2), sm("#ffffff", { roughness: 0.6, transparent: true, opacity: 0.85 }), false); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.08, -20); S.add(foam); REF.foam = foam;
    const wet = mesh(new THREE.PlaneGeometry(600, 8), sm("#d9bf88", { roughness: 0.4 }), false); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.03, -16); S.add(wet);
    function palm(x, z, k = 1, lean = 0.15) {
      const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(k); p.rotation.z = lean; S.add(p);
      for (let i = 0; i < 9; i++) { const seg_ = mesh(new THREE.CylinderGeometry(0.42 - i * 0.02, 0.5 - i * 0.02, 1.4, 10), sm(i % 2 ? "#9a7046" : "#86603a")); seg_.position.set(i * 0.12, 0.7 + i * 1.35, 0); p.add(seg_); }
      for (let i = 0; i < 7; i++) { const pv = new THREE.Group(); pv.position.set(1.1, 12.6, 0); pv.rotation.y = (i / 7) * Math.PI * 2; p.add(pv); const lf = mesh(new THREE.ConeGeometry(0.9, 6.5, 4), sm(i % 2 ? "#2e9a4a" : "#3cb35a", { flatShading: true })); lf.scale.set(1, 1, 0.25); lf.rotation.z = -Math.PI / 2 - 0.4; lf.position.set(2.9, -1.1, 0); pv.add(lf); }
      for (let i = 0; i < 3; i++) { const co = mesh(new THREE.SphereGeometry(0.45, 10, 8), sm("#6b4a2a")); co.position.set(1.1 + Math.cos(i * 2) * 0.5, 12.0, Math.sin(i * 2) * 0.5); p.add(co); }
    }
    for (const [x, z, k] of [[-14, 4, 1], [16, 0, 1.1], [-22, -6, 0.9], [24, 10, 1], [-9, 22, 1], [12, 24, 0.95]]) palm(x, z, k, x < 0 ? 0.12 : -0.12);
    // umbrella + towel + kiosk
    { const U = new THREE.Group(); U.position.set(7, 0, 2); S.add(U); const pole = mesh(new THREE.CylinderGeometry(0.1, 0.1, 7, 8), sm("#eee")); pole.position.y = 3.5; U.add(pole);
      const canT = cvTex(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#f3c623"; g.fillRect(i * 32, 0, 32, h); } });
      const can = mesh(new THREE.ConeGeometry(4.2, 1.6, 16, 1, true), sm("#fff", { map: canT, side: THREE.DoubleSide })); can.position.y = 7.2; U.add(can);
      const tw = mesh(new THREE.PlaneGeometry(2.6, 5), sm("#fff", { map: cvTex(64, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#16a34a" : "#1f4fd1"; g.fillRect(0, i * 16, w, 16); } }) }), false); tw.rotation.x = -Math.PI / 2; tw.position.set(-1.6, 0.04, 1.8); U.add(tw); }
    { const K = new THREE.Group(); K.position.set(-20, 0, 14); K.rotation.y = 0.6; S.add(K); const b = rbm(7, 4.2, 4, sm("#1f9a6a"), 0.2); b.position.y = 2.1; K.add(b); const rf = rbm(8, 0.4, 5, sm("#f3c623"), 0.1); rf.position.y = 6.4; K.add(rf);
      for (const x of [-3.6, 3.6]) { const p = mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), sm("#eee")); p.position.set(x, 5.2, 2.2); K.add(p); }
      const sg = mesh(new THREE.PlaneGeometry(5, 1.1), sm("#fff", { map: signT("ÁGUA DE COCO", "#f3c623", "#1f6a3a") }), false); sg.position.set(0, 3.4, 2.02); K.add(sg); }
    for (let i = 0; i < 5; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#3f8f4a", { roughness: 0.95 }), false); h.scale.set(1.3, 0.6, 0.6); h.position.set(-200 + i * 100, -8, -300); S.add(h); }
  }
  // ================= FOOTBALL FIELD =================
  {
    const S = addSet("field", 1700); addSky(S);
    const grassT = cvTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#4caf50" : "#43a047"; g.fillRect(0, i * 32, w, 32); } let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(0,60,0,0.12)"; g.fillRect(r() * w, r() * h, 2, 3); } }, [30, 30]);
    const gr = mesh(new THREE.PlaneGeometry(400, 400), sm("#fff", { map: grassT, roughness: 0.95 }), false); gr.rotation.x = -Math.PI / 2; S.add(gr);
    const lineM = sm("#ffffff", { roughness: 0.6 });
    for (const [x, z, w, d] of [[0, -30, 60, 0.3], [0, 30, 60, 0.3], [-30, 0, 0.3, 60], [30, 0, 0.3, 60], [0, 0, 60, 0.3]]) { const l = mesh(new THREE.PlaneGeometry(w, d), lineM, false); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.03, z); S.add(l); }
    { const c = mesh(new THREE.RingGeometry(7.8, 8.1, 48), lineM, false); c.rotation.x = -Math.PI / 2; c.position.y = 0.03; S.add(c); }
    // goal at z=-30
    { const G = new THREE.Group(); G.position.set(0, 0, -30); S.add(G); const pm = sm("#ffffff", { roughness: 0.3 });
      for (const x of [-6, 6]) { const p = mesh(new THREE.CylinderGeometry(0.2, 0.2, 6, 10), pm); p.position.set(x, 3, 0); G.add(p); }
      const bar = mesh(new THREE.CylinderGeometry(0.2, 0.2, 12.4, 10), pm); bar.rotation.z = Math.PI / 2; bar.position.y = 6; G.add(bar);
      const net = mesh(new THREE.PlaneGeometry(12, 6), sm("#fff", { transparent: true, opacity: 0.35, side: THREE.DoubleSide, map: cvTex(128, 64, (g, w, h) => { g.strokeStyle = "#fff"; g.lineWidth = 2; for (let i = 0; i < w; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } for (let j = 0; j < h; j += 8) { g.beginPath(); g.moveTo(0, j); g.lineTo(w, j); g.stroke(); } }) }), false); net.position.set(0, 3, -2.5); G.add(net); }
    // bleachers on the east side (x=34), facing -x, with a parents row of chairs
    { const B = new THREE.Group(); B.position.set(36, 0, 0); S.add(B);
      for (let i = 0; i < 4; i++) { const st = rbm(4, 1.2 + i * 1.2, 40, sm(["#d0d4da", "#c2c7cf"][i % 2]), 0.05); st.position.set(i * 4, (1.2 + i * 1.2) / 2, 0); B.add(st); }
      const fence = mesh(new THREE.BoxGeometry(0.15, 2.4, 60), sm("#2b2f36", { metalness: 0.5, transparent: true, opacity: 0.6 }), false); fence.position.set(-3, 1.2, 0); B.add(fence);
      REF.fieldSeats = [];
      for (let k = 0; k < 7; k++) { const z = -9 + k * 3; const ch = new THREE.Group(); ch.position.set(36 + 0.4, 1.2, z); S.add(ch); const seat = rbm(1.8, 0.3, 1.8, sm(k === 3 ? "#f3c623" : "#1f4fd1"), 0.08); seat.position.y = 0.7; ch.add(seat); const back = rbm(1.8, 1.8, 0.25, sm(k === 3 ? "#f3c623" : "#1f4fd1"), 0.08); back.position.set(0.85, 1.6, 0); back.rotation.y = Math.PI / 2; ch.add(back); REF.fieldSeats.push(V(36 + 0.4, 1.2 + 0.85, z)); }
      const lbl = mesh(new THREE.PlaneGeometry(1.6, 0.6), sm("#fff", { map: signT("PAI", "#ffffff", "#1d2a5a") }), false); lbl.position.set(36 + 0.4 - 0.05, 2.9, -9 + 3 * 3); lbl.rotation.y = -Math.PI / 2; S.add(lbl); }
    for (let i = 0; i < 8; i++) treeAt(S, -46, -40 + i * 11, 1.1);
    for (const [x, z] of [[-34, -34], [34, -34], [-34, 34], [34, 34]]) { const p = mesh(new THREE.CylinderGeometry(0.3, 0.4, 22, 8), sm("#9aa2ad", { metalness: 0.6 })); p.position.set(x, 11, z); S.add(p); const lt = rbm(3, 1.6, 0.6, sm("#fff", { emissive: "#fff6d0", emissiveIntensity: 0.6 }), 0.1); lt.position.set(x, 22, z); S.add(lt); }
    for (let i = 0; i < 8; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#7cc25a", { roughness: 0.95 }), false); h.scale.set(1.6, 0.45, 1); h.position.set(-160 + i * 45, -6, -190); S.add(h); }
  }
  // ================= GRADUATION HALL =================
  {
    const S = addSet("hall", 2100);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#b07a44", "#9a6838", [6, 6]), roughness: 0.45 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#e8eef8", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#2b4a8a", [1, 1]), roughness: 0.6 });
    room(S, { cx: 0, cz: 0, w: 30, d: 40, h: 15, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",
      openings: [{ wall: "W", at: -6, w: 4, h: 6, y0: 4, kind: "window", curtains: "#b01f2e" }, { wall: "W", at: 6, w: 4, h: 6, y0: 4, kind: "window", curtains: "#b01f2e" }, { wall: "E", at: -6, w: 4, h: 6, y0: 4, kind: "window", curtains: "#b01f2e" }, { wall: "E", at: 6, w: 4, h: 6, y0: 4, kind: "window", curtains: "#b01f2e" }, { wall: "S", at: 0, w: 5, h: 9, y0: 0, kind: "door", color: "#6b4a2f", open: 0 }] });
    REF.hallDoorZ = 20;
    const stage = rbm(22, 1.6, 9, sm("#8a5a2a", { map: planks("#8a5a2a", "#7a4c22", [3, 2]) }), 0.05); stage.position.set(0, 0.8, -15.5); S.add(stage); REF.stageY = 1.6;
    for (let i = 0; i < 3; i++) { const st = rbm(5, 0.53, 1.0, sm("#7a4c22"), 0.03); st.position.set(0, 0.27 + i * 0.53, -10.5 - i * 0.33 + 1.0); st.scale.y = 1; S.add(st); }
    const ban = mesh(new THREE.PlaneGeometry(16, 3), sm("#fff", { map: cvTex(768, 144, (g, w, h) => { g.fillStyle = "#1f3f9a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f3c623"; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#fff"; g.font = "bold 74px sans-serif"; g.textAlign = "center"; g.fillText("FORMATURA 2026 🎓", w / 2, 98); }) }), false); ban.position.set(0, 10.5, -19.95); S.add(ban);
    for (const x of [-9.5, 9.5]) { const cur = mesh(new THREE.BoxGeometry(3, 12, 0.4), sm("#b01f2e", { roughness: 0.9 })); cur.position.set(x, 7.6, -19.6); S.add(cur); }
    REF.podium = rbm(2.2, 3.4, 1.6, sm("#5a3a22"), 0.1); REF.podium.position.set(6, 1.6 + 1.7, -15); S.add(REF.podium);
    REF.hallChairs = [];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { const x = k < 3 ? -11 + k * 3.5 : 4 + (k - 3) * 3.5, z = -3 + r * 4.6; const ch = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x, z, ry: Math.PI }); REF.hallChairs.push(ch); }
    { const sgn = mesh(new THREE.PlaneGeometry(1.8, 0.6), sm("#fff", { map: signT("PAI", "#ffffff", "#1d2a5a") }), false); sgn.position.set(-4.0, 4.6, -3 + 1.05); S.add(sgn); REF.reservedX = -4; REF.reservedZ = -3; }
    for (let i = 0; i < 3; i++) ceilingLight(S, 0, -12 + i * 12, 15);
    lamp(S, 0, 12, -14, "#fff1d6", 140, 40, ["day", "morning", "night"]);
    for (const x of [-12, 12]) model(S, "pottedPlant", { h: 5.5, x, z: -18 });
  }

}
// ---------------- lighting presets ----------------
const OUTDOOR = { town: 1, beach: 1, field: 1 };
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
const X = { town: 0, house: 300, bed: 500, office: 900, beach: 1300, field: 1700, hall: 2100 };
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
function giveMop(ch) {
  const g = new THREE.Group(); const st = mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 10), sm("#c9a26b")); st.position.y = -1.6; g.add(st);
  const hd = mesh(new THREE.BoxGeometry(1.2, 0.25, 0.4), sm("#3d7bd9")); hd.position.y = -3.9; g.add(hd);
  g.position.set(0, -2.0, 0.2); ch.arms[1].add(g); ch.extras.mop = g; g.visible = false; }
const HAPPYT = { eyes: "happy", mouth: "smile", tears: 0.7 };
const ZIP = { eyes: "open", mouth: "flat" };// ---------------- shared helpers for the Brazilian episodes ----------------
const KS = 0.78;
const TEARS = { eyes: "sad", mouth: "wobble", tears: 0.8, brows: "sad" };
const SAD = { eyes: "sad", mouth: "frown", brows: "sad" };
const ANGRY = { eyes: "squint", mouth: "open", brows: "angry" };
const FLAT = { eyes: "open", mouth: "flat" };
const SMILE = { eyes: "open", mouth: "smile" };
const JOY = { eyes: "happy", mouth: "grin" };
function hugPose(a, b) { a.arms[0].rotation.set(-1.5, 0, 0.3); a.arms[1].rotation.set(-1.5, 0, -0.3); b.arms[0].rotation.set(-1.35, 0, 0.32); b.arms[1].rotation.set(-1.35, 0, -0.32); }
function crossArms(ch) { ch.arms[0].rotation.set(-1.25, 0, 0.75); ch.arms[1].rotation.set(-1.25, 0, -0.75); }
function wave(ch, t, side = 1) { ch.arms[side > 0 ? 1 : 0].rotation.set(-2.7, 0, (side > 0 ? -0.35 : 0.35) + Math.sin(t * 10) * 0.3); }
function lieDown(ch, set, x, y, z, s) { put(ch, set, x, y, z, 0, s); ch.root.rotation.set(-Math.PI / 2, 0, 0); }
function sitBed(ch, s, x = -4, z = -4.6, ry = 0) { put(ch, "bed", x, REF.mattress + 0.47 * s - 2 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; }
function pageTex(lines, opt = {}) {
  return cvTex(512, 700, (g, w, h) => {
    g.fillStyle = opt.bg || "#f6efd9"; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(140,110,60,0.10)"; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % w, (i * 61) % h, 18, 10);
    g.strokeStyle = "rgba(80,120,200,0.25)"; g.lineWidth = 2; for (let y = 120; y < h - 30; y += 52) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
    g.strokeStyle = "rgba(220,60,60,0.35)"; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, h); g.stroke();
    let y = 108;
    for (const [t, s, c, shake] of lines) {
      g.fillStyle = c || "#1d2a5a"; g.font = `italic bold ${s}px Georgia, serif`;
      if (shake) { let x = 84; for (let k = 0; k < t.length; k++) { g.save(); g.translate(x, y + Math.sin(k * 2.3) * 3); g.rotate(Math.sin(k * 1.7) * 0.08); g.fillText(t[k], 0, 0); g.restore(); x += g.measureText(t[k]).width; } }
      else g.fillText(t, 84, y);
      y += s + 24;
    }
  });
}
const PAGE = prop(mesh(new THREE.BoxGeometry(1.6, 2.2, 0.01), [sm("#f6efd9"), sm("#f6efd9"), sm("#f6efd9"), sm("#f6efd9"), new THREE.MeshBasicMaterial({ color: "#e8e2d2", toneMapped: false }), sm("#f6efd9")], false));
function showPage(tex, set, x, y, z, ry = 0) { PAGE.visible = true; PAGE.material[4].map = tex; PAGE.material[4].needsUpdate = true; PAGE.position.set(X[set] + x, y + 0.02, z); PAGE.rotation.set(-Math.PI / 2, 0, ry); }
function pageCam(set, x, y, z, d0 = 4.4, d1 = 3.7) { return C(set, [x, y + d0, z + d0 * 0.3], [x, y, z - 0.05], [x, y + d1, z + d1 * 0.3], [x, y, z - 0.05]); }
const NOTEBOOK = prop(new THREE.Group());
{ const cov = rbm(1.7, 0.16, 2.3, sm("#7a4a2a", { roughness: 0.8 }), 0.04); cov.position.y = 0.08; NOTEBOOK.add(cov); const pg = mesh(new THREE.BoxGeometry(1.6, 0.12, 2.2), sm("#f6efd9"), false); pg.position.set(0.04, 0.08, 0); NOTEBOOK.add(pg); const band = mesh(new THREE.BoxGeometry(1.72, 0.17, 0.12), sm("#3a2416"), false); band.position.set(0, 0.08, -0.6); NOTEBOOK.add(band); }
// golden particles flowing from A to B
const GLOW = Array.from({ length: 18 }, () => prop(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffd25a", toneMapped: false, transparent: true, opacity: 0.95 }))));
const GLOWL = prop(new THREE.PointLight("#ffcc55", 0, 9, 1.5));
function glowFlow(A, B, t) { for (let i = 0; i < GLOW.length; i++) { const k = (i / GLOW.length + t * 0.55) % 1; const g = GLOW[i]; g.visible = true; g.position.copy(A).lerp(B, k); g.position.y += Math.sin(k * Math.PI) * 0.35 + Math.sin(t * 6 + i) * 0.05; g.scale.setScalar(0.7 + Math.sin(t * 9 + i) * 0.3); } GLOWL.visible = true; GLOWL.intensity = 25; GLOWL.position.copy(A).lerp(B, 0.5); }
// wrist counter (passos) — a plane on the forearm
const WRIST_T = new Map();
function wristTex(n, col = "#ff3b30") { const k = n + col; if (!WRIST_T.has(k)) WRIST_T.set(k, cvTex(160, 96, (g, w, h) => { g.fillStyle = "#111"; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 22); g.fill(); g.fillStyle = col; g.font = `bold ${Math.min(64, Math.floor(250 / String(n).length))}px monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), w / 2, h / 2 + 4); })); return WRIST_T.get(k); }
function addWrist(ch) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.54), new THREE.MeshBasicMaterial({ map: wristTex(0), toneMapped: false, transparent: true })); m.position.set(0, -1.45, 0.5); ch.arms[1].add(m); ch.extras.wrist = m; m.visible = false; return m; }
function setWrist(ch, n, col) { const m = ch.extras.wrist; m.visible = true; m.material.map = wristTex(n, col); }
// bicycle
const BIKE = prop(new THREE.Group());
{ const fm = sm("#e53935", { roughness: 0.35 }), tm = sm("#222"); for (const z of [-1.3, 1.3]) { const w_ = mesh(new THREE.TorusGeometry(0.85, 0.09, 8, 28), tm); w_.position.set(0, 0.9, z); w_.rotation.y = Math.PI / 2; BIKE.add(w_); }
  for (const [a, b] of [[[0, 0.9, -1.3], [0, 1.9, 0.2]], [[0, 1.9, 0.2], [0, 0.9, 1.3]], [[0, 0.9, -1.3], [0, 1.0, 0.0]], [[0, 1.0, 0.0], [0, 1.9, 0.2]], [[0, 1.9, 0.2], [0, 2.4, 1.1]]]) { const A = V(...a), B = V(...b); const c_ = mesh(new THREE.CylinderGeometry(0.07, 0.07, A.distanceTo(B), 8), fm); c_.position.copy(A).add(B).multiplyScalar(0.5); c_.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); BIKE.add(c_); }
  const hb = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), tm); hb.rotation.z = Math.PI / 2; hb.position.set(0, 2.4, 1.1); BIKE.add(hb); const st = rbm(0.4, 0.15, 0.7, tm, 0.05); st.position.set(0, 2.05, -0.1); BIKE.add(st); }
// suitcase
const SUITCASE = prop(rbm(1.3, 1.7, 0.6, sm("#e0662e", { roughness: 0.4 }), 0.1));
// TV screens
const tvTex = (draw) => cvTex(512, 288, draw);
RESETS.push(() => { if (REF.tvScr) REF.tvScr.material.map = REF.tvDefault; PAGE.material[4].needsUpdate = true; GLOWL.intensity = 0; });
// band-aid for scrapes
const BANDAID = prop(rbm(0.5, 0.2, 0.06, sm("#f2c49a"), 0.04));
// one-line bubble helpers
const B = (who, text, at, o = {}) => ({ who, text, at, size: 44, ...o });
const BP = (pos, text, at, o = {}) => ({ pos, text, at, size: 44, ...o });
// camera looking at a character's wrist counter
function wristCam(ch, d = 1.6, up = 0.5, side = 0) { return (u) => { const p = V(0, 0, 0); ch.extras.wrist.getWorldPosition(p); const a = ch.root.rotation.y + side; return { pos: p.clone().add(V(Math.sin(a) * d, up, Math.cos(a) * d)), look: p }; }; }
const BALL = prop(new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), sm("#fff", { roughness: 0.4, map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; for (let i = 0; i < 10; i++) { const x = (i % 5) * 52 + 20 + (i > 4 ? 26 : 0), y = i > 4 ? 90 : 36; g.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); } g.fill(); } }) })));
function handPos(ch, i) { ch.root.updateMatrixWorld(true); return ch.arms[i].localToWorld(V(0, -1.9, 0.1)); }
function sitGround(ch, set, x, z, ry, s = 1) { put(ch, set, x, (0.47 - 2) * s + 0.35 * s, z, ry, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2; }
// ===== FESSE-SUR-MER (version française) — beach town inside Chloé; her butt dive floods it, Lucas saves it =====
const KEEP_CASE = new Set(["chloé", "lucas", "fesse-sur-mer", "fesse-sur-mer?"]);
window.KIDNAME = "LUCAS";
X.ext = 3000; OUTDOOR.ext = 1;
const GS = 30;
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const yas = addCh(makeChar({ skin: "#c98f63", hair: "long", hairColor: "#5a2e14", lashes: true, shirtColor: "#f4c430", sleeves: "short", pants: "#3f6fb8", shoes: "#ffffff", seed: 901 }));
yas.free = true;
const caio = addCh(makeChar({ skin: "#8a5a3a", hair: "curly", hairColor: "#1e120a", shirtColor: "#2e86de", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 902 }));
const avo = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#1e120a", shirtColor: "#1f7ab0", sleeves: "long", pants: "#34495e", shoes: "#5a3a2a", seed: 903 }));
const pref = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#555", shirtColor: "#2c3e50", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 904 }));
const prefC = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#555", shirtColor: "#f0c49a", sleeves: "short", pants: "#f0c49a", shoes: "#111", seed: 904 }));
const p1 = addCh(makeChar({ skin: "#f0c49a", hair: "long", hairColor: "#e0b060", lashes: true, shirtColor: "#e84393", pants: "#2c3e50", shoes: "#fff", seed: 905 }));
const p2 = addCh(makeChar({ skin: "#6f4a32", hair: "curly", hairColor: "#111", shirtColor: "#27ae60", pants: "#7f8c8d", shoes: "#fff", seed: 906 }));
const p3 = addCh(makeChar({ skin: "#c48a5e", hair: "slick", hairColor: "#2a1a0e", shirtColor: "#9b59b6", sleeves: "long", pants: "#34495e", shoes: "#2a1a0a", seed: 907 }));
const p4 = addCh(makeChar({ skin: "#e0ac7e", hair: "bun", hairColor: "#8a4a2a", lashes: true, shirtColor: "#f1c40f", pants: "#2c3e50", shoes: "#fff", seed: 908 }));
const p5 = addCh(makeChar({ skin: "#8a5a3a", hair: "short", hairColor: "#111", shirtColor: "#e74c3c", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 909 }));
const PEOPLE = [p1, p2, p3, p4, p5];
// ---------- extras ----------
const jeansM = sm("#3f6fb8", { roughness: 0.7 });
{ const G = new THREE.Group();
  for (const s of [-1, 1]) { const ck = mesh(new THREE.SphereGeometry(0.62, 28, 20), jeansM); ck.position.set(s * 0.52, -0.42, -0.3); ck.scale.set(1, 1, 0.8); G.add(ck);
    const pk = rbm(0.42, 0.42, 0.04, sm("#2f5a9a"), 0.03); pk.position.set(s * 0.55, -0.2, -0.79); pk.rotation.x = 0.35; G.add(pk); }
  const ringT = cvTex(256, 256, (g, w, h) => { for (let i = 9; i >= 0; i--) { g.fillStyle = i % 2 ? "#ff3d9a" : "#5a0a3a"; g.beginPath(); g.arc(w / 2, h / 2, (i + 1) * 12.8, 0, 7); g.fill(); } g.fillStyle = "#14000c"; g.beginPath(); g.arc(w / 2, h / 2, 18, 0, 7); g.fill(); });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), new THREE.MeshBasicMaterial({ map: ringT, toneMapped: false })); disc.position.set(0, -0.45, -0.74); disc.rotation.y = Math.PI; G.add(disc);
  const tor = mesh(new THREE.TorusGeometry(0.31, 0.045, 12, 40), sm("#f3c24a", { metalness: 0.8, roughness: 0.25, emissive: "#6a4a00", emissiveIntensity: 0.4 })); tor.position.set(0, -0.45, -0.76); G.add(tor);
  const bulbM = new THREE.MeshBasicMaterial({ color: "#fff6c8", toneMapped: false });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), bulbM); b.position.set(Math.cos(a) * 0.31, -0.45 + Math.sin(a) * 0.31, -0.81); G.add(b); }
  addExtra(yas, "butt", G, yas.hips); }
{ const hatT = cvTex(64, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ff7eb3" : "#5fd3ff"; g.fillRect(0, i * 16, w, 16); } });
  const H = mesh(new THREE.ConeGeometry(0.45, 1.2, 20), sm("#fff", { map: hatT })); H.position.set(0.3, 1.9, 0); H.rotation.z = -0.25; const pom = mesh(new THREE.SphereGeometry(0.14, 10, 8), sm("#ffd23f")); pom.position.y = 0.62; H.add(pom); addExtra(yas, "party", H); }
function topHat() { const g = new THREE.Group(); const br = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24), sm("#111")); g.add(br); const cr = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 24), sm("#151515")); cr.position.y = 0.45; g.add(cr); const band = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.16, 24), sm("#c0392b")); band.position.y = 0.12; g.add(band); return g; }
{ const h = topHat(); h.position.set(0, 1.55, 0); addExtra(pref, "hat", h); const h2 = topHat(); h2.position.set(0, 1.55, 0); addExtra(prefC, "hat", h2); }
{ const cT = cvTex(128, 64, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53935"; g.font = "22px sans-serif"; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) g.fillText("♥", 8 + i * 30 + j * 14, 24 + j * 28); });
  const cu = rbm(2.08, 0.75, 1.08, sm("#fff", { map: cT }), 0.08); cu.position.set(0, -0.2, 0); addExtra(prefC, "cueca", cu, prefC.hips); }
// ---------- the shopping ----------
const SHOP = prop(new THREE.Group());
{ const b = rbm(16, 11, 10, sm("#f8c7d8"), 0.2); b.position.y = 5.5; SHOP.add(b); const rf = rbm(16.6, 0.6, 10.6, sm("#e84393"), 0.1); rf.position.y = 11.2; SHOP.add(rf);
  const sg = mesh(new THREE.PlaneGeometry(11, 2), sm("#fff", { map: signT("SHOPPING", "#e84393", "#ffffff") }), false); sg.position.set(0, 9.2, 5.06); SHOP.add(sg);
  const gl = mesh(new THREE.PlaneGeometry(12, 6), glassDay, false); gl.position.set(0, 3.2, 5.04); SHOP.add(gl);
  const shT = cvTex(256, 128, (g, w, h) => { g.fillStyle = "#a9b0b8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a9098"; for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 3); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 70, h / 2 - 22, 140, 44); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText("FERMÉ", w / 2, h / 2 + 10); });
  const shut = mesh(new THREE.BoxGeometry(12.4, 6.4, 0.2), sm("#fff", { map: shT, metalness: 0.3 })); shut.position.set(0, 9.6, 5.2); SHOP.add(shut); SHOP.userData.shut = shut; }
function shop(x, y, z, closeK = 0) { SHOP.visible = true; SHOP.position.set(X.town + x, y, z); SHOP.rotation.set(0, 0, 0); const k_ = clamp(closeK, 0, 1); SHOP.userData.shut.scale.y = Math.max(k_, 0.001); SHOP.userData.shut.position.y = 6.4 - 3.2 * k_; }
// ---------- debris + wind ----------
const DEB = Array.from({ length: 36 }, (_, i) => prop(i % 3 === 0 ? rbm(1.2, 1.0, 1.2, sm(["#b8743a", "#e74c3c", "#3498db"][i % 3]), 0.05) : mesh(new THREE.PlaneGeometry(0.9, 0.6), sm(["#2ecc71", "#f1c40f", "#ffffff", "#e67e22"][i % 4], { side: THREE.DoubleSide }), false)));
const streakM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, depthWrite: false });
const STREAKS = Array.from({ length: 26 }, () => prop(new THREE.Mesh(new THREE.BoxGeometry(5, 0.08, 0.08), streakM)));
function wind(t, cx, cz, sp = 30, span = 30, yMax = 12) { STREAKS.forEach((s, i) => { s.visible = true; const ph = (t * sp + i * 13.7) % (span * 2); s.position.set(X.town + cx - span + ph, 1 + ((i * 3.7) % yMax), cz - 8 + ((i * 5.3) % 16)); s.scale.x = 0.6 + (i % 4) * 0.3; }); }
function vortex(t, cx, cz, k = 1) { DEB.forEach((d, i) => { d.visible = true; const r = (2 + (i % 7) * 1.9) * k, a = t * (3.5 - (i % 5) * 0.3) + i * 1.7, y = ((i * 1.3 + t * 4) % 22); d.position.set(X.town + cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); d.rotation.set(t * 5 + i, t * 3 + i * 0.5, i); }); }
// ---------- pots ----------
function mkPot() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(1, 0.9, 1.1, 28), sm("#3b3b3f", { metalness: 0.5, roughness: 0.4 })); b.position.y = 0.55; g.add(b);
  const f = mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.05, 28), sm("#3a1d12", { roughness: 0.6 })); f.position.y = 1.03; g.add(f);
  for (let i = 0; i < 12; i++) { const s = mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 8, 6), sm(["#a0402a", "#6a2a14", "#e0b070"][i % 3])); s.position.set(Math.cos(i * 2.4) * (0.2 + (i % 4) * 0.17), 1.07, Math.sin(i * 2.4) * (0.2 + (i % 4) * 0.17)); g.add(s); }
  for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 12), sm("#222")); h.position.set(s * 1.05, 0.85, 0); h.rotation.y = Math.PI / 2; g.add(h); }
  return g; }
const POTG = prop(mkPot());
const POTS = Array.from({ length: 5 }, () => prop(mkPot()));
function holdPot(ch, P, sc, ax = -1.25, az = 0.32) { ch.arms[0].rotation.set(ax, 0, az); ch.arms[1].rotation.set(ax, 0, -az); ch.root.updateMatrixWorld(true); const a = handPos(ch, 0), b = handPos(ch, 1); const r = a.distanceTo(b) / 2 * (sc || 1); P.visible = true; P.scale.set(r, r * 0.8, r); P.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, -0.55 * r, 0)); }
// ---------- cars ----------
function mkCar(col) { const g = new THREE.Group(); const b = rbm(4.2, 1.8, 8, sm(col, { roughness: 0.35, metalness: 0.2 }), 0.4); b.position.y = 1.5; g.add(b); const cb = rbm(3.6, 1.5, 4.2, sm("#dfe9f2", { roughness: 0.1, metalness: 0.3 }), 0.3); cb.position.set(0, 3.0, -0.6); g.add(cb);
  for (const x of [-2.1, 2.1]) for (const z of [-2.6, 2.6]) { const w = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 14), sm("#1d1d1f")); w.rotation.z = Math.PI / 2; w.position.set(x, 0.75, z); g.add(w); }
  const hl = new THREE.MeshBasicMaterial({ color: "#fff8d0", toneMapped: false }); for (const x of [-1.3, 1.3]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 10), hl); l.position.set(x, 1.6, 4.02); g.add(l); } return g; }
const CARS = ["#e74c3c", "#2ecc71", "#f1c40f", "#3498db", "#ecf0f1", "#9b59b6", "#e67e22", "#1abc9c"].map((c_) => prop(mkCar(c_)));
// ---------- the outside world (built after the base sets) ----------
const ROAD = { a: V(0, 1.2, -420), b: V(0, 37.6, -26) };
const DOME = {
  day: cvTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#d9708e"); gr.addColorStop(0.3, "#f2a3b3"); gr.addColorStop(0.5, "#ffd9c4"); gr.addColorStop(1, "#ffd0b8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(170,60,90,0.25)"; g.lineWidth = 6; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(0, 40 + i * 42); g.bezierCurveTo(w * 0.3, 10 + i * 42, w * 0.7, 80 + i * 42, w, 40 + i * 42); g.stroke(); }
    let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 70; i++) { const x = r() * w, y = 40 + r() * 400; g.fillStyle = "rgba(255,240,170,0.95)"; g.beginPath(); g.arc(x, y, 3 + r() * 3, 0, 7); g.fill(); g.strokeStyle = "rgba(120,60,40,0.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y - 18); g.stroke(); } }),
  night: cvTex(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1e0618"); gr.addColorStop(0.35, "#3e0f2e"); gr.addColorStop(0.5, "#6a2446"); gr.addColorStop(1, "#3a1428"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 70; i++) { const x = r() * w, y = 40 + r() * 400; g.fillStyle = "rgba(255,210,120,0.95)"; g.beginPath(); g.arc(x, y, 3 + r() * 3, 0, 7); g.fill(); } }),
};
const inside = (mode = "day") => { SETS.town.userData.sky.material.map = mode === "night" ? DOME.night : DOME.day; };
let TOWNB = [];
const _BS0 = buildSets;
buildSets = async function () {
  await _BS0();
  TOWNB = SETS.town.children.filter((g) => g.isGroup && Math.abs(Math.abs(g.position.x) - 11) < 0.01);
  const S = addSet("ext", X.ext); addSky(S);
  const gr = mesh(new THREE.PlaneGeometry(900, 900), sm("#79bf55", { roughness: 0.95 }), false); gr.rotation.x = -Math.PI / 2; S.add(gr);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const h = mesh(new THREE.SphereGeometry(70, 20, 12), sm(i % 2 ? "#6aae4a" : "#86c95e", { roughness: 0.95 }), false); h.scale.set(1.6, 0.5, 1); h.position.set(Math.cos(a) * 380, -8, Math.sin(a) * 380); h.rotation.y = -a; S.add(h); }
  let s = 31; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const walls = ["#f6e7c8", "#ffd9b0", "#f7d0d8", "#cfe3f7", "#fff3c4", "#e6dcf4"].map((c_) => sm(c_, { roughness: 0.85 })), roofM = sm("#d9653b", { roughness: 0.7 }), roofM2 = sm("#c0503a", { roughness: 0.7 });
  const hb = new THREE.BoxGeometry(1, 1, 1), hr = new THREE.ConeGeometry(0.78, 0.6, 4);
  for (let i = 0; i < 420; i++) { const x = (r() * 2 - 1) * 330, z = -390 + r() * 700; if (Math.abs(x) < 16 && z < -10) continue; if (Math.abs(x) < 60 && Math.abs(z) < 40) continue;
    const w = 7 + r() * 4, h = 5 + r() * 3, d = 7 + r() * 4; const b = mesh(hb, walls[i % walls.length]); b.scale.set(w, h, d); b.position.set(x, h / 2, z); b.rotation.y = r() * 0.6; S.add(b);
    const rf = mesh(hr, i % 3 ? roofM : roofM2); rf.scale.set(w, h * 0.9, d); rf.position.set(x, h + h * 0.27, z); rf.rotation.y = b.rotation.y + Math.PI / 4; S.add(rf); }
  const leaf = sm("#4f9a3a", { roughness: 0.8 }), trunk = sm("#7a4a2a");
  for (let i = 0; i < 160; i++) { const x = (r() * 2 - 1) * 340, z = -390 + r() * 700; if (Math.abs(x) < 16 && z < -10) continue; if (Math.abs(x) < 60 && Math.abs(z) < 40) continue; const k = 3 + r() * 3; const tk = mesh(new THREE.CylinderGeometry(0.4 * k / 3, 0.5 * k / 3, k, 6), trunk); tk.position.set(x, k / 2, z); S.add(tk); const lf = mesh(new THREE.IcosahedronGeometry(k * 0.9, 0), leaf); lf.position.set(x, k * 1.5, z); S.add(lf); }
  // viaduct
  const A = ROAD.a, Bp = ROAD.b, L = A.distanceTo(Bp), ang = Math.atan2(Bp.y - A.y, Bp.z - A.z);
  const deck = new THREE.Group(); deck.position.copy(A).add(Bp).multiplyScalar(0.5); deck.rotation.x = -ang; S.add(deck);
  const asphalt = cvTex(64, 512, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3c623"; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 2, y, 4, 34); }); asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(1, 8);
  const dk = mesh(new THREE.BoxGeometry(12, 1.2, L), [sm("#9aa0a6"), sm("#9aa0a6"), sm("#fff", { map: asphalt }), sm("#9aa0a6"), sm("#9aa0a6"), sm("#9aa0a6")]); dk.position.y = -0.6; deck.add(dk);
  const railT = cvTex(512, 32, (g, w, h) => { for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e53935"; g.fillRect(i * 16, 0, 16, h); } }); railT.wrapS = THREE.RepeatWrapping; railT.repeat.set(12, 1);
  for (const sx of [-6.2, 6.2]) { const rl = mesh(new THREE.BoxGeometry(0.4, 1.4, L), [sm("#fff", { map: railT }), sm("#fff", { map: railT }), sm("#ddd"), sm("#ddd"), sm("#ddd"), sm("#ddd")]); rl.position.set(sx, 0.7, 0); deck.add(rl); }
  for (let z = A.z + 20; z < Bp.z - 20; z += 32) { const y = A.y + (Bp.y - A.y) * ((z - A.z) / (Bp.z - A.z)); if (y < 3) continue; const p = mesh(new THREE.CylinderGeometry(1.4, 1.8, y, 12), sm("#e8e2d6")); p.position.set(0, y / 2 - 1, z); S.add(p); }
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false });
  for (let k = 0.08; k < 0.96; k += 0.07) for (const sx of [-6.6, 6.6]) { const P = A.clone().lerp(Bp, k); const pole = mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), sm("#333")); pole.position.set(sx, P.y + 3, P.z); S.add(pole); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), lampM); lb.position.set(sx * 0.9, P.y + 6, P.z); S.add(lb); }
  // the tunnel (far below the ground, only seen from inside)
  const T = new THREE.Group(); T.position.set(0, -300, 0); S.add(T);
  const tT = cvTex(64, 256, (g, w, h) => { g.fillStyle = "#2a0420"; g.fillRect(0, 0, w, h); const gr2 = g.createLinearGradient(0, 0, 0, h); gr2.addColorStop(0, "rgba(255,60,160,0)"); gr2.addColorStop(0.5, "rgba(255,80,180,0.95)"); gr2.addColorStop(1, "rgba(255,60,160,0)"); g.fillStyle = gr2; g.fillRect(0, h * 0.42, w, h * 0.16); g.fillStyle = "rgba(255,200,240,0.9)"; g.fillRect(0, h * 0.49, w, h * 0.02); });
  tT.wrapS = tT.wrapT = THREE.RepeatWrapping; tT.repeat.set(1, 14);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 300, 32, 1, true), new THREE.MeshBasicMaterial({ map: tT, side: THREE.BackSide, toneMapped: false })); tube.rotation.x = Math.PI / 2; T.add(tube);
  const tr = mesh(new THREE.BoxGeometry(9, 0.6, 300), sm("#fff", { map: asphalt, emissive: "#220010", roughness: 0.6 }), false); tr.position.y = -7.2; T.add(tr);
  for (let z = -140; z < 140; z += 12) for (const sx of [-1, 1]) { const lb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), lampM); lb.position.set(sx * 6.6, 3, z); T.add(lb); }
  const endD = new THREE.Mesh(new THREE.CircleGeometry(10, 32), new THREE.MeshBasicMaterial({ color: "#fff0f6", toneMapped: false })); endD.position.z = 149; endD.rotation.y = Math.PI; T.add(endD);
  // giant sofa
  const SO = new THREE.Group(); SO.visible = false; S.add(SO); REF.sofaG = SO; const red = sm("#c0392b", { roughness: 0.8 });
  const seat = rbm(7.2, 1.1, 3.0, red, 0.25); seat.position.set(0, 0.55, 0); SO.add(seat); const back = rbm(7.2, 2.6, 0.9, red, 0.25); back.position.set(0, 1.9, -1.2); SO.add(back);
  for (const sx of [-3.4, 3.4]) { const arm = rbm(0.8, 1.9, 3.0, red, 0.25); arm.position.set(sx, 1.0, 0); SO.add(arm); }
  SO.scale.setScalar(GS);
};
function extCommon() { key.castShadow = false; }
RESETS.push(() => { key.castShadow = true; for (const g of TOWNB) { g.rotation.z = 0; g.scale.y = 1; } SHOP.rotation.set(0, 0, 0); if (REF.sofaG) REF.sofaG.visible = false; });
function roadAt(k) { return ROAD.a.clone().lerp(ROAD.b, k).add(V(X.ext, 0, 0)); }
const ROADANG = Math.atan2(ROAD.b.y - ROAD.a.y, ROAD.b.z - ROAD.a.z);
function trafficRoad(t, sp = 0.05, n = 8, k0 = 0) { CARS.slice(0, n).forEach((cc, i) => { const k = (k0 + i / n + t * sp) % 1; cc.visible = true; const p = roadAt(k); cc.position.copy(p).add(V((i % 2 ? -2.6 : 2.6), 0, 0)); cc.rotation.set(-ROADANG, 0, 0); cc.scale.setScalar(1); }); }
function trafficTunnel(t) { CARS.forEach((cc, i) => { cc.visible = true; cc.position.set(X.ext + (i % 2 ? -2.4 : 2.4), -306.9, -120 + i * 26 + t * 60); cc.rotation.set(0, 0, 0); }); }
function yasStand(x = 0, z = 0, ry = 0) { put(yas, "ext", x, 0, z, ry, GS); }
function yasSit(k, ry = 0) { const seatTop = 1.1 * GS; const y = lerp(0, seatTop + (0.47 - 2) * GS, k); put(yas, "ext", 0, y, -0.4 * GS * k, ry, GS); yas.legs[0].rotation.x = yas.legs[1].rotation.x = -Math.PI / 2 * k; REF.sofaG.visible = true; REF.sofaG.position.set(0, 0, -0.5 * GS); REF.sofaG.rotation.y = ry; }
function shake(cam, amp, t0 = 0) { return (u) => { const m = cam(u); const k = amp; m.pos.add(V(Math.sin(u * 97 + t0) * k, Math.sin(u * 131 + 1 + t0) * k, 0)); return m; }; }
function wobble(t, k = 1) { TOWNB.forEach((g, i) => { g.rotation.z = Math.sin(t * 9 + i * 0.8) * 0.07 * k; g.scale.y = 1 + Math.sin(t * 9 + i * 0.8 + 1.2) * 0.08 * k; }); }

// ===================== FESSE-SUR-MER: the bay town (beach, port, lighthouse) =====================
X.bay = 3600; OUTDOOR.bay = 1;
for (const ch of CH) ch.free = true;
const WATERM = sm("#2f8fd0", { transparent: true, opacity: 0.8, roughness: 0.08, metalness: 0.15, emissive: "#0a3a66", emissiveIntensity: 0.25 });
const FLOOD = prop(mesh(new THREE.PlaneGeometry(420, 420, 1, 1), WATERM, false)); FLOOD.rotation.x = -Math.PI / 2;
function flood(h) { FLOOD.visible = true; FLOOD.position.set(X.bay, h, 0); FLOOD.rotation.set(-Math.PI / 2, 0, 0); }
// lighthouse lantern
const LAMPM = new THREE.MeshBasicMaterial({ color: "#9a9a88", toneMapped: false });
const BEAM = prop(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 9, 70, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6b0", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
const FAROL = V(36, 0, -80), FTOP = 30;
function farol(on, t) { LAMPM.color.set(on ? "#fff8c0" : "#9a9a88"); if (on) { BEAM.visible = true; BEAM.position.set(X.bay + FAROL.x, FTOP + 1.5, FAROL.z); BEAM.rotation.set(0, t * 1.6, Math.PI / 2); BEAM.translateY(-35); } }
RESETS.push(() => { LAMPM.color.set("#9a9a88"); BEAM.rotation.set(0, 0, 0); FLOOD.rotation.set(-Math.PI / 2, 0, 0); });
// palm
function mkPalm(k = 1) { const p = new THREE.Group(); p.scale.setScalar(k);
  for (let i = 0; i < 9; i++) { const s_ = mesh(new THREE.CylinderGeometry(0.42 - i * 0.02, 0.5 - i * 0.02, 1.4, 10), sm(i % 2 ? "#9a7046" : "#86603a")); s_.position.set(i * 0.12, 0.7 + i * 1.35, 0); p.add(s_); }
  for (let i = 0; i < 7; i++) { const pv = new THREE.Group(); pv.position.set(1.1, 12.6, 0); pv.rotation.y = (i / 7) * Math.PI * 2; p.add(pv); const lf = mesh(new THREE.ConeGeometry(0.9, 6.5, 4), sm(i % 2 ? "#2e9a4a" : "#3cb35a", { flatShading: true })); lf.scale.set(1, 1, 0.25); lf.rotation.z = -Math.PI / 2 - 0.4; lf.position.set(2.9, -1.1, 0); pv.add(lf); }
  return p; }
// small fishing boat
function mkBoat(col) { const g = new THREE.Group(); const h = rbm(3.2, 1.6, 8, sm(col, { roughness: 0.5 }), 0.5); h.position.y = 0.6; g.add(h); const d = rbm(2.8, 0.15, 7.4, sm("#c8a06a"), 0.05); d.position.y = 1.4; g.add(d);
  const cab = rbm(2.2, 1.8, 2.4, sm("#ffffff"), 0.15); cab.position.set(0, 2.4, -1.2); g.add(cab); const m = mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 6), sm("#ddd")); m.position.set(0, 4, 1.5); g.add(m); return g; }
// Davi's bottle boat
const bottleM = [sm("#9fe0c0", { transparent: true, opacity: 0.75, roughness: 0.1 }), sm("#a8d8ff", { transparent: true, opacity: 0.75, roughness: 0.1 }), sm("#e8f4ff", { transparent: true, opacity: 0.7, roughness: 0.1 })];
function mkBottleBoat() { const g = new THREE.Group(); const bg = new THREE.CapsuleGeometry(0.22, 0.9, 4, 10);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const b = mesh(bg, bottleM[(i + row) % 3], false); b.rotation.x = Math.PI / 2; b.position.set(s * (0.9 + row * 0.42), 0.3 + row * 0.12, -3.6 + i * 0.9); g.add(b); }
  const d = rbm(2.4, 0.18, 7.6, sm("#c8a06a"), 0.05); d.position.y = 0.7; g.add(d);
  const m = mesh(new THREE.CylinderGeometry(0.08, 0.1, 6, 8), sm("#8a5a2a")); m.position.set(0, 3.7, 0.6); g.add(m);
  const sT = cvTex(256, 256, (c_, w, h) => { c_.fillStyle = "#fff"; c_.fillRect(0, 0, w, h); c_.fillStyle = "#16a34a"; c_.fillRect(0, h * 0.78, w, h * 0.22); c_.fillStyle = "#1f4fd1"; c_.font = "bold 64px sans-serif"; c_.textAlign = "center"; c_.fillText("LUCAS", w * 0.42, h * 0.55); c_.font = "48px sans-serif"; c_.fillText("♻️", w * 0.42, h * 0.3); });
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 5); sh.lineTo(3, 0); sh.lineTo(0, 0);
  const sg = new THREE.ShapeGeometry(sh); { const uv = sg.attributes.uv, p = sg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3, p.getY(i) / 5); }
  const sl = mesh(sg, sm("#fff", { map: sT, side: THREE.DoubleSide }), false); sl.position.set(0.1, 1.0, 0.6); sl.rotation.y = -Math.PI / 2; g.add(sl);
  return g; }
const BBOAT = prop(mkBottleBoat());
const MINIB = Array.from({ length: 3 }, () => prop(mkBottleBoat()));
const OAR = prop(new THREE.Group()); { const s_ = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), sm("#8a5a2a")); OAR.add(s_); const bl = rbm(0.45, 0.9, 0.06, sm("#8a5a2a"), 0.02); bl.position.y = -1.7; OAR.add(bl); }
function boatAt(x, y, z, ry = 0, s = 1, t = 0) { BBOAT.visible = true; BBOAT.scale.setScalar(s); BBOAT.position.set(X.bay + x, y - 0.2 * s + Math.sin(t * 2.2) * 0.12, z); BBOAT.rotation.set(Math.sin(t * 1.7) * 0.03, ry, Math.sin(t * 2.1) * 0.04); BBOAT.updateMatrixWorld(true); }
const onBoat = (x, z) => BBOAT.localToWorld(V(x, 0.8, z));
function putOn(ch, x, z, ry, s = 1) { const p = onBoat(x, z); put(ch, "bay", p.x - X.bay, p.y, p.z, BBOAT.rotation.y + ry, s); }
// duck float
const DUCK = prop(new THREE.Group());
{ const y_ = sm("#ffd23f", { roughness: 0.35 }); const tr = mesh(new THREE.TorusGeometry(1.3, 0.55, 14, 28), y_); tr.rotation.x = Math.PI / 2; DUCK.add(tr);
  const hd = mesh(new THREE.SphereGeometry(0.7, 16, 12), y_); hd.position.set(0, 1.0, 1.5); DUCK.add(hd); const bk = mesh(new THREE.ConeGeometry(0.28, 0.6, 10), sm("#ff8a1f")); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.95, 2.25); DUCK.add(bk);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 8, 6), sm("#111")); e.position.set(s * 0.3, 1.25, 2.05); DUCK.add(e); } }
// fish
function mkFish(col) { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.5, 14, 10), sm(col, { roughness: 0.35 })); b.scale.set(1.6, 1, 0.5); g.add(b); const t_ = mesh(new THREE.ConeGeometry(0.4, 0.7, 4), sm(col)); t_.rotation.z = Math.PI / 2; t_.position.x = -1.0; g.add(t_); const e = mesh(new THREE.SphereGeometry(0.08, 6, 5), sm("#111")); e.position.set(0.5, 0.15, 0.22); g.add(e); return g; }
const FISH = Array.from({ length: 14 }, (_, i) => prop(mkFish(["#ff8a1f", "#ffd23f", "#3fb6e0", "#ff5fa2", "#7ad35a"][i % 5])));
// umbrellas for the rain
function mkUmb(col) { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), sm("#333")); p.position.y = 1.1; g.add(p); const cn = mesh(new THREE.ConeGeometry(1.4, 0.6, 12), sm(col)); cn.position.y = 2.3; g.add(cn); return g; }
const UMBS = ["#e74c3c", "#f1c40f", "#3498db"].map((c_) => prop(mkUmb(c_)));
const rainM = new THREE.MeshBasicMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.6, depthWrite: false });
const RAIN = Array.from({ length: 90 }, () => prop(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.4, 0.05), rainM)));
function rain(t, cx, cz, span = 24) { RAIN.forEach((r, i) => { r.visible = true; const y = 30 - ((t * 40 + i * 7.3) % 30); r.position.set(X.bay + cx + ((i * 13.37) % span) - span / 2, y, cz + ((i * 7.91) % span) - span / 2); }); }
// wave
const WAVE = prop(new THREE.Group());
{ const w = mesh(new THREE.CylinderGeometry(1, 1, 1, 40), sm("#1a5fa8", { roughness: 0.1, side: THREE.DoubleSide, emissive: "#062a55", emissiveIntensity: 0.3 }), false); w.rotation.z = Math.PI / 2; WAVE.add(w);
  const f = mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.02, 12), sm("#ffffff"), false); f.rotation.z = Math.PI / 2; f.position.set(0, 1, 0); WAVE.add(f); }
function bigWave(z, h, len = 200) { WAVE.visible = true; WAVE.position.set(X.bay, 0, z); WAVE.scale.set(len, h, h * 0.8); }
// splash
const SPL = Array.from({ length: 30 }, () => prop(mesh(new THREE.SphereGeometry(1, 10, 8), sm("#e8f6ff", { transparent: true, opacity: 0.85, roughness: 0.2 }), false)));
function splash(set, cx, cy, cz, k, R = 1) { if (k <= 0 || k >= 1) return; SPL.forEach((s, i) => { s.visible = true; const a = i * 2.39, sp = (0.6 + (i % 5) * 0.2) * R; const r = k * 30 * sp, y = Math.sin(k * Math.PI) * (20 + (i % 7) * 6) * R; s.position.set(X[set] + cx + Math.cos(a) * r, cy + y, cz + Math.sin(a) * r); s.scale.setScalar((2.5 + (i % 4)) * R * (1 - k * 0.6)); }); }
// drips
const DRIP = Array.from({ length: 10 }, () => prop(new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: "#bfe6ff", toneMapped: false }))));
function drips(ch, t) { const h = headC(ch); DRIP.forEach((d, i) => { d.visible = true; const k = (t * 1.4 + i / 10) % 1; d.position.set(h.x + Math.sin(i * 2.1) * 0.5 * ch.scale, h.y - 0.4 - k * 3.2 * ch.scale, h.z + Math.cos(i * 2.1) * 0.4 * ch.scale); }); }
// gondolas + regatta
function mkGondola() { const g = new THREE.Group(); const h = rbm(1.6, 0.8, 9, sm("#151515", { roughness: 0.3 }), 0.35); h.position.y = 0.3; g.add(h);
  for (const s of [-1, 1]) { const tip = mesh(new THREE.ConeGeometry(0.35, 2.2, 8), sm("#151515")); tip.position.set(0, 1.1, s * 4.6); tip.rotation.x = s * 0.5; g.add(tip); }
  const seat = rbm(1.3, 0.25, 1.6, sm("#c0392b"), 0.05); seat.position.set(0, 0.85, 0); g.add(seat); return g; }
const GONDS = Array.from({ length: 3 }, () => prop(mkGondola()));
function mkSail(col) { const g = new THREE.Group(); const h = rbm(2, 1, 6, sm("#ffffff"), 0.4); h.position.y = 0.3; g.add(h); const m = mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 6), sm("#ccc")); m.position.y = 5; g.add(m);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 8); sh.lineTo(4.4, 0); sh.lineTo(0, 0); const sl = mesh(new THREE.ShapeGeometry(sh), sm(col, { side: THREE.DoubleSide }), false); sl.position.set(0, 1.2, 0.1); sl.rotation.y = -Math.PI / 2; g.add(sl); return g; }
const SAILS = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71", "#ff5fa2", "#9b59b6", "#ff8a1f", "#1abc9c"].map((c_) => prop(mkSail(c_)));
const TAXI = prop(new THREE.Group()); { const b = mkBoat("#f3c623"); TAXI.add(b); const sg = mesh(new THREE.PlaneGeometry(2.2, 0.7), sm("#fff", { map: signT("TÁXI", "#111", "#f3c623") }), false); sg.position.set(0, 3.6, -1.2); sg.rotation.y = 0; TAXI.add(sg); const sg2 = sg.clone(); sg2.rotation.y = Math.PI; sg2.position.z = -1.22; TAXI.add(sg2); }
// sunglasses for Larissa
{ const G = new THREE.Group(); const lm = sm("#111", { roughness: 0.2, metalness: 0.4 }); for (const s of [-1, 1]) { const l = rbm(0.36, 0.22, 0.05, lm, 0.04); l.position.set(s * 0.22, 0.12, 0.52); G.add(l); } const br = rbm(0.16, 0.04, 0.04, lm, 0.01); br.position.set(0, 0.16, 0.53); G.add(br); addExtra(yas, "shades", G); }
// ---------- build the bay set ----------
let BAYB = [];
const _BS1 = buildSets;
buildSets = async function () {
  await _BS1();
  const S = addSet("bay", X.bay); addSky(S);
  const sandT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f3dca8"; g.fillRect(0, 0, w, h); let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(150,110,60,0.12)"; g.fillRect(r() * w, r() * h, 2, 2); } }, [60, 60]);
  const sand = mesh(new THREE.PlaneGeometry(420, 420), sm("#fff", { map: sandT, roughness: 0.95 }), false); sand.rotation.x = -Math.PI / 2; S.add(sand);
  const seaT = cvTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1f78c8"); gr.addColorStop(1, "#3fc2d8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; for (let i = 0; i < 12; i++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, i * 22 + Math.sin(x * 0.08 + i) * 4); g.stroke(); } }, [20, 8]);
  const sea = mesh(new THREE.PlaneGeometry(420, 200), sm("#fff", { map: seaT, roughness: 0.15, metalness: 0.1 }), false); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.06, -136); S.add(sea);
  const foam = mesh(new THREE.PlaneGeometry(420, 1.6), sm("#ffffff", { transparent: true, opacity: 0.85 }), false); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.08, -36.5); S.add(foam);
  // promenade + road
  const prom = mesh(new THREE.PlaneGeometry(420, 10), sm("#fff", { map: (() => { const t_ = cvTex(128, 128, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = ((x + y) % 2) ? "#f4f4f4" : "#222"; g.beginPath(); g.ellipse(x * 16 + 8, y * 16 + 8, 9, 9, 0, 0, 7); g.fill(); } }, [60, 2]); return t_; })(), roughness: 0.8 }), false); prom.rotation.x = -Math.PI / 2; prom.position.set(0, 0.04, -24); S.add(prom);
  const asph = mesh(new THREE.PlaneGeometry(420, 9), sm("#4a4d55", { roughness: 0.8 }), false); asph.rotation.x = -Math.PI / 2; asph.position.set(0, 0.05, -14.5); S.add(asph);
  for (let x = -200; x < 200; x += 8) { const l = mesh(new THREE.PlaneGeometry(4, 0.3), sm("#f3c623"), false); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.07, -14.5); S.add(l); }
  // buildings facing the sea
  const cols = [["#ffb3c7", "BOULANGERIE", "#7a3b1f", "#e84393", "#2f6b8a"], ["#ffe08a", "ÉCOLE", "#1f4fd1", "#e02424", "#1f4fd1"], ["#a8e6cf", "POISSONS", "#1f7a4a", "#2fa86a", "#1f6a8a"], ["#bde0fe", "GLACES", "#1f3f7a", "#ff5fa2", "#3f5f9e"], ["#ffd6a5", "HOTEL", "#3a2a6a", "#ff8a1f", "#6b3f8a"], ["#caffbf", "MARCHÉ", "#2b2f36", "#16a34a", "#2f6b8a"]];
  REF.bayB = {};
  for (let i = -5; i <= 5; i++) { if (i === 0) continue; const NM = { "-5": "HOTEL", "-4": "GLACES", "-3": "POISSONS", "-2": "MARCHÉ", "-1": "BOULANGERIE", "1": "ÉCOLE", "2": "HOTEL", "3": "GLACES", "4": "MARCHÉ", "5": "POISSONS" }; const c_ = cols.find((q) => q[1] === NM[i]), h = 15 + ((i * 7 + 20) % 3) * 3;
    const b = building(S, { x: i * 14, z: -9, ry: Math.PI, w: 13, h, col: c_[0], label: c_[1], shop: c_[2], awn: c_[3], shut: c_[4] }); REF.bayB[c_[1]] = REF.bayB[c_[1]] ?? i * 14; BAYB.push(b); }
  { const b = building(S, { x: 0, z: -9, ry: Math.PI, w: 13, h: 24, col: "#ffffff", label: "MAIRIE", shop: "#1f3f9a", awn: "#1f3f9a", shut: "#1f3f9a" }); BAYB.push(b); }
  for (let i = 0; i < 12; i++) { const h = 14 + (i % 3) * 4; const b = mesh(new THREE.BoxGeometry(12, h, 12), sm(["#ffb3c7", "#bde0fe", "#ffe08a", "#a8e6cf"][i % 4])); b.position.set(-77 + i * 14, h / 2, 14); S.add(b); const r = mesh(new THREE.ConeGeometry(9, 5, 4), sm("#d9653b")); r.position.set(-77 + i * 14, h + 2.5, 14); r.rotation.y = Math.PI / 4; S.add(r); }
  for (let x = -90; x <= 90; x += 12) { if (Math.abs(x + 6) < 44) continue; const p = mkPalm(0.9); p.position.set(x + 6, 0, -29); p.rotation.y = x; S.add(p); }
  // pier + boats
  const wood = sm("#a8763e", { roughness: 0.7 });
  const pier = rbm(6, 0.5, 56, wood, 0.05); pier.position.set(-30, 1.2, -58); S.add(pier);
  for (let z = -32; z > -86; z -= 6) for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.3, 0.3, 3, 8), wood); p.position.set(-30 + s * 2.8, 0.4, z); S.add(p); }
  [["#e74c3c", -36, -50, 0.1], ["#2ecc71", -36, -72, 0.05]].forEach(([c_, x, z, r]) => { const b = mkBoat(c_); b.position.set(x, 0, z); b.rotation.y = r; S.add(b); });
  // lighthouse on its rock
  { const L = new THREE.Group(); L.position.copy(FAROL); S.add(L);
    const rock = mesh(new THREE.DodecahedronGeometry(9, 1), sm("#7d7468", { flatShading: true, roughness: 0.9 })); rock.scale.set(1.3, 0.45, 1.2); rock.position.y = 0.5; L.add(rock);
    const stT = cvTex(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#e53935" : "#ffffff"; g.fillRect(0, i * 32, w, 32); } });
    const tw = mesh(new THREE.CylinderGeometry(2.2, 3.2, FTOP - 3, 24), sm("#fff", { map: stT, roughness: 0.6 })); tw.position.y = 3 + (FTOP - 3) / 2; L.add(tw);
    const gal = mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.4, 24), sm("#333")); gal.position.y = FTOP; L.add(gal);
    const lan = mesh(new THREE.CylinderGeometry(1.7, 1.7, 2.8, 20), LAMPM, false); lan.position.y = FTOP + 1.6; L.add(lan);
    const cap = mesh(new THREE.ConeGeometry(2.3, 2.4, 20), sm("#e53935")); cap.position.y = FTOP + 4.2; L.add(cap); }
  for (let i = 0; i < 6; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#5aa04a", { roughness: 0.95 }), false); h.scale.set(1.4, 0.5, 0.6); h.position.set(-200 + i * 80, -10, -240); S.add(h); }
};
const insideB = () => { SETS.bay.userData.sky.material.map = DOME.day; };
const bayCam = (p0, l0, p1, l1) => C("bay", p0, l0, p1, l1);
const BB = (x, y, z) => V(X.bay + x, y, z);
const LARS = 0.78;
const davi = caio, pai = avo;
// ===================== SHOTS =====================
const WALLW = prop(mesh(new THREE.BoxGeometry(20, 20, 200), WATERM, false));
function davis(ch, x, z, ry) { put(ch, "bay", x, 0, z, ry, LARS); }
// ===== HOOK — same visual hook =====
S(0, "ext", "day", 50, C("ext", [70, 150, -330], [0, 70, 0], [0, 46, -78], [0, 45, -24]), (lt) => {
  extCommon(); yasStand(); yas.extras.butt.visible = true; idle(yas, lt, 0.3); trafficRoad(lt, 0.06);
  return [BP(BX("ext", 0, 62, -26), "🏙️ 40 000 000", c("millions", 1) - 0.1, { kind: "gold", size: 50, life: c("la", 1) - c("millions", 1) - 0.1 })];
});
S(c("la", 1) - 0.05, "ext", "day", 62, C("ext", [0, -303, -125], [0, -303, 0], [0, -303, 95], [0, -303, 200]), (lt) => { extCommon(); trafficTunnel(lt); return []; });
// the bay town
S(c("fessesurmer", 1) - 0.25, "bay", "day", 50, bayCam([0, 84, 46], [0, 0, -62], [0, 62, 18], [0, 0, -68]), (lt) => {
  insideB(); const t0 = c("fessesurmer", 1) - 0.25; trafficBay(lt);
  PEOPLE.forEach((p, i) => { put(p, "bay", -20 + i * 9, 0, -24 + (i % 2) * 3, Math.PI / 2 * (i % 2 ? 1 : -1)); walk(p, lt + i, 0.9); p.root.position.x += (i % 2 ? 1 : -1) * lt * 1.5; });
  return [BP(BB(0, 34, -30), "FESSE-SUR-MER", 0.2, { kind: "gold", size: 66, life: c("il", 1) - t0 - 0.2 }),
    BP(BB(0, 3, -34), "🏖️ plage", c("plage", 1) - t0, { size: 42 }), BP(BB(-30, 8, -58), "⚓ port", c("port", 1) - t0, { size: 42 })];
});
S(c("phare", 1) - 0.1, "bay", "day", 44, bayCam([14, 5, -34], [36, 20, -80], [17, 6, -38], [36, 22, -80]), (lt) => {
  insideB(); const t0 = c("phare", 1) - 0.1;
  [[p2, 18, -32, Math.PI - 0.5], [p4, 15.5, -31, Math.PI - 0.3]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry); idle(p, lt); p.face({ eyes: "open", mouth: "flat", brows: "sad" }); if (i === 0) point(p, 1); else p.arms[1].rotation.set(-2.2, 0, -0.4); });
  return [BP(BB(36, 36, -80), "🗼 PHARE", 0.15, { kind: "gold", size: 46, life: c("personne", 1) - t0 - 0.2 }), BP(BB(36, 36, -80), "🤷 ça sert à quoi ?", c("personne", 1) - t0, { size: 46 })];
});
// she takes a shower → rain
S(c("quand", 1) - 0.1, "bay", "day", 46, bayCam([2, 4.5, -36], [0, 4.2, -14], [1.5, 4.4, -33], [0, 4.2, -14]), (lt) => {
  insideB(); const t0 = c("quand", 1) - 0.1; const wet = lt > c("pleut", 1) - t0 - 0.2; if (wet) rain(lt, 0, -24);
  [[p1, -3, -21, Math.PI + 0.2], [p3, 0, -22, Math.PI], [p5, 3, -21, Math.PI - 0.2]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry); idle(p, lt);
    if (wet) { const U = UMBS[i]; U.visible = true; p.arms[1].rotation.set(-2.4, 0, -0.2); p.root.updateMatrixWorld(true); U.position.copy(handPos(p, 1)).add(V(0, -0.3, 0)); p.face({ eyes: "squint", mouth: "flat" }); } else { p.face({ eyes: "open", mouth: "smile" }); } });
  return [BP(BB(0, 9.5, -20), "🚿 Chloé sous la douche", c("chloe", 2) - t0, { size: 40, life: c("pleut", 1) - c("chloe", 2) }), BP(BB(0, 9.5, -20), "🌧️ PLUIE !", c("pleut", 1) - t0, { kind: "red", size: 50 })];
});
// she jumps in the pool → 10 m wave
S(c("quand", 2) - 0.1, "bay", "day", 50, shake(bayCam([0, 7, -16], [0, 6, -70], [0, 7.5, -13], [0, 7, -70]), 0.12), (lt, d) => {
  insideB(); const t0 = c("quand", 2) - 0.1; const k = clamp((lt - (c("vague", 1) - t0)) / (d - (c("vague", 1) - t0)), 0, 1); bigWave(-110 + 50 * k, 3 + 10 * k);
  [[p1, -3, -32], [p2, 0, -34], [p4, 3, -31]].forEach(([p, x, z], i) => { const run = k > 0; put(p, "bay", x, 0, run ? z + (lt - (c("vague", 1) - t0)) * 5 : z, run ? 0 : Math.PI); if (run) { walk(p, lt + i, 1.8); p.face({ eyes: "wide", mouth: "open" }); p.arms[0].rotation.set(-2.6, 0, 0.5); p.arms[1].rotation.set(-2.6, 0, -0.5); } else { idle(p, lt); p.face(SMILE); } });
  return [BP(BB(0, 12, -50), "🏊 piscine", c("piscine", 1) - t0, { size: 44, life: c("dix", 1) - c("piscine", 1) }), BP(BB(0, 12, -50), "🌊 10 MÈTRES !", c("dix", 1) - t0, { kind: "red", size: 54 })];
});
// summer
S(c("mais", 1) - 0.1, "ext", "day", 44, C("ext", [70, 125, 300], [0, 105, 0], [58, 122, 262], [0, 108, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("mais", 1) - 0.1; idle(yas, lt, 0.4); const sum = lt > c("l'ete", 1) - t0 - 0.1; yas.extras.shades.visible = sum; yas.face(sum ? { eyes: "open", mouth: "smirk" } : SMILE);
  if (sum) { yas.arms[1].rotation.set(-0.4, 0, -0.5); }
  return [BP(headC(yas).add(V(0, 14, 0)), "☀️ L'ÉTÉ", c("l'ete", 1) - t0, { kind: "gold", size: 54 })];
});
// she sits in the sea (outside world beach)
function yasBeach(y, z, legs, ry = 0) { put(yas, "beach", 0, y, z, ry, GS); yas.legs[0].rotation.x = yas.legs[1].rotation.x = -Math.PI / 2 * legs; }
const SITY = (0.47 - 2) * GS + 0.12 * GS;
S(c("l'ete", 2) - 0.1, "beach", "day", 50, C("beach", [80, 40, 150], [0, 52, -150], [66, 36, 128], [0, 48, -150]), (lt) => {
  extCommon(); const t0 = c("l'ete", 2) - 0.1; yas.extras.shades.visible = true; const ts = c("s'assoit", 1) - t0; const k = eio(clamp((lt - ts + 0.2) / 0.6, 0, 1));
  yasBeach(lerp(0, SITY, k), -150, k); yas.face(k > 0.9 ? { eyes: "happy", mouth: "grin" } : { eyes: "open", mouth: "smile" }); if (k < 0.1) walk(yas, lt, 0.5);
  splash("beach", 0, 0, -150, (lt - ts - 0.2) / 1.2, 2.2);
  return [BP(headC(yas).add(V(0, 24, 0)), "🏖️ plage", c("plage", 2) - t0, { size: 46, life: ts - (c("plage", 2) - t0) }), BP(headC(yas).add(V(0, 24, 0)), "🌊 assise dans la mer !", ts, { kind: "gold", size: 50 })];
});
// ===== Davi & his dad =====
function miniBoats(t) { MINIB.forEach((b, i) => { b.visible = true; b.scale.setScalar(0.22); b.position.set(X.bay - 25.4 + i * 1.3, 0.05, -26.5 + i * 0.7); b.rotation.set(0, 0.4 + i * 0.3, 0); }); }
S(c("moi", 1) - 0.1, "bay", "day", 40, bayCam([-27.8, 5.4, -11], [-29.8, 3.8, -26], [-28, 5.2, -12.5], [-29.8, 3.8, -26]), (lt) => {
  insideB(); const t0 = c("moi", 1) - 0.1; miniBoats(lt);
  davis(davi, -28.6, -25, 0.15); idle(davi, lt); davi.face(SMILE); if (lt < c("mon", 1) - t0) wave(davi, lt);
  put(pai, "bay", -31.6, 0, -27, 0.3); idle(pai, lt); pai.face(JOY); if (lt > c("pere", 1) - t0) pai.arms[1].rotation.set(-2.4, 0, -0.3);
  return [B(davi, "Lucas 👋", c("lucas", 1) - t0, { kind: "green", size: 40, life: c("mon", 1) - c("lucas", 1) }), B(pai, "👨 papa 🎣 pêcheur", c("pere", 1) - t0, { kind: "gold", size: 36, life: c("et", 3) - c("pere", 1) }),
    BP(BB(-24, 3.2, -26), "♻️ bateaux en bouteilles", c("construis", 1) - t0, { size: 34 })];
});
S(c("a", 4) - 0.1, "bay", "day", 44, bayCam([15, 5.2, -35], [14.5, 3.4, -19], [14.8, 5, -33], [14.5, 3.4, -19]), (lt) => {
  insideB(); const t0 = c("a", 4) - 0.1; const sad = lt > c("ici", 1) - t0;
  davis(davi, 11.6, -21, Math.PI - 0.5); idle(davi, lt); davi.face(sad ? SAD : FLAT); davi.neck.rotation.x = sad ? 0.3 : 0;
  const mb = MINIB[0]; mb.visible = true; davi.arms[0].rotation.set(-1.1, 0, 0.2); davi.root.updateMatrixWorld(true); mb.position.copy(handPos(davi, 0)).add(V(0, 0.1, 0)); mb.scale.setScalar(0.12); mb.rotation.set(0, davi.root.rotation.y, 0);
  [[p1, 15.5, -21.5, Math.PI + 0.6], [p3, 17.5, -20, Math.PI + 0.5], [p5, 16.5, -23, Math.PI + 0.7]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry, 0.82); laugh(p, lt, i); if (i === 1) point(p, 1); else if (i === 2) p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [BP(BB(15, 6.2, -21), "😂😂", c("tout", 1) - t0, { size: 46, life: c("lucas", 2) - c("tout", 1) }), B(p3, "Lucas, un bateau à Fesse-sur-Mer ? Ici y a jamais d'eau ! 😂", c("lucas", 2) - t0, { size: 30 })];
});
S(c("jusqu'a", 1) - 0.1, "bay", "day", 40, F(davi, { d: 6.6, d1: 5.8, yaw: -0.3, dy: 0.1, ly: -1.0 }), (lt) => {
  insideB(); davis(davi, -28.6, -25, 0.3); idle(davi, lt); davi.face({ eyes: "squint", mouth: "flat", brows: "angry" }); davi.neck.rotation.x = -0.15;
  return [B(davi, "📅 … samedi", 0.25, { kind: "red", size: 44 })];
});
// saturday: the butt dive
S(c("samedi", 2) - 0.1, "beach", "day", 50, C("beach", [130, 70, 170], [0, 60, -150], [118, 62, 150], [0, 52, -150]), (lt) => {
  extCommon(); const t0 = c("samedi", 2) - 0.1; const tj = c("fait", 2) - t0, tb = c("fesses", 2) - t0 + 0.15;
  const k = clamp((lt - tj) / (tb - tj), 0, 1); const y = lt < tj ? 0 : lerp(0, SITY, k) + Math.sin(k * Math.PI) * 70;
  yasBeach(y, -150, k, 0); yas.root.rotation.x = -0.25 * Math.sin(k * Math.PI);
  yas.face(lt < tj ? JOY : lt < tb ? { eyes: "closed", mouth: "grin" } : { eyes: "happy", mouth: "grin" }); if (lt > tj && lt < tb) { yas.arms[0].rotation.set(-2.8, 0, 0.4); yas.arms[1].rotation.set(-2.8, 0, -0.4); }
  splash("beach", 0, 0, -150, (lt - tb) / 1.4, 3);
  return [BP(BB(0, 0, 0).set(X.beach, 150, -150), "📅 SAMEDI", 0.1, { kind: "red", size: 50, life: tj - 0.2 }), BP(V(X.beach, 130, -150), "💦 PLONGEON SUR LES FESSES !", c("fesses", 2) - t0, { kind: "gold", size: 48 })];
});
// 3 pm — the lighthouse lights up by itself
S(c("a", 8) - 0.1, "bay", "day", 46, bayCam([18, 4.5, -34], [36, 24, -80], [21, 5, -40], [36, 28, -80]), (lt) => {
  insideB(); const t0 = c("a", 8) - 0.1; const on = lt > c("allume", 1) - t0; farol(on, lt);
  [[p4, 19, -32, Math.PI - 0.5], [p2, 16.5, -31.5, Math.PI - 0.3]].forEach(([p, x, z, ry], i) => { put(p, "bay", x, 0, z, ry); idle(p, lt); p.face(on ? { eyes: "wide", mouth: "o" } : SMILE); if (on && i === 0) point(p, 1); if (on && i === 1) p.arms[1].rotation.set(-2.6, 0, -0.9); });
  return [BP(BB(36, 40, -80), "🕒 15:00", 0.15, { kind: "red", size: 48, life: c("allume", 1) - t0 - 0.3 }), BP(BB(36, 40, -80), "🚨 allumé tout seul !", c("allume", 1) - t0, { kind: "gold", size: 44 })];
});
// water through the tunnel
S(c("l'eau", 1) - 0.1, "ext", "day", 62, C("ext", [0, -303, 60], [0, -304, -40], [0, -303, 52], [0, -304, -40]), (lt) => {
  extCommon(); trafficTunnel(lt + 2); WALLW.visible = true; WALLW.position.set(X.ext, -304, -140 + lt * 120 - 100);
  return [BP(BX("ext", 0, -297, 10), "🌊 L'EAU !", 0.2, { kind: "red", size: 54 })];
});
// tsunami
S(c("un", 5) - 0.1, "bay", "day", 52, shake(bayCam([0, 6, -14], [0, 10, -70], [0, 6.5, -12], [0, 14, -70]), 0.3), (lt, d) => {
  insideB(); const k = clamp(lt / d, 0, 1); bigWave(-100 + 70 * k, 8 + 22 * k);
  [[p1, -4, -28], [p3, -1, -30], [p5, 2.5, -27], [p2, 5, -31]].forEach(([p, x, z], i) => { put(p, "bay", x, 0, z + lt * 6, 0); walk(p, lt + i, 2); p.face({ eyes: "wide", mouth: "open" }); p.arms[0].rotation.set(-2.6, 0, 0.5); p.arms[1].rotation.set(-2.6, 0, -0.5); });
  return [BP(BB(0, 14, -40), "🌊 TSUNAMI!", 0.15, { kind: "red", size: 60 })];
});
// cars float
S(c("les", 3) - 0.1, "bay", "day", 50, bayCam([7, 8, -38], [0, 3, -16], [5, 7.5, -35], [0, 3, -16]), (lt) => {
  insideB(); const t0 = c("les", 3) - 0.1; flood(3.2);
  CARS.slice(0, 5).forEach((cc, i) => { cc.visible = true; cc.scale.setScalar(1); cc.position.set(X.bay - 12 + i * 6, 2.0 + Math.sin(lt * 2 + i) * 0.25, -16 - (i % 2) * 5); cc.rotation.set(Math.sin(lt * 1.5 + i) * 0.12, i * 1.3 + lt * 0.2, Math.sin(lt * 1.8 + i) * 0.15); });
  return [BP(BB(0, 9, -18), "🚗 ça flotte…", c("flottaient", 1) - t0, { size: 48 })];
});
// the town hall becomes an aquarium
S(c("mairie", 1) - 0.1, "bay", "day", 50, bayCam([0, 14, -42], [0, 10, -9], [0, 13, -38], [0, 10, -9]), (lt) => {
  insideB(); const t0 = c("mairie", 1) - 0.1; flood(13);
  FISH.forEach((f, i) => { f.visible = true; f.scale.setScalar(2.2); const dir = i % 2 ? 1 : -1; const x = ((i * 4.7 + lt * 3 * dir) % 30 + 30) % 30 - 15; f.position.set(X.bay + x, 2 + (i % 6) * 1.7, -11 - (i % 3) * 1.2); f.rotation.set(0, dir > 0 ? 0 : Math.PI, Math.sin(lt * 4 + i) * 0.1); });
  return [BP(BB(0, 27, -9), "🏛️ MAIRIE", 0.15, { kind: "gold", size: 44, life: c("aquarium", 1) - t0 - 0.25 }), BP(BB(0, 27, -9), "🐟 AQUARIUM !", c("aquarium", 1) - t0, { kind: "green", size: 54 })];
});
// the mayor swims in a duck float
S(c("et", 4) - 0.1, "bay", "day", 44, bayCam([-3, 9, -31], [-4.5, 6.6, -19], [1, 9, -30], [0, 6.6, -19]), (lt) => {
  insideB(); const t0 = c("et", 4) - 0.1; const h = 6; flood(h); const x = -6 + lt * 2.4;
  DUCK.visible = true; DUCK.position.set(X.bay + x, h + 0.1 + Math.sin(lt * 2.5) * 0.12, -19); DUCK.rotation.set(0, Math.PI / 2, Math.sin(lt * 2) * 0.06);
  put(pref, "bay", x, h - 2.9 + Math.sin(lt * 2.5) * 0.12, -19, Math.PI / 2); pref.extras.hat.visible = true; pref.arms[0].rotation.set(-1.4 + Math.sin(lt * 7) * 0.6, 0, 0.6); pref.arms[1].rotation.set(-1.4 - Math.sin(lt * 7) * 0.6, 0, -0.6); pref.face({ eyes: "wide", mouth: "wobble" });
  return [BP(BB(x, h + 5.4, -19), "🎩 le maire", c("maire", 1) - t0, { kind: "red", size: 44, life: c("bouee", 1) - c("maire", 1) }), BP(BB(x, h + 5.4, -19), "🦆 bouée canard !", c("bouee", 1) - t0, { kind: "gold", size: 46 })];
});
// Davi runs to the port
S(c("j'ai", 1) - 0.1, "bay", "day", 48, LZ(() => (u) => { const h_ = headC(davi); return { pos: h_.clone().add(V(8, 2.2, 3)), look: h_.clone().add(V(-0.5, -1.0, -2.5)) }; }), (lt) => {
  insideB(); const t0 = c("j'ai", 1) - 0.1; flood(0.9);
  const z = Math.max(-62, -32 - lt * 9); davis(davi, -30, -32 - Math.min(lt, 3.3) * 9.2 * 0 + 0 + (z + 32), Math.PI); davi.root.position.y = 1.45; if (z > -62) walk(davi, lt, 1.9); else { idle(davi, lt); davi.arms[1].rotation.set(-2.7, 0, -0.3); } davi.face({ eyes: "squint", mouth: "open", brows: "angry" });
  boatAt(-25.4, 0.9, -66, 0, 1.6, lt);
  return [BP(BB(-30, 6, -46), "⚓ port", c("port", 2) - t0, { size: 42, life: c("mille", 1) - c("port", 2) }), BP(BB(-25.4, 9, -66), "♻️ 1 000 bouteilles", c("mille", 1) - t0, { kind: "gold", size: 44 })];
});
S(c("tout", 2) - 0.1, "bay", "day", 42, bayCam([-18.5, 5.4, -77], [-25.4, 4.4, -63], [-19.5, 5.2, -75.5], [-25.4, 4.4, -63]), (lt) => {
  insideB(); flood(0.9); boatAt(-25.4, 0.9, -66, 0, 1.6, lt); farol(true, lt);
  putOn(davi, 0, -2.4, Math.PI - 0.4, LARS); davi.face({ eyes: "happy", mouth: "open" }); davi.arms[1].rotation.set(-2.9, 0, -0.2); davi.arms[0].rotation.set(-0.6, 0, 0.3);
  putOn(pai, 0.4, 0.6, Math.PI - 0.2); idle(pai, lt); pai.face(JOY);
  return [B(davi, "TOUT LE MONDE À BORD ! 🚤", 0.15, { kind: "gold", size: 40 })];
});
// dad rows, Davi steers by the lighthouse light
S(c("mon", 3) - 0.1, "bay", "day", 46, bayCam([-20, 9, -36], [-26, 6, -21], [-12, 9, -36], [-17, 6, -21]), (lt) => {
  insideB(); const t0 = c("mon", 3) - 0.1; const h = 6; flood(h); farol(true, lt); const x = -34 + lt * 5.5;
  boatAt(x, h, -21, Math.PI / 2, 1.6, lt);
  putOn(pai, 0, -1.4, Math.PI / 2 * 0); idle(pai, lt); pai.face({ eyes: "squint", mouth: "flat" }); pai.arms[0].rotation.set(-1.0 + Math.sin(lt * 4) * 0.5, 0, 0.4); pai.arms[1].rotation.set(-1.0 + Math.sin(lt * 4) * 0.5, 0, -0.4);
  pai.root.updateMatrixWorld(true); OAR.visible = true; OAR.position.copy(handPos(pai, 1)).add(V(0, -1.0, -1.2)); OAR.rotation.set(0.6 + Math.sin(lt * 4) * 0.4, 0, 0);
  putOn(davi, 0, 2.2, 0.2, LARS); davi.face({ eyes: "squint", mouth: "smile" }); point(davi, 1);
  return [B(pai, "🚣 rame !", c("ramait", 1) - t0 - 0.2, { size: 40, life: c("guidais", 1) - c("ramait", 1) }), B(davi, "🚨 phare → par ici !", c("guidais", 1) - t0, { kind: "gold", size: 36 })];
});
// rescue: school, bakery and even the mayor
S(c("on", 1) - 0.1, "bay", "day", 50, bayCam([12, 13, -42], [4, 6, -21], [10, 12.5, -40], [4, 6, -21]), (lt) => {
  insideB(); const t0 = c("on", 1) - 0.1; const h = 6; flood(h); farol(true, lt); boatAt(4, h, -21, Math.PI / 2, 1.6, lt);
  putOn(davi, 0, 2.4, 0, LARS); davi.face(JOY); putOn(pai, 0, -2.6, 0); pai.face(JOY);
  const on = [[p1, -0.6, 0.6, "l'ecole"], [p3, 0.6, 0.6, "l'ecole"], [p4, -0.6, -0.8, "boulangerie"], [p5, 0.6, -0.8, "boulangerie"]];
  on.forEach(([p, x, z, w]) => { if (lt > c(w, w === "l'ecole" ? 2 : 1) - t0) { putOn(p, x, z, Math.PI / 2, 0.85); cheer(p, lt, x); p.face(JOY); } });
  if (lt > c("maire", 2) - t0) { const up = clamp((lt - (c("maire", 2) - t0)) / 0.8, 0, 1); putOn(pref, 0, 1.2, -Math.PI / 2); pref.root.position.y -= (1 - up) * 2.5; pref.root.position.z -= (1 - up) * 2; pref.extras.hat.visible = true; pref.face({ eyes: "wide", mouth: "o" }); pref.arms[0].rotation.set(-2.6, 0, 0.3); pref.arms[1].rotation.set(-2.6, 0, -0.3); }
  return [BP(BB(14, 20, -12), "🏫 ✅", c("l'ecole", 2) - t0, { kind: "green", size: 46 }), BP(BB(-14, 20, -12), "🥖 ✅", c("boulangerie", 1) - t0, { kind: "green", size: 46 }), BP(BB(4, 12, -21), "🎩 ✅", c("maire", 2) - t0, { kind: "gold", size: 46 })];
});
// the wet mayor apologizes
S(c("il", 5) - 0.1, "bay", "day", 40, LZ(() => F(pref, { d: 5.6, d1: 5.0, yaw: 0.5, dy: 0.15, ly: -1.1 })), (lt) => {
  insideB(); const t0 = c("il", 5) - 0.1; const h = 6; flood(h); boatAt(4, h, -21, Math.PI / 2, 1.6, lt);
  putOn(pref, 0.2, 0.4, -Math.PI / 2 - 0.3); pref.extras.hat.visible = true; idle(pref, lt); drips(pref, lt); const sorry = lt > c("pardon", 1) - t0;
  pref.face(sorry ? { eyes: "closed", mouth: "smile", brows: "sad" } : { eyes: "open", mouth: "wobble", brows: "sad" }); if (sorry) pref.neck.rotation.x = 0.45;
  putOn(davi, -0.2, 2.6, -Math.PI / 2 + 0.6, LARS); idle(davi, lt); davi.face(sorry ? JOY : FLAT);
  return [B(pref, "💧💧", 0.3, { size: 40, life: c("pardon", 1) - t0 - 0.4 }), B(pref, "Pardon, Lucas 🙇", c("pardon", 1) - t0, { kind: "gold", size: 42 })];
});
// ===== today: gondolas, water taxis, the regatta =====
S(c("aujourd'hui", 1) - 0.1, "bay", "day", 48, bayCam([9, 6.5, -36], [0, 2.4, -18], [7, 6.2, -33], [0, 2.4, -18]), (lt) => {
  insideB(); const t0 = c("aujourd'hui", 1) - 0.1; flood(1.4);
  GONDS.forEach((g, i) => { g.visible = true; g.position.set(X.bay - 10 + i * 9 + lt * 1.5 * (i % 2 ? -1 : 1), 1.3 + Math.sin(lt * 2 + i) * 0.08, -16 - (i % 2) * 6); g.rotation.set(0, Math.PI / 2, 0); });
  [[p1, 0], [p4, 1], [p2, 2]].forEach(([p, i]) => { const g = GONDS[i]; put(p, "bay", g.position.x - X.bay, 1.25, g.position.z, Math.PI / 2 + (i % 2 ? Math.PI : 0)); idle(p, lt); p.face(JOY); p.arms[1].rotation.set(-1.0 + Math.sin(lt * 2 + i) * 0.3, 0, -0.2); });
  TAXI.visible = true; TAXI.position.set(X.bay + 10 - lt * 3, 1.0, -10.5); TAXI.rotation.set(0, -Math.PI / 2, Math.sin(lt * 2) * 0.03);
  return [BP(BB(0, 8.5, -14), "FESSE-SUR-MER aujourd'hui", 0.2, { kind: "gold", size: 44, life: c("gondoles", 1) - t0 - 0.3 }), BP(BB(-8, 6, -16), "🛶 gondoles", c("gondoles", 1) - t0, { size: 42, life: c("bateauxtaxis", 1) - c("gondoles", 1) }), BP(BB(4, 7, -24), "🚕 bateau-taxi", c("bateauxtaxis", 1) - t0, { kind: "gold", size: 42 })];
});
S(c("plus", 1) - 0.15, "bay", "day", 50, bayCam([-6, 30, -18], [6, 0, -80], [-3, 28, -22], [6, 0, -86]), (lt) => {
  insideB(); const t0 = c("plus", 1) - 0.15; flood(1.4); farol(true, lt);
  SAILS.forEach((b, i) => { b.visible = true; b.scale.setScalar(1.8); b.position.set(X.bay - 30 + (i % 4) * 18 + lt * 5 + (i > 3 ? 8 : 0), 1.4 + Math.sin(lt * 2 + i) * 0.15, -48 - (i > 3 ? 18 : 0) - (i % 3) * 4); b.rotation.set(0, Math.PI / 2, Math.sin(lt * 1.5 + i) * 0.06); });
  return [BP(BB(4, 18, -76), "⛵ PLUS GRANDE RÉGATE DU MONDE", c("regate", 1) - t0, { kind: "gold", size: 42 })];
});
S(c("et", 10) - 0.1, "ext", "day", 40, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 180], [0, 140, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = c("et", 10) - 0.1; idle(yas, lt, 0.4); yas.extras.shades.visible = lt < c("elle", 3) - t0; yas.face(lt > c("c'etait", 1) - t0 ? { eyes: "happy", mouth: "smile" } : { eyes: "closed", mouth: "smile" });
  yas.arms[1].rotation.set(-0.6, 0, -0.55); yas.neck.rotation.z = Math.sin(lt * 2) * 0.05;
  return [B(yas, "🤔 Et Chloé ?", 0.2, { size: 40, life: c("c'etait", 1) - t0 - 0.4 }), B(yas, "C'était juste un petit plongeon 😇", c("c'etait", 1) - t0, { size: 40 })];
});
// ===== CTA =====
S(c("abonnetoi", 1) - 0.1, "bay", "day", 46, bayCam([12, 6.5, -64], [26, 3.5, -74], [13.5, 6.2, -65], [26, 3.5, -74]), (lt) => {
  insideB(); const t0 = c("abonnetoi", 1) - 0.1; farol(true, lt); boatAt(26, 0.1, -74, -Math.PI / 2 - 0.3, 1.6, lt);
  putOn(davi, 0, 1.6, 0.92, LARS); laugh(davi, lt); putOn(pai, 0.2, -1.2, 0.92); idle(pai, lt); pai.face(JOY);
  if (lt > c("abonnetoi", 1) - t0) { wave(davi, lt); wave(pai, lt, -1); }
  return [BP(BB(26, 9.5, -74), "ABONNE-TOI 🔔", c("abonnetoi", 1) - t0 - 0.1, { kind: "red", size: 54 }), BP(BB(26, 10, -74), "😂", 0.2, { size: 56, life: c("abonnetoi", 1) - t0 - 0.4 })];
});
function trafficBay(t) { CARS.slice(0, 6).forEach((cc, i) => { cc.visible = true; cc.scale.setScalar(1); const dir = i % 2 ? 1 : -1; const x = ((i * 31 + t * 14 * dir) % 160 + 160) % 160 - 80; cc.position.set(X.bay + x, 0, -14.5 + dir * 2.2); cc.rotation.set(0, dir * Math.PI / 2, 0); }); }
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
  for (const f of RESETS) f();
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) ch.root.updateMatrixWorld(true);
  if (sh.set !== "town") { const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])]; for (const ch of vis) if (!ch.free) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]); }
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
  if (REF.tvScreenPos) { const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 288, (g, w, h) => { g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("TEMPO", w / 2, 90); g.fillStyle = "#ffd23f"; g.font = "bold 70px sans-serif"; g.fillText("☀ 31°", w / 2, 185); }) })); scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr); REF.tvScr = scr; REF.tvDefault = scr.material.map; }
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();