import json
W = json.load(open("words.json", encoding="utf-8"))
def word(txt, n=1):
    k = 0
    for w in W:
        if w["w"].strip(".,").lower() == txt.lower():
            k += 1
            if k == n: return w["s"]
    raise KeyError(txt)
# (label, from, to, speed) or ("freeze", dur)
SEG = [
 ("hook", 10.10, 11.30, 0.40), ("F", 1.0),
 ("kounde", 0.00, 1.40, 0.60), ("F", 1.0),
 ("pass1", 1.40, 2.60, 0.60),
 ("flank", 2.60, 4.20, 0.80),
 ("flank2", 4.20, 5.00, 0.60), ("F", 1.3),
 ("rodri", 5.00, 6.60, 0.60), ("F", 2.3),
 ("space", 6.60, 8.20, 0.50),
 ("run", 8.20, 9.30, 0.40), ("F", 1.3),
 ("run2", 9.30, 9.42, 0.25),
 ("zoom", 8.80, 9.30, 0.25), ("F", 1.6),
 ("zoom2", 9.30, 9.42, 0.20), ("F", 3.0),
 ("cross", 9.42, 10.10, 0.30),
 ("raph", 9.20, 10.10, 0.30),
 ("raph2", 10.10, 10.30, 0.25), ("F", 1.5),
 ("raph3", 10.30, 10.36, 0.20), ("F", 1.8),
 ("dive", 10.36, 10.46, 0.15), ("F", 2.2),
 ("wait", 10.46, 10.50, 0.15), ("F", 1.95),
 ("ctrl", 10.50, 10.66, 0.20), ("F", 1.2),
 ("keep", 10.66, 11.00, 0.20), ("F", 1.9),
 ("empty", 11.00, 11.10, 0.20), ("F", 1.2),
 ("shot", 11.10, 11.60, 0.25),
 ("net", 11.60, 12.20, 0.50),
 ("celeb", 14.40, 15.10, 0.50),
]
FPS = 60
edl = []; T = {}; t = 0.0
for s in SEG:
    if s[0] == "F":
        edl.append({"freeze": s[1]}); t += round(s[1] * FPS) / FPS
    else:
        _, a, b, sp = s
        T[s[0]] = round(t, 3)
        edl.append({"from": a, "to": b, "speed": sp}); t += int(round((b - a) / sp * FPS)) / FPS
total = t
voice_end = W[-1]["e"]
need = 59.7835 + 1.2
# stretch/shrink the last freeze so that video = voice + 1.2 s
edl[-1:] = edl[-1:]; extra = need - total
edl.append({"freeze": round(extra, 3)}); total += round(extra * FPS) / FPS
print("segments:", {k: v for k, v in T.items()}); print("total", round(total, 3))
def o(label, src_t):  # output time of a source time inside a labelled segment
    s = next(x for x in SEG if x[0] == label); return round(T[label] + (src_t - s[1]) / s[3], 3)
