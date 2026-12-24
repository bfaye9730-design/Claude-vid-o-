// EPISODE 4 「思い出の値段」 — in this world you pay with memories, not money.
// Ren thinks his forgetful mother is cold — until he finds a hospital receipt: she paid for his surgery with her memories of him.
import { THREE, V, clamp, lerp, seg, eio, eout, makeChar, rbm, sm, JF, cvTex,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, C, start } from "./lib.js";

// ---------------- characters ----------------
const tee = (txt, col = "#fff", sz = 64) => (g, w, h) => { g.fillStyle = col; g.font = `bold ${sz}px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
const hoodie = (g, w, h) => { g.fillStyle = "#2a5db0"; g.fillRect(w / 2 - 6, 0, 12, 90); g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2 - 30, 70, 6, 0, 7); g.arc(w / 2 + 30, 70, 6, 0, 7); g.fill(); g.fillStyle = "#ffd23f"; g.font = `bold 60px ${JF}`; g.textAlign = "center"; g.fillText("★", w / 2, 190); };
const ren = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#2a1d16", shirtColor: "#3d7be0", sleeves: "long", pants: "#2c2c35", shoes: "#fff", seed: 81, shirt: hoodie });
const renPJ = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#2a1d16", shirtColor: "#9fd3f0", sleeves: "long", pants: "#9fd3f0", shoes: "#9fd3f0", seed: 81,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(30 + (i * 71) % (w - 40), 30 + ((i * 47) % (h - 40)), 9, 0, 7); g.fill(); } } });
const renSmall = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#2a1d16", shirtColor: "#bfe3d0", sleeves: "short", pants: "#bfe3d0", shoes: "#bfe3d0", seed: 82 });
const toddler = makeChar({ skin: "#f6d3b5", hair: "short", hairColor: "#3a2416", shirtColor: "#ffd23f", sleeves: "short", pants: "#7ec8e3", shoes: "#fff", seed: 83, shirt: tee("♡", "#e53950") });
const mom = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#3a2a20", lashes: true, shirtColor: "#e9d3b0", sleeves: "long", pants: "#6a7a8c", shoes: "#7a4a2a", seed: 84,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(w / 2 - 50, 0, 100, h); g.fillStyle = "#c9a77a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2 - 62, 40 + i * 44, 7, 0, 7); g.fill(); } } });
const momY = makeChar({ skin: "#f3cfae", hair: "long", hairColor: "#3a2a20", lashes: true, shirtColor: "#f7b6c8", sleeves: "long", pants: "#6a7a8c", shoes: "#7a4a2a", seed: 85 });
const master = makeChar({ skin: "#e8bb94", hair: "short", hairColor: "#1f1a17", shirtColor: "#ffffff", sleeves: "short", pants: "#2c2c35", shoes: "#111", seed: 86, shirt: tee("麺", "#1d2a52", 80) });
const kidA = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#3a2416", shirtColor: "#46b45a", sleeves: "short", pants: "#2c2c35", shoes: "#fff", seed: 87, shirt: tee("7") });
const carMan = makeChar({ skin: "#efc9a6", hair: "short", hairColor: "#4a3a2a", shirtColor: "#5b6472", pants: "#3a3f4a", shoes: "#111", seed: 88,
  shirt: (g, w, h) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#2e5a8a"; g.fillRect(w / 2 - 8, 10, 16, 110); } });
const lady = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#7a4a2a", lashes: true, shirtColor: "#ff9ec4", sleeves: "short", pants: "#3b4f86", shoes: "#fff", seed: 89 });
const CH = [ren, renPJ, renSmall, toddler, mom, momY, master, kidA, carMan, lady];
{ const hb = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.16, 8, 28), sm("#f4efe4")); hb.rotation.x = Math.PI / 2; hb.position.y = 1.25; hb.scale.set(1.05, 1.12, 1); master.head.add(hb); }

// ---------------- memory cards (the currency) ----------------
const rawTex = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const card = (icon, label, bg) => rawTex(220, 260, (g, w, h) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(14, 14, w - 28, 180); g.font = `110px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(icon, w / 2, 106); g.fillStyle = "#333"; g.font = `800 34px ${JF}`; g.fillText(label, w / 2, 228); g.strokeStyle = "#ffd23f"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
const CARDS = {
  sushi: card("🎂", "誕生日", "#ffd6e0"), snack: card("🍪", "おやつ", "#ffe9b0"), j1: card("🏫", "中1", "#cfe8ff"), j2: card("⚽", "中2", "#d4f5d0"), j3: card("🎓", "中3", "#e6dcff"),
  born: card("👶", "生まれた日", "#ffe0ec"), walk: card("👣", "初めて歩いた", "#fff1c4"), mama: card("💬", "「ママ」", "#ffd9c7"),
};
const ORBS = [];
for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: CARDS.snack, depthWrite: false })); s.scale.set(1.1, 1.3, 1); s.visible = false; const sp = []; for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), sm("#fff6c0", { emissive: "#ffd23f", emissiveIntensity: 1.2 })); m.visible = false; sp.push(m); } ORBS.push({ s, sp }); }
// fly card i from world point a to world point b over u∈[0,1] (arc up), in set
function fly(i, set, tex, a, b, u, sc = 1) {
  const o = ORBS[i]; if (u <= 0 || u >= 1) return; const g = SETS[set]; g.add(o.s); o.s.material.map = tex; o.s.visible = true;
  const e = eio(u); const p = a.clone().lerp(b, e); p.y += Math.sin(e * Math.PI) * 1.4; p.x -= X[set]; o.s.position.copy(p);
  const k = sc * Math.min(1, u * 5) * (u > 0.85 ? (1 - u) / 0.15 : 1); o.s.scale.set(1.1 * k, 1.3 * k, 1);
  o.sp.forEach((m, j) => { g.add(m); m.visible = true; const a2 = u * 9 + j * 1.05; m.position.set(p.x + Math.cos(a2) * 0.85 * k, p.y + Math.sin(a2 * 1.3) * 0.7 * k, p.z + Math.sin(a2) * 0.4); });
}

