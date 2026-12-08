# prints the start time / middle of every shot (mirrors cue() in the template)
import json, re, unicodedata
W = json.load(open("vo/vo.words.json")); OFF = 0.15; DUR = json.load(open("tools/timing.json"))["DUR"]
def norm(s): s = unicodedata.normalize("NFD", s); s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn"); s = s.replace("’", "'"); return re.sub(r"[^a-z0-9']", "", s.lower())
def cue(w, n=1):
    k = 0
    for x in W:
        if norm(x["w"]) == w:
            k += 1
            if k == n: return x["s"] + OFF
    raise SystemExit("cue " + w)
src = open("assets/ep.js").read()
T = [0.0]
for m in re.finditer(r'c\("([^"]+)"(?:, (\d+))?\) - ([\d.]+)', src): T.append(round(cue(m.group(1), int(m.group(2) or 1)) - float(m.group(3)), 3))
T.sort(); mids = [round((a + b) / 2, 2) for a, b in zip(T, T[1:] + [DUR])]
print(len(T), "shots"); print("starts", T); print("mids", ",".join(map(str, mids)))
print("min len", min(b - a for a, b in zip(T, T[1:] + [DUR])))
