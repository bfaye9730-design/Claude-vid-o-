# tools/vo2.py — joins Fish parts using Fish word timestamps (no Whisper needed): trims pauses > GAP,
# applies tempo T, writes vo/vo.wav + vo/vo.words.json (words keep the script's punctuation).
# usage: python tools/vo2.py 1.30
import json, subprocess, sys, numpy as np
PARTS = (1,)
T = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
SR = 44100; GAP = 0.25; PGAP = 0.3
def load(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,dtype="float32")
toks = open("script.txt", encoding="utf8").read().split("\n", 1)[1].split()
out = []; W = []; pos = 0
for i in PARTS:
    a = load(f"vo/p{i}.mp3"); ts = json.load(open(f"vo/p{i}.ts.json"))
    # spans: from (prev end) to (next start); cut silence longer than GAP
    cur = max(0.0, ts[0]["s"] - 0.03)
    if i > 1: out.append(np.zeros(int(PGAP * SR), "float32")); pos += PGAP
    for k, w in enumerate(ts):
        nxt = ts[k + 1]["s"] if k + 1 < len(ts) else min(len(a) / SR, w["e"] + 0.25)
        end = w["e"]
        gap = nxt - end
        keep_to = end + (min(gap, GAP) if k + 1 < len(ts) else gap)
        # word starts at pos + (w.s - cur)
        W.append({"w": w["w"], "s": pos + (w["s"] - cur), "e": pos + (w["e"] - cur)})
        seg = a[int(cur * SR):int(keep_to * SR)]
        if k + 1 < len(ts) and gap > GAP:  # fade the cut
            f = min(len(seg), int(0.02 * SR)); seg = seg.copy(); seg[-f:] *= np.linspace(1, 0, f)
        out.append(seg); pos += len(seg) / SR
        cur = nxt if gap > GAP else keep_to
        if gap > GAP and k + 1 < len(ts):
            cur = nxt - 0.0
assert len(W) == len(toks), (len(W), len(toks))
for w, t in zip(W, toks): w["w"] = t
x = np.concatenate(out)
open("/tmp/vo_raw.f32", "wb").write(x.astype("float32").tobytes())
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","/tmp/vo_raw.f32","-af",f"atempo={T},aresample={SR}","vo/vo.wav"],check=True)
W = [{"w": w["w"], "s": round(w["s"] / T, 3), "e": round(w["e"] / T, 3)} for w in W]
json.dump(W, open("vo/vo.words.json", "w", encoding="utf8"), ensure_ascii=False)
dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","vo/vo.wav"],capture_output=True,text=True).stdout)
print(f"{len(W)} words, {dur:.2f} s, {len(W)/(W[-1]['e']-W[0]['s'])*60:.0f} wpm")
