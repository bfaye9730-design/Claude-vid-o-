// shared town square ("plaza" set at x=1000): town hall, shops, fountain, stage with podium, crowd of cheap figures.
import { THREE, V, sm, mesh, rbm, cvTex, JF, rr, sign, addSet, REF, X } from "./lib.js";
import { faceTex } from "./sb.js";
export const gold = sm("#f2b632", { metalness: 0.85, roughness: 0.22, emissive: "#6b4500", emissiveIntensity: 0.25 });
const micM = sm("#333", { metalness: 0.5 });
X.plaza = 1000;
export function dummy(i) { // cheap crowd member
  const pal = ["#e53935", "#1e88e5", "#fdd835", "#8e24aa", "#43a047", "#fb8c00", "#00897b", "#f06292", "#5d4037", "#3949ab"], skins = ["#f3cfae", "#e8bf98", "#c99a70", "#f6d3b5", "#a8774f"], hairs = ["#2a1d16", "#4a3020", "#1a1a1a", "#c08552", "#8a8a8a"];
  const g = new THREE.Group(), sh = sm(pal[i % 10], { roughness: 0.6 }), sk = sm(skins[(i * 3) % 5], { roughness: 0.5 }), pa = sm(pal[(i * 7 + 3) % 10], { roughness: 0.65 }).color.multiplyScalar(0.6) && sm(["#2c3e63", "#3a3a3a", "#5a3a2a", "#264653"][i % 4]);
  for (const s of [-1, 1]) { const l = rbm(0.96, 2, 0.96, pa, 0.1); l.position.set(s * 0.5, 1, 0); g.add(l); }
  const t = rbm(2, 2, 1, sh, 0.12); t.position.y = 3; g.add(t);
  const arms = [];
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 1.5, 3.9, 0); g.add(p); const a = rbm(0.94, 1.5, 0.94, sh, 0.1); a.position.y = -0.7; p.add(a); const hd = rbm(0.88, 0.5, 0.88, sk, 0.1); hd.position.y = -1.7; p.add(hd); arms.push(p); }
  const h = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 28), sk, 0, 4.62, 0); g.add(h);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.47), new THREE.MeshBasicMaterial({ map: faceTex({ eyes: ["open", "happy", "open", "wide"][i % 4], mouth: ["smile", "grin", "o", "smile"][i % 4] }), transparent: true })); f.position.set(0, 4.6, 0.63); g.add(f);
  const hr = mesh(new THREE.SphereGeometry(0.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), sm(hairs[i % 5], { roughness: 0.5 }), 0, 5.05, -0.04); hr.scale.y = 0.75; g.add(hr);
  g.userData.arms = arms; g.userData.face = f; return g; }
