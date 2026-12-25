import rasterio,numpy as np
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_bounds
from PIL import Image
import urllib.request,re,json
base="https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
best=[]
for y,m in((2024,8),(2024,7),(2025,8)):
    x=urllib.request.urlopen(base+f"?list-type=2&prefix=sentinel-s2-l2a-cogs/35/T/PF/{y}/{m}/&delimiter=/").read().decode()
    for p in re.findall(r"<Prefix>([^<]*L2A/)</Prefix>",x):
        try:
            j=json.load(urllib.request.urlopen(base+p+p.split('/')[-2]+".json"))['properties']
            best.append((j['eo:cloud_cover']+j.get('s2:nodata_pixel_percentage',0),p))
        except Exception as e: print(p,e)
best.sort(); print(best[:4])
p=best[0][1]
w,e,s,n=28.25,29.45,40.62,41.42
W=3000;H=int(W*(n-s)/(e-w)/np.cos(np.radians(41)))
out=np.zeros((3,H,W),np.uint8)
with rasterio.open(base+p+"TCI.tif") as d:
    a=d.read(out_shape=(3,5490,5490)); t=d.transform*d.transform.scale(2,2)
    for i in range(3): reproject(a[i],out[i],src_transform=t,src_crs=d.crs,dst_transform=from_bounds(w,s,e,n,W,H),dst_crs="EPSG:4326",resampling=Resampling.bilinear)
print((out.sum(0)==0).mean())
Image.fromarray(out.transpose(1,2,0)).save("ep/map/ist.jpg",quality=90)
