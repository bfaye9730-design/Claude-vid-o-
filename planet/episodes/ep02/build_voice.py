import json, re, subprocess, unicodedata
import numpy as np
seg = [(x.rsplit(" ", 2)[0], float(x.rsplit(" ", 2)[1]), float(x.rsplit(" ", 2)[2])) for x in open("fish_starts.txt", encoding="utf-8").read().strip().split("|")]
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
toks = open("script.txt", encoding="utf-8").read().replace(" ?", "?").split()
W = []; j = 0
for t in toks:
    target = norm(t); acc = ""; s = seg[j][1]
    while acc != target:
        acc += norm(seg[j][0]); e = seg[j][2]; j += 1
        assert len(acc) <= len(target), (t, acc)
    W.append({"w": t, "s": s, "e": e})
assert j == len(seg)
# pauses inserted after these (token, occurrence) -> seconds
PA = {("monde.", 1): 0.35, ("côté.", 1): 0.30, ("poteau.", 1): 0.35, ("filets.", 1): 0.60, ("meilleur.", 1): 0.30, ("ans.", 1): 0.50}
sr = 44100
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice_raw.mp3", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.float32)
cnt = {}; cuts = []
for i, w in enumerate(W):
    k = w["w"]; cnt[k] = cnt.get(k, 0) + 1
    if (k, cnt[k]) in PA:
        cut = (w["e"] + W[i + 1]["s"]) / 2 if i + 1 < len(W) else w["e"]
        cuts.append((cut, PA[(k, cnt[k])]))
assert len(cuts) == len(PA), cuts
out = []; prev = 0; shift = 0.0
for c, d in cuts:
    out.append(a[int(prev * sr):int(c * sr)]); out.append(np.zeros(int(d * sr), np.float32)); prev = c
out.append(a[int(prev * sr):]); y = np.concatenate(out)
for w in W:
    sh = sum(d for c, d in cuts if c <= w["s"]); w["s"] = round(w["s"] + sh, 3); w["e"] = round(w["e"] + sh, 3)
p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", "voice.wav"], input=y.tobytes())
json.dump(W, open("words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(W), "words; voice", len(y) / sr, "last word end", W[-1]["e"])
