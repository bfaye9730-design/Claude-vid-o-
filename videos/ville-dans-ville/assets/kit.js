// geometry kit: everything of a world is merged into a few vertex-coloured meshes
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const cache = {};
const memo = (k, f) => (cache[k] ||= f());
const flat = (g) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
export const GEO = {
  box: () => memo("box", () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)),
  rbox: () => memo("rbox", () => new RoundedBoxGeometry(1, 1, 1, 2, 0.12).translate(0, 0.5, 0)),
  sph: () => memo("sph", () => new THREE.SphereGeometry(1, 16, 12)),
  dome: () => memo("dome", () => new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2)),
  cyl: (t, n = 16) => memo("cyl" + t + "_" + n, () => new THREE.CylinderGeometry(t, 1, 1, n).translate(0, 0.5, 0)),
  // square based frustum, unit base, top ratio t
  hip: (t) => memo("hip" + t, () => flat(new THREE.CylinderGeometry(t * Math.SQRT1_2, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0))),
  gable: () => memo("gable", () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); return flat(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)); }),
  tor: (r, a = 6.2832) => memo("tor" + r + "_" + a, () => new THREE.TorusGeometry(1, r, 10, a > 6 ? 48 : 20, a)),
};
const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _c = new THREE.Color(), _v = new THREE.Vector3();
export class Kit {
  constructor() { this.b = {}; this.base = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.base.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s)); return this; }
  g(k, col, geo, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const B = (this.b[k] ||= { p: [], n: [], c: [], i: [] });
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(this.base); _n.getNormalMatrix(_m); _c.set(col);
    const P = geo.attributes.position, N = geo.attributes.normal, o = B.p.length / 3;
    for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(_m); B.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); B.n.push(_v.x, _v.y, _v.z); B.c.push(_c.r, _c.g, _c.b); }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) B.i.push(o + geo.index.getX(i)); else for (let i = 0; i < P.count; i++) B.i.push(o + i);
    return this;
  }
  box(k, col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.g(k, col, GEO.box(), x, y, z, w, h, d, rx, ry, rz); }
  rbox(k, col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.g(k, col, GEO.rbox(), x, y, z, w, h, d, rx, ry, rz); }
  cyl(k, col, x, y, z, r, h, t = 1, n = 16, rx = 0, rz = 0) { return this.g(k, col, GEO.cyl(t, n), x, y, z, r, h, r, rx, 0, rz); }
  sph(k, col, x, y, z, r, ry = r, rz = r) { return this.g(k, col, GEO.sph(), x, y, z, r, ry, rz); }
  dome(k, col, x, y, z, r, ry = r) { return this.g(k, col, GEO.dome(), x, y, z, r, ry, r); }
  hip(k, col, x, y, z, w, h, d, t = 0) { return this.g(k, col, GEO.hip(t), x, y, z, w, h, d); }
  gable(k, col, x, y, z, w, h, d, ry = 0) { return this.g(k, col, GEO.gable(), x, y, z, w, h, d, 0, ry, 0); }
  tor(k, col, x, y, z, r, tube, rx = 0, ry = 0, rz = 0, arc) { return this.g(k, col, GEO.tor(+(tube / r).toFixed(3), arc), x, y, z, r, r, r, rx, ry, rz); }
  build(cast = true) {
    const G = new THREE.Group();
    for (const k in this.b) {
      const B = this.b[k], g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(B.c, 3)); g.setIndex(B.i);
      const m = new THREE.Mesh(g, MAT[k]); m.castShadow = cast && k !== "glass" && k !== "e" && k !== "n"; m.receiveShadow = k !== "e" && k !== "n"; if (k === "glass") m.renderOrder = 5; G.add(m);
    }
    return G;
  }
}
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
export const MAT = {
  m: std({ roughness: 0.82 }), g: std({ roughness: 0.32 }), t: std({ roughness: 0.28, metalness: 0.75 }), d: std({ roughness: 0.6, side: THREE.DoubleSide }),
  e: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.25, 1.2, 1.1) }), // lit windows
  n: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.4, 2.4, 2.4) }), // neon and lamps
  glass: std({ roughness: 0.08, transparent: true, opacity: 0.07, depthWrite: false }),
};
export const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
// tileable pavings, 1 tile = 2 units
export function paving(kind, a, b, joint) {
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), r = rng(kind.length * 77 + 5);
  g.fillStyle = joint; g.fillRect(0, 0, N, N);
  const mix = () => { const k = new THREE.Color(a).lerp(new THREE.Color(b), r()); return "#" + k.getHexString(); };
  const rr = (x, y, w, h, q) => { g.fillStyle = mix(); for (const dx of [0, -N]) { g.beginPath(); g.roundRect(x + dx, y, w, h, q); g.fill(); } };
  if (kind === "check") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); }
  else if (kind === "tile") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rr(i * 128 + 3, j * 128 + 3, 122, 122, 5);
  else { const H = 64, W = 128, q = kind === "cobble" ? 26 : 6; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) rr(i * W + (j % 2 ? W / 2 : 0) + 4, j * H + 4, W - 8, H - 8, q); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// people ---------------------------------------------------------------
