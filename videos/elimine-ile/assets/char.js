// R6 avatar v2 (kit) — Roblox-like proportions, smooth plastic, sculpted shell hair, clothing textures.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/RoundedBoxGeometry.js";
import { faceTex, clamp, lerp } from "./sb.js";

const plastic = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0, envMapIntensity: 0.6, ...o });
const geoCache = new Map();
function rbg(w, h, d, r, s) { const k = [w, h, d, r, s].join(); if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, s, r)); return geoCache.get(k); }
function rb(w, h, d, m, r = 0.12, s = 4) { const x = new THREE.Mesh(rbg(w, h, d, r, s), m); x.castShadow = x.receiveShadow = true; return x; }
function cv(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function shade(hex, k) { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return "#" + c.getHexString(); }

function shirtTex(base, draw, opts = {}) {
  return cv(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.10)"); gr.addColorStop(0.15, "rgba(0,0,0,0)"); gr.addColorStop(0.85, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.10)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 3;
    for (const [x0, y0, x1, y1] of [[60, 150, 90, 230], [190, 160, 170, 235], [120, 200, 135, 250]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, h - 14, w, 14);
    if (opts.collar !== false) { g.fillStyle = shade(base, -0.12); g.beginPath(); g.ellipse(w / 2, -6, 62, 40, 0, 0, Math.PI); g.fill(); }
    draw && draw(g, w, h);
  });
}
function plainTex(base, opts = {}) {
  return cv(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.08)"); gr.addColorStop(0.2, "rgba(0,0,0,0)"); gr.addColorStop(0.8, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.08)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (opts.hem) { g.fillStyle = "rgba(0,0,0,0.14)"; g.fillRect(0, h - 10, w, 10); }
    if (opts.cuff) { g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, h - 12, w, 6); }
  });
}
function pantsTex(base, front) {
  return cv(128, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(0, 0, w, 16);
    if (front) { g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 22); g.quadraticCurveTo(50, 40, 52, 80); g.stroke(); g.strokeStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.moveTo(w / 2, 120); g.lineTo(w / 2, 240); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "rgba(0,0,0,0.12)"); gr.addColorStop(0.25, "rgba(0,0,0,0)"); gr.addColorStop(0.75, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.12)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const STYLES = {
  long: { L: (a) => { const f = Math.abs(a); return lerp(0.1 + 0.05 * Math.sin(a * 9) + (a > 0 ? 0.06 : 0), 1.25, ss(0.75, 1.25, f)) + 0.55 * ss(1.6, 2.8, f); }, flare: (a) => 0.16 * ss(1.0, 2.4, Math.abs(a)), grooves: 0.014 },
  pigtails: { L: (a) => { const f = Math.abs(a); return lerp(0.12 + 0.05 * Math.sin(a * 10) + (a < 0 ? 0.05 : 0), 0.5, ss(0.75, 1.3, f)); }, flare: () => 0, grooves: 0.012 },
  short: { L: (a) => { const f = Math.abs(a); return lerp(0.1 + 0.04 * Math.sin(a * 11), 0.55, ss(0.8, 1.4, f)); }, flare: () => 0.02, grooves: 0.014 },
  spiky: { L: (a) => { const f = Math.abs(a); return lerp(0.12 + 0.06 * Math.abs(Math.sin(a * 8)), 0.5, ss(0.8, 1.4, f)); }, flare: () => 0.02, grooves: 0.018 },
  curly: { L: (a) => { const f = Math.abs(a); return lerp(0.12, 0.6, ss(0.8, 1.4, f)); }, flare: () => 0.06, grooves: 0, bumps: 0.07 },
  bun: { L: (a) => { const f = Math.abs(a); return lerp(-0.06, 0.55, ss(0.7, 1.4, f)); }, flare: () => 0, grooves: 0.01 },
  slick: { L: (a) => { const f = Math.abs(a); return lerp(-0.02, 0.5, ss(0.8, 1.4, f)); }, flare: () => 0, grooves: 0.008 },
};
const hairGeo = new Map();
function hairShell(H, lite) {
  const k = H + lite; if (hairGeo.has(k)) return hairGeo.get(k);
  const S = STYLES[H];
  const capY = 1.0, Rc = 0.745, Hc = 0.5;
  const g = lite ? new THREE.SphereGeometry(1, 56, 36) : new THREE.SphereGeometry(1, 120, 80), pa = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) {
    v.fromBufferAttribute(pa, i);
    const a = Math.atan2(v.x, v.z), el = Math.asin(clamp(v.y, -1, 1)), dirx = Math.sin(a), dirz = Math.cos(a);
    let rad, y;
    const gr = S.grooves * Math.sin(a * 18) * (v.y < 0.7 ? 1 : 0.4);
    const bump = S.bumps ? S.bumps * Math.max(0, Math.sin(a * 7) * Math.sin(el * 7 + 1)) : 0;
    if (el >= 0) { rad = Math.cos(el) * (Rc + gr + bump); y = capY + Math.sin(el) * (Hc + bump * 0.6); }
    else {
      const t = -el / (Math.PI / 2), Lh = Math.max(0.04, S.L(a));
      const tt = Math.min(t / 0.82, 1);
      y = capY - tt * Lh - Math.max(0, t - 0.82) / 0.18 * 0.05;
      rad = (Rc + gr + bump + S.flare(a) * tt) * (t < 0.82 ? 1 : 1 - Math.pow((t - 0.82) / 0.18, 2));
    }
    pa.setXYZ(i, dirx * rad, y, dirz * rad);
  }
  g.computeVertexNormals(); hairGeo.set(k, g); return g;
}
let headGeo = null, faceGeo = null;
const R = 0.64, HH = 1.22, rr = 0.24;
function headGeos() {
  if (headGeo) return;
  const prof = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); prof.push(new THREE.Vector2(R - rr + Math.cos(a) * rr, rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); prof.push(new THREE.Vector2(R - rr + Math.cos(a) * rr, HH - rr + Math.sin(a) * rr)); }
  prof.push(new THREE.Vector2(0, HH));
  headGeo = new THREE.LatheGeometry(prof, 48);
  faceGeo = new THREE.CylinderGeometry(R + 0.004, R + 0.004, HH - 2 * rr + 0.1, 48, 1, true, -Math.PI / 2, Math.PI);
}

