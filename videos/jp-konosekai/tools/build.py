# tools/build.py N — makes the HyperFrames project eN/ from base/ + episodes/epN.js + vo/eN.lines.json + piano mix
import json, subprocess, sys, os, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = int(sys.argv[1])
P = f"{R}/e{n}"; OFF = 0.15
os.makedirs(P, exist_ok=True)
for f in ["hyperframes.json", "package.json"]: shutil.copy(f"{R}/base/{f}", P)
shutil.rmtree(f"{P}/assets", ignore_errors=True); shutil.copytree(f"{R}/base/assets", f"{P}/assets")
shutil.copy(f"{R}/episodes/ep{n}.js", f"{P}/assets/ep.js")
os.makedirs(f"{P}/assets/audio", exist_ok=True)
title = json.load(open(f"{R}/scripts/e{n}.json", encoding="utf8"))["title"]
json.dump({"id": f"jp-konosekai-e{n}", "name": title}, open(f"{P}/meta.json", "w"), ensure_ascii=False)
L = json.load(open(f"{R}/vo/e{n}.lines.json", encoding="utf8"))
for l in L:
    l["c"] = [round(x + OFF, 3) for x in l["c"]]; l["s"] = round(l["s"] + OFF, 3); l["e"] = round(l["e"] + OFF, 3)
vo = f"{R}/vo/e{n}.wav"
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo], capture_output=True, text=True).stdout)
DUR = round(dur + OFF + 0.75, 2)
tpl = open(f"{R}/base/src/index.tpl", encoding="utf8").read()
html = tpl.replace("__LINES__", json.dumps(L, ensure_ascii=False)).replace("__DUR__", str(DUR)).replace("__TITLE__", title)
open(f"{P}/index.html", "w", encoding="utf8").write(html)
pf = f"{R}/vo/piano.wav"
if not os.path.exists(pf): subprocess.run(["python3", f"{R}/tools/piano.py", "70", pf], check=True)
FADE = round(DUR - 1.5, 2)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vo, "-i", pf, "-filter_complex",
  f"[0]adelay=150|150,apad=pad_dur=1[v];[1]volume=0.16,afade=t=out:st={FADE}:d=1.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100",
  f"{P}/assets/audio/mix.wav"], check=True)
print(f"e{n}: DUR {DUR}")
