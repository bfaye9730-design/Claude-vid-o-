// EPISODE "LA VILLE DES ABONNÉS" (FR) — narrated story. In this town every resident is a subscriber:
// subscribe -> a house pops out of the ground with your name; unsubscribe -> you vanish mid-sentence ("pouf").
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, eio, eout, rng, tree } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex, planks } from "./world.js";

const { W, cue, DUR } = window.EP;
const c = cue;
const KEEP_CASE = new Set(["tom", "sami", "monsieur", "fontaine"]);

// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const skyTex = (dusk) => cvTex(256, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  if (dusk) { s.addColorStop(0, "#3b3f8f"); s.addColorStop(0.45, "#c86a9a"); s.addColorStop(0.75, "#ff9a5a"); s.addColorStop(1, "#ffd08a"); }
  else { s.addColorStop(0, "#3d8de0"); s.addColorStop(0.6, "#8cc8f5"); s.addColorStop(1, "#d6f0ff"); }
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = dusk ? "rgba(255,210,200,0.55)" : "rgba(255,255,255,0.92)";
  for (const [x, y, k] of [[40, 70, 1], [180, 130, 0.8], [110, 220, 0.7], [220, 40, 0.6]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + i * 14 * k, y + Math.sin(i * 2) * 6 * k, (14 + (i % 2) * 6) * k, 0, 7); g.fill(); }
});
const SKY = { day: skyTex(false), dusk: skyTex(true) };
scene.background = SKY.day;
scene.fog = new THREE.Fog("#cfe9ff", 140, 320);
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 800);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.6;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
composer.addPass(gtao);
composer.addPass(new OutputPass());

const hemi = new THREE.HemisphereLight("#eaf6ff", "#5a8a4a", 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight("#fff3dc", 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 });
scene.add(sun); scene.add(sun.target);

