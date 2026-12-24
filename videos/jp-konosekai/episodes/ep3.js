// EPISODE 3 「雨のお姉ちゃん」 — in this world, every time you protect someone, rain falls only on you.
// Mei is always soaked. Yuki is ashamed of her — until she finds Mei's notebook: every drop was for Yuki.
import { THREE, V, clamp, lerp, seg, eio, eout, makeChar, sign, glowSprite, rbm, sm, mesh, JF, rr, model, cvTex,
  SETS, REF, X, Ls, Le, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start } from "./lib.js";

// ---------------- characters ----------------
const tee = (txt, col = "#fff") => (g, w, h) => { g.fillStyle = col; g.font = `bold 64px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const sailor = (tie) => (g, w, h) => { g.fillStyle = "#1f2d5a"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, 120); g.lineTo(w, 0); g.lineTo(w, 30); g.lineTo(w / 2, 150); g.lineTo(0, 30); g.fill(); g.fillStyle = tie; g.beginPath(); g.moveTo(w / 2 - 30, 120); g.lineTo(w / 2 + 30, 120); g.lineTo(w / 2, 170); g.fill(); };
const yuki = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#1e1a18", bow: "#ffd23f", lashes: true, shirtColor: "#ffffff", sleeves: "short", pants: "#3b4f86", shoes: "#e53935", seed: 71, shirt: sailor("#ffd23f") });
const yukiPJ = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#1e1a18", bow: "#ffd23f", lashes: true, shirtColor: "#fff3b0", sleeves: "long", pants: "#fff3b0", shoes: "#fff3b0", seed: 71,
  shirt: (g, w, h) => { g.fillStyle = "#ffd23f"; for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(30 + (i * 67) % (w - 40), 30 + ((i * 41) % (h - 40)), 10, 0, 7); g.fill(); } } });
const mei = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#4a2c1c", lashes: true, shirtColor: "#ffffff", sleeves: "long", pants: "#1f2d5a", shoes: "#3a2a20", seed: 72, shirt: sailor("#e53950") });
const bully = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#2a1d16", shirtColor: "#2c2c35", sleeves: "short", pants: "#3a3f4a", shoes: "#fff", seed: 73, shirt: tee("BOSS", "#ff5a5a") });
const teacher = makeChar({ skin: "#e8bb94", hair: "short", hairColor: "#2b2523", glasses: true, shirtColor: "#4a5568", pants: "#3a3f4a", shoes: "#1c1c1c", seed: 74,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#2e7d6b"; g.fillRect(w / 2 - 8, 10, 16, 110); } });
const fire = makeChar({ skin: "#e8bb94", hair: "short", hairColor: "#1f1a17", shirtColor: "#2b3550", sleeves: "long", pants: "#2b3550", shoes: "#111", seed: 75,
  shirt: (g, w, h) => { g.fillStyle = "#2b3550"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8e46a"; g.fillRect(0, 150, w, 22); g.fillRect(0, 200, w, 22); g.fillStyle = "#fff"; g.font = `bold 44px ${JF}`; g.textAlign = "center"; g.fillText("消防", w / 2, 100); } });
const pol = makeChar({ skin: "#efc9a6", hair: "slick", hairColor: "#555", shirtColor: "#2a2a30", pants: "#2a2a30", shoes: "#111", seed: 76,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#c62828"; g.fillRect(w / 2 - 8, 10, 16, 110); g.fillStyle = "#d4af37"; g.beginPath(); g.arc(w / 2 - 70, 50, 12, 0, 7); g.fill(); } });
const kidA = makeChar({ skin: "#eabf98", hair: "short", hairColor: "#3a2416", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 77, shirt: tee("7") });
const kidB = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#2a1d16", bow: "#7ec8e3", lashes: true, shirtColor: "#ff9ec4", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 78, shirt: tee("♡") });
const CH = [yuki, yukiPJ, mei, bully, teacher, fire, pol, kidA, kidB];
// helmet for the firefighter
{ const h = new THREE.Group(); const m = sm("#c62828", { roughness: 0.3 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.set(1.08, 0.8, 1.12); dome.position.y = 1.0; h.add(dome); const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.08, 28), m); brim.position.y = 1.0; h.add(brim); const badge = rbm(0.4, 0.4, 0.06, sm("#ffd23f", { metalness: 0.5 }), 0.05); badge.position.set(0, 1.35, 1.02); h.add(badge); fire.head.add(h); }

// ---------------- personal rain cloud (the rule) ----------------
const CLOUDS = [];
function cloud(size = 1) {
  const g = new THREE.Group(); const cm = sm("#7b8794", { roughness: 0.9 });
  const parts = [[0, 0, 0, 1.0], [0.9, -0.1, 0.2, 0.75], [-0.9, -0.1, -0.1, 0.8], [0.4, 0.4, -0.3, 0.7], [-0.4, 0.35, 0.35, 0.65], [0, -0.2, 0.7, 0.6], [0.1, -0.2, -0.7, 0.6]];
  for (const [x, y, z, r] of parts) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r * size, 2), cm); s.position.set(x * size, y * size, z * size); s.castShadow = true; g.add(s); }
  const N = 70, pos = new Float32Array(N * 6), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12345.678 % 1, Math.sin(i * 39.425) * 24634.6345 % 1].map((v) => Math.abs(v)));
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#bcd6f2", transparent: true, opacity: 0.85 })); lines.frustumCulled = false; g.add(lines);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.5 * size, 32), sm("#5f86b8", { transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.2 })); puddle.rotation.x = -Math.PI / 2; puddle.renderOrder = 2;
  const c = { g, puddle, lines, size, k: 1, h: 6, set(on) { g.visible = on; puddle.visible = on; } };
  c.update = (t, k = 1, h = 6, drops = 1) => {
    c.k = k; g.scale.setScalar(Math.max(0.001, k)); lines.visible = drops > 0; const n = Math.round(N * clamp(drops, 0, 1));
    for (let i = 0; i < N; i++) { const [a, b, s] = seeds[i]; const r = Math.sqrt(a) * 1.1 * size, th = b * Math.PI * 2, x = Math.cos(th) * r, z = Math.sin(th) * r; const f = (t * (1.4 + s * 0.6) + s) % 1; const y0 = -0.3 - f * h / Math.max(0.3, k), L = 0.45;
      const o = i * 6; if (i >= n) { pos.fill(0, o, o + 6); continue; } pos[o] = x; pos[o + 1] = y0; pos[o + 2] = z; pos[o + 3] = x; pos[o + 4] = y0 - L; pos[o + 5] = z; }
    geo.attributes.position.needsUpdate = true;
  };
  c.follow = (set, ch, t, k = 1, drops = 1) => { const hc = headC(ch); const sx = X[set]; const top = 2.6 * ch.scale; g.position.set(hc.x - sx, hc.y + top, hc.z); c.update(t, k, hc.y + top - 0.3, drops); puddle.position.set(hc.x - sx, ch.root.position.y + 0.04, hc.z); puddle.scale.setScalar(Math.max(0.001, k)); SETS[set].add(g); SETS[set].add(puddle); c.set(true); };
  CLOUDS.push(c); c.set(false); return c;
}
const cMei = cloud(0.85), cFire = cloud(1.2), cYuki = cloud(0.8), cX = cloud(1.0);
const tally = []; // floating numbers for "each drop = one time she protected yuki"

// ---------------- props ----------------
const rawTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const P = {};
function umbrella(color, open = true) {
  const g = new THREE.Group(); const m = sm(color, { roughness: 0.4, side: THREE.DoubleSide });
  const can = new THREE.Mesh(open ? new THREE.ConeGeometry(2.1, 0.9, 8, 1, true) : new THREE.ConeGeometry(0.28, 2.0, 8), m); can.position.y = open ? 3.2 : 1.6; g.add(can);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8), sm("#ddd", { metalness: 0.7, roughness: 0.3 })); st.position.y = 1.8; g.add(st);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16, Math.PI), sm("#6b4a2f")); hd.position.set(0.22, 0.05, 0); hd.rotation.z = Math.PI; g.add(hd);
  return g;
}
function hooksBuild() {
  const H = SETS.house, Cl = SETS.class, B = SETS.bed, St = SETS.street;
  P.umbOpen = umbrella("#ffd23f", true); St.add(P.umbOpen);
  P.umbShut = umbrella("#e53950", false); St.add(P.umbShut);
  // tissues + mask for the cold
  P.tissue = rbm(1.0, 0.5, 0.7, sm("#7ec8e3"), 0.08); H.add(P.tissue);
  // birthday cake
  P.cake = new THREE.Group(); P.cake.position.set(0, REF.tableTop, 0.2); H.add(P.cake);
  { const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.8, 28), sm("#fff7f0")); c1.position.y = 0.4; P.cake.add(c1);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), sm("#e53935")); s.position.set(Math.cos(a) * 0.6, 0.9, Math.sin(a) * 0.6); P.cake.add(s); }
    for (let i = 0; i < 3; i++) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), sm(["#7ec8e3", "#ffd23f", "#ff8fb0"][i])); cd.position.set(-0.3 + i * 0.3, 1.05, 0); P.cake.add(cd); } }
  // class event signs (文化祭 / 卒業式) on a stand by the board
  const signT = (txt, bg) => cvTex(400, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#fff"; g.font = `800 80px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4); });
  P.signFes = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.8), sm("#fff", { map: signT("文化祭", "#e53950") })); P.signFes.position.set(0, 9.9, -11.8); Cl.add(P.signFes);
  P.signGrad = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.8), sm("#fff", { map: signT("卒業式", "#2e5a8a") })); P.signGrad.position.set(0, 9.9, -11.8); Cl.add(P.signGrad);
  // mei's notebook on her desk (bed set)
  const noteT = cvTex(600, 420, (g, w, h) => { g.fillStyle = "#fffdf4"; g.fillRect(0, 0, w, h); g.strokeStyle = "#cfe0f5"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(20, 60 + i * 42); g.lineTo(w - 20, 60 + i * 42); g.stroke(); } g.fillStyle = "#e53950"; g.fillRect(w / 2 - 3, 0, 6, h);
    g.fillStyle = "#333"; g.font = `800 30px ${JF}`; g.fillText("ユキを守る", 30, 46); g.font = `bold 26px ${JF}`;
    const L = ["☔ いじめっ子と話す", "☔ 給食費を払う", "☔ 代わりに怒られる", "☔ 傘を貸す", "☔ 夜道を送る", "☔ プリントを届ける", "☔ ケーキを予約"]; L.forEach((s, i) => g.fillText(s, 30, 92 + i * 42));
    g.font = `bold 24px ${JF}`; g.fillStyle = "#3a6fd6"; for (let i = 0; i < 6; i++) g.fillText("☔".repeat(6), 330, 92 + i * 42); g.fillStyle = "#888"; g.fillText("…まだまだ", 360, 92 + 7 * 42); });
  P.note = new THREE.Group(); const nb = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), sm("#fff", { map: noteT, roughness: 0.9 })); nb.rotation.x = -Math.PI / 2; P.note.add(nb); const cv = rbm(2.5, 0.06, 1.8, sm("#e53950"), 0.02); cv.position.y = -0.04; P.note.add(cv);
  P.note.position.set(7.4, REF.bdeskTop + 0.06, 2.0); P.note.rotation.y = -Math.PI / 2; B.add(P.note);
  P.noteHome = P.note.position.clone();
  // receipt for lunch money / bully flashback props
  P.coin = new THREE.Group(); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), sm("#d4af37", { metalness: 0.8, roughness: 0.3 })); c.position.set(i * 0.15, i * 0.07, 0); P.coin.add(c); } Cl.add(P.coin);
  // sun for the politician
  P.sun = glowSprite("#fff1a8", 5); P.sun.material.opacity = 0.9; St.add(P.sun);
  P.podium = rbm(2.4, 2.4, 1.4, sm("#2e5a8a"), 0.08); St.add(P.podium);
  P.banner = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), sm("#fff", { map: cvTex(220, 100, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#c62828"; g.font = `800 52px ${JF}`; g.textAlign = "center"; g.fillText("清き一票", w / 2, 68); }) })); St.add(P.banner);
  // floating tally numbers
  const dm = sm("#5aa8ff", { roughness: 0.1, metalness: 0.1, emissive: "#1d5fae", emissiveIntensity: 0.5 });
  for (let i = 0; i < 14; i++) { const sp = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), dm); sp.add(b); const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 16), dm); c.position.y = 0.24; sp.add(c); sp.material = { opacity: 1 }; sp.scale.setScalar(0.55); sp.visible = false; St.add(sp); tally.push(sp); }
}

