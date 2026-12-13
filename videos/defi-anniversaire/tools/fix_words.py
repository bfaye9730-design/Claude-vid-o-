# tools/fix_words.py — fixes whisper slips in vo/vo.words.json and re-joins split tokens (t 'abonner -> t'abonner, celui -là -> celui-là)
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vo/vo.words.json")
W = json.load(open(P, encoding="utf8"))
FIX = {38: ("3", "trois"), 67: ("choisie", "choisis"), 94: ("partagez.", "partager."), 104: ("appuie", "appli"), 119: ("écrit", "écris")}  # raw whisper index: (heard, said)
for i, (a, b) in FIX.items():
    if i < len(W) and W[i]["w"] == a: W[i]["w"] = b
out = []
for w in W:
    if out and (w["w"][:1] in "'-" or not any(ch.isalnum() for ch in w["w"])): out[-1]["w"] += w["w"]; out[-1]["e"] = w["e"]
    else: out.append(dict(w))
json.dump(out, open(P, "w", encoding="utf8"), ensure_ascii=False)
print(len(out), " ".join(x["w"] for x in out))