const rbm = (w, h, d, m, r = 0.08) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); x.castShadow = x.receiveShadow = true; return x; };
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const FONT = "Montserrat, sans-serif";
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const letter = (txt, bg, col, y = 128) => (g, w, h) => { g.fillStyle = bg; g.beginPath(); g.arc(w / 2, y, 52, 0, 7); g.fill(); g.fillStyle = col; g.font = `900 70px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, y + 3); };

// ---------------- characters ----------------
// Tom (narrator, resident n°7): brown spiky hair, orange hoodie with a "7", blue jeans.
const tom = makeChar({ skin: "#f2c8a0", hair: "spiky", hairColor: "#5b3421", shirtColor: "#ff7a3d", sleeves: "long", pants: "#3a5a9a", shoes: "#ffffff", seed: 41, shirt: letter("7", "#fff", "#ff7a3d") });
// Sami (best friend): curly hair, purple jacket with an "S".
const sami = makeChar({ skin: "#6b4128", hair: "curly", hairColor: "#111111", shirtColor: "#8e63d6", sleeves: "long", pants: "#2c2c35", shoes: "#e8463c", seed: 42, shirt: letter("S", "#ffd84d", "#5a2fa0") });
// The mayor: grey slick hair, glasses, moustache, burgundy suit, tricolour sash.
const mayor = makeChar({ skin: "#f0bf98", hair: "slick", hairColor: "#cfcfcf", glasses: true, shirtColor: "#7a1f3d", sleeves: "long", pants: "#4a1426", shoes: "#1a1a1a", seed: 43,
  shirt: (g, w, h) => {
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 46, 0); g.lineTo(w / 2 + 46, 0); g.lineTo(w / 2, h * 0.42); g.fill();
    g.fillStyle = "#c81e2b"; g.beginPath(); g.moveTo(w / 2 - 12, 8); g.lineTo(w / 2 + 12, 8); g.lineTo(w / 2 + 16, h * 0.4); g.lineTo(w / 2, h * 0.47); g.lineTo(w / 2 - 16, h * 0.4); g.fill();
    g.save(); g.translate(w / 2, h / 2); g.rotate(0.72); for (const [k, col] of [[-1, "#1f4fbf"], [0, "#ffffff"], [1, "#d8202f"]]) { g.fillStyle = col; g.fillRect(-w, k * 16 - 8, 2 * w, 16); } g.restore();
  } });
{ const m = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.14, 0.12, 2, 0.05), sm("#9a9a9a")); m.position.set(0, 0.5, 0.66); mayor.head.add(m); }
// The baker: white shirt, pink apron, chef hat.
const baker = makeChar({ skin: "#e0ac7e", hair: "short", hairColor: "#7a4b2a", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#333a48", shoes: "#ffffff", seed: 44,
  shirt: (g, w, h) => { g.fillStyle = "#ff8fbf"; rr(g, w * 0.22, h * 0.32, w * 0.56, h * 0.7, 18); g.fill(); g.fillRect(w * 0.3, 0, 14, h * 0.34); g.fillRect(w * 0.7 - 14, 0, 14, h * 0.34); } });
{ const hat = new THREE.Group(); const m = sm("#ffffff", { roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.5, 32), m); b.position.y = 1.36; hat.add(b);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), m); p.scale.set(1, 0.5, 1); p.position.y = 1.72; hat.add(p);
  hat.traverse((x) => { if (x.isMesh) x.castShadow = true; }); baker.head.add(hat); }
// baguette (held by the baker, then by Tom)
const bagMesh = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 2.6, 6, 16), sm("#d79a52", { roughness: 0.7 })); m.castShadow = true; g.add(m);
  for (let k = -1; k <= 1; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.12), sm("#f3d39a")); s.position.set(0.18, k * 0.7, 0); s.rotation.z = 0.5; g.add(s); } return g; };
for (const ch of [baker, tom]) { const b = bagMesh(); b.position.set(0, -1.85, 0.35); b.rotation.x = Math.PI / 2; ch.arms[1].add(b); ch.extras.bag = b; }
// Emma pops out of the new house; two neighbours; walkers; the crowd.
const emma = makeChar({ skin: "#f6d2b4", hair: "long", hairColor: "#f2bd4b", lashes: true, shirtColor: "#ff8fbf", sleeves: "short", pants: "#6fa8e8", shoes: "#fff", seed: 45 });
const n1 = makeChar({ skin: "#c68a5e", hair: "short", hairColor: "#2b1a10", shirtColor: "#46b45a", sleeves: "long", pants: "#4a3f35", shoes: "#222", seed: 46 });
const n2 = makeChar({ skin: "#f0bf98", hair: "bun", hairColor: "#c8502a", lashes: true, shirtColor: "#5bc0ff", sleeves: "short", pants: "#333a48", shoes: "#fff", seed: 47 });
const SKINS = ["#f2c8a0", "#e0ac7e", "#8a5a3c", "#f6d2b4", "#c68a5e", "#6b4128", "#f0bf98"];
const HAIRC = ["#1d1d22", "#f2bd4b", "#5b3421", "#c8502a", "#111111", "#7a4b2a", "#e9e2d0", "#2b1a10"];
const SHIRTS = ["#2f6fe0", "#ff8fbf", "#46b45a", "#f3c623", "#8e63d6", "#ff7a3d", "#2aa6a0", "#e8463c", "#ffffff", "#5bc0ff", "#b7e36a", "#ff5fa8", "#ffd84d", "#6f7cff", "#3fcf9a"];
const PANTS = ["#333a48", "#6fa8e8", "#2c2c35", "#3a5a9a", "#4a3f35", "#2b3a4a", "#5a4a8a"];
const HAIRS = ["spiky", "pigtails", "short", "curly", "long", "bun", "slick"];
const CROWD = [];
for (let i = 0; i < 30; i++) {
  const hair = HAIRS[(i * 3) % HAIRS.length], girl = ["pigtails", "long", "bun"].includes(hair);
  CROWD.push(makeChar({ skin: SKINS[(i * 5) % SKINS.length], hair, hairColor: HAIRC[(i * 7) % HAIRC.length], bow: ["#ff4f9a", "#5bc0ff", "#ffd84d"][i % 3], lashes: girl,
    shirtColor: SHIRTS[i % SHIRTS.length], sleeves: i % 2 ? "short" : "long", pants: PANTS[(i * 3) % PANTS.length], shoes: ["#fff", "#222", "#e8463c"][i % 3], seed: 60 + i,
    shirt: i % 3 === 0 ? (g, w, h) => { g.fillStyle = "rgba(255,255,255,0.35)"; for (let k = 0; k < 5; k++) g.fillRect(0, 30 + k * 46, w, 16); } : null }));
}
const WALKERS = CROWD.slice(20, 26);
const CH = [tom, sami, mayor, baker, emma, n1, n2, ...CROWD];
for (const ch of CH) scene.add(ch.root);

// ---------------- town ----------------
const REF = { houses: [], drops: [], puffs: [], splash: [] };
const H_W = 8, H_H = 5.6;
function houseFront(wall, name, kind) {
  return cvTex(512, 360, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,0.05)"; for (let y = 18; y < h; y += 24) g.fillRect(0, y, w, 3);
    if (kind === "bakery") {
      g.fillStyle = "#8a4b2a"; g.fillRect(0, h - 26, w, 26);
      g.fillStyle = "#bfe3ff"; rr(g, 30, 140, 280, 180, 10); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 10; g.stroke();
      for (let i = 0; i < 5; i++) { g.fillStyle = "#d79a52"; rr(g, 50 + i * 50, 250 + (i % 2) * 18, 34, 54, 16); g.fill(); }
      g.fillStyle = "#e9a95a"; g.beginPath(); g.ellipse(120, 205, 60, 16, 0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(230, 210, 60, 16, -0.1, 0, 7); g.fill();
      g.fillStyle = "#7a4b2a"; rr(g, 360, 150, 110, 196, 8); g.fill(); g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(450, 250, 7, 0, 7); g.fill();
      g.fillStyle = "#fff6e0"; rr(g, 60, 26, 392, 72, 14); g.fill(); g.strokeStyle = "#8a4b2a"; g.lineWidth = 6; g.stroke();
      g.fillStyle = "#8a4b2a"; g.font = `900 48px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BOULANGERIE", w / 2, 64);
      return;
    }
    for (const x of [44, 360]) { g.fillStyle = "#fff"; rr(g, x - 8, 112, 124, 112, 8); g.fill(); g.fillStyle = "#9fd6ff"; g.fillRect(x, 120, 108, 96); g.fillStyle = "#fff"; g.fillRect(x + 50, 120, 8, 96); g.fillRect(x, 164, 108, 8);
      g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(x + 8, 210); g.lineTo(x + 40, 124); g.lineTo(x + 56, 124); g.lineTo(x + 24, 210); g.fill(); }
    g.fillStyle = "#fff"; rr(g, 196, 156, 120, 204, 10); g.fill(); g.fillStyle = kind || "#b5443a"; rr(g, 206, 166, 100, 194, 8); g.fill();
    g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(290, 268, 7, 0, 7); g.fill();
    g.fillStyle = "#fff"; rr(g, 166, 50, 180, 70, 12); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#222"; g.font = `900 ${name.length > 5 ? 40 : 48}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, w / 2, 87);
  });
}
function makeHouse(o) {
  const grp = new THREE.Group(); const body = new THREE.Group(); grp.add(body);
  const wallM = sm(o.wall, { roughness: 0.8 });
  const b = rbm(H_W, H_H, 8, wallM, 0.1); b.position.y = H_H / 2; body.add(b);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(H_W - 0.1, H_H - 0.1), new THREE.MeshStandardMaterial({ map: houseFront(o.wall, o.name || "", o.kind || o.door), roughness: 0.8 }));
  front.position.set(0, H_H / 2, 4.02); body.add(front);
  const sh = new THREE.Shape(); sh.moveTo(-H_W / 2 - 0.6, 0); sh.lineTo(H_W / 2 + 0.6, 0); sh.lineTo(0, 3.2); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 8.8, bevelEnabled: false }); rg.translate(0, 0, -4.4);
  const roof = new THREE.Mesh(rg, sm(o.roof, { roughness: 0.55 })); roof.position.y = H_H; roof.castShadow = roof.receiveShadow = true; body.add(roof);
  const ch = rbm(0.9, 1.8, 0.9, sm("#8a6a5a")); ch.position.set(2.2, H_H + 2.2, -1.5); body.add(ch);
  if (o.kind === "bakery") {
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(H_W, 1.8), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: cvTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#fff" : "#e8463c"; g.fillRect(i * 32, 0, 32, h); } }) }));
    aw.position.set(0, 3.0, 4.75); aw.rotation.x = 0.75; aw.castShadow = true; body.add(aw);
  }
  grp.position.set(o.x, 0, o.z); grp.rotation.y = o.x > 0 ? -Math.PI / 2 : Math.PI / 2;
  scene.add(grp);
  return { grp, body, ...o };
}
function buildTown() {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#6cc24a"; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "#79cf55" : "#5fb33f"; g.fillRect(r() * w, r() * h, 3, 6); } }, [90, 90]), roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 160), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(128, 512, (g, w, h) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 600; i++) { g.fillStyle = r() > 0.5 ? "#53565e" : "#42454c"; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = "#ffd84d"; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 3, y, 6, 34); g.fillStyle = "#fff"; g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h); }, [1, 8]) }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -35); road.receiveShadow = true; scene.add(road);
  for (const s of [-1, 1]) { const sw = rbm(3, 0.25, 160, sm("#d6d6d2", { roughness: 0.85 }), 0.05); sw.position.set(s * 6.5, 0.12, -35); scene.add(sw); }
  // houses: [x, z, wall, roof, name, rises-at, door]
  const NAMES = ["NOAH", "INÈS", "ADAM", "JADE", "LÉO", "ZOÉ", "YANIS", "MILA", "NATHAN", "ROSE", "LUCAS"];
  const walls = ["#f4e3c4", "#cfe3f7", "#f7d0d8", "#e3f2cf", "#fff3b0", "#e7d6f7", "#ffd9b8"], roofs = ["#c0504d", "#4d6fc0", "#7a4d9e", "#9e6b4d", "#3f8f5a", "#d9733f"];
  let k = 0;
  for (const z of [20, 6, -8, -22, -36, -50, -64]) for (const x of [-15, 15]) {
    let o = { x, z, wall: walls[k % walls.length], roof: roofs[k % roofs.length], name: NAMES[k % NAMES.length], door: ["#b5443a", "#3f6fb5", "#3f8f5a"][k % 3] };
    if (x === -15 && z === -8) o = { ...o, kind: "bakery", wall: "#fbe8cf", roof: "#8a4b2a", name: "" };
    if (x === 15 && z === 6) o = { ...o, name: "EMMA", wall: "#cfe3f7", roof: "#4d6fc0", rise: "boum1" };
    if (x === 15 && z === -22) o = { ...o, name: "TOM", wall: "#ffd9b8", roof: "#c0504d", keep: true };
    if (x === -15 && z === -36) o = { ...o, name: "LINA", rise: "trois", rk: 0 };
    if (x === -15 && z === -50) o = { ...o, name: "ENZO", rise: "trois", rk: 1 };
    if (x === 15 && z === -50) o = { ...o, name: "MAËL", rise: "trois", rk: 2 };
    REF.houses.push(makeHouse(o)); k++;
  }
  // trees + lamps along the sidewalks
  let s = 0;
  for (const z of [13, -1, -15, -29, -43, -57]) for (const x of [-9.6, 9.6]) { if (x > 0 && z === 13) continue; const t = tree(1.15, 3 + s++); t.position.set(x, 0, z); scene.add(t); }
  for (const z of [27, -22, -71]) for (const x of [-8.2, 8.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 10), sm("#3a3f4a")); p.position.set(x, 3.5, z); p.castShadow = true; scene.add(p); const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), sm("#fff7d0", { emissive: "#ffe9a0", emissiveIntensity: 0.6 })); l.position.set(x, 7.1, z); scene.add(l); }
  // Tom's mailbox "7"
  const mb = new THREE.Group(); const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.6, 0.25), sm("#fff")); post.position.y = 1.3; mb.add(post);
  const box = rbm(1.1, 0.8, 0.8, new THREE.MeshStandardMaterial({ map: cvTex(128, 96, (g, w, h) => { g.fillStyle = "#e8463c"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("7", w / 2, h / 2 + 3); }) }), 0.15); box.position.y = 2.9; mb.add(box);
  mb.position.set(9.2, 0, -19.5); mb.rotation.y = -Math.PI / 2; scene.add(mb);
  // ---- town square ----
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(50, 44), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(256, 256, (g, w, h) => { const s = 32; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#e9dcc6" : "#ddcdb2"; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = "#c9b897"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }, [8, 8]) }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, -98); plaza.receiveShadow = true; scene.add(plaza);
  // town hall
  const hall = new THREE.Group(); hall.position.set(0, 0, -121);
  const hb = rbm(36, 15, 9, sm("#f2ead8", { roughness: 0.8 }), 0.1); hb.position.y = 7.5; hall.add(hb);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(36, 15), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(1024, 426, (g, w, h) => {
    g.fillStyle = "#f2ead8"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#2f4f93"; rr(g, w / 2 - 230, 26, 460, 92, 16); g.fill(); g.fillStyle = "#fff"; g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MAIRIE", w / 2, 74);
    for (let i = 0; i < 6; i++) { const x = 90 + i * 170; g.fillStyle = "#e3d8c0"; g.fillRect(x - 18, 140, 36, h - 140); g.fillStyle = "#cfc2a6"; g.fillRect(x - 28, 140, 56, 16); }
    for (let i = 0; i < 5; i++) { const x = 175 + i * 170; if (i === 2) { g.fillStyle = "#7a4b2a"; rr(g, x - 50, 230, 100, 196, 10); g.fill(); continue; } g.fillStyle = "#9fd6ff"; rr(g, x - 40, 190, 80, 120, 8); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = ["#1f4fbf", "#fff", "#d8202f"][i % 3]; g.beginPath(); g.moveTo(40 + i * 110, 130); g.lineTo(150 + i * 110, 130); g.lineTo(95 + i * 110, 160); g.fill(); }
  }) }));
  hf.position.set(0, 7.5, 4.52); hall.add(hf);
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 8), sm("#ccc")); flagPole.position.set(0, 19, 0); hall.add(flagPole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: cvTex(96, 64, (g) => { g.fillStyle = "#1f4fbf"; g.fillRect(0, 0, 32, 64); g.fillStyle = "#fff"; g.fillRect(32, 0, 32, 64); g.fillStyle = "#d8202f"; g.fillRect(64, 0, 32, 64); }) }));
  flag.position.set(2.2, 21.6, 0); hall.add(flag); REF.flag = flag;
  scene.add(hall);
  // podium + lectern
  const pod = rbm(12, 1.5, 6, sm("#2f4f93"), 0.12); pod.position.set(0, 0.75, -108); scene.add(pod);
  const podF = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.5), new THREE.MeshStandardMaterial({ map: cvTex(512, 64, (g, w, h) => { for (let i = 0; i < 3; i++) { g.fillStyle = ["#1f4fbf", "#fff", "#d8202f"][i]; g.fillRect(i * w / 3, 0, w / 3, h); } }) }));
  podF.position.set(0, 0.75, -104.98); scene.add(podF);
  const lect = rbm(2.4, 3.2, 1.2, sm("#7a4b2a"), 0.1); lect.position.set(0, 3.1, -106.2); scene.add(lect);
  const mic = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), sm("#333", { metalness: 0.5 })); mic.position.set(0, 5.1, -106.1); scene.add(mic);
  // scroll "40 raisons" (unrolls from the lectern to the floor)
  const scrollTex = cvTex(256, 1024, (g, w, h) => {
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.fillStyle = "#c81e2b"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.fillText("LES 40", w / 2, 60); g.fillText("RAISONS", w / 2, 100);
    g.fillStyle = "#2f4f93"; g.font = `800 20px ${FONT}`; g.fillText("D'AIMER VOTRE MAIRE", w / 2, 134);
    const R = ["Il est beau", "Il est très beau", "Sa moustache", "Son écharpe", "Il est encore beau", "Il compte bien", "Il est ponctuel", "Il aime la ville", "Il aime l'eau", "Sa voix", "Ses discours", "Ses longs discours"];
    g.textAlign = "left"; g.fillStyle = "#333"; g.font = `700 19px ${FONT}`; R.forEach((s, i) => g.fillText(`${i + 1}. ${s}`, 22, 186 + i * 62));
    g.strokeStyle = "rgba(0,0,0,0.08)"; for (let y = 160; y < h; y += 31) { g.beginPath(); g.moveTo(16, y); g.lineTo(w - 16, y); g.stroke(); }
  });
  const scroll = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 8.4), new THREE.MeshStandardMaterial({ map: scrollTex, side: THREE.DoubleSide, roughness: 0.9 }));
  scroll.geometry.translate(0, -4.2, 0); scroll.position.set(0, 4.6, -105.5); scroll.rotation.x = -0.12; scene.add(scroll); REF.scroll = scroll; REF.scrollTex = scrollTex;
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.5, 16), sm("#efe3c8")); roll.rotation.z = Math.PI / 2; scene.add(roll); REF.roll = roll;
  // fountain
  const F0 = V(12, 0, -92); REF.F0 = F0;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.5, 1.2, 40), sm("#c9c4bb", { roughness: 0.7 })); basin.position.set(F0.x, 0.6, F0.z); basin.castShadow = basin.receiveShadow = true; scene.add(basin);
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.85, 40), sm("#4fb6ec", { roughness: 0.15, metalness: 0.1, emissive: "#1a6aa0", emissiveIntensity: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.set(F0.x, 1.22, F0.z); scene.add(water);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 3.2, 20), sm("#c9c4bb")); col.position.set(F0.x, 1.6, F0.z); col.castShadow = true; scene.add(col);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.8, 0.5, 28), sm("#c9c4bb")); bowl.position.set(F0.x, 3.3, F0.z); bowl.castShadow = true; scene.add(bowl);
  const dropM = sm("#8fd6ff", { roughness: 0.1, emissive: "#3a9ad0", emissiveIntensity: 0.4 });
  for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), dropM); scene.add(d); REF.drops.push(d); }
  // agenda (closing shot) on a small table by the fountain
  const tab = rbm(5, 0.3, 3.6, sm("#a8743f"), 0.05); tab.position.set(26, 3, -100); scene.add(tab);
  for (const [dx, dz] of [[-2.2, -1.5], [2.2, -1.5], [-2.2, 1.5], [2.2, 1.5]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3, 0.25), sm("#8d5f31")); l.position.set(26 + dx, 1.5, -100 + dz); scene.add(l); }
  const agC = document.createElement("canvas"); agC.width = 640; agC.height = 880; const agT = new THREE.CanvasTexture(agC); agT.colorSpace = THREE.SRGBColorSpace; agT.anisotropy = 8;
  const book = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.85), new THREE.MeshStandardMaterial({ map: agT, roughness: 0.9 })); book.rotation.x = -Math.PI / 2; book.position.set(26, 3.24, -100); book.receiveShadow = true; scene.add(book);
  const cover = rbm(3.1, 0.08, 4.1, sm("#7a1f3d"), 0.03); cover.position.set(26, 3.13, -100); scene.add(cover);
  REF.ag = { c: agC, t: agT };
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.4, 10), sm("#1f4fbf")); pen.rotation.set(0.5, 0, 0.6); scene.add(pen); REF.pen = pen;
  // benches + plaza trees + far skyline
  for (const [x, z] of [[-20, -88], [-20, -102], [22, -104]]) { const t = tree(1.3, 20 + x); t.position.set(x, 0, z); scene.add(t); }
  const r = rng(11);
  for (let i = 0; i < 22; i++) {
    const hgt = 30 + r() * 60, x = -150 + i * 14 + r() * 6, z = -200 - r() * 40;
    const bm = new THREE.Mesh(new THREE.BoxGeometry(10 + r() * 6, hgt, 10), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(64, 128, (g, w, h) => { g.fillStyle = ["#9fb7d9", "#c3b2d9", "#e6b8c8", "#a9d3d0"][i % 4]; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,0.55)"; for (let y = 6; y < h; y += 12) for (let xx = 6; xx < w; xx += 14) g.fillRect(xx, y, 7, 6); }) }));
    bm.position.set(x, hgt / 2, z); scene.add(bm);
  }
  // puff pool (white smoke) + splash pool
  for (let i = 0; i < 40; i++) {
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.35, transparent: true, roughness: 1 });
    for (let k = 0; k < 8; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), m); const a = (k / 8) * Math.PI * 2; s.userData = { x: Math.cos(a), y: 0.6 + Math.sin(k * 1.7) * 0.5, z: Math.sin(a) }; g.add(s); }
    g.userData.m = m; g.visible = false; scene.add(g); REF.puffs.push(g);
  }
  for (let i = 0; i < 2; i++) { const g = new THREE.Group(); const m = sm("#bfe9ff", { roughness: 0.1, emissive: "#4fb6ec", emissiveIntensity: 0.5 }); for (let k = 0; k < 30; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), m); s.userData = { a: k * 2.39, v: 3 + (k % 5) * 1.1, up: 7 + (k % 7) * 1.2 }; g.add(s); } g.visible = false; scene.add(g); REF.splash.push(g); }
}

