# tools/fix_words.py — fixes whisper slips in vo/vo.words.json (raw index: (heard, said); said=None merges the word into the previous one)
# then re-joins split tokens (quelqu 'un -> quelqu'un). Safe to re-run: fixes only apply while the raw words are still there.
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vo/vo.words.json")
W = json.load(open(P, encoding="utf8"))
FIX = {13: ("Boom", "Boum"), 44: ("2", "deux"), 45: (",5", "euros"), 46: ("€.", "cinq—"), 68: ("1", "1 205."), 69: (",205", None), 70: ("€.", None),
       91: ("2", "2 000"), 92: (",000", None), 104: ("démet", "d'aimer"), 124: ("Sammy,", "Sami,"), 163: ("Boom", "Boum"), 170: ("Sammy", "Sami"),
       174: ("Vait", "…vais"), 177: ("Attchoum", "Atchoum"), 181: ("trempait.", "trempé :"), 183: ("il", "ils"), 184: ("revienne", "reviennent"),
       195: ("Il", "Ils"), 204: ("1", "1 240."), 205: ("240", None), 206: ("€.", None), 215: ("Fontaine.", "« Fontaine,"), 216: ("Huit", "8"), 217: ("heures.", "h. »")}
if len(W) > 217 and W[13]["w"] == "Boom":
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
for a, b in zip(out, out[1:]):
    if a["w"] == "Ils" and b["w"] == "s'abonne": b["w"] = "s'abonnent"
json.dump(out, open(P, "w", encoding="utf8"), ensure_ascii=False)
print(len(out), " ".join(x["w"] for x in out))
