"""Construit et anime la scène, puis la rend.
   python scene.py                 -> toutes les images dans rendu/
   python scene.py --test 1 5 12   -> seulement ces instants (secondes)
   python scene.py --blend         -> enregistre scene.blend pour l'ouvrir dans Blender
"""
import bpy, math, random, sys, os
from mathutils import Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenario import FPS, DUREE, T

ICI = os.path.dirname(os.path.abspath(__file__))
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
f = lambda t: round(t * FPS) + 1

# ---------------------------------------------------------------- matériaux
def mat(nom, coul, rough=.6, metal=0, emi=0, bump=0, echelle=8, coul2=None, alpha=1):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*coul, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Alpha'].default_value = alpha
    if emi:
        b.inputs['Emission Color'].default_value = (*coul, 1)
        b.inputs['Emission Strength'].default_value = emi
    if bump or coul2:
        g = n.new('ShaderNodeNewGeometry')
        t = n.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value = echelle
        t.inputs['Detail'].default_value = 5
        l.new(g.outputs['Position'], t.inputs['Vector'])
        if coul2:
            r = n.new('ShaderNodeValToRGB')
            r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .65
            r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (*coul, 1), (*coul2, 1)
            l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
        if bump:
            p = n.new('ShaderNodeBump')
            p.inputs['Strength'].default_value = bump
            p.inputs['Distance'].default_value = .05
            l.new(t.outputs[0], p.inputs['Height']); l.new(p.outputs[0], b.inputs['Normal'])
    return m

HERBE = mat('herbe', (.07, .19, .02), .9, coul2=(.17, .33, .04), echelle=1.2)
BRIN = mat('brin', (.10, .27, .025), .7)
EAU = mat('eau', (.015, .15, .19), .06, bump=.25, echelle=2.5)
BOIS = mat('bois', (.42, .17, .06), .5, coul2=(.56, .27, .11), echelle=3)
FONCE = mat('fonce', (.16, .055, .02), .5)
BLANC = mat('blanc', (.82, .80, .76), .7)
NOIR = mat('noir', (.02, .02, .025), .4)
ROCHE = mat('roche', (.16, .16, .17), .9, bump=.8, echelle=1.5, coul2=(.36, .36, .37))
SAPIN = mat('sapin', (.012, .06, .025), .9, coul2=(.03, .12, .04), echelle=4)
TOILE = mat('toile', (.85, .23, .03), .7)
JAUNE = mat('cire', (.95, .55, .03), .35)
PEAU = mat('peau', (.80, .45, .28), .5)
ROUGE = mat('bonnet', (.6, .03, .03), .8)
NUAGE = mat('nuage', (1, 1, 1), 1, emi=.35)
LAMPE = mat('lampe', (1, .62, .28), .5, emi=9)
VERRE = mat('verre', (.75, .9, .95), .03, alpha=.16)
PLUIE = mat('pluie', (.8, .9, 1), .2, emi=.5, alpha=.45)

# ---------------------------------------------------------------- briques de base
def finir(o, nom, m, parent=None, lisse=False, biseau=0):
    o.name = nom
    o.data.materials.append(m)
    if lisse:
        for p in o.data.polygons: p.use_smooth = True
    if biseau:
        b = o.modifiers.new('biseau', 'BEVEL'); b.width = biseau; b.segments = 2
    if parent: o.parent = parent
    return o

def boite(nom, pos, dim, m, parent=None, biseau=.015):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = bpy.context.object
    o.scale = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finir(o, nom, m, parent, biseau=biseau)

def boule(nom, pos, dim, m, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, location=pos)
    o = bpy.context.object; o.scale = dim
    return finir(o, nom, m, parent, lisse=True)

def cyl(nom, pos, r, h, m, parent=None, r2=None, cotes=20):
    bpy.ops.mesh.primitive_cone_add(vertices=cotes, radius1=r, radius2=r if r2 is None else r2, depth=h, location=pos)
    return finir(bpy.context.object, nom, m, parent, biseau=.01)

