# build.py — moteur de montage "Mouss Soccer" (style @ClickFootball14), ffmpeg uniquement.
# 1080x1440 (3:4) plein cadre, grade punchy + netteté, léger push-in, flashs orange / dips noirs,
# filigrane en haut à droite, sous-titres 1 mot (subs.ass), voix off seule normalisée.
# usage (depuis le dossier de l'épisode) :
#   python build.py shots          -> rend tous les plans dans shots/NN.mp4
#   python build.py shots 3 7 12   -> ne rend que ces plans
#   python build.py final          -> assemble + flashs + filigrane + sous-titres + voix -> <out>.mp4
# (variante : la fenêtre 3:4 s'adapte aussi aux sources verticales : largeur = min(iw, ih*0.75))
import glob, json, os, subprocess, sys

FF = os.environ.get("FFMPEG", "ffmpeg")
W, H, FPS = 1080, 1440, 30
EP = json.load(open("episode.json", encoding="utf8"))
SRC = {os.path.splitext(os.path.basename(p))[0]: p for p in glob.glob("src/*.mp4")}
# Chaque plan : [début sur la timeline VO (s), clé source, point d'entrée source (s), vitesse, centre x 0-1, zoom, push-in, (centre y 0-1)]
SHOTS = json.load(open("shots.json", encoding="utf8"))
words = json.load(open("vo/words.json", encoding="utf8"))
END = round(words[-1]["e"] + 0.45, 2)
FONT = "fonts/Poppins-Bold.ttf"


def render(i):
    t, s, ss, sp, cx, z, push = SHOTS[i][:7]
    cy = SHOTS[i][7] if len(SHOTS[i]) > 7 else 0.5
    dur = (SHOTS[i + 1][0] if i + 1 < len(SHOTS) else END) - t
    need = dur * sp + 0.3
    bw = "min(iw\\,ih*0.75)"
    cw, ch = f"{bw}/{z}", f"{bw}/0.75/{z}"                       # fenêtre 3:4 dans la source
    zoom = (f"scale=w='{W}*(1+{push}*t/{dur:.3f})':h='{H}*(1+{push}*t/{dur:.3f})':eval=frame,crop={W}:{H},"
            if push else "")
    fc = (f"[0:v]setpts=(PTS-STARTPTS)/{sp},fps={FPS},"
          f"crop={cw}:{ch}:max(0\\,min(iw-{cw}\\,iw*{cx}-{cw}/2)):max(0\\,min(ih-{ch}\\,ih*{cy}-{ch}/2)),"
          f"scale={W}:{H}:flags=lanczos,setsar=1,{zoom}"
          f"eq=contrast=1.08:saturation=1.32:gamma=0.97,unsharp=5:5:0.8,"
          f"trim=0:{dur:.3f},setpts=PTS-STARTPTS,format=yuv420p[v]")
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{ss}", "-t", f"{need:.3f}", "-i", SRC[s],
                    "-filter_complex", fc, "-map", "[v]", "-an", "-r", str(FPS),
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", f"shots/{i:02d}.mp4"], check=True)
    print("shot", i, s, ss, f"{dur:.2f}s", flush=True)


if sys.argv[1] == "shots":
    os.makedirs("shots", exist_ok=True)
    for i in ([int(x) for x in sys.argv[2:]] or range(len(SHOTS))):
        render(i)
elif sys.argv[1] == "final":
    with open("shots/list.txt", "w") as f:
        for i in range(len(SHOTS)):
            f.write(f"file '{i:02d}.mp4'\n")
    subprocess.run([FF, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "shots/list.txt",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "cat.mp4"], check=True)
    fx = []
    for a in EP.get("flash", []):      # flash "light-leak" orange (≈5 images)
        fx.append(f"drawbox=x=0:y=0:w={W}:h={H}:color=0xff8a1e@0.55:t=fill:enable='between(t,{a - 0.07:.2f},{a + 0.1:.2f})'")
        fx.append(f"eq=brightness=0.18:enable='between(t,{a - 0.03:.2f},{a + 0.05:.2f})'")
    for a in EP.get("dip", []):        # dip au noir (≈4 images)
        fx.append(f"drawbox=x=0:y=0:w={W}:h={H}:color=black@0.85:t=fill:enable='between(t,{a - 0.07:.2f},{a + 0.07:.2f})'")
    wm = EP.get("watermark", "Mouss Soccer").replace("'", "’").replace(":", "\\:")
    fx.append(f"drawtext=fontfile={FONT}:text='{wm}':fontsize=36:fontcolor=white@0.8:"
              f"x=w-tw-40:y=62:shadowcolor=black@0.55:shadowx=2:shadowy=2")
    chain = ",".join(fx + ["subtitles=subs.ass:fontsdir=fonts", f"trim=0:{END}"])
    out = EP.get("out", "episode") + ".mp4"
    subprocess.run([FF, "-v", "error", "-y", "-i", "cat.mp4", "-i", "vo/vo.wav",
                    "-filter_complex", f"[0:v]{chain}[v];[1:a]apad,loudnorm=I=-13:TP=-1.2,atrim=0:{END},afade=t=out:st={END - 0.25}:d=0.25[a]",
                    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out], check=True)
    print("ok", out, END)