// ---------------- timeline values ----------------
const T = {
  boum1: c("boum", 1), boum2: c("boum", 2), pouf1: c("pouf", 1), pouf2: c("pouf", 2), pouf3: c("pouf", 3), maisons: c("maisons", 1),
  glisse: c("glisse"), push: c("pousse", 2), rues: c("rues"), n900: c("900"), n400: c("400"), n60: c("60"), mon: c("mon"), sami2: c("sami", 2), ce2: c("ce", 2),
};
// house heights: rise (pop out of the ground), sink during the speech collapse, rise back on the second "boum"
REF.houses.length; // filled in buildTown
function houseLevel(h, t) {
  let up = 1;
  if (h.rise === "boum1") up = eout(clamp((t - T.boum1) / 0.45, 0, 1));
  if (h.rise === "trois") up = eout(clamp((t - T.maisons - h.rk * 0.18) / 0.45, 0, 1));
  if (!h.keep) {
    const i = REF.houses.indexOf(h), ts = T.n900 + (i % 7) * 0.22 + (i % 2) * 0.1, tb = T.boum2 + (i % 7) * 0.12;
    if (t >= ts && t < tb) up = Math.min(up, 1 - eio(clamp((t - ts) / 0.9, 0, 1)));
  }
  return up;
}
// residents counter
function count(t) {
  if (t < T.maisons + 0.25) return 1205;
  if (t < T.pouf2 + 0.1) return 1208;
  if (t < T.rues - 0.1) return 1207;
  if (t < T.n900) return Math.round(lerp(1207, 900, (t - T.rues + 0.1) / (T.n900 - T.rues + 0.1)));
  if (t < T.n400) return 900;
  if (t < T.n60) return 400;
  if (t < T.n60 + 0.4) return 60;
  if (t < T.pouf3) return Math.max(3, Math.round(lerp(60, 3, (t - T.n60 - 0.4) / 0.9)));
  if (t < T.boum2) return 2;
  if (t < T.ce2) return Math.round(lerp(2, 1240, eout(clamp((t - T.boum2) / (T.ce2 - T.boum2), 0, 1))));
  return 1240;
}
// crowd on the square: rows facing the podium; vanish times during the speech, back on "boum" 2
const YAWN = 2;
const CROWD_POS = CROWD.slice(0, 26).map((_, i) => ({ x: -8.75 + (i % 6) * 3.5 + (Math.floor(i / 6) % 2) * 1.2 - (i >= 24 ? -3 : 0), z: -99 + Math.floor(i / 6) * 3.0 }));
const VAN = CROWD_POS.map((_, i) => i === YAWN ? T.pouf2 : lerp(T.rues - 0.1, T.n60 + 0.2, ((i * 7) % 26) / 25));
const RET = CROWD_POS.map((_, i) => T.boum2 + 0.1 + ((i * 5) % 26) / 26 * 0.9);
// puffs (vanish / return) and splashes
const PUFFS = [];
const addPuff = (t0, p, s = 1) => PUFFS.push({ t0, p, s });
const SPLASH = [];

