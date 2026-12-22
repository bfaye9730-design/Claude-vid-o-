# 3 images (début, milieu, fin) de chaque plan -> sheets/shots3.jpg
import json,subprocess,io
from PIL import Image,ImageDraw
S=json.load(open("shots.json"));tw,th=108,144;c=5
sh=Image.new("RGB",(c*(3*tw+8),-(-len(S)//c)*(th+2)))
d=ImageDraw.Draw(sh)
for i,s in enumerate(S):
    f=f"shots/{i:02d}.mp4";L=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
    x,y=i%c*(3*tw+8),i//c*(th+2)
    for k,t in enumerate((0.03,L/2,max(0,L-.1))):
        r=subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i",f,"-frames:v","1","-vf",f"scale={tw}:{th}","-f","image2pipe","-c:v","png","-"],capture_output=True).stdout
        if r: sh.paste(Image.open(io.BytesIO(r)),(x+k*tw,y))
    d.rectangle([x,y,x+70,y+12],fill="black");d.text((x+2,y),f"{i} {s[1]} {s[2]}",fill="yellow")
sh.save("sheets/shots3.jpg",quality=88)
