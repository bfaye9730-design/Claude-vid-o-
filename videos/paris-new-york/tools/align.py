"""Align whisper words to script tokens -> assets/audio/vo.words.json [[start,end],...] (one per script token)."""
import json, re, difflib, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = json.load(open(os.path.join(R, "assets/audio/vo.raw.json"), encoding="utf-8"))
toks = open(os.path.join(R, "script.txt"), encoding="utf-8").read().split()
import unicodedata
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
# expand whisper numbers into script-like words for matching
MAP = {"70": ["soixantedix"], "100": ["cent"], "km": ["kilometres"], "20": ["vingt"], "000": ["mille"], "25": ["vingtcinq"], "8": ["huit"]}
rw = []
for s, e, w in raw:
    n = norm(w)
    parts = MAP.get(n, MAP.get(w.strip().lower().replace(",", ""), [n]))
    if w.strip().startswith(",") and n == "000": parts = ["thousand"]
    if w.strip() in ("-and", "-and-"): parts = []
    for p in parts: rw.append((s, e, p))
a = [norm(t) for t in toks]; b = [x[2] for x in rw]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
out = [None] * len(a)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag in ("equal", "replace"):
        for k in range(i2 - i1):
            j = j1 + min(k * max(1, (j2 - j1)) // max(1, (i2 - i1)), j2 - j1 - 1) if j2 > j1 else None
            if j is not None: out[i1 + k] = [rw[j][0], rw[j][1]]
miss = [toks[i] for i, v in enumerate(out) if v is None]
# interpolate missing
for i in range(len(out)):
    if out[i] is None:
        p = next((out[k] for k in range(i - 1, -1, -1) if out[k]), [0, 0]); out[i] = [p[1], p[1] + .15]
json.dump(out, open(os.path.join(R, "assets/audio/vo.words.json"), "w"))
print(len(toks), "tokens, missing:", miss)
for i in range(0, len(toks), 12): print(i, " ".join(f"{toks[j]}@{out[j][0]:.2f}" for j in range(i, min(i + 12, len(toks)))))