def vide(nom, pos=(0, 0, 0)):
    o = bpy.data.objects.new(nom, None); o.location = pos
    S.collection.objects.link(o); return o

def maille(nom, verts, faces, m):
    d = bpy.data.meshes.new(nom); d.from_pydata(verts, [], faces); d.materials.append(m)
    return d

def poser(d, pos, rz=0, s=1):
    o = bpy.data.objects.new(d.name, d); S.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = pos, (0, 0, rz), (s,) * 3 if isinstance(s, (int, float)) else s
    return o

def semer(d, m, places):
    """Copie une forme à plein d'endroits dans UN SEUL objet : bien plus rapide à calculer."""
    vs, fs = [], []
    base, faces = [tuple(v.co) for v in d.vertices], [tuple(p.vertices) for p in d.polygons]
    for (x, y, z), a, e in places:
        c, s_, b = math.cos(a) * e, math.sin(a) * e, len(vs)
        vs += [(x + c * u - s_ * w, y + s_ * u + c * w, z + e * h) for u, w, h in base]
        fs += [tuple(b + i for i in q) for q in faces]
    poser(maille('semis_' + d.name, vs, fs, m), (0, 0, 0))

# ---------------------------------------------------------------- animation
def cle(o, prop, t, val, interp='BEZIER', ease='AUTO'):
    """Pose une image-clé ; interp décrit le mouvement qui PART de cette clé."""
    setattr(o, prop, val)
    o.keyframe_insert(prop, frame=f(t))
    a = o.animation_data.action
    for c in a.layers[0].strips[0].channelbags[0].fcurves:
        if c.data_path == prop:
            for k in c.keyframe_points:
                if round(k.co.x) == f(t): k.interpolation, k.easing = interp, ease

def visible(o, t0, t1=None):
    objs = [o, *o.children_recursive]
    for x in objs:
        if t0 > 0:
            x.hide_render = True; x.keyframe_insert('hide_render', frame=1)
        x.hide_render = False; x.keyframe_insert('hide_render', frame=max(1, f(t0)))
        if t1:
            x.hide_render = True; x.keyframe_insert('hide_render', frame=f(t1))

def tomber(o, impact, haut=7, chute=.32, tourne=0):
    """L'effet signature : l'objet tombe du ciel, s'écrase, rebondit un peu."""
    p, r = Vector(o.location), Vector(o.rotation_euler)
    visible(o, impact - chute)
    cle(o, 'location', impact - chute, p + Vector((0, 0, haut)), 'QUAD', 'EASE_IN')
    cle(o, 'location', impact, p, 'SINE', 'EASE_OUT')
    cle(o, 'location', impact + .08, p + Vector((0, 0, haut * .018)), 'SINE', 'EASE_IN')
    cle(o, 'location', impact + .17, p)
    if tourne:
        cle(o, 'rotation_euler', impact - chute, r + Vector((tourne, 0, tourne)), 'LINEAR')
        cle(o, 'rotation_euler', impact, r)

# ---------------------------------------------------------------- décor
def sol(x, y):
    h = .10 * noise.noise(Vector((x * .25, y * .25, 0)))
    h *= min(1, max(0, (max(abs(x), abs(y)) - 3) / 3))
    rive = 2.9 + .7 * math.sin(x * .35)
    h -= .9 * min(1, max(0, (y - rive) / 2))
    if abs(x) > 9: h += .012 * (abs(x) - 9) ** 2
    return h

N = 130
v = [(-45 + 90 * i / N, -25 + 55 * j / N) for j in range(N + 1) for i in range(N + 1)]
d = maille('terrain', [(x, y, sol(x, y)) for x, y in v],
           [(a, a + 1, a + N + 2, a + N + 1) for j in range(N) for i in range(N) for a in [j * (N + 1) + i]], HERBE)
for p in d.polygons: p.use_smooth = True
poser(d, (0, 0, 0))

bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 40, -.14)); lac = bpy.context.object
lac.scale = (160, 120, 1); finir(lac, 'lac', EAU)

def montagne(cx, cy, r, h, g):
    n = 60; vs = []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = 2 * i / n - 1, 2 * j / n - 1
            q = max(0, 1 - math.hypot(x, y))
            z = .5 * h * q ** 1.15 * (.65 + .7 * abs(noise.fractal(Vector((x * 2.2 + g, y * 2.2, g)), .9, 2.1, 5)))
            vs.append((cx + x * r, cy + y * r, z - .5))
    poser(maille('mont', vs, [(a, a + 1, a + n + 2, a + n + 1) for j in range(n) for i in range(n) for a in [j * (n + 1) + i]], ROCHE), (0, 0, 0))
for a in [(-34, 85, 38, 34, 1), (4, 98, 40, 42, 5), (40, 84, 36, 30, 9), (-70, 80, 36, 26, 13), (74, 84, 36, 28, 17)]: montagne(*a)

vs, fs = [], []                                   # un sapin = étages de cônes
for k in range(7):
    z, r, b = .5 + k * .62, 1.25 * (1 - k / 7.6), len(vs)
    for i in range(18):
        rr = r * (1 if i % 2 else .72); an = i * math.tau / 18 + k
        vs.append((rr * math.cos(an), rr * math.sin(an), z - (.12 if i % 2 else 0)))
    vs.append((0, 0, z + 1.15)); fs += [(b + i, b + (i + 1) % 18, b + 18) for i in range(18)]
sapin = maille('sapin', vs, fs, SAPIN)
places = []
for _ in range(130):
    c = random.choice((-1, 1)); x = c * random.uniform(9.5, 32); y = random.uniform(-3, 24)
    places.append(((x, y, max(-.1, sol(x, y)) - .1), random.random() * 6, random.uniform(.8, 1.7)))
for _ in range(170):
    places.append(((random.uniform(-65, 65), 50 + random.uniform(0, 7), -.3), random.random() * 6, random.uniform(.9, 1.7)))
semer(sapin, SAPIN, places)

vs, fs = [], []                                   # une touffe d'herbe, répétée des milliers de fois
for _ in range(26):
    x, y, an, h = random.gauss(0, .16), random.gauss(0, .16), random.random() * 6.3, random.uniform(.08, .2)
    dx, dy, b = .008 * math.cos(an), .008 * math.sin(an), len(vs)
    vs += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + dy * 7, y - dx * 7, h)]; fs.append((b, b + 1, b + 2))
touffe = maille('touffe', vs, fs, BRIN)
places = []
for _ in range(10000):
    x, y = random.uniform(-10, 10), random.uniform(-10, 4)
    if sol(x, y) > -.12: places.append(((x, y, sol(x, y)), random.random() * 6, random.uniform(.7, 1.3)))
semer(touffe, BRIN, places)

for _ in range(26):
    x = random.uniform(-9, 9); y = 3.3 + .7 * math.sin(x * .35) + random.uniform(-.3, .5)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(.1, .38), location=(x, y, sol(x, y)))
    o = bpy.context.object; o.scale.z = .6
    for w in o.data.vertices: w.co *= 1 + .35 * noise.noise(w.co * 4 + Vector((x, y, 0)))
    finir(o, 'galet', ROCHE)
for cx, cy, cz in [(-24, 120, 42), (14, 125, 50), (40, 120, 40), (-52, 125, 48), (-6, 120, 62), (-34, 125, 66)]:
    for _ in range(9):
        r = random.uniform(2.2, 4.6)
        boule('nuage', (cx + random.gauss(0, 4.5), cy, cz + abs(random.gauss(0, 1.1))), (r * 1.3, r, r * .75), NUAGE)

