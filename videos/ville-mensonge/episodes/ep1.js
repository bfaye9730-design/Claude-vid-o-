// うそで縮む町 — in this town every lie makes you shrink. Teo (12, 2m10, never lied) carries his tiny lying friend Ruka in his pocket.
// The mayor never shrinks... because the mayor is a robot driven by a 6 cm mini-mayor hidden under the top hat.
import { THREE, V, clamp, lerp, seg, eio, makeChar, rbm, sm, mesh, cvTex, JF, rr, sign, glowSprite, scene, addSet,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, headC, F, OTS, C, start } from "./lib.js";
import { faceTex } from "./sb.js";

// ---------------- characters ----------------
const stripes = (c1, c2, pocket) => (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let y = 10; y < h; y += 44) g.fillRect(0, y, w, 20);
  if (pocket) { g.fillStyle = "#2f7d3a"; g.fillRect(w * 0.56, h * 0.24, w * 0.3, h * 0.3); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(w * 0.56, h * 0.24, w * 0.3, 6); } };
const suit = (c, tie) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w * 0.36, 0); g.lineTo(w / 2, h * 0.5); g.lineTo(w * 0.64, 0); g.fill();
  g.fillStyle = tie; g.beginPath(); g.moveTo(w / 2 - 12, 8); g.lineTo(w / 2 + 12, 8); g.lineTo(w / 2 + 16, h * 0.46); g.lineTo(w / 2, h * 0.54); g.lineTo(w / 2 - 16, h * 0.46); g.fill();
  g.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2, h * 0.14 + i * h * 0.12, 4, 0, 7); g.fill(); } };
const hoodie = (c) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 6; for (const x of [w * 0.4, w * 0.6]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * 0.4); g.stroke(); } g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(w * 0.25, h * 0.6, w * 0.5, h * 0.3); };
const xmas = (g, w, h) => { g.fillStyle = "#2e7d32"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 16, 20); g.lineTo(x + 32, 40); g.lineTo(x + 16, 60); g.fill(); }
  g.fillStyle = "#e53935"; g.beginPath(); g.moveTo(w / 2, 90); g.lineTo(w / 2 + 50, 200); g.lineTo(w / 2 - 50, 200); g.fill(); g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(w / 2, 90, 12, 0, 7); g.fill(); g.fillStyle = "#fff"; for (let x = 0; x < w; x += 32) g.fillRect(x, 220, 16, 16); };
const robe = (g, w, h) => { g.fillStyle = "#3d2463"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23f"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(40 + i * 45, 60 + (i % 2) * 90, 6, 0, 7); g.fill(); } g.fillStyle = "#2a1846"; g.fillRect(w / 2 - 6, 0, 12, h); };
const uniform = (g, w, h) => { g.fillStyle = "#1f2f5a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(w * 0.3, h * 0.22); g.lineTo(w * 0.36, h * 0.14); g.lineTo(w * 0.42, h * 0.22); g.lineTo(w * 0.36, h * 0.3); g.fill(); g.fillStyle = "#c9d2e8"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 50, 6, 0, 7); g.fill(); } g.fillStyle = "#111"; g.fillRect(0, h * 0.78, w, 18); };
const teo = makeChar({ skin: "#f1c9a0", hair: "spiky", hairColor: "#6b3e1f", shirtColor: "#43a047", sleeves: "long", pants: "#1f2f5a", shoes: "#ffffff", seed: 11, shirt: stripes("#43a047", "#f4f4f4", true) });
const ruka = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#e9c46a", shirtColor: "#e53935", sleeves: "long", pants: "#33415c", shoes: "#222", seed: 12, shirt: hoodie("#e53935") });
const mayor = makeChar({ skin: "#f0d2b4", hair: "slick", hairColor: "#9a9a9a", shirtColor: "#1c1c22", sleeves: "long", pants: "#1c1c22", shoes: "#0d0d0d", seed: 13, shirt: suit("#1c1c22", "#7b3fbf") });
const miniC = makeChar({ skin: "#f0d2b4", hair: "slick", hairColor: "#9a9a9a", shirtColor: "#1c1c22", sleeves: "long", pants: "#1c1c22", shoes: "#0d0d0d", seed: 14, shirt: suit("#1c1c22", "#7b3fbf") });
const witch = makeChar({ skin: "#8fd17a", hair: "long", hairColor: "#1b1b1b", lashes: true, shirtColor: "#3d2463", sleeves: "long", pants: "#2a1846", shoes: "#1b1b1b", seed: 15, shirt: robe });
const granny = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#d6d6d6", glasses: true, lashes: true, shirtColor: "#2e7d32", sleeves: "long", pants: "#6b4a6e", shoes: "#5a3a2a", seed: 16, shirt: xmas });
const dad = makeChar({ skin: "#e8bf98", hair: "short", hairColor: "#2a1d16", shirtColor: "#2e7d32", sleeves: "long", pants: "#3a4250", shoes: "#222", seed: 17, shirt: xmas });
const mom = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#4a3020", lashes: true, shirtColor: "#2e7d32", sleeves: "long", pants: "#264653", shoes: "#e76f51", seed: 18, shirt: xmas });
const sis = makeChar({ skin: "#f6d3b5", hair: "pigtails", hairColor: "#4a3020", lashes: true, shirtColor: "#2e7d32", sleeves: "long", pants: "#ffd6e0", shoes: "#e05780", seed: 19, shirt: xmas });
const seller = makeChar({ skin: "#d9a77c", hair: "slick", hairColor: "#1a1a1a", shirtColor: "#2b59c3", sleeves: "long", pants: "#2b59c3", shoes: "#111", seed: 20, shirt: suit("#2b59c3", "#e53935") });
const pupil = makeChar({ skin: "#b9825a", hair: "curly", hairColor: "#1a1a1a", shirtColor: "#f4a024", sleeves: "long", pants: "#5a3a2a", shoes: "#fff", seed: 21 });
const teacher = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#3a2416", glasses: true, lashes: true, shirtColor: "#f4a024", sleeves: "long", pants: "#5a3a2a", shoes: "#333", seed: 22 });
const kidA = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#a0522d", shirtColor: "#f48fb1", sleeves: "long", pants: "#1f2f5a", shoes: "#fff", seed: 23 });
const kidB = makeChar({ skin: "#eabf98", hair: "pigtails", hairColor: "#2a1d16", lashes: true, shirtColor: "#ffd23f", sleeves: "long", pants: "#264653", shoes: "#fff", seed: 24 });
const cop1 = makeChar({ skin: "#e8bf98", hair: "short", hairColor: "#2a1d16", shirtColor: "#1f2f5a", sleeves: "long", pants: "#1f2f5a", shoes: "#111", seed: 25, shirt: uniform });
const cop2 = makeChar({ skin: "#c99a70", hair: "short", hairColor: "#1a1a1a", shirtColor: "#1f2f5a", sleeves: "long", pants: "#1f2f5a", shoes: "#111", seed: 26, shirt: uniform });
const liar = makeChar({ skin: "#f1c9a0", hair: "short", hairColor: "#3b2414", glasses: true, shirtColor: "#8e24aa", sleeves: "long", pants: "#33415c", shoes: "#222", seed: 27 });
const CH = [teo, ruka, mayor, miniC, witch, granny, dad, mom, sis, seller, pupil, teacher, kidA, kidB, cop1, cop2, liar];
// adult = 1.0 (~170 cm). Teo 2m10, mayor 1m90, Ruka 30 cm, mini-mayor 6 cm (shown a bit bigger to stay readable)
const SZ = { teo: 1.24, kid: 0.78, mayor: 1.12, ruka: 0.18, mini: 0.1, adult: 1.0 };

// ---------------- accessories ----------------
const blackM = sm("#141418", { roughness: 0.35 }), purpleM = sm("#7b3fbf", { roughness: 0.4 });
function topHat(ch) { const g = new THREE.Group(); ch.head.add(g); g.position.y = 1.42;
  g.add(mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.09, 40), blackM, 0, 0, 0)); g.add(mesh(new THREE.CylinderGeometry(0.72, 0.74, 1.4, 40), blackM, 0, 0.72, 0)); g.add(mesh(new THREE.CylinderGeometry(0.745, 0.745, 0.26, 40), purpleM, 0, 0.2, 0));
  ch.extras.hat = g; return g; }
function stache(ch) { const g = new THREE.Group(); ch.head.add(g); g.position.set(0, 0.36, 0.64);
  for (const s of [-1, 1]) { const m = mesh(new THREE.CapsuleGeometry(0.07, 0.22, 6, 12), blackM, s * 0.15, 0, 0); m.rotation.z = Math.PI / 2 + s * 0.35; g.add(m); } ch.extras.stache = g; return g; }
function witchHat(ch) { const g = new THREE.Group(); ch.head.add(g); g.position.y = 1.36; const m = sm("#2a1846", { roughness: 0.6 });
  g.add(mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.08, 40), m)); const c = mesh(new THREE.ConeGeometry(0.75, 2.2, 40), m, 0, 1.1, -0.1); c.rotation.x = -0.18; g.add(c); g.add(mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.22, 40), sm("#7b3fbf"), 0, 0.16, 0)); ch.extras.what = g; }
