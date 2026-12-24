# tools/pauses.py — inserts silences after chosen words (vo/raw.wav + vo/seg.json + cfg.json) -> vo/vo.wav + vo/vo.words.json
import json, wave, numpy as np
SR = 44100
w = wave.open("vo/raw.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
seg = json.load(open("vo/seg.json")); CFG = json.load(open("cfg.json"))
P = {}  # token index -> pause seconds
def idx(tok, n=1, after=None):
    i0 = 0
    if after: i0 = [s[0] for s in seg].index(after) + 1
    k = 0
    for i in range(i0, len(seg)):
        if seg[i][0] == tok:
            k += 1
            if k == n: return i
    raise SystemExit("missing " + tok)
P[idx("eliminado!", 1)] = 0.5
for g in CFG["G"]: P[idx(g[0], g[1])] = 0.4
for tok, p in (("Continua!", 0.35), ("inscrever!", 0.35), ("Um!", 0.75), ("Dois!", 0.75), ("Três!", 0.45), ("Valeu!", 0.45), ("lá.", 0.3), ("vivo?", 0.5), ("lenda!", 0.8)):
    P[idx(tok)] = p
P[idx("eliminado!", 3)] = 0.5; P[idx("eliminado!", 4)] = 0.55
for T in (CFG["t1"], CFG["t2"]):
    for st in T["steps"]:
        if st[0] != "@start": P[idx(st[0], st[1]) - 1] = max(P.get(idx(st[0], st[1]) - 1, 0), 0.25)
r = CFG["reward"]; P[idx(r[0], r[1], r[2]) - 1] = 0.3
P[idx("Escreve") - 1] = 0.45
cuts = []
for i, p in P.items():
    b = seg[i][2] if i + 1 == len(seg) else (seg[i][2] + seg[i + 1][1]) / 2
    best, bx = 1e18, int(b * SR)
    for c in range(int((b - 0.07) * SR), int((b + 0.07) * SR), 44):
        e = float(np.sum(a[c - 220:c + 220] ** 2))
        if e < best: best, bx = e, c
    cuts.append((bx, p, i))
cuts.sort()
out, last, shift, sh = [], 0, 0.0, [0.0] * len(seg)
for bx, p, i in cuts:
    out.append(a[last:bx]); out.append(np.zeros(int(p * SR), np.float32)); last = bx; shift += p
    for j in range(i + 1, len(seg)): sh[j] = shift
out.append(a[last:])
y = np.concatenate(out)
ww = wave.open("vo/vo.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
json.dump([{"w": s[0], "s": round(s[1] + sh[j], 3), "e": round(s[2] + sh[j], 3)} for j, s in enumerate(seg)], open("vo/vo.words.json", "w"), ensure_ascii=False)
print("len", round(len(y) / SR, 2), "added", round(shift, 2))