# ---------------------------------------------------------------- personnage (original)
H = vide('perso')
cyl('corps', (0, 0, .56), .30, .62, JAUNE, H, r2=.17)
boule('tete', (0, 0, 1.02), (.23, .22, .23), PEAU, H)
for p in H.children[0].data.polygons: p.use_smooth = len(p.vertices) == 4
boule('bonnet', (0, .02, 1.14), (.245, .24, .19), ROUGE, H)
boule('pompon', (0, .02, 1.36), (.07, .07, .07), BLANC, H)
for c in (-1, 1):
    boule('oeil', (c * .085, -.205, 1.03), (.03, .02, .042), NOIR, H)
    cyl('jambe', (c * .11, 0, .16), .075, .26, NOIR, H)
    boule('botte', (c * .11, -.05, .06), (.095, .15, .075), FONCE, H)
boule('nez', (0, -.235, .975), (.035, .035, .03), PEAU, H)
bras = []
for c in (-1, 1):
    e = vide('epaule', (c * .19, 0, .80)); e.parent = H; bras.append(e)
    o = cyl('bras', (c * .13, 0, -.12), .062, .36, JAUNE, e); o.rotation_euler.y = -c * .75
    boule('main', (c * .26, 0, -.25), (.07, .07, .07), PEAU, e)
def lever(t, haut):
    for c, e in zip((-1, 1), bras): cle(e, 'rotation_euler', t, (0, -c * (2.0 if haut else 0), 0))
def saut(t0, t1, a, b, h=.7):
    m = (Vector(a) + Vector(b)) / 2; m.z = max(a[2], b[2]) + h
    cle(H, 'location', t0, a, 'SINE', 'EASE_OUT'); cle(H, 'location', (t0 + t1) / 2, m, 'SINE', 'EASE_IN')
    cle(H, 'location', t1, b)

# ---------------------------------------------------------------- tente
tente = vide('tente', (0, .3, 0))
L, W, HT = 1.35, 1.15, 1.75
d = maille('toile', [(-W, -L, 0), (W, -L, 0), (0, -L, HT), (-W, L, 0), (W, L, 0), (0, L, HT)],
           [(0, 3, 5, 2), (1, 2, 5, 4), (3, 4, 5)], TOILE)
o = poser(d, (0, 0, 0)); o.parent = tente; o.modifiers.new('e', 'SOLIDIFY').thickness = .04
for c in (-1, 1):                                  # les deux pans d'entrée, ouverts
    d = maille('pan', [(c * W, -L, 0), (0, -L, HT), (c * .62, -L - .12, 0)], [(0, 1, 2)], TOILE)
    o = poser(d, (0, 0, 0)); o.parent = tente; o.modifiers.new('e', 'SOLIDIFY').thickness = .03
cyl('mat', (0, -L, HT / 2), .025, HT, BOIS, tente)
boite('matelas', (0, 0, .09), (1.3, 2.2, .14), BLANC, tente, .05)

# ---------------------------------------------------------------- plancher et maison
Z = .75                                            # hauteur du plancher
for i, x in enumerate((-2.5, 0, 2.5)):
    for j, y in enumerate((-1.9, 2.3)):
        tomber(cyl('pilotis', (x, y, Z / 2 - .3), .1, Z + .5, FONCE), T['pilotis'] + .05 * (i + 3 * j) / 2, 6)
for i in range(16):
    y = -2.2 + i * .31
    tomber(boite('lame', (0, y, Z), (5.8, .29, .09), BOIS, biseau=.012), T['plancher'] + i * .028, 5, .28)

