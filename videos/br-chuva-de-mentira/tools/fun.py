# tools/fun.py — playful marimba/pizzicato bed + thunder hits on cue words (all synthesised) -> assets/audio/fun.wav
import json, wave, numpy as np
SR = 44100
T = json.load(open("tools/timing.json")); DUR, OFF = T["DUR"], T["OFF"]
W = json.load(open("vo/vo.words.json"))
N = int(SR * (DUR + 1)); out = np.zeros(N); sfx = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(f, t0, vel, dec=7.0, dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * dec) * (1 - np.exp(-t * 900))
    i0 = int(t0 * SR); i1 = min(N, i0 + n)
    if i1 > i0: out[i0:i1] += vel * s[: i1 - i0]
BPM = 116; b = 60 / BPM
chords = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]]
mel = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 71, 67, 69, 71]
t, k = 0.0, 0
while t < DUR:
    ch = chords[(k // 8) % 4]
    pluck(hz(ch[0] - 24), t, 0.55 if k % 2 == 0 else 0.0, 6, 0.6)
    pluck(hz(ch[(k % 3)]), t + b / 2, 0.22, 9, 0.35)
    if k % 2 == 0: pluck(hz(mel[(k // 2) % 16]), t, 0.18, 8, 0.4)
    t += b; k += 1
def thunder(t0, vel=1.0, L=2.6):
    n = int(SR * L); rng = np.random.default_rng(int(t0 * 100))
    x = rng.standard_normal(n); x = np.convolve(x, np.ones(60) / 60, mode="same")
    tt = np.arange(n) / SR; env = (np.exp(-tt * 2.0) * (1 - np.exp(-tt * 40))) * (1 + 0.6 * np.sin(tt * 23) * np.exp(-tt * 3))
    s = x * env; s /= np.abs(s).max() + 1e-9
    i0 = int(t0 * SR); i1 = min(N, i0 + n); sfx[i0:i1] += vel * s[: i1 - i0]
def cue(word, occ=1):
    import re, unicodedata
    nm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower())
    k = 0
    for w in W:
        if nm(w["w"]) == word:
            k += 1
            if k == occ: return w["s"] + OFF
for w, o, v in [("tempestade", 1, 0.7), ("entao", 1, 0.8), ("comeu", 1, 0.4), ("tempestade", 2, 0.4), ("nao", 1, 0.5), ("bum", 1, 1.0)]:
    tt = cue(w, o)
    if tt: thunder(tt, v)
out = out / (np.abs(out).max() + 1e-9) * 0.8
fade = np.ones(N); fl = int(SR * 1.5); fade[-fl:] = np.linspace(1, 0, fl); out *= fade
mix = np.clip(out * 0.16 + sfx * 0.32, -1, 1)
ww = wave.open("assets/audio/fun.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes((mix * 32767).astype(np.int16).tobytes())
print("fun.wav", round(N / SR, 2))
