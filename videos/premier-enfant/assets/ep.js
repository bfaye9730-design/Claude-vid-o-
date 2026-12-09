// EPISODE "PREMIER ENFANT" (FR) — R6 avatars, closed furnished rooms, street, school, station + train.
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
const KEEP_CASE = new Set(["albert", "morel"]);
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
const PI = Math.PI;
const dots = (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.55)"; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(20 + x * 44 + (y % 2) * 22, 30 + y * 40, 7, 0, 7); g.fill(); } };
const stripes = (g, w, h) => { g.fillStyle = "rgba(120,60,0,0.22)"; for (let i = 0; i < 6; i++) g.fillRect(0, 50 + i * 36, w, 14); };
const loco = (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(w / 2, 120, 62, 0, 7); g.fill(); g.fillStyle = "#e0402f"; g.fillRect(w / 2 - 40, 100, 56, 34); g.fillRect(w / 2 + 6, 82, 26, 52); g.fillRect(w / 2 - 30, 86, 12, 16); g.fillStyle = "#222"; for (const x of [-26, 0, 22]) { g.beginPath(); g.arc(w / 2 + x, 142, 10, 0, 7); g.fill(); } };
const cardigan = (g, w, h) => { g.fillStyle = "#e9e2cf"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2, 100); g.lineTo(w / 2 + 46, 0); g.fill(); g.fillStyle = "#3a4030"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 125 + i * 30, 7, 0, 7); g.fill(); } };
const albert = makeChar({ skin: SKIN, hair: "curly", hairColor: "#d9772b", shirtColor: "#2fa56a", sleeves: "long", pants: "#2f3a55", shoes: "#f2c12e", shirt: loco, seed: 4 });
const mom = makeChar({ skin: SKIN, hair: "bun", hairColor: "#3a2216", lashes: true, shirtColor: "#e06a8a", sleeves: "long", pants: "#3a3a5a", shoes: "#5a3a2a", shirt: dots, seed: 11 });
const dad = makeChar({ skin: SKIN, hair: "short", hairColor: "#4a3020", shirtColor: "#e0a83a", sleeves: "long", pants: "#3b4a5a", shoes: "#3a2a1a", shirt: stripes, seed: 9 });
const morel = makeChar({ skin: "#e8c6a8", hair: "slick", hairColor: "#b8b8c0", glasses: true, shirtColor: "#5e6b45", sleeves: "long", pants: "#3e3a36", shoes: "#2a2a2a", shirt: cardigan, seed: 2 });
const girl = makeChar({ skin: SKIN, hair: "long", hairColor: "#f2c14e", lashes: true, shirtColor: "#9a6ad6", sleeves: "short", pants: "#2f2f4f", shoes: "#ffffff", seed: 3 });
const guy = makeChar({ skin: "#d9a47a", hair: "spiky", hairColor: "#222222", shirtColor: "#2f8fd0", sleeves: "short", pants: "#333333", shoes: "#d23b3b", seed: 7 });
const teacher = makeChar({ skin: SKIN, hair: "long", hairColor: "#7a4a2a", lashes: true, glasses: true, shirtColor: "#3aa8a0", sleeves: "long", pants: "#444444", shoes: "#333333", seed: 12 });
const old1 = makeChar({ skin: "#efc8a8", hair: "bun", hairColor: "#d8d8de", lashes: true, glasses: true, shirtColor: "#8a5a9a", sleeves: "long", pants: "#55505a", shoes: "#333333", seed: 13 });
const old2 = makeChar({ skin: "#c98f6a", hair: "short", hairColor: "#cfcfd5", shirtColor: "#4a6a9a", sleeves: "long", pants: "#3a3a3a", shoes: "#222222", seed: 14 });
const baby = makeChar({ skin: SKIN, hair: "none", shirtColor: "#fff3c4", sleeves: "long", pants: "#fff3c4", shoes: "#fff3c4", seed: 20 });
const CH = [albert, mom, dad, morel, girl, guy, teacher, old1, old2, baby];
for (const ch of CH) scene.add(ch.root);
// ---- accessories (ch.extras are hidden by ch.reset(); show them per shot) ----
const white = sm("#ffffff", { roughness: 0.8 }), steel = sm("#c9ccd1", { metalness: 0.9, roughness: 0.25 });
{ // dad: napkin tied at the neck + fork (left hand) + knife (right hand)
  const bib = new THREE.Group(); bib.position.set(0, 1.2, 0.53); dad.torso.add(bib);
  const sh = new THREE.Shape(); sh.moveTo(-0.85, 0.75); sh.lineTo(0.85, 0.75); sh.lineTo(0, -0.9); sh.lineTo(-0.85, 0.75);
  const nap = new THREE.Mesh(new THREE.ShapeGeometry(sh), sm("#ffffff", { roughness: 0.9, side: THREE.DoubleSide, map: cvTex(64, 64, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e45b5b"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 16, j * 16, 16, 16); }) })); bib.add(nap);
  for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), sm("#e45b5b")); k.position.set(s * 0.7, 0.75, -0.02); bib.add(k); }
  dad.extras.bib = bib;
  const fork = new THREE.Group(); fork.position.set(0, -2.0, 0.15); dad.arms[0].add(fork);
  const fh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.06), steel); fh.position.y = -0.55; fork.add(fh);
  for (const x of [-0.12, -0.04, 0.04, 0.12]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.45, 0.04), steel); t.position.set(x, -1.3, 0); fork.add(t); }
  const fb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.06), steel); fb.position.y = -1.1; fork.add(fb);
  dad.extras.fork = fork;
  const knife = new THREE.Group(); knife.position.set(0, -2.0, 0.15); dad.arms[1].add(knife);
  const kh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.1), sm("#3a2a1a")); kh.position.y = -0.3; knife.add(kh);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, 0.03), steel); kb.position.y = -1.2; knife.add(kb);
  dad.extras.knife = knife;
}
const breadM = sm("#d9973f", { roughness: 0.7 }), breadTop = sm("#c07a2a", { roughness: 0.7 });
function baguette(len = 2.4) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, len, 6, 16), breadM); b.castShadow = true; g.add(b); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), breadTop); c.position.set(0.2, -len / 2 + 0.4 + i * (len - 0.6) / 3, 0); c.rotation.z = 0.6; g.add(c); } return g; }
{ // dad: baguette in the right hand (held across), train ticket, big bag
  const b = baguette(2.2); b.position.set(0.9, -2.05, 0.3); b.rotation.z = PI / 2; dad.arms[1].add(b); dad.extras.bread = b;
  const tk = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.55), sm("#ffd23f", { roughness: 0.5, map: cvTex(128, 80, (g, w, h) => { g.fillStyle = "#ffd23f"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0392b"; g.fillRect(0, 0, w, 16); g.fillStyle = "#222"; g.font = "bold 20px sans-serif"; g.fillText("BILLET", 24, 48); g.fillRect(20, 58, 88, 4); }) }));
  tk.position.set(0, -2.15, 0.45); tk.rotation.x = 0.3; dad.arms[1].add(tk); dad.extras.ticket = tk;
  const bag = new THREE.Group(); bag.position.set(0, -2.9, 0.1); dad.arms[1].add(bag);
  const bb = rbm(1.6, 1.4, 2.8, sm("#2f5fa8", { roughness: 0.7 }), 0.5); bb.rotation.y = 0; bag.add(bb);
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 20, PI), sm("#1d2f55")); st.position.y = 0.6; st.rotation.y = PI / 2; bag.add(st);
  dad.extras.bag = bag;
}
for (const o of [old1, old2]) { // walking canes
  const g = new THREE.Group(); g.position.set(0, -2.0, 0.2); o.arms[1].add(g);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 10), sm("#6b4a2f")); c.position.y = -0.95; g.add(c);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.08, 8, 16, PI), sm("#6b4a2f")); hk.position.set(0.25, 0.1, 0); g.add(hk);
  o.extras.cane = g;
}
{ // teacher: the register (cahier d'appel)
  const b = rbm(1.2, 0.18, 0.9, sm("#c0392b", { roughness: 0.6 }), 0.04); b.position.set(0, -2.1, 0.4); b.rotation.x = 0.9; teacher.arms[0].add(b); teacher.extras.book = b;
}
{ // baby: soft swaddling blanket + bonnet
  const bl = rbm(2.7, 4.3, 1.7, sm("#ff9fc4", { roughness: 0.9 }), 0.7); bl.position.y = 0.1; baby.hips.add(bl);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16, 0, PI * 2, 0, PI / 2), sm("#ffd6e7", { roughness: 0.95 })); hood.position.y = 1.05; hood.scale.set(1, 0.8, 1); hood.material.color.set("#ff9fc4"); baby.head.add(hood);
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
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.06, 8, 32), sm("#c9a86a", { metalness: 0.6, roughness: 0.3 })); r.rotation.x = PI / 2; r.position.set(x, h - 0.3, z); set.add(r);
}
const rr = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
function signTex(text, bg, fg, w = 512, h = 96, font = 58) { return cvTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = fg; g.font = `bold ${font}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 3); }); }
function signMesh(text, bg, fg, w, h, px = 512) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signTex(text, bg, fg, px, Math.round((px * h) / w), Math.round(((px * h) / w) * 0.6)), roughness: 0.6 })); }
// shared outdoor pieces
let SKYDAY = null, SKYNIGHT = null; const SKIES = [];
function skyAndGround(S, groundCol = "#7cc070") {
  if (!SKYDAY) {
    SKYDAY = cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#8fd0ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    SKYNIGHT = cvTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1a44"); gr.addColorStop(0.55, "#24396f"); gr.addColorStop(1, "#4a5f93"); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rr(9); g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.4 + r() * 0.6; g.fillRect(r() * w, r() * h * 0.5, 1.5, 1.5); } g.globalAlpha = 1; });
  }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: SKYDAY })); S.add(sky); SKIES.push(sky);
  const r = rr(2);
  const gt = cvTex(256, 256, (g, w, h) => { g.fillStyle = groundCol; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = r() > 0.5 ? "rgba(0,60,0,0.10)" : "rgba(255,255,160,0.10)"; g.fillRect(r() * w, r() * h, 3, 7); } }, [60, 40]);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(440, 300), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.9 })); gr.rotation.x = -PI / 2; gr.receiveShadow = true; S.add(gr);
}
function tree(S, x, z, seed = 1, s = 1) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); S.add(t);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233")); tr.position.y = 2; tr.castShadow = true; t.add(tr);
  for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + (k % 2) * 0.4, 1), sm(["#4f9a5a", "#3f8a4f", "#5aa866"][(k + seed) % 3], { flatShading: true })); b.position.set(Math.sin(k * 2.1 + seed) * 1.2, 4.6 + (k % 2) * 1.2, Math.cos(k * 2.1 + seed) * 1.2); b.castShadow = true; t.add(b); }
  return t;
}
function streetLamp(S, x, z) {
  const lp = new THREE.Group(); lp.position.set(x, 0, z); S.add(lp);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#2f3438", { metalness: 0.5 })); pole.position.y = 3.5; lp.add(pole);
  const hd = rbm(0.9, 0.5, 0.9, sm("#2f3438"), 0.1); hd.position.y = 7.1; lp.add(hd);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), sm("#fff7d6", { emissive: "#fff0b0", emissiveIntensity: 0.6 })); gl.position.y = 6.75; lp.add(gl);
  lamp(S, x, 6.3, z, "#ffcf8a", 90, 30, ["night"]);
}
const GLASS = sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 });
const houseCols = [["#f7e3c3", "#b9473f"], ["#cfe3f7", "#3f5f9e"], ["#f7d0d8", "#6b3f8a"], ["#e3f2cf", "#8a5a3f"], ["#fff3b0", "#2f7a4a"]];
const sidingT = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.07)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 13, w, 3); }, [4, 3]);
const shingle = (col) => cvTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 3 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.06)"; g.fillRect(x * 16 + (y % 2) * 8, y * 16, 15, 14); } }, [3, 3]);
// one house; front faces local +z. kind: home | mat | toys | cafe
function house(S, hx, hz, ry, i, kind = "home") {
  let [wc, rc] = houseCols[i % 5]; if (kind === "mat") { wc = "#eef0f2"; rc = "#7a8a9a"; } if (kind === "cafe") { wc = "#f4e0c0"; rc = "#8a3a2a"; } if (kind === "toys") { wc = "#d6ecff"; rc = "#d9534f"; }
  const h = new THREE.Group(); h.position.set(hx, 0, hz); h.rotation.y = ry; S.add(h);
  const body = new THREE.Mesh(new THREE.BoxGeometry(11, 8, 9), new THREE.MeshStandardMaterial({ map: sidingT(wc), roughness: 0.8 })); body.position.y = 4; body.castShadow = body.receiveShadow = true; h.add(body);
  const tri = new THREE.Shape(); tri.moveTo(-6.4, 0); tri.lineTo(0, 4.2); tri.lineTo(6.4, 0); tri.lineTo(-6.4, 0);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 10.4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: shingle(rc), roughness: 0.7 })); roof.position.set(0, 8, -5.2); roof.castShadow = true; h.add(roof);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 1.2), sm("#a0523d")); chim.position.set(3, 10.5, -1.5); chim.castShadow = true; h.add(chim);
  const door = rbm(2, 3.8, 0.3, sm(kind === "mat" ? "#9aa7b4" : ["#7a4b2a", "#c0392b", "#2c5f8a"][i % 3]), 0.06); door.position.set(-2.4, 2.2, 4.6); h.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), sm("#d4b25a", { metalness: 0.8 })); knob.position.set(-1.7, 2.2, 4.8); h.add(knob);
  const step = rbm(3.2, 0.4, 1.4, sm("#cfcfc8"), 0.05); step.position.set(-2.4, 0.2, 5.1); h.add(step);
  const wins = kind === "toys" || kind === "cafe" ? [[2.4, 6.2], [-2.4, 6.2]] : [[2.4, 2.7], [2.4, 6.2], [-2.4, 6.2]];
  for (const [wx, wy] of wins) {
    const wf = rbm(2.6, 2.2, 0.25, sm("#ffffff"), 0.04); wf.position.set(wx, wy, 4.55); h.add(wf);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.7), GLASS); gl.position.set(wx, wy, 4.69); h.add(gl);
    const mu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 0.05), sm("#fff")); mu.position.set(wx, wy, 4.72); h.add(mu);
    for (const s of [-1, 1]) { const sh = rbm(0.6, 2.2, 0.15, sm(rc), 0.03); sh.position.set(wx + s * 1.65, wy, 4.62); h.add(sh); }
  }
  if (kind === "toys" || kind === "cafe") { // shop window
    const fr = rbm(4.6, 3.4, 0.3, sm("#ffffff"), 0.05); fr.position.set(2.4, 2.4, 4.6); h.add(fr);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.8), sm(kind === "toys" ? "#fff6e8" : "#5a3a28")); back.position.set(2.4, 2.4, 4.78); h.add(back);
    const sign = signMesh(kind === "toys" ? "JOUETS" : "CAFÉ", kind === "toys" ? "#ffd23f" : "#8a3a2a", kind === "toys" ? "#d9534f" : "#ffffff", 9.4, 1.3); sign.position.set(0, 4.75, 4.62); h.add(sign);
    if (kind === "toys") { // walking canes on display instead of toys
      for (let k = 0; k < 5; k++) { const cx = 0.9 + k * 0.75; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 10), sm(["#6b4a2f", "#2f2f2f", "#8a5a3a"][k % 3])); c.position.set(cx, 1.95, 4.85); h.add(c); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16, PI), sm(["#6b4a2f", "#2f2f2f", "#8a5a3a"][k % 3])); hk.position.set(cx + 0.22, 2.95, 4.85); h.add(hk); }
      const tag = signMesh("PROMO CANNES", "#ffffff", "#d9534f", 2.2, 0.45, 256); tag.position.set(2.4, 3.45, 4.86); h.add(tag);
    } else { // café counter seen inside
      for (let k = 0; k < 3; k++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.35, 16), white); cup.position.set(1.4 + k * 1.0, 1.4, 4.86); h.add(cup); }
    }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.8), new THREE.MeshStandardMaterial({ color: "#cfeeff", transparent: true, opacity: 0.18, roughness: 0.05 })); gl.position.set(2.4, 2.4, 4.92); h.add(gl);
  }
  if (kind === "cafe") { // striped awning
    const aw = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.15, 3), new THREE.MeshStandardMaterial({ map: cvTex(256, 64, (g, w, hh) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#c0392b"; g.fillRect(k * 16, 0, 16, hh); } }), roughness: 0.7 }));
    aw.position.set(0, 4.15, 6.0); aw.rotation.x = 0.35; aw.castShadow = true; h.add(aw);
    const val = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.5, 0.1), new THREE.MeshStandardMaterial({ map: cvTex(256, 32, (g, w, hh) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? "#ffffff" : "#c0392b"; g.fillRect(k * 16, 0, 16, hh); } }) })); val.position.set(0, 3.45, 7.4); h.add(val);
  }
  if (kind === "mat") { // closed maternity
    const sign = signMesh("MATERNITÉ", "#ffffff", "#2f7fd0", 8, 1.3); sign.position.set(0, 4.85, 4.56); h.add(sign);
    const cr = new THREE.Group(); cr.position.set(3.6, 4.85, 4.6); h.add(cr);
    for (const [w2, h2] of [[0.9, 0.3], [0.3, 0.9]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, 0.1), sm("#e74c3c")); cr.add(b); }
    for (const a of [0.75, -0.75]) { const pl = rbm(3.0, 0.4, 0.15, sm("#8a6a45", { roughness: 0.9 }), 0.04); pl.position.set(-2.4, 2.2, 4.85); pl.rotation.z = a; h.add(pl); }
    const f = signMesh("FERMÉ", "#c0392b", "#ffffff", 1.8, 0.7, 256); f.position.set(-2.4, 3.3, 4.95); h.add(f);
  }
  for (let b = 0; b < 3; b++) { const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), sm("#4f9a5a", { flatShading: true })); bush.position.set(kind === "home" ? 1 + b * 1.6 : 6 + b * 0.0, 0.7, 5.6 + (kind === "home" ? 0 : 8)); bush.castShadow = true; if (kind === "home" || kind === "mat") h.add(bush); }
  const path = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 6.2), sm("#d8d2c4")); path.position.set(-2.4, 0.04, 8.6); path.receiveShadow = true; h.add(path);
  return h;
}
async function buildSets() {
  await loadModels(["tableCloth", "chairCushion", "kitchenCabinet", "kitchenSink", "kitchenStove", "kitchenFridge", "kitchenCabinetUpper", "hoodModern", "kitchenMicrowave", "kitchenCoffeeMachine", "toaster",
    "loungeSofa", "cabinetTelevision", "televisionModern", "rugRectangle", "rugRound", "lampRoundFloor", "pottedPlant", "plantSmall1", "bookcaseClosedWide", "coatRackStanding", "rugDoormat", "kitchenBlender",
    "bedSingle", "sideTableDrawers", "desk", "chair", "tableRound", "bench", "bookcaseOpen", "books", "trashcan", "chairModernCushion"]);
  // ================= STREET (row A houses at z = -12 facing +z, road z = 11, row B houses at z = 34 facing -z) =================
  {
    const S = addSet("street", 0);
    skyAndGround(S);
    const roadT = cvTex(512, 128, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); const r = rr(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = "#f2d24b"; for (let i = 0; i < 4; i++) g.fillRect(i * 128 + 24, h / 2 - 4, 72, 8); }, [40, 1]);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.85 })); road.rotation.x = -PI / 2; road.position.set(0, 0.03, 11); road.receiveShadow = true; S.add(road);
    const walkT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#dcdcd6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9b9b2"; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [130, 2]);
    for (const [z, cz] of [[1.5, 4.1], [20.5, 17.9]]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(400, 0.3, 5), new THREE.MeshStandardMaterial({ map: walkT, roughness: 0.8 })); sw.position.set(0, 0.15, z); sw.receiveShadow = true; S.add(sw);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(400, 0.45, 0.5), sm("#c8c8c2")); curb.position.set(0, 0.22, cz); curb.receiveShadow = true; S.add(curb);
    }
    const kinds = { 3: "mat", 5: "toys", 6: "cafe" };
    for (let i = 0; i < 9; i++) house(S, -52 + i * 15, -12, 0, i, kinds[i] || "home");
    for (let i = 0; i < 9; i++) house(S, -52 + i * 15, 34, PI, i + 2, "home");
    for (let i = 0; i < 8; i++) { tree(S, -46 + i * 15, -1.6, i); tree(S, -44 + i * 15, 24, i + 3); if (i !== 3) streetLamp(S, -39 + i * 15, 3.6); }
    // café terrace on a wooden deck (hx = 38)
    const deck = rbm(10, 0.3, 4.6, new THREE.MeshStandardMaterial({ map: planks("#b07a48", "#9a6838", [3, 1]), roughness: 0.6 }), 0.03); deck.position.set(38, 0.15, -4.9); S.add(deck);
    REF.cafeTable = model(S, "tableRound", { w: 3.2, x: 40.2, y: 0.3, z: -4.6 });
    REF.cafeChairL = model(S, "chair", { h: 4.4, x: 37.6, y: 0.3, z: -4.6, ry: PI / 2 });
    REF.cafeChairR = model(S, "chair", { h: 4.4, x: 42.8, y: 0.3, z: -4.6, ry: -PI / 2 });
    REF.cafeTop = topAt(REF.cafeTable, 40.2, -4.6);
    for (const [x, col] of [[39.6, "#ffffff"], [40.8, "#ffffff"]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.35, 16), sm(col, { roughness: 0.3 })); cup.position.set(x, REF.cafeTop + 0.18, -4.6); cup.castShadow = true; S.add(cup); }
    // Morel's chair on the far sidewalk (opposite Albert's house at x = 8)
    REF.morelChair = model(S, "chair", { h: 4.4, x: 9.5, y: 0.3, z: 20.6, ry: PI });
    const car = new THREE.Group(); car.position.set(-26, 0, 8); S.add(car);
    const cb = rbm(8, 1.8, 3.6, sm("#3a7bd5", { roughness: 0.3, metalness: 0.2 }), 0.5); cb.position.y = 1.5; car.add(cb);
    const ct = rbm(4.6, 1.5, 3.3, sm("#3a7bd5", { roughness: 0.3 }), 0.5); ct.position.set(-0.4, 2.9, 0); car.add(ct);
    const cw = rbm(4.3, 1.1, 3.36, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.4); cw.position.set(-0.4, 3.0, 0); car.add(cw);
    for (const [x, z] of [[-2.6, 1.7], [2.6, 1.7], [-2.6, -1.7], [2.6, -1.7]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 20), sm("#1d1d1f")); wh.rotation.x = PI / 2; wh.position.set(x, 0.75, z); car.add(wh); }
  }
  // ================= MATERNITY ROOM =================
  {
    const S = addSet("hosp", 300);
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#eef2f4", "#dfe7ea", 8, "#c9d3d8", [4, 3]), roughness: 0.35 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#cfeee0", [1, 1]), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.6 });
    room(S, { cx: 0, cz: 0, w: 22, d: 18, h: 11, floor: floorM, wall: wallM, low: lowM, lowH: 3.2, trim: "#ffffff",
      openings: [{ wall: "N", at: -6, w: 5, h: 4.4, y0: 3.6, kind: "window", curtains: "#f7d6e0" }, { wall: "W", at: 4, w: 3.8, h: 8, y0: 0, kind: "door", color: "#dfe9f2" }, { wall: "E", at: -2, w: 4.4, h: 4.4, y0: 3.6, kind: "window", curtains: "#f7d6e0" }] });
    REF.bed = model(S, "bedSingle", { w: 5.4, x: 2, z: -3.7, colors: {} , solid: false });
    S.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(REF.bed); REF.bedBox = bb;
    REF.bedTop = topAt(REF.bed, 302, -2.5);
    const blanket = rbm(4.6, 0.5, 4.4, sm("#ffffff", { roughness: 0.95, map: cvTex(128, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#cfe3f2"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16, w, 5); }) }), 0.22);
    blanket.position.set(2, REF.bedTop + 0.25, bb.min.z + 4.6); S.add(blanket); REF.blanket = blanket;
    model(S, "sideTableDrawers", { h: 2.6, x: -1.6, z: -8.2 });
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.8, 16), sm("#e8eef7", { roughness: 0.2 })); vase.position.set(-1.6, 3.0, -8.2); S.add(vase);
    for (let i = 0; i < 3; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), sm(["#ff6f91", "#ffd23f", "#c77dff"][i])); fl.position.set(-1.6 + Math.sin(i * 2) * 0.25, 3.6 + (i % 2) * 0.2, -8.2 + Math.cos(i * 2) * 0.25); S.add(fl); }
    // crib (empty)
    const crib = new THREE.Group(); crib.position.set(-5.5, 0, -4.5); S.add(crib); REF.crib = crib;
    const cw = sm("#ffffff", { roughness: 0.4 });
    for (const [x, z] of [[-1.7, -1.1], [1.7, -1.1], [-1.7, 1.1], [1.7, 1.1]]) { const p = rbm(0.25, 4.2, 0.25, cw, 0.06); p.position.set(x, 2.1, z); crib.add(p); }
    const base = rbm(3.4, 0.3, 2.2, cw, 0.05); base.position.y = 1.9; crib.add(base);
    const mat = rbm(3.2, 0.35, 2.0, sm("#ffe3ec", { roughness: 0.95 }), 0.12); mat.position.y = 2.2; crib.add(mat);
    for (const z of [-1.1, 1.1]) { const rl = rbm(3.4, 0.18, 0.18, cw, 0.05); rl.position.set(0, 3.9, z); crib.add(rl); for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 8), cw); b.position.set(-1.45 + k * 0.36, 3.05, z); crib.add(b); } }
    for (const x of [-1.7, 1.7]) { const rl = rbm(0.18, 0.18, 2.2, cw, 0.05); rl.position.set(x, 3.9, 0); crib.add(rl); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 8), cw); b.position.set(x, 3.05, -0.8 + k * 0.4); crib.add(b); } }
    const bear = new THREE.Group(); bear.position.set(0.9, 2.6, 0.2); crib.add(bear);
    const bm = sm("#c08a52", { roughness: 0.9 });
    const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), bm); bear.add(bBody); const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), bm); bHead.position.y = 0.45; bear.add(bHead);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bm); e.position.set(s * 0.2, 0.65, 0); bear.add(e); }
    // mobile above the crib
    const mob = new THREE.Group(); mob.position.set(0, 6.0, 0); crib.add(mob); REF.mobile = mob;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), sm("#999")); rod.position.y = 0.8; mob.add(rod);
    for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), sm(["#ffd23f", "#7ec8e3", "#ff9fb8", "#b388ff"][k], { emissive: ["#ffd23f", "#7ec8e3", "#ff9fb8", "#b388ff"][k], emissiveIntensity: 0.3 })); st.position.set(Math.cos(a) * 0.9, -0.3, Math.sin(a) * 0.9); mob.add(st); }
    // IV stand + monitor + chair
    const iv = new THREE.Group(); iv.position.set(6.2, 0, -7.5); S.add(iv);
    const ivp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 8), steel); ivp.position.y = 3.5; iv.add(ivp);
    const ivb = rbm(0.6, 0.9, 0.2, sm("#dff3ff", { transparent: true, opacity: 0.8 }), 0.1); ivb.position.set(0.3, 6.4, 0); iv.add(ivb);
    const mon = rbm(1.6, 1.2, 0.3, sm("#2a2f36"), 0.08); mon.position.set(-1.6, 6.2, -8.75); S.add(mon);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: cvTex(128, 96, (g, w, h) => { g.fillStyle = "#06261a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3dff8a"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 50); for (let x = 0; x < w; x += 4) g.lineTo(x, 50 + ((x % 40) === 16 ? -30 : (x % 40) === 20 ? 20 : 0)); g.stroke(); }) })); scr.position.set(-1.6, 6.2, -8.59); S.add(scr);
    model(S, "chairModernCushion", { h: 4.2, x: 8, z: 2, ry: -2.3 });
    model(S, "pottedPlant", { h: 4.5, x: 9.6, z: -7.6 });
    picture(S, 10.95, 6.5, 4, -PI / 2, 3, 2.2, (g, w, h) => { g.fillStyle = "#fff6e0"; g.fillRect(0, 0, w, h); g.fillStyle = "#7ec8e3"; g.beginPath(); g.arc(w / 2, h / 2, 50, 0, 7); g.fill(); g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(w / 2 + 20, h / 2 - 15, 22, 0, 7); g.fill(); });
    ceilingLight(S, 0, -2, 11); ceilingLight(S, 0, 5, 11);
    lamp(S, 0, 8.5, 0, "#ffe6c0", 70, 30, ["night"]);
  }
  // ================= HOUSE (kitchen + dining + living) =================
  {
    const S = addSet("house", 400);
    const floorM = new THREE.MeshStandardMaterial({ map: planks("#c08a52", "#a8743f", [5, 4]), roughness: 0.45 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#f6e2c8", [1, 1], "stripes"), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#ffffff", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 30, d: 24, h: 12, floor: floorM, wall: wallM, low: lowM, lowH: 3.4, trim: "#ffffff", openings: [{ wall: "N", at: -4.66, w: 5.2, h: 4.2, y0: 5.0, kind: "window" }, { wall: "S", at: -6, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#f2c9a0" }, { wall: "S", at: 7, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#f2c9a0" },
        { wall: "E", at: -5, w: 5, h: 5, y0: 3.4, kind: "window", curtains: "#f2c9a0" }, { wall: "W", at: 6, w: 3.8, h: 8, y0: 0, kind: "door", open: 0 }, { wall: "W", at: -6, w: 3.8, h: 8, y0: 0, kind: "gap" }] });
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
    REF.tableTop = topAt(table, 400 - 0.3, 0.1);
    REF.chairN = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 0, z: -3.7, ry: 0 });
    REF.chairS = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 0, z: 3.7, ry: PI });
    REF.chairW = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: -5.6, z: 0, ry: PI / 2 });
    REF.chairE = model(S, "chairCushion", { h: 4.8, sx: 1.35, sz: 1.35, x: 5.6, z: 0, ry: -PI / 2 });
    const TT = REF.tableTop;
    const plateM = sm("#ffffff", { roughness: 0.25 });
    const mkPlate = () => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 0.12, 32), plateM); p.castShadow = p.receiveShadow = true; g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.05, 8, 32), plateM); rim.rotation.x = PI / 2; rim.position.y = 0.07; g.add(rim); return g; };
    REF.plates = []; for (const [x, z] of [[0, -1.3], [0, 1.3], [-2.0, 0], [2.0, 0]]) { const pl = mkPlate(); pl.position.set(x, TT + 0.07, z); S.add(pl); REF.plates.push(pl); }
    // mom's full plate (untouched): peas + mash + sausage
    const food = new THREE.Group(); food.position.set(0, TT + 0.15, -1.3); S.add(food); REF.momFood = food;
    const mash = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10, 0, PI * 2, 0, PI / 2), sm("#f6e7b0", { roughness: 0.8 })); mash.position.set(-0.25, 0, 0); food.add(mash);
    for (let k = 0; k < 9; k++) { const pea = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), sm("#5cb85c")); pea.position.set(0.3 + (k % 3) * 0.16, 0.06, -0.2 + Math.floor(k / 3) * 0.16); food.add(pea); }
    const saus = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.6, 4, 10), sm("#a0522d")); saus.rotation.z = PI / 2; saus.position.set(0, 0.1, 0.35); food.add(saus);
    // bread basket with baguettes
    const bask = new THREE.Group(); bask.position.set(1.9, TT, -0.9); S.add(bask); REF.basket = bask;
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.55, 0.5, 20, 1, true), sm("#b8864a", { roughness: 0.9, side: THREE.DoubleSide })); bk.position.y = 0.25; bask.add(bk);
    for (let k = 0; k < 3; k++) { const b = baguette(2.0); b.position.set(-0.3 + k * 0.3, 0.7, 0); b.rotation.set(0, 0, 0.5 - k * 0.15); bask.add(b); }
    // pile of bread for "dad eats bread all day"
    const pile = new THREE.Group(); pile.position.set(-1.6, TT + 0.25, 0.6); S.add(pile); REF.breadPile = pile;
    for (let k = 0; k < 7; k++) { const b = baguette(2.2); b.position.set(Math.sin(k * 1.7) * 0.5, 0.24 * Math.floor(k / 3), Math.cos(k * 1.3) * 0.4); b.rotation.set(PI / 2, k * 0.6, 0); pile.add(b); }
    for (let k = 0; k < 9; k++) { const cr = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), breadM); cr.position.set(-0.6 + (k * 0.37) % 2, 0.02 - 0.22, 1.0 + (k % 3) * 0.2); pile.add(cr); }
    // birthday cake with candles
    const cake = new THREE.Group(); cake.position.set(0, TT, 0); S.add(cake); REF.cake = cake;
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.8, 40), sm("#ffffff", { roughness: 0.6 })); c1.position.y = 0.4; cake.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.18, 40), sm("#ff8fb8", { roughness: 0.5 })); c2.position.y = 0.72; cake.add(c2);
    for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), sm("#ff8fb8")); d.position.set(Math.cos(a) * 1.18, 0.62, Math.sin(a) * 1.18); cake.add(d); }
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.4, 0.1, 40), sm("#e8eef7", { roughness: 0.2 })); stand.position.y = 0.0; cake.add(stand);
    REF.flames = [];
    for (let k = 0; k < 18; k++) { const a = (k / 18) * PI * 2, r = k % 2 ? 0.85 : 0.5; const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), sm(["#7ec8e3", "#ffd23f", "#b388ff"][k % 3])); cd.position.set(Math.cos(a) * r, 1.05, Math.sin(a) * r); cake.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffcc44", toneMapped: false })); fl.scale.y = 1.6; fl.position.set(Math.cos(a) * r, 1.4, Math.sin(a) * r); cake.add(fl); REF.flames.push(fl); }
    REF.cakeLight = new THREE.PointLight("#ffb347", 0, 12, 1.5); REF.cakeLight.position.set(0, TT + 2, 0); S.add(REF.cakeLight);
    // the big bag on a chair: closed / open with clothes
    const bagG = new THREE.Group(); bagG.position.set(-9.6, 0, 3.2); S.add(bagG); REF.bag = bagG;
    const bagB = rbm(3.4, 2.0, 2.0, sm("#2f5fa8", { roughness: 0.7 }), 0.6); bagB.position.y = 1.0; bagG.add(bagB);
    const zip = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.06, 0.1), sm("#ffd23f")); zip.position.set(0, 2.0, 0); bagG.add(zip);
    const clothes = new THREE.Group(); clothes.position.y = 2.0; bagG.add(clothes); REF.clothes = clothes;
    for (const [x, z, col, ry] of [[-0.8, 0.1, "#2fa56a", 0.2], [0.2, -0.2, "#e0a83a", -0.3], [0.9, 0.3, "#3f7fd9", 0.5], [-0.2, 0.5, "#c0392b", 0.0]]) { const sh = rbm(1.3, 0.35, 1.0, sm(col, { roughness: 0.9 }), 0.12); sh.position.set(x, 0.05, z); sh.rotation.y = ry; clothes.add(sh); }
    const tkt = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.55), dad.extras.ticket.material); tkt.position.set(0.4, 0.3, 0.55); tkt.rotation.y = 0.4; clothes.add(tkt);
    // measuring tape (prop placed per shot)
    const tape = new THREE.Group(); S.add(tape); REF.tape = tape;
    const tm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.4, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.6, map: cvTex(32, 512, (g, w, h) => { g.fillStyle = "#ffd23f"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; for (let i = 0; i < 64; i++) g.fillRect(0, i * 8, i % 5 ? 8 : 18, 2); }) })); tm.position.y = 2.2; tape.add(tm);
    // calendar with crossed days (18 circled)
    REF.calendar = picture(S, -14.6, 6.4, -8.6, PI / 2, 2.6, 3.2, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c0392b"; g.fillRect(0, 0, w, 50); g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("MARS", w / 2, 36);
      g.font = "bold 20px sans-serif"; for (let d = 0; d < 28; d++) { const x = 22 + (d % 7) * 32, y = 80 + Math.floor(d / 7) * 40; g.fillStyle = "#333"; g.fillText(String(d + 1), x, y); if (d < 14) { g.strokeStyle = "#c0392b"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y - 16); g.lineTo(x + 10, y + 4); g.moveTo(x + 10, y - 16); g.lineTo(x - 10, y + 4); g.stroke(); } if (d === 17) { g.strokeStyle = "#e74c3c"; g.lineWidth = 4; g.beginPath(); g.arc(x, y - 6, 16, 0, 7); g.stroke(); } } });
    pendant(S, 0, 0, 12); lamp(S, 0, 8.6, 0, "#ffd9a0", 150, 34, ["night"]);
    ceilingLight(S, -8, -6, 12); ceilingLight(S, 9, 4, 12);
    model(S, "rugRectangle", { w: 10, x: 9.5, z: 4, ry: PI / 2, colors: { carpet: "#d9a6b8", carpetDarker: "#c48aa0" } });
    REF.sofa = model(S, "loungeSofa", { w: 8.5, x: 6.2, z: 4, ry: PI / 2, colors: { carpet: "#4f8f6a" } });
    model(S, "cabinetTelevision", { w: 7, x: 13.8, z: 4, ry: -PI / 2 });
    model(S, "televisionModern", { w: 6.4, x: 13.9, y: 2.7, z: 4, ry: -PI / 2 });
    model(S, "lampRoundFloor", { h: 8, x: 13.6, z: 9.8 });
    model(S, "pottedPlant", { h: 5.5, x: 13.3, z: -9.8 });
    model(S, "pottedPlant", { h: 5.5, x: -13.2, z: 10.5 });
    model(S, "bookcaseClosedWide", { h: 7.5, x: 0.5, z: 12 - 1.15, ry: PI });
    model(S, "coatRackStanding", { h: 6.8, x: -13.6, z: 1.6 });
    model(S, "rugDoormat", { w: 4, x: -13.2, z: 6, ry: PI / 2 });
    picture(S, 7.5, 7, -11.95, 0, 3.2, 2.6, (g, w, h) => { g.fillStyle = "#ffcf7a"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#e06a8a"; g.fillRect(70, 90, 40, 80); g.fillStyle = "#e0a83a"; g.fillRect(150, 80, 44, 90); g.fillStyle = "#2fa56a"; g.fillRect(118, 120, 26, 50); g.fillStyle = "#f2c8a0"; g.beginPath(); g.arc(90, 76, 17, 0, 7); g.arc(172, 64, 19, 0, 7); g.arc(131, 106, 13, 0, 7); g.fill(); g.fillStyle = "#d9772b"; g.fillRect(120, 92, 22, 8); });
    // hallway behind the W gap (dark corridor so it is never empty)
    const hall = new THREE.Mesh(new THREE.BoxGeometry(6, 12, 8), sm("#d9c4a6", { side: THREE.BackSide, roughness: 0.9 })); hall.position.set(-18.3, 6, -6); S.add(hall);
  }
  // ================= SCHOOL CLASSROOM =================
  {
    const S = addSet("school", 500);
    const floorM = new THREE.MeshStandardMaterial({ map: tiles("#d9c9a8", "#cdbb96", 8, "#b8a680", [4, 4]), roughness: 0.5 });
    const wallM = new THREE.MeshStandardMaterial({ map: paint("#fff1c9", [1, 1]), roughness: 0.85 });
    const lowM = new THREE.MeshStandardMaterial({ map: paint("#9fc7e8", [1, 1]), roughness: 0.7 });
    room(S, { cx: 0, cz: 0, w: 26, d: 22, h: 11, floor: floorM, wall: wallM, low: lowM, lowH: 3.0, trim: "#ffffff",
      openings: [{ wall: "E", at: -5, w: 5, h: 4.6, y0: 3.4, kind: "window" }, { wall: "E", at: 4, w: 5, h: 4.6, y0: 3.4, kind: "window" }, { wall: "W", at: 7, w: 3.8, h: 8, y0: 0, kind: "door", color: "#9fc7e8" }] });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.2), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(1024, 360, (g, w, h) => { g.fillStyle = "#2f5a44"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.9)"; g.font = "bold 54px sans-serif"; g.fillText("Lundi", 60, 90); g.font = "44px sans-serif"; g.fillText("Appel : 1 élève", 60, 170); g.fillText("2 + 2 = 4", 620, 120); g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 200); g.lineTo(420, 200); g.stroke(); }) }));
    board.position.set(0, 5.6, -10.86); S.add(board);
    const bf = rbm(12.6, 4.8, 0.2, sm("#8a5a3a"), 0.05); bf.position.set(0, 5.6, -11.08); S.add(bf);
    const tray = rbm(12, 0.2, 0.5, sm("#8a5a3a"), 0.04); tray.position.set(0, 3.45, -10.8); S.add(tray);
    REF.tDesk = model(S, "desk", { w: 5.5, x: 2.5, z: -7.2, ry: PI, solid: true });
    model(S, "chairModernCushion", { h: 4.2, x: 2.5, z: -9.4, ry: 0 });
    REF.desks = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -7 + c * 7, z = -1.5 + r * 4.6; const d = model(S, "desk", { w: 4.2, x, z, ry: PI }); const ch = model(S, "chair", { h: 4.0, x, z: z + 2.0, ry: PI }); REF.desks.push({ d, ch, x, z }); }
    REF.albertChair = REF.desks[1].ch;
    picture(S, -12.95, 6.5, -3, PI / 2, 5, 2.4, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.font = "bold 40px sans-serif"; const L = "ABCDEFG"; for (let i = 0; i < 7; i++) { g.fillStyle = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f", "#9b59b6", "#e67e22", "#1abc9c"][i]; g.fillText(L[i], 14 + i * 34, 70); } });
    picture(S, -12.95, 6.5, 4, PI / 2, 3, 2.4, (g, w, h) => { g.fillStyle = "#e8f6ff"; g.fillRect(0, 0, w, h); g.fillStyle = "#4caf50"; g.beginPath(); g.arc(w / 2, h / 2 + 20, 50, 0, 7); g.fill(); g.fillStyle = "#3498db"; g.fillRect(40, 30, 60, 40); });
    model(S, "bookcaseOpen", { h: 5, x: 9, z: 10.2, ry: PI });
    model(S, "pottedPlant", { h: 4.5, x: 11.5, z: -9.5 });
    const clk = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), sm("#fff", { map: cvTex(128, 128, (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 8; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 64); g.stroke(); }) })); clk.position.set(-7.5, 8.6, -10.95); S.add(clk);
    ceilingLight(S, -5, -3, 11); ceilingLight(S, 5, 3, 11);
  }
  // ================= STATION (platform top y = 1.2, edge z = 2, track z = 6.5) =================
  {
    const S = addSet("station", 600);
    skyAndGround(S, "#86b86a");
    const platT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#c9c4b8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ada89c"; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [60, 3]);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(160, 1.2, 12), new THREE.MeshStandardMaterial({ map: platT, roughness: 0.8 })); plat.position.set(0, 0.6, -4); plat.receiveShadow = true; plat.castShadow = true; S.add(plat);
    const line = new THREE.Mesh(new THREE.BoxGeometry(160, 0.02, 0.4), sm("#ffd23f")); line.position.set(0, 1.21, 1.2); S.add(line);
    const ballast = new THREE.Mesh(new THREE.BoxGeometry(400, 0.3, 6), sm("#8a8178", { roughness: 1 })); ballast.position.set(0, 0.15, 6.5); ballast.receiveShadow = true; S.add(ballast);
    for (const z of [5.3, 7.7]) { const rl = new THREE.Mesh(new THREE.BoxGeometry(400, 0.25, 0.2), steel); rl.position.set(0, 0.42, z); S.add(rl); }
    for (let k = 0; k < 160; k++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 4), sm("#6b4a2f")); sl.position.set(-200 + k * 2.5, 0.32, 6.5); S.add(sl); }
    // station building behind the platform
    const bldT = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#e8d2b0"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.06)"; for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) g.fillRect(x * 32 + (y % 2) * 16, y * 16, 30, 14); }, [10, 3]);
    const bld = new THREE.Mesh(new THREE.BoxGeometry(70, 12, 6), new THREE.MeshStandardMaterial({ map: bldT, roughness: 0.85 })); bld.position.set(0, 7.2, -13); bld.castShadow = bld.receiveShadow = true; S.add(bld);
    const roofB = rbm(72, 0.8, 8, sm("#7a3a2a"), 0.2); roofB.position.set(0, 13.4, -12.5); S.add(roofB);
    const gare = signMesh("GARE", "#1d3f6e", "#ffffff", 10, 1.8); gare.position.set(0, 10.6, -9.95); S.add(gare);
    for (let k = -3; k <= 3; k++) { if (k === 0) continue; const x = k * 9; const wf = rbm(4, 5, 0.3, sm("#ffffff"), 0.05); wf.position.set(x, 4.6, -9.9); S.add(wf); const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.4), GLASS); gl.position.set(x, 4.6, -9.73); S.add(gl); }
    const door = rbm(4.4, 6.4, 0.3, sm("#2c5f8a"), 0.06); door.position.set(0, 4.4, -9.9); S.add(door);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), sm("#fff", { map: cvTex(128, 128, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = "#222"; g.lineWidth = 8; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 20); g.moveTo(64, 64); g.lineTo(96, 78); g.stroke(); }) })); clock.position.set(9, 9.4, -9.8); S.add(clock);
    // canopy over the platform
    const can = rbm(60, 0.4, 7, sm("#3a4a5a"), 0.1); can.position.set(0, 9.0, -6.5); can.castShadow = true; S.add(can);
    for (let k = -3; k <= 3; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7.8, 12), sm("#3a4a5a")); p.position.set(k * 9.5, 5.1, -3.5); p.castShadow = true; S.add(p); }
    for (const x of [-15, 15]) model(S, "bench", { w: 4.4, x, y: 1.2, z: -7.4 });
    // "no under-18s" sign + gate
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 10), sm("#555")); post.position.set(-6, 3.7, -1.5); S.add(post);
    const no18 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshStandardMaterial({ roughness: 0.5, map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d32f2f"; g.lineWidth = 26; g.beginPath(); g.arc(w / 2, 108, 88, 0, 7); g.stroke(); g.fillStyle = "#111"; g.font = "bold 86px sans-serif"; g.textAlign = "center"; g.fillText("-18", w / 2, 138); g.beginPath(); g.moveTo(w / 2 - 62, 46); g.lineTo(w / 2 + 62, 170); g.stroke(); g.fillStyle = "#d32f2f"; g.font = "bold 30px sans-serif"; g.fillText("INTERDIT", w / 2, 238); }) }));
    no18.position.set(-6, 5.6, -1.33); S.add(no18); REF.no18 = no18;
    const gate = rbm(4, 1.8, 0.3, sm("#c0392b"), 0.08); gate.position.set(-10, 2.1, -1.0); S.add(gate);
    // background: trees + hills behind the track
    for (let k = 0; k < 18; k++) tree(S, -85 + k * 10, 16 + (k % 3) * 3, k, 1.2);
    for (let k = 0; k < 6; k++) { const hl = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12, 0, PI * 2, 0, PI / 2), sm(["#6fa85a", "#7db866"][k % 2], { roughness: 1 })); hl.scale.y = 0.35; hl.position.set(-120 + k * 50, 0, 70); S.add(hl); }
    // the train (two cars, open interior behind the platform-side windows)
    const train = new THREE.Group(); S.add(train); REF.train = train;
    const red = sm("#c0392b", { roughness: 0.35 }), cream = sm("#f4efe4", { roughness: 0.4 }), dark = sm("#2a2f36", { roughness: 0.5 });
    const L = 24, Z0 = 4.0, Z1 = 9.0, Y0 = 1.5, Y1 = 8.6, WY0 = 3.9, WY1 = 6.5;
    for (let car = 0; car < 2; car++) {
      const cg = new THREE.Group(); cg.position.x = car * (L + 1); train.add(cg);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(L, 0.3, Z1 - Z0), sm("#5a5f66")); floor.position.set(0, Y0, (Z0 + Z1) / 2); cg.add(floor);
      const under = new THREE.Mesh(new THREE.BoxGeometry(L - 2, 1.0, Z1 - Z0 - 0.6), dark); under.position.set(0, Y0 - 0.6, (Z0 + Z1) / 2); cg.add(under);
      const back = new THREE.Mesh(new THREE.BoxGeometry(L, Y1 - Y0, 0.3), cream); back.position.set(0, (Y0 + Y1) / 2, Z1); cg.add(back);
      const roofT = rbm(L + 0.2, 0.6, Z1 - Z0 + 0.4, sm("#8a8f96"), 0.25); roofT.position.set(0, Y1 + 0.2, (Z0 + Z1) / 2); cg.add(roofT);
      for (const s of [-1, 1]) { const end = new THREE.Mesh(new THREE.BoxGeometry(0.3, Y1 - Y0, Z1 - Z0), cream); end.position.set((s * L) / 2, (Y0 + Y1) / 2, (Z0 + Z1) / 2); cg.add(end); }
      const low = new THREE.Mesh(new THREE.BoxGeometry(L, WY0 - Y0, 0.3), red); low.position.set(0, (Y0 + WY0) / 2, Z0); low.castShadow = true; cg.add(low);
      const up = new THREE.Mesh(new THREE.BoxGeometry(L, Y1 - WY1, 0.3), cream); up.position.set(0, (WY1 + Y1) / 2, Z0); cg.add(up);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(L, 0.3, 0.34), sm("#ffd23f")); stripe.position.set(0, WY0 - 0.4, Z0); cg.add(stripe);
      const nW = 5, ww = 3.0, pitch = L / nW;
      for (let k = 0; k <= nW; k++) { const px = -L / 2 + k * pitch; const pw = k === 0 || k === nW ? (pitch - ww) / 2 : pitch - ww; const pil = new THREE.Mesh(new THREE.BoxGeometry(pw, WY1 - WY0, 0.3), cream); pil.position.set(k === 0 ? px + pw / 2 : k === nW ? px - pw / 2 : px, (WY0 + WY1) / 2, Z0); cg.add(pil); }
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(L, WY1 - WY0), new THREE.MeshStandardMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2 })); glass.position.set(0, (WY0 + WY1) / 2, Z0 - 0.17); cg.add(glass);
      for (let k = 0; k < nW; k++) { const sx = -L / 2 + pitch * (k + 0.5); const seat = rbm(2.4, 2.8, 1.2, sm("#3a6fb0", { roughness: 0.8 }), 0.2); seat.position.set(sx + 0.6, Y0 + 1.6, Z1 - 1.2); cg.add(seat); const sb = rbm(2.4, 1.0, 2.2, sm("#3a6fb0", { roughness: 0.8 }), 0.2); sb.position.set(sx + 0.6, Y0 + 0.8, Z1 - 2.2); cg.add(sb); }
      const il = new THREE.Mesh(new THREE.BoxGeometry(L - 2, 0.1, 0.8), sm("#fff", { emissive: "#fff6e0", emissiveIntensity: 1.2 })); il.position.set(0, Y1 - 0.15, (Z0 + Z1) / 2); cg.add(il);
      const pl = new THREE.PointLight("#fff1d6", 25, 18, 1.4); pl.position.set(0, Y1 - 1.5, (Z0 + Z1) / 2 + 0.8); cg.add(pl);
      for (const wx of [-L / 2 + 4, L / 2 - 4]) for (const wz of [Z0 + 0.4, Z1 - 0.4]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.4, 20), dark); wh.rotation.x = PI / 2; wh.position.set(wx, 0.9, wz); cg.add(wh); }
    }
    const nose = rbm(3, Y1 - Y0 - 0.6, Z1 - Z0, red, 1.0); nose.position.set(-L / 2 - 1.3, (Y0 + Y1) / 2 - 0.2, (Z0 + Z1) / 2); train.add(nose);
    const ws = rbm(0.2, 2.0, Z1 - Z0 - 1, sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), 0.1); ws.position.set(-L / 2 - 2.75, 6.0, (Z0 + Z1) / 2); train.add(ws);
    REF.trainZ0 = Z0; REF.trainY0 = Y0;
  }
}

// ---------------- lighting presets ----------------
function lightPreset(setName, mode) {
  const S = SETS[setName], x = S.userData.x;
  setMode(mode);
  for (const k in SETS) for (const L of SETS[k].userData.lamps) L.l.intensity = k === setName && L.modes.includes(mode) ? L.power : 0;
  scene.fog = null;
  if (setName === "street" || setName === "station") {
    const night = mode === "night";
    for (const s of SKIES) s.material.map = night ? SKYNIGHT : SKYDAY;
    GLASS.emissive.set(night ? "#ffc867" : "#000000"); GLASS.emissiveIntensity = night ? 0.9 : 0;
    if (night) {
      scene.background = new THREE.Color("#1d2c5a"); scene.fog = new THREE.Fog("#24356a", 70, 230);
      hemi.color.set("#93a8e6"); hemi.groundColor.set("#3a4a5a"); hemi.intensity = 1.2;
      key.intensity = 1.1; key.color.set("#b9c8ff"); key.position.set(x - 30, 50, 40); key.target.position.set(x, 0, 6);
      scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 1.1;
    } else {
      scene.background = new THREE.Color("#cfe3f2"); scene.fog = new THREE.Fog("#dfeaf4", 90, 260);
      hemi.color.set("#eef5ff"); hemi.groundColor.set("#8aa070"); hemi.intensity = 1.15;
      key.intensity = 2.5; key.color.set("#fff4e2"); key.position.set(x + 25, 45, 35); key.target.position.set(x, 0, 0);
      scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0;
    }
    return;
  }
  scene.background = new THREE.Color("#000000");
  if (mode === "night") { hemi.color.set("#8ea0d8"); hemi.groundColor.set("#3a3040"); hemi.intensity = 0.9; key.intensity = 0.8; key.color.set("#9fb4ff"); scene.environmentIntensity = 0.28; renderer.toneMappingExposure = 1.05; }
  else if (mode === "morning") { hemi.color.set("#fff0d8"); hemi.groundColor.set("#a08060"); hemi.intensity = 1.35; key.intensity = 2.1; key.color.set("#ffd7a0"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  else { hemi.color.set("#fffaf0"); hemi.groundColor.set("#a89078"); hemi.intensity = 1.4; key.intensity = 2.0; key.color.set("#fff2dc"); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05; }
  key.position.set(x + 10, 30, 22); key.target.position.set(x, 0, -2);
}

// ---------------- helpers for shots ----------------
const X = { street: 0, hosp: 300, house: 400, school: 500, station: 600 };
function put(ch, set, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(X[set] + x, y, z); ch.root.rotation.set(0, ry, 0); ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function sitOn(ch, chair, ry, s = 1, fwd = 0.25) {
  if (!chair.userData.seat) chair.userData.seat = seatOf(chair);
  const st = chair.userData.seat;
  ch.root.visible = true; ch.root.scale.setScalar(s); ch.scale = s; ch.root.rotation.set(0, ry, 0);
  ch.root.position.set(st.x + Math.sin(ry) * fwd, st.y + 0.47 * s - 2 * s, st.z + Math.cos(ry) * fwd);
  ch.legs[0].rotation.x = ch.legs[1].rotation.x = -PI / 2;
  return ch;
}
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z += -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z += 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = t * 7 * sp, a = Math.sin(p) * 0.6; ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.8; ch.arms[1].rotation.x = a * 0.8; ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.07; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function arms(ch, l, r) { if (l) ch.arms[0].rotation.set(l[0], l[1] || 0, l[2] || 0); if (r) ch.arms[1].rotation.set(r[0], r[1] || 0, r[2] || 0); }
function thin(ch, k) { ch.torso.scale.x = k; for (const a of ch.arms) a.position.x = Math.sign(a.position.x) * (0.5 + k * 1.0); for (const l of ch.legs) l.scale.x = 0.75 + 0.25 * k; }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 1.45; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function OTS(a, b, o) { return (u) => { const ha = headC(a), hb = headC(b); const dir = hb.clone().sub(ha).setY(0).normalize(); const right = V(dir.z, 0, -dir.x); const back = lerp(o.back, o.back1 ?? o.back, u); const pos = ha.clone().addScaledVector(dir, -back).addScaledVector(right, o.side || 0).add(V(0, o.up || 0.6, 0)); return { pos, look: hb.clone().add(V(0, o.ly || 0, 0)) }; }; }
function C(set, p0, l0, p1, l1) { const dx = X[set]; p1 = p1 || p0; l1 = l1 || l0; return (u) => ({ pos: V(p0[0] + dx, p0[1], p0[2]).lerp(V(p1[0] + dx, p1[1], p1[2]), u), look: V(l0[0] + dx, l0[1], l0[2]).lerp(V(l1[0] + dx, l1[1], l1[2]), u) }); }
const FX = { flash: 0, train: 0 };
// baby lying on its back; (cx,cy,cz) = centre of the bundle, yaw = direction the head points (0 = -z)
function babyAt(set, cx, cy, cz, yaw, face = { eyes: "happy", mouth: "smile", blush: true }) {
  const s = 0.4; baby.root.visible = true; baby.root.scale.setScalar(s); baby.scale = s;
  baby.root.rotation.order = "YXZ"; baby.root.rotation.set(-PI / 2 + 0.55, yaw, 0);
  const hx = -Math.sin(yaw), hz = -Math.cos(yaw), half = 2.6 * s;
  baby.root.position.set(X[set] + cx - hx * half, cy - 0.5 * s, cz - hz * half);
  baby.face(face);
}
// mom cradling the baby (mom standing or sitting at the given root); returns nothing
function cradle(ch, k = 0.8) { arms(ch, [-k, 0, 0.5], [-k, 0, -0.5]); }
function momInBed(lt, face, bface) {
  put(mom, "hosp", 2, 0, 0, 0); const top = REF.bedTop; mom.root.position.set(302, top + 0.3 - 2, REF.bedBox.min.z + 1.6);
  mom.legs[0].rotation.x = mom.legs[1].rotation.x = -PI / 2; mom.hips.rotation.x = -0.12;
  cradle(mom); mom.face(face || { eyes: "happy", mouth: "smile", blush: true }); mom.neck.rotation.x = 0.35;
  babyAt("hosp", 2, top + 1.35, REF.bedBox.min.z + 2.85, PI / 2, bface);
}
function dadHungry(lt, o = {}) {
  put(dad, "hosp", 5.2, 0, -1.6, -PI / 2 - 0.35); dad.extras.bib.visible = true; dad.extras.fork.visible = dad.extras.knife.visible = true;
  const r = o.raise ?? 1; arms(dad, [lerp(-0.3, -1.9, r), 0, 0.2], [lerp(-0.3, -1.9, r), 0, -0.2]);
  dad.face(o.face || { eyes: "sparkle", mouth: "grin", brows: "up" });
}

// ---------------- SHOTS ----------------
const SH = [];
function S(t, set, light, fov, cam, fn) { SH.push({ t, set, light, fov, cam, fn }); }
// P("words of the phrase", n) -> start time of the n-th occurrence of that word sequence
const nrm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’]/g, "'").replace(/[^a-z0-9']/gi, "").toLowerCase();
const NW = W.map((w) => nrm(w.w));
function P(ph, n = 1) { const q = ph.split(" ").map(nrm); let k = 0; for (let i = 0; i + q.length <= NW.length; i++) { if (q.every((x, j) => NW[i + j] === x) && ++k === n) return W[i].s - 0.12; } throw new Error("P " + ph + " " + n); }
const HAPPY = { eyes: "happy", mouth: "smile" }, SAD = { eyes: "sad", mouth: "frown", brows: "sad" };
const HUNGRY = { eyes: "sparkle", mouth: "grin", brows: "up" };
const AT = { kid: 0.72, teen: 0.86 };
const BZ = () => REF.bedBox.min.z;
// ---- family at the dining table: mom W, dad E, Albert S ----
function tableFamily(s = AT.teen, o = {}) {
  sitOn(mom, REF.chairW, PI / 2); sitOn(dad, REF.chairE, -PI / 2); sitOn(albert, REF.chairS, PI, s);
  if (o.thin) thin(dad, o.thin);
}

// ===== P1 — the rule =====
// 1 HOOK: mom with her newborn, dad ties his napkin and raises fork + knife
S(0, "hosp", "day", 44, C("hosp", [3.2, 6.4, 6.5], [2.6, 4.2, -5.6], [2.8, 5.8, 3.6], [2.4, 4.4, -6]), (lt) => {
  momInBed(lt); dadHungry(lt, { raise: eio(seg(lt, 0.4, 0.9)), face: lt < 1.2 ? { eyes: "wide", mouth: "o", brows: "up" } : HUNGRY });
});
// 2 "il le mange" — dad close, grinning, cutlery up
S(P("il le mange"), "hosp", "day", 40, F(dad, { d: 3.6, d1: 3.1, yaw: -0.5, dy: 0.1 }), (lt) => {
  momInBed(lt); dadHungry(lt, { raise: 0.75 }); dad.neck.rotation.y = Math.sin(lt * 5) * 0.08; idle(dad, lt);
});
// 3 "le jour même" — the baby, innocent smile
S(P("le jour meme"), "hosp", "day", 34, C("hosp", [5.6, 6.6, -4.4], [1.6, 4.2, -6.2], [5.0, 6.3, -4.8], [1.6, 4.2, -6.2]), (lt) => {
  momInBed(lt, null, { eyes: "happy", mouth: "laugh", blush: true });
});
// 4 "c'est pas de la méchanceté" — mom, sad loving smile
S(P("c'est pas de"), "hosp", "day", 38, F(mom, { d: 3.4, d1: 3.0, yaw: 0.3, dy: 0.25 }), (lt) => {
  momInBed(lt, { eyes: "happy", mouth: "smile", brows: "sad", tears: 0.35 });
});
// 5 "une faim terrible tombe sur les parents" — both parents' bellies growl
S(P("a la naissance"), "hosp", "day", 54, C("hosp", [1.6, 6.4, 5.6], [3.6, 4.0, -4.4], [1.8, 6.2, 4.8], [3.6, 4.0, -4.4]), (lt) => {
  momInBed(lt, { eyes: "squint", mouth: "wobble", brows: "sad" }); mom.neck.rotation.x = 0.1;
  put(dad, "hosp", 5.4, 0, -2.6, -PI / 2 + 0.3); dad.extras.bib.visible = true; arms(dad, [-0.7, 0, 0.6], [-0.7, 0, -0.6]); dad.hips.rotation.x = 0.15 + Math.sin(lt * 12) * 0.03;
  dad.face({ eyes: "squint", mouth: "wobble", brows: "sad" });
});
// 6 "ni le pain ni la viande" — dad eats bread and meat, still starving
S(P("ni le pain"), "house", "day", 40, F(dad, { d: 4.0, d1: 3.5, yaw: 0.5, dy: 0.35 }), (lt) => {
  REF.basket.visible = REF.breadPile.visible = true; sitOn(dad, REF.chairE, -PI / 2); dad.extras.bread.visible = true; dad.extras.bib.visible = true;
  arms(dad, [-1.2, 0, 0.3], [-1.9 + Math.sin(lt * 8) * 0.12, 0, -0.35]); talk(dad, lt, { eyes: "squint", mouth: "frown", brows: "sad" }, "open");
});
// 7 "elle ne s'arrête que quand l'enfant n'est plus là" — the empty crib
S(P("elle ne s'arrete"), "hosp", "night", 40, C("hosp", [-2.6, 7.2, 1.6], [-5.5, 2.6, -4.5], [-3.4, 6.6, -0.4], [-5.5, 2.6, -4.5]), () => {});
// 8 "un bébé ça nourrit ses parents pendant dix ans" — parents full and happy
S(P("un bebe ca nourrit ses"), "house", "day", 40, OTS(mom, dad, { back: 2.6, back1: 2.2, side: 1.3, up: 1.0, ly: -0.6 }), (lt) => {
  sitOn(mom, REF.chairW, PI / 2); sitOn(dad, REF.chairE, -PI / 2); for (const p of REF.plates) p.visible = false;
  for (const c of [mom, dad]) { arms(c, [-0.5, 0, 0.45], [-0.5, 0, -0.45]); c.face({ eyes: "happy", mouth: "grin", blush: true }); c.neck.rotation.x = -0.15; }
  dad.arms[1].rotation.x = -0.5 + Math.sin(lt * 6) * 0.15;
});
// 9 "le deuxième enfant, lui, on le garde" — mom cuddles the second baby
S(P("le deuxieme enfant"), "house", "day", 40, C("house", [10.8, 6.0, 9.6], [10.4, 3.8, 3.0], [10.6, 5.8, 8.6], [10.4, 3.8, 3.0]), (lt) => {
  put(mom, "house", 10.2, 0, 2.4, 0.3); cradle(mom, 1.15); mom.face({ eyes: "happy", mouth: "smile", blush: true }); mom.neck.rotation.x = 0.35; idle(mom, lt, 0.6);
  babyAt("house", 10.2 + Math.sin(0.3) * 1.5, 3.25, 2.4 + Math.cos(0.3) * 1.5, PI / 2 + 0.3, { eyes: "happy", mouth: "laugh", blush: true });
  put(dad, "house", 13.0, 0, 3.4, -PI / 2 + 0.4); dad.face(HAPPY); idle(dad, lt);
});
// 10 "le problème... plus personne n'a voulu de premier enfant" — a street of old people
S(P("le probleme"), "street", "day", 50, C("street", [6, 5.2, 14.5], [10, 2.8, 0], [10, 5.2, 14.5], [14, 2.8, 0]), (lt) => {
  put(old1, "street", 7 + lt * 0.6, 0.3, 1.0, PI / 2); walk(old1, lt, 0.5); old1.extras.cane.visible = true; old1.arms[1].rotation.x = -0.3; old1.face(HAPPY);
  put(old2, "street", 17 - lt * 0.5, 0.3, 2.2, -PI / 2); walk(old2, lt, 0.5); old2.extras.cane.visible = true; old2.arms[1].rotation.x = -0.3;
  put(morel, "street", 11, 0.3, -0.2, 0.3); idle(morel, lt);
});
// 11 "la maternité a fermé"
S(P("la maternite"), "street", "day", 46, C("street", [-6.0, 5.2, 9.0], [-8.4, 4.0, -7.5], [-6.4, 4.8, 7.4], [-8.4, 3.8, -7.5]), () => {});
// 12 "le marchand de jouets vend des cannes"
S(P("le marchand"), "street", "day", 40, C("street", [25.6, 4.0, 3.4], [25.4, 2.4, -7.4], [25.4, 3.6, 1.2], [25.4, 2.4, -7.4]), () => {});
// 13 "au premier rendez-vous" — the café date
S(P("et au premier"), "street", "day", 46, C("street", [33.6, 6.4, 4.6], [40.2, 3.0, -4.6], [34.2, 6.0, 3.8], [40.2, 3.0, -4.6]), (lt) => {
  sitOn(girl, REF.cafeChairL, PI / 2); sitOn(guy, REF.cafeChairR, -PI / 2);
  girl.face({ eyes: "happy", mouth: "smile", blush: true }); guy.face(HAPPY); arms(girl, [-0.6, 0, 0.2], [-0.6, 0, -0.2]); arms(guy, [-0.6, 0, 0.2], [-0.6, 0, -0.2]);
});
// 14 « Tu veux des enfants ? »
S(P("quand une fille"), "street", "day", 38, OTS(guy, girl, { back: 2.6, back1: 2.2, side: 1.4, up: 1.2, ly: -0.3 }), (lt) => {
  sitOn(girl, REF.cafeChairL, PI / 2); sitOn(guy, REF.cafeChairR, -PI / 2); arms(girl, [-1.1, 0, 0.2], [-1.1, 0, -0.2]); arms(guy, [-1.1, 0, 0.2], [-1.1, 0, -0.2]);
  if (lt > 0.4) talk(girl, lt, { eyes: "sparkle", mouth: "smile", blush: true }); else girl.face({ eyes: "sparkle", mouth: "smile", blush: true });
  return [{ who: girl, text: "Tu veux des enfants ?", at: 0.4, size: 46 }];
});
// 15 « Pourquoi ? T'as faim ? »
S(P("le garcon repond"), "street", "day", 38, OTS(girl, guy, { back: 2.6, back1: 2.2, side: -1.4, up: 1.2, ly: -0.3 }), (lt) => {
  sitOn(girl, REF.cafeChairL, PI / 2); sitOn(guy, REF.cafeChairR, -PI / 2); arms(girl, [-1.1, 0, 0.2], [-1.1, 0, -0.2]); arms(guy, [-1.1, 0, 0.2], [-1.4, 0, -0.1]);
  if (lt > 0.5) talk(guy, lt, { eyes: "wide", mouth: "o", brows: "up" }); else guy.face({ eyes: "wide", mouth: "o", brows: "up" });
  return [{ who: guy, text: "Pourquoi ? T'as faim ?", at: 0.5, size: 46 }];
});
// 16 "même le seul train qui sort de la ville"
S(P("meme le seul"), "station", "day", 50, C("station", [-30, 10, -1], [0, 3.5, 4], [-28, 10.4, -1.6], [4, 3.5, 4]), (lt) => {
  put(old2, "station", -6, 1.2, -4.5, PI / 2); old2.extras.cane.visible = true; idle(old2, lt);
});
// 17 "refuse les moins de 18 ans" — the sign
S(P("refuse les moins"), "station", "day", 38, C("station", [-4.6, 5.8, 6.2], [-6, 5.4, -1.3], [-5.2, 5.6, 4.4], [-6, 5.4, -1.3]), () => {});
// 18 "de toute façon, des moins de 18 ans il n'y en avait plus" — empty classroom
S(P("de toute facon"), "school", "day", 52, C("school", [9, 8.6, 10], [-2, 2.5, -4], [5, 8.0, 10], [-2, 2.5, -4]), () => {});
// 19 "sauf moi" — Albert pops in
S(P("sauf moi"), "street", "day", 40, C("street", [5.6, 4.4, 9.0], [5.6, 3.4, 1.0]), (lt) => {
  put(albert, "street", 5.6, 0.3, lerp(-1.6, 1.2, eout(seg(lt, 0, 0.35))), 0, AT.teen); albert.face({ eyes: "happy", mouth: "grin" });
  arms(albert, [0, 0, 0], [-2.6 + Math.sin(lt * 10) * 0.25, 0, -0.3]);
});
// 20 "je m'appelle Albert"
S(P("je m'appelle"), "street", "day", 36, F(albert, { d: 3.3, d1: 2.9, yaw: 0.25, dy: 0.15 }), (lt) => {
  put(albert, "street", 5.6, 0.3, 1.2, 0, AT.teen); talk(albert, lt, { eyes: "happy", mouth: "smile" }); idle(albert, lt); arms(albert, null, [-1.3, 0, 0.4]);
});
// 21 "je suis un premier enfant, et mes parents ne m'ont pas mangé" — family hug in front of the house
S(P("je suis un premier"), "street", "day", 44, C("street", [6.0, 5.8, 12.5], [6.0, 3.4, 0.6], [6.0, 5.4, 10.5], [6.0, 3.4, 0.6]), (lt) => {
  put(albert, "street", 6.0, 0.3, 1.4, 0, AT.teen); albert.face({ eyes: "happy", mouth: "grin", blush: true });
  put(mom, "street", 3.9, 0.3, 0.9, 0.5); put(dad, "street", 8.1, 0.3, 0.9, -0.5);
  arms(mom, null, [-1.2, 0, -0.9]); arms(dad, [-1.2, 0, 0.9], null); mom.face(HAPPY); dad.face(HAPPY); arms(albert, [-0.2, 0, -0.5], [-0.2, 0, 0.5]);
});

// ===== P2 — growing up, the warning =====
// 22 "personne n'a compris" — neighbours across the street, frowning
S(P("personne n'a compris"), "street", "day", 44, C("street", [9, 5.0, 9.5], [9, 3.4, 21], [10, 5.0, 10.5], [10, 3.4, 21]), (lt) => {
  put(morel, "street", 9.5, 0.3, 20.8, PI); put(old1, "street", 6.4, 0.3, 21.2, PI + 0.2); put(old2, "street", 12.8, 0.3, 21.0, PI - 0.2);
  for (const c of [morel, old1, old2]) { c.face({ eyes: "squint", mouth: "flat", brows: "angry" }); idle(c, lt, 0.5); }
  old1.extras.cane.visible = old2.extras.cane.visible = true; arms(morel, [-0.9, 0, 0.9], [-0.9, 0, -0.9]);
});
// 23 "les voisins nous regardaient de travers" — family walks past, neighbours stare
S(P("les voisins"), "street", "day", 48, C("street", [2, 5.6, 14], [6, 3.0, 0.5], [6, 5.6, 14], [10, 3.0, 0.5]), (lt) => {
  const x = 3 + lt * 1.8;
  put(mom, "street", x, 0.3, 0.6, PI / 2); put(albert, "street", x + 2.2, 0.3, 0.9, PI / 2, AT.kid); put(dad, "street", x + 4.4, 0.3, 0.6, PI / 2);
  for (const c of [mom, albert, dad]) { walk(c, lt, 0.8); c.face({ eyes: "open", mouth: "flat", look: [0, 0] }); }
  put(old1, "street", 12, 0.3, -2.2, -0.4); old1.extras.cane.visible = true; old1.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  put(old2, "street", 16, 0.3, -1.4, -0.7); old2.extras.cane.visible = true; old2.face({ eyes: "squint", mouth: "frown", brows: "angry" });
});
// 24 "à l'école, j'étais le seul élève"
S(P("a l'ecole"), "school", "day", 50, C("school", [8.5, 8.6, 9.5], [-0.5, 2.6, -3], [7.0, 8.0, 8.5], [-0.5, 2.6, -3]), (lt) => {
  sitOn(albert, REF.albertChair, PI, AT.kid); albert.face({ eyes: "open", mouth: "flat" }); arms(albert, [-1.3, 0, 0.1], [-1.3, 0, -0.1]);
  put(teacher, "school", -1.6, 0, -8.6, 0.2); teacher.extras.book.visible = true; arms(teacher, [-1.2, 0, 0.3], null); teacher.face(HAPPY);
});
// 25 "et la maîtresse faisait quand même l'appel" — Albert ? Présent !
S(P("et la maitresse"), "school", "day", 40, F(teacher, { d: 4.0, d1: 3.6, yaw: 0.2, dy: 0.2 }), (lt) => {
  sitOn(albert, REF.albertChair, PI, AT.kid); put(teacher, "school", -1.6, 0, -8.6, 0.2); teacher.extras.book.visible = true; arms(teacher, [-1.2, 0, 0.3], null);
  talk(teacher, lt, { eyes: "open", mouth: "smile" });
  return [{ who: teacher, text: "Albert ?", at: 0.2, size: 50 }];
});
S(P("mes parents eux") - 0.75, "school", "day", 40, F(albert, { d: 3.6, d1: 3.2, yaw: 0.15, dy: 0.3 }), (lt) => {
  sitOn(albert, REF.albertChair, PI, AT.kid); arms(albert, null, [-3.0, 0, -0.1]); albert.face({ eyes: "happy", mouth: "grin" });
  return [{ who: albert, text: "Présent !", at: 0.05, size: 50 }];
});
// 26 "mes parents, eux, me couvraient d'amour" — sofa cuddle
S(P("mes parents eux"), "house", "day", 54, C("house", [12.6, 7.8, 11.0], [6.0, 3.4, 3.4], [12.2, 7.6, 10.2], [6.0, 3.4, 3.4]), (lt) => {
  const st = seatOf(REF.sofa); const sy = st.y + 0.47 - 2;
  put(mom, "house", 6.2, sy, 1.6, PI / 2); put(dad, "house", 6.2, sy, 6.4, PI / 2); put(albert, "house", 6.4, st.y + 0.47 * AT.kid - 2 * AT.kid, 4.0, PI / 2, AT.kid);
  for (const c of [mom, dad, albert]) c.legs[0].rotation.x = c.legs[1].rotation.x = -PI / 2;
  arms(mom, null, [-1.3, 0, -1.0]); arms(dad, [-1.3, 0, 1.0], null); mom.face({ eyes: "happy", mouth: "smile", blush: true }); dad.face(HAPPY); albert.face({ eyes: "happy", mouth: "grin", blush: true });
  mom.neck.rotation.y = 0.3; dad.neck.rotation.y = -0.3;
});
// 27 "et à chaque anniversaire" — little Albert's birthday
S(P("et a chaque"), "house", "day", 50, C("house", [0, 7.4, -9.2], [0, 3.4, 1.5], [0, 7.0, -8.4], [0, 3.4, 1.5]), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 6; for (const p of REF.plates) p.visible = false; tableFamily(AT.kid);
  mom.face({ eyes: "happy", mouth: "laugh" }); dad.face({ eyes: "happy", mouth: "laugh" }); albert.face({ eyes: "sparkle", mouth: "grin" });
  arms(mom, [-1.6 + Math.sin(lt * 9) * 0.3, 0, 0], null); arms(dad, null, [-1.6 + Math.sin(lt * 9 + 1) * 0.3, 0, 0]);
});
// 28 "maman me répétait" + « Pour tes 18 ans... »
S(P("maman me repetait"), "house", "day", 38, F(mom, { d: 3.6, d1: 3.1, yaw: 0.3, dy: 0.2 }), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 6; for (const p of REF.plates) p.visible = false; tableFamily(AT.kid);
  talk(mom, lt, { eyes: "happy", mouth: "smile" }); arms(mom, null, [-1.4, 0, -0.2]);
  return [{ who: mom, text: "Pour tes 18 ans, on te fera une grosse surprise !", at: 1.3, size: 38 }];
});
// 29 « Promis ? »
S(P("promis"), "house", "day", 38, F(albert, { d: 3.4, d1: 3.0, yaw: -0.3, dy: 0.2 }), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 6; for (const p of REF.plates) p.visible = false; tableFamily(AT.kid);
  albert.face({ eyes: "sparkle", mouth: "o", brows: "up" }); arms(albert, [-1.4, 0, 0.3], [-1.4, 0, -0.3]);
  return [{ who: albert, text: "Promis ?", at: 0.1, size: 50 }];
});
// 30 « Promis. »
S(P("promis", 2), "house", "day", 38, F(mom, { d: 3.4, d1: 3.1, yaw: 0.35, dy: 0.2 }), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 6; for (const p of REF.plates) p.visible = false; tableFamily(AT.kid);
  mom.face({ eyes: "happy", mouth: "smile" }); mom.neck.rotation.x = 0.15 * Math.sin(lt * 6);
  return [{ who: mom, text: "Promis.", at: 0.1, size: 50 }];
});
// 31 "jusqu'au jour où monsieur Morel, le voisin d'en face"
S(P("jusqu'au jour"), "street", "day", 46, C("street", [-4, 5.2, 12], [6, 3.0, 1], [0, 5.2, 12], [8, 3.0, 1]), (lt) => {
  put(albert, "street", 2 + lt * 1.4, 0.3, 1.6, PI / 2, AT.teen); walk(albert, lt, 0.8); albert.face(HAPPY);
  put(morel, "street", 10.5, 0.3, 0.6, -PI / 2 + 0.3); morel.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); idle(morel, lt);
});
// 32 "m'a attrapé par la manche"
S(P("m'a attrape"), "street", "day", 40, C("street", [7.8, 5.0, 8.2], [8.6, 3.6, 1.2], [7.6, 4.8, 7.2], [8.6, 3.6, 1.2]), (lt) => {
  put(albert, "street", 7.4, 0.3, 1.6, PI / 2 - 0.4, AT.teen); albert.face({ eyes: "wide", mouth: "o", brows: "up" });
  put(morel, "street", 10.0, 0.3, 1.0, -PI / 2 + 0.3); morel.face({ eyes: "squint", mouth: "smirk", brows: "angry" });
  arms(morel, null, [lerp(-0.3, -1.45, eout(seg(lt, 0, 0.3))), 0, -0.25]); arms(albert, [-0.6, 0, -0.2], null);
});
// 33 « Tu sais pourquoi ils t'ont gardé ? »
S(P("tu sais pourquoi"), "street", "day", 36, OTS(albert, morel, { back: 3.4, back1: 3.0, side: 2.2, up: 1.4, ly: -0.2 }), (lt) => {
  put(albert, "street", 7.4, 0.3, 1.6, PI / 2 - 0.4, AT.teen); put(morel, "street", 10.0, 0.3, 1.0, -PI / 2 + 0.3); arms(morel, null, [-1.45, 0, -0.25]);
  talk(morel, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }); morel.neck.rotation.x = 0.2;
  return [{ who: morel, text: "Tu sais pourquoi ils t'ont gardé ?", at: 0.1, size: 42 }];
});
// 34 « Un bébé, ça nourrit 10 ans. »
S(P("un bebe ca nourrit dix"), "street", "day", 34, F(morel, { d: 3.4, d1: 3.0, yaw: -0.8, dy: 0.1 }), (lt) => {
  put(albert, "street", 7.4, 0.3, 1.6, PI / 2 - 0.4, AT.teen); put(morel, "street", 10.0, 0.3, 1.0, -PI / 2 + 0.3); arms(morel, null, [-1.45, 0, -0.25]);
  talk(morel, lt, { eyes: "squint", mouth: "smirk", brows: "angry" }); morel.neck.rotation.x = 0.25;
  return [{ who: morel, text: "Un bébé, ça nourrit 10 ans.", at: 0.1, size: 44 }];
});
// 35 « Un garçon de 18 ans, ça nourrit toute une vie. » — Albert scared
S(P("un garcon de"), "street", "day", 34, F(albert, { d: 3.2, d1: 2.7, yaw: -0.9, dy: 0.15 }), (lt) => {
  put(albert, "street", 7.4, 0.3, 1.6, PI / 2 - 0.4, AT.teen); put(morel, "street", 10.0, 0.3, 1.0, -PI / 2 + 0.3); arms(morel, null, [-1.45, 0, -0.25]);
  albert.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); talk(morel, lt, { eyes: "squint", mouth: "smirk", brows: "angry" });
  return [{ who: morel, text: "Un garçon de 18 ans, ça nourrit toute une vie.", at: 0.1, size: 40 }];
});
// 36 « Ils te gardent pour la grosse part. »
S(P("ils te gardent"), "street", "day", 32, F(morel, { d: 3.2, d1: 2.8, yaw: 0.6, dy: 0.1 }), (lt) => {
  put(albert, "street", 7.4, 0.3, 1.6, PI / 2 - 0.4, AT.teen); put(morel, "street", 10.0, 0.3, 1.0, -PI / 2 + 0.3);
  talk(morel, lt, { eyes: "squint", mouth: "grin", brows: "angry" }); morel.neck.rotation.x = 0.3;
  return [{ who: morel, text: "Ils te gardent pour la grosse part.", at: 0.1, size: 44 }];
});
// 37 "après ça, j'ai commencé à remarquer des choses" — Albert watches from the hall
S(P("apres ca"), "house", "day", 42, F(albert, { d: 3.6, d1: 3.0, yaw: 0.35, dy: 0.2 }), (lt) => {
  put(albert, "house", -12.2, 0, -5.0, PI / 2 + 0.3, AT.teen); albert.face({ eyes: "open", mouth: "flat", brows: "sad", look: [0.6, 0] }); idle(albert, lt);
});
// 38 "papa mangeait du pain toute la journée"
S(P("papa mangeait"), "house", "day", 40, F(dad, { d: 4.2, d1: 3.7, yaw: 0.6, dy: 0.4 }), (lt) => {
  REF.breadPile.visible = REF.basket.visible = true; sitOn(dad, REF.chairE, -PI / 2); thin(dad, 0.85); dad.extras.bread.visible = true;
  arms(dad, [-1.0, 0, 0.3], [-1.95 + Math.abs(Math.sin(lt * 5)) * 0.4, 0, -0.35]); talk(dad, lt, { eyes: "open", mouth: "flat", brows: "sad" }, "open");
});
// 39 "et pourtant, il maigrissait"
S(P("et pourtant"), "house", "day", 36, F(dad, { d: 3.6, d1: 3.0, yaw: 0.0, dy: 0.0 }), (lt) => {
  REF.breadPile.visible = true; sitOn(dad, REF.chairE, -PI / 2); thin(dad, lerp(0.8, 0.55, eio(seg(lt, 0, 1.2)))); dad.face({ eyes: "squint", mouth: "wobble", brows: "sad" });
  arms(dad, [-0.9, 0, 0.1], [-0.9, 0, -0.1]);
});
// 40 "maman ne touchait jamais à son assiette"
S(P("maman ne touchait"), "house", "day", 40, C("house", [2.6, 5.6, 1.6], [-4.4, 4.0, 0], [2.2, 5.5, 1.2], [-4.4, 4.0, 0]), (lt) => {
  REF.momFood.visible = true; REF.momFood.position.set(-2.0, REF.tableTop + 0.15, 0); sitOn(mom, REF.chairW, PI / 2); mom.face({ eyes: "open", mouth: "flat", brows: "sad", look: [0, 0.6] });
  arms(mom, [-0.9, 0, 0.1], [-0.9, 0, -0.1]);
});
// 41 « On a déjà mangé, mon chéri. »
S(P("on a deja"), "house", "day", 36, F(mom, { d: 3.4, d1: 3.0, yaw: -0.3, dy: 0.2 }), (lt) => {
  REF.momFood.visible = true; REF.momFood.position.set(-2.0, REF.tableTop + 0.15, 0); sitOn(mom, REF.chairW, PI / 2); sitOn(albert, REF.chairS, PI, AT.teen);
  talk(mom, lt, { eyes: "happy", mouth: "smile", brows: "sad" });
  return [{ who: mom, text: "On a déjà mangé, mon chéri.", at: 0.1, size: 44 }];
});
// 42 "à trois jours de mon anniversaire" — the calendar
S(P("a trois jours"), "house", "day", 34, C("house", [-9.6, 6.4, -8.2], [-14.6, 6.4, -8.6], [-10.6, 6.4, -8.4], [-14.6, 6.4, -8.6]), () => {});
// 43 "papa a ramené un sac énorme"
S(P("papa a ramene"), "house", "day", 46, C("house", [-4.0, 6.0, 9.4], [-11.6, 3.6, 5.6], [-4.8, 5.8, 9.0], [-11.0, 3.6, 5.6]), (lt) => {
  put(dad, "house", lerp(-14.4, -11.4, eio(seg(lt, 0, 1.2))), 0, 6.0, PI / 2); walk(dad, lt, 0.9); thin(dad, 0.6); dad.extras.bag.visible = true; arms(dad, null, [-0.1, 0, -0.35]);
  dad.face({ eyes: "open", mouth: "flat", brows: "sad" });
  put(albert, "house", -7.4, 0, 3.0, -PI / 2 - 0.5, AT.teen); albert.face({ eyes: "wide", mouth: "o", brows: "up" });
});
// 44 "à deux jours, maman m'a mesuré de la tête aux pieds avec un mètre ruban"
S(P("a deux jours"), "house", "day", 42, C("house", [-5.0, 5.8, 12.4], [-5.0, 3.2, 3.4], [-5.0, 5.6, 11.2], [-5.0, 3.2, 3.4]), (lt) => {
  put(albert, "house", -6.0, 0, 3.4, 0, AT.teen); albert.face({ eyes: "open", mouth: "flat", brows: "sad", look: [0.5, 0] });
  REF.tape.visible = true; REF.tape.position.set(400 - 4.6, 0, 4.15); REF.tape.scale.y = lerp(0.2, 1.0, eio(seg(lt, 0.4, 1.4)));
  put(mom, "house", -3.6, 0, 3.6, -PI / 2 + 0.3); arms(mom, [-1.3, 0, 0.1], [lerp(-1.9, -0.6, eio(seg(lt, 0.4, 1.4))), 0, -0.1]); mom.face({ eyes: "open", mouth: "flat", look: [0, 0.4] });
});
// 45 "et la veille, je les ai entendus chuchoter dans la cuisine" — Albert spies at night
S(P("et la veille"), "house", "night", 40, F(albert, { d: 3.2, d1: 2.8, yaw: -0.5, dy: 0.1 }), (lt) => {
  put(albert, "house", -13.2, 0, -5.4, PI / 2 + 0.25, AT.teen); albert.face({ eyes: "wide", mouth: "flat", brows: "sad", look: [0.7, 0] });
  put(mom, "house", -4.6, 0, -7.2, PI / 2 + 0.2); put(dad, "house", -2.0, 0, -7.0, -PI / 2 - 0.2); thin(dad, 0.55);
});
// 46 « Il faut que ce soit demain. »
S(P("il faut que"), "house", "night", 38, OTS(mom, dad, { back: 3.4, back1: 3.0, side: 2.8, up: 1.0, ly: -0.2 }), (lt) => {
  put(mom, "house", -4.6, 0, -7.2, PI / 2 + 0.2); put(dad, "house", -2.0, 0, -7.0, -PI / 2 - 0.2); thin(dad, 0.55);
  talk(dad, lt, { eyes: "open", mouth: "flat", brows: "sad" }); dad.neck.rotation.x = 0.25;
  return [{ who: dad, text: "Il faut que ce soit demain…", at: 0.1, size: 42 }];
});
// 47 « Après, on ne tiendra plus. »
S(P("apres on ne"), "house", "night", 36, F(mom, { d: 3.2, d1: 2.8, yaw: 0.45, dy: 0.15 }), (lt) => {
  put(mom, "house", -4.6, 0, -7.2, PI / 2 + 0.2); put(dad, "house", -2.0, 0, -7.0, -PI / 2 - 0.2); thin(dad, 0.55);
  talk(mom, lt, { eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.4 }); mom.neck.rotation.x = 0.2;
  return [{ who: mom, text: "Après, on ne tiendra plus.", at: 0.1, size: 44 }];
});
// 48 "ce soir-là, toute la rue était aux fenêtres"
S(P("ce soir-la"), "street", "night", 50, C("street", [26, 12, 17], [4, 2.0, -4], [24, 11, 16], [2, 2.0, -4]), (lt) => {
  put(old1, "street", -6.0, 0.3, 0.6, 0.4); old1.face({ eyes: "squint", mouth: "flat", brows: "angry" }); old1.extras.cane.visible = true;
  put(old2, "street", 14.6, 0.3, 0.6, -0.4); old2.face({ eyes: "squint", mouth: "flat", brows: "angry" }); old2.extras.cane.visible = true;
  put(girl, "street", 20.4, 0.3, 1.4, -0.6); girl.face({ eyes: "wide", mouth: "o" }); put(guy, "street", -1.6, 0.3, 1.2, 0.3); guy.face({ eyes: "squint", mouth: "flat" });
  put(teacher, "street", -10.4, 0.3, 1.0, 0.6); teacher.face({ eyes: "wide", mouth: "flat" });
});
// 49 "Morel, lui, avait carrément sorti sa chaise sur le trottoir"
S(P("morel lui"), "street", "night", 44, C("street", [5.0, 6.6, 13.0], [9.5, 3.4, 20.6], [5.6, 6.2, 14.2], [9.5, 3.4, 20.6]), (lt) => {
  sitOn(morel, REF.morelChair, PI); arms(morel, [-1.3, 0, 0.9], [-1.3, 0, -0.9]); morel.face({ eyes: "squint", mouth: "smirk", brows: "angry" }); idle(morel, lt);
});

// ===== P3 — the 18th birthday =====
// 50 "le matin de mes 18 ans... un gâteau, des bougies"
S(P("le matin"), "house", "morning", 50, C("house", [0, 7.4, -9.2], [0, 3.4, 1.5], [0, 7.0, -8.4], [0, 3.4, 1.5]), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 8; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 });
  albert.face({ eyes: "open", mouth: "flat", brows: "sad" }); mom.face(HAPPY); dad.face(HAPPY);
});
// 51 "des chansons" — parents sing
S(P("des chansons"), "house", "morning", 40, F(mom, { d: 3.8, d1: 3.3, yaw: 0.45, dy: 0.2 }), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 8; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 });
  talk(mom, lt, { eyes: "happy", mouth: "open" }, "open"); talk(dad, lt + 0.2, { eyes: "happy", mouth: "open" }, "open");
  arms(mom, [-1.5 + Math.sin(lt * 7) * 0.3, 0, 0], null); arms(dad, null, [-1.5 + Math.sin(lt * 7 + 1) * 0.3, 0, 0]);
});
// 52 "j'ai cru que Morel s'était trompé" — Albert relieved
S(P("j'ai cru"), "house", "morning", 36, F(albert, { d: 3.4, d1: 3.0, yaw: 0.2, dy: 0.2 }), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 8; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 });
  albert.face(lt < 0.6 ? { eyes: "open", mouth: "flat" } : { eyes: "happy", mouth: "smile", blush: true });
});
// 53 "puis maman m'a pris la main"
S(P("puis maman"), "house", "morning", 44, C("house", [-1.6, 6.4, -4.4], [-1.2, 3.4, 3.8], [-1.4, 6.2, -3.8], [-1.2, 3.4, 3.8]), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 8; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 });
  put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0; arms(mom, null, [lerp(-0.2, -1.1, eout(seg(lt, 0, 0.5))), 0, -0.4]); mom.face({ eyes: "happy", mouth: "smile", brows: "sad" });
  arms(albert, [-1.0, 0, 0.2], null);
});
// 54 « Ferme les yeux. C'est l'heure de la surprise. »
S(P("ferme les yeux"), "house", "morning", 36, OTS(albert, mom, { back: 2.6, back1: 2.2, side: -1.6, up: 1.3, ly: -0.3 }), (lt) => {
  REF.cake.visible = true; REF.cakeLight.intensity = 8; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 });
  put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0; arms(mom, null, [-0.7, 0, -0.4]); talk(mom, lt, { eyes: "happy", mouth: "smile", brows: "sad" });
  return [{ who: mom, text: "Ferme les yeux. C'est l'heure de la surprise.", at: 0.1, size: 40 }];
});
// 55 "là, j'ai compris"
S(P("la j'ai compris"), "house", "morning", 32, F(albert, { d: 3.0, d1: 2.5, yaw: 0.1, dy: 0.1 }), (lt) => {
  REF.cake.visible = true; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 }); put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0;
  albert.face(lt < 0.3 ? { eyes: "open", mouth: "flat" } : { eyes: "wide", mouth: "flat", brows: "sad" });
});
// 56 "j'ai fermé les yeux et j'ai dit : « Je sais ce que vous allez faire. »"
S(P("j'ai ferme"), "house", "morning", 34, F(albert, { d: 3.2, d1: 2.8, yaw: -0.2, dy: 0.15 }), (lt) => {
  REF.cake.visible = true; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 }); put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0;
  if (lt > 1.4) talk(albert, lt, { eyes: "closed", mouth: "smile", brows: "sad" }); else albert.face({ eyes: "closed", mouth: "flat", brows: "sad" });
  return [{ who: albert, text: "Je sais ce que vous allez faire.", at: 1.4, size: 42 }];
});
// 57 « Je vous aime quand même. »
S(P("je vous aime"), "house", "morning", 30, F(albert, { d: 2.8, d1: 2.4, yaw: 0.25, dy: 0.1 }), (lt) => {
  REF.cake.visible = true; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 }); put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0;
  talk(albert, lt, { eyes: "closed", mouth: "smile", brows: "sad", tears: 0.5 });
  return [{ who: albert, text: "Je vous aime quand même.", at: 0.05, size: 44 }];
});
// 58 "maman a éclaté en sanglots"
S(P("maman a eclate"), "house", "morning", 36, OTS(albert, mom, { back: 2.4, back1: 2.0, side: -1.5, up: 1.2, ly: -0.3 }), (lt) => {
  REF.cake.visible = true; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 }); put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0;
  mom.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: lerp(0.3, 1, seg(lt, 0, 1)) }); arms(mom, [-1.5, 0, 0.5], [-1.5, 0, -0.5]); mom.neck.rotation.x = 0.3 + Math.sin(lt * 14) * 0.04;
});
// 59 "quand j'ai rouvert les yeux, il n'y avait pas de couteau"
S(P("quand j'ai rouvert"), "house", "morning", 40, F(albert, { d: 3.4, d1: 3.0, yaw: -0.35, dy: 0.3 }), (lt) => {
  REF.cake.visible = true; for (const p of REF.plates) p.visible = false; tableFamily(AT.teen, { thin: 0.55 }); put(mom, "house", -2.6, 0, 3.6, PI / 2 - 0.15); mom.legs[0].rotation.x = mom.legs[1].rotation.x = 0; mom.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 1 });
  albert.face(lt < 0.4 ? { eyes: "closed", mouth: "flat" } : { eyes: "wide", mouth: "o", brows: "up", look: [-0.4, 0.4] });
});
// 60 "juste le gros sac, rempli de vêtements à ma taille"
S(P("il y avait le gros"), "house", "morning", 34, C("house", [-6.4, 6.2, 6.6], [-9.6, 2.0, 3.2], [-7.0, 5.6, 5.8], [-9.6, 2.0, 3.2]), () => {
  REF.bag.visible = true; REF.clothes.visible = true;
});
// 61 "et un billet de train" — dad holds out the ticket
S(P("et un billet"), "house", "morning", 34, F(dad, { d: 3.4, d1: 3.0, yaw: 0.3, dy: 0.1 }), (lt) => {
  put(dad, "house", -3.4, 0, 6.6, PI - 0.5); thin(dad, 0.55); dad.extras.ticket.visible = true; arms(dad, null, [-1.45, 0, -0.1]); dad.face({ eyes: "happy", mouth: "smile", brows: "sad", tears: 0.4 });
  put(albert, "house", -5.6, 0, 3.4, 0.6, AT.teen);
});
// 62 "papa avait les larmes aux yeux"
S(P("papa avait les"), "house", "morning", 30, F(dad, { d: 2.9, d1: 2.5, yaw: -0.15, dy: 0.1 }), (lt) => {
  put(dad, "house", -3.4, 0, 6.6, PI - 0.5); thin(dad, 0.55); dad.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: lerp(0.3, 0.9, seg(lt, 0, 1)) });
});
// 63 "la faim s'arrête quand l'enfant n'est plus là" — family hug
S(P("la faim s'arrete"), "house", "morning", 44, C("house", [-1.0, 6.2, 12.0], [-4.4, 3.4, 4.6], [-1.6, 6.0, 10.6], [-4.4, 3.4, 4.6]), (lt) => {
  put(albert, "house", -4.4, 0, 4.6, 0, AT.teen); albert.face({ eyes: "closed", mouth: "smile", tears: 0.5 }); arms(albert, [-1.3, 0, -0.6], [-1.3, 0, 0.6]);
  put(mom, "house", -6.2, 0, 5.4, 0.9); arms(mom, null, [-1.4, 0, -0.9]); mom.face({ eyes: "closed", mouth: "wobble", brows: "sad", tears: 0.9 });
  put(dad, "house", -2.6, 0, 5.4, -0.9); thin(dad, 0.55); arms(dad, [-1.4, 0, 0.9], null); dad.face({ eyes: "closed", mouth: "smile", brows: "sad", tears: 0.7 });
});
// 64 "personne n'a jamais dit qu'il fallait le manger"
S(P("personne n'a jamais"), "house", "morning", 36, F(mom, { d: 3.2, d1: 2.9, yaw: -0.6, dy: 0.25 }), (lt) => {
  put(albert, "house", -4.4, 0, 4.6, 0, AT.teen); arms(albert, [-1.3, 0, -0.6], [-1.3, 0, 0.6]);
  put(mom, "house", -6.2, 0, 5.4, 0.9); arms(mom, null, [-1.4, 0, -0.9]); mom.face({ eyes: "happy", mouth: "smile", brows: "sad", tears: 0.8 });
  put(dad, "house", -2.6, 0, 5.4, -0.9); thin(dad, 0.55); arms(dad, [-1.4, 0, 0.9], null);
});
// 65 "ça faisait 18 ans qu'il mourait de faim" — dad, starving, looks at bread
S(P("ca faisait"), "house", "night", 36, F(dad, { d: 3.4, d1: 2.9, yaw: 0.35, dy: 0.1 }), (lt) => {
  REF.basket.visible = true; sitOn(dad, REF.chairE, -PI / 2); thin(dad, 0.55); dad.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); arms(dad, [-0.6, 0, 0.6], [-0.6, 0, -0.6]);
});
// 66 "18 ans qu'ils attendaient que j'aie l'âge de prendre ce train" — at the station
S(P("18 ans qu'ils"), "station", "day", 46, C("station", [2.0, 7.6, -9.4], [2.0, 3.4, -0.6], [2.0, 7.2, -8.6], [2.0, 3.4, -0.6]), (lt) => {
  put(albert, "station", 2.0, 1.2, -0.6, PI, AT.teen); albert.face({ eyes: "open", mouth: "flat", brows: "sad" }); REF.bag.visible = false;
  put(mom, "station", -0.3, 1.2, -3.4, 0.45); put(dad, "station", 4.4, 1.2, -3.4, -0.45); thin(dad, 0.55);
  mom.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.6 }); dad.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.5 });
});
// 67 « Et surtout, mon chéri, ne reviens jamais. »
S(P("et surtout"), "station", "day", 36, F(mom, { d: 3.2, d1: 2.8, yaw: -0.75, dy: 0.15 }), (lt) => {
  put(albert, "station", 2.0, 1.2, -0.6, PI, AT.teen); put(mom, "station", 0.6, 1.2, -3.4, 0.35); put(dad, "station", 3.5, 1.2, -3.4, -0.35); thin(dad, 0.55);
  talk(mom, lt, { eyes: "sad", mouth: "smile", brows: "sad", tears: 0.8 }); arms(mom, null, [-1.2, 0, -0.3]);
  return [{ who: mom, text: "Et surtout, mon chéri… ne reviens jamais.", at: 0.1, size: 40 }];
});
// 68 "sur le quai, Morel criait que c'était du gâchis"
S(P("sur le quai"), "station", "day", 40, F(morel, { d: 3.8, d1: 3.2, yaw: 0.3, dy: 0.1 }), (lt) => {
  put(morel, "station", -12, 1.2, -3.6, 0.6); arms(morel, [-2.6 + Math.sin(lt * 9) * 0.3, 0, 0.3], [-2.6 + Math.sin(lt * 9 + 1) * 0.3, 0, -0.3]);
  talk(morel, lt, { eyes: "squint", mouth: "open", brows: "angry" }, "open");
  return [{ who: morel, text: "Quel gâchis !", at: 0.2, size: 50 }];
});
// 69 "moi, je regardais mes parents par la fenêtre" — Albert in the train
S(P("moi je regardais"), "station", "day", 38, C("station", [4.8, 5.6, -1.2], [4.8, 5.0, 6.0], [4.6, 5.4, -0.2], [4.8, 5.0, 6.0]), (lt) => {
  put(albert, "station", 4.8, REF.trainY0 + 0.15, 5.0, PI, AT.teen); albert.face({ eyes: "sad", mouth: "smile", brows: "sad", tears: 0.5 }); arms(albert, null, [-1.4, 0, 0]);
});
// 70 "quand le train a démarré" — parents on the platform, train pulls out
S(P("quand le train"), "station", "day", 46, C("station", [-2, 5.0, -9.6], [6, 4.0, 4.0], [-1.4, 5.0, -9.2], [8, 4.0, 4.0]), (lt) => {
  REF.train.position.x = lerp(0, 9, seg(lt, 0, 1.4) ** 2); put(albert, "station", 4.8 + REF.train.position.x, REF.trainY0 + 0.15, 5.0, PI, AT.teen); arms(albert, null, [-2.6 + Math.sin(lt * 9) * 0.3, 0, 0]);
  put(mom, "station", 3.0, 1.2, -1.2, 0.3); put(dad, "station", 5.4, 1.2, -1.4, 0.1); thin(dad, 0.55); dad.extras.bread.visible = true;
  arms(mom, null, [-2.6 + Math.sin(lt * 8) * 0.3, 0, -0.2]); arms(dad, [-2.5 + Math.sin(lt * 8 + 1) * 0.3, 0, 0.2], [-0.4, 0, 0]);
});
// 71 "papa a mordu dans son pain"
S(P("papa a mordu"), "station", "day", 34, F(dad, { d: 3.2, d1: 2.8, yaw: -0.3, dy: 0.1 }), (lt) => {
  REF.train.position.x = 20; put(mom, "station", 3.0, 1.2, -1.2, 0.3); put(dad, "station", 5.4, 1.2, -1.4, 0.1); thin(dad, 0.55); dad.extras.bread.visible = true;
  arms(dad, null, [lt < 0.9 ? -2.25 : -0.9, 0, lt < 0.9 ? -0.55 : -0.2]); dad.face(lt < 0.5 ? { eyes: "closed", mouth: "open" } : { eyes: "closed", mouth: "flat" });
});
// 72 "pour la première fois depuis 18 ans, il a souri. Il n'avait plus faim."
S(P("et pour la premiere"), "station", "day", 34, F(dad, { d: 3.4, d1: 2.9, yaw: 0.25, dy: 0.15 }), (lt) => {
  REF.train.position.x = 30; put(mom, "station", 3.0, 1.2, -1.2, 0.3); put(dad, "station", 5.4, 1.2, -1.4, 0.1); thin(dad, lerp(0.55, 0.75, seg(lt, 1.5, 2)));
  dad.extras.bread.visible = true; arms(dad, null, [-0.8, 0, -0.2]); dad.face(lt < 1.8 ? { eyes: "open", mouth: "flat", brows: "sad", tears: 0.4 } : { eyes: "happy", mouth: "smile", tears: 0.6, blush: true });
  arms(mom, [-0.2, 0, 0], null); mom.face({ eyes: "happy", mouth: "smile", tears: 0.6 });
});
// 73 "dans ma ville, les parents mangent leur premier enfant" — the train leaves
S(P("dans ma ville", 2), "station", "day", 48, C("station", [-14, 7.0, -10], [12, 3.0, 2.0], [-18, 9.0, -13], [20, 3.0, 2.0]), (lt) => {
  REF.train.position.x = 34 + lt * 8; put(mom, "station", 3.0, 1.2, -1.2, 0.3); put(dad, "station", 5.4, 1.2, -1.4, 0.1); thin(dad, 0.75);
  arms(mom, null, [-2.6 + Math.sin(lt * 6) * 0.3, 0, -0.2]); arms(dad, [-0.4, 0, 0.6], null); mom.face(HAPPY); dad.face(HAPPY);
});
// 74 "les miens ont préféré ne plus jamais me revoir" — Albert at the window, smiling through tears
S(P("les miens"), "station", "day", 40, C("station", [60.5, 5.8, -1.6], [57.2, 5.0, 5.0], [63.0, 6.6, -4.2], [60.4, 5.0, 5.0]), (lt, d) => {
  REF.train.position.x = 52 + lt * 1.5; put(albert, "station", 56.8 + lt * 1.5, REF.trainY0 + 0.15, 5.0, PI + 0.3, AT.teen); albert.face({ eyes: "happy", mouth: "smile", brows: "sad", tears: 0.6 });
  arms(albert, null, [-2.6 + Math.sin(lt * 7) * 0.25, 0, 0]); FX.flash = 0.35 * eio(seg(lt / d, 0.6, 0.4));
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
  for (const k of ['cake','basket','breadPile','momFood','bag','tape']) REF[k].visible = false; REF.clothes.visible = false; REF.cakeLight.intensity = 0; for (const p of REF.plates) p.visible = true;
  REF.train.position.x = 0; thin(dad, 1); baby.root.rotation.order = 'XYZ'; FX.flash = 0;
  lightPreset(sh.set, sh.light);
  const res = sh.fn(lt, d) || [];
  const solids = SETS[sh.set].userData.solids;
  const vis = CH.filter((c) => c.root.visible);
  for (const ch of vis) { ch.root.updateMatrixWorld(true); }
  const bodyBox = (c) => [new THREE.Box3().setFromObject(c.torso), new THREE.Box3().setFromObject(c.head.children
[0])];
  for (const ch of vis) if (ch !== baby && !ch.noCollide) resolveLimbs(ch, [...solids, ...vis.filter((o) => o !== ch && o !== baby).flatMap(bodyBox)]);
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  key.target.updateMatrixWorld();
  if (sh.set === 'hosp') REF.mobile.rotation.y = t * 0.6; for (const f of REF.flames) f.scale.y = 1.6 + Math.sin(t * 17 + f.position.x * 9) * 0.3;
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
window.__dbg = { SH, DUR, REF, SETS, CH, THREE, ready: () => ready, box: (o) => { const b = new THREE.Box3().setFromObject(o); return [b.min.toArray().map((v) => +v.toFixed(2)), b.max.toArray().map((v) => +v.toFixed(2))]; } };
(async () => {
  await buildSets();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
