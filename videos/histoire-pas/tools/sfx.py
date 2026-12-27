# tools/sfx.py — bruitages synthétisés, placés aux instants de tools/sons.json -> assets/audio/sfx.wav
import json, wave, numpy as np
SR = 44100; T = json.load(open("tools/timing.json")); L = T["DUR"] + 1; out = np.zeros(int(L * SR)); rg = np.random.default_rng(3)
def put(t, s, v): i = max(0, int(t * SR)); s = s[: len(out) - i]; out[i : i + len(s)] += v * s
t_ = lambda d: np.arange(int(d * SR)) / SR
def lp(x, k): return np.convolve(x, np.ones(k) / k, "same")
def thud(f=70, d=.5): t = t_(d); return np.sin(2 * np.pi * (f * t + 40 * (1 - np.exp(-t * 25)) / 25)) * np.exp(-t * 9) + .3 * lp(rg.normal(size=len(t)), 40) * np.exp(-t * 14)
def pop(f=500): t = t_(.09); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * t / .09)) / SR) * np.exp(-t * 38)
def whoosh(d=.4): t = t_(d); return lp(rg.normal(size=len(t)), 9) * np.sin(np.pi * t / d) ** 2 * 1.6
def bell(f, d=.9): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + 2 * k)) for k, a in [(1, 1), (2.01, .5), (2.76, .35), (5.4, .15)])
def buzz(d=.35): t = t_(d); return np.sign(np.sin(2 * np.pi * 95 * t)) * (rg.random(len(t)) > .35) * np.exp(-t * 5) * .6
def drop(): t = t_(.5); return np.sin(2 * np.pi * np.cumsum(1150 * np.exp(-t * 2.6)) / SR) * np.minimum(1, t * 40) * (1 - t / .5) * .7
def roar(d): t = t_(d); return lp(rg.normal(size=len(t)), 60) * np.minimum(1, t * 3) * np.minimum(1, (d - t) * 4) * 5
def pluie(d): t = t_(d); return lp(rg.normal(size=len(t)), 5) * np.minimum(1, t * 2) * np.minimum(1, (d - t) * 1.2)
def play(k, t):
    if k == "out": put(t, thud(85, .3), .5); put(t + .02, buzz(.18), .1); put(t + .1, drop(), .14); put(t + .42, whoosh(.3), .16)
    elif k == "pop": put(t, pop(520), .26)
    elif k == "key": put(t, pop(900), .08)
    elif k == "thud": put(t + .02, thud(85, .3), .5)
    elif k == "btn": put(t, thud(120, .25), .55); put(t + .02, bell(990, .6), .16)
    elif k == "life": put(t, bell(1046, .7), .15); put(t + .09, bell(1318, .8), .15)
    elif k == "beep": put(t - .03, bell(660, .3), .2)
    elif k == "beep2": put(t - .03, bell(990, .3), .2)
    elif k == "whoosh": put(t, whoosh(.8), .22)
    elif k == "win":
        for i, f in enumerate([523, 659, 784, 1046]): put(t + i * .09, bell(f, 1.1), .16)
        put(t + .3, whoosh(.7), .3)
    elif k == "drop": put(t, drop(), .16); put(t + .06, bell(1568, .5), .07)
    elif k == "alarm":
        for j in range(3): put(t + j * .42, bell(880 if j % 2 else 660, .4), .3)
    elif k == "roar": put(t, roar(1.2), .2)
    elif k == "rain": put(t, pluie(6.8), .1)
    else: raise SystemExit("son inconnu " + k)
for s in json.load(open("tools/sons.json")): play(s["k"], s["t"])
out = np.clip(out, -1, 1)
with wave.open("assets/audio/sfx.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
print("sfx ok")
