#!/usr/bin/env python3
"""Montage TikTok 9:16 de l'influenceur IA : avatar qui parle + motion design.

Usage : python3 montage.py WORDS_JSON AVATAR_FRAMES_DIR SORTIE.mp4
- WORDS_JSON : minutage mot à mot de la voix (liste {"w","s","e"})
- AVATAR_FRAMES_DIR : images PNG 1080x1920 à 30 i/s de l'avatar qui parle
"""
import json, math, os, random, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, "assets")
W, H, FPS = 1080, 1920, 30
SR = 44100
VOICE = os.path.join(A, "voix-homme.mp3")
PORTRAIT = os.path.join(A, "portrait-studio.png")
AV_START = 1.72          # début de l'extrait lip-sync dans la voix
TAIL = 3.0               # secondes ajoutées après la voix pour l'écran final

F_BLACK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
F_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
F_EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
YELLOW = (255, 225, 77)

words_path, av_dir, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

# ---------------------------------------------------------------- audio voix
def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

voice = decode(VOICE)
VDUR = len(voice) / SR
TOTAL = VDUR + TAIL
NF = int(TOTAL * FPS)
rms = np.zeros(NF)
for i in range(NF):
    seg = voice[int(i / FPS * SR):int((i + 1) / FPS * SR)]
    rms[i] = math.sqrt(float(np.mean(seg ** 2))) if len(seg) else 0
rms = np.convolve(rms / (rms.max() + 1e-9), np.ones(3) / 3, "same")

# ---------------------------------------------------------------- mots
FIX = {"payée": "payé", "récompense": "Récompenses", "créateur,": "Créateurs,",
       "reposte": "Repost", "améliorée.": "amélioré.", "compilation,": "compilations,",
       "carte": "cartes", "animée": "animées", "comparaison": "comparaisons", "fruit": "Fruits"}
raw = json.load(open(words_path))
words = []
for w in raw:
    t = w["w"]
    if words and (t.startswith("'") or t.startswith("-")):
        words[-1]["w"] += t
        words[-1]["e"] = w["e"]
        continue
    t = FIX.get(t.lower(), t)
    words.append({"w": t, "s": w["s"], "e": w["e"]})

def norm(t):
    return t.lower().strip(".,?!:;… ")

def find(word, after=0.0):
    for w in words:
        if w["s"] >= after and norm(w["w"]) == word:
            return w["s"]
    raise KeyError(word)

# ---------------------------------------------------------------- moments clés
FORMATIONS = [
    ("foot", "⚽", "FOOT", "Compilations, stats, débats\nsans montrer ton visage", (22, 163, 74)),
    ("repost", "🔁", "REPOST AMÉLIORÉ", "Ta voix + ton montage\n= contenu original", (37, 99, 235)),
    ("fruits", "🍓", "FRUITS IA", "Personnages fruits\ncréés par l'IA", (225, 29, 72)),
    ("niche", "🎮", "NICHE ROBLOX", "Quoi poster pour percer\ndans la communauté", (124, 58, 237)),
    ("géographique", "🌍", "GÉOGRAPHIQUE", "Cartes animées &\ncomparaisons de pays", (13, 148, 136)),
]
f_starts = []
for i, w in enumerate(words[:-1]):
    if norm(w["w"]) == "formation":
        nxt = norm(words[i + 1]["w"])
        for k, f in enumerate(FORMATIONS):
            if nxt == f[0] and len(f_starts) == k:
                f_starts.append(w["s"])
assert len(f_starts) == 5, f_starts

t_pour = find("pour")
t_moins = find("moins")
t_abonnes = find("abonnés")
t_vues = find("vues")
t_minute = find("minute")
t_ensuite = find("ensuite")
t_cadeaux = find("cadeaux")
t_affil = find("l'affiliation")
t_parten = find("partenariats")
t_secret = find("vrai") - 0.15
t_cest = find("c'est", t_secret)
t_choisis = find("choisis")
AV_END = AV_START + len(os.listdir(av_dir)) / FPS

# coupes de plan (zoom punch + flash + whoosh)
cuts = sorted(set([0.0, AV_START, AV_END, t_pour, t_ensuite, t_secret, t_cest, t_choisis] + f_starts))
pops = [t_abonnes, t_vues, t_minute, t_cadeaux, t_affil, t_parten]

