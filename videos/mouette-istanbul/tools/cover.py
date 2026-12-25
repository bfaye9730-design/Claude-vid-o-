# cover.py — 2 miniatures (3:4 1080x1440 et 9:16 1080x1920) depuis UNE IMAGE DE VIDÉO (jamais une photo).
# Héros plein cadre (émotion forte), pastille bleue (petit texte) + 1 GROS mot blanc ombré, filigrane en haut à droite.
# usage : python tools/cover.py src/<clé>.mp4 <seconde> <centre_x 0-1> "PETIT TEXTE" "GROS MOT" "Filigrane"
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont
src, t, cx, tag, word = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5]
wmark = sys.argv[6] if len(sys.argv) > 6 else "Mouss Soccer"
os.makedirs("cover", exist_ok=True)
subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-v", "error", "-y", "-ss", t, "-i", src, "-frames:v", "1",
                "-update", "1", "cover/hero.png"], check=True)
hero = ImageEnhance.Contrast(ImageEnhance.Color(Image.open("cover/hero.png").convert("RGB")).enhance(1.3)).enhance(1.1)
F = "fonts/Poppins-Bold.ttf"



def make(W, H, out):
    sw, sh = hero.size
    z = float(os.environ.get("ZOOM", "1")); cy = float(os.environ.get("CY", "0.5"))
    top = 150 if sh > sw else 0                              # source verticale : on reste sous le haut de l'image
    cw = min(sw, (sh - top) * W / H) / z; ch = cw * H / W
    x0 = max(0, min(sw - cw, sw * cx - cw / 2)); y0 = max(top, min(sh - ch, sh * cy - ch / 2))
    img = hero.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 80, 2))
    d = ImageDraw.Draw(img)
    big = ImageFont.truetype(F, int(W * 0.235 * min(1, 6 / max(6, len(word)))))
    small = ImageFont.truetype(F, int(W * 0.07))
    y2 = int(H * 0.80)
    for dx, dy, c in ((8, 8, (0, 0, 0)), (0, 0, (255, 255, 255))):
        d.text((W / 2 + dx, y2 + dy), word, font=big, fill=c, anchor="mm")

    tw = d.textlength(tag, font=small); py = int(H * 0.665)
    d.rounded_rectangle([W / 2 - tw / 2 - 30, py - 50, W / 2 + tw / 2 + 30, py + 50], radius=24, fill=(3, 70, 148))
    d.text((W / 2, py), tag, font=small, fill="white", anchor="mm")
    d.text((W - 40, 60), wmark, font=ImageFont.truetype(F, int(W * 0.033)), fill="white", anchor="ra")
    img.save(out, quality=93)



make(1080, 1440, "cover/cover_3x4.jpg")
make(1080, 1920, "cover/cover_9x16.jpg")
print("cover/cover_3x4.jpg cover/cover_9x16.jpg")