zs = Z + .045
yb, yf, xm, hm = 2.45, -.45, 2.6, 2.35              # fond, façade, demi-largeur, hauteur
tomber(boite('mur_fond', (0, yb, zs + hm / 2), (2 * xm, .14, hm), FONCE), T['murs'] - .1, 8)
tomber(boite('mur_g', (-xm, (yb + yf) / 2, zs + hm / 2), (.16, yb - yf, hm), BLANC), T['murs'], 8)
tomber(boite('mur_d', (xm, (yb + yf) / 2, zs + hm / 2), (.16, yb - yf, hm), BLANC), T['murs'] + .15, 8)
toit = vide('toit', (0, .75, zs + hm + .09))
boite('dalle', (0, 0, 0), (6.3, 4.3, .17), BLANC, toit); boite('etanche', (0, 0, .12), (6.36, 4.36, .07), NOIR, toit)
tomber(toit, T['toit'], 8)
baie = vide('baie', (0, yf, zs))
for x in (-2.48, -.85, .85, 2.48): boite('montant', (x, 0, hm / 2), (.07, .08, hm), NOIR, baie)
for z in (.035, hm - .035): boite('rail', (0, 0, z), (5, .08, .07), NOIR, baie)
for x in (-1.66, 1.66): boite('vitre', (x, 0, hm / 2), (1.6, .015, hm - .1), VERRE, baie, 0)
tomber(baie, T['vitre'], 7)
salon = vide('salon', (0, 1.4, zs))
boite('assise', (-1.3, .3, .25), (1.7, .8, .32), JAUNE, salon, .06); boite('dossier', (-1.3, .65, .55), (1.7, .2, .6), JAUNE, salon, .06)
boite('table', (1.25, .1, .5), (1.2, .7, .07), BOIS, salon); cyl('pied', (1.25, .1, .25), .06, .5, NOIR, salon)
cyl('fil', (1.25, .1, 1.95), .01, .7, NOIR, salon); boule('ampoule', (1.25, .1, 1.55), (.13, .13, .13), LAMPE, salon)
boite('tableau', (0, .95, 1.4), (.9, .05, .65), TOILE, salon)
tomber(salon, T['murs'] + .3, 8)
for i in range(4):                                 # marches
    if i < 3: tomber(boite('marche', (0, -2.5 - .3 * i, Z - .19 * (i + 1)), (1.5, .3, .07), BOIS), T['vitre'] + .2 + .06 * i, 5)
for i in range(26):                                # ponton : une cascade de lames
    tomber(boite('ponton', (3.75, -1.6 + i * .42, Z - .15), (1.6, .37, .08), BOIS), T['ponton'] + i * .025, 4, .25)
for y in (0, 3, 6, 9):
    for x in (3.1, 4.4): tomber(cyl('pieu', (x, y, 0), .07, 1.5, FONCE), T['ponton'] + .05, 5)
ch = vide('chaise', (1.5, -1.45, zs)); ch.rotation_euler.z = .35
boite('a', (0, 0, .32), (.6, .55, .07), BLANC, ch); o = boite('b', (0, .3, .65), (.6, .07, .7), BLANC, ch); o.rotation_euler.x = -.25
for x in (-.25, .25):
    for y in (-.2, .22): boite('p', (x, y, .15), (.05, .05, .3), FONCE, ch)
tomber(ch, T['chaise'], 5)

# ---------------------------------------------------------------- mise en scène
# tente : jaillit du sol, monte sur le plancher, puis s'envole
cle(tente, 'scale', 0, (.02,) * 3, 'BACK', 'EASE_OUT'); cle(tente, 'scale', T['tente'], (1,) * 3)
bas, haut = Vector((0, .3, 0)), Vector((0, .5, zs))
cle(tente, 'location', T['pilotis'] - .35, bas, 'QUAD', 'EASE_OUT')
cle(tente, 'location', T['pilotis'] - .05, bas + Vector((0, 0, 6)), 'LINEAR')
cle(tente, 'location', T['tente_haut'] - .3, haut + Vector((0, 0, 6)), 'QUAD', 'EASE_IN')
cle(tente, 'location', T['tente_haut'], haut)
tv = T['vent']
cle(tente, 'location', tv, haut, 'QUAD', 'EASE_IN'); cle(tente, 'location', tv + .95, haut + Vector((-11, 5, 8)))
cle(tente, 'rotation_euler', tv - .45, (0, 0, 0)); cle(tente, 'rotation_euler', tv - .25, (0, -.09, 0))
cle(tente, 'rotation_euler', tv - .1, (0, .05, 0)); cle(tente, 'rotation_euler', tv, (0, -.12, 0), 'QUAD', 'EASE_IN')
cle(tente, 'rotation_euler', tv + .95, (1.2, -4.5, 1))
visible(tente, 0, tv + 1)

