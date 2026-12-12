# tools/party.py — upbeat, playful game-show bed (synthesised, no copyright) -> assets/audio/piano.wav
# usage: python3 tools/party.py 50
import numpy as np, sys, wave
SR, L = 44100, float(sys.argv[1]) if len(sys.argv) > 1 else 50
N = int(SR * L); out = np.zeros(N)
def note(f, start, dur, vel, decay=6.0, harm=((1, 1.0), (2, 0.35), (3, 0.12))):
    i0 = int(start * SR)
    if i0 >= N: return
    n = int(SR * dur); t = np.arange(n) / SR
    env = np.exp(-t * decay) * (1 - np.exp(-t * 600))
    s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in harm)
    i1 = min(N, i0 + n); out[i0:i1] += vel * (s * env)[: i1 - i0]
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def kick(start):
    i0 = int(start * SR)
    if i0 >= N: return
    n = int(0.18 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * (50 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 18)
    i1 = min(N, i0 + n); out[i0:i1] += 0.5 * s[: i1 - i0]
def hat(start, seed):
    i0 = int(start * SR)
    if i0 >= N: return
    n = int(0.05 * SR); r = np.random.default_rng(seed).standard_normal(n)
    r = np.diff(r, prepend=0) * np.exp(-np.arange(n) / SR * 80)
    i1 = min(N, i0 + n); out[i0:i1] += 0.05 * r[: i1 - i0]
BPM = 118; beat = 60 / BPM
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
mel = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 69, 67, 65, 67]
t, bar = 0.0, 0
while t < L:
    ch = chords[bar % 4]
    note(hz(ch[0] - 24), t, beat * 2, 0.35, 3.0)
    note(hz(ch[0] - 24), t + beat * 2, beat * 2, 0.3, 3.0)
    for b in range(4):
        kick(t + b * beat)
        for e in range(2):
            hat(t + b * beat + e * beat / 2 + beat / 4, bar * 8 + b * 2 + e)
        # off-beat stabs
        for m in ch: note(hz(m), t + b * beat + beat / 2, beat * 0.5, 0.06, 14.0)
    for k in range(4):
        note(hz(mel[(bar * 4 + k) % len(mel)]), t + k * beat, beat * 0.9, 0.09, 7.0, ((1, 1.0), (2, 0.2), (4, 0.05)))
    t += beat * 4; bar += 1
fade = int(1.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.7
st = np.stack([out, np.roll(out, int(0.008 * SR))], 1)
with wave.open("assets/audio/piano.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print("assets/audio/piano.wav", L, "s")
