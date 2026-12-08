# prints the start / mid time of every shot (reads ep.js + vo.words.json + timing)
import json, re, unicodedata
W = json.load(open("vo/vo.words.json", encoding="utf8")); T = json.load(open("tools/timing.json"))
def norm(s):
    s = unicodedata.normalize("NFD", s); s = re.sub(r"[̀-ͯ]", "", s).replace("’", "'")
    return re.sub(r"[^a-z0-9']", "", s.lower())
def cue(w, n=1):
    k = 0
    for x in W:
        if norm(x["w"]) == w:
            k += 1
            if k == n: return x["s"] + T["OFF"]
    raise SystemExit("cue " + w)
src = open("assets/ep.js", encoding="utf8").read()
st = []
for m in re.finditer(r'^S\((0|c\("([^"]+)"(?:, (\d+))?\) - ([\d.]+)), "(\w+)"', src, re.M):
    t = 0 if m.group(1) == "0" else cue(m.group(2), int(m.group(3) or 1)) - float(m.group(4))
    st.append((round(t, 2), m.group(2) or "start", m.group(5)))
st.sort(); ends = [s[0] for s in st[1:]] + [T["DUR"]]
for i, (s, e) in enumerate(zip(st, ends)): print(i, s[1], s[2], s[0], round(e - s[0], 2), "mid", round((s[0] + e) / 2, 2))
