// EPISODE 8 「手のぬくもり」 — in this world, a hug gives away your body heat.
// Mio's papa always has ice-cold hands. An old album: snow, a tiny hospital, newborn Mio at 34°C — papa held her all night. His hands never warmed again.
import { THREE, V, clamp, lerp, seg, eio, makeChar, rbm, sm, JF,
  SETS, REF, X, Ls, At, S, put, sitOn, idle, walk, talk, sob, lie, headC, F, OTS, C, start } from "./lib.js";
import { ctex, baby } from "./kit.js";

// ---------------- characters ----------------
const coat = (c1, c2) => (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(w / 2 - 4, 0, 8, h); g.fillStyle = "#e9e2d0"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2 + 22, 40 + i * 50, 8, 0, 7); g.fill(); } g.fillStyle = "#b23a48"; g.fillRect(40, 0, w - 80, 34); };
const knit = (c, d) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = d; g.lineWidth = 5; for (let y = 20; y < h; y += 34) { for (let x = 0; x < w; x += 26) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 13, y + 14); g.lineTo(x + 26, y); g.stroke(); } } };
const papa = makeChar({ skin: "#efc9a6", hair: "short", hairColor: "#2a1d16", shirtColor: "#4a5a7a", sleeves: "long", pants: "#2e3440", shoes: "#1a1a1a", seed: 81, shirt: coat("#4a5a7a", "#3a4660") });
const papaY = makeChar({ skin: "#efc9a6", hair: "short", hairColor: "#2a1d16", shirtColor: "#d9d2c3", sleeves: "long", pants: "#5a6478", shoes: "#3a2a2a", seed: 81, shirt: knit("#d9d2c3", "#bfb5a2") });
const mio = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#3a2416", bow: "#ff6f91", lashes: true, shirtColor: "#ff8fab", sleeves: "long", pants: "#ffd6e0", shoes: "#e05780", seed: 82, shirt: knit("#ff8fab", "#ff6f91") });
const mioPJ = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#3a2416", bow: "#ff6f91", lashes: true, shirtColor: "#fff1c1", sleeves: "long", pants: "#fff1c1", shoes: "#fff1c1", seed: 82, shirt: knit("#fff1c1", "#ffd166") });
const mom = makeChar({ skin: "#f3cfae", hair: "bun", hairColor: "#2a1d16", lashes: true, shirtColor: "#6a994e", sleeves: "long", pants: "#3a3a4a", shoes: "#222", seed: 83, shirt: coat("#6a994e", "#567d3e") });
const kid = makeChar({ skin: "#f3cfae", hair: "short", hairColor: "#2a1d16", shirtColor: "#8ecae6", sleeves: "long", pants: "#33415c", shoes: "#fff", seed: 84 });
const chef = makeChar({ skin: "#e3b48c", hair: "slick", hairColor: "#1a1a1a", shirtColor: "#ffffff", sleeves: "short", pants: "#2b2b2b", shoes: "#111", seed: 85, shirt: (g, w, h) => { g.fillStyle = "#1d2a52"; g.fillRect(0, 150, w, 106); g.fillStyle = "#fff"; g.font = `bold 40px ${JF}`; g.textAlign = "center"; g.fillText("麺", w / 2, 215); } });
const guest = makeChar({ skin: "#f3cba5", hair: "short", hairColor: "#4a3020", glasses: true, shirtColor: "#9aa5b1", sleeves: "long", pants: "#3a4250", shoes: "#222", seed: 86 });
const boy = makeChar({ skin: "#eabf98", hair: "spiky", hairColor: "#2a1d16", shirtColor: "#e76f51", sleeves: "long", pants: "#264653", shoes: "#fff", seed: 87, shirt: knit("#e76f51", "#c85a3f") });
const girl = makeChar({ skin: "#f6d3b5", hair: "long", hairColor: "#c08552", lashes: true, shirtColor: "#e9c46a", sleeves: "long", pants: "#264653", shoes: "#fff", seed: 88, shirt: knit("#e9c46a", "#d4a94a") });
const kidA = makeChar({ skin: "#f3cfae", hair: "pigtails", hairColor: "#1e1a18", lashes: true, shirtColor: "#a2d2ff", sleeves: "long", pants: "#33415c", shoes: "#fff", seed: 89 });
const CH = [papa, papaY, mio, mioPJ, mom, kid, chef, guest, boy, girl, kidA];