// ---------------- helpers ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; ch.neck.rotation.x += Math.sin(t * 1.3) * 0.025 * a; }
function walk(ch, t, sp = 1) { const p = Math.sin(t * 7 * sp); ch.legs[0].rotation.x = p * 0.55; ch.legs[1].rotation.x = -p * 0.55; ch.arms[0].rotation.x = -p * 0.45; ch.arms[1].rotation.x = p * 0.45; ch.hips.position.y = 2 + Math.abs(Math.cos(t * 7 * sp)) * 0.08; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 2.5; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }
const SH = [];
function S(t, fov, cam, fn, o = {}) { SH.push({ t, fov, cam, fn, ...o }); }
const MOOD = { happy: { eyes: "happy", mouth: "grin" }, open: { eyes: "open", mouth: "smile" }, angry: { eyes: "squint", mouth: "frown", brows: "angry" }, smirk: { eyes: "open", mouth: "smirk", brows: "up" }, shock: { eyes: "wide", mouth: "o", brows: "up" }, proud: { eyes: "sparkle", mouth: "grin" }, sad: { eyes: "sad", mouth: "frown", brows: "sad" } };
const vanish = (ch, t, tv, tr = 1e9) => t >= tv && t < tr;

// street life: walkers on the sidewalks (they vanish in the collapse, come back on boum 2)
function street(t) {
  WALKERS.forEach((w, i) => {
    const tv = T.n900 + i * 0.25, tr = T.boum2 + 0.2 + i * 0.15;
    if (vanish(w, t, tv, tr)) return;
    const side = i % 2 ? 6.5 : -6.5, dir = i % 2 ? -1 : 1, z0 = [24, 10, 0, -12, -26, -40][i];
    put(w, side, 0.25, z0 + dir * ((t * 1.6) % 12), dir > 0 ? 0 : Math.PI, 0.9); walk(w, t + i, 0.9);
    w.face({ eyes: "open", mouth: "smile" });
  });
}
function crowdRows(t, mood = "listen") {
  CROWD_POS.forEach((p, i) => {
    const ch = CROWD[i];
    if (vanish(ch, t, VAN[i], RET[i])) return;
    put(ch, p.x, 0.05, p.z, Math.PI + Math.sin(i * 1.7) * 0.15, 0.9); idle(ch, t + i * 0.37, 1.2);
    if (i === YAWN && t > T.pouf2 - 1.4) { const k = clamp((t - (T.pouf2 - 1.4)) / 0.5, 0, 1); ch.arms[0].rotation.set(-2.9 * k, 0, -0.3); ch.arms[1].rotation.set(-2.9 * k, 0, 0.3); ch.face({ eyes: "squint", mouth: "o" }); return; }
    if (mood === "cheer") { const ph = t * 6 + i; ch.face({ eyes: i % 2 ? "happy" : "sparkle", mouth: "laugh" }); ch.arms[0].rotation.set(-2.7 + Math.sin(ph) * 0.25, 0, -0.3); ch.arms[1].rotation.set(-2.7 + Math.cos(ph) * 0.25, 0, 0.3); return; }
    ch.face(t > T.pouf2 ? { eyes: "wide", mouth: i % 2 ? "wobble" : "o", brows: "sad" } : { eyes: i % 3 ? "open" : "squint", mouth: i % 4 ? "flat" : "smile", look: [Math.sin(i) * 0.3, 0.2] });
  });
}
// around the fountain, laughing at the wet mayor
function crowdRing(t) {
  for (let i = 0; i < 16; i++) {
    const ch = CROWD[i], a = Math.PI - 1.25 + (i / 15) * 2.5, r = 7.2 + (i % 2) * 2.6;
    const x = REF.F0.x + Math.sin(a) * r, z = REF.F0.z + Math.cos(a) * r;
    put(ch, x, 0.05, z, a + Math.PI, 0.9); idle(ch, t + i, 1.2);
    const ph = t * 8 + i; ch.face({ eyes: "happy", mouth: "laugh" }); ch.hips.rotation.x = Math.sin(ph) * 0.05;
    ch.arms[0].rotation.set(-0.6 + Math.sin(ph) * 0.2, 0, 0.3); ch.arms[1].rotation.set(-0.4, 0, -0.5);
  }
}
function mayorPodium(t, mood = "proud", talking = true) {
  put(mayor, 0, 1.5, -107.4, 0); idle(mayor, t, 1);
  mayor.arms[0].rotation.set(-0.9, 0, 0.2); mayor.arms[1].rotation.set(-0.9 + Math.sin(t * 3) * 0.1, 0, -0.2);
  if (talking) talk(mayor, t, MOOD[mood]); else mayor.face(MOOD[mood]);
}

