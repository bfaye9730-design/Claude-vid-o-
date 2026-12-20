// EPISODE "HUG BANK" (EN) — built from the kit example (LIE COLOR): same engine, new characters, sets and shots.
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
import { loadModels, model, seatOf, topAt, room, picture, cvTex, planks, tiles, paint, setMode, resolveLimbs } from "./world.js";
const { W, cue, DUR } = window.EP;
// ===== EPISODE SETTINGS (edit per episode) =====
// words that keep a capital letter in the captions (names, "I", "I'm" in English). lowercase, no punctuation.
const KEEP_CASE = new Set(["max", "max's", "grandma", "grandma's", "i", "i'm", "valentine's"]);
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
const SETS = {}, REF = {};
// ---------------- characters ----------------
const SKIN = "#f2c8a0";
const max = makeChar({ skin: SKIN, hair: "spiky", hairColor: "#6b3e1f", shirtColor: "#3b7be0", sleeves: "short", pants: "#34495e", shoes: "#e74c3c", seed: 4,
  shirt: (g, w, h) => { g.fillStyle = "#ffd43b"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 58; g.lineTo(w / 2 + Math.cos(a) * r, 118 + Math.sin(a) * r); } g.fill(); g.fillStyle = "rgba(255,255,255,0.9)"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText("MAX", w / 2, 222); } });
const granShirt = (g, w, h) => { g.fillStyle = "#f3e7ff"; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, 60); g.lineTo(w / 2 + 50, 0); g.fill(); g.fillStyle = "#8a4fa0"; g.fillRect(w / 2 - 6, 60, 12, h); g.fillStyle = "#ffe08a"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2 + 24, 90 + i * 44, 8, 0, 7); g.fill(); } g.fillStyle = "rgba(255,190,220,0.75)"; for (const [x, y] of [[50, 120], [70, 200], [200, 150], [190, 220], [60, 60], [205, 80]]) { for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.256) * 9, y + Math.sin(k * 1.256) * 9, 7, 0, 7); g.fill(); } } };
const granOpts = { skin: "#f0c6a4", hair: "bun", lashes: true, glasses: true, shirtColor: "#b56fc4", sleeves: "long", pants: "#5a4a6a", shoes: "#7a4a3a", shirt: granShirt, seed: 21 };
const gran = makeChar({ ...granOpts, hairColor: "#aeaeb8" });
const granOld = makeChar({ ...granOpts, hairColor: "#f4f4f6" });
const lady = makeChar({ skin: "#e8b98e", hair: "long", hairColor: "#2a1a12", lashes: true, shirtColor: "#ff6f91", pants: "#3a3a5a", shoes: "#ffffff", seed: 13,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; const x = w / 2, y = h / 2; g.beginPath(); g.moveTo(x, y + 40); g.bezierCurveTo(x - 70, y - 10, x - 40, y - 60, x, y - 25); g.bezierCurveTo(x + 40, y - 60, x + 70, y - 10, x, y + 40); g.fill(); } });
const guy = makeChar({ skin: SKIN, hair: "short", hairColor: "#3b2414", shirtColor: "#2ecc71", pants: "#2c3e50", shoes: "#333", seed: 9,
  shirt: (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 5; i++) g.fillRect(0, 30 + i * 46, w, 16); } });
const boss = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#8a8a92", shirtColor: "#1e2433", pants: "#1e2433", shoes: "#111", seed: 2,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 120); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#2b5cd1"; g.beginPath(); g.moveTo(w / 2 - 13, 18); g.lineTo(w / 2 + 13, 18); g.lineTo(w / 2 + 19, 150); g.lineTo(w / 2, 172); g.lineTo(w / 2 - 19, 150); g.fill(); g.fillStyle = "#fff"; g.fillRect(150, 66, 70, 26); g.fillStyle = "#111"; g.font = "bold 18px sans-serif"; g.fillText("BOSS", 160, 86); } });
const intern = makeChar({ skin: "#d9a57c", hair: "curly", hairColor: "#c8502a", lashes: true, shirtColor: "#f3c623", pants: "#3a5a9a", shoes: "#333", seed: 8,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(150, 66, 70, 26); g.fillStyle = "#c33"; g.font = "bold 18px sans-serif"; g.fillText("NEW", 162, 86); } });
const kid1 = makeChar({ skin: "#e8b98e", hair: "spiky", hairColor: "#1d1d22", shirtColor: "#e74c3c", pants: "#333a48", shoes: "#ffffff", seed: 5,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.fillText("COOL", w / 2, 116); } });
const kid2 = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#f2bd4b", bow: "#ff4f9a", lashes: true, shirtColor: "#ff8fbf", pants: "#6fa8e8", shoes: "#fff", seed: 3,
  shirt: (g, w, h) => { g.lineWidth = 8; g.strokeStyle = "#222"; g.fillStyle = "#222"; g.beginPath(); g.arc(w / 2, 130, 52, 0, 7); g.stroke(); g.beginPath(); g.arc(w / 2 - 18, 118, 7, 0, 7); g.arc(w / 2 + 18, 118, 7, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, 136, 26, 0.2, Math.PI - 0.2); g.stroke(); } });