// ---------------- ice hands / warm aura ----------------
function iceHands(ch) {
  const mat = new THREE.MeshStandardMaterial({ color: "#bfe6ff", roughness: 0.15, metalness: 0.1, emissive: "#6fb8ff", emissiveIntensity: 0.25 });
  const cm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.1, emissive: "#cfefff", emissiveIntensity: 0.5 });
  const gs = ch.arms.map((a) => { const g = new THREE.Group(); a.add(g); g.position.y = -1.72; const b = rbm(0.98, 0.46, 0.98, mat, 0.14); g.add(b);
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.12 + (i % 2) * 0.05), cm); c.position.set(Math.sin(i * 1.9) * 0.5, -0.1 + Math.cos(i * 2.3) * 0.15, Math.cos(i * 1.9) * 0.5); c.scale.y = 1.6; g.add(c); } return g; });
  ch.extras.ice = { gs, mat, cm, set(melt) { gs.forEach((g) => (g.visible = melt < 1)); mat.color.set("#bfe6ff").lerp(new THREE.Color("#ffb38a"), melt); mat.emissive.set("#6fb8ff").lerp(new THREE.Color("#ff7a3a"), melt); mat.emissiveIntensity = 0.25 + melt * 0.35; gs.forEach((g) => g.children.slice(1).forEach((c) => (c.visible = melt < 0.6))); } };
  ch.extras.ice.set(0);
}
function aura(ch, col = "#ff9a3c", r = 2.6) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.BackSide })); m.position.y = 1.2; ch.hips.add(m); ch.extras.aura = m; m.visible = false; return m; }
for (const c of [papa, papaY, mom, boy, girl, guest]) iceHands(c);
for (const c of [mio, mioPJ, chef, kid]) aura(c);

// ---------------- props ----------------
const B = {};
const snowScene = (g, w, h) => { g.fillStyle = "#c9d6e8"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4f6fb"; g.fillRect(0, h * 0.62, w, h); g.fillStyle = "#e6e2da"; g.fillRect(w * 0.25, h * 0.32, w * 0.5, h * 0.34); g.fillStyle = "#8aa1c1"; g.beginPath(); g.moveTo(w * 0.2, h * 0.34); g.lineTo(w * 0.5, h * 0.16); g.lineTo(w * 0.8, h * 0.34); g.fill(); g.fillStyle = "#fff"; g.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.05);
  g.fillStyle = "#e63946"; g.fillRect(w * 0.47, h * 0.38, w * 0.06, h * 0.12); g.fillRect(w * 0.42, h * 0.42, w * 0.16, h * 0.04); g.fillStyle = "#ffd166"; g.fillRect(w * 0.3, h * 0.5, w * 0.1, h * 0.08); g.fillRect(w * 0.6, h * 0.5, w * 0.1, h * 0.08);
  g.fillStyle = "#fff"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 61) % (h * 0.9), 3 + (i % 3) * 2, 0, 7); g.fill(); }
  g.fillStyle = "#333"; g.font = `bold 26px ${JF}`; g.fillText("12月・ゆき", 14, h - 14); };
