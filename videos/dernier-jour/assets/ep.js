// EPISODE "DERNIER JOUR" (FR) — complete furnished rooms, R6 avatars, limb collision, real mirror, TV render target.
// Copy this file per episode: keep the renderer/mirror/TV/helpers/captions/render blocks, rewrite characters, sets and SHOTS.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { loadModels, model, seatOf, topAt, room, picture, cvTex, planks, tiles, paint, setMode, resolveLimbs } from"./world.js";
const { W, cue, DUR } = window.EP;
// ===== EPISODE SETTINGS (edit per episode) =====
// words that keep a capital letter in the captions (names, "I", "I'm" in English). lowercase, no punctuation.
const KEEP_CASE = new Set(["bob"]);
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
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const star = (g, w, h) => { g.fillStyle = "#ffe066"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 26 : 60; g.lineTo(w / 2 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); };
const heart = (g, w, h) => { g.fillStyle = "#fff"; const x = w / 2, y = h / 2 + 10; g.beginPath(); g.moveTo(x, y + 40); g.bezierCurveTo(x - 70, y - 10, x - 40, y - 60, x, y - 25); g.bezierCurveTo(x + 40, y - 60, x + 70, y - 10, x, y + 40); g.fill(); };
const boy = makeChar({ skin: SKIN, hair: "short", hairColor: "#6b3e1f", shirtColor: "#3f7fd9", sleeves: "long", pants: "#2f3a55", shoes: "#d23b3b", shirt: star, seed: 5 });
const sis = makeChar({ skin: SKIN, hair: "pigtails", hairColor: "#f2bd4b", bow: "#ff4f9a", lashes: true, shirtColor: "#ff8fbf", sleeves: "long", pants: "#7a5fc4", shoes: "#ffffff", shirt: heart, seed: 3 });
const mom = makeChar({ skin: SKIN, hair: "long", hairColor: "#5b3421", lashes: true, shirtColor: "#8e63d6", sleeves: "long", pants: "#34344f", shoes: "#5a3a2a", seed: 11,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.16)"; for (let i = 0; i < 6; i++) g.fillRect(0, 40 + i * 36, w, 9); } });
const dad = makeChar({ skin: SKIN, hair: "short", hairColor: "#3b2414", shirtColor: "#c0392b", sleeves: "long", pants: "#2b3a4a", shoes: "#3a2a1a", seed: 9,
  shirt: (g, w, h) => { g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 6; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 36, 0); g.lineTo(i * 36, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 36); g.lineTo(w, i * 36); g.stroke(); } } });
const papi = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#c9c9cf", glasses: true, shirtColor: "#8a6a4a", sleeves: "long", pants: "#4a4a52", shoes: "#3a2a1a", seed: 2,
  shirt: (g, w, h) => { g.fillStyle = "#f3ead8"; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, 110); g.lineTo(w / 2 + 50, 0); g.fill(); g.fillStyle = "#d9c7a0"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 135 + i * 30, 7, 0, 7); g.fill(); } } });
const CH = [boy, sis, mom, dad, papi];
for (const ch of CH) scene.add(ch.root);
// accessories (ch.extras are hidden by ch.reset(); show them per shot)
function beanie(ch, col, key = "hat") {
  const g = new THREE.Group(); g.position.y = 1.02; ch.head.add(g);
  const m = sm(col, { roughness: 0.95 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.y = 0.78; dome.castShadow = true; g.add(dome);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.13, 10, 40), sm("#ffffff", { roughness: 0.95 })); brim.rotation.x = Math.PI / 2; brim.position.y = 0.04; g.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), sm("#ffffff", { roughness: 1 })); pom.position.y = 0.66; g.add(pom);
  ch.extras[key] = g; return g;
}
beanie(boy, "#2f6fe0"); beanie(sis, "#ff4f9a");
{ // grandpa's old cap (always on)
  const g = new THREE.Group(); g.position.y = 1.08; papi.head.add(g);
  const m = sm("#6b5a46", { roughness: 0.9 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.79, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.y = 0.55; dome.castShadow = true; g.add(dome);
  const brim = rbm(1.15, 0.08, 0.7, m, 0.03); brim.position.set(0, 0.02, 0.85); brim.rotation.x = 0.12; g.add(brim);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), m); btn.position.y = 0.44; g.add(btn);
}
{ // school bag (cartable)
  const g = new THREE.Group(); g.position.set(0, 0.15, -0.85); sis.torso.add(g);
  const b = rbm(1.6, 1.8, 0.7, sm("#ffd23f", { roughness: 0.6 }), 0.18); g.add(b);
  const flap = rbm(1.62, 0.8, 0.74, sm("#ff8c42", { roughness: 0.6 }), 0.16); flap.position.y = 0.55; g.add(flap);
  sis.extras.bag = g;
}
{ // TV remote in the boy's right hand
  const r = rbm(0.22, 0.12, 0.7, sm("#222", { roughness: 0.4 }), 0.05); r.position.set(0, -2.05, 0.3); boy.arms[1].add(r); boy.extras.remote = r;
}
const DEAD = [papi, boy]; // the dead have no reflection

// ---------------- sets ----------------
const SETS = {}, REF = {};
function addSet(name, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); g.updateMatrixWorld(true); g.userData.x = x; g.userData.solids = []; g.userData.lamps = []; SETS[name] = g; return g; }
function lamp(set, x, y, z, color, power, dist = 34, modes = ["night"]) { const l = new THREE.PointLight(color, 0, dist, 1.4); l.position.set(x, y, z); set.add(l); set.userData.lamps.push({ l, power, modes }); return l; }
function pendant(set, x, z, h, shadeColor = "#fff2cc") {
  const g = new THREE.Group(); g.position.set(x, 0, z); set.add(g);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), sm("#222")); cord.position.y = h - 1.1;g.add(cord);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.4, 1.1, 32, 1, true), sm(shadeColor, { side: THREE.DoubleSide, emissive: "#ffd28a", emissiveIntensity: 0.25 })); shade.position.y = h - 2.6; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), sm("#fff", { emissive: "#fff1c8", emissiveIntensity: 2 })); bulb.position.y = h - 2.9; g.add(bulb);
}
function ceilingLight(set, x, z, h) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.3, 32), sm("#ffffff", { emissive: "#fff6e0", emissiveIntensity: 1.2 })); b.position.set(x, h - 0.15, z); set.add(b);
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 32), sm("#c9a86a", { metalness: 0.6, roughness: 0.3})); r.rotation.x = Math.PI / 2; r.position.set(x, h - 0.3, z); set.add(r);
}
async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge","kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "rugRounded", "lampRoundFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",    "desk", "chairDesk", "chairModernCushion", "trashcan", "toilet", "bathtub", "bedSingle", "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "laptop", "kitchenBlender"]);
  // ================= STREET =================
  {
    const S = addSet("street", 0);
    REF.skyDay = cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#6fa6d8"); gr.addColorStop(0.5, "#b9d9f0"); gr.addColorStop(1, "#eef6fb"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    REF.skyNight = cvTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1a44"); gr.addColorStop(0.55, "#24396f"); gr.addColorStop(1, "#4a5f93"); g.fillStyle = gr; g.fillRect(0, 0, w, h); let s = 9; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.4 + r() * 0.6; g.fillRect(r() * w, r() * h * 0.5, 1.5, 1.5); } g.globalAlpha = 1; });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#8fd0ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0,0, w, h); }) }));
    S.add(sky); REF.skies = [sky];
    const grassT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#eef3f9"; g.fillRect(0, 0, w, h); let s = 2; const r= () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 1600; i++) { g.fillStyle = r() >0.5 ? "#e0e8f2" : "#fbfdff"; g.fillRect(r() * w, r() * h, 3, 7); } }, [60, 40]);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.9 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; S.add(grass);
    const roadT = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); let s = 3; const r= () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = "#f2d24b"; for(let i = 0; i < 4; i++) g.fillRect(i * 128 + 24, h / 2 - 4, 72, 8); }, [40, 1]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.85 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 11); road.receiveShadow = true; S.add(road);
    const walkT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#dcdcd6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9b9b2"; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [130, 2]);
    const sw = new THREE.Mesh(new THREE.BoxGeometry(400, 0.3, 5), new THREE.MeshStandardMaterial({ map: walkT, roughness: 0.8 })); sw.position.set(0, 0.15, 1.5); sw.receiveShadow = true; S.add(sw);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(400, 0.45, 0.5), sm("#c8c8c2")); curb.position.set(0, 0.22, 4.1); curb.receiveShadow = true; S.add(curb);
    const houseCols = [["#f7e3c3", "#b9473f"], ["#cfe3f7", "#3f5f9e"], ["#f7d0d8", "#6b3f8a"], ["#e3f2cf", "#8a5a3f"], ["#fff3b0", "#2f7a4a"]];
    const sidingT = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle ="rgba(0,0,0,0.07)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 13, w, 3); }, [4, 3]);
    const shingle = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let y =0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 3 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.06)"; g.fillRect(x * 16 + (y % 2) * 8, y * 16, 15, 14); } }, [3, 3]);
    const glassM = sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }); REF.glassM = glassM;
    for (let i = 0; i < 9; i++) {
      const [wc, rc] = houseCols[i % 5], hx = -52 + i * 15;
      const h = new THREE.Group(); h.position.set(hx, 0, -12); S.add(h);
      const body = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sidingT(wc),roughness: 0.8 })); body.position.y = 4; body.castShadow = body.receiveShadow = true; h.add(body);
      const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4,