# ---------------------------------------------------------------- utilitaires dessin
_fonts = {}
def font(path, size):
    k = (path, size)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(path, size)
    return _fonts[k]

_emoji = {}
def emoji(e, size):
    k = (e, size)
    if k not in _emoji:
        f = ImageFont.truetype(F_EMOJI, 109)
        im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((10, 10), e, font=f, embedded_color=True)
        im = im.crop(im.getbbox())
        _emoji[k] = im.resize((size, int(size * im.height / im.width)), Image.LANCZOS)
    return _emoji[k]

def ease_out_back(x):
    x = min(max(x, 0), 1)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def ease_out(x):
    x = min(max(x, 0), 1)
    return 1 - (1 - x) ** 3

def text_img(txt, size, fill=(255, 255, 255), stroke=8, fpath=F_BLACK):
    f = font(fpath, size)
    d = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    l, t, r, b = d.textbbox((0, 0), txt, font=f, stroke_width=stroke)
    im = Image.new("RGBA", (r - l + 4, b - t + 4), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((-l + 2, -t + 2), txt, font=f, fill=fill,
                            stroke_width=stroke, stroke_fill=(0, 0, 0))
    return im

def paste_center(dst, im, cx, cy, scale=1.0, alpha=1.0):
    if scale != 1.0:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    if alpha < 1.0:
        im = im.copy()
        im.putalpha(im.getchannel("A").point(lambda a: int(a * alpha)))
    dst.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

def card(w, h, color, radius=40):
    im = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((20, 28, w + 20, h + 28), radius, fill=(0, 0, 0, 150))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
    top = Image.new("RGBA", (w, h))
    g = np.zeros((h, w, 4), np.uint8)
    c1 = np.array(color, float)
    c2 = np.clip(c1 * 0.55, 0, 255)
    for y in range(h):
        g[y, :, :3] = (c1 + (c2 - c1) * y / h).astype(np.uint8)
    g[..., 3] = 240
    top = Image.fromarray(g, "RGBA")
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius, fill=255)
    im.paste(top, (20, 20), mask)
    ImageDraw.Draw(im).rounded_rectangle((20, 20, w + 19, h + 19), radius, outline=(255, 255, 255, 200), width=4)
    return im

# ---------------------------------------------------------------- éléments pré-rendus
PRIX = {"foot": ("10 500 FCFA", None), "repost": ("7 000 FCFA", "20 000"),
        "fruits": ("9 000 FCFA", "35 000"), "niche": (None, None), "géographique": (None, None)}

