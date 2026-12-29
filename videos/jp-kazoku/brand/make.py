# brand/make.py — 3D backgrounds + text -> brand/{logo-1080,banner-2560x1440}.png  (same engine and characters as the videos)
import os, shutil, subprocess, glob, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = "/tmp/claude-0/s/843453253356/scratchpad"
src = open(f"{R}/episodes/ep5.js", encoding="utf8").read(); head = src[:src.index("// ---- hook")]; tail = src[src.index("start(CH,"):]
head = head.replace("import { weather,", "import { makeDog, weather,").replace("function build() {", "const DOG = makeDog();\nconst moon = (x, y, z, r) => { B.moon.visible = B.mg.visible = true; B.moon.material.color.setRGB(2.2, 1.35, 0.3); B.moon.position.set(x, y, z); B.moon.scale.setScalar(r); B.mg.position.set(x, y, z - 4); B.mg.scale.setScalar(66 * r); };\nfunction build() {", 1)
SHOT = {"logo": """S(0, "yard", "night", 30, C("yard", [0, 41.5, 12.2], [0, 41.75, 0]), (lt, d, t) => {
  SETS.yard.add(B.cat); yard.Y.add(B.cat); for (const n in SETS) if (n !== "yard") SETS[n].traverse((o) => { if (o.isMesh || o.isSprite) o.visible = false; }); yard.Y.traverse((o) => { if (o.isMesh && o !== B.moon && o.geometry.type === "SphereGeometry" && o.material.isMeshBasicMaterial && o !== yard.sky) o.visible = false; }); yard.moons.forEach((m) => (m.scale.setScalar(0.0001))); for (const c of yard.Y.children) c.visible = c === yard.sky || c.isInstancedMesh; yard.Y.add(B.cat); moon(0, 45.5, -90, 1.5); B.mg.material.opacity = 0.16; hemi.intensity = 2.0; hemi.color.set("#e6ecff"); hemi.groundColor.set("#b9a7d8"); key.intensity = 2.6; key.color.set("#fff1d6");
  put(sota, "yard", 0, 36.6, 0, 0.12, 1); sota.noCollide = true; sota.face({ eyes: "happy", mouth: "grin" }); sota.arms[0].rotation.set(-0.1, 0, -0.5); sota.arms[1].rotation.set(-0.1, 0, 0.5);
  B.cat.visible = true; B.cat.position.set(0.05, 41.95, 0); B.cat.scale.setScalar(0.92); B.cat.rotation.set(0, -0.1, 0); const u = B.cat.userData; u.op.visible = true; u.cl.visible = false; });""",
"banner": """S(0, "street", "night", 24, C("street", [0.4, 5.6, 46], [0.4, 5.6, 0]), (lt, d, t) => {
  hemi.intensity = 1.5; hemi.color.set("#cdd8ff"); key.intensity = 2.3; key.color.set("#fff0d2"); REF.bench.visible = false; for (const c of SETS.street.children) if (c.position.z === -1.4 && c.children.length === 5) c.visible = false;
  SETS.street.add(B.moon, B.mg); moon(0.4, 21, -80, 0.85); B.mg.material.opacity = 0.25;
  const P = (ch, x, z, ry, s, f) => { put(ch, "street", x, 0.3, z, ry, s); ch.noCollide = true; ch.arms[0].rotation.z = -0.12; ch.arms[1].rotation.z = 0.12; ch.face(f); };
  wear(true); P(gp, -9.6, 3, 0.25, 0.95, { eyes: "happy", mouth: "grin" }); P(sota, -6.2, 3.4, 0.2, K, { eyes: "happy", mouth: "laugh" }); sota.arms[0].rotation.set(-2.7, 0, -0.25);
  P(kidB, 7.0, 3.4, -0.2, K, { eyes: "sparkle", mouth: "grin" }); kidB.arms[1].rotation.set(-2.7, 0, 0.25); DOG.put(SETS.street, 10.6, 0.3, 3, -0.35, 0.95, "sit"); DOG.face("open", "open");
  B.cat.visible = true; B.cat.position.set(13.6, 0.3, 3); B.cat.scale.setScalar(1.05); B.cat.rotation.y = -0.4; B.cat.userData.op.visible = false; B.cat.userData.cl.visible = true;
  P(kidA, -13.2, 3, 0.3, K, { eyes: "happy", mouth: "laugh" });
  fl(sal, "street", -14.8, 9.2, -2, 0.35, 1, 0.95); sal.face({ eyes: "wide", mouth: "o" }); fl(ol, "street", 15.6, 9.2, -2, -0.35, 2.4, 0.95); ol.face({ eyes: "happy", mouth: "smile" }); });"""}
