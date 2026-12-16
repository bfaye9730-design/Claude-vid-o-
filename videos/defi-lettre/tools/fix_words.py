# tools/fix_words.py — fixes whisper slips in vo/vo.words.json and re-joins split tokens (t 'es -> t'es, celui -là -> celui-là)
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vo/vo.words.json")
W = json.load(open(P, encoding="utf8"))
# raw whisper index: (heard, said); said=None drops the word (its time goes to the previous one)
FIX = {31: ("abonné,", "abonné ?"), 32: ("éliminé,", "éliminé !"), 36: ("gentil.", "gentil :"), 39: ("est", "et"), 64: ("à", "appuyé"), 65: ("appuyer", None),
       103: ("t", "ta"), 104: ("'as", None), 109: ("Note,", "Notes,"), 110: ("Éliminé.", "éliminé."), 114: ("jeu,", "jeu ?"), 118: ("gagné.", "gagné !"), 137: ("2.", "2 !")}
if len(W) > 139 and W[39]["w"] == "est":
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
