# tools/pauses.py — inserts silences after chosen words (raw.wav + seg.json) -> vo/vo.wav + vo/vo.words.json
import json, wave, numpy as np
SR = 44100
w = wave.open("vo/raw.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
seg = json.load(open("vo/seg.json"))
# (word text, occurrence, pause seconds)
P = [("euros.",1,0.6),("peu.",1,0.2),("silence.",1,0.3),("montrer.",1,0.3),("maîtresse.",1,0.4),("chaussures.",1,0.2),("jeux.",1,0.2),
     ("radin",1,0.3),("compter.",1,0.7),("euros.",2,0.5),("euro.",2,0.6),("fatiguée.",1,0.4),("tas.",1,0.6),("bouche.",1,0.8),("maman.",1,1.0),
     ("euros.",3,0.7),("dirais",1,0.3),("gratuit.",1,0.3)]
cuts = []
for txt, n, p in P:
    k = 0
    for i, s in enumerate(seg):
        if s[0] == txt:
            k += 1
            if k == n: break
    else: raise SystemExit("missing " + txt)
    b = seg[i][2] if i + 1 == len(seg) else (seg[i][2] + seg[i + 1][1]) / 2
    # quietest 10 ms window within ±70 ms
    best, bx = 1e18, int(b * SR)
    for c in range(int((b - 0.07) * SR), int((b + 0.07) * SR), 44):
        e = float(np.sum(a[c - 220:c + 220] ** 2))
        if e < best: best, bx = e, c
    cuts.append((bx, p, i))
cuts.sort()
out, last, shift, sh = [], 0, 0.0, [0.0] * len(seg)
for bx, p, i in cuts:
    out.append(a[last:bx]); out.append(np.zeros(int(p * SR), np.float32)); last = bx
    shift += p
    for j in range(i + 1, len(seg)): sh[j] = shift
out.append(a[last:])
y = np.concatenate(out)
ww = wave.open("vo/vo.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
json.dump([{"w": s[0], "s": round(s[1] + sh[j], 3), "e": round(s[2] + sh[j], 3)} for j, s in enumerate(seg)], open("vo/vo.words.json", "w"), ensure_ascii=False)
print("len", len(y) / SR, "added", shift)