const hugScene = (g, w, h) => { g.fillStyle = "#2c3e5c"; g.fillRect(0, 0, w, h); g.fillStyle = "#3d5278"; g.fillRect(0, h * 0.7, w, h); g.fillStyle = "#d9d2c3"; g.fillRect(w * 0.3, h * 0.4, w * 0.4, h * 0.4); g.fillStyle = "#efc9a6"; g.fillRect(w * 0.36, h * 0.16, w * 0.28, h * 0.24); g.fillStyle = "#2a1d16"; g.fillRect(w * 0.34, h * 0.12, w * 0.32, h * 0.08);
  g.fillStyle = "#fff"; g.beginPath(); g.ellipse(w * 0.5, h * 0.55, w * 0.14, h * 0.08, 0, 0, 7); g.fill(); g.fillStyle = "#f6d3b5"; g.beginPath(); g.arc(w * 0.5, h * 0.5, w * 0.06, 0, 7); g.fill();
  g.fillStyle = "#e63946"; g.font = `900 40px ${JF}`; g.fillText("34.0℃", w * 0.06, h * 0.12); g.fillStyle = "#fff"; g.font = `bold 24px ${JF}`; g.fillText("ミオ・生まれた日", 14, h - 14); };
function photoMesh(key, draw, w = 1.5, h = 1.8) { const t = ctex(key, 300, 360, draw); const g = new THREE.Group(); const fr = rbm(w + 0.14, 0.04, h + 0.14, sm("#fbfbf6"), 0.02); g.add(fr); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff", emissiveMap: t, emissiveIntensity: 0.2, roughness: 0.8 })); p.rotation.x = -Math.PI / 2; p.position.y = 0.025; g.add(p); return g; }
function build() {
  const Ho = SETS.house, St = SETS.street, Hp = SETS.hosp;
  // the album, open on the dining table (reads from Mio's side, +z)
  B.album = new THREE.Group(); Ho.add(B.album); B.album.position.set(0, REF.tableTop + 0.04, 1.4);
  const cov = rbm(4.0, 0.12, 2.5, sm("#6b3f2a", { roughness: 0.6 }), 0.04); cov.position.y = 0.02; B.album.add(cov);
  for (const s of [-1, 1]) { const pg = rbm(1.9, 0.06, 2.3, sm("#f4ecd8"), 0.02); pg.position.set(s * 0.97, 0.1, 0); B.album.add(pg); }
  B.ph1 = photoMesh("ph1", snowScene); B.ph1.position.set(-0.97, 0.15, 0); B.album.add(B.ph1);
  B.ph2 = photoMesh("ph2", hugScene); B.ph2.position.set(0.97, 0.15, 0); B.album.add(B.ph2);
  // baby + thermometer for the flashback (hospital)
  B.baby = baby("#fff3d6", "#f6d3b5"); Hp.add(B.baby); B.baby.scale.setScalar(0.62);
  B.thermo = new THREE.Group(); Hp.add(B.thermo);
  { const body = rbm(0.5, 1.6, 0.22, sm("#f4f6f8"), 0.1); body.position.y = 0.8; B.thermo.add(body);
    const t = ctex("thermo", 200, 120, (g, w, h) => { g.fillStyle = "#cfe8d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#1b3a2a"; g.font = `900 58px ${JF}`; g.textAlign = "center"; g.fillText("34.0", w / 2 - 14, 80); g.font = `bold 34px ${JF}`; g.fillText("℃", w - 26, 80); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshStandardMaterial({ map: t, emissive: "#fff", emissiveMap: t, emissiveIntensity: 0.4 })); scr.position.set(0, 1.15, 0.115); B.thermo.add(scr);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), sm("#b0b6bd", { metalness: 0.7 })); tip.position.y = -0.2; B.thermo.add(tip); }
  // snow (street + hospital window flashback use street only)
  B.snow = new THREE.Group(); St.add(B.snow); const sm2 = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  for (let i = 0; i < 160; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + (i % 3) * 0.025, 0), sm2); p.userData = { x: -6 + ((i * 37) % 260) / 10, z: -4 + ((i * 53) % 150) / 10, o: (i * 0.137) % 1, sp: 0.8 + (i % 5) * 0.12 }; B.snow.add(p); }
  // hook heat particles
  B.heat = new THREE.Group(); St.add(B.heat); for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffb347" : "#ff7a3a", toneMapped: false })); B.heat.add(p); }
}
const snowT = (t) => { for (const p of B.snow.children) { const d = p.userData; const y = 12 - ((t * d.sp * 1.4 + d.o * 12) % 12); p.position.set(d.x + Math.sin(t + d.o * 6) * 0.3, y, d.z); } };

