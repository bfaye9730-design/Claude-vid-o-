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
// ===== KETSULAND (日本語版) — a snowy onsen town inside Yui; she sits in the snow, the city freezes, the Dragon Bath saves it =====
const KEEP_CASE = new Set([]);
window.KIDNAME = "REN"; window.FLAG_JP = 1;
X.ext = 3000; OUTDOOR.ext = 1;
const GS = 30;
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const j = (t) => t + 0.15;
// Japanese labels for the town's painted signs
{ const TR = { "PREFEITURA": "市役所", "CORREIOS": "郵便局", "BUS": "バス", "linha 12": "12番", "PRAÇA": "広場", "SAPATOS": "靴屋", "ÁGUA DE COCO": "ジュース" };
  const f0 = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { return f0.call(this, TR[t] ?? t, ...a); }; }
const yas = addCh(makeChar({ skin: "#f2c9a0", hair: "long", hairColor: "#141414", lashes: true, shirtColor: "#ff8fb1", sleeves: "short", pants: "#3f6fb8", shoes: "#ffffff", seed: 931 }));
yas.free = true;
const caio = addCh(makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#141414", shirtColor: "#2e86de", sleeves: "long", pants: "#2c3e50", shoes: "#fff", seed: 942 }));
const avo = addCh(makeChar({ skin: "#e8b88e", hair: "short", hairColor: "#e8e8e8", glasses: true, shirtColor: "#8a5232", sleeves: "long", pants: "#34495e", shoes: "#5a3a2a", seed: 943 }));
const pref = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#222", shirtColor: "#2c3e50", sleeves: "long", pants: "#2c3e50", shoes: "#111", seed: 934 }));
const prefC = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#222", shirtColor: "#f0c49a", sleeves: "short", pants: "#f0c49a", shoes: "#111", seed: 934 }));
const p1 = addCh(makeChar({ skin: "#f2c9a0", hair: "long", hairColor: "#3a2414", lashes: true, shirtColor: "#e84393", pants: "#2c3e50", shoes: "#fff", seed: 935 }));
const p2 = addCh(makeChar({ skin: "#e0ac7e", hair: "spiky", hairColor: "#111", shirtColor: "#27ae60", pants: "#7f8c8d", shoes: "#fff", seed: 936 }));
const p3 = addCh(makeChar({ skin: "#f0c49a", hair: "slick", hairColor: "#111", shirtColor: "#9b59b6", sleeves: "long", pants: "#34495e", shoes: "#2a1a0a", seed: 937 }));
const p4 = addCh(makeChar({ skin: "#e8b88e", hair: "bun", hairColor: "#2a1a0e", lashes: true, shirtColor: "#f1c40f", pants: "#2c3e50", shoes: "#fff", seed: 938 }));
const p5 = addCh(makeChar({ skin: "#e0ac7e", hair: "short", hairColor: "#111", shirtColor: "#e74c3c", sleeves: "short", pants: "#2c3e50", shoes: "#fff", seed: 939 }));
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
// ---------- the tower windmill ----------
const TOWER = prop(new THREE.Group());
const TZ = -74, TOPY = 30;
{ const steel = sm("#c9ccd1", { metalness: 0.6, roughness: 0.35 }), red = sm("#e74c3c", { metalness: 0.3 });
  for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) { const l = rbm(0.5, TOPY, 0.5, steel, 0.05); l.position.set(x, TOPY / 2, z); TOWER.add(l); }
  for (let y = 4; y < TOPY; y += 6) for (const f of [0, 1, 2, 3]) { const len = Math.hypot(4.8, 6); for (const sgn of [-1, 1]) { const b = rbm(0.22, len, 0.22, y % 12 === 4 ? red : steel, 0.02); const a = Math.atan2(4.8, 6) * sgn; if (f < 2) { b.position.set(0, y + 3 - 3, f ? 2.4 : -2.4); b.rotation.z = a; } else { b.position.set(f === 3 ? 2.4 : -2.4, y, 0); b.rotation.x = a; } TOWER.add(b); } }
  const pl = rbm(7.4, 0.5, 7.4, sm("#8e7a5a"), 0.05); pl.position.y = TOPY; TOWER.add(pl);
  for (const s of [-1, 1]) { const r1 = rbm(7.4, 0.15, 0.15, red, 0.02); r1.position.set(0, TOPY + 1.4, s * 3.6); TOWER.add(r1); const r2 = rbm(0.15, 0.15, 7.4, red, 0.02); r2.position.set(s * 3.6, TOPY + 1.4, 0); TOWER.add(r2); for (const k of [-1, 0, 1]) { const pp = rbm(0.12, 1.4, 0.12, red, 0.02); pp.position.set(k * 3.5, TOPY + 0.7, s * 3.6); TOWER.add(pp); const pq = pp.clone(); pq.position.set(s * 3.6, TOPY + 0.7, k * 3.5); TOWER.add(pq); } }
  for (const z of [-0.6, 0.6]) { const rl = rbm(0.14, TOPY, 0.14, sm("#555"), 0.02); rl.position.set(2.75, TOPY / 2, z); TOWER.add(rl); }
  for (let y = 1; y < TOPY; y += 1.0) { const rg = rbm(0.1, 0.1, 1.2, sm("#555"), 0.01); rg.position.set(2.75, y, 0); TOWER.add(rg); }
}
function tower(ang) { TOWER.visible = true; TOWER.position.set(X.town, 0, TZ); TOWER.rotation.z = 0; }
// ---------- the shopping ----------
const SHOP = prop(new THREE.Group());
{ const b = rbm(16, 11, 10, sm("#f8c7d8"), 0.2); b.position.y = 5.5; SHOP.add(b); const rf = rbm(16.6, 0.6, 10.6, sm("#e84393"), 0.1); rf.position.y = 11.2; SHOP.add(rf);
  const sg = mesh(new THREE.PlaneGeometry(11, 2), sm("#fff", { map: signT("デパート", "#e84393", "#ffffff") }), false); sg.position.set(0, 9.2, 5.06); SHOP.add(sg);
  const gl = mesh(new THREE.PlaneGeometry(12, 6), glassDay, false); gl.position.set(0, 3.2, 5.04); SHOP.add(gl);
  const shT = cvTex(256, 128, (g, w, h) => { g.fillStyle = "#a9b0b8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a9098"; for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 3); g.fillStyle = "#c0392b"; g.fillRect(w / 2 - 70, h / 2 - 22, 140, 44); g.fillStyle = "#fff"; g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.fillText("FECHADO", w / 2, h / 2 + 10); });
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
// ===================== KETSULAND: the snowy onsen town =====================
X.snow = 4400; OUTDOOR.snow = 1;
for (const ch of CH) ch.free = true;
const ren = caio, jii = avo, RENS = 0.78;
const SB = (x, y, z) => V(X.snow + x, y, z);
const snowCam = (p0, l0, p1, l1) => C("snow", p0, l0, p1, l1);
// ---- particles ----
const flakeM = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
const FLAKES = Array.from({ length: 110 }, () => prop(new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), flakeM)));
function snowfall(set, t, cx, cy, cz, span = 26, h = 22, sz = 1) { FLAKES.forEach((f, i) => { f.visible = true; const y = cy + h - ((t * 3 + i * 1.37) % h); f.position.set(X[set] + cx + ((i * 13.37) % span) - span / 2 + Math.sin(t + i) * 0.6, y, cz + ((i * 7.91) % span) - span / 2); f.scale.setScalar(sz); }); }
const petalM = sm("#ffb7d0", { side: THREE.DoubleSide, roughness: 0.6 });
const PETALS = Array.from({ length: 70 }, () => prop(mesh(new THREE.PlaneGeometry(0.28, 0.2), petalM, false)));
function petals(t, cx, cz, span = 24, h = 18) { PETALS.forEach((p, i) => { p.visible = true; const y = h - ((t * 2 + i * 1.11) % h); p.position.set(X.snow + cx + ((i * 11.3) % span) - span / 2 + Math.sin(t * 1.5 + i) * 1.2, y, cz + ((i * 5.7) % span) - span / 2); p.rotation.set(t * 2 + i, t * 3 + i, i); }); }
const steamM = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.26, depthWrite: false, roughness: 1 });
const STEAM = Array.from({ length: 46 }, () => prop(mesh(new THREE.SphereGeometry(1, 10, 8), steamM, false)));
let steamN = 0; RESETS.push(() => { steamN = 0; });
function steam(cx, cz, t, n = 8, r = 3, h = 8, s = 1) { for (let k = 0; k < n && steamN < STEAM.length; k++) { const p = STEAM[steamN++]; p.visible = true; const ph = ((t * 0.35 + k / n) % 1); const a = k * 2.4; p.position.set(X.snow + cx + Math.cos(a) * r * 0.5 + Math.sin(t + k) * 0.4, 0.6 + ph * h, cz + Math.sin(a) * r * 0.5); p.scale.setScalar((0.6 + ph * 1.6) * s); } }
// ---- penguin ----
function mkPenguin() { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.7, 18, 14), sm("#1c1c24")); b.scale.set(1, 1.35, 0.95); b.position.y = 0.95; g.add(b);
  const bel = mesh(new THREE.SphereGeometry(0.6, 18, 14), sm("#ffffff")); bel.scale.set(0.85, 1.2, 0.6); bel.position.set(0, 0.9, 0.32); g.add(bel);
  const hd = mesh(new THREE.SphereGeometry(0.48, 16, 12), sm("#1c1c24")); hd.position.y = 2.05; g.add(hd);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 8, 6), sm("#ffffff")); e.position.set(s * 0.18, 2.12, 0.4); g.add(e); const p_ = mesh(new THREE.SphereGeometry(0.05, 6, 5), sm("#111")); p_.position.set(s * 0.18, 2.12, 0.49); g.add(p_);
    const f = rbm(0.3, 0.08, 0.4, sm("#ff9a1f"), 0.03); f.position.set(s * 0.25, 0.04, 0.25); g.add(f); const w = mesh(new THREE.SphereGeometry(0.3, 10, 8), sm("#1c1c24")); w.scale.set(0.3, 1.2, 0.8); w.position.set(s * 0.7, 1.05, 0); w.rotation.z = s * 0.25; g.add(w); g.userData["w" + s] = w; }
  const bk = mesh(new THREE.ConeGeometry(0.12, 0.35, 8), sm("#ff9a1f")); bk.rotation.x = Math.PI / 2; bk.position.set(0, 1.96, 0.55); g.add(bk);
  return g; }
