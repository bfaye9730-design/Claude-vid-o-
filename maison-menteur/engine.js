// Engine: world (floating houses), R6-style characters, faces, helpers.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const W = 1080, H = 1920;
export const M = 1.5; // units per story-metre

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eout = k => 1 - Math.pow(1 - clamp(k), 3);
export const ebounce = k => { k = clamp(k); const n1 = 7.5625, d1 = 2.75; if (k < 1 / d1) return n1 * k * k; if (k < 2 / d1) return n1 * (k -= 1.5 / d1) * k + .75; if (k < 2.5 / d1) return n1 * (k -= 2.25 / d1) * k + .9375; return n1 * (k -= 2.625 / d1) * k + .984375; };
export const eback = k => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

// ---------- renderer / scene ----------
export const canvas3d = document.createElement('canvas');
canvas3d.width = W; canvas3d.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(45, W / H, 0.3, 2000);

const mats = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (mats.has(key)) return mats.get(key);
  const m = o.phong ? new THREE.MeshPhongMaterial({ color, shininess: o.shine ?? 30, specular: 0x222222, ...(o.map ? { map: o.map } : {}) })
    : new THREE.MeshLambertMaterial({ color, ...(o.map ? { map: o.map } : {}), ...(o.transparent ? { transparent: true, opacity: o.opacity } : {}) });
  if (o.map) m.color.set(0xffffff);
  mats.set(key, m); return m;
}
function tex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const geoCache = new Map();
export function rbox(w, h, d, r = 0.08) {
  const k = [w, h, d, r].join(',');
  if (!geoCache.has(k)) geoCache.set(k, r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)) : new THREE.BoxGeometry(w, h, d));
  return geoCache.get(k);
}
export function box(parent, w, h, d, color, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(rbox(w, h, d, o.r ?? 0.06), typeof color === 'string' || typeof color === 'number' ? mat(color, o) : color);
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; parent.add(m); return m;
}

// lights
export const hemi = new THREE.HemisphereLight(0xdfefff, 0x6a8f4a, 1.25); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff4e0, 2.0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -30; sun.shadow.camera.right = 30; sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 220; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
scene.add(sun); scene.add(sun.target);
export function sunAt(x, y, z, size = 30) {
  sun.target.position.set(x, y, z); sun.position.set(x + 40, y + 70, z + 50);
  const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.updateProjectionMatrix();
}

// sky dome
const skyU = { top: { value: new THREE.Color('#2f6fe0') }, bot: { value: new THREE.Color('#bfe3ff') } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float k = smoothstep(-0.05, 0.55, vp.y); gl_FragColor = vec4(mix(bot, top, k),1.);\n#include <colorspace_fragment>\n}'
}));
scene.add(sky);
export const MODES = {
  day: { top: '#2d6fe6', bot: '#b9e2ff', hemi: 1.25, sun: 2.0, sunC: '#fff4e0', fog: '#cfe8ff' },
  dusk: { top: '#4b3f9e', bot: '#ff9c72', hemi: 1.05, sun: 1.6, sunC: '#ffc08a', fog: '#e7a98f' },
  rain: { top: '#4a3f8e', bot: '#b892c4', hemi: 1.15, sun: 0.9, sunC: '#d8d0ff', fog: '#a993c0' },
  night: { top: '#2e2770', bot: '#8a6fb0', hemi: 1.1, sun: 0.9, sunC: '#c8c0ff', fog: '#6a5a9a' },
  morning: { top: '#3f86f0', bot: '#ffe2b8', hemi: 1.25, sun: 2.0, sunC: '#ffe7c4', fog: '#f4dcc0' },
};
scene.fog = new THREE.Fog(0xcfe8ff, 160, 700);
export function setMode(name) {
  const m = MODES[name]; skyU.top.value.set(m.top); skyU.bot.value.set(m.bot);
  hemi.intensity = m.hemi; sun.intensity = m.sun; sun.color.set(m.sunC); scene.fog.color.set(m.fog);
  lampsOn(name === 'night' || name === 'dusk' || name === 'rain');
}