// ---------------- helpers ----------------
const k = At, c0 = (t) => t - 0.08;
const objCam = (getP, off, lo = [0, 0, 0], z = 0.15) => (u) => { const p = getP(); return { pos: p.clone().add(V(...off).multiplyScalar(1 - u * z)), look: p.clone().add(V(...lo)) }; };
const handW = (ch, i = 1) => { const v = new THREE.Vector3(); ch.extras.ice.gs[i].getWorldPosition(v); return v; };
const icy = (ch, m = 0) => ch.extras.ice.set(m);
const warmOn = (ch, on = true) => { ch.extras.aura.visible = on; if (on) ch.extras.aura.material.opacity = 0.26; };
const hand2 = (ch, x) => { ch.arms[0].rotation.set(x, 0, 0.3); ch.arms[1].rotation.set(x, 0, -0.3); };
const flashHosp = (lt) => { put(papaY, "hosp", 0.8, 0, -0.4, 0.2); papaY.arms[0].rotation.set(-1.35, 0, 0.62); papaY.arms[1].rotation.set(-1.35, 0, -0.62);
  const h = headC(papaY); const fwd = V(Math.sin(0.2), 0, Math.cos(0.2)); const bp = h.clone().add(fwd.multiplyScalar(1.9)).add(V(0, -1.9, 0)); B.baby.visible = true; B.baby.position.copy(SETS.hosp.worldToLocal(bp.add(V(0.45, 0, 0)))); B.baby.rotation.set(0, -Math.PI / 2 + 0.2, 0);
  REF.hblanket.visible = true; };

// ---------------- shots ----------------
// 1 hook — a mother hugs her freezing child: warmth flows into him, her hands frost over
const hookPose = (lt) => { snowT(lt); B.snow.visible = true; put(mom, "street", 10.6, 0.3, 2.6, Math.PI / 2 - 0.2); put(kid, "street", 12.0, 0.3, 2.7, -Math.PI / 2 + 0.2, 0.7);
  hand2(mom, -1.45); mom.arms[0].rotation.z = 0.75; mom.arms[1].rotation.z = -0.75; kid.arms[0].rotation.set(-1.3, 0, 0.5); kid.arms[1].rotation.set(-1.3, 0, -0.5); };
