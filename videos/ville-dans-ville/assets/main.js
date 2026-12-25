// "Ville dans la ville": endless zoom through 11 nested cities. Every city is 1/R of its parent, so the scene is self-similar:
// the camera never moves, the worlds grow around the fixed point. One loop = 11 x 55 frames, perfectly periodic.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Kit, person, paving, rng, pick, SKIN } from "./kit.js";
import { W } from "./worlds.js";
const N = 11, R = 22, FP = 55, FPS = 30, H = 2.7, D = 192, PITCH = 0.665, L = (N * FP) / FPS, T = FP / FPS;
const canvas = document.getElementById("gl"), renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 8, 5000);
cam.position.set(0, Math.sin(PITCH) * D, Math.cos(PITCH) * D); cam.lookAt(0, 0, 0); cam.setViewOffset(1080, 1920, 0, -110, 1080, 1920); cam.updateMatrixWorld();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const hemi = new THREE.HemisphereLight("#fff", "#fff", 1), sun = new THREE.DirectionalLight("#fff", 2);
sun.position.set(-190, 330, 210); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 230, bottom: -150, near: 10, far: 1000 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.25; sun.shadow.radius = 3; scene.add(hemi, sun, sun.target);
const XS = [0, -12.5, 12.5, -22.5, 22.5, -32.5, 32.5, -42.5, 42.5], ZS = [42, 32, 22, 12, 2, -8, -18, -28, -38];
function ground(w) {
  const c = document.createElement("canvas"); c.width = c.height = 2048; const g = c.getContext("2d"), q = (v) => (v + 50) * 20.48, rect = (col, x0, z0, x1, z1) => { g.fillStyle = col; g.fillRect(q(x0), q(z0), (x1 - x0) * 20.48, (z1 - z0) * 20.48); };
  rect(w.lawn, -50, -50, 50, 50);
  for (const x of XS) for (const z of ZS) if (x || z < -10) rect(w.walk, x - 4.1, z - 4.1, x + 4.1, z + 4.1);
  const vx = [-37.5, -27.5, -17.5, -7, 7, 17.5, 27.5, 37.5], hz = [37, 27, 17, 7, -3, -13, -23, -33, -43], hw = 1.3;
  for (const z of hz) rect(w.road, -50, z - hw + 0.25, 50, z + hw - 0.25); for (const x of vx) rect(w.road, x - hw, -50, x + hw, 50);
  g.setLineDash([26, 22]); g.lineWidth = 3.4; g.strokeStyle = w.line; for (const z of hz) { g.beginPath(); g.moveTo(0, q(z)); g.lineTo(2048, q(z)); g.stroke(); } for (const x of vx) { g.beginPath(); g.moveTo(q(x), 0); g.lineTo(q(x), 2048); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const COST = [
  [{ hat: "curly", hair: "#4a2618", shirt: "#d6322a", skin: SKIN[0], pants: "#2f4f9f" }, { hat: "bun", hair: "#17100e", shirt: "#f0b323", skin: SKIN[1] }],
  [{ hat: "beanie", hc: "#2f7fd6", shirt: "#c8322b", skin: SKIN[0], hair: "#c98a3c" }, { hat: "brim", hc: "#5a3a22", shirt: "#2f6b4f", skin: SKIN[2], hair: "#e9e4da" }],
  [{ hat: "chef", shirt: "#ffffff", skin: SKIN[1], pants: "#d86a9a", apron: "#ff9cc4" }, { hat: "bun", hair: "#ff8fc0", shirt: "#7fd6bd", skin: SKIN[0], pants: "#fff" }],
  [{ hat: "stud", hc: "#7a4526", shirt: "#2368d6", skin: "#ffd23f" }, { hat: "stud", hc: "#e3322b", shirt: "#2fa84a", skin: "#ffd23f", pants: "#2368d6" }],
  [{ hat: "turban", hc: "#fff3dc", shirt: "#f3e6cc", skin: SKIN[3], belt: "#b8432f" }, { hat: "long", hair: "#1a1210", shirt: "#1f9a9f", skin: SKIN[1], belt: "#ffc933" }],
  [{ hat: "long", hair: "#2f8fe0", shirt: "#ff8a4a", skin: SKIN[2], pants: "#1f9a9f" }, { hat: "helmet", shirt: "#26324a", skin: SKIN[0], belt: "#ffc933" }],
  [{ hat: "mohawk", hc: "#3df0ff", hair: "#1a1c33", shirt: "#23264a", skin: SKIN[0], belt: "#ff4fd0" }, { hat: "mohawk", hc: "#ff4fd0", hair: "#1a1c33", shirt: "#2e2350", skin: SKIN[1], belt: "#3df0ff" }],
  [{ hat: "bun", hair: "#120d0c", shirt: "#b8242f", skin: SKIN[4], pants: "#8f1a24", belt: "#ffc933" }, { hat: "bun", hair: "#120d0c", shirt: "#26324f", skin: SKIN[0], belt: "#e9e4da" }],
  [{ hat: "crown", hair: "#d99a3a", shirt: "#8f1f35", skin: SKIN[0], belt: "#ffc933" }, { hat: "pirate", hc: "#1c1a22", shirt: "#26324f", skin: SKIN[2], belt: "#ffc933" }],
  [{ hat: "helmet", shirt: "#f4f8ff", skin: SKIN[2], pants: "#f4f8ff", belt: "#f07a1e" }, { hat: "long", hair: "#ffd96a", shirt: "#f4f8ff", skin: SKIN[0], pants: "#dfe7f7", belt: "#2368d6" }],
  [{ hat: "curly", hair: "#a8562a", shirt: "#2f8f4b", skin: SKIN[0], pants: "#5a3a22" }, { hat: "long", hair: "#17100e", shirt: "#f0b323", skin: SKIN[1], pants: "#2f4f9f" }]];
const SH = ["#3f8fe0", "#f0b323", "#8a4fd0", "#e77fb0", "#2fa84a", "#e2622c"], HR = ["#6b3a1f", "#e8c25a", "#1d1412", "#a8562a"];
const worlds = W.map((w, i) => {
  const G = new THREE.Group(), k = new Kit(), r = rng(1000 + i * 37), child = W[(i + 1) % N];
  for (const x of XS) for (const z of ZS) { const q = Math.hypot(x, z); if (q > 47 || q < 19.5 || (!x && z > 0)) continue; const u = Math.min(1, Math.max(0, (22 - z) / 58)), h = 6 + 21 * u * u * (3 - 2 * u) * (1 - Math.abs(x) / 130) + r() * 3.5 * (0.4 + u); k.at(x, 0, z); w.house(k, r, x, z, h, z < -15); }
  k.at(); w.extra(k, r);
  for (const s of [-1, 1]) for (const z of [17.5, 27, 37]) { k.cyl("m", "#20222c", s * 5.1, 0, z, 0.13, 5.4, 1, 8); k.sph("n", i === 6 ? "#9ff4ff" : "#ffe9b0", s * 5.1, 5.6, z, 0.42); }
  k.cyl("m", w.rim, 0, -1.6, 0, 50, 1.55, 1, 64);
  // turntable for the next city
  const top = H - child.b / R; k.cyl("m", "#a8642f", 0, 0.03, 0, 1.6, top - 0.3, 1.2, 28); k.cyl("g", "#b06a30", 0, top - 0.46, 0, 4.9, 0.4, 1, 56); k.cyl("g", "#d08a45", 0, top - 0.1, 0, 4.7, 0.1, 1, 56); for (const q of [4.55, 3.3]) k.tor("m", "#9a5a26", 0, top - 0.02, 0, q, 0.03, Math.PI / 2);
  G.add(k.build());
  const b = new Kit(); w.box(b); const bg = b.build(w.shade !== false); if (w.shade === false) bg.children.forEach((m) => (m.receiveShadow = false)); G.add(bg);
  if (w.glass) { const m = new THREE.Mesh(new THREE.SphereGeometry(w.glass[0], 48, 32, 0, 6.2832, 0, 1.8), new THREE.MeshStandardMaterial({ color: "#eaf6ff", roughness: 0.05, transparent: true, opacity: 0.05, depthWrite: false })); m.position.y = w.glass[1]; m.renderOrder = 6; G.add(m); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(50, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ground(w), roughness: 0.9 })); disc.receiveShadow = true; G.add(disc);
  const pm = new THREE.MeshStandardMaterial({ map: paving(...w.pave), roughness: 0.75 });
  const flatUV = (g) => { const p = g.attributes.position, u = g.attributes.uv; for (let j = 0; j < p.count; j++) u.setXY(j, p.getX(j) / 2.6, p.getZ(j) / 2.6); return g; };
  for (const [g, y] of [[new THREE.CircleGeometry(15.5, 64).rotateX(-Math.PI / 2), 0.05], [new THREE.PlaneGeometry(9.4, 36).rotateX(-Math.PI / 2).translate(0, 0, 31.2), 0.04]]) { const m = new THREE.Mesh(flatUV(g), pm); m.position.y = y; m.receiveShadow = true; G.add(m); }
  const P = [], add = (o, x, z, ry, s, kind) => { const p = person(o); p.position.set(x, 0.05, z); p.rotation.y = ry; p.scale.setScalar(s); Object.assign(p.userData, { x, z, ry, s, kind, ph: r() * 6.28, n: 5 + Math.floor(r() * 4) }); G.add(p); P.push(p); };
  add(COST[i][0], -6.2, 0.9, 0.95, 1.08, "L"); add(COST[i][1], 6.2, 0.9, -0.95, 1.08, "R");
  const crowd = [-0.62, -0.46, -0.3, -0.14, 0.04, 0.2, 0.36, 0.52, 0.66, -1.35, -1.2, 1.3, 1.45]; crowd.forEach((a, j) => { if (r() < 0.14) return; const q = 9.6 + r() * 1.6; add({ hat: "hair", hair: pick(r, HR), shirt: SH[(j * 5 + i) % 6], skin: pick(r, SKIN), pants: pick(r, ["#2b2430", "#26324f", "#5a3a22"]) }, Math.sin(a) * q, -Math.cos(a) * q, -a, 0.98 + r() * 0.1, "C"); });
  for (let j = 0; j < 7; j++) add({ hat: "hair", hair: "#1d1412", shirt: j % 2 ? "#2f8f4b" : "#d6322a", skin: pick(r, SKIN) }, -3 + ((j * 2.3) % 6), 17 + j * 4.4, j % 3 ? Math.PI : 0, 0.92, "W");
  const cars = []; for (const [x, z, s, c] of [[7, 22, -1, "#e2322a"], [-17.5, 24, 1, "#3f8fe0"], [17.5, -2, 1, "#f4f4f4"], [-7, 33, 1, "#f0b323"]]) { if (i === 8 || i === 7) continue; const q = new Kit(); q.rbox("g", c, 0, 0.35, 0, 1.7, 0.8, 3.8); q.rbox("g", "#bfe2f5", 0, 1.05, -0.2, 1.45, 0.75, 1.9); q.rbox("g", c, 0, 1.6, -0.2, 1.4, 0.18, 1.7); for (const a of [-0.8, 0.8]) for (const e of [-1.15, 1.15]) q.cyl("m", "#17171c", a - 0.15, 0.4, e, 0.4, 0.3, 1, 12, 0, -Math.PI / 2); for (const a of [-0.5, 0.5]) q.box("n", "#fff2c0", a, 0.65, 1.9, 0.35, 0.25, 0.08); const m = q.build(); m.position.set(x, 0.03, z); m.rotation.y = s > 0 ? 0 : Math.PI; m.userData = { z, s }; G.add(m); cars.push(m); }
  let fall = null; if (w.fall) { fall = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: w.fall.c }), w.fall.n); fall.frustumCulled = false; fall.userData = { p: Array.from({ length: w.fall.n }, () => { const a = r() * 6.28, q = Math.sqrt(r()) * 46; return [Math.cos(a) * q, r(), Math.sin(a) * q, 0.6 + r() * 0.7, r() * 6.28]; }) }; G.add(fall); }
  const glass = []; [bg, ...G.children].forEach((g) => (g.isMesh ? [g] : g === bg ? g.children : []).forEach((m) => { if (m.material?.transparent && !glass.includes(m)) { m.material = m.material.clone(); m.userData.o = m.material.opacity; glass.push(m); } }));
  scene.add(G); return { glass, G, P, cars, fall, w };
});
// animation clock of a world: seconds since the camera entered it (smooth, never jumps while visible)
const EXP = [0.92, 0.72, 0.7, 0.76, 0.86, 0.76, 1.1, 1.0, 0.86, 0.72, 0.86];
function pose(o, tau) {
  for (const p of o.P) { const u = p.userData, a = tau * 2.1 + u.ph; p.arms[0].rotation.set(0, 0, -0.08); p.arms[1].rotation.set(0, 0, 0.08);
    if (u.kind === "W") { const v = tau * 2.4 + u.ph, d = Math.cos(u.ry); p.position.z = u.z + d * tau * 0.75; p.position.y = 0.05 + Math.abs(Math.sin(v * 1.6)) * 0.06; const s = Math.sin(v * 1.6) * 0.6; p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s; p.arms[0].rotation.x = -s * 0.8; p.arms[1].rotation.x = s * 0.8; }
    else if (u.kind === "C") { p.position.y = 0.05 + Math.max(0, Math.sin(a * 1.7)) * 0.16; p.rotation.y = u.ry + Math.sin(a * 0.5) * 0.12; if (u.n === 7) { p.arms[1].rotation.set(0, 0, 2.7 + Math.sin(a * 3) * 0.25); } }
    else { const m = u.kind === "L" ? 1 : 0, s = m ? 1 : -1; p.position.y = 0.05 + Math.abs(Math.sin(a)) * 0.05; p.rotation.y = u.ry + Math.sin(a * 0.6) * 0.06; p.arms[m].rotation.set(-1.25 + Math.sin(a * 1.5) * 0.1, 0, s * 0.15); p.arms[1 - m].rotation.set(-0.35, 0, -s * 0.12); } }
  for (const c of o.cars) c.position.z = c.userData.z + c.userData.s * tau * 1.5;
  if (o.fall) { const M = new THREE.Matrix4(), f = o.w.fall; o.fall.userData.p.forEach(([x, y, z, v, a], j) => { let q = (y + ((f.up ? 1 : -1) * tau * v) / 14) % 1; q = (q + 1) % 1; const s = f.s * Math.min(1, q * 8, (1 - q) * 8) * Math.max(0, Math.min(1, (0.75 - tau / T) * 3)); M.makeScale(s, s, s).setPosition(x + Math.sin(tau * 0.9 + a), 1 + q * 36, z); o.fall.setMatrixAt(j, M); }); o.fall.instanceMatrix.needsUpdate = true; }
}
const rt = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(renderer, rt);
comp.addPass(new RenderPass(scene, cam)); const ao = new GTAOPass(scene, cam, 1080, 1920); ao.updateGtaoMaterial({ radius: 5, distanceExponent: 1.4, thickness: 6, scale: 1.15, samples: 12, screenSpaceRadius: false }); ao.blendIntensity = 0.85; comp.addPass(ao);
// glass must not write into the ambient-occlusion depth: it would veil everything behind it
const seeThrough = []; scene.traverse((m) => m.isMesh && m.material.transparent && seeThrough.push(m)); worlds.forEach((o) => seeThrough.push(...o.glass.filter((m) => !seeThrough.includes(m))));
const ov = ao._overrideVisibility.bind(ao), rs = ao._restoreVisibility.bind(ao); let was = []; ao._overrideVisibility = () => { ov(); was = seeThrough.map((m) => m.visible); seeThrough.forEach((m) => (m.visible = false)); }; ao._restoreVisibility = () => { rs(); seeThrough.forEach((m, i) => (m.visible = was[i])); };
const bloom = new UnrealBloomPass(new THREE.Vector2(540, 960), 0.32, 0.55, 1.0); comp.addPass(bloom); comp.addPass(new OutputPass());
comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D tDiffuse;varying vec2 v;void main(){vec4 c=texture2D(tDiffuse,v);float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,1.22);vec2 d=v-.5;c.rgb*=1.-.4*smoothstep(.12,.52,dot(d,d)*1.25);gl_FragColor=c;}" }));
const lerp = (a, b, t) => a + (b - a) * t, c1 = new THREE.Color(), fix = (H * R) / (R - 1), mod = (a, n) => ((a % n) + n) % n;
window.__renderAt = (t) => {
  const u = mod(t / T, N), k = Math.floor(u), f = u - k; worlds.forEach((o) => (o.G.visible = false));
  for (let j = k - 1; j <= k + 2; j++) { if (j === k + 2 && f < 0.1) continue; const o = worlds[mod(j, N)], s = Math.pow(R, u - j); o.G.visible = true; o.G.scale.setScalar(s); o.G.position.y = -fix * s; pose(o, (u - j) * T); const v = Math.min(1, Math.max(0, (-0.02 - (u - j)) / 0.4)); o.glass.forEach((m) => { m.material.opacity = m.userData.o * 1.6 * v * v * (3 - 2 * v); m.visible = v > 0; }); }
  const A = W[k].light, B = W[(k + 1) % N].light, e = Math.min(1, Math.max(0, (f - 0.45) / 0.5)), q = e * e * (3 - 2 * e);
  sun.intensity = lerp(A[0], B[0], q) * 1.05; sun.color.set(A[1]).lerp(c1.set(B[1]), q); hemi.intensity = lerp(A[2], B[2], q) * 0.8; hemi.color.set("#ffffff").lerp(c1.set(A[3]).lerp(new THREE.Color(B[3]), q), 0.45); hemi.groundColor.set(A[3]).lerp(c1.set(B[3]), q).multiplyScalar(0.75);
  const n = lerp(W[k].night || 0, W[(k + 1) % N].night || 0, q); scene.environmentIntensity = lerp(0.42, 0.16, n); bloom.strength = lerp(0.2, 0.5, n); renderer.toneMappingExposure = lerp(EXP[k], EXP[(k + 1) % N], q); scene.background = (scene.background || new THREE.Color()).set(A[3]);
  comp.render();
};
window.__info = { N, FP, L, tris: () => renderer.info.render };
window.__ready = true;
