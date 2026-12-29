# brand/preview.py OUT — TikTok profile header mock-up measured on a real phone screenshot
import sys, os
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.abspath(__file__)); b = Image.open(f"{R}/banner-tiktok.png").convert("RGB").resize((1070, 602)); full = b.copy()
v = b.crop((73, 113, 996, 493)); f = Image.new("L", v.size, 0); d = ImageDraw.Draw(f)
for y in range(230, 380): d.line((0, y, 923, y), fill=min(255, int((y - 230) / 110 * 255)))
v.paste("white", (0, 0), f); o = Image.new("RGB", (1080, 1200), "white"); o.paste(v, (0, 0)); d = ImageDraw.Draw(o)
for x, y, r in ((64, 152, 33), (152, 152, 25), (680, 152, 35), (772, 152, 33), (859, 152, 33)): d.ellipse((x - r, y - r, x + r, y + r), fill="#667")
l = Image.open(f"{R}/logo-1080.png").convert("RGB").resize((246, 246)); m = Image.new("L", (246, 246), 0); ImageDraw.Draw(m).ellipse((0, 0, 245, 245), fill=255); o.paste(l, (646, 301), m)
d.rectangle((38, 275, 440, 322), fill="#111"); o.paste(full, (0, 580)); o.save(sys.argv[1])
