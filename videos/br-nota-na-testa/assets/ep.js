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
        const fl = mesh(new THREE.PlaneGeometry(2.6, 1.7, 8, 2), sm("#fff", { side: THREE.DoubleSide, map: cvTex(96, 64, (g, w, h) => { g.fillStyle = "#16a34a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3c623"; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w - 8, h / 2); g.lineTo(w / 2, h - 6); g.lineTo(8, h / 2); g.fill(); g.fillStyle = "#1f3f9a"; g.beginPath(); g.arc(w / 2, h / 2, h / 4, 0, 7); g.fill(); }) })); fl.position.set(s * 4.6, 25.2, 1.2); M.add(fl); }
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
// ===== NOTA NA TESTA — everyone is born with a 0-10 grade on the forehead =====
const KEEP_CASE = new Set(["gabi", "perfeito"]);
window.KIDNAME = "GABI";
// ---------- characters ----------
const gabi = addCh(makeChar({ skin: "#c9916a", hair: "pigtails", hairColor: "#2b1a10", bow: "#7b2ff7", lashes: true, shirtColor: "#8e5cf7", sleeves: "short", pants: "#1f4fd1", shoes: "#ffffff", seed: 81,
  shirt: (g, w, h) => { g.fillStyle = "#ffd23f"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.57, r = i % 2 ? 22 : 50; g.lineTo(w / 2 + Math.cos(a) * r, 130 + Math.sin(a) * r); } g.fill(); } }));
const diretor = addCh(makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#2a2a2a", shirtColor: "#1f2a44", sleeves: "long", pants: "#1f2a44", shoes: "#111", seed: 82,
  shirt: (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#d4a017"; g.fillRect(w / 2 - 10, 20, 20, 120); } }));
const mae = addCh(makeChar({ skin: "#c9916a", hair: "long", hairColor: "#3a2214", lashes: true, shirtColor: "#e84393", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 83 }));
const velha = addCh(makeChar({ skin: "#e8b48a", hair: "bun", hairColor: "#f2f2f2", glasses: true, lashes: true, shirtColor: "#6c5ce7", sleeves: "long", pants: "#4a3a5a", shoes: "#5a3a2a", seed: 84 }));
const viz = addCh(makeChar({ skin: "#a8754e", hair: "bun", hairColor: "#111", lashes: true, shirtColor: "#00b894", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 85 }));
const aluno = addCh(makeChar({ skin: "#efc39b", hair: "spiky", hairColor: "#c8502a", shirtColor: "#e53935", pants: "#2f4f9a", shoes: "#ffffff", seed: 86 }));
const padeiro = addCh(makeChar({ skin: "#d9a074", hair: "short", hairColor: "#2b1a12", shirtColor: "#ffffff", sleeves: "short", pants: "#2c2c35", shoes: "#3a2a1a", seed: 87 }));
const furao = addCh(makeChar({ skin: "#f0c49a", hair: "spiky", hairColor: "#111", shirtColor: "#2d3436", pants: "#636e72", shoes: "#111", seed: 88 }));
const CRC = [["#e74c3c", "#f3cfae", "short", "#3b2414"], ["#27ae60", "#8a5a3a", "curly", "#111"], ["#f39c12", "#efc39b", "long", "#e0b040"], ["#3498db", "#c48a5e", "spiky", "#1b1b1b"],
  ["#1abc9c", "#6f4a32", "bun", "#111"], ["#e67e22", "#f0c49a", "short", "#7a4a2a"], ["#34495e", "#d9a074", "long", "#2b1a12"], ["#ff6f91", "#a8754e", "pigtails", "#111"],
  ["#9b59b6", "#f3cfae", "curly", "#5a3a22"], ["#16a085", "#8a5a3a", "short", "#111"]];
const kids = CRC.map(([sc, sk, hr, hc], i) => addCh(makeChar({ skin: sk, hair: hr, hairColor: hc, lashes: hr === "long" || hr === "bun" || hr === "pigtails", shirtColor: sc, pants: ["#2c2c35", "#2f4f9a", "#3a3a4a"][i % 3], shoes: "#fff", seed: 90 + i })));
// chef hat for the baker
{ const H = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.7, 20), sm("#ffffff")); b.position.y = 0.35; H.add(b); const t = mesh(new THREE.SphereGeometry(0.72, 20, 14), sm("#ffffff")); t.position.y = 0.85; t.scale.y = 0.6; H.add(t); H.position.y = 1.45; addExtra(padeiro, "hat", H); }
// fringe for the photo scene
{ const fr = rbm(1.45, 0.45, 0.3, sm("#2b1a10", { roughness: 0.7 }), 0.12); fr.position.set(0, 1.08, 0.64); addExtra(gabi, "fringe", fr); }
// ---------- forehead grade ----------
const NT = {};
function noteTex(v, sticker) {
  const k = v + (sticker ? "s" : ""); if (NT[k]) return NT[k];
  return (NT[k] = cvTex(256, 160, (g, w, h) => {
    const col = v === 10 ? "#f5b700" : v >= 7 ? "#16a34a" : v >= 4 ? "#ff8a00" : "#e11d2e";
    g.fillStyle = sticker ? "#fff7cc" : "#ffffff"; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 34); g.fill(); g.lineWidth = 12; g.strokeStyle = col; g.stroke();
    g.fillStyle = col; g.font = "900 112px 'Montserrat', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(v), w / 2, h / 2 + 6);
    if (sticker) { g.fillStyle = "#d8d2b8"; g.beginPath(); g.moveTo(w - 6, h - 58); g.lineTo(w - 58, h - 6); g.lineTo(w - 6, h - 6); g.fill(); }
  }));
}
const NOTEM = new Map();
function makeNote(ch) { const m = new THREE.MeshBasicMaterial({ map: noteTex(5), transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }); const p = mesh(new THREE.PlaneGeometry(0.62, 0.39), m, false); p.position.set(0, 1.0, 0.8); p.rotation.x = -0.12; addExtra(ch, "note", p); NOTEM.set(ch, m); }
[gabi, diretor, mae, velha, viz, aluno, padeiro, furao, ...kids].forEach(makeNote);
function note(ch, v, sticker = false) { const m = NOTEM.get(ch); ch.extras.note.visible = true; const t = noteTex(v, sticker); if (m.map !== t) { m.map = t; m.needsUpdate = true; } }
// flying sticker (pulled off)
const STK = prop(mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshBasicMaterial({ map: noteTex(10, true), transparent: true, toneMapped: false, side: THREE.DoubleSide }), false));
// sticker rolls
function roll(v) { const g = new THREE.Group(); const r = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 28), sm("#fff8d6", { roughness: 0.6 })); r.rotation.x = Math.PI / 2; g.add(r);
  const hole = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 16), sm("#8a6a3a")); hole.rotation.x = Math.PI / 2; g.add(hole);
  const tail = mesh(new THREE.PlaneGeometry(0.62, 1.4), new THREE.MeshStandardMaterial({ map: cvTex(128, 290, (gg, w, h) => { gg.fillStyle = "#fff7cc"; gg.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const y = 20 + i * 140; gg.fillStyle = v === 10 ? "#f5b700" : "#e11d2e"; gg.font = "900 80px sans-serif"; gg.textAlign = "center"; gg.fillText(String(v), w / 2, y + 90); } }), side: THREE.DoubleSide }), false);
  tail.position.set(0, -0.55, 0.56); tail.rotation.x = -1.2; g.add(tail);
  const lab = mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ map: cvTex(128, 128, (gg, w, h) => { gg.fillStyle = "#fff7cc"; gg.beginPath(); gg.arc(64, 64, 62, 0, 7); gg.fill(); gg.fillStyle = v === 10 ? "#f5b700" : "#e11d2e"; gg.font = "900 64px sans-serif"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(String(v), 64, 68); }), toneMapped: false }), false); lab.position.z = 0.26; g.add(lab); return g; }
