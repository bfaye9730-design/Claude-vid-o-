// fam.js — props and sets shared by the four family fables: Shiba dog, cherry tree, Japanese garden with engawa, wind chime, fire, weather.
import { THREE, V, clamp, lerp, sm, rbm, mesh, cvTex, JF, addSet, lamp, REF, glowSprite, rr } from "./lib.js";
import { strand } from "./char.js";
export const h01 = (i, k = 1) => { const x = Math.sin(i * 127.1 * k + 311.7 * k) * 43758.5453; return x - Math.floor(x); };
const basic = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

// ---------------- dog (faces +z). pose: stand | sit | lie ----------------
export function makeDog(o = {}) {
  const c = o.col || "#d98a3d", w = o.white || "#fff3e0", M = sm(c, { roughness: 0.65 }), W = sm(w, { roughness: 0.65 }), D = sm("#1c1512", { roughness: 0.25 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const tr = rbm(1.25, 1.15, 2.3, M, 0.32); body.add(tr);
  const ch = rbm(1.0, 0.9, 0.5, W, 0.22); ch.position.set(0, -0.12, 0.98); body.add(ch);
  if (o.saddle) { const s = rbm(1.32, 0.62, 1.5, sm(o.saddle, { roughness: 0.7 }), 0.25); s.position.set(0, 0.34, -0.25); body.add(s); }
  if (o.vest) { const s = rbm(1.36, 1.0, 1.1, sm(o.vest, { roughness: 0.6 }), 0.16); s.position.set(0, 0.12, 0.15); body.add(s);
    for (const k of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), sm("#fff", { map: cvTex(220, 96, (g, W2, H) => { g.fillStyle = o.vest; g.fillRect(0, 0, W2, H); g.fillStyle = "#fff"; g.font = `900 62px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("警察", W2 / 2, H / 2 + 3); }) })); p.position.set(k * 0.69, 0.16, 0.15); p.rotation.y = k * Math.PI / 2; body.add(p); } }
  if (o.scar) { const g = new THREE.Group(); g.position.set(0.22, 0.585, -0.2); body.add(g); // hairless burn scar on the back
    const sp = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), sm("#e9a99a", { roughness: 0.55 })); sp.scale.set(0.72, 1.35, 1); sp.rotation.x = -Math.PI / 2; g.add(sp);
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.95), sm("#b85c50")); s1.position.y = 0.012; s1.rotation.y = 0.12; g.add(s1); for (let i = 0; i < 4; i++) { const x = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.055), sm("#b85c50")); x.position.set(0, 0.014, -0.33 + i * 0.22); x.rotation.y = 0.12; g.add(x); } }
  const legs = []; for (const [x, z] of [[-0.38, 0.8], [0.38, 0.8], [-0.38, -0.8], [0.38, -0.8]]) { const p = new THREE.Group(); p.position.set(x, -0.35, z); body.add(p); const l = rbm(0.42, 1.0, 0.44, M, 0.14); l.position.y = -0.42; p.add(l); const f = rbm(0.46, 0.26, 0.58, W, 0.12); f.position.set(0, -0.84, 0.06); p.add(f); legs.push(p); }
  const tail = new THREE.Group(); tail.position.set(0, 0.42, -1.1); body.add(tail);
  if (o.straight) { const t = rbm(0.28, 0.28, 1.1, M, 0.13); t.position.set(0, 0.0, -0.5); t.rotation.x = 0.5; tail.add(t); }
  else { const t = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.17, 14, 28, Math.PI * 1.45), M); t.rotation.set(0, Math.PI / 2, 0); t.position.set(0, 0.34, 0.02); t.castShadow = true; tail.add(t); const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), W); e.position.set(0, 0.0, 0.1); tail.add(e); }
  const neck = new THREE.Group(); neck.position.set(0, 0.5, 0.95); body.add(neck);
  const hd = rbm(1.35, 1.2, 1.12, M, 0.36); hd.position.set(0, 0.55, 0.15); neck.add(hd);
  const mz = rbm(0.8, 0.55, 0.6, W, 0.2); mz.position.set(0, 0.32, 0.82); neck.add(mz);
  for (const s of [-1, 1]) { const ck = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), W); ck.scale.set(1, 0.9, 0.5); ck.position.set(s * 0.42, 0.34, 0.58); neck.add(ck); const br = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), W); br.scale.z = 0.4; br.position.set(s * 0.3, 0.93, 0.71); neck.add(br);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.58, 4), o.ear ? sm(o.ear) : M); ear.position.set(s * 0.45, 1.33, 0.02); ear.rotation.set(0, Math.PI / 4, 0); ear.castShadow = true; neck.add(ear); const ei = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 4), sm("#f4b8a8")); ei.position.set(s * 0.45, 1.28, 0.13); ei.rotation.y = Math.PI / 4; neck.add(ei); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), D); nose.scale.set(1.25, 0.9, 0.8); nose.position.set(0, 0.5, 1.13); neck.add(nose);
  const eo = new THREE.Group(), ec = new THREE.Group(); neck.add(eo, ec);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), D); e.scale.z = 0.5; e.position.set(s * 0.31, 0.7, 0.72); eo.add(e); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), basic("#fff")); hl.position.set(s * 0.31 + 0.04, 0.755, 0.79); eo.add(hl); const cl = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 18, Math.PI), D); cl.position.set(s * 0.31, 0.66, 0.73); ec.add(cl); }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.024, 8, 18, Math.PI), D); mouth.rotation.z = Math.PI; mouth.position.set(0, 0.28, 1.12); neck.add(mouth);
  const open = rbm(0.34, 0.26, 0.12, sm("#8c2230"), 0.05); open.position.set(0, 0.2, 1.09); neck.add(open); const tg = rbm(0.22, 0.1, 0.12, sm("#ff8c9c"), 0.04); tg.position.set(0, 0.13, 1.12); neck.add(tg);
  const tears = []; for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), sm("#8fd6ff", { roughness: 0.1 })); t.scale.y = 1.5; t.position.set(s * 0.33, 0.5, 0.79); neck.add(t); tears.push(t); }
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.1, 10, 28), sm(o.collar || "#e23b3b", { roughness: 0.4 })); col.position.set(0, 0.03, 0.1); col.rotation.x = Math.PI / 2 - 0.35; col.scale.set(1.05, 0.95, 1); neck.add(col);
  const tagG = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 20), sm("#ffd23f", { metalness: 0.7, roughness: 0.25 })); tagG.rotation.x = Math.PI / 2; tagG.position.set(0, -0.2, 0.65); neck.add(tagG);
  const d = { root, body, tail, legs, neck, o,
    face(eyes = "open", m = "shut", tr2 = 0) { eo.visible = eyes !== "closed"; ec.visible = eyes === "closed"; ec.rotation.z = 0; eo.scale.setScalar(1); open.visible = tg.visible = m === "open"; mouth.visible = m !== "open"; mouth.rotation.z = m === "sad" ? 0 : Math.PI; mouth.position.y = m === "sad" ? 0.13 : 0.28; tears.forEach((x) => (x.visible = tr2 > 0)); },
    put(set, x, y, z, ry = 0, s = 1, pose = "stand") { root.visible = true; set.add(root); root.position.set(x, y, z); root.rotation.set(0, ry, 0); root.scale.setScalar(s); body.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); tail.rotation.set(0, 0, 0); legs.forEach((l) => { l.rotation.set(0, 0, 0); l.scale.set(1, 1, 1); });
      if (pose === "stand") body.position.set(0, 1.32, 0);
      if (pose === "sit") { body.position.set(0, 1.28, 0); body.rotation.x = -0.62; neck.rotation.x = 0.62; legs[0].rotation.x = legs[1].rotation.x = 0.62; legs[0].scale.y = legs[1].scale.y = 1.25; legs[2].rotation.x = legs[3].rotation.x = -0.95; legs[2].scale.y = legs[3].scale.y = 0.75; tail.rotation.x = 0.5; }
      if (pose === "lie") { body.position.set(0, 0.6, 0); legs[0].rotation.x = legs[1].rotation.x = -1.5; legs[2].rotation.x = legs[3].rotation.x = -1.5; neck.position.y = 0.22; neck.rotation.x = 0.12; } else neck.position.y = 0.5;
      d.face(); return d; },
    wag(t, a = 0.5, sp = 14) { tail.rotation.z = Math.sin(t * sp) * a; },
    walk(t, sp = 1) { const a = Math.sin(t * 9 * sp) * 0.55; legs[0].rotation.x = legs[3].rotation.x = a; legs[1].rotation.x = legs[2].rotation.x = -a; body.position.y = 1.32 + Math.abs(Math.cos(t * 9 * sp)) * 0.06; },
    headPos() { root.updateMatrixWorld(true); return neck.localToWorld(V(0, 0.6, 0.3)); } };
  root.visible = false; return d;
}

// ---------------- cherry tree: bloom 0..1; cut = bare branch stubs showing ----------------
const PINK = ["#ffc2d6", "#ffb0cb", "#ffd9e6"];
export function flower(s = 1, col = "#ffb3cd") { const g = new THREE.Group(), m = sm(col, { roughness: 0.6, emissive: "#ff9ec0", emissiveIntensity: 0.25, side: THREE.DoubleSide }); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.42, 0.25, 0.4, 0.85, 0.1, 1.0); sh.lineTo(0, 0.86); sh.lineTo(-0.1, 1.0); sh.bezierCurveTo(-0.4, 0.85, -0.42, 0.25, 0, 0);
  const pg = new THREE.ShapeGeometry(sh, 12); for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(pg, m); p.rotation.z = (i * Math.PI * 2) / 5; const w = new THREE.Group(); w.add(p); p.rotation.x = 0; p.position.z = 0; const q = new THREE.Group(); q.rotation.z = (i * Math.PI * 2) / 5; const r = new THREE.Mesh(pg, m); r.rotation.x = 0.35; q.add(r); g.add(q); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), sm("#ffe27a")); c.position.z = 0.08; g.add(c); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const st = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), sm("#e0558a")); st.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.2); g.add(st); } g.scale.setScalar(s); return g; }
export function sakura(parent, x, z, s = 1, seed = 1, y = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const bark = sm("#6b4536", { roughness: 0.85 }), cutM = sm("#f3d9a8", { roughness: 0.7 }), tape = sm("#fbfbf4", { roughness: 0.6 });
  g.add(strand([[0, -0.2, 0], [0.12, 1.2, 0.05], [-0.1, 2.4, 0], [0.1, 3.4, 0]], 0.62, 0.42, bark));
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; g.add(strand([[0, 0.5, 0], [Math.cos(a) * 0.55, 0.15, Math.sin(a) * 0.55], [Math.cos(a) * 1.0, -0.15, Math.sin(a) * 1.0]], 0.26, 0.12, bark, 8)); }
  const tips = [], cuts = new THREE.Group(), tapes = new THREE.Group(), twigs = new THREE.Group(); g.add(cuts, tapes, twigs);
  const N = 7; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + h01(i, seed) * 0.5, L = 2.3 + h01(i + 9, seed) * 0.8, up = 1.7 + h01(i + 20, seed) * 1.3; const p0 = [0.05, 2.9 + (i % 3) * 0.2, 0], p1 = [Math.cos(a) * L * 0.5, 3.5 + up * 0.45, Math.sin(a) * L * 0.5], p2 = [Math.cos(a) * L, 3.3 + up, Math.sin(a) * L];
    g.add(strand([p0, p1, p2], 0.27, 0.13, bark, 12)); tips.push(p2, p1);
    const c = mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.08, 16), cutM); c.position.set(p2[0] * 1.02, p2[1] + 0.12, p2[2] * 1.02); c.lookAt(V(...p2).multiplyScalar(3).add(V(0, 20, 0))); c.rotateX(Math.PI / 2); cuts.add(c);
    const tp = mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.42, 16), tape); tp.position.set(lerp(p1[0], p2[0], 0.35), lerp(p1[1], p2[1], 0.35), lerp(p1[2], p2[2], 0.35)); tp.quaternion.setFromUnitVectors(V(0, 1, 0), V(...p2).sub(V(...p1)).normalize()); tapes.add(tp);
    for (const e of [-0.6, 0.55]) { const b = a + e, q = [p2[0] + Math.cos(b) * 1.1, p2[1] + 0.55, p2[2] + Math.sin(b) * 1.1]; twigs.add(strand([p2, [(p2[0] + q[0]) / 2, p2[1] + 0.38, (p2[2] + q[2]) / 2], q], 0.12, 0.05, bark, 8, 6)); tips.push(q); } }
  const blobs = []; const P = [...tips, [0, 5.9, 0], [0.9, 6.2, 0.5], [-0.9, 6.1, -0.4], [0.2, 5.2, 1.4], [-0.3, 5.3, -1.4]];
  P.forEach((p, i) => { const r = 0.85 + h01(i, seed + 3) * 0.5; const b = new THREE.Group(); b.position.set(...p); b.userData.r = r; b.userData.o = h01(i, seed + 7); const m = mesh(new THREE.IcosahedronGeometry(1, 2), sm(PINK[i % 3], { roughness: 0.8, emissive: "#ff8fb4", emissiveIntensity: 0.12 })); const pa = m.geometry.attributes.position; for (let k = 0; k < pa.count; k++) { const v = V(pa.getX(k), pa.getY(k), pa.getZ(k)); const n = 1 + 0.13 * Math.sin(v.x * 7 + i) * Math.cos(v.y * 8 + v.z * 6); pa.setXYZ(k, v.x * n, v.y * n * 0.86, v.z * n); } m.geometry.computeVertexNormals(); b.add(m);
    g.add(b); blobs.push(b); });
  // small flowers scattered on the clusters
  const fg = new THREE.CircleGeometry(0.15, 5), fm = new THREE.MeshStandardMaterial({ color: "#fff", side: THREE.DoubleSide, roughness: 0.7, emissive: "#ffb0cb", emissiveIntensity: 0.35 }); const per = 26, inst = new THREE.InstancedMesh(fg, fm, blobs.length * per); inst.castShadow = false; g.add(inst); inst.frustumCulled = false; const o3 = new THREE.Object3D(); const cc = new THREE.Color();
  for (let i = 0; i < blobs.length * per; i++) inst.setColorAt(i, cc.set(["#fff4f8", "#ffe0ec", "#ff9dbf"][i % 3]));
  let last = -1;
  const T = { g, blobs, cuts, tapes, twigs, bark, tips,
    set(bloom, opt = {}) { cuts.visible = !!opt.cuts; tapes.visible = !!opt.tapes; twigs.visible = !opt.cuts; bark.color.set(opt.dead ? "#8d8781" : "#6b4536"); if (last === bloom) return; last = bloom;
      blobs.forEach((b, i) => { const k = clamp(bloom * 1.6 - b.userData.o * 0.6, 0, 1); b.visible = k > 0.01; b.scale.setScalar(Math.max(0.001, b.userData.r * k));
        for (let j = 0; j < per; j++) { const y = 1 - (2 * (j + 0.5)) / per, r = Math.sqrt(1 - y * y), a = j * 2.399 + i; const d = V(Math.cos(a) * r, y * 0.86, Math.sin(a) * r); o3.position.copy(b.position).addScaledVector(d, b.userData.r * k * 1.08); o3.lookAt(o3.position.clone().add(d)); o3.scale.setScalar(k > 0.01 ? k : 0.0001); o3.updateMatrix(); inst.setMatrixAt(i * per + j, o3.matrix); } }); inst.instanceMatrix.needsUpdate = true; },
    world(p) { g.updateMatrixWorld(true); return g.localToWorld(V(...p)); } };
  T.set(1); return T;
}
// falling things (petals / snow / rain) as a pure function of time
export function weather(parent, kind, n = 120, box = [26, 14, 20]) {
  const G = kind === "rain" ? new THREE.BoxGeometry(0.03, 0.9, 0.03) : kind === "snow" ? new THREE.SphereGeometry(0.09, 8, 6) : new THREE.CircleGeometry(0.13, 5);
  const M = kind === "rain" ? new THREE.MeshBasicMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.55 }) : new THREE.MeshStandardMaterial({ color: kind === "snow" ? "#ffffff" : "#ffb3cd", emissive: kind === "snow" ? "#ffffff" : "#ff9ec0", emissiveIntensity: 0.4, side: THREE.DoubleSide });
  const m = new THREE.InstancedMesh(G, M, n); m.frustumCulled = false; m.userData.noAO = true; parent.add(m); m.visible = false; const o = new THREE.Object3D(); const sp = kind === "rain" ? 17 : kind === "snow" ? 1.5 : 1.3;
  return { m, set(t, cx = 0, cz = 0) { m.visible = true; for (let i = 0; i < n; i++) { const y = box[1] - ((t * sp * (0.8 + h01(i) * 0.4) + h01(i, 2) * box[1]) % box[1]); const dr = kind === "rain" ? 0 : Math.sin(t * 1.2 + i) * 0.6; o.position.set(cx + (h01(i, 3) - 0.5) * box[0] + dr, y, cz + (h01(i, 4) - 0.5) * box[2]); if (kind === "petal") o.rotation.set(t * 1.5 + i, t + i * 2, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}

// ---------------- glass wind chime (furin): origin = hook point ----------------
export function chime(pal = ["#8fd3ff", "#e53950"], word = "ミオ") {
  const g = new THREE.Group(), sw = new THREE.Group(); g.add(sw); const cordM = sm("#c0392b");
  sw.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), cordM, 0, -0.35, 0));
  const gm = new THREE.MeshPhysicalMaterial({ color: pal[0], roughness: 0.05, transparent: true, opacity: 0.55, side: THREE.DoubleSide, metalness: 0, clearcoat: 1, emissive: pal[0], emissiveIntensity: 0.12 });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.6, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.72), gm); bowl.position.y = -1.2; sw.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6 * Math.sin(Math.PI * 0.72), 0.03, 8, 36), sm("#e8f7ff", { roughness: 0.1 })); rim.rotation.x = Math.PI / 2; rim.position.y = -1.2 + 0.6 * Math.cos(Math.PI * 0.72); sw.add(rim);
  // painted goldfish on the glass
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); const a = i * 1.57; f.position.set(Math.sin(a) * 0.6, -1.2 + (i % 2) * 0.14, Math.cos(a) * 0.6); f.rotation.y = a; const m = sm(pal[1], { side: THREE.DoubleSide }); const b = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), m); b.scale.x = 1.5; f.add(b); const t = new THREE.Mesh(new THREE.CircleGeometry(0.13, 3), m); t.position.x = -0.26; f.add(t); sw.add(f); }
  sw.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.0, 6), sm("#eee"), 0, -1.6, 0)); sw.add(mesh(new THREE.SphereGeometry(0.09, 12, 10), sm("#ffd23f", { metalness: 0.5 }), 0, -1.6, 0));
  const strip = new THREE.Group(); strip.position.y = -2.05; sw.add(strip); const pt = cvTex(110, 330, (c, w, h) => { c.fillStyle = "#fff6d8"; c.fillRect(0, 0, w, h); c.strokeStyle = pal[1]; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = "#24304f"; c.font = `900 66px ${JF}`; c.textAlign = "center"; [...word].forEach((x, i) => c.fillText(x, w / 2, 110 + i * 84)); });
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.25), new THREE.MeshStandardMaterial({ map: pt, side: THREE.DoubleSide, roughness: 0.9 })); pp.position.y = -0.62; pp.castShadow = true; strip.add(pp);
  const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 64), new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, toneMapped: false, depthWrite: false })); r.userData.noAO = true; r.position.y = -1.2; r.visible = false; g.add(r); rings.push(r); }
  const gl = glowSprite("#ffe9a0", 3.4); gl.position.y = -1.2; g.add(gl);
  return { g, sw, strip, bowl, set(t, a = 0, ring = 0, glow = 0) { sw.rotation.z = Math.sin(t * 7) * a; sw.rotation.x = Math.cos(t * 5.3) * a * 0.4; strip.rotation.z = Math.sin(t * 7 - 1) * a * 1.4; rings.forEach((r, i) => { const f = (t * 0.9 + i / 3) % 1; r.visible = ring > 0; r.scale.setScalar(0.7 + f * 1.7); r.material.opacity = (1 - f) * ring * 0.9; }); gl.visible = glow > 0; gl.material.opacity = glow; } };
}

// ---------------- fire ----------------
export function fire(parent, spots) {
  const F = []; for (const [x, y, z, s] of spots) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const cs = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.9, 12), basic(["#ff5a1f", "#ff8c1a", "#ffc93a"][i % 3])); c.position.set((h01(i, x + 2) - 0.5) * 1.5, 0.9, (h01(i + 5, z + 2) - 0.5) * 0.9 + (i % 3) * 0.12); c.scale.setScalar(0.6 + h01(i) * 0.6); c.userData.b = c.scale.x; g.add(c); cs.push(c); } const gl = glowSprite("#ff7a2a", 5); gl.position.y = 1.4; gl.material.opacity = 0.35; g.add(gl); g.scale.setScalar(s); F.push({ g, cs, gl }); }
  const L = new THREE.PointLight("#ff7a2a", 0, 30, 1.3); L.position.set(spots[0][0], 4, spots[0][2] + 2); parent.add(L);
  return { set(on, t = 0) { for (const f of F) { f.g.visible = on; f.cs.forEach((c, i) => { const k = 1 + Math.sin(t * 13 + i * 2.3) * 0.28; c.scale.y = c.userData.b * k; c.position.y = 0.95 * c.userData.b * k; c.rotation.z = Math.sin(t * 9 + i) * 0.14; }); } L.intensity = on ? 42 + Math.sin(t * 21) * 8 : 0; } };
}

// ---------------- Japanese garden + engawa ("yard", x = 1200) ----------------
export function buildYard(o = {}) {
  const Y = addSet("yard", 1200);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(240, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#a6dbff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) })); Y.add(sky); Y.userData.sky = sky;
  const stars = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 6, 5), basic("#fffbe6"), 170); const ob = new THREE.Object3D(); for (let i = 0; i < 170; i++) { const a = h01(i) * 6.283, e = 0.12 + h01(i, 2) * 1.2; ob.position.set(Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150); ob.scale.setScalar(0.4 + h01(i, 3)); ob.updateMatrix(); stars.setMatrixAt(i, ob.matrix); } Y.add(stars); const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 20), basic("#fff8d8")); moon.position.set(-38, 62, -120); Y.add(moon); const moon2 = moon.clone(); moon2.position.set(30, 52, 120); Y.add(moon2);
  const gt = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#6fbf4d"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = h01(i) > 0.5 ? "#62b343" : "#80cf5e"; g.fillRect(h01(i, 2) * w, h01(i, 3) * h, 3, 7); } }, [24, 24]);
  const gm = new THREE.MeshStandardMaterial({ map: gt, roughness: 0.95 }); const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), gm); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; Y.add(gr);
  const snow = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), sm("#f4f9ff", { roughness: 0.9 })); snow.rotation.x = -Math.PI / 2; snow.position.y = 0.05; snow.receiveShadow = true; snow.visible = false; Y.add(snow);
  // house: wall, shoji, deck, posts, eave, roof
  const wood = sm("#8a5a38", { roughness: 0.6 }), dark = sm("#54372a", { roughness: 0.6 }), wallM = sm("#f1e7d2", { roughness: 0.9 });
  Y.add(mesh(new THREE.BoxGeometry(28, 9.4, 0.6), wallM, 0, 4.7, -9.6));
  const deckT = new THREE.MeshStandardMaterial({ map: cvTex(512, 128, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = ["#b98452", "#b07b49", "#bf8b59", "#ab7746"][i]; g.fillRect(0, i * 32, w, 32); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, i * 32, w, 2); } }, [4, 1]), roughness: 0.5 });
  const deck = mesh(new THREE.BoxGeometry(26, 0.35, 4.6), deckT, 0, 1.25, -7.1); Y.add(deck); REF.deckY = 1.43; for (let i = 0; i < 9; i++) Y.add(mesh(new THREE.BoxGeometry(0.4, 1.1, 0.4), dark, -12.4 + i * 3.1, 0.55, -5.2));
  Y.add(mesh(new THREE.BoxGeometry(3.4, 0.6, 1.4), sm("#a9a69e", { roughness: 0.95 }), 0, 0.3, -3.9));
  REF.shoji = []; const st = cvTex(256, 512, (g, w, h) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.fillStyle = "#6b4a34"; g.fillRect(0, 0, w, 14); g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); g.fillRect(0, h - 90, w, 90); for (let i = 1; i < 4; i++) g.fillRect(i * w / 4 - 3, 0, 6, h - 90); for (let i = 1; i < 6; i++) g.fillRect(0, i * 70 - 3, w, 6); });
  for (let i = 0; i < 6; i++) { const m = new THREE.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: "#ffcf8a", emissiveIntensity: 0, roughness: 0.9 }); const p = mesh(new THREE.BoxGeometry(2.95, 5.7, 0.14), m, -7.5 + i * 3, 4.3, -9.2 + (i % 2) * 0.1); Y.add(p); REF.shoji.push(m); }
  Y.add(mesh(new THREE.BoxGeometry(18.6, 0.4, 0.4), dark, 0, 7.3, -9.1)); for (const x of [-9.2, 9.2]) Y.add(mesh(new THREE.BoxGeometry(0.4, 8, 0.4), dark, x, 4.6, -9.1));
  for (const x of [-12.6, -4.6, 4.6, 12.6]) Y.add(mesh(new THREE.BoxGeometry(0.45, 7.2, 0.45), dark, x, 4.8, -5.1)); Y.add(mesh(new THREE.BoxGeometry(27, 0.45, 0.45), dark, 0, 8.3, -5.1));
  const kaw = new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (g, w, h) => { g.fillStyle = "#4a5568"; g.fillRect(0, 0, w, h); for (let x = 0; x < 8; x++) { g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x * 16, 0, 6, h); g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x * 16 + 13, 0, 3, h); } for (let y = 0; y < 8; y++) { g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(0, y * 16 + 14, w, 2); } }, [8, 4]), roughness: 0.6 });
  const roof = mesh(new THREE.BoxGeometry(31, 0.5, 12), kaw, 0, 10.9, -9.0); roof.rotation.x = 0.42; Y.add(roof); const rf2 = mesh(new THREE.BoxGeometry(31, 0.5, 9), kaw, 0, 11.4, -17.6); rf2.rotation.x = -0.45; Y.add(rf2); Y.add(mesh(new THREE.BoxGeometry(28, 9, 9), wallM, 0, 4.5, -14.6)); Y.add(mesh(new THREE.BoxGeometry(27.4, 0.2, 5.4), wood, 0, 8.65, -7.0));
  Y.userData.solids.push(new THREE.Box3(V(1187, 0, -9.4), V(1213, 1.42, -4.85)));
  // hedges / bamboo fence all around, neighbours and trees outside
  const ft = cvTex(256, 128, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = ["#c7a35c", "#d4b26c", "#bb9650"][i % 3]; g.fillRect(i * 16, 0, 15, h); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(i * 16 + 14, 0, 2, h); } g.fillStyle = "#6b4a2f"; g.fillRect(0, 24, w, 8); g.fillRect(0, 92, w, 8); }, [6, 1]); const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.85 });
  for (const [x, z, w, r] of [[-21, 5, 38, Math.PI / 2], [21, 5, 38, Math.PI / 2], [0, 24, 42, 0], [-17.5, -10, 8, 0], [17.5, -10, 8, 0]]) { const f = mesh(new THREE.BoxGeometry(w, 4.2, 0.3), fm, x, 2.1, z); f.rotation.y = r; Y.add(f); }
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, R = 34 + (i % 3) * 5; const t = mesh(new THREE.IcosahedronGeometry(4 + (i % 4), 1), sm(["#4caf50", "#3f9a46", "#66bb6a"][i % 3], { flatShading: true }), Math.cos(a) * R, 3.4, Math.sin(a) * R + 4); Y.add(t); }
  for (let i = 0; i < 5; i++) { const x = -32 + i * 16, h = new THREE.Group(); h.position.set(x, 0, 34); Y.add(h); h.add(mesh(new THREE.BoxGeometry(10, 8, 7), sm(["#f7efe0", "#cfe3f7", "#f7d0d8", "#e3f2cf", "#fff3b0"][i]), 0, 4, 0)); const rf = mesh(new THREE.ConeGeometry(8.4, 3.6, 4), sm(["#5e3f3f", "#3f4a5e", "#2f5a4a", "#6b4a2f", "#4a4f6e"][i]), 0, 9.8, 0); rf.rotation.y = Math.PI / 4; h.add(rf); for (const wx of [-2.5, 2.5]) h.add(mesh(new THREE.BoxGeometry(2, 2, 0.1), sm("#ffe3a0", { emissive: "#ffcf7a", emissiveIntensity: 0.35 }), wx, 5, -3.55)); }
  // stepping stones, lantern, bushes
  for (let i = 0; i < 7; i++) { const s = mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.16, 9), sm("#b4b0a6", { roughness: 0.95 }), Math.sin(i * 1.1) * 0.7, 0.08, -2.0 + i * 2.3); s.rotation.y = i; Y.add(s); }
  const lt = new THREE.Group(); lt.position.set(11.5, 0, -1.5); Y.add(lt); const sg = sm("#a5a59c", { roughness: 0.95 }); lt.add(mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.5, 6), sg, 0, 0.25, 0), mesh(new THREE.CylinderGeometry(0.35, 0.45, 2, 10), sg, 0, 1.4, 0), mesh(new THREE.CylinderGeometry(0.9, 0.7, 0.35, 6), sg, 0, 2.5, 0), mesh(new THREE.BoxGeometry(0.85, 0.8, 0.85), sm("#ffe2a8", { emissive: "#ffc468", emissiveIntensity: 0.9 }), 0, 3.05, 0), mesh(new THREE.ConeGeometry(1.35, 0.8, 6), sg, 0, 3.85, 0), mesh(new THREE.SphereGeometry(0.2, 10, 8), sg, 0, 4.35, 0));
  for (const [x, z, r] of [[-12.5, -2.5, 1.4], [-14.8, -1, 1.7], [14.6, -3, 1.5], [15.6, 6, 1.8], [-16.5, 9, 1.8], [-9.5, -3.6, 0.9]]) { const b = mesh(new THREE.IcosahedronGeometry(r, 2), sm("#4aa04a", { flatShading: true }), x, r * 0.62, z); b.scale.y = 0.8; Y.add(b); }
  lamp(Y, 0, 6.6, -6.4, "#ffd49a", 70, 22, ["night"]); lamp(Y, 11.5, 3.2, 0, "#ffc070", 20, 10, ["night"]);
  return { Y, sky, snow, gm, moons: [moon, moon2], before(mode) { const n = mode === "night"; stars.visible = moon.visible = moon2.visible = n; REF.shoji.forEach((m) => (m.emissiveIntensity = n ? 0.55 : 0)); snow.visible = false; } };
}
// picture of a woman / face used in frames
export function portrait(hair, skin, shirt, bg) { return (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); const cx = w / 2, cy = h * 0.46, r = w * 0.2; g.fillStyle = hair; g.beginPath(); g.arc(cx, cy - r * 0.15, r * 1.3, 0, 7); g.fill(); g.beginPath(); g.arc(cx, cy - r * 1.5, r * 0.55, 0, 7); g.fill(); g.fillStyle = shirt; rr(g, cx - r * 1.7, cy + r * 1.15, r * 3.4, h, 24); g.fill(); g.fillStyle = skin; rr(g, cx - r, cy - r * 0.85, r * 2, r * 2.05, r * 0.6); g.fill(); g.strokeStyle = "#2a1d16"; g.lineWidth = 6; g.lineCap = "round"; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * 0.42, cy + r * 0.2, r * 0.17, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(cx, cy + r * 0.5, r * 0.3, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = "rgba(255,110,130,.4)"; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * 0.7, cy + r * 0.55, r * 0.17, 0, 7); g.fill(); } }; }