function copCap(ch) { const g = new THREE.Group(); ch.head.add(g); g.position.y = 1.3; const m = sm("#1f2f5a"); g.add(mesh(new THREE.CylinderGeometry(0.8, 0.74, 0.42, 32), m, 0, 0.2, 0)); const v = mesh(new THREE.BoxGeometry(1.1, 0.06, 0.5), blackM, 0, 0.02, 0.68); g.add(v); g.add(mesh(new THREE.CylinderGeometry(0.81, 0.81, 0.1, 32), sm("#ffd23f"), 0, 0.12, 0)); ch.extras.cap = g; }
topHat(mayor); stache(mayor); topHat(miniC); stache(miniC); witchHat(witch); copCap(cop1); copCap(cop2);
// robot head deck under the mayor's hat (controls + the real 6 cm mayor)
const deck = new THREE.Group(); mayor.head.add(deck); deck.position.y = 1.0; mayor.extras.deck = deck;
{ deck.add(mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 40), sm("#2b2f36", { metalness: 0.6, roughness: 0.3 }), 0, 0.24, 0));
  const rim = mesh(new THREE.TorusGeometry(0.66, 0.05, 10, 40), sm("#9aa0a8", { metalness: 0.8, roughness: 0.25 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.28; deck.add(rim);
  const cols = ["#e53935", "#43a047", "#1e88e5", "#ffd23f", "#ff7ab6"];
  for (let i = 0; i < 5; i++) deck.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20), sm(cols[i], { emissive: cols[i], emissiveIntensity: 0.4 }), -0.42 + i * 0.13, 0.29, 0.32));
  for (let i = 0; i < 3; i++) { const l = new THREE.Group(); l.position.set(0.28 + i * 0.13, 0.27, -0.12); l.rotation.x = -0.4 + i * 0.35; deck.add(l); l.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), sm("#c9ced6", { metalness: 0.8 }), 0, 0.17, 0)); l.add(mesh(new THREE.SphereGeometry(0.055, 14, 10), sm(cols[i]), 0, 0.35, 0)); }
  const scr = sign(deck, -0.25, 0.42, -0.35, 0, 0.36, 0.22, (g, w, h) => { g.fillStyle = "#08202e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3dff7a"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w; x++) g.lineTo(x, h / 2 + Math.sin(x / 4) * 6); g.stroke(); }, { basic: true }); scr.rotation.x = -0.4;
}
const mini = makeChar({ skin: "#f0d2b4", hair: "slick", hairColor: "#9a9a9a", shirtColor: "#1c1c22", sleeves: "long", pants: "#1c1c22", shoes: "#0d0d0d", seed: 14, shirt: suit("#1c1c22", "#7b3fbf") });
stache(mini); deck.add(mini.root); mini.root.scale.setScalar(0.085); mini.root.position.set(-0.05, 0.27, 0.05);
const micM = sm("#333", { metalness: 0.5 });
const miniMic = new THREE.Group(); deck.add(miniMic); miniMic.position.set(0.08, 0.27, 0.22); miniMic.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), micM, 0, 0.18, 0)); miniMic.add(mesh(new THREE.SphereGeometry(0.035, 12, 10), micM, 0, 0.37, 0));
const hairOf = (ch) => ch.head.children[2];
// Ruka riding in Teo's shirt pocket
const rukaP = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#e9c46a", shirtColor: "#e53935", sleeves: "long", pants: "#33415c", shoes: "#222", seed: 12, shirt: hoodie("#e53935") });
teo.torso.add(rukaP.root); rukaP.root.scale.setScalar(0.15); rukaP.root.position.set(0.42, -0.25, 0.42);
const pocketFront = rbm(0.62, 0.5, 0.08, sm("#2f7d3a", { roughness: 0.6 }), 0.03); teo.torso.add(pocketFront); pocketFront.position.set(0.42, -0.1, 0.55);

// ---------------- props ----------------
const B = {};
const gold = sm("#f2b632", { metalness: 0.85, roughness: 0.22, emissive: "#6b4500", emissiveIntensity: 0.25 });
function keyMesh(s = 1) { const g = new THREE.Group(); const r = mesh(new THREE.TorusGeometry(0.32, 0.09, 12, 32), gold); g.add(r); g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 14), gold, 0, -0.9, 0)); g.add(mesh(new THREE.BoxGeometry(0.3, 0.12, 0.08), gold, 0.14, -1.35, 0)); g.add(mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), gold, 0.1, -1.12, 0)); g.scale.setScalar(s); return g; }
function dummy(i) { // cheap crowd member
  const pal = ["#e53935", "#1e88e5", "#fdd835", "#8e24aa", "#43a047", "#fb8c00", "#00897b", "#f06292", "#5d4037", "#3949ab"], skins = ["#f3cfae", "#e8bf98", "#c99a70", "#f6d3b5", "#a8774f"], hairs = ["#2a1d16", "#4a3020", "#1a1a1a", "#c08552", "#8a8a8a"];
  const g = new THREE.Group(), sh = sm(pal[i % 10], { roughness: 0.6 }), sk = sm(skins[(i * 3) % 5], { roughness: 0.5 }), pa = sm(pal[(i * 7 + 3) % 10], { roughness: 0.65 }).color.multiplyScalar(0.6) && sm(["#2c3e63", "#3a3a3a", "#5a3a2a", "#264653"][i % 4]);
  for (const s of [-1, 1]) { const l = rbm(0.96, 2, 0.96, pa, 0.1); l.position.set(s * 0.5, 1, 0); g.add(l); }
  const t = rbm(2, 2, 1, sh, 0.12); t.position.y = 3; g.add(t);
  const arms = [];
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 1.5, 3.9, 0); g.add(p); const a = rbm(0.94, 1.5, 0.94, sh, 0.1); a.position.y = -0.7; p.add(a); const hd = rbm(0.88, 0.5, 0.88, sk, 0.1); hd.position.y = -1.7; p.add(hd); arms.push(p); }
  const h = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 28), sk, 0, 4.62, 0); g.add(h);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.47), new THREE.MeshBasicMaterial({ map: faceTex({ eyes: ["open", "happy", "open", "wide"][i % 4], mouth: ["smile", "grin", "o", "smile"][i % 4] }), transparent: true })); f.position.set(0, 4.6, 0.63); g.add(f);
  const hr = mesh(new THREE.SphereGeometry(0.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), sm(hairs[i % 5], { roughness: 0.5 }), 0, 5.05, -0.04); hr.scale.y = 0.75; g.add(hr);
  g.userData.arms = arms; g.userData.face = f; return g; }
