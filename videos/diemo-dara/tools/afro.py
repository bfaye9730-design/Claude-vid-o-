# tools/afro.py — synthesised West-African-flavoured bed (kora-like plucks, djembe-ish drums, shaker), 104 BPM,
# plus a low "sky boom" under every DIÉMO DARA shout -> assets/audio/piano.wav   usage: python3 tools/afro.py <seconds>
import numpy as np, wave, json, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100
D = float(sys.argv[1]); N = int(D * SR); out = np.zeros(N)
bpm = 104; beat = 60 / bpm; rng = np.random.default_rng(7)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N: out[i:j] += sig[: j - i] * g
def pluck(f, d=0.9):
    t = np.arange(int(d * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) * (0.6 / k ** 1.3) for k in range(1, 6))
    return s * np.exp(-t * 5.5) * np.minimum(1, t * 400)
def drum(f0, d, noise=0.0):
    t = np.arange(int(d * SR)) / SR
    f = f0 * (1 + 1.5 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 9) + noise * rng.standard_normal(len(t)) * np.exp(-t * 40))
def shaker(d=0.08):
    t = np.arange(int(d * SR)) / SR; n = rng.standard_normal(len(t)); n = np.diff(n, prepend=0)
    return n * np.exp(-t * 60) * 0.25
# F major pentatonic, progression F – Bb – C – F
scale = {"F": [349.2, 392.0, 440.0, 523.3, 587.3], "Bb": [466.2, 523.3, 587.3, 698.5, 349.2], "C": [523.3, 587.3, 659.3, 392.0, 440.0]}
prog = ["F", "Bb", "C", "F"]
pat = [0, 2, 4, 2, 3, 1, 4, 2]
bar = 0; t = 0.0
while t < D:
    ch = prog[bar % 4]; sc = scale[ch]
    for k in range(8):
        tt = t + k * beat / 2
        add(pluck(sc[pat[(k + bar) % 8]]), tt, 0.32)
        add(shaker(), tt + beat / 4, 0.5)
    for k, (f0, g, nz) in enumerate([(95, 0.9, 0.1), (190, 0.45, 0.6), (95, 0.7, 0.1), (230, 0.5, 0.8)]):
        add(drum(f0, 0.35, nz), t + k * beat, g)
    add(drum(230, 0.25, 0.8), t + 3.5 * beat, 0.35)
    add(pluck(sc[0] / 4, 1.6) * 1.4, t, 0.5)
    t += 4 * beat; bar += 1
out *= 0.5 / max(1e-6, np.abs(out).max())
# duck the bed + boom under each shout (voice starts 0.15 s after frame 0)
SH = json.load(open(os.path.join(R, "vo/shouts.json")))
for s in SH:
    s += 0.15; i0, i1 = int((s - 0.05) * SR), int((s + 1.9) * SR)
    out[i0:i1] *= 0.25
    tb = np.arange(int(1.6 * SR)) / SR
    boom = np.sin(2 * np.pi * (48 + 30 * np.exp(-tb * 6)) * tb) * np.exp(-tb * 2.2) + rng.standard_normal(len(tb)) * np.exp(-tb * 8) * 0.25
    add(boom, s - 0.08, 0.9)
out = np.clip(out, -1, 1)
w = wave.open(os.path.join(R, "assets/audio/piano.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close(); print("afro bed", D, "s,", len(SH), "booms")
