// SailorBlox-style engine utilities + cartoon faces (from the kit). Pure function of time.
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
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, metalness: 0, ...rest });
  if (!noCache) matCache.set(k, m);
  return m;
}
export function ctex(w, h, draw, opts = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
  return t;
}
export function rbox(w, h, d, mat, r = 0.08) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function box(w, h, d, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; m.receiveShadow = true; return m; }
export function cyl(rt, rb, h, mat, seg = 32) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; }
export function sph(r, mat, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; return m; }

// ---------------- cartoon faces ----------------
function drawFace(g, W, H, e) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, ey = H * 0.44, dx = 86, lw = 9;
  const look = e.look || [0, 0];
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#111"; g.lineWidth = lw;
  if (e.blush) { g.fillStyle = "rgba(255,90,120,0.55)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 140, ey + 92, 44, 22, 0, 0, Math.PI * 2); g.fill(); } }
  for (const s of [-1, 1]) {
    const x = cx + s * dx;
    const kind = e.eyes || "open";
    if (kind === "happy") { g.beginPath(); g.arc(x, ey + 22, 40, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (kind === "closed") { g.beginPath(); g.arc(x, ey - 10, 40, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); continue; }
    if (kind === "x") { g.lineWidth = 12; g.beginPath(); g.moveTo(x - 30, ey - 30); g.lineTo(x + 30, ey + 30); g.moveTo(x + 30, ey - 30); g.lineTo(x - 30, ey + 30); g.stroke(); g.lineWidth = lw; continue; }
    const rx = kind === "wide" ? 54 : 44, ry = kind === "wide" ? 64 : kind === "squint" ? 22 : 54;
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    const pr = kind === "wide" ? 18 : kind === "squint" ? 20 : 30;
    const px = x + look[0] * 16 + s * (kind === "wide" ? 0 : 4), py = ey + look[1] * 14 + (kind === "squint" ? 0 : 6);
    g.fillStyle = "#111"; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    if (kind === "sparkle") { g.fillStyle = "#fff"; g.beginPath(); g.arc(px - 10, py - 10, 12, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(px + 12, py + 10, 6, 0, Math.PI * 2); g.fill(); }
    else { g.fillStyle = "#fff"; g.beginPath(); g.arc(px - 9, py - 10, 8, 0, Math.PI * 2); g.fill(); }
    if (e.lashes) { g.lineWidth = 8; for (const k of [-0.5, 0, 0.5]) { const a = -Math.PI / 2 + k * 0.9 + s * 0.35; g.beginPath(); g.moveTo(x + Math.cos(a) * rx, ey + Math.sin(a) * ry); g.lineTo(x + Math.cos(a) * (rx + 18), ey + Math.sin(a) * (ry + 16)); g.stroke(); } g.lineWidth = lw; }
  }
  const br = e.brows || (e.eyes === "sad" ? "sad" : "none");
  if (br !== "none") {
    g.lineWidth = 12;
    for (const s of [-1, 1]) {
      const x = cx + s * dx, y = ey - 88;
      const tilt = br === "sad" ? -s * 16 : br === "angry" ? s * 18 : 0, up = br === "up" ? -14 : 0;
      g.beginPath(); g.moveTo(x - 40, y + up + tilt); g.lineTo(x + 40, y + up - tilt); g.stroke();
    }
    g.lineWidth = lw;
  }
  const my = H * 0.78, m = e.mouth || "smile";
  g.lineWidth = 10;
  if (m === "smile") { g.beginPath(); g.arc(cx, my - 46, 52, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (m === "smirk") { g.beginPath(); g.moveTo(cx - 40, my); g.quadraticCurveTo(cx + 10, my + 14, cx + 48, my - 16); g.stroke(); }
  else if (m === "frown") { g.beginPath(); g.arc(cx, my + 40, 46, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (m === "flat") { g.beginPath(); g.moveTo(cx - 34, my); g.lineTo(cx + 34, my); g.stroke(); }
  else if (m === "wobble") { g.beginPath(); g.moveTo(cx - 46, my); for (let i = 0; i <= 8; i++) g.lineTo(cx - 46 + i * 11.5, my + (i % 2 ? -8 : 8)); g.stroke(); }
  else if (m === "o") { g.fillStyle = "#2a0a0a"; g.beginPath(); g.ellipse(cx, my, 20, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (m === "grin" || m === "laugh" || m === "open" || m === "talk") {
    const w = m === "grin" ? 78 : m === "laugh" ? 70 : m === "talk" ? 40 : 46, h = m === "grin" ? 50 : m === "laugh" ? 70 : m === "talk" ? 30 : 56;
    g.fillStyle = "#3a0d12"; g.beginPath();
    if (m === "grin" || m === "laugh") { g.moveTo(cx - w, my - h * 0.35); g.quadraticCurveTo(cx, my - h * 0.55, cx + w, my - h * 0.35); g.quadraticCurveTo(cx + w * 0.8, my + h, cx, my + h); g.quadraticCurveTo(cx - w * 0.8, my + h, cx - w, my - h * 0.35); }
    else g.ellipse(cx, my + 4, w, h / 2 + 6, 0, 0, Math.PI * 2);
    g.closePath(); g.fill();
    if (m === "grin" || m === "laugh") { g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(cx - w, my - h * 0.6, w * 2, h * 0.45); g.fillStyle = "#e0506a"; g.beginPath(); g.ellipse(cx, my + h, w * 0.5, h * 0.4, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    else { g.save(); g.clip(); g.fillStyle = "#e0506a"; g.beginPath(); g.ellipse(cx, my + h * 0.55, w * 0.7, h * 0.35, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.stroke();
  }
  if (e.tears) {
    g.fillStyle = `rgba(90,180,255,${0.85 * e.tears})`;
    for (const s of [-1, 1]) {
      const x = cx + s * dx + s * 10; g.beginPath(); g.moveTo(x - 14, ey + 40); g.lineTo(x + 14, ey + 40); g.lineTo(x + 10, ey + 40 + 150 * e.tears); g.lineTo(x - 10, ey + 40 + 150 * e.tears); g.closePath(); g.fill();
      g.beginPath(); g.arc(x, ey + 44 + 150 * e.tears, 14, 0, Math.PI * 2); g.fill();
    }
  }
}
const faceCache = new Map();
export function faceTex(e) {
  const k = JSON.stringify(e);
  if (!faceCache.has(k)) faceCache.set(k, ctex(1024, 480, (g, w, h) => drawFace(g, w, h, e)));
  return faceCache.get(k);
}