const PENG = prop(mkPenguin());
function penguin(x, y, z, ry, t, s = 1.2) { PENG.visible = true; PENG.position.set(X.snow + x, y + Math.abs(Math.sin(t * 6)) * 0.05, z); PENG.rotation.set(0, ry, Math.sin(t * 6) * 0.08); PENG.scale.setScalar(s); PENG.userData["w1"].rotation.z = 0.25 + Math.sin(t * 8) * 0.3; PENG.userData["w-1"].rotation.z = -0.25 - Math.sin(t * 8) * 0.3; }
// ---- ice ----
const iceM = sm("#bfefff", { transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1, emissive: "#4fb4d8", emissiveIntensity: 0.25 });
const ICEB = Array.from({ length: 12 }, () => prop(mesh(new THREE.BoxGeometry(1, 1, 1), iceM, false)));
let SNOWB = [];
function freeze(k) { if (k <= 0.001) return; SNOWB.forEach((b, i) => { const I = ICEB[i]; if (!I) return; I.visible = true; const h = b.h * k + 1; I.scale.set(14, h, 14); I.position.set(X.snow + b.x, h / 2, b.z - Math.sign(b.x) * 0); }); ICEG.visible = true; ICEG.position.set(X.snow, 0.06, -30); ICEG.material.opacity = 0.6 * k; }
const ICEG = prop(mesh(new THREE.PlaneGeometry(40, 160), sm("#c9f3ff", { transparent: true, opacity: 0.6, roughness: 0.02, metalness: 0.2 }), false)); ICEG.rotation.x = -Math.PI / 2;
const ICICLES = Array.from({ length: 40 }, () => prop(mesh(new THREE.ConeGeometry(0.22, 1.6, 6), iceM, false)));
function icicles(k) { if (k <= 0.01) return; let n = 0; SNOWB.forEach((b) => { for (let j = 0; j < 3 && n < ICICLES.length; j++) { const I = ICICLES[n++]; I.visible = true; I.rotation.set(Math.PI, 0, 0); I.scale.set(1, k * (1 + (j % 2)), 1); I.position.set(X.snow + b.x - Math.sign(b.x) * 6.7, 5.4 - 0.8 * k, b.z - 4 + j * 4); } }); }
const ICECUBE = prop(mesh(new THREE.BoxGeometry(1, 1, 1), sm("#c9f3ff", { transparent: true, opacity: 0.5, roughness: 0.02, emissive: "#5ac8e8", emissiveIntensity: 0.2 }), false));
// ---- train with icicles ----
const TRAIN = prop(new THREE.Group());
{ const b = rbm(3.4, 3.6, 16, sm("#f3f4f6", { metalness: 0.3, roughness: 0.4 }), 0.4); b.position.y = 1.8; TRAIN.add(b); const st = rbm(3.5, 0.5, 16.1, sm("#16a34a"), 0.05); st.position.y = 1.2; TRAIN.add(st);
  for (let z = -6; z <= 6; z += 2.4) for (const sx of [-1.72, 1.72]) { const wdw = rbm(0.05, 1.1, 1.6, sm("#1f2937", { metalness: 0.4, roughness: 0.2 }), 0.02); wdw.position.set(sx, 2.5, z); TRAIN.add(wdw); }
  const sg = mesh(new THREE.PlaneGeometry(3, 0.8), sm("#fff", { map: signT("電車", "#16a34a", "#ffffff") }), false); sg.position.set(0, 3.1, 8.03); TRAIN.add(sg);
  const IC = new THREE.Group(); TRAIN.add(IC); TRAIN.userData.ic = IC; for (let z = -7.5; z <= 7.5; z += 0.9) for (const sx of [-1.75, 1.75]) { const c_ = mesh(new THREE.ConeGeometry(0.16, 0.8 + ((z * 7) % 3 + 3) % 3 * 0.35, 6), iceM, false); c_.rotation.x = Math.PI; c_.position.set(sx, 3.2, z); IC.add(c_); }
  const cap = rbm(3.6, 0.4, 16.2, sm("#ffffff", { roughness: 0.9 }), 0.15); cap.position.y = 3.75; IC.add(cap); }