def price_badge(prix, barre, size=40):
    t = text_img(prix, size, (17, 17, 17), 0)
    pad = 22
    old = text_img(barre + " FCFA", int(size * 0.6), (255, 255, 255), 0) if barre else None
    w = t.width + 2 * pad
    h = t.height + 2 * 14 + (old.height + 6 if old else 0)
    b = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(b).rounded_rectangle((0, 0, w - 1, h - 1), 20, fill=YELLOW)
    y = 14
    if old:
        b2 = Image.new("RGBA", old.size, (0, 0, 0, 0))
        b2.alpha_composite(text_img(barre + " FCFA", int(size * 0.6), (90, 90, 90), 0))
        b.alpha_composite(b2, ((w - old.width) // 2, y))
        dd = ImageDraw.Draw(b)
        dd.line(((w - old.width) // 2, y + old.height // 2 + 2, (w + old.width) // 2, y + old.height // 2 + 2),
                fill=(220, 20, 60), width=4)
        y += old.height + 6
    b.alpha_composite(t, (pad, y))
    return b.rotate(-4, expand=True, resample=Image.BICUBIC)

LOGO = Image.open(os.path.join(A, "logo-digital-empire.png")).convert("RGBA")
def logo(size):
    im = LOGO.resize((size, size), Image.LANCZOS)
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size - 1, size - 1), size // 6, fill=255)
    im.putalpha(m)
    return im
LOGO_S, LOGO_L = logo(140), logo(240)

def proof_card():
    sc = Image.open(os.path.join(A, "preuve-recompenses.png")).convert("RGBA")
    sc = sc.crop((0, 240, sc.width, 1010))
    sc = sc.resize((680, int(680 * sc.height / sc.width)), Image.LANCZOS)
    m = Image.new("L", sc.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, sc.width - 1, sc.height - 1), 28, fill=255)
    sc.putalpha(m)
    c = card(900, sc.height + 210, (17, 24, 39))
    d = ImageDraw.Draw(c)
    d.text((70, 52), "EXEMPLE RÉEL", font=font(F_BLACK, 54), fill=YELLOW)
    c.alpha_composite(emoji("💰", 62), (500, 46))
    c.alpha_composite(sc, (130, 130))
    d.text((70, 150 + sc.height), "Résultats non garantis", font=font(F_BOLD, 32), fill=(200, 200, 200))
    return c
PROOF = proof_card()

def formation_card(k):
    key, em, name, sub, col = FORMATIONS[k]
    c = card(900, 330, col)
    d = ImageDraw.Draw(c)
    c.alpha_composite(emoji(em, 150), (60, 110))
    d.text((240, 62), f"FORMATION {k + 1}/5", font=font(F_BOLD, 34), fill=(255, 255, 255, 210))
    size = 66 if len(name) < 13 else 54
    d.text((240, 104), name, font=font(F_BLACK, size), fill=(255, 255, 255))
    d.multiline_text((240, 200), sub, font=font(F_BOLD, 38), fill=(255, 255, 255, 235), spacing=8)
    prix, barre = PRIX[key]
    if prix:
        b = price_badge(prix, barre)
        c.alpha_composite(b, (c.width - b.width - 10, 0))
    return c

FCARDS = [formation_card(k) for k in range(5)]

def list_card(title, items, col, extra=0):
    c = card(900, 150 + 110 * len(items) + extra, col)
    d = ImageDraw.Draw(c)
    d.text((70, 60), title, font=font(F_BLACK, 54), fill=YELLOW)
    rows = []
    for j, (em, txt) in enumerate(items):
        r = Image.new("RGBA", (860, 100), (0, 0, 0, 0))
        r.alpha_composite(emoji(em, 70), (0, 14))
        ImageDraw.Draw(r).text((100, 22), txt, font=font(F_BOLD, 50), fill=(255, 255, 255))
        rows.append(r)
    return c, rows

CHECK = list_card("COMMENT ÊTRE PAYÉ ?", [("✅", "10 000 abonnés"), ("✅", "100 000 vues / 30 jours"),
                                         ("✅", "Vidéos de +1 minute"), ("📍", "Dispo dans 8 pays*")],
                  (17, 24, 39), extra=80)
CHECK[0].alpha_composite(text_img("*États-Unis, Royaume-Uni, France, Allemagne, Brésil,", 27, (210, 210, 210), 0),
                         (70, CHECK[0].height - 95))
CHECK[0].alpha_composite(text_img("Japon, Corée du Sud, Mexique (vérifie dans TikTok Studio)", 27, (210, 210, 210), 0),
                         (70, CHECK[0].height - 60))
REVENUS = list_card("+ DE REVENUS", [("🎁", "Cadeaux en live"), ("🛍️", "Affiliation TikTok Shop"),
                                    ("🤝", "Partenariats marques")], (17, 24, 39))
CHECK_T = [t_abonnes, t_vues, t_minute, t_minute + 0.6]
REV_T = [t_cadeaux, t_affil, t_parten]

def pill(em, txt, col):
    c = card(900, 120, col, radius=60)
    c.alpha_composite(emoji(em, 76), (60, 42))
    ImageDraw.Draw(c).text((160, 52), txt, font=font(F_BLACK, 50), fill=(255, 255, 255))
    return c

PILLS = []
for f in FORMATIONS:
    c = pill(f[1], f[2], f[4])
    prix = PRIX[f[0]][0]
    if prix:
        tp = text_img(prix, 34, YELLOW, 0)
        c.alpha_composite(tp, (c.width - tp.width - 55, (c.height - tp.height) // 2))
    PILLS.append(c)
HOOK1 = text_img("GAGNE DE L'ARGENT", 92, YELLOW, 10)
HOOK2 = text_img("AVEC TIKTOK", 110, (255, 255, 255), 10)
SECRET1 = text_img("LE VRAI SECRET :", 70, (255, 255, 255), 9)
SECRET2 = text_img("LA BONNE NICHE", 104, YELLOW, 11)
NOS = text_img("NOS 5 FORMATIONS", 86, YELLOW, 10)
CTA_BTN = card(760, 170, (254, 44, 85), radius=85)
_t = text_img("LIEN EN BIO", 86, (255, 255, 255), 0)
CTA_BTN.alpha_composite(_t, (20 + (760 - _t.width - 110) // 2, 20 + (170 - _t.height) // 2))
CTA_BTN.alpha_composite(emoji("👉", 86), (20 + (760 + _t.width - 110) // 2 + 20, 60))

# label IA (exigé par TikTok pour les contenus réalistes générés par IA)
AI_LABEL = Image.new("RGBA", (420, 62), (0, 0, 0, 0))
ImageDraw.Draw(AI_LABEL).rounded_rectangle((0, 0, 419, 61), 31, fill=(0, 0, 0, 150))
ImageDraw.Draw(AI_LABEL).text((26, 14), "Contenu généré par IA", font=font(F_BOLD, 30), fill=(255, 255, 255))

# vignette
yy, xx = np.mgrid[0:H, 0:W]
vig = np.clip(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2, 0, 1)
VIGNETTE = Image.fromarray(np.dstack([np.zeros((H, W, 3), np.uint8),
                                      (vig * 150).astype(np.uint8)]), "RGBA")

# ---------------------------------------------------------------- sous-titres
chunks, cur = [], []
for w in words:
    cur.append(w)
    txt = " ".join(x["w"] for x in cur)
    if len(cur) >= 3 or len(txt) > 16 or w["w"][-1] in ".,?!:…":
        chunks.append(cur)
        cur = []
if cur:
    chunks.append(cur)
for i, c in enumerate(chunks):
    nxt = chunks[i + 1][0]["s"] if i + 1 < len(chunks) else c[-1]["e"] + 0.6
    c[-1]["hold"] = min(nxt, c[-1]["e"] + 0.6)

def caption(t, dst):
    for c in chunks:
        if c[0]["s"] - 0.05 <= t < c[-1]["hold"]:
            parts = []
            act = max([j for j, w in enumerate(c) if w["s"] - 0.05 <= t] or [0])
            for j, w in enumerate(c):
                active = j == act
                parts.append(text_img(w["w"].upper().strip(",:"), 80,
                                      YELLOW if active else (255, 255, 255), 9))
            tw = sum(p.width for p in parts) + 22 * (len(parts) - 1)
            line = Image.new("RGBA", (tw, max(p.height for p in parts)), (0, 0, 0, 0))
            x = 0
            for p in parts:
                line.alpha_composite(p, (x, line.height - p.height))
                x += p.width + 22
            sc = min(1.0, 960 / line.width) * (1 + 0.18 * (1 - ease_out((t - c[0]["s"]) / 0.15)))
            paste_center(dst, line, W / 2, 1480, sc)
            return

# ---------------------------------------------------------------- fond animé
src = Image.open(PORTRAIT).convert("RGB")
BASE = src.resize((int(W * 1.6), int(H * 1.6)), Image.LANCZOS)
BW, BH = BASE.size
FACE = (0.50, 0.30)          # position du visage dans le portrait
FRAMINGS = [(1.08, 0.5, 0.45), (1.35, FACE[0], FACE[1] + 0.06), (1.18, 0.52, 0.40), (1.5, FACE[0], FACE[1] + 0.04)]

def shot_at(t):
    idx, start = 0, 0.0
    for i, c in enumerate(cuts):
        if t >= c:
            idx, start = i, c
    # sous-plans toutes les ~3 s pour garder du rythme
    nxt = next((c for c in cuts if c > t), TOTAL)
    sub = int((t - start) / 3.2) if nxt - start > 4.5 else 0
    return idx + sub, start + sub * 3.2

def background(i, t):
    shot, start = shot_at(t)
    z, fx, fy = FRAMINGS[shot % len(FRAMINGS)]
    dt = t - start
    z *= 1 + 0.025 * dt                       # lente poussée
    z *= 1 + 0.10 * (1 - ease_out(dt / 0.25))  # punch à la coupe
    z *= 1 + 0.018 * rms[min(i, NF - 1)]       # pulsation sur la voix
    amp = 14 * max(0, 1 - dt / 0.3)           # secousse à la coupe
    random.seed(i)
    sx, sy = random.uniform(-amp, amp), random.uniform(-amp, amp)
    if AV_START <= t < AV_END:
        k = min(int((t - AV_START) * FPS) + 1, len(os.listdir(av_dir)))
        av = Image.open(os.path.join(av_dir, f"{k:04d}.png")).convert("RGB")
        cw, ch = W / z, H / z
        cx, cy = W / 2 + sx, H * 0.45 + sy
        box = (cx - cw / 2, max(0, cy - ch / 2), cx + cw / 2, max(0, cy - ch / 2) + ch)
        return av.resize((W, H), Image.BILINEAR, box=box)
    cw, ch = BW / z / 1.6, BH / z / 1.6
    cx = min(max(fx * BW + sx * 1.6, cw / 2), BW - cw / 2)
    cy = min(max(fy * BH + sy * 1.6, ch / 2), BH - ch / 2)
    return BASE.resize((W, H), Image.BILINEAR, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

# ---------------------------------------------------------------- rendu image par image
def frame(i):
    t = i / FPS
    bg = background(i, t).convert("RGBA")
    if t >= t_choisis:  # écran final : fond assombri
        bg.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, int(150 * ease_out((t - t_choisis) / 0.4)))))
    bg.alpha_composite(VIGNETTE)
    d = ImageDraw.Draw(bg)

    # barre de progression
    d.rectangle((0, 0, int(W * t / TOTAL), 12), fill=(254, 44, 85))
    bg.alpha_composite(AI_LABEL, (W - 450, 70))
    if t < t_choisis:
        bg.alpha_composite(LOGO_S, (40, 40))
    else:
        paste_center(bg, LOGO_L, W / 2, 255, ease_out_back((t - t_choisis) / 0.4))

    # accroche
    if t < t_pour:
        a = ease_out_back(t / 0.35)
        paste_center(bg, HOOK1, W / 2, 250, a)
        paste_center(bg, HOOK2, W / 2, 370, ease_out_back((t - 0.15) / 0.35))
        paste_center(bg, emoji("💸", 130), W / 2, 1280 + 14 * math.sin(t * 6),
                     ease_out_back((t - 0.3) / 0.35)) if t > 0.3 else None

    def slide(im, start, end, cy, rows=None, row_t=None):
        if not (start - 0.05 <= t < end):
            return
        p = ease_out_back((t - start) / 0.35)
        out = ease_out((t - (end - 0.2)) / 0.2) if t > end - 0.2 else 0
        x = W / 2 + (1 - p) * W - out * W
        c = im.copy()
        if rows:
            for j, (r, rt) in enumerate(zip(rows, row_t)):
                if t >= rt - 0.1:
                    q = ease_out_back((t - rt + 0.1) / 0.3)
                    rr = r.resize((max(1, int(r.width * q)), max(1, int(r.height * q))))
                    c.alpha_composite(rr, (70, 150 + 110 * j + (100 - rr.height) // 2))
        paste_center(bg, c, x, cy)

    slide(PROOF, t_pour, t_moins + 0.1, 1080)
    slide(CHECK[0], t_moins, t_ensuite, 1030, CHECK[1], CHECK_T)
    slide(REVENUS[0], t_ensuite, t_secret, 1040, REVENUS[1], REV_T)

    if t_secret <= t < t_cest:
        paste_center(bg, SECRET1, W / 2, 1000, ease_out_back((t - t_secret) / 0.3))
        paste_center(bg, SECRET2, W / 2, 1120, ease_out_back((t - t_secret - 0.15) / 0.35)
                     * (1 + 0.04 * math.sin(t * 9)))
        paste_center(bg, emoji("🎯", 110), W / 2, 1270, ease_out_back((t - t_secret - 0.3) / 0.3))
    if t_cest <= t < f_starts[0]:
        paste_center(bg, NOS, W / 2, 1080, ease_out_back((t - t_cest) / 0.35))
        paste_center(bg, emoji("👇", 110), W / 2, 1220 + 18 * math.sin(t * 8), ease_out_back((t - t_cest - 0.2) / 0.3))

    for k in range(5):
        end = f_starts[k + 1] if k < 4 else t_choisis
        slide(FCARDS[k], f_starts[k], end, 1100)

    # écran final
    if t >= t_choisis:
        for k in range(5):
            st = t_choisis + 0.12 * k
            if t >= st:
                paste_center(bg, PILLS[k], W / 2 + (1 - ease_out_back((t - st) / 0.35)) * -W,
                             430 + 150 * k)
        st = t_choisis + 0.8
        if t >= st:
            paste_center(bg, CTA_BTN, W / 2, 1230, ease_out_back((t - st) / 0.4) * (1 + 0.05 * math.sin(t * 7)))

    if t < VDUR:
        caption(t, bg)

    # flash blanc aux coupes
    for c in cuts[1:]:
        if 0 <= t - c < 0.12:
            bg.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(170 * (1 - (t - c) / 0.12)))))
    return bg.convert("RGB")

# ---------------------------------------------------------------- bande son (voix + bruitages + beat)
def synth():
    n = int(TOTAL * SR)
    mix = np.zeros(n, np.float32)
    rng = np.random.default_rng(1)

    def add(sig, t, gain):
        s = int(t * SR)
        e = min(n, s + len(sig))
        if s < n:
            mix[s:e] += sig[:e - s] * gain

    L = int(0.35 * SR)
    tt = np.arange(L) / SR
    noise = rng.standard_normal(L).astype(np.float32)
    # whoosh : bruit filtré dont la brillance monte puis descend
    k = np.exp(-((tt - 0.17) / 0.09) ** 2)
    whoosh = np.convolve(noise, np.ones(6) / 6, "same") * k
    pop_t = np.arange(int(0.09 * SR)) / SR
    pop = np.sin(2 * np.pi * (500 + 2500 * pop_t / 0.09) * pop_t) * np.exp(-pop_t * 45)
    for c in cuts[1:]:
        add(whoosh, c - 0.15, 0.25)
    for p in pops:
        add(pop, p, 0.35)
    ding_t = np.arange(int(0.8 * SR)) / SR
    ding = (np.sin(2 * np.pi * 1318 * ding_t) + 0.5 * np.sin(2 * np.pi * 1976 * ding_t)) * np.exp(-ding_t * 5)
    add(ding, t_choisis + 0.8, 0.25)

    # beat 110 BPM discret
    beat = 60 / 110
    kt = np.arange(int(0.25 * SR)) / SR
    kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-kt * 30)) * kt) * np.exp(-kt * 14)
    ht = np.arange(int(0.05 * SR)) / SR
    hat = np.diff(rng.standard_normal(len(ht) + 1)).astype(np.float32) * np.exp(-ht * 90)
    b = 0.0
    while b < TOTAL:
        add(kick, b, 0.30)
        add(hat, b + beat / 2, 0.06)
        b += beat
    chords = [(220, 277.2, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)]
    bar = beat * 4
    j = 0
    while j * bar < TOTAL:
        pt = np.arange(int(bar * SR)) / SR
        pad = sum(np.sin(2 * np.pi * f * pt) for f in chords[j % 4]) / 3
        pad *= np.minimum(1, pt / 0.3) * np.minimum(1, (bar - pt) / 0.3)
        add(pad.astype(np.float32), j * bar, 0.05)
        j += 1
    v = np.zeros(n, np.float32)
    v[:len(voice)] = voice[:n]
    music_env = 1 - 0.5 * (np.abs(np.convolve(v, np.ones(4410) / 4410, "same")) > 0.01)
    out = v * 1.0 + mix * music_env
    out /= max(1.0, np.abs(out).max() / 0.95)
    return out

audio = synth()
wav_path = out_path + ".wav"
with wave.open(wav_path, "wb") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
    wf.writeframes((audio * 32767).astype(np.int16).tobytes())

ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-i", wav_path, "-c:v", "libx264", "-preset", "medium",
                       "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest",
                       "-movflags", "+faststart", out_path], stdin=subprocess.PIPE)
only = os.environ.get("ONLY")  # ex. ONLY=45 : rend seulement l'image 45 en PNG pour vérifier
if only:
    for k in only.split(","):
        frame(int(k)).save(f"{out_path}.{k}.png")
    ff.stdin.close(); ff.kill(); sys.exit()
for i in range(NF):
    ff.stdin.write(frame(i).tobytes())
ff.stdin.close()
ff.wait()
os.remove(wav_path)
print("ok", out_path, f"{TOTAL:.1f}s")
