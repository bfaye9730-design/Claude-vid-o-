# tools/fix_words.py — fixes whisper slips in vo/vo.words.json (raw index: (heard, said); said=None merges into previous word)
# then re-joins split tokens (n 'a -> n'a). Safe to re-run.
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vo/vo.words.json")
W = json.load(open(P, encoding="utf8"))
FIX = {30: ("Boom", "Boum"), 34: ("Boom", "Boum"), 38: ("Boom", "Boum"), 40: ("Boom", "Boum"), 42: ("Boom", "Boum"),
       48: ("Arya", "Aria"), 139: ("Arya", "Aria"), 83: ("2", "deux"), 84: (",5€.", "euros cinq. »"), 81: ("ça", "« Ça"),
       90: ("Ha,", "Haha,"), 91: ("ha,", None), 122: ("pompier.", "pompiers."), 123: ("8h", "8 h"), 125: ("Le", "« Le"),
       131: ("fontaine.", "fontaine ! »"), 166: ("écrit", "écris")}
if len(W) > 166 and W[30]["w"] == "Boom":
    keep = []
    for i, w in enumerate(W):
        if i in FIX and w["w"] == FIX[i][0]:
            if FIX[i][1] is None: keep[-1]["e"] = w["e"]; continue
            w["w"] = FIX[i][1]
        keep.append(w)
    W = keep
out = []
for w in W:
    if out and (w["w"][:1] in "'-" or not any(ch.isalnum() for ch in w["w"])): out[-1]["w"] += w["w"]; out[-1]["e"] = w["e"]
    else: out.append(dict(w))
json.dump(out, open(P, "w", encoding="utf8"), ensure_ascii=False)
print(len(out), " ".join(x["w"] for x in out))