// ---------- ground / road ----------
const grassT = tex(256, 256, (g, w, h) => { g.fillStyle = '#5cc83a'; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? '#55bd35' : '#66d244'; g.fillRect(r() * w, r() * h, 3, 5); } }, [120, 120]);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshLambertMaterial({ map: grassT }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const roadT = tex(256, 64, (g, w, h) => { g.fillStyle = '#4a4a55'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 300; i++) { g.fillStyle = r() < .5 ? '#45454f' : '#53535e'; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = '#ffd23a'; g.fillRect(20, h / 2 - 3, 110, 6); }, [80, 1]);
const road = new THREE.Mesh(new THREE.PlaneGeometry(800, 10), new THREE.MeshLambertMaterial({ map: roadT }));
road.rotation.x = -Math.PI / 2; road.position.y = 0.03; road.receiveShadow = true; scene.add(road);
for (const s of [-1, 1]) { const sw = box(scene, 800, 0.3, 3.2, '#d9d9e0', 0, 0.15, s * 6.6, { r: 0, cast: false }); }

// water
export const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshPhongMaterial({ color: 0x2f74c8, transparent: true, opacity: 0.88, shininess: 80, specular: 0x88aaff }));
water.rotation.x = -Math.PI / 2; water.visible = false; scene.add(water);
export function setWater(y) { water.visible = y > 0.05; water.position.y = y; }

// rain
const RN = 2200; const rainPos = new Float32Array(RN * 6); const rainSeed = [];
{ const r = rng(77); for (let i = 0; i < RN; i++) rainSeed.push([r() * 80 - 40, r() * 70, r() * 80 - 40, 0.7 + r() * 0.6]); }
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
export const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xdde6ff, transparent: true, opacity: 0.55 }));
rain.frustumCulled = false; rain.visible = false; scene.add(rain);
export function setRain(on, t, center) {
  rain.visible = on; if (!on) return;
  for (let i = 0; i < RN; i++) { const s = rainSeed[i]; const y = ((s[1] - t * 38 * s[3]) % 70 + 70) % 70 - 20; const x = center.x + s[0], z = center.z + s[2], yy = center.y + y;
    rainPos.set([x, yy, z, x - 0.05, yy + 1.4, z], i * 6); }
  rainGeo.attributes.position.needsUpdate = true;
}

// clouds
const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x666a78 });
const sph = new THREE.IcosahedronGeometry(1, 1);
export function cloud(parent, x, y, z, s = 1, seed = 1) {
  const g = new THREE.Group(); const r = rng(seed);
  const n = 6 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sph, cloudMat); const k = (2.2 + r() * 2.4) * s; m.scale.set(k, k * 0.8, k); m.position.set((r() - .5) * 9 * s, (r() * 1.5) * s, (r() - .5) * 5 * s); g.add(m); }
  g.position.set(x, y, z); parent.add(g); return g;
}
export const clouds = new THREE.Group(); scene.add(clouds);
{ const r = rng(11);
  for (let i = 0; i < 70; i++) { const x = -220 + r() * 440, z = -200 + r() * 260, y = 80 + r() * 22; if (Math.hypot(x - 70, z + 75) < 30) continue; cloud(clouds, x, y, z, 1.6 + r() * 1.6, 100 + i); }
  // cloud sea around mayor house (x 80, z -60)
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, d = 22 + r() * 90; cloud(clouds, 70 + Math.cos(a) * d, 99 + r() * 4, -75 + Math.sin(a) * d * 0.8, 1.6 + r() * 1.2, 300 + i); }
}

// street lamps
const lamps = [];
function lampsOn(on) { for (const l of lamps) l.material = on ? mat('#fff1b0', {}) : mat('#f3f3f3'); }
for (let x = -90; x <= 90; x += 30) for (const s of [-1, 1]) {
  const g = new THREE.Group(); g.position.set(x + 15, 0, s * 8.6); scene.add(g);
  box(g, 0.3, 7, 0.3, '#2b2b33', 0, 3.5, 0, { r: 0.05 }); box(g, 0.3, 0.3, 1.6, '#2b2b33', 0, 7, -s * 0.7, { r: 0.05 });
  const b = box(g, 0.6, 0.35, 0.9, '#f3f3f3', 0, 6.75, -s * 1.3, { r: 0.1, cast: false }); lamps.push(b);
}

