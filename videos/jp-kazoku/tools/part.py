# tools/part.py N K PARTS — makes vN_pK/: same project as vN/, rendering only frames [K*F, (K+1)*F) (no audio)
import sys, os, shutil, re, math
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n, k, parts = map(int, sys.argv[1:4])
src = f"{R}/v{n}"; P = f"{R}/v{n}_p{k}"
html = open(f"{src}/index.html", encoding="utf8").read()
DUR = float(re.search(r'data-duration="([0-9.]+)"', html).group(1))
total = math.ceil(DUR * 30 - 1e-6); F = math.ceil(total / parts)
f0 = k * F; f1 = min(total, f0 + F); OFF = f0 / 30; LEN = (f1 - f0) / 30
shutil.rmtree(P, ignore_errors=True); os.makedirs(P)
for f in ["hyperframes.json", "package.json", "meta.json"]: shutil.copy(f"{src}/{f}", P)
shutil.copytree(f"{src}/assets", f"{P}/assets")
html = html.replace(f'data-duration="{DUR:g}"', f'data-duration="{LEN:.4f}"').replace(f'data-duration="{html and re.search(r"data-duration=\"([0-9.]+)\"", html).group(1)}"', f'data-duration="{LEN:.4f}"')
html = re.sub(r'\s*<audio[^>]*></audio>', '', html)
html = html.replace("tl.set({}, {}, window.EP.DUR);", f"tl.set({{}}, {{}}, {LEN:.4f});").replace("window.EP = { LINES:", f"window.EP = {{ OFF: {OFF:.6f}, LINES:")
open(f"{P}/index.html", "w", encoding="utf8").write(html)
print(P, "frames", f0, f1, "OFF", OFF, "LEN", LEN)