// ---------------- SHOTS ----------------
// 1 — "Dans cette ville, chaque habitant est un abonné": aerial over the street
S(0, 50, C([0, 34, 44], [0, 0, -26], [0, 27, 22], [0, 0, -50]), (lt, d, t) => { street(t); });
// 2 — "Quelqu'un s'abonne ? Boum, une maison sort de terre avec son prénom"
S(c("quelqu'un", 1) - 0.1, 44, C([-1.5, 6.4, 22], [12, 4.2, 6], [-0.5, 6.0, 20.5], [12, 4.0, 6]), (lt, d, t) => {
  street(t); const k = t - c("prenom") + 0.4;
  if (k > 0) { put(emma, 10.6 - Math.min(k, 0.8) * 1.2, 0.25, 6, -Math.PI / 2 + 0.6, 1); idle(emma, t); emma.arms[1].rotation.set(-2.7, 0, 0.35 + Math.sin(t * 9) * 0.3); emma.face({ eyes: "sparkle", mouth: "grin" });
    return [{ who: emma, at: c("prenom") - (c("quelqu'un", 1) - 0.1), text: "Coucou ! 👋", size: 46 }]; }
});
// 3 — "Quelqu'un se désabonne ? Il disparaît au milieu d'une phrase."
S(c("quelqu'un", 2) - 0.1, 40, C([5, 5.2, 31], [-6.5, 3.6, 22], [4, 5.0, 29.5], [-6.5, 3.6, 22]), (lt, d, t) => {
  const tv = c("disparait") + 0.15;
  put(n2, -6.5, 0.25, 20, 0.6); idle(n2, t); n2.face(t > tv ? MOOD.shock : { eyes: "open", mouth: "smile" });
  if (t < tv) { put(n1, -6.5, 0.25, 24, Math.PI - 0.6); idle(n1, t); talk(n1, t, MOOD.open); n1.arms[0].rotation.set(-0.9 + Math.sin(t * 5) * 0.2, 0, 0.3);
    return [{ who: n1, at: 0.15, text: "Et franchement, moi je pense que—", size: 40 }]; }
  return [{ who: n2, at: tv - (c("quelqu'un", 2) - 0.1) + 0.25, text: "?!", size: 54 }];
});
// 4 — the bakery: "Ça fera deux euros cinq—" Pouf. "J'ai gardé la baguette."
S(c("ce", 1) - 0.1, 40, C([-0.5, 5.2, 5], [-7.4, 3.6, -7.8], [-1.3, 5.0, 3.5], [-7.4, 3.6, -7.8]), (lt, d, t) => {
  const tv = T.pouf1;
  put(tom, -5.6, 0.25, -7.2, -Math.PI / 2 - 0.35); idle(tom, t);
  if (t < tv) { put(baker, -9.2, 0.25, -8.4, Math.PI / 2 + 0.3); idle(baker, t); talk(baker, t, MOOD.happy); baker.arms[1].rotation.set(-1.45, 0, -0.1); baker.extras.bag.visible = true;
    tom.face({ eyes: "open", mouth: "smile" }); tom.arms[0].rotation.set(-0.9, 0, 0.1);
    return [{ who: baker, at: c("ca") - (c("ce", 1) - 0.1), text: "Ça fera 2,5—", size: 46 }]; }
  tom.extras.bag.visible = true; tom.arms[1].rotation.set(-1.2, 0, 0.15);
  const k = t - c("j'ai", 1); tom.face(k > 0 ? { eyes: "happy", mouth: "grin" } : MOOD.shock);
  if (k > 0) { tom.arms[0].rotation.set(-0.5, 0, 0.9); tom.neck.rotation.z = 0.15; }
});
// 5 — "Moi, c'est Tom, habitant numéro 7."
S(c("moi", 1) - 0.1, 40, F(tom, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.1, ly: -0.6 }), (lt, d, t) => {
  put(tom, 8.2, 0.25, -18.6, -Math.PI / 2 + 0.55); idle(tom, t); talk(tom, t, MOOD.proud, "grin"); tom.arms[0].rotation.set(-1.6, 0, -0.5); tom.arms[1].rotation.set(-2.7, 0, 0.35 + Math.sin(t * 9) * 0.3);
});
// 6 — "Chaque matin, le maire compte sa ville : 1 205." (counter)
S(c("chaque", 2) - 0.1, 42, F(mayor, { d: 4.6, d1: 4.0, yaw: -0.3, dy: 0.7, ly: 1.0 }), (lt, d, t) => {
  put(mayor, 4, 0.05, -95, 0.3); idle(mayor, t); talk(mayor, t, MOOD.proud, "grin");
  mayor.arms[1].rotation.set(-2.6 + Math.sin(t * 6) * 0.15, 0, 0.3); mayor.arms[0].rotation.set(-1.3, 0, -0.2);
}, { counter: true });
// 7 — "Aujourd'hui, il a glissé dans la fontaine…" (steps back while counting, slips, splash)
S(c("aujourd'hui") - 0.1, 44, C([19.5, 5.6, -76.5], [12.5, 3, -87.5], [19, 5.4, -78], [12.5, 2.8, -88]), (lt, d, t) => {
  const t0 = c("aujourd'hui") - 0.1, k = t - T.glisse;
  if (k < 0) { put(mayor, 12.5, 0.05, -84.2 - clamp((t - t0) / (T.glisse - t0), 0, 1) * 2.4, 0.15); walk(mayor, -t, 0.6); talk(mayor, t, MOOD.proud, "grin"); mayor.arms[1].rotation.set(-2.5 + Math.sin(t * 6) * 0.15, 0, 0.3); return; }
  const u = eio(clamp(k / 0.55, 0, 1));
  put(mayor, 12.5, 0.05 + Math.sin(u * Math.PI) * 1.0 + u * 0.15, -86.6 - 3.0 * u, 0.15); mayor.root.rotation.x = -1.25 * u;
  mayor.arms[0].rotation.set(-2.8, 0, -0.6); mayor.arms[1].rotation.set(-2.8, 0, 0.6); mayor.legs[0].rotation.x = -0.9 * u; mayor.legs[1].rotation.x = -0.6 * u; mayor.face(MOOD.shock);
});
// 8 — "…et trois maisons ont poussé d'un coup."
S(c("trois") - 0.25, 56, C([0, 32, -6], [0, 0, -46], [0, 29, -10], [0, 0, -48]), (lt, d, t) => { street(t); });
// 9 — "Mais le maire voulait 2 000 habitants." (counter + goal)
S(c("mais", 1) - 0.1, 40, F(mayor, { d: 4.0, d1: 3.5, yaw: 0.2, dy: 0.7, ly: 1.0 }), (lt, d, t) => {
  put(mayor, 4, 0.05, -95, 0.3); idle(mayor, t); talk(mayor, t, MOOD.angry); mayor.arms[0].rotation.set(-1.5, 0, -0.3); mayor.arms[1].rotation.set(-0.4, 0, 0.6);
}, { counter: true, goal: true });
// 10 — "Alors il a fait un grand discours :" (wide square)
S(c("alors", 1) - 0.1, 48, C([0, 9, -74], [0, 4, -104], [0, 8.2, -78], [0, 4, -104]), (lt, d, t) => { crowdRows(t); mayorPodium(t); });
// 11 — "Les 40 raisons d'aimer votre maire." (scroll unrolls)
S(c("40") - 0.25, 42, C([5.5, 6.2, -98], [0, 4.4, -106], [4.6, 5.8, -99.5], [0, 4.2, -106]), (lt, d, t) => { crowdRows(t); mayorPodium(t, "proud"); });
// 12 — "Raison numéro 2 : pouf." (a man yawns… pouf)
S(c("raison", 1) - 0.1, 42, C([CROWD_POS[YAWN].x - 3.5, 5.6, CROWD_POS[YAWN].z - 8.5], [CROWD_POS[YAWN].x, 3.4, CROWD_POS[YAWN].z], [CROWD_POS[YAWN].x - 3, 5.4, CROWD_POS[YAWN].z - 7.8], [CROWD_POS[YAWN].x, 3.4, CROWD_POS[YAWN].z]), (lt, d, t) => { crowdRows(t); mayorPodium(t); });
// 13 — "Raison numéro 5 : des rues entières." (rows vanish)
S(c("raison", 2) - 0.1, 52, C([0, 12, -104], [0, 1.5, -92], [0, 13, -103], [0, 1.5, -91]), (lt, d, t) => { crowdRows(t); mayorPodium(t); });
// 14 — "900… 400… 60…" (houses sink, counter drops)
S(T.n900 - 0.1, 52, C([0, 26, 4], [0, 0, -34], [0, 24, -2], [0, 0, -38]), (lt, d, t) => { street(t); }, { counter: true });
// 15 — Sami: "Tom, je crois que je—" Pouf.
S(T.mon - 0.1, 40, C([0, 5, -75.5], [0, 3.6, -88], [0, 4.8, -77], [0, 3.5, -88]), (lt, d, t) => {
  put(tom, -1.6, 0.05, -88, 0.75); idle(tom, t);
  if (t < T.pouf3) { put(sami, 1.6, 0.05, -88, -0.75); idle(sami, t); talk(sami, t, { eyes: "sad", mouth: "wobble", brows: "sad" }, "o"); tom.face({ eyes: "open", mouth: "flat" });
    return [{ who: sami, at: c("tom", 2) - (T.mon - 0.1), text: "Tom, je crois que je—", size: 42 }]; }
  tom.face(MOOD.shock); tom.arms[0].rotation.set(-2.5, 0, -0.5); tom.arms[1].rotation.set(-2.5, 0, 0.5);
});
// 16 — "Il ne restait que deux habitants : le maire et moi." (empty square)
S(c("restait") - 0.45, 54, C([0, 18, -58], [0, 2, -100], [0, 16, -62], [0, 2, -100]), (lt, d, t) => {
  mayorPodium(t, "sad", false); put(tom, -1.6, 0.05, -88, Math.PI); idle(tom, t); tom.face(MOOD.sad);
}, { counter: true });
// 17 — "Pardon d'avance, monsieur le maire."
S(c("alors", 2) - 0.1, 40, C([24, 5.4, -82.5], [12, 3.6, -84.6], [23, 5.2, -83.2], [12, 3.6, -84.6]), (lt, d, t) => {
  put(tom, 12, 0.05, -82.9, Math.PI + 0.25); idle(tom, t); talk(tom, t, { eyes: "squint", mouth: "smirk" }, "grin");
  put(mayor, 12, 0.05, -86.4, 0.2); idle(mayor, t); talk(mayor, t, MOOD.proud); mayor.arms[1].rotation.set(-1.2, 0, 0.2);
  return [{ who: tom, at: 0.2, text: "Pardon d'avance, monsieur le maire.", size: 40 }];
});
// 18 — "Et je l'ai poussé dans la fontaine." (push + splash)
S(T.push - 0.6, 42, C([24, 6.2, -79.5], [12, 3, -86.5], [23.5, 6, -80.2], [12, 2.8, -87]), (lt, d, t) => {
  const kp = t - (T.push - 0.15); put(tom, 12, 0.05, -82.9 - clamp(kp, 0, 0.3) * 2, Math.PI + 0.25); idle(tom, t);
  if (kp > 0) { tom.arms[0].rotation.set(-1.55, 0, 0.1); tom.arms[1].rotation.set(-1.55, 0, -0.1); tom.face({ eyes: "squint", mouth: "grin" }); } else tom.face({ eyes: "squint", mouth: "smirk" });
  const u = eio(clamp((t - T.push) / 0.55, 0, 1));
  put(mayor, 12, 0.05 + Math.sin(u * Math.PI) * 1.1 + u * 0.2, -86.4 - 3.0 * u, 0.2); mayor.root.rotation.x = -1.3 * u;
  mayor.arms[0].rotation.set(-2.8 * u, 0, -0.6); mayor.arms[1].rotation.set(-2.8 * u, 0, 0.6); mayor.face(u > 0 ? MOOD.shock : MOOD.proud);
});
// 19 — "Boum ! Tout un quartier est revenu." (houses + people pop back)
S(T.boum2 - 0.05, 52, C([0, 24, -2], [0, 0, -36], [0, 21, 2], [0, 0, -32]), (lt, d, t) => { street(t); }, { counter: true });
// 20 — Sami: "…vais éternuer ! Atchoum !"
S(T.sami2 - 0.1, 40, C([0, 5, -75.5], [0, 3.6, -88], [0, 4.8, -77], [0, 3.5, -88]), (lt, d, t) => {
  const tr = T.sami2 + 0.05, ta = c("atchoum");
  put(tom, -1.6, 0.05, -88, 0.75); idle(tom, t); tom.face(t > tr + 0.3 ? MOOD.happy : MOOD.open);
  if (t < tr) return;
  put(sami, 1.6, 0.05, -88, -0.75); idle(sami, t);
  if (t < ta) { const k = clamp((t - tr) / (ta - tr), 0, 1); sami.neck.rotation.x = -0.35 * k; sami.face({ eyes: "squint", mouth: "o", brows: "up" }); }
  else { const k = clamp((t - ta) / 0.15, 0, 1); sami.neck.rotation.x = 0.45 * k; sami.hips.rotation.x = 0.2 * k; sami.face({ eyes: "squint", mouth: "laugh" }); }
  return [{ who: sami, at: c("vais") - (T.sami2 - 0.1), text: "…vais éternuer !", size: 42 }, ...(t >= ta ? [] : []), { who: sami, at: ta - (T.sami2 - 0.1), text: "ATCHOUM !", size: 52, dx: 120, up: 1.9 }];
});
// 21 — "Le maire, trempé : « Pourquoi ils reviennent ? »"
S(c("trempe") - 0.55, 40, C([12, 6.6, -77.5], [12, 3.4, -90], [12, 6.2, -79], [12, 3.4, -90]), (lt, d, t) => {
  put(mayor, 12, 0.3, -90, 0.05); mayor.legs[0].rotation.x = -1.4; mayor.legs[1].rotation.x = -1.4; mayor.hips.position.y = 1.6;
  mayor.arms[0].rotation.set(-0.5, 0, -0.9); mayor.arms[1].rotation.set(-0.5, 0, 0.9); talk(mayor, t, { eyes: "squint", mouth: "frown", brows: "angry" }, "o");
  REF.drip = true;
  return [{ who: mayor, at: c("pourquoi") - (c("trempe") - 0.55), text: "Pourquoi ils reviennent ?!", size: 42 }];
});
// 22 — "Parce que personne ne s'abonne pour vos discours." (Tom, to camera)
S(c("parce") - 0.1, 38, F(tom, { d: 3.4, d1: 2.9, yaw: 0.1, dy: 0.1, ly: -0.6 }), (lt, d, t) => {
  put(tom, 12, 0.05, -82.9, 0.4); idle(tom, t); talk(tom, t, { eyes: "squint", mouth: "smirk" }, "grin"); tom.arms[1].rotation.set(-1.3, 0, 0.3);
});
// 23 — "Ils s'abonnent pour vous voir tomber." (everyone laughs around the fountain)
S(c("ils", 2) - 0.1, 48, C([12, 9, -70], [12, 1.5, -90], [12, 8, -73], [12, 1.5, -90]), (lt, d, t) => {
  crowdRing(t); put(mayor, 12, 0.3, -90, 0.05); mayor.legs[0].rotation.x = -1.4; mayor.legs[1].rotation.x = -1.4; mayor.hips.position.y = 1.6; mayor.face({ eyes: "sad", mouth: "frown", brows: "sad" }); REF.drip = true;
  put(tom, 6.5, 0.05, -84, 0.6); idle(tom, t); tom.face(MOOD.happy); put(sami, 17.5, 0.05, -84, -0.6); idle(sami, t); sami.face({ eyes: "happy", mouth: "laugh" });
});
// 24 — "Ce soir : 1 240." (dusk, counter)
S(T.ce2 - 0.1, 50, C([0, 12, -60], [0, 8, -115], [0, 11, -64], [0, 8, -115]), (lt, d, t) => { crowdRows(t, "cheer"); }, { counter: true, dusk: true });
// 25 — "Et dans son agenda, le maire a écrit : « Fontaine, 8 h. »"
S(c("agenda") - 0.55, 34, C([26, 11.5, -94.6], [26, 3.2, -100.2], [26, 10.6, -95.4], [26, 3.2, -100.2]), (lt, d, t) => {}, { dusk: true, agenda: true });

