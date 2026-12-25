// ÉPISODE « JOUR 1 » — ma ville sans habitants (FR). Moteur : kit Roblox Stories.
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
const KEEP_CASE = new Set([]);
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
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200);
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
// ---------------- characters ----------------
const crown = (g, w, h) => { g.fillStyle = "#ffe04a"; g.beginPath(); g.moveTo(84, 128); g.lineTo(78, 78); g.lineTo(106, 102); g.lineTo(128, 66); g.lineTo(150, 102); g.lineTo(178, 78); g.lineTo(172, 128); g.closePath(); g.fill(); g.font = "800 38px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText("MAIRE", w / 2, 180); };
let maire, sBoul, sDoc, sPres, sPol, CH = [];
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
function buildChars() {
  maire = makeChar({ skin: "#f1d9bf", hair: "spiky", hairColor: "#6b3420", shirtColor: "#f5921e", pants: "#26335c", shoes: "#ffffff", shirt: crown, seed: 4 });
  const DK = "#1a1a26";
  const mk = (sym, col, hair, dr) => { const s = makeChar({ skin: DK, hair, hairColor: "#0e0e16", shirtColor: DK, pants: DK, shoes: DK, seed: 5, shirt: (g, w) => { if (dr) return dr(g, w); g.fillStyle = col; g.font = "900 150px Montserrat, sans-serif"; g.textAlign = "center"; g.fillText(sym, w / 2, 190); } }); s.faceMat.visible = false; return s; };
  sBoul = mk("?", "#ffffff", "short"); sDoc = mk("+", "#ff4b4b", "short"); sPol = mk("?", "#6db1ff", "short"); sPres = mk("", "#fff", "slick", (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 120); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#e01f2d"; g.beginPath(); g.moveTo(w / 2 - 13, 18); g.lineTo(w / 2 + 13, 18); g.lineTo(w / 2 + 20, 160); g.lineTo(w / 2, 184); g.lineTo(w / 2 - 20, 160); g.fill(); g.fillStyle = "#ffd700"; g.beginPath(); g.arc(60, 70, 13, 0, 7); g.fill(); });
  const mkCap = (par) => { const h = new THREE.Group(); h.position.y = 1.2; par.head.add(h); const bl = sm("#1f3f8f", { roughness: 0.6 }); const a = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.8, 0.42, 36), bl); a.position.y = 0.42; h.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.36, 36), sm("#12265a")); b.position.y = 0.1; h.add(b); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 36, 1, false, -Math.PI / 2, Math.PI), sm("#0c0c12", { roughness: 0.2 })); v.scale.z = 1.1; v.position.set(0, -0.06, 0.42); h.add(v); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 6), sm("#ffd23f", { metalness: 0.6 })); st.rotation.x = Math.PI / 2; st.position.set(0, 0.34, 0.95); h.add(st); return h; };
  mkCap(sPol); maire.extras.cap = mkCap(maire);
  { const tt = cvTex(600, 780, (g, w, h) => { g.fillStyle = "#fffbe9"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f3f8f"; g.fillRect(0, 0, w, 150); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "900 100px Montserrat, sans-serif"; g.fillText("AMENDE", w / 2, 112); g.textAlign = "left"; g.fillStyle = "#16161c"; g.font = "800 50px Montserrat, sans-serif"; g.fillText("À : le maire", 50, 250); g.fillText("Par : le maire", 50, 335); g.font = "700 42px Montserrat, sans-serif"; g.fillStyle = "#55555f"; g.fillText("Motif : a parlé", 50, 440); g.fillText("à un lampadaire", 50, 495); g.fillStyle = "#e01f2d"; g.font = "900 92px Montserrat, sans-serif"; g.fillText("135 €", 50, 660); }); const tk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.95, 0.04), sm("#fff", { map: tt, roughness: 0.9 })); tk.position.set(0, 0.95, 2.05); tk.rotation.x = -0.12; maire.hips.add(tk); maire.extras.ticket = tk; }
  const wh = sm("#ffffff", { roughness: 0.8 });
  { const hat = new THREE.Group(); hat.position.y = 1.35; sBoul.head.add(hat); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.55, 32), wh); b.position.y = 0.2; hat.add(b); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 14), wh); const a = (i / 6) * Math.PI * 2; p.position.set(Math.cos(a) * 0.45, 0.72, Math.sin(a) * 0.45); hat.add(p); } const c = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), wh); c.position.y = 0.85; hat.add(c); }
  { const bd = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 10, 40), wh); bd.rotation.x = Math.PI / 2; bd.position.y = 1.0; sDoc.head.add(bd); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 28), sm("#e9f2f8", { metalness: 0.6, roughness: 0.15 })); m.rotation.x = Math.PI / 2; m.position.set(0, 1.12, 0.78); sDoc.head.add(m); }
  CH = [maire, sBoul, sDoc, sPres, sPol]; for (const ch of CH) scene.add(ch.root);
}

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
const MTL = (t, w, h, bg, fg, size, border) => cvTex(w, h, (g) => { g.fillStyle = border || bg; g.fillRect(0, 0, w, h); if (border) { g.fillStyle = bg; g.fillRect(10, 10, w - 20, h - 20); } g.fillStyle = fg; g.font = `800 ${size}px Montserrat, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, h / 2 + size * 0.05); });
function plane(parent, w, h, tex, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, ...o })); m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; }
function mkBowl(full) {
  const g = new THREE.Group(), w = sm("#fbfbfd", { roughness: 0.25, side: THREE.DoubleSide });
  const prof = [[0, 0], [0.42, 0], [0.45, 0.06], [0.72, 0.28], [0.9, 0.6], [0.93, 0.62], [0.9, 0.64], [0.84, 0.6], [0.66, 0.3], [0.4, 0.12], [0, 0.1]].map((p) => new THREE.Vector2(...p));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), w); b.castShadow = b.receiveShadow = true; g.add(b);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.915, 0.03, 8, 56), sm("#3f8fd8")); stripe.rotation.x = Math.PI / 2; stripe.position.y = 0.62; g.add(stripe);
  const cer = new THREE.Group(); g.add(cer); g.userData.cer = cer;
  const milk = new THREE.Mesh(new THREE.CircleGeometry(0.79, 48), sm("#fffdf6", { roughness: 0.2 })); milk.rotation.x = -Math.PI / 2; milk.position.y = 0.5; cer.add(milk);
  const cols = ["#e5383b", "#ff9f1c", "#ffd60a", "#70c541", "#c0392b"];
  for (let i = 0; i < 30; i++) { const r = 0.7 * Math.sqrt((i + 0.5) / 30), a = i * 2.39996; const l = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.042, 10, 20), sm(cols[i % 5], { roughness: 0.7 })); l.position.set(Math.cos(a) * r, 0.53 + (i % 3) * 0.015, Math.sin(a) * r); l.rotation.set(-Math.PI / 2 + Math.sin(i * 3.1) * 0.35, Math.cos(i * 1.7) * 0.35, 0); l.castShadow = true; cer.add(l); }
  const left = new THREE.Group(); g.add(left); g.userData.left = left;
  const pud = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), sm("#fff6df", { roughness: 0.1 })); pud.rotation.x = -Math.PI / 2; pud.position.y = 0.125; left.add(pud);
  for (const [x, z, c] of [[0.12, 0.05, "#e5383b"], [-0.16, 0.12, "#70c541"]]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.042, 10, 20), sm(c)); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.16, z); left.add(l); }
  const met = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
  const sp = new THREE.Group(); sp.position.set(0.55, 0.62, -0.25); sp.rotation.set(0, 0.5, 0.42); g.add(sp); const hd = rbm(1.15, 0.04, 0.1, met, 0.015); hd.position.x = 0.3; sp.add(hd);
  g.userData.set = (f) => { cer.visible = f; left.visible = !f; }; g.userData.set(full); return g;
}
function signTex(n, col, nom) { return cvTex(1000, 600, (g, w, h) => { g.fillStyle = "#e8323c"; g.fillRect(0, 0, w, h); g.fillStyle = "#f7f6f2"; g.fillRect(28, 28, w - 56, h - 56); g.fillStyle = "#16161c"; g.textAlign = "center"; g.font = "900 118px Montserrat, sans-serif"; if (nom) g.fillStyle = "#e8323c"; g.fillText(nom || "VILLE : ???", w / 2, 185); g.fillStyle = "#e8323c"; g.fillRect(120, 235, w - 240, 8); g.fillStyle = col || "#16161c"; g.font = "800 88px Montserrat, sans-serif"; g.fillText("HABITANTS : " + n, w / 2, 365); g.fillStyle = "#6a6a72"; g.font = "700 72px Montserrat, sans-serif"; g.fillText("JOUR 1", w / 2, 500); }); }
async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "lampRoundFloor", "pottedPlant", "plantSmall1", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",
    "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "kitchenBlender", "tableRound", "loungeChair"]);
  // ================= STREET =================
  {
    const S = addSet("street", 0);
    const skyT = (a, b, c, stars) => cvTex(stars ? 1024 : 64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(0.42, b); gr.addColorStop(0.52, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (stars) { g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.3 + ((i * 37) % 60) / 90; g.fillRect((i * 197.3) % w, (i * 83.7) % (h * 0.45), 1.6, 1.6); } } });
    REF.skyT = { day: skyT("#3d8fe0", "#8fd0ff", "#e8f7ff"), dusk: skyT("#3a3f8f", "#e88a6a", "#ffc98a"), night: skyT("#070d2e", "#1a2a6b", "#2a3d86", true) };
    REF.sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, map: REF.skyT.day })); S.add(REF.sky);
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
    const windows = [];
    const mkHouse = (hx, hz, ry, wc, rc, i, sp) => {
      const h = new THREE.Group(); h.position.set(hx, 0, hz); h.rotation.y = ry; S.add(h);
      const body = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sidingT(wc), roughness: 0.8 })); body.position.y = 4; body.castShadow = body.receiveShadow = true; h.add(body);
      const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4, 0);
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: shingle(rc), roughness: 0.7 })); roof.position.set(0, 8, -5.2); roof.castShadow = true; h.add(roof);
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 1.2), sm("#a0523d")); chim.position.set(3, 10.5, -1.5); chim.castShadow = true; h.add(chim);
      const fr = sm("#ffffff");
      for (const [x, y, w, hh] of [[-3.55, 2.35, 0.3, 4.1], [-1.25, 2.35, 0.3, 4.1], [-2.4, 4.35, 2.6, 0.3]]) { const f = rbm(w, hh, 0.35, fr, 0.04); f.position.set(x, y, 4.6); h.add(f); }
      const hinge = new THREE.Group(); hinge.position.set(-3.4, 0.4, 4.62); h.add(hinge);
      const door = rbm(2, 3.8, 0.2, sm(["#7a4b2a", "#c0392b", "#2c5f8a"][i % 3]), 0.05); door.position.set(1, 1.9, 0); hinge.add(door);
      for (const y of [1.0, 2.75]) { const pn = rbm(1.4, 1.3, 0.06, sm(["#8f5a35", "#d5493a", "#3a72a2"][i % 3]), 0.03); pn.position.set(1, y, 0.1); hinge.add(pn); }
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), sm("#d4b25a", { metalness: 0.8, roughness: 0.25 })); knob.position.set(1.72, 1.85, 0.2); hinge.add(knob);
      const step = rbm(3.2, 0.4, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.2, 5.3); h.add(step);
      for (const [wx, wy] of [[2.4, 2.7], [2.4, 6.2], [-2.4, 6.2]]) {
        const wf = rbm(2.6, 2.2, 0.25, fr, 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
        const gm = sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }); windows.push({ gm, sp });
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), gm); gl.position.set(wx, wy, 4.69); h.add(gl);
        const mu = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.7, 0.05), fr); mu.position.set(wx, wy, 4.74); h.add(mu);
        for (const s of [-1, 1]) { const sh = rbm(0.6, 2.2, 0.15, sm(rc), 0.03); sh.position.set(wx + s * 1.65, wy, 4.62); h.add(sh); }
      }
      for (let b = 0; b < 3; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 1), sm("#3f9a3a", { flatShading: true })); bush.position.set(1 + b * 1.45, 0.5, 5.7); bush.castShadow = true; h.add(bush); }
      if (hz < 0) { const path = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 5.2), sm("#d8d2c4")); path.position.set(-2.4, 0.04, 8.4); path.receiveShadow = true; h.add(path); }
      h.userData = { hinge }; return h;
    };
    for (let i = 0; i < 9; i++) {
      const [wc, rc] = houseCols[i % 5], hx = -52 + i * 15;
      if (i !== 6) { const h = mkHouse(hx, -12, 0, wc, rc, i, i === 1);
        if (i === 1) REF.myst = h; if (i === 3) REF.bak = h; }
      mkHouse(hx + 4, 33, Math.PI, ...houseCols[(i + 2) % 5], i + 1, false);
    }
    REF.windows = windows;
    for (let i = 0; i < 8; i++) {
      const tx = -46 + i * 15;
      const t = new THREE.Group(); t.position.set(tx, 0, -4.6); t.scale.setScalar(0.85); S.add(t);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; tr.castShadow = true; t.add(tr);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2); b.castShadow = true; t.add(b); }
      if (i === 1 || i === 4) continue; const lp = new THREE.Group(); lp.position.set(tx + 1.5, 0.3, 3.5); S.add(lp);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      if (i === 3) { REF.michel = hd; hd.scale.set(1.5, 1.9, 1.5); hd.position.y = 7.35; const ey = cvTex(256, 180, (g, w, h) => { g.fillStyle = "#2f3438"; g.fillRect(0, 0, w, h); for (const x of [78, 178]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, 72, 36, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(x + 8, 78, 16, 0, 7); g.fill(); } g.strokeStyle = "#fff"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(98, 142); g.lineTo(158, 142); g.stroke(); }); const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.86), new THREE.MeshStandardMaterial({ map: ey, roughness: 0.6 })); fp.position.set(0, 7.35, 0.685); lp.add(fp); }
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
    }
    { // maison mystère : lueur derrière la porte + silhouette à la fenêtre
      const h = REF.myst;
      REF.glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 3.8), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(128, 256, (g, w, hh) => { const gr = g.createRadialGradient(w / 2, hh * 0.55, 10, w / 2, hh * 0.55, 170); gr.addColorStop(0, "#fff0b8"); gr.addColorStop(0.5, "#ffc65a"); gr.addColorStop(1, "#b86a20"); g.fillStyle = gr; g.fillRect(0, 0, w, hh); }) })); REF.glow.position.set(-2.4, 2.3, 4.53); h.add(REF.glow);
      const st = cvTex(256, 208, (g, w, hh) => { g.clearRect(0, 0, w, hh); g.fillStyle = "#2a1a16"; g.beginPath(); g.roundRect(88, 66, 80, 76, 24); g.fill(); g.fillRect(66, 140, 124, 68); g.beginPath(); g.arc(74, 92, 21, 0, 7); g.arc(182, 92, 21, 0, 7); g.fill(); });
      REF.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), new THREE.MeshBasicMaterial({ map: st, transparent: true, toneMapped: false })); REF.shadow.position.set(2.4, 2.7, 4.7); h.add(REF.shadow);
      lamp(S, -39.4, 3.0, -5.2, "#ffc06a", 0, 20, []); REF.doorLamp = S.userData.lamps.pop().l;
      REF.mystLamp = lamp(S, -34.6, 2.6, -4.2, "#ffb24d", 9, 16, []);
      REF.setLit = (on) => { for (const w of REF.windows) if (w.sp) { w.gm.color.set(on ? "#ffd27a" : "#27314f"); w.gm.emissive.set(on ? "#ffb84a" : "#000000"); w.gm.emissiveIntensity = on ? 1.1 : 0; w.gm.roughness = on ? 0.8 : 0.1; } REF.mystLamp.intensity = on ? 14 : 0; };
    }
    { // boulangerie
      const h = REF.bak;
      const bs = rbm(7.4, 1.3, 0.3, sm("#7a3b1e"), 0.08); bs.position.set(0.3, 4.95, 4.95); h.add(bs);
      plane(h, 7.1, 1.05, MTL("BOULANGERIE", 1024, 152, "#8a4524", "#fff3dc", 104), 0.3, 4.95, 5.12);
      const aw = cvTex(256, 64, (g, w, hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#e5383b"; g.fillRect(i * 32, 0, 32, hh); } });
      const a = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 1.5), sm("#fff", { map: aw })); a.position.set(2.4, 3.95, 5.35); a.rotation.x = 0.45; a.castShadow = true; h.add(a);
      plane(h, 1.5, 0.62, MTL("FERMÉ", 360, 150, "#ffffff", "#e5383b", 82, "#e5383b"), -2.4, 2.75, 4.86);
    }
    { // mairie
      const m = new THREE.Group(); m.position.set(38, 0, -12); S.add(m); REF.mairie = m;
      const st = sm("#efe9dc", { roughness: 0.8 }), dk = sm("#1d2440");
      const b = rbm(14, 8.4, 9, st, 0.1); b.position.y = 4.6; m.add(b);
      for (let i = 0; i < 3; i++) { const s = rbm(15 - i * 0.6, 0.3, 4 - i * 0.9, sm("#d9d3c6"), 0.04); s.position.set(0, 0.15 + i * 0.3, 6.6 - i * 0.45); m.add(s); }
      for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 6.4, 24), st); c.position.set(-6 + i * 2.4, 4.1, 5.6); c.castShadow = true; m.add(c); }
      const ent = rbm(14.6, 1.5, 2.8, st, 0.06); ent.position.set(0, 8.0, 5.2); m.add(ent);
      const tri = new THREE.Shape(); tri.moveTo(-7.7, 0); tri.lineTo(0, 3); tri.lineTo(7.7, 0); tri.lineTo(-7.7, 0);
      const pd = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 11, bevelEnabled: false }), sm("#e4dccb")); pd.position.set(0, 8.75, -4.3); pd.castShadow = true; m.add(pd);
      plane(m, 5.6, 1.1, MTL("MAIRIE", 760, 150, "#1d2440", "#ffe04a", 104), 0, 8.0, 6.63);
      const d = rbm(2.6, 5, 0.25, sm("#8a3b1e"), 0.06); d.position.set(0, 3.4, 4.6); m.add(d);
      for (const x of [-4.8, 4.8]) { const w = rbm(1.7, 3, 0.2, dk, 0.05); w.position.set(x, 4, 4.55); m.add(w); }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 6, 12), sm("#c9ccd1", { metalness: 0.7 })); pole.position.set(0, 14, 5); m.add(pole);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1, 20, 1), new THREE.MeshStandardMaterial({ map: MTL("?", 340, 210, "#ffffff", "#e8323c", 180), side: THREE.DoubleSide, roughness: 0.9 })); fl.position.set(1.75, 15.8, 5); fl.castShadow = true; m.add(fl); REF.flag = fl;
    }
    { // panneau de la ville
      const g = new THREE.Group(); g.position.set(8, 0.3, 0.2); S.add(g);
      REF.sign0 = signTex("0"); REF.sign1 = signTex("1", "#2f9e4f"); REF.signNom = signTex("0", null, "TON IDÉE ICI");
      const JB = ["POLICIER", "BOULANGER", "DOCTEUR", "POMPIER", "MAÎTRE D'ÉCOLE", "PRÉSIDENT"]; REF.jobs = JB.map((_, k) => cvTex(1000, 600, (g, w, h) => { g.fillStyle = "#26335c"; g.fillRect(0, 0, w, h); g.fillStyle = "#f7f6f2"; g.fillRect(24, 120, w - 48, h - 144); g.textAlign = "center"; g.fillStyle = "#ffe04a"; g.font = "900 78px Montserrat, sans-serif"; g.fillText("MÉTIERS LIBRES", w / 2, 88); g.textAlign = "left"; g.font = "800 52px Montserrat, sans-serif"; JB.forEach((j, i) => { const y = 190 + i * 72; if (i === k) { g.fillStyle = "#ffe04a"; g.fillRect(40, y - 52, w - 80, 68); } g.strokeStyle = "#16161c"; g.lineWidth = 6; g.strokeRect(70, y - 40, 42, 42); g.fillStyle = "#16161c"; g.fillText(j, 145, y); }); }));
      for (const s of [-2.3, 2.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4, 12), sm("#8b9097", { metalness: 0.6 })); p.position.set(s, 2, -0.12); p.castShadow = true; g.add(p); }
      const bk = rbm(6.2, 3.8, 0.2, sm("#c9252f"), 0.08); bk.position.set(0, 4.4, -0.02); g.add(bk);
      REF.sign = plane(g, 6, 3.6, REF.sign0, 0, 4.4, 0.1);
    }
    { // panneau « LIBRE » devant une maison
      const g = new THREE.Group(); g.position.set(-36.7, 0, -2.6); S.add(g);
      const p = rbm(0.3, 2.6, 0.3, sm("#6b4a2f"), 0.05); p.scale.y = 0.85; p.position.y = 1.1; g.add(p);
      const b = rbm(3.4, 2.1, 0.25, sm("#2f9e4f"), 0.12); b.position.y = 3.3; g.add(b);
      plane(g, 3.1, 1.8, cvTex(620, 360, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.fillStyle = "#16161c"; c.font = "800 62px Montserrat, sans-serif"; c.fillText("CETTE MAISON", w / 2, 100); c.fillText("EST À", w / 2, 172); c.fillStyle = "#2f9e4f"; c.font = "900 150px Montserrat, sans-serif"; c.fillText("TOI !", w / 2, 316); }), 0, 3.3, 0.14);
    }
  }
  // ================= VILLE (10 000 maisons) =================
  {
    const S = addSet("city", 2000), N = 100, G = 16;
    const cell = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#4b4e57"; g.fillRect(0, 0, w, h); g.fillStyle = "#d6d6d0"; g.fillRect(34, 34, 188, 188); g.fillStyle = "#5fb544"; g.fillRect(46, 46, 164, 164); g.fillStyle = "#e9cf55"; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 18, 0, 30, 4); g.fillRect(0, i * 64 + 18, 4, 30); } }, [N, N]);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(N * G, N * G), new THREE.MeshStandardMaterial({ map: cell, roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; S.add(gr);
    const roofG = new THREE.ConeGeometry(7.0, 3.8, 4); roofG.rotateY(Math.PI / 4);
    const mk = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, N * N); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m); return m; };
    const body = mk(new THREE.BoxGeometry(8, 5, 8), sm("#ffffff", { roughness: 0.85 })), roof = mk(roofG, sm("#ffffff", { roughness: 0.75, flatShading: true })), dr = mk(new THREE.BoxGeometry(1.4, 2.8, 0.2), sm("#7a4b2a")), wn = mk(new THREE.BoxGeometry(1.8, 1.5, 0.2), sm("#2b3a55", { roughness: 0.2 }));
    const wc = ["#f7e3c3", "#cfe3f7", "#f7d0d8", "#e3f2cf", "#fff3b0"], rc = ["#b9473f", "#3f5f9e", "#6b3f8a", "#8a5a3f", "#2f7a4a"], M = new THREE.Matrix4(), K = new THREE.Color();
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const n = i * N + j, x = (i - N / 2 + 0.5) * G, z = (j - N / 2 + 0.5) * G, q = (i * 7 + j * 13 + ((i * j) % 5)) % 5;
      body.setMatrixAt(n, M.makeTranslation(x, 2.5, z)); body.setColorAt(n, K.set(wc[q])); roof.setMatrixAt(n, M.makeTranslation(x, 6.9, z)); roof.setColorAt(n, K.set(rc[(q + i) % 5]));
      dr.setMatrixAt(n, M.makeTranslation(x - 2, 1.4, z + 4.05)); wn.setMatrixAt(n, M.makeTranslation(x + 1.8, 2.8, z + 4.05)); }
    // la seule maison allumée : cellule (8, 8)
    REF.lit = new THREE.Group(); REF.lit.position.set(8, 0, 8); S.add(REF.lit);
    const em = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a24").multiplyScalar(1.8), toneMapped: false });
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.7, 0.3), em); w1.position.set(1.8, 2.8, 4.08); REF.lit.add(w1);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, map: cvTex(256, 256, (g, w, h) => { const q = g.createRadialGradient(128, 128, 4, 128, 128, 126); q.addColorStop(0, "rgba(255,180,80,0.75)"); q.addColorStop(1, "rgba(255,150,50,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); halo.rotation.x = -Math.PI / 2; halo.position.set(1, 0.15, 6); REF.lit.add(halo);
    REF.cityLamp = lamp(S, 10, 4.5, 16.5, "#ffa64a", 45, 34, ["night"]);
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
    model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 5.6, z: 0, ry: -Math.PI / 2 });
    REF.bowlA = mkBowl(true); REF.bowlB = mkBowl(true); REF.bowlA.position.set(0, REF.tableTop + 0.01, -1.3); REF.bowlB.position.set(0, REF.tableTop + 0.01, 1.3); S.add(REF.bowlA); S.add(REF.bowlB);
    const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.25, REF.tableTop + 0.02, z); S.add(f); }
    for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) * 0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffc98a", 38, 34, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: Math.PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: Math.PI / 2, colors: { carpet: "#4f6fae" } });
    model(S, "cabinetTelevision", { w: 7, x: 13.8, z: 4, ry: -Math.PI / 2 });
    REF.tvModel = model(S, "televisionModern", { w: 6.4, x: 13.9, y: 2.7, z: 4, ry: -Math.PI / 2 });
    model(S, "lampRoundFloor", { h: 8, x: 13.6, z: 9.8 });
    model(S, "pottedPlant", { h: 5.5, x: 13.3, z: -9.8 });
    model(S, "pottedPlant", { h: 5.5, x: -13.2, z: 10.5 });
    model(S, "bookcaseClosedWide", { h: 7.5, x: 0.5, z: 12 - 1.15, ry: Math.PI });
    model(S, "coatRackStanding", { h: 6.8, x: -13.6, z: 1.6 });
    model(S, "rugDoormat", { w: 4, x: -13.2, z: 6, ry: Math.PI / 2 });
    picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#ff8fbf"; g.fillRect(90, 90, 34, 80); g.fillStyle = "#8e63d6"; g.fillRect(140, 70, 44, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(107, 78, 16, 0, 7); g.arc(162, 56, 19, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(92, 60, 30, 10); g.fillStyle = "#5b3421"; g.fillRect(142, 34, 40, 12); });
    picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#e9f5e1"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 90, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2e7d32"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h - 30); g.lineTo(w / 2, 40); g.stroke(); });
    const clockFace = (hh, mm) => cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
      const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2; g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80); g.stroke(); g.fillStyle = "#c33"; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
    REF.clockDay = clockFace(7, 30); REF.clockNight = clockFace(2, 0);
    REF.clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), sm("#fff", { map: REF.clockDay })); REF.clock.position.set(-14.62, 8.2, 2); REF.clock.rotation.y = Math.PI / 2; S.add(REF.clock);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 10, 40), sm("#6b4a2f")); ring.position.copy(REF.clock.position); ring.rotation.y = Math.PI / 2; S.add(ring);
  }
  // ================= MAISON MYSTÈRE (intérieur) =================
  {
    const S = addSet("myst", 600);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#b07a48", "#96643a", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#8fb8d8", [1, 1], "stars"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#f4efe4", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 18, d: 18, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.6, trim: "#ffffff",
      openings: [{ wall: "N", at: -4.6, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: "#e8a24a" }, { wall: "S", at: 0, w: 3.8, h: 8, y0: 0, kind: "door", color: "#c0392b" }] });
    model(S, "rugRound", { w: 9, x: 0, z: 0, colors: { carpet: "#d9574a", carpetDarker: "#b8443a" } });
    const tb = model(S, "tableRound", { h: 3.2, x: 0, z: -0.5, solid: true }); REF.mTop = topAt(tb, 600, -0.5);
    model(S, "chairCushion", { h: 4.4, sx: 1.2, sz: 1.2, x: 0, z: -4.2, ry: 0 });
    model(S, "bookcaseOpen", { h: 7.4, x: 5.2, z: -9 + 1.1 }); model(S, "pottedPlant", { h: 5, x: -7.6, z: 6.5 });
    model(S, "loungeChair", { h: 4.6, x: -6.6, z: -1, ry: Math.PI / 2, colors: { carpet: "#4f8f6f" } });
    model(S, "sideTableDrawers", { h: 3, x: 0.6, z: -9 + 1.05 }); model(S, "lampSquareTable", { h: 2.6, x: 0.6, y: 3, z: -9 + 1 });
    model(S, "bear", { h: 2.2, x: -5.0, z: 3.4, ry: 0.9 }); model(S, "lampRoundFloor", { h: 8, x: 7.6, z: 6.8 });
    lamp(S, 0, 9.4, 0, "#ffd08a", 42, 34, ["night"]); lamp(S, 0.6, 5.2, -6.6, "#ffcf8a", 18, 18, ["night"]);
    pendant(S, 0, -0.5, 12);
    picture(S, -8.95, 6.8, -4.5, Math.PI / 2, 2.6, 2.2, (g, w, h) => { g.fillStyle = "#fff6d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#e5383b"; g.font = "120px 'Patrick Hand'"; g.textAlign = "center"; g.fillText("?", w / 2, h / 2 + 40); });
    const nt = cvTex(1024, 760, (g, w, h) => { g.fillStyle = "#fffdf2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9d3ee"; g.lineWidth = 3; for (let y = 130; y < h; y += 105) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = "#f09a9a"; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, h); g.stroke(); g.fillStyle = "#22357a"; g.font = "118px 'Patrick Hand'"; g.fillText("Merci pour", 120, 122); g.fillText("les céréales !", 120, 227); g.fillStyle = "#c22b36"; g.fillText("Demain, c'est moi", 120, 437); g.fillText("qui cuisine.", 120, 542); g.strokeStyle = "#22357a"; g.lineWidth = 9; g.beginPath(); g.arc(840, 610, 66, 0, 7); g.stroke(); g.beginPath(); g.arc(840, 618, 36, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = "#22357a"; g.beginPath(); g.arc(817, 592, 8, 0, 7); g.arc(863, 592, 8, 0, 7); g.fill(); });
    REF.note = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.41), sm("#fff", { map: nt, roughness: 0.9 })); REF.note.rotation.set(-Math.PI / 2, 0, 0.06); REF.note.position.set(0, REF.mTop + 0.03, 0.2); REF.note.receiveShadow = true; S.add(REF.note);
    const bw = mkBowl(false); bw.position.set(-1.15, REF.mTop + 0.01, -1.2); bw.scale.setScalar(0.8); S.add(bw);
  }
}
// ---------------- lighting presets ----------------
let baseKey = [25, 45, 35];
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  REF.doorLamp.intensity = 0;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  const ext = setName === "city" ? 90 : 24; if (key.shadow.camera.right !== ext) { Object.assign(key.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, far: 260 }); key.shadow.camera.updateProjectionMatrix(); }
  scene.fog.near = 5000; scene.fog.far = 9000;
  if (setName === "street" || setName === "city") {
    REF.sky.material.map = REF.skyT[mode] || REF.skyT.day; REF.lit.visible = mode === "night";
    for (const w of REF.windows) { const lit = false; w.gm.color.set(mode === "day" ? "#9fd3f5" : lit ? "#ffd27a" : "#27314f"); w.gm.emissive.set(lit ? "#ffb84a" : "#000000"); w.gm.emissiveIntensity = lit ? 1.1 : 0; w.gm.roughness = lit ? 0.8 : 0.1; }
    REF.glow.visible = mode !== "day"; REF.shadow.visible = false;
    if (setName === "city") { const c = mode === "night" ? "#101b4d" : mode === "dusk" ? "#eba27c" : "#a9dbff"; scene.background = new THREE.Color(c); scene.fog.color.set(c); scene.fog.near = mode === "night" ? 90 : 160; scene.fog.far = mode === "night" ? 520 : 760; }
    else scene.background = new THREE.Color("#8fd0ff");
    if (mode === "night") { hemi.color.set("#7f93e0"); hemi.groundColor.set("#2a3050"); hemi.intensity = 0.6; key.intensity = 0.6; key.color.set("#8fa6ff"); scene.environmentIntensity = 0.12; renderer.toneMappingExposure = 1.05; baseKey = [-22, 45, 30]; }
    else if (mode === "dusk") { hemi.color.set("#c9b2e8"); hemi.groundColor.set("#5a5060"); hemi.intensity = 1.0; key.intensity = 1.7; key.color.set("#ffae78"); scene.environmentIntensity = 0.32; renderer.toneMappingExposure = 1.02; baseKey = [40, 26, 34]; }
    else { hemi.color.set("#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.1; key.intensity = 2.3; key.color.set("#fff3dc"); scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 0.95; baseKey = [25, 45, 35]; }
    return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.65; key.intensity = 0.5; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.18; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.0; key.intensity = 1.6; key.color.set("#ffdcae"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.02; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}

// ---------------- helpers for shots ----------------
const X = { street: 0, house: 300, myst: 600, city: 2000 };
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
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
const seated = () => { sitOn(maire, REF.chairMom, 0); maire.arms[0].rotation.x = maire.arms[1].rotation.x = -0.95; };
function buildShots() {
  const T = REF.tableTop, M = REF.mTop;
  const point = (lt) => { maire.arms[1].rotation.set(-1.45 + Math.sin(lt * 14) * 0.06, 0, -0.42); };
  const asCh = (g) => ({ get root() { return g().root; }, get head() { return g().head; }, scale: 1 });
  // --- ACCROCHE
  S(0, "street", "day", 46, F(maire, { d: 5.4, d1: 4.6, yaw: 0.0, dy: 0.1, ly: 0.35 }), (lt) => { put(maire, "street", 15.5, 0.3, 2.2, 0); idle(maire, lt); maire.face({ eyes: "wide", mouth: "open", brows: "angry" }); maire.arms[0].rotation.set(-1.72 - 0.12 * eout(seg(lt, 0, 0.25)), 0, 0.3); maire.arms[1].rotation.set(-0.2, 0, 0.25); return [{ who: maire, text: "STOP !", at: -0.3, size: 92 }]; });
  S(c("cette") - 0.06, "street", "day", 46, C("street", [-35.4, 5.4, 15.5], [-36.9, 4.9, -5], [-36.7, 4.2, 5.4], [-36.9, 4.1, -5]), () => {});
  S(c("oui") - 0.08, "street", "day", 42, F(maire, { d: 5.6, d1: 4.4, yaw: 0.0, dy: 0.1, ly: 0.4 }), (lt) => { put(maire, "street", 15.5, 0.3, 2.2, 0); idle(maire, lt); maire.face({ eyes: "sparkle", mouth: "grin" }); point(lt); return [{ who: maire, text: "OUI, TOI !", at: 0.03, size: 74 }]; });
  S(c("j'ai") - 0.1, "city", "day", 48, C("city", [0, 10, 22], [0, 4, 0], [0, 66, 78], [0, 0, -14]), (lt) => { put(maire, "city", 0, 0, 4, 0); idle(maire, lt); maire.face({ eyes: "happy", mouth: "grin" }); maire.arms[0].rotation.set(-2.85, 0, -0.3); maire.arms[1].rotation.set(-2.85, 0, 0.3); });
  S(c("elles") - 0.1, "city", "dusk", 58, C("city", [0, 7, 70], [0, 5, 20], [0, 6, 34], [0, 5, -20]), () => {});
  S(c("dans") - 0.1, "street", "dusk", 46, C("street", [27, 6.4, 11], [6, 4.4, 11], [23, 6.0, 11], [4, 4.4, 11]), (lt) => { put(maire, "street", 7, 0.04, 11, Math.PI / 2); idle(maire, lt); maire.neck.rotation.y = Math.sin(lt * 5) * 0.6; maire.face({ eyes: "sad", mouth: "frown" }); });
  const four = [[sBoul, 14.6], [sDoc, 18.8], [sPres, 23.0], [sPol, 27.2]];
  const crowd = (lt) => { for (const [s, x] of four) { put(s, "street", x, 0.3, 1.6, 0); idle(s, lt); } };
  S(c("tout") - 0.1, "street", "dusk", 50, C("street", [18.8, 5.0, 25], [18.8, 5.0, 1.6], [18.8, 4.9, 23.5], [18.8, 4.9, 1.6]), (lt) => { crowd(lt); const t0 = c("disparu") - c("tout") + 0.1; four.forEach(([s], i) => { const k = 1 - seg(lt, t0 + i * 0.12, 0.16); if (k <= 0.02) s.root.visible = false; else { s.root.scale.set(k, 1 + (1 - k) * 0.6, k); s.root.position.y += (1 - k) * 2; } }); });
  S(c("sauf") - 0.08, "street", "dusk", 42, F(maire, { d: 6.4, d1: 5.6, yaw: 0.1, dy: 0.1, ly: 0.2 }), (lt) => { put(maire, "street", 18.8, 0.3, 1.8, 0); idle(maire, lt); maire.neck.rotation.y = Math.sin(lt * 7) * 0.5; maire.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); return [{ who: maire, text: "Euh… allô ?", at: 0.1, size: 56 }]; });
  S(c("suis") - 0.18, "street", "day", 42, F(maire, { d: 5.2, d1: 4.7, yaw: -0.15, dy: 0.1, ly: 0.2 }), (lt) => { put(maire, "street", 15.5, 0.3, 2.2, 0); idle(maire, lt, 1.3); maire.face({ eyes: "happy", mouth: "grin", blush: true }); maire.arms[0].rotation.set(-0.3, 0, -0.55); maire.arms[1].rotation.set(-0.3, 0, 0.55); return [{ who: maire, text: "LE MAIRE", at: 0.05, size: 64 }]; });
  S(c("mon") - 0.12, "street", "day", 46, C("street", [2.6, 5.2, 18], [1.9, 5.4, 3], [2.4, 5.2, 16], [1.9, 5.4, 3]), (lt) => { put(maire, "street", 3.5, 0.3, 3.0, -Math.PI / 2 + 0.5); idle(maire, lt); talk(maire, lt, { eyes: "happy", mouth: "smile", blush: true }, "laugh"); maire.arms[0].rotation.set(-2.4 + Math.sin(lt * 12) * 0.2, 0, -0.2); return [{ who: maire, text: "Salut, Michel !", at: 0.05, size: 50 }]; });
  S(c("lampadaire") - 0.12, "street", "day", 38, C("street", [1.6, 7.0, 10.5], [0.5, 8.0, 3.5], [0.9, 7.2, 9.4], [0.5, 8.1, 3.5]), () => [{ who: { head: REF.michel, scale: 0.6 }, up: 1.6, text: ". . .", at: 0.12, size: 80 }]);
  // --- JOUR 1
  S(c("jour") - 0.08, "street", "day", 42, C("street", [8.8, 4.9, 17], [8, 5.0, 0], [8.2, 4.8, 14.6], [8, 5.0, 0]), () => {});
  S(c("matin") - 0.25, "house", "morning", 46, C("house", [3.6, 7.6, 8.4], [0.1, 4.7, -1.4], [3.0, 7.3, 7.6], [0.1, 4.6, -1.3]), (lt) => { seated(); idle(maire, lt); maire.face({ eyes: "happy", mouth: "smile" }); });
  S(c("deux") - 0.1, "house", "morning", 42, C("house", [1.3, T + 7.4, 4.8], [0, T + 0.4, -0.2], [1.0, T + 6.4, 4.2], [0, T + 0.4, -0.1]), () => {});
  S(c("quelqu'un") - 0.35, "house", "morning", 50, C("house", [2.4, 8.2, -8.0], [0, 3.8, 2.6], [1.9, 7.9, -7.2], [0, 3.8, 2.8]), (lt) => { seated(); idle(maire, lt); });
  S(c("personne") - 0.08, "house", "morning", 40, F(maire, { d: 4.9, d1: 4.1, yaw: 0.15, dy: 0.15, ly: 0.4 }), (lt) => { seated(); idle(maire, lt, 0.5); maire.neck.rotation.x = 0.12; maire.face({ eyes: "sad", mouth: "frown", brows: "sad", tears: 0.4 }); });
  S(c("dis") - 0.22, "street", "day", 46, C("street", [-6.6, 8.6, 13.5], [-7.0, 4.6, -7], [-6.8, 8.2, 11.8], [-7.0, 4.5, -7]), (lt) => { put(maire, "street", -5.3, 0.3, 0.4, Math.PI + 0.4); idle(maire, lt); maire.arms[1].rotation.set(-2.6 + Math.sin(lt * 12) * 0.2, 0, 0.1); });
  S(c("mais") - 0.1, "street", "day", 42, C("street", [-8.8, 4.2, 1.2], [-9.4, 3.5, -7], [-9.2, 3.7, -1.6], [-9.4, 3.4, -7]), () => {});
  S(c("comme") - 0.2, "street", "day", 42, F(maire, { d: 6.2, d1: 5.7, yaw: 0.5, dy: 0.2, ly: 0.9 }), (lt) => { put(maire, "street", 17, 0.3, 2.0, -0.2); idle(maire, lt); maire.face({ eyes: "squint", mouth: "flat", brows: "angry" }); maire.neck.rotation.y = Math.sin(lt * 4) * 0.4; maire.arms[0].rotation.set(-0.35, 0, -0.5); maire.arms[1].rotation.set(-0.35, 0, 0.5); maire.extras.cap.visible = true; return [{ who: maire, up: 2.2, text: "Contrôle !", at: 0.15, size: 54 }]; });
  const hold = (lt) => { put(maire, "street", 17, 0.3, 2.0, 0); idle(maire, lt); maire.arms[0].rotation.set(-1.32, 0, 0.3); maire.arms[1].rotation.set(-1.32, 0, -0.3); maire.extras.ticket.visible = true; };
  S(c("mets") - 0.2, "street", "day", 40, C("street", [17, 5.0, 12.2], [17, 4.6, 4], [17, 4.8, 11.0], [17, 4.4, 4]), (lt) => { hold(lt); maire.face({ eyes: "wide", mouth: "o", brows: "up", look: [0, 0.7] }); });
  S(c("moimeme") - 0.2, "street", "day", 42, F(maire, { d: 5.8, d1: 5.0, yaw: 0.1, dy: 0.1, ly: 0.35 }), (lt) => { put(maire, "street", 17, 0.3, 2.0, 0); idle(maire, lt, 1.4); maire.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); maire.arms[0].rotation.set(-2.85, 0, -0.22 - Math.sin(lt * 16) * 0.06); maire.arms[1].rotation.set(-2.85, 0, 0.22 + Math.sin(lt * 16) * 0.06); return [{ who: maire, text: "ENCORE ?!", at: 0.05, size: 66 }]; });
  // --- APPEL
  S(c("mais", 2) - 0.1, "street", "day", 42, F(maire, { d: 5.4, d1: 4.4, yaw: 0.0, dy: 0.1, ly: 0.4 }), (lt) => { put(maire, "street", 15.5, 0.3, 2.2, 0); idle(maire, lt); talk(maire, lt, { eyes: "open", mouth: "smile", brows: "up" }); point(lt); return [{ who: maire, text: "TOI !", at: 0.12, size: 76 }]; });
  S(c("abonnetoi") - 0.1, "street", "day", 42, F(maire, { d: 5.8, d1: 5.2, yaw: -0.15, dy: 0.1, ly: 0.35 }), (lt) => { put(maire, "street", 18, 0.3, 2.2, -0.1); idle(maire, lt, 1.4); talk(maire, lt, { eyes: "sparkle", mouth: "grin" }, "laugh"); maire.arms[0].rotation.set(-0.3, 0, -0.5); maire.arms[1].rotation.set(-2.7, 0, 0.35 + Math.sin(lt * 10) * 0.2); return [{ who: maire, text: "Abonne-toi !", at: 0.05, size: 62 }]; });
  S(c("deviens") - 0.15, "street", "day", 42, C("street", [8.2, 4.8, 16], [8, 5.0, 0], [8, 4.8, 14.4], [8, 5.0, 0]), (lt) => { REF.sign.material.map = lt > 0.45 ? REF.sign1 : REF.sign0; });
  S(c("choisis") - 0.1, "street", "day", 42, C("street", [7.6, 4.8, 17], [8, 5.0, 0], [8, 4.8, 16], [8, 5.0, 0]), (lt, d) => { REF.sign.material.map = REF.jobs[Math.min(5, Math.floor((lt / d) * 6))]; });
  const job = (cue_, ch, yaw, text, ly, up) => S(cue_ - 0.1, "street", "day", 40, F(asCh(() => ch), { d: 6.6, d1: 5.9, yaw, dy: 0, ly }), (lt) => { crowd(lt); return [{ who: ch, up, text, at: 0.03, size: 56 }]; });
  job(c("policier", 2), sPol, 0.15, "POLICIER ?", 0.5, 1.2);
  job(c("boulanger", 3), sBoul, -0.15, "BOULANGER ?", 1.5, 2.35);
  job(c("docteur"), sDoc, 0.12, "DOCTEUR ?", 0.35, 1.05);
  S(c("meme") - 0.12, "street", "day", 40, F(asCh(() => sPres), { d: 6.2, d1: 5.0, yaw: -0.05, dy: 0, ly: 0.35 }), (lt) => { crowd(lt); sPres.arms[1].rotation.set(-2.6 + Math.sin(lt * 9) * 0.2, 0, 0.2); return [{ who: sPres, text: "PRÉSIDENT ?!", at: 0.15, size: 62 }]; });
  S(c("trouve") - 0.08, "street", "day", 50, C("street", [41, 5.4, 21], [38, 8.4, -7], [39.4, 5.6, 18], [38, 9.0, -7]), (lt) => { put(maire, "street", 38, 0.3, 2.2, 0); idle(maire, lt); maire.face({ eyes: "open", mouth: "smile" }); maire.arms[1].rotation.set(-2.7, 0, 0.3); });
  S(c("plus") - 0.2, "street", "day", 42, C("street", [8.8, 4.9, 16.6], [8, 5.0, 0], [8, 4.8, 14.2], [8, 5.0, 0]), (lt) => { REF.sign.material.map = lt > 0.55 && Math.floor((lt - 0.55) * 5) % 2 === 0 || lt > 1.1 ? REF.signNom : REF.sign0; });
  S(c("alors") - 0.1, "city", "night", 50, C("city", [14, 52, 84], [8, 0, 0], [10, 34, 60], [8, 0, 4]), () => { REF.lit.visible = false; REF.cityLamp.intensity = 0; });
  S(c("sera", 2) - 0.12, "street", "night", 48, C("street", [-35.6, 5.0, 13.5], [-36.9, 4.7, -7], [-36.4, 4.3, 7.4], [-36.9, 4.2, -7]), (lt) => { REF.setLit(lt > 0.55); });
  SH.sort((a, b) => a.t - b.t);
}
// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»]/g, ""), low = clean.toLowerCase();
    // KEEP_CASE: proper names (and "I" in English) keep a capital, every other word is lowercase
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:«»]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const k in SETS) SETS[k].visible = k === sh.set;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.bowlA.userData.set(true); REF.bowlB.userData.set(true); REF.sign.material.map = REF.sign0; REF.myst.userData.hinge.rotation.y = 0;
  { const p = REF.flag.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin((p.getX(k) + 1.7) * 2 - t * 6) * 0.14 * (p.getX(k) + 1.7) / 1.7); p.needsUpdate = true; REF.flag.geometry.computeVertexNormals(); }
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) { ch.root.updateMatrixWorld(true); }
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children[0])];
  for (const ch of vis) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  if (sh.set === "street" || sh.set === "city") { const z = sh.set === "city" ? cm.look.z : 0; key.target.position.set(cm.look.x, 0, z); key.position.set(cm.look.x + baseKey[0], baseKey[1], z + baseKey[2]).sub(key.target.position).multiplyScalar(sh.set === "city" ? 2 : 1).add(key.target.position); }
  key.target.updateMatrixWorld();
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, (b.up || 1.05) * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await Promise.all([document.fonts.load("800 40px Montserrat"), document.fonts.load("900 40px Montserrat"), document.fonts.load("40px 'Patrick Hand'")]);
  buildChars(); await buildSets(); buildShots();
  await document.fonts.ready;
  ready = true; window.__shotMids = SH.map((s, i) => s.t + ((SH[i + 1] ? SH[i + 1].t : DUR) - s.t) * 0.6);
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})().catch((e) => { console.error("EP", e.stack); });