0);
      const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: shingle(rc), roughness: 0.7 })); roof.position.set(0, 8, -5.2); roof.castShadow = true; h.add(roof);
      for (const sd of [-1, 1]) { const sn = rbm(7.9, 0.5, 10.8, sm("#f7fbff", { roughness: 0.9 }), 0.2); sn.position.set(sd * 3.15, 10.2, 0); sn.rotation.z = -sd * 0.58; sn.castShadow = true; h.add(sn); }
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 1.2), sm("#a0523d")); chim.position.set(3, 10.5, -1.5); chim.castShadow = true; h.add(chim);
      const door = rbm(2, 3.8, 0.3, sm(["#7a4b2a", "#c0392b", "#2c5f8a"][i % 3]), 0.06); door.position.set(-2.4, 2.2,4.6); h.add(door);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), sm("#d4b25a", { metalness: 0.8 })); knob.position.set(-1.7, 2.2, 4.8); h.add(knob);
      const step = rbm(3.2, 0.4, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.2, 5.1); h.add(step);
      for (const [wx, wy] of [[2.4, 2.7], [2.4, 6.2], [-2.4, 6.2]]) {
        const wf = rbm(2.6, 2.2, 0.25, sm("#ffffff"), 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), glassM); gl.position.set(wx, wy, 4.69); h.add(gl);
        const mu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 0.05), sm("#fff")); mu.position.set(wx, wy, 4.72);h.add(mu);
        for (const s of [-1, 1]) { const sh = rbm(0.6, 2.2, 0.15, sm(rc), 0.03); sh.position.set(wx + s * 1.65, wy,4.62); h.add(sh); }
      }
      for (let b = 0; b < 3; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), sm("#eef4fa",{ flatShading: true })); bush.position.set(1 + b * 1.6, 0.7, 5.6); bush.castShadow = true; h.add(bush); }
      const path = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 9), sm("#d8d2c4")); path.position.set(-2.4, 0.04, 9.5); path.receiveShadow = true; h.add(path);
      const mb = new THREE.Group(); mb.position.set(4.5, 0, 12.6); h.add(mb);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), sm("#6b4a2f")); post.position.y = 1.2; mb.add(post);
      const mbox = rbm(0.8, 0.7, 1.2, sm(["#2b6cb0", "#c0392b", "#444"][i % 3]), 0.2); mbox.position.y = 2.6; mb.add(mbox);
    }
    for (let i = 0; i < 8; i++) {
      const tx = -46 + i * 15;
      const t = new THREE.Group(); t.position.set(tx, 0, -1.6); S.add(t);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; tr.castShadow = true; t.add(tr);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#eef4fa", "#3f7f5a", "#e3ecf5"][k % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1) * 1.2, 4.6 + (k% 2) * 1.2, Math.cos(k * 2.1) * 1.2); b.castShadow = true; t.add(b); }
      const lp = new THREE.Group(); lp.position.set(tx + 7, 0, 3.6); S.add(lp);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 }));pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl); lamp(S, tx + 7, 6.3, 3.6, "#ffcf8a", 90, 30, ["night"]);
    }
    const car = new THREE.Group(); car.position.set(48, 0, 8); S.add(car);
    const cb = rbm(8, 1.8, 3.6, sm("#e8473a", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
    const ct = rbm(4.6, 1.5, 3.3, sm("#e8473a", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
    const cw = rbm(4.3, 1.1, 3.36, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.4); cw.position.set(-0.4, 3.0, 0); car.add(cw);
    for (const [x, z] of [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), sm("#1d1d1f")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.75, z); wh.castShadow = true; car.add(wh); }
    { // yellow school bus
      const bus = new THREE.Group(); bus.position.set(5.1, 0, 7.6); S.add(bus); REF.bus = bus;
      const yel = sm("#f6b81c", { roughness: 0.35 }), blk = sm("#1d1d1f", { roughness: 0.5 });
      const body = rbm(20, 6.2, 6.4, yel, 0.6); body.position.y = 4.1; bus.add(body);
      const hood = rbm(3.4, 3.2, 6.0, yel, 0.5); hood.position.set(11.2, 2.6, 0); bus.add(hood);
      for (const y of [2.4, 3.2]) { const st = new THREE.Mesh(new THREE.BoxGeometry(20.1, 0.18, 6.5), blk); st.position.y = y; bus.add(st); }
      const winM = sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 });
      for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { if (sd < 0 && i === 6) continue; const w = rbm(2.1, 1.7, 0.1, winM, 0.15); w.position.set(-8.2 + i * 2.55, 5.6, sd * 3.22); bus.add(w); }
      const door = rbm(2.2, 4.6, 0.12, winM, 0.1); door.position.set(8.4, 3.0, -3.23); bus.add(door); REF.busDoor = door;
      const dl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.6, 0.14), sm("#d0d0d0")); dl.position.set(8.4, 3.0, -3.3); bus.add(dl);
      const step = rbm(2.4, 0.3, 1.0, blk, 0.05); step.position.set(8.4, 0.9, -3.5); bus.add(step);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.9), new THREE.MeshStandardMaterial({ map: cvTex(512, 64, (g, w, h) => { g.fillStyle = "#f6b81c"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.fillText("BUS SCOLAIRE", w / 2, 48); }), roughness: 0.5 }));
      sign.position.set(-1.5, 7.0, -3.22); sign.rotation.y = Math.PI; bus.add(sign);
      const ws = rbm(0.1, 2.0, 5.4, winM, 0.1); ws.position.set(10.0, 5.4, 0); bus.add(ws);
      for (const sd of [-1, 1]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), sm("#fff", { emissive: "#fff3c4", emissiveIntensity: 1.2 })); hl.position.set(12.9, 2.8, sd * 2.2); bus.add(hl); }
      const stopArm = rbm(0.12, 1.2, 1.2, sm("#d32f2f"), 0.5); stopArm.position.set(7.0, 4.4, -3.9); bus.add(stopArm);
      for (const [x, z] of [[-6, 2.9], [7.5, 2.9], [-6, -2.9], [7.5, -2.9]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.8, 24), blk); wh.rotation.x = Math.PI / 2; wh.position.set(x, 1.1, z); wh.castShadow = true; bus.add(wh); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.84, 16), sm("#bbb", { metalness: 0.7 })); hub.rotation.x = Math.PI / 2; hub.position.set(x, 1.1, z); bus.add(hub); }
      const roofSnow = rbm(19, 0.4, 6.0, sm("#f7fbff", { roughness: 0.9 }), 0.2); roofSnow.position.y = 7.3; bus.add(roofSnow);
    }
  }
  // ================= HOUSE (kitchen + dining + living) =================
  {
    const S = addSet("house", 300);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#c08a52", "#a8743f", [5, 4]), roughness: 0.45 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f3e6d2", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 30, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",      openings: [{ wall: "N", at: -4.66, w: 5.2, h: 4.2, y0: 5.0, kind: "window" }, { wall: "S", at: -6, w: 5, h: 5,y0: 3.4, kind: "window", curtains: "#c9e3f2" }, { wall: "S", at: 7, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" },
        { wall: "E", at: -5, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#c9e3f2" }, { wall: "W", at: 6, w: 3.8,h: 8, y0: 0, kind: "door", open: 0 }] });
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
    REF.chairW = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -5.6, z: 0, ry: Math.PI / 2 });
    REF.chairE = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 5.6, z: 0, ry: -Math.PI / 2 });
    const plateM = sm("#ffffff", { roughness: 0.25 });
    const mkPlate = () => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 0.12, 32), plateM); p.castShadow = p.receiveShadow = true; g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 8, 32), plateM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.07; g.add(rim);
      const pk = sm("#e0a052", { roughness: 0.6 }), pkTop = sm("#f0c070", { roughness: 0.55 });
      for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.16, 32), [pk, pkTop, pk]); c.position.y = 0.12 + k * 0.17; c.rotation.y = k; c.castShadow = c.receiveShadow = true; g.add(c); }
      const syr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.05, 32), sm("#9a4a10", { roughness: 0.08, transparent: true, opacity: 0.92 })); syr.position.y = 0.82; g.add(syr);
      for (let k = 0; k < 6; k++) { const a = k * 1.05; const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.25, 4, 8), sm("#9a4a10", { roughness: 0.08 })); d.position.set(Math.cos(a) * 0.6, 0.62, Math.sin(a) * 0.6); g.add(d); }
      const butter = rbm(0.26, 0.16, 0.26, sm("#ffe98a", { roughness: 0.4 }), 0.04); butter.position.set(0.05, 0.92, 0); butter.rotation.y = 0.5; g.add(butter); return g; };
    for (const [x, z] of [[0, -1.3], [0, 1.3], [-2.0, 0], [2.0, 0]]) { const pl = mkPlate(); pl.position.set(x, REF.tableTop + 0.07, z); S.add(pl); }
    const forkM = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.0), forkM); f.position.set(s * 1.1, REF.tableTop + 0.02, z); S.add(f); }
    for (const [x, z, col] of [[1.9, -1.0, "#7ec8e3"], [-1.9, 1.0, "#ff9fb8"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.7, 24), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.tableTop + 0.35, z); cup.castShadow = true; S.add(cup); }
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.9, 20), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-2.4, REF.tableTop + 0.45, -0.1); vase.castShadow = true; S.add(vase);
    for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), sm(["#ff6f91", "#ffd23f", "#ff8c42", "#c77dff"][i])); fl.position.set(-2.4 + Math.sin(i * 1.6) * 0.3, REF.tableTop + 1.25 + (i % 2) *0.2, -0.1 + Math.cos(i * 1.6) * 0.3); S.add(fl); }
    const billT = cvTex(128, 160, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#bbb";for (let i = 0; i < 8; i++) g.fillRect(14, 36 + i * 14, 100, 5); g.fillStyle = "#d32f2f"; g.font = "bold 18px sans-serif"; g.fillText("BILL", 44, 24); });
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
    picture(S, -14.6, 6.5, -4, Math.PI / 2, 3.4, 2.6, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h);g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#ff8fbf"; g.fillRect(90, 90, 34, 80); g.fillStyle = "#8e63d6"; g.fillRect(140, 70, 44, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(107, 78, 16, 0, 7); g.arc(162, 56, 19, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(92, 60, 30, 10); g.fillStyle = "#5b3421"; g.fillRect(142, 34, 40, 12); });
    picture(S, 7.5, 7, -11.95, 0, 2.4, 3, (g, w, h) => { g.fillStyle = "#e9f5e1"; g.fillRect(0, 0, w, h); g.fillStyle= "#4caf50"; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 90, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2e7d32"; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, h - 30); g.lineTo(w / 2, 40); g.stroke(); });
    const clockFace = (hh, mm) => cvTex(256, 256, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(128, 128,120, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = "#333"; g.stroke(); g.fillStyle = "#333"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = (i / 12) *Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
      const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2, ma = (mm / 60) * Math.PI * 2; g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 52, 128 - Math.cos(ha) * 52); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 80, 128 - Math.cos(ma) * 80);g.stroke(); g.fillStyle = "#c33"; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); });
    REF.clockDay = clockFace(7, 30); REF.clockNight = clockFace(2, 0);
    REF.clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), sm("#fff", { map: REF.clockDay })); REF.clock.position.set(-14.62, 8.2, 2); REF.clock.rotation.y = Math.PI / 2; S.add(REF.clock);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.12, 10, 40), sm("#6b4a2f")); ring.position.copy(REF.clock.position); ring.rotation.y = Math.PI / 2; S.add(ring);
  }
  // ================= BATHROOM + HALLWAY =================
  {
    const S = addSet("bath", 400);
    const bFloor = new THREE.MeshStandardMaterial({ map: tiles("#f4f6f8", "#dde7ee", 8, "#c4ced6", [4, 3]), roughness: 0.3 });
    const bLow = new THREE.MeshStandardMaterial({ map: tiles("#ffffff", "#eef5f8", 6, "#cdd8de", [1, 1]), roughness:0.25 });
    const bWall = new THREE.MeshStandardMaterial({ map: paint("#bfe5dd", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: -5, w: 14, d: 10, h: 12, floor: bFloor, wall: bWall, low: bLow, lowH: 5, trim: "#ffffff",
      openings: [{ wall: "S", at: 0, w: 3.6, h: 8, y0: 0, kind: "door", open: -1.35 }] });
    const hFloor = new THREE.MeshStandardMaterial({ map: planks("#b98250", "#9c6a3a", [5, 2]), roughness: 0.45 });
    const hWall = new THREE.MeshStandardMaterial({ map: paint("#e9dcc6", [1, 1]), roughness: 0.85 });
    const hLow = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 5.6, w: 24, d: 10, h: 12, floor: hFloor, wall: hWall, low: hLow, lowH: 3.6, trim: "#ffffff",      openings: [{ wall: "N", at: 0, w: 3.6, h: 8, y0: 0, kind: "gap" }, { wall: "N", at: -8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#f7c6d9" }, { wall: "W", at: 5.6, w: 3.8, h: 8, y0: 0, kind: "door" }, { wall: "S", at: 6, w: 4,h: 4.4, y0: 4, kind: "window", curtains: "#e8d3b0" }] });
    const VG = new THREE.Group(); VG.position.x = -1.5; S.add(VG);
    const vz = -10 + 1.35, vw = 6.4, vh = 3.6;
    const cab = rbm(vw, vh - 0.3, 2.5, sm("#ffffff", { roughness: 0.4 }), 0.06); cab.position.set(0, (vh - 0.3) / 2,vz); VG.add(cab);
    for (let i = 0; i < 4; i++) { const dpan = rbm(vw / 4 - 0.25, vh - 0.9, 0.08, sm("#f4f7f9", { roughness: 0.35 }),0.04); dpan.position.set(-vw / 2 + vw / 8 + (i * vw) / 4, (vh - 0.3) / 2 + 0.1, vz + 1.27); VG.add(dpan); const hd =rbm(0.08, 0.6, 0.12, sm("#c9ccd1", { metalness: 0.9, roughness: 0.2 }), 0.03); hd.position.set(-vw / 2 + vw / 8 + (i* vw) / 4 + (i % 2 ? -0.7 : 0.7), (vh - 0.3) / 2 + 0.6, vz + 1.36); VG.add(hd); }
    const marble = cvTex(512, 256, (g, w, h) => { g.fillStyle = "#f4f2ef"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(120,120,130,0.25)"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 60, 0); g.bezierCurveTo(i * 60 + 40, 80, i * 60 - 30, 160, i * 60 + 20, h); g.stroke(); } });
    const top = rbm(vw + 0.3, 0.3, 2.8, sm("#fff", { map: marble, roughness: 0.15 }), 0.05); top.position.set(0, vh -0.15, vz + 0.1); VG.add(top);
    REF.vTop = vh; S.userData.solids.push(new THREE.Box3(V(398.5 - vw / 2 - 0.15, 0, vz - 1.3), V(398.5 + vw / 2 + 0.15, vh, vz + 1.5)));
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 0.35, 32), sm("#ffffff", { roughness: 0.1 }));basin.scale.z = 0.75; basin.position.set(0, vh + 0.05, vz + 0.1); VG.add(basin);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), sm("#dbe8ee", { roughness: 0.05 })); water.rotation.x = -Math.PI / 2; water.scale.y = 0.75; water.position.set(0, vh + 0.12, vz + 0.1); VG.add(water);
    const chrome = sm("#d9dde2", { metalness: 1, roughness: 0.15 });
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 16), chrome); fp.position.set(0, vh + 0.45,vz - 0.9); VG.add(fp);
    const fs = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 12), chrome); fs.rotation.x = Math.PI / 2;fs.position.set(0, vh + 0.85, vz - 0.6); VG.add(fs);
    for (const s of [-1, 1]) { const hk = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), chrome); hk.position.set(s * 0.45, vh + 0.4, vz - 0.9); VG.add(hk); }
    const soap = rbm(0.45, 0.6, 0.45, sm("#ffb6c9", { roughness: 0.2 }), 0.1); soap.position.set(-1.5, vh + 0.3, vz -0.7); VG.add(soap);
    const cupT = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.55, 16), sm("#9fd8ff", { roughness: 0.3 }));cupT.position.set(1.4, vh + 0.28, vz - 0.8); VG.add(cupT);
    for (const [col, a] of [["#ff4f9a", 0.15], ["#3f8fd8", -0.15]]) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), sm(col)); tb.position.set(1.4 + a, vh + 0.75, vz - 0.8); tb.rotation.z = a; VG.add(tb); }    model(VG, "plantSmall2", { h: 1.3, x: -2.6, y: vh, z: vz - 0.6 });
    REF.mirrorZ = -10 + 0.12; REF.mirrorY = 6.4; REF.mirrorW = 6.2; REF.mirrorH = 4.4;
    const mf = rbm(REF.mirrorW + 0.5, REF.mirrorH + 0.5, 0.2, sm("#d8b98a", { metalness: 0.5, roughness: 0.3 }), 0.12); mf.position.set(0, REF.mirrorY, -10 + 0.02); VG.add(mf);
    const bar = rbm(REF.mirrorW, 0.4, 0.4, sm("#e0e0e0", { metalness: 0.6, roughness: 0.3 }), 0.1); bar.position.set(0, REF.mirrorY + REF.mirrorH / 2 + 0.7, -9.75); VG.add(bar);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), sm("#fff", { emissive: "#fff3d6", emissiveIntensity: 1.6 })); b.position.set(-2.4 + i * 1.6, REF.mirrorY + REF.mirrorH / 2 + 0.45, -9.5); VG.add(b); }
    model(S, "toilet", { h: 3.4, x: -5.4, z: -2.8, ry: Math.PI / 2 });
    model(S, "bathtub", { w: 8.4, x: 4.9, z: -5.6, ry: -Math.PI / 2 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9.4, 12), chrome); rod.rotation.x = Math.PI /2; rod.position.set(2.9, 8.4, -5.3); S.add(rod);
    const curtT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#8fd3ff"; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(20 + i * 44 + (j % 2) * 22, 20 +j * 44, 8, 0, 7); g.fill(); } for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.1)"; g.fillRect(i * 32, 0, 32, h); } });
    const curt = rbm(0.25, 6.6, 3.2, sm("#fff", { map: curtT, roughness: 0.9 }), 0.1); curt.position.set(2.9, 5.0, -8.3); S.add(curt);
    const tbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 10), chrome); tbar.rotation.x = Math.PI /2; tbar.position.set(-6.8, 6.2, -7.4); S.add(tbar);
    const towel = rbm(0.35, 2.6, 2.6, sm("#ff9fb8", { roughness: 1 }), 0.12); towel.position.set(-6.75, 5.0, -7.4);S.add(towel);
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
    picture(S, -3.6, 6.2, 10.55, Math.PI, 3, 2.2, (g, w, h) => { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2d24b"; g.beginPath(); g.arc(200, 50, 26, 0, 7); g.fill(); g.fillStyle = "#4caf50"; g.beginPath(); g.moveTo(0, h); g.lineTo(80, 80); g.lineTo(170, h); g.fill(); g.fillStyle = "#66bb6a"; g.beginPath(); g.moveTo(100, h);g.lineTo(190, 100); g.lineTo(w, h); g.fill(); });
    picture(S, -11.95, 6.2, 8.6, Math.PI / 2, 2.2, 2.8, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w,h); g.fillStyle = "#ff8fbf"; g.fillRect(70, 110, 40, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(90, 90, 24,0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(66, 62, 48, 14); });
    picture(S, 3.6, 6.4, 0.62, 0, 2.2, 1.6, (g, w, h) => { g.fillStyle = "#8e63d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText("HOME", w / 2, h / 2 + 14); },"#ffffff");
    ceilingLight(S, -6, 5.6, 12);
    const nl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.1), sm("#fff", { emissive: "#9fd8ff", emissiveIntensity: 1.5 })); nl.position.set(-10, 1.2, 10.55); S.add(nl);
    lamp(S, -10, 1.6, 9.8, "#9fd8ff", 20, 10, ["night"]);
    { // sheet used to cover the mirror + step bench in front of the vanity
      const sheetT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#b9c8e6"; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.25)"; g.fillRect(i * 26, 0, 14, h); } g.fillStyle = "rgba(150,170,210,0.35)"; for (let i = 0; i < 5; i++) g.fillRect(0, 30 + i * 50, w, 4); });
      REF.mirrorCloth = rbm(REF.mirrorW + 0.9, REF.mirrorH + 1.4, 0.14, sm("#fff", { map: sheetT, roughness: 1 }), 0.06); REF.mirrorCloth.position.set(0, REF.mirrorY, -10 + 0.42); VG.add(REF.mirrorCloth);
      REF.bench = rbm(6.2, 2.2, 1.5, sm("#e9d2a6", { map: planks("#e9d2a6", "#d8bd8c", [1, 1]), roughness: 0.6 }), 0.1); REF.bench.position.set(0, 1.1, -6.55); VG.add(REF.bench);
    }
  }
  // ================= FROZEN LAKE (shore at z = 0, ice towards -z) =================
  {
    const S = addSet("lake", 600);
    const nz = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, map: REF.skyDay })); S.add(sky); REF.skies.push(sky);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(7, 40), new THREE.MeshBasicMaterial({ color: "#fff8dc", toneMapped: false, fog: false })); moon.position.set(-40, 70, -200); moon.lookAt(0, 0, 0); S.add(moon); REF.moon = moon;
    const snowT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f1f5fb"; g.fillRect(0, 0, w, h); const r = nz(4); for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "rgba(170,190,225,0.18)" : "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); } }, [60, 60]);
    const snow = new THREE.Mesh(new THREE.PlaneGeometry(440, 440), new THREE.MeshStandardMaterial({ map: snowT, roughness: 0.95 })); snow.rotation.x = -Math.PI / 2; snow.position.set(0, 0, 0); snow.receiveShadow = true; S.add(snow);
    const iceT = cvTex(1024, 1024, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w / 2); gr.addColorStop(0, "#bfe1f2"); gr.addColorStop(1, "#d9eef8"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = nz(7);
      g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2; for (let i = 0; i < 70; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
      g.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 80, 8 + r() * 20, r() * 3, 0, 7); g.fill(); } });
    const ice = new THREE.Mesh(new THREE.CircleGeometry(60, 80), new THREE.MeshStandardMaterial({ map: iceT, roughness: 0.12, metalness: 0.15 })); ice.rotation.x = -Math.PI / 2; ice.position.set(0, 0.05, -60); ice.receiveShadow = true; S.add(ice);
    // snow bank along the shore (gap where the path reaches the ice)
    for (let i = 0; i < 26; i++) { const x = -60 + i * 4.8; if (Math.abs(x) < 7) continue; const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (i % 3) * 0.5, 1), sm("#f4f8fd", { flatShading: true, roughness: 0.95 })); b.scale.y = 0.5; b.position.set(x, 0.2, -0.5 - Math.sqrt(Math.max(0, 60 * 60 - (x * x))) * 0 ); b.receiveShadow = b.castShadow = true; S.add(b); }
    // pines
    const pine = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 8), sm("#6b4a2f")); tr.position.y = 1; g.add(tr);
      for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.6 - k * 0.6, 3.2, 8), sm("#2f6b4f", { flatShading: true })); c.position.y = 2.6 + k * 1.8; c.castShadow = true; g.add(c);
        const sn = new THREE.Mesh(new THREE.ConeGeometry(2.0 - k * 0.5, 1.2, 8), sm("#f4f8fd", { flatShading: true })); sn.position.y = 3.6 + k * 1.8; g.add(sn); } return g; };
    { const r = nz(12); for (let i = 0; i < 40; i++) { const a = Math.PI * (0.05 + 0.9 * (i / 39)); const R = 66 + r() * 14; pine(Math.cos(a) * R * 1.1, -60 - Math.sin(a) * R, 1.6 + r() * 1.2); } }
    for (const [x, z, s] of [[-16, 6, 1.3], [-22, 14, 1.6], [-13, 22, 1.2], [17, 8, 1.4], [24, 16, 1.7], [14, 26, 1.2], [-30, 4, 1.8], [32, 3, 1.9]]) pine(x, z, s);
    // shore lamp post + bench
    { const lp = new THREE.Group(); lp.position.set(7, 0, 5); S.add(lp);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#ffe0a0", emissiveIntensity: 1.4 })); gl.position.y = 6.75; lp.add(gl);
      lamp(S, 7, 6.4, 5, "#ffcf8a", 160, 40, ["night"]); }
    { const bn = new THREE.Group(); bn.position.set(-8, 0, 6); bn.rotation.y = 0.3; S.add(bn); const w = sm("#8a5a33");
      for (let k = 0; k < 3; k++) { const p = rbm(5, 0.2, 0.5, w, 0.05); p.position.set(0, 1.5, k * 0.55); bn.add(p); }
      for (const x of [-2.2, 2.2]) { const l = rbm(0.25, 1.5, 1.6, sm("#2f3438"), 0.05); l.position.set(x, 0.75, 0.55); bn.add(l); }
      const sn = rbm(5, 0.25, 1.6, sm("#f4f8fd"), 0.1); sn.position.set(0, 1.72, 0.55); bn.add(sn); }
    // ice hole (accident) — hidden unless a shot shows it
    { const hole = new THREE.Group(); hole.position.set(5, 0, -9); S.add(hole); REF.hole = hole;
      const wat = new THREE.Mesh(new THREE.CircleGeometry(1.9, 9), sm("#0d2a44", { roughness: 0.05, metalness: 0.3 })); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.07; wat.scale.set(1.2, 1, 1); hole.add(wat);
      const r = nz(21); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const sh = rbm(0.9 + r() * 0.6, 0.18, 0.5 + r() * 0.4, sm("#e6f4fb", { roughness: 0.1 }), 0.03); sh.position.set(Math.cos(a) * 2.25, 0.1, Math.sin(a) * 1.95); sh.rotation.set(r() * 0.4 - 0.2, -a, r() * 0.3); hole.add(sh); }
      const crT = cvTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 4; const rr = nz(31); for (let i = 0; i < 14; i++) { let x = w / 2, y = h / 2; const a = (i / 14) * Math.PI * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += Math.cos(a + (rr() - 0.5)) * 38; y += Math.sin(a + (rr() - 0.5)) * 38; g.lineTo(x, y); } g.stroke(); } });
      const cr = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: crT, transparent: true, depthWrite: false })); cr.rotation.x = -Math.PI / 2; cr.position.y = 0.06; hole.add(cr);
      const hat = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), sm("#2f6fe0", { roughness: 0.95 })); hat.scale.y = 0.6; hat.position.set(0.6, 0.06, 0.3); hole.add(hat); REF.hatFloat = hat;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), sm("#fff", { roughness: 1 })); pom.position.set(0.6, 0.32, 0.3); hole.add(pom); REF.pomFloat = pom; }
    // little footprints in the snow: ONE trail only (the sister's), ending where she let go of his hand
    { const fpT = cvTex(64, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(70,90,150,0.85)"; g.beginPath(); g.ellipse(32, 74, 20, 42, 0, 0, 7); g.fill(); });
      const fpM = new THREE.MeshBasicMaterial({ map: fpT, transparent: true, depthWrite: false }); REF.prints = new THREE.Group(); S.add(REF.prints);
      for (let i = 0; i < 26; i++) { const z = 30 - i * 1.05; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.85), fpM); p.rotation.x = -Math.PI / 2; p.position.set(-1.0 + (i % 2 ? 0.28 : -0.28), 0.04, z); REF.prints.add(p); } }
    // light from above (end) — additive cone
    { const bt = cvTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,250,225,0)"); gr.addColorStop(0.6, "rgba(255,248,220,0.22)"); gr.addColorStop(1, "rgba(255,250,235,0.45)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.2, 40, 40, 1, true), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false }));
      beam.position.set(0, 20, -12); S.add(beam); REF.beam = beam;
      REF.beamLight = new THREE.PointLight("#fff4d6", 0, 30, 1.2); REF.beamLight.position.set(0, 9, -12); S.add(REF.beamLight); }
    // falling snow (deterministic)
    { const N = 900, pos = new Float32Array(N * 3), r = nz(77); REF.flakes = []; for (let i = 0; i < N; i++) REF.flakes.push([r() * 80 - 40, r() * 30, r() * 70 - 45, 0.6 + r() * 0.8]);
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      REF.snowPts = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.16, transparent: true, opacity: 0.9, depthWrite: false })); S.add(REF.snowPts); }
  }
  // ================= FUNERAL PARLOUR (hook: grandpa sits up in his coffin) =================
  {
    const S = addSet("funeral", 700);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#7a4b2c", "#6a3f24", [5, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#d9c9b0", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#6b3a2a", [1, 1]), roughness: 0.6 });
    room(S, { cx: 0, cz: 0, w: 24, d: 20, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.6, trim: "#f3e6d2",
      openings: [{ wall: "N", at: -7, w: 3.6, h: 6, y0: 3.6, kind: "window", curtains: "#7a1f2b" }, { wall: "N", at: 7, w: 3.6, h: 6, y0: 3.6, kind: "window", curtains: "#7a1f2b" }, { wall: "W", at: 4, w: 3.8, h: 8, y0: 0, kind: "door", color: "#5a3a22" }] });
    model(S, "rugRectangle", { w: 14, x: 0, z: 0, ry: Math.PI / 2, colors: { carpet: "#7a1f2b", carpetDarker: "#5e1620" } });
    // stand + coffin (long axis along z, head end towards -z)
    const wood = sm("#5a3218", { roughness: 0.35 }), brass = sm("#d4b25a", { metalness: 0.85, roughness: 0.25 });
    const stand = rbm(3.0, 2.0, 6.0, sm("#3a2a20", { roughness: 0.6 }), 0.1); stand.position.set(0, 1.0, -1); S.add(stand);
    const drape = rbm(3.4, 1.4, 6.4, sm("#ffffff", { roughness: 1 }), 0.1); drape.position.set(0, 1.4, -1); S.add(drape);
    const CY = 2.0; REF.coffinY = CY;
    const cof = new THREE.Group(); cof.position.set(0, CY, -1); S.add(cof);
    const sideT = 0.22, L = 7.0, Wd = 2.6, Hh = 1.7;
    const bot = rbm(Wd, 0.25, L, wood, 0.05); bot.position.y = 0.12; cof.add(bot);
    for (const s of [-1, 1]) { const sd = rbm(sideT, Hh, L, wood, 0.06); sd.position.set(s * (Wd / 2 - sideT / 2), Hh / 2, 0); cof.add(sd); const en = rbm(Wd, Hh, sideT, wood, 0.06); en.position.set(0, Hh / 2, s * (L / 2 - sideT / 2)); cof.add(en);
      for (const z of [-2.2, 0, 2.2]) { const hd = rbm(0.12, 0.18, 0.9, brass, 0.05); hd.position.set(s * (Wd / 2 + 0.08), Hh * 0.55, z); cof.add(hd); } }
    const satin = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#f4efe6"; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.5)"; g.fillRect(i * 16, 0, 9, h); } });
    const lining = rbm(Wd - 2 * sideT - 0.02, 0.5, L - 2 * sideT - 0.02, sm("#fff", { map: satin, roughness: 0.4 }), 0.12); lining.position.y = 0.45; cof.add(lining);
    const pillow = rbm(1.5, 0.35, 0.9, sm("#fff", { map: satin, roughness: 0.4 }), 0.15); pillow.position.set(0, 0.85, -2.7); cof.add(pillow);
    REF.seatY = CY + 0.7; // body rests on the lining
    // lid hinged on the +x side
    const lid = new THREE.Group(); lid.position.set(-Wd / 2, Hh, 0); cof.add(lid); REF.lid = lid;
    const lb = rbm(Wd + 0.2, 0.3, L + 0.2, wood, 0.12); lb.position.set(Wd / 2, 0.15, 0); lid.add(lb);
    const lt = rbm(Wd - 0.5, 0.18, L - 0.6, sm("#6a3c1e", { roughness: 0.3 }), 0.08); lt.position.set(Wd / 2, 0.36, 0); lid.add(lt);
    const cross = rbm(0.2, 0.08, 1.6, brass, 0.03); cross.position.set(Wd / 2, 0.48, -1.6); lid.add(cross); const cb = rbm(0.9, 0.08, 0.2, brass, 0.03); cb.position.set(Wd / 2, 0.48, -2.0); lid.add(cb);
    REF.coffinGlow = new THREE.PointLight("#bcd8ff", 0, 10, 1.4); REF.coffinGlow.position.set(0, CY + 2.2, -1); S.add(REF.coffinGlow);
    // flowers + candles
    const fl = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), sm("#3a2a20")); st.position.y = 1.6; g.add(st);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.32, 10, 24), sm("#2f6b3f", { flatShading: true })); ring.position.y = 3.9; g.add(ring);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), sm(["#ffffff", "#ff9fb8", "#ffe08a"][i % 3])); b.position.set(Math.cos(a) * 1.0, 3.9 + Math.sin(a) * 1.0, 0.25); g.add(b); } return g; };
    fl(-4.2, -6.5, 1.1); fl(4.2, -6.5, 1.1);
    for (const [x, z] of [[-2.6, -5.2], [2.6, -5.2], [-2.6, 3.4], [2.6, 3.4]]) {
      const c = new THREE.Group(); c.position.set(x, 0, z); S.add(c);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 3.4, 12), brass); pole.position.y = 1.7; c.add(pole);
      const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 12), sm("#fff8e8")); wax.position.y = 3.85; c.add(wax);
      const fla = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), sm("#fff", { emissive: "#ffb347", emissiveIntensity: 3 })); fla.scale.y = 1.8; fla.position.y = 4.45; c.add(fla);
      lamp(S, x, 4.8, z, "#ffb460", 45, 16, ["night"]); }
    picture(S, 0, 7.4, -9.65, 0, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#e9dcc4"; g.fillRect(0, 0, w, h); g.fillStyle = "#8a6a4a"; g.fillRect(70, 150, 116, 140); g.fillStyle = "#efc39b"; g.beginPath(); g.arc(128, 110, 52, 0, 7); g.fill(); g.fillStyle = "#6b5a46"; g.beginPath(); g.arc(128, 86, 54, Math.PI, 0); g.fill(); g.fillRect(118, 78, 80, 12); g.fillStyle = "#111"; g.beginPath(); g.arc(110, 112, 6, 0, 7); g.arc(146, 112, 6, 0, 7); g.fill(); g.strokeStyle = "#111"; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 20, 0.3, Math.PI - 0.3); g.stroke(); }, "#1d1d1f");
    const ribbon = rbm(0.18, 1.2, 0.05, sm("#111"), 0.02); ribbon.position.set(1.2, 8.6, -9.6); ribbon.rotation.z = 0.7; S.add(ribbon);
    for (const [x, z] of [[-8, 3], [-8, 6], [8, 3], [8, 6]]) model(S, "chairCushion", { h: 4.6, sx: 1.3, sz: 1.3, x, z, ry: Math.PI, colors: { carpet: "#7a1f2b" } });
    ceilingLight(S, 0, 0, 12);
    lamp(S, 0, 9, 2, "#ffe2b0", 60, 30, ["night"]);
  }
}

