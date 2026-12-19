# tools/fix_words.py — whisper slips in vo/vo.words.json (index: (heard, said)); re-joins split tokens. Safe to re-run.
import json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vo/vo.words.json")
W = json.load(open(P, encoding="utf8"))
FIX = {16: ("est", "et"), 18: ("dessus.", "dessus :"), 26: ("Caliphon", "Kaliphone"), 32: ("Malahou", "Malaw"), 33: ("Kikin", "Pikine"), 39: ("10", "Dix"), 40: ("000", "Mille"),
       41: ("problèmes", "Problèmes"), 42: ("à", "a"), 43: ("regarder", "regardé"), 46: ("rentré", "rentrer…"), 52: ("Mamy", "Mami"), 53: ("Cobra", "Kobra"), 57: ("type", "thiéb"),
       64: ("à", "Abba"), 65: ("Bano", "No"), 139: ("'Ajimas", "'Adji Mass"), 142: ("père.", "père,"), 143: ("Diomifi.", "Diomaye Faye."), 179: ("Diomifi", "Diomaye Faye"),
       209: ("100.", "Cent."), 262: ("tièb.", "thiéb."), 264: ("Diomai", "Diomaye"), 265: ("Faillet", "Faye"), 285: ("Usman", "Ousmane"), 311: ("sénégalais", "Sénégalais"),
       329: ("Ties,", "Thiès,"), 332: ("Zigginshore.", "Ziguinchor…")}
if len(W) > 332 and W[26]["w"] == "Caliphon":
    for i, w in enumerate(W):
        if i in FIX and w["w"] == FIX[i][0]: w["w"] = FIX[i][1]
out = []
for w in W:
    if out and (w["w"][:1] in "'-" or not any(ch.isalnum() for ch in w["w"])): out[-1]["w"] += w["w"]; out[-1]["e"] = w["e"]
    else: out.append(dict(w))
json.dump(out, open(P, "w", encoding="utf8"), ensure_ascii=False)
print(len(out), " ".join(x["w"] for x in out))
