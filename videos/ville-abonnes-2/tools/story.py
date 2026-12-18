# tools/story.py — gentle, whimsical storybook bed (pizzicato + music box + soft bass, synthesised, no copyright) -> assets/audio/piano.wav
# usage: python3 tools/story.py 62
import numpy as np, sys, wave
SR, L = 44100, float(sys.argv[1]) if len(sys.argv) > 1 else 60
N = int(SR * L); out = np.zeros(N)
def note(f, start, dur, vel, decay=6.0, harm=((1, 1.0), (2, 0.35), (3, 0.12))):
    i0 = int(start * SR)
    if i0 >= N: return
    n = int(SR * dur); t = np.arange(n) / SR
    env = np.exp(-t * decay) * (1 - np.exp(-t * 400))
    s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in harm)
    i1 = min(N, i0 + n); out[i0:i1] += vel * (s * env)[: i1 - i0]
def hz(m): return 440 * 2 ** ((m - 69) / 12)
BPM = 100; beat = 60 / BPM
chords = [[53, 57, 60], [58, 62, 65], [48, 52, 55], [53, 57, 60], [50, 53, 57], [58, 62, 65], [48, 52, 55], [48, 52, 55]]  # F Bb C F Dm Bb C C
mel = [72, None, 74, 76, 77, None, 76, 74, 72, None, 69, 72, 74, None, None, None, 69, None, 72, 74, 76, None, 74, 72, 67, None, 69, 70, 72, None, None, None]
t, bar = 0.0, 0
while t < L:
    ch = chords[bar % len(chords)]
    note(hz(ch[0] - 12), t, beat * 1.8, 0.22, decay=2.5, harm=((1, 1.0), (2, 0.5), (3, 0.2)))  # soft bass
    note(hz(ch[0] - 12), t + 2 * beat, beat * 1.8, 0.18, decay=2.5, harm=((1, 1.0), (2, 0.5), (3, 0.2)))
    for k in range(4):  # pizzicato chord pattern
        for j, m in enumerate(ch):
            if (k + j) % 2 == 0: note(hz(m), t + k * beat + (0.5 * beat if j == 2 else 0), 0.35, 0.07, decay=14, harm=((1, 1.0), (2, 0.25)))
    for k in range(8):  # music-box melody (8th notes)
        m = mel[(bar % 4) * 8 + k]
        if m: note(hz(m + 12), t + k * beat / 2, 1.2, 0.05, decay=4, harm=((1, 1.0), (3, 0.08), (5, 0.03)))
    t += 4 * beat; bar += 1
out = out / (np.max(np.abs(out)) + 1e-9) * 0.8
fade = int(SR * 1.5); out[-fade:] *= np.linspace(1, 0, fade)
w = wave.open(sys.argv[2] if len(sys.argv) > 2 else "assets/audio/piano.wav", "w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close(); print("story bed", L, "s")
