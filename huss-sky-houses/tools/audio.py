# Bouncy hip-hop beat + bounce on every "Huss!" + boom/rumble + subscribe click/ding, ducked under the VO.
import json, re, wave, numpy as np
SR = 44100
TM = json.load(open("tools/timing.json")); OFF, DUR = TM["OFF"], TM["DUR"]
W = json.load(open("vo/vo.words.json"))
N = int(SR * (DUR + 0.5)); rng = np.random.default_rng(7)
def read_wav(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        ch = w.getnchannels(); sr = w.getframerate()
    a = a.reshape(-1, ch).mean(1)
    if sr != SR: a = np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
    return a
def env(n, a=0.002, d=0.2): t = np.arange(n) / SR; return (1 - np.exp(-t / a)) * np.exp(-t / d)
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.16) * 0.9
def clap():
    n = int(0.3 * SR); x = rng.normal(0, 1, n); x = np.convolve(x, np.ones(6) / 6, "same"); return x * env(n, 0.001, 0.07) * 0.35
def hat(o=False):
    n = int((0.18 if o else 0.05) * SR); x = rng.normal(0, 1, n); x = x - np.convolve(x, np.ones(3) / 3, "same"); return x * env(n, 0.0005, 0.06 if o else 0.015) * 0.16
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.005, dur * 0.6) * 0.35
def pluck(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1), (2, 0.5), (3, 0.25), (4, 0.12)]) * env(n, 0.003, 0.25) * 0.11
def bounce():
    n = int(0.35 * SR); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 18) + 70) / SR) * env(n, 0.0008, 0.06)
    ring = np.sin(2 * np.pi * 410 * t) * env(n, 0.001, 0.035) * 0.35; click = rng.normal(0, 1, n) * env(n, 0.0002, 0.004) * 0.4
    return (thump + ring + click) * 0.9
def boom():
    n = int(2.2 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t * 6)) / SR) * env(n, 0.002, 0.9)
    nz = np.convolve(rng.normal(0, 1, n), np.ones(60) / 60, "same") * env(n, 0.001, 0.5) * 3
    return (low + nz) * 0.9
def rumble(dur):
    n = int(dur * SR); x = np.convolve(rng.normal(0, 1, n), np.ones(300) / 300, "same") * 18
    return x * np.sin(np.linspace(0, np.pi, n)) ** 0.5 * 0.6
def ding():
    n = int(1.2 * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1318, 1), (1976, 0.5), (2637, 0.25)]) * env(n, 0.002, 0.35) * 0.25
def place(buf, s, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(s))
    if 0 <= i < len(buf): buf[i:j] += s[: j - i] * g
music = np.zeros(N); bpm = 96; beat = 60 / bpm
chords = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
K, Cl, H, HO = kick(), clap(), hat(), hat(True)
t, bar = 0.0, 0
while t < DUR + 0.5:
    root, ch = chords[bar % 4]
    for b in range(4):
        tb = t + b * beat
        if b in (0, 2): place(music, K, tb)
        if b == 2 and bar % 2 == 1: place(music, K, tb + beat * 0.5, 0.7)
        if b in (1, 3): place(music, Cl, tb)
        for h in range(2): place(music, HO if (h == 1 and b == 3) else H, tb + h * beat / 2)
        place(music, bass(hz(root - 12), beat * 0.9), tb, 1.0 if b != 3 else 0.7)
        for k, m in enumerate(ch): place(music, pluck(hz(m + 12), beat), tb + k * 0.06 + (beat / 2 if b % 2 else 0), 0.9)
    t += 4 * beat; bar += 1
fade = int(1.2 * SR); music[-fade:] *= np.linspace(1, 0, fade)
def wt(word, n=1):
    k = 0
    for w in W:
        if re.sub(r"[^a-z0-9]", "", w["w"].lower()) == word:
            k += 1
            if k == n: return w["s"] + OFF
# quake: music drops out from "boom" for a beat
b0 = wt("boom"); i0, i1 = int((b0 - 0.05) * SR), int((b0 + 1.4) * SR); music[i0:i1] *= np.linspace(0.0, 1, i1 - i0) ** 2
vo = read_wav("vo/vo.wav"); voice = np.zeros(N); j = int(OFF * SR); voice[j:j + len(vo)] = vo[: N - j]
envv = np.convolve(np.abs(voice), np.ones(2205) / 2205, "same"); duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.25), 0, 1)
mix = voice * 1.0 + music * 0.2 * duck
B = bounce()
for w in W:
    if re.match(r"^huss[.!,?]*$", w["w"].strip().lower()): place(mix, B, w["s"] + OFF + 0.02, 0.55)
place(mix, rumble(wt("boom") - wt("whole") + 0.3), wt("whole") - 0.2, 0.35)
place(mix, boom(), b0 - 0.02, 0.8)
place(mix, boom(), wt("giant", 2) + 2.4 + OFF * 0, 0.35)  # landing thud at end of the fall shot
sub = wt("subscribe"); place(mix, bounce() * 0.6, sub + 1.35, 0.5); place(mix, ding(), sub + 1.45, 0.7)
mix = mix / (np.abs(mix).max() + 1e-9) * 0.89
with wave.open("assets/audio/mix_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix_raw.wav", round(len(mix) / SR, 2), "s")
