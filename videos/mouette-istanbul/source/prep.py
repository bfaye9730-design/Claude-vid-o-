import numpy as np
from PIL import Image,ImageFilter
a=np.asarray(Image.open("ep/map/ist.jpg")).astype(float)
b=np.asarray(Image.open("ep/map/ist.jpg").filter(ImageFilter.GaussianBlur(3))).astype(float)
r,g,bl=b[...,0],b[...,1],b[...,2]
m=((bl>=r-3)&(bl>=g-3)&(r<62)&(g<62)).astype(np.uint8)*255
M=Image.fromarray(m).filter(ImageFilter.MedianFilter(11)).filter(ImageFilter.GaussianBlur(2.5))
k=(np.asarray(M)/255.)[...,None]
land=np.clip((a/255)**.8*255*1.12,0,255)
sea=np.array([26,72,110.])+ (a-a[m>0].mean(0))*.5
Image.fromarray(np.clip(land*(1-k)+sea*k,0,255).astype(np.uint8)).save("ep/map/ist2.jpg",quality=90)