S(0, "street", "day", 42, C("street", [11.4, 4.6, 11.8], [11.2, 3.0, 2.6], [11.4, 4.4, 10.8], [11.2, 3.0, 2.6]), (lt) => {
  hookPose(lt); const u = eio(seg(lt, 0.6, 2.4)); icy(mom, 1 - u); mom.extras.ice.gs.forEach((g) => (g.visible = u > 0.15)); warmOn(kid, u > 0.3);
  kid.face({ eyes: u > 0.6 ? "happy" : "sad", mouth: u > 0.6 ? "smile" : "wobble", blush: u > 0.6 }); mom.face({ eyes: "closed", mouth: "smile" });
  const a = headC(mom).add(V(0, -1.6, 0)), b = headC(kid).add(V(0, -1.4, 0)); B.heat.visible = true; B.heat.children.forEach((p, i) => { const f = ((lt * 0.8 + i / 10) % 1); p.position.copy(SETS.street.worldToLocal(a.clone().lerp(b, f).add(V(0, Math.sin(f * Math.PI) * 0.8, Math.sin(i) * 0.3)))); });
  return [{ who: kid, text: "さむいよ…", at: 0.1, size: 40 }];
});
S(c0(k("hook", "分けて")), "street", "day", 38, objCam(() => handW(mom, 1), [2.2, 1.8, 5.2], [0, 0.6, 0]), (lt) => {
  hookPose(lt + 2); icy(mom, 0); warmOn(kid, true); mom.face({ eyes: "closed", mouth: "smile" }); kid.face({ eyes: "happy", mouth: "smile", blush: true }); B.heat.visible = false;
});
// 2 ex1 — ramen shop staff are warmer than the customers
S(c0(Ls("ex1")), "shop", "day", 42, C("shop", [3.4, 7.6, 8.4], [0.8, 4.2, -3.0], [3.0, 7.4, 7.6], [0.8, 4.2, -3.0]), (lt) => {
  put(chef, "shop", 0.8, 0, -4.4, 0); idle(chef, lt); warmOn(chef); chef.arms[1].rotation.set(-1.3, 0, 0); talk(chef, lt, { eyes: "happy", mouth: "grin" }, "laugh");
  put(guest, "shop", 4.6, 0, 0.8, -2.5); hand2(guest, -1.3); icy(guest, 0); guest.face({ eyes: "squint", mouth: "wobble", brows: "sad" }); guest.root.position.x += Math.sin(lt * 40) * 0.03;
  return [{ who: chef, text: "へい、らっしゃい！", at: 0.2, size: 40 }];
});
// 3 ex2 — couples in winter turn cold fast
S(c0(Ls("ex2")), "street", "day", 42, C("street", [3.2, 4.4, 11.6], [3.0, 3.0, 2.4], [3.2, 4.2, 10.6], [3.0, 3.0, 2.4]), (lt) => {
  snowT(lt + 5); B.snow.visible = true; put(boy, "street", 2.2, 0.3, 2.4, Math.PI / 2 - 0.2); put(girl, "street", 3.7, 0.3, 2.5, -Math.PI / 2 + 0.2, 0.92);
  hand2(boy, -1.4); boy.arms[0].rotation.z = 0.7; boy.arms[1].rotation.z = -0.7; hand2(girl, -1.4); girl.arms[0].rotation.z = 0.7; girl.arms[1].rotation.z = -0.7; icy(boy, 0); icy(girl, 0);
  const s = Math.sin(lt * 38) * 0.04; boy.root.position.x += s; girl.root.position.x -= s; boy.face({ eyes: "closed", mouth: "wobble" }); girl.face({ eyes: "closed", mouth: "wobble", blush: true });
  return [{ who: girl, text: "さ、さむい…", at: 0.4, size: 40 }];
});
// 4 intro — Mio's papa: hands like ice
S(c0(Ls("intro")), "house", "morning", 42, F(papa, { d: 4.6, d1: 4.0, yaw: 0.25, dy: 0.3, ly: -1.0 }), (lt) => {
  put(papa, "house", 2.0, 0, 5.4, Math.PI * 0.9); idle(papa, lt); hand2(papa, -0.9); icy(papa, 0); papa.face({ eyes: "happy", mouth: "smile" });
});
S(c0(k("intro", "氷")), "house", "morning", 34, F(papa, { d: 3.6, d1: 3.1, yaw: 0.4, dy: -0.4, ly: -1.6 }), (lt) => {
  put(papa, "house", 2.0, 0, 5.4, Math.PI * 0.9); hand2(papa, -0.9); icy(papa, 0); papa.face({ eyes: "happy", mouth: "smile" });
});
// 5 run — Mio runs away when he reaches for her hand
S(c0(Ls("run")), "street", "day", 42, C("street", [11.0, 4.6, 12.6], [11.0, 3.0, 2.4], [11.8, 4.4, 12.0], [11.8, 3.0, 2.4]), (lt) => {
  put(papa, "street", 9.6, 0.3, 2.4, Math.PI / 2); idle(papa, lt); icy(papa, 0); const r = eio(seg(lt, 0.6, 1.0)); papa.arms[1].rotation.set(-1.1 * r, 0, -0.1);
  const run = seg(lt, 0.9, 1.6); put(mio, "street", 11.4 + run * 3.4, 0.3, 2.7, Math.PI / 2, 0.72); if (run > 0) walk(mio, lt, 2.2); else idle(mio, lt);
  papa.face({ eyes: "open", mouth: run > 0.2 ? "flat" : "smile" }); mio.face({ eyes: "squint", mouth: "frown" });
});
// 6 cold — "your hands are cold! don't touch me!"
S(c0(Ls("cold")), "street", "day", 40, F(mio, { d: 4.0, d1: 3.5, yaw: 0.4, dy: 0.3, ly: -0.6 }), (lt) => {
  put(mio, "street", 13.0, 0.3, 2.7, -Math.PI / 2 + 0.7, 0.72); put(papa, "street", 9.6, 0.3, 2.4, Math.PI / 2); icy(papa, 0); idle(mio, lt, 2);
  talk(mio, lt, { eyes: "squint", mouth: "frown", brows: "angry" }, "open"); mio.arms[0].rotation.set(-0.2, 0, 0.3); mio.arms[1].rotation.set(-0.2, 0, -0.3);
  return [{ who: mio, text: "パパの手、つめたい！さわらないで！", at: 0.1, size: 34 }];
});
// 7 school — entrance ceremony: she won't hold his hand
S(c0(Ls("school")), "class", "day", 42, C("class", [0.6, 5.2, 4.6], [0.6, 3.2, -3.2], [0.6, 5.0, 4.0], [0.6, 3.2, -3.2]), (lt) => {
  put(papa, "class", -0.8, 0, -3.4, 0.1); put(mio, "class", 1.8, 0, -3.0, -0.1, 0.72); idle(papa, lt); idle(mio, lt, 2); icy(papa, 0);
  papa.arms[0].rotation.set(-0.7, 0, 0.5); mio.arms[0].rotation.set(0.5, 0, 0.1); mio.arms[1].rotation.set(0.5, 0, -0.1);
  papa.face({ eyes: "open", mouth: "smile" }); mio.face({ eyes: "squint", mouth: "flat" });
});
// 8 pocket — papa puts his hands in his pockets and smiles
S(c0(Ls("pocket")), "class", "day", 40, F(papa, { d: 4.2, d1: 3.6, yaw: 0.3, dy: 0.2, ly: -0.8 }), (lt) => {
  put(papa, "class", -0.8, 0, -3.4, 0.1); put(mio, "class", 1.8, 0, -3.0, -0.1, 0.72); icy(papa, 0); const u = eio(seg(lt, 0.3, 0.8));
  papa.arms[0].rotation.set(-0.7 * (1 - u) + 0.25 * u, 0, 0.5 * (1 - u) + 0.12 * u); papa.arms[1].rotation.set(0.25 * u, 0, -0.12 * u); papa.extras.ice.gs.forEach((g) => (g.visible = u < 0.6));
  papa.face({ eyes: u > 0.5 ? "happy" : "open", mouth: "smile", brows: u > 0.5 ? "sad" : "none" });
});
// 9 warm — Mio is always toasty, even in winter
S(c0(Ls("warm")), "street", "day", 42, F(mio, { d: 4.4, d1: 3.8, yaw: -0.3, dy: 0.3, ly: -0.6 }), (lt) => {
  snowT(lt + 9); B.snow.visible = true; put(mio, "street", 11.0, 0.3, 2.6, 0.2, 0.72); idle(mio, lt, 2); warmOn(mio); mio.face({ eyes: "happy", mouth: "grin", blush: true });
  put(kidA, "street", 8.8, 0.3, 2.4, 0.5, 0.72); hand2(kidA, -1.2); kidA.root.position.x += Math.sin(lt * 40) * 0.03; kidA.face({ eyes: "closed", mouth: "wobble" });
  return [{ who: mio, text: "ぽかぽか♪", at: 0.4, size: 42 }];
});
// 10 album — one day, Mio finds an old album
const albumSit = (lt) => { sitOn(mioPJ, REF.chairB, Math.PI, 0.72); hand2(mioPJ, -0.95); };
S(c0(Ls("album")), "house", "day", 42, F(mioPJ, { d: 3.8, d1: 3.3, yaw: 1.0, dy: 2.4, ly: -1.8 }), (lt) => {
  albumSit(lt); mioPJ.face({ eyes: "open", mouth: "o", look: [0, -0.4] });
});
// 11 snow — snowy day, a small hospital, newborn Mio
const pageCam = (ph, d = 3.3) => (u) => { const p = new THREE.Vector3(); ph.getWorldPosition(p); return { pos: p.clone().add(V(0, d * (1 - u * 0.15), d * 0.35)), look: p.clone().add(V(0, 0, -0.05)) }; };
S(c0(Ls("snow")), "house", "day", 40, (u) => pageCam(B.ph1)(u), (lt) => { albumSit(lt); });
S(c0(k("snow", "生まれ")), "hosp", "night", 42, F(papaY, { d: 5.6, d1: 5.0, yaw: -0.55, dy: 1.0, ly: -1.0 }), (lt) => {
  flashHosp(lt); icy(papaY, 1); papaY.face({ eyes: "sad", mouth: "flat", brows: "sad" }); B.baby.setFace("sleep");
});
// 12 temp — the thermometer: 34.0℃
S(c0(Ls("temp")), "hosp", "night", 34, (u) => objCam(() => { const p = new THREE.Vector3(); B.thermo.getWorldPosition(p); return p.add(V(0, 1.1, 0)); }, [0.6, 0.3, 1.8], [0, 0, 0], 0.2)(u), (lt) => {
  flashHosp(lt); icy(papaY, 1); const bp = new THREE.Vector3(); B.baby.getWorldPosition(bp); B.thermo.visible = true; B.thermo.position.copy(SETS.hosp.worldToLocal(bp.add(V(0.2, 0.6, 1.2))));
});
// 13 hug — papa held her all night
S(c0(Ls("hug")), "hosp", "night", 42, F(papaY, { d: 4.6, d1: 4.0, yaw: -0.3, dy: 0.6, ly: -1.2 }), (lt) => {
  flashHosp(lt); const u = eio(seg(lt, 0.2, 3.5)); icy(papaY, 1 - u * 0.0); papaY.extras.ice.gs.forEach((g) => (g.visible = false)); papaY.face({ eyes: "closed", mouth: "smile" }); B.baby.setFace("sleep");
  papaY.neck.rotation.x = 0.3; warmOn(papaY, false);
});
S(c0(k("hug", "一晩中")), "hosp", "morning", 40, F(papaY, { d: 4.0, d1: 3.5, yaw: -0.5, dy: 0.2, ly: -1.5 }), (lt) => {
  flashHosp(lt + 4); papaY.face({ eyes: "closed", mouth: "smile" }); papaY.neck.rotation.x = 0.35; B.baby.setFace(lt > 1.0 ? "laugh" : "sleep");
});
// 14 since — from that day, his hands never warmed again
S(c0(Ls("since")), "hosp", "morning", 36, (u) => objCam(() => handW(papaY, 0), [-1.6, 1.6, 3.8], [0.4, 0.1, 0])(u), (lt) => {
  flashHosp(lt + 6); const u = eio(seg(lt, 0.5, 1.6)); icy(papaY, 1 - u); papaY.extras.ice.gs.forEach((g) => (g.visible = u > 0.1));
});
S(c0(k("since", "二度と")), "house", "night", 40, F(papa, { d: 4.4, d1: 3.8, yaw: -0.3, dy: 0.2, ly: -0.8 }), (lt) => {
  sitOn(papa, REF.chairA, 0); hand2(papa, -0.95); icy(papa, 0); papa.face({ eyes: "open", mouth: "smile" }); papa.arms[0].rotation.x = -0.95 + Math.sin(lt * 2) * 0.05;
});
// 15 all — all of Mio's warmth was papa's warmth
S(c0(Ls("all")), "house", "day", 40, F(mioPJ, { d: 3.8, d1: 3.2, yaw: 0.3, dy: 0.3, ly: -0.6 }), (lt) => {
  albumSit(lt); warmOn(mioPJ); mioPJ.face({ eyes: "sad", mouth: "wobble", brows: "sad", tears: 0.4 + eio(seg(lt, 0, 2)) * 0.6 }); mioPJ.arms[0].rotation.set(-2.2, 0, 0.5);
});
S(c0(k("all", "パパの")), "house", "day", 34, (u) => pageCam(B.ph2, 3.4)(u), (lt) => { albumSit(lt); });
// 16 hold — that night Mio wraps papa's cold hands in both of hers
const holdPose = (lt, melt) => { put(papa, "bed", 3.6, 0, -2.0, -Math.PI / 2); papa.arms[0].rotation.set(-0.85, 0, 0.12); papa.arms[1].rotation.set(-0.85, 0, -0.12); icy(papa, melt); papa.extras.ice.gs.forEach((g) => (g.visible = melt < 1));
  put(mioPJ, "bed", 1.3, 0, -2.0, Math.PI / 2, 0.72); mioPJ.arms[0].rotation.set(-1.45, 0, -0.3); mioPJ.arms[1].rotation.set(-1.45, 0, 0.3); warmOn(mioPJ); };
