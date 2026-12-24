# tools/build.py — makes the HyperFrames project vN/ from base/ + vo/vN.lines.json + bed + mix
# usage: python3 tools/build.py N
import json, subprocess, sys, os, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = int(sys.argv[1])
P = f"{R}/v{n}"; OFF = 0.15
os.makedirs(P, exist_ok=True)
for f in ["hyperframes.json", "package.json", ".gitignore"]:
    if os.path.exists(f"{R}/base/{f}"): shutil.copy(f"{R}/base/{f}", P)
shutil.rmtree(f"{P}/assets", ignore_errors=True); shutil.copytree(f"{R}/base/assets", f"{P}/assets")
os.makedirs(f"{P}/assets/audio", exist_ok=True)
TITLES = {1: "誕生日チャレンジ", 2: "血液型チャレンジ", 3: "干支チャレンジ", 4: "お寿司うらない"}
json.dump({"id": f"jp-tanjoubi-v{n}", "name": TITLES[n]}, open(f"{P}/meta.json", "w"), ensure_ascii=False)
L = json.load(open(f"{R}/vo/v{n}.lines.json", encoding="utf8"))
for l in L:
    l["c"] = [round(x + OFF, 3) for x in l["c"]]; l["s"] = round(l["s"] + OFF, 3); l["e"] = round(l["e"] + OFF, 3)
vo = f"{R}/vo/v{n}.wav"
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vo], capture_output=True, text=True).stdout)
DUR = round(dur + OFF + 1.6, 2)
L[-1]["e"] = DUR
tpl = open(f"{R}/base/src/index.tpl", encoding="utf8").read()
html = tpl.replace("__LINES__", json.dumps(L, ensure_ascii=False)).replace("__DUR__", str(DUR)).replace("__THEME__", str(n)).replace("__TITLE__", TITLES[n])
open(f"{P}/index.html", "w", encoding="utf8").write(html)
bed = f"{P}/assets/audio/bed.wav"
subprocess.run(["python3", f"{R}/tools/jbed.py", str(n), str(DUR + 1), bed], check=True)
FADE = round(DUR - 1.5, 2)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vo, "-i", bed, "-filter_complex",
  f"[0]adelay=150|150,apad=pad_dur=2[v];[1]volume=0.16,afade=t=out:st={FADE}:d=1.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100",
  f"{P}/assets/audio/mix.wav"], check=True)
os.remove(bed)
print(f"v{n}: DUR {DUR}")
