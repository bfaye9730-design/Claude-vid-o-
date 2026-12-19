// Prop library for "the higher you live": shacks, towers, spires, clouds, moon, golden mansion, key, screens, dinosaur...
import * as THREE from "three";
import { std, ctex, tmat, rbox, box, cyl, sph, at, add, rng, faceImage } from "./sb.js";

export function planksTex(c1 = "#8a6440", c2 = "#6e4c2e", seed = 3) {
  return ctex(256, 256, (g, w, h) => {
    const r = rng(seed); g.fillStyle = c1; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      const c = new THREE.Color(c1).lerp(new THREE.Color(c2), r()); g.fillStyle = "#" + c.getHexString(); g.fillRect(x, 0, 30, h);
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(x + 30, 0, 2, h);
      g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 6 + k * 6, 0); g.bezierCurveTo(x + 4 + k * 6, h / 3, x + 10 + k * 6, (2 * h) / 3, x + 6 + k * 6, h); g.stroke(); }
      g.fillStyle = "#333"; g.beginPath(); g.arc(x + 15, 20 + r() * 6, 2.5, 0, 7); g.arc(x + 15, h - 24, 2.5, 0, 7); g.fill();
    }
  }, [1, 1]);
}
export function windowsTex(wall, glass, cols = 4, rows = 4, lit = 0.2, seed = 1) {
  return ctex(256, 256, (g, w, h) => {
    const r = rng(seed); g.fillStyle = wall; g.fillRect(0, 0, w, h);
    const cw = w / cols, rh = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      g.fillStyle = r() < lit ? "#fff3c4" : glass; g.fillRect(i * cw + cw * 0.14, j * rh + rh * 0.18, cw * 0.72, rh * 0.62);
      g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(i * cw + cw * 0.14, j * rh + rh * 0.18, cw * 0.18, rh * 0.62);
    }
    g.fillStyle = "rgba(0,0,0,0.12)"; for (let j = 0; j < rows; j++) g.fillRect(0, j * rh, w, 4);
  });
}
const dirtTex = ctex(512, 512, (g, w, h) => { const r = rng(5); g.fillStyle = "#5e4030"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.12)" : "rgba(255,220,180,0.08)"; const s = 2 + r() * 6; g.fillRect(r() * w, r() * h, s, s); } }, [24, 24]);
const concreteTex = ctex(256, 256, (g, w, h) => { const r = rng(8); g.fillStyle = "#c9c9c4"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.08)"; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); }, [40, 8]);

export function ground() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }

// raised rich-district platform (cliff wall + sidewalk on top), front edge at z=zEdge, height hgt
export function platform(w = 400, d = 400, hgt = 9) {
  const g = new THREE.Group();
  const wall = box(w, hgt, d, new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.9 })); wall.position.set(0, hgt / 2, -d / 2); g.add(wall);
  const walk = box(w, 0.3, 6, std("#e6e3dc")); walk.position.set(0, hgt + 0.15, -3); g.add(walk);
  const curb = box(w, 0.45, 0.5, std("#f2f2f2")); curb.position.set(0, hgt + 0.22, -6.2); g.add(curb);
  const road = box(w, 0.1, 12, std("#3b3d44")); road.position.set(0, hgt + 0.05, -12.5); g.add(road);
  for (let x = -w / 2 + 6; x < w / 2; x += 10) { const l = box(4, 0.12, 0.4, std("#f6f6f6")); l.position.set(x, hgt + 0.11, -12.5); g.add(l); }
  const rail = new THREE.Group(); g.add(rail);
  for (let x = -w / 2; x < w / 2; x += 3) { const p = box(0.15, 1.6, 0.15, std("#dfe3ea", { metalness: 0.5, roughness: 0.3 })); p.position.set(x, hgt + 0.8, -0.3); rail.add(p); }
  const top = box(w, 0.15, 0.2, std("#dfe3ea", { metalness: 0.5, roughness: 0.3 })); top.position.set(0, hgt + 1.6, -0.3); rail.add(top);
  return g;
}
export function streetLamp() {
  const g = new THREE.Group(), m = std("#2c3038", { metalness: 0.5, roughness: 0.4 });
  add(g, at(cyl(0.12, 0.18, 7, m, 12), 0, 3.5, 0), at(box(1.4, 0.15, 0.2, m), 0.6, 7, 0), at(box(0.7, 0.3, 0.5, std("#fff7d6", { emissive: "#ffe9a0", emissiveIntensity: 0.6 })), 1.2, 6.85, 0));
  return g;
}
// poor wooden shack with slanted tin roof
export function shack(seed = 1, w = 6, h = 5, d = 5) {
  const g = new THREE.Group(), r = rng(seed);
  const wood = new THREE.MeshStandardMaterial({ map: planksTex(["#8a6440", "#7c5a3c", "#93714e"][seed % 3], "#5c3f26", seed), roughness: 0.9 });
  add(g, at(box(w, h, d, wood), 0, h / 2, 0));
  const tin = tmat(128, 128, (c, W, H) => { c.fillStyle = "#8f969c"; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) { c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(x, 0, 4, H); c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(x + 10, 0, 3, H); } c.fillStyle = "rgba(150,70,20,0.45)"; c.fillRect(W * 0.6, H * 0.2, W * 0.3, H * 0.4); });
  add(g, at(box(w + 1.2, 0.2, d + 1.4, tin), 0, h + 0.3, 0, 0.12, 0, 0));
  add(g, at(box(1.6, 3.2, 0.15, std("#4a3020")), -w * 0.2, 1.6, d / 2 + 0.05));
  add(g, at(box(1.2, 1.0, 0.12, std("#2a3640", { roughness: 0.2 })), w * 0.25, h * 0.6, d / 2 + 0.05));
  add(g, at(box(1.5, 0.15, 0.15, std("#5c3f26")), w * 0.25, h * 0.6, d / 2 + 0.12, 0, 0, 0.6 + r() * 0.3));
  return g;
}
// HUSS's house: a tiny wooden crate next to the dump, door on +z
export function hussBox() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: planksTex("#9a7448", "#6e4f30", 11), roughness: 0.9 });
  add(g, at(box(6, 7.5, 6, wood), 0, 3.75, 0));
  const frame = std("#5a3d22");
  for (const [x, y, z, w, h, d] of [[0, 7.4, 3.05, 6.2, 0.4, 0.2], [0, 0.2, 3.05, 6.2, 0.4, 0.2], [-2.9, 3.75, 3.05, 0.4, 7.5, 0.2], [2.9, 3.75, 3.05, 0.4, 7.5, 0.2]]) g.add(at(box(w, h, d, frame), x, y, z));
  g.add(at(box(9, 0.3, 0.4, frame), 0, 3.75, 3.1, 0, 0, Math.atan2(7, 5.6)));
  const door = new THREE.Group(); door.position.set(-1.3, 0, 3.12); g.add(door);
  door.add(at(box(2.6, 5.6, 0.18, std("#4a3020")), 1.3, 2.8, 0)); door.add(at(sph(0.15, std("#c8a24a", { metalness: 0.6 })), 2.3, 2.8, 0.15));
  g.userData.door = door;
  const sign = tmat(256, 96, (c, W, H) => { c.fillStyle = "#e9dcc0"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a2410"; c.font = "900 60px Georgia"; c.textAlign = "center"; c.fillText("HOME", W / 2, 70); });
  g.add(at(box(2.4, 0.9, 0.1, sign), 1.6, 6.4, 3.2, 0, 0, -0.08));
  return g;
}
export function dump(seed = 4) {
  const g = new THREE.Group(), r = rng(seed);
  const bag = [std("#253a2a"), std("#1d1d22"), std("#3a4a3a")];
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = r() * 7, s = 0.9 + r() * 1.1; const b = sph(s, bag[i % 3], 12); b.scale.y = 0.8; b.position.set(Math.cos(a) * d, s * 0.6 + Math.max(0, 4 - d) * 0.9, Math.sin(a) * d); g.add(b); }
  for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = r() * 6; g.add(at(box(1 + r() * 1.5, 0.8 + r(), 1 + r(), std(["#b08850", "#9aa0a8", "#c44", "#3a6ea5"][i % 4])), Math.cos(a) * d, 1.5 + r() * 3, Math.sin(a) * d, r(), r(), r())); }
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.35, 10, 18), std("#151515")); t.castShadow = true; g.add(at(t, -5 + i * 3, 0.4, 5 + r(), Math.PI / 2, 0, 0)); }
  return g;
}
export function ladder(h = 10, broken = 3) {
  const g = new THREE.Group(), m = std("#8a6a44");
  add(g, at(box(0.25, h, 0.25, m), -0.8, h / 2, 0), at(box(0.25, h, 0.25, m), 0.8, h / 2, 0));
  for (let i = 1; i < h / 1.1; i++) if (i !== broken) g.add(at(box(1.6, 0.18, 0.18, m), 0, i * 1.1, 0));
  g.add(at(box(0.7, 0.18, 0.18, m), -0.5, broken * 1.1 - 0.2, 0, 0, 0, -0.5));
  return g;
}
// a tower with N floors (3.6 per floor). kind: "small" | "glass"
export function tower(floors, o = {}) {
  const g = new THREE.Group(), fh = 3.6, H = floors * fh, w = o.w || 14, d = o.d || 14;
  const tex = windowsTex(o.wall || "#e8e4da", o.glass || "#7fb6e0", 4, 1, o.lit ?? 0.15, o.seed || 1); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 14, floors);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: o.metal || 0 });
  add(g, at(box(w, H, d, m), 0, H / 2, 0));
  const trim = std(o.trim || "#ffffff"); g.add(at(box(w + 0.8, 0.8, d + 0.8, trim), 0, H + 0.4, 0));
  if (o.bands) for (let y = o.bands; y < H; y += o.bands) g.add(at(box(w + 0.5, 0.5, d + 0.5, trim), 0, y, 0));
  g.userData.H = H + 0.8;
  return g;
}
// a rich-family penthouse on top of a tower: white villa + pool + palm, at local y=0
export function penthouse(o = {}) {
  const g = new THREE.Group();
  const deck = box(20, 0.6, 20, std("#f3efe6")); deck.position.y = 0.3; g.add(deck);
  const villa = box(10, 6, 7, std("#ffffff")); villa.position.set(-4, 3.6, -5.5); g.add(villa);
  g.add(at(box(9, 4.5, 0.15, std("#8fd0ff", { roughness: 0.05, metalness: 0.3 })), -4, 3.4, -1.95));
  g.add(at(box(11, 0.4, 8, std(o.trim || "#e8b828")), -4, 6.7, -5.5));
  g.add(at(pool(8, 6), 4, 0.6, 4));
  return g;
}
export function pool(w = 8, d = 6) {
  const g = new THREE.Group();
  const water = tmat(256, 256, (c, W, H) => { c.fillStyle = "#3fc6f0"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 5; for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, i * 30 + 10 + Math.sin(x * 0.07 + i) * 6); c.stroke(); } }, { roughness: 0.1, emissive: "#0a5a80", emissiveIntensity: 0.25 });
  g.add(at(box(w, 0.2, d, water), 0, 0.25, 0));
  const rim = std("#ffffff");
  for (const [x, z, ww, dd] of [[0, d / 2 + 0.3, w + 1.2, 0.6], [0, -d / 2 - 0.3, w + 1.2, 0.6], [w / 2 + 0.3, 0, 0.6, d], [-w / 2 - 0.3, 0, 0.6, d]]) g.add(at(box(ww, 0.6, dd, rim), x, 0.3, z));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.35, 12, 24), std("#ffd23f")); ring.castShadow = true; g.add(at(ring, w * 0.2, 0.45, -d * 0.1, Math.PI / 2, 0, 0));
  return g;
}
export function palm(h = 7) {
  const g = new THREE.Group(); g.add(at(cyl(0.25, 0.4, h, std("#8a6a44"), 10), 0, h / 2, 0));
  for (let i = 0; i < 6; i++) { const l = box(4, 0.1, 1.1, std("#3fa34d")); const a = (i / 6) * Math.PI * 2; l.position.set(Math.cos(a) * 1.7, h - 0.4, Math.sin(a) * 1.7); l.rotation.set(0, -a, -0.45); g.add(l); }
  return g;
}
// tall glass tower for rich families: y up to H, gold trim, penthouse on top
export function richTower(H = 220, seed = 2, trim = "#e8b828") {
  const floors = Math.round(H / 3.6);
  const g = tower(floors, { w: 16, d: 16, wall: "#d9ecf8", glass: "#4f9fd8", trim, bands: 36, seed, lit: 0.1, metal: 0.1 });
  const top = penthouse({ trim }); top.position.y = g.userData.H; g.add(top);
  const pm = palm(); pm.position.set(8, g.userData.H + 0.6, -8); g.add(pm);
  return g;
}
// billionaire spire that reaches space, with a golden mini-mansion on top
export function spire(H = 900, seed = 5) {
  const g = new THREE.Group();
  const tex = windowsTex("#e9f2fa", "#6aa8dc", 3, 1, 0.1, seed); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, H / 4);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 });
  g.add(at(cyl(5, 8, H, m, 16), 0, H / 2, 0));
  const gold = std("#e2b22b", { metalness: 0.6, roughness: 0.3 });
  for (let y = 60; y < H; y += 60) g.add(at(cyl(6.5, 6.5, 1, gold, 16), 0, y, 0));
  const disk = cyl(16, 10, 3, std("#f4f1ea"), 32); disk.position.y = H + 1.5; g.add(disk);
  const ring = cyl(16.3, 16.3, 1, gold, 32); ring.position.y = H + 2.6; g.add(ring);
  const mini = mansion(0.35); mini.position.y = H + 3; g.add(mini);
  g.userData.H = H + 3;
  return g;
}
export function cloud(seed = 1, s = 1) {
  const g = new THREE.Group(), r = rng(seed), m = std("#ffffff", { roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.12 });
  for (let i = 0; i < 9; i++) { const rr = 3 + r() * 4; const b = sph(rr, m, 16); b.castShadow = false; b.position.set((r() - 0.5) * 18, r() * 3, (r() - 0.5) * 8); g.add(b); }
  g.scale.setScalar(s); return g;
}
export function moon(r = 60) {
  const tex = ctex(512, 256, (g, w, h) => { const q = rng(12); g.fillStyle = "#d8d8d2"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = q() * w, y = q() * h, s = 4 + q() * 22; g.fillStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.15)"; g.beginPath(); g.arc(x - 2, y - 2, s * 0.7, 0, 7); g.fill(); } });
  const m = sph(r, new THREE.MeshStandardMaterial({ map: tex, roughness: 1, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25 }), 48);
  m.castShadow = false; return m;
}
// golden mansion (palace). scale s. front (doors) towards +z. Doors in userData.doors [left,right]
export function mansion(s = 1) {
  const g = new THREE.Group();
  const gold = std("#e8b62a", { metalness: 0.55, roughness: 0.3 });
  const white = std("#fbf6e8");
  const diamond = std("#bfefff", { roughness: 0.05, metalness: 0.2, emissive: "#7fd8ff", emissiveIntensity: 0.45 });
  add(g, at(box(60, 3, 40, white), 0, 1.5, 0));
  add(g, at(box(52, 18, 30, gold), 0, 12, -2));
  add(g, at(box(54, 1.2, 32, white), 0, 21.6, -2));
  // columns + portico
  for (let i = 0; i < 8; i++) add(g, at(cyl(0.9, 1.0, 17, white, 16), -21 + i * 6, 11.5, 15));
  add(g, at(box(50, 2, 4, white), 0, 21, 15));
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 26, 7, 3, 1), white); ped.rotation.set(Math.PI / 2, 0, 0); ped.scale.set(1, 0.2, 1);
  // windows (diamond)
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { if (r === 0 && (i === 2 || i === 3)) continue; add(g, at(box(4.2, 5, 0.3, diamond), -20 + i * 8, 7.5 + r * 8.5, 13.05)); }
  // big double door
  const doors = [];
  for (const sd of [-1, 1]) { const p = new THREE.Group(); p.position.set(sd * 6, 3, 13.1); g.add(p); const d = box(6, 11, 0.5, std("#c9961c", { metalness: 0.7, roughness: 0.25 })); d.position.set(-sd * 3, 5.5, 0); p.add(d); const k = sph(0.4, white); k.position.set(-sd * 5.3, 5.5, 0.4); p.add(k); doors.push(p); }
  add(g, at(box(13, 11, 0.2, std("#fff2c0", { emissive: "#ffe28a", emissiveIntensity: 1.2 })), 0, 8.5, 12.9));
  // steps
  for (let i = 0; i < 4; i++) add(g, at(box(18 - i, 0.75, 2.4, white), 0, 0.37 + i * 0.75 - 0.0, 20 - i * 1.6 + 0.2));
  // central dome + towers
  add(g, at(cyl(12, 13, 4, white, 32), 0, 24, -2));
  const dome = sph(11, gold, 40); dome.scale.y = 1.05; dome.position.set(0, 26, -2); g.add(dome);
  add(g, at(cyl(0.4, 0.4, 6, gold, 8), 0, 40, -2), at(sph(1.2, gold), 0, 43.5, -2));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 27, z = sz * 15 - 2;
    add(g, at(cyl(3, 3.4, 30, white, 20), x, 15, z), at(cyl(3.6, 3.6, 1.5, gold, 20), x, 30.5, z));
    const d = sph(3.2, gold, 20); d.scale.y = 1.4; d.position.set(x, 32, z); g.add(d);
    add(g, at(cyl(0.2, 0.2, 4, gold, 6), x, 37.5, z));
  }
  g.userData.doors = doors;
  g.scale.setScalar(s);
  return g;
}
export function key() {
  const g = new THREE.Group(), m = std("#ffd54a", { metalness: 0.8, roughness: 0.2, emissive: "#ffb000", emissiveIntensity: 0.45 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 12, 28), m); bow.castShadow = true; bow.position.x = -0.9; g.add(bow);
  g.add(at(cyl(0.11, 0.11, 1.8, m, 10), 0.4, 0, 0, 0, 0, Math.PI / 2));
  g.add(at(box(0.18, 0.4, 0.18, m), 1.1, -0.25, 0), at(box(0.18, 0.3, 0.18, m), 0.8, -0.2, 0));
  return g;
}
// dynamic screen (canvas texture): modes off|scan|owner|warn|fall|pushed
export function screen(w = 32, h = 18) {
  const g = new THREE.Group();
  const c = document.createElement("canvas"); c.width = 1024; c.height = 576;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  g.add(at(box(w + 1.4, h + 1.4, 0.8, std("#16161a", { roughness: 0.3 })), 0, 0, -0.45));
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); g.add(p);
  let last = "";
  g.userData.set = (mode, k = 0) => {
    const key = mode + Math.round(k * 10); if (key === last) return; last = key;
    drawScreen(c.getContext("2d"), c.width, c.height, mode, k); tex.needsUpdate = true;
  };
  g.userData.set("off");
  return g;
}
const hussFace = faceImage({ eyes: "wide", mouth: "o", brows: "up" }, 512);
function drawScreen(g, W, H, mode, k) {
  g.fillStyle = mode === "off" ? "#0c0d12" : mode === "warn" || mode === "fall" || mode === "pushed" ? "#2a0406" : "#06223f"; g.fillRect(0, 0, W, H);
  if (mode === "off") return;
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 64px Montserrat, sans-serif";
  if (mode === "scan") {
    g.strokeStyle = "rgba(80,200,255,0.25)"; g.lineWidth = 2; for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = "#7fe0ff"; g.fillText("SCANNING" + ".".repeat(1 + Math.floor(k * 10) % 3), W / 2, H / 2);
    g.fillStyle = "#7fe0ff"; g.fillRect(W * 0.2, H * 0.68, W * 0.6 * k, 18); g.strokeStyle = "#7fe0ff"; g.strokeRect(W * 0.2, H * 0.68, W * 0.6, 18);
    return;
  }
  if (mode === "owner") {
    g.fillStyle = "#e8b828"; g.font = "900 50px Montserrat, sans-serif"; g.fillText("NEW OWNER IDENTIFIED", W / 2, 60);
    const img = hussFace.userData.canvas; g.drawImage(img, W / 2 - 210, 110, 420, 420);
    g.fillStyle = "#1b2a4e"; g.fillRect(W / 2 - 210, 110, 420, 120); g.fillStyle = "#e8b828"; g.font = "900 80px Georgia, serif"; g.fillText("H", W / 2, 175);
    g.strokeStyle = "#e8b828"; g.lineWidth = 8; g.strokeRect(W / 2 - 210, 110, 420, 420);
    return;
  }
  const L = mode === "warn" ? ["WARNING"] : mode === "fall" ? ["THE LAST OWNER", "DIDN'T FALL"] : ["HE WAS", "PUSHED"];
  g.fillStyle = "#ff2a2a"; g.font = `900 ${mode === "warn" ? 130 : 84}px Montserrat, sans-serif`; L.forEach((x, i) => g.fillText(x, W / 2, H / 2 + (i - (L.length - 1) / 2) * 100));
  g.fillStyle = "#ff2a2a"; for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 10, 40); g.lineTo(x - 30, 40); g.fill(); g.beginPath(); g.moveTo(x, H - 40); g.lineTo(x + 40, H - 40); g.lineTo(x + 10, H); g.lineTo(x - 30, H); g.fill(); }
}
// basketball court on a deck (local origin at centre, hoop at -z end)
export function court(w = 18, d = 26) {
  const g = new THREE.Group();
  const m = tmat(512, 740, (c, W, H) => { c.fillStyle = "#c98a4e"; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 22) { c.fillStyle = y % 44 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.04)"; c.fillRect(0, y, W, 22); } c.strokeStyle = "#fff"; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28); c.beginPath(); c.moveTo(14, H / 2); c.lineTo(W - 14, H / 2); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 70, 0, 7); c.stroke(); c.fillStyle = "rgba(40,90,200,0.6)"; c.fillRect(W / 2 - 70, 14, 140, 170); c.fillRect(W / 2 - 70, H - 184, 140, 170); c.beginPath(); c.arc(W / 2, 14, 210, 0, Math.PI); c.stroke(); });
  g.add(at(box(w, 0.2, d, m), 0, 0.1, 0));
  g.add(at(hoop(), 0, 0, -d / 2 + 1.2));
  return g;
}
export function hoop() {
  const g = new THREE.Group(), pm = std("#2c3038", { metalness: 0.5 });
  g.add(at(cyl(0.25, 0.3, 10, pm, 12), 0, 5, -1.6));
  g.add(at(box(0.3, 0.3, 1.8, pm), 0, 10, -0.8));
  const bb = tmat(256, 160, (c, W, H) => { c.fillStyle = "#fafafa"; c.fillRect(0, 0, W, H); c.strokeStyle = "#e04020"; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, H - 12); c.strokeRect(W / 2 - 40, H - 80, 80, 60); });
  g.add(at(box(4, 2.6, 0.2, bb), 0, 10.6, 0));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 8, 32), std("#ff5a1f")); rim.rotation.x = Math.PI / 2; rim.position.set(0, 10, 1.0); g.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.55, 1.3, 16, 3, true), new THREE.MeshStandardMaterial({ color: "#ffffff", wireframe: true })); net.position.set(0, 9.35, 1.0); g.add(net);
  return g;
}
// blocky pet T-rex, faces +z. userData.jaw
export function dino() {
  const g = new THREE.Group(), m = std("#4caf50", { roughness: 0.5 }), belly = std("#c5e1a5"), dk = std("#2e7d32");
  add(g, at(rbox(5, 5, 8, m, 0.6), 0, 7, 0), at(rbox(3.6, 4, 0.4, belly, 0.3), 0, 6.6, 4.05));
  add(g, at(rbox(3, 6, 3, m, 0.5), 0, 10.5, 3, 0.5, 0, 0));
  const head = new THREE.Group(); head.position.set(0, 14, 4.6); g.add(head);
  add(head, at(rbox(4, 3, 6, m, 0.5), 0, 0, 1.5));
  const jaw = new THREE.Group(); jaw.position.set(0, -1.2, -0.5); head.add(jaw); add(jaw, at(rbox(3.6, 1, 5.4, dk, 0.3), 0, -0.3, 2.4));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(head, at(cyl(0, 0.18, 0.5, std("#fff"), 6), s * 1.5, -1.6, 0.6 + i * 1.0, Math.PI, 0, 0));
  for (const s of [-1, 1]) { add(head, at(sph(0.55, std("#fff"), 14), s * 1.6, 1.0, 1.8)); add(head, at(sph(0.28, std("#111"), 10), s * 1.95, 1.05, 2.0)); }
  for (const s of [-1, 1]) { add(g, at(rbox(1.8, 5, 2.6, m, 0.4), s * 1.8, 2.5, -0.5), at(rbox(2, 0.8, 3.4, dk, 0.3), s * 1.8, 0.4, 0.3)); add(g, at(rbox(0.6, 1.8, 0.6, m, 0.2), s * 1.4, 7.5, 4.4, -0.6, 0, 0)); }
  let z = -4;
  for (let i = 0; i < 4; i++) { const s = 1 - i * 0.22; add(g, at(rbox(3.6 * s, 3.4 * s, 3.2, m, 0.4), 0, 7.2 + i * 0.3, z)); z -= 3; }
  g.userData.jaw = jaw; g.userData.head = head;
  return g;
}
export function elevator() {
  const g = new THREE.Group(), gold = std("#e8b62a", { metalness: 0.6, roughness: 0.3 });
  const glass = new THREE.MeshStandardMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 });
  add(g, at(cyl(3.2, 3.2, 0.6, gold, 24), 0, 0.3, 0), at(cyl(3.2, 3.2, 0.6, gold, 24), 0, 8.2, 0));
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 7.4, 24, 1, true), glass); gl.position.y = 4.25; g.add(gl);
  return g;
}
export function billboard(w = 22, h = 13) { const s = screen(w, h); return s; }
export function marbleTex() { return ctex(256, 256, (c, W, H) => { c.fillStyle = "#f4f2ee"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(150,140,130,0.25)"; c.lineWidth = 2; const r = rng(3); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(r() * W, 0); c.bezierCurveTo(r() * W, H / 3, r() * W, (2 * H) / 3, r() * W, H); c.stroke(); } c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(0, 0, W, 3); c.fillRect(0, 0, 3, H); }, [10, 10]); }
// mansion interior hall: closed room centred at origin, giant screen at -z wall
export function hall() {
  const g = new THREE.Group(), W = 70, D = 80, H = 34;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: 0.25 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wall = std("#f6edd6"), gold = std("#e8b62a", { metalness: 0.55, roughness: 0.3 });
  add(g, at(box(W, H, 1, wall), 0, H / 2, -D / 2), at(box(W, H, 1, wall), 0, H / 2, D / 2), at(box(1, H, D, wall), -W / 2, H / 2, 0), at(box(1, H, D, wall), W / 2, H / 2, 0));
  add(g, at(box(W, 1, D, std("#fbf6e8")), 0, H, 0));
  g.add(at(box(10, 0.08, D - 6, std("#c0182a", { roughness: 0.9 })), 0, 0.04, 2));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { add(g, at(cyl(1.1, 1.2, H, wall, 16), s * 16, H / 2, -24 + i * 16), at(cyl(1.5, 1.5, 1.2, gold, 16), s * 16, 0.6, -24 + i * 16), at(cyl(1.5, 1.5, 1.2, gold, 16), s * 16, H - 0.6, -24 + i * 16)); }
  for (let i = 0; i < 3; i++) { const c = new THREE.Group(); c.position.set(0, H - 5, -20 + i * 20); g.add(c); add(c, at(cyl(0.1, 0.1, 4, gold, 6), 0, 2.5, 0), at(new THREE.Mesh(new THREE.TorusGeometry(3, 0.25, 8, 24), gold), 0, 0, 0, Math.PI / 2, 0, 0)); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; add(c, at(sph(0.45, std("#fff8d8", { emissive: "#ffe6a0", emissiveIntensity: 1.5 }), 10), Math.cos(a) * 3, 0.3, Math.sin(a) * 3)); } }
  for (let x = -W / 2 + 0.6; x < W / 2; x += 0.8 * W) { }
  add(g, at(box(W, 2, 0.6, gold), 0, H - 2, -D / 2 + 0.6));
  const scr = screen(40, 22.5); scr.position.set(0, 16, -D / 2 + 1.2); g.add(scr);
  g.userData.screen = scr;
  return g;
}
