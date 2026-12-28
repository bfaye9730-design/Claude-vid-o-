# tools/build.py N — makes the HyperFrames project vN/ from base/ + episodes/epN.js + vo/pN.* (62 s timeline) + piano (+ wind chime for 4)
import json, subprocess, sys, os, shutil, wave, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = int(sys.argv[1]); P = f"{R}/v{n}"; DUR = 62; SR = 44100
os.makedirs(P, exist_ok=True)
for f in ["hyperframes.json", "package.json"]: shutil.copy(f"{R}/base/{f}", P)
mix = f"{P}/assets/audio/mix.wav"; keep = open(mix, "rb").read() if os.path.exists(mix) and "--audio" not in sys.argv else None
shutil.rmtree(f"{P}/assets", ignore_errors=True); shutil.copytree(f"{R}/base/assets", f"{P}/assets")
shutil.copy(f"{R}/episodes/ep{n}.js", f"{P}/assets/ep.js"); os.makedirs(f"{P}/assets/audio", exist_ok=True)
title = json.load(open(f"{R}/scripts/e{n}.json", encoding="utf8"))["title"]
json.dump({"id": f"jp-kazoku-v{n}", "name": title}, open(f"{P}/meta.json", "w"), ensure_ascii=False)
L = json.load(open(f"{R}/vo/p{n}.lines.json", encoding="utf8"))
html = open(f"{R}/base/src/index.tpl", encoding="utf8").read().replace("__LINES__", json.dumps(L, ensure_ascii=False)).replace("__DUR__", str(DUR)).replace("__TITLE__", title)
open(f"{P}/index.html", "w", encoding="utf8").write(html)
if keep: open(mix, "wb").write(keep)
else:
    pf = f"{R}/vo/piano.wav"
    if not os.path.exists(pf): subprocess.run(["python3", f"{R}/tools/piano.py", "70", pf], check=True)
    # glass chime hits (inharmonic partials, long decay)
    fx = np.zeros(DUR * SR, "float32"); T = {l["k"]: l for l in L}
    def ding(t, g, f0=2350):
        x = np.arange(int(2.6 * SR)) / SR; s = sum(a * np.sin(2 * np.pi * f0 * r * x) * np.exp(-x * d) for r, a, d in [(1, 1, 2.2), (2.41, .5, 4), (3.93, .28, 6.5), (5.2, .12, 10)]) * np.minimum(x / .002, 1)
        k = int(t * SR)
        if k >= len(fx): return
        e = min(len(fx), k + len(s)); fx[k:e] += (s[:e - k] * g).astype("float32")
    if n == 4:
        for t, g in [(T["hook"]["c"][13], .10), (T["hook"]["c"][13] + .55, .07)]: ding(t, g)
        for i in range(8): ding(T["ex1"]["s"] + .15 + i * .27, .045, 2350 + (i % 3) * 210)
        e = T["end"]["c"][T["end"]["t"].index("鳴")]
        for d, g in [(0.05, .17), (.75, .12), (1.35, .14), (2.2, .10), (3.0, .12)]: ding(e + d, g, 2350 + int(d * 10) % 3 * 90)
    if n == 5:  # iron shoes: dull metal clang (low inharmonic partials + a noise click)
        rng = np.random.default_rng(5); x = np.arange(int(.7 * SR)) / SR
        cl = sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, a, d in [(196, 1, 11), (437, .7, 9), (713, .5, 12), (1187, .35, 16), (1930, .22, 22), (2870, .12, 30)]) + rng.normal(0, .8, len(x)) * np.exp(-x * 90)
        def clang(t, g): k = int(t * SR); e = min(len(fx), k + len(cl)); fx[k:e] += (cl[:e - k] * g).astype("float32")
        a = T["intro"]["c"][T["intro"]["t"].index("鉄")]
        for t, g in [(a + .28, .11), (a + .87, .09), (T["t1"]["s"] + .2, .07), (T["t1"]["c"][T["t1"]["t"].index("ガ")], .10), (T["t2"]["s"] + .2, .07), (T["t2"]["c"][T["t2"]["t"].index("ガ")], .10), (T["t3"]["s"] + .2, .08), (T["t3"]["s"] + .56, .08), (T["t3"]["s"] + .92, .08), (T["but"]["s"] + .9, .12)]: clang(t, g)
    fp = f"{R}/vo/fx{n}.wav"
    with wave.open(fp, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(fx, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{R}/vo/p{n}.wav", "-i", pf, "-i", fp, "-filter_complex",
      f"[1]volume=0.16,afade=t=out:st={DUR-1.6}:d=1.6[m];[0][m][2]amix=inputs=3:duration=first:normalize=0,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11,aresample={SR},apad=whole_dur={DUR},atrim=0:{DUR}", mix], check=True)
print(f"v{n} built")
