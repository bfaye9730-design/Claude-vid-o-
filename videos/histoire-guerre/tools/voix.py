# tools/voix.py — assemble les 3 parties Fish avec les timings mot à mot renvoyés par Fish (pas besoin de Whisper).
# Raccourcit les pauses > 0,30 s, accélère, écrit vo/vo.wav + vo/vo.words.json. usage : python tools/voix.py 1.15
import json, re, subprocess, sys
import numpy as np, wave
SR, MAXGAP, T = 44100, 0.30, float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
CIBLE, PAUSE = 61.25, 0.0  # durée visée de la voix ; pause ajoutée à chaque fin de phrase
paras = [l for l in open("script.txt", encoding="utf8").read().split("\n")[1:] if l.strip()]
times = json.load(open("vo/timings.json"))
def passe():
  global out, words, pos
  out, words, pos = [], [], 0.0
  nf = 0
  for n, (text, ts) in enumerate(zip(paras, times), 1):
      raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"vo/p{n}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
      a = np.frombuffer(raw, dtype="float32")
      toks = []
      for t in text.split():
          if re.search(r"\w", t): toks.append(t)
          elif toks: toks[-1] += t
      k, seq = 0, []
      for t in toks:
          m = len(re.findall(r"[\w']+", t)); seq.append([t, ts[k][0], ts[k + m - 1][1]]); k += m
      assert k == len(ts), (n, k, len(ts))
      end = min(len(a) / SR, seq[-1][2] + 0.25); cuts, cur = [], max(0, seq[0][1] - 0.05)
      for p, q in zip(seq, seq[1:]):
          g = q[1] - p[2]
          if g > MAXGAP: cuts.append((cur, p[2] + MAXGAP * 0.6)); cur = q[1] - MAXGAP * 0.4
          elif p[0].rstrip(' »')[-1:] in '.?!…:': m_ = (p[2] + q[1]) / 2; cuts.append((cur, m_)); cur = m_
      cuts.append((cur, end))
      f = int(0.008 * SR)
      for c0, c1 in cuts:
          s = a[int(c0 * SR): int(c1 * SR)].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); out.append(s)
          for t, s0, s1 in seq:
              if c0 <= s0 < c1: words.append({"w": t, "s": round((pos + s0 - c0) / T, 3), "e": round((pos + s1 - c0) / T, 3)})
          pos += len(s) / SR
          fin = words[-1]['w'].rstrip(' »')[-1:] in '.?!…:'
          if fin: z = np.zeros(int(PAUSE * SR), 'float32'); out.append(z); pos += len(z) / SR; nf += 1
  return nf
n = passe(); PAUSE = max(0.0, (CIBLE * T - pos) / max(1, n)); passe(); print('pause ajoutée', round(PAUSE, 3), 'x', n)
x = np.concatenate(out)
with wave.open("vo/raw.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "vo/raw.wav", "-af", f"atempo={T}", "-ar", str(SR), "vo/vo.wav"], check=True)
json.dump(words, open("vo/vo.words.json", "w", encoding="utf8"), ensure_ascii=False)
print(len(words), "mots", round(pos / T, 2), "s", round(len(words) / (pos / T) * 60), "mots/min")
