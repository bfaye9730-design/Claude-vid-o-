// Helpers, cartoon faces and R6 blocky avatars. Everything is a pure function of time.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, d) => clamp((t - a) / d, 0, 1);
export const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const eout = (u) => 1 - Math.pow(1 - u, 3);
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const matCache = new Map();
export function std(c, o = {}) {
  const k = c + JSON.stringify(o);
  if (!o.noCache && matCache.has(k)) return matCache.get(k);
  const { noCache, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, ...rest });
  if (!noCache) matCache.set(k, m);
  return m;
}
export function ctex(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.userData.canvas = c;
  return t;
}
export function tmat(w, h, draw, o = {}) { const { rep, ...rest } = o; return new THREE.MeshStandardMaterial({ map: ctex(w, h, draw, rep), roughness: 0.7, ...rest }); }
function shadowed(m) { m.castShadow = true; m.receiveShadow = true; return m; }
export function rbox(w, h, d, mat, r = 0.1) { return shadowed(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), mat)); }
export function box(w, h, d, mat) { return shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); }
export function cyl(rt, rb, h, mat, s = 24) { return shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), mat)); }
export function sph(r, mat, s = 24) { return shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.round(s * 0.7)), mat)); }
export function at(o, x, y, z, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
export function add(p, ...cs) { for (const c of cs) p.add(c); return p; }
function shade(hex, k) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return "#" + c.getHexString(); }

