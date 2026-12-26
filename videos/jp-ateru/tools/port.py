# tools/port.py — derives base/assets/ep.js (this series) from ../jp-tanjoubi/base/assets/ep.js
import re, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(f"{R}/../jp-tanjoubi/base/assets/ep.js", encoding="utf8").read()
def rep(a, b, n=1):
    global s
    assert s.count(a) >= 1, a[:90]
    s = s.replace(a, b) if n == 0 else s.replace(a, b, n)
def cut(a, b, new, incl=False):
    global s
    i = s.index(a); j = s.index(b, i + len(a)); s = s[:i] + new + s[j + (len(b) if incl else 0):]
rep('''// JP BIRTHDAY SERIES (誕生日チャレンジ) — one engine, 4 themes picked by window.EP.THEME:
// 1 さくら party · 2 教室 blood type · 3 神社 zodiac · 4 寿司屋 sushi fortune''', '''// 当てたら即アウト SERIES — one engine, 4 themes picked by window.EP.THEME:
// 1 部屋 what are you doing · 2 食堂 favourite food · 3 風船 first letter + month · 4 中国庭園 Chinese name by month''')
rep('const FONT =', 'const OFF = window.EP.OFF || 0, PETALS = TH === 4;\nconst FONT =')
cut('const LOOK = {', '}[TH];', '''const LOOK = {
  1: { bg: "#2a2350", hemi: ["#efe6ff", "#5a4a8a", 1.5], spots: ["#ffb066", "#8fa8ff"], wall: "#5d55a8", wallPat: "room", floor: ["#c99a6b", "#b8875a"], tiers: ["#ff9d5c", "#fff1dc", "#ff9d5c"], disc: "#ffb03a",
       board: { c0: "#3a4fb8", c1: "#151a4a", ray: "rgba(255,255,255,0.06)", banner: "#ffffff", bannerText: "#2a2f8a", title: "今なにしてる？", frame: "#15151c" } },
  2: { bg: "#ffe9b8", hemi: ["#fffaf0", "#a8733a", 1.6], spots: ["#ffb35a", "#ffe2b0"], wall: "#ffd873", wallPat: "check", floor: ["#d9a06a", "#c98c56"], tiers: ["#e2402f", "#fff6e4", "#e2402f"], disc: "#e2402f",
       board: { c0: "#ff7a3d", c1: "#b3260f", ray: "rgba(255,240,180,0.12)", banner: "#ffffff", bannerText: "#c8260f", title: "好きな食べ物", frame: "#8a4a1f" } },
  3: { bg: "#bfe8ff", hemi: ["#ffffff", "#7aa0c0", 1.6], spots: ["#ff9ad0", "#a8e8ff"], wall: "#8fd6f7", wallPat: "dots", floor: ["#f0d2a4", "#e3c08c"], tiers: ["#8e63d6", "#ffffff", "#ff5f9e"], disc: "#8e63d6",
       board: { c0: "#9a6cf0", c1: "#4a1f9c", ray: "rgba(255,255,255,0.09)", banner: "#ffffff", bannerText: "#5a2ab0", title: "名前＆誕生月", frame: "#ffd84d" } },
  4: { bg: "#7a1a1a", hemi: ["#fff0e0", "#8a3a2a", 1.6], spots: ["#ff7a4a", "#ffd890"], wall: "#c23a2e", wallPat: "cloud", floor: ["#b9b2a4", "#a8a192"], tiers: ["#2f8f7a", "#fff3d6", "#2f8f7a"], disc: "#e0a92e",
       board: { c0: "#1f8f7c", c1: "#0c4038", ray: "rgba(255,225,140,0.10)", banner: "#ffd45a", bannerText: "#8a1a10", title: "中国の名前", frame: "#e0a92e" } },
''')
rep('TH === 3 ? 1.5 : 2.1', '2.1')
cut('const HOSTS = {', '}[TH];', '''const HOSTS = {
  // 1: detective boy, beige trench coat, brown cap
  1: { skin: "#f2c8a0", hair: "short", hairColor: "#3a2214", shirtColor: "#d2ab72", sleeves: "long", pants: "#4a3a2c", shoes: "#2a1c14", seed: 141,
       shirt: (g, w, h) => { g.fillStyle = "#b98f56"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.42, 0); g.lineTo(w * 0.5, 90); g.lineTo(w * 0.2, 60); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w, 0); g.lineTo(w * 0.58, 0); g.lineTo(w * 0.5, 90); g.lineTo(w * 0.8, 60); g.closePath(); g.fill(); g.fillStyle = "#8a5f30"; g.fillRect(0, h * 0.64, w, 30); g.fillStyle = "#ffd84d"; g.fillRect(w / 2 - 22, h * 0.62, 44, 40); g.fillStyle = "#5a3a1c"; for (const x of [-34, 34]) for (const y of [110, 150]) { g.beginPath(); g.arc(w / 2 + x, y, 8, 0, 7); g.fill(); } } },
  // 2: young cook, white jacket, red scarf, tall hat
  2: { skin: "#e0ac7e", hair: "curly", hairColor: "#2b1a10", shirtColor: "#ffffff", sleeves: "long", pants: "#2b3350", shoes: "#222222", seed: 142,
       shirt: (g, w, h) => { g.fillStyle = "#e2402f"; g.beginPath(); g.moveTo(w * 0.24, 0); g.lineTo(w * 0.76, 0); g.lineTo(w * 0.5, 70); g.closePath(); g.fill(); g.fillStyle = "#2b3350"; for (const x of [-32, 32]) for (const y of [100, 142, 184]) { g.beginPath(); g.arc(w / 2 + x, y, 9, 0, 7); g.fill(); } } },
  // 3: party girl, pink pigtails hair, purple top with a gold star, tiny crown
  3: { skin: "#f6d2b4", hair: "pigtails", hairColor: "#ff7fb5", bow: "#ffd84d", lashes: true, shirtColor: "#7a4fe0", sleeves: "short", pants: "#ffffff", shoes: "#ff5f9e", seed: 143,
       shirt: (g, w, h) => { g.fillStyle = "#ffd84d"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 68; g.lineTo(w / 2 + Math.cos(a) * r, 120 + Math.sin(a) * r); } g.closePath(); g.fill(); } },
  // 4: girl in a red silk jacket with gold trim, black bun
  4: { skin: "#f6d2b4", hair: "bun", hairColor: "#141414", bow: "#ffd45a", lashes: true, shirtColor: "#d4252a", sleeves: "long", pants: "#5a1016", shoes: "#e0a92e", seed: 144,
       shirt: (g, w, h) => { g.strokeStyle = "#ffd45a"; g.lineWidth = 12; g.beginPath(); g.moveTo(w * 0.3, 0); g.quadraticCurveTo(w * 0.5, 40, w * 0.5, 60); g.quadraticCurveTo(w * 0.55, 100, w * 0.85, 120); g.stroke(); g.fillStyle = "#ffd45a"; g.fillRect(0, h - 26, w, 14); for (const [x, y] of [[0.5, 62], [0.62, 104], [0.8, 122]]) { g.beginPath(); g.arc(w * x, y, 13, 0, 7); g.fill(); } g.fillStyle = "rgba(255,212,90,0.8)"; for (const [x, y] of [[70, 170], [w - 80, 190]]) for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 9, 0, 7); g.fill(); } } },
''')
cut('// headband (hachimaki)', '// microphone in the host', '''// hats
if (TH === 1) { const brown = sm("#8a5f34", { roughness: 0.8 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), brown); dome.scale.y = 0.72; dome.position.y = 1.2; dome.castShadow = true; host.head.add(dome);
  const bandM = new THREE.Mesh(new THREE.CylinderGeometry(0.875, 0.875, 0.14, 40, 1, true), sm("#4a2f18", { side: THREE.DoubleSide })); bandM.position.y = 1.26; host.head.add(bandM);
  for (const s of [1, -1]) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 28), brown); br.scale.z = 0.75; br.position.set(0, 1.2, s * 0.72); br.rotation.x = s * 0.18; br.castShadow = true; host.head.add(br); } }
if (TH === 2) { const w = sm("#ffffff", { roughness: 0.8 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.55, 32), w); b.position.y = 1.5; host.head.add(b); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; const p = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), w); p.position.set(k ? Math.cos(a) * 0.45 : 0, 1.98, k ? Math.sin(a) * 0.45 : 0); p.castShadow = true; host.head.add(p); } }
if (TH === 3) { const gold = sm("#ffcf3a", { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.22, 28, 1, true), gold); c.position.y = 1.62; host.head.add(c); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; const p = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 8), gold); p.position.set(Math.cos(a) * 0.4, 1.86, Math.sin(a) * 0.4); host.head.add(p); } }
if (TH === 4) for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), sm(s > 0 ? "#ff5a6a" : "#ffd45a")); f.position.set(s * 0.5, 1.5, 0.45); host.head.add(f); }
''')
cut('const SHIRTS = {', '}[TH];', '''const BASE = ["#ff8fbf", "#5bc0ff", "#ffd84d", "#46b45a", "#ffffff", "#ff7a3d", "#b07cff", "#ff5fa8", "#3fcf9a", "#6f7cff", "#ffc2dc", "#e8463c", "#2aa6a0", "#f3c623", "#8e63d6"];
const SHIRTS = BASE.map((_, i) => BASE[(i * 4 + TH * 3) % 15]);
''')
rep(SH0 := 'const SHIRTS = BASE.map((_, i) => BASE[(i * 4 + TH * 3) % 15]);\n}[TH];', 'const SHIRTS = BASE.map((_, i) => BASE[(i * 4 + TH * 3) % 15]);')
rep('const PANTS = TH === 2 ? ["#26315e", "#2c2c35"] : [', 'const PANTS = [')
rep('  if (TH === 2) shirt = SHIRTS[i] === "#26315e" ? gakuran : sailor;\n', '')
rep('hair, hairColor: HAIRC[(i * 7) % HAIRC.length]', 'hair, hairColor: HAIRC[(i * 7 + TH * 3) % HAIRC.length]')
rep('SKINS[(i * 5) % SKINS.length], hair,', 'SKINS[(i * 5) % SKINS.length], hair,')
rep('const hair = HAIRS[(i * 3) % HAIRS.length];', 'const hair = HAIRS[(i * 3 + TH) % HAIRS.length];')
rep('seed: 60 + i * 3 + TH', 'seed: 160 + i * 3 + TH * 50')
rep('if (TH === 1 && i % 2 === 0) {', 'if (TH === 3 && i % 2 === 0) {')
cut('  if (TH === 3 && i % 3 === 0) { // fox', '  if (TH === 4 && i % 3 === 1) {', '''  if (TH === 1 && i % 3 === 0) { // night caps
    const col = ["#5bc0ff", "#ff8fbf", "#46b45a"][(i / 3) % 3]; const cap = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.1, 28), sm(col, { roughness: 0.9 })); cap.position.set(0, 1.75, -0.08); cap.rotation.x = -0.25; cap.castShadow = true; kid.head.add(cap);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), sm("#ffffff", { roughness: 0.9 })); pom.position.set(0, 2.3, -0.24); kid.head.add(pom);
  }
''')
rep('if (TH === 4 && i % 3 === 1) {', 'if (TH === 2 && i % 3 === 1) {')
# walls
cut('    if (LOOK.wallPat === "sakura")', '  }, [4, 2]);', '''    if (LOOK.wallPat === "room") for (let i = 0; i < 22; i++) { const x = 25 + (i % 5) * 105 + (Math.floor(i / 5) % 2) * 50, y = 50 + Math.floor(i / 5) * 105; g.fillStyle = i % 3 ? "rgba(255,255,255,0.22)" : "rgba(255,216,77,0.6)"; g.beginPath(); if (i % 3) for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, q = k % 2 ? 5 : 13; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } else { g.arc(x, y, 17, 0.6, 5.2); g.quadraticCurveTo(x - 6, y, x + 14, y + 9); } g.fill(); }
    if (LOOK.wallPat === "check") { g.fillStyle = "rgba(255,255,255,0.45)"; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64); }
    if (LOOK.wallPat === "dots") { const DC = ["#ffffff", "#ffd84d", "#ff9ad0", "#b7f0c0"]; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.fillStyle = DC[(x + y * 2) % 4]; g.globalAlpha = 0.6; g.beginPath(); g.arc(42 + x * 85 + (y % 2) * 40, 42 + y * 85, 15, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (LOOK.wallPat === "cloud") { g.strokeStyle = "rgba(255,212,90,0.4)"; g.lineWidth = 6; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { const X = 70 + x * 170 + (y % 2) * 85, Y = 70 + y * 128; g.beginPath(); g.arc(X, Y, 26, Math.PI, 0); g.arc(X + 44, Y + 4, 18, Math.PI, 0.3); g.moveTo(X - 26, Y); g.arc(X - 42, Y + 2, 16, 0, Math.PI, true); g.moveTo(X - 58, Y + 6); g.lineTo(X + 62, Y + 6); g.stroke(); } }
''')
rep('TH === 2 ? "#cfe0ff" : "#ffd0d6"', '{ 1: "#ffe3b0", 2: "#ffd0c4", 3: "#dccbff", 4: "#ffe6a0" }[TH]')
rep('g.fillStyle = "#e8323c"; g.beginPath(); g.arc(256, 256, 70', 'g.fillStyle = LOOK.disc; g.beginPath(); g.arc(256, 256, 70')
rep('TH === 3 ? "#0c0f2a" : TH === 4 ? "#3a2414" : "#ffffff"', '{ 1: "#3a3478", 2: "#fff3d8", 3: "#ffffff", 4: "#7a1f18" }[TH]')
rep('metalness: TH === 1 ? 0.6 : 0.1', 'metalness: TH >= 3 ? 0.5 : 0.1')
rep('if (TH === 1 || TH === 4) {\n    const per', 'if (TH !== 1) {\n    const per')
cut('  // ---- theme props ----', '  // falling particles', open(f"{R}/tools/props.js", encoding="utf8").read())
s = re.sub(r'TH === 1 \? \["#ffb7d2", "#ffffff", "#ff8fbf"\] : TH === 3 \? \[[^\]]*\] : BC', 'PETALS ? ["#ffb7d2", "#ffffff", "#ff8fbf"] : BC', s)
rep('new THREE.Mesh(TH === 1 ? new THREE.CircleGeometry', 'new THREE.Mesh(PETALS ? new THREE.CircleGeometry')
rep('REF.confettiOn = TH === 1; REF.confT = t; // theme 1: gentle sakura petals all the time', 'REF.confettiOn = PETALS; REF.confT = t;')
rep('TH === 1 && sh.t < Ls("cta")', 'PETALS && sh.t < Ls("cta")', 0)
# cards, eliminations
cut('const CARDS = {', '// ---------------- board drawing', open(f"{R}/tools/cards.js", encoding="utf8").read() + "\n")
rep('const STROKE = { 1: "#9c1048", 2: "#0f2f22", 3: "#6e1410", 4: "#141c38" }[TH];', 'const STROKE = { 1: "#12164a", 2: "#7a1a08", 3: "#36127a", 4: "#0a332c" }[TH];')
cut('function sushi(g, kind', 'function dropPath', open(f"{R}/tools/draw.js", encoding="utf8").read())
rep('toneMappingExposure = 1.05', 'toneMappingExposure = 0.98'); rep('new THREE.HemisphereLight(...LOOK.hemi)', 'new THREE.HemisphereLight(LOOK.hemi[0], LOOK.hemi[1], LOOK.hemi[2] * 0.62)'); rep('"#fff2e0", 2.1', '"#fff2e0", 1.75'); rep('scene.environmentIntensity = 0.5', 'scene.environmentIntensity = 0.36')
rep('  g.fillStyle = B.banner; rr(g, 110, 30', '  if (t >= HOOK_END) { g.fillStyle = B.banner; rr(g, 110, 30'); rep('g.fillText(B.title, w / 2, 72);', 'g.fillText(B.title, w / 2, 72); }')
rep('CylinderGeometry(0.12, 0.09, 1.0, 20)', 'CylinderGeometry(0.12, 0.11, 0.34, 20)'); rep('handle.position.y = 0.2', 'handle.position.y = 0.58')
rep('g.font = `900 72px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(done', 'g.font = `900 60px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(done')
rep('function stampX(g, x, y, ks, s0 = 1) {', 'function stampX(g, x, y, ks, s0 = 1, word = true) {'); rep('if (ks > 0.1) bigText(g, "アウト！"', 'if (ks > 0.1 && word) bigText(g, "アウト！"')
rep('stampX(g, 360, 470, t - tOut, 0.8);\n    bigText', 'stampX(g, 360, 470, t - tOut, 0.8, false);\n    bigText') if False else None
# phone
rep('{ 1: "🎂", 2: "🩸", 3: "🐉", 4: "🍣" }[TH]', '{ 1: "👀", 2: "🍜", 3: "🎈", 4: "🏮" }[TH]')
rep('0.47, bh - 20', '0.42, bh - 20'); rep('"#3fcf5a"; rr(g, bx + 10', '"#ffb03a"; rr(g, bx + 10'); rep('"47%"', '"42%"')
cut('    if (t > Ls("bat") + 0.9)', '    g.restore();\n    if (t > tOut) stampX(g, 360, 500', '')
rep('stampX(g, 360, 500, t - tOut, 0.8);\n', 'stampX(g, 360, 470, t - tOut, 0.8, false);\n    bigText(g, "50%以下＝アウト", 360, 860, 62, "#fff", STROKE);\n')
rep('if (TH !== 4) { const tOut = outAt("share") - 0.25; if (t > tOut) stampX(g, 360, 470, t - tOut, 0.8); }', '{ const tOut = outAt("share") - 0.25; if (t > tOut) stampX(g, 360, 470, t - tOut, 0.8); }')
cut('  else { const tg = At("share", "友達")', '\n}\n', '')
# board branches
i = s.index('  if (TH !== 4) drawPlayers(g, t);'); j = s.index('  REF.boardTex.needsUpdate = true;', i)
s = s[:i] + open(f"{R}/tools/board.js", encoding="utf8").read() + s[j:]
# shots
cut('const SUSHI_SAY = {', 'let ouch = 0;', '''const SAY = { m1: "1月は私！", m2: "かっこいい！", m3: "かわいい！", m4: "すてき！", m5: "私だ！", m6: "きれい！", m7: "最高！", m8: "海だ！", m9: "うれしい！", m10: "いい名前！", m11: "もみじ！", m12: "あったかい！" };
''')
rep('SUSHI_SAY[k]', 'SAY[k]'); rep('SUSHI_KIDS', 'MKIDS', 0)
i = s.index('for (const l of LINES) {\n  const k = l.k, s = l.s;'); j = s.index('SH.sort((a, b)', i)
s = s[:i] + open(f"{R}/tools/shots.js", encoding="utf8").read() + s[j:]
i = s.index('hookEl.innerHTML ='); j = s.index('// ---------------- render ----', i)
s = s[:i] + '''hookEl.innerHTML = { 1: "今なにしてるか<br><b>バレたら即アウト👀</b>", 2: "好きな食べ物<br><b>バレたら即アウト🍜</b>", 3: "最初の文字か誕生月<br><b>バレたら即アウト🎂</b>", 4: "誕生月でわかる！<br><b>あなたの中国名🏮</b>" }[TH];
hookEl.querySelector("b").style.fontSize = { 1: "104px", 2: "104px", 3: "104px", 4: "112px" }[TH]; hookEl.querySelector("b").style.whiteSpace = "nowrap";
ctaEl.innerHTML = `<div class="c1">🔔 チャンネル登録してね！</div><div class="c2">${{ 1: "今なにしてた？コメント👇", 2: "好きな食べ物をコメント👇", 3: "最初の文字をコメント👇", 4: "あなたの中国名をコメント👇" }[TH]}</div>`;

''' + s[j:]
rep('window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));', 'window.addEventListener("hf-seek", (e) => renderAt(e.detail.time + OFF));')
rep('renderAt(window.__hfThreeTime || 0);', 'renderAt((window.__hfThreeTime || 0) + OFF);')
rep('REF.plates.forEach((p, k) => { p.position.x = -8 +', 'REF.plates.forEach((p, k) => { p.position.x = -8 +')
s = re.sub(r'const ALL = .*?;\n', 'const ALL = window.EP.CHARS;\n', s, count=1)
open(f"{R}/base/assets/ep.js", "w", encoding="utf8").write(s)
print("ep.js", len(s)); 
for m in re.finditer(r'^.*(sushi\(|"blood"|"eto"|お寿司|血液|干支).*$', s, re.M): print("LEFT", m.group(0)[:140])
