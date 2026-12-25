# shotsheet.py — QC : image du MILIEU de chaque plan rendu (shots/NN.mp4), étiquetée "index début source".
# usage : python tools/shotsheet.py    -> sheets/shots.jpg
import json, os, subprocess, tempfile
from PIL import Image, ImageDraw
FF = os.environ.get("FFMPEG", "ffmpeg"); FP = os.environ.get("FFPROBE", "ffprobe")
shots = json.load(open("shots.json", encoding="utf8"))
tw, th, cols = 180, 240, 11
sheet = Image.new("RGB", (cols * tw, ((len(shots) + cols - 1) // cols) * th), "black")
tmp = tempfile.mkdtemp()
os.makedirs("sheets", exist_ok=True)
for i, s in enumerate(shots):
    f = os.path.join(tmp, f"{i}.jpg")
    dur = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                 f"shots/{i:02d}.mp4"], capture_output=True, text=True).stdout)

    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{dur / 2}", "-i", f"shots/{i:02d}.mp4",
                    "-frames:v", "1", "-vf", f"scale={tw}:{th}", f])
    sheet.paste(Image.open(f), (i % cols * tw, i // cols * th))
    d = ImageDraw.Draw(sheet)
    d.rectangle([i % cols * tw, i // cols * th, i % cols * tw + 80, i // cols * th + 13], fill="black")
    d.text((i % cols * tw + 2, i // cols * th + 1), f"{i} {s[0]} {s[1]}", fill="yellow")
sheet.save("sheets/shots.jpg", quality=88)
print("sheets/shots.jpg")