// ---------- houses ----------
function sidingTex(color) { return tex(128, 128, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3); }, [2, 2]); }
function roofTex(color) { return tex(128, 128, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = 0; y < h; y += 12) g.fillRect(0, y, w, 2); }, [3, 3]); }
export const houses = {};
export function makeHouse(name, o) {
  const root = new THREE.Group(); root.position.set(o.x, 0, o.z); root.rotation.y = o.ry ?? 0; scene.add(root);
  const w = o.w ?? 10, d = o.d ?? 8, h = o.h ?? 6;
  const isl = new THREE.Group(); root.add(isl);
  box(isl, w + 7, 0.9, d + 9, mat('#5cc83a', { map: grassT }), 0, -0.4, 0.5, { r: 0.2 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry((w + 7) * 0.62, 9, 7), mat('#7a4a26'));
  cone.rotation.x = Math.PI; cone.position.set(0, -5.3, 0.5); cone.castShadow = true; isl.add(cone);
  const cone2 = new THREE.Mesh(new THREE.ConeGeometry((w + 7) * 0.5, 6, 7), mat('#5c3519')); cone2.rotation.x = Math.PI; cone2.position.set(0.6, -8.5, 0.6); isl.add(cone2);
  const house = new THREE.Group(); root.add(house);
  // foundation + porch
  box(house, w + 0.6, 0.6, d + 0.6, '#e9e9ef', 0, 0.3, 0, { r: 0.05 });
  box(house, w + 4, 0.45, 4.2, '#f1f1f6', 0, 0.3, d / 2 + 2.1, { r: 0.05 });
  // railings
  const rz = d / 2 + 4.0, rw = w + 3.8;
  box(house, rw, 0.22, 0.22, '#ffffff', 0, 2.2, rz, { r: 0.05 });
  for (let i = 0; i <= 12; i++) { const x = -rw / 2 + i * rw / 12; if (Math.abs(x) < 1.4) continue; box(house, 0.18, 1.7, 0.18, '#ffffff', x, 1.35, rz, { r: 0.04 }); }
  for (const s of [-1, 1]) { box(house, 0.22, 0.22, 3.9, '#ffffff', s * rw / 2, 2.2, d / 2 + 2.05, { r: 0.05 }); for (let i = 1; i < 4; i++) box(house, 0.18, 1.7, 0.18, '#ffffff', s * rw / 2, 1.35, d / 2 + i, { r: 0.04 }); }
  box(house, 2.6, 0.22, 0.22, '#ffffff', 0, 2.2, rz, { r: 0.05 }).visible = false;
  // walls
  box(house, w, h, d, mat('#fff', { map: sidingTex(o.wall) }), 0, 0.6 + h / 2, 0, { r: 0.04 });
  box(house, w + 0.3, 0.3, d + 0.3, o.trim ?? '#ffffff', 0, 0.6 + h, 0, { r: 0.04 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(house, 0.35, h, 0.35, o.trim ?? '#ffffff', sx * w / 2, 0.6 + h / 2, sz * d / 2, { r: 0.04 });
  // windows + door (front +z)
  const fz = d / 2 + 0.05;
  const win = (x, y, ww = 2.2, hh = 2.4, z = fz, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; house.add(g);
    box(g, ww + 0.4, hh + 0.4, 0.2, '#ffffff', 0, 0, 0, { r: 0.04 });
    box(g, ww, hh, 0.25, '#1d3e73', 0, 0, 0.02, { phong: true, shine: 90, r: 0.02 });
    box(g, 0.16, hh, 0.3, '#ffffff', 0, 0, 0.05, { r: 0.02 }); box(g, ww, 0.16, 0.3, '#ffffff', 0, 0, 0.05, { r: 0.02 });
    for (const s of [-1, 1]) box(g, 0.55, hh + 0.2, 0.2, o.shutter ?? '#e0574a', s * (ww / 2 + 0.55), 0, 0, { r: 0.04 });
    return g;
  };
  const wy = 0.6 + h * 0.52;
  win(-w * 0.3, wy); win(w * 0.3, wy);
  for (const s of [-1, 1]) win(s * (w / 2 + 0.05), wy, 2.0, 2.2, 0, s * Math.PI / 2);
  // door
  const door = new THREE.Group(); door.position.set(0, 0.6, fz); house.add(door);
  box(door, 2.0, 3.8, 0.2, '#ffffff', 0, 1.9, 0, { r: 0.04 });
  box(door, 1.6, 3.5, 0.28, o.door ?? '#7a4b2a', 0, 1.75, 0.02, { r: 0.04 });
  box(door, 0.2, 0.2, 0.2, '#e2b84a', 0.5, 1.8, 0.2, { r: 0.08 });
  // roof (hip)
  const rh = o.roofH ?? 3.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1), mat('#fff', { map: roofTex(o.roof) }));
  roof.rotation.y = Math.PI / 4; roof.scale.set(w + 2.2, rh, d + 2.2);
  const rg = new THREE.Group(); rg.add(roof); roof.position.y = rh / 2; rg.position.y = 0.6 + h + 0.15; house.add(rg);
  roof.geometry = roof.geometry.clone(); roof.castShadow = true; roof.receiveShadow = true;
  // need non-uniform: put scale on group
  roof.scale.set(1, 1, 1); rg.scale.set(w + 2.4, rh, d + 2.4); roof.position.y = 0.5;
  box(house, 1.1, 2.4, 1.1, '#c25a46', w * 0.25, 0.6 + h + rh * 0.6, -d * 0.15, { r: 0.05 });
  // plants
  for (const s of [-1, 1]) { box(house, 0.9, 0.9, 0.9, '#c9733d', s * (w / 2 - 0.9), 1.0, d / 2 + 1.0, { r: 0.1 }); const b = new THREE.Mesh(sph, mat('#3e9d3a')); b.scale.setScalar(0.75); b.position.set(s * (w / 2 - 0.9), 1.9, d / 2 + 1.0); b.castShadow = true; house.add(b); }
  const H0 = { name, root, w, d, h, rh, lift: 0, base: o.lift ?? 0, roofTop: 0.6 + h + rh, porchY: 0.53, frontZ: d / 2 + 2.1, extras: new THREE.Group() };
  root.add(H0.extras);
  houses[name] = H0; H0.setLift = v => { H0.lift = v; root.position.y = v * M; };
  H0.setLift(H0.base);
  return H0;
}
// local -> world point for house
export function hp(Hs, lx, ly, lz) { const v = new THREE.Vector3(lx, ly, lz); Hs.root.updateMatrixWorld(); return v.applyMatrix4(Hs.root.matrixWorld); }

export function ladder(parent, len, w = 1.6, color = '#c98a3c') {
  const g = new THREE.Group(); parent.add(g);
  for (const s of [-1, 1]) box(g, 0.22, len, 0.22, color, s * w / 2, len / 2, 0, { r: 0.05 });
  for (let y = 0.6; y < len; y += 1.0) box(g, w, 0.16, 0.16, color, 0, y, 0, { r: 0.04, cast: false });
  return g;
}
export function stepLadder(parent, hgt = 3.2) {
  const g = new THREE.Group(); parent.add(g);
  const a = new THREE.Group(); g.add(a); const b = new THREE.Group(); g.add(b);
  for (const s of [-1, 1]) { box(a, 0.2, hgt, 0.2, '#d8392f', s * 0.8, hgt / 2, 0, { r: 0.04 }); box(b, 0.2, hgt, 0.2, '#b52c23', s * 0.8, hgt / 2, 0, { r: 0.04 }); }
  for (let y = 0.6; y < hgt; y += 0.75) box(a, 1.6, 0.14, 0.4, '#e8e8ee', 0, y, 0, { r: 0.03 });
  a.rotation.x = 0.18; b.rotation.x = -0.18; a.position.z = 0.0; b.position.z = -1.0;
  return g;
}
export function car(parent, color = '#2fa84f') {
  const g = new THREE.Group(); parent.add(g);
  box(g, 6, 1.3, 3, color, 0, 1.2, 0, { r: 0.35, phong: true });
  box(g, 3.4, 1.2, 2.7, color, -0.3, 2.4, 0, { r: 0.3, phong: true });
  box(g, 3.0, 0.9, 2.8, '#1d3e73', -0.3, 2.45, 0, { r: 0.2, phong: true, shine: 90 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.5, 16), mat('#222')); wh.rotation.x = Math.PI / 2; wh.position.set(sx * 1.9, 0.65, sz * 1.4); g.add(wh); }
  return g;
}
export function textBoard(parent, text, w, h, bg, fg) {
  const t = tex(512, Math.round(512 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(10, 10, cw - 20, ch - 20); g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.55)}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + 4); });
  const m = new THREE.Mesh(rbox(w, h, 0.3, 0.1), [mat(bg), mat(bg), mat(bg), mat(bg), new THREE.MeshLambertMaterial({ map: t }), mat(bg)]);
  m.castShadow = true; parent.add(m); return m;
}

