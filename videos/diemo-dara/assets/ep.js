// EPISODE "DIÉMO DARA" (FR, Sénégal) — in this neighbourhood, zero effort = a voice from the sky shouts "DIÉMO DARA !".
// At the 100th shout the sky calls your mum. Adamo (flag colours) needs one good day to ask for Adji Mass's hand. Parody, fictional characters.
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
const KEEP_CASE = new Set(["adamo", "kaliphone", "malaw", "pikine", "dix", "mille", "problèmes", "mami", "kobra", "boucher", "ketchup", "abba", "no", "stress", "adji", "mass", "diomaye", "faye", "mame", "ndiaye", "savon", "ousmane", "sonko", "sénégal", "sénégalais", "dakar", "thiès", "saint-louis", "ziguinchor", "maman"]);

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
scene.fog = new THREE.Fog("#f3dcb4", 120, 300);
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


// ---------------- helpers (meshes) ----------------
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
const hatOn = (ch, parts) => { const g = new THREE.Group(); for (const p of parts) g.add(p); g.traverse((x) => { if (x.isMesh) x.castShadow = true; }); ch.head.add(g); return g; };
const wrap = (ch, col) => { const m = sm(col, { roughness: 0.7 }); const s = mesh(new THREE.SphereGeometry(0.86, 24, 16), m, 0, 1.05, -0.05); s.scale.set(1, 0.62, 1); const k = mesh(new THREE.SphereGeometry(0.34, 14, 10), m, 0.3, 1.55, -0.1); return hatOn(ch, [s, k]); };
const fez = (ch, col) => hatOn(ch, [mesh(new THREE.CylinderGeometry(0.6, 0.66, 0.55, 28), sm(col, { roughness: 0.8 }), 0, 1.28, 0)]);
const stripes = (cols) => (g, w, h) => { cols.forEach((c, i) => { g.fillStyle = c; g.fillRect((i * w) / cols.length, 0, w / cols.length + 1, h); }); };
const star = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr2 = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fill(); };
const GREEN = "#00853f", YELLOW = "#fdef42", RED = "#e31b23";

// ---------------- characters ----------------
const SK = ["#5a3622", "#6b4128", "#4a2c1c", "#7a4b30", "#3f2516", "#8a5a3c"];
// Adamo — hero, Senegal flag outfit
const adamo = makeChar({ skin: "#5a3622", hair: "short", hairColor: "#111", shirtColor: YELLOW, sleeves: "short", pants: GREEN, shoes: "#fff", seed: 101,
  shirt: (g, w, h) => { stripes([GREEN, YELLOW, RED])(g, w, h); star(g, w / 2, h * 0.45, 46, GREEN); } });
{ const ph = mesh(new THREE.BoxGeometry(0.5, 0.1, 0.9), sm("#111", { roughness: 0.3 }), 0, -1.95, 0.4); ph.add(mesh(new THREE.PlaneGeometry(0.42, 0.8), sm("#9fd6ff", { emissive: "#5bc0ff", emissiveIntensity: 0.8 }), 0, 0.06, 0)); ph.children[0].rotation.x = -Math.PI / 2; adamo.arms[1].add(ph); adamo.extras.phone = ph;
  const iron = new THREE.Group(); iron.add(mesh(new THREE.BoxGeometry(0.55, 0.3, 0.9), sm("#d8d8d8", { metalness: 0.5, roughness: 0.3 })), mesh(new THREE.BoxGeometry(0.16, 0.3, 0.6), sm("#2f6fe0"), 0, 0.3, 0)); iron.position.set(0, -2.05, 0.3); iron.rotation.x = Math.PI / 2; adamo.arms[1].add(iron); adamo.extras.iron = iron; }
// Adji Mass — green dress, head wrap
const adji = makeChar({ skin: "#6b4128", hair: "bun", hairColor: "#111", lashes: true, shirtColor: "#1fa35a", sleeves: "long", pants: "#1fa35a", shoes: "#ffd84d", seed: 102,
  shirt: (g, w, h) => { g.fillStyle = "#ffd84d"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(30 + i * 45, h * 0.3 + (i % 2) * 40, 12, 0, 7); g.fill(); } } });
wrap(adji, "#ffd84d");
// Diomaye Faye — the father: white grand boubou, red bonnet, glasses
const pere = makeChar({ skin: "#4a2c1c", hair: "short", hairColor: "#222", glasses: true, shirtColor: "#f7f5ef", sleeves: "long", pants: "#f7f5ef", shoes: "#8a5a3c", seed: 103,
  shirt: (g, w, h) => { g.strokeStyle = "#d9c38a"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, h * 0.32); g.lineTo(w / 2 + 50, 0); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, h * 0.42 + i * 26, 6, 0, 7); g.stroke(); } } });
fez(pere, "#a3122a");
{ const m = mesh(new RoundedBoxGeometry(0.62, 0.14, 0.12, 2, 0.05), sm("#9a9a9a"), 0, 0.5, 0.66); pere.head.add(m); }
// Mame Ndiaye Savon — Maman: orange boubou + wrap, sandals in hand
const maman = makeChar({ skin: "#5a3622", hair: "bun", hairColor: "#111", lashes: true, shirtColor: "#ff8a2a", sleeves: "long", pants: "#ff8a2a", shoes: "#8a5a3c", seed: 104,
  shirt: (g, w, h) => { g.fillStyle = "#ffd84d"; for (let y = 20; y < h; y += 60) for (let x = 20; x < w; x += 60) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.fill(); } } });