// ---------------- shots ----------------
const k = At, c0 = (t) => t - 0.08;
const streetPair = (lt) => { put(mei, "street", 9, 0.3, 2.4, 0.2, 0.92); put(yuki, "street", 11.4, 0.3, 2.6, -0.2, 0.78); idle(mei, lt); idle(yuki, lt); };

// 1 hook — a girl protects a little one; a cloud forms over her only
S(0, "street", "day", 42, C("street", [10.6, 5.0, 15.5], [10.4, 3.8, 2.4], [10.4, 5.4, 14.0], [10.4, 4.0, 2.4]), (lt, d, t) => {
  streetPair(lt); mei.arms[0].rotation.set(-1.4, 0, 0.6); mei.face({ eyes: "open", mouth: "flat", brows: "angry" }); yuki.face({ eyes: "wide", mouth: "o" });
  put(bully, "street", 13.8, 0.3, 3.4, -1.9, 0.86); idle(bully, lt); bully.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  const k1 = eio(seg(lt, 0.6, 1.0)); cMei.follow("street", mei, t, k1, k1);
});
S(c0(k("hook", "自分")), "street", "day", 40, F(mei, { d: 3.6, d1: 3.2, yaw: 0.25, dy: 0.9, ly: 1.2 }), (lt, d, t) => {
  streetPair(lt); mei.face({ eyes: "closed", mouth: "smile" }); mei.arms[0].rotation.set(-0.2, 0, 0.2); yuki.face({ eyes: "open", mouth: "o" });
  cMei.follow("street", mei, t, 1, 1);
});
// 2 ex1 — the firefighter is soaked all year
S(c0(Ls("ex1")), "street", "day", 42, C("street", [11.0, 4.6, 11.0], [10.6, 3.6, 2.6], [10.8, 4.4, 9.8], [10.6, 3.6, 2.6]), (lt, d, t) => {
  put(fire, "street", 10.6, 0.3, 2.6, -0.1); idle(fire, lt); fire.arms[1].rotation.set(-2.6, 0, 0.3); fire.face({ eyes: "happy", mouth: "grin" });
  cFire.follow("street", fire, t, 1.0, 1); cFire.update(t * 1.6, 1.0, 7.5, 1);
  return [{ who: fire, text: "今日も、びしょぬれ！", at: 0.4, size: 40 }];
});
// 3 ex2 — the politician is always bone dry
S(c0(Ls("ex2")), "street", "day", 42, C("street", [-14.6, 4.4, 11.0], [-14.6, 4.2, 2.2], [-14.6, 4.2, 9.8], [-14.6, 4.2, 2.2]), (lt) => {
  P.podium.visible = P.banner.visible = P.sun.visible = true; P.podium.position.set(-14.6, 1.5, 3.4); P.banner.position.set(-14.6, 2.0, 4.12); P.sun.position.set(-12.6, 10.4, 0.6);
  put(pol, "street", -14.6, 0.3, 2.2, 0); idle(pol, lt); pol.arms[1].rotation.set(-2.7, 0, 0.3); talk(pol, lt, { eyes: "squint", mouth: "smile" }, "open");
  return [{ who: pol, text: "国民のために！", at: 0.2, size: 40 }];
});
// 4 intro — yuki's big sister mei, always wet (at home)
S(c0(Ls("intro")), "house", "day", 44, C("house", [-6.6, 6.4, -2.4], [-3.0, 3.8, 6.4], [-6.4, 6.2, -1.6], [-3.0, 3.8, 6.4]), (lt, d, t) => {
  put(mei, "house", -4.4, 0, 6.6, Math.PI - 0.3, 0.92); idle(mei, lt); mei.face({ eyes: "happy", mouth: "smile" }); put(yuki, "house", -1.8, 0, 6.2, Math.PI + 0.4, 0.78); idle(yuki, lt); yuki.face({ eyes: "open", mouth: "flat" });
  cMei.follow("house", mei, t, 1, 1);
});
// 5 cold — always sick
S(c0(Ls("cold")), "house", "day", 40, F(mei, { d: 3.2, d1: 2.8, yaw: 0.2, dy: 0.5, ly: 0.6 }), (lt, d, t) => {
  put(mei, "house", -4.4, 0, 6.6, Math.PI - 0.3, 0.92); mei.face({ eyes: lt > 0.6 ? "closed" : "open", mouth: lt > 0.6 ? "open" : "o", blush: true }); mei.arms[0].rotation.set(lt > 0.6 ? -2.2 : -0.6, 0, 0.5); mei.neck.rotation.x = lt > 0.6 ? 0.3 : -0.1;
  cMei.follow("house", mei, t, 1, 1);
  return [{ who: mei, text: "ハックション！", at: 0.6, size: 44 }];
});
// 6 umb0 — but she never opened an umbrella
S(c0(Ls("umb0")), "street", "day", 42, C("street", [8.4, 4.0, 9.6], [8.8, 3.2, 2.4], [8.6, 3.8, 8.6], [8.8, 3.2, 2.4]), (lt, d, t) => {
  put(mei, "street", 8.8, 0.3, 2.4, 0.1, 0.92); idle(mei, lt); mei.face({ eyes: "happy", mouth: "smile" }); mei.arms[1].rotation.set(-0.3, 0, 0);
  const hp = new THREE.Vector3(0, -2.0, 0.2); mei.arms[1].localToWorld(hp); P.umbShut.visible = true; P.umbShut.position.set(hp.x, hp.y - 0.1, hp.z); P.umbShut.rotation.set(0, 0, 0.1);
  cMei.follow("street", mei, t, 1, 1);
});
// 7 t1 — didn't come to the school festival
S(c0(Ls("t1")), "class", "day", 46, C("class", [4.0, 5.4, 4.4], [2.8, 4.2, -4.6], [4.0, 5.2, 3.6], [2.8, 4.4, -4.6]), (lt) => {
  P.signFes.visible = true; put(yuki, "class", 3.0, 0, -4.2, 0.2, 0.78); idle(yuki, lt); yuki.face({ eyes: "sad", mouth: "flat", look: [0.6, 0] }); yuki.arms[1].rotation.set(-0.2, 0, 0.3);
  put(kidA, "class", 0.6, 0, -4.8, 0.4, 0.8); idle(kidA, lt); kidA.face({ eyes: "happy", mouth: "grin" }); put(kidB, "class", 5.4, 0, -4.6, -0.3, 0.78); idle(kidB, lt); kidB.face({ eyes: "happy", mouth: "grin" });
  return [{ who: yuki, text: "お姉ちゃんは？", at: 0.3, size: 38 }];
});
// 8 t2 — nor to the graduation
S(c0(Ls("t2")), "class", "day", 42, C("class", [4.0, 4.4, 2.0], [3.0, 3.2, -4.2], [3.9, 4.2, 1.4], [3.0, 3.2, -4.2]), (lt) => {
  P.signGrad.visible = true; put(yuki, "class", 3.0, 0, -4.2, 0.1, 0.78); idle(yuki, lt); yuki.face({ eyes: "sad", mouth: "wobble", brows: "sad" }); yuki.arms[0].rotation.set(0, 0, 0.08); yuki.arms[1].rotation.set(0, 0, -0.08); yuki.neck.rotation.x = 0.25;
  return [{ who: yuki, text: "……", at: 0.4, size: 44 }];
});
// 9 t3 — late for her birthday, soaked
S(c0(Ls("t3")), "house", "night", 44, C("house", [6.0, 6.6, -8.0], [-2.4, 3.2, 3.6], [5.4, 6.4, -7.2], [-2.4, 3.2, 3.6]), (lt, d, t) => {
  P.cake.visible = true; sitOn(yuki, REF.chairB, Math.PI, 0.78); yuki.arms[0].rotation.x = yuki.arms[1].rotation.x = -0.95; yuki.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  put(mei, "house", -9.6 + eout(seg(lt, 0.3, 1.2)) * 3.2, 0, 5.2, Math.PI / 2 - 0.3, 0.92); walk(mei, lt, lt < 1.5 ? 0.8 : 0); mei.face({ eyes: "happy", mouth: "smile", blush: true }); mei.arms[1].rotation.set(-2.4, 0, 0.3);
  cMei.follow("house", mei, t, 1, 1);
  return [{ who: mei, text: "ごめん、おそくなった！", at: 0.6, size: 38 }];
});
// 10 shame — 「はずかしいよ！」 on the street, friends watching
S(c0(Ls("shame")), "street", "day", 44, C("street", [12.6, 4.2, 10.6], [10.2, 3.2, 2.6], [12.2, 4.0, 9.6], [10.2, 3.2, 2.6]), (lt, d, t) => {
  streetPair(lt); mei.root.rotation.y = 0.8; yuki.root.rotation.y = -1.6; yuki.face({ eyes: "squint", mouth: "open", brows: "angry", blush: true }); yuki.arms[0].rotation.set(0.2, 0, -0.35); yuki.arms[1].rotation.set(0.2, 0, 0.35);
  put(kidA, "street", 15.4, 0.3, 1.2, -0.8, 0.8); put(kidB, "street", 16.8, 0.3, 1.6, -1.0, 0.78); idle(kidA, lt); idle(kidB, lt); kidA.face({ eyes: "squint", mouth: "grin" }); kidB.face({ eyes: "happy", mouth: "grin" }); kidB.arms[1].rotation.set(-1.6, 0, 0.5);
  mei.face({ eyes: "open", mouth: "o" }); cMei.follow("street", mei, t, 1, 1);
  return [{ who: yuki, text: "お姉ちゃん、はずかしいよ！", at: 0.1, size: 40 }];
});
S(c0(k("shame", "いつも")), "street", "day", 40, F(yuki, { d: 3.2, d1: 2.8, yaw: -0.3, dy: 0.2 }), (lt, d, t) => {
  streetPair(lt); mei.root.rotation.y = 0.8; yuki.root.rotation.y = -1.6; talk(yuki, lt, { eyes: "squint", mouth: "frown", brows: "angry", tears: 0.4 }, "open"); yuki.arms[0].rotation.set(-0.4, 0, -0.4); yuki.arms[1].rotation.set(-0.4, 0, 0.4);
  cMei.follow("street", mei, t, 1, 1);
  return [{ who: yuki, text: "いつもびしょぬれで！", at: 0.05, size: 42 }];
});
// 11 smile — mei laughs it off
S(c0(Ls("smile")), "street", "day", 40, F(mei, { d: 3.4, d1: 3.0, yaw: 0.3, dy: 0.6, ly: 0.8 }), (lt, d, t) => {
  streetPair(lt); mei.root.rotation.y = 0.8; yuki.root.rotation.y = -1.6; mei.face({ eyes: "happy", mouth: "grin" }); mei.arms[1].rotation.set(-2.6, 0, 0.4);
  cMei.follow("street", mei, t, 1, 1);
});
// 12 ok — 「大丈夫、ただの雨だよ」
S(c0(Ls("ok")), "street", "day", 40, F(mei, { d: 3.0, d1: 2.6, yaw: 0.15, dy: 0.4, ly: 0.4 }), (lt, d, t) => {
  streetPair(lt); mei.root.rotation.y = 0.8; yuki.root.rotation.y = -1.6; talk(mei, lt, { eyes: "happy", mouth: "smile" }, "open");
  cMei.follow("street", mei, t, 1, 1);
  return [{ who: mei, text: "大丈夫、ただの雨だよ", at: 0.05, size: 40 }];
});
// 13 note — that night, in mei's room, the notebook
S(c0(Ls("note")), "bed", "night", 44, C("bed", [1.2, 7.2, 7.6], [6.4, 3.4, 1.6], [1.8, 6.8, 6.8], [6.4, 3.4, 1.6]), (lt) => {
  put(yukiPJ, "bed", 4.2, 0, 2.2, Math.PI / 2, 0.78); idle(yukiPJ, lt); yukiPJ.arms[0].rotation.set(-1.0, 0, 0); yukiPJ.arms[1].rotation.set(-1.0, 0, 0); yukiPJ.face({ eyes: "open", mouth: "o", look: [0, 0.5] });
});
S(c0(k("note", "ノート")), "bed", "night", 36, (u) => { const p = P.noteHome; return { pos: V(500 + p.x - 2.4 + u * 0.3, p.y + 3.2 - u * 0.3, p.z + 0.4), look: V(500 + p.x, p.y, p.z) }; }, () => { });
// 14 list — the three lines, each illustrated
S(c0(Ls("list")), "bed", "night", 30, (u) => { const p = P.noteHome; return { pos: V(500 + p.x - 1.7, p.y + 2.2, p.z + 0.2 - u * 0.4), look: V(500 + p.x, p.y, p.z + 0.1 - u * 0.4) }; }, () => { });
S(c0(k("list", "いじめっ子")), "street", "day", 42, C("street", [12.4, 6.0, 9.0], [14, 3.6, 2.6], [12.6, 5.8, 8.4], [14, 3.6, 2.6]), (lt, d, t) => {
  put(mei, "street", 12.8, 0.3, 2.6, 1.0, 0.92); put(bully, "street", 15.2, 0.3, 2.8, -1.2, 0.86); idle(mei, lt); idle(bully, lt); talk(mei, lt, { eyes: "open", mouth: "flat", brows: "angry" }, "open"); bully.face({ eyes: "wide", mouth: "o" });
  cMei.follow("street", mei, t, 1, 1);
  return [{ who: mei, text: "ユキにもうかまわないで", at: 0.2, size: 36 }];
});
const classPair = (lt) => { put(teacher, "class", -1.5, 0, -3.4, Math.PI / 2); put(mei, "class", 1.5, 0, -3.4, -Math.PI / 2, 0.92); idle(teacher, lt); idle(mei, lt); };
S(c0(k("list", "ユキの", 2)), "class", "day", 42, C("class", [5.6, 8.6, 8.8], [0.3, 3.0, -3.4], [5.2, 8.2, 8.0], [0.3, 3.0, -3.4]), (lt, d, t) => {
  classPair(lt); teacher.face({ eyes: "open", mouth: "smile" }); mei.arms[1].rotation.set(-1.4, 0, 0); mei.face({ eyes: "happy", mouth: "smile" });
  const hp = new THREE.Vector3(0, -2.1, 0); mei.arms[1].localToWorld(hp); P.coin.visible = true; P.coin.position.set(hp.x - X.class, hp.y + 0.15, hp.z);
  cMei.follow("class", mei, t, 1, 1);
  return [{ who: mei, text: "ユキの分です", at: 0.2, size: 38 }];
});
S(c0(k("list", "ユキの", 3)), "class", "day", 42, C("class", [-5.6, 8.6, 8.8], [-0.3, 3.0, -3.4], [-5.2, 8.2, 8.0], [-0.3, 3.0, -3.4]), (lt, d, t) => {
  classPair(lt); talk(teacher, lt, { eyes: "squint", mouth: "frown", brows: "angry" }, "open"); teacher.arms[1].rotation.set(-1.6, 0, 0.2);
  mei.face({ eyes: "closed", mouth: "flat", brows: "sad" }); mei.neck.rotation.x = 0.3;
  cMei.follow("class", mei, t, 1.1, 1);
  return [{ who: teacher, text: "メイ！何をしたんだ！", at: 0.1, size: 36 }];
});
// 15 all — all of it was about yuki
S(c0(Ls("all")), "bed", "night", 40, F(yukiPJ, { d: 3.0, d1: 2.6, yaw: 0.3, dy: 0.2, ly: -0.4 }), (lt) => {
  put(yukiPJ, "bed", 4.2, 0, 2.2, Math.PI / 2 - 0.6, 0.78); yukiPJ.arms[0].rotation.set(-1.3, 0, 0.2); yukiPJ.arms[1].rotation.set(-1.3, 0, -0.2);
  P.note.position.set(4.2 + Math.sin(Math.PI / 2 - 0.6) * 1.3, 2.6, 2.2 + Math.cos(Math.PI / 2 - 0.6) * 1.3); P.note.rotation.set(0.9, Math.PI / 2 - 0.6, 0);
  yukiPJ.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: eio(seg(lt, 0.2, 1)) });
});
// 16 drops — each drop was one time she protected yuki
S(c0(Ls("drops")), "street", "day", 38, C("street", [9.0, 6.4, 9.6], [8.8, 5.0, 2.4], [9.0, 6.0, 8.6], [8.8, 4.8, 2.4]), (lt, d, t) => {
  put(mei, "street", 8.8, 0.3, 2.4, 0.1, 0.92); idle(mei, lt); mei.face({ eyes: "closed", mouth: "smile" }); cMei.follow("street", mei, t * 0.35, 1, 1);
  const hc = headC(mei); tally.forEach((s, i) => { const a = i * 2.39996, r = 0.5 + (i % 4) * 0.25; const f = ((lt * 0.35 + i / tally.length) % 1); s.visible = lt > i * 0.18; s.position.set(hc.x + Math.cos(a) * r, hc.y + 2.4 - f * 3.0, hc.z + Math.sin(a) * r + 0.6); s.material.opacity = Math.min(1, (lt - i * 0.18) * 3); });
});
// 17 never — she never said a word
S(c0(Ls("never")), "street", "day", 40, F(mei, { d: 3.0, d1: 2.6, yaw: -0.2, dy: 0.4, ly: 0.4 }), (lt, d, t) => {
  put(mei, "street", 8.8, 0.3, 2.4, 0.1, 0.92); mei.face({ eyes: "happy", mouth: "smile" }); mei.arms[1].rotation.set(-2.7, 0, -0.35); cMei.follow("street", mei, t, 1, 1);
  return [{ who: mei, text: "しーっ", at: 0.3, size: 40 }];
});
// 18 umb — next day, yuki holds her umbrella over mei
const umbPose = (lt, t, kk = 1) => { put(mei, "street", 9.2, 0.3, 2.4, 0.5, 0.92); put(yuki, "street", 11.2, 0.3, 2.6, -0.7, 0.78); idle(mei, lt); idle(yuki, lt); yuki.arms[1].rotation.set(-2.5, 0, 0.5); yuki.arms[0].rotation.set(-0.2, 0, 0.2);
  const hc = headC(mei); P.umbOpen.visible = true; P.umbOpen.position.set(hc.x - X.street + 0.9, hc.y + 1.5 - 3.2, hc.z + 0.2); P.umbOpen.rotation.set(0, 0, 0.25); cMei.follow("street", mei, t, 1, 1); cMei.lines.visible = false; };
