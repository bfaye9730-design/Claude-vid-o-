# Fish word timings + script -> vo/vo.wav (pauses shortened, tempo) + vo/vo.words.json
# usage: python3 tools/fish_vo.py 1.15   (replaces vo.sh + tx.py when no Whisper model is available)
import json, re, subprocess, sys, wave, numpy as np
T = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
SR, KEEP = 44100, 0.26
parts = open("script.txt", encoding="utf8").read().strip().split("\n")[1:]
ST = json.load(open("tools/fish_words.json"))
out, W, pos = [], [], 0.0
for n, (txt, st) in enumerate(zip(parts, ST), 1):
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"vo/p{n}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, "float32")
    toks = []
    for x in txt.replace("«", " ").replace("»", " ").split():
        if re.fullmatch(r"[?!:;.,]+", x): toks[-1] += x
        else: toks.append(x)
    need = sum(len(x.split("-")) for x in toks); assert need == len(st), (n, need, len(st))
    # silent runs from 10 ms RMS
    h = SR // 100; rms = np.sqrt(np.mean(a[: len(a) // h * h].reshape(-1, h) ** 2, 1))
    q = rms < 0.012; cuts = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            L = (j - i) / 100; k = KEEP if i and j < len(q) else (0.02 if not i else 0.2)
            if L > k: cuts.append((i / 100 + k / 2, j / 100 - k / 2))
            i = j
        else: i += 1
    def m(t): return t - sum(max(0, min(t, e) - s) for s, e in cuts)
    p = 0
    for s, e in cuts:
        seg = a[int(p * SR): int(s * SR)].copy(); f = min(200, len(seg) // 2)
        if f: seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        out.append(seg); p = e
    out.append(a[int(p * SR):])
    k = 0
    for x in toks:
        c = len(x.split("-")); W.append({"w": x, "s": round((pos + m(st[k])) / T, 2)}); k += c
    pos += len(a) / SR - sum(e - s for s, e in cuts)
y = np.concatenate(out)
for i, w in enumerate(W): w["e"] = W[i + 1]["s"] if i + 1 < len(W) else round(len(y) / SR / T, 2)
wv = wave.open("vo/raw.wav", "wb"); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
wv.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); wv.close()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "vo/raw.wav", "-af", f"atempo={T}", "-ar", str(SR), "vo/vo.wav"], check=True)
json.dump(W, open("vo/vo.words.json", "w", encoding="utf8"), ensure_ascii=False)
d = len(y) / SR / T; print(f"{len(W)} words, {d:.2f}s, {len(W) / d * 60:.0f} wpm")
