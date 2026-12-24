# tools/party.py — upbeat game-show bed + sound effects synced to the words (all synthesised, no copyright) -> assets/audio/bed.wav
import json, wave, numpy as np
SR = 44100
T = json.load(open("tools/timing.json")); DUR, OFF = T["DUR"], T["OFF"]
W = json.load(open("vo/vo.words.json"))
N = int(SR * (DUR + 0.5)); mus = np.zeros(N); fx = np.zeros(N)
def add(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i >= 0: buf[i:j] += g * x[: j - i]
def tt(d): return np.arange(int(SR * d)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(3)
# --- instruments
def kick():
    t = tt(0.35); f = 50 + 120 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    t = tt(0.2); return rng.standard_normal(len(t)) * np.exp(-t * 25) * 0.5
def hat():
    t = tt(0.06); n = rng.standard_normal(len(t)); n = np.diff(n, prepend=0); return n * np.exp(-t * 70) * 0.25
def pluck(m, d=0.25, v=1.0):
    t = tt(d); f = hz(m); s = np.sign(np.sin(2 * np.pi * f * t)) * 0.3 + np.sin(2 * np.pi * f * t) * 0.7 + 0.3 * np.sin(4 * np.pi * f * t)
    return v * s * np.exp(-t * 9) * (1 - np.exp(-t * 300))
def bass(m, d=0.22):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 6) * (1 - np.exp(-t * 300))
BPM = 124; b = 60 / BPM
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
mel = [72, 76, 79, 76, 74, 71, 74, 79, 76, 72, 69, 72, 77, 76, 74, 72]
k = 0; t = 0.0
while t < DUR:
    bar = int(t / (4 * b)); ch = prog[bar % 4]; beat = k % 4
    add(mus, kick(), t, 0.9)
    if beat in (1, 3): add(mus, clap(), t, 0.7)
    add(mus, hat(), t + b / 2, 1.0)
    add(mus, bass(ch[0] - 24), t, 0.55); add(mus, bass(ch[0] - 12), t + b / 2, 0.35)
    for n in ch: add(mus, pluck(n, 0.2, 0.18), t + b / 2)
    add(mus, pluck(mel[k % 16], 0.22, 0.22), t + (b / 2 if k % 2 else 0))
    k += 1; t += b
# --- sfx
def cue(word, n=1):
    norm = lambda s: "".join(c for c in __import__("unicodedata").normalize("NFD", s) if c.isalnum() or c == "'").lower()
    c = 0
    for w in W:
        if norm(w["w"]) == word:
            c += 1
            if c == n: return w["s"] + OFF, w["e"] + OFF
    raise SystemExit("cue " + word)
def buzzer():
    t = tt(0.55); s = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5; return s * 0.35 * np.minimum(1, (0.55 - t) * 20)
def ding(m=88):
    t = tt(0.9); return (np.sin(2 * np.pi * hz(m) * t) + 0.5 * np.sin(2 * np.pi * hz(m + 7) * t)) * np.exp(-t * 4) * 0.5
def tick():
    t = tt(0.08); return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 60) * 0.6
def whoosh():
    t = tt(0.35); n = rng.standard_normal(len(t)); env = np.sin(np.pi * t / 0.35) ** 2; return np.convolve(n, np.ones(30) / 30, "same") * env * 1.2
def pop():
    t = tt(0.12); return np.sin(2 * np.pi * (600 + 900 * t / 0.12) * t) * np.exp(-t * 30) * 0.5
def fanfare(t0):
    for i, (m, d) in enumerate([(72, 0.14), (76, 0.14), (79, 0.14), (84, 0.6)]):
        add(fx, pluck(m, d + 0.3, 0.6) + pluck(m - 12, d + 0.3, 0.3), t0 + i * 0.14)
    for i in range(40): add(fx, pop() * 0.4, t0 + 0.3 + rng.random() * 1.2)
for n in (1, 2, 3, 4):
    s, e = cue("elimine", n); add(fx, buzzer(), e - 0.05, 0.9 if n != 2 else 0.0)
for w in ("mars", "octobre", "juillet", "avril", "decembre", "aout", "janvier", "mai", "novembre"):
    s, e = cue(w); add(fx, whoosh(), s - 0.25, 0.5); add(fx, pop(), s, 0.6)
for w, n in (("un", 2), ("deux", 1), ("trois", 3)):
    s, e = cue(w, n); add(fx, tick(), s); add(fx, tick(), s + 0.03, 0.5)
s, e = cue("merci"); add(fx, ding(), s - 0.05)
s, e = cue("aie"); add(fx, buzzer() * 0.6, s)
s, e = cue("legende"); fanfare(s - 0.1)
s, e = cue("partager"); add(fx, pop(), s + 0.1)
s, e = cue("commentaire"); add(fx, ding(84) * 0.6, s)
mus *= 0.11 / (np.max(np.abs(mus)) + 1e-9) * 4
fade = np.ones(N); i0 = int((DUR - 1.2) * SR); fade[i0:] = np.linspace(1, 0, N - i0); mus *= fade
y = mus * 0.25 + fx * 0.55
y = y / max(1.0, np.max(np.abs(y)) / 0.9)
ww = wave.open("assets/audio/bed.wav", "wb"); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes((y * 32767).astype(np.int16).tobytes())
print("bed ok", N / SR)
