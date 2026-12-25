# motion.py — détecteur d'IMAGES FIXES : mesure le mouvement réel du segment source de chaque plan.
# Une photo (même avec un zoom Ken Burns) donne med < 2 et/ou frozen > 0.5 -> "STILL?" -> à remplacer
# (sauf vraie vidéo calme vérifiée à l'œil : interview, joueur immobile).
# usage : python tools/motion.py
import json, os, subprocess
import numpy as np
FF = os.environ.get("FFMPEG", "ffmpeg")
shots = json.load(open("shots.json", encoding="utf8"))
words = json.load(open("vo/words.json", encoding="utf8"))
END = round(words[-1]["e"] + 0.45, 2)



def score(src, ss, dur):
    raw = subprocess.run([FF, "-v", "error", "-ss", str(ss), "-t", str(max(dur, 0.5)), "-i", src,
                          "-vf", "fps=10,scale=96:54,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, 54, 96).astype(np.float32)
    if len(f) < 3:
        return 0.0, 1.0
    d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    return float(np.median(d)), float((d < 0.6).mean())



for i, s in enumerate(shots):
    dur = (shots[i + 1][0] if i + 1 < len(shots) else END) - s[0]
    m, fr = score(f"src/{s[1]}.mp4", s[2], dur * s[3])
    print(f"{i:02d} {s[1]:>6} {s[2]:>7} med={m:5.2f} frozen={fr:.2f} {'STILL?' if m < 2.0 or fr > 0.5 else ''}")
