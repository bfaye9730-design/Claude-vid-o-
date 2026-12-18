# fx.py — flèches / cercles animés + effets sonores (synthétisés, libres de droits) par-dessus la vidéo de base.
# usage : python tools/fx.py   (depuis le dossier de l'épisode) ; lit fx.json, écrit <base sans -base>.mp4
import json, subprocess, sys
from PIL import Image, ImageDraw

FX = json.load(open("fx.json", encoding="utf8"))
BASE, OUT = FX["base"], FX["out"]
RED, WHITE = (235, 20, 20, 255), (255, 255, 255, 255)


def circle(size, path):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([6, 6, size - 6, size - 6], outline=WHITE, width=22)
    d.ellipse([12, 12, size - 12, size - 12], outline=RED, width=12)
    im.save(path)


def arrow(direction, path):
    # flèche pointant vers la droite puis tournée ; la pointe est au milieu du bord indiqué
    im = Image.new("RGBA", (300, 170), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(4, 58), (190, 58), (190, 8), (296, 85), (190, 162), (190, 112), (4, 112)], fill=WHITE)
    d.polygon([(16, 70), (200, 70), (200, 34), (276, 85), (200, 136), (200, 100), (16, 100)], fill=RED)
    im = im.rotate({"right": 0, "up": 90, "left": 180, "down": 270}[direction], expand=True)
    im.save(path)
    return im.size


inputs, chains, n = ["-i", BASE], [], 1
cur = "[0:v]"
for k, o in enumerate(FX["overlays"]):
    t0, t1 = o["t"]
    png = f"fxpng/o{k}.png"
    if o["type"] == "circle":
        s = o["size"]; circle(s, png)
        x, y = f"{o['x'] - s / 2}", f"{o['y'] - s / 2}"
        # pulsation légère
        x = f"{o['x'] - s / 2}+6*sin(10*t)"
    else:
        w, h = arrow(o["dir"], png)
        tx, ty = o["x"], o["y"]
        bob = "18*abs(sin(9*t))"
        if o["dir"] == "right": x, y = f"{tx - w}-{bob}", f"{ty - h / 2}"
        elif o["dir"] == "left": x, y = f"{tx}+{bob}", f"{ty - h / 2}"
        elif o["dir"] == "down": x, y = f"{tx - w / 2}", f"{ty - h}-{bob}"
        else: x, y = f"{tx - w / 2}", f"{ty}+{bob}"
    inputs += ["-loop", "1", "-t", "61.5", "-i", png]
    chains.append(f"[{n}:v]format=rgba,fade=t=in:st={t0}:d=0.12:alpha=1,fade=t=out:st={t1 - 0.15}:d=0.15:alpha=1[p{k}]")
    chains.append(f"{cur}[p{k}]overlay=x='{x}':y='{y}':enable='between(t,{t0},{t1})':eof_action=pass[v{k}]")
    cur, n = f"[v{k}]", n + 1

amix = []
for k, (name, t, vol) in enumerate(FX["sfx"]):
    inputs += ["-i", f"sfx/{name}.wav"]
    ms = int(t * 1000)
    chains.append(f"[{n}:a]volume={vol},adelay={ms}|{ms},aformat=channel_layouts=stereo[s{k}]")
    amix.append(f"[s{k}]"); n += 1
END = FX["end"]
chains.append(f"[0:a]{''.join(amix)}amix=inputs={len(amix) + 1}:normalize=0:duration=first,"
              f"loudnorm=I=-13:TP=-1.2,atrim=0:{END},afade=t=out:st={END - 0.25}:d=0.25[a]")
cmd = ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", cur, "-map", "[a]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(END), "-movflags", "+faststart", OUT]
subprocess.run(cmd, check=True)
print("ok", OUT)