av, dv = (.0, -1.9, 0), (-1.55, -1.6, zs)
visible(H, T['perso'] - .4)
tp = T['perso']
cle(H, 'location', tp - .4, (0, -1.9, 5), 'QUAD', 'EASE_IN'); cle(H, 'location', tp, av)
cle(H, 'scale', tp - .02, (1, 1, 1)); cle(H, 'scale', tp + .07, (1.2, 1.2, .75)); cle(H, 'scale', tp + .2, (1, 1, 1))
lever(tp - .1, True); lever(tp + .3, False); lever(3.0, False); lever(3.25, True); lever(3.7, True); lever(3.95, False)
lever(5.0, False); lever(5.3, True); lever(6.5, True)
saut(6.55, 6.95, av, (-1.9, -3.1, 0), 1.0); lever(7.0, False)
saut(7.9, 8.25, (-1.9, -3.1, 0), dv, .5)
lever(tv, False); lever(tv + .2, True); lever(tv + .9, True); lever(tv + 1.1, False)
for k, t in enumerate((10.75, 11.5, 12.1)):        # il sursaute à chaque impact
    saut(t, t + .22, dv, dv, .16)
saut(13.35, 13.75, dv, (1.45, -1.62, zs + .22), .8)
cle(H, 'rotation_euler', 13.35, (0, 0, 0)); cle(H, 'rotation_euler', 13.75, (0, 0, .35))
lever(14.0, False); lever(14.3, True)

for t, z in [(0, -.14), (T['crue'] - .3, -.14), (T['crue'] + .9, .22), (7.0, .22), (8.6, -.14)]: cle(lac, 'location', t, (0, 40, z))

vs, fs = [], []                                    # pluie : un seul objet qui défile
for _ in range(2600):
    x, y, z, b = random.uniform(-7, 7), random.uniform(-8, 9), random.uniform(0, 46), len(vs)
    vs += [(x, y, z), (x + .009, y, z), (x + .035, y, z + .38), (x + .026, y, z + .38)]; fs.append((b, b + 1, b + 2, b + 3))
pl = poser(maille('pluie', vs, fs, PLUIE), (0, 0, 0)); pl.visible_shadow = False
visible(pl, T['pluie'], 7.0)
cle(pl, 'location', T['pluie'], (0, 0, 0), 'LINEAR'); cle(pl, 'location', 7.1, (0, 0, -36))

# ---------------------------------------------------------------- lumière et caméra
so = bpy.data.lights.new('soleil', 'SUN'); so.angle = .02
s = bpy.data.objects.new('soleil', so); S.collection.objects.link(s)
S.world = bpy.data.worlds.new('ciel'); S.world.use_nodes = True
n, l = S.world.node_tree.nodes, S.world.node_tree.links
bg = next(x for x in n if x.type == 'BACKGROUND')
g, sep, r = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
neg = n.new('ShaderNodeMath'); neg.operation = 'ABSOLUTE'
l.new(g.outputs['Incoming'], sep.inputs[0]); l.new(sep.outputs[2], neg.inputs[0]); l.new(neg.outputs[0], r.inputs[0]); l.new(r.outputs[0], bg.inputs[0])
bas_c, haut_c = r.color_ramp.elements[0], r.color_ramp.elements[1]; haut_c.position = .55
JOUR = (4.2, (1, .93, .82), (.62, -.28, .55), (.42, .66, .90, 1), (.05, .17, .52, 1), 1.0)
GRIS = (.7, (.8, .88, 1), (.62, -.28, .55), (.30, .35, .40, 1), (.12, .16, .22, 1), .75)
SOIR = (3.6, (1, .55, .27), (1.12, 0, 1.0), (1.0, .46, .24, 1), (.12, .13, .38, 1), .85)
for t, (e, c, rot, b1, h1, w) in [(0, JOUR), (3.8, JOUR), (4.4, GRIS), (6.8, GRIS), (7.4, JOUR), (13.4, JOUR), (14.3, SOIR)]:
    cle(so, 'energy', t, e); cle(so, 'color', t, c); cle(s, 'rotation_euler', t, rot)
    for el, co in ((bas_c, b1), (haut_c, h1)):
        el.color = co; el.keyframe_insert('color', frame=f(t))
    bg.inputs[1].default_value = w; bg.inputs[1].keyframe_insert('default_value', frame=f(t))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam
cam.data.lens = 21; cam.data.sensor_fit = 'VERTICAL'; cam.data.clip_end = 500
cible = vide('cible'); k = cam.constraints.new('TRACK_TO'); k.target = cible; k.track_axis, k.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
# (instant, position caméra, point visé) : un mouvement rapide, puis une dérive lente
for t, c, v_ in [
    (0, (1.6, -6.2, 1.5), (0, 0, .75)), (2.2, (1.0, -6.8, 1.7), (0, 0, .8)),
    (2.6, (-1.5, -5.6, 1.4), (0, -.6, .85)), (3.9, (-1.9, -5.4, 1.5), (0, -.6, .85)),
    (4.4, (2.0, -5.0, 1.1), (0, -.8, .6)), (6.3, (1.5, -4.5, .95), (0, -.8, .6)),
    (6.8, (4.6, -9.0, 3.9), (0, 0, .9)), (8.5, (3.8, -9.0, 3.6), (0, 0, 1.0)),
    (8.9, (2.4, -8.2, 2.2), (-.4, 0, 1.6)), (9.9, (2.0, -8.6, 2.1), (-1.2, 0, 2.2)),
    (10.4, (-4.6, -9.6, 3.4), (0, 0, 1.6)), (11.7, (-3.6, -9.8, 3.2), (0, 0, 1.6)),
    (12.1, (1.2, -9.4, 2.5), (.3, 0, 1.5)), (12.5, (2.0, -9.6, 3.0), (.7, 0, 1.5)),
    (13.0, (8.2, -9.6, 5.6), (1.3, 1, 1.2)), (13.5, (7.8, -9.8, 5.4), (1.3, .8, 1.2)),
    (14.7, (6.2, -11.6, 3.9), (.9, 1.4, 1.9)), (DUREE, (5.7, -12.5, 4.1), (.9, 1.4, 2.0))]:
    cle(cam, 'location', t, c); cle(cible, 'location', t, v_)

# ---------------------------------------------------------------- rendu
S.render.engine = 'CYCLES'
S.cycles.samples = int(os.environ.get('ECH', 16)); S.cycles.use_denoising = True
S.cycles.denoising_prefilter, S.cycles.denoising_quality = 'FAST', 'BALANCED'
S.cycles.max_bounces = 4; S.cycles.transparent_max_bounces = 12; S.cycles.use_adaptive_sampling = True
S.render.use_persistent_data = True; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .4
S.render.resolution_x, S.render.resolution_y = 1080, 1920
S.render.resolution_percentage = int(os.environ.get('PCT', 50))
S.render.fps = FPS; S.frame_start, S.frame_end = 1, round(DUREE * FPS)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 95
if '--blend' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ICI, 'scene.blend'))
elif '--test' in sys.argv:
    for t in map(float, sys.argv[sys.argv.index('--test') + 1:]):
        S.frame_set(f(t)); S.render.filepath = os.path.join(ICI, 'test', f'{t:05.2f}.jpg'); bpy.ops.render.render(write_still=True)
else:
    # relancer reprend où ça s'est arrêté ; on peut aussi lancer 2 ou 3 rendus en parallèle
    S.render.use_overwrite, S.render.use_placeholder = False, True
    S.render.filepath = os.path.join(ICI, 'rendu', '####'); bpy.ops.render.render(animation=True)