const SK = ["#f2c49b", "#8a5232", "#e8b083", "#6b3d25", "#f6d2ae"];
export function person(o) {
  const G = new THREE.Group(), k = new Kit(), sk = o.skin, sh = o.shirt, pa = o.pants || "#2b2430", hr = o.hair || "#3a2316";
  k.rbox("g", sh, 0, 1.0, 0, 1.05, 1.15, 0.62); k.rbox("g", sk, 0, 2.12, 0, 0.98, 0.95, 0.9);
  for (const s of [-1, 1]) { k.sph("g", "#ffffff", s * 0.22, 2.66, 0.43, 0.15, 0.17, 0.07); k.sph("g", "#15100e", s * 0.21, 2.65, 0.49, 0.075, 0.09, 0.03); k.box("m", hr, s * 0.22, 2.86, 0.45, 0.24, 0.05, 0.04, 0, 0, s * -0.12); }
  k.box("m", "#7a2f28", 0, 2.35, 0.45, 0.28, 0.06, 0.03);
  const H = o.hat || "hair";
  if (H !== "helmet" && H !== "bald") { k.rbox("m", hr, 0, 2.9, -0.04, 1.06, 0.28, 1.0); k.rbox("m", hr, 0, 2.3, -0.36, 1.06, 0.8, 0.32); }
  if (H === "long") { k.rbox("m", hr, 0, 1.55, -0.4, 1.12, 1.5, 0.3); for (const s of [-1, 1]) k.rbox("m", hr, s * 0.5, 2.0, -0.15, 0.2, 1.05, 0.6); }
  if (H === "bun") k.sph("m", hr, 0, 3.3, -0.15, 0.32);
  if (H === "curly") for (let i = 0; i < 11; i++) k.sph("m", hr, Math.cos(i * 2.4) * 0.42, 3.0 + (i % 3) * 0.12, Math.sin(i * 2.4) * 0.38 - 0.08, 0.27);
  if (H === "beanie") { k.dome("m", o.hc, 0, 2.86, 0, 0.62, 0.62); k.cyl("m", "#ffffff", 0, 2.8, 0, 0.64, 0.2); k.sph("m", "#ffffff", 0, 3.5, 0, 0.18); }
  if (H === "chef") { k.cyl("m", "#ffffff", 0, 2.95, 0, 0.5, 0.45); k.sph("m", "#ffffff", 0, 3.55, 0, 0.62, 0.36, 0.62); }
  if (H === "crown") { k.cyl("t", "#ffc933", 0, 3.05, 0, 0.5, 0.25); for (let i = 0; i < 6; i++) k.cyl("t", "#ffc933", Math.cos(i * 1.047) * 0.44, 3.28, Math.sin(i * 1.047) * 0.44, 0.12, 0.3, 0, 6); }
  if (H === "pirate" || H === "brim") { k.cyl("m", o.hc, 0, 3.02, 0, 0.95, 0.1); k.cyl("m", o.hc, 0, 3.08, 0, 0.55, 0.42, 0.8); if (H === "pirate") k.box("m", "#ffd34d", 0, 3.18, 0.5, 0.3, 0.16, 0.06); }
  if (H === "stud") { k.rbox("g", o.hc, 0, 2.92, 0, 1.12, 0.3, 1.06); for (const a of [-0.28, 0.28]) for (const b of [-0.26, 0.26]) k.cyl("g", o.hc, a, 3.2, b, 0.17, 0.14); }
  if (H === "turban") { k.sph("m", o.hc, 0, 3.05, -0.03, 0.62, 0.38, 0.6); k.sph("t", "#ffc933", 0, 3.12, 0.55, 0.12); }
  if (H === "mohawk") for (let i = 0; i < 5; i++) k.box("n", o.hc, 0, 3.05, -0.4 + i * 0.2, 0.16, 0.5, 0.17);
  if (H === "helmet") k.sph("glass", "#e8f6ff", 0, 2.6, 0, 0.86);
  if (o.apron) k.box("m", o.apron, 0, 1.0, 0.33, 0.7, 0.85, 0.04);
  if (o.belt) k.box("m", o.belt, 0, 1.12, 0, 1.1, 0.2, 0.68);
  G.add(k.build());
  const limb = (c1, c2, x, y, w) => { const q = new Kit(); q.rbox("g", c1, 0, -0.68, 0, w, 0.75, w); q.rbox("g", c2, 0, -1.02, 0, w * 0.98, 0.4, w * 0.98); const L = q.build(); L.position.set(x, y, 0); G.add(L); return L; };
  G.arms = [limb(sh, sk, -0.72, 2.05, 0.4), limb(sh, sk, 0.72, 2.05, 0.4)];
  G.legs = [limb(pa, "#1b1518", -0.27, 1.02, 0.47), limb(pa, "#1b1518", 0.27, 1.02, 0.47)];
  return G;
}
export const SKIN = SK;