# TikTok profile header: only x 180-640 / y 70-260 (of a 923 px wide screen) is free of buttons = x 610-1700 / y 440-890 here
SHOT["tiktok"] = """S(0, "yard", "night", 24, C("yard", [0, 41, 46], [0, 41, 0]), (lt, d, t) => {
  SETS.yard.add(B.cat); yard.Y.add(B.cat); yard.moons.forEach((m) => m.scale.setScalar(0.0001)); for (const c of yard.Y.children) c.visible = c === yard.sky || c.isInstancedMesh;
  moon(-4.9, 47.2, -90, 0.86); B.mg.material.opacity = 0.2; hemi.intensity = 1.8; hemi.color.set("#e6ecff"); key.intensity = 2.5; key.color.set("#fff1d6");
  const add = (g, c, x, y, z, basic) => { const m = new THREE.Mesh(g, basic ? new THREE.MeshBasicMaterial({ color: c }) : sm(c, { roughness: 0.9 })); m.position.set(x, y, z); SETS.yard.add(m); return m; };
  if (!B.town) { B.town = true; add(new THREE.BoxGeometry(80, 10, 6), "#7ecb6b", 0, 32.47, 2.2);
    [[-21, 5.2, 3.6], [-15.4, 4.8, 4.6], [-10.2, 4.4, 3.2], [7.2, 4.4, 3.2], [12.4, 4.8, 4.6], [18, 5.2, 3.6], [23.4, 4.8, 4.4]].forEach(([x, w, h], i) => {
      add(new THREE.BoxGeometry(w, h + 4, 4), "#34408a", x, 35.5 + h / 2, -12); const f = add(new THREE.ConeGeometry(w * 0.82, 2.4, 4), i % 2 ? "#8a4a5c" : "#4a5cae", x, 38.7 + h, -12); f.rotation.y = Math.PI / 4;
      for (const a of [-0.24, 0.24]) add(new THREE.PlaneGeometry(0.95, 1.1), "#ffd76a", x + a * w, 36.2 + h, -9.9, true); }); }
  const P = (ch, i, ry, s, f) => { put(ch, "yard", -1.67 + i * 2.5, 37.47, i % 2 ? 2.4 : 3.2, ry, s); ch.noCollide = true; ch.arms[0].rotation.z = -0.08; ch.arms[1].rotation.z = 0.08; ch.face(f); };
  wear(false); P(kidA, -2.5, 0.2, K, { eyes: "happy", mouth: "laugh" }); P(gp, -1.45, 0.1, 0.88, { eyes: "happy", mouth: "grin" }); P(sota, -0.4, 0.05, K, { eyes: "happy", mouth: "laugh" }); P(kidB, 0.65, -0.1, K, { eyes: "sparkle", mouth: "grin" });
  DOG.put(SETS.yard, 2.4, 37.47, 3, -0.2, 1.0, "sit"); DOG.face("open", "open");
  B.cat.visible = true; B.cat.position.set(4.7, 37.47, 3); B.cat.scale.setScalar(1.15); B.cat.rotation.set(0, -0.25, 0); B.cat.userData.op.visible = true; B.cat.userData.cl.visible = false; });"""