// ---------------- cartoon faces ----------------
// e = { eyes: open|wide|happy|closed|sad|squint|angry, mouth: smile|grin|open|o|frown|flat|wobble|smirk|talk, brows: none|sad|angry|up, tears, blush, look:[x,y] }
function drawFace(g, W, H, e) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, ey = H * 0.42, dx = 92;
  const look = e.look || [0, 0];
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#151515"; g.lineWidth = 9;
  if (e.blush) { g.fillStyle = "rgba(255,90,120,0.5)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 150, ey + 100, 44, 22, 0, 0, Math.PI * 2); g.fill(); } }
  for (const s of [-1, 1]) {
    const x = cx + s * dx, kind = e.eyes || "open";
    if (kind === "happy") { g.beginPath(); g.arc(x, ey + 22, 38, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (kind === "closed") { g.beginPath(); g.arc(x, ey - 8, 38, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); continue; }
    if (kind === "cool") continue; // sunglasses cover the eyes
    const rx = kind === "wide" ? 50 : 40, ry = kind === "wide" ? 60 : kind === "squint" || kind === "angry" ? 22 : 50;
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    const pr = kind === "wide" ? 16 : 27;
    const px = x + look[0] * 14 + s * (kind === "wide" ? 0 : 4), py = ey + look[1] * 14 + (kind === "squint" || kind === "angry" ? 0 : 6);
    g.fillStyle = "#151515"; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(px - 8, py - 9, 7, 0, Math.PI * 2); g.fill();
  }
  const br = e.brows || (e.eyes === "sad" ? "sad" : e.eyes === "angry" ? "angry" : "none");
  if (br !== "none") {
    g.lineWidth = 12;
    for (const s of [-1, 1]) {
      const x = cx + s * dx, y = ey - 84;
      const tilt = br === "sad" ? -s * 16 : br === "angry" ? s * 20 : 0, up = br === "up" ? -16 : 0;
      g.beginPath(); g.moveTo(x - 40, y + up + tilt); g.lineTo(x + 40, y + up - tilt); g.stroke();
    }
    g.lineWidth = 9;
  }
  const my = H * 0.78, m = e.mouth || "smile";
  g.lineWidth = 10;
  if (m === "smile") { g.beginPath(); g.arc(cx, my - 46, 52, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (m === "smirk") { g.beginPath(); g.moveTo(cx - 40, my); g.quadraticCurveTo(cx + 10, my + 14, cx + 48, my - 16); g.stroke(); }
  else if (m === "frown") { g.beginPath(); g.arc(cx, my + 40, 46, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (m === "flat") { g.beginPath(); g.moveTo(cx - 34, my); g.lineTo(cx + 34, my); g.stroke(); }
  else if (m === "wobble") { g.beginPath(); g.moveTo(cx - 46, my); for (let i = 0; i <= 8; i++) g.lineTo(cx - 46 + i * 11.5, my + (i % 2 ? -8 : 8)); g.stroke(); }
  else if (m === "o") { g.fillStyle = "#2a0a0a"; g.beginPath(); g.ellipse(cx, my, 20, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else {
    const w = m === "grin" ? 78 : m === "talk" ? 40 : 46, h = m === "grin" ? 50 : m === "talk" ? 30 : 60;
    g.fillStyle = "#3a0d12"; g.beginPath();
    if (m === "grin") { g.moveTo(cx - w, my - h * 0.35); g.quadraticCurveTo(cx, my - h * 0.55, cx + w, my - h * 0.35); g.quadraticCurveTo(cx + w * 0.8, my + h, cx, my + h); g.quadraticCurveTo(cx - w * 0.8, my + h, cx - w, my - h * 0.35); }
    else g.ellipse(cx, my + 4, w, h / 2 + 6, 0, 0, Math.PI * 2);
    g.closePath(); g.fill();
    g.save(); g.clip();
    if (m === "grin") { g.fillStyle = "#fff"; g.fillRect(cx - w, my - h * 0.6, w * 2, h * 0.45); }
    g.fillStyle = "#e0506a"; g.beginPath(); g.ellipse(cx, my + h * 0.55, w * 0.6, h * 0.35, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.stroke();
  }
  if (e.tears) {
    g.fillStyle = "rgba(90,180,255,0.85)";
    for (const s of [-1, 1]) { const x = cx + s * dx + s * 10; g.beginPath(); g.arc(x, ey + 50 + 90 * e.tears, 14, 0, Math.PI * 2); g.fill(); g.fillRect(x - 10, ey + 40, 20, 90 * e.tears); }
  }
  if (e.sweat) { g.fillStyle = "rgba(120,200,255,0.9)"; g.beginPath(); g.moveTo(cx + 190, ey - 70); g.quadraticCurveTo(cx + 215, ey - 20, cx + 190, ey - 10); g.quadraticCurveTo(cx + 165, ey - 20, cx + 190, ey - 70); g.fill(); }
}
const faceCache = new Map();
export function faceTex(e) {
  const k = JSON.stringify(e);
  if (!faceCache.has(k)) faceCache.set(k, ctex(1024, 480, (g, w, h) => drawFace(g, w, h, e)));
  return faceCache.get(k);
}
export function faceImage(e, size = 512) { // standalone face for screens
  return ctex(size, size, (g, w, h) => {
    g.save(); g.translate(0, h * 0.3); g.scale(w / 1024, w / 1024); drawFace(g, 1024, 480, e); g.restore();
    g.globalCompositeOperation = "destination-over"; g.fillStyle = "#f2c8a0"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
  });
}

// ---------------- clothing textures ----------------
const plastic = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0, ...o });
function shirtTex(base, draw) {
  return ctex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.12)"); gr.addColorStop(0.15, "rgba(0,0,0,0)"); gr.addColorStop(0.85, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.12)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, h - 14, w, 14);
    g.fillStyle = shade(base, -0.1); g.beginPath(); g.ellipse(w / 2, -6, 62, 40, 0, 0, Math.PI); g.fill();
    draw && draw(g, w, h);
  });
}
function plainTex(base, hem) {
  return ctex(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.1)"); gr.addColorStop(0.2, "rgba(0,0,0,0)"); gr.addColorStop(0.8, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.1)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (hem) { g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, h - 10, w, 10); }
  });
}
function pantsTex(base, front) {
  return ctex(128, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0, w, 16);
    if (front) { g.strokeStyle = "rgba(255,255,255,0.2)"; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 22); g.quadraticCurveTo(50, 40, 52, 80); g.stroke(); }
    g.strokeStyle = "rgba(255,220,150,0.35)"; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(w - 14, 20); g.lineTo(w - 14, h); g.stroke();
  });
}