wrap(maman, "#ff8a2a");
{ for (const a of [0, 1]) { const s = mesh(new THREE.BoxGeometry(0.42, 0.1, 1.0), sm("#8a5a3c"), 0, -2.0, 0.2); s.add(mesh(new THREE.BoxGeometry(0.4, 0.12, 0.08), sm("#e31b23"), 0, 0.08, -0.2)); maman.arms[a].add(s); maman.extras["sandal" + a] = s; } }
// Kaliphone — yellow shirt; Malaw Pikine — taxi driver with cap
const kaliphone = makeChar({ skin: "#6b4128", hair: "spiky", hairColor: "#111", shirtColor: "#f3c623", sleeves: "short", pants: "#2c2c35", shoes: "#e8463c", seed: 105 });
const malaw = makeChar({ skin: "#3f2516", hair: "short", hairColor: "#111", shirtColor: "#2f6fe0", sleeves: "short", pants: "#333a48", shoes: "#111", seed: 106 });
hatOn(malaw, [mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.35, 24), sm("#111"), 0, 1.15, 0), mesh(new THREE.BoxGeometry(0.9, 0.07, 0.6), sm("#111"), 0, 1.02, 0.7)]);
// Dix Mille Problèmes — goalkeeper, gloves, peanuts
const dmp = makeChar({ skin: "#5a3622", hair: "curly", hairColor: "#111", shirtColor: "#46b45a", sleeves: "long", pants: "#111", shoes: "#fff", seed: 107,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = `900 120px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", w / 2, h * 0.55); } });
{ const cone = new THREE.Group(); cone.add(mesh(new THREE.ConeGeometry(0.32, 0.8, 12), sm("#f2e6c8"))); cone.children[0].rotation.x = Math.PI; for (let i = 0; i < 6; i++) cone.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), sm("#c08a4a"), Math.cos(i) * 0.15, 0.45, Math.sin(i) * 0.15)); cone.position.set(0, -2.0, 0.35); cone.rotation.x = Math.PI / 2 + 0.3; dmp.arms[0].add(cone); dmp.extras.nuts = cone;
  const nut = mesh(new THREE.SphereGeometry(0.11, 8, 6), sm("#c08a4a"), 0, -2.1, 0.3); dmp.arms[1].add(nut); dmp.extras.nut = nut; }
// Mami Kobra — serves the thiéb (purple boubou + wrap); Boucher Ketchup (red apron) + Abba No Stress (glasses, relaxed)
const kobra = makeChar({ skin: "#7a4b30", hair: "bun", hairColor: "#111", lashes: true, shirtColor: "#8e3fd6", sleeves: "long", pants: "#8e3fd6", shoes: "#fff", seed: 108,
  shirt: (g, w, h) => { g.fillStyle = "#ff8fbf"; for (let i = 0; i < 5; i++) g.fillRect(0, 30 + i * 60, w, 14); } });
wrap(kobra, "#ff4f9a");
const ketchup = makeChar({ skin: "#4a2c1c", hair: "short", hairColor: "#111", shirtColor: "#ffffff", sleeves: "short", pants: "#333a48", shoes: "#222", seed: 109,
  shirt: (g, w, h) => { g.fillStyle = "#e31b23"; rr(g, w * 0.22, h * 0.25, w * 0.56, h * 0.78, 16); g.fill(); g.fillRect(w * 0.3, 0, 12, h * 0.3); g.fillRect(w * 0.7 - 12, 0, 12, h * 0.3); } });
const abba = makeChar({ skin: "#6b4128", hair: "slick", hairColor: "#111", glasses: true, shirtColor: "#2aa6a0", sleeves: "short", pants: "#f3c623", shoes: "#fff", seed: 110,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.font = `900 40px ${FONT}`; g.textAlign = "center"; g.fillText("NO", w / 2, h * 0.42); g.fillText("STRESS", w / 2, h * 0.62); } });
// Ousmane Sonko — wedding witness (light blue grand boubou)
const sonko = makeChar({ skin: "#4a2c1c", hair: "short", hairColor: "#111", glasses: true, shirtColor: "#bfe3ff", sleeves: "long", pants: "#bfe3ff", shoes: "#5a3a22", seed: 111,
  shirt: (g, w, h) => { g.strokeStyle = "#2f6fe0"; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, h * 0.32); g.lineTo(w / 2 + 50, 0); g.stroke(); } });
// neighbours
const CROWD = [];
const SHIRTS = ["#2f6fe0", "#ff8fbf", "#46b45a", "#f3c623", "#8e63d6", "#ff7a3d", "#2aa6a0", "#e8463c", "#ffffff", "#5bc0ff"];
for (let i = 0; i < 10; i++) {
  const girl = i % 2 === 1;
  const ch = makeChar({ skin: SK[i % SK.length], hair: girl ? "bun" : ["short", "curly", "spiky"][i % 3], hairColor: "#111", lashes: girl, shirtColor: SHIRTS[i], sleeves: i % 3 ? "short" : "long", pants: ["#333a48", "#2c2c35", "#3a5a9a", "#4a3f35"][i % 4], shoes: ["#fff", "#222", "#e8463c"][i % 3], seed: 120 + i });
  if (girl) wrap(ch, ["#ff4f9a", "#2aa6a0", "#ffd84d", "#8e63d6", "#e8463c"][i % 5]);
  CROWD.push(ch);
}
const CH = [adamo, adji, pere, maman, kaliphone, malaw, dmp, kobra, ketchup, abba, sonko, ...CROWD];
for (const ch of CH) scene.add(ch.root);

// ---------------- timeline ----------------
const SH_T = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => c("diemodara", n));
const T = {
  kali: c("kaliphone"), dix: c("dix"), mami: c("mami"), chat: c("chat"), moi: c("moi"), roule: c("roule"), mais: c("mais"), hier: c("hier"), n99: c("99"), jour: c("jour"),
  alors: c("alors"), repasse: c("repasse", 1), marche: c("marche"), dans: c("dans", 2), regarde2: c("regarde", 2), reflechi: c("reflechi"), repondu: c("repondu"),
  cent: c("cent"), tete: c("tete"), tel: c("telephone"), elle1: c("elle", 2), parle: c("parle"), negocie: c("negocie"), thieb2: c("thieb", 2), et_oui: c("diomaye", 1), oui: c("oui"),
  pour: c("pour", 2), auj: c("aujourd'hui"), sonko: c("sonko"), cest: c("c'est", 2), tous: c("tous"), toi: c("toi"), abonne: c("abonnetoi"),
  dakar: c("dakar"), thies: c("thies"), stl: c("saintlouis"), zig: c("ziguinchor"), je: c("mettrai"),
};
// "DIÉMO DARA" shame counter: 97 → 98 (bed) → 99 (yesterday) → 100 (answer) → 1 (every morning)
function shame(t) { if (t < SH_T[4] + 0.3) return 97; if (t < T.n99) return 98; if (t < SH_T[5] + 0.3) return 99; if (t < SH_T[6] + 0.3) return 100; return 1; }

// ---------------- the neighbourhood ----------------
const REF = { houses: [], bowl: null, rays: [] };
function wallTex(col, shut, name) {
  return cvTex(512, 320, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    const r = rng(name ? name.length : 3); g.fillStyle = "rgba(0,0,0,0.06)"; for (let i = 0; i < 140; i++) g.fillRect(r() * w, r() * h, 6 + r() * 20, 3 + r() * 6);
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, h - 26, w, 26);
    for (const x of [40, 352]) { g.fillStyle = "#fff"; rr(g, x - 6, 96, 132, 116, 8); g.fill(); g.fillStyle = "#3a3f4a"; g.fillRect(x, 102, 120, 104);
      g.fillStyle = shut; for (const sx of [x - 26, x + 122]) { g.fillRect(sx, 98, 30, 112); g.fillStyle = "rgba(0,0,0,0.18)"; for (let y = 106; y < 206; y += 14) g.fillRect(sx + 3, y, 24, 4); g.fillStyle = shut; } }
    g.fillStyle = shut; rr(g, 200, 120, 112, 200, 8); g.fill(); g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(254, 120, 4, 200); g.fillStyle = "#ffd84d"; g.beginPath(); g.arc(240, 228, 6, 0, 7); g.fill();
    if (name) { g.fillStyle = "#fff"; rr(g, 150, 30, 212, 60, 12); g.fill(); g.fillStyle = "#222"; g.font = `900 40px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, w / 2, 62); }
  });
}
function makeHouse(o) {
  const g = new THREE.Group();
  const Wd = o.w || 9, Hh = o.h || 5.2;
  const b = rbm(Wd, Hh, 8, sm(o.col, { roughness: 0.9 }), 0.06); b.position.y = Hh / 2; g.add(b);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.1, Hh - 0.1), new THREE.MeshStandardMaterial({ map: wallTex(o.col, o.shut, o.name), roughness: 0.9 })); f.position.set(0, Hh / 2, 4.02); g.add(f);
  // roof terrace parapet
  for (const [x, z, w, d] of [[0, 3.8, Wd, 0.4], [0, -3.8, Wd, 0.4], [Wd / 2 - 0.2, 0, 0.4, 8], [-Wd / 2 + 0.2, 0, 0.4, 8]]) { const p = rbm(w, 0.7, d, sm(o.col, { roughness: 0.9 }), 0.04); p.position.set(x, Hh + 0.35, z); g.add(p); }
  if (o.tank) { const tk = mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.4, 16), sm("#2f6fe0"), 2, Hh + 0.7, -1.5); g.add(tk); }
  g.position.set(o.x, 0, o.z); g.rotation.y = o.face ?? (o.x > 0 ? -Math.PI / 2 : Math.PI / 2); scene.add(g); REF.houses.push(g); return g;
}
function palm(x, z, s = 1) {
  const g = new THREE.Group(); const tm = sm("#8a6a45", { roughness: 0.9 });
  for (let i = 0; i < 6; i++) { const seg = mesh(new THREE.CylinderGeometry(0.28 - i * 0.02, 0.32 - i * 0.02, 1.2, 10), tm, Math.sin(i * 0.35) * 0.4, 0.6 + i * 1.15, 0); seg.rotation.z = -0.07 * i; g.add(seg); }
  const lm = sm("#3f9a3a", { roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const lf = mesh(new THREE.ConeGeometry(0.5, 3.6, 4), lm, 0, 0, 0); lf.scale.set(1, 1, 0.25); const a = (i / 7) * Math.PI * 2; lf.position.set(1.1 + Math.cos(a) * 1.3, 7.2, Math.sin(a) * 1.3); lf.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); g.add(lf); }
  g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); return g;
}
function baobab(x, z, s = 1) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(1.3, 2.0, 6, 14), sm("#9a7a5c", { roughness: 0.95 }), 0, 3, 0));
  for (let i = 0; i < 5; i++) { const a = i * 1.26; const br = mesh(new THREE.CylinderGeometry(0.25, 0.5, 3, 8), sm("#9a7a5c"), Math.cos(a) * 1.2, 6.8, Math.sin(a) * 1.2); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(br);
    const lf = mesh(new THREE.IcosahedronGeometry(1.5, 0), sm("#5f9a3a", { flatShading: true }), Math.cos(a) * 2.4, 8.3, Math.sin(a) * 2.4); g.add(lf); }
  g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); return g;
}
function makeTaxi() {
  const g = new THREE.Group(); const yel = sm("#f6c400", { roughness: 0.35 }), blk = sm("#111", { roughness: 0.4 });
  g.add(at(rbm(3.2, 1.3, 6.4, yel, 0.3), 0, 1.25, 0));
  const cab = rbm(2.9, 1.2, 3.4, sm("#1a2230", { roughness: 0.1, transparent: true, opacity: 0.45 }), 0.3); cab.position.set(0, 2.45, -0.2); g.add(cab);
  for (const [x, z] of [[-1.5, -2.1], [1.5, -2.1], [-1.5, 2.1], [1.5, 2.1]]) { const w = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 18), sm("#1d1d22"), x, 0.62, z); w.rotation.z = Math.PI / 2; g.add(w); }
  const sign = mesh(new THREE.BoxGeometry(1.2, 0.4, 0.4), new THREE.MeshStandardMaterial({ map: cvTex(128, 48, (c2, w, h) => { c2.fillStyle = "#fff"; c2.fillRect(0, 0, w, h); c2.fillStyle = "#111"; c2.font = `900 30px ${FONT}`; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.fillText("TAXI", w / 2, h / 2 + 2); }) }), 0, 3.25, -0.2); g.add(sign);
  for (const x of [-1.0, 1.0]) { const hl = mesh(new THREE.CircleGeometry(0.22, 12), sm("#fff7d0", { emissive: "#fff2b0", emissiveIntensity: 0.8 }), x, 1.4, 3.22); g.add(hl); }
  g.traverse((x) => { if (x.isMesh) x.castShadow = true; }); scene.add(g); return g;
}
function buildWorld() {
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ roughness: 1, map: cvTex(256, 256, (g, w, h) => { g.fillStyle = "#e9cf9e"; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 1400; i++) { g.fillStyle = r() > 0.5 ? "#f1d9ac" : "#dcbd88"; g.fillRect(r() * w, r() * h, 2, 2); } }, [80, 80]) }));
  sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; scene.add(sand);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(10, 120), new THREE.MeshStandardMaterial({ roughness: 1, map: cvTex(128, 512, (g, w, h) => { g.fillStyle = "#d4b27c"; g.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.5 ? "#c9a46c" : "#dcbd88"; g.fillRect(r() * w, r() * h, 3, 2); } g.strokeStyle = "rgba(120,90,50,0.25)"; g.lineWidth = 3; for (const x of [30, 98]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, [1, 6]) }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.02, -15); street.receiveShadow = true; scene.add(street);
  const cols = ["#f2c27a", "#f7d0d8", "#bfe3ff", "#e3f2cf", "#f4e3c4", "#ffd9b8", "#e7d6f7", "#f2a65a"], shut = ["#2f6fe0", "#1fa35a", "#2aa6a0", "#7a4b2a"];
  let k = 0;
  for (const z of [26, 14, 2, -10, -22, -34]) for (const x of [-10.5, 10.5]) {
    const o = { x, z, col: cols[k % cols.length], shut: shut[k % shut.length], tank: k % 3 === 0 };
    if (x === -10.5 && z === -10) Object.assign(o, { name: "FAYE", col: "#f4e3c4", shut: "#1fa35a" });
    if (x === 10.5 && z === 2) Object.assign(o, { name: "ADAMO", col: "#e3f2cf", shut: "#e31b23" });
    makeHouse(o); k++;
  }
  for (const [x, z] of [[-6.4, 20], [6.4, 8], [6.4, -16], [-6.4, -28]]) palm(x, z, 0.9);
  baobab(18, -48, 1.1); baobab(-22, 34, 1);
  // flag bunting across the street (wedding + general)
  const bunt = new THREE.Group();
  for (const z of [-2, -18]) for (let i = 0; i < 12; i++) { const f = mesh(new THREE.ConeGeometry(0.4, 0.8, 3), sm([GREEN, YELLOW, RED][i % 3]), -5.5 + i, 6.2 - Math.sin((i / 11) * Math.PI) * 0.8, z); f.rotation.x = Math.PI; bunt.add(f); }
  scene.add(bunt); REF.bunt = bunt;
  // bus stop "ARRÊT" at the end of the street
  const pole = mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 10), sm("#555"), 6.2, 2.5, -46); scene.add(pole);
  const bs = mesh(new THREE.BoxGeometry(2.6, 1.3, 0.15), new THREE.MeshStandardMaterial({ map: cvTex(256, 128, (g, w, h) => { g.fillStyle = "#2f6fe0"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = `900 56px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ARRÊT", w / 2, 56); g.font = `800 28px ${FONT}`; g.fillText("BUS", w / 2, 102); }) }), 6.2, 5.2, -46); scene.add(bs);
  // football pitch (sand) with a goal — behind the houses, x = 34
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(26, 34), new THREE.MeshStandardMaterial({ color: "#e2c48f", roughness: 1 })); pitch.rotation.x = -Math.PI / 2; pitch.position.set(34, 0.03, -10); pitch.receiveShadow = true; scene.add(pitch);
  const wm = sm("#ffffff", { roughness: 0.5 });
  for (const x of [30.5, 37.5]) scene.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.6, 10), wm, x, 1.8, -24));
  { const bar = mesh(new THREE.CylinderGeometry(0.15, 0.15, 7.2, 10), wm, 34, 3.6, -24); bar.rotation.z = Math.PI / 2; scene.add(bar);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.6), new THREE.MeshStandardMaterial({ transparent: true, side: THREE.DoubleSide, map: cvTex(128, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 1.5; for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }) })); net.position.set(34, 1.8, -25.6); scene.add(net); }
  const wall = mesh(new THREE.BoxGeometry(26, 3, 0.6), new THREE.MeshStandardMaterial({ map: cvTex(512, 64, (g, w, h) => { g.fillStyle = "#f2a65a"; g.fillRect(0, 0, w, h); g.fillStyle = GREEN; g.fillRect(0, 0, w / 3, 10); g.fillStyle = YELLOW; g.fillRect(w / 3, 0, w / 3, 10); g.fillStyle = RED; g.fillRect((2 * w) / 3, 0, w / 3, 10); g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.fillText("TERRAIN DU QUARTIER", w / 2, 48); }) }), 34, 1.5, -28); scene.add(wall);
  const ball = mesh(new THREE.SphereGeometry(0.42, 18, 14), new THREE.MeshStandardMaterial({ map: cvTex(64, 32, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(6 + i * 11, 8 + (i % 2) * 16, 5, 0, 7); g.fill(); } }) })); scene.add(ball); REF.ball = ball;
  // courtyard with the thiéb (x = -34)
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshStandardMaterial({ map: cvTex(256, 192, (g, w, h) => { const cs = ["#e31b23", "#fff", GREEN, "#fff", "#ffd84d", "#fff"]; for (let i = 0; i < 24; i++) { g.fillStyle = cs[i % cs.length]; g.fillRect(0, i * 8, w, 8); } }), roughness: 0.9 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-34, 0.05, 0); mat.receiveShadow = true; scene.add(mat);
  const bowl = new THREE.Group(); bowl.add(mesh(new THREE.CylinderGeometry(1.7, 1.2, 0.7, 30), sm("#e8e2d6", { metalness: 0.3, roughness: 0.4 }), 0, 0.35, 0));
  const rice = mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.2, 30), new THREE.MeshStandardMaterial({ roughness: 0.9, map: cvTex(128, 128, (g, w, h) => { g.fillStyle = "#e0782a"; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 400; i++) { g.fillStyle = r() > 0.5 ? "#f09040" : "#c8601e"; g.fillRect(r() * w, r() * h, 3, 2); } }) }), 0, 0.72, 0); bowl.add(rice);
  for (const [x, z, col, s] of [[0, 0, "#c9c2b0", 0.6], [0.7, 0.4, "#2f8f3a", 0.3], [-0.6, -0.5, "#ff8a2a", 0.32], [-0.7, 0.6, "#f2e6c8", 0.28], [0.6, -0.6, "#8a5a3c", 0.3]]) { const v = mesh(new THREE.SphereGeometry(s, 12, 8), sm(col), x, 0.85, z); v.scale.y = 0.6; bowl.add(v); }
  bowl.position.set(-34, 0.05, 0); scene.add(bowl); REF.bowl = bowl;
  for (const [x, z, w, d] of [[-34, -5, 16, 0.6], [-42, 0, 0.6, 10], [-26, 3, 0.6, 4]]) { const wl = rbm(w, 3.2, d, sm("#f2c27a", { roughness: 0.95 }), 0.05); wl.position.set(x, 1.6, z); scene.add(wl); }
  palm(-40, -3, 0.9);
  // cat + mouse corner (x = -34, z = 12)
  const cat = new THREE.Group(); const cm = sm("#e0a050"); cat.add(mesh(new RoundedBoxGeometry(1.6, 0.8, 0.8, 2, 0.25), cm, 0, 0.45, 0)); cat.add(mesh(new RoundedBoxGeometry(0.75, 0.7, 0.7, 2, 0.2), cm, 0.95, 0.65, 0));
  for (const z of [-0.2, 0.2]) cat.add(mesh(new THREE.ConeGeometry(0.15, 0.3, 4), cm, 1.1, 1.1, z)); const tail = mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 6), cm, -1.0, 0.7, 0); tail.rotation.z = 0.9; cat.add(tail);
  const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), sm("#222")); eye.position.set(1.33, 0.72, 0); eye.rotation.y = Math.PI / 2; cat.add(eye);
  cat.position.set(-34, 0, 12); cat.rotation.y = -0.4; scene.add(cat); REF.cat = cat;
  const mouse = new THREE.Group(); mouse.add(mesh(new THREE.SphereGeometry(0.3, 12, 8), sm("#9a9a9a"), 0, 0.25, 0)); mouse.add(mesh(new THREE.SphereGeometry(0.12, 8, 6), sm("#ff8fbf"), 0.1, 0.5, 0.15), mesh(new THREE.SphereGeometry(0.12, 8, 6), sm("#ff8fbf"), 0.1, 0.5, -0.15));
  scene.add(mouse); REF.mouse = mouse;
  for (const [x, z, w, d] of [[-34, 16.5, 12, 0.6], [-40.5, 12, 0.6, 9]]) { const wl = rbm(w, 3.2, d, sm("#f7d0d8", { roughness: 0.95 }), 0.05); wl.position.set(x, 1.6, z); scene.add(wl); }
  // Adamo's bedroom (x = 40, z = 30)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#e9e2d0" : "#d8cdb4"; g.fillRect(i * 16, j * 16, 16, 16); } }, [3, 3]) })); floor.rotation.x = -Math.PI / 2; floor.position.set(40, 0.05, 30); floor.receiveShadow = true; scene.add(floor);
  for (const [x, z, w, d] of [[40, 24, 14, 0.4], [33, 30, 0.4, 12]]) { const wl = rbm(w, 7, d, sm("#bfe3ff", { roughness: 0.95 }), 0.04); wl.position.set(x, 3.5, z); scene.add(wl); }
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshStandardMaterial({ map: cvTex(192, 128, (g, w, h) => { stripes([GREEN, YELLOW, RED])(g, w, h); star(g, w / 2, h / 2, 26, GREEN); }) })); poster.position.set(40, 4.6, 24.25); scene.add(poster);
  const bed = new THREE.Group(); bed.add(at(rbm(4.4, 1.1, 7.4, sm("#7a4b2a"), 0.1), 0, 0.55, 0), at(rbm(4.2, 0.6, 7.2, sm("#ffffff"), 0.2), 0, 1.35, 0));
  const blanket = new THREE.Mesh(new RoundedBoxGeometry(4.3, 0.3, 4.6, 2, 0.12), new THREE.MeshStandardMaterial({ map: cvTex(128, 128, stripes(["#2f6fe0", "#ffd84d", "#e31b23", "#2f6fe0", "#ffd84d"])) })); blanket.position.set(0, 1.72, 1.2); bed.add(blanket);
  bed.add(at(rbm(2.6, 0.5, 1.2, sm("#fff6e0"), 0.2), 0, 1.85, -2.9));
  bed.position.set(38.5, 0, 28.6); scene.add(bed); REF.bed = bed;
  const board = new THREE.Group(); board.add(at(rbm(4.2, 0.2, 1.3, sm("#d8d8d8"), 0.08), 0, 3.2, 0)); for (const x of [-1.3, 1.3]) { const l = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 6), sm("#555"), x, 1.6, 0); l.rotation.z = x > 0 ? 0.25 : -0.25; board.add(l); }
  const boubou = mesh(new THREE.BoxGeometry(2.4, 0.08, 1.1), sm("#f7f5ef", { roughness: 0.8 }), 0, 3.36, 0); board.add(boubou); board.position.set(44.5, 0, 31.5); scene.add(board); REF.board = board; REF.boubou = boubou;
  // far skyline (Dakar)
  const r = rng(12);
  for (let i = 0; i < 18; i++) { const hgt = 12 + r() * 30, x = -140 + i * 16 + r() * 6, z = -170 - r() * 40;
    const bm = new THREE.Mesh(new THREE.BoxGeometry(10 + r() * 6, hgt, 10), new THREE.MeshStandardMaterial({ roughness: 0.8, map: cvTex(64, 128, (g, w, h) => { g.fillStyle = ["#f2c27a", "#e7d6f7", "#bfe3ff", "#f7d0d8"][i % 4]; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(60,60,80,0.45)"; for (let y = 6; y < h; y += 12) for (let xx = 6; xx < w; xx += 14) g.fillRect(xx, y, 7, 6); }) }));
    bm.position.set(x, hgt / 2, z); scene.add(bm); }
  // sky light rays (shout)
  const rayM = new THREE.MeshBasicMaterial({ color: "#fff6c0", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 9; i++) { const ry = new THREE.Mesh(new THREE.ConeGeometry(2.2, 70, 12, 1, true), rayM); ry.position.set(-20 + i * 5, 35, -10 - (i % 3) * 12); ry.rotation.z = (i - 4) * 0.08; scene.add(ry); REF.rays.push(ry); }
  REF.rayM = rayM;
  REF.taxi = makeTaxi();
}

// ---------------- helpers ----------------
function put(ch, x, y, z, ry = 0, s = 1) { ch.root.visible = true; ch.root.position.set(x, y, z); ch.root.rotation.y = ry; ch.root.scale.setScalar(s); ch.scale = s; return ch; }
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.02 * a; ch.arms[0].rotation.z = -0.05 - Math.sin(t * 2.2) * 0.02 * a; ch.arms[1].rotation.z = 0.05 + Math.sin(t * 2.2) * 0.02 * a; ch.neck.rotation.y += Math.sin(t * 0.9) * 0.05 * a; }
function walk(ch, t, sp = 1) { const p = Math.sin(t * 7 * sp); ch.legs[0].rotation.x = p * 0.6; ch.legs[1].rotation.x = -p * 0.6; ch.arms[0].rotation.x = -p * 0.5; ch.arms[1].rotation.x = p * 0.5; ch.hips.position.y = 2 + Math.abs(Math.cos(t * 7 * sp)) * 0.1; }
function sit(ch) { ch.legs[0].rotation.x = -1.5; ch.legs[1].rotation.x = -1.5; ch.hips.position.y = 0.62; }
function talk(ch, t, base, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
function lookUp(ch, k = 1) { ch.neck.rotation.x = -0.55 * k; }
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6 * ch.scale; return v; }
function F(ch, o) { return (u) => { const hc = headC(ch); const K = o.k ?? 2.5; const d = K * lerp(o.d, o.d1 ?? o.d, u), yw = lerp(o.yaw || 0, o.yaw1 ?? (o.yaw || 0), u), dy = lerp(o.dy || 0, o.dy1 ?? (o.dy || 0), u); const a = ch.root.rotation.y + yw; const pos = hc.clone().add(V(Math.sin(a) * d, dy * ch.scale + 0.05, Math.cos(a) * d)); const look = hc.clone().add(V(0, (o.ly || 0) * ch.scale, 0)); return { pos, look }; }; }
function C(p0, l0, p1, l1) { return (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) }); }
const SH = [];
function S(t, fov, cam, fn, o = {}) { SH.push({ t, fov, cam, fn, ...o }); }
const MOOD = { happy: { eyes: "happy", mouth: "grin" }, open: { eyes: "open", mouth: "smile" }, shock: { eyes: "wide", mouth: "o", brows: "up" }, proud: { eyes: "sparkle", mouth: "grin" }, sad: { eyes: "sad", mouth: "frown", brows: "sad" }, lazy: { eyes: "squint", mouth: "flat" }, love: { eyes: "sparkle", mouth: "smile", blush: true } };
const shouting = (t) => SH_T.some((s) => t >= s - 0.05 && t < s + 1.9);
const STREET_CROWD = [[-5.2, 18], [5.4, 12], [-5.0, 4], [5.2, -2], [-5.4, -8], [5.0, -14], [-5.2, -20], [4.8, 22]];
function crowdStreet(t, up = false) {
  STREET_CROWD.forEach(([x, z], i) => { const ch = CROWD[i]; put(ch, x, 0.05, z, x > 0 ? -Math.PI / 2 + 0.5 : Math.PI / 2 - 0.5); idle(ch, t + i);
    if (up || shouting(t)) { lookUp(ch); ch.face({ eyes: "wide", mouth: "o", brows: "up" }); } else ch.face({ eyes: "open", mouth: i % 2 ? "smile" : "flat" }); });
}

// ---------------- SHOTS ----------------
// 1 — HOOK: aerial over the neighbourhood → first shout
S(0, 48, C([0, 26, 46], [0, 0, 0], [0, 22, 34], [0, 0, -6]), (lt, d, t) => { crowdStreet(t); }, { label: "QUELQUE PART AU SÉNÉGAL" });
// 2 — "Et tout le quartier l'entend." (neighbours look up)
S(c("tout", 1) - 0.1, 44, C([0, 4.2, 24], [0, 5.5, 4], [0, 3.8, 20], [0, 6.0, 0]), (lt, d, t) => { crowdStreet(t, true); });
// 3 — "Kaliphone a pris le taxi de Malaw Pikine… pour traverser la rue."
S(T.kali - 0.1, 46, C([-3, 5.6, 25], [0.5, 2.2, 10], [-2.6, 5.2, 23.5], [0, 2.2, 10]), (lt, d, t) => {
  const t0 = c("traverser") - 0.2, u = eio(clamp((t - t0) / 1.6, 0, 1));
  REF.taxi.visible = true; REF.taxi.position.set(lerp(3.5, -3.5, u), 0, 10); REF.taxi.rotation.y = -Math.PI / 2;
  const tx = lerp(3.5, -3.5, u); put(kaliphone, tx + 0.2, 0.55, 9.3, -Math.PI / 2 + 0.25, 0.62); sit(kaliphone); kaliphone.hips.position.y = 1.4; kaliphone.face(u >= 1 ? MOOD.proud : MOOD.lazy); kaliphone.arms[1].rotation.set(-2.6, 0, 0.4 + Math.sin(t * 9) * 0.3);
  put(malaw, tx - 0.4, 0.55, 10.7, -Math.PI / 2, 0.62); sit(malaw); malaw.hips.position.y = 1.4; malaw.face(MOOD.happy); malaw.arms[0].rotation.set(-1.3, 0, 0); malaw.arms[1].rotation.set(-1.3, 0, 0);
}, { label: "KALIPHONE + MALAW PIKINE", sticker: { at: () => c("traverser"), text: "7 MÈTRES 🚕" } });
// 4 — "Dix Mille Problèmes a regardé le ballon rentrer… en mangeant ses cacahuètes."
S(T.dix - 0.1, 42, C([38.5, 5.2, -6], [34, 2.2, -22], [37.5, 4.8, -8.5], [34, 2.0, -22]), (lt, d, t) => {
  put(dmp, 34.6, 0.05, -21.8, 0.25); idle(dmp, t); dmp.extras.nuts.visible = true; dmp.extras.nut.visible = true; dmp.arms[0].rotation.set(-1.2, 0, 0.2);
  const ch = Math.sin(t * 5); dmp.arms[1].rotation.set(ch > 0 ? -2.3 : -1.6, 0, -0.35); dmp.face({ eyes: "squint", mouth: ch > 0 ? "o" : "flat", look: [-0.5, 0] });
  const u = clamp((t - (T.dix + 0.3)) / 2.6, 0, 1); REF.ball.visible = true; REF.ball.position.set(lerp(29, 32.2, u), 0.42, lerp(-10, -24.6, u)); REF.ball.rotation.x = -u * 12;
}, { label: "LE GARDIEN : DIX MILLE PROBLÈMES" });
// 5 — "Mami Kobra a servi le thiéb d'hier…"
S(T.mami - 0.1, 46, C([-34, 10, 13.5], [-34, 2.4, -0.5], [-33.2, 9.4, 12.5], [-34, 2.4, -0.5]), (lt, d, t) => {
  put(kobra, -34, 0.05, -2.6, 0); idle(kobra, t); talk(kobra, t, MOOD.happy); kobra.arms[0].rotation.set(-1.2, 0, 0.3); kobra.arms[1].rotation.set(-1.2, 0, -0.3);
  put(ketchup, -36.4, 0.05, 1.4, 2.4); sit(ketchup); ketchup.face(MOOD.open); ketchup.arms[1].rotation.set(-1.2, 0, 0);
  put(abba, -31.6, 0.05, 1.4, -2.4); sit(abba); abba.face(t > c("jure") ? { eyes: "squint", mouth: "wobble", brows: "up" } : MOOD.happy);
}, { label: "MAMI KOBRA", sticker: { at: () => c("d'hier") , text: "📅 D'HIER" } });
// 6 — "Même le chat attend que la souris vienne toute seule."
S(T.chat - 0.3, 40, C([-29.5, 3.6, 5], [-34.2, 0.8, 12.6], [-30, 3.2, 6], [-34.2, 0.8, 12.6]), (lt, d, t) => {
  REF.mouse.visible = true; const u = clamp(lt / d, 0, 1); REF.mouse.position.set(lerp(-37.5, -34.6, u), 0, lerp(13.8, 12.4, u)); REF.mouse.rotation.y = -0.6;
}, { label: "LE CHAT", zzz: true });
// 7 — "Moi, c'est Adamo. Et la voix me connaît très bien."
S(T.moi - 0.1, 40, F(adamo, { d: 3.6, d1: 3.0, yaw: 0.25, dy: 0.15, ly: -0.7 }), (lt, d, t) => {
  put(adamo, 3.8, 0.05, 3.2, -Math.PI / 2 + 0.55); idle(adamo, t); talk(adamo, t, MOOD.proud, "grin"); adamo.arms[1].rotation.set(-2.7, 0, 0.35 + Math.sin(t * 9) * 0.3);
}, { label: "ADAMO", counter: true });
// 8 — "Le matin, je ne me lève pas… je roule hors du lit."
S(c("matin", 2) - 0.1, 44, C([45, 7.5, 40], [38.5, 1.8, 28.6], [44, 7.0, 38.5], [37.5, 1.5, 28.6]), (lt, d, t) => {
  const u = eio(clamp((t - T.roule) / 0.9, 0, 1));
  put(adamo, 38.5 - u * 3.2, 2.0 - u * 1.55, 31.6, 0); adamo.root.rotation.x = -Math.PI / 2; adamo.root.rotation.z = u * Math.PI * 1.5;
  adamo.face(u > 0.9 ? { eyes: "closed", mouth: "o" } : { eyes: "closed", mouth: "smile" });
}, { counter: true, zzz: (t) => t < T.roule });
// 9 — "Mais attention : à la centième fois, la voix appelle ta maman. Hier, j'étais à 99."
S(T.mais - 0.1, 40, F(adamo, { d: 3.4, d1: 2.8, yaw: 0.1, dy: 0.1, ly: -0.7 }), (lt, d, t) => {
  put(adamo, 3.8, 0.05, 3.2, -Math.PI / 2 + 0.55); idle(adamo, t); adamo.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); adamo.arms[0].rotation.set(-2.9, 0, 0.7); adamo.arms[1].rotation.set(-2.9, 0, -0.7);
}, { counter: true });
// 10 — "…demander la main d'Adji Mass à son père, Diomaye Faye."
S(T.jour - 0.1, 42, C([-1.5, 5.8, -0.5], [-7, 3.6, -10], [-2, 5.4, -2], [-7, 3.6, -10]), (lt, d, t) => {
  put(pere, -6.4, 0.05, -11.4, Math.PI / 2 - 0.5); idle(pere, t); pere.face({ eyes: "open", mouth: "flat" }); pere.arms[0].rotation.set(-0.5, 0, 0.6); pere.arms[1].rotation.set(-0.5, 0, -0.6);
  put(adji, -6.4, 0.05, -8.0, Math.PI / 2 - 0.4); idle(adji, t); adji.face(MOOD.love); REF.bunt.visible = false;
}, { counter: true, labels: [{ who: () => adji, text: "💚 ADJI MASS", oy: -3.2 }, { who: () => pere, text: "SON PÈRE : DIOMAYE FAYE" }] });
// 11 — "Alors j'ai fait des efforts. Des vrais. J'ai repassé mon boubou moi-même."
S(T.alors - 0.1, 42, C([47.5, 7.0, 26.2], [44.5, 3.6, 32.5], [47, 6.6, 26.8], [44.5, 3.6, 32.5]), (lt, d, t) => {
  put(adamo, 44.5, 0.05, 33.4, Math.PI); idle(adamo, t); adamo.extras.iron.visible = true; adamo.arms[1].rotation.set(-1.0 + Math.sin(t * 6) * 0.12, Math.sin(t * 6) * 0.3, 0); adamo.face({ eyes: "squint", mouth: "flat", brows: "angry" });
}, { counter: true, label: "MODE EFFORT 💪" });
// 12 — "J'ai marché jusqu'à l'arrêt de bus : deux cents mètres."
S(T.marche - 0.15, 46, C([2.5, 4.4, -52], [4.8, 3.0, -38], [2.8, 4.2, -51.5], [4.8, 3.0, -41]), (lt, d, t) => {
  const z = lerp(-34, -44.2, clamp(lt / (d - 0.3), 0, 1)); put(adamo, 4.8, 0.05, z, Math.PI); walk(adamo, t, 0.8); adamo.face({ eyes: "squint", mouth: "wobble", brows: "angry" }); adamo.red(0.15);
}, { counter: true, sticker: { at: () => c("200"), text: "200 M 😤" } });
// 13 — "Et dans le ciel… silence. J'étais trop fier."
S(T.dans - 0.1, 40, F(adamo, { d: 3.5, d1: 3.0, yaw: 0.3, dy: -0.3, ly: 0.2 }), (lt, d, t) => {
  put(adamo, 4.8, 0.05, -44.2, 0.3); idle(adamo, t); adamo.face(t > c("fier") - 0.2 ? MOOD.proud : { eyes: "open", mouth: "flat", look: [0, 0.6] }); lookUp(adamo, t < c("fier") - 0.2 ? 0.8 : 0);
  if (t > c("fier") - 0.2) { adamo.arms[0].rotation.set(-0.5, 0, 0.9); adamo.arms[1].rotation.set(-0.5, 0, -0.9); }
}, { counter: true, sparkle: (t) => t > c("fier") - 0.2 });
// 14 — Diomaye Faye: "Qu'est-ce que tu as fait dans ta vie ?" … "J'ai repassé mon boubou."
S(T.regarde2 - 0.4, 44, C([2.4, 5.0, -17.6], [-5.7, 3.7, -9.7], [2.0, 4.8, -17.2], [-5.7, 3.7, -9.7]), (lt, d, t) => {
  REF.bunt.visible = false; put(pere, -7.0, 0.05, -11.0, 0.55); idle(pere, t); pere.arms[0].rotation.set(-0.5, 0, 0.6); pere.arms[1].rotation.set(-0.5, 0, -0.6);
  put(adamo, -4.4, 0.05, -8.4, Math.PI + 0.65); idle(adamo, t);
  const tq = c("qu'estce"), tr = T.reflechi, ta = c("repondu") + 0.4;
  if (t < tr) talk(pere, t, { eyes: "squint", mouth: "flat" }, "open"); else pere.face({ eyes: "squint", mouth: "flat" });
  if (t < tr) adamo.face({ eyes: "wide", mouth: "flat" }); else if (t < ta) { adamo.face({ eyes: "open", mouth: "flat", look: [0.4, 0.6] }); adamo.arms[1].rotation.set(-2.4, 0, -0.9); } else { talk(adamo, t, MOOD.proud, "grin"); }
  const bub = []; if (t > tq - 0.05 && t < tr) bub.push({ who: pere, at: tq - (T.regarde2 - 0.4), text: "Qu'est-ce que tu as fait dans ta vie ?", size: 38 });
  if (t > tr && t < ta) bub.push({ who: adamo, at: tr - (T.regarde2 - 0.4), text: "🤔 …", size: 50 });
  if (t > ta) bub.push({ who: adamo, at: ta - (T.regarde2 - 0.4), text: "J'ai repassé mon boubou.", size: 42 });
  return bub;
}, { counter: true });
// 15 — shout 6 → "Cent. Le ciel s'est éclairé. Tout le quartier a levé la tête."
S(SH_T[5] - 0.05, 48, C([0, 16, 30], [0, 6, -6], [0, 18, 26], [0, 9, -6]), (lt, d, t) => { crowdStreet(t, t > T.tete); }, { counter: true, glow: (t) => t > T.cent });
// 16 — "Mon téléphone a sonné : Mame Ndiaye Savon. Maman."
S(T.tel - 0.1, 40, F(adamo, { d: 3.4, d1: 2.9, yaw: 0.25, dy: 0.1, ly: -0.8 }), (lt, d, t) => {
  put(adamo, -4.4, 0.05, -8.4, 0.6); idle(adamo, t); adamo.extras.phone.visible = true; adamo.arms[1].rotation.set(-2.3, 0, -0.9); adamo.face({ eyes: "wide", mouth: "wobble", brows: "sad" });
}, { counter: true, call: true });
// 17 — "Elle est arrivée en deux minutes, en courant, les sandales à la main."
S(T.elle1 - 0.1, 46, C([3.5, 4.0, -22], [0, 2.6, 10], [3.0, 3.8, -20], [0, 2.6, -2]), (lt, d, t) => {
  const z = lerp(18, -14, clamp(lt / d, 0, 1)); put(maman, 0, 0.05, z, Math.PI); walk(maman, t * 1.6, 1.2); maman.extras.sandal0.visible = maman.extras.sandal1.visible = true;
  maman.arms[0].rotation.set(-2.6 + Math.sin(t * 11) * 0.3, 0, -0.3); maman.arms[1].rotation.set(-2.6 - Math.sin(t * 11) * 0.3, 0, 0.3); maman.face({ eyes: "squint", mouth: "open", brows: "angry" });
  crowdStreet(t);
}, { counter: true, label: "MAMAN : MAME NDIAYE SAVON", sticker: { at: () => c("deux") - 0.1, text: "⏱ 2 MIN" } });
// 18 — "Elle a parlé au père pendant une heure. Elle a négocié, elle a supplié… elle a même fait du thiéb."
S(T.parle - 0.1, 44, C([2.4, 5.0, -17.6], [-5.8, 3.4, -9.8], [2.0, 4.8, -17.2], [-5.8, 3.4, -9.8]), (lt, d, t) => {
  put(pere, -7.0, 0.05, -11.0, 0.55); idle(pere, t); REF.bunt.visible = false; pere.face(t > T.thieb2 ? { eyes: "open", mouth: "o", brows: "up" } : { eyes: "squint", mouth: "flat" }); pere.arms[0].rotation.set(-0.5, 0, 0.6); pere.arms[1].rotation.set(-0.5, 0, -0.6);
  const kneel = t > c("supplie") - 0.1 && t < T.thieb2 - 0.1;
  put(maman, -4.6, kneel ? -0.9 : 0.05, -8.6, Math.PI + 0.6); idle(maman, t); talk(maman, t, { eyes: kneel ? "sad" : "open", mouth: "smile", brows: kneel ? "sad" : "up" }, "open");
  if (kneel) { maman.legs[0].rotation.x = -1.4; maman.legs[1].rotation.x = -1.4; maman.arms[0].rotation.set(-1.9, 0, 0.35); maman.arms[1].rotation.set(-1.9, 0, -0.35); }
  else maman.arms[1].rotation.set(-1.6 + Math.sin(t * 5) * 0.3, 0, 0.2);
  REF.bowl2 = t > T.thieb2 - 0.1;
}, { counter: true, clock: true });
// 19 — "Et Diomaye Faye a dit oui."
S(T.et_oui - 0.15, 40, F(pere, { d: 3.4, d1: 3.0, yaw: -0.2, dy: 0.15, ly: -0.6 }), (lt, d, t) => {
  put(pere, -7.0, 0.05, -11.0, 0.55); idle(pere, t); pere.face(t > T.oui ? MOOD.happy : { eyes: "squint", mouth: "flat" }); if (t > T.oui) pere.arms[1].rotation.set(-2.6, 0, 0.35);
  put(maman, -4.6, 0.05, -8.6, Math.PI + 0.6); idle(maman, t); maman.face(MOOD.proud);
}, { counter: true });
// 20 — "Pour la première fois, le ciel a applaudi… pour Maman."
S(T.pour - 0.1, 44, F(maman, { d: 3.8, d1: 3.1, yaw: 0.15, dy: 0.4, ly: -0.3 }), (lt, d, t) => {
  put(maman, 0, 0.05, -4, 0); idle(maman, t); maman.face(MOOD.proud); maman.arms[0].rotation.set(-2.7, 0, -0.4); maman.arms[1].rotation.set(-2.7, 0, 0.4); lookUp(maman, 0.4); crowdStreet(t); REF.bunt.visible = false;
}, { label: "👏 POUR MAMAN", claps: true, glow: () => true });
// 21 — "Aujourd'hui, je suis marié, et Ousmane Sonko était mon témoin."
S(T.auj - 0.1, 44, C([0, 5.6, 7], [0, 3.4, -6], [0, 5.2, 5], [0, 3.4, -6]), (lt, d, t) => {
  put(adamo, -1.4, 0.05, -6, 0.15); idle(adamo, t); adamo.face(MOOD.happy); put(adji, 1.4, 0.05, -6, -0.15); idle(adji, t); adji.face(MOOD.love);
  adamo.arms[1].rotation.set(-0.9, 0, -0.5); adji.arms[0].rotation.set(-0.9, 0, 0.5);
  put(sonko, 4.6, 0.05, -7.4, -0.4); idle(sonko, t); sonko.face(MOOD.happy); if (t > T.sonko) sonko.arms[1].rotation.set(-2.5, 0, 0.3);
  put(maman, -4.6, 0.05, -7.6, 0.4); idle(maman, t); maman.face(MOOD.proud); crowdStreet(t);
}, { label: "💍 MARIÉS", confetti: true, labels: [{ who: () => sonko, text: "TÉMOIN : OUSMANE SONKO", at: () => T.sonko }] });
// 22 — "C'est Maman qui fait les efforts." (Maman irons, Adamo chills)
S(T.cest - 0.1, 46, C([46.5, 8.0, 41.5], [42, 2.6, 30], [46, 7.6, 40.5], [42, 2.6, 30]), (lt, d, t) => {
  put(maman, 44.5, 0.05, 29.6, 0); idle(maman, t); maman.arms[1].rotation.set(-1.0 + Math.sin(t * 6) * 0.12, Math.sin(t * 6) * 0.3, 0); maman.face({ eyes: "squint", mouth: "flat", brows: "angry" });
  put(adamo, 38.5, 1.95, 30.0, 0); adamo.root.rotation.x = -Math.PI / 2; adamo.face({ eyes: "closed", mouth: "smile" });
}, { counter: true, iron: "maman" });
// 23 — "Et tous les matins, le ciel me réveille : DIÉMO DARA !"
S(T.tous - 0.1, 44, C([45, 7.5, 40], [38.5, 1.8, 28.6], [44, 7.0, 38.5], [38.5, 1.8, 28.6]), (lt, d, t) => {
  const s7 = SH_T[6]; put(adamo, 38.5, 2.0 + (t > s7 ? Math.max(0, Math.sin((t - s7) * 6)) * 0.8 : 0), 31.6, 0); adamo.root.rotation.x = -Math.PI / 2;
  adamo.face(t > s7 ? { eyes: "wide", mouth: "o", brows: "up" } : { eyes: "closed", mouth: "smile" });
}, { counter: true, zzz: (t) => t < SH_T[6] });
// 24 — CTA: "Et toi, si tu es Sénégalais et que tu ne t'abonnes pas… DIÉMO DARA ! Abonne-toi…"
S(T.toi - 0.1, 42, F(adamo, { d: 5.0, d1: 4.4, yaw: 0.05, dy: 0.3, ly: 0.9 }), (lt, d, t) => {
  put(adamo, 0, 0.05, -2, 0); idle(adamo, t);
  if (t < SH_T[7]) { talk(adamo, t, { eyes: "squint", mouth: "smirk" }, "grin"); adamo.arms[1].rotation.set(-1.6, 0, -0.1); }
  else { talk(adamo, t, MOOD.happy, "grin"); adamo.arms[0].rotation.set(-2.7, 0, -0.4); adamo.arms[1].rotation.set(-2.7, 0, 0.4 + Math.sin(t * 9) * 0.3); }
  crowdStreet(t);
}, { cta: true });

// ---------------- captions + overlays ----------------
const SPECIAL = { "saint-louis": "Saint-Louis", "diémo": "DIÉMO", "dara": "DARA" };
const groups = [];
{
  let cur = [];
  const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) {
    const raw = w.w.trim(), clean = raw.replace(/[.,!?;:"«»…]/g, "").trim(), low = clean.toLowerCase();
    if (!clean) continue;
    if (raw.startsWith("DIÉMO")) { flush(); groups.push({ s: w.s, text: "", shout: true }); continue; }
    const t = SPECIAL[low] || (KEEP_CASE.has(low) ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() : low);
    cur.push({ s: w.s, t }); if (/[.,!?;:»…]$/.test(raw) || cur.length >= 3) flush();
  }
  flush();
}
const HOOK_END = SH_T[0] - 0.05;
const capEl = document.getElementById("cap");
function caption(t) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = t < HOOK_END || shouting(t) ? "" : g ? g.text : ""; }
const bubLayer = document.getElementById("bubbles"), BUBS = [];
function bubbleEl(i) { if (!BUBS[i]) { const d = document.createElement("div"); d.className = "bub"; d.innerHTML = '<div class="b"></div><div class="tail"></div>'; bubLayer.appendChild(d); BUBS[i] = d; } return BUBS[i]; }
const el = (css, html) => { const d = document.createElement("div"); d.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;font-family:Montserrat,sans-serif;" + css; d.innerHTML = html || ""; bubLayer.appendChild(d); return d; };
const OUT = "-webkit-text-stroke:3px #000;text-shadow:0 7px 0 #000,0 0 26px rgba(0,0,0,.55)";
// top label pill
const label = el("width:1080px;display:flex;justify-content:center;opacity:0", `<div class="p" style="margin-top:170px;background:${YELLOW};color:#111;font-weight:900;font-size:44px;padding:10px 32px;border-radius:40px;border:5px solid #111;box-shadow:0 10px 24px rgba(0,0,0,.3);white-space:nowrap"></div>`);
const labelP = label.querySelector(".p");
// name labels over characters
const NL = [0, 1].map(() => el(`opacity:0;background:${YELLOW};color:#111;font-weight:900;font-size:36px;padding:6px 22px;border-radius:30px;border:4px solid #111;white-space:nowrap`));
// shame counter
const cnt = el("left:700px;top:250px;opacity:0", `<div style="background:#fff;border:5px solid ${RED};border-radius:24px;padding:8px 24px;text-align:center;box-shadow:0 10px 24px rgba(0,0,0,.3)"><div style="font-weight:900;font-size:28px;color:${RED};letter-spacing:.04em">DIÉMO DARA</div><div class="n" style="font-weight:900;font-size:62px;line-height:1.05;color:#111"></div></div>`);
const cntN = cnt.querySelector(".n");
// shout overlay: rays + giant text
const rays = el("width:1080px;height:1920px;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 32%, rgba(255,240,150,.55) 0deg 9deg, rgba(255,255,255,0) 9deg 22deg)");
const shout = el(`width:1080px;text-align:center;opacity:0;font-weight:900;line-height:.95;${OUT}`, `<div class="a" style="margin-top:380px;font-size:190px;color:${YELLOW}">DIÉMO</div><div class="b" style="font-size:210px;color:${RED}">DARA !</div>`);
const shA = shout.querySelector(".a"), shB = shout.querySelector(".b");
// hook
const hook = el(`width:1080px;text-align:center;font-weight:900;color:#fff;line-height:1.02;${OUT}`, `<div class="l1" style="font-size:96px;margin-top:330px;color:#fff">ZÉRO EFFORT ?</div><div class="l2" style="font-size:84px;margin-top:22px;color:${YELLOW}">LE CIEL TE CRIE<br>DESSUS 😱</div>`);
const hookL1 = hook.querySelector(".l1"), hookL2 = hook.querySelector(".l2");
// sticker
const stk = el(`opacity:0;font-weight:900;font-size:70px;color:${YELLOW};${OUT};white-space:nowrap`);
// zzz / sparkle / claps / confetti layer (DOM particles)
const fxL = el("width:1080px;height:1920px");
const PARTS = Array.from({ length: 40 }, () => { const d = document.createElement("div"); d.style.cssText = "position:absolute;left:0;top:0;opacity:0;font-weight:900"; fxL.appendChild(d); return d; });
// phone call card
const call = el("width:1080px;display:flex;justify-content:center;opacity:0", `<div class="c" style="margin-top:300px;background:rgba(20,20,28,.92);color:#fff;border-radius:40px;padding:26px 50px;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,.4)"><div style="font-size:34px;font-weight:700;opacity:.8">📞 Appel entrant…</div><div style="font-size:64px;font-weight:900;margin-top:6px">MAMAN</div><div style="font-size:34px;font-weight:700;opacity:.85">Mame Ndiaye Savon</div></div>`);
const callC = call.querySelector(".c");
// clock +1H
const clk = el("width:1080px;display:flex;justify-content:center;opacity:0", `<div style="margin-top:300px;background:#fff;border-radius:30px;border:5px solid #111;padding:8px 34px;font-weight:900;font-size:64px;color:#111">⏰ +1 H</div>`);
// CTA
const cta = el(`width:1080px;text-align:center;opacity:0;font-weight:900;color:#fff;line-height:1.04;${OUT}`, `<div class="x" style="font-size:84px;margin-top:330px">🇸🇳 SÉNÉGALAIS ?<br><span style="color:${YELLOW}">ABONNE-TOI !</span></div><div class="y" style="display:inline-block;margin-top:26px;font-size:50px;background:${GREEN};-webkit-text-stroke:0;text-shadow:none;padding:12px 32px;border-radius:22px;opacity:0">ÉCRIS TA VILLE 👇</div><div class="z" style="margin-top:20px;font-size:52px;color:#fff;min-height:70px"></div>`);
const ctaX = cta.querySelector(".x"), ctaY = cta.querySelector(".y"), ctaZ = cta.querySelector(".z");
// parody note
el("left:0;top:1868px;width:1080px;text-align:center;font-weight:700;font-size:24px;color:rgba(255,255,255,.85);text-shadow:0 2px 4px rgba(0,0,0,.8)", "Parodie · personnages fictifs");
const flash = document.getElementById("flash"), world = document.getElementById("world");
const tmpV = new THREE.Vector3();
function project(p) { tmpV.copy(p).project(camera); return [(tmpV.x * 0.5 + 0.5) * 1080, (-tmpV.y * 0.5 + 0.5) * 1920]; }
const pop = (k) => k < 0 ? 0 : k < 0.12 ? 0.6 + (k / 0.12) * 0.48 : k < 0.2 ? 1.08 - ((k - 0.12) / 0.08) * 0.08 : 1;
const hash = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------------- render ----------------
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; }
  REF.taxi.visible = false; REF.ball.visible = false; REF.mouse.visible = false; REF.bowl2 = false; REF.bunt.visible = true;
  // shout state
  const si = SH_T.findIndex((s) => t >= s - 0.05 && t < s + 1.9), sk = si >= 0 ? t - SH_T[si] : -1;
  const glow = (sh.glow && sh.glow(t)) ? 1 : 0;
  scene.background = SKY.day; hemi.intensity = 1.6 + (si >= 0 ? 0.6 * Math.max(0, 1 - sk / 1.5) : 0) + glow * 0.3; sun.intensity = 2.7;
  REF.rayM.opacity = si >= 0 ? 0.35 * Math.max(0, 1 - sk / 1.8) : glow * 0.22;
  REF.rays.forEach((r, k) => { r.rotation.y = t * 0.3 + k; });
  // the father's thiéb bowl moves next to Maman when she cooks
  REF.bowl.position.set(REF.bowl2 ? -5.8 : -34, 0.05, REF.bowl2 ? -7.6 : 0);
  // cat sleeps
  REF.cat.children[0].scale.y = 1 + Math.sin(t * 2) * 0.04;
  const res = sh.fn(lt, d, t) || [];
  if (sh.iron === "maman") { /* maman holds Adamo's iron */ const ir = adamo.extras.iron; maman.arms[1].add(ir); ir.visible = true; } else if (adamo.extras.iron.parent !== adamo.arms[1]) adamo.arms[1].add(adamo.extras.iron);
  if (sh.iron === "maman") { adamo.extras.iron.visible = true; }
  // camera (+ shake during a shout)
  const u = eio(clamp(lt / d, 0, 1)); const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  const shk = si >= 0 ? Math.max(0, 1 - sk / 0.8) * 0.25 : 0;
  camera.position.x += Math.sin(t * 1.3) * 0.02 + Math.sin(t * 61) * shk; camera.position.y += Math.sin(t * 1.7 + 1) * 0.018 + Math.cos(t * 53) * shk;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sun.target.position.copy(cm.look); sun.position.copy(cm.look).add(V(22, 42, 26)); sun.target.updateMatrixWorld();
  for (const ch of CH) if (ch.root.visible) ch.root.updateMatrixWorld(true);
  composer.render();
  // bubbles
  let n = 0;
  for (const b of res) {
    if (!b.text) continue;
    const e = bubbleEl(n++), k = lt - b.at; const p = project(headC(b.who).add(V(0, 1.05 * b.who.scale, 0)));
    e.querySelector(".b").textContent = b.text; e.querySelector(".b").style.fontSize = (b.size || 44) + "px";
    const w = e.offsetWidth || 400, h = e.offsetHeight || 100; const x = clamp(p[0] - w / 2, 30, 1050 - w), y = clamp(p[1] - h - 30, 420, 1200);
    e.style.transform = `translate(${x}px, ${y}px) scale(${pop(k)})`; e.style.opacity = k < 0 ? 0 : 1;
  }
  for (let j = n; j < BUBS.length; j++) BUBS[j].style.opacity = 0;
  // label pill
  if (sh.label && !(si >= 0) && t > HOOK_END) { labelP.textContent = sh.label; label.style.opacity = 1; labelP.style.transform = `scale(${pop(lt - 0.05)})`; } else label.style.opacity = 0;
  // name labels on characters
  NL.forEach((e, k) => { const L = sh.labels && sh.labels[k]; if (!L || si >= 0) { e.style.opacity = 0; return; } const at = L.at ? L.at() - sh.t : 0.1, kk = lt - at; const p = project(headC(L.who()).add(V(0, L.oy ?? 1.4, 0))); e.textContent = L.text; const w = e.offsetWidth || 300;
    e.style.opacity = kk < 0 ? 0 : 1; e.style.transform = `translate(${clamp(p[0] - w / 2, 20, 1060 - w)}px, ${clamp(p[1] - 60, 380, 1500)}px) scale(${pop(kk)})`; });
  // counter
  if (sh.counter || si >= 4) { const v = shame(t); cnt.style.opacity = t < SH_T[0] ? 0 : 1; cntN.textContent = `${v} / 100`; cntN.style.color = v >= 99 ? RED : v === 1 ? GREEN : "#111"; } else cnt.style.opacity = 0;
  // shout overlay
  if (si >= 0) { const a = pop(sk), b = pop(sk - 0.12); rays.style.opacity = Math.max(0, 1 - sk / 1.9) * 0.9; rays.style.transform = `rotate(${sk * 20}deg) scale(1.6)`; shout.style.opacity = sk > 1.6 ? Math.max(0, (1.9 - sk) / 0.3) : 1;
    shA.style.transform = `scale(${a * (1 + Math.sin(t * 40) * 0.02)}) rotate(-4deg)`; shB.style.transform = `scale(${b * (1 + Math.cos(t * 40) * 0.02)}) rotate(3deg)`;
    flash.style.opacity = Math.max(0, 0.7 - sk * 3); world.style.transform = `translate(${Math.sin(t * 70) * 10 * Math.max(0, 1 - sk / 0.6)}px, ${Math.cos(t * 63) * 10 * Math.max(0, 1 - sk / 0.6)}px)`; }
  else { rays.style.opacity = 0; shout.style.opacity = 0; flash.style.opacity = 0; world.style.transform = ""; }
  // hook
  hook.style.opacity = t < HOOK_END ? 1 : 0; const p1 = clamp(t / 0.18, 0, 1), p2 = clamp((t - 0.5) / 0.18, 0, 1);
  hookL1.style.transform = `scale(${p1 < 1 ? 0.6 + p1 * 0.4 : 1 + Math.sin(t * 5) * 0.015})`; hookL1.style.opacity = p1; hookL2.style.transform = `scale(${p2 < 1 ? 0.5 + p2 * 0.5 : 1.02 + Math.sin(t * 6) * 0.02}) rotate(-2deg)`; hookL2.style.opacity = p2;
  // sticker
  if (sh.sticker && si < 0) { const at = sh.sticker.at() - sh.t, k = lt - at; stk.textContent = sh.sticker.text; stk.style.opacity = k < 0 ? 0 : 1; const w = stk.offsetWidth || 400; stk.style.transform = `translate(${540 - w / 2}px, 1180px) scale(${pop(k)}) rotate(-5deg)`; } else stk.style.opacity = 0;
  // particles
  let pi = 0; const P = (txt, x, y, s, o, rot = 0) => { const e = PARTS[pi++]; if (!e) return; e.textContent = txt; e.style.fontSize = s + "px"; e.style.opacity = o; e.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`; };
  const zz = typeof sh.zzz === "function" ? sh.zzz(t) : sh.zzz;
  if (zz && si < 0) { const base = sh.zzz === true ? project(REF.cat.position.clone().add(V(1, 1.6, 0))) : project(V(38.5, 4, 29)); for (let k = 0; k < 3; k++) { const q = (t * 0.7 + k / 3) % 1; P("Z", base[0] + q * 90 + k * 10, base[1] - q * 220, 46 + q * 40, 1 - q, -10); } }
  if (sh.sparkle && sh.sparkle(t)) for (let k = 0; k < 8; k++) { const q = (t * 0.8 + k / 8) % 1, a = k * 0.8; P("✨", 540 + Math.cos(a) * (220 + q * 80) - 30, 760 + Math.sin(a) * (260 + q * 60), 60, 1 - Math.abs(q - 0.5) * 2); }
  if (sh.claps) for (let k = 0; k < 18; k++) { const q = (lt * 0.45 + hash(k)) % 1; P("👏", hash(k + 3) * 960, -100 + q * 2000, 70 + hash(k + 7) * 40, lt > 0.1 ? 1 : 0, Math.sin(t * 6 + k) * 20); }
  if (sh.confetti) for (let k = 0; k < 24; k++) { const q = (lt * 0.5 + hash(k)) % 1; P(["🎉", "💚", "💛", "❤️"][k % 4], hash(k + 5) * 1000, -80 + q * 2000, 48, 1, t * 90 + k * 30); }
  for (; pi < PARTS.length; pi++) PARTS[pi].style.opacity = 0;
  // phone call, +1H clock
  if (sh.call) { call.style.opacity = 1; callC.style.transform = `scale(${pop(lt - 0.1)}) rotate(${Math.sin(t * 30) * 2}deg)`; } else call.style.opacity = 0;
  clk.style.opacity = sh.clock && si < 0 ? 1 : 0;
  // CTA
  if (sh.cta && t > SH_T[7] + 1.0) { const k = t - SH_T[7] - 1.0; cta.style.opacity = 1; ctaX.style.transform = `scale(${pop(k) * (1 + Math.sin(t * 6) * 0.02)})`; const k2 = t - T.abonne - 1.2; ctaY.style.opacity = k2 < 0 ? 0 : 1; ctaY.style.transform = `scale(${pop(k2)})`;
    const cities = [[T.dakar, "Dakar"], [T.thies, "Thiès"], [T.stl, "Saint-Louis"], [T.zig, "Ziguinchor"]].filter(([tt]) => t >= tt).map(([, s]) => s); ctaZ.textContent = cities.join(" · "); }
  else cta.style.opacity = 0;
  caption(t);
}

window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await document.fonts.load(`900 40px Montserrat`); await document.fonts.load(`700 40px Montserrat`);
  buildWorld();
  await document.fonts.ready;
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