SIZE = {"tiktok": (2560, 1440), "logo": (1080, 1080), "banner": (2560, 1440)}
def snap(d, o):
    shutil.rmtree(o, ignore_errors=True); subprocess.run(["npx", "--yes", "hyperframes@0.8.181", "snapshot", d, "--at", "0.5", "--no-end", "--timeout", "120000", "-o", o], capture_output=True); return sorted(glob.glob(f"{o}/frame-00-*.png"))[0]
def one(n):
    W, H = SIZE[n]; P = f"{S}/brand_{n}"; shutil.rmtree(P, ignore_errors=True); shutil.copytree(f"{R}/v5", P, ignore=shutil.ignore_patterns("snaps", "renders"))
    open(f"{P}/assets/ep.js", "w", encoding="utf8").write(head + SHOT[n] + "\n" + tail)
    l = open(f"{P}/assets/lib.js", encoding="utf8").read().replace("1080, 1920", f"{W}, {H}").replace("1080 / 1920", f"{W} / {H}"); open(f"{P}/assets/lib.js", "w", encoding="utf8").write(l)
    h = open(f"{P}/index.html", encoding="utf8").read().replace("width=1080, height=1920", f"width={W}, height={H}").replace("width: 1080px; height: 1920px", f"width: {W}px; height: {H}px").replace('data-width="1080" data-height="1920"', f'data-width="{W}" data-height="{H}"').replace('width="1080" height="1920"', f'width="{W}" height="{H}"').replace(' data-resolution="portrait"', "").replace("</style>", "#caps,#bubbles{display:none!important}</style>", 1)
    open(f"{P}/index.html", "w", encoding="utf8").write(h); bg = snap(P, f"{S}/brand_{n}_bg")
    d = f"{S}/brand_{n}_t"; shutil.rmtree(d, ignore_errors=True); os.makedirs(f"{d}/assets"); shutil.copy(bg, f"{d}/assets/bg.png"); shutil.copytree(f"{R}/base/assets/fonts/mr", f"{d}/assets/mr"); shutil.copy(f"{R}/base/assets/fonts/mr.css", f"{d}/assets"); shutil.copy(f"{R}/base/assets/vendor/gsap.min.js", f"{d}/assets")
    T = {"tiktok": '<div class="t" style="right:246px;top:432px;font-size:150px;-webkit-text-stroke-width:32px">この町では</div>', "logo": '<div class="t" style="top:772px;font-size:150px;-webkit-text-stroke-width:34px">この町では</div>',
         "banner": '<div class="t" style="top:560px;font-size:168px;-webkit-text-stroke-width:36px">この町では</div><div class="s" style="top:778px">ふしぎで、ちょっと泣ける物語</div>'}[n]
    open(f"{d}/index.html", "w", encoding="utf8").write(f"""<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width={W}, height={H}"><link rel="stylesheet" href="assets/mr.css"><style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#000}}#root{{position:relative;width:{W}px;height:{H}px;overflow:hidden;font-family:"MR",sans-serif;background:url("assets/bg.png") center/cover}}
.t,.s{{position:absolute;left:0;right:0;text-align:center;font-weight:900;line-height:1.15;paint-order:stroke fill}}.t{{color:#ffd400;-webkit-text-stroke:34px #141a45;text-shadow:0 10px 24px rgba(0,0,0,.45)}}.s{{color:#fff;font-size:54px;-webkit-text-stroke:16px #141a45}}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="{W}" data-height="{H}"><div class="clip" data-start="0" data-duration="1">{T}</div></div><script src="assets/gsap.min.js"></script><script>const tl=gsap.timeline({{paused:true}});tl.set({{}},{{}},1);window.__timelines={{main:tl}};</script></body></html>""")
    out = f"{R}/brand/{dict(logo='logo-1080', banner='banner-2560x1440', tiktok='banner-tiktok')[n]}.png"; shutil.copy(snap(d, f"{S}/brand_{n}_o"), out); print(out)
one(sys.argv[1])