tg = lambda pid, name, pos, photo, club, color, a, b: {"type": "tag", "id": pid, "name": name, "pos": pos, "photo": photo, "club": club, "color": color, "from": a, "to": b}
mk = lambda pid, color, a, b: {"type": "marker", "id": pid, "color": color, "from": a, "to": b}
sp = lambda pid, a, b, **k: dict({"type": "spotlight", "id": pid, "from": a, "to": b}, **k)
R1 = word("Raphinha", 1)
fx = [
 sp("raphinha", 0.0, T["kounde"] - 0.05, rx=380, ry=480),
 tg("raphinha", "RAPHINHA", "LW", "raphinha", "barca", "red", R1 + 0.1, T["kounde"] - 0.1),
 mk("remiro", "blue", 0.3, T["kounde"] - 0.1),
 {"type": "flash", "at": o("hook", 11.0), "dur": 1.0},
 tg("kounde", "KOUNDÉ", "RB", "kounde", "barca", "red", word("Koundé") + 0.1, T["flank"] + 0.6),
 sp("kounde", word("Koundé"), T["flank"]),
 tg("fermin", "FERMÍN", "CAM", "fermin", "barca", "red", word("Fermín") + 0.1, word("Maintenant", 1) - 0.05),
 tg("rodri", "RODRI", "CDM", "rodri", "barca", "red", word("Rodri", 1) + 0.1, T["space"] + 0.2),
 sp("rodri", word("Rodri", 1), T["space"] + 0.2),
 mk("rodri", "red", T["space"] + 0.2, T["run"]),
 {"type": "chevrons", "id": "rodri", "angle": 160, "from": o("space", 7.3), "to": T["run"]},
 tg("rodri", "RODRI", "CDM", "rodri", "barca", "red", word("Rodri", 2) + 0.1, word("Rodri", 2) + 1.6),
 mk("def", "blue", word("défenseur"), T["zoom"] - 0.05),
 sp("rodri", word("Rodri", 3), T["zoom"] - 0.05, rx=420, ry=520),
 mk("rodri", "red", T["zoom"], word("Rodri", 4)),
 mk("def", "blue", T["zoom"], T["raph"] - 0.05),
 tg("rodri", "RODRI", "CDM", "rodri", "barca", "red", word("Rodri", 4) + 0.1, T["cross"] + 0.6),
 sp("rodri", word("Rodri", 4), T["cross"] + 0.6, rx=420, ry=520),
 {"type": "flash", "at": o("cross", 9.5) - 0.3, "dur": 1.0},
 tg("raphinha", "RAPHINHA", "LW", "raphinha", "barca", "red", word("Raphinha", 2) + 0.1, word("Gordon") - 0.1),
 sp("raphinha", word("Raphinha", 2), word("Gordon") - 0.1, rx=400, ry=500),
 {"type": "chevrons", "id": "raphinha", "angle": 330, "from": word("Raphinha", 2) + 1.2, "to": T["raph2"]},
 mk("raphinha", "red", word("Gordon") - 0.1, word("Remiro")),
 tg("gordon", "GORDON", "ST", "gordon", "barca", "red", word("Gordon") + 0.1, word("Remiro") - 0.1),
 tg("remiro", "REMIRO", "GK", "remiro", "rso", "pink", word("Remiro") + 0.1, word("Raphinha", 3) - 0.1),
 mk("raphinha", "red", word("Remiro"), word("Raphinha", 3)),
 tg("raphinha", "RAPHINHA", "LW", "raphinha", "barca", "red", word("Raphinha", 3) + 0.1, word("contrôle") + 0.6),
 sp("raphinha", word("Raphinha", 3), T["empty"], rx=420, ry=520),
 {"type": "flash", "at": word("contrôle") - 0.2, "dur": 1.0},
 mk("remiro", "blue", word("contrôle") + 0.6, T["empty"]),
 mk("raphinha", "red", word("contrôle") + 0.6, T["shot"] + 1.0),
 {"type": "flash", "at": o("shot", 11.2), "dur": 1.3},
 {"type": "subscribe", "at": round(total - 2.6, 3), "dur": 2.6},
]
F = lambda t, pid, w, **k: dict({"t": round(t, 3), "follow": pid, "w": w, "band": k.pop("band", 1300)}, **k)
X = lambda t, x, y, w, **k: dict({"t": round(t, 3), "x": x, "y": y, "w": w, "band": k.pop("band", 1300)}, **k)
cam = [
 F(0.0, "raphinha", 640, dx=-70, body=0.6),
 F(T["kounde"] - 0.02, "raphinha", 640, dx=-70, body=0.6),
 F(T["kounde"], "kounde", 540, body=0.6, cut=True),
 F(T["pass1"] + 0.6, "kounde", 620, body=0.6),
 X(T["flank"] + 0.4, 1150, 320, 720),
 F(T["flank2"], "fermin", 640, dy=-40, body=0.6),
 X(T["rodri"] + 0.5, 1150, 330, 720),
 X(T["space"], 1090, 340, 700),
 F(T["space"] + 0.8, "rodri", 640, dx=120, dy=-30, body=0.6),
 F(T["run"], "rodri", 560, body=0.6),
 F(T["run2"] + 0.46, "rodri", 560, body=0.6),
 F(T["zoom"], "rodri", 430, body=0.7, dx=-50, cut=True),
 F(T["cross"], "rodri", 460, body=0.7, dx=-70),
 X(T["cross"] + 1.4, 975, 400, 600),
 X(T["raph"] - 0.02, 975, 400, 600),
 F(T["raph"], "raphinha", 580, body=0.6, cut=True),
 F(T["raph2"], "raphinha", 540, body=0.6, dx=-40),
 F(T["dive"], "raphinha", 540, body=0.6, dx=-70),
 F(T["shot"], "raphinha", 600, body=0.6, dx=-90),
 F(T["net"], "raphinha", 700, body=0.6, dx=-130),
 X(T["celeb"], 560, 620, 780, band=1500, cut=True),
 X(round(total, 3), 500, 620, 780, band=1500),
]
E = {
 "source": "src/source.mp4",
 "interp": [{"file": f"i_A{k}.mkv", "start": float(2 * k)} for k in range(6)] + [{"file": "i_C0.mkv", "start": 14.3}],
 "tracks": "tracks.json", "handle": "@PLANETFOOTBALL", "voice": "voice.wav", "words_file": "words.json",
 "final_name": "PLANETFOOTBALL_ep01_raphinha_real_sociedad.mp4",
 "mask_rects": [[90, 45, 305, 170], [1610, 50, 1830, 118], [1570, 993, 1860, 1042]],
 "mask_moving": [{"x0": 221, "vx": 78.6, "y": 882, "w": 252, "h": 36}],
 "tag_max": 1.3, "edl": edl, "camera": cam, "fx": fx,
}
json.dump(E, open("episode.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(T, open("seg_times.json", "w"), indent=1)
