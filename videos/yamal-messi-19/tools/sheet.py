# sheet.py — planche contact d'une source (1 image tous les <pas> s, horodatée) pour choisir les plans.
# usage : python tools/sheet.py src/X.mp4 <pas> sheets/X.jpg [début fin]
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw
FF = os.environ.get("FFMPEG", "ffmpeg"); FP = os.environ.get("FFPROBE", "ffprobe")
src, step, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
dur = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                            capture_output=True, text=True).stdout)
a = float(sys.argv[4]) if len(sys.argv) > 4 else 0
b = float(sys.argv[5]) if len(sys.argv) > 5 else dur
ts, t = [], a
while t < b - 0.1:
    ts.append(t); t += step
tw, th, cols = 256, 144, 8
sheet = Image.new("RGB", (cols * tw, ((len(ts) + cols - 1) // cols) * th), "black")
tmp = tempfile.mkdtemp()
for i, t in enumerate(ts):
    f = os.path.join(tmp, f"{i}.jpg")
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{t}", "-i", src, "-frames:v", "1", "-vf", f"scale={tw}:{th}", f])
    if os.path.exists(f):
        sheet.paste(Image.open(f), (i % cols * tw, i // cols * th))
    d = ImageDraw.Draw(sheet)
    d.rectangle([i % cols * tw, i // cols * th, i % cols * tw + 58, i // cols * th + 14], fill="black")
    d.text((i % cols * tw + 2, i // cols * th + 1), f"{t:.1f}", fill="yellow")
sheet.save(out, quality=85)
print(out, len(ts))