// ---- ramen bowl ----
const RAMEN = prop(new THREE.Group());
{ const bw = mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), sm("#c0392b", { side: THREE.DoubleSide, roughness: 0.3 })); bw.rotation.x = 0; bw.position.y = 1; RAMEN.add(bw);
  const soup = mesh(new THREE.CircleGeometry(0.95, 28), sm("#e8b060", { roughness: 0.3 }), false); soup.rotation.x = -Math.PI / 2; soup.position.y = 0.95; RAMEN.add(soup);
  for (let i = 0; i < 14; i++) { const n_ = mesh(new THREE.TorusGeometry(0.18 + (i % 4) * 0.12, 0.025, 5, 16), sm("#f6d76a"), false); n_.rotation.x = Math.PI / 2; n_.position.set(Math.sin(i) * 0.2, 0.97, Math.cos(i) * 0.2); RAMEN.add(n_); }
  const eg = mesh(new THREE.SphereGeometry(0.22, 12, 10), sm("#fff8e8")); eg.scale.set(1, 0.6, 1); eg.position.set(0.4, 1.0, 0.1); RAMEN.add(eg); const yo = mesh(new THREE.CircleGeometry(0.12, 12), sm("#ff9f1f"), false); yo.rotation.x = -Math.PI / 2; yo.position.set(0.4, 1.14, 0.1); RAMEN.add(yo);
  const nr = rbm(0.5, 0.06, 0.6, sm("#e8e2d0"), 0.02); nr.position.set(-0.4, 1.0, -0.2); RAMEN.add(nr);
  const IC = mesh(new THREE.BoxGeometry(2.3, 1.4, 2.3), sm("#c9f3ff", { transparent: true, opacity: 0.55, roughness: 0.02, emissive: "#5ac8e8", emissiveIntensity: 0.25 }), false); IC.position.y = 0.9; RAMEN.add(IC); RAMEN.userData.ic = IC; }
// ---- hammers ----
function mkHammer() { const g = new THREE.Group(); const h = mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), sm("#8a5a2a")); h.position.y = -1.0; g.add(h); const hd = rbm(1.1, 0.6, 0.6, sm("#555", { metalness: 0.6, roughness: 0.3 }), 0.08); hd.position.y = -2.3; g.add(hd); return g; }
const HAM = [prop(mkHammer()), prop(mkHammer())];
function holdHammer(ch, i, H) { ch.root.updateMatrixWorld(true); H.visible = true; ch.arms[1].getWorldQuaternion(H.quaternion); H.position.copy(handPos(ch, 1)); H.scale.setScalar(ch.scale); }
// ---- geyser ----
const GEY = prop(mesh(new THREE.CylinderGeometry(1.2, 1.8, 1, 20, 1, true), sm("#bfe9ff", { transparent: true, opacity: 0.7, roughness: 0.05, emissive: "#6ac8f0", emissiveIntensity: 0.3, side: THREE.DoubleSide }), false));
const PLUGZ = -66;
// ---- winter overlay for the outside world ----
const SNOWG = prop(mesh(new THREE.PlaneGeometry(900, 900), sm("#f4f8ff", { roughness: 0.9 }), false)); SNOWG.rotation.x = -Math.PI / 2;
function winter() { SNOWG.visible = true; SNOWG.position.set(X.ext, 0.25, 0); }
const SNOWMAN = prop(new THREE.Group());
{ const w = sm("#ffffff", { roughness: 0.85 }); [[1.0, 1.0], [0.72, 2.5], [0.5, 3.55]].forEach(([r, y]) => { const s_ = mesh(new THREE.SphereGeometry(r, 20, 14), w); s_.position.y = y; SNOWMAN.add(s_); });
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.06, 8, 6), sm("#111")); e.position.set(s * 0.17, 3.68, 0.45); SNOWMAN.add(e); } const n_ = mesh(new THREE.ConeGeometry(0.08, 0.5, 8), sm("#ff7a1f")); n_.rotation.x = Math.PI / 2; n_.position.set(0, 3.55, 0.65); SNOWMAN.add(n_);
  const sc = mesh(new THREE.TorusGeometry(0.5, 0.1, 8, 20), sm("#e53935")); sc.rotation.x = Math.PI / 2; sc.position.y = 3.1; SNOWMAN.add(sc); }