// ---------------- mirror (planar reflection) ----------------
const mirrorRT = new THREE.WebGLRenderTarget(1024, 768, { samples: 4 }); mirrorRT.texture.colorSpace = THREE.SRGBColorSpace;
const mirrorCam = new THREE.PerspectiveCamera();
const mirrorMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: mirrorRT.texture }, tm: { value: new THREE.Matrix4() } },
  vertexShader: "uniform mat4 tm; varying vec4 vU; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vU = tm *wp; gl_Position = projectionMatrix * viewMatrix * wp; }",
  fragmentShader: "uniform sampler2D tex; varying vec4 vU; void main(){ vec4 c = texture2DProj(tex, vU); gl_FragColor= vec4(c.rgb * vec3(0.93,0.97,1.0) + 0.03, 1.0); }",
});
let mirrorMesh = null;
function renderMirror() {
  const zM = REF.mirrorZ;
  mirrorCam.copy(camera); mirrorCam.position.z = 2 * zM - camera.position.z;
  const tgt = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position); tgt.z = 2 * zM - tgt.z;
  mirrorCam.up.set(0, 1, 0); mirrorCam.lookAt(tgt); mirrorCam.updateMatrixWorld(); mirrorCam.updateProjectionMatrix();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  mirrorMat.uniforms.tm.value.copy(bias).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);  mirrorMesh.visible = false; const hid = DEAD.filter((d) => d.root.visible); for (const d of hid) d.root.visible = false;
  renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, 1), -(zM + 0.02))];
  renderer.setRenderTarget(mirrorRT); renderer.render(scene, mirrorCam); renderer.setRenderTarget(null);
  renderer.clippingPlanes = []; mirrorMesh.visible = true; for (const d of hid) d.root.visible = true;
}
// ---------------- TV screen: "white" (the rule) or "cartoon" (her favourite show) ----------------
const tvCanvas = document.createElement("canvas"); tvCanvas.width = 640; tvCanvas.height = 360;
const tvTex = new THREE.CanvasTexture(tvCanvas); tvTex.colorSpace = THREE.SRGBColorSpace;
const TV = { mode: "white", last: "" };
function drawTV(t) {
  const key = TV.mode === "white" ? "white" : "c" + Math.round(t * 15);
  if (key === TV.last) return; TV.last = key;
  const g = tvCanvas.getContext("2d"), w = 640, h = 360;
  if (TV.mode === "white") { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(220,230,255,0.5)"; g.fillRect(0, 0, w, 40); tvTex.needsUpdate = true; return; }
  // generic underwater cartoon (bright, playful)
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#38c6f4"); gr.addColorStop(1, "#1a6fc4"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f7dc8a"; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * 0.3, h - 70, w * 0.6, h - 50); g.quadraticCurveTo(w * 0.85, h - 40, w, h - 70); g.lineTo(w, h); g.fill();
  for (let i = 0; i < 5; i++) { const x = 40 + i * 140, sw = Math.sin(t * 2 + i) * 14; g.strokeStyle = i % 2 ? "#2fbf71" : "#55d68a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(x, h - 40); g.quadraticCurveTo(x + sw, h - 120, x - sw, h - 190); g.stroke(); }
  for (let i = 0; i < 4; i++) { const fx = ((t * (40 + i * 18) + i * 170) % (w + 160)) - 80, fy = 80 + i * 55 + Math.sin(t * 3 + i) * 10; g.fillStyle = ["#ff7a59", "#ffd23f", "#ff5fa2", "#b388ff"][i];
    g.beginPath(); g.ellipse(fx, fy, 34, 22, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(fx - 30, fy); g.lineTo(fx - 56, fy - 18); g.lineTo(fx - 56, fy + 18); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(fx + 16, fy - 5, 8, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(fx + 18, fy - 5, 4, 0, 7); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 14; i++) { const by = h - ((t * 60 + i * 47) % h), bx = 60 + ((i * 97) % 540) + Math.sin(t * 3 + i) * 8; g.beginPath(); g.arc(bx, by, 4 + (i % 3) * 3, 0, 7); g.fill(); }
  g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.fillText("▶ dessins animés", 18, 40);
  tvTex.needsUpdate = true;
}

// ---------------- lighting presets ----------------
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  scene.fog = null; REF.snowPts.visible = false;
  if (setName === "street" || setName === "lake") {
    const night = mode === "night";
    for (const s of REF.skies) s.material.map = night ? REF.skyNight : REF.skyDay;
    REF.moon.visible = night;
    REF.glassM.emissive.set(night ? "#ffc867" : "#000000"); REF.glassM.emissiveIntensity = night ? 0.9 : 0;
    if (night) {
      scene.background = new THREE.Color("#1d2c5a"); scene.fog = new THREE.Fog("#24356a", 70, 230);
      hemi.color.set("#93a8e6"); hemi.groundColor.set("#5a6a9a"); hemi.intensity = 1.25;
      key.intensity = 1.3; key.color.set("#b9c8ff"); key.position.set(x - 30, 50, -40); key.target.position.set(x, 0, -4);
      scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 1.1;
    } else {
      scene.background = new THREE.Color("#cfe3f2"); scene.fog = new THREE.Fog("#dfeaf4", 90, 260);
      hemi.color.set("#eef5ff"); hemi.groundColor.set("#c9d6e6"); hemi.intensity = 1.15;
      key.intensity = 2.4; key.color.set("#fff4e2"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0);
      scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 0.95;
    }
    return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}

// ---------------- helpers for shots ----------------
const X = { street: 0, house: 300, bath: 400, lake: 600, funeral: 700 };
function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function sitOn(ch, chair, ry, s = 1, fwd = 0.25) {
  if (!chair.userData.seat) chair.userData.seat = seatOf(chair);
  const st = chair.userData.seat;
  ch.root.visible = true; ch.root.scale.setScalar(s); ch.scale = s; ch.root.rotation.y = ry;
  ch.root.position.set(st.x + Math.sin(ry) * fwd, st.y + 0.47 * s - 2 * s, st.z + Math.cos(ry) * fwd);
  ch.legs[0].rotation.x = ch.legs[1].rotation.x = -Math.PI / 2;
  return ch;
}
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 -Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth ||"smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d,u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look= hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] +dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const FX = { flash: 0 };
const PI = Math.PI;
// grandpa lying in the coffin (u = 0) -> sitting up (u = 1), pivot at the hips
function riseUp(ch, set, x, yHip, z, u) {
  const a = (-PI / 2) * (1 - u);
  ch.root.visible = true; ch.root.scale.setScalar(1); ch.scale = 1; ch.root.rotation.set(a, 0, 0);
  ch.root.position.set(X[set] + x, yHip - 2 * Math.cos(a), z - 2 * Math.sin(a));
  ch.legs[0].rotation.x = ch.legs[1].rotation.x = (-PI / 2) * u;
}
// adult hugging a child standing in front of them
function hugPair(ad, kid, set, x, y, z, ry, u = 1, ks = 0.78) {
  put(ad, set, x, y, z, ry); ad.neck.rotation.x = 0.25 * u;
  ad.arms[0].rotation.set(lerp(0, -1.5, u), 0, lerp(0, 0.3, u)); ad.arms[1].rotation.set(lerp(0, -1.5, u), 0, lerp(0, -0.3, u));
  put(kid, set, x + Math.sin(ry) * 1.3, y, z + Math.cos(ry) * 1.3, ry + PI, ks); kid.neck.rotation.x = -0.35;
  kid.arms[0].rotation.set(-1.35, 0, -0.32); kid.arms[1].rotation.set(-1.35, 0, 0.32);
}
const W1 = { eyes: "happy", mouth: "smile" };
// family huddled on the shore, looking at the lake (end)
function shoreFamily(lt, cry = 1) {
  put(sis, "lake", -1.0, 0, 3.5, PI, 0.78); sis.extras.hat.visible = true; sis.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.8 * cry });
  sis.arms[0].rotation.set(-0.5, 0, -0.2); sis.arms[1].rotation.set(-0.5, 0, 0.2);
  put(mom, "lake", -2.5, 0, 4.2, PI + 0.55); mom.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.9 * cry }); mom.arms[1].rotation.set(-1.25, 0, -0.35); mom.arms[0].rotation.set(-0.5, 0, 0.1);
  put(dad, "lake", 0.6, 0, 4.3, PI - 0.5); dad.face({ eyes: "sad", mouth: "frown", brows: "sad", tears: 0.6 * cry }); dad.arms[0].rotation.set(-1.25, 0, 0.35); dad.arms[1].rotation.set(-0.4, 0, -0.1);
  idle(mom, lt, 0.6); idle(dad, lt, 0.5);
}
function printsBehind(z) { for (const p of REF.prints.children) p.visible = p.position.z > z + 0.3; }
const BOYZ = -7; // where the boy stands on the ice at the end
// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
// 1 HOOK — the coffin opens
S(0, "funeral", "night", 44, C("funeral", [5.6, 9.4, 8.6], [0, 2.4, -1.4], [4.8, 8.8, 7.4], [0, 2.6, -1.4]), (lt) => {
  const u = eio(seg(lt, 0.15, 0.85)); REF.lid.rotation.z = 1.9 * u; REF.coffinGlow.intensity = 40 * u;
  riseUp(papi, "funeral", 0, REF.seatY + 0.55, -0.6, 0); papi.face({ eyes: "closed", mouth: "flat" });
  papi.arms[0].rotation.set(0, 0, 0.12); papi.arms[1].rotation.set(0, 0, -0.12);
});
// 2 grandpa sits up, alive again
S(c("il") - 0.1, "funeral", "night", 42, C("funeral", [5.4, 6.6, 8.6], [0, 4.0, -1.2], [4.4, 6.2, 7.2], [0, 4.6, -1.0]), (lt) => {
  REF.lid.rotation.z = 1.9; REF.coffinGlow.intensity = 40;
  const u = eio(seg(lt, 0, 0.75)); riseUp(papi, "funeral", 0, REF.seatY + 0.55, -0.6, u);
  papi.face(u < 0.6 ? { eyes: "closed", mouth: "flat" } : lt < 1.1 ? { eyes: "wide", mouth: "o", brows: "up" } : { eyes: "happy", mouth: "grin" });
  papi.arms[0].rotation.set(-0.5 * u, 0, 0.1); papi.arms[1].rotation.set(lerp(0, -2.4, seg(lt, 0.9, 0.3)), 0, -0.3 + Math.sin(lt * 9) * 0.15 * seg(lt, 1.1, 0.2));
});
// 3 one last day with his family
S(c("une", 2) - 0.1, "house", "day", 48, C("house", [-5.0, 6.4, 2.6], [-8.2, 3.8, 9.4], [-5.6, 6.2, 3.4], [-8.2, 3.8, 9.4]), (lt) => {
  put(papi, "house", -8, 0, 9.6, PI); papi.face({ eyes: "happy", mouth: "grin", blush: true }); papi.neck.rotation.x = 0.3;
  papi.arms[0].rotation.set(-1.3, 0, 0.5); papi.arms[1].rotation.set(-1.3, 0, -0.5);
  put(boy, "house", -8.8, 0, 8.3, 0.15, 0.8); boy.arms[0].rotation.set(-1.4, 0, -0.3); boy.arms[1].rotation.set(-1.4, 0, 0.3); boy.neck.rotation.x = -0.3;
  put(sis, "house", -7.2, 0, 8.3, -0.15, 0.78); sis.arms[0].rotation.set(-1.4, 0, -0.3); sis.arms[1].rotation.set(-1.4, 0, 0.3); sis.neck.rotation.x = -0.3;
  put(mom, "house", -11.2, 0, 6.4, 0.9); idle(mom, lt); mom.face({ eyes: "happy", mouth: "smile", tears: 0.3 });
  put(dad, "house", -11.0, 0, 10.6, 0.5); idle(dad, lt); dad.face(W1);
});
// 4 old cap, terrible jokes
S(c("mon") - 0.1, "house", "day", 40, F(papi, { d: 3.3, d1: 2.9, yaw: 0.25, dy: 0.15 }), (lt) => {
  put(papi, "house", -8, 0, 9.6, PI); idle(papi, lt, 1.2); talk(papi, lt, { eyes: "happy", mouth: "laugh" }, "laugh");
  papi.arms[1].rotation.set(-1.7 + Math.sin(lt * 6) * 0.15, 0, -0.2); papi.arms[0].rotation.set(-0.3, 0, 0.1);
  return [{ who: papi, text: "Ha ha ! Elle est bonne, hein ?", at: 0.1, size: 42 }];
});
// 5 but there are rules
S(c("mais") - 0.1, "house", "day", 40, F(mom, { d: 3.4, d1: 3.0, yaw: 0.2, dy: 0.2 }), (lt) => {
  put(mom, "house", -11.2, 0, 6.4, 0.9); idle(mom, lt, 0.5); talk(mom, lt, { eyes: "open", mouth: "flat", brows: "sad" }, "talk"); mom.arms[1].rotation.set(-1.5, 0, -0.1);
  return [{ who: mom, text: "N'oubliez pas les règles.", at: 0.1, size: 42 }];
});
// 6 we hide the mirrors
S(c("on", 1) - 0.1, "bath", "day", 46, C("bath", [0.8, 7.6, -0.4], [-1.5, 5.8, -9.9], [0.6, 7.4, -1.0], [-1.5, 5.8, -9.9]), (lt) => {
  const u = eio(seg(lt, 0.1, 0.8)); REF.mirrorCloth.visible = true; REF.mirrorCloth.position.y = lerp(REF.mirrorY + 4.2, REF.mirrorY + 1.6, u);
  put(mom, "bath", -2.0, 0, -5.2, PI); mom.face({ eyes: "open", mouth: "flat" }); mom.arms[0].rotation.set(-2.6, 0, 0.2); mom.arms[1].rotation.set(-2.6, 0, -0.2);
});
// 7 the dead have no reflection
S(c("car") - 0.1, "bath", "day", 42, C("bath", [-0.5, 7.2, 3.0], [-1.5, 5.6, -9.9], [-0.6, 7.0, 1.8], [-1.5, 5.6, -9.9]), (lt) => {
  put(papi, "bath", -2.1, 0, -5.4, PI); idle(papi, lt); papi.face({ eyes: "open", mouth: "smile" });
});
// 8 TV on a white screen, never black
S(c("on", 2) - 0.1, "house", "day", 44, C("house", [1.5, 6.6, 9.5], [12.5, 4.0, 4.5], [2.5, 6.4, 9.0], [12.5, 4.0, 4.5]), (lt) => {
  TV.mode = "white";
  put(boy, "house", 9.0, 0, 7.2, PI / 2 + 0.3, 0.8); idle(boy, lt); boy.face({ eyes: "open", mouth: "flat" }); boy.extras.remote.visible = true; boy.arms[1].rotation.set(-1.4, 0, 0);
});
// 9 and above all, no crying
S(c("surtout") - 0.1, "house", "day", 38, F(mom, { d: 3.0, d1: 2.7, yaw: 0.15 }), (lt) => {
  put(mom, "house", -11.2, 0, 6.4, 0.9); idle(mom, lt, 0.4); mom.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.15 });
  mom.arms[1].rotation.set(lerp(0, -2.45, eio(seg(lt, 0.2, 0.5))), 0, 0.35);
});
// 10 if the dead understand, their day ends
S(c("si", 1) - 0.1, "house", "night", 46, C("house", [-4.4, 5.6, 3.0], [-12.4, 3.8, 6.2], [-5.2, 5.4, 3.6], [-12.4, 3.8, 6.2]), (lt) => {
  put(papi, "house", -12.6, 0, 6.2, PI / 2); papi.face({ eyes: "happy", mouth: "smile" }); papi.arms[1].rotation.set(-2.6, 0, -0.3 + Math.sin(lt * 7) * 0.25);
  put(boy, "house", -9.2, 0, 7.3, -PI / 2 - 0.2, 0.8); boy.face({ eyes: "sad", mouth: "frown" });
  put(sis, "house", -9.4, 0, 5.2, -PI / 2 + 0.2, 0.78); sis.face({ eyes: "sad", mouth: "smile" }); sis.arms[0].rotation.set(-2.5, 0, 0.3);
});
// 11 last winter, on the frozen lake
S(c("l'hiver") - 0.1, "lake", "day", 46, C("lake", [-7, 5.2, 9], [3, 1.8, -7], [-5.5, 4.8, 7], [3, 1.8, -7.5]), (lt) => {
  put(sis, "lake", 4.2 - lt * 0.8, 0.05, -6.0, -PI / 2, 0.78); sis.extras.hat.visible = true; sis.face({ eyes: "happy", mouth: "laugh" }); sis.arms[0].rotation.set(0, 0, -1.2); sis.arms[1].rotation.set(0, 0, 1.2);
  put(boy, "lake", 1.0 - lt * 0.6, 0.05, -4.6, -PI / 2 + 0.3, 0.8); boy.extras.hat.visible = true; walk(boy, lt, 0.7); boy.face({ eyes: "happy", mouth: "grin" });
});
// 12 the ice broke
S(c("glace", 1) - 0.15, "lake", "day", 44, C("lake", [8.2, 5.4, -2.4], [5, 1.4, -8.8], [7.6, 5.0, -3.2], [5, 1.2, -8.8]), (lt) => {
  REF.hole.visible = true;
  put(sis, "lake", 5, -2.5 + 0.25 * Math.sin(lt * 6), -9, 0.4, 0.78); sis.extras.hat.visible = true; sis.face({ eyes: "wide", mouth: "o", brows: "up", tears: 0.4 });
  sis.arms[0].rotation.set(-2.8, 0, -0.4 + Math.sin(lt * 9) * 0.2); sis.arms[1].rotation.set(-2.8, 0, 0.4 - Math.sin(lt * 9) * 0.2);
});
// 13 I tried to save her
S(c("j'ai", 1) - 0.15, "lake", "day", 44, C("lake", [13.5, 6.0, -3.0], [5, 1.2, -8.4], [12.6, 5.6, -3.6], [5, 1.2, -8.6]), (lt) => {
  REF.hole.visible = true;
  put(sis, "lake", 5, -2.3, -9.2, 0.2, 0.78); sis.extras.hat.visible = true; sis.face({ eyes: "wide", mouth: "o", brows: "up", tears: 0.5 }); sis.arms[0].rotation.set(-2.9, 0, -0.2); sis.arms[1].rotation.set(-2.9, 0, 0.2);
  put(boy, "lake", 5.2, -0.3, -6.3, PI, 0.8); boy.extras.hat.visible = true; boy.hips.rotation.x = 0.75; boy.face({ eyes: "wide", mouth: "open", brows: "up" });
  boy.arms[0].rotation.set(-1.9 + Math.sin(lt * 8) * 0.1, 0, 0.15); boy.arms[1].rotation.set(-1.9 - Math.sin(lt * 8) * 0.1, 0, -0.15);
});
// 14 I swear I tried
S(c("vous") - 0.2, "house", "morning", 40, F(boy, { d: 3.0, d1: 2.7, yaw: 0.35, dy: 0.15 }), (lt) => {
  put(boy, "house", -6, 0, 10.4, PI, 0.8); idle(boy, lt, 0.5); boy.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.45 }); boy.neck.rotation.x = 0.15;
});
// 15 today, she comes back — the school bus arrives
S(c("aujourd'hui") - 0.1, "street", "day", 50, C("street", [2.0, 10.0, -6.8], [13.5, 2.4, 4.0], [2.8, 9.6, -6.4], [13.0, 2.4, 4.0]), (lt) => {
  REF.bus.position.x = lerp(-40, 5.1, eout(seg(lt, 0, 1.3)));
  put(mom, "street", 11.6, 0.3, 1.4, 0.3); idle(mom, lt); mom.face({ eyes: "wide", mouth: "smile", tears: 0.3 }); mom.arms[0].rotation.set(-0.6, 0, 0.3); mom.arms[1].rotation.set(-0.6, 0, -0.3);
  put(dad, "street", 16.8, 0.3, 0.9, -0.2); idle(dad, lt); dad.face(W1);
  put(boy, "street", 14.6, 0.3, 1.6, 0.0, 0.8); boy.extras.hat.visible = true; idle(boy, lt); boy.face({ eyes: "open", mouth: "smile" });
});
// 16 she steps off the bus, schoolbag on her back
S(c("descend") - 0.15, "street", "day", 42, C("street", [24.0, 6.4, -4.0], [13.5, 2.6, 3.2], [23.4, 6.2, -3.6], [13.5, 2.4, 2.8]), (lt) => {
  const u = seg(lt, 0, 1.2); put(sis, "street", 13.5, lerp(0.9, 0.3, seg(lt, 0.2, 0.35)), lerp(3.9, 2.2, u), PI, 0.78); walk(sis, lt, 0.8);
  sis.extras.bag.visible = true; sis.extras.hat.visible = true; sis.face({ eyes: "happy", mouth: "grin" });
  return [{ who: sis, text: "Je suis rentrée !", at: 0.3, size: 44 }];
});
// 17 mom hugs her so tight
S(c("maman", 1) - 0.1, "street", "day", 42, C("street", [8.4, 5.6, -6.6], [9.5, 3.0, 2.0], [8.6, 5.4, -5.8], [9.5, 3.0, 2.0]), (lt) => {
  hugPair(mom, sis, "street", 9.5, 0.3, 2.6, PI, eio(seg(lt, 0, 0.4))); sis.extras.bag.visible = true; sis.extras.hat.visible = true;
  mom.face({ eyes: "closed", mouth: "smile", brows: "sad", tears: 0.7 }); sis.face({ eyes: "closed", mouth: "smile" });
});
// 18 the mirrors are covered
S(c("miroirs", 2) - 0.2, "bath", "day", 46, C("bath", [-0.6, 7.0, 3.2], [-1.5, 6.0, -9.9], [-0.9, 6.8, 0.8], [-1.5, 6.0, -9.9]), () => {
  REF.mirrorCloth.visible = true; REF.mirrorCloth.position.y = REF.mirrorY;
});
// 19 instead of the white screen, her favourite cartoon
S(c("mais", 2) - 0.1, "house", "day", 46, C("house", [4.6, 6.4, 10.4], [13.6, 4.2, 4], [5.4, 6.2, 9.8], [13.6, 4.2, 4]), (lt) => {
  TV.mode = lt < 0.5 ? "white" : "cartoon";
  put(boy, "house", 11.0, 0, 8.6, PI / 2 + 0.6, 0.8); boy.extras.remote.visible = true; boy.arms[1].rotation.set(-1.5, 0, 0); boy.face({ eyes: "happy", mouth: "smile" });
  sitOn(sis, REF.sofa, PI / 2, 0.78); sis.face({ eyes: lt < 0.5 ? "open" : "sparkle", mouth: lt < 0.5 ? "smile" : "grin" }); sis.arms[0].rotation.x = sis.arms[1].rotation.x = -0.6;
});
// 20 she loved it
S(c("parce") - 0.1, "house", "day", 40, F(sis, { d: 3.6, d1: 3.2, yaw: 0.35, dy: 0.25 }), (lt) => {
  TV.mode = "cartoon";
  sitOn(sis, REF.sofa, PI / 2, 0.78); talk(sis, lt, { eyes: "happy", mouth: "laugh" }, "laugh"); sis.arms[0].rotation.set(-2.4, 0, -0.3); sis.arms[1].rotation.set(-2.4, 0, 0.3);
  return [{ who: sis, text: "Trop bien !!", at: 0.15, size: 46 }];
});
// 21 pancakes with lots of syrup
S(c("maman", 2) - 0.1, "house", "day", 36, C("house", [2.6, 5.4, 4.2], [0, 3.5, 1.3], [1.9, 5.0, 3.4], [0, 3.5, 1.3]), () => {});
// 22 for one day, everything is normal again
S(c("pendant") - 0.1, "house", "day", 46, C("house", [-7.6, 8.2, 8.8], [0, 3.4, 0], [-7.0, 7.8, 7.8], [0, 3.4, 0]), (lt) => {
  for (const [ch, chair, ry, s] of [[mom, REF.chairMom, 0, 1], [sis, REF.chairLily, PI, 0.78], [boy, REF.chairW, PI / 2, 0.8], [dad, REF.chairE, -PI / 2, 1]]) { sitOn(ch, chair, ry, s); ch.arms[0].rotation.x = ch.arms[1].rotation.x = -0.95; }
  talk(dad, lt, { eyes: "happy", mouth: "laugh" }, "laugh"); mom.face({ eyes: "happy", mouth: "grin" }); sis.face({ eyes: "happy", mouth: "laugh" }); boy.face({ eyes: "happy", mouth: "grin" });
});
// 23 then night falls
S(c("puis", 1) - 0.1, "street", "night", 46, C("street", [-3.0, 5.6, 12.0], [-8, 5.0, -8], [-3.6, 5.8, 10.0], [-8, 5.4, -8]), () => {});
// 24 time to say goodbye
S(c("l'heure") - 0.15, "house", "night", 44, C("house", [-3.4, 5.8, 2.0], [-10.4, 3.4, 6.2], [-4.2, 5.6, 2.6], [-10.4, 3.4, 6.2]), (lt) => {
  hugPair(mom, sis, "house", -11.4, 0, 6.0, PI / 2, 1); sis.extras.hat.visible = true; mom.face({ eyes: "closed", mouth: "wobble", brows: "sad" }); sis.face({ eyes: "closed", mouth: "smile" });
  put(dad, "house", -11.0, 0, 8.6, PI / 2 + 0.5); dad.face({ eyes: "sad", mouth: "flat", brows: "sad" });
  put(boy, "house", -7.2, 0, 7.8, -PI / 2 - 0.4, 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "sad", mouth: "flat" });
  return [{ who: mom, text: "Au revoir, ma chérie…", at: 0.2, size: 40 }];
});
// 25 we walk in the snow, hand in hand
S(c("marche") - 0.15, "lake", "night", 46, C("lake", [-0.5, 6.0, 27], [-0.5, 2.4, 6], [-0.5, 5.6, 24.5], [-0.5, 2.2, 4]), (lt) => {
  const z = 13.5 - lt * 1.4;
  put(boy, "lake", 0, 0, z, PI, 0.8); walk(boy, lt, 0.7); boy.extras.hat.visible = true; boy.arms[1].rotation.set(-0.2, 0, 0.45);
  put(sis, "lake", -1.0, 0, z, PI, 0.78); walk(sis, lt + 0.3, 0.7); sis.extras.hat.visible = true; sis.arms[0].rotation.set(-0.2, 0, -0.45); printsBehind(z);
});
// 26 her little hand in mine
S(c("petite", 2) - 0.1, "lake", "night", 34, C("lake", [-0.6, 3.8, -0.2], [-0.5, 2.4, 9.6], [-0.6, 3.7, -0.8], [-0.5, 2.4, 8.8]), (lt) => {
  const z = 10.2 - lt * 1.0;
  put(boy, "lake", 0, 0, z, PI, 0.8); walk(boy, lt, 0.6); boy.extras.hat.visible = true; boy.arms[1].rotation.set(-0.2, 0, 0.45);
  put(sis, "lake", -1.0, 0, z, PI, 0.78); walk(sis, lt + 0.3, 0.6); sis.extras.hat.visible = true; sis.arms[0].rotation.set(-0.2, 0, -0.45); printsBehind(z);
});
// 27 then she lets go of my hand
S(c("puis", 2) - 0.1, "lake", "night", 44, C("lake", [3.6, 4.2, -3.2], [-0.5, 2.4, 4.6], [3.2, 4.0, -2.4], [-0.5, 2.4, 4.0]), (lt) => {
  const zb = 5.0 - lt * 1.3, zs = Math.max(3.5, 5.0 - lt * 1.3);
  put(boy, "lake", 0, 0, zb, PI, 0.8); walk(boy, lt, 0.7); boy.extras.hat.visible = true; boy.face({ eyes: "open", mouth: "smile" });
  put(sis, "lake", -1.0, 0, zs, PI, 0.78); if (zs > 3.5) walk(sis, lt, 0.7); sis.extras.hat.visible = true; sis.face({ eyes: "sad", mouth: "frown", brows: "sad" }); printsBehind(zs);
  if (zs > 3.5) { boy.arms[1].rotation.set(-0.2, 0, 0.45); sis.arms[0].rotation.set(-0.2, 0, -0.45); }
});
// 28 I keep walking towards the lake
S(c("continue") - 0.1, "lake", "night", 42, F(boy, { d: 3.8, d1: 3.4, yaw: 0.2, dy: 0.3 }), (lt) => {
  put(boy, "lake", 0, 0.03, 2.0 - lt * 1.3, PI, 0.8); walk(boy, lt, 0.7); boy.extras.hat.visible = true; boy.face({ eyes: "open", mouth: "flat" }); printsBehind(3.5);
});
// 29 suddenly I hear crying
S(c("soudain") - 0.1, "lake", "night", 40, F(boy, { d: 3.2, d1: 2.9, yaw: -0.25, dy: 0.2 }), (lt) => {
  put(boy, "lake", 0, 0.05, BOYZ, PI, 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "wide", mouth: "o", brows: "up" }); boy.neck.rotation.y = 0.3 * seg(lt, 0.3, 0.4);
});
// 30 we had promised not to cry
S(c("avait") - 0.15, "lake", "night", 38, F(boy, { d: 2.9, d1: 2.6, yaw: 0.45, dy: 0.15 }), (lt) => {
  put(boy, "lake", 0, 0.05, BOYZ, PI, 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "sad", mouth: "frown", brows: "sad" }); boy.neck.rotation.y = 0.5;
});
// 31 I turn around
S(c("retourne") - 0.15, "lake", "night", 44, C("lake", [3.4, 4.2, -14], [0, 2.6, BOYZ], [2.8, 4.0, -13], [0, 2.6, BOYZ]), (lt) => {
  put(boy, "lake", 0, 0.05, BOYZ, lerp(PI, 0, eio(seg(lt, 0, 0.7))), 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "open", mouth: "flat", brows: "sad" }); shoreFamily(lt);
});
// 32 I'm already on the ice
S(c("suis", 1) - 0.1, "lake", "night", 46, C("lake", [0.5, 17, -24], [0, 0, -2], [0.5, 15.5, -21.5], [0, 0, -2]), (lt) => {
  put(boy, "lake", 0, 0.05, BOYZ, 0, 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "open", mouth: "flat" }); shoreFamily(lt); printsBehind(3.5);
});
// 33 on the shore, dad, mom and my sister hold each other
S(c("rive") - 0.25, "lake", "night", 40, OTS(boy, sis, { back: 2.2, back1: 1.8, side: 1.6, up: 1.5, ly: -0.4 }), (lt) => {
  put(boy, "lake", 0, 0.05, BOYZ, 0, 0.8); boy.extras.hat.visible = true; shoreFamily(lt); printsBehind(3.5);
});
// 34 the school bus... the dead don't take the bus
S(c("bus", 2) - 0.3, "street", "day", 40, F(sis, { d: 3.4, d1: 3.0, yaw: 0.5, dy: 0.25 }), (lt) => {
  put(sis, "street", 13.5, 0.9, 3.8, PI, 0.78); sis.extras.bag.visible = true; sis.extras.hat.visible = true; sis.face({ eyes: "happy", mouth: "grin" });
  sis.arms[0].rotation.set(-2.4, 0, -0.2);
});
// 35 the mirrors: she helped dad hide them — she HAS a reflection, I don't
S(c("miroirs", 3) - 0.15, "bath", "day", 62, C("bath", [-1.4, 8.0, -0.4], [-1.5, 6.2, -9.9], [-1.4, 7.9, -1.0], [-1.5, 6.2, -9.9]), (lt) => {
  REF.mirrorCloth.visible = true; REF.mirrorCloth.position.y = lerp(REF.mirrorY + 5.2, REF.mirrorY + 4.4, eio(seg(lt, 0, 1.6)));
  put(dad, "bath", -4.6, 0, -5.2, PI); dad.face({ eyes: "open", mouth: "smile" }); dad.arms[0].rotation.set(-2.7, 0, 0.1); dad.arms[1].rotation.set(-2.7, 0, -0.5);
  put(sis, "bath", -2.9, 2.2, -6.5, PI, 0.78); sis.face({ eyes: "happy", mouth: "grin" }); sis.arms[0].rotation.set(-2.7, 0, 0.2); sis.arms[1].rotation.set(-2.7, 0, -0.2);
  put(boy, "bath", -0.1, 2.2, -6.5, PI, 0.8); boy.face({ eyes: "open", mouth: "smile" }); boy.arms[0].rotation.set(-0.3, 0, 0.1);
});
// 36 in the snow, only her footprints
S(c("neige", 2) - 0.45, "lake", "night", 44, C("lake", [7.0, 11.0, 13.0], [-1.0, 0.5, 5.0], [6.4, 10.4, 12.0], [-1.0, 0.5, 4.6]), (lt) => {
  shoreFamily(lt); printsBehind(3.5);
});
// 37 not mine
S(c("miennes") - 0.3, "lake", "night", 42, C("lake", [3.2, 4.6, -17.5], [-0.5, 1.5, 3.5], [2.8, 4.4, -16.5], [-0.5, 1.5, 3.5]), (lt) => {
  put(boy, "lake", 0, 0.05, BOYZ, 0, 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "sad", mouth: "flat", brows: "sad" }); shoreFamily(lt); printsBehind(3.5);
});
// 38 that day, I had saved her
S(c("jourla") - 0.15, "lake", "day", 44, C("lake", [-3.2, 4.0, 3.4], [3, 1.0, -6.5], [-2.6, 3.8, 2.4], [3.4, 1.0, -7]), (lt) => {
  REF.hole.visible = true; REF.hatFloat.visible = REF.pomFloat.visible = true;
  put(sis, "lake", 1.2, -1.1, -3.2, PI + 0.7, 0.78); sis.legs[0].rotation.x = sis.legs[1].rotation.x = -PI / 2; sis.extras.hat.visible = true;
  sis.face({ eyes: "wide", mouth: "o", brows: "sad", tears: 0.7 }); sis.arms[0].rotation.set(-0.4, 0, -0.5); sis.arms[1].rotation.set(-1.2 + Math.sin(lt * 5) * 0.2, 0, 0.3);
});
// 39 I'm the one who never came back up
S(c("moi", 2) - 0.25, "lake", "day", 40, C("lake", [7.4, 3.4, -4.6], [5, 0, -9], [6.4, 2.6, -6.0], [5, 0, -9]), () => {
  REF.hole.visible = true; REF.hatFloat.visible = REF.pomFloat.visible = true;
});
// 40 my day comes to an end — light from above
S(c("journee", 5) - 0.15, "lake", "night", 42, F(boy, { d: 3.8, d1: 3.2, yaw: 0.3, dy: 0.5 }), (lt) => {
  const u = seg(lt, 0, 0.6); REF.beam.visible = true; REF.beam.position.set(0, 20, BOYZ); REF.beam.material.opacity = 0.22 * u; REF.beamLight.position.set(0, 9, BOYZ + 2); REF.beamLight.intensity = 45 * u;
  put(boy, "lake", 0, 0.05, BOYZ, 0, 0.8); boy.extras.hat.visible = true; boy.neck.rotation.x = -0.35 * u;
  boy.face(lt < 0.5 ? { eyes: "open", mouth: "o", brows: "up" } : { eyes: "closed", mouth: "smile" });
});
// 41 she's alive
S(c("vivante") - 0.25, "lake", "night", 40, F(sis, { d: 4.2, d1: 3.8, yaw: -0.2, dy: 0.3 }), (lt) => {
  REF.beam.visible = true; REF.beam.position.set(0, 20, BOYZ); REF.beamLight.position.set(0, 9, BOYZ + 2); REF.beamLight.intensity = 45;
  shoreFamily(lt); sis.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.8 });
});
// 42 everything is fine — slow pull back
S(c("tout", 2) - 0.1, "lake", "night", 46, C("lake", [-1.0, 7.0, 13.5], [0, 2.4, -4.0], [-1.0, 9.5, 19.5], [0, 2.4, -4.0]), (lt, d) => {
  REF.beam.visible = true; REF.beam.position.set(0, 20, BOYZ); REF.beamLight.position.set(0, 9, BOYZ + 2); REF.beamLight.intensity = 45 + 45 * (lt / d);
  put(boy, "lake", 0, 0.05, BOYZ, 0, 0.8); boy.extras.hat.visible = true; boy.face({ eyes: "closed", mouth: "smile" }); boy.neck.rotation.x = -0.3;
  shoreFamily(lt, 0.6); printsBehind(3.5); FX.flash = 0.35 * eio(seg(lt / d, 0.5, 0.5));
});
SH.sort((a, b) => a.t - b.t);
// ---------------- captions + bubbles ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = [];};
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
  REF.mirrorCloth.visible = false; REF.hole.visible = false; REF.hatFloat.visible = REF.pomFloat.visible = false; REF.beam.visible = false; REF.beam.material.opacity = 0.3; REF.beamLight.intensity = 0;
  for (const p of REF.prints.children) p.visible = true; TV.mode = "white"; REF.lid.rotation.z = 0; REF.coffinGlow.intensity = 0; REF.bus.position.x = 5.1; REF.bus.visible = sh.light !== "night"; FX.flash = 0;
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) { ch.root.updateMatrixWorld(true); }
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children
[0])];
  for (const ch of vis) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch).flatMap(bodyBox)]);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  if (sh.set === "house") drawTV(t);
  if (sh.set === "lake" && sh.light === "night") {
    REF.snowPts.visible = true; const a = REF.snowPts.geometry.attributes.position;
    REF.flakes.forEach((f, k) => { const y = ((f[1] - t * 1.6 * f[3]) % 30 + 30) % 30; a.setXYZ(k, f[0] + Math.sin(t * 0.8 + k) * 0.4, y, f[2]); }); a.needsUpdate = true;
  }
  if (sh.set === "bath") renderMirror();
  composer.render();
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  caption(t);
  document.getElementById("flash").style.opacity = FX.flash;
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await buildSets();
  const H = SETS.house;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false }));
  scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; H.add(scr);
  mirrorMesh = new THREE.Mesh(new THREE.PlaneGeometry(REF.mirrorW, REF.mirrorH), mirrorMat); mirrorMesh.position.set(-1.5, REF.mirrorY, REF.mirrorZ); SETS.bath.add(mirrorMesh);
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