export function buildPlaza(o = {}) {
  const P = addSet("plaza", 1000);
  P.add(new THREE.Mesh(new THREE.SphereGeometry(260, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, map: cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.5, "#8fd0ff"); gr.addColorStop(1, "#e8f7ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) })));
  const stone = cvTex(256, 256, (g, w, h) => { g.fillStyle = "#d8d2c6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#b9b2a4"; g.lineWidth = 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.strokeRect(x * 64 + (y % 2) * 32, y * 64, 64, 64); }, [50, 50]);
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: stone, roughness: 0.85 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; P.add(gnd);
  // town hall
  const hall = new THREE.Group(); hall.position.set(0, 0, -22); P.add(hall);
  const wallT = cvTex(128, 128, (g, w, h) => { g.fillStyle = "#f4efe4"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(0,0,0,0.05)"; for (let i = 0; i < 8; i++) g.fillRect(0, i * 16 + 14, w, 2); }, [6, 3]);
  const body = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 10), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.8 })); body.position.y = 7.5; body.castShadow = body.receiveShadow = true; hall.add(body);
  const tri = new THREE.Shape(); tri.moveTo(-14, 0); tri.lineTo(0, 4.2); tri.lineTo(14, 0); tri.lineTo(-14, 0);
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }), sm("#eae3d3")); ped.position.set(0, 15, 5.6); hall.add(ped);
  hall.add(mesh(new THREE.BoxGeometry(29, 0.8, 2.4), sm("#eae3d3"), 0, 14.6, 6.1));
  for (let i = 0; i < 6; i++) { const c = mesh(new THREE.CylinderGeometry(0.75, 0.85, 13.4, 24), sm("#fbf8f1", { roughness: 0.5 }), -12.5 + i * 5, 7.5, 6.3); hall.add(c); hall.add(mesh(new THREE.BoxGeometry(2, 0.5, 2), sm("#eae3d3"), -12.5 + i * 5, 0.6 + 0.25, 6.3)); }
  for (let k = 0; k < 3; k++) hall.add(mesh(new THREE.BoxGeometry(30 - k * 1.2, 0.3, 3.2 - k * 0.8), sm("#e2dccf"), 0, 0.15 + k * 0.3, 6.6 + (2 - k) * 0.4));
  hall.add(mesh(new THREE.BoxGeometry(4.2, 7, 0.3), sm("#6b3f2a"), 0, 3.5 + 0.9, 5.05));
  for (const x of [-9, 9]) for (const y of [4.6, 10.6]) { hall.add(mesh(new THREE.BoxGeometry(3, 3.4, 0.2), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }), x, y, 5.05)); }
  sign(hall, 0, 16.8, 6.85, 0, 7.6, 1.8, (g, w, h) => { g.fillStyle = "#1d3c78"; rr(g, 0, 0, w, h, 24); g.fill(); g.fillStyle = "#fff"; g.font = `900 ${h * 0.62}px ${JF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("町役場", w / 2, h / 2 + 4); });
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), sm("#fff", { map: REF.clock.material.map })); clk.position.set(0, 12.6, 6.86); hall.add(clk);
  // side buildings (shops) and back houses so every direction is filled
  const shopCols = ["#f7d0d8", "#cfe3f7", "#fff3b0", "#e3f2cf", "#f4e3c4", "#e8d5f5"];
  const shops = [["パン屋", "#c0504d"], ["薬局", "#2e9e5b"], ["花屋", "#d9539a"], ["本屋", "#3f6fb5"], ["カフェ", "#8a5a3a"], ["八百屋", "#e08a1e"]];
  const bld = (x, z, ry, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; P.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(11, 10 + (i % 3) * 2, 9), sm(shopCols[i % 6], { roughness: 0.8 })); b.position.y = b.geometry.parameters.height / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const H = b.geometry.parameters.height; g.add(mesh(new THREE.BoxGeometry(11.8, 0.6, 9.8), sm("#8a6a52"), 0, H + 0.3, 0));
    const [name, col] = shops[i % 6];
    const aw = mesh(new THREE.BoxGeometry(10, 0.25, 2.4), sm("#fff", { map: cvTex(256, 64, (gg, w, h) => { for (let k = 0; k < 8; k++) { gg.fillStyle = k % 2 ? "#ffffff" : col; gg.fillRect(k * 32, 0, 32, h); } }) }), 0, 4.4, 5.6); aw.rotation.x = 0.35; g.add(aw);
    g.add(mesh(new THREE.BoxGeometry(6, 3.2, 0.2), sm("#9fd3f5", { roughness: 0.1, metalness: 0.3 }), -1.6, 2.0, 4.52)); g.add(mesh(new THREE.BoxGeometry(2.2, 3.8, 0.2), sm("#6b4a2f"), 3.4, 1.9, 4.52));
    for (const wx of [-3, 3]) g.add(mesh(new THREE.BoxGeometry(2.4, 2.4, 0.2), sm("#bfe3ff", { roughness: 0.1 }), wx, 7.6, 4.52));
    sign(g, 0, 5.6, 4.62, 0, 5, 1.1, (gg, w, h) => { gg.fillStyle = "#fff"; rr(gg, 0, 0, w, h, 16); gg.fill(); gg.fillStyle = col; gg.font = `900 ${h * 0.64}px ${JF}`; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText(name, w / 2, h / 2 + 3); });
    if (name === "薬局") { const cr = new THREE.Group(); cr.position.set(5.9, 6.8, 3.6); g.add(cr); const gm = sm("#2fd06a", { emissive: "#2fd06a", emissiveIntensity: 0.6 }); cr.add(mesh(new THREE.BoxGeometry(0.3, 1.6, 0.5), gm)); cr.add(mesh(new THREE.BoxGeometry(0.3, 0.5, 1.6), gm)); }
    return g; };
  let bi = 0;
  for (const x of [-30, -42]) bld(x, -18, 0, bi++);
  for (const x of [30, 42]) bld(x, -18, 0, bi++);
  for (const z of [-4, 10, 24]) { bld(-34, z, Math.PI / 2, bi++); bld(34, z, -Math.PI / 2, bi++); }
  for (const x of [-24, -12, 0, 12, 24]) bld(x, 38, Math.PI, bi++);
  // trees + lamps
  for (const [x, z] of [[-18, -10], [18, -10], [-22, 14], [22, 14], [-22, 28], [22, 28]]) { const t = new THREE.Group(); t.position.set(x, 0, z); P.add(t); t.add(mesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 10), sm("#7a5233"), 0, 2, 0)); for (let k = 0; k < 4; k++) t.add(mesh(new THREE.IcosahedronGeometry(1.7 + (k % 2) * 0.4, 1), sm(["#4caf50", "#43a047", "#66bb6a"][k % 3], { flatShading: true }), Math.sin(k * 2.1) * 1.2, 4.8 + (k % 2) * 1.2, Math.cos(k * 2.1) * 1.2)); }
  for (const [x, z] of [[-14, -4], [14, -4], [-14, 18], [14, 18]]) { P.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 7, 10), sm("#2b2f36"), x, 3.5, z)); P.add(mesh(new THREE.SphereGeometry(0.5, 16, 12), sm("#fff8d8", { emissive: "#fff1c8", emissiveIntensity: 0.6 }), x, 7.2, z)); }
  // fountain (behind the crowd)
  { const f = new THREE.Group(); f.position.set(0, 0, 22); P.add(f); f.add(mesh(new THREE.CylinderGeometry(5, 5.3, 1.2, 40), sm("#e2dccf"), 0, 0.6, 0)); f.add(mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.1, 40), sm("#5fb8e8", { roughness: 0.1, metalness: 0.2 }), 0, 1.1, 0)); f.add(mesh(new THREE.CylinderGeometry(0.6, 0.9, 3, 20), sm("#e2dccf"), 0, 2.2, 0)); f.add(mesh(new THREE.CylinderGeometry(1.8, 1.2, 0.5, 30), sm("#e2dccf"), 0, 3.8, 0)); }
  // stage + podium + mic
  const stg = new THREE.Group(); P.add(stg); stg.position.set(0, 0, -10);
  stg.add(mesh(new THREE.BoxGeometry(12, 0.8, 6), sm("#8a5a3a"), 0, 0.4, 0)); stg.add(mesh(new THREE.BoxGeometry(11.6, 0.06, 5.6), sm("#c62828", { roughness: 0.9 }), 0, 0.83, 0));
  const pod = rbm(2.0, 2.4, 1.1, sm("#6b3f2a", { roughness: 0.5 }), 0.08); pod.position.set(0, 0.8 + 1.2, 1.6); stg.add(pod);
  const emb = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), gold); emb.position.set(0, 2.2, 2.16); stg.add(emb);
  stg.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 8), micM, 0.3, 3.6, 1.6)); stg.add(mesh(new THREE.SphereGeometry(0.14, 14, 10), micM, 0.3, 4.12, 1.55));
  for (const x of [-5.4, 5.4]) { stg.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 8), sm("#c9ced6", { metalness: 0.8 }), x, 3.8, -2.6)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), sm("#fff", { side: THREE.DoubleSide, map: cvTex(128, 80, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#d32f2f"; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, 7); g.fill(); }) })); fl.position.set(x + 1.15, 6.0, -2.6); stg.add(fl); }
  REF.mayorSpot = V(1000, 0.86, -10.0); REF.stageY = 0.86;
  stg.visible = o.stage !== false; REF.stage = stg;
  const crowd = [];
  if (o.crowd !== false) { let n = 0;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) { const cx = -11.5 + c * 3.3 + (r % 2) * 1.4; if (Math.abs(cx) < 2.4) continue; const d = dummy(n * 7 + r); d.position.set(cx, 0, -1 + r * 3.4); d.rotation.y = Math.PI + Math.sin(n * 1.7) * 0.25; d.scale.setScalar(0.92 + ((n * 37) % 10) / 60); P.add(d); crowd.push(d); n++; } }
  return { P, crowd, stage: stg, hall };
}
export const crowdPose = (crowd, lt, cheer = 0) => crowd.forEach((d, i) => { const ph = lt * 6 + i; d.userData.arms.forEach((a, j) => { a.rotation.x = cheer ? -2.6 + Math.sin(ph + j) * 0.3 : Math.sin(lt * 2 + i) * 0.04; a.rotation.z = cheer ? (j ? 1 : -1) * 0.25 : 0; }); d.position.y = cheer ? Math.abs(Math.sin(ph)) * 0.25 : 0; });
