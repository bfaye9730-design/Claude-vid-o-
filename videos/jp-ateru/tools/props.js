  // ---- theme props ----
  const cyl = (r1, r2, h, m, x, y, z, seg = 28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; S.add(c); return c; };
  const box = (w, h, d, col, x, y, z, r = 0.08) => { const b = rbm(w, h, d, typeof col === "string" ? sm(col) : col, r); b.position.set(x, y, z); S.add(b); return b; };
  const ball = (r, col, x, y, z, o = {}) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), sm(col, o)); b.position.set(x, y, z); b.castShadow = true; S.add(b); return b; };
  const plane = (w, h, x, y, z, cw, chh, draw) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, map: cvTex(cw, chh, draw) })); p.position.set(x, y, z); S.add(p); return p; };
  const strip = (cols) => { for (let k = 0; k < 40; k++) { const x = -20 + k, y = 23.5 - Math.abs(Math.sin((k / 40) * Math.PI * 3)) * 1.6; ball(0.2, "#ffffff", x, y, -11.7, { emissive: cols[k % cols.length], emissiveIntensity: 1.6 }); } };
  const gift = (x, z, s, col, rib) => { box(s, s, s, col, x, s / 2, z, 0.06); for (const rr of [0, 1]) { const rb = new THREE.Mesh(new THREE.BoxGeometry(rr ? s + 0.02 : 0.22, s + 0.02, rr ? 0.22 : s + 0.02), sm(rib)); rb.position.set(x, s / 2, z); S.add(rb); } };
  if (TH === 1) {
    strip(["#ffd36a", "#ff9ad0", "#8fc8ff"]);
    // night window
    plane(6.4, 7.4, -13, 16, -11.85, 300, 346, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#10164a"); k.addColorStop(1, "#4a5cc0"); g.fillStyle = k; g.fillRect(0, 0, w, h); const r = rng(4); g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.8, 3, 3); g.fillStyle = "#fff2b8"; g.beginPath(); g.arc(200, 90, 42, 0, 7); g.fill(); g.fillStyle = "#1a1f52"; for (let i = 0; i < 6; i++) g.fillRect(i * 52, h - 60 - (i * 37) % 70, 46, 140); g.strokeStyle = "#fff6e6"; g.lineWidth = 18; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); });
    for (const x of [-16.9, -9.1]) box(1.1, 8.6, 0.3, "#ff8a5c", x, 15.6, -11.7);
    // poster
    plane(5, 6.4, 13, 16.5, -11.85, 250, 320, (g, w, h) => { g.fillStyle = "#ffd84d"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.font = `120px "Noto Color Emoji"`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🔍", w / 2, 120); g.fillStyle = "#2a2350"; g.font = `900 54px ${FONT}`; g.fillText("見てるよ", w / 2, 250); });
    // bed
    box(6.2, 1.0, 8.4, "#8a5a34", 13.2, 0.7, -3.4); box(5.8, 0.9, 8.0, "#ffffff", 13.2, 1.6, -3.4, 0.25); box(6.0, 0.7, 5.4, "#5b7cff", 13.2, 2.0, -2.0, 0.25); box(6.4, 4.2, 0.5, "#a86c3e", 13.2, 2.1, -7.8, 0.2); box(3.4, 0.8, 1.6, "#fff1dc", 13.2, 2.4, -6.4, 0.35);
    // toilet next to the host
    const wc = sm("#ffffff", { roughness: 0.2 }); cyl(0.7, 0.55, 1.3, wc, -12.6, 0.65, 0.4); const seat = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.2, 14, 32), wc); seat.rotation.x = Math.PI / 2; seat.position.set(-12.6, 1.4, 0.5); seat.castShadow = true; S.add(seat); box(1.8, 1.7, 0.7, wc, -12.6, 2.1, -0.8, 0.15); cyl(0.35, 0.35, 0.5, sm("#fff8ea"), -10.9, 0.25, -0.6);
    // desk with homework + lamp
    box(4.2, 0.3, 2.2, "#b9793f", -15.4, 3.0, -8.6); for (const [x, z] of [[-17.2, -9.4], [-13.6, -9.4], [-17.2, -7.8], [-13.6, -7.8]]) box(0.3, 3, 0.3, "#8a5a34", x, 1.5, z, 0.04);
    box(1.4, 0.25, 1.0, "#e8463c", -15.0, 3.3, -8.4, 0.04); box(1.3, 0.22, 0.95, "#46b45a", -15.05, 3.54, -8.4, 0.04); cyl(0.08, 0.08, 1.6, sm("#333"), -16.7, 3.9, -8.8); const lampS = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.8, 24, 1, true), sm("#ffd84d", { emissive: "#ffb040", emissiveIntensity: 0.9, side: THREE.DoubleSide })); lampS.position.set(-16.7, 4.9, -8.8); S.add(lampS);
  }
  if (TH === 2) {
    // striped awning over the back wall
    for (let k = 0; k < 22; k++) { const m = rbm(2.0, 0.25, 3.4, sm(k % 2 ? "#ffffff" : "#e2402f"), 0.05); m.position.set(-21 + k * 2, 23.6, -10.4); m.rotation.x = 0.55; S.add(m); const sc = cyl(1.0, 1.0, 0.2, sm(k % 2 ? "#ffffff" : "#e2402f"), -21 + k * 2, 22.6, -8.95, 20); sc.rotation.x = Math.PI / 2; }
    // hanging menu strips
    ["ラーメン", "カレー", "お寿司"].forEach((w0, i) => { for (const s of [-1, 1]) { const txt = s < 0 ? w0 : ["餃子", "うどん", "焼肉"][i]; plane(1.7, 6.2, s * (8.6 + i * 3.1), 16.5, -11.8, 110, 400, (g, w, h) => { g.fillStyle = "#fff8e2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c8260f"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#c8260f"; g.font = `900 70px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; const c = [...txt]; c.forEach((ch, j) => { if (ch === "ー") { g.fillRect(w / 2 - 6, h / 2 + (j - (c.length - 1) / 2) * 84 - 28, 12, 56); } else g.fillText(ch, w / 2, h / 2 + (j - (c.length - 1) / 2) * 84); }); }); } });
    // giant ramen bowl (right)
    { const x = 12.8, z = -2.8; box(6, 1.0, 6, "#a8683a", x, 0.5, z, 0.15); cyl(2.9, 1.5, 2.6, sm("#e2402f", { roughness: 0.25 }), x, 2.3, z, 40); cyl(2.95, 2.95, 0.25, sm("#ffffff"), x, 3.62, z, 40); cyl(2.65, 2.65, 0.1, sm("#e09a45", { roughness: 0.25 }), x, 3.74, z, 40);
      for (let k = 0; k < 7; k++) { const t0 = new THREE.Mesh(new THREE.TorusGeometry(0.8 + (k % 3) * 0.42, 0.1, 8, 34), sm("#ffe6a0")); t0.rotation.x = Math.PI / 2; t0.position.set(x - 0.4 + (k % 2) * 0.5, 3.8 + k * 0.03, z + 0.3); S.add(t0); }
      for (const [dx, dz] of [[-1.1, -0.9], [0.4, -1.4]]) cyl(0.72, 0.72, 0.2, sm("#c98058"), x + dx, 3.98, z + dz); const egg = ball(0.62, "#ffffff", x + 1.3, 4.0, z + 0.5); egg.scale.y = 0.5; const yolk = ball(0.32, "#ff9a2a", x + 1.3, 4.18, z + 0.5); yolk.scale.y = 0.5; box(1.5, 2.2, 0.08, "#1d2a1d", x - 1.4, 4.6, z - 1.8, 0.03);
      for (const d of [0, 0.4]) { const c = cyl(0.09, 0.06, 6.5, sm("#8a2a1a"), x + 2.0 + d, 5.4, z + 0.2, 12); c.rotation.z = -0.9; } }
    // giant onigiri + soy bottle (left), counter with pizza near the host
    { const sh = new THREE.Shape(); sh.moveTo(-1.5, 0.3); sh.quadraticCurveTo(-1.7, 0, -1.2, 0); sh.lineTo(1.2, 0); sh.quadraticCurveTo(1.7, 0, 1.5, 0.3); sh.lineTo(0.4, 2.7); sh.quadraticCurveTo(0, 3.2, -0.4, 2.7); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 4 }), sm("#ffffff", { roughness: 0.95 })); o.position.set(-15.2, 0.25, -5.5); o.rotation.y = 0.3; o.scale.setScalar(1.35); o.castShadow = true; S.add(o); const nori = rbm(1.7, 1.7, 1.75, sm("#17231a", { roughness: 0.9 }), 0.05); nori.position.set(-15.0, 1.0, -4.9); nori.rotation.y = 0.3; S.add(nori); }
    box(3.6, 2.6, 2.4, "#c98c56", -12.4, 1.3, 1.2); cyl(1.15, 1.15, 0.12, sm("#ffffff"), -12.4, 2.68, 1.2, 36); cyl(1.02, 1.02, 0.14, sm("#e0a04a"), -12.4, 2.78, 1.2, 36); cyl(0.9, 0.9, 0.1, sm("#ffd45a"), -12.4, 2.86, 1.2, 36); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; cyl(0.17, 0.17, 0.06, sm("#d8322a"), -12.4 + Math.cos(a) * 0.55, 2.94, 1.2 + Math.sin(a) * 0.55, 16); }
  }
  if (TH === 3) {
    strip(["#ff5fa8", "#5bc0ff", "#ffd84d", "#46b45a"]);
    const KN = ["あ", "ゆ", "み", "た", "は", "り", "さ", "ま", "か", "な", "こ", "ひ"], KC = ["#ff5f9e", "#5b8cff", "#ffb03a", "#3fbf7a", "#9a6cf0", "#ff6a4a"];
    const balloon = (x, y, z, i, r = 1.25) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 30, 22), sm(KC[i % 6], { roughness: 0.25 })); b.scale.y = 1.15; b.position.set(x, y, z); b.castShadow = true; S.add(b);
      const lab = new THREE.Mesh(new THREE.CircleGeometry(r * 0.66, 30), new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = KC[i % 6]; g.font = `900 92px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(KN[i % 12], 64, 70); }) })); lab.position.set(x, y, z + r + 0.02); S.add(lab);
      const st = cyl(0.025, 0.025, y - r, sm("#ffffff"), x, (y - r) / 2, z, 6); st.castShadow = false; };
    [[-16.5, 9, -8], [-13.6, 11.5, -9], [-10.8, 8.8, -8.5], [-17.5, 13.5, -9.5], [-14.6, 15.6, -9.8], [-11.2, 14, -9.6], [16.5, 9.4, -8], [13.6, 11.2, -9], [10.8, 8.6, -8.5], [17.5, 14, -9.5], [14.4, 15.8, -9.8], [11.3, 13.8, -9.6]].forEach(([x, y, z], i) => balloon(x, y, z, i));
    // big birthday cake (right)
    cyl(3.0, 3.0, 1.8, sm("#fff4f8"), 13.2, 0.9, -2.6, 44); cyl(2.0, 2.0, 1.5, sm("#ff9ac8"), 13.2, 2.55, -2.6, 44); for (const [r0, y] of [[2.95, 1.8], [1.95, 3.3]]) { const to = new THREE.Mesh(new THREE.TorusGeometry(r0, 0.2, 12, 44), sm("#ff5f9e")); to.rotation.x = Math.PI / 2; to.position.set(13.2, y, -2.6); S.add(to); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, x = 13.2 + Math.cos(a) * 1.2, z = -2.6 + Math.sin(a) * 1.2; cyl(0.12, 0.12, 0.9, sm(KC[k]), x, 3.8, z, 12); ball(0.14, "#ffd84d", x, 4.4, z, { emissive: "#ff9a20", emissiveIntensity: 2 }); }
    // kana blocks (left)
    [[-12.8, 0.8, 0.6, 0], [-11.0, 0.8, -1.2, 1], [-12.6, 2.4, 0.3, 2]].forEach(([x, y, z, i]) => { const b = box(1.55, 1.55, 1.55, ["#ff5f9e", "#5b8cff", "#ffb03a"][i], x, y, z, 0.12); b.rotation.y = 0.35 - i * 0.12; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: cvTex(128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#333"; g.font = `900 96px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("あいう"[i], 64, 70); }) })); f.position.set(0, 0, 0.79); b.add(f); });
    gift(-15.8, -3.4, 1.6, "#46b45a", "#ffd84d"); gift(9.6, -0.6, 1.1, "#5b8cff", "#ffffff");
  }
  if (TH === 4) {
    const gold = sm("#e0a92e", { metalness: 0.5, roughness: 0.35 }), red = sm("#b3201c");
    // columns + beam around the board, round windows
    for (const s of [-1, 1]) { cyl(0.6, 0.65, 23, red, s * 6.4, 11.5, -10.7); cyl(0.8, 0.8, 0.5, gold, s * 6.4, 20.6, -10.7); cyl(0.85, 0.9, 0.9, sm("#8a8578"), s * 6.4, 0.45, -10.7); }
    box(17, 1.0, 1.4, "#1f6f60", 0, 22.0, -10.7, 0.15); box(15, 0.5, 1.5, gold, 0, 21.2, -10.7, 0.1);
    for (const s of [-1, 1]) { plane(6.4, 6.4, s * 13.4, 14, -11.85, 256, 256, (g, w) => { g.fillStyle = "#c23a2e"; g.fillRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(128, 128, 118, 0, 7); g.clip(); const k = g.createLinearGradient(0, 0, 0, w); k.addColorStop(0, "#9fdcf0"); k.addColorStop(1, "#f3f8ea"); g.fillStyle = k; g.fillRect(0, 0, w, w); g.fillStyle = "#7fb8a8"; g.beginPath(); g.moveTo(0, 210); g.lineTo(60, 110); g.lineTo(100, 180); g.lineTo(150, 80); g.lineTo(210, 170); g.lineTo(256, 130); g.lineTo(256, 256); g.lineTo(0, 256); g.fill(); g.restore(); g.strokeStyle = "#e0a92e"; g.lineWidth = 18; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); }); }
    for (const [x, y] of [[-17, 20], [-10, 20.5], [10, 20.5], [17, 20]]) { lantern(x, y, -9.8, "#ff4a2e", "福", 1.15); cyl(0.05, 0.05, 1.4, gold, x, y - 1.9, -9.8, 8); cyl(0.03, 0.03, 9, sm("#4a1a12"), x, y + 5.6, -9.8, 6); }
    // bamboo (right) and plum tree (left)
    const r2 = rng(31); for (let k = 0; k < 9; k++) { const x = 11.2 + (k % 5) * 1.5 + r2() * 0.5, z = -8.6 + Math.floor(k / 5) * 2 + r2(), h = 8 + r2() * 4; const gr = sm("#4fae4a"); cyl(0.24, 0.26, h, gr, x, h / 2, z, 12); for (let y = 1.4; y < h; y += 1.5) cyl(0.29, 0.29, 0.1, sm("#2f7f34"), x, y, z, 12); for (let j = 0; j < 6; j++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.6, 5), sm("#6cc95a")); const a = r2() * 6.283; lf.position.set(x + Math.cos(a) * 0.7, h - 0.4 - j * 0.6, z + Math.sin(a) * 0.5); lf.rotation.set(0, 0, -Math.cos(a) * 1.3); lf.castShadow = true; S.add(lf); } }
    { const x = -15.4, z = -6.5; cyl(0.4, 0.65, 7, sm("#5a3424", { roughness: 0.9 }), x, 3.5, z, 10); for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + r2() * 0.8, 1), sm(k % 2 ? "#ff9ac0" : "#ffc6dc", { roughness: 0.8, flatShading: true })); b.position.set(x + (r2() - 0.5) * 4.4, 7 + r2() * 2.6, z + (r2() - 0.5) * 2.6); b.castShadow = true; S.add(b); } }
    // tea table next to the host, gold ingots on the right
    cyl(1.6, 1.6, 0.2, sm("#7a2a1a"), -12.4, 2.4, 1.0, 36); cyl(0.3, 0.5, 2.3, sm("#5a1f14"), -12.4, 1.15, 1.0); ball(0.55, "#ffffff", -12.4, 3.0, 1.0, { roughness: 0.2 }); cyl(0.2, 0.3, 0.15, sm("#2f6fd0"), -12.4, 3.58, 1.0); for (const dx of [-0.9, 0.95]) cyl(0.24, 0.17, 0.3, sm("#ffffff"), -12.4 + dx, 2.65, 1.5);
    for (let k = 0; k < 4; k++) { const d = cyl(1.0 - k * 0.12, 1.0 - k * 0.12, 0.5, k % 2 ? gold : red, 11.6, 0.25 + k * 0.5, -1.4); d.castShadow = true; }
  }
