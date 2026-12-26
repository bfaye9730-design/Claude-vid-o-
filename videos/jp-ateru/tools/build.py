# tools/build.py N — makes the HyperFrames project vN/ from base/ + vo/pN.* (62.00 s) + bed + mix
import json, subprocess, sys, os, shutil
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = int(sys.argv[1]); P = f"{R}/v{n}"; DUR = 62
os.makedirs(P, exist_ok=True)
for f in ["hyperframes.json", "package.json", ".gitignore"]:
    if os.path.exists(f"{R}/base/{f}"): shutil.copy(f"{R}/base/{f}", P)
mix = f"{P}/assets/audio/mix.wav"; keep = open(mix, "rb").read() if os.path.exists(mix) and "--audio" not in sys.argv else None
shutil.rmtree(f"{P}/assets", ignore_errors=True); shutil.copytree(f"{R}/base/assets", f"{P}/assets"); os.makedirs(f"{P}/assets/audio", exist_ok=True)
TITLE = {1: "今なにしてる？", 2: "好きな食べ物", 3: "名前と誕生月", 4: "中国の名前"}[n]
json.dump({"id": f"jp-ateru-v{n}", "name": TITLE}, open(f"{P}/meta.json", "w"), ensure_ascii=False)
L = json.load(open(f"{R}/vo/p{n}.lines.json", encoding="utf8"))
chars = "".join(sorted({c for c in open(f"{R}/base/assets/ep.js", encoding="utf8").read() + json.dumps(L, ensure_ascii=False) if 0x2000 < ord(c) < 0xffff or 32 < ord(c) < 127}))
h = open(f"{R}/base/src/index.tpl", encoding="utf8").read()
for a, b in [("__LINES__", json.dumps(L, ensure_ascii=False)), ("__DUR__", str(DUR)), ("__THEME__", str(n)), ("__TITLE__", TITLE), ("__CHARS__", json.dumps(chars, ensure_ascii=False).replace("<", "\\u003c"))]: h = h.replace(a, b)
open(f"{P}/index.html", "w", encoding="utf8").write(h)
if keep: open(mix, "wb").write(keep)
else:
    bed = f"{P}/assets/audio/bed.wav"
    subprocess.run(["python3", f"{R}/tools/jbed.py", str({1: 2, 2: 4, 3: 1, 4: 3}[n]), str(DUR + 1), bed], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{R}/vo/p{n}.wav", "-i", bed, "-filter_complex",
      f"[0]aformat=channel_layouts=stereo[v];[1]volume=0.16,afade=t=out:st={DUR-1.5}:d=1.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,apad,atrim=0:{DUR}", mix], check=True)
    os.remove(bed)
print(f"v{n} built, {DUR}s")
