// kit.js — shared props for episodes 5-8 (opaque textures only: no transparent-edged sprites)
import { THREE, V, clamp, sm, rbm, mesh, cvTex, JF, rr, glowSprite } from "./lib.js";

// cached canvas textures (key -> texture) so per-frame updates do not leak
const TC = new Map();
export function ctex(key, w, h, draw) { let t = TC.get(key); if (!t) { t = cvTex(w, h, draw); TC.set(key, t); } return t; }

// an opaque plane stuck on a character's torso front (badge / battery / screen)
export function chestPlate(ch, w = 1.1, h = 0.6, y = 0.35) {
  const m = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.4, emissive: "#fff", emissiveIntensity: 0.35 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(0, y, 0.515); ch.torso.add(p);
  const plate = { mesh: p, mat: m, key: "", set(key, tw, th, draw) { if (key !== plate.key) { plate.key = key; m.map = m.emissiveMap = ctex(key, tw, th, draw); m.needsUpdate = true; } p.visible = true; }, hide() { p.visible = false; } };
  return plate;
}

// battery icon texture: pct 0..100
export function batteryDraw(pct, opts = {}) {
  return (g, w, h) => {
    g.fillStyle = "#14161c"; g.fillRect(0, 0, w, h);
    const col = pct > 50 ? "#3ee06a" : pct > 15 ? "#ffd23f" : "#ff3b4a";
    g.strokeStyle = "#f4f6f8"; g.lineWidth = 10; rr(g, 18, 22, w - 62, h - 44, 16); g.stroke();
    g.fillStyle = "#f4f6f8"; g.fillRect(w - 40, h / 2 - 22, 18, 44);
    const fw = (w - 86) * clamp(pct / 100, 0, 1);
    if (fw > 0) { g.fillStyle = col; rr(g, 30, 34, Math.max(fw, 10), h - 68, 8); g.fill(); }
    g.fillStyle = opts.textColor || "#ffffff"; g.font = `900 ${Math.floor(h * 0.42)}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 8; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(opts.label ?? pct + "%", (w - 24) / 2, h / 2 + 2); g.fillText(opts.label ?? pct + "%", (w - 24) / 2, h / 2 + 2);
    if (opts.bolt) { g.fillStyle = "#ffe14d"; g.beginPath(); g.moveTo(w * 0.2, h * 0.12); g.lineTo(w * 0.1, h * 0.55); g.lineTo(w * 0.18, h * 0.55); g.lineTo(w * 0.12, h * 0.9); g.lineTo(w * 0.28, h * 0.42); g.lineTo(w * 0.2, h * 0.42); g.closePath(); g.fill(); }
  };
}

// a newborn wrapped in a blanket (lying along +z when ry = 0); s = scale
export function baby(col = "#ffd6e6", skin = "#f6d3b5") {
  const g = new THREE.Group();
  const bl = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.0, 8, 16), sm(col, { roughness: 0.9 })); bl.rotation.x = Math.PI / 2; bl.castShadow = true; g.add(bl);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 14), sm(skin)); hd.position.set(0, 0.15, 1.0); hd.castShadow = true; g.add(hd);
  const fm = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.6 }); const face = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), fm); face.position.set(0, 0.43, 1.42); face.rotation.x = -0.6; g.add(face);
  g.userData.face = fm;
  g.setFace = (kind) => { fm.map = ctex("babyface" + kind, 128, 128, (c, w, h) => { c.fillStyle = skin; c.fillRect(0, 0, w, h); c.strokeStyle = "#2a1d16"; c.fillStyle = "#2a1d16"; c.lineWidth = 7; c.lineCap = "round";
    if (kind === "cry") { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 18, 50); c.lineTo(w / 2 + s * 34, 58); c.stroke(); } c.beginPath(); c.ellipse(w / 2, 90, 16, 12, 0, 0, 7); c.fill(); c.fillStyle = "#6ec3ff"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + s * 28, 74, 5, 9, 0, 0, 7); c.fill(); } }
    else if (kind === "laugh") { for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * 26, 60, 10, Math.PI, 0); c.stroke(); } c.fillStyle = "#c0392b"; c.beginPath(); c.arc(w / 2, 82, 18, 0, Math.PI); c.fill(); }
    else { for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * 26, 56, 10, 0.2, Math.PI - 0.2); c.stroke(); } c.beginPath(); c.arc(w / 2, 84, 8, 0.2, Math.PI - 0.2); c.stroke(); }
    c.fillStyle = "rgba(255,120,140,0.35)"; for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * 40, 80, 10, 0, 7); c.fill(); } }); fm.needsUpdate = true; };
  g.setFace("sleep");
  return g;
}

// a tube between moving points (rebuilt on demand)
export function cord(parent, color = "#3ee06a", r = 0.07) {
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.4 });
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.castShadow = true; parent.add(m);
  const beads = []; for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.OctahedronGeometry(r * 2.2), new THREE.MeshBasicMaterial({ color: "#eaffd9", toneMapped: false })); parent.add(b); beads.push(b); }
  const c = { mesh: m, mat, beads, curve: null,
    set(pts, t = 0, dir = 1) { parent.updateMatrixWorld(true); const curve = new THREE.CatmullRomCurve3(pts.map((p) => parent.worldToLocal(p.clone()))); c.curve = curve; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(curve, 40, r, 10, false); m.visible = true;
      beads.forEach((b, i) => { const f = ((t * 0.45 * dir + i / beads.length) % 1 + 1) % 1; b.position.copy(curve.getPointAt(f)); b.visible = true; b.rotation.set(t * 3, t * 2, 0); }); },
    hide() { m.visible = false; for (const b of beads) b.visible = false; } };
  c.hide(); return c;
}

// birthday cake with candles (flames are small emissive meshes)
export function cake(text = "おめでとう") {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.7, 32), sm("#fff4f0")); base.position.y = 0.35; base.castShadow = true; g.add(base);
  const cr = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 8, 32), sm("#ff9ec4")); cr.rotation.x = Math.PI / 2; cr.position.y = 0.7; g.add(cr);
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), sm("#e8253a")); s.position.set(Math.cos(i * 0.785) * 0.7, 0.8, Math.sin(i * 0.785) * 0.7); g.add(s); }
  const flames = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), sm(["#6ec3ff", "#ffd23f", "#ff9ec4", "#8de08d", "#c9a0ff"][i])); cd.position.set(Math.cos(a) * 0.38, 0.95, Math.sin(a) * 0.38); g.add(cd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffcf5a", toneMapped: false })); fl.scale.y = 1.6; fl.position.set(Math.cos(a) * 0.38, 1.28, Math.sin(a) * 0.38); g.add(fl); flames.push(fl); }
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.36), sm("#fff", { map: cvTex(256, 92, (c, w, h) => { c.fillStyle = "#fff8e8"; c.fillRect(0, 0, w, h); c.fillStyle = "#7a3b1e"; c.font = `bold 46px ${JF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 2); }) }));
  pl.position.set(0, 0.72, 0.1); pl.rotation.x = -Math.PI / 2; g.add(pl);
  const light = new THREE.PointLight("#ffb45a", 4, 8, 1.6); light.position.y = 1.8; g.add(light);
  g.userData.flames = flames; g.userData.light = light;
  return g;
}

// a flat paper / photo / note plane with a drawn texture
export function paper(w, h, tw, th, draw, opts = {}) {
  const t = cvTex(tw, th, draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.85, map: t, emissiveMap: t, emissive: "#fff", emissiveIntensity: opts.glow ?? 0.12, side: THREE.DoubleSide }));
  return m;
}