// ---------------- R6 avatar ----------------
// o = { skin, shirtColor, shirt(g,w,h), sleeves, pants, shoes, hair: short|long|spiky|bun|none, hairColor, hat(head,HH), seed }
export function makeChar(o = {}) {
  const root = new THREE.Group();
  const skinBase = new THREE.Color(o.skin || "#f2c8a0");
  const skin = plastic(skinBase.clone(), { roughness: 0.5 });
  const sc = o.shirtColor || "#4a7bd8";
  const sSide = new THREE.MeshStandardMaterial({ map: plainTex(sc, true), roughness: 0.65 });
  const sFront = new THREE.MeshStandardMaterial({ map: shirtTex(sc, o.shirt), roughness: 0.65 });
  const sBack = new THREE.MeshStandardMaterial({ map: shirtTex(sc, o.shirtBack), roughness: 0.65 });
  const sTop = plastic(shade(sc, -0.04), { roughness: 0.65 });
  const pc = o.pants || "#2c3e63";
  const pF = new THREE.MeshStandardMaterial({ map: pantsTex(pc, true), roughness: 0.7 });
  const pS = new THREE.MeshStandardMaterial({ map: pantsTex(pc, false), roughness: 0.7 });
  const pT = plastic(pc, { roughness: 0.7 });
  const shoeM = plastic(o.shoes || "#2a2a2e", { roughness: 0.35 }), soleM = plastic("#f4f4f4");

  const hips = new THREE.Group(); hips.position.y = 2; root.add(hips);
  const torso = rbox(2, 2, 1, [sSide, sSide, sTop, sTop, sFront, sBack], 0.14); torso.position.y = 1; hips.add(torso);
  const legs = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 0.5, 0, 0); hips.add(p);
    const l = rbox(0.98, 1.62, 0.98, [pS, pS, pT, pT, pF, pS], 0.12); l.position.y = -0.81; p.add(l);
    const shoe = rbox(1.0, 0.42, 1.08, shoeM, 0.14); shoe.position.set(0, -1.79, 0.04); p.add(shoe);
    const sole = rbox(1.02, 0.1, 1.1, soleM, 0.04); sole.position.set(0, -1.96, 0.04); p.add(sole);
    legs.push(p);
  }
  const arms = [];
  const sl = o.sleeves === "short" ? 0.85 : 1.7;
  const sleeveM = new THREE.MeshStandardMaterial({ map: plainTex(sc, true), roughness: 0.65 });
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 1.5, 1.9, 0); hips.add(p);
    const sv = rbox(0.98, sl, 0.98, sleeveM, 0.13); sv.position.y = 0.08 - sl / 2; p.add(sv);
    const hl = 2 - sl; const hd = rbox(0.9, hl + 0.08, 0.9, skin, 0.14); hd.position.y = 0.08 - sl - hl / 2 + 0.04; p.add(hd);
    arms.push(p);
  }
  const neck = new THREE.Group(); neck.position.y = 2; hips.add(neck);
  const head = new THREE.Group(); head.position.y = 0.04; neck.add(head);
  const R = 0.64, HH = 1.22, rr = 0.24, prof = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); prof.push(new THREE.Vector2(R - rr + Math.cos(a) * rr, rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); prof.push(new THREE.Vector2(R - rr + Math.cos(a) * rr, HH - rr + Math.sin(a) * rr)); }
  prof.push(new THREE.Vector2(0, HH));
  const hm = shadowed(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), skin)); head.add(hm);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex({}), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const fm = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, HH - 2 * rr + 0.1, 40, 1, true, -Math.PI / 2, Math.PI), faceMat);
  fm.position.y = HH / 2; head.add(fm);

  // hair: smooth sculpted shell (Roblox accessory style)
  const hairM = plastic(o.hairColor || "#3b2414", { roughness: 0.5 });
  const H = o.hair || "short";
  if (H !== "none") {
    const cap = sph(1, hairM, 32); cap.scale.set(0.69, 0.42, 0.7); cap.position.set(0, HH - 0.08, -0.03); head.add(cap);
    if (H === "short" || H === "spiky") { const b = rbox(1.32, 0.5, 0.42, hairM, 0.18); b.position.set(0, HH - 0.12, -0.42); head.add(b); const f = rbox(1.2, 0.22, 0.3, hairM, 0.1); f.position.set(0, HH - 0.02, 0.5); f.rotation.x = -0.35; head.add(f); }
    if (H === "spiky") for (let i = 0; i < 6; i++) { const a = -1 + (2 * i) / 5; const c = cyl(0, 0.2, 0.5, hairM, 12); c.position.set(Math.sin(a) * 0.4, HH + 0.22, Math.cos(a) * 0.25); c.rotation.set(0.5 + Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.6); head.add(c); }
    if (H === "long") { const b = rbox(1.36, 1.6, 0.5, hairM, 0.22); b.position.set(0, 0.45, -0.42); head.add(b); for (const s of [-1, 1]) { const sd = rbox(0.3, 1.2, 0.9, hairM, 0.14); sd.position.set(s * 0.64, 0.6, -0.05); head.add(sd); } }
    if (H === "bun") { const b = sph(0.36, hairM); b.position.set(0, HH + 0.3, -0.3); head.add(b); }
  }
  if (o.hat) o.hat(head, HH);
  if (o.glasses) {
    const gm = plastic("#111", { roughness: 0.15, metalness: 0.4 });
    const gl = rbox(1.3, 0.34, 0.12, gm, 0.08); gl.position.set(0, 0.68, 0.64); head.add(gl);
  }
  const ch = { root, hips, torso, legs, arms, neck, head, skin, skinBase, faceMat, faceKey: "", o, extras: {} };
  ch.face = (e) => { const k = JSON.stringify(e); if (k !== ch.faceKey) { ch.faceKey = k; faceMat.map = faceTex(e); faceMat.needsUpdate = true; } };
  ch.reset = () => {
    root.visible = true; root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1);
    hips.position.set(0, 2, 0); hips.rotation.set(0, 0, 0);
    for (const p of [...arms, ...legs]) p.rotation.set(0, 0, 0);
    neck.rotation.set(0, 0, 0); ch.face({});
    for (const k in ch.extras) ch.extras[k].visible = false;
  };
  return ch;
}

