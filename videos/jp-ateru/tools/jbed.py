# tools/jbed.py — synthesised Japanese-flavoured game-show bed (no samples, no copyright) -> <out.wav>
# usage: python3 tools/jbed.py <theme 1-4> <seconds> <out.wav>
import numpy as np, sys, wave
th, L, outp = int(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
SR = 44100; N = int(SR * L); out = np.zeros(N)
def add(i0, s):
    if i0 >= N: return
    i1 = min(N, i0 + len(s)); out[i0:i1] += s[: i1 - i0]
def pluck(f, start, dur, vel, decay=5.0, bright=0.4):  # koto / shamisen-ish pluck
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9) + 0.25 * bright * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 14)
    add(int(start * SR), vel * s * np.exp(-t * decay) * (1 - np.exp(-t * 900)))
def bell(f, start, vel):
    n = int(SR * 1.2); t = np.arange(n) / SR
    add(int(start * SR), vel * (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3.5))
def taiko(start, vel=0.6):
    n = int(0.35 * SR); t = np.arange(n) / SR
    add(int(start * SR), vel * np.sin(2 * np.pi * (60 + 50 * np.exp(-t * 25)) * t) * np.exp(-t * 9))
def kick(start):
    n = int(0.18 * SR); t = np.arange(n) / SR
    add(int(start * SR), 0.5 * np.sin(2 * np.pi * (50 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 18))
def clap(start, seed, vel=0.06):
    n = int(0.08 * SR); r = np.random.default_rng(seed).standard_normal(n)
    add(int(start * SR), vel * np.diff(r, prepend=0) * np.exp(-np.arange(n) / SR * 45))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
if th == 3:  # miyako-bushi (in scale), taiko
    BPM = 100; scale = [64, 65, 69, 71, 72, 76, 77, 81]; roots = [52, 52, 57, 52]
else:        # bright major pentatonic, bouncy
    BPM = {1: 120, 2: 116, 4: 112}[th]; scale = [72, 74, 76, 79, 81, 84, 86, 88]; roots = [48, 43, 45, 41]
beat = 60 / BPM
rnd = np.random.default_rng(th * 11)
mel = [int(x) for x in rnd.integers(0, 6, 64)]
t, bar = 0.0, 0
while t < L:
    r = roots[bar % 4]
    pluck(hz(r - 12), t, beat * 2, 0.32, 3.0, 0.2); pluck(hz(r - 12), t + beat * 2, beat * 2, 0.28, 3.0, 0.2)
    for b in range(4):
        if th == 3: taiko(t + b * beat, 0.55 if b % 2 == 0 else 0.3)
        else: kick(t + b * beat)
        clap(t + b * beat + beat / 2, bar * 8 + b, 0.05 if th != 3 else 0.03)
        if th != 3: pluck(hz(r + 12), t + b * beat + beat / 2, beat * 0.4, 0.05, 12.0, 0.6); pluck(hz(r + 16), t + b * beat + beat / 2, beat * 0.4, 0.04, 12.0, 0.6)
    for k in range(8):
        if (bar * 8 + k) % 3 == 2: continue
        pluck(hz(scale[mel[(bar * 8 + k) % 64]]), t + k * beat / 2, beat * 0.9, 0.08, 6.0, 0.5)
    if bar % 4 == 0: bell(hz(scale[5] + 12), t, 0.05)
    t += beat * 4; bar += 1
fade = int(1.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.7
st = np.stack([out, np.roll(out, int(0.008 * SR))], 1)
with wave.open(outp, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print(outp, L, "s")
