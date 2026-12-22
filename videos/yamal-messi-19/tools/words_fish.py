# words_fish.py — colle vo/p1..p4.mp3 bout à bout et construit vo/words.json depuis les temps par mot de Fish
# (vo/segments.txt : une ligne par paragraphe, "mot@début-fin|..."), nombres convertis en chiffres.
import json, subprocess
lines=[l for l in open("vo/segments.txt",encoding="utf8").read().splitlines() if l.strip()]
N={"dix neuf":"19","dix huit":"18","Cinquante six":"56","Soixante quatre":"64","trente cinq":"35","deux mille vingt six":"2026",
   "Un zéro":"1-0","Deux à un":"2-1","Trois à deux":"3-2","onze":"11","six":"6","Un partout":"1-1","Deux partout":"2-2"}
out=[];off=0.0;inp=[]
for i,l in enumerate(lines,1):
    ws=[(p.rsplit("@",1)[0],*map(float,p.rsplit("@",1)[1].split("-"))) for p in l.split("|")]
    k=0
    while k<len(ws):
        for n in (4,3,2,1):
            t=" ".join(w[0] for w in ws[k:k+n])
            if len(ws[k:k+n])==n and (t in N or n==1): break
        out.append({"w":N.get(t,t),"s":round(off+ws[k][1],2),"e":round(off+ws[k+n-1][2],2)}); k+=n
    f=f"vo/p{i}.mp3"; inp+=["-i",f]
    subprocess.run(["ffmpeg","-v","error","-y","-i",f,"-ac","1","-ar","48000",f"vo/p{i}.wav"],check=True)
    off+=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"vo/p{i}.wav"],capture_output=True,text=True).stdout)
n=len(lines)
subprocess.run(["ffmpeg","-v","error","-y",*sum([["-i",f"vo/p{i}.wav"] for i in range(1,n+1)],[]),"-filter_complex","".join(f"[{i}:a]" for i in range(n))+f"concat=n={n}:v=0:a=1[a]","-map","[a]","vo/vo.wav"],check=True)
out[0]["s"]=0.0
json.dump(out,open("vo/words.json","w",encoding="utf8"),ensure_ascii=False,indent=0)
print("voix",round(off,2),"s |"," ".join(f"{w['w']}@{w['s']}" for w in out))