function build() {
  const St = SETS.street, Ho = SETS.house, Cl = SETS.class;
  // ===== PLAZA (town hall square) =====
  const P = addSet("plaza", 1000);
  P.add(new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#8fd0ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) })));
  const stone = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#d8d2c6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9b2a4"; g.lineWidth = 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 64, 64, 64); }, [50, 50]);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: stone, roughness: 0.85 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; P.add(gnd);
  // town hall
  const hall = new THREE.Group(); hall.position.set(0, 0, -22); P.add(hall);
  const wallT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.05)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 14, w, 2); }, [6, 3]);
  const body = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 10), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.8 })); body.position.y = 7.5; body.castShadow = body.receiveShadow = true; hall.add(body);
  const tri = new THREE.Shape(); tri.moveTo(-14, 0); tri.lineTo(0, 4.2); tri.lineTo(14, 0); tri.lineTo(-14, 0);
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }), sm("#eae3d3")); ped.position.set(0, 15, 5.6); hall.add(ped);
  hall.add(mesh(new THREE.BoxGeometry(29, 0.8, 2.4), sm("#eae3d3"), 0, 14.6, 6.1));
  for (let i = 0; i < 6; i++) { const c = mesh(new THREE.CylinderGeometry(0.75, 0.85, 13.4, 24), sm("#fbf8f1", { roughness: 0.5 }), -12.5 + i * 5, 7.5, 6.3); hall.add(c); hall.add(mesh(new THREE.BoxGeometry(2, 0.5, 2), sm("#eae3d3"), -12.5 + i * 5, 0.6 + 0.25, 6.3)); }
  for (let k = 0; k < 3; k++) hall.add(mesh(new THREE.BoxGeometry(30 - k * 1.2, 0.3, 3.2 - k * 0.8), sm("#e2dccf"), 0, 0.15 + k * 0.3, 6.6 + (2 - k) * 0.4));
  hall.add(mesh(new THREE.BoxGeometry(4.2, 7, 0.3), sm("#6b3f2a"), 0, 3.5 + 0.9, 5.05));
  for (const x of [-9, 9]) for (const y of [4.6, 10.6]) { hall.add(mesh(new THREE.BoxGeometry(3, 3.4, 0.2), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }), x, y, 5.05)); }
  sign(hall, 0, 16.8, 6.85, 0, 7.6, 1.8, (g, w, h) => { g.fillStyle = "#1d3c78"; rr(g, 0, 0, w, h, 24); g.fill(); g.fillStyle = "#fff"; g.font = `900 ${h * 0.62}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("町役場", w / 2, h / 2 + 4); });
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), sm("#fff", { map: REF.clock.material.map })); clk.position.set(0, 12.6, 6.86); hall.add(clk);
  // side buildings (shops) and back houses so every direction is filled
  const shopCols = ["#f7d0d8", "#cfe3f7", "#fff3b0", "#e3f2cf", "#f4e3c4", "#e8d5f5"];
  const shops = [["パン屋", "#c0504d"], ["薬局", "#2e9e5b"], ["花屋", "#d9539a"], ["本屋", "#3f6fb5"], ["カフェ", "#8a5a3a"], ["八百屋", "#e08a1e"]];
  const bld = (x, z, ry, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; P.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(11, 10 + (i % 3) * 2, 9), sm(shopCols[i % 6], { roughness: 0.8 })); b.position.y = b.geometry.parameters.height / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const H = b.geometry.parameters.height; g.add(mesh(new THREE.BoxGeometry(11.8, 0.6, 9.8), sm("#8a6a52"), 0, H + 0.3, 0));
    const [name, col] = shops[i % 6];
    const aw = mesh(new THREE.BoxGeometry(10, 0.25, 2.4), sm("#fff", { map: cvTex(256, 64, (gg, w, h) => { for (let k = 0; k < 8; k++) { gg.fillStyle = k % 2 ? "#ffffff" : col; gg.fillRect(k * 32, 0, 32, h); } }) }), 0, 4.4, 5.6); aw.rotation.x = 0.35; g.add(aw);
    g.add(mesh(new THREE.BoxGeometry(6, 3.2, 0.2), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }), -1.6, 2.0, 4.52)); g.add(mesh(new THREE.BoxGeometry(2.2, 3.8, 0.2), sm("#6b4a2f"), 3.4, 1.9, 4.52));
    for (const wx of [-3, 3]) g.add(mesh(new THREE.BoxGeometry(2.4, 2.4, 0.2), sm("#bfe3ff", { roughness: 0.1 }), wx, 7.6, 4.52));
    sign(g, 0, 5.6, 4.62, 0, 5, 1.1, (gg, w, h) => { gg.fillStyle = "#fff"; rr(gg, 0, 0, w, h, 16); gg.fill(); gg.fillStyle = col; gg.font = `900 ${h * 0.64}px ${JF}`; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(name, w / 2, h / 2 + 3); });
    if (name === "薬局") { const cr = new THREE.Group(); cr.position.set(5.9, 6.8, 3.6); g.add(cr); const gm = sm("#2fd06a", { emissive: "#2fd06a", emissiveIntensity: 0.6 }); cr.add(mesh(new THREE.BoxGeometry(0.3, 1.6, 0.5), gm)); cr.add(mesh(new THREE.BoxGeometry(0.3, 0.5, 1.6), gm)); }
    return g; };
  let bi = 0;
  for (const x of [-30, -42]) bld(x, -18, 0, bi++);
  for (const x of [30, 42]) bld(x, -18, 0, bi++);
  for (const z of [-4, 10, 24]) { bld(-34, z, Math.PI / 2, bi++); bld(34, z, -Math.PI / 2, bi++); }
  for (const x of [-24, -12, 0, 12, 24]) bld(x, 38, Math.PI, bi++);
  // trees + lamps
  for (const [x, z] of [[-18, -10], [18, -10], [-22, 14], [22, 14], [-22, 28], [22, 28]]) { const t = new THREE.Group(); t.position.set(x, 0, z); P.add(t); t.add(mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233"), 0, 2, 0)); for (let k = 0; k < 4; k++) t.add(mesh(new THREE.IcosahedronGeometry(1.7 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true }), Math.sin(k * 2.1) * 1.2, 4.8 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2)); }
  for (const [x, z] of [[-14, -4], [14, -4], [-14, 18], [14, 18]]) { P.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 7, 10), sm("#2b2f36"), x, 3.5, z)); P.add(mesh(new THREE.SphereGeometry(0.5, 16, 12), sm("#fff8d8", { emissive: "#fff1c8", emissiveIntensity: 0.6 }), x, 7.2, z)); }
  // fountain (behind the crowd)
  { const f = new THREE.Group(); f.position.set(0, 0, 22); P.add(f); f.add(mesh(new THREE.CylinderGeometry(5, 5.3, 1.2, 40), sm("#e2dccf"), 0, 0.6, 0)); f.add(mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.1, 40), sm("#5fb8e8", { roughness: 0.1, metalness: 0.2 }), 0, 1.1, 0)); f.add(mesh(new THREE.CylinderGeometry(0.6, 0.9, 3, 20), sm("#e2dccf"), 0, 2.2, 0)); f.add(mesh(new THREE.CylinderGeometry(1.8, 1.2, 0.5, 30), sm("#e2dccf"), 0, 3.8, 0)); }
  // stage + podium + mic
  const stg = new THREE.Group(); P.add(stg); stg.position.set(0, 0, -10);
  stg.add(mesh(new THREE.BoxGeometry(12, 0.8, 6), sm("#8a5a3a"), 0, 0.4, 0)); stg.add(mesh(new THREE.BoxGeometry(11.6, 0.06, 5.6), sm("#c62828", { roughness: 0.9 }), 0, 0.83, 0));
  const pod = rbm(2.0, 2.4, 1.1, sm("#6b3f2a", { roughness: 0.5 }), 0.08); pod.position.set(0, 0.8 + 1.2, 1.6); stg.add(pod);
  const emb = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), gold); emb.position.set(0, 2.2, 2.16); stg.add(emb);
  stg.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), micM, 0.3, 3.6, 1.6)); stg.add(mesh(new THREE.SphereGeometry(0.14, 14, 10), micM, 0.3, 4.12, 1.55));
  for (const x of [-5.4, 5.4]) { stg.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 8), sm("#c9ced6", { metalness: 0.8 }), x, 3.8, -2.6)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), sm("#fff", { side: THREE.DoubleSide, map: cvTex(128, 80, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d32f2f"; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, 7); g.fill(); }) })); fl.position.set(x + 1.15, 6.0, -2.6); stg.add(fl); }
  REF.mayorSpot = V(1000, 0.86, -10.0); REF.stageY = 0.86;
  // key display case (left of the stage)
  B.case = new THREE.Group(); P.add(B.case); B.case.position.set(-9, 0, -8);
  B.case.add(mesh(new THREE.BoxGeometry(1.6, 3.2, 1.6), sm("#6b3f2a"), 0, 1.6, 0)); B.case.add(mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), sm("#c62828", { roughness: 0.9 }), 0, 3.35, 0));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 1.6), new THREE.MeshStandardMaterial({ color: "#d8f1ff", transparent: true, opacity: 0.07, roughness: 0.05, depthWrite: false })); glass.position.y = 4.2; B.case.add(glass);
  B.key = keyMesh(0.85); B.key.position.set(0, 4.55, 0); B.key.rotation.z = 0.5; B.case.add(B.key);
  B.keyGlow = glowSprite("#ffd96a", 2.4); B.keyGlow.position.set(0, 4.3, 0.2); B.case.add(B.keyGlow);
  B.key2 = keyMesh(0.1); deck.add(B.key2); B.key2.position.set(-0.36, 0.3, -0.18); B.key2.rotation.set(-Math.PI / 2, 0, 0.6);
  // bird cage
  B.cage = new THREE.Group(); P.add(B.cage); B.cage.position.set(8.5, 0, -7.5);
  B.cage.add(mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.3, 32), gold, 0, 0.15, 0)); B.cage.add(mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 32), gold, 0, 2.9, 0));
  const dome = mesh(new THREE.SphereGeometry(1.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 2.9, 0); dome.scale.y = 0.5; B.cage.add(dome); B.cage.add(mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 20), gold, 0, 3.75, 0));
  B.bars = new THREE.Group(); B.cage.add(B.bars);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; B.bars.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 6), gold, Math.sin(a) * 1.25, 1.6, Math.cos(a) * 1.25)); }
  B.door = new THREE.Group(); B.cage.add(B.door); B.door.position.set(-0.45, 0, 1.25);
  for (let i = 0; i < 4; i++) B.door.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), gold, 0.15 + i * 0.25, 1.6, 0.05));
  // crowd (facing the stage, -z)
  B.crowd = [];
  let n = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const cx = -11.5 + c * 3.3 + (r % 2) * 1.4; if (Math.abs(cx) < 2.4) continue; const d = dummy(n * 7 + r); d.position.set(cx, 0, -1 + r * 3.4); d.rotation.y = Math.PI + Math.sin(n * 1.7) * 0.25; d.scale.setScalar(0.92 + ((n * 37) % 10) / 60); P.add(d); B.crowd.push(d); n++; }
  // ===== STREET props =====
  // dog kennel (the "new house")
  B.kennel = new THREE.Group(); St.add(B.kennel); B.kennel.position.set(-30.4, 0.3, 0.2); B.kennel.rotation.y = 0.3;
  B.kennel.add(mesh(new THREE.BoxGeometry(2.4, 1.8, 2.2), sm("#c0392b"), 0, 0.9, 0));
  { const t = new THREE.Shape(); t.moveTo(-1.5, 0); t.lineTo(0, 1.1); t.lineTo(1.5, 0); t.lineTo(-1.5, 0); const r = mesh(new THREE.ExtrudeGeometry(t, { depth: 2.6, bevelEnabled: false }), sm("#5d3a1a"), 0, 1.8, -1.3); B.kennel.add(r); }
  B.kennel.add(mesh(new THREE.BoxGeometry(1.0, 1.1, 0.05), sm("#1a1010"), 0, 0.6, 1.11));
  sign(B.kennel, 0, 1.45, 1.13, 0, 1.2, 0.36, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#222"; g.font = `900 ${h * 0.7}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ポチ", w / 2, h / 2 + 2); });
  B.magic = new THREE.Group(); St.add(B.magic); for (let i = 0; i < 40; i++) { const s = mesh(new THREE.OctahedronGeometry(0.22 + (i % 3) * 0.08), new THREE.MeshBasicMaterial({ color: ["#b36bff", "#ffd23f", "#ff7ab6"][i % 3], toneMapped: false })); s.userData = { a: i * 0.61, r: 1.5 + (i % 7) * 0.9, h: (i % 9) * 0.9, sp: 0.6 + (i % 4) * 0.2 }; B.magic.add(s); }
  // school bus
  B.bus = new THREE.Group(); St.add(B.bus);
  { const y = sm("#ffc61a", { roughness: 0.4 }); const b = rbm(15, 4.4, 4.4, y, 0.4); b.position.y = 3.1; B.bus.add(b);
    B.bus.add(mesh(new THREE.BoxGeometry(13.6, 1.4, 4.5), sm("#2a3a4a", { roughness: 0.1, metalness: 0.5 }), -0.4, 4.0, 0));
    B.bus.add(mesh(new THREE.BoxGeometry(15.1, 0.25, 4.5), sm("#1a1a1a"), 0, 2.5, 0));
    for (const [x, z] of [[-5, 2.2], [5, 2.2], [-5, -2.2], [5, -2.2]]) { const w = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.6, 20), sm("#1d1d1f"), x, 0.95, z); w.rotation.x = Math.PI / 2; B.bus.add(w); }
    sign(B.bus, 0, 2.0, 2.23, 0, 6, 0.8, (g, w, h) => { g.fillStyle = "#1a1a1a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffc61a"; g.font = `900 ${h * 0.66}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("スクールバス", w / 2, h / 2 + 2); });
    B.bus.add(mesh(new THREE.BoxGeometry(1.6, 3.4, 0.1), sm("#2a3a4a", { metalness: 0.5, roughness: 0.1 }), 5.8, 2.4, 2.23)); }
  B.bus.position.set(-6, 0, 11);
  // ===== HOUSE props: christmas tree, sweater gift, soup bowl =====
  B.tree = new THREE.Group(); Ho.add(B.tree); B.tree.position.set(11.6, 0, -7.6);
  B.tree.add(mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.4, 10), sm("#7a5233"), 0, 0.7, 0));
  for (let k = 0; k < 4; k++) B.tree.add(mesh(new THREE.ConeGeometry(3.0 - k * 0.6, 2.6, 24), sm("#2e7d32", { roughness: 0.7 }), 0, 2.4 + k * 1.5, 0));
  for (let i = 0; i < 16; i++) { const a = i * 2.3, hgt = 1.8 + (i % 8) * 0.75, rr2 = 2.7 - (hgt - 1.8) * 0.36; B.tree.add(mesh(new THREE.SphereGeometry(0.2, 12, 10), sm(["#e53935", "#ffd23f", "#1e88e5", "#fff"][i % 4], { metalness: 0.4, roughness: 0.3 }), Math.sin(a) * rr2, hgt, Math.cos(a) * rr2)); }
  B.tree.add(mesh(new THREE.OctahedronGeometry(0.5), sm("#ffd23f", { emissive: "#ffb300", emissiveIntensity: 0.8 }), 0, 8.4, 0));
  for (let i = 0; i < 3; i++) B.tree.add(mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), sm(["#e53935", "#1e88e5", "#8e24aa"][i]), -2 + i * 1.6, 0.45, 2.4));
  B.sweater = new THREE.Group(); Ho.add(B.sweater);
  { const m = sm("#fff", { map: cvTex(256, 256, xmas), roughness: 0.9 }); const b = rbm(1.8, 1.6, 0.3, m, 0.1); B.sweater.add(b); for (const s of [-1, 1]) { const a = rbm(0.6, 1.3, 0.28, sm("#2e7d32", { roughness: 0.9 }), 0.1); a.position.set(s * 1.15, 0.1, 0); a.rotation.z = s * 0.5; B.sweater.add(a); } }
  B.bowl = new THREE.Group(); Ho.add(B.bowl);
  { const b = mesh(new THREE.CylinderGeometry(0.75, 0.45, 0.55, 28, 1, true), sm("#f4f1ea", { side: THREE.DoubleSide, roughness: 0.3 }), 0, 0.28, 0); B.bowl.add(b); const so = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), sm("#8a9a3a", { roughness: 0.3 })); so.rotation.x = -Math.PI / 2; so.position.y = 0.46; B.bowl.add(so);
    for (let i = 0; i < 3; i++) { const st = glowSprite("#ffffff", 0.9); st.position.set(-0.2 + i * 0.2, 0.9 + i * 0.25, 0); B.bowl.add(st); } }
  B.bowl.position.set(0, REF.tableTop, -2.0);
  // ===== PUFF (shrink smoke) + labels =====
  B.puff = new THREE.Group(); scene.add(B.puff); for (let i = 0; i < 12; i++) { const p = mesh(new THREE.IcosahedronGeometry(1, 1), sm("#ffffff", { roughness: 0.9, flatShading: true })); p.userData = { a: (i / 12) * Math.PI * 2, y: (i % 3) * 0.3 }; B.puff.add(p); }
}
// puff of smoke at world position p (size s) at progress k 0..1
function puff(p, s, k) { B.puff.visible = k > 0 && k < 1; B.puff.position.copy(p); B.puff.children.forEach((c) => { const r = s * (0.3 + k * 1.1); c.position.set(Math.cos(c.userData.a) * r, c.userData.y * s + k * s * 0.6, Math.sin(c.userData.a) * r); c.scale.setScalar(s * 0.45 * Math.sin(Math.PI * Math.min(1, k * 1.1))); }); }
const feet = (ch) => ch.root.position.clone();
const k = At, c0 = (t) => t - 0.08;
const shrink = (lt, t0, s0, s1, d = 0.45) => lerp(s0, s1, eio(seg(lt, t0, d)));
const crowdPose = (lt, cheer = 0, look = 0) => B.crowd.forEach((d, i) => { const ph = lt * 6 + i; d.userData.arms.forEach((a, j) => { a.rotation.x = cheer ? -2.6 + Math.sin(ph + j) * 0.3 : Math.sin(lt * 2 + i) * 0.04; a.rotation.z = cheer ? (j ? 1 : -1) * 0.25 : 0; }); d.position.y = cheer ? Math.abs(Math.sin(ph)) * 0.25 : 0; });
const hatPose = (wob, lift = 0) => { const h = mayor.extras.hat; h.visible = true; h.position.set(0, 1.42 + lift * 2.4, lift * 0.6); h.rotation.set(-lift * 0.5 + Math.sin(wob * 13) * 0.08 * (wob > 0 ? 1 : 0), 0, Math.sin(wob * 17) * 0.12 * (wob > 0 ? 1 : 0)); };
const onStage = (lt, face = { mouth: "smile" }) => { put(mayor, "plaza", 0, REF.stageY, -10.0, 0, SZ.mayor); mayor.extras.stache.visible = true; idle(mayor, lt); mayor.face(face); };
const objCam = (getP, off, lo = [0, 0, 0], z = 0.12) => (u) => { const p = getP(); return { pos: p.clone().add(V(...off).multiplyScalar(1 - u * z)), look: p.clone().add(V(...lo)) }; };
const deckW = () => { const v = new THREE.Vector3(); deck.updateMatrixWorld(true); deck.localToWorld(v.set(0, 0.35, 0)); return v; };
const lbl = (text, p, at = 0, size = 54) => ({ pos: p, text, at, size });

X.plaza = 1000; // C() reads the set offset when the shot is defined
// ================= SHOTS =================
// 1 hook — street, a man tells a lie and shrinks
S(0, "street", "day", 46, C("street", [-14, 9, 22], [-4, 3, 0], [-8, 6, 15], [-3, 2.6, 0]), (lt) => {
  put(liar, "street", -4, 0.3, 1.4, 0.4); walk(liar, lt, 0.6); liar.root.position.x += lt * 0.6; liar.face({ mouth: "smile" });
  put(kidA, "street", 2.4, 0.3, 0.8, -0.6, SZ.kid); idle(kidA, lt); put(granny, "street", -9, 0.3, 0.6, 0.6); walk(granny, lt, 0.5); granny.root.position.x += lt * 0.5;
});
S(c0(k("hook", "うそ")), "street", "day", 36, F(liar, { d: 5.6, d1: 6.0, yaw: 0.35, dy: 0.2, ly: -0.8 }), (lt) => {
  const s = shrink(lt, 1.5, 1, 0.82); put(liar, "street", -2, 0.3, 1.4, 0.3, s); talk(liar, lt, { eyes: "squint", mouth: "smirk" }, "talk"); liar.arms[1].rotation.x = -0.8;
  puff(feet(liar).add(V(0, 1.6, 0)), 1.6, seg(lt, 1.4, 0.7));
  return [{ who: liar, text: "ぜんぜん太ってないよ！", at: 0.1, size: 40 }];
});
// 2 small lie 1 cm / big lie 10 cm
S(c0(Ls("r1")), "street", "day", 34, F(kidB, { d: 4.8, yaw: -0.3, dy: 0.3, ly: -0.8 }), (lt) => {
  const s = shrink(lt, 0.9, SZ.kid, SZ.kid * 0.97); put(kidB, "street", 4, 0.3, 1.2, -0.3, s); talk(kidB, lt, { eyes: "squint", mouth: "smile" }); kidB.arms[0].rotation.x = -0.4;
  puff(feet(kidB).add(V(0, 1.4, 0)), 0.9, seg(lt, 0.8, 0.6));
  return [{ who: kidB, text: "歯みがきしたよ", at: 0.05, size: 40 }, lbl("−1cm", headC(kidB).add(V(1.2, 0.2, 0)), 1.0, 64)];
});
S(c0(k("r1", "大きな")), "street", "day", 36, F(liar, { d: 4.6, d1: 5.2, yaw: -0.4, dy: 0.4, ly: -1.0 }), (lt) => {
  const s = shrink(lt, 1.0, 1, 0.55, 0.5); put(liar, "street", 3, 0.3, 1.2, -0.4, s); talk(liar, lt, { eyes: "sparkle", mouth: "grin" }); liar.arms[0].rotation.x = -2.6;
  puff(feet(liar).add(V(0, 1.6, 0)), 2.0, seg(lt, 0.9, 0.7));
  return [{ who: liar, text: "ぼく、社長なんだ！", at: 0.05, size: 40 }, lbl("−10cm", headC(liar).add(V(1.4, 0.4, 0)), 1.1, 70)];
});
// 3 witch
const WX = -30; const witchSet = (lt, ang = 0) => { put(witch, "street", WX - 2.2, 0.3, 1.0, Math.PI / 2 - 0.25); put(mayor, "street", WX + 1.6, 0.3, 1.2, -Math.PI / 2 + 0.25, SZ.mayor); mayor.extras.stache.visible = true; mayor.extras.hat.visible = true; idle(witch, lt); idle(mayor, lt); B.kennel.visible = true; };
S(c0(Ls("w1")), "street", "day", 32, F(witch, { d: 4.6, d1: 4.0, yaw: 0.25, dy: 0.5, ly: 0.1 }), (lt) => {
  put(witch, "street", WX - 2.8, 0.3, 1.0, 0.25); idle(witch, lt); witch.face({ eyes: "squint", mouth: "smirk", brows: "angry", lashes: true });
});
S(c0(Ls("w2")), "street", "day", 40, C("street", [WX - 0.3, 5.0, 17.5], [WX - 0.3, 3.6, 1.0], [WX - 0.3, 4.8, 16.5], [WX - 0.3, 3.5, 1.0]), (lt) => {
  witchSet(lt); B.kennel.visible = false; talk(mayor, lt, { eyes: "happy", mouth: "grin" }); mayor.arms[1].rotation.x = -1.4; mayor.arms[1].rotation.z = 0.4; witch.face({ eyes: "sparkle", mouth: "smile", lashes: true });
  return [{ who: mayor, text: "新しい家をあげます！", at: 0.2, size: 40 }];
});
S(c0(Ls("w3")), "street", "day", 38, C("street", [WX + 1.0, 4.2, 12.5], [WX - 1.0, 2.4, 0.4], [WX + 0.8, 4.0, 11.5], [WX - 1.0, 2.2, 0.4]), (lt) => {
  witchSet(lt); mayor.face({ eyes: "happy", mouth: "grin" }); mayor.arms[0].rotation.x = -1.0; witch.face({ eyes: lt > 1.0 ? "wide" : "open", mouth: lt > 1.0 ? "o" : "smile", brows: lt > 1.0 ? "angry" : "none", lashes: true });
});
S(c0(Ls("w4")), "street", "day", 38, F(witch, { d: 5.0, d1: 6.0, yaw: 0.0, dy: -0.2, ly: 0.4 }), (lt) => {
  witchSet(lt); witch.root.rotation.y = 0.2; witch.arms[0].rotation.x = witch.arms[1].rotation.x = -2.8; witch.arms[0].rotation.z = -0.3; witch.arms[1].rotation.z = 0.3; witch.face({ eyes: "squint", mouth: "grin", brows: "angry", lashes: true });
  B.magic.visible = true; B.magic.position.set(WX - 2.8, 0.3, 1.0); B.magic.children.forEach((s) => { const a = s.userData.a + lt * s.userData.sp * 3; s.position.set(Math.cos(a) * s.userData.r, s.userData.h + lt * 1.5, Math.sin(a) * s.userData.r); s.rotation.y = lt * 4; });
});
S(c0(k("w4", "町じゅう")), "street", "day", 50, C("street", [WX - 30, 26, 40], [WX - 2, 2, -4], [WX - 24, 30, 36], [WX - 2, 2, -4]), (lt) => {
  B.magic.visible = true; B.magic.position.set(WX - 4, 4, 2); B.magic.scale.setScalar(5); B.magic.children.forEach((s) => { const a = s.userData.a + lt * s.userData.sp; s.position.set(Math.cos(a) * s.userData.r, s.userData.h * 0.6 + 1, Math.sin(a) * s.userData.r); });
  put(witch, "street", WX - 2.8, 0.3, 1.0, 0.2); witch.arms[0].rotation.x = witch.arms[1].rotation.x = -2.8;
});
// 4 examples
S(c0(Ls("ex1")), "street", "day", 30, C("street", [20.5, 1.2, 12.6], [17.6, 0.9, 10.6], [20.0, 1.0, 12.2], [17.6, 0.8, 10.6]), (lt) => {
  REF.car.visible = true; put(seller, "street", 17.8, 0, 10.4, 0.8, 0.07); talk(seller, lt, { eyes: "happy", mouth: "grin" }); seller.arms[1].rotation.x = -2.0;
  return [{ who: seller, text: "新車同然です！", at: 0.2, size: 38 }];
});
S(c0(Ls("ex2")), "class", "day", 36, F(pupil, { d: 3.4, yaw: 0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  put(pupil, "class", 3, 0, 4.2, -0.3, SZ.kid); talk(pupil, lt, { eyes: "squint", mouth: "smile" }); put(teacher, "class", 0, 0, -6, 0); idle(teacher, lt);
  return [{ who: pupil, text: "宿題やりました！", at: 0.1, size: 40 }];
});
S(c0(k("ex2", "靴下")), "class", "day", 40, C("class", [5.8, 0.9, 11.0], [4.8, 0.9, 4.2], [5.6, 0.8, 10.4], [4.8, 0.8, 4.2]), (lt) => {
  put(teacher, "class", 4.0, 0, 2.8, 0.4); teacher.face({ eyes: "wide", mouth: "o" }); teacher.neck.rotation.x = 0.5;
  put(pupil, "class", 5.4, 0, 6.6 - lt * 0.8, Math.PI + 0.3, 0.12); walk(pupil, lt, 1.4); pupil.face({ mouth: "smile" });
});
S(c0(Ls("ex3")), "house", "day", 40, F(granny, { d: 4.0, yaw: 0.45, dy: 0.3, ly: -0.8 }), (lt) => {
  put(granny, "house", 9.0, 0, -4.2, 0.1); granny.arms[0].rotation.x = granny.arms[1].rotation.x = -1.3; granny.face({ eyes: "happy", mouth: "grin", lashes: true });
  B.sweater.visible = true; const hp = headC(granny); B.sweater.position.set(hp.x - 300 + 0.4, 3.0, hp.z + 2.0); B.sweater.position.x += 0; B.sweater.rotation.y = 0.1;
  return [{ who: granny, text: "手あみのセーターよ♪", at: 0.2, size: 40 }];
});
S(c0(k("ex3", "家族")), "house", "day", 42, C("house", [9.8, 5.4, 9.6], [10.8, 2.6, -0.4], [9.8, 5.0, 9.0], [10.8, 2.3, -0.4]), (lt) => {
  const s = shrink(lt, 0.7, 1, 0.75, 0.5);
  put(dad, "house", 9.2, 0, -0.2, 0, s); put(mom, "house", 11.0, 0, 0.2, 0, s); put(sis, "house", 12.6, 0, -0.4, 0, s * SZ.kid);
  for (const c of [dad, mom, sis]) { c.root.rotation.y = 0.3; c.face({ eyes: "happy", mouth: "grin" }); c.arms[0].rotation.x = -0.8; }
  puff(V(311, 1.6, 0), 2.6, seg(lt, 0.6, 0.8));
  return [{ who: mom, text: "かわいい〜！", at: 0.1, size: 40 }];
});
// 5 Teo
S(c0(Ls("me1")), "street", "day", 36, F(teo, { d: 4.4, d1: 3.8, yaw: 0.3, dy: 0.2, ly: -0.6 }), (lt) => {
  put(teo, "street", 10, 0.3, 1.4, 0.3, SZ.teo); idle(teo, lt); teo.arms[1].rotation.x = -2.6; teo.arms[1].rotation.z = 0.3 + Math.sin(lt * 9) * 0.25; talk(teo, lt, { eyes: "happy", mouth: "grin" });
});
S(c0(k("me1", "身長")), "street", "day", 44, C("street", [10, 4.6, 17], [10, 4.4, 1.2], [10, 4.8, 15.5], [10, 4.6, 1.2]), (lt) => {
  put(teo, "street", 10, 0.3, 1.4, 0, SZ.teo); idle(teo, lt); teo.face({ eyes: "open", mouth: "smile" });
  put(dad, "street", 6.6, 0.3, 1.6, 0.2); idle(dad, lt); dad.neck.rotation.x = -0.35; dad.face({ eyes: "wide", mouth: "o" });
  put(kidA, "street", 13.2, 0.3, 1.6, -0.2, SZ.kid); idle(kidA, lt); kidA.neck.rotation.x = -0.4; kidA.face({ eyes: "wide", mouth: "o" });
  return [lbl("2m10cm", headC(teo).add(V(0, 1.6, 0)), 0.5, 60)];
});
S(c0(Ls("me2")), "street", "day", 34, F(teo, { d: 4.4, d1: 3.9, yaw: -0.2, dy: -0.2, ly: -0.6 }), (lt) => {
  put(teo, "street", 10, 0.3, 1.4, -0.2, SZ.teo); idle(teo, lt); teo.face({ eyes: "happy", mouth: "smile", brows: "up" }); teo.arms[0].rotation.x = -0.3;
});
// 6 soup
const soupSet = (lt) => { sitOn(teo, REF.chairA, 0, SZ.teo); B.bowl.visible = true; put(granny, "house", 5.2, 0, -3.6, -1.55); };
S(c0(Ls("soup")), "house", "day", 38, F(granny, { d: 5.4, yaw: 0.6, dy: 0.2, ly: -1.0 }), (lt) => {
  soupSet(lt); granny.arms[1].rotation.x = -0.9; talk(granny, lt, { eyes: "happy", mouth: "smile", lashes: true }); teo.face({ eyes: "open", mouth: "flat" });
  return [{ who: granny, text: "おいしい？", at: 0.1, size: 42 }];
});
S(c0(k("soup", "ぬれた")), "house", "day", 38, F(teo, { d: 4.6, d1: 4.2, yaw: -0.45, dy: 0.5, ly: -1.0 }), (lt) => {
  soupSet(lt); talk(teo, lt, { eyes: "squint", mouth: "frown" }); granny.face({ eyes: "wide", mouth: "o", lashes: true }); granny.neck.rotation.x = -0.15;
  return [{ who: teo, text: "ぬれた靴下の味がする", at: 0.1, size: 40 }];
});
// 7 bus
S(c0(Ls("bus")), "street", "day", 40, C("street", [6, 5, 26], [-4, 3.6, 10], [6, 5, 25], [-4, 3.4, 10]), (lt) => {
  B.bus.visible = true; B.bus.position.set(-6, 0, 11); put(teo, "street", 0.6, 0, 13.6, 0.5, SZ.teo); teo.hips.rotation.x = 0.55; teo.neck.rotation.x = -0.4; teo.face({ eyes: "sad", mouth: "flat" });
  put(kidA, "street", -1, 0, 13.4, 0, SZ.kid); idle(kidA, lt); kidA.neck.rotation.x = -0.4;
});
S(c0(k("bus", "だから")), "street", "day", 44, (u) => { const x = -6 + u * 10; return { pos: V(x + 4, 4.6, 22), look: V(x, 3.2, 10) }; }, (lt, d) => {
  const x = -6 + (lt / d) * 10; B.bus.visible = true; B.bus.position.set(x, 0, 11); put(teo, "street", x + 1, 0, 15.4, Math.PI / 2, SZ.teo); walk(teo, lt, 1.6); teo.face({ eyes: "squint", mouth: "open" });
});
// 8 giraffe
S(c0(Ls("gir")), "class", "day", 40, C("class", [11.4, 6.2, 4.2], [0.8, 3.6, 0.4], [11.0, 6.0, 3.8], [0.8, 3.6, 0.4]), (lt) => {
  put(teo, "class", 3.8, 0, -3.0, -0.3, SZ.teo); idle(teo, lt); teo.face({ eyes: "sad", mouth: "frown" }); teo.neck.rotation.x = 0.2;
  put(kidA, "class", -3.6, 0, 3.6, 2.3, SZ.kid); kidA.arms[1].rotation.x = -1.6; talk(kidA, lt, { eyes: "happy", mouth: "laugh" });
  put(kidB, "class", 4.4, 0, 3.8, -3.05, SZ.kid); kidB.arms[0].rotation.x = -1.6; kidB.face({ eyes: "happy", mouth: "laugh", lashes: true });
  return [{ who: kidA, text: "キリンだ〜！", at: 0.2, size: 40 }];
});
// 9 Ruka
S(c0(Ls("luc1")), "street", "day", 36, F(ruka, { d: 3.6, d1: 3.2, k: 0.32, yaw: 0.2, dy: 0.1, ly: -0.4 }), (lt) => {
  put(ruka, "street", -9, 1.95, 0.6, 0.2, SZ.ruka); idle(ruka, lt); ruka.face({ eyes: "happy", mouth: "grin" }); ruka.arms[1].rotation.x = -2.5;
});
S(c0(k("luc1", "いつも")), "street", "day", 36, F(ruka, { d: 3.4, k: 0.32, yaw: -0.3, dy: 0.1, ly: -0.4 }), (lt) => {
  put(ruka, "street", -9, 1.95, 0.6, -0.3, SZ.ruka); idle(ruka, lt); talk(ruka, lt, { eyes: lt > 1.2 ? "closed" : "squint", mouth: "smirk" }); if (lt > 1.2) ruka.face({ eyes: "happy", mouth: "smirk", look: [1, 0] });
  return [{ who: ruka, text: "ぼく、王子なんだ", at: 0.1, size: 38 }];
});
S(c0(Ls("luc2")), "street", "day", 36, C("street", [11.6, 1.3, 5.4], [10.6, 1.0, 1.8], [11.5, 1.4, 5.0], [10.6, 1.1, 1.8]), (lt) => {
  put(teo, "street", 9.6, 0.3, 1.0, 0.3, SZ.teo); idle(teo, lt); teo.neck.rotation.x = 0.4; put(ruka, "street", 10.9, 0.3, 2.0, -0.4, SZ.ruka); idle(ruka, lt); ruka.face({ mouth: "grin" }); ruka.arms[1].rotation.x = -2.6;
  return [lbl("30cm", headC(ruka).add(V(0, 0.9, 0)), 0.3, 56)];
});
S(c0(k("luc2", "ポケット")), "street", "day", 36, (u) => { const x = 8 + u * 2.6; return { pos: V(x + 2.4, 4.6, 5.6), look: V(x + 0.4, 4.0, 1.4) }; }, (lt, d) => {
  put(teo, "street", 8 + (lt / d) * 2.6, 0.3, 1.4, Math.PI / 2 - 0.25, SZ.teo); walk(teo, lt, 0.7); teo.arms[1].rotation.x *= 0.3; teo.face({ eyes: "happy", mouth: "smile" });
  rukaP.root.visible = true; pocketFront.visible = true; rukaP.face({ eyes: "happy", mouth: "grin" }); rukaP.arms[0].rotation.x = -2.6;
});
// 10 mayor
S(c0(Ls("may1")), "plaza", "day", 48, C("plaza", [10, 9, 28], [0, 5, -10], [7, 7, 22], [0, 4.6, -10]), (lt) => {
  onStage(lt, { eyes: "happy", mouth: "grin" }); hatPose(0); mayor.arms[1].rotation.x = -2.5; mayor.arms[1].rotation.z = 0.4 + Math.sin(lt * 6) * 0.2; crowdPose(lt);
});
S(c0(k("may1", "グランダン")), "plaza", "day", 32, F(mayor, { d: 3.2, d1: 2.8, yaw: 0.25, dy: 0.2, ly: -0.2 }), (lt) => {
  onStage(lt, { eyes: "happy", mouth: "grin", brows: "up" }); hatPose(0); crowdPose(lt);
});
S(c0(Ls("may2")), "plaza", "day", 38, F(mayor, { d: 4.4, yaw: -0.3, dy: 0.1, ly: -0.6 }), (lt) => {
  onStage(lt); talk(mayor, lt, { eyes: "happy", mouth: "grin" }); hatPose(0); mayor.arms[0].rotation.x = -1.5 - Math.sin(lt * 5) * 0.3; crowdPose(lt);
  return [{ who: mayor, text: "公園を作ると約束します！", at: 0.1, size: 38 }];
});
S(c0(k("may2", "身長")), "plaza", "day", 40, C("plaza", [7.2, 4.0, -4.6], [0, 4.6, -10], [6.9, 4.0, -4.9], [0, 4.6, -10]), (lt) => {
  onStage(lt, { eyes: "happy", mouth: "smile" }); hatPose(0); crowdPose(lt);
  return [lbl("190cm", headC(mayor).add(V(1.8, 1.8, 0)), 0.3, 58)];
});
// 11 Teo sees from above
S(c0(Ls("see")), "plaza", "day", 42, C("plaza", [2.0, 8.4, 19.5], [0, 5.0, -8], [1.8, 8.2, 18.5], [0, 5.0, -8]), (lt) => {
  onStage(lt); hatPose(0); crowdPose(lt); put(teo, "plaza", 0, 0, 14.2, Math.PI, SZ.teo); idle(teo, lt); teo.neck.rotation.x = 0.2;
});
S(c0(k("see", "だから")), "plaza", "day", 40, (u) => ({ pos: V(1000 + 0.6, 7.6 - u * 0.2, 11.6), look: V(1000, 6.2, -10) }), (lt) => {
  onStage(lt, { mouth: "smile" }); hatPose(lt); crowdPose(lt); put(teo, "plaza", 0.4, 0, 13.6, Math.PI, SZ.teo);
});
S(c0(Ls("hat")), "plaza", "day", 40, F(mayor, { d: 3.8, yaw: 0.2, dy: 0.6, ly: 0.3 }), (lt) => {
  onStage(lt); talk(mayor, lt, { eyes: "happy", mouth: "grin" }); hatPose(lt * (Math.sin(lt * 3) > 0 ? 1 : 0.2)); crowdPose(lt);
});
// 12 key vanishes
S(c0(Ls("key")), "plaza", "day", 30, (u) => ({ pos: V(1000 - 9 + 1.4, 5.2, -8 + 5.6 - u * 0.6), look: V(1000 - 9, 4.0, -8) }), (lt) => {
  B.key.visible = lt < 1.2; B.keyGlow.visible = lt < 1.2; B.key.rotation.y = lt * 0.6; puff(V(1000 - 9, 4.3, -8), 0.7, seg(lt, 1.1, 0.5));
});
// 13 accusation
S(c0(Ls("acc")), "plaza", "day", 40, C("plaza", [5.6, 3.2, -1.8], [-1.0, 3.4, -8.4], [5.4, 3.1, -2.1], [-1.0, 3.4, -8.4]), (lt) => {
  B.key.visible = false; B.keyGlow.visible = false; put(mayor, "plaza", -2.2, REF.stageY, -9.6, 0.5, SZ.mayor); hatPose(0); mayor.arms[1].rotation.x = -1.6; mayor.arms[1].rotation.z = -0.2; mayor.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  put(ruka, "plaza", 2.4, 0, -4.0, Math.PI - 0.4, SZ.ruka); ruka.face({ eyes: "wide", mouth: "o" }); crowdPose(lt);
});
S(c0(Ls("acc2")), "plaza", "day", 34, F(mayor, { d: 5.2, yaw: 0.3, dy: 0.2, ly: -0.9 }), (lt) => {
  B.key.visible = false; B.keyGlow.visible = false; put(mayor, "plaza", -2.2, REF.stageY, -9.6, 0.5, SZ.mayor); hatPose(0); mayor.arms[1].rotation.x = -1.6; talk(mayor, lt, { eyes: "squint", mouth: "frown", brows: "angry" }, "open"); crowdPose(lt);
  return [{ who: mayor, text: "こいつだ！", at: 0.05, size: 46 }];
});
S(c0(Ls("notme")), "plaza", "day", 34, F(ruka, { d: 3.6, k: 0.32, yaw: 0.1, dy: 0.3, ly: -0.3 }), (lt) => {
  B.key.visible = false; put(ruka, "plaza", 2.4, 0, -4.0, Math.PI - 0.4, SZ.ruka); sob(ruka, lt); ruka.face({ eyes: "sad", mouth: "wobble", tears: 1 }); ruka.arms[0].rotation.x = ruka.arms[1].rotation.x = -2.4;
  return [{ who: ruka, text: "ぼくじゃない！", at: 0.02, size: 42 }];
});
S(c0(Ls("small")), "plaza", "day", 40, C("plaza", [1.2, 2.4, -1.4], [2.4, 0.5, -4.2], [1.3, 2.3, -1.7], [2.4, 0.5, -4.2]), (lt) => {
  B.key.visible = false; put(ruka, "plaza", 2.4, 0, -4.0, 0.9, SZ.ruka); sob(ruka, lt); ruka.face({ eyes: "sad", mouth: "wobble", tears: 1 });
  put(cop1, "plaza", 0.6, 0, -2.6, 1.6); put(cop2, "plaza", 4.2, 0, -5.6, -2.4); put(teo, "plaza", 4.8, 0, -3.4, -2.2, SZ.teo); crowdPose(lt);
});
// 14 cage
S(c0(Ls("cage")), "plaza", "day", 38, C("plaza", [8.5 - 4.2, 3.2, -7.5 + 5.4], [8.5, 1.5, -7.5], [8.5 - 3.6, 3.0, -7.5 + 4.6], [8.5, 1.4, -7.5]), (lt) => {
  B.key.visible = false; B.door.rotation.y = lt < 1.2 ? -1.6 : -1.6 * (1 - eio(seg(lt, 1.2, 0.4)));
  put(ruka, "plaza", 8.5, 0.3, -7.5, 0.2, SZ.ruka); ruka.face({ eyes: "sad", mouth: "frown", tears: 0.8 }); ruka.arms[0].rotation.x = -2.0;
  put(cop1, "plaza", 10.6, 0, -5.0, -2.3); cop1.face({ mouth: "flat", brows: "angry" }); cop1.arms[1].rotation.x = -1.2;
  put(cop2, "plaza", 11.4, 0, -9.0, -1.2); cop2.face({ mouth: "flat", brows: "angry" });
});
// 15 Teo runs to the town hall / ignored
S(c0(Ls("run")), "plaza", "day", 44, (u) => ({ pos: V(1000 + 1.6, 8.6, 15 - u * 8), look: V(1000, 4.0, -8 - u * 4) }), (lt, d) => {
  B.key.visible = false; put(teo, "plaza", 0.6, 0, 6 - (lt / d) * 9, Math.PI, SZ.teo); walk(teo, lt, 1.6); teo.face({ eyes: "squint", mouth: "open", brows: "angry" });
  put(mayor, "plaza", 0, 0.9, -15.2, Math.PI, SZ.mayor); hatPose(0);
});
S(c0(k("run", "町長は")), "plaza", "day", 38, C("plaza", [10.4, 5.2, -12.6], [2.0, 4.2, -14.6], [10.0, 5.1, -12.8], [2.0, 4.2, -14.6]), (lt) => {
  B.key.visible = false; put(mayor, "plaza", 0, 0.9, -15.2, Math.PI - 0.15, SZ.mayor); hatPose(0); mayor.face({ mouth: "flat" }); mayor.neck.rotation.y = 0.3;
  put(teo, "plaza", 4.2, 0, -13.8, -1.89, SZ.teo); teo.arms[0].rotation.x = -1.4; talk(teo, lt, { eyes: "open", mouth: "open", brows: "sad" });
});
S(c0(Ls("mq")), "plaza", "day", 34, F(mayor, { d: 5.0, yaw: 0.1, dy: 0.2, ly: -0.8 }), (lt) => {
  B.key.visible = false; put(mayor, "plaza", 0, 0.9, -15.2, 0.15, SZ.mayor); hatPose(0); talk(mayor, lt, { eyes: "squint", mouth: "smirk" });
  return [{ who: mayor, text: "うそつきは、かごの中だよ", at: 0.05, size: 38 }];
});
// 16 the big speech
S(c0(Ls("plaza")), "plaza", "day", 52, C("plaza", [-16, 22, 30], [0, 2, -6], [-10, 16, 24], [0, 2.4, -6]), (lt) => {
  B.key.visible = false; onStage(lt); hatPose(0); mayor.arms[1].rotation.x = -2.4; crowdPose(lt, 1); put(teo, "plaza", 0, 0, 14.2, Math.PI, SZ.teo);
  put(ruka, "plaza", 8.5, 0.3, -7.5, 0.4, SZ.ruka);
});
S(c0(k("plaza", "町長の")), "plaza", "day", 40, F(mayor, { d: 6.6, d1: 5.8, yaw: 0.0, dy: -0.2, ly: -0.8 }), (lt) => {
  B.key.visible = false; onStage(lt, { eyes: "happy", mouth: "grin" }); hatPose(0); mayor.arms[0].rotation.x = mayor.arms[1].rotation.x = -2.3; mayor.arms[0].rotation.z = -0.4; mayor.arms[1].rotation.z = 0.4; crowdPose(lt, 1);
});
S(c0(Ls("prom")), "plaza", "day", 36, F(mayor, { d: 5.2, yaw: -0.25, dy: 0.2, ly: -0.8 }), (lt) => {
  B.key.visible = false; onStage(lt); talk(mayor, lt, { eyes: "happy", mouth: "grin" }, "open"); hatPose(0); mayor.arms[1].rotation.x = -1.8 - Math.sin(lt * 6) * 0.2; crowdPose(lt);
  return [{ who: mayor, text: "カギは必ず見つけます！", at: 0.05, size: 40 }];
});
S(c0(Ls("hatmv")), "plaza", "day", 40, F(mayor, { d: 3.8, d1: 3.4, yaw: 0.3, dy: 0.7, ly: 0.3 }), (lt) => {
  B.key.visible = false; onStage(lt, { eyes: "happy", mouth: "grin" }); hatPose(lt + 0.3); crowdPose(lt);
});
// 17 three steps, arm over the crowd, hat lifted
S(c0(Ls("steps")), "plaza", "day", 44, (u) => { const z = 14 - Math.min(3, u * 3.4) * 6.7; return { pos: V(1000 + 2.4, 9.4, z + 9), look: V(1000, 4.0, z - 10) }; }, (lt, d) => {
  B.key.visible = false; onStage(lt); hatPose(0); crowdPose(lt); const st = Math.min(3, Math.floor(lt / 0.55)), f = (lt % 0.55) / 0.55;
  put(teo, "plaza", 0.6, 0, 14 - (st + eio(Math.min(1, f * 1.4))) * 6.7, Math.PI, SZ.teo); walk(teo, lt, 1.2); teo.face({ eyes: "squint", mouth: "flat", brows: "angry" });
});
S(c0(k("steps", "腕を")), "plaza", "day", 42, C("plaza", [8.4, 7.4, -3.0], [0, 6.2, -8.2], [8.0, 7.2, -3.4], [0, 6.2, -8.4]), (lt) => {
  B.key.visible = false; onStage(lt, { eyes: "open", mouth: "smile" }); hatPose(0); crowdPose(lt);
  put(teo, "plaza", 0.9, 0, -6.2, Math.PI, SZ.teo); teo.arms[0].rotation.x = -1.35 - eio(seg(lt, 0, 1.2)) * 0.45; teo.face({ eyes: "squint", mouth: "flat" });
});
S(c0(k("steps", "帽子を持ち")), "plaza", "day", 34, F(mayor, { d: 3.6, yaw: 0.6, dy: 0.9, ly: 0.6 }), (lt) => {
  B.key.visible = false; onStage(lt, { eyes: "wide", mouth: "o" }); const L = eio(seg(lt, 0.3, 0.8)); hatPose(0, L); deck.visible = L > 0.2; hairOf(mayor).visible = L < 0.2; mini.face({ eyes: "wide", mouth: "o" });
  crowdPose(lt);
});
// 18 the crowd screams, the head is empty, the real mayor
const revealed = (lt, face = { eyes: "flat" }) => { onStage(lt, { eyes: "open", mouth: "flat" }); hatPose(0, 1); mayor.extras.hat.visible = false; deck.visible = true; hairOf(mayor).visible = false; };
S(c0(Ls("cry")), "plaza", "day", 50, C("plaza", [0, 8, -4.6], [0, 3, 8], [0, 8.4, -5.2], [0, 3, 8]), (lt) => {
  B.key.visible = false; revealed(lt); crowdPose(lt, 1); B.crowd.forEach((d) => d.userData.face.material.map = faceTex({ eyes: "wide", mouth: "o" })); put(teo, "plaza", 0.9, 0, -6.2, Math.PI, SZ.teo); teo.arms[0].rotation.x = -2.2;
});
S(c0(Ls("empty")), "plaza", "day", 34, (u) => { const p = deckW(); return { pos: p.clone().add(V(0.2, 3.0 - u * 0.4, 2.0 - u * 0.3)), look: p }; }, (lt) => {
  B.key.visible = false; revealed(lt); mini.root.visible = false; miniMic.visible = false; B.key2.visible = false;
});
S(c0(Ls("inside")), "plaza", "day", 32, (u) => { const p = deckW(); return { pos: p.clone().add(V(-1.4 + u * 0.4, 1.4, 1.8)), look: p }; }, (lt) => {
  B.key.visible = false; revealed(lt); mini.root.visible = lt > 1.6; miniMic.visible = false; B.key2.visible = false; mini.face({ eyes: "wide", mouth: "o" }); deck.children.forEach((c, i) => { if (c.isGroup && c !== mini.root && c !== miniMic && c !== B.key2) c.rotation.x = -0.4 + Math.sin(lt * 4 + i) * 0.3; });
});
S(c0(Ls("tiny")), "plaza", "day", 36, (u) => { const p = deckW().add(V(-0.05, 0.18, 0.05)); return { pos: p.clone().add(V(0.2, 0.3, 1.8 - u * 0.2)), look: p }; }, (lt) => {
  B.key.visible = false; revealed(lt); mini.root.visible = true; miniMic.visible = false; B.key2.visible = false; mini.face({ eyes: "wide", mouth: "o" });
  return [lbl("6cm", deckW().add(V(0.3, 0.5, 0.2)), 0.3, 60)];
});
S(c0(Ls("robot")), "plaza", "day", 36, F(mayor, { d: 3.4, d1: 3.0, yaw: 0, dy: 0.4, ly: 0.2 }), (lt) => {
  B.key.visible = false; revealed(lt); mayor.face({ eyes: "squint", mouth: "flat" }); mini.root.visible = true; miniMic.visible = false; B.key2.visible = false; mayor.hips.rotation.y = Math.sin(lt * 20) * 0.04 * (lt > 0.6 ? 1 : 0);
  crowdPose(lt);
});
S(c0(Ls("keyf")), "plaza", "day", 36, (u) => { const p = deckW(); return { pos: p.clone().add(V(-1.1, 1.0 - u * 0.15, 1.5)), look: p.clone().add(V(-0.2, 0.1, -0.05)) }; }, (lt) => {
  B.key.visible = false; revealed(lt); mini.root.visible = true; miniMic.visible = false; B.key2.visible = true; mini.face({ eyes: "wide", mouth: "o", look: [-1, 0] });
});
S(c0(Ls("mini")), "plaza", "day", 36, (u) => { const p = deckW(); return { pos: p.clone().add(V(0.45, 0.4, 1.8 - u * 0.2)), look: p.clone().add(V(0.02, 0.2, 0.1)) }; }, (lt) => {
  B.key.visible = false; revealed(lt); mini.root.visible = true; miniMic.visible = true; B.key2.visible = true; mini.face({ eyes: "closed", mouth: "o" }); mini.arms[0].rotation.x = -2.0; mini.neck.rotation.x = 0.2 * Math.abs(Math.sin(lt * 8));
  return [{ pos: deckW().add(V(0, 0.55, 0.1)), text: "ゴホン…", at: 0.3, size: 40 }];
});
S(c0(Ls("lie2")), "plaza", "day", 36, (u) => { const p = deckW(); return { pos: p.clone().add(V(-0.45, 0.4, 1.8 - u * 0.15)), look: p.clone().add(V(0, 0.2, 0.1)) }; }, (lt) => {
  B.key.visible = false; revealed(lt); mini.root.visible = true; miniMic.visible = true; B.key2.visible = true; talk(mini, lt, { eyes: "squint", mouth: "smile" }); mini.arms[0].rotation.x = -1.6;
  return [{ pos: deckW().add(V(0, 0.55, 0.1)), text: "こんなカギ、知りません", at: 0.05, size: 38 }];
});
S(c0(Ls("pouf")), "plaza", "day", 36, (u) => { const p = deckW(); return { pos: p.clone().add(V(0.3, 0.4, 1.7)), look: p.clone().add(V(0, 0.15, 0.1)) }; }, (lt) => {
  B.key.visible = false; revealed(lt); const s = shrink(lt, 0.15, 0.085, 0.05, 0.35); mini.root.visible = true; mini.root.scale.setScalar(s); miniMic.visible = true; B.key2.visible = true; mini.face({ eyes: "wide", mouth: "o" });
  puff(deckW().add(V(-0.05, 0.1, 0.05)), 0.16, seg(lt, 0.1, 0.5));
  return [lbl("−3cm", deckW().add(V(0.35, 0.45, 0.2)), 0.4, 60)];
});
// 19 Ruka out, mayor in
S(c0(Ls("free")), "plaza", "day", 38, C("plaza", [8.5 - 3.6, 2.6, -7.5 + 4.6], [8.5, 1.0, -7.5], [8.5 - 3.2, 2.4, -7.5 + 4.0], [8.5, 0.9, -7.5]), (lt) => {
  B.key.visible = false; B.door.rotation.y = -1.6; const x = 8.5 - 0.6 - eio(seg(lt, 0.2, 1.0)) * 1.6;
  put(ruka, "plaza", x, 0.3 - Math.abs(Math.sin(lt * 8)) * 0.0, -7.5 + 1.6 * eio(seg(lt, 0.2, 1.0)), -0.6, SZ.ruka); ruka.root.position.y = 0.3 * (1 - eio(seg(lt, 0.2, 1.0))) + Math.abs(Math.sin(lt * 9)) * 0.15; walk(ruka, lt, 1.4); ruka.face({ eyes: "happy", mouth: "grin" });
});
S(c0(k("free", "町長が")), "plaza", "day", 36, C("plaza", [8.5 - 2.6, 1.8, -7.5 + 3.4], [8.5, 0.6, -7.5], [8.5 - 2.4, 1.7, -7.5 + 3.0], [8.5, 0.55, -7.5]), (lt) => {
  B.key.visible = false; B.door.rotation.y = -1.6 * (1 - eio(seg(lt, 0.8, 0.4))); put(miniC, "plaza", 8.5, 0.3, -7.5 + 0.8 - eio(seg(lt, 0, 0.8)) * 0.8, Math.PI, 0.055); walk(miniC, lt, 1.2); miniC.extras.hat.visible = false; miniC.face({ eyes: "sad", mouth: "frown" });
  put(ruka, "plaza", 6.6, 0, -5.9, 0.6, SZ.ruka); ruka.face({ eyes: "happy", mouth: "grin" });
});
S(c0(Ls("hand")), "plaza", "day", 30, (u) => ({ pos: V(1008.5 - 0.3, 0.9, -7.5 + 2.2 - u * 0.3), look: V(1008.5, 0.48, -7.5) }), (lt) => {
  B.key.visible = false; put(miniC, "plaza", 8.5, 0.3, -7.5, 0.1, 0.055); miniC.extras.hat.visible = false; miniC.arms[1].rotation.x = -eio(seg(lt, 0.3, 0.8)) * 2.8; miniC.face({ eyes: "sad", mouth: "smile" });
});
S(c0(Ls("last")), "plaza", "day", 30, (u) => ({ pos: V(1008.5 + 0.1, 1.9, -7.5 + 1.2), look: V(1008.5, 0.5, -7.5) }), (lt) => {
  B.key.visible = false; put(miniC, "plaza", 8.5, 0.3, -7.5, 0.0, 0.055); miniC.extras.hat.visible = false; miniC.arms[1].rotation.x = -2.8; talk(miniC, lt, { eyes: "sad", mouth: "smile" });
  return [{ pos: V(1008.5, 1.05, -7.5), text: "もう、うそはつきません", at: 0.05, size: 38 }];
});
// 20 end — pouf, he shrinks again; slow pull-back over the square
S(c0(Ls("end")), "plaza", "day", 34, (u) => ({ pos: V(1008.5 - 0.1 - u * 2.1, 1.9 + u * 7.5, -7.5 + 1.2 + u * 7.2), look: V(1008.5 - u * 1.8, 0.5 + u * 0.8, -7.5 + u * 0.6) }), (lt) => {
  B.key.visible = false; const s = shrink(lt, 0.3, 0.055, 0.035, 0.4); put(miniC, "plaza", 8.5, 0.3, -7.5, 0.0, s); miniC.extras.hat.visible = false; miniC.arms[1].rotation.x = -2.8; miniC.face({ eyes: "wide", mouth: "o" });
  puff(V(1008.5, 0.5, -7.5), 0.14, seg(lt, 0.25, 0.5));
  put(ruka, "plaza", 6.6, 0, -5.9, 0.6, SZ.ruka); ruka.face({ eyes: "happy", mouth: "grin" }); put(teo, "plaza", 11.8, 0, -5.4, -2.4, SZ.teo); teo.face({ eyes: "happy", mouth: "smile" }); idle(teo, lt);
  crowdPose(lt);
});

// ---------------- start ----------------
start(CH, { board: ["12月25日（金）", "しゅくだい", "かならず出すこと"], classPlate: "6年1組", duty: "テオ" },
  { build,
    before: () => { for (const c of CH) { for (const k2 of ["hat", "stache", "what", "cap"]) if (c.extras[k2]) c.extras[k2].visible = true; }
      deck.visible = false; hairOf(mayor).visible = true; mini.root.visible = true; mini.root.scale.setScalar(0.085); miniMic.visible = true; B.key2.visible = true;
      rukaP.reset(); rukaP.root.scale.setScalar(0.15); rukaP.root.position.set(0.42, -0.25, 0.42); rukaP.root.visible = false; pocketFront.visible = false;
      mini.reset(); mini.root.position.set(-0.05, 0.27, 0.05); mini.root.scale.setScalar(0.085); mini.extras.stache.visible = true;
      B.kennel.visible = false; B.magic.visible = false; B.magic.scale.setScalar(1); B.bus.visible = false; B.sweater.visible = false; B.bowl.visible = false; B.puff.visible = false;
      B.key.visible = true; B.keyGlow.visible = true; B.door.rotation.y = 0; REF.car.visible = false;
      B.crowd.forEach((d, i) => { d.userData.face.material.map = faceTex({ eyes: ["open", "happy", "open", "wide"][i % 4], mouth: ["smile", "grin", "o", "smile"][i % 4] }); });
      teo.hips.rotation.set(0, 0, 0); mayor.hips.rotation.set(0, 0, 0); },
  });