const hands = () => handW(papa, 1).lerp(handW(papa, 0), 0.5);
S(c0(Ls("hold")), "bed", "night", 42, C("bed", [2.4, 4.2, 7.4], [2.4, 2.8, -2.0], [2.4, 4.0, 6.6], [2.4, 2.8, -2.0]), (lt) => {
  holdPose(lt, 0); papa.face({ eyes: "wide", mouth: "o" }); mioPJ.face({ eyes: "closed", mouth: "smile" });
});
S(c0(k("hold", "両手")), "bed", "night", 34, (u) => objCam(hands, [-0.8, 1.0, 2.8], [0, 0, 0])(u), (lt) => {
  holdPose(lt + 2, 0); papa.face({ eyes: "wide", mouth: "o" }); mioPJ.face({ eyes: "closed", mouth: "smile" });
});
// 17 turn — "it's Mio's turn"
S(c0(Ls("turn")), "bed", "night", 40, C("bed", [2.8, 3.9, 3.2], [1.5, 3.1, -2.0], [2.6, 3.8, 2.6], [1.5, 3.1, -2.0]), (lt) => {
  holdPose(lt + 3, 0.2); mioPJ.root.rotation.y = Math.PI / 2 - 0.6; mioPJ.face({ eyes: "happy", mouth: "smile", tears: 0.3 });
  return [{ who: mioPJ, text: "ミオの番だよ", at: 0.05, size: 40 }];
});
// 18 end — his fingertips warm up a little; slow pull back
S(c0(Ls("end")), "bed", "night", 34, C("bed", [2.6, 3.9, 4.4], [2.4, 2.7, -2.0], [2.5, 3.8, 3.6], [2.4, 2.7, -2.0]), (lt) => {
  const m = 0.2 + eio(seg(lt, 0.3, 2.0)) * 0.55; holdPose(lt + 4, m); papa.face({ eyes: "sad", mouth: "smile", tears: 0.5 }); mioPJ.face({ eyes: "closed", mouth: "smile" });
});
S(c0(Ls("end")) + 2.2, "bed", "night", 42, C("bed", [2.0, 3.8, 3.2], [2.4, 2.9, -2.0], [2.8, 6.6, 7.6], [2.4, 2.6, -2.2]), (lt) => {
  holdPose(lt + 6, 0.75); papa.face({ eyes: "happy", mouth: "smile", tears: 0.5 }); mioPJ.face({ eyes: "closed", mouth: "smile" });
});

// ---------------- start ----------------
start(CH, { board: ["入学式", "ご入学", "おめでとう"], classPlate: "1年2組", bedName: "ミオ", bedColor: "#ffb3c6", bedWall: "#fff0f3", bedCurtain: "#ffc2d1", bedNameColor: "#e05780",
  familyPic: (g, w, h) => { g.fillStyle = "#ffe5ec"; g.fillRect(0, 0, w, h); } },
  { build,
    before: () => { for (const c of CH) { c.lying = false; if (c.extras.aura) c.extras.aura.visible = false; if (c.extras.ice) c.extras.ice.set(0); }
      B.snow.visible = false; B.heat.visible = false; B.baby.visible = false; B.thermo.visible = false; REF.hblanket.visible = true; if (REF.car) REF.car.visible = false; },
  });