const ROLL10 = prop(roll(10)), ROLL2 = prop(roll(2));
// drawer
const DRAWER = prop(new THREE.Group());
{ const m = sm("#6b4423", { roughness: 0.6 }); const b = rbm(3.2, 0.12, 2.0, m, 0.03); DRAWER.add(b); for (const [x, z, w, d] of [[0, 1.0, 3.2, 0.12], [0, -1.0, 3.2, 0.12], [-1.6, 0, 0.12, 2.0], [1.6, 0, 0.12, 2.0]]) { const s = rbm(w, 0.7, d, m, 0.02); s.position.set(x, 0.35, z); DRAWER.add(s); }
  const k = mesh(new THREE.SphereGeometry(0.12, 12, 10), sm("#d4a017", { metalness: 0.8 })); k.position.set(0, 0.4, 1.1); DRAWER.add(k); }
// posters + statue pedestal + trophy + bus + dog + bags + sandwich + plate + bench + bakery sign
const posterT = cvTex(256, 340, (g, w, h) => { g.fillStyle = "#1f3f9a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5b700"; g.font = "900 46px sans-serif"; g.textAlign = "center"; g.fillText("PERFEITO", w / 2, 60); g.fillStyle = "#efc39b"; g.beginPath(); g.roundRect(68, 92, 120, 120, 30); g.fill(); g.fillStyle = "#2a2a2a"; g.fillRect(64, 86, 128, 32); g.fillStyle = "#111"; g.fillRect(100, 140, 12, 16); g.fillRect(146, 140, 12, 16); g.strokeStyle = "#111"; g.lineWidth = 6; g.beginPath(); g.arc(128, 172, 22, 0.2, 2.9); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.roundRect(78, 236, 100, 64, 16); g.fill(); g.fillStyle = "#f5b700"; g.font = "900 54px sans-serif"; g.fillText("10", w / 2, 290); });
const POSTERS = Array.from({ length: 6 }, () => prop(mesh(new THREE.PlaneGeometry(2.4, 3.2), sm("#fff", { map: posterT }), false)));
function postersOn() { POSTERS.forEach((p, i) => { p.visible = true; const side = i % 2 ? 1 : -1; p.position.set(X.town + side * 9.0, 4.2, -4 - Math.floor(i / 2) * 9); p.rotation.y = -side * Math.PI / 2; }); }
const PED = prop(new THREE.Group());
{ const b = rbm(3.4, 2.2, 3.4, sm("#c9c4b8", { roughness: 0.8 }), 0.1); b.position.y = 1.1; PED.add(b); const pl = mesh(new THREE.PlaneGeometry(2.6, 0.6), sm("#fff", { map: signT("SEU PERFEITO", "#d4a017", "#3a2a10") }), false); pl.position.set(0, 1.2, 1.71); PED.add(pl); }
const TROPHY = prop(new THREE.Group());
{ const gm = sm("#f5c242", { metalness: 0.85, roughness: 0.25 }); const cup = mesh(new THREE.CylinderGeometry(0.42, 0.18, 0.7, 24), gm); cup.position.y = 0.9; TROPHY.add(cup); const st = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), gm); st.position.y = 0.4; TROPHY.add(st); const bs = rbm(0.6, 0.2, 0.6, sm("#3a2a10"), 0.03); bs.position.y = 0.1; TROPHY.add(bs); for (const s of [-1, 1]) { const h_ = mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), gm); h_.position.set(s * 0.46, 0.95, 0); h_.rotation.y = Math.PI / 2; TROPHY.add(h_); } }
const ONIBUS = prop(new THREE.Group());
{ const y = sm("#f3c623", { roughness: 0.5 }); const low = rbm(12, 2.6, 3.6, y, 0.2); low.position.y = 1.7; ONIBUS.add(low); const roof = rbm(12, 0.6, 3.6, y, 0.2); roof.position.y = 5.5; ONIBUS.add(roof);
  for (let i = 0; i <= 6; i++) { const p = rbm(0.25, 2.4, 3.6, y, 0.05); p.position.set(-6 + i * 2, 4.1, 0); ONIBUS.add(p); }
  const back = rbm(12, 2.4, 0.15, sm("#22303c"), 0.02); back.position.set(0, 4.1, -1.7); ONIBUS.add(back);
  const sg = mesh(new THREE.PlaneGeometry(4, 0.8), sm("#fff", { map: signT("ÔNIBUS 10", "#ffffff", "#1d2a5a") }), false); sg.position.set(0, 2.2, 1.82); ONIBUS.add(sg);
  for (const x of [-4, 4]) for (const z of [-1.8, 1.8]) { const wh = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 20), sm("#222")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.8, z); ONIBUS.add(wh); } }