// ---------------- props ----------------
const P = {};
function hooksBuild() {
  const H = SETS.house, Sh = SETS.shop, St = SETS.street, Hs = SETS.hosp;
  P.reg = new THREE.Group(); { const b = rbm(1.4, 0.9, 1.0, sm("#3a3f4a"), 0.1); b.position.y = 0.45; P.reg.add(b); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), sm("#fff", { map: cvTex(180, 90, (g, w, h) => { g.fillStyle = "#123"; g.fillRect(0, 0, w, h); g.fillStyle = "#7cf2a0"; g.font = `bold 40px ${JF}`; g.textAlign = "center"; g.fillText("思い出 1", w / 2, 60); }), emissive: "#ffffff", emissiveIntensity: 0.3 })); scr.position.set(0, 1.05, 0.3); scr.rotation.x = -0.3; P.reg.add(scr); }
  P.reg.position.set(3.4, REF.barTop, -1.6); Sh.add(P.reg);
  // gift with pink shirt
  P.gift = new THREE.Group(); { const b = rbm(1.4, 0.3, 1.1, sm("#ff8fb0"), 0.06); P.gift.add(b); const r = rbm(0.18, 0.32, 1.12, sm("#fff"), 0.02); P.gift.add(r); } H.add(P.gift);
  // soccer ball + medal
  P.ball = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), sm("#fff", { roughness: 0.5 })); P.ball.add(b); for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 5), sm("#111")); const th = i * 1.05, ph = 0.6 + (i % 2) * 1.2; d.position.set(Math.sin(ph) * Math.cos(th) * 0.505, Math.cos(ph) * 0.505, Math.sin(ph) * Math.sin(th) * 0.505); d.lookAt(d.position.clone().multiplyScalar(2)); P.ball.add(d); } } St.add(P.ball);
  // chest of drawers against the west wall + drawer + receipt
  P.chest = new THREE.Group(); P.chest.position.set(-14.1, 0, 8.6); H.add(P.chest);
  { const body = rbm(1.6, 3.0, 2.8, sm("#b07a4a", { roughness: 0.7 }), 0.08); body.position.y = 1.5; P.chest.add(body); for (let i = 0; i < 2; i++) { const d = rbm(0.1, 0.8, 2.4, sm("#c48c5a"), 0.03); d.position.set(0.82, 0.8 + i * 1.0, 0); P.chest.add(d); } }
  P.drawer = new THREE.Group(); P.chest.add(P.drawer); { const f = rbm(0.12, 0.8, 2.4, sm("#c48c5a"), 0.03); f.position.set(0.86, 0, 0); P.drawer.add(f); const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), sm("#d4af37", { metalness: 0.8 })); k.position.set(0.98, 0, 0); P.drawer.add(k); const tray = rbm(1.4, 0.06, 2.2, sm("#a06a3a"), 0.02); tray.position.set(0.15, -0.3, 0); P.drawer.add(tray); }
  P.drawer.position.y = 2.8;
  const rt = cvTex(440, 680, (g, w, h) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, w, h); g.fillStyle = "#333"; g.textAlign = "center"; g.font = `800 44px ${JF}`; g.fillText("ひかり病院", w / 2, 64); g.font = `bold 34px ${JF}`; g.fillText("領 収 書", w / 2, 112);
    g.textAlign = "left"; g.font = `bold 28px ${JF}`; g.fillText("患者：レン（5さい）", 30, 170); g.fillText("内容：手術代", 30, 212); g.fillStyle = "#999"; g.fillRect(30, 236, w - 60, 3);
    g.fillStyle = "#c62828"; g.font = `800 30px ${JF}`; g.fillText("お支払い（思い出）", 30, 286); g.fillStyle = "#333"; g.font = `bold 28px ${JF}`;
    ["・レンが生まれた日", "・初めて歩いた日", "・初めて「ママ」と", "　呼ばれた日", "・レンの誕生日", "・初めてのゴール", "・好きな色"].forEach((s, i) => g.fillText(s, 30, 336 + i * 40));
    g.strokeStyle = "#c62828"; g.lineWidth = 6; g.beginPath(); g.arc(w - 100, h - 80, 54, 0, 7); g.stroke(); g.fillStyle = "#c62828"; g.font = `800 30px ${JF}`; g.textAlign = "center"; g.fillText("支払済", w - 100, h - 70); });
  P.receipt = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.16), sm("#fff", { map: rt, roughness: 0.9, side: THREE.DoubleSide })); H.add(P.receipt);
  // baby bundle
  P.baby = new THREE.Group(); { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), sm("#fff3f6")); bl.scale.set(1, 0.8, 1.5); P.baby.add(bl); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), sm("#f6d3b5")); hd.position.set(0, 0.25, 0.65); P.baby.add(hd);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), sm("#fff", { transparent: true, map: cvTex(80, 52, (g, w, h) => { g.fillStyle = "#f6d3b5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#333"; g.lineWidth = 3; g.beginPath(); g.arc(22, 20, 6, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(58, 20, 6, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(40, 34, 8, 0, Math.PI); g.stroke(); }) })); fm.position.set(0, 0.28, 0.99); P.baby.add(fm); }
  H.add(P.baby);
  // birthday calendar on the wall
  P.cal = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.2), sm("#fff", { map: cvTex(180, 220, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#e53950"; g.fillRect(0, 0, w, 50); g.fillStyle = "#fff"; g.font = `bold 34px ${JF}`; g.textAlign = "center"; g.fillText("12月", w / 2, 38); g.fillStyle = "#333"; g.font = `bold 22px ${JF}`; for (let i = 0; i < 28; i++) g.fillText(String(i + 1), 20 + (i % 7) * 23, 80 + Math.floor(i / 7) * 36); g.strokeStyle = "#e53950"; g.lineWidth = 4; g.beginPath(); g.arc(20 + 2 * 23, 80 + 3 * 36 - 8, 15, 0, 7); g.stroke(); g.fillStyle = "#e53950"; g.font = `bold 16px ${JF}`; g.fillText("レン誕生日", w / 2, 212); }) })); P.cal.position.set(-6.0, 6.4, -11.9); H.add(P.cal);
}

// ---------------- shots ----------------
const k = At, c0 = (t) => t - 0.08, hp = (ch, arm = 1, y = -2.1) => { const v = new THREE.Vector3(0, y, 0); ch.arms[arm].localToWorld(v); return v; };
const HZ = (p0, l0, p1, l1) => (u) => { const y = REF.hmattress, x = X.hosp; return { pos: V(p0[0] + x, p0[1] + y, p0[2]).lerp(V(p1[0] + x, p1[1] + y, p1[2]), u), look: V(l0[0] + x, l0[1] + y, l0[2]).lerp(V(l1[0] + x, l1[1] + y, l1[2]), u) }; };
const stool = (ch, i, s = 1) => { put(ch, "shop", -5.6 + i * 3.74, 3.3 + 0.47 * s - 2 * s, 1.75, Math.PI, s); ch.legs[0].rotation.x = ch.legs[1].rotation.x = -1.0; };
const shopTop = () => V(X.shop + 3.4, REF.barTop + 1.2, -1.6);

// 1 hook — at the ramen shop, a customer pays with a memory
S(0, "shop", "day", 44, C("shop", [-3.4, 6.2, -5.8], [1.6, 4.6, 0.6], [-3.0, 6.2, -5.4], [1.8, 4.6, 0.4]), (lt, d) => {
  stool(lady, 2, 0.9); lady.arms[1].rotation.set(-1.1, 0, 0); lady.face({ eyes: "happy", mouth: "smile" });
  put(master, "shop", 2.6, 0, -4.2, 0.2); idle(master, lt); master.face({ eyes: "happy", mouth: "grin" });
  fly(0, "shop", CARDS.sushi, headC(lady), shopTop(), seg(lt, 0.9, 2.6));
});
S(c0(k("hook", "思い出")), "shop", "day", 40, F(lady, { d: 3.4, d1: 3.0, yaw: 0.35, dy: 0.8, ly: 1.0 }), (lt) => {
  stool(lady, 2, 0.9); lady.arms[1].rotation.set(-1.1, 0, 0); lady.face({ eyes: lt > 0.8 ? "open" : "happy", mouth: lt > 0.8 ? "flat" : "smile", look: [0, 0.4] });
  const h = headC(lady); fly(0, "shop", CARDS.sushi, h, h.clone().add(V(-1.4, 2.6, 1.0)), seg(lt, 0.0, 1.2));
  return lt > 0.9 ? [{ who: lady, text: "……あれ？", at: 0.9, size: 40 }] : [];
});
// 2 ex1 — a bowl of ramen = one snack memory
S(c0(Ls("ex1")), "shop", "day", 42, C("shop", [-6.4, 6.0, -5.4], [-1.6, 3.8, 0.0], [-6.0, 6.0, -5.0], [-1.6, 3.8, 0.0]), (lt) => {
  stool(kidA, 1, 0.8); kidA.face({ eyes: "happy", mouth: "grin" }); kidA.arms[1].rotation.set(-1.2, 0, 0);
  put(master, "shop", -1.4, 0, -4.2, 0); idle(master, lt); master.face({ eyes: "happy", mouth: "smile" }); master.arms[1].rotation.set(-1.2, 0, 0);
  REF.bowl.visible = true; REF.bowl.position.set(-1.86, REF.barTop, -0.9);
  fly(0, "shop", CARDS.snack, headC(kidA), headC(master), seg(lt, 0.5, 2.4));
  return [{ who: master, text: "まいど！", at: 1.6, size: 40 }];
});
// 3 ex2 — buy a car, lose all of junior high
S(c0(Ls("ex2")), "street", "day", 42, C("street", [9.4, 6.6, 21.0], [14.4, 3.6, 8.0], [9.8, 6.4, 20.0], [14.4, 3.6, 8.0]), (lt) => {
  put(carMan, "street", 12.2, 0.3, 9.6, 0.9); idle(carMan, lt); carMan.face({ eyes: lt < 2 ? "happy" : "open", mouth: lt < 2 ? "grin" : "flat" });
  const h = headC(carMan), cp = V(16, 3.0, 8); [CARDS.j1, CARDS.j2, CARDS.j3].forEach((c, i) => fly(i, "street", c, h, cp.clone().add(V(-0.6 + i * 0.6, 0, 0)), seg(lt, 0.4 + i * 0.45, 1.9 + i * 0.45)));
  return lt > 2.2 ? [{ who: carMan, text: "中学…どこだっけ？", at: 2.2, size: 36 }] : [];
});
// 4 intro — ren's mother forgets everything
S(c0(Ls("intro")), "house", "day", 44, C("house", [-3.0, 6.0, -2.4], [-6.0, 3.6, 6.6], [-3.4, 5.8, -1.4], [-6.0, 3.6, 6.6]), (lt) => {
  put(mom, "house", -7.4, 0, 6.8, Math.PI - 0.4); idle(mom, lt); mom.face({ eyes: "open", mouth: "o", brows: "sad", look: [0.4, 0.2] }); mom.arms[1].rotation.set(-2.4, 0, -0.4);
  put(ren, "house", -4.2, 0, 7.2, Math.PI + 0.5, 0.8); idle(ren, lt); ren.face({ eyes: "squint", mouth: "flat" });
  return [{ who: mom, text: "えっと…なんだっけ？", at: 0.5, size: 38 }];
});
// 5 t1 — forgot his birthday
S(c0(Ls("t1")), "house", "day", 46, C("house", [-3.0, 6.4, 3.2], [-6.0, 5.6, -11.8], [-3.6, 6.4, 2.0], [-6.0, 6.2, -11.8]), (lt) => {
  P.cal.visible = true; put(ren, "house", -4.6, 0, -4.8, Math.PI - 0.3, 0.8); idle(ren, lt); ren.face({ eyes: "sad", mouth: "flat" });
});
S(c0(k("t1", "忘れ")), "house", "day", 40, F(ren, { d: 3.0, d1: 2.6, yaw: 0.3, dy: 0.2 }), (lt) => {
  P.cal.visible = true; put(ren, "house", -4.6, 0, -4.8, 0.3, 0.8); ren.face({ eyes: "sad", mouth: "wobble", brows: "sad" });
  return [{ who: ren, text: "きょう、ぼくの誕生日…", at: 0.1, size: 36 }];
});
// 6 t2 — forgot his first goal
S(c0(Ls("t2")), "street", "day", 42, C("street", [9.6, 4.6, 13.6], [9.8, 3.2, 2.6], [9.8, 4.4, 12.6], [9.8, 3.2, 2.6]), (lt) => {
  put(ren, "street", 11.0, 0.3, 2.8, -0.6, 0.8); put(mom, "street", 8.6, 0.3, 2.4, 0.6); idle(ren, lt); idle(mom, lt);
  ren.arms[1].rotation.set(-2.8, 0, 0.2); P.ball.visible = true; const h = hp(ren, 1, -2.3); P.ball.position.set(h.x, h.y + 0.5, h.z); ren.face({ eyes: "happy", mouth: "grin" });
  mom.face({ eyes: "open", mouth: "o", look: [0.3, 0] });
  return [{ who: ren, text: "ゴールしたんだ！", at: 0.1, size: 36 }, { who: mom, text: "…ゴール？", at: 1.2, size: 38 }];
});
// 7 t3 — even his favourite colour
S(c0(Ls("t3")), "house", "day", 42, C("house", [-5.6, 6.0, -2.0], [-6.0, 3.4, 6.4], [-5.6, 5.8, -1.0], [-6.0, 3.4, 6.4]), (lt) => {
  put(mom, "house", -7.4, 0, 6.6, Math.PI - 0.5); put(ren, "house", -4.8, 0, 6.6, Math.PI + 0.6, 0.8); idle(mom, lt); idle(ren, lt);
  mom.arms[0].rotation.set(-0.9, 0, 0.1); mom.arms[1].rotation.set(-0.9, 0, -0.1); P.gift.visible = true; P.gift.position.set(-6.9, 2.9, 5.2); P.gift.rotation.y = 0.4;
  mom.face({ eyes: "happy", mouth: "smile" }); ren.face({ eyes: "squint", mouth: "frown" });
  return [{ who: mom, text: "ピンク、好きでしょ？", at: 0.1, size: 36 }, { who: ren, text: "ぼく、青だよ…", at: 1.2, size: 36 }];
});
// 8 cold2 — ren decides she is cold
S(c0(Ls("cold2")), "house", "day", 40, F(ren, { d: 3.0, d1: 2.6, yaw: -0.25, dy: 0.2 }), (lt) => {
  put(ren, "house", -4.8, 0, 6.6, Math.PI + 0.6, 0.8); ren.face({ eyes: "squint", mouth: "frown", brows: "angry" });
});
S(c0(k("cold2", "冷たい")), "house", "day", 44, C("house", [-1.6, 6.4, 1.0], [-6.0, 3.4, 6.6]), (lt) => {
  put(ren, "house", -4.8, 0, 6.6, Math.PI + 0.6, 0.8); ren.face({ eyes: "squint", mouth: "frown", brows: "angry" });
  put(mom, "house", -7.4 - eout(seg(lt, 0.2, 1.6)) * 2.4, 0, 6.6 - eout(seg(lt, 0.2, 1.6)) * 0.6, -Math.PI / 2 - 0.2); walk(mom, lt, 0.6); mom.face({ eyes: "open", mouth: "flat" });
});
// 9 door — 「僕のことなんて、どうでもいいんだ！」 then the door slams
S(c0(Ls("door")), "house", "night", 42, F(ren, { d: 3.2, d1: 2.8, yaw: 0.2, dy: 0.2 }), (lt) => {
  put(ren, "house", -4.8, 0, 6.6, Math.PI + 0.6, 0.8); talk(ren, lt, { eyes: "squint", mouth: "frown", brows: "angry", tears: 0.5 }, "open"); ren.arms[0].rotation.set(0.3, 0, -0.4); ren.arms[1].rotation.set(0.3, 0, 0.4);
  return [{ who: ren, text: "ぼくのことなんて、どうでもいいんだ！", at: 0.05, size: 34 }];
});
S(c0(k("door", "レンは")), "house", "night", 44, C("house", [-2.6, 6.0, 0.4], [-7.6, 3.6, 7.0], [-2.8, 5.8, 1.0], [-7.6, 3.6, 7.0]), (lt) => {
  put(mom, "house", -7.6, 0, 6.8, Math.PI - 0.3); idle(mom, lt); mom.face({ eyes: "sad", mouth: "flat", brows: "sad", look: [0.6, 0] }); mom.arms[1].rotation.set(-0.6, 0, 0);
  return [{ flash: lt < 0.12 ? 0.6 : 0 }, { pos: V(X.house - 4.0, 6.4, 8.0), text: "バタン！", at: 0.0, size: 46 }];
});
// 10 drawer — that night, an old receipt in the drawer
const drawerPose = (lt, open) => { put(renPJ, "house", -11.2, 0, 7.4, -Math.PI / 2 - 0.4, 0.8); idle(renPJ, lt); renPJ.arms[1].rotation.set(-0.9, 0, 0); P.drawer.position.x = open; };
S(c0(Ls("drawer")), "house", "night", 42, C("house", [-9.4, 5.8, 11.4], [-13.2, 2.6, 8.0], [-9.8, 5.4, 11.2], [-13.2, 2.6, 8.0]), (lt) => {
  drawerPose(lt, 1.2 * eout(seg(lt, 0.6, 1.4))); renPJ.face({ eyes: "open", mouth: "o", look: [0, 0.5] });
  P.receipt.visible = true; P.receipt.position.set(-14.1 + 0.15 + 1.2 * eout(seg(lt, 0.6, 1.4)), 2.62, 8.6); P.receipt.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
});
S(c0(k("drawer", "古い")), "house", "night", 40, F(renPJ, { d: 3.0, d1: 2.6, yaw: 0.5, dy: 0.2, ly: -0.6 }), (lt) => {
  drawerPose(lt, 1.2); renPJ.root.rotation.y = Math.PI / 2 - 0.3; renPJ.arms[0].rotation.set(-1.3, 0, 0); renPJ.arms[1].rotation.set(-1.3, 0, 0); renPJ.root.updateMatrixWorld(true); const h = hp(renPJ, 1, -2.2); P.receipt.visible = true; P.receipt.position.set(h.x - X.house + 0.1, h.y + 0.8, h.z - 0.3); P.receipt.rotation.set(0, Math.PI / 2 - 0.3, 0);
  renPJ.face({ eyes: "wide", mouth: "o" });
});
// 11 hosp — the hospital receipt: surgery when Ren was 5
const recCam = (y0, y1, d0 = 2.4, d1 = 2.0) => (u) => { const p = P.receipt.position, x = X.house; const yy = lerp(y0, y1, u); return { pos: V(x + p.x + lerp(d0, d1, u), p.y + yy, p.z + 0.15), look: V(x + p.x, p.y + yy, p.z) }; };
const recPose = (lt) => { drawerPose(lt, 1.2); P.receipt.visible = true; P.receipt.position.set(-9.4, 4.2, 8.6); P.receipt.rotation.set(0, Math.PI / 2, 0); renPJ.root.visible = false; };
S(c0(Ls("hosp")), "house", "night", 40, recCam(0.5, 0.3, 3.6, 3.2), (lt) => { recPose(lt); });
S(c0(k("hosp", "レンが")), "hosp", "night", 44, HZ([-0.2, 5.0, 1.8], [-2.8, 0.6, -4.4], [-0.4, 4.8, 1.2], [-2.8, 0.6, -4.4]), (lt) => {
  lie(renSmall, "hosp", -3.2, REF.hmattress + 0.45, -1.6, 0.65); renSmall.face({ eyes: "closed", mouth: "flat" }); REF.hblanket.position.z = -0.2;
  sitOn(momY, REF.hchair, -Math.PI / 2, 1); momY.arms[1].rotation.set(-1.25, 0, 0); momY.face({ eyes: "sad", mouth: "flat", brows: "sad", tears: 0.5 });
});
// 12 pay — paid with the memory of the day he was born
S(c0(Ls("pay")), "house", "night", 40, recCam(-0.2, -0.3, 3.0, 2.7), (lt) => { recPose(lt); });
S(c0(k("pay", "レンが")), "house", "morning", 42, C("house", [-3.0, 5.6, 1.4], [-6.4, 4.2, 6.8], [-3.4, 5.4, 2.4], [-6.4, 4.4, 6.8]), (lt) => {
  put(momY, "house", -6.4, 0, 6.8, Math.PI - 0.5); idle(momY, lt); momY.arms[0].rotation.set(-1.4, 0, 0.5); momY.arms[1].rotation.set(-1.4, 0, -0.5); momY.face({ eyes: "happy", mouth: "smile", tears: 0.4 });
  const h = hp(momY, 1, -2.0); P.baby.visible = true; P.baby.position.set(h.x - X.house + 0.5, h.y + 0.1, h.z - 0.5); P.baby.rotation.set(0.35, 2.4, 0);
  fly(0, "house", CARDS.born, headC(momY), headC(momY).add(V(1.4, 3.2, -1.6)), seg(lt, 0.8, 2.6));
});
// 13 walk — the first steps
S(c0(Ls("walk")), "house", "morning", 42, C("house", [-3.4, 5.6, -2.0], [-6.2, 3.0, 6.8], [-3.6, 5.4, -1.0], [-6.2, 3.0, 6.8]), (lt) => {
  put(momY, "house", -7.6, 0, 7.2, Math.PI / 2 + 0.6); momY.arms[0].rotation.set(-1.5, 0, 0.6); momY.arms[1].rotation.set(-1.5, 0, -0.6); momY.face({ eyes: "happy", mouth: "grin" });
  put(toddler, "house", -4.2 - eout(seg(lt, 0, 1.6)) * 1.4, 0, 6.6, -Math.PI / 2 + 0.4, 0.45); walk(toddler, lt, 0.7); toddler.face({ eyes: "happy", mouth: "grin" });
  fly(1, "house", CARDS.walk, headC(momY), headC(momY).add(V(1.0, 3.0, -1.6)), seg(lt, 0.4, 1.8));
});
// 14 mama — the first 「ママ」
S(c0(Ls("mama")), "house", "morning", 40, C("house", [-6.0, 3.6, 10.6], [-5.8, 2.0, 6.6], [-5.9, 3.4, 10.0], [-5.8, 2.0, 6.6]), (lt) => {
  put(momY, "house", -7.6, 0, 7.2, Math.PI / 2 + 0.6); put(toddler, "house", -5.6, 0, 6.6, -Math.PI / 2 + 0.4, 0.45); idle(toddler, lt); toddler.arms[0].rotation.set(-1.5, 0, 0.3); toddler.arms[1].rotation.set(-1.5, 0, -0.3); talk(toddler, lt, { eyes: "happy", mouth: "grin" }, "open");
  return [{ who: toddler, text: "ママ！", at: 0.2, size: 46 }];
});
S(c0(k("mama", "呼ばれた")), "house", "morning", 40, F(momY, { d: 3.2, d1: 3.0, yaw: -0.2, dy: 0.8, ly: 0.9 }), (lt) => {
  put(momY, "house", -7.6, 0, 7.2, Math.PI / 2 + 0.6); put(toddler, "house", -5.6, 0, 6.6, -Math.PI / 2 + 0.4, 0.45); momY.face({ eyes: "happy", mouth: "grin", tears: 0.6 });
  fly(2, "house", CARDS.mama, headC(momY), headC(momY).add(V(2.2, 3.0, 1.2)), seg(lt, 0.2, 2.0));
});
// 15 all — everything, paid for Ren
S(c0(Ls("all")), "house", "night", 40, F(renPJ, { d: 3.0, d1: 2.6, yaw: -0.3, dy: 0.2, ly: -0.3 }), (lt) => {
  put(renPJ, "house", -9.0, 0, 8.4, -Math.PI / 2 - 0.4, 0.8); renPJ.arms[0].rotation.set(-1.2, 0, 0.2); renPJ.arms[1].rotation.set(-1.2, 0, -0.2); sob(renPJ, lt);
  const h = hp(renPJ, 1, -2.2); P.receipt.visible = true; P.receipt.position.set(h.x - X.house - 0.4, h.y + 0.5, h.z + 0.2); P.receipt.rotation.set(-0.5, renPJ.root.rotation.y + Math.PI, 0, "YXZ");
  renPJ.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 1 });
});
// 16 tell — Ren holds her hand and tells her
const tablePose = (lt) => { sitOn(mom, REF.chairA, 0, 1); sitOn(ren, REF.chairB, Math.PI, 0.8); mom.arms[1].rotation.set(-1.25, 0, 0.1); ren.arms[1].rotation.set(-1.35, 0, -0.1); mom.arms[0].rotation.x = -0.9; ren.arms[0].rotation.x = -0.9; };
S(c0(Ls("tell")), "house", "night", 42, C("house", [2.8, 6.6, 9.0], [-0.2, 3.4, -2.0], [2.4, 6.4, 8.2], [-0.2, 3.4, -2.0]), (lt) => {
  tablePose(lt); mom.face({ eyes: "open", mouth: "o" }); ren.face({ eyes: "sad", mouth: "smile", tears: 0.6 });
});
S(c0(k("tell", "「僕")), "house", "night", 40, F(ren, { d: 3.0, d1: 2.6, yaw: 0.4, dy: 0.4, ly: 0.2 }), (lt) => {
  tablePose(lt); talk(ren, lt, { eyes: "happy", mouth: "smile", tears: 0.7 }, "open");
  return [{ who: ren, text: "ぼくが生まれた日はね……", at: 0.1, size: 36 }];
});
// 17 end — she laughs and cries as if hearing it for the first time; slow pull back
S(c0(Ls("end")), "house", "night", 40, F(mom, { d: 3.0, d1: 2.7, yaw: 0.35, dy: 0.4 }), (lt) => {
  tablePose(lt); mom.face({ eyes: "happy", mouth: "grin", tears: 1, blush: true }); ren.face({ eyes: "happy", mouth: "smile", tears: 0.6 });
});
S(c0(k("end", "笑って")), "house", "night", 44, C("house", [2.4, 5.6, 7.4], [-0.2, 4.8, -2.4], [6.0, 8.8, 11.2], [-0.2, 5.2, -1.6]), (lt) => {
  tablePose(lt); mom.face({ eyes: "happy", mouth: "grin", tears: 1, blush: true }); ren.face({ eyes: "happy", mouth: "grin", tears: 0.5 });
});

start(CH, { board: ["12月24日（木）"], duty: "レン", classPlate: "5年3組", bedName: "レン", bedNameColor: "#2a5db0", bedWall: "#e3eefc",
  familyPic: (g, w, h) => { g.fillStyle = "#ffe2b0"; g.fillRect(0, 0, w, h); g.fillStyle = "#87c4ff"; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = "#f7b6c8"; g.fillRect(70, 90, 46, 100); g.fillStyle = "#3d7be0"; g.fillRect(150, 130, 34, 60); g.fillStyle = "#f3cfae"; g.beginPath(); g.arc(93, 74, 18, 0, 7); g.arc(167, 114, 13, 0, 7); g.fill(); } },
  { build: hooksBuild,
    before: () => { for (const c of CH) c.lying = false; for (const o of ORBS) { o.s.visible = false; o.sp.forEach((m) => (m.visible = false)); }
      for (const key of ["gift", "ball", "receipt", "baby", "cal"]) P[key].visible = false; P.drawer.position.x = 0; REF.bowl.visible = true; REF.bowl.position.set(0, REF.barTop, -1.2); },
  });
