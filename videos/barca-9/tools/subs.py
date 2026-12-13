# subs.py — sous-titres style ClickFootball : UN mot à la fois, Poppins Bold 54 px, blanc,
# contour noir 1.6 + ombre dure 3.5 (bas-droite), centre x=540 / y=763 (53 % de 1440). Pas d'animation.
# usage : python tools/subs.py vo/words.json subs.ass
# episode.json "fix" corrige l'orthographe de whisper : {"Kisman,": "Kezman,", "-back,": null, ...}
#   valeur null = coller ce morceau au mot précédent (ex. "centre" + "-back" -> un seul mot "centre-back").
import json, sys

words = json.load(open(sys.argv[1], encoding="utf8"))
FIX = json.load(open("episode.json", encoding="utf8")).get("fix", {})
END = round(words[-1]["e"] + 0.45, 2)


def ts(t):
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


ws = []
for w in words:
    t = FIX.get(w["w"], w["w"])
    if t is None:                      # coller au mot précédent (élisions françaises : "qu" + "'un" -> "qu'un")
        if w["w"].startswith("'"):
            ws[-1]["w"] += w["w"].strip(",.?!;:\"“”")
        ws[-1]["e"] = w["e"]
        continue
    ws.append({"w": t.strip(",.?!;:\"“”"), "s": w["s"], "e": w["e"]})

head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1440
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: W,Poppins,54,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,1.6,3.5,5,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
for i, w in enumerate(ws):
    e = ws[i + 1]["s"] if i + 1 < len(ws) else END
    ev.append(f"Dialogue: 0,{ts(w['s'])},{ts(e)},W,,0,0,0,,{{\\pos(540,763)}}{w['w']}")
open(sys.argv[2], "w", encoding="utf8").write(head + "\n".join(ev) + "\n")
print(len(ws), "mots")