// o = { skin, shirtColor, shirt(g,w,h), sleeves, pants, shoes, hair, hairColor, bow, lashes, glasses, hat(head), lite }
export function makeChar(o) {
  headGeos();
  const lite = !!o.lite, sg = lite ? 2 : 4;
  const root = new THREE.Group();
  const skinBase = new THREE.Color(o.skin || "#f2c8a0");
  const skin = plastic(skinBase.clone(), { roughness: 0.5 });
  const sc = o.shirtColor || "#4a7bd8";
  const shirtSide = new THREE.MeshStandardMaterial({ map: plainTex(sc, { hem: true }), roughness: 0.6 });
  const shirtFront = new THREE.MeshStandardMaterial({ map: shirtTex(sc, o.shirt), roughness: 0.6 });
  const shirtBack = new THREE.MeshStandardMaterial({ map: shirtTex(sc, null, { collar: true }), roughness: 0.6 });
  const shirtTop = plastic(shade(sc, -0.04), { roughness: 0.6 });
  const sleeveM = o.sleeveColor ? new THREE.MeshStandardMaterial({ map: plainTex(o.sleeveColor, { cuff: true }), roughness: 0.6 }) : new THREE.MeshStandardMaterial({ map: plainTex(sc, { cuff: true }), roughness: 0.6 });
  const pc = o.pants || "#2c3e63";
  const pantsFront = new THREE.MeshStandardMaterial({ map: pantsTex(pc, true), roughness: 0.65 });
  const pantsSide = new THREE.MeshStandardMaterial({ map: pantsTex(pc, false), roughness: 0.65 });
  const pantsTop = plastic(pc, { roughness: 0.65 });
  const shoeM = plastic(o.shoes || "#2a2a2e", { roughness: 0.35 });
  const soleM = plastic("#f4f4f4", { roughness: 0.5 });

  const hips = new THREE.Group(); hips.position.y = 2; root.add(hips);
  const torso = rb(2, 2, 1, [shirtSide, shirtSide, shirtTop, shirtTop, shirtFront, shirtBack], 0.14, sg); torso.position.y = 1; hips.add(torso);
  const legs = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 0.5, 0, 0); hips.add(p);
    const l = rb(0.98, 1.62, 0.98, [pantsSide, pantsSide, pantsTop, pantsTop, pantsFront, pantsSide], 0.12, sg); l.position.y = -0.81; p.add(l);
    const shoe = rb(1.0, 0.42, 1.08, shoeM, 0.14, sg); shoe.position.set(0, -1.79, 0.04); p.add(shoe);
    const sole = rb(1.02, 0.1, 1.1, soleM, 0.04, 2); sole.position.set(0, -1.96, 0.04); p.add(sole);
    legs.push(p);
  }
  const arms = [], hands = [];
  const sleeveLen = o.sleeves === "short" ? 0.85 : 1.7;
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 1.5, 1.9, 0); hips.add(p);
    const sl = rb(0.98, sleeveLen, 0.98, sleeveM, 0.13, sg); sl.position.y = 0.08 - sleeveLen / 2; p.add(sl);
    const hl = 2 - sleeveLen; const hd = rb(0.9, hl + 0.08, 0.9, skin, 0.14, sg); hd.position.y = 0.08 - sleeveLen - hl / 2 + 0.04; p.add(hd);
    const hand = new THREE.Group(); hand.position.y = -1.85; p.add(hand); hands.push(hand);
    arms.push(p);
  }
  const neck = new THREE.Group(); neck.position.y = 2; hips.add(neck);
  const head = new THREE.Group(); head.position.y = 0.04; neck.add(head);
  const hm = new THREE.Mesh(headGeo, skin); hm.castShadow = hm.receiveShadow = true; head.add(hm);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex({}), emissive: "#ffffff", emissiveMap: faceTex({}), emissiveIntensity: 0.3, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const fm = new THREE.Mesh(faceGeo, faceMat); fm.position.y = HH / 2; head.add(fm);

  const hc = o.hairColor || "#3b2414";
  const hairM = new THREE.MeshStandardMaterial({ color: hc, roughness: 0.5, metalness: 0 });
  const hair = new THREE.Group(); head.add(hair);
  const H = o.hair || "short";
  if (STYLES[H]) { const m = new THREE.Mesh(hairShell(H, lite), hairM); m.castShadow = true; hair.add(m); }
  if (H === "pigtails") {
    const bm = plastic(o.bow || "#ff4f9a");
    for (const s of [-1, 1]) {
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 18), hairM);
      const pp = tail.geometry.attributes.position; const q = new THREE.Vector3();
      for (let i = 0; i < pp.count; i++) { q.fromBufferAttribute(pp, i); const k = (q.y + 0.3) / 0.6; pp.setXYZ(i, q.x * (0.75 + 0.35 * Math.sin(k * Math.PI)), q.y * 1.9, q.z * (0.75 + 0.35 * Math.sin(k * Math.PI))); }
      tail.geometry.computeVertexNormals(); tail.position.set(s * 0.98, 0.72, -0.12); tail.rotation.z = s * 0.35; tail.castShadow = true; hair.add(tail);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.06, 10, 20), bm); tie.position.set(s * 0.8, 1.12, -0.12); tie.rotation.set(0, Math.PI / 2, s * 0.35); hair.add(tie);
      for (const t of [-1, 1]) { const cn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bm); cn.scale.set(1.5, 1, 0.6); cn.position.set(s * 0.8, 1.22, -0.12 + t * 0.2); cn.rotation.y = Math.PI / 2; hair.add(cn); }
    }
  } else if (H === "spiky") {
    for (let i = 0; i < 7; i++) {
      const a = -1.1 + (2.2 * i) / 6;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 20), hairM); sp.castShadow = true;
      sp.position.set(Math.sin(a) * 0.42, 1.48 - Math.abs(a) * 0.08, Math.cos(a) * 0.3);
      sp.rotation.set(0.5 + Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.6); hair.add(sp);
    }
  } else if (H === "bun") {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), hairM); bun.position.set(0, 1.5, -0.45); bun.castShadow = true; hair.add(bun);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 28), plastic(shade(hc, -0.08))); ring.position.set(0, 1.42, -0.38); ring.rotation.x = 1.2; hair.add(ring);
  }
  if (o.glasses) {
    const gm = plastic("#1a1a1a", { roughness: 0.3 });
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 10, 28), gm); t.position.set(s * 0.24, 0.72, 0.68); hair.add(t); }
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8), gm); br.rotation.z = Math.PI / 2; br.position.set(0, 0.74, 0.69); hair.add(br);
  }
  if (o.hat) o.hat(head, hair);
  if (o.extra) o.extra(torso);
  root.traverse((m) => { if (m.isMesh) m.castShadow = true; });

  const ch = { root, hips, torso, legs, arms, hands, neck, head, skin, skinBase, faceMat, faceKey: "", o, extras: {}, scale: 1 };
  ch.face = (e) => { const k = JSON.stringify(e); if (k !== ch.faceKey) { ch.faceKey = k; faceMat.map = faceMat.emissiveMap = faceTex({ lashes: o.lashes, ...e }); faceMat.needsUpdate = true; } };
  ch.reset = () => {
    root.visible = true; root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1); ch.scale = 1;
    hips.position.set(0, 2, 0); hips.rotation.set(0, 0, 0);
    for (const p of [...arms, ...legs]) p.rotation.set(0, 0, 0);
    neck.rotation.set(0, 0, 0); ch.face({});
    for (const k in ch.extras) ch.extras[k].visible = false;
  };
  return ch;
}
