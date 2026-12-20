import json
W = json.load(open("words.json", encoding="utf-8"))
def word(txt, n=1):
    k = 0
    for w in W:
        if w["w"].strip(".,?") == txt:
            k += 1
            if k == n: return w["s"]
    raise KeyError(txt)
FPS = 60; TOTAL = 62.0
# (label, from, to, until_output_time) | ("F", until_output_time): speed/freeze derived from the voice
SEG = [
 ("hook", 9.55, 10.55, word("Regardez") - 0.05),
 ("keeper", 0.00, 1.00, word("Maintenant") - 0.10),
 ("face", 1.04, 7.38, word("Puis") - 0.05),
 ("runup", 7.42, 9.40, word("Román", 2) - 0.05),
 ("early", 9.40, 9.80, word("Mais", 1) - 0.05),
 ("early2", 9.80, 9.96, word("Et", 1) - 0.10), ("F", word("L'option") - 0.05),
 ("zoomM", 9.40, 9.96, word("Mais", 2) - 0.10), ("F", word("Une") - 0.05),
 ("shot", 9.96, 10.22, word("Le", 3) - 0.10),
 ("goalz", 10.00, 10.20, word("Sa") + 0.05), ("F", word("Le", 4) - 0.10),
 ("net", 10.20, 10.70, word("filets") + 0.25),
 ("net2", 10.70, 11.30, word("Même") - 0.05),
 ("replay", 8.90, 12.54, word("Et", 2) - 0.10),
 ("celeb", 12.58, 15.96, word("Alors") - 0.08),
 ("cta", 1.04, 7.38, TOTAL),
]
edl = []; T = {}; SP = {}; t = 0.0
for s in SEG:
    if s[0] == "F":
        n = int(round((s[1] - t) * FPS)); edl.append({"freeze": n / FPS}); t += n / FPS; continue
    lab, a, b, until = s
    n = int(round((until - t) * FPS)); sp = (b - a) / (n / FPS)
    T[lab] = round(t, 3); SP[lab] = sp
    edl.append({"from": a, "to": b, "speed": round(sp, 6)}); t += int(round((b - a) / round(sp, 6) * FPS)) / FPS
total = t
print({k: (T[k], round(SP[k], 3)) for k in T}); print("total", round(total, 3))
def o(label, src_t):
    s = next(x for x in SEG if x[0] == label); return round(T[label] + (src_t - s[1]) / SP[label], 3)
