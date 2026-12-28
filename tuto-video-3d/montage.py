"""Ajoute sous-titres, bruitages (et voix si voix.mp3/.wav existe) aux images de rendu/.
   python montage.py  ->  demo.mp4      (demande ffmpeg, pillow, numpy)"""
import os, re, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scenario import FPS, DUREE, SOUS_TITRES, T

os.chdir(os.path.dirname(os.path.abspath(__file__)))
W, H, SR = 1080, 1920, 44100
JAUNE, BLANC, NOIR = (255, 209, 45), (255, 255, 255), (18, 16, 26)

# ------------------------------------------------------------ sous-titres
def bandeau(texte):
    mots = [(m, i % 2) for i, m in enumerate(re.split(r'\*', texte)) if m]
    brut, taille = ''.join(m for m, _ in mots), 96
    while True:                                    # rétrécit les lignes trop longues
        p = ImageFont.truetype('polices/Rubik.ttf', taille); p.set_variation_by_axes([900])
        if p.getlength(brut) < 880: break
        taille -= 3
    im = Image.new('RGBA', (W, 240)); d = ImageDraw.Draw(im)
    x0 = (W - p.getlength(brut)) / 2
    for passe in (0, 1):                           # tout le contour d'abord, puis les lettres
        x = x0
        for m, jaune in mots:
            if passe == 0: d.text((x, 126), m, font=p, anchor='lm', fill=NOIR, stroke_width=13, stroke_fill=NOIR)
            else: d.text((x, 120), m, font=p, anchor='lm', fill=JAUNE if jaune else BLANC)
            x += p.getlength(m)
    return im
bandes = [(a, b, bandeau(t)) for a, b, t in SOUS_TITRES]

# ------------------------------------------------------------ bruitages synthétisés
n = int(DUREE * SR); son = np.zeros(n); rng = np.random.default_rng(1)
def ajouter(t, s, vol):
    i = int(t * SR); s = s[:n - i]; son[i:i + len(s)] += s * vol
def temps(d): return np.arange(int(d * SR)) / SR
def filtre(x, bas, haut):
    F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); F[(q < bas) | (q > haut)] = 0
    y = np.fft.irfft(F, len(x)); return y / (abs(y).max() + 1e-9)
def bruit(d, bas, haut): return filtre(rng.normal(size=int(d * SR)), bas, haut)
def choc(t, vol=.6, grave=70):                     # impact : grave qui descend + claquement
    x = temps(.35)
    ajouter(t, np.sin(2 * np.pi * (grave * x + 5 * (1 - np.exp(-x * 30)))) * np.exp(-x * 14), vol)
    ajouter(t, bruit(.09, 300, 5000) * np.exp(-temps(.09) * 60), vol * .45)
def souffle(t, d=.45, vol=.25):                    # mouvement de caméra, vent
    ajouter(t, bruit(d, 250, 2600) * np.sin(np.pi * temps(d) / d) ** 2, vol)
def toc(t, vol=.25, h=520):
    x = temps(.08); ajouter(t, np.sin(2 * np.pi * h * x) * np.exp(-x * 60), vol)

x = temps(.25); ajouter(T['tente'] - .3, np.sin(2 * np.pi * (200 * x + 1200 * x ** 2)) * np.sin(np.pi * x / .25), .22)
choc(T['perso'], .4, 110)
p = bruit(3.0, 900, 9000); e = temps(3.0); ajouter(T['pluie'], p * np.minimum(1, np.minimum(e / .3, (3 - e) / .5)), .16)
for k in range(6): choc(T['pilotis'] + .025 * k, .3, 80)
for k in range(16): toc(T['plancher'] + k * .028, .2, 420 + 18 * k)
choc(T['tente_haut'], .4, 90)
souffle(T['vent'] - .5, 1.6, .42)
for t in (T['murs'] - .1, T['murs'], T['murs'] + .15): choc(t, .5)
choc(T['murs'] + .3, .35, 95); choc(T['toit'], .75, 55); choc(T['vitre'], .4, 120)
for k in range(26): toc(T['ponton'] + k * .025, .2, 380 + 16 * k)
choc(T['chaise'], .35, 110); choc(13.75, .25, 130)
for t in (2.2, 3.9, 6.3, 8.5, 9.9, 11.7, 12.5, 13.5): souffle(t, .5, .16)
for i, fq in enumerate((262, 330, 392, 523)):       # accord final
    x = temps(2.2); ajouter(T['final'] + i * .09, np.sin(2 * np.pi * fq * x) * np.exp(-x * 2.2), .10)
son = np.tanh(son * 1.3); son *= .85 / abs(son).max()
with wave.open('sfx.wav', 'wb') as w:
    w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((son * 32767).astype('<i2').tobytes())

# ------------------------------------------------------------ assemblage
voix = next((v for v in ('voix.mp3', 'voix.wav') if os.path.exists(v)), None)
cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', 'sfx.wav']
if voix: cmd += ['-i', voix, '-filter_complex', '[1]volume=.45[s];[2]apad[v];[s][v]amix=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1[a]']
else: cmd += ['-filter_complex', '[1]loudnorm=I=-16:TP=-1[a]']
cmd += ['-map', '0:v', '-map', '[a]', '-ar', '44100', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', 'demo.mp4']
ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(round(DUREE * FPS)):
    im = Image.open(f'rendu/{i + 1:04d}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    t = i / FPS
    for a, b, bd in bandes:
        if a <= t < b:
            z = 1 - .22 * max(0, 1 - (t - a) / .1)  # petit « pop » d'apparition
            s = bd.resize((int(W * z), int(240 * z)), Image.LANCZOS)
            im.paste(s, ((W - s.width) // 2, int(H * .73 - s.height / 2)), s)
    ff.stdin.write(im.tobytes())
ff.stdin.close(); assert ff.wait() == 0
print('demo.mp4 prêt')
