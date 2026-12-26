# tools/pace.py N — cuts the voice at the quiet point before each line, inserts the extra lines, a real 1-2-3 countdown
# and equal gaps so the video lasts exactly 62.00 s -> vo/pN.wav + vo/pN.lines.json (times on the final timeline)
import json, sys, os, wave, subprocess, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = sys.argv[1]
TOTAL, OFF, TAIL, SR = 62.0, 0.15, 1.3, 44100
def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(r, dtype="float32")
def quiet(a, t, lo=0.28, hi=0.10):  # quietest 30 ms window around t
    w = int(.03 * SR); best, bt = 9, t
    for x in np.arange(max(0, t - lo), t + hi, 0.01):
        s = a[int(x * SR):int(x * SR) + w]
        if len(s) == w:
            e = float(np.sqrt((s ** 2).mean())) + 0.002 * abs(x - t)
            if e < best: best, bt = e, x + .015
    return bt, best
def pieces(tag):
    a = load(f"{R}/vo/{tag}.wav"); L = json.load(open(f"{R}/vo/{tag}.lines.json", encoding="utf8")); out = []
    cuts = [0.0]
    for l in L[1:]:
        q, e = quiet(a, l["s"]); cuts.append(q)
        if e > 0.03: print(f"  loud cut {tag} {l['k']} {e:.3f}")
    cuts.append(len(a) / SR)
    for l, c0, c1 in zip(L, cuts, cuts[1:]):
        subs = [(0, len(l["t"]), c0, c1)]
        if l["k"] == "cnt":
            i2, i3 = l["t"].index("に"), l["t"].index("さん"); q2, _ = quiet(a, l["c"][i2], .2, .06); q3, _ = quiet(a, l["c"][i3], .2, .06)
            subs = [(0, i2, c0, q2), (i2, i3, q2, q3), (i3, len(l["t"]), q3, c1)]
        P = []
        for i0, i1, x0, x1 in subs:
            s = a[int(x0 * SR):int(x1 * SR)].copy()
            v = np.where(np.abs(s) > 0.012)[0]; b, e = (max(0, v[0] - 900), min(len(s), v[-1] + 2600)) if len(v) else (0, len(s))
            s = s[b:e]; f = 200; s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
            P.append((i0, i1, x0 + b / SR, s))
        out.append((l, P))
    return out
main, ext = pieces(f"v{n}"), pieces(f"v{n}x")
at = next(i for i, (l, _) in enumerate(main) if l["k"] == ("alive" if n == "4" else "share"))
allp = main[:at] + ext + main[at:]
fixed = sum(0 if l["k"] == "cnt" else sum(len(p[3]) for p in P) / SR for l, P in allp) + 3.0
gap = (TOTAL - OFF - TAIL - fixed) / (len(allp) - 1)
print(f"v{n}: speech {fixed:.2f}s, gap {gap:.3f}s"); assert 0.05 < gap < 0.75
mix = np.zeros(int(TOTAL * SR), "float32"); t = OFF; out = []
for l, P in allp:
    c = list(l["c"]); t0 = t
    for j, (i0, i1, src, s) in enumerate(P):
        p = t0 + j if l["k"] == "cnt" else t
        k = int(p * SR); mix[k:k + len(s)] += s
        for i in range(i0, i1): c[i] = round(max(p, p + l["c"][i] - src), 3)
    t = t0 + (3.0 if l["k"] == "cnt" else len(P[0][3]) / SR)
    out.append({"k": l["k"], "t": l["t"], "c": c, "s": round(t0, 3), "v": round(t, 3)}); t += gap
for a, b in zip(out, out[1:]): a["e"] = b["s"]
out[-1]["e"] = TOTAL
with wave.open(f"{R}/vo/p{n}.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
json.dump(out, open(f"{R}/vo/p{n}.lines.json", "w", encoding="utf8"), ensure_ascii=False)
print(" ".join(f"{o['k']}:{o['s']:.1f}" for o in out))