const kid3 = makeChar({ skin: "#8a5a3c", hair: "short", hairColor: "#111", shirtColor: "#46b45a", pants: "#2c2c35", shoes: "#fff", seed: 6,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = "bold 70px sans-serif"; g.textAlign = "center"; g.fillText("23", w / 2, 160); } });
const politician = makeChar({ skin: "#efc39b", hair: "slick", hairColor: "#b9b9c0", shirtColor: "#1e2433", pants: "#1e2433", seed: 2,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 120); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#d11"; g.fillRect(w / 2 - 12, 18, 24, 140); } });
const CH = [max, gran, granOld, lady, guy, boss, intern, kid1, kid2, kid3];
for (const ch of CH) scene.add(ch.root);
const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
// glowing heart on Max's chest (the rule made visible: the days keep his heart beating)
const heartTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(255,120,150,0.9)"); gr.addColorStop(1, "rgba(255,60,100,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ff3d6e"; const x = 128, y = 132; g.beginPath(); g.moveTo(x, y + 60); g.bezierCurveTo(x - 105, y - 15, x - 60, y - 90, x, y - 38); g.bezierCurveTo(x + 60, y - 90, x + 105, y - 15, x, y + 60); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
REF.heart = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: heartTex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
REF.heart.position.set(0.4, 0.3, 0.53); max.torso.add(REF.heart); REF.heart.visible = false;

// ---------------- sets ----------------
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
async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "rugRounded", "lampRoundFloor", "pottedPlant", "plantSmall1", "plantSmall2", "bookcaseOpen", "bookcaseClosedWide", "coatRackStanding", "books",    "desk", "chairDesk", "chairModernCushion", "trashcan", "toilet", "bathtub", "bedSingle", "sideTableDrawers", "lampSquareTable", "bear", "rugDoormat", "laptop", "kitchenBlender"]);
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
      const [wc, rc] = houseCols[i % 5], hx = -52 + i * 15; if (hx === -22) continue;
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
      const lp = new THREE.Group(); lp.position.set(tx + 7, 0, 3.6); S.add(lp); if (tx + 7 === -24) lp.visible = false;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
      const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
    }
    const car = new THREE.Group(); car.position.set(14, 0, 8); S.add(car);
    const cb = rbm(8, 1.8, 3.6, sm("#e8473a", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
    const ct = rbm(4.6, 1.5, 3.3, sm("#e8473a", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
    const cw = rbm(4.3, 1.1, 3.36, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.4); cw.position.set(-0.4, 3.0, 0); car.add(cw);
    for (const [x, z] of [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), sm("#1d1d1f")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.75, z); wh.castShadow = true; car.add(wh); }
    // school gate (x = -24)
    {
      const G = new THREE.Group(); G.position.set(-24, 0, -0.6); S.add(G);
      const brick = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#b5523b"; g.fillRect(0, 0, w, h); g.fillStyle = "#d9cbb8"; for (let y = 0; y < 8; y++) { g.fillRect(0, y * 16, w, 2); for (let x = 0; x < 4; x++) g.fillRect(x * 32 + (y % 2) * 16, y * 16, 2, 16); } }, [1, 3]);
      for (const s of [-1, 1]) { const p = rbm(1.4, 8.4, 1.4, new THREE.MeshStandardMaterial({ map: brick, roughness: 0.8 }), 0.06); p.position.set(s * 4.2, 4.2, 0); G.add(p); const cap = rbm(1.8, 0.4, 1.8, sm("#e8e2d6"), 0.06); cap.position.set(s * 4.2, 8.6, 0); G.add(cap); }
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.6), sm("#fff", { map: cvTex(512, 110, (g, w, h) => { g.fillStyle = "#1f5fa8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd43b"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#fff"; g.font = "bold 62px sans-serif"; g.textAlign = "center"; g.fillText("SUNNY SCHOOL", w / 2, 78); }) }));
      sign.position.set(0, 7.9, 0.05); G.add(sign);
      const bar = rbm(8.6, 0.3, 0.3, sm("#2f3438", { metalness: 0.5 }), 0.05); bar.position.set(0, 7.0, 0); G.add(bar);
      for (let i = -9; i <= 9; i++) { if (Math.abs(i) < 5) continue; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 8), sm("#2f3438", { metalness: 0.5 })); r.position.set(i * 0.8 + (i > 0 ? 3 : -3), 1.8, 0); G.add(r); }
      for (const s of [-1, 1]) { const rail = rbm(5.6, 0.18, 0.18, sm("#2f3438", { metalness: 0.5 }), 0.04); rail.position.set(s * 7.9, 3.4, 0); G.add(rail); }
      const bld = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 8), new THREE.MeshStandardMaterial({ map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#f1d7a8"; g.fillRect(0, 0, w, h); g.fillStyle = "#8fc9ef"; for (let x = 0; x < 6; x++) for (let y = 0; y < 2; y++) { g.fillRect(14 + x * 40, 16 + y * 56, 26, 34); } }), roughness: 0.8 }));
      bld.position.set(0, 5.5, -9); bld.castShadow = bld.receiveShadow = true; G.add(bld);
    }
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
    const billT = cvTex(128, 160, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#bbb"; for (let i = 0; i < 8; i++) g.fillRect(14, 36 + i * 14, 100, 5); g.fillStyle = "#d32f2f"; g.font = "bold 18px sans-serif"; g.fillText("BILL", 44, 24); });
    REF.billHouse = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 1.3), sm("#fff", { map: billT })); b.position.y = i * 0.025; b.rotation.y = i * 0.3; REF.billHouse.add(b); } REF.billHouse.position.set(-2.6, REF.tableTop + 0.02, -1.3); S.add(REF.billHouse);
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 150, 34, ["night"]);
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
    room(S, { cx: 0, cz: 0, w: 28, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.6, trim: "#ffffff",      openings: [{ wall: "W", at: -6, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "W", at: 1.5, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" }, { wall: "W", at: 9, w: 5, h: 4.6, y0: 4, kind: "window", outside: "school" },
        { wall: "E", at: 8, w: 3.8, h: 8, y0: 0, kind: "door", color: "#c8a46e" }] });
    const bt = cvTex(1400, 500, (g, w, h) => { g.fillStyle = "#2f5040"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(i * 47, 0, 20, h); g.fillStyle = "rgba(255,255,255,0.92)"; g.font = "bold 78px 'Comic Sans MS', cursive"; g.fillText("Homework due TODAY!", 110, 140); g.font = "60px 'Comic Sans MS', cursive"; g.fillText("2 + 2 = 4      7 x 3 = 21", 140, 280); g.fillText("Show & Tell: Friday", 140, 400); g.fillStyle = "#ffe066"; g.beginPath(); g.arc(1220, 360, 50, 0, 7); g.fill(); });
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
    ceilingLight(S, -7, -4, 12); ceilingLight(S, 7, -4, 12); ceilingLight(S, -7, 6, 12); ceilingLight(S, 7, 6, 12);    for (const [x, col, t] of [[-11, "#ff8a80", "READ!"], [11, "#82b1ff", "MATH"]]) picture(S, x, 7.4, -11.95, 0, 3, 2.2, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 54px sans-serif"; g.textAlign = "center"; g.fillText(t, w / 2, h / 2 + 18); }, "#ffffff");
    picture(S, 0, 10.2, -11.95, 0, 1.4, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, 40); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 + 20); g.stroke(); }, "#333");
  }
  // ================= BATHROOM + HALLWAY =================
  {
    const S = addSet("bath", 400);
    const bFloor = new THREE.MeshStandardMaterial({ map: tiles("#f4f6f8", "#dde7ee", 8, "#c4ced6", [4, 3]), roughness: 0.3 });
    const bLow = new THREE.MeshStandardMaterial({ map: tiles("#ffffff", "#eef5f8", 6, "#cdd8de", [1, 1]), roughness: 0.25 });
    const bWall = new THREE.MeshStandardMaterial({ map: paint("#bfe5dd", [1, 1]), roughness: 0.8 });
    room(S, { cx: 0, cz: -5, w: 14, d: 10, h: 12, floor: bFloor, wall: bWall, low: bLow, lowH: 5, trim: "#ffffff",      openings: [{ wall: "S", at: 0, w: 3.6, h: 8, y0: 0, kind: "door", open: -1.35 }] });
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
    {
      const tub = new THREE.Group(); tub.position.set(1.9, vh, vz + 0.3); VG.add(tub); REF.tub = tub;
      const prof = []; for (const [r, y] of [[0, 0], [0.58, 0], [0.62, 0.04], [0.62, 0.62], [0.58, 0.66], [0.54, 0.66], [0.54, 0.08], [0, 0.08]]) prof.push(new THREE.Vector2(r, y));
      const label = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#f1dccd"; g.fillRect(0, 0, w, h); g.fillStyle = "#c9a27e"; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 12, w, 12); g.fillStyle = "#6b4630"; g.textAlign = "center"; for (const cx of [128, 384]) { g.font = "bold 40px Georgia, serif"; g.fillText("COVER+", cx, 66); g.font = "bold 22px sans-serif"; g.fillText("FULL COVERAGE", cx, 100); } });
      const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), sm("#f1dccd", { map: label, roughness: 0.35 })); body.castShadow = true; tub.add(body);
      const inside = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.56, 48, 1, true), sm("#e9cdb6", { side: THREE.BackSide, roughness: 0.6 })); inside.position.y = 0.36; tub.add(inside);
      const rest = new THREE.Mesh(new THREE.CircleGeometry(0.53, 48), sm("#e2b48f", { roughness: 0.9 })); rest.rotation.x = -Math.PI / 2; rest.position.y = 0.1; tub.add(rest);
      for (let i = 0; i < 5; i++) { const swl = new THREE.Mesh(new THREE.TorusGeometry(0.2 + i * 0.05, 0.02, 6, 20, 1.6), sm("#d7a27c", { roughness: 0.9 })); swl.rotation.x = -Math.PI / 2; swl.rotation.z = i * 1.3; swl.position.y = 0.12; tub.add(swl); }
      const lid = new THREE.Group(); lid.position.set(1.15, 0, 0.35); tub.add(lid);
      const lidb = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.22, 48), sm("#2b2b2e", { roughness: 0.25 })); lidb.position.y = 0.11; lidb.castShadow = true; lid.add(lidb);
      const lidr = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 48), sm("#d4b25a", { metalness: 0.9, roughness: 0.2 })); lidr.rotation.x = Math.PI / 2; lidr.position.y = 0.2; lid.add(lidr);
      const brush = new THREE.Group(); brush.position.set(-0.4, 0.1, 0.9); brush.rotation.y = 0.6; tub.add(brush);
      const bh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 12), sm("#1d1d1f", { roughness: 0.3 })); bh.rotation.z = Math.PI / 2; brush.add(bh);
      const bfz = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 12), sm("#e8c6a8", { roughness: 0.95 })); bfz.rotation.z = Math.PI / 2; bfz.position.x = 0.9; brush.add(bfz);
      const bfr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12), sm("#d4b25a", { metalness: 0.9, roughness: 0.2 })); bfr.rotation.z = Math.PI / 2; bfr.position.x = 0.62; brush.add(bfr);
    }
    {
      const billTex = cvTex(256, 320, (g, w, h) => { g.fillStyle = "#fdfdf8"; g.fillRect(0, 0, w, h); g.fillStyle = "#9a9a9a"; for (let i = 0; i < 10; i++) g.fillRect(24, 120 + i * 18, 200 - (i % 3) * 30, 7); g.fillStyle = "#333"; g.font = "bold 20px sans-serif"; g.fillText("AMOUNT DUE: $1,240", 24, 300); g.save(); g.translate(w / 2, 70); g.rotate(-0.12); g.strokeStyle = "#d50000"; g.lineWidth = 7; g.strokeRect(-110, -36, 220, 72); g.fillStyle = "#d50000"; g.font = "bold 33px sans-serif"; g.textAlign = "center"; g.fillText("FINAL NOTICE", 0, 12); g.restore(); });
      const pile = new THREE.Group(); pile.position.set(-1.9, vh, vz + 0.4); VG.add(pile); REF.pile = pile;
      for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.025, 1.6), sm("#fff", { map: billTex, roughness: 0.9 })); b.position.y = 0.02 + i * 0.03; b.rotation.y = ((i * 0.37) % 0.7) - 0.35; b.castShadow = b.receiveShadow = true; pile.add(b); }
      const env = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 0.9), sm("#f1e3c4")); env.position.set(0.5, 0.24, 0.6); env.rotation.y = 0.5; pile.add(env);
    }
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
    model(S, "pottedPlant", { h: 5, x: 10.9, z: 9.6 });
    model(S, "rugRectangle", { w: 14, x: 0, z: 6, colors: { carpet: "#a8475a", carpetDarker: "#8a3a4a" } });
    picture(S, -3.6, 6.2, 10.55, Math.PI, 3, 2.2, (g, w, h) => { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2d24b"; g.beginPath(); g.arc(200, 50, 26, 0, 7); g.fill(); g.fillStyle = "#4caf50"; g.beginPath(); g.moveTo(0, h); g.lineTo(80, 80); g.lineTo(170, h); g.fill(); g.fillStyle = "#66bb6a"; g.beginPath(); g.moveTo(100, h); g.lineTo(190, 100); g.lineTo(w, h); g.fill(); });
    picture(S, -11.95, 6.2, 8.6, Math.PI / 2, 2.2, 2.8, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff8fbf"; g.fillRect(70, 110, 40, 100); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(90, 90, 24, 0, 7); g.fill(); g.fillStyle = "#f2bd4b"; g.fillRect(66, 62, 48, 14); });
    picture(S, 3.6, 6.4, 0.62, 0, 2.2, 1.6, (g, w, h) => { g.fillStyle = "#8e63d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText("HOME", w / 2, h / 2 + 14); }, "#ffffff");
    ceilingLight(S, -6, 5.6, 12);
    const nl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.1), sm("#fff", { emissive: "#9fd8ff", emissiveIntensity: 1.5 })); nl.position.set(-10, 1.2, 10.55); S.add(nl);
    lamp(S, -10, 1.6, 9.8, "#9fd8ff", 20, 10, ["night"]);
    // staircase along the north wall of the hallway (goes up toward +x)
    {
      const stepM = new THREE.MeshStandardMaterial({ map: planks("#b98250", "#9c6a3a", [1, 1]), roughness: 0.45 });
      const riserM = sm("#ffffff", { roughness: 0.6 });
      REF.stepTop = (x) => clamp(Math.floor((x - 2.6) / 0.9) + 1, 0, 9) * 0.72;
      for (let i = 0; i < 9; i++) {
        const x0 = 2.6 + i * 0.9, top = (i + 1) * 0.72;
        const st = rbm(0.9, top, 3.4, riserM, 0.03); st.position.set(x0 + 0.45, top / 2, 0.6 + 1.7); S.add(st);
        const tr = rbm(1.0, 0.12, 3.5, stepM, 0.03); tr.position.set(x0 + 0.45, top + 0.02, 0.6 + 1.72); S.add(tr);
      }
      S.userData.solids.push(new THREE.Box3(V(402.6, 0, 0.6), V(410.7, 6.5, 4.0)));
      for (let i = 0; i <= 9; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 10), sm("#7a4b2a")); p.position.set(2.75 + i * 0.9, i * 0.72 + 1.5 + 0.72, 4.15); S.add(p); }
      const rail = rbm(0.24, 0.2, Math.hypot(8.1, 6.48) + 0.6, sm("#7a4b2a"), 0.08); rail.position.set(2.6 + 4.05, 0.72 + 3.0 + 3.24, 4.15); rail.rotation.y = Math.PI / 2; rail.rotation.x = Math.atan2(6.48, 8.1); S.add(rail);
      picture(S, 6.4, 8.8, 0.62, 0, 2.4, 1.8, (g, w, h) => { g.fillStyle = "#ffe8b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#b56fc4"; g.fillRect(60, 80, 46, 90); g.fillStyle = "#3b7be0"; g.fillRect(130, 110, 36, 60); g.fillStyle = "#f0c6a4"; g.beginPath(); g.arc(83, 64, 22, 0, 7); g.arc(148, 96, 17, 0, 7); g.fill(); g.fillStyle = "#c8c8d0"; g.fillRect(64, 40, 38, 10); });
    }
  }
  // ================= BEDROOM =================
  {
    const S = addSet("bed", 500);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#d9b892", "#c9a47a", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#d6e8ff", [1, 1], "stars"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff",      openings: [{ wall: "N", at: 4.5, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: "#7fb2ff" }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#ffffff" }] });
    REF.bed = model(S, "bedSingle", { w: 5.8, sy: 1.7, x: -4, z: -8 + 4.8, ry: 0, colors: { carpet: "#4f86e8", carpetWhite: "#ffffff" } });
    REF.mattress = topAt(REF.bed, 496, -3.2);
    { const bt = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#4f86e8"; g.fillRect(0, 0, w, h); g.fillStyle = "#7fa8f0"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 32, j * 32, 32, 32); g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, 26); });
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
    picture(S, -4, 8.4, -7.95, 0, 3, 1.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#2f6fe0"; g.font = "bold 70px 'Comic Sans MS', cursive"; g.textAlign = "center"; g.fillText("MAX", w / 2, h / 2 + 24); }, "#7fb2ff");
    ceilingLight(S, 0, 0, 12);
  }
  // ================= GRANDMA'S ROOM =================
  {
    const S = addSet("gran", 600);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#a8743f", "#8d5f31", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f2e3c6", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#8a6a4a", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 18, d: 16, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#fff8e6",
      openings: [{ wall: "W", at: -2, w: 4.4, h: 4.4, y0: 4, kind: "window", curtains: "#c97b7b" }, { wall: "S", at: 5, w: 3.8, h: 8, y0: 0, kind: "door", color: "#f4f1ea", open: -1.2 }] });
    const desk = model(S, "desk", { w: 6, x: -2, z: -8 + 1.6, ry: 0, solid: true }); REF.gDeskTop = topAt(desk, 598, -6.4);
    REF.gChair = model(S, "chairDesk", { h: 4.4, x: -2, z: -3.6, ry: Math.PI });
    model(S, "lampSquareTable", { h: 2.6, x: -4.3, y: REF.gDeskTop, z: -7.2 });
    lamp(S, -4.3, REF.gDeskTop + 2.6, -6.6, "#ffc77a", 90, 22, ["night"]);
    REF.gBed = model(S, "bedSingle", { w: 5.8, sy: 1.7, x: 5.4, z: -8 + 4.8, ry: 0, colors: { carpet: "#c97b7b", carpetWhite: "#fff8e6" } });
    model(S, "bookcaseClosedWide", { h: 7.5, x: -8.9 + 1.1, z: 4.2, ry: Math.PI / 2 });
    model(S, "rugRound", { w: 6.5, x: 0.5, z: 1.5, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    model(S, "pottedPlant", { h: 5, x: 8, z: 6.8 });
    model(S, "coatRackStanding", { h: 6.8, x: -7.8, z: 6.8 });
    const T0 = REF.gDeskTop;
    // open notebook with tally marks + doctor's letter
    const tally = cvTex(512, 640, (g, w, h) => { g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9d8ef"; g.lineWidth = 2; for (let y = 40; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = "#2c3e70"; g.lineWidth = 2.6; let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let y = 34; y < h - 10; y += 22) for (let x = 16; x < w - 40; x += 34) { for (let k = 0; k < 4; k++) { const xx = x + k * 6 + r() * 1.5; g.beginPath(); g.moveTo(xx, y - 7); g.lineTo(xx + r() * 2 - 1, y + 9); g.stroke(); } g.beginPath(); g.moveTo(x - 3, y + 6); g.lineTo(x + 24, y - 5); g.stroke(); } });
    const book = new THREE.Group(); book.position.set(-1.2, T0, -6.2); book.rotation.y = 0.12; S.add(book); REF.book = book;
    const cover = rbm(3.2, 0.1, 2.1, sm("#7a3b2e", { roughness: 0.8 }), 0.03); cover.position.y = 0.05; book.add(cover);
    for (const s of [-1, 1]) { const pg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), sm("#fff", { map: tally, roughness: 0.9 })); pg.rotation.x = -Math.PI / 2; pg.rotation.z = s * 0.03; pg.position.set(s * 0.78, 0.13, 0); book.add(pg); }
    const letterT = cvTex(512, 680, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#1f5fa8"; g.fillRect(0, 0, w, 70); g.fillStyle = "#fff"; g.font = "bold 34px sans-serif"; g.fillText("+ CITY KIDS HOSPITAL", 24, 48); g.fillStyle = "#222"; g.font = "bold 30px sans-serif"; g.fillText("Patient: MAX, 6 months", 30, 130);
      g.fillStyle = "#999"; for (let i = 0; i < 3; i++) g.fillRect(30, 160 + i * 26, 440 - i * 60, 9); g.fillStyle = "#d50000"; g.font = "bold 58px sans-serif"; g.fillText("WEAK HEART", 30, 330); g.fillStyle = "#222"; g.font = "bold 38px sans-serif"; g.fillText("Time left: maybe", 30, 410); g.fillStyle = "#d50000"; g.font = "bold 64px sans-serif"; g.fillText("5 YEARS", 30, 490);
      g.fillStyle = "#999"; for (let i = 0; i < 4; i++) g.fillRect(30, 540 + i * 26, 420 - i * 50, 9); g.strokeStyle = "#1f3f88"; g.lineWidth = 4; g.beginPath(); g.moveTo(300, 650); g.bezierCurveTo(340, 610, 380, 680, 460, 630); g.stroke(); });
    REF.letter = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.8), sm("#fff", { map: letterT, roughness: 0.9 })); REF.letter.rotation.x = -Math.PI / 2; REF.letter.rotation.z = 0.05; REF.letter.position.set(-0.78, 0.15, 0.02); book.add(REF.letter);
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 10), sm("#1f3f88")); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.4; pen.position.set(1.0, 0.18, 0.9); book.add(pen);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.6, 20), sm("#f3c623")); mug.position.set(1.6, T0 + 0.3, -7); S.add(mug);
    const glassesOff = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 20), sm("#333")); glassesOff.visible = false; S.add(glassesOff);
    picture(S, 2.5, 8.2, -7.95, 0, 3.2, 2.4, (g, w, h) => { g.fillStyle = "#ffe8b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#b56fc4"; g.fillRect(70, 90, 50, 100); g.fillStyle = "#f0c6a4"; g.beginPath(); g.arc(95, 70, 24, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(170, 150, 34, 24, 0, 0, 7); g.fill(); g.fillStyle = "#f0c6a4"; g.beginPath(); g.arc(170, 120, 18, 0, 7); g.fill(); g.fillStyle = "#c33"; g.font = "bold 22px sans-serif"; g.fillText("MAX", 150, 210); });
    picture(S, -8.95, 7, -5.5, Math.PI / 2, 2.2, 2.8, (g, w, h) => { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff6f91"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(40 + i * 36, 160 + Math.sin(i) * 30, 18, 0, 7); g.fill(); } g.fillStyle = "#4caf50"; g.fillRect(0, 220, w, h); });
    const hall = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ map: paint("#e9dcc6", [3, 1]), roughness: 0.85 })); hall.position.set(5, 6, 12.5); hall.rotation.y = Math.PI; S.add(hall);
    const hallF = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), new THREE.MeshStandardMaterial({ map: planks("#b98250", "#9c6a3a", [5, 1]), roughness: 0.45 })); hallF.rotation.x = -Math.PI / 2; hallF.position.set(5, 0.01, 10.2); S.add(hallF);
    for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(6, 14), sm("#e9dcc6", { side: THREE.DoubleSide })); sw.position.set(5 + sx * 4, 6, 10.2); sw.rotation.y = Math.PI / 2; S.add(sw); }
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
// ---------------- TV (politician studio) ----------------
const tvScene = new THREE.Scene(), tvCam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
const tvRT = new THREE.WebGLRenderTarget(960, 540, { samples: 4 }); tvRT.texture.colorSpace = THREE.SRGBColorSpace;{
  tvScene.background = new THREE.Color("#173a8a");
  tvScene.add(new THREE.HemisphereLight("#ffffff", "#334", 1.6));
  const d = new THREE.DirectionalLight("#fff", 2.2); d.position.set(4, 8, 10); tvScene.add(d);
  tvScene.environment = scene.environment;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ map: cvTex(512, 256, (g, w, h) => { g.fillStyle = "#1b3f95"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#c62828" : "#f5f5f5"; g.fillRect(0, 150 + i * 12, w, 12); } g.fillStyle = "#fff"; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(30 + (i % 10) * 48, 30 + Math.floor(i / 10) * 36, 7, 0, 7); g.fill(); } }) }));
  back.position.set(0, 5, -4); tvScene.add(back);
  const pod = rbm(3.4, 3.4, 1.7, sm("#5b3a22"), 0.1); pod.position.set(0, 1.7, 1.4); tvScene.add(pod);
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), sm("#e8c547", { metalness: 0.4 })); seal.position.set(0, 2.2, 2.26); tvScene.add(seal);
  for (const s of [-1, 1]) { const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), sm("#222")); mic.position.set(s * 0.45, 3.7, 1.2); mic.rotation.set(0.5, 0, -s * 0.2); tvScene.add(mic); }
  const lower = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.45), new THREE.MeshBasicMaterial({ map: cvTex(1024, 140, (g, w, h) => { g.fillStyle = "#c40f0f"; g.fillRect(0, 0, 300, h); g.fillStyle = "#fff"; g.fillRect(300, 0, w - 300, h); g.font = "bold 54px sans-serif"; g.fillText("LIVE", 70, 92); g.fillStyle = "#111"; g.font = "bold 50px sans-serif"; g.fillText("\"I HAVE NEVER LIED\"", 330, 92); }), toneMapped: false }));
  tvScene.userData.lower = lower; tvScene.add(lower);
  tvScene.add(politician.root);
}
// ---------------- lighting presets ----------------
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  if (REF.clock) REF.clock.material.map = mode === "night" ? REF.clockNight : REF.clockDay;
  if (REF.billHouse) REF.billHouse.visible = mode === "night";
  if (setName === "street") {
    scene.background = new THREE.Color("#8fd0ff"); hemi.color.set("#dff1ff"); hemi.groundColor.set("#7aa860"); hemi.intensity = 1.3;
    key.intensity = 2.9; key.color.set("#fff3dc"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0; return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.95; key.intensity = 0.9; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}
// ---------------- helpers for shots ----------------
const X = { street: 0, class: 100, house: 300, bath: 400, bed: 500, gran: 600 };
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
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function CL(set, f) { return (u) => { const [p0, l0, p1, l1] = f(); return C(set, p0, l0, p1, l1)(u); }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const plates = { a: 0, b: 0 };
// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
const c = cue;
// hug: a (giver) at (x, z) facing ry, b 1.35 in front facing back. u = 0..1 arms closing.
function hug(a, b, set, x, z, ry, sa, sb, u = 1, ta = 0, tb = 0) {
  put(a, set, x, 0, z, ry, sa); put(b, set, x + Math.sin(ry) * 1.35 * Math.max(sa, sb), 0, z + Math.cos(ry) * 1.35 * Math.max(sa, sb), ry + Math.PI, sb);
  const kidB = sb < sa, kidA = sa < sb;
  a.neck.rotation.x = kidB ? 0.25 : kidA ? -0.3 : 0.05; b.neck.rotation.x = kidA ? 0.25 : kidB ? -0.3 : 0.05; a.neck.rotation.y = ta; b.neck.rotation.y = tb;
  a.arms[0].rotation.set(lerp(0, kidA ? -1.4 : kidB ? -1.1 : -1.5, u), 0, lerp(0, kidA ? -0.32 : 0.3, u)); a.arms[1].rotation.set(lerp(0, kidA ? -1.4 : kidB ? -1.1 : -1.5, u), 0, lerp(0, kidA ? 0.32 : -0.3, u));
  b.arms[0].rotation.set(lerp(0, kidB ? -1.35 : -1.5, u), 0, lerp(0, kidB ? -0.32 : 0.3, u)); b.arms[1].rotation.set(lerp(0, kidB ? -1.35 : -1.5, u), 0, lerp(0, kidB ? 0.32 : -0.3, u));
}
const T = (who, text, at = 0.15, col) => ({ tag: true, who, text, at, col });
const openArms = (ch, k = 1) => { ch.arms[0].rotation.set(-1.1 * k, 0, -0.8 * k); ch.arms[1].rotation.set(-1.1 * k, 0, 0.8 * k); };
// 1 hook: strangers hug on the street, the day jumps from one to the other
S(0, "street", "day", 44, C("street", [4.4, 4.4, 14.5], [3.4, 3.2, 1.6], [4.0, 4.6, 13.2], [3.4, 3.3, 1.6]), (lt) => {
  hug(lady, guy, "street", 2.7, 1.6, Math.PI / 2, 1, 1, eio(seg(lt, 0.05, 0.4)), -0.9, 0.9); lady.root.position.y = guy.root.position.y = 0.3; lady.face({ eyes: "happy", mouth: "smile" }); guy.face({ eyes: "closed", mouth: "grin" });
  return [T(lady, "-1 DAY", 0.5, "#ff6b6b"), T(guy, "+1 DAY", 0.6)];
});
S(c("gives") - 0.12, "street", "day", 38, C("street", [4.3, 5.6, 7.6], [4.05, 5.2, 1.6], [4.2, 5.5, 6.8], [4.05, 5.2, 1.6]), (lt) => {
  hug(lady, guy, "street", 2.7, 1.6, Math.PI / 2, 1, 1, 1, -0.9, 0.9); lady.root.position.y = guy.root.position.y = 0.3; lady.face({ eyes: "closed", mouth: "smile" }); guy.face({ eyes: "sparkle", mouth: "grin", blush: true });
  return [T(guy, "+1 DAY", 0.1)];
});
S(c("person") - 0.1, "street", "day", 38, C("street", [2.5, 5.6, 7.6], [2.7, 5.2, 1.6], [2.6, 5.5, 6.8], [2.7, 5.2, 1.6]), (lt) => {
  hug(lady, guy, "street", 2.7, 1.6, Math.PI / 2, 1, 1, 1, -0.9, 0.9); lady.root.position.y = guy.root.position.y = 0.3; lady.face({ eyes: "happy", mouth: "smile" }); guy.face({ eyes: "closed", mouth: "smile" });
  return [T(lady, "-1 DAY", 0.05, "#ff6b6b")];
});
// 2 couples on Valentine's day
S(c("couples") - 0.1, "street", "day", 42, C("street", [-15.5, 4.4, 13], [-12.3, 3.6, 1.6], [-15.0, 4.2, 11], [-12.3, 3.6, 1.6]), (lt) => {
  hug(guy, lady, "street", -13, 1.6, Math.PI / 2, 1, 1, 1, -0.9, 0.9); guy.root.position.y = lady.root.position.y = 0.3; guy.face({ eyes: "closed", mouth: "smile", blush: true }); lady.face({ eyes: "closed", mouth: "smile", blush: true });
  const n = 1 + Math.floor(lt * 9); return [T(lady, "+" + n + " DAYS", 0.05), T(guy, "+" + (n + 2) + " DAYS", 0.25)];
});
S(c("valentine's") - 0.1, "street", "day", 38, C("street", [-11.9, 5.6, 7.6], [-11.65, 5.2, 1.6], [-11.8, 5.5, 6.8], [-11.65, 5.2, 1.6]), (lt) => {
  hug(guy, lady, "street", -13, 1.6, Math.PI / 2, 1, 1, 1, -0.9, 0.9); guy.root.position.y = lady.root.position.y = 0.3; guy.face({ eyes: "closed", mouth: "smile", blush: true }); talk(lady, lt, { eyes: "happy", mouth: "smile", blush: true }, "grin");
  return [{ who: lady, text: "Happy Valentine's!", at: 0.05, size: 42 }];
});
// 3 bosses never hug
S(c("bosses") - 0.1, "street", "day", 42, C("street", [30.4, 4.6, 12.5], [29.9, 3.6, 1.6], [29.9, 4.4, 11.0], [29.9, 3.6, 1.6]), (lt) => {
  put(intern, "street", 28.1, 0.3, 1.6, Math.PI / 2); openArms(intern, eio(seg(lt, 0.1, 0.4))); intern.face({ eyes: "sparkle", mouth: "grin" }); idle(intern, lt);
  put(boss, "street", 31.5, 0.3, 1.6, -Math.PI / 2); idle(boss, lt, 0.5); boss.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  boss.arms[1].rotation.set(-1.65, 0, -0.1); boss.arms[0].rotation.set(-0.2, 0, 0);
  return [{ who: boss, text: "No hugs.", at: 0.55, size: 48 }];
});
// 4 grandma hugs Max every morning (kitchen)
S(c("but") - 0.1, "house", "morning", 44, C("house", [-6.2, 5.6, 4.0], [0, 3.6, 8], [-5.2, 5.4, 4.8], [0, 3.6, 8]), (lt) => {
  hug(gran, max, "house", 0, 8.6, Math.PI, 1, 0.8, eio(seg(lt, 0.2, 0.5)), 0.9, -0.9); gran.face({ eyes: "happy", mouth: "smile", blush: true }); max.face({ eyes: "squint", mouth: "flat" });
  return [T(max, "+1 DAY", 0.6), T(gran, "-1 DAY", 0.8, "#ff6b6b")];
});
S(c("every", 2) - 0.1, "house", "morning", 40, C("house", [-6.6, 5.8, 6.2], [0, 4.2, 8.0], [-6.0, 5.7, 6.6], [0, 4.2, 8.0]), (lt) => {
  hug(gran, max, "house", 0, 8.6, Math.PI, 1, 0.8, 1, 0.9, -0.9); gran.face({ eyes: "closed", mouth: "smile", blush: true }); max.face({ eyes: "squint", mouth: "flat" });
  return [T(max, "+1 DAY", 0.1)];
});
S(c("come") - 0.12, "house", "morning", 40, F(gran, { d: 3.8, d1: 3.3, yaw: 0.6, dy: 0.2 }), (lt) => {
  put(gran, "house", 0, 0, 8.6, Math.PI); idle(gran, lt); openArms(gran, eio(seg(lt, 0, 0.4))); talk(gran, lt, { eyes: "happy", mouth: "smile", blush: true }, "grin");
  return [{ who: gran, text: "Come here, my little bear!", at: 0.1, size: 40 }];
});
S(c("before") - 0.1, "house", "morning", 38, C("house", [-4.8, 4.8, 6.6], [0, 4.0, 7.8], [-4.3, 4.7, 6.9], [0, 4.0, 7.8]), (lt) => {
  hug(gran, max, "house", 0, 8.6, Math.PI, 1, 0.8, 1, 0.9, -0.9); gran.face({ eyes: "closed", mouth: "smile" }); max.face({ eyes: "squint", mouth: "wobble", blush: true });
  return [T(max, "+1 DAY", 0.1)];
});
// 5 school gate
S(c("one", 2) - 0.12, "street", "day", 44, C("street", [-20.2, 4.6, 13.5], [-24, 3.6, 1.2], [-21.0, 4.3, 11.8], [-24, 3.6, 1.2]), (lt) => {
  hug(gran, max, "street", -23.0, 1.6, -Math.PI / 2, 1, 0.8, eio(seg(lt, 0, 0.3)), 0.9, -0.9); gran.root.position.y = max.root.position.y = 0.3;
  gran.face({ eyes: "happy", mouth: "grin", blush: true }); max.face({ eyes: "wide", mouth: "frown", blush: true });
  return [{ who: gran, text: "One more!", at: 0.05, size: 48 }];
});
S(c("in", 2) - 0.1, "street", "day", 42, C("street", [-33.0, 4.4, 12.5], [-25.0, 3.2, 1.6], [-32.2, 4.3, 11.5], [-25.0, 3.2, 1.6]), (lt) => {
  hug(gran, max, "street", -23.0, 1.6, -Math.PI / 2, 1, 0.8, 1, 0.9, -0.9); gran.root.position.y = max.root.position.y = 0.3; gran.face({ eyes: "closed", mouth: "smile" }); max.face({ eyes: "wide", mouth: "frown", blush: true });
  put(kid1, "street", -29.6, 0.3, 0.6, 0.9, 0.8); put(kid2, "street", -30.6, 0.3, 2.2, 1.1, 0.78); put(kid3, "street", -28.6, 0.3, 3.2, 1.2, 0.8);
  const b = Math.abs(Math.sin(lt * 9)) * 0.08;
  for (const k of [kid1, kid2, kid3]) { k.root.position.y += b; k.face({ eyes: "happy", mouth: "laugh" }); }
  kid1.arms[1].rotation.set(-1.7, 0, 0.3); kid2.arms[0].rotation.set(-2.4, 0, -0.2);
  return [{ who: kid1, text: "LOL", at: 0.1, size: 58 }];
});
// 6 bedtime
const maxLying = () => { put(max, "bed", -4, REF.mattress + 0.45, -2.2, 0, 0.8); max.root.rotation.set(-Math.PI / 2, 0, 0); };
const maxInBed = () => { put(max, "bed", -4, REF.mattress + 0.47 * 0.8 - 2 * 0.8, -5.4, 0, 0.8); max.legs[0].rotation.x = max.legs[1].rotation.x = -Math.PI / 2; };
S(c("last") - 0.12, "bed", "night", 48, C("bed", [2.8, 9.8, -0.8], [-2.2, 3.4, -5.0], [2.4, 9.4, -1.4], [-2.2, 3.4, -5.0]), (lt) => {
  maxLying(); max.face({ eyes: "closed", mouth: "flat" });
  put(gran, "bed", -0.2, 0, -4.6, -Math.PI / 2); gran.neck.rotation.x = 0.4; gran.neck.rotation.y = 0.7; const u = eio(seg(lt, 0, 0.4));
  gran.arms[0].rotation.set(lerp(0, -0.95, u), 0, lerp(0, 0.3, u)); gran.arms[1].rotation.set(lerp(0, -0.95, u), 0, lerp(0, -0.3, u)); talk(gran, lt, { eyes: "happy", mouth: "smile" }, "talk");
  return [{ who: gran, text: "Last one!", at: 0.05, size: 46 }, T(max, "+1 DAY", 0.7)];
});
S(c("even") - 0.1, "bed", "night", 40, CL("bed", () => [[-3.0, REF.mattress + 4.6, -3.4], [-4, REF.mattress + 0.6, -5.8], [-3.2, REF.mattress + 4.0, -3.9], [-4, REF.mattress + 0.6, -5.8]]), (lt) => {
  maxLying(); const peek = lt > 0.5 && lt < 0.9; max.face({ eyes: peek ? "squint" : "closed", mouth: "flat" });
  return [{ who: max, text: "*fake snore*", at: 0.1, size: 40 }];
});
// 7 Max hated it
S(c("max") - 0.1, "house", "day", 42, F(max, { d: 4.6, d1: 4.0, yaw: 0.45, dy: 0.35, ly: -0.6 }), (lt) => {
  put(max, "house", 9, 0, -5.5, -0.2, 0.8); idle(max, lt); max.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  max.arms[0].rotation.set(-1.25, 0, 0.75); max.arms[1].rotation.set(-1.25, 0, -0.75);
});
S(c("he", 2) - 0.1, "house", "day", 38, F(max, { d: 3.3, d1: 2.9, yaw: 0.25, dy: 0.3, ly: -0.2 }), (lt) => {
  put(max, "house", 9, 0, -5.5, -0.2, 0.8); idle(max, lt); talk(max, lt, { eyes: "squint", mouth: "frown", brows: "angry" }, "talk");
  max.arms[0].rotation.set(-1.25, 0, 0.75); max.arms[1].rotation.set(-1.25, 0, -0.75);
  return [{ who: max, text: "I'm TEN!", at: 0.1, size: 50 }];
});
// 8 school laughs
S(c("at", 3) - 0.12, "class", "day", 48, C("class", [-4.5, 5.2, -6.2], [0, 2.8, 3.2], [-4.0, 5.4, -5.4], [0, 2.8, 3.2]), (lt) => {
  const b = Math.abs(Math.sin(lt * 9)) * 0.1;
  sitOn(kid1, REF.studentChairs[0], Math.PI, 0.8); kid1.root.position.y += b; kid1.face({ eyes: "happy", mouth: "laugh" }); kid1.arms[0].rotation.set(-1.7, 0, 0.5); kid1.arms[1].rotation.x = -1.1; kid1.neck.rotation.x = -0.25;
  sitOn(kid2, REF.studentChairs[1], Math.PI, 0.78); kid2.root.position.y += b * 0.8; kid2.face({ eyes: "happy", mouth: "laugh", tears: 0.3 }); kid2.arms[0].rotation.set(-2.6, 0, 0.1); kid2.arms[1].rotation.x = -1.1;
  sitOn(kid3, REF.studentChairs[2], Math.PI, 0.8); kid3.root.position.y += b * 1.1; kid3.face({ eyes: "happy", mouth: "laugh" }); kid3.arms[1].rotation.set(-1.5, 0, -0.6); kid3.arms[0].rotation.x = -1.1;
  put(max, "class", -6.5, 0, -4.5, Math.PI - 0.6, 0.8); max.face({ eyes: "sad", mouth: "frown", blush: true });
  return [{ who: kid1, text: "LOL", at: 0.05, size: 64 }, { who: kid3, text: "HAHA", at: 0.3, size: 64 }];
});
S(c("your", 2) - 0.1, "class", "day", 38, F(kid2, { d: 3.6, d1: 3.1, yaw: -0.3, dy: 0.15 }), (lt) => {
  sitOn(kid2, REF.studentChairs[1], Math.PI, 0.78); idle(kid2, lt); talk(kid2, lt, { eyes: "squint", mouth: "smirk" }, "laugh"); kid2.arms[0].rotation.x = -1.1; kid2.arms[1].rotation.set(-1.5, 0, 0.3);
  sitOn(kid1, REF.studentChairs[0], Math.PI, 0.8); kid1.face({ eyes: "happy", mouth: "laugh" }); kid1.arms[0].rotation.x = kid1.arms[1].rotation.x = -1.1;
  return [{ who: kid2, text: "Like a teddy bear!", at: 0.05, size: 42 }];
});
S(c("teddy") - 0.05, "class", "day", 40, F(max, { d: 3.4, d1: 3.0, yaw: 0.2, dy: 0.25 }), (lt) => {
  put(max, "class", -6.5, 0, -4.5, 0.3, 0.8); idle(max, lt, 1.4); max.face({ eyes: "sad", mouth: "wobble", brows: "sad", blush: true }); max.neck.rotation.x = 0.25;
});
// 9 the push
S(c("that") - 0.1, "street", "day", 44, C("street", [-2.0, 4.4, 13.5], [-6, 3.2, 1.6], [-2.6, 4.2, 12.0], [-6, 3.2, 1.6]), (lt) => {
  const u = eout(seg(lt, 0.7, 0.35));
  put(max, "street", -7.3, 0.3, 1.6, Math.PI / 2, 0.8); max.arms[0].rotation.set(lerp(-0.3, -1.6, u), 0, 0.1); max.arms[1].rotation.set(lerp(-0.3, -1.6, u), 0, -0.1); max.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  put(gran, "street", -5.9 + u * 0.9, 0.3, 1.6, -Math.PI / 2); openArms(gran, 1 - u * 0.7); gran.neck.rotation.x = 0.2; gran.face(u > 0.3 ? { eyes: "wide", mouth: "o", brows: "sad" } : { eyes: "happy", mouth: "smile" });
});
S(c("stop") - 0.1, "street", "day", 40, C("street", [-5.6, 4.7, 6.6], [-7.2, 4.1, 1.6], [-6.0, 4.6, 5.8], [-7.2, 4.1, 1.6]), (lt) => {
  put(max, "street", -7.3, 0.3, 1.6, Math.PI / 2, 0.8); idle(max, lt, 1.5); max.neck.rotation.y = -0.75; talk(max, lt, { eyes: "squint", mouth: "frown", brows: "angry" }, "open");
  max.arms[0].rotation.set(-0.3, 0, 0.25); max.arms[1].rotation.set(-0.3, 0, -0.25);
  put(gran, "street", -5.0, 0.3, 1.6, -Math.PI / 2); gran.face({ eyes: "sad", mouth: "o" });
  return [{ who: max, text: "Stop it, Grandma!", at: 0.05, size: 46 }];
});
S(c("you're") - 0.08, "street", "day", 44, OTS(max, gran, { back: 1.7, back1: 1.4, side: 1.6, up: 1.2, ly: -0.5 }), (lt) => {
  put(max, "street", -7.3, 0.3, 1.6, Math.PI / 2, 0.8); max.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  put(gran, "street", -5.0, 0.3, 1.6, -Math.PI / 2); idle(gran, lt, 0.4); gran.face({ eyes: "sad", mouth: "flat", brows: "sad" }); gran.neck.rotation.x = 0.2;
  return [{ who: max, text: "You're so embarrassing!", at: 0.05, size: 42 }];
});
S(c("she") - 0.1, "street", "day", 38, F(gran, { d: 3.2, d1: 2.8, yaw: -0.35, dy: 0.15 }), (lt) => {
  put(gran, "street", -5.0, 0.3, 1.6, -Math.PI / 2); idle(gran, lt, 0.4); gran.face({ eyes: "happy", mouth: "smile", brows: "sad", tears: seg(lt, 0.2, 0.6) * 0.45 });
});
S(c("walked") - 0.15, "street", "day", 46, C("street", [-12.2, 4.0, 9.8], [-5.0, 3.0, 1.6], [-11.8, 4.0, 9.4], [-4.4, 3.0, 1.6]), (lt) => {
  put(max, "street", -8.8, 0.3, 2.4, Math.PI / 2 + 0.3, 0.8); max.face({ eyes: "open", mouth: "flat" }); max.neck.rotation.y = 0.2;
  put(gran, "street", -3.5 + lt * 1.3, 0.3, 1.4, Math.PI / 2); walk(gran, lt, 0.6); gran.neck.rotation.x = 0.25;
});
// 10 that night
S(c("that", 2) - 0.15, "bed", "night", 44, F(max, { d: 5.0, d1: 4.4, yaw: 0.55, dy: 0.9, ly: -0.4 }), (lt) => {
  const u = eio(seg(lt, 0.15, 0.8)); maxInBed(); max.face({ eyes: u > 0.5 ? "open" : "closed", mouth: "flat" }); max.neck.rotation.x = lerp(0.3, 0, u);
  max.arms[0].rotation.set(lerp(0, -2.4, seg(lt, 0.7, 0.3)), 0, 0);
  return [{ who: max, text: "*thirsty*", at: 0.5, size: 38 }];
});
S(c("glass") - 0.15, "bath", "night", 46, C("bath", [3.6, 5.4, 9.8], [-2.6, 3.4, 4.6], [3.2, 5.3, 9.4], [-2.2, 3.4, 4.6]), (lt) => {
  put(max, "bath", -4.0 + lt * 1.1, 0, 6.0 - lt * 0.6, Math.PI / 2 + 0.4, 0.8); walk(max, lt, 0.5); max.face({ eyes: "squint", mouth: "flat" });
});
const granSleep = () => { sitOn(gran, REF.gChair, Math.PI); gran.arms[0].rotation.set(-1.4, 0, 0.3); gran.arms[1].rotation.set(-1.4, 0, -0.3); gran.neck.rotation.set(0.3, -1.3, 0); gran.face({ eyes: "closed", mouth: "smile" }); };
// 11 grandma's light
S(c("grandma's") - 0.12, "gran", "night", 46, C("gran", [6.4, 5.4, 10.2], [-2, 3.6, -5.4], [5.6, 5.2, 9.0], [-2, 3.6, -5.6]), (lt) => {
  put(max, "gran", 4.6, 0, 6.6, Math.PI + 0.35, 0.8); idle(max, lt); max.face({ eyes: "open", mouth: "o" });
  granSleep();
});
S(c("she", 2) - 0.1, "gran", "night", 40, C("gran", [1.4, 6.4, -0.6], [-2.2, 4.4, -3.9], [1.0, 6.2, -1.0], [-2.2, 4.4, -3.9]), (lt) => {
  granSleep(); idle(gran, lt, 0.3);
  return [{ who: gran, text: "zzz", at: 0.3, size: 40 }];
});
// 12 notebook, letter, lines
S(c("next") - 0.1, "gran", "night", 40, CL("gran", () => [[0.6, REF.gDeskTop + 3.4, -2.6], [-1.2, REF.gDeskTop, -6.2], [0.2, REF.gDeskTop + 3.0, -3.2], [-1.2, REF.gDeskTop, -6.2]]), (lt) => {
  granSleep();
});
const bookCam = (a, b) => (u) => { const p = REF.book.localToWorld(V(a[0], a[1], a[2])).lerp(REF.book.localToWorld(V(b[0], b[1], b[2])), u); const l = REF.book.localToWorld(V(a[3], 0.15, a[4])).lerp(REF.book.localToWorld(V(b[3], 0.15, b[4])), u); return { pos: p, look: l }; };
S(c("inside") - 0.12, "gran", "night", 36, bookCam([-0.2, 3.4, 2.2, -0.2, 0.1], [-0.4, 2.9, 1.7, -0.4, 0.05]), () => {});
S(c("weak") - 0.1, "gran", "night", 34, bookCam([-0.78, 2.3, 1.1, -0.78, 0.05], [-0.78, 1.9, 0.8, -0.78, 0.15]), () => {});
S(c("under") - 0.1, "gran", "night", 34, bookCam([0.6, 2.2, 1.0, 0.78, 0.1], [1.0, 1.8, 0.7, 0.85, 0.0]), () => {});
S(c("one", 4) - 0.1, "gran", "night", 40, C("gran", [0.7, 4.4, -4.4], [1.3, 3.9, -1.2], [0.8, 4.3, -4.0], [1.3, 3.9, -1.2]), (lt) => {
  put(max, "gran", 1.3, 0, -1.2, Math.PI + 0.7, 0.8); idle(max, lt, 1.2); max.face({ eyes: "wide", mouth: "wobble", brows: "sad", tears: seg(lt, 0.2, 0.8) * 0.8 });
  granSleep();
});
// 13 every day for ten years (memory: kitchen mornings)
S(c("every", 4) - 0.12, "house", "morning", 42, C("house", [5.6, 5.4, 4.6], [0, 3.6, 8], [4.6, 5.2, 4.0], [0, 3.6, 8]), (lt) => {
  hug(gran, max, "house", 0, 8.6, Math.PI, 1, 0.8, 1, -0.9, 0.9); gran.face({ eyes: "closed", mouth: "smile", blush: true }); max.face({ eyes: "squint", mouth: "flat" });
  const n = 1 + Math.floor(lt * 900); return [T(max, "+" + Math.min(n, 3650) + " DAYS", 0.05), T(gran, "-" + Math.min(n, 3650) + " DAYS", 0.05, "#ff6b6b")];
});
S(c("so", 2) - 0.1, "gran", "night", 40, C("gran", [0.5, 4.0, -5.0], [1.3, 3.0, -1.2], [0.6, 4.0, -4.5], [1.3, 3.1, -1.2]), (lt) => {
  put(max, "gran", 1.3, 0, -1.2, Math.PI + 0.7, 0.8); idle(max, lt); max.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.9 });
  max.arms[1].rotation.set(-1.3, 0, -0.55); REF.heart.visible = true; const p = 1 + Math.max(0, Math.sin(lt * 7.5)) * 0.25; REF.heart.scale.setScalar(p);
  granSleep();
});
// 14 next morning: stairs
S(c("next", 2) - 0.12, "bath", "morning", 46, C("bath", [-1.2, 6.2, 9.8], [7.0, 6.4, 2.4], [-0.6, 6.0, 9.4], [6.2, 5.8, 2.4]), (lt) => {
  const x = 8.0 - lt * 0.75; put(granOld, "bath", x, REF.stepTop(x), 2.4, -Math.PI / 2); walk(granOld, lt, 0.35); granOld.neck.rotation.x = 0.3;
  granOld.face({ eyes: "squint", mouth: "flat", brows: "sad" }); granOld.arms[1].rotation.set(-0.5, 0, -0.35);
});
S(c("her", 4) - 0.1, "bath", "morning", 36, F(granOld, { d: 3.2, d1: 2.7, yaw: -0.35, dy: 0.25 }), (lt) => {
  const x = 6.0; put(granOld, "bath", x, REF.stepTop(x), 2.4, -Math.PI / 2); idle(granOld, lt, 0.5); granOld.face({ eyes: "squint", mouth: "smile", brows: "sad" }); granOld.arms[1].rotation.set(-0.5, 0, -0.35);
});
// 15 Max runs and hugs her first
S(c("max", 4) - 0.12, "house", "morning", 46, C("house", [6.6, 5.4, 9.6], [-3.5, 3.0, 5.5], [6.0, 5.2, 9.4], [-1.5, 3.2, 6.5]), (lt) => {
  put(max, "house", -9 + lt * 7.5, 0, 3.6 + lt * 2.6, 1.2, 0.8); walk(max, lt, 2.2); max.face({ eyes: "open", mouth: "frown", brows: "sad", tears: 0.5 });
  put(granOld, "house", 0, 0, 8.6, Math.PI - 0.3); granOld.face({ eyes: "open", mouth: "o" });
});
S(c("hugged", 2) - 0.12, "house", "morning", 44, C("house", [-5.6, 5.6, 4.2], [0, 3.8, 8], [-4.8, 5.4, 4.8], [0, 3.8, 8]), (lt) => {
  hug(granOld, max, "house", 0, 8.6, Math.PI, 1, 0.8, eio(seg(lt, 0, 0.3)), 0.9, -0.9); max.arms[0].rotation.set(-1.35, 0, -0.42); max.arms[1].rotation.set(-1.35, 0, 0.42);
  granOld.face({ eyes: "wide", mouth: "o" }); max.face({ eyes: "closed", mouth: "wobble", tears: 0.7 });
  return [T(granOld, "+1 DAY", 0.4), T(max, "-1 DAY", 0.5, "#ff6b6b")];
});
S(c("one", 5) - 0.12, "house", "morning", 38, C("house", [-4.8, 4.8, 6.6], [0, 4.0, 7.8], [-4.3, 4.7, 6.9], [0, 4.0, 7.8]), (lt) => {
  hug(granOld, max, "house", 0, 8.6, Math.PI, 1, 0.8, 1, 0.9, -0.9); max.arms[0].rotation.set(-1.35, 0, -0.42); max.arms[1].rotation.set(-1.35, 0, 0.42);
  granOld.face({ eyes: "closed", mouth: "smile", tears: 0.5 }); talk(max, lt, { eyes: "closed", mouth: "smile", tears: 0.8 }, "talk");
  return [{ who: max, text: "One more, Grandma.", at: 0.05, size: 44 }];
});
S(c("she", 4) - 0.1, "house", "morning", 38, C("house", [-5.4, 6.0, 7.4], [0, 4.7, 8.3], [-4.8, 5.9, 7.6], [0, 4.7, 8.3]), (lt) => {
  hug(granOld, max, "house", 0, 8.6, Math.PI, 1, 0.8, 1, 0.9, -0.9); max.arms[0].rotation.set(-1.35, 0, -0.42); max.arms[1].rotation.set(-1.35, 0, 0.42);
  granOld.face({ eyes: "happy", mouth: "wobble", tears: 0.5 + seg(lt, 0, 0.6) * 0.5, blush: true }); max.face({ eyes: "closed", mouth: "smile", tears: 0.6 });
});
S(c("for", 5) - 0.2, "house", "morning", 42, C("house", [-3.4, 4.8, 6.6], [0, 4.3, 8.0], [-6.6, 6.2, 4.4], [0, 4.0, 8.0]), (lt) => {
  hug(granOld, max, "house", 0, 8.6, Math.PI, 1, 0.8, 1, 0.9, -0.9); max.arms[0].rotation.set(-1.35, 0, -0.42); max.arms[1].rotation.set(-1.35, 0, 0.42);
  granOld.face({ eyes: "happy", mouth: "smile", tears: 0.8, blush: true }); max.face({ eyes: "closed", mouth: "smile", tears: 0.6 });
  return [T(granOld, "+1 DAY", 1.0)];
});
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
const bubLayer = document.getElementById("bubbles"), BUBS = [], TAGS = [];
function tagEl(i) { if (!TAGS[i]) { const d = document.createElement("div"); d.className = "tag"; bubLayer.appendChild(d); TAGS[i] = d; } return TAGS[i]; }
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
  plates.a = 0; plates.b = 0; REF.heart.visible = false; REF.heart.scale.setScalar(1);
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const T0 = REF.tableTop + 0.07;
  REF.plateA.position.set(lerp(0, 0.9, plates.a), T0, lerp(-1.3, -0.2, plates.a));
  REF.plateB.position.set(-lerp(0, 0.6, plates.b), T0, lerp(1.3, 0.15, plates.b));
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
  if (sh.set === "house") {
    politician.reset(); idle(politician, t, 1.2);
    politician.face({ eyes: "squint", mouth: Math.sin(t * 20) > 0 ? "grin" : "smile" }); politician.arms[1].rotation.set(-1.6 + Math.sin(t * 4) * 0.3, 0, -0.2);
    tvCam.position.set(0, 4.6, 9); tvCam.lookAt(0, 3.9, 0); tvCam.updateMatrixWorld();
    const L = tvScene.userData.lower; L.quaternion.copy(tvCam.quaternion); L.position.copy(tvCam.position).add(new THREE.Vector3(0, -0.85, -4).applyQuaternion(tvCam.quaternion));
    renderer.setRenderTarget(tvRT); renderer.render(tvScene, tvCam); renderer.setRenderTarget(null);
  }
  if (sh.set === "bath") renderMirror();
  composer.render();
  let n = 0, nt = 0;
  for (const b of res) {
    if (!b.text) continue;
    if (b.tag) {
      const el = tagEl(nt++), k = lt - b.at; const p = project(headC(b.who).add(V(0, 1.9 * b.who.scale, 0)));
      el.textContent = b.text; el.style.color = b.col || "#ffe14d";
      const w = el.offsetWidth || 200, rise = clamp(k, 0, 1.5) * 38, pop = k < 0 ? 0 : k < 0.15 ? 0.5 + (k / 0.15) * 0.5 : 1;
      el.style.transform = `translate(${clamp(p[0] - w / 2, 20, 1060 - w)}px, ${clamp(p[1] - 70 - rise, 620, 1700)}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
      continue;
    }
    const el = bubbleEl(n++), k = lt - b.at;
    const p = b.tv ? project(V(313.4, 7.4, 4)) : project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 640, 1700);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  for (let j = nt; j < TAGS.length; j++) TAGS[j].style.opacity = 0;
  caption(t);
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await buildSets();
  const H = SETS.house;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ map: tvRT.texture, toneMapped: false }));
  scr.position.copy(REF.tvScreenPos); scr.rotation.y = -Math.PI / 2; H.add(scr);
  mirrorMesh = new THREE.Mesh(new THREE.PlaneGeometry(REF.mirrorW, REF.mirrorH), mirrorMat); mirrorMesh.position.set(-1.5, REF.mirrorY, REF.mirrorZ); SETS.bath.add(mirrorMesh);
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