// ---------- characters ----------
const faceCache = new Map();
function faceTex(f) {
  const key = JSON.stringify(f); if (faceCache.has(key)) return faceCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const ink = '#1b1b1f';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ex = [84, 172], ey = 104 + (f.look === 'up' ? -8 : 0);
  const lx = f.look === 'left' ? -8 : f.look === 'right' ? 8 : 0;
  // blush
  if (f.blush) { g.fillStyle = 'rgba(255,90,110,0.55)'; for (const x of [62, 194]) { g.beginPath(); g.ellipse(x, 150, 22, 12, 0, 0, 7); g.fill(); } }
  // eyes
  for (const [i, x] of ex.entries()) {
    const s = i ? 1 : -1;
    g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 11;
    switch (f.eyes) {
      case 'happy': g.beginPath(); g.arc(x, ey + 8, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); break;
      case 'closed': g.beginPath(); g.moveTo(x - 16, ey + 4); g.quadraticCurveTo(x, ey + 14, x + 16, ey + 4); g.stroke(); break;
      case 'wide': g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, 19, 24, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = ink; g.beginPath(); g.ellipse(x + lx, ey + 2, 9, 11, 0, 0, 7); g.fill(); break;
      case 'squint': g.lineWidth = 9; g.beginPath(); g.moveTo(x - 15, ey); g.lineTo(x + 15, ey); g.stroke(); break;
      default: g.beginPath(); g.ellipse(x + lx, ey, 15, 21, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx + 5, ey - 8, 6, 0, 7); g.fill();
    }
    // brows
    g.strokeStyle = ink; g.lineWidth = 8;
    const by = ey - 30;
    if (f.brows === 'sad') { g.beginPath(); g.moveTo(x - s * 18, by + 2); g.lineTo(x + s * 14, by - 10 + 4); g.stroke(); }
    else if (f.brows === 'angry') { g.beginPath(); g.moveTo(x - s * 18, by - 8); g.lineTo(x + s * 14, by + 6); g.stroke(); }
    else if (f.brows === 'up') { g.beginPath(); g.arc(x, by + 4, 16, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else if (f.brows === 'flat') { g.beginPath(); g.moveTo(x - 16, by); g.lineTo(x + 16, by); g.stroke(); }
    else if (f.brows === 'raise') { if (i === 1) { g.beginPath(); g.arc(x, by - 2, 16, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } else { g.beginPath(); g.moveTo(x - 16, by + 4); g.lineTo(x + 16, by + 2); g.stroke(); } }
  }
  // mustache
  if (f.stache) { g.fillStyle = f.stache; g.beginPath(); g.ellipse(108, 156, 26, 11, 0.15, 0, 7); g.ellipse(148, 156, 26, 11, -0.15, 0, 7); g.fill(); }
  // mouth
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 9; const my = 172;
  switch (f.mouth) {
    case 'grin': g.beginPath(); g.moveTo(92, my - 8); g.quadraticCurveTo(128, my + 12, 164, my - 8); g.quadraticCurveTo(128, my + 40, 92, my - 8); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, my + 14, 14, 7, 0, 0, 7); g.fill(); break;
    case 'laugh': g.beginPath(); g.moveTo(90, my - 12); g.lineTo(166, my - 12); g.quadraticCurveTo(160, my + 42, 128, my + 42); g.quadraticCurveTo(96, my + 42, 90, my - 12); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, my + 26, 18, 10, 0, 0, 7); g.fill(); break;
    case 'open': g.beginPath(); g.ellipse(128, my + 6, 18, 22, 0, 0, 7); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, my + 16, 10, 7, 0, 0, 7); g.fill(); break;
    case 'shout': g.beginPath(); g.ellipse(128, my + 8, 30, 30, 0, 0, 7); g.fill(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(128, my + 24, 16, 9, 0, 0, 7); g.fill(); break;
    case 'o': g.beginPath(); g.ellipse(128, my + 4, 10, 13, 0, 0, 7); g.fill(); break;
    case 'frown': g.beginPath(); g.arc(128, my + 26, 24, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); break;
    case 'flat': g.beginPath(); g.moveTo(108, my + 4); g.lineTo(148, my + 4); g.stroke(); break;
    case 'wobble': g.beginPath(); g.moveTo(100, my + 8); for (let i = 0; i <= 8; i++) g.lineTo(100 + i * 7, my + 8 + (i % 2 ? -6 : 4)); g.stroke(); break;
    case 'smirk': g.beginPath(); g.moveTo(104, my + 2); g.quadraticCurveTo(138, my + 14, 160, my - 8); g.stroke(); break;
    case 'none': break;
    default: g.beginPath(); g.arc(128, my - 18, 28, Math.PI * 0.22, Math.PI * 0.78); g.stroke();
  }
  if (f.choco) { g.fillStyle = '#5a3418'; for (const [x, y, r] of [[96, 182, 12], [150, 190, 10], [118, 200, 8], [168, 168, 7], [80, 160, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  if (f.tears) { g.fillStyle = '#5fb8ff'; for (const x of f.tears === 2 ? [ex[0], ex[1]] : [ex[1]]) { g.beginPath(); g.moveTo(x + 6, ey + 18); g.quadraticCurveTo(x + 18, ey + 44, x + 6, ey + 50); g.quadraticCurveTo(x - 6, ey + 44, x + 6, ey + 18); g.fill(); } }
  if (f.sweat) { g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(214, 40); g.quadraticCurveTo(232, 72, 214, 80); g.quadraticCurveTo(196, 72, 214, 40); g.fill(); }
  if (f.glasses) { g.fillStyle = '#111'; g.beginPath(); g.roundRect(54, ey - 18, 64, 38, 10); g.roundRect(138, ey - 18, 64, 38, 10); g.fill(); g.fillRect(110, ey - 10, 36, 7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; faceCache.set(key, t); return t;
}
function shirtTex(o) {
  return tex(128, 128, (g, w, h) => {
    g.fillStyle = o.shirt; g.fillRect(0, 0, w, h);
    if (o.hoodie) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(20, 80, 88, 36); g.strokeStyle = '#ddd'; g.lineWidth = 4; g.beginPath(); g.moveTo(52, 0); g.lineTo(50, 46); g.moveTo(76, 0); g.lineTo(78, 46); g.stroke(); }
    if (o.suit) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(40, 0); g.lineTo(64, 60); g.lineTo(88, 0); g.fill(); }
    if (o.tie) { g.fillStyle = o.tie; g.beginPath(); g.moveTo(58, 4); g.lineTo(70, 4); g.lineTo(74, 80); g.lineTo(64, 92); g.lineTo(54, 80); g.fill(); }
    if (o.apron) { g.fillStyle = '#ffffff'; g.fillRect(28, 30, 72, 98); }
    if (o.stripe) { g.fillStyle = o.stripe; for (let y = 10; y < h; y += 28) g.fillRect(0, y, w, 10); }
    if (o.buttons) { g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 22; y < h; y += 26) { g.beginPath(); g.arc(64, y, 4, 0, 7); g.fill(); } }
  });
}
export const chars = [];
export function makeChar(o) {
  const ch = { o, root: new THREE.Group(), body: new THREE.Group() };
  ch.root.add(ch.body); scene.add(ch.root);
  const skin = mat(o.skin ?? '#f2c38f', { phong: true, shine: 25 });
  const shirtM = mat(o.shirt, { phong: true, shine: 20 });
  const pantsM = mat(o.pants ?? '#2f4f9a', { phong: true, shine: 20 });
  const shoesM = mat(o.shoes ?? '#2a2a2a', { phong: true });
  // legs
  ch.legs = [-0.5, 0.5].map(x => { const p = new THREE.Group(); p.position.set(x, 2, 0); ch.body.add(p); box(p, 0.98, 2, 1, pantsM, 0, -1, 0, { r: 0.08 }); box(p, 1.0, 0.35, 1.05, shoesM, 0, -1.83, 0.02, { r: 0.08 }); return p; });
  // torso
  const torsoMats = [shirtM, shirtM, shirtM, shirtM, new THREE.MeshPhongMaterial({ map: shirtTex(o), shininess: 20, specular: 0x111111 }), shirtM];
  ch.torso = new THREE.Mesh(rbox(2, 2, 1, 0.1), torsoMats); ch.torso.position.set(0, 3, 0); ch.torso.castShadow = true; ch.body.add(ch.torso);
  // arms
  ch.arms = [-1.5, 1.5].map(x => { const p = new THREE.Group(); p.position.set(x, 3.85, 0); ch.body.add(p); box(p, 0.98, 1.4, 1, shirtM, 0, -0.55, 0, { r: 0.1 }); box(p, 0.96, 0.75, 0.98, o.sleeves === 'short' ? skin : shirtM, 0, -1.45, 0, { r: 0.1 }); box(p, 0.9, 0.35, 0.92, skin, 0, -1.9, 0, { r: 0.12 }); return p; });
  // head
  ch.neck = new THREE.Group(); ch.neck.position.set(0, 4, 0); ch.body.add(ch.neck);
  const head = box(ch.neck, 1.3, 1.25, 1.25, skin, 0, 0.68, 0, { r: 0.28 });
  ch.faceMat = new THREE.MeshBasicMaterial({ transparent: true, map: faceTex({}), depthWrite: false });
  ch.facePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), ch.faceMat); ch.facePlane.position.set(0, 0.68, 0.628); ch.neck.add(ch.facePlane);
  // hair
  const hc = mat(o.hairColor ?? '#6b3d1e', { phong: true, shine: 35 });
  const hair = new THREE.Group(); ch.neck.add(hair); ch.hair = hair;
  const hs = o.hair ?? 'short';
  if (hs !== 'bald' && !o.hat) {
    box(hair, 1.42, 0.42, 1.38, hc, 0, 1.36, -0.02, { r: 0.18 });
    box(hair, 1.42, 0.5, 0.25, hc, 0, 1.12, 0.6, { r: 0.1 }); // fringe
    box(hair, 1.42, 1.0, 0.3, hc, 0, 0.95, -0.58, { r: 0.12 });
    for (const s of [-1, 1]) box(hair, 0.18, 0.8, 1.2, hc, s * 0.7, 1.0, -0.05, { r: 0.08 });
    if (hs === 'long') { box(hair, 1.5, 1.7, 0.35, hc, 0, 0.35, -0.55, { r: 0.15 }); for (const s of [-1, 1]) box(hair, 0.25, 1.5, 0.9, hc, s * 0.74, 0.45, -0.2, { r: 0.1 }); }
    if (hs === 'pigtails') { for (const s of [-1, 1]) { box(hair, 0.55, 0.9, 0.55, hc, s * 0.95, 0.75, -0.15, { r: 0.22 }); } if (o.bow) { box(hair, 0.35, 0.3, 0.3, o.bow, 0.35, 1.62, 0.2, { r: 0.1 }); box(hair, 0.35, 0.3, 0.3, o.bow, 0.75, 1.6, 0.2, { r: 0.1 }); } }
    if (hs === 'bun') box(hair, 0.7, 0.6, 0.6, hc, 0, 1.75, -0.35, { r: 0.25 });
    if (hs === 'spiky') for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 4), hc); sp.position.set(-0.5 + i * 0.33, 1.75, 0); hair.add(sp); }
  }
  if (o.hat === 'top') { box(hair, 1.0, 1.1, 1.0, '#151515', 0, 1.85, 0, { r: 0.05 }); box(hair, 1.6, 0.12, 1.6, '#151515', 0, 1.33, 0, { r: 0.04 }); box(hair, 1.03, 0.2, 1.03, '#d8b23a', 0, 1.5, 0, { r: 0.03 }); box(hair, 1.4, 0.3, 1.3, o.hairColor ?? '#bbb', 0, 1.15, -0.1, { r: 0.1 }); }
  if (o.hat === 'chef') { box(hair, 1.35, 0.4, 1.35, '#ffffff', 0, 1.42, 0, { r: 0.1 }); const p = new THREE.Mesh(sph, mat('#ffffff')); p.scale.set(0.95, 0.7, 0.95); p.position.set(0, 2.0, 0); hair.add(p); }
  if (o.hat === 'cap') { box(hair, 1.4, 0.45, 1.38, o.capColor ?? '#2a4fa0', 0, 1.42, 0, { r: 0.18 }); box(hair, 1.2, 0.1, 0.7, o.capColor ?? '#2a4fa0', 0, 1.25, 0.85, { r: 0.04 }); }
  if (o.bag) { box(ch.body, 1.3, 1.2, 0.5, '#8a5a2b', 1.2, 2.3, 0.6, { r: 0.1 }); }
  ch.extras = {};
  if (o.briefcase) { const g = new THREE.Group(); ch.arms[1].add(g); box(g, 1.3, 1.0, 0.4, '#5a3a1e', 0, -2.55, 0, { r: 0.08 }); box(g, 0.5, 0.15, 0.15, '#333', 0, -1.98, 0); ch.extras.briefcase = g; }
  if (o.scale) ch.root.scale.setScalar(o.scale);
  ch.face = f => { ch.faceMat.map = faceTex({ eyes: 'open', mouth: 'smile', ...(o.stache ? { stache: o.stache } : {}), ...(o.glasses ? { glasses: 1 } : {}), ...f }); };
  ch.reset = () => { ch.root.visible = false; ch.body.position.set(0, 0, 0); ch.body.rotation.set(0, 0, 0); for (const a of ch.arms) a.rotation.set(0, 0, 0); for (const l of ch.legs) l.rotation.set(0, 0, 0); ch.neck.rotation.set(0, 0, 0); ch.face({}); };
  chars.push(ch); ch.reset(); return ch;
}
export function makeCat() {
  const ch = { root: new THREE.Group(), body: new THREE.Group(), arms: [], legs: [], neck: new THREE.Group() }; ch.root.add(ch.body); scene.add(ch.root);
  const o = '#f29a3a';
  box(ch.body, 1.0, 0.9, 2.0, o, 0, 1.0, 0, { r: 0.2 });
  ch.neck.position.set(0, 1.5, 1.0); ch.body.add(ch.neck);
  box(ch.neck, 1.0, 0.9, 0.9, o, 0, 0.1, 0.2, { r: 0.25 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 4), mat(o)); e.position.set(s * 0.3, 0.7, 0.2); ch.neck.add(e); }
  ch.faceMat = new THREE.MeshBasicMaterial({ transparent: true, map: faceTex({ eyes: 'open', mouth: 'o' }), depthWrite: false });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), ch.faceMat); fp.position.set(0, 0.1, 0.66); ch.neck.add(fp);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 0.3, 0.6, sz * 0.7); ch.body.add(p); box(p, 0.3, 0.6, 0.3, o, 0, -0.3, 0, { r: 0.08 }); ch.legs.push(p); }
  const tail = box(ch.body, 0.25, 0.25, 1.4, o, 0, 1.6, -1.4, { r: 0.1 }); tail.rotation.x = -0.8;
  ch.face = () => { }; ch.reset = () => { ch.root.visible = false; ch.body.rotation.set(0, 0, 0); ch.body.position.set(0, 0, 0); };
  chars.push(ch); ch.reset(); return ch;
}

