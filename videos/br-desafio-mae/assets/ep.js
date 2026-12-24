// EPISODE engine "O DESAFIO" (PT-BR) — a game-show host eliminates the crowd by guessing birthdays; content + colours come from window.CFG (cfg.json).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { V, clamp, lerp, seg, eio, eout } from "./sb.js";
import { makeChar } from "./char.js";
import { cvTex } from "./world.js";
const { W, DUR } = window.EP;
const CFG = window.CFG, TH = CFG.theme;
// exact-token cue (script token with punctuation); after = start searching after this token
function ct(tok, n = 1, after = null) { let i0 = 0; if (after) { i0 = W.findIndex((w) => w.w === after) + 1; if (i0 <= 0) throw new Error("after " + after); }
  let k = 0; for (let i = i0; i < W.length; i++) if (W[i].w === tok && ++k === n) return W[i].s; throw new Error("cue " + tok + " " + n); }
const cs = (a) => ct(a[0], a[1], a[2]);
// ---------------- renderer ----------------
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(TH.bg);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 400);
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); composer.setSize(1080, 1920);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1080, 1920);
gtao.blendIntensity = 0.7;
gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.5, thickness: 1.5, scale: 1.0, samples: 10 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 10 });
composer.addPass(gtao);
{ const gs = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => gs(Math.round(w / 2), Math.round(h / 2)); gtao.setSize(1080, 1920); }
composer.addPass(new OutputPass());
const hemi = new THREE.HemisphereLight("#e8ecff", "#5a4a80", 1.25); scene.add(hemi);
const key = new THREE.DirectionalLight("#fff2dc", 2.2); key.castShadow = true; key.position.set(8, 30, 6); key.target.position.set(0, 0, -2);
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.04; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 });
scene.add(key); scene.add(key.target);
const sm = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, ...o });
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
const rbm = (w, h, d, m, r = 0.08) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
let SEED = 7; const R = () => ((SEED = (SEED * 1664525 + 1013904223) >>> 0) / 4294967296);
// ---------------- studio ----------------
const STAGE = new THREE.Group(); scene.add(STAGE);
const GOLD = sm("#f5b81c", { metalness: 0.75, roughness: 0.28 });
{ // floor: navy with gold sun rays around the host podium
  const tex = cvTex(1024, 1024, (g, w, h) => {
    g.fillStyle = TH.floor; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h * 0.2);
    for (let i = 0; i < 36; i++) { g.rotate((Math.PI * 2) / 36); g.fillStyle = i % 2 ? TH.ray1 : TH.ray2; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, 1400); g.lineTo(90, 1400); g.fill(); }
    g.restore();
    g.strokeStyle = TH.ring; g.lineWidth = 6; for (let r = 140; r < 1300; r += 170) { g.beginPath(); g.arc(w / 2, h * 0.2, r, 0, 7); g.stroke(); }
  });
  const fl = mesh(new THREE.PlaneGeometry(44, 46), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.15 }), false);
  fl.rotation.x = -Math.PI / 2; fl.position.z = -7; STAGE.add(fl);
}
// walls with gold stars + bulb rails
const wallTex = cvTex(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, TH.wall[0]); gr.addColorStop(1, TH.wall[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = TH.star;
  const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
  for (let i = 0; i < 9; i++) star(40 + ((i * 197) % 460), 40 + ((i * 131) % 440), 10 + (i % 3) * 6);
}, [4, 2]);
const BULB = new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffd36a", emissiveIntensity: 2.2 });
const bulbGeo = new THREE.SphereGeometry(0.16, 12, 8);
function wall(x, z, ry, L, H = 20) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; STAGE.add(g);
  const m = mesh(new THREE.PlaneGeometry(L, H), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.7 }), false); m.position.y = H / 2; g.add(m);
  for (const y of [1.2, 15.5]) { const rail = mesh(new THREE.BoxGeometry(L, 0.5, 0.3), GOLD); rail.position.set(0, y, 0.15); g.add(rail);
    for (let u = -L / 2 + 0.6; u < L / 2; u += 1.2) { const b = new THREE.Mesh(bulbGeo, BULB); b.position.set(u, y + 0.45, 0.3); g.add(b); } }
  return g;
}
wall(0, -30, 0, 44); wall(0, 16, Math.PI, 44); wall(-22, -7, Math.PI / 2, 46); wall(22, -7, -Math.PI / 2, 46);
// podium (host)
const POD = { x: 0, z: -9, y: 1.2 };
{
  const p = mesh(new THREE.CylinderGeometry(3.2, 3.4, POD.y, 48), sm(TH.pod, { roughness: 0.35 })); p.position.set(POD.x, POD.y / 2, POD.z); STAGE.add(p);
  const rim = mesh(new THREE.TorusGeometry(3.2, 0.14, 12, 64), GOLD); rim.rotation.x = Math.PI / 2; rim.position.set(POD.x, POD.y, POD.z); STAGE.add(rim);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const b = new THREE.Mesh(bulbGeo, BULB); b.position.set(POD.x + Math.cos(a) * 3.36, POD.y * 0.5, POD.z + Math.sin(a) * 3.36); STAGE.add(b); }
}
// giant screen behind the host
function buildScreen() {
  const tex = cvTex(1024, 576, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 600); gr.addColorStop(0, TH.scr[0]); gr.addColorStop(1, TH.scr[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 92px Montserrat, sans-serif"; g.fillText(CFG.screen[0], w / 2, 200);
    g.fillStyle = "#ffd23f"; g.font = `900 ${Math.min(104, 1500 / CFG.screen[1].length)}px Montserrat, sans-serif`; g.fillText(CFG.screen[1], w / 2, 320);
    g.font = "150px 'Noto Color Emoji'"; g.fillText(CFG.screen[2], w / 2, 500);
  });
  const fr = rbm(15, 8.6, 0.5, sm("#11143a", { roughness: 0.3 }), 0.2); fr.position.set(0, 9.6, -29.6); STAGE.add(fr);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.set(0, 9.6, -29.3); STAGE.add(s);
  return s;
}
// balloon clusters
const BCOL = TH.balloons;
function balloons(x, z, n = 5, y0 = 7) {
  for (let i = 0; i < n; i++) {
    const col = BCOL[(i + Math.abs(Math.round(x))) % BCOL.length];
    const b = mesh(new THREE.SphereGeometry(0.85, 24, 18), sm(col, { roughness: 0.25, metalness: 0.05 })); b.scale.y = 1.18;
    const px = x + (R() - 0.5) * 1.8, py = y0 + R() * 2.2, pz = z + (R() - 0.5) * 1.4; b.position.set(px, py, pz); STAGE.add(b);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, py, 4), sm("#ffffff")); str.position.set((px + x) / 2, py / 2, (pz + z) / 2); STAGE.add(str);
  }
}
balloons(-9.5, -27, 6); balloons(9.5, -27, 6); balloons(-6, -12, 4); balloons(6, -12, 4); balloons(-17, 12, 6); balloons(17, 12, 6); balloons(-18, -4, 5); balloons(18, -4, 5);
// bunting
function bunting(z, y, L) {
  const cols = ["#ff4f9a", "#ffd23f", "#3fb6e0", "#7be05a"];
  for (let i = 0; i < L / 1.1; i++) { const x = -L / 2 + i * 1.1, sag = -Math.sin(((i * 1.1) / L) * Math.PI) * 1.6;
    const f = mesh(new THREE.ConeGeometry(0.42, 0.9, 3), sm(cols[i % 4], { roughness: 0.6 })); f.rotation.x = Math.PI; f.position.set(x, y + sag, z); STAGE.add(f); }
}
bunting(-24, 17.5, 40); bunting(-2, 17.8, 40); bunting(8, 17.6, 40);
// stage spotlights (light cones) above the crowd
const BEAMS = [];
for (const [x, col] of [[-10, "#ff4fa3"], [-4, "#6fd3ff"], [4, "#ffd23f"], [10, "#9b6bff"]]) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(3.2, 18, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.position.set(x, 10, 2); STAGE.add(m); BEAMS.push(m);
}
// trapdoors + confetti
const HOLE = new THREE.Group();
const holeMat = new THREE.MeshBasicMaterial({ color: "#05050c" });
const holeRim = new THREE.MeshBasicMaterial({ color: "#ff2b2b", toneMapped: false });
function makeHole() { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(1.05, 32), holeMat); d.rotation.x = -Math.PI / 2; d.position.y = 0.02; g.add(d); const r = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.3, 32), holeRim); r.rotation.x = -Math.PI / 2; r.position.y = 0.025; g.add(r); scene.add(g); g.visible = false; return g; }
const CONF = (() => {
  const n = 420, geo = new THREE.PlaneGeometry(0.22, 0.34), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, vertexColors: false });
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; scene.add(im);
  const P = []; const cc = BCOL.map((h) => new THREE.Color(h));
  for (let i = 0; i < n; i++) { P.push({ x: (R() - 0.5) * 22, z: (R() - 0.5) * 18 + 1, y0: 16 + R() * 10, v: 3 + R() * 3, sp: R() * 9, ph: R() * 7 }); im.setColorAt(i, cc[i % cc.length]); }
  im.userData.P = P; return im;
})();
const dummy = new THREE.Object3D();
function confetti(k) { // k = seconds since the burst (or <0 = hidden)
  CONF.visible = k >= 0; if (k < 0) return;
  CONF.userData.P.forEach((p, i) => { const y = p.y0 - p.v * k; dummy.position.set(p.x + Math.sin(k * 2 + p.ph) * 0.6, y, p.z); dummy.rotation.set(k * p.sp + p.ph, k * p.sp * 0.7, p.ph); dummy.scale.setScalar(y > 0 ? 1 : 0); dummy.updateMatrix(); CONF.setMatrixAt(i, dummy.matrix); });
  CONF.instanceMatrix.needsUpdate = true;
}
// ---------------- characters ----------------
const host = makeChar({ skin: "#e9b98d", hair: "slick", hairColor: "#16161c", shirtColor: TH.host, sleeves: "long", pants: "#2c2c35", shoes: "#111", seed: 4,
  shirt: (g, w, h) => {
    for (let i = 0; i < 160; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.45)" : "rgba(160,90,0,0.25)"; g.beginPath(); g.arc((i * 53) % w, (i * 97) % h, 4, 0, 7); g.fill(); }
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 50, 0); g.fill();
    g.fillStyle = "#d7263d"; g.beginPath(); g.moveTo(w / 2, 36); g.lineTo(w / 2 - 44, 16); g.lineTo(w / 2 - 44, 58); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w / 2, 36); g.lineTo(w / 2 + 44, 16); g.lineTo(w / 2 + 44, 58); g.closePath(); g.fill();
    g.beginPath(); g.arc(w / 2, 36, 10, 0, 7); g.fill();
  } });
{ // microphone in the left hand
  const g = new THREE.Group(); const hnd = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.9, 16), sm("#222", { metalness: 0.5, roughness: 0.3 })); g.add(hnd);
  const ball = mesh(new THREE.SphereGeometry(0.24, 16, 12), sm("#c9ccd6", { metalness: 0.8, roughness: 0.35 })); ball.position.y = 0.55; g.add(ball);
  g.position.set(0, -2.0, 0.3); g.rotation.x = -0.5; host.arms[0].add(g); host.extras.mic = g; g.userData.always = true;
}
const SKINS = ["#f2c8a0", "#e3b48a", "#c98f62", "#8a5a3c", "#f3cfae", "#d9a57c", "#6b4430", "#f0c49a"];
const SHIRTS = ["#e53935", "#3fb6e0", "#46c35a", "#ff6f91", "#ffd23f", "#9b6bff", "#ff8a3d", "#2f6fe0", "#14b8a6", "#f472b6"];
const PANTS = ["#2c2c35", "#3a5a9a", "#34344f", "#1e3a8a", "#5a3f86", "#3b3b46", "#7c2d12"];
const HAIRS = ["short", "spiky", "pigtails", "long", "bun", "slick", "short", "spiky"];
const HCOL = ["#111", "#3b2414", "#2b1a12", "#c8502a", "#e0b84a", "#4a2a17", "#ff5fa2", "#3a6bff"];
const HATS = [];
const CROWD = [];
for (let i = 0; i < 30; i++) {
  const hair = HAIRS[Math.floor(R() * HAIRS.length)];
  const ch = makeChar({ skin: SKINS[Math.floor(R() * SKINS.length)], hair, hairColor: HCOL[Math.floor(R() * HCOL.length)], lashes: hair === "pigtails" || hair === "long" || hair === "bun",
    bow: BCOL[i % BCOL.length], glasses: R() < 0.15, shirtColor: SHIRTS[i % SHIRTS.length], sleeves: R() < 0.5 ? "short" : "long", pants: PANTS[Math.floor(R() * PANTS.length)], shoes: R() < 0.5 ? "#fff" : "#222", seed: 100 + i,
    shirt: (g, w, h) => { const k = i % 4; g.fillStyle = "rgba(255,255,255,0.85)"; g.textAlign = "center";
      if (k === 0) { g.font = "bold 46px sans-serif"; g.fillText(["KKK", "TOP", "BR", "GG", "OMG", "VAI"][i % 6], w / 2, h / 2 + 10); }
      else if (k === 1) { for (let j = 0; j < 6; j++) { g.fillStyle = j % 2 ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.06)"; g.fillRect(0, 30 + j * 34, w, 17); } }
      else if (k === 2) { g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.lineWidth = 12; g.strokeStyle = "rgba(255,255,255,0.8)"; g.stroke(); } } });
  if (R() < 0.45) { // party hat
    const hat = new THREE.Group(); const cone = mesh(new THREE.ConeGeometry(0.55, 1.4, 24), sm(BCOL[(i * 3) % BCOL.length], { roughness: 0.5 })); cone.position.y = 2.15; hat.add(cone);
    const pom = mesh(new THREE.SphereGeometry(0.18, 12, 8), sm("#ffffff")); pom.position.y = 2.9; hat.add(pom); hat.rotation.z = (R() - 0.5) * 0.4;
    ch.head.add(hat); ch.extras.hat = hat; hat.userData.always = true;
  }
  const row = Math.floor(i / 5), col = i % 5;
  ch.home = { x: (col - 2) * 2.05 + (row % 2 ? 0.55 : -0.25) + (R() - 0.5) * 0.3, z: -3.4 + row * 2.0 + (R() - 0.5) * 0.3, ry: Math.PI + (R() - 0.5) * 0.35, ph: R() * 7 };
  ch.hole = makeHole(); ch.te = Infinity; ch.subTo = false;
  CROWD.push(ch);
}
const CH = [host, ...CROWD];
for (const ch of CH) scene.add(ch.root);
// ---------------- eliminations ----------------
// order: who falls when (front rows keep a few survivors visible)
const ORDER = [12, 3, 27, 8, 19, 24, 1, 15, 29, 6, 21, 10, 26, 4, 17, 13, 9, 23, 0, 28, 14, 5, 20, 25, 11]; // 25 eliminated, 5 survivors
const SURV = CROWD.map((_, i) => i).filter((i) => !ORDER.includes(i));
let oi = 0;
const take = (n, t) => { for (let k = 0; k < n; k++) CROWD[ORDER[oi++]].te = t; };
// guesses: the card shows from the first word of the guess, the stamp + falls at its last word
const firstOf = (i) => { let j = i; while (j > 0 && !/[!?.,]$/.test(W[j - 1].w)) j--; return j; };
const tokIdx = (tok, n) => { let k = 0; for (let i = 0; i < W.length; i++) if (W[i].w === tok && ++k === n) return i; throw new Error("tok " + tok); };
const DT = CFG.G.map(([tok, n, M, d, lab]) => { const i = tokIdx(tok, n); return { t: W[i].s, s: W[firstOf(i)].s - 0.05, M, d, lab }; });
for (const d of DT) take(2, d.t + 0.35);
const T_BAT = cs(CFG.t1.elim) + 0.3; take(CFG.t1.n, T_BAT);
const T_SNAP = cs(CFG.t2.elim) + 0.3; take(CFG.t2.n, T_SNAP);
// the not-subscribed players (flash red, then saved)
const NOTSUB = [2, 7, 16, 18, 22];
const T_NOTSUB = ct("eliminado!", 2), T_MERCI = ct("Valeu!");
const T_AI = ct("Ai!"), T_SUB = ct("Se", 2), T_BEL = ct("Beleza,"), T_VIVO = ct("Ainda");
const T1S = cs(CFG.t1.start), T2S = cs(CFG.t2.start);
const T_SURV = W[tokIdx("sobreviveu,", 1) - 2].s, T_LEG = ct("lenda!"), T_NOW = ct("Agora"), T_REW = cs(CFG.reward), T_COM = ct("Escreve");
function alive(t) { return CROWD.filter((ch) => ch.te + 0.6 > t).length; }
// ---------------- overlay card (HTML) ----------------
const root = document.getElementById("bubbles");
const css = document.createElement("style");
css.textContent = `
#card{position:absolute;left:70px;top:110px;width:940px;height:860px;border-radius:56px;overflow:hidden;transform-origin:50% 40%;
 background:radial-gradient(circle at 50% 45%,${TH.card[0]} 0%,${TH.card[1]} 45%,${TH.card[2]} 100%);border:10px solid ${TH.border};box-shadow:0 0 0 6px #fff3,0 24px 60px #0008;font-family:Montserrat,sans-serif}
#card .rays{position:absolute;inset:-300px;background:repeating-conic-gradient(from 0deg at 50% 50%,#ffffff12 0 9deg,#0000 9deg 18deg)}
#card .bulbs{position:absolute;inset:14px;border-radius:44px;border:6px dotted #ffe27a;opacity:.9}
#card .top{position:absolute;left:0;right:0;top:34px;display:flex;justify-content:center;gap:18px;align-items:center}
#card .pill{background:#d7263d;color:#fff;font-weight:900;font-size:38px;padding:10px 30px;border-radius:40px;border:5px solid #fff;letter-spacing:.02em}
#card .cnt{background:#fff;color:#141a6b;font-weight:900;font-size:38px;padding:10px 24px;border-radius:40px;border:5px solid #f5b81c}
#card .panel{position:absolute;left:0;right:0;top:130px;bottom:120px;display:flex;flex-direction:column;align-items:center;justify-content:center}
#card .lab{position:absolute;left:30px;right:30px;bottom:34px;text-align:center;color:#fff;font-weight:900;font-size:50px;text-shadow:0 4px 0 #0006;line-height:1.05}
.cal{width:470px;height:470px;background:#fff;border-radius:40px;box-shadow:0 14px 0 #c9cde6,0 26px 40px #0006;overflow:hidden;position:relative}
.cal .m{height:130px;background:#e8231f;color:#fff;font-weight:900;font-size:66px;white-space:nowrap;display:flex;align-items:center;justify-content:center;letter-spacing:.03em}
.cal .d{height:340px;display:flex;align-items:center;justify-content:center;color:#141a6b;font-weight:900;font-size:230px;line-height:1}
.cal .rings{position:absolute;top:-6px;left:0;right:0;display:flex;justify-content:space-around;padding:0 80px}
.cal .rings i{width:26px;height:50px;border-radius:14px;background:#cfd3e6;border:4px solid #8a90b0}
.stamp{position:absolute;left:50%;top:50%;white-space:nowrap;font-weight:900;color:#e8231f;font-size:72px;border:12px solid #e8231f;border-radius:26px;padding:6px 26px;background:#fffd;transform:translate(-50%,-50%) rotate(-14deg)}
.btn{font-weight:900;font-size:74px;color:#fff;background:#e8231f;border-radius:70px;padding:26px 60px;border:8px solid #fff;box-shadow:0 12px 0 #9e1010}
.btn.ok{background:#16a34a;box-shadow:0 12px 0 #0e6b31}
.big{font-weight:900;color:#ffd23f;font-size:300px;line-height:1;text-shadow:0 12px 0 #0007}
.heart{font-size:120px;line-height:1}
.phone{width:330px;height:560px;border-radius:56px;background:#101018;border:12px solid #2b2b38;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 24px 40px #0007}
.batt{width:200px;height:96px;border:10px solid #fff;border-radius:22px;position:relative;margin-bottom:34px}
.batt:after{content:"";position:absolute;right:-26px;top:22px;width:14px;height:34px;background:#fff;border-radius:0 8px 8px 0}
.batt i{position:absolute;left:8px;top:8px;bottom:8px;border-radius:10px;background:#34d058}
.pct{font-weight:900;color:#fff;font-size:120px}
.pct b{color:#ff3b3b}
.share{width:100%;position:absolute;bottom:0;left:0;background:#fff;border-radius:40px 40px 0 0;padding:24px 6px 36px;display:flex;justify-content:space-around}
.app{display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:800;font-size:15px;color:#333}
.app i{width:52px;height:52px;border-radius:50%;display:block}
.ring{outline:8px solid #e8231f;outline-offset:6px}
.cbox{width:820px;background:#fff;border-radius:60px;padding:28px 36px;font-size:40px;font-weight:700;color:#222;text-align:left;box-shadow:0 14px 0 #c9cde6}
.cbox u{display:inline-block;width:5px;height:56px;background:#3b5bff;vertical-align:middle;text-decoration:none}
.emo{font-family:'Noto Color Emoji';font-weight:400}
#legend{position:absolute;left:0;right:0;top:300px;text-align:center;font-family:Montserrat,sans-serif;font-weight:900;font-size:150px;color:#ffd23f;-webkit-text-stroke:10px #7a3b00;paint-order:stroke fill;text-shadow:0 14px 0 #0008;transform-origin:50% 50%}
`;
document.head.appendChild(css);
const card = document.createElement("div"); card.id = "card";
card.innerHTML = `<div class="rays"></div><div class="bulbs"></div><div class="top"><div class="pill">${CFG.pill}</div><div class="cnt"><span class="emo">👥</span> <span id="cnt">30</span></div></div><div class="panel" id="panel"></div><div class="lab" id="lab"></div>`;
root.appendChild(card);
const legend = document.createElement("div"); legend.id = "legend"; legend.innerHTML = `LENDAS!<br><span class="emo" style="-webkit-text-stroke:0;font-size:170px">🏆</span>`; root.appendChild(legend);
const panel = card.querySelector("#panel"), lab = card.querySelector("#lab"), cnt = card.querySelector("#cnt");
const cal = (M, d, x) => `<div class="cal"><div class="m" style="font-size:${Math.min(66, 560 / M.length)}px">${M}</div><div class="d">${d}</div><div class="rings"><i></i><i></i><i></i></div>${x ? `<div class="stamp">ACERTEI!</div>` : ""}</div>`;
// card states, chosen by time
const K = [];
const k = (t, html, label, pop = true) => K.push({ t, html, label, pop });
k(0, cal(CFG.intro[0], CFG.intro[1]), CFG.intro[2]);
const guess = (d) => { k(d.s, cal(d.M, d.d), d.lab); k(d.t + 0.3, cal(d.M, d.d, true), d.lab, false); };
DT.slice(0, 3).forEach(guess);
k(T_SUB - 0.1, `<div class="btn">INSCREVER-SE <span class="emo">🔔</span></div>`, "não é inscrito? eliminado!");
k(ct("Mas") - 0.05, `<div class="heart emo">❤️</div><div class="big" style="font-size:150px">+1 VIDA</div>`, "+1 vida… e 3 segundos!");
k(ct("Um!") - 0.05, `<div class="big">1</div>`, "se inscreve rápido!");
k(ct("Dois!") - 0.05, `<div class="big">2</div>`, "se inscreve rápido!");
k(ct("Três!") - 0.05, `<div class="big" style="color:#ff5a5a">3</div>`, "se inscreve rápido!");
k(T_MERCI - 0.05, `<div class="btn ok">INSCRITO ✓</div>`, "valeu!");
DT.slice(3, 6).forEach(guess);
const trick = (T, t0) => T.steps.forEach(([tok, n, html, lab]) => k((tok === "@start" ? t0 : ct(tok, n)) - 0.05, html, lab));
trick(CFG.t1, T1S);
DT.slice(6, 9).forEach(guess);
trick(CFG.t2, T2S);
k(T_NOW - 0.05, `<div class="emo" style="font-size:200px">${CFG.friend[0]}</div>`, CFG.friend[1]);
k(T_REW - 0.05, CFG.reward[3], CFG.reward[4]);
k(T_COM - 0.05, `<div class="emo" style="font-size:170px;margin-bottom:40px">${CFG.comment[0]}</div><div class="cbox" id="cbox"></div>`, "escreve nos comentários 👇");
const CARD_OFF = [[T_AI - 0.1, T_SUB - 0.1], [T_MERCI - 0.05, T_MERCI + 0.85], [T_BEL - 0.05, T1S - 0.05], [T_VIVO - 0.05, T2S - 0.05], [T_SURV - 0.1, T_NOW - 0.05], [T_NOW - 0.05, T_REW - 0.05]];
const COMMENT = CFG.comment[1];
let lastHTML = "";
function overlay(t) {
  const off = CARD_OFF.some(([a, b]) => t >= a && t < b);
  card.style.display = off ? "none" : "block";
  let s = K[0]; for (const x of K) if (x.t <= t) s = x;
  if (s.html !== lastHTML) { panel.innerHTML = s.html; lastHTML = s.html; }
  lab.textContent = s.label;
  const kk = t - s.t; const sc = s.pop ? (kk < 0.1 ? 0.7 + kk * 3.5 : kk < 0.18 ? 1.05 - (kk - 0.1) * 0.6 : 1) : 1;
  panel.style.transform = `scale(${sc})`;
  const st = panel.querySelector(".stamp"); if (st) { const q = clamp(kk / 0.12, 0, 1); st.style.transform = `translate(-50%,-50%) rotate(-14deg) scale(${lerp(2.2, 1, q)})`; st.style.opacity = q; }
  const cb = panel.querySelector("#cbox"); if (cb) { const n = Math.floor(clamp((t - s.t - 0.3) * 12, 0, COMMENT.length)); cb.innerHTML = COMMENT.slice(0, n) + (Math.floor(t * 3) % 2 ? "<u></u>" : "<u style='opacity:0'></u>") + (n >= COMMENT.length ? `<span class="emo"> 👇</span>` : ""); }
  // card entrance at t=0 and after each "off" span
  card.style.transform = `scale(${t < 0.25 ? eout(t / 0.25) : 1})`;
  cnt.textContent = alive(t);
  // legend title
  const lg = t - T_LEG;
  legend.style.opacity = lg >= -0.1 && t < T_NOW - 0.05 ? 1 : 0;
  legend.style.transform = `scale(${lg < 0 ? 0 : lg < 0.15 ? lerp(0.3, 1.12, lg / 0.15) : lg < 0.25 ? lerp(1.12, 1, (lg - 0.15) / 0.1) : 1 + Math.sin(lg * 6) * 0.03}) rotate(${Math.sin(lg * 4) * 3}deg)`;
  return !off;
}
// ---------------- poses ----------------
function idle(ch, t, a = 1) { ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.03 * a; ch.arms[0].rotation.z = -0.06 - Math.sin(t * 2.2) * 0.03 * a; ch.arms[1].rotation.z = 0.06 + Math.sin(t * 2.2) * 0.03 * a; ch.neck.rotation.y = Math.sin(t * 0.9) * 0.12 * a; }
function cheer(ch, t, k = 0) { ch.arms[0].rotation.set(-2.8 + Math.sin(t * 9 + k) * 0.25, 0, 0.3); ch.arms[1].rotation.set(-2.8 - Math.sin(t * 9 + k) * 0.25, 0, -0.3); ch.hips.position.y = 2 + Math.abs(Math.sin(t * 6 + k)) * 0.6; }
function talk(ch, t, base) { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? "talk" : base.mouth || "smile" }); }
const speaking = (t) => W.some((w) => t >= w.s - 0.02 && t <= w.e + 0.04);
function crowdAt(t) {
  for (let i = 0; i < CROWD.length; i++) {
    const ch = CROWD[i], h = ch.home, kk = t - ch.te;
    ch.root.visible = kk < 0.75; ch.hole.visible = kk > -0.12 && kk < 1.0;
    ch.hole.position.set(h.x, 0, h.z); ch.hole.scale.setScalar(kk < 0 ? clamp((kk + 0.12) / 0.12, 0, 1) : kk > 0.8 ? clamp((1.0 - kk) / 0.2, 0, 1) : 1);
    if (!ch.root.visible) continue;
    ch.root.position.set(h.x, 0, h.z); ch.root.rotation.set(0, h.ry, 0);
    const lt = t + h.ph;
    idle(ch, lt, 1.3);
    ch.face({ eyes: "open", mouth: "smile" });
    // reactions
    if (kk > -0.35 && kk < 0) { ch.face({ eyes: "wide", mouth: "o", brows: "up" }); ch.arms[0].rotation.set(-0.4, 0, 0.6); ch.arms[1].rotation.set(-0.4, 0, -0.6); }
    if (kk >= 0) { ch.root.position.y = -9 * kk * kk - 0.5 * kk; ch.face({ eyes: "wide", mouth: "o", brows: "up" }); ch.arms[0].rotation.set(-2.9, 0, 0.5); ch.arms[1].rotation.set(-2.9, 0, -0.5); ch.legs[0].rotation.x = 0.4; ch.legs[1].rotation.x = -0.4; }
    if (NOTSUB.includes(i) && t > T_NOTSUB - 0.1 && t < T_MERCI) { const q = 0.55 + 0.45 * Math.sin(t * 14); ch.red(q); ch.face({ eyes: "wide", mouth: "wobble", brows: "sad" }); }
    if (NOTSUB.includes(i) && t >= T_MERCI && t < T_MERCI + 1.2) { ch.face({ eyes: "happy", mouth: "grin" }); cheer(ch, lt); }
    // the crowd cheers whenever someone else is eliminated nearby? no — they gasp: small flinch
    const lastFall = CROWD.reduce((m, o) => (o.te <= t && o.te > m ? o.te : m), -9);
    if (kk < -0.35 && t - lastFall < 0.6 && t - lastFall >= 0) { ch.face({ eyes: "wide", mouth: "o" }); ch.neck.rotation.x = 0.2; }
    // survivors celebrate at the end
    const L = T_LEG - 0.15;
    if (t > L && ch.te === Infinity) { cheer(ch, lt, i); ch.face({ eyes: "happy", mouth: "laugh", blush: true }); }
  }
}
function hostAt(t, mood) {
  host.root.visible = true; host.root.position.set(POD.x, POD.y, POD.z); host.root.rotation.set(0, 0, 0);
  idle(host, t, 1); host.extras.mic.visible = true;
  host.arms[0].rotation.set(-1.9, 0, 0.35); // mic near the mouth
  const base = { eyes: "open", brows: "up", mouth: "grin" };
  if (mood === "ouch") { base.eyes = "squint"; base.brows = "sad"; base.mouth = "wobble"; host.arms[1].rotation.set(-2.4, 0, -0.9); host.neck.rotation.z = 0.2; }
  else if (mood === "merci") { base.eyes = "happy"; base.blush = true; host.arms[1].rotation.set(-1.4, 0, -0.2); }
  else if (mood === "point") { base.eyes = "sparkle"; host.arms[1].rotation.set(-1.55 + Math.sin(t * 5) * 0.05, 0, -0.1); }
  else if (mood === "lean") { base.eyes = "squint"; base.brows = "angry"; base.mouth = "smirk"; host.hips.rotation.x = 0.18; host.arms[1].rotation.set(-0.7, 0, -0.3); }
  else if (mood === "wink") { base.eyes = "happy"; host.arms[1].rotation.set(-2.9 + Math.sin(t * 8) * 0.2, 0, -0.4); }
  speaking(t) ? talk(host, t, base) : host.face(base);
}
// ---------------- shots ----------------
const SH = [];
function S(t, fov, cam, kind) { SH.push({ t, fov, cam, kind }); }
const Cm = (p0, l0, p1, l1) => (u) => ({ pos: V(...p0).lerp(V(...p1), u), look: V(...l0).lerp(V(...l1), u) });
function headC(ch) { const v = new THREE.Vector3(); ch.head.getWorldPosition(v); v.y += 0.6; return v; }
const HF = (d, d1, dy = 0.3, yaw = 0, yaw1 = yaw) => (u) => { const hc = headC(host); const a = lerp(yaw, yaw1, u), dd = lerp(d, d1, u); return { pos: hc.clone().add(V(Math.sin(a) * dd, dy, Math.cos(a) * dd)), look: hc.clone().add(V(0, -0.35, 0)) }; };
// crowd view from the host's side (crowd in the lower half, card on top)
const CROWD_CAM = (dx = 0, push = 0) => Cm([dx, 11.8, -21 + push], [0, 7.2, 3], [dx * 0.6, 11.6, -20.2 + push], [0, 7.2, 3]);
S(0, 44, CROWD_CAM(0.8), "crowd");
S(T_AI - 0.1, 40, HF(9.5, 8.2, 0.6, 0.25, 0.1), "ouch");
S(T_SUB - 0.1, 44, CROWD_CAM(-0.8, 0.6), "crowd");
S(T_MERCI - 0.05, 40, HF(9.0, 7.8, 0.4, -0.2, -0.05), "merci");
S(T_MERCI + 0.85, 44, CROWD_CAM(0.6, 0.3), "crowd");
S(T_BEL - 0.05, 40, HF(10.5, 8.6, 0.7, 0.35, 0.15), "point");
S(T1S - 0.05, 44, CROWD_CAM(-0.6, 0.6), "crowd");
S(T_VIVO - 0.05, 36, HF(9.0, 6.4, 0.2, -0.1, 0.0), "lean");
S(T2S - 0.05, 44, CROWD_CAM(0.7, 0.4), "crowd");
S(T_SURV - 0.1, 50, Cm([0, 8.2, -14.5], [0, 3.6, 3.0], [0, 8.6, -15.5], [0, 3.8, 3.0]), "legend");
S(T_NOW - 0.05, 40, HF(9.8, 8.4, 0.5, 0.2, -0.1), "wink");
S(T_REW - 0.05, 44, CROWD_CAM(0, 0.6), "crowdEnd");
// ---------------- render ----------------
const capEl = document.getElementById("cap");
const groups = []; { let cur = []; const flush = () => { if (cur.length) groups.push({ s: cur[0].s, text: cur.map((w) => w.t).join(" ") }); cur = []; };
  for (const w of W) { const raw = w.w.trim(); const t = raw.replace(/[.,!?;:"«»]/g, "").toLowerCase(); cur.push({ s: w.s, t }); if (/[.,!?;:]$/.test(raw) || cur.length >= 3) flush(); } flush(); }
function caption(t, cardOn) { let g = null; for (const x of groups) { if (x.s - 0.02 <= t) g = x; else break; } capEl.textContent = g ? g.text : ""; capEl.style.display = cardOn ? "none" : "block"; }
let ready = false;
function renderAt(t) {
  if (!ready) return;
  t = clamp(t, 0, DUR - 0.001);
  let i = 0; while (i < SH.length - 1 && SH[i + 1].t <= t) i++;
  const sh = SH[i], lt = t - sh.t, d = (i < SH.length - 1 ? SH[i + 1].t : DUR) - sh.t;
  for (const ch of CH) { ch.reset(); ch.root.visible = false; for (const k in ch.extras) if (ch.extras[k].userData.always) ch.extras[k].visible = true; }
  crowdAt(t);
  const mood = sh.kind === "crowd" || sh.kind === "crowdEnd" || sh.kind === "legend" ? "talk" : sh.kind;
  hostAt(t, mood);
  if (mood === "talk") host.root.visible = false;
  else for (const ch of CROWD) { ch.root.visible = false; ch.hole.visible = false; }
  confetti(t - (T_LEG - 0.2) < 0 ? -1 : t - (T_LEG - 0.2));
  BEAMS.forEach((b, j) => { b.rotation.z = Math.sin(t * 0.9 + j * 1.7) * 0.35; b.rotation.x = Math.cos(t * 0.7 + j) * 0.2; });
  const u = eio(clamp(lt / d, 0, 1)); const cm = sh.cam(u);
  camera.fov = sh.fov; camera.position.copy(cm.pos);
  camera.position.x += Math.sin(t * 1.3) * 0.03; camera.position.y += Math.sin(t * 1.7 + 1) * 0.025;
  camera.lookAt(cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const ch of CH) ch.root.updateMatrixWorld(true);
  composer.render();
  const on = overlay(t);
  caption(t, on || (t > T_LEG - 0.1 && t < T_NOW - 0.05));
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
window.__renderAt = renderAt;
(async () => {
  await document.fonts.load("900 60px Montserrat"); await document.fonts.load("60px 'Noto Color Emoji'").catch(() => {});
  await document.fonts.ready;
  buildScreen();
  ready = true;
  renderAt(window.__hfThreeTime || 0);
  window.__sceneReady && window.__sceneReady();
})();
