# tools/pauses.py — inserts silences after chosen words (raw.wav + seg.json) -> vo/vo.wav + vo/vo.words.json
import json, wave, numpy as np
SR = 44100
w = wave.open("vo/raw.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
seg = json.load(open("vo/seg.json"))
# (word text, occurrence, pause seconds)
P = [("éliminé !",1,0.5),("mars !",1,0.45),("octobre !",1,0.45),("juillet !",1,0.35),("continue !",1,0.35),("t'abonner !",1,0.35),
     ("Un !",1,0.75),("Deux !",1,0.75),("Trois !",1,0.45),("Merci !",1,0.45),("avril !",1,0.4),("décembre !",1,0.3),("août !",1,0.45),
     ("continue.",1,0.25),("éliminé !",3,0.45),("janvier !",1,0.4),("mai !",1,0.4),("novembre !",1,0.35),("vivant ?",1,0.5),
     ("partager !",1,0.6),("éliminé !",4,0.55),("légende !",1,0.8),("pote.",1,0.25),("kebab !",1,0.45)]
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
