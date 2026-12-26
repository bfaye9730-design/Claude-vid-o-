# tools/sfx.py — bruitages synthétisés, calés sur les mots -> assets/audio/sfx.wav
import json, re, unicodedata, wave, numpy as np
SR = 44100; T = json.load(open("tools/timing.json")); L = T["DUR"] + 1; out = np.zeros(int(L * SR)); rg = np.random.default_rng(3)
W = json.load(open("vo/vo.words.json")); K = [re.sub(r"[^a-z0-9']", "", unicodedata.normalize("NFD", w["w"].lower())) for w in W]
def c(k, n=1): return W[[i for i, x in enumerate(K) if x == k][n - 1]]["s"] + T["OFF"]
def put(t, s, v): i = max(0, int(t * SR)); s = s[: len(out) - i]; out[i : i + len(s)] += v * s
t_ = lambda d: np.arange(int(d * SR)) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
def thud(f=70, d=.5): t = t_(d); return np.sin(2 * np.pi * (f * t + 40 * (1 - np.exp(-t * 25)) / 25)) * np.exp(-t * 9) + .3 * lp(rg.normal(size=len(t)), 40) * np.exp(-t * 14)
def pop(f=500): t = t_(.09); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * t / .09)) / SR) * np.exp(-t * 38)
def whoosh(d=.4): t = t_(d); return lp(rg.normal(size=len(t)), 9) * np.sin(np.pi * t / d) ** 2 * 1.6
def bell(f, d=.9): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + 2 * k)) for k, a in [(1, 1), (2.01, .5), (2.76, .35), (5.4, .15)])
def buzz(d=.35): t = t_(d); return np.sign(np.sin(2 * np.pi * 95 * t)) * (rg.random(len(t)) > .35) * np.exp(-t * 5) * .6
def roar(d): t = t_(d); return lp(rg.normal(size=len(t)), 60) * np.minimum(1, t * 3) * np.minimum(1, (d - t) * 4) * 5
def e(k, n=1): return W[[i for i, x in enumerate(K) if x == k][n - 1]]["e"] + T["OFF"]
def drop(): t = t_(.5); return np.sin(2 * np.pi * np.cumsum(1150 * np.exp(-t * 2.6)) / SR) * np.minimum(1, t * 40) * (1 - t / .5) * .7
def out_(t): put(t, thud(85, .3), .5); put(t + .02, buzz(.18), .1); put(t + .1, drop(), .14); put(t + .42, whoosh(.3), .16)
for k, n in [("quatorze", 1), ("trois", 1), ("vingtdeux", 1), ("vingtcinq", 1), ("premier", 1), ("vingtneuf", 1), ("huit", 1), ("dixneuf", 1), ("trente", 1), ("sept", 1), ("dixsept", 1), ("vingtsept", 1), ("m", 1)]: put(c(k, n) - .16, pop(520), .26)
for k in ["juillet", "mars", "octobre", "decembre", "janvier", "mai", "novembre"]: out_(e(k) + .02)
out_(e("aout") - .05); out_(c("elimine", 2) + .12); out_(c("elimine", 3) + .12); out_(c("elimine", 4) + .12); out_(c("michel") + .14)
put(c("elimine") + .02, thud(85, .3), .5)
put(c("accelere") + .12, thud(120, .25), .55); put(c("accelere") + .14, bell(990, .6), .16)
put(c("gagnes"), bell(1046, .7), .15); put(c("gagnes") + .09, bell(1318, .8), .15)
for k, n, f in [("trois", 3, 660), ("deux", 1, 660), ("un", 4, 990)]: put(c(k, n) - .03, bell(f, .3), .2)
put(c("deux") + .3, pop(700), .4)
put(c("non") - .1, bell(784, .8), .13); put(c("non") + .02, bell(1175, .9), .12)
put(c("quatre") - .02, buzz(.3), .14); put(c("derniere") - .1, thud(48, .9), .55)
for i, f in enumerate([523, 659, 784, 1046]): put(c("legende") - .3 + i * .09, bell(f, 1.1), .16)
put(c("legende"), whoosh(.7), .3); put(c("envoie") + .25, whoosh(.9), .22); put(c("pizza") - .1, pop(420), .3)
for i in range(9): put(c("ecrisle") + i * .09, pop(900), .08)
put(c("la", 3) - .08, thud(60, .5), .4)
out = np.clip(out, -1, 1)
with wave.open("assets/audio/sfx.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
print("sfx ok")