// poses
export function put(ch, p, ry = 0) { ch.root.visible = true; ch.root.position.copy(p); ch.root.rotation.set(0, ry, 0); }
export function idle(ch, t, amp = 1) { const s = Math.sin(t * 2.2 + (ch.o?.seed ?? 0)); ch.body.position.y = 0; ch.arms[0].rotation.z = -0.06 - 0.03 * s * amp; ch.arms[1].rotation.z = 0.06 + 0.03 * s * amp; ch.neck.rotation.y = 0.06 * Math.sin(t * 0.9 + (ch.o?.seed ?? 0)) * amp; }
export function walk(ch, t, sp = 7) { const s = Math.sin(t * sp); ch.legs[0].rotation.x = 0.7 * s; ch.legs[1].rotation.x = -0.7 * s; ch.arms[0].rotation.x = -0.6 * s; ch.arms[1].rotation.x = 0.6 * s; ch.body.position.y = Math.abs(Math.cos(t * sp)) * 0.15; }
export function climb(ch, t, sp = 6) { const s = Math.sin(t * sp); ch.arms[0].rotation.x = -2.6 + 0.4 * s; ch.arms[1].rotation.x = -2.6 - 0.4 * s; ch.legs[0].rotation.x = -0.5 - 0.4 * s; ch.legs[1].rotation.x = -0.5 + 0.4 * s; }
export function wave(ch, t, arm = 1) { const a = ch.arms[arm]; a.rotation.x = 0; a.rotation.z = (arm ? 1 : -1) * (2.6 + 0.35 * Math.sin(t * 10)); }
export function armsUp(ch, t, k = 1) { ch.arms[0].rotation.z = -2.7 * k - 0.15 * Math.sin(t * 9); ch.arms[1].rotation.z = 2.7 * k + 0.15 * Math.sin(t * 9 + 1); }
export function point(ch, arm = 1) { ch.arms[arm].rotation.x = -1.55; }
export function headPos(ch) { const v = new THREE.Vector3(0, 0.68, 0); ch.neck.updateWorldMatrix(true, false); return v.applyMatrix4(ch.neck.matrixWorld); }
