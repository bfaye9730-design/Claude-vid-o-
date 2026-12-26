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
put(c("poses") + .37, thud(60, .7), .5)
for i in range(16): put(c("demandes") + .45 + i * .085, thud(90 + 12 * (i % 5), .25), .13)
put(c("fermes") + .21, thud(130, .22), .4); put(c("remplis") - .1, whoosh(.9), .25)
put(c("eclatent") + .04, thud(55, .8), .6); put(c("eclatent") + .04, whoosh(.5), .5)
for i in range(26): put(c("popcorn") - .1 + i * .032 + rg.random() * .02, pop(380 + rg.random() * 500), .22)
for i in range(12): put(c("reconstruis") - .2 + i * .11, pop(300 + i * 45), .12)
for i in range(3): put(c("tres") + .02 + i * .17, thud(210, .12), .35)
put(c("cette") - .1, bell(660), .1); put(c("six"), bell(880), .12); put(c("sautes"), whoosh(.5), .22)
put(c("cognes") + .15, bell(210, 1.2), .4); put(c("cognes") + .15, thud(110, .3), .35)
for i in range(4): put(c("chaussures") - .1 + i * .22, thud(65, .25), .35)
put(c("moins", 2) - .1, bell(1500, .8), .1); put(c("enterres"), roar(1.2), .12)
put(c("lampadaire") - .02, pop(900), .3); put(c("lampadaire"), bell(780), .14); put(c("michel"), bell(980, .7), .1)
put(c("livraison") - .1, roar(1.3), .12); put(c("froide"), bell(1700, .9), .1)
put(c("construis") + .2, roar(1.3), .22)
for k in ["boulangerie", "ecole"]: put(c(k) - .15, pop(420), .3)
put(c("foot") - .02, thud(120, .2), .5); put(c("ballon") - .1, whoosh(.6), .2)
put(c("cacher") + .1, pop(260), .25); put(c("bienvenue"), bell(523, 1.6), .12); put(c("bienvenue") + .12, bell(784, 1.6), .1)
put(c("presque"), buzz(.25), .12); put(c("griller"), buzz(.45), .22); put(c("griller") + .1, pop(200), .3)
put(T["DUR"] - .33, bell(880, .5), .16)
out = np.clip(out, -1, 1)
with wave.open("assets/audio/sfx.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
print("sfx ok")