const DOG = prop(new THREE.Group());
{ const dm = sm("#c68642", { roughness: 0.7 }); const b = rbm(1.6, 0.8, 0.8, dm, 0.25); b.position.y = 1.0; DOG.add(b); const h_ = rbm(0.8, 0.7, 0.7, dm, 0.2); h_.position.set(0.95, 1.5, 0); DOG.add(h_);
  const sn = rbm(0.4, 0.3, 0.4, sm("#a86a32"), 0.1); sn.position.set(1.4, 1.38, 0); DOG.add(sn); const no = mesh(new THREE.SphereGeometry(0.08, 10, 8), sm("#111")); no.position.set(1.6, 1.45, 0); DOG.add(no);
  for (const z of [-0.2, 0.2]) { const e = mesh(new THREE.SphereGeometry(0.06, 10, 8), sm("#111")); e.position.set(1.32, 1.65, z); DOG.add(e); const ear = rbm(0.18, 0.45, 0.2, sm("#8a5a2a"), 0.06); ear.position.set(0.85, 1.75, z * 1.6); DOG.add(ear); }
  for (const [x, z] of [[-0.6, -0.25], [-0.6, 0.25], [0.6, -0.25], [0.6, 0.25]]) { const l = rbm(0.22, 0.7, 0.22, dm, 0.06); l.position.set(x, 0.35, z); DOG.add(l); }
  const tl = rbm(0.6, 0.14, 0.14, dm, 0.05); tl.position.set(-0.95, 1.4, 0); tl.rotation.z = 0.7; DOG.add(tl); DOG.userData.tail = tl; }
const BAGS = [prop(rbm(0.9, 1.1, 0.5, sm("#f4e3c4"), 0.05)), prop(rbm(0.9, 1.1, 0.5, sm("#f4e3c4"), 0.05))];
const SAND = prop(rbm(0.7, 0.25, 0.5, sm("#e8b96a"), 0.1));
const PLATE = prop(new THREE.Group());
{ const p = mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.1, 24), sm("#fff")); PLATE.add(p); const f = mesh(new THREE.SphereGeometry(0.45, 14, 10), sm("#9aa66a")); f.scale.y = 0.35; f.position.y = 0.1; PLATE.add(f); }
const BENCH = prop(new THREE.Group());
{ const w = sm("#8a5a2a"); const s = rbm(5, 0.25, 1.2, w, 0.05); s.position.y = 1.4; BENCH.add(s); const bk = rbm(5, 1.0, 0.2, w, 0.05); bk.position.set(0, 2.2, -0.55); BENCH.add(bk); for (const x of [-2.2, 2.2]) { const l = rbm(0.2, 1.4, 1.0, sm("#333"), 0.03); l.position.set(x, 0.7, 0); BENCH.add(l); } }
const PADSIGN = prop(new THREE.Group());
{ const c_ = rbm(5, 2.2, 1.6, sm("#c0392b"), 0.1); c_.position.y = 1.1; PADSIGN.add(c_); const top = rbm(5.2, 0.2, 1.8, sm("#f4ede0"), 0.04); top.position.y = 2.3; PADSIGN.add(top);
  const sg = mesh(new THREE.PlaneGeometry(4.6, 1.0), sm("#fff", { map: signT("PADARIA", "#fff3c4", "#8a2a1a") }), false); sg.position.set(0, 1.3, 0.81); PADSIGN.add(sg);
  const pr = mesh(new THREE.PlaneGeometry(2.4, 1.2), sm("#fff", { map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#222"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("PÃO: R$ 1", w / 2, 50); g.fillStyle = "#ff6b6b"; g.fillText("NOTA < 5: R$ 2", w / 2, 98); }) }), false); pr.position.set(0, 4.2, -0.2); PADSIGN.add(pr);
  const pole = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), sm("#333")); pole.position.set(0, 3.0, -0.2); PADSIGN.add(pole);
  for (let i = 0; i < 3; i++) { const b = makeBaguette(); b.rotation.z = Math.PI / 2; b.position.set(-1.2 + i * 1.2, 2.55, 0); b.scale.setScalar(0.6); PADSIGN.add(b); } }
const CAM = prop(new THREE.Group());
{ const b = rbm(0.9, 0.6, 0.4, sm("#222"), 0.06); CAM.add(b); const l = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), sm("#555", { metalness: 0.6 })); l.rotation.x = Math.PI / 2; l.position.z = 0.3; CAM.add(l); }
const FLASH = () => { const f = document.getElementById("flash"); if (f) f.style.opacity = 0.9; };
RESETS.push(() => { const f = document.getElementById("flash"); if (f) f.style.opacity = 0; });
// helpers

const SMUG = { eyes: "happy", mouth: "smile" };
const SHINE = { eyes: "sparkle", mouth: "grin" };
const SHOCK = { eyes: "wide", mouth: "o", brows: "sad" };
const BX = (set, x, y, z) => V(X[set] + x, y, z);
const STREET = (lt, z0 = -6) => { [kids[5], kids[6], kids[9]].forEach((w, i) => { const dir_ = i % 2 ? 1 : -1; put(w, "town", -3.5 + i * 3.4, 0, z0 - 10 + dir_ * ((lt * 1.2 + i * 4) % 16) - dir_ * 8, dir_ > 0 ? 0 : Math.PI, 1); walk(w, lt + i, 0.6); note(w, [7, 4, 9][i]); }); };
const HALLKIDS = (lt) => { kids.forEach((k, i) => { sitOn(k, REF.hallChairs[i + 2], Math.PI, KS * 1.1); note(k, [8, 6, 9, 7, 5, 8, 6, 9, 4, 7][i]); }); };
const HALLKIDS2 = (lt) => { kids.forEach((k, i) => { sitOn(k, REF.hallChairs[i + 2], Math.PI, KS * 1.1); note(k, [8, 6, 9, 7, 5, 8, 6, 9, 4, 7][i]); idle(k, lt + i, 0.3); }); };