const yuiSitY = (k) => lerp(0, (0.47 - 2) * GS + 0.3 * GS, k);
function yuiSit(k, x = 0, z = 0, ry = 0) { put(yas, "ext", x, yuiSitY(k), z, ry, GS); yas.legs[0].rotation.x = yas.legs[1].rotation.x = -Math.PI / 2 * k; }
// scarf + bobble hat for Yui in winter
{ const G = new THREE.Group(); const hat = mesh(new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), sm("#e53935", { roughness: 0.9 })); hat.position.y = 0.98; hat.scale.set(1.05, 1, 1.05); G.add(hat); const pom = mesh(new THREE.SphereGeometry(0.17, 10, 8), sm("#ffffff")); pom.position.y = 1.6; G.add(pom); addExtra(yas, "beanie", G); }
// ---------- build the snow set ----------
const _BS1 = buildSets;
buildSets = async function () {
  await _BS1();
  const S = addSet("snow", X.snow); addSky(S);
  const snT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f2f7ff"; g.fillRect(0, 0, w, h); let s = 4; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.8)" : "rgba(150,180,220,0.18)"; g.fillRect(r() * w, r() * h, 3, 3); } }, [60, 60]);
  const gr = mesh(new THREE.PlaneGeometry(420, 420), sm("#fff", { map: snT, roughness: 0.9 }), false); gr.rotation.x = -Math.PI / 2; S.add(gr);
  const road = mesh(new THREE.PlaneGeometry(9, 130), sm("#d8e2ee", { roughness: 0.7 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, -30); S.add(road);
  const cols = [["#f4e3c4", "ラーメン", "#7a3b1f", "#c0392b", "#2f6b8a"], ["#f7d0d8", "温泉", "#1f7a4a", "#2fa86a", "#7a4d9e"], ["#cfe3f7", "郵便局", "#1f3f7a", "#e02424", "#3f5f9e"], ["#f4ead8", "学校", "#1f4fd1", "#1f4fd1", "#1f4fd1"], ["#fff3c4", "市役所", "#1f3f9a", "#f3c623", "#1f3f9a"], ["#e6dcf4", "旅館", "#3a2a6a", "#6a4ab0", "#6b3f8a"]];
  const snowM = sm("#ffffff", { roughness: 0.9 });
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const c_ = cols[(i + (side > 0 ? 3 : 0)) % cols.length], h = 16 + ((i * 7 + (side > 0 ? 1 : 0)) % 3) * 2.5, z = 14 - i * 13.2;
    building(S, { x: side * 11, z, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, w: 13, h, col: c_[0], label: c_[1], shop: c_[2], awn: c_[3], shut: c_[4] });
    const tri = new THREE.Shape(); tri.moveTo(-6.6, 0); tri.lineTo(0, 5.5); tri.lineTo(6.6, 0); tri.lineTo(-6.6, 0);
    const cap = mesh(new THREE.ExtrudeGeometry(tri, { depth: 13.8, bevelEnabled: false }), snowM); cap.position.set(side * 17, h + 0.12, z - 6.9); S.add(cap);
    SNOWB.push({ x: side * 17, z, h }); }
  // lantern strings
  const lanM = sm("#e53935", { emissive: "#ff3a2a", emissiveIntensity: 0.5 });
  for (let k = 0; k < 6; k++) { const z = 8 - k * 12; cable(S, [-10, 9, z], [10, 9, z], 0.03); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(0.42, 12, 10), lanM); l.scale.set(1, 1.25, 1); l.position.set(-7.5 + i * 2.5, 8.3, z); S.add(l); } }
  // central onsen pool
  const rockM = sm("#7f8790", { roughness: 0.9, flatShading: true }), hotM = sm("#5fd3d8", { roughness: 0.1, emissive: "#1f8a9a", emissiveIntensity: 0.35 });
  function pool(x, z, r) { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const rk = mesh(new THREE.DodecahedronGeometry(0.75 * r / 4, 0), rockM); rk.position.set(x + Math.cos(a) * r, 0.35, z + Math.sin(a) * r); rk.rotation.set(i, i * 2, 0); S.add(rk); }
    const w = mesh(new THREE.CircleGeometry(r, 32), hotM, false); w.rotation.x = -Math.PI / 2; w.position.set(x, 0.45, z); S.add(w); }
  pool(0, -22, 4.2); pool(-3.2, -48, 2.6); pool(3.4, -36, 2.4);
  // ramen yatai
  { const Y = new THREE.Group(); Y.position.set(-3.6, 0, 3); Y.rotation.y = 0.5; S.add(Y); const wood = sm("#a8763e");
    const b = rbm(3.6, 1.8, 1.8, wood, 0.08); b.position.y = 0.9; Y.add(b); const rf = rbm(4.2, 0.25, 2.4, sm("#5a3a22"), 0.05); rf.position.y = 3.6; Y.add(rf);
    for (const x of [-1.7, 1.7]) { const p = rbm(0.15, 1.8, 0.15, wood, 0.02); p.position.set(x, 2.7, 0.8); Y.add(p); }
    const nT = cvTex(256, 64, (g, w, h) => { g.fillStyle = "#c0392b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 40px 'IPAGothic','WenQuanYi Zen Hei',sans-serif"; g.textAlign = "center"; g.fillText("ら ー め ん", w / 2, 46); });
    const nr = mesh(new THREE.PlaneGeometry(3.6, 0.9), sm("#fff", { map: nT, side: THREE.DoubleSide }), false); nr.position.set(0, 3.05, 0.95); Y.add(nr);
    const lan = mesh(new THREE.SphereGeometry(0.35, 12, 10), lanM); lan.scale.set(1, 1.3, 1); lan.position.set(1.9, 2.9, 1.0); Y.add(lan); }
  // snowy trees
  for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (30 + (i * 7) % 20), z = 20 - i * 7; const tk = mesh(new THREE.CylinderGeometry(0.4, 0.5, 3, 6), sm("#6a4a2a")); tk.position.set(x, 1.5, z); S.add(tk);
    for (let k = 0; k < 3; k++) { const c_ = mesh(new THREE.ConeGeometry(3 - k * 0.8, 3.2, 8), sm(k === 2 ? "#ffffff" : "#2f6b4a")); c_.position.set(x, 4 + k * 2, z); S.add(c_); } }
  // back rows + snowy hills
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { const h = 14 + (i % 3) * 3; const b = mesh(new THREE.BoxGeometry(12, h, 12), sm(["#f4e3c4", "#cfe3f7", "#f7d0d8", "#fff3b0"][i % 4])); b.position.set(side * 26, h / 2, 16 - i * 13); S.add(b); const r = mesh(new THREE.ConeGeometry(9, 5, 4), snowM); r.position.set(side * 26, h + 2.5, 16 - i * 13); r.rotation.y = Math.PI / 4; S.add(r); }
  for (let i = 0; i < 8; i++) { const h = mesh(new THREE.SphereGeometry(40, 20, 12), sm("#eef4ff", { roughness: 0.95 }), false); h.scale.set(1.6, 0.45, 1); h.position.set(-160 + i * 45, -6, -190); S.add(h); }
  // the Dragon Bath (龍の湯) at the end of the street
  { const D = new THREE.Group(); D.position.set(0, 0, -84); S.add(D); const wood = sm("#8a5232", { roughness: 0.7 });
    const body = rbm(34, 14, 14, wood, 0.2); body.position.set(0, 7, -7); D.add(body);
    const roof = mesh(new THREE.CylinderGeometry(0.1, 1, 1, 4, 1), sm("#3a3f4a")); roof.scale.set(28, 8, 12); roof.rotation.y = Math.PI / 4; roof.position.set(0, 18, -7); D.add(roof);
    const rs = mesh(new THREE.BoxGeometry(36, 1.2, 16), snowM); rs.position.set(0, 14.6, -7); D.add(rs);
    const nT = cvTex(512, 160, (g, w, h) => { g.fillStyle = "#b71c1c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f3c623"; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = "#fff"; g.font = "bold 110px 'IPAGothic','WenQuanYi Zen Hei',sans-serif"; g.textAlign = "center"; g.fillText("龍の湯", w / 2, 122); });
    const sg = mesh(new THREE.PlaneGeometry(14, 4.4), sm("#fff", { map: nT }), false); sg.position.set(0, 11, 0.05); D.add(sg);
    const nr = mesh(new THREE.PlaneGeometry(8, 3), sm("#1f3f9a", { side: THREE.DoubleSide }), false); nr.position.set(0, 5.5, 0.08); D.add(nr);
    const door = rbm(7, 5.5, 0.3, sm("#2a1a10"), 0.05); door.position.set(0, 2.75, 0.02); D.add(door);
    // dragon on the roof
    const dg = sm("#2ea65a", { roughness: 0.5 }); for (let i = 0; i < 14; i++) { const s_ = mesh(new THREE.SphereGeometry(1.1 - i * 0.04, 12, 10), dg); s_.position.set(-13 + i * 2, 21 + Math.sin(i * 0.9) * 1.6, -7); D.add(s_); }
    const hd = mesh(new THREE.SphereGeometry(1.6, 14, 12), dg); hd.scale.set(1.3, 1, 1); hd.position.set(15.5, 23.5, -6); D.add(hd);
    for (const s of [-1, 1]) { const hr = mesh(new THREE.ConeGeometry(0.3, 1.6, 8), sm("#f3c623")); hr.position.set(15, 25.3, -6 + s * 0.7); hr.rotation.z = 0.4; D.add(hr); const e = mesh(new THREE.SphereGeometry(0.25, 8, 6), sm("#ffd23f", { emissive: "#ffb000", emissiveIntensity: 0.6 })); e.position.set(16.8, 24, -6 + s * 0.7); D.add(e); }
    // the big plug (栓) in a stone basin in front
    const bas = rbm(9, 1.6, 6, sm("#9aa0a8", { roughness: 0.9 }), 0.2); bas.position.set(0, 0.8, PLUGZ + 84); D.add(bas);
    const pl = mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.9, 24), sm("#6a4a2a")); pl.position.set(0, 2.05, PLUGZ + 84); D.add(pl);
    const hnd = rbm(0.4, 1.2, 2.6, sm("#444", { metalness: 0.6 }), 0.1); hnd.position.set(0, 2.9, PLUGZ + 84); D.add(hnd); }
};
const insideS = () => { SETS.snow.userData.sky.material.map = DOME.day; };
// ===================== SHOTS =====================
function crowd(t, list) { list.forEach(([p, x, z, ry, fn], i) => { put(p, "snow", x, 0, z, ry); idle(p, t + i); if (fn) fn(p, i); }); }
// ===== HOOK — identical visual hook =====
S(0, "ext", "day", 50, C("ext", [70, 150, -330], [0, 70, 0], [0, 46, -78], [0, 45, -24]), (lt) => {
  extCommon(); yasStand(); yas.extras.butt.visible = true; idle(yas, lt, 0.3); trafficRoad(lt, 0.06);
  return [BP(BX("ext", 0, 62, -26), "🏙️ 40,000,000人", j(0.16), { kind: "gold", size: 50, life: j(2.85) - j(0.16) })];
});
S(j(2.88), "ext", "day", 62, C("ext", [0, -303, -125], [0, -303, 0], [0, -303, 95], [0, -303, 200]), (lt) => { extCommon(); trafficTunnel(lt); return []; });
// the snowy onsen town
S(j(3.78), "snow", "day", 50, snowCam([0, 60, 46], [0, 4, -40], [0, 38, 24], [0, 5, -50]), (lt) => {
  insideS(); const t0 = j(3.78); steam(0, -22, lt, 8, 4, 10, 1.4); steam(-3.2, -48, lt, 5, 3, 8); steam(3.4, -36, lt, 5, 3, 8); snowfall("snow", lt, 0, 0, -20, 40, 30, 1.6);
  PEOPLE.forEach((p, i) => { put(p, "snow", -3 + i * 1.6, 0, 8 - i * 7, i % 2 ? Math.PI : 0); walk(p, lt + i, 0.9); p.root.position.z += (i % 2 ? -1 : 1) * lt * 1.6; });
  return [BP(SB(0, 28, -20), "ケツランド", 0.2, { kind: "gold", size: 72, life: j(4.48) - t0 - 0.1 }),
    BP(SB(0, 14, -22), "♨️ 温泉 ×100", j(4.48) - t0, { size: 42 }), BP(SB(-6, 16, 2), "🍜 ラーメン屋 ×500", j(5.52) - t0, { size: 40 })];
});
S(j(6.8), "snow", "day", 40, snowCam([2.5, 3.2, -11], [0, 1.8, -17.5], [2, 3.0, -12.5], [0, 1.8, -17.5]), (lt) => {
  insideS(); const t0 = j(6.8); steam(0, -22, lt, 8, 4, 10, 1.2); snowfall("snow", lt, 0, 0, -16, 14, 10);
  penguin(0, 0, -17.2, 0.2, lt); PENG.rotation.y = lt > j(7.6) - t0 ? 0.2 + Math.sin(lt * 3) * 0.3 : 0.2;
  return [BP(SB(0, 4.6, -17.2), "🐧 …なぜか？", j(7.6) - t0, { size: 44 })];
});
// she takes a bath → spring
S(j(8.72), "snow", "day", 46, snowCam([1.5, 6, 16], [0, 5, 0], [1.2, 5.6, 14.5], [0, 5.2, 0]), (lt) => {
  insideS(); const t0 = j(8.72); const spring = lt > j(10.08) - t0 - 0.2; if (spring) petals(lt, 0, 2, 18, 14); else snowfall("snow", lt, 0, 0, 2, 18, 14);
  crowd(lt, [[p1, -2.6, 0.5, 0.3], [p2, 0, -1.4, 0], [p4, 2.6, 0.8, -0.3]]); [p1, p2, p4].forEach((p) => { p.face(spring ? { eyes: "happy", mouth: "grin" } : { eyes: "open", mouth: "flat" }); if (spring) p.arms[1].rotation.set(-2.6, 0, -0.4); });
  return [BP(SB(0, 10.5, -4), "🛁 ユイのお風呂", 0.25, { size: 42, life: j(10.08) - t0 - 0.4 }), BP(SB(0, 10.5, -4), "🌸 春！", j(10.08) - t0, { kind: "gold", size: 56 })];
});
// she eats ice cream → snow
S(j(11.2), "snow", "day", 46, snowCam([1.0, 5.4, 15], [0, 4.6, 0], [0.6, 5.2, 13.5], [0, 4.8, 0]), (lt) => {
  insideS(); const t0 = j(11.2); const sn = lt > j(12.32) - t0 - 0.2; if (sn) snowfall("snow", lt, 0, 0, 2, 18, 14, 2.2);
  crowd(lt, [[p3, -2.8, 0.6, 0.35], [p5, 0, -1.2, 0], [p1, 2.8, 0.4, -0.35]]); [p3, p5, p1].forEach((p) => { p.face(sn ? { eyes: "wide", mouth: "o" } : SMILE); p.neck.rotation.x = sn ? -0.4 : 0; });
  return [BP(SB(0, 10.5, -4), "🍦 アイス", 0.25, { size: 44, life: j(12.32) - t0 - 0.4 }), BP(SB(0, 10.5, -4), "❄️ 雪！", j(12.32) - t0, { kind: "gold", size: 56 })];
});
// winter: she sits in the snow for hours
S(j(13.3), "ext", "day", 46, C("ext", [120, 120, 240], [0, 70, 0], [105, 112, 215], [0, 62, 0]), (lt) => {
  extCommon(); winter(); const t0 = j(13.3); yas.extras.beanie.visible = true; snowfall("ext", lt * 6, 60, 40, 120, 200, 160, 14);
  const k = eio(clamp((lt - (j(16.03) - t0) + 0.1) / 0.6, 0, 1)); yuiSit(k); yas.face(k > 0.9 ? { eyes: "happy", mouth: "smile" } : SMILE); idle(yas, lt, 0.3);
  return [BP(headC(yas).add(V(0, 14, 0)), "⛄ 冬", j(14.99) - t0, { kind: "red", size: 52, life: j(16.0) - j(14.99) }), BP(headC(yas).add(V(0, 14, 0)), "🪑 雪の上に…", j(16.03) - t0, { size: 44, life: j(17.5) - j(16.03) }), BP(headC(yas).add(V(0, 14, 0)), "⏰ 何時間も", j(17.56) - t0, { kind: "gold", size: 48 })];
});
// ===== Ren & grandpa =====
S(j(18.3), "snow", "day", 40, snowCam([1.0, 4.8, -8.5], [0.2, 3.0, -19.5], [0.8, 4.6, -9.8], [0.2, 3.0, -19.5]), (lt) => {
  insideS(); const t0 = j(18.3); steam(0, -22, lt, 5, 4, 8, 0.8);
  put(ren, "snow", -1.6, 0, -17.6, 0.2, RENS); idle(ren, lt); ren.face(SMILE); if (lt < j(19.1) - t0) wave(ren, lt);
  put(jii, "snow", 1.8, 0, -18.4, -0.3); idle(jii, lt); jii.face(JOY); if (lt > j(19.15) - t0) jii.arms[1].rotation.set(-2.4, 0, -0.3);
  return [B(ren, "レン 👋", j(18.7) - t0, { kind: "green", size: 40, life: j(19.15) - j(18.7) }), B(jii, "👴 おじいちゃん ♨️ 温泉の番人", j(19.15) - t0, { kind: "gold", size: 32 })];
});
S(j(20.8), "snow", "day", 44, snowCam([0.5, 5.8, -4.5], [0.3, 3.0, -18], [0.3, 5.6, -6], [0.3, 3.0, -18]), (lt) => {
  insideS(); const t0 = j(20.8); const sad = lt > j(24.75) - t0;
  put(jii, "snow", 3.0, 0, -18.6, -0.5); idle(jii, lt); jii.face(sad ? SAD : FLAT); jii.neck.rotation.x = sad ? 0.3 : 0;
  put(ren, "snow", 1.5, 0, -17.2, -0.4, RENS); idle(ren, lt); ren.face(sad ? ANGRY : FLAT);
  [[p1, -3.2, -16.6, 0.6], [p3, -1.4, -15, 0.5], [p5, -2.6, -18.6, 0.7]].forEach(([p, x, z, ry], i) => { put(p, "snow", x, 0, z, ry); laugh(p, lt, i); if (i === 1) point(p, 1); else if (i === 2) p.arms[1].rotation.set(-2.5, 0, -0.9); });
  return [BP(SB(-2.4, 6.6, -16), "😂😂", j(21.3) - t0, { size: 46, life: j(22.5) - j(21.3) }), B(p3, "レン、温泉なんてもう古いよ！誰も来ないよ！😂", j(22.5) - t0, { size: 28 })];
});
// January morning: Yui builds a snowman, sitting for 3 hours
S(j(25.8), "ext", "morning", 44, C("ext", [-80, 80, 210], [10, 40, 0], [-70, 74, 186], [10, 38, 0]), (lt) => {
  extCommon(); winter(); const t0 = j(25.8); yas.extras.beanie.visible = true; snowfall("ext", lt * 6, -20, 40, 110, 200, 160, 14);
  const k = eio(clamp((lt - 0.3) / 0.8, 0, 1)); yuiSit(k, -14, 0, 0.5); yas.face({ eyes: "happy", mouth: "smile" });
  const b = clamp((lt - (j(27.38) - t0)) / 2.2, 0.15, 1); SNOWMAN.visible = true; SNOWMAN.position.set(X.ext + 22, 0, 20); SNOWMAN.scale.setScalar(GS * 0.6 * b); SNOWMAN.rotation.y = -0.4;
  yas.arms[0].rotation.set(-1.2 + Math.sin(lt * 5) * 0.3, 0, 0.3); yas.arms[1].rotation.set(-1.2 - Math.sin(lt * 5) * 0.3, 0, -0.3);
  return [BP(BX("ext", 0, 150, 0), "📅 1月の朝", 0.2, { kind: "red", size: 48, life: j(27.38) - t0 - 0.3 }), BP(BX("ext", 0, 150, 0), "⛄ 雪だるま作り", j(27.38) - t0, { size: 44, life: j(29.14) - j(27.38) }), BP(BX("ext", 0, 150, 0), "⏰ 3時間…", j(29.14) - t0, { kind: "gold", size: 52 })];
});
// the town freezes
S(j(31.4), "snow", "morning", 50, snowCam([0, 22, 30], [0, 6, -30], [0, 20, 26], [0, 6, -34]), (lt, d) => {
  insideS(); const t0 = j(31.4); const k = clamp(lt / 0.9, 0, 1); freeze(k); icicles(k); snowfall("snow", lt, 0, 0, 0, 40, 26, 1.6);
  return [BP(SB(0, 16, -20), "🥶 凍った！", 0.3, { kind: "red", size: 58 })];
});
S(j(32.58), "snow", "morning", 46, snowCam([4, 6, 8], [-10, 9, -6], [3, 6.5, 6], [-10, 10, -8]), (lt) => {
  insideS(); freeze(1); icicles(1); snowfall("snow", lt, -4, 0, 0, 24, 18);
  return [BP(SB(-9, 13, -4), "🏢 → 🧊", 0.15, { kind: "gold", size: 54 })];
});
S(j(33.6), "snow", "morning", 48, snowCam([7, 4, -2], [0, 2.4, -14], [6, 4.2, -4], [0, 2.4, -14]), (lt) => {
  insideS(); freeze(1); TRAIN.visible = true; TRAIN.position.set(X.snow, 0, -14); TRAIN.rotation.set(0, 0.6, 0); TRAIN.scale.setScalar(1); TRAIN.userData.ic.visible = true;
  return [BP(SB(0, 6.5, -14), "🚃 → つらら", 0.15, { kind: "gold", size: 52 })];
});
S(j(34.74), "snow", "morning", 40, snowCam([0, 3.4, 4.6], [0, 1.4, 0], [0, 3.1, 4.0], [0, 1.4, 0]), (lt) => {
  insideS(); RAMEN.visible = true; RAMEN.position.set(X.snow, 0.0, 0); RAMEN.scale.setScalar(1.2); RAMEN.rotation.set(0, lt * 0.3, 0); RAMEN.userData.ic.visible = lt > 0.35; snowfall("snow", lt, 0, 0, 0, 8, 6, 0.6);
  return [BP(SB(0, 3.0, 0), "🍜 → 🧊", 0.35, { kind: "gold", size: 52 })];
});
// the mayor trapped in ice in his underpants
S(j(36.0), "snow", "morning", 44, snowCam([1.2, 5.0, 10.5], [0, 3.8, 0], [1.0, 4.8, 9.4], [0, 3.8, 0]), (lt) => {
  insideS(); const t0 = j(36.0); freeze(1); snowfall("snow", lt, 0, 0, 2, 14, 10);
  put(prefC, "snow", 0, 0, 0, 0.1); prefC.extras.cueca.visible = true; prefC.extras.hat.visible = true; prefC.face({ eyes: "wide", mouth: "o" }); prefC.arms[0].rotation.set(-0.3, 0, 0.9); prefC.arms[1].rotation.set(-0.3, 0, -0.9);
  ICECUBE.visible = true; ICECUBE.position.set(X.snow, 2.6, 0); ICECUBE.scale.set(4, 5.4, 3); ICECUBE.rotation.set(0, 0.1, 0);
  return [BP(SB(0, 6.4, 0), "🎩 市長", 0.2, { kind: "red", size: 44, life: j(37.62) - t0 - 0.3 }), BP(SB(0, 6.4, 0), "🩲🧊", j(37.62) - t0, { size: 60 })];
});
// the idea
S(j(39.36), "snow", "morning", 40, F(ren, { d: 7, d1: 6.2, yaw: 0.35, dy: 0.1, ly: -1.2 }), (lt) => {
  insideS(); const t0 = j(39.36); freeze(1); snowfall("snow", lt, 0, 0, 2, 14, 10);
  put(ren, "snow", 0, 0, 2, 0.4, RENS); idle(ren, lt); ren.face(lt > j(39.8) - t0 ? { eyes: "wide", mouth: "o" } : { eyes: "squint", mouth: "flat" });
  return [BP(headC(ren).add(V(0, 1.4, 0)), "💡", j(39.8) - t0, { size: 64 })];
});
// the Dragon Bath, its plug frozen
S(j(40.72), "snow", "morning", 48, snowCam([4, 6, -42], [0, 12, -84], [3, 5, -50], [0, 9, -84]), (lt) => {
  insideS(); const t0 = j(40.72); freeze(1); ICECUBE.visible = true; ICECUBE.position.set(X.snow, 1.8, PLUGZ); ICECUBE.scale.set(5.4, 3.6, 5.4);
  put(ren, "snow", -5.6, 0, -58, Math.PI + 0.3, RENS); put(jii, "snow", -3.4, 0, -58.6, Math.PI + 0.3); [ren, jii].forEach((p) => { idle(p, lt); p.neck.rotation.x = -0.3; });
  return [BP(SB(0, 22, -84), "🐉 龍の湯", j(42.74) - t0, { kind: "gold", size: 56, life: j(43.9) - j(42.74) }), BP(SB(0, 7, PLUGZ), "🧊 栓が凍った…", j(43.94) - t0, { kind: "red", size: 46 })];
});
// two hammers: KAN! KAN! BAAN!
S(j(45.3), "snow", "morning", 44, snowCam([5, 10, PLUGZ - 12], [0, 2.8, PLUGZ + 2.6], [4.6, 9.6, PLUGZ - 11.4], [0, 2.8, PLUGZ + 2.6]), (lt) => {
  insideS(); const t0 = j(45.3); const hits = [j(46.74), j(47.14), j(47.46)].map((x) => x - t0); const broke = lt > hits[2] + 0.05;
  if (!broke) { ICECUBE.visible = true; ICECUBE.position.set(X.snow, 1.8, PLUGZ); ICECUBE.scale.set(5.4, 3.6, 5.4); }
  const sw = (lt2) => { let m = 1; for (const h of hits) { const d = lt2 - h; if (d > -0.25 && d < 0.1) m = Math.min(m, Math.abs(d) / 0.25); } return m; };
  put(ren, "snow", -2.4, 0, PLUGZ + 3.4, Math.PI - 0.5, RENS); put(jii, "snow", 2.4, 0, PLUGZ + 3.4, Math.PI + 0.5);
  [ren, jii].forEach((p, i) => { idle(p, lt); const m = sw(lt + i * 0.03); p.arms[1].rotation.set(-0.7 - 2.3 * m, 0, -0.1); p.face({ eyes: "squint", mouth: "open", brows: "angry" }); holdHammer(p, i, HAM[i]); });
  const res = [BP(SB(0, 7, PLUGZ), "🔨🔨 二人で！", 0.2, { kind: "gold", size: 46, life: hits[0] - 0.3 })];
  ["カン！", "カン！", "バーン！"].forEach((s, i) => res.push(BP(SB(i === 1 ? 2 : i === 2 ? 0 : -2, 6 + i, PLUGZ), s, hits[i], { kind: i === 2 ? "red" : "", size: 50 + i * 10, life: i === 2 ? 2 : hits[i + 1] - hits[i] })));
  if (broke) steam(0, PLUGZ, lt, 8, 3, 8, 1.3);
  return res;
});
// the hot water bursts out
S(j(48.0), "snow", "morning", 50, snowCam([8, 6, -44], [0, 12, PLUGZ], [9, 7, -40], [0, 16, PLUGZ]), (lt) => {
  insideS(); const t0 = j(48.0); freeze(1); const h = Math.min(30, lt * 40); GEY.visible = true; GEY.position.set(X.snow, h / 2, PLUGZ); GEY.scale.set(1, h, 1); steam(0, PLUGZ, lt, 8, 5, 26, 1.1);
  [[ren, -3, -58, RENS], [jii, 3, -58.6, 1]].forEach(([p, x, z, s]) => { put(p, "snow", x, 0, z, Math.PI, s); cheer(p, lt, x); p.neck.rotation.x = -0.6; p.face(JOY); });
  return [BP(SB(0, 20, PLUGZ), "♨️ 噴き出した！", 0.15, { kind: "gold", size: 52 })];
});
// steam spreads, the ice melts
S(j(48.9), "snow", "morning", 52, snowCam([0, 30, 36], [0, 6, -34], [0, 26, 30], [0, 6, -38]), (lt, d) => {
  insideS(); const t0 = j(48.9); const k = 1 - clamp((lt - (j(50.58) - t0) + 0.6) / (d - 0.4), 0, 1); freeze(k); icicles(k);
  steam(0, -60, lt, 10, 10, 18, 3); steam(0, -30, lt, 10, 16, 14, 3); steam(0, 0, lt, 10, 16, 12, 3);
  return [BP(SB(0, 20, -24), "🌫️ 湯気が広がる", 0.2, { size: 44, life: j(50.58) - t0 - 0.3 }), BP(SB(0, 20, -24), "💧 とけていく…", j(50.58) - t0, { kind: "green", size: 48 })];
});
// the mayor comes out all warm: "ごめんなさい"
S(j(51.7), "snow", "day", 42, snowCam([0.2, 4.8, 9.5], [0.3, 3.2, -0.4], [0.2, 4.6, 8.4], [0.3, 3.2, -0.4]), (lt) => {
  insideS(); const t0 = j(51.7);
  put(prefC, "snow", 1.6, 0, -0.6, -0.4); prefC.extras.cueca.visible = true; prefC.extras.hat.visible = true; idle(prefC, lt);
  const sorry = lt > j(53.76) - t0; prefC.face(sorry ? { eyes: "closed", mouth: "smile", brows: "sad" } : { eyes: "happy", mouth: "smile" }); if (sorry) prefC.neck.rotation.x = 0.45;
  put(ren, "snow", -1.6, 0, 0.6, 0.4, RENS); idle(ren, lt); ren.face(sorry ? JOY : SMILE);
  return [B(prefC, "☺️ ぽかぽか", j(52.26) - t0, { size: 42, life: j(53.7) - j(52.26) }), B(prefC, "レンくん、ごめんなさい 🙇", j(53.76) - t0, { kind: "gold", size: 36 })];
});
// ===== today: the best onsen town in the world =====
function bathers(lt) { [[p1, -1.6, -20.6, 0.6], [p2, 1.8, -21, -0.5], [p4, 0.2, -24.2, 0.1], [prefC, -2.2, -23.6, 1.2]].forEach(([p, x, z, ry], i) => { put(p, "snow", x, -1.2, z, ry); p.legs[0].rotation.x = p.legs[1].rotation.x = -Math.PI / 2; p.face({ eyes: "happy", mouth: "smile" }); p.arms[0].rotation.set(-0.3, 0, 0.6); p.arms[1].rotation.set(-0.3, 0, -0.6); if (p === prefC) prefC.extras.hat.visible = true; }); }
S(j(55.0), "snow", "day", 48, snowCam([3, 9, -4], [0, 2, -22], [2, 8, -7], [0, 2, -22]), (lt) => {
  insideS(); const t0 = j(55.0); steam(-3.2, -48, lt, 5, 3, 8); steam(3.4, -36, lt, 5, 3, 8); bathers(lt);
  penguin(2.6, -0.4, -23.4, -0.6, lt, 1.1);
  return [BP(SB(0, 10, -22), "♨️ 世界一の温泉の街", j(55.52) - t0, { kind: "gold", size: 42, life: j(57.84) - j(55.52) }), BP(SB(2.6, 5, -23.4), "🐧 毎日入浴中", j(57.84) - t0, { kind: "green", size: 46 })];
});
S(j(59.36), "ext", "day", 40, C("ext", [40, 148, 200], [0, 138, 0], [34, 146, 180], [0, 140, 0]), (lt) => {
  extCommon(); yasStand(); const t0 = j(59.36); idle(yas, lt, 0.4); yas.extras.beanie.visible = true; yas.face(lt > j(60.6) - t0 ? { eyes: "happy", mouth: "smile" } : { eyes: "closed", mouth: "smile" });
  yas.arms[1].rotation.set(-0.6, 0, -0.55); yas.neck.rotation.z = Math.sin(lt * 2) * 0.05;
  return [B(yas, "ちょっと寒かっただけ 😇", j(60.16) - t0, { size: 40 })];
});
// ===== CTA =====
S(j(61.36), "snow", "day", 44, snowCam([0.6, 4.4, -12.6], [0, 1.8, -21], [0.4, 4.2, -13.6], [0, 1.8, -21]), (lt) => {
  insideS(); const t0 = j(61.36);
  [[ren, -1.4, -20.4, 0.2, RENS], [jii, 1.4, -21, -0.2, 1]].forEach(([p, x, z, ry, s]) => { put(p, "snow", x, -1.1 * s, z, ry, s); p.legs[0].rotation.x = p.legs[1].rotation.x = -Math.PI / 2; p.face(JOY); });
  penguin(0, -0.3, -23.2, 0, lt, 1.0);
  if (lt > 0.25) { wave(ren, lt); wave(jii, lt, -1); }
  return [BP(SB(0, 5.2, -21), "チャンネル登録 🔔", 0.25, { kind: "red", size: 54 })];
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