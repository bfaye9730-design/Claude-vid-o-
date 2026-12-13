"""Plate-carree texture patches for the Three.js globe (each patch = SphereGeometry window).
NASA GIBS Blue Marble ShadedRelief Bathymetry (public domain) + EOX Sentinel-2 cloudless 2016 (CC BY 4.0)."""
import io, os, json, urllib.request
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "map")
GIBS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0"
        "&LAYERS=BlueMarble_ShadedRelief_Bathymetry&CRS=EPSG:4326&BBOX={s},{w},{n},{e}&WIDTH={W}&HEIGHT={H}&FORMAT=image/jpeg")
EOX = ("https://tiles.maps.eox.at/wms?service=wms&request=getmap&version=1.1.1&layers=s2cloudless&styles=&srs=EPSG:4326"
       "&bbox={w},{s},{e},{n}&width={W}&height={H}&format=image/jpeg")
def fetch(src, w, e, s, n, ppd, step):
    W, H = int(round((e - w) * ppd)), int(round((n - s) * ppd))
    out = Image.new("RGB", (W, H))
    x0 = w
    while x0 < e - 1e-9:
        x1 = min(e, x0 + step); tw = int(round((x1 - x0) * ppd))
        for hs in range(0, H, 2000):
            hh = min(2000, H - hs); nn = n - hs / ppd; ss = nn - hh / ppd
            for k in range(3):
                try:
                    data = urllib.request.urlopen(src.format(s=ss, w=x0, n=nn, e=x1, W=tw, H=hh), timeout=120).read(); break
                except Exception as ex: print("retry", ex, flush=True)
            out.paste(Image.open(io.BytesIO(data)).convert("RGB"), (int(round((x0 - w) * ppd)), hs))
        x0 = x1
    return out
P = [("world.jpg", GIBS, -180, 180, -90, 90, 4096 / 360, 45),
     ("eur.jpg", GIBS, -6, 62, 40, 64, 36, 17),
     ("sib.jpg", GIBS, 60, 180, 44, 74, 22, 30),
     ("berw.jpg", GIBS, 160, 180, 56, 72, 60, 10),
     ("bere.jpg", GIBS, -180, -140, 54, 72, 60, 10),
     ("nam.jpg", GIBS, -150, -66, 36, 66, 24, 21),
     ("ny.jpg", GIBS, -80.5, -72.5, 39.8, 44.2, 150, 2),
     ("paris.jpg", EOX, 1.6, 3.2, 48.55, 49.15, 1300, 0.4)]
meta = {}
for name, src, w, e, s, n, ppd, step in P:
    img = fetch(src, w, e, s, n, ppd, step)
    img.save(os.path.join(OUT, name), quality=86)
    meta[name[:-4]] = dict(w=w, e=e, s=s, n=n, W=img.size[0], H=img.size[1])
    print(name, img.size, flush=True)
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)