// ---------------- poses ----------------
export function idle(ch, t, amp = 1) {
  ch.hips.position.y = 2 + Math.sin(t * 2.2) * 0.025 * amp;
  ch.arms[0].rotation.z = -0.06 - Math.sin(t * 2.2) * 0.03 * amp; ch.arms[1].rotation.z = 0.06 + Math.sin(t * 2.2) * 0.03 * amp;
  ch.neck.rotation.y = Math.sin(t * 0.9) * 0.08 * amp; ch.neck.rotation.x = Math.sin(t * 1.3) * 0.04 * amp;
}
export function walk(ch, t, speed = 1) {
  const p = t * 7 * speed, a = Math.sin(p) * 0.6;
  ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a * 0.9; ch.arms[1].rotation.x = a * 0.9;
  ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.08;
}
export function run(ch, t) {
  const p = t * 12, a = Math.sin(p) * 0.95;
  ch.legs[0].rotation.x = a; ch.legs[1].rotation.x = -a; ch.arms[0].rotation.x = -a; ch.arms[1].rotation.x = a;
  ch.hips.position.y = 2 + Math.abs(Math.cos(p)) * 0.2; ch.hips.rotation.x = 0.12;
}
export function talk(ch, t, base = {}, open = "talk") { ch.face({ ...base, mouth: Math.sin(t * 22) > -0.1 ? open : base.mouth || "smile" }); }
export function wave(ch, t, side = 1) { const a = ch.arms[side]; a.rotation.z = (side ? 1 : -1) * (2.6 + Math.sin(t * 9) * 0.35); }
export function point(ch, side = 1, up = 1.4) { ch.arms[side].rotation.x = -up; }
export function climb(ch, t) {
  const p = t * 6;
  ch.arms[0].rotation.x = -2.6 + Math.sin(p) * 0.5; ch.arms[1].rotation.x = -2.6 - Math.sin(p) * 0.5;
  ch.legs[0].rotation.x = -0.6 - Math.sin(p) * 0.5; ch.legs[1].rotation.x = -0.6 + Math.sin(p) * 0.5;
  ch.hips.position.y = 2 + Math.abs(Math.sin(p)) * 0.1;
}
export function shiver(ch, t, k = 1) { ch.root.position.x += Math.sin(t * 70) * 0.04 * k; ch.arms[0].rotation.z = -0.35; ch.arms[1].rotation.z = 0.35; }
