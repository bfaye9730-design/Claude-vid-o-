# bed.py <mood: fun|soft> ; music bed + SFX on cue words (tools/sfx.json: [[kind, word, occ, vel], ...]) -> assets/audio/fun.wav
import json, wave, re, unicodedata, sys, os, numpy as np
SR = 44100; MOOD = sys.argv[1]
T = json.load(open("tools/timing.json")); DUR, OFF = T["DUR"], T["OFF"]
W = json.load(open("vo/vo.words.json"))
N = int(SR * (DUR + 1)); out = np.zeros(N); sfx = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(buf, t0, s, vel):
    i0 = int(t0 * SR); i1 = min(N, i0 + len(s))
    if i1 > i0: buf[i0:i1] += vel * s[: i1 - i0]
def tone(f, dur, dec, harm=0.35, att=900):
    t = np.arange(int(SR * dur)) / SR
    return (np.sin(2 * np.pi * f * t) + harm * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * dec) * (1 - np.exp(-t * att))
def pad(f, dur):
    t = np.arange(int(SR * dur)) / SR; env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    return env * sum(np.sin(2 * np.pi * f * k * t + k) / k for k in (1, 2, 3)) * 0.3
if MOOD == "fun":
    b = 60 / 116; chords = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]]; mel = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 71, 67, 69, 71]
    t, k = 0.0, 0
    while t < DUR:
        ch = chords[(k // 8) % 4]
        if k % 2 == 0: add(out, t, tone(hz(ch[0] - 24), 0.6, 6), 0.55); add(out, t, tone(hz(mel[(k // 2) % 16]), 0.4, 8), 0.18)
        add(out, t + b / 2, tone(hz(ch[k % 3]), 0.35, 9), 0.22); t += b; k += 1
else:  # soft emotional piano + pad
    b = 60 / 72; prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; t, k = 0.0, 0
    while t < DUR:
        ch = prog[(k // 4) % 4]
        if k % 4 == 0: add(out, t, pad(hz(ch[0] - 12), b * 4), 0.35); add(out, t, tone(hz(ch[0] - 12), 3.0, 1.2, 0.2, 300), 0.4)
        add(out, t, tone(hz(ch[k % 3] + 12), 1.6, 2.2, 0.15, 400), 0.2)
        if k % 2 == 1: add(out, t + b / 2, tone(hz(ch[(k + 1) % 3] + 24), 1.0, 3.0, 0.1, 400), 0.08)
        t += b; k += 1
rng = np.random.default_rng(3)
def noise(L): return rng.standard_normal(int(SR * L))
def mk(kind):
    t = lambda L: np.arange(int(SR * L)) / SR
    if kind == "thunder":
        x = np.convolve(noise(2.6), np.ones(60) / 60, "same"); tt = t(2.6); s = x * np.exp(-tt * 2) * (1 - np.exp(-tt * 40)); return s / np.abs(s).max()
    if kind == "rip":
        tt = t(0.45); x = noise(0.45) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt))); s = np.convolve(x, [1, -0.6], "same") * np.exp(-tt * 5); return s / np.abs(s).max()
    if kind == "chime":
        return sum(tone(hz(m), 1.6, 2.5, 0.1, 2000) * (1 - i * 0.2) for i, m in enumerate([84, 88, 91, 96])) / 3
    if kind == "plim":
        tt = t(0.9); return (np.sin(2 * np.pi * 2093 * tt) + 0.5 * np.sin(2 * np.pi * 3136 * tt)) * np.exp(-tt * 6)
    if kind == "whistle":
        tt = t(0.7); return np.sin(2 * np.pi * (2900 + 120 * np.sin(2 * np.pi * 28 * tt)) * tt) * np.minimum(1, tt / 0.02) * np.minimum(1, (0.7 - tt) / 0.05) * 0.6
    if kind == "crowd":
        tt = t(2.5); x = np.convolve(noise(2.5), np.ones(25) / 25, "same"); s = x * np.minimum(1, tt / 0.3) * np.exp(-tt * 0.8); return s / np.abs(s).max()
    if kind == "knock":
        s = np.zeros(int(SR * 0.7))
        for k in range(3): seg = tone(180, 0.12, 40, 0.8, 4000); i = int(k * 0.2 * SR); s[i:i + len(seg)] += seg
        return s
    if kind == "rain":
        tt = t(5.0); x = noise(5.0); x = x - np.convolve(x, np.ones(8) / 8, "same"); return x * np.minimum(1, tt / 0.8) * np.minimum(1, (5 - tt) / 0.8) * 0.5
    raise SystemExit(kind)
nm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower())
def cue(word, occ):
    k = 0
    for w in W:
        if nm(w["w"]) == word:
            k += 1
            if k == occ: return w["s"] + OFF
    raise SystemExit("cue " + word)
if os.path.exists("tools/sfx.json"):
    for kind, word, occ, vel in json.load(open("tools/sfx.json")): add(sfx, cue(word, occ), mk(kind), vel)
out = out / (np.abs(out).max() + 1e-9) * 0.8
fl = int(SR * 1.5); out[-fl:] *= np.linspace(1, 0, fl)
mix = np.clip(out * (0.16 if MOOD == "fun" else 0.22) + sfx * 0.3, -1, 1)
ww = wave.open("assets/audio/fun.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes((mix * 32767).astype(np.int16).tobytes())
print("bed", MOOD, round(N / SR, 2))