// ===== P1 — the rule =====
S(0, "town", "day", 42, C("town", [3.4, 5.8, 15.0], [0, 4.4, -2], [2.6, 5.4, 12.6], [0, 4.4, -2]), (lt) => {
  STREET(lt, -4); put(kids[0], "town", -1.4, 0, 1.6, 0.2); idle(kids[0], lt); note(kids[0], 8); kids[0].face(SMUG); put(kids[1], "town", 1.6, 0, 1.0, -0.3); idle(kids[1], lt + 1); note(kids[1], 3); kids[1].face(FLAT);
  return [BP(V(0, 8.4, 0), "nota na testa 🏷️", c("testa") - 0.3, { kind: "gold", size: 44 })];
});
S(c("de") - 0.1, "town", "day", 38, F(kids[2], { d: 3.6, d1: 3.1, yaw: 0.15, dy: 0.25, ly: 0.2 }), (lt) => {
  put(kids[2], "town", 0, 0, 0, 0.2); idle(kids[2], lt, 0.3); kids[2].face({ eyes: "wide", mouth: "smile" }); note(kids[2], Math.min(10, Math.floor(lt * 11)));
  return [B(kids[2], "0 ➜ 10", 0.15, { kind: "gold", size: 46 })];
});
S(c("ela") - 0.1, "town", "day", 42, C("town", [2.6, 4.4, 8.6], [-0.4, 3.6, 0], [2.0, 4.2, 7.4], [-0.4, 3.6, 0]), (lt) => {
  put(kids[3], "town", -2.0, 0, 0, 0.9); idle(kids[3], lt); kids[3].face(JOY); note(kids[3], 9); kids[3].arms[1].rotation.set(-1.4, 0, -0.2);
  put(kids[4], "town", 1.2, 0, 0, -0.9); idle(kids[4], lt); kids[4].face({ eyes: "happy", mouth: "smile" }); note(kids[4], 8);
  return [B(kids[3], "Bom dia! 😊", 0.2, { size: 38 })];
});
S(c("ajudou") - 0.1, "town", "day", 40, C("town", [-5.5, 4.4, -3.0], [0.6, 3.0, -12], [-5.0, 4.2, -4.0], [0, 3.0, -12]), (lt) => {
  const t0 = c("ajudou") - 0.1, ts = c("sobe") - t0; const x = 2.6 - lt * 1.1;
  put(aluno, "town", x - 1.1, 0, -12, -Math.PI / 2, KS); walk(aluno, lt, 0.5); put(velha, "town", x, 0, -12, -Math.PI / 2); walk(velha, lt, 0.5); aluno.arms[1].rotation.set(-0.9, 0, 0.6); aluno.face(JOY); velha.face(SMUG);
  note(aluno, lt < ts ? 7 : 8); note(velha, 9);
  return [B(aluno, "+1 ⬆️", ts, { kind: "green", size: 48 })];
});
S(c("furou") - 0.1, "town", "day", 40, C("town", [-1.2, 5.0, -0.5], [-1.6, 3.2, -15], [-1.2, 4.8, -1.5], [-1.6, 3.2, -15]), (lt) => {
  const t0 = c("furou") - 0.1, td = c("desce") - t0; PADSIGN.visible = true; PADSIGN.position.set(X.town - 5.6, 0, -15); PADSIGN.rotation.y = Math.PI / 2;
  [kids[0], kids[1], kids[3]].forEach((k, i) => { put(k, "town", -2.6 + i * 1.7, 0, -15, -Math.PI / 2, KS * 1.15); idle(k, lt + i); note(k, [8, 6, 9][i]); k.face(i ? { eyes: "squint", mouth: "frown", brows: "angry" } : FLAT); });
  const k = clamp(lt / 0.9, 0, 1); put(furao, "town", lerp(-1.0, -4.0, k), 0, lerp(-12.0, -15.0, k), -Math.PI / 2 - 0.4 * (1 - k)); if (k < 1) walk(furao, lt, 0.8); else idle(furao, lt); furao.face({ eyes: "squint", mouth: "smirk" }); note(furao, lt < td ? 6 : 5);
  return [B(furao, "-1 ⬇️", td, { kind: "red", size: 48 })];
});
S(c("na", 2) - 0.1, "town", "day", 40, C("town", [-4.4, 4.8, -4.0], [-4.6, 3.6, -15.0], [-4.4, 4.6, -4.8], [-4.6, 3.6, -15.0]), (lt) => {
  PADSIGN.visible = true; PADSIGN.position.set(X.town - 4.6, 0, -15); PADSIGN.rotation.y = Math.PI / 2;
  put(padeiro, "town", -6.0, 0, -15.4, Math.PI / 2); padeiro.extras.hat.visible = true; idle(padeiro, lt); talk(padeiro, lt, { eyes: "squint", mouth: "smirk" }); note(padeiro, 7);
  put(furao, "town", -3.2, 0, -14.6, -Math.PI / 2); idle(furao, lt); furao.face(SHOCK); note(furao, 3);
  return [B(padeiro, "Nota 3? Paga o dobro! 🥖", 0.25, { size: 36 })];
});
S(c("no") - 0.1, "town", "day", 40, C("town", [5.0, 5.2, 12.0], [0, 3.8, -1.0], [4.2, 5.0, 10.8], [0, 3.8, -1.0]), (lt) => {
  ONIBUS.visible = true; ONIBUS.position.set(X.town - 1.0, 0, -1.0); ONIBUS.rotation.y = 0;
  [[kids[2], 10, -0.2], [kids[7], 4, 3.6], [kids[8], 2, -4.0]].forEach(([k, v, x], i) => { put(k, "town", x, 0.6, -1.2, 0, KS * 1.1); idle(k, lt + i); note(k, v); k.face(v === 10 ? SHINE : FLAT); });
  return [B(kids[2], "Janela VIP 😎", 0.3, { kind: "gold", size: 38 })];
});
// ===== P2 — Gabi =====
S(c("eu") - 0.1, "town", "morning", 40, F(gabi, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.4, ly: 0.4 }), (lt) => {
  STREET(lt, -6); put(gabi, "town", 0, 0, 4, 0.2, KS); idle(gabi, lt); const t0 = c("eu") - 0.1, td = c("dois") - t0;
  if (lt < td) gabi.face(SMUG); else gabi.face({ eyes: "open", mouth: "flat" }); note(gabi, 2);
  return [B(gabi, "Gabi, 11 anos", 0.4, { kind: "green", size: 42, life: td - 0.4 }), B(gabi, "nota 2 😶", td, { kind: "red", size: 46 })];
});
S(c("ninguem") - 0.1, "field", "day", 42, C("field", [9.6, 4.6, 10.5], [2.6, 2.4, 1.0], [9.0, 4.4, 9.6], [2.6, 2.4, 1.0]), (lt) => {
  BENCH.visible = true; BENCH.position.set(X.field + 5.0, 0, 2.0); BENCH.rotation.y = -0.4; put(gabi, "field", 5.0, 1.4 + 0.47 * KS - 2 * KS, 2.2, -0.4, KS); gabi.legs[0].rotation.x = gabi.legs[1].rotation.x = -Math.PI / 2; gabi.face(SAD); note(gabi, 2);
  [kids[0], kids[1], kids[3], kids[4]].forEach((k, i) => { put(k, "field", -5 + (i % 2) * 2.2, 0, -2 + Math.floor(i / 2) * 2.2, 0.6, KS); laugh(k, lt, i); note(k, [8, 7, 9, 8][i]); });
  return [B(gabi, "😔", 0.4, { size: 52 })];
});
S(c("ninguem", 2) - 0.1, "field", "day", 42, C("field", [0.4, 4.6, 14.0], [0.4, 2.6, 0], [0.4, 4.6, 13.0], [0.4, 2.6, 0]), (lt) => {
  put(kids[2], "field", -2.2, 0, -1.4, 0.5, KS); idle(kids[2], lt); talk(kids[2], lt, SMUG); point(kids[2], 1); note(kids[2], 9);
  [kids[5], kids[6]].forEach((k, i) => { put(k, "field", -0.4 + i * 1.5, 0, -2.4, -0.3, KS); idle(k, lt + i); k.face(SMUG); note(k, [7, 6, 8][i]); });
  put(gabi, "field", 2.6, 0, 1.6, -0.4, KS); idle(gabi, lt); gabi.face(SAD); note(gabi, 2); gabi.arms[1].rotation.set(-2.6, 0, -0.2);
  return [B(kids[2], "Escolho o Pedro! 👉", 0.15, { size: 36 }), B(gabi, "e eu? 🙋‍♀️", 0.7, { size: 38 })];
});
S(c("a", 7) - 0.1, "town", "day", 40, C("town", [2.4, 4.6, 6.0], [-2.0, 3.2, 0], [2.0, 4.4, 5.4], [-2.0, 3.2, 0]), (lt) => {
  const t0 = c("a", 7) - 0.1, tf = c("franja") - t0;
  put(gabi, "town", -2.2, 0, 0, Math.PI / 2 - 0.5, KS); idle(gabi, lt); note(gabi, 2); if (lt > tf) { gabi.extras.fringe.visible = true; gabi.extras.note.visible = false; gabi.face({ eyes: "open", mouth: "flat" }); } else gabi.face(SMUG);
  put(mae, "town", 1.8, 0, 0.6, -Math.PI / 2 - 0.2); idle(mae, lt); mae.face(SMUG); note(mae, 7); mae.arms[0].rotation.set(-1.5, 0, 0.3); mae.arms[1].rotation.set(-1.5, 0, -0.3);
  mae.root.updateMatrixWorld(true); CAM.visible = true; CAM.position.copy(headC(mae).add(V(-0.55, -0.9, 0.62))); CAM.rotation.y = -0.7;
  if (lt > tf + 0.6 && lt < tf + 0.75) FLASH();
  return [B(mae, "Franja! 📸", tf - 0.3, { size: 40 })];
});
S(c("mas") - 0.1, "town", "day", 38, F(gabi, { d: 3.0, d1: 2.6, yaw: -0.2, dy: 0.3, ly: 0.4 }), (lt) => {
  put(gabi, "town", 0, 0, 4, 0.2, KS); idle(gabi, lt, 0.3); gabi.face({ eyes: "open", mouth: "flat", brows: "sad" }); note(gabi, 2);
  return [B(gabi, "🤔", 0.3, { size: 56 })];
});
S(c("eu", 3) - 0.1, "town", "day", 40, C("town", [-0.6, 3.8, 2.6], [-0.4, 2.0, -4.7], [-0.6, 3.6, 1.8], [-0.4, 2.0, -4.7]), (lt) => {
  put(gabi, "town", 0.8, 0, -4.6, -1.6, KS); idle(gabi, lt); gabi.face(JOY); note(gabi, 2); gabi.arms[1].rotation.set(-1.3, 0, 0);
  DOG.visible = true; DOG.position.set(X.town - 1.6, 0, -4.8); DOG.rotation.y = 0; DOG.userData.tail.rotation.z = 0.7 + Math.sin(lt * 20) * 0.4; DOG.scale.setScalar(0.9);
  gabi.root.updateMatrixWorld(true); SAND.visible = true; SAND.position.copy(handPos(gabi, 1)); SAND.position.y -= 0.2;
  return [BP(V(-1.6, 2.6, -4.8), "🐶❤️", 0.4, { size: 46 })];
});
S(c("eu", 4) - 0.1, "town", "day", 40, C("town", [3.0, 4.6, -6.0], [-0.4, 2.8, -16.5], [2.8, 4.4, -6.6], [-0.4, 2.8, -15.5]), (lt) => {
  const z = -18 + lt * 1.2; put(gabi, "town", 0.6, 0, z, 0, KS); walk(gabi, lt, 0.6); gabi.face(SMUG); note(gabi, 2); gabi.arms[0].rotation.set(-0.3, 0, 0.2); gabi.arms[1].rotation.set(-0.3, 0, -0.2);
  put(viz, "town", -1.4, 0, z, 0); walk(viz, lt + 0.5, 0.6); viz.face(JOY); note(viz, 8);
  gabi.root.updateMatrixWorld(true); BAGS.forEach((b, i) => { b.visible = true; b.position.copy(handPos(gabi, i)); b.position.y -= 0.5; });
  return [B(viz, "Obrigada, Gabi! 🛍️", 0.3, { size: 36 })];
});
S(c("e", 3) - 0.1, "town", "day", 36, F(gabi, { d: 2.4, d1: 2.0, yaw: 0.1, dy: 0.2, ly: 0.25 }), (lt) => {
  put(gabi, "town", 0, 0, 4, 0.2, KS); idle(gabi, lt, 0.2); gabi.face({ eyes: "squint", mouth: "flat" }); note(gabi, 2);
  return [B(gabi, "2. 😑", c("dois", 2) - c("e", 3) - 0.1, { kind: "red", size: 52 })];
});
// ===== P3 — the director =====
S(c("o", 4) - 0.1, "town", "day", 44, C("town", [2.0, 8.6, -15], [0, 4.4, -30], [1.6, 8.2, -16.5], [0, 4.4, -30]), (lt) => {
  postersOn(); put(diretor, "town", 0, 0, -30, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); wave(diretor, lt, 1);
  kids.slice(0, 6).forEach((k, i) => { put(k, "town", -4.5 + i * 1.8, 0, -25.6 + (i % 2) * 1.0, Math.PI, KS * 1.1); cheer(k, lt, i); note(k, [8, 6, 9, 7, 5, 8][i]); });
  return [BP(V(0, 9.4, -30), "o mais amado 💛", 0.6, { kind: "gold", size: 42 })];
});
S(c("seu") - 0.1, "town", "day", 38, F(diretor, { d: 3.4, d1: 2.9, yaw: 0.25, dy: 0.2, ly: 0.3 }), (lt) => {
  postersOn(); put(diretor, "town", 0, 0, -30, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true);
  return [B(diretor, "seu Perfeito", 0.3, { kind: "green", size: 44 }), BP(V(1.6, 1.5, -30), "10 desde sempre ⭐", c("dez", 3) - c("seu") , { kind: "gold", size: 36 })];
});
S(c("ele") - 0.1, "town", "day", 44, C("town", [-4.0, 5.0, 6.0], [3.0, 4.4, -16], [-3.2, 5.6, 3.6], [3.0, 5.4, -16]), (lt) => {
  postersOn(); PED.visible = true; PED.position.set(X.town + 2.0, 0, -16); PED.rotation.y = -0.3;
  put(diretor, "town", 2.0, 2.2, -16, -0.3, 1.3); diretor.face(SHINE); note(diretor, 10, true); diretor.arms[1].rotation.set(-2.6, 0, -0.3);
  return [BP(V(2.0, 1.2, -14), "estátua 🗿", c("estatua") - c("ele"), { size: 38 })];
});
S(c("e", 5) - 0.1, "town", "day", 34, F(diretor, { d: 3.4, d1: 3.0, yaw: -0.15, dy: 0.1, ly: 0.2 }), (lt) => {
  put(diretor, "town", 0, 0, -30, 0); idle(diretor, lt, 0.2); diretor.face(SHINE); note(diretor, 10, true); postersOn();
  return [B(diretor, "✨😁✨", 0.4, { size: 50 })];
});
// ===== P4 — the drawer =====
const OFF = (lt) => { put(diretor, "office", 0, 0, -7.0, 0); };
S(c("um", 2) - 0.1, "office", "day", 44, C("office", [6.0, 6.0, 8.0], [0, 3.0, -4.0], [5.0, 5.6, 7.0], [0, 3.0, -4.0]), (lt) => {
  const k = clamp(lt / 1.2, 0, 1); put(gabi, "office", lerp(6.0, 2.6, k), 0, lerp(4.0, -1.0, k), -2.6, KS); if (k < 1) walk(gabi, lt, 0.6); else idle(gabi, lt); gabi.face(FLAT); note(gabi, 2);
  gabi.arms[1].rotation.set(-1.2, 0, 0);
  return [B(gabi, "Licença? 📄", 0.3, { size: 38 })];
});
S(c("e", 6) - 0.1, "office", "day", 40, LZ(() => C("office", [2.6, REF.deskTop + 3.6, 0.6], [0.6, REF.deskTop + 0.3, -3.6], [2.2, REF.deskTop + 3.2, 0.0], [0.6, REF.deskTop + 0.3, -3.6])), (lt) => {
  DRAWER.visible = true; DRAWER.position.set(X.office + 0.6, REF.deskTop + 0.02, -3.6); ROLL10.visible = true; ROLL10.position.copy(DRAWER.position).add(V(-0.7, 0.6, 0.1)); ROLL2.visible = true; ROLL2.position.copy(DRAWER.position).add(V(0.7, 0.6, 0.1));
  return [BP(DRAWER.position.clone().add(V(0, 1.6, 0)), "gaveta aberta 👀", 0.3, { size: 38 })];
});
S(c("la") - 0.1, "office", "day", 34, LZ(() => C("office", [0.6, REF.deskTop + 3.0, 0.4], [0.6, REF.deskTop + 0.4, -3.6], [0.6, REF.deskTop + 2.8, -0.2], [0.6, REF.deskTop + 0.4, -3.6])), (lt) => {
  DRAWER.visible = true; DRAWER.position.set(X.office + 0.6, REF.deskTop + 0.02, -3.6); ROLL10.visible = true; ROLL10.position.copy(DRAWER.position).add(V(-0.7, 0.6, 0.1)); ROLL2.visible = true; ROLL2.position.copy(DRAWER.position).add(V(0.7, 0.6, 0.1));
  const t0 = c("la") - 0.1;
  return [BP(BX("office", -0.1, REF.deskTop + 1.4, -3.4), "10", c("um", 4) - t0, { kind: "gold", size: 52, life: 3 }), BP(BX("office", 1.3, REF.deskTop + 1.4, -3.4), "2", c("e", 7) - t0, { kind: "red", size: 52 })];
});
S(c("entao") - 0.1, "office", "day", 36, F(gabi, { d: 2.8, d1: 2.3, yaw: 0.3, dy: 0.2, ly: 0.3 }), (lt) => {
  put(gabi, "office", 2.6, 0, -1.0, -2.6, KS); idle(gabi, lt, 0.3); gabi.face({ eyes: "wide", mouth: "o" }); note(gabi, 2);
  return [B(gabi, "😳", 0.25, { size: 56 })];
});
S(c("nao", 2) - 0.1, "office", "day", 34, F(diretor, { d: 3.2, d1: 2.8, yaw: 0.35, dy: 0.1, ly: 0.2 }), (lt) => {
  put(diretor, "office", 0, 0, -7.0, 0); idle(diretor, lt, 0.3); diretor.face(SMUG); note(diretor, 10, true); diretor.extras.note.rotation.z = Math.sin(lt * 3) * 0.04;
  return [B(diretor, "ADESIVO! 🏷️", c("adesivo") - c("nao", 2), { kind: "red", size: 46 })];
});
S(c("e", 8) - 0.1, "bed", "night", 42, F(kids[3], { d: 4.6, d1: 4.0, yaw: 0.55, dy: 0.8, ly: -0.2 }), (lt) => {
  sitBed(kids[3], KS, -4, -4.6); kids[3].neck.rotation.z = 0.35; kids[3].face({ eyes: "closed", mouth: "flat" }); const t0 = c("e", 8) - 0.1, ts = c("adesivo", 2) - t0;
  note(kids[3], lt < ts ? 8 : 2);
  const k = clamp(lt / 1.2, 0, 1); put(diretor, "bed", lerp(3.0, -1.4, k), 0, lerp(-1.0, -3.8, k), -1.6); if (k < 1) walk(diretor, lt, 0.4); else idle(diretor, lt); diretor.face({ eyes: "squint", mouth: "smirk" }); note(diretor, 10, true); if (k >= 1) point(diretor, 1);
  return [B(diretor, "shhh 🤫", 0.3, { size: 40, life: 1.4 }), B(kids[3], "2 😴", ts, { kind: "red", size: 44 })];
});
S(c("eu", 7) - 0.1, "house", "day", 40, F(gabi, { d: 4.0, d1: 3.4, yaw: 0.35, dy: 0.4, ly: 0.2 }), (lt) => {
  sitOn(gabi, REF.chairLily, Math.PI, KS); gabi.face({ eyes: "squint", mouth: "frown", brows: "angry" }); note(gabi, 7); PLATE.visible = true; PLATE.position.set(X.house, REF.tableTop + 0.06, 1.6);
  return [B(gabi, "Essa merenda tá ruim! 🤢", 0.15, { size: 36 }), BP(BX("house", 0, REF.tableTop + 2.6, 0.0), "➜ 2", 0.9, { kind: "red", size: 42 })];
});
// ===== P5 — the party =====
S(c("na", 7) - 0.1, "hall", "day", 46, C("hall", [0, 10.5, 18.0], [0, 3.0, -8], [0, 10.0, 16.0], [0, 3.0, -8]), (lt) => {
  HALLKIDS2(lt); put(diretor, "hall", 3.0, REF.stageY, -15, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); sitOn(gabi, REF.hallChairs[0], Math.PI, KS * 1.1); note(gabi, 2);
  return [BP(BX("hall", 0, 11.0, -15), "festa de fim de ano 🎉", 0.4, { kind: "gold", size: 40 })];
});
S(c("o", 6) - 0.1, "hall", "day", 40, F(diretor, { d: 5.0, d1: 4.2, yaw: 0.25, dy: 0.6, ly: 0.2 }), (lt) => {
  put(diretor, "hall", 0, REF.stageY, -14.4, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); const t0 = c("o", 6) - 0.1, tp = c("premio") - t0;
  if (lt > tp) { diretor.root.updateMatrixWorld(true); TROPHY.visible = true; TROPHY.position.copy(handPos(diretor, 1)); TROPHY.position.y += 0.2; diretor.arms[1].rotation.set(-2.6, 0, -0.2); }
  return [BP(BX("hall", 0, REF.stageY + 1.0, -14.4), "🏆 melhor pessoa da cidade", tp, { kind: "gold", size: 34 })];
});
S(c("eu", 8) - 0.1, "hall", "day", 42, C("hall", [7.0, 6.0, -4.0], [0, 3.6, -14.4], [6.2, 5.8, -5.0], [0, 3.6, -14.4]), (lt) => {
  put(diretor, "hall", 0, REF.stageY, -14.4, 0); idle(diretor, lt); diretor.face(SHINE); note(diretor, 10, true); diretor.root.updateMatrixWorld(true); TROPHY.visible = true; TROPHY.position.copy(handPos(diretor, 1)); TROPHY.position.y += 0.2; diretor.arms[1].rotation.set(-2.6, 0, -0.2);
  const k = clamp(lt / 0.8, 0, 1); put(gabi, "hall", lerp(3.0, 1.1, k), REF.stageY * clamp(lt / 0.5, 0, 1), lerp(-10.4, -13.4, k), -2.6, KS); walk(gabi, lt, 0.9); gabi.face({ eyes: "squint", mouth: "flat", brows: "angry" }); note(gabi, 2);
  return [];
});
S(c("estiquei") - 0.1, "hall", "day", 38, C("hall", [0.6, 5.2, -7.6], [-0.6, 4.6, -14.0], [0.6, 5.0, -8.2], [-0.6, 4.8, -14.0]), (lt) => {
  const t0 = c("estiquei") - 0.1, tp = c("puxei") - t0 + 0.1;
  put(diretor, "hall", 0.2, REF.stageY, -14.4, -0.4); idle(diretor, lt, 0.3); diretor.face(lt < tp ? SHINE : SHOCK); diretor.root.updateMatrixWorld(true); TROPHY.visible = true; TROPHY.position.copy(handPos(diretor, 1)); TROPHY.position.y += 0.2; diretor.arms[1].rotation.set(-2.0, 0, -0.2);
  put(gabi, "hall", -1.7, REF.stageY + 0.5, -13.4, 1.7, KS); gabi.face({ eyes: "squint", mouth: "grin" }); note(gabi, 2); gabi.arms[1].rotation.set(-2.2 - (lt > tp ? 0.5 : 0), 0, -0.1);
  if (lt < tp) note(diretor, 10, true); else { note(diretor, 0); diretor.root.updateMatrixWorld(true); const p = headC(diretor).add(V(1.0 + (lt - tp) * 1.4, 0.5 + (lt - tp) * 1.6, 0.6)); STK.visible = true; STK.position.copy(p); STK.rotation.set(lt * 6, lt * 4, 0); }
  return [B(gabi, "👋", 0.1, { size: 44, life: tp }), BP(BX("hall", 0.9, REF.stageY + 4.6, -13.8), "RRRIP!", tp, { kind: "red", size: 46 })];
});
S(c("zero", 2) - 0.1, "hall", "day", 32, F(diretor, { d: 3.2, d1: 2.8, yaw: 0.2, dy: 0.1, ly: 0.3 }), (lt) => {
  put(diretor, "hall", 0, REF.stageY, -14.4, 0); diretor.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); note(diretor, 0); diretor.neck.rotation.x = -0.05;
  return [B(diretor, "ZERO 😱", 0.15, { kind: "red", size: 58 })];
});
S(c("silencio") - 0.1, "hall", "day", 46, C("hall", [0, 6.6, -12.5], [0, 3.0, -4], [0, 6.4, -11.8], [0, 3.0, -4]), (lt) => {
  kids.forEach((k, i) => { put(k, "hall", -4.5 + (i % 5) * 2.25 + (i >= 5 ? 1.1 : 0), 0, i < 5 ? -7.2 : -5.0, Math.PI, KS * 1.1); k.face(SHOCK); note(k, [8, 6, 9, 7, 5, 8, 6, 9, 4, 7][i]); }); put(diretor, "hall", 0, REF.stageY, -14.4, Math.PI); note(diretor, 0);
  return [BP(BX("hall", 0, 6.2, 0), "...", 0.2, { size: 54, life: 1.0 }), BP(BX("hall", 0, 6.2, 0), "🎤😳", c("ate") - c("silencio"), { size: 50 })];
});
S(c("depois") - 0.1, "hall", "day", 34, F(gabi, { d: 3.2, d1: 2.8, yaw: -0.5, dy: 0.25, ly: 0.3 }), (lt) => {
  put(gabi, "hall", 1.4, REF.stageY, -13.0, 0.2, KS); idle(gabi, lt, 0.3); const t0 = c("depois") - 0.1, ts = c("pontinha") - t0;
  gabi.face(lt < ts ? FLAT : { eyes: "wide", mouth: "o" }); note(gabi, 2, true); gabi.arms[1].rotation.set(-2.9, 0, -0.6);
  return [B(gabi, "hã? 🤨", ts, { size: 42 })];
});
S(c("eu", 10) - 0.1, "hall", "day", 36, F(gabi, { d: 4.4, d1: 3.8, yaw: -0.2, dy: 0.4, ly: 0.5 }), (lt) => {
  put(gabi, "hall", 1.4, REF.stageY, -13.0, 0.2, KS); idle(gabi, lt, 0.4); const t0 = c("eu", 10) - 0.1, td = c("dez", 6) - t0;
  if (lt < td) { note(gabi, 2, true); gabi.face({ eyes: "squint", mouth: "flat" }); gabi.arms[1].rotation.set(-2.9, 0, -0.6); }
  else { note(gabi, 10); gabi.face(SHINE); cheer(gabi, lt); gabi.root.updateMatrixWorld(true); STK.visible = true; STK.material.map = noteTex(2, true); STK.position.copy(headC(gabi).add(V(0.8 + (lt - td), 0.6 + (lt - td) * 1.2, 0.5))); STK.rotation.set(lt * 5, lt * 3, 0); }
  return [B(gabi, "DEZ! ⭐", td, { kind: "gold", size: 56 })];
});
RESETS.push(() => { STK.material.map = noteTex(10, true); });
// ===== P6 — today =====
S(c("hoje") - 0.1, "field", "day", 40, C("field", [11.0, 5.6, 13.0], [4.6, 3.0, 2.0], [10.4, 5.4, 12.0], [4.6, 3.0, 2.0]), (lt) => {
  BENCH.visible = true; BENCH.position.set(X.field + 5.0, 0, 2.0); BENCH.rotation.y = -0.4; put(diretor, "field", 5.0, 1.4 + 0.47 - 2, 2.2, -0.4); diretor.legs[0].rotation.x = diretor.legs[1].rotation.x = -Math.PI / 2; diretor.face(SAD); note(diretor, 0);
  [kids[0], kids[1], kids[3]].forEach((k, i) => { put(k, "field", -6 + i * 2, 0, -3, 0.5, KS); laugh(k, lt, i); note(k, [8, 7, 9][i]); });
  return [B(diretor, "😞", 0.4, { size: 50 })];
});
S(c("e", 10) - 0.1, "town", "morning", 40, C("town", [5.0, 5.4, 12.5], [0.4, 4.2, -1.0], [4.4, 5.2, 11.6], [0.4, 4.2, -1.0]), (lt) => {
  ONIBUS.visible = true; ONIBUS.position.set(X.town - 1.0, 0, -1.0); put(gabi, "town", -0.2, 0.6, -1.2, 0, KS * 1.1); idle(gabi, lt); gabi.face(JOY); note(gabi, 10);
  put(kids[7], "town", 3.4, 0.6, -1.2, 0, KS * 1.1); idle(kids[7], lt); kids[7].face(SMUG); note(kids[7], 8);
  return [B(gabi, "Janela! 😎", 0.3, { kind: "gold", size: 40 })];
});
S(c("e", 11) - 0.1, "town", "morning", 42, C("town", [2.4, 4.2, 9.0], [0, 3.2, 0], [3.0, 4.6, 10.2], [0, 3.2, 0]), (lt) => {
  STREET(lt, -6); put(gabi, "town", 0, 0, 0, 0.15, KS); idle(gabi, lt); wave(gabi, lt, -1); gabi.face(JOY); note(gabi, 10);
  const t0 = c("e", 11) - 0.1;
  return [BP(V(0, 7.0, 0), "Qual seria a sua nota? 🏷️", 0.3, { size: 40, life: c("se", 2) - t0 - 0.3 }), BP(V(0, 7.0, 0), "INSCREVA-SE 🔔", c("inscreve") - t0, { kind: "red", size: 60 })];
});

RESETS.push(() => { REF.blanket.visible = true; });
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
  if (REF.tvScreenPos) { const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(512, 288, (g, w, h) => { g.fillStyle = "#1f4fd1"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.fillText("TEMPO", w / 2, 90); g.fillStyle = "#ffd23f"; g.font = "bold 70px sans-serif"; g.fillText("☀ 31°", w / 2, 185); }) })); scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; SETS.house.add(scr); REF.tvScr = scr; REF.tvDefault = scr.material.map; }
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();