import json
E = []
def seg(a, b, sp): E.append({"from": a, "to": b, "speed": sp})
def frz(d): E.append({"freeze": d})
seg(7.0, 8.45, 0.5)                       # hook 0-2.9
seg(0.0, 1.6, 0.4); seg(1.6, 2.3, 0.4); frz(1.35)
seg(2.3, 3.1, 0.4); frz(0.8)
seg(3.1, 5.2, 0.45)
seg(5.2, 5.8, 0.3); frz(1.3)
seg(5.8, 6.2, 0.3); frz(4.8)
seg(6.2, 6.6, 0.25); frz(2.6)
seg(6.25, 6.7, 0.25); frz(0.9)            # replay (cut)
seg(6.7, 7.1, 0.25); frz(3.0)
seg(7.1, 7.3, 0.3); frz(5.2)
seg(7.3, 7.5, 0.25); seg(7.5, 7.7, 0.3)
TOTAL = 53.334 + 1.2
t = 0
for it in E: t += it["freeze"] if "freeze" in it else round((it["to"] - it["from"]) / it["speed"] * 60) / 60
frz(round(48.6 - t, 3))
seg(7.7, 8.0, 0.3); seg(8.0, 8.5, 0.3); seg(8.5, 9.0, 0.4)
t = 0; marks = []
for it in E:
    marks.append(round(t, 2)); t += it["freeze"] if "freeze" in it else round((it["to"] - it["from"]) / it["speed"] * 60) / 60
frz(round(TOTAL - t, 3)); print("starts", marks, "end before final freeze", round(t, 2))
tag = lambda i, n, p, ph, cl, a, b: {"type": "tag", "id": i, "name": n, "pos": p, "photo": ph, "club": cl, "color": "red", "from": a, "to": b}
fx = [
 tag("dio", "DIOMANDÉ", "LW", "diomande", "real", 0.1, 2.8), {"type": "spotlight", "id": "dio", "from": 0.0, "to": 2.9},
 {"type": "flash", "at": 0.55, "dur": 1.0},
 tag("cama", "CAMAVINGA", "CM", "camavinga", "real", 6.1, 9.9), {"type": "spotlight", "id": "cama", "from": 6.0, "to": 10.0},
 {"type": "chevrons", "id": "cama", "angle": 345, "from": 3.4, "to": 8.6},
 tag("dio", "DIOMANDÉ", "LW", "diomande", "real", 11.1, 14.6), {"type": "spotlight", "id": "dio", "from": 11.0, "to": 17.4},
 {"type": "chevrons", "id": "dio", "angle": 315, "from": 13.0, "to": 17.3},
 tag("timber", "TIMBER", "RB", "timber", "arsenal", 19.4, 23.0), {"type": "spotlight", "id": "timber", "from": 19.3, "to": 28.4},
 tag("cama", "CAMAVINGA", "CM", "camavinga", "real", 20.5, 23.0),
 {"type": "marker", "id": "timber", "color": "blue", "from": 23.1, "to": 26.9},
 {"type": "marker", "id": "cama", "color": "red", "from": 23.1, "to": 28.4},
 tag("timber", "TIMBER", "RB", "timber", "arsenal", 26.95, 28.4),
 {"type": "flash", "at": 27.5, "dur": 1.0},
 tag("cama", "CAMAVINGA", "CM", "camavinga", "real", 31.8, 32.9),
 {"type": "marker", "id": "timber", "color": "blue", "from": 31.2, "to": 32.9},
 {"type": "flash", "at": 31.6, "dur": 1.0},
 {"type": "spotlight", "id": "dio", "from": 34.0, "to": 44.3},
 tag("dio", "DIOMANDÉ", "LW", "diomande", "real", 38.1, 41.2),
 {"type": "zone", "x": 1035, "y": 690, "rx": 170, "ry": 75, "from": 38.9, "to": 44.3},
 {"type": "marker", "id": "d1", "color": "blue", "from": 38.9, "to": 45.0},
 {"type": "marker", "id": "d2", "color": "blue", "from": 38.9, "to": 45.0},
 {"type": "marker", "id": "dio", "color": "red", "from": 41.3, "to": 45.6},
 {"type": "flash", "at": 44.5, "dur": 1.1},
 {"type": "marker", "id": "gk", "color": "blue", "from": 45.2, "to": 49.6},
 {"type": "flash", "at": 51.3, "dur": 1.3},
 {"type": "subscribe", "at": round(TOTAL - 2.6, 2), "dur": 2.6},
]
cam = [
 {"t": 0.0, "follow": "dio", "w": 800, "band": 1250, "body": 0.6},
 {"t": 2.85, "follow": "dio", "w": 800, "band": 1250, "body": 0.6},
 {"t": 2.9, "follow": "cama", "w": 820, "band": 1250, "body": 0.6, "dx": 80, "cut": True},
 {"t": 9.9, "follow": "cama", "w": 820, "band": 1250, "body": 0.6, "dx": 80},
 {"t": 11.0, "follow": "dio", "w": 860, "band": 1250, "body": 0.3},
 {"t": 17.2, "follow": "dio", "w": 820, "band": 1250, "body": 0.6},
 {"t": 18.4, "follow": "timber", "w": 820, "band": 1250, "body": 0.6, "dx": 120},
 {"t": 31.05, "follow": "timber", "w": 820, "band": 1250, "body": 0.6, "dx": 120},
 {"t": 31.1, "follow": "timber", "w": 700, "band": 1300, "body": 0.6, "dx": 90, "dy": -70, "cut": True},
 {"t": 33.2, "follow": "timber", "w": 700, "band": 1300, "body": 0.6, "dx": 90, "dy": -70},
 {"t": 34.6, "follow": "dio", "w": 760, "band": 1250, "body": 0.6, "dx": 40},
 {"t": 44.3, "follow": "dio", "w": 760, "band": 1250, "body": 0.6, "dx": 40},
 {"t": 45.6, "x": 740, "y": 560, "w": 920, "band": 1250},
 {"t": 49.6, "x": 640, "y": 560, "w": 920, "band": 1250},
 {"t": 60.0, "x": 640, "y": 560, "w": 920, "band": 1250},
]
ep = {
 "source": "src/source.mp4",
 "interp": [{"file": f"i_A{k}.mkv", "start": 2.0 * k} for k in range(5)],
 "tracks": "tracks.json", "handle": "@PLANETFOOTBALL", "voice": "voice.wav", "words_file": "words.json",
 "final_name": "PLANETFOOTBALL_ep01_diomande_arsenal.mp4",
 "mask_rects": [[0, 48, 505, 110], [1580, 55, 1728, 165]],
 "tag_max": 1.3, "edl": E, "camera": cam, "fx": fx,
}
json.dump(ep, open("episode.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
