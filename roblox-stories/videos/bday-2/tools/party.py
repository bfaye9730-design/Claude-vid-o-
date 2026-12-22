# tools/party.py — upbeat party music bed (synth, no copyright) + game SFX at the word cues, mixed with the voice
# -> assets/audio/mix.wav (loudness -14 LUFS). usage: python3 tools/party.py
import json, subprocess, numpy as np, wave, os
SR = 44100
T = json.load(open("tools/timing.json")); OFF, DUR = T["OFF"], T["DUR"]
W = json.load(open("vo/vo.words.json"))
CF = json.load(open("tools/cfg.json"))
cc = lambda k: cue(*CF[k])
norm = lambda s: "".join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
def cue(word, n=1):
    k = 0
    for w in W:
        if norm(w["w"]) == word:
            k += 1
            if k == n: return w["s"] + OFF
    raise KeyError(word)
N = int(SR * DUR); mus = np.zeros(N); sfx = np.zeros(N)
t_ = lambda d: np.arange(int(SR * d)) / SR
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += g * x[: j - i]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rs = np.random.RandomState(4)
# ---- instruments
def kick():
    t = t_(0.35); f = 50 + 110 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    t = t_(0.2); return rs.randn(len(t)) * np.exp(-t * 22) * 0.6
def hat():
    t = t_(0.06); n = rs.randn(len(t)); n = n - np.convolve(n, np.ones(3) / 3, "same"); return n * np.exp(-t * 70) * 0.35
def pluck(m, d=0.35, bright=1.0):
    t = t_(d); f = hz(m); s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1), (2, 0.5 * bright), (3, 0.25 * bright), (4, 0.12 * bright)])
    return s * np.exp(-t * 9) * (1 - np.exp(-t * 600))
def bass(m, d=0.22):
    t = t_(d); f = hz(m); s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t); return s * np.exp(-t * 6) * (1 - np.exp(-t * 400))
def bell(m, d=0.8):
    t = t_(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 5)
# ---- music: 124 bpm, C - G - Am - F
BPM = 124; b = 60 / BPM
prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
mel = [[72, None, 76, 74, 72, None, 67, None], [71, None, 74, None, 79, 77, 74, None], [72, None, 76, None, 81, 79, 76, 74], [77, None, 76, 74, 72, None, None, None]]
bar = 0; t0 = 0.0
while t0 < DUR:
    root, ch = prog[bar % 4]
    for i in range(4):
        add(mus, kick(), t0 + i * b, 0.9)
        if i % 2: add(mus, clap(), t0 + i * b, 0.5)
        for h in (0, 0.5): add(mus, hat(), t0 + (i + h) * b, 0.5 if h else 0.3)
        add(mus, bass(root), t0 + (i + 0.5) * b, 0.5); add(mus, bass(root + 12, 0.15), t0 + (i + 0.75) * b, 0.25)
        for m in ch: add(mus, pluck(m, 0.3, 0.6), t0 + (i + 0.5) * b, 0.13)
    if bar >= 2:
        for k, m in enumerate(mel[bar % 4]):
            if m: add(mus, pluck(m, 0.4, 1.2), t0 + k * b / 2, 0.16)
    bar += 1; t0 += 4 * b
mus[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
# ---- SFX
def pop():
    t = t_(0.12); f = 500 + 900 * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.8
def buzzer():
    t = t_(0.45); s = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5; return s * (1 - np.exp(-t * 200)) * np.exp(-t * 3) * 0.35
def whoosh(d=0.35):
    t = t_(d); n = rs.randn(len(t)); n = np.convolve(n, np.ones(8) / 8, "same"); return n * np.sin(np.pi * t / d) ** 2 * 0.5
def tick():
    t = t_(0.04); return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120) * 0.5
def beep(m=81, d=0.18):
    t = t_(d); return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, (d - t) * 40) * 0.45
def click():
    t = t_(0.03); return rs.randn(len(t)) * np.exp(-t * 200) * 0.5
def chime():
    x = np.zeros(int(SR * 1.2))
    for k, m in enumerate([84, 88, 91, 96]): add(x, bell(m, 0.9), k * 0.07, 0.35)
    return x
def poof():
    t = t_(0.3); n = rs.randn(len(t)); n = np.convolve(n, np.ones(20) / 20, "same"); return n * np.exp(-t * 12) * 1.2
def party_horn():
    t = t_(0.6); f = 520 + 60 * np.sin(2 * np.pi * 9 * t); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return s * np.minimum(1, t * 30) * np.exp(-t * 2) * 0.18
dates = CF["dates"]
elims = []
for d in dates:
    add(sfx, pop(), cue(d), 0.9); elims.append(cue(d) + 0.62)
three2 = cue("three", 2); elims += [three2 + 0.55, three2 + 0.75]
o3, o4 = cue("out", 3), cue("out", 4); elims += [o3 + 0.05, o3 + 0.25, o4 + 0.05, o4 + 0.25]
for e in elims: add(sfx, buzzer(), e - 0.05, 0.55); add(sfx, poof(), e + 0.05, 0.5)
# board shots: whoosh in
for w in [("out", 1), (dates[0], 1), ("three", 1), tuple(CF["count1"]), (dates[3], 1), tuple(CF["r2start"]), (dates[6], 1), ("tap", 1), ("now", 1), ("comment", 1)]:
    add(sfx, whoosh(0.3), cue(*w) - 0.3, 0.5)
# stopwatch ticks, countdown beeps, subscribe click
for k in range(8): add(sfx, tick(), cue("three", 1) + k * 0.25, 0.7)
for n, w in enumerate([tuple(CF["count1"]), ("two", 1), ("three", 2)]): add(sfx, beep(81 + n * 2), cue(*w), 0.8)
add(sfx, click(), three2 + 0.3, 1.0); add(sfx, chime(), cue("thank"), 0.9)
add(sfx, beep(88, 0.12), cc("r2hit"), 0.8)
add(sfx, click(), cue("share"), 1.0); add(sfx, whoosh(0.25), cue("button"), 0.5); add(sfx, beep(84, 0.12), cc("app"), 0.7)
add(sfx, party_horn(), cc("surv") + CF["survOff"] + 0.05, 1.0); add(sfx, chime(), cc("legend"), 0.8)
add(sfx, pop(), cc("treatWord") - 0.2, 0.9)
for k in range(17): add(sfx, click(), cue("comment") + 0.6 + k / 9, 0.35)
add(sfx, chime(), cc("ouch") - 0.1, 0.0)
# ---- mix
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, dtype="float32").astype(float)
vo = load("vo/vo.wav"); voice = np.zeros(N); add(voice, vo, OFF)
# duck music under voice
env = np.convolve((np.abs(voice) > 0.02).astype(float), np.ones(int(0.15 * SR)) / int(0.15 * SR), "same")
mus_d = mus / (np.abs(mus).max() + 1e-9) * (0.30 - 0.12 * np.clip(env * 2, 0, 1))
sfx_n = sfx / (np.abs(sfx).max() + 1e-9) * 0.55
voice_n = voice / (np.abs(voice).max() + 1e-9) * 0.95
mix = voice_n + mus_d + sfx_n
os.makedirs("assets/audio", exist_ok=True)
tmp = "/tmp/party_raw.f32"; open(tmp, "wb").write(mix.astype("float32").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100", "-ac", "2", "assets/audio/mix.wav"], check=True)
print("mix ok", DUR, "elims", len(elims))