S(c0(Ls("umb")), "street", "day", 42, C("street", [10.6, 4.6, 11.4], [10.2, 3.6, 2.4], [10.4, 4.4, 10.4], [10.2, 3.6, 2.4]), (lt, d, t) => {
  umbPose(lt, t); yuki.face({ eyes: "sad", mouth: "smile", blush: true }); mei.face({ eyes: "wide", mouth: "o" });
  return [{ who: yuki, text: "お姉ちゃん、ありがとう", at: 0.8, size: 38 }];
});
S(c0(k("umb", "傘を")), "street", "day", 40, F(mei, { d: 3.0, d1: 2.6, yaw: 0.35, dy: 0.2 }), (lt, d, t) => {
  umbPose(lt, t); mei.face({ eyes: "happy", mouth: "smile", tears: eio(seg(lt, 0.2, 1)) });
});
// 19 end — and gentle rain begins over yuki; slow pull back
S(c0(Ls("end")), "street", "day", 42, F(yuki, { d: 3.4, d1: 3.2, yaw: -0.35, dy: 0.0, ly: 1.2 }), (lt, d, t) => {
  umbPose(lt, t); const g = eio(seg(lt, 0.4, 1.4)); cYuki.follow("street", yuki, t * 0.6, g * 0.9, g * 0.5); yuki.face({ eyes: "happy", mouth: "smile", tears: 0.5 }); mei.face({ eyes: "happy", mouth: "smile", tears: 0.6 });
});
S(c0(k("end", "やさしい")), "street", "day", 44, C("street", [10.4, 4.4, 8.6], [10.2, 4.0, 2.4], [10.2, 7.6, 17.0], [10.2, 3.8, 2.4]), (lt, d, t) => {
  umbPose(lt, t); cYuki.follow("street", yuki, t * 0.6, 0.9, 0.5); yuki.face({ eyes: "happy", mouth: "smile", tears: 0.4 }); mei.face({ eyes: "happy", mouth: "smile", tears: 0.5 });
});

start(CH, { board: ["12月24日（木）", "日直　ユキ"], duty: "ユキ", classPlate: "4年1組", bedName: "メイ", bedNameColor: "#3a6fd6", bedWall: "#e3eefc",
  familyPic: (g, w, h) => { g.fillStyle = "#ffe2b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#1f2d5a"; g.fillRect(70, 90, 46, 100); g.fillStyle = "#ffd23f"; g.fillRect(150, 120, 36, 70); g.fillStyle = "#f3cfae"; g.beginPath(); g.arc(93, 74, 18, 0, 7); g.arc(168, 104, 14, 0, 7); g.fill(); g.fillStyle = "#4a2c1c"; g.fillRect(75, 56, 36, 10); } },
  { build: hooksBuild,
    before: () => { for (const c of CH) c.lying = false; for (const c of CLOUDS) c.set(false); for (const k of ["umbOpen", "umbShut", "tissue", "cake", "signFes", "signGrad", "coin", "sun", "podium", "banner"]) P[k].visible = false; for (const s of tally) s.visible = false;
      P.note.position.copy(P.noteHome); P.note.rotation.set(0, -Math.PI / 2, 0); },
  });