// ---------------- events: puffs + splashes ----------------
addPuff(c("disparait") + 0.15, V(-6.5, 3.2, 24));
addPuff(T.pouf1, V(-9.2, 3.2, -8.4));
addPuff(T.pouf3, V(1.6, 3.0, -88));
addPuff(T.sami2 + 0.05, V(1.6, 3.0, -88));
CROWD_POS.forEach((p, i) => { addPuff(VAN[i], V(p.x, 3.0, p.z), 0.9); addPuff(RET[i], V(p.x, 3.0, p.z), 0.9); });
WALKERS.forEach((w, i) => { /* the walkers' puffs are placed at their live position in renderAt */ });
REF.houses.length;
SPLASH.push({ t0: T.glisse + 0.4, p: V(12 + 1.5, 1.3, -89.5) }, { t0: T.push + 0.45, p: V(12, 1.3, -89.5) });

// ---------------- captions + bubbles + overlays ----------------
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»]/g, "").trim(), low = clean.toLowerCase();
    if (!clean) continue;
    const t = KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low;
    cur.push({ s: w.s, t }); if (/[.,!?;:»—]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = t < 3.0 ? "" : g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
// residents counter card
const cnt = document.createElement("div");
cnt.style.cssText = "position:absolute;left:0;top:0;width:1080px;display:flex;justify-content:center;pointer-events:none;opacity:0";
cnt.innerHTML = '<div style="margin-top:220px;background:#fff;border-radius:30px;padding:14px 64px 12px;text-align:center;box-shadow:0 14px 34px rgba(0,0,0,.35);font-family:Montserrat,sans-serif"><div style="font-weight:800;font-size:42px;color:#2a63d6;letter-spacing:.02em">HABITANTS :</div><div class="n" style="font-weight:900;font-size:120px;line-height:1.02;color:#222">1 205</div><div class="o" style="font-weight:900;font-size:38px;color:#e52b2b"></div></div>';
bubLayer.appendChild(cnt);
const cntN = cnt.querySelector(".n"), cntO = cnt.querySelector(".o"), cntCard = cnt.firstChild;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
// hook title (first 3 seconds)
const hook = document.createElement("div");
hook.style.cssText = "position:absolute;left:0;top:0;width:1080px;text-align:center;pointer-events:none;font-family:Montserrat,sans-serif;font-weight:900;color:#fff;line-height:1.02;letter-spacing:-.01em;text-shadow:0 7px 0 #000,0 0 26px rgba(0,0,0,.55);-webkit-text-stroke:3px #000";
hook.innerHTML = '<div class="l1" style="font-size:84px;margin-top:300px">SI TU TE DÉSABONNES…</div><div class="l2" style="font-size:118px;margin-top:18px;color:#ffd400">TU DISPARAIS !</div>';
bubLayer.appendChild(hook);
const hookL1 = hook.querySelector(".l1"), hookL2 = hook.querySelector(".l2");
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
function drawAgenda(t) {
  const g = REF.ag.c.getContext("2d"), w = 640, h = 880;
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(60,90,160,0.2)"; g.lineWidth = 2; for (let y = 170; y < h; y += 70) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
  g.strokeStyle = "rgba(220,60,60,0.35)"; g.beginPath(); g.moveTo(80, 0); g.lineTo(80, h); g.stroke();
  g.fillStyle = "#7a1f3d"; g.font = `900 56px ${FONT}`; g.textAlign = "left"; g.fillText("DEMAIN", 100, 100);
  g.fillStyle = "#555"; g.font = `700 36px ${FONT}`; g.fillText("Discours", 100, 225); g.fillText("(40 raisons)", 100, 290);
  g.strokeStyle = "#c81e2b"; g.lineWidth = 6; g.beginPath(); g.moveTo(92, 228); g.lineTo(560, 270); g.moveTo(92, 280); g.lineTo(560, 226); g.stroke();
  const t0 = c("ecrit") - 0.1, u = clamp((t - t0) / 1.6, 0, 1);
  const L = ["Fontaine,", "8 h"], tot = L.join("").length, nAll = Math.floor(u * tot + 1e-4);
  g.fillStyle = "#1f3f9f"; g.font = `italic 900 92px ${FONT}`;
  let left = nAll, endX = 100, endY = 470;
  L.forEach((s, k) => { const n = clamp(left, 0, s.length); left -= s.length; const y = 470 + k * 130; g.fillText(s.slice(0, n), 100, y); if (n > 0) { endX = 100 + g.measureText(s.slice(0, n)).width; endY = y; } });
  if (u >= 1) { g.strokeStyle = "#e52b2b"; g.lineWidth = 8; g.beginPath(); g.ellipse(300, 530, 260, 150, -0.05, 0, 7); g.stroke(); }
  REF.ag.t.needsUpdate = true;
  const px = 26 - 1.4 + (endX / w) * 2.8, pz = -100 - 1.925 + ((endY - 30) / h) * 3.85;
  REF.pen.position.set(px + 0.3, 3.85 + Math.abs(Math.sin(t * 18)) * 0.06 * (u < 1 ? 1 : 0), pz + 0.25);
}

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.drip = false;
  // sky / light
  scene.background = sh.dusk ? SKY.dusk : SKY.day; scene.fog.color.set(sh.dusk ? "#f2b08a" : "#cfe9ff");
  hemi.color.set(sh.dusk ? "#ffd0b0" : "#eaf6ff"); sun.color.set(sh.dusk ? "#ffb070" : "#fff3dc"); sun.intensity = sh.dusk ? 1.9 : 2.6;
  // houses
  for (const h of REF.houses) { const up = houseLevel(h, t); h.grp.visible = up > 0.01; h.body.position.y = -(H_H + 3.6) * (1 - up); h.body.scale.y = 1 + Math.sin(clamp(up, 0, 1) * Math.PI) * 0.08 * (up < 1 ? 1 : 0); }
  // scroll unroll
  const su = eout(clamp((t - (c("40") - 0.1)) / 0.9, 0, 1)); REF.scroll.visible = su > 0.01; REF.scroll.scale.y = Math.max(su, 0.01); REF.roll.position.set(0, 4.6 - 8.4 * su * Math.cos(0.12), -105.5 - 8.4 * su * Math.sin(0.12) + 0.05);
  REF.flag.rotation.y = Math.sin(t * 2) * 0.15;
  // fountain droplets
  REF.drops.forEach((m, k) => { const ph = ((t * 0.9 + k / 24) % 1), a = k * 0.26 * Math.PI; m.position.set(REF.F0.x + Math.cos(a) * (0.6 + ph * 1.6), 3.6 + ph * 1.2 - ph * ph * 3.2, REF.F0.z + Math.sin(a) * (0.6 + ph * 1.6)); });
  const res = sh.fn(lt, d, t) || [];
  // walkers' vanish / return puffs (live positions)
  const live = [...PUFFS];
  WALKERS.forEach((w, k) => { const side = k % 2 ? 6.5 : -6.5, dir = k % 2 ? -1 : 1, z0 = [24, 10, 0, -12, -26, -40][k];
    for (const t0 of [T.n900 + k * 0.25, T.boum2 + 0.2 + k * 0.15]) live.push({ t0, p: V(side, 3, z0 + dir * ((t0 * 1.6) % 12)), s: 0.9 }); });
  for (const h of REF.houses) { if (h.rise === "boum1") live.push({ t0: T.boum1, p: V(h.x, 0.6, h.z), s: 2.2 }); if (h.rise === "trois") live.push({ t0: T.maisons + h.rk * 0.18, p: V(h.x, 0.6, h.z), s: 2.2 }); }
  let pi = 0;
  for (const e of live) {
    const k = t - e.t0; if (k < 0 || k > 0.7 || pi >= REF.puffs.length) continue;
    const g = REF.puffs[pi++]; g.visible = true; g.position.copy(e.p); const s = e.s * (0.5 + eout(k / 0.7) * 1.3); g.scale.setScalar(s);
    g.userData.m.opacity = 1 - clamp((k - 0.2) / 0.5, 0, 1);
    g.children.forEach((m) => { m.position.set(m.userData.x * (0.4 + k * 1.6), m.userData.y + k * 0.8, m.userData.z * (0.4 + k * 1.6)); });
  }
  for (; pi < REF.puffs.length; pi++) REF.puffs[pi].visible = false;
  SPLASH.forEach((e, k) => { const g = REF.splash[k], q = t - e.t0; g.visible = q >= 0 && q < 1.2; if (!g.visible) return;
    g.position.copy(e.p); g.children.forEach((m) => { const u = m.userData; m.position.set(Math.cos(u.a) * u.v * q, u.up * q - 9.8 * q * q, Math.sin(u.a) * u.v * q); m.scale.setScalar(Math.max(0.05, 1 - q * 0.6)); }); });
  if (REF.drip) { /* water dripping off the wet mayor */ }
  if (sh.agenda) drawAgenda(t);
  // camera
  const u = eio(clamp(lt / d, 0, 1));
  const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.02; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sun.target.position.copy(cm.look); sun.position.copy(cm.look).add(V(22, 42, 26)); sun.target.updateMatrixWorld();
  for (const ch of CH) if (ch.root.visible) ch.root.updateMatrixWorld(true);
  composer.render();
  // speech bubbles
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const el = bubbleEl(n++), k = lt - b.at;
    const p = project(headC(b.who).add(V(0, (b.up ?? 1.05) * b.who.scale, 0)));
    el.querySelector(".b").textContent = b.text; el.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const pop = k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
    const w = el.offsetWidth || 400, h = el.offsetHeight || 100;
    const x = clamp(p[0] - w / 2 + (b.dx || 0), 30, 1050 - w), y = clamp(p[1] - h - 30, 420, 1200);
    el.style.transform = `translate(${x}px, ${y}px) scale(${pop})`; el.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  // counter card
  if (sh.counter) {
    const v = count(t), kk = lt; cnt.style.opacity = 1; cntN.textContent = fmt(v);
    cntN.style.color = t > T.rues - 0.1 && t < T.boum2 ? "#e52b2b" : v === 1240 ? "#1f9a4a" : "#222";
    cntO.textContent = sh.goal ? "OBJECTIF : 2 000" : ""; cntCard.style.transform = `scale(${kk < 0.15 ? 0.7 + kk * 2 : 1})`;
  } else cnt.style.opacity = 0;
  // hook title, first 3 s
  const hk = t; hook.style.opacity = hk < 3.0 ? (hk > 2.75 ? (3.0 - hk) / 0.25 : 1) : 0;
  const p1 = clamp(hk / 0.18, 0, 1), p2 = clamp((hk - 0.45) / 0.18, 0, 1);
  hookL1.style.transform = `scale(${p1 < 1 ? 0.6 + p1 * 0.5 : 1 + Math.sin(hk * 5) * 0.015})`; hookL1.style.opacity = p1;
  hookL2.style.transform = `scale(${p2 < 1 ? 0.5 + p2 * 0.65 : 1.04 + Math.sin(hk * 6) * 0.03}) rotate(-2deg)`; hookL2.style.opacity = p2;
  caption(t);
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await document.fonts.load(`900 40px Montserrat`); await document.fonts.load(`700 40px Montserrat`);
  buildTown();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