tg = lambda pid, name, pos, photo, club, a, b, **k: dict({"type": "tag", "id": pid, "name": name, "pos": pos, "photo": photo, "club": club, "color": "red" if club == "rma" else "blue", "from": round(a, 3), "to": round(b, 3)}, **k)
mk = lambda pid, color, a, b: {"type": "marker", "id": pid, "color": color, "from": round(a, 3), "to": round(b, 3)}
sp = lambda pid, a, b, **k: dict({"type": "spotlight", "id": pid, "from": round(a, 3), "to": round(b, 3)}, **k)
MB = lambda a, b, **k: tg("mbappe", "MBAPPÉ", "ST", "mbappe", "rma", a, b, **k)
RO = lambda a, b, **k: tg("roman", "LEO ROMÁN", "GK", "roman", "depor", a, b, **k)
fx = [
 MB(word("Mbappé", 1) + 0.1, T["keeper"] - 0.15, scale=1.5),
 sp("mbappe", 0.0, T["keeper"] - 0.1, rx=420, ry=520),
 {"type": "flash", "at": o("hook", 9.96) - 0.2, "dur": 1.0},
 {"type": "flash", "at": o("hook", 10.30) - 0.1, "dur": 1.2},
 RO(word("Román", 1) + 0.05, T["face"] - 0.15),
 MB(word("Mbappé", 2) + 0.05, T["runup"] - 0.15, scale=0.3),
 MB(word("Il", 4) + 0.05, word("Pas") + 0.3, scale=1.5),
 sp("mbappe", word("Il", 4), T["early"], rx=420, ry=520),
 {"type": "chevrons", "id": "mbappe", "angle": 15, "from": word("loin") , "to": T["early"] - 0.1},
 RO(word("Román", 2) + 0.05, word("Mais", 1) - 0.1, scale=1.6),
 sp("roman", word("Román", 2), word("Et", 1), rx=520, ry=620),
 mk("mbappe", "red", word("Mais", 1), T["zoomM"] - 0.05),
 {"type": "flash", "at": word("part", 2) - 0.25, "dur": 1.0},
 mk("roman", "blue", word("Et", 1), T["zoomM"] - 0.05),
 {"type": "chevrons", "id": "roman", "angle": 180, "at": 0.6, "off": 70, "from": word("Et", 1), "to": T["zoomM"] - 0.05},
 {"type": "zone", "x": 1062, "y": 440, "rx": 70, "ry": 30, "from": word("choisit"), "to": T["zoomM"] - 0.05},
 MB(T["zoomM"] + 0.2, word("Mais", 2) - 0.1),
 sp("mbappe", T["zoomM"], T["shot"], rx=420, ry=520),
 {"type": "flash", "at": word("Mais", 2) - 0.2, "dur": 1.1},
 {"type": "flash", "at": o("shot", 9.97) - 0.1, "dur": 1.0},
 RO(T["goalz"] + 0.15, word("Sa") - 0.1, scale=1.3),
 {"type": "zone", "x": 1041, "y": 419, "rx": 30, "ry": 22, "from": word("main"), "to": T["net"] + 0.3},
 {"type": "flash", "at": word("filets") - 0.2, "dur": 1.3},
 MB(T["replay"] + 0.3, word("faire") + 0.2, scale=1.5),
 RO(word("gardien", 3) + 0.05, word("faire") + 0.2, scale=1.5),
 {"type": "flash", "at": o("replay", 9.96) - 0.2, "dur": 1.0},
 MB(T["cta"] + 0.3, round(total - 2.7, 3), scale=0.3),
 {"type": "subscribe", "at": round(total - 2.6, 3), "dur": 2.6},
]
F = lambda t, pid, w, **k: dict({"t": round(t, 3), "follow": pid, "w": w, "band": k.pop("band", 1300)}, **k)
X = lambda t, x, y, w, **k: dict({"t": round(t, 3), "x": x, "y": y, "w": w, "band": k.pop("band", 1300)}, **k)
cam = [
 X(0.0, 800, 470, 640), X(T["keeper"] - 0.02, 900, 450, 820),
 X(T["keeper"], 960, 560, 897, cut=True), X(T["face"] - 0.02, 960, 520, 760),
 X(T["face"], 1180, 540, 897, cut=True), X(T["runup"] - 0.02, 1180, 540, 897),
 X(T["runup"], 860, 470, 880, cut=True), X(T["early"] - 0.3, 860, 470, 860),
 X(T["early"] + 0.4, 1120, 440, 560), X(word("Mais", 1) - 0.3, 1120, 440, 560),
 X(word("Mais", 1) + 0.2, 900, 460, 820), X(T["zoomM"] - 0.02, 980, 455, 760),
 F(T["zoomM"], "mbappe", 440, body=0.6, dx=60, cut=True), F(T["shot"], "mbappe", 440, body=0.6, dx=60),
 X(T["shot"] + 1.4, 1000, 470, 620), X(T["goalz"] - 0.02, 1040, 455, 600),
 X(T["goalz"], 1080, 440, 460, cut=True), X(T["net"], 1070, 445, 440), X(T["net2"], 1020, 450, 620),
 X(T["net2"] + 0.8, 900, 440, 860),
 X(T["replay"], 860, 470, 880, cut=True), X(o("replay", 10.4), 880, 460, 860), X(T["celeb"] - 0.02, 760, 430, 880),
 X(T["celeb"], 700, 540, 897, cut=True), X(o("celeb", 13.5), 700, 540, 897), X(o("celeb", 14.0), 900, 540, 897),
 X(o("celeb", 15.96), 860, 540, 897),
 X(T["cta"], 1180, 540, 897, cut=True), X(round(total, 3), 1180, 500, 700),
]
E = {
 "source": "src/source.mp4",
 "interp": [{"file": "i_K.mkv", "start": 0.0}, {"file": "i_M1.mkv", "start": 1.04}, {"file": "i_M2.mkv", "start": 4.24},
            {"file": "i_W1.mkv", "start": 7.42}, {"file": "i_W2.mkv", "start": 9.20}, {"file": "i_W3.mkv", "start": 11.0},
            {"file": "i_C1.mkv", "start": 12.58}, {"file": "i_C2.mkv", "start": 14.3}],
 "tracks": "tracks.json", "handle": "@PLANETFOOTBALL", "voice": "voice.wav", "words_file": "words.json",
 "final_name": "PLANETFOOTBALL_ep02_mbappe_penalty_deportivo.mp4",
 "mask_rects": [[86, 46, 314, 178], [1604, 46, 1836, 116], [1596, 992, 1864, 1048]],
 "mask_moving": [{"x0": 36, "vx": 77.3, "y": 882, "w": 252, "h": 36}],
 "tag_max": 1.3, "edl": edl, "camera": cam, "fx": fx,
}
json.dump(E, open("episode.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(T, open("seg_times.json", "w"), indent=1)
