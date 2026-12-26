# tools/vo.py N [TARGET] — joins Fish parts; every pause >= 0.2 s becomes GAP (solved so the result is TARGET s at tempo 0.92), paragraphs +1 s -> vo/eN.wav
import sys, subprocess, numpy as np, json
n = sys.argv[1]; TARGET = float(sys.argv[2]) if len(sys.argv) > 2 else 58.8; SR = 44100; TEMPO = 0.92
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, dtype="float32")
def chunks(a):
    w = int(0.01 * SR); e = np.sqrt(np.convolve(a * a, np.ones(w) / w, "same")); loud = e > 10 ** (-40 / 20)
    runs = []; i = 0; N = len(a)
    # silent runs >= 0.2 s split the audio into speech chunks
    sil = []; j = 0
    while j < N:
        if not loud[j]:
            k = j
            while k < N and not loud[k]: k += 1
            if (k - j) / SR >= 0.15 or j == 0 or k == N: sil.append((j, k))
            j = k
        else: j += 1
    cuts = [0] + [x for s in sil for x in s] + [N]
    out = []
    for a0, b0 in zip(cuts[0::2], cuts[1::2]):
        if b0 - a0 > int(0.05 * SR): out.append(a[max(0, a0 - int(0.03 * SR)):min(N, b0 + int(0.06 * SR))])
    return out
P = [chunks(load(f"vo/e{n}p{p}.mp3")) for p in (1, 2, 3)]
speech = sum(len(c) for p in P for c in p) / SR; ng = sum(len(p) - 1 for p in P)
gap = min(0.95, max(0.4, (TARGET * TEMPO - speech - 2 * 1.0) / max(ng, 1)))
z = lambda s: np.zeros(int(s * SR), "float32")
seq = []
for pi, p in enumerate(P):
    for ci, c in enumerate(p):
        seq.append(c)
        if ci < len(p) - 1: seq.append(z(gap))
    if pi < 2: seq.append(z(1.0))
x = np.concatenate(seq); d = len(x) / SR; tempo = d / TARGET if gap in (0.4, 0.95) else TEMPO
tempo = max(0.86, min(1.05, tempo))
f = "/tmp/claude-0/s/843453253356/scratchpad/vo_raw.f32"; open(f, "wb").write(x.astype("float32").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", f, "-af", f"atempo={tempo:.4f}", f"vo/e{n}.wav"])
print(n, "speech", round(speech, 1), "gaps", ng, "gap", round(gap, 2), "tempo", round(tempo, 3), "->", round(d / tempo, 2))
