# tools/covers.py — clean frame (no captions/bubbles/overlays) of vN at time T -> cover/vN/{34,916}/ + cover-vN-{34,916}.png
# usage: python3 tools/covers.py N T "LINE1" "LINE2"
import sys, os, shutil, subprocess, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n, T, l1, l2 = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
S = "/tmp/claude-0/s/843453253356/scratchpad"
F = f"{S}/cframe{n}"; shutil.rmtree(F, ignore_errors=True); shutil.copytree(f"{R}/v{n}", F, ignore=shutil.ignore_patterns("snaps", "renders"))
h = open(f"{F}/index.html", encoding="utf8").read().replace("</style>", "#caps,#bubbles{display:none!important}</style>", 1)
open(f"{F}/index.html", "w", encoding="utf8").write(h)
shutil.rmtree(f"{S}/cf{n}", ignore_errors=True)
subprocess.run(["npx", "--yes", "hyperframes@0.8.181", "snapshot", F, "--at", T, "-o", f"{S}/cf{n}"], capture_output=True)
bg = sorted(glob.glob(f"{S}/cf{n}/frame-00-*.png"))[0]
for W, H, top in [(1080, 1440, 70), (1080, 1920, 230)]:
    d = f"{R}/cover/v{n}/{'34' if H == 1440 else '916'}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(f"{d}/assets")
    shutil.copy(bg, f"{d}/assets/bg.png"); shutil.copytree(f"{R}/base/assets/fonts/mr", f"{d}/assets/mr"); shutil.copy(f"{R}/base/assets/fonts/mr.css", f"{d}/assets/mr.css")
    shutil.copy(f"{R}/base/assets/vendor/gsap.min.js", f"{d}/assets/gsap.min.js")
    open(f"{d}/index.html", "w", encoding="utf8").write(f"""<!doctype html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width={W}, height={H}">
<link rel="stylesheet" href="assets/mr.css"><style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:{W}px;height:{H}px;overflow:hidden;background:#000}}
#root{{position:relative;width:{W}px;height:{H}px;overflow:hidden;font-family:"MR",sans-serif}}.bg{{position:absolute;inset:0;background:url("assets/bg.png") center 45%/cover}}
.t{{position:absolute;left:30px;right:30px;top:{top}px;text-align:center;color:#fff;font-weight:900;font-size:100px;line-height:1.15;-webkit-text-stroke:18px #1a1a1a;paint-order:stroke fill;text-shadow:0 8px 20px rgba(0,0,0,.5)}}
.t b{{display:block;color:#ffe14d;font-size:128px}}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="{W}" data-height="{H}">
<div class="bg clip" data-start="0" data-duration="1"></div><div class="t clip" data-start="0" data-duration="1">{l1}<b>{l2}</b></div></div>
<script src="assets/gsap.min.js"></script><script>const tl=gsap.timeline({{paused:true}});tl.set({{}},{{}},1);window.__timelines={{main:tl}};</script></body></html>""")
    o = f"{S}/c{n}{H}"; shutil.rmtree(o, ignore_errors=True)
    subprocess.run(["npx", "--yes", "hyperframes@0.8.181", "snapshot", d, "--at", "0.5", "-o", o], capture_output=True)
    shutil.copy(sorted(glob.glob(f"{o}/frame-00-*.png"))[0], f"{R}/cover/cover-v{n}-{'34' if H == 1440 else '916'}.png")
print("cover", n, "ok")
