# Colle les 4 parties, ramène chaque blanc > 0,12 s à 0,08 s et recale les mots (horodatage Fish) -> vo/vo.wav, vo/words.json
import json,re,subprocess
import numpy as np
SR=48000; KEEP=.08
P=json.load(open("vo/tts.json",encoding="utf8")); out=[]; words=[]; T=0.
for k,ws in enumerate(P,1):
    f=f"vo/p{k}.mp3"
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32)
    D=len(a)/SR
    log=subprocess.run(["ffmpeg","-i",f,"-af","silencedetect=n=-45dB:d=0.12","-f","null","-"],capture_output=True,text=True).stderr
    S=[float(x) for x in re.findall(r"silence_start: (-?[\d.]+)",log)]; E=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
    cuts=[(max(0,s)+KEEP/2,min(e,D)-KEEP/2) for s,e in zip(S,E)]
    lead=np.argmax(np.abs(a)>10**(-45/20))/SR
    cuts=[(0,max(0,lead-.01))]+cuts
    pos=0; seg=[]
    for s,e in cuts+[(D,D)]:
        x=a[int(pos*SR):int(s*SR)].copy()
        n=min(144,len(x)//2)
        if n: x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n)
        seg.append(x); pos=e
    seg=np.concatenate(seg)
    m=lambda t:T+t-sum(max(0,min(t,e)-s) for s,e in cuts)
    words+=[{"w":w,"s":round(m(s),2),"e":round(m(e),2)} for w,s,e in ws]
    out.append(seg); T+=len(seg)/SR
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","vo/vo.wav"],input=np.concatenate(out).tobytes(),check=True)
json.dump(words,open("vo/words.json","w",encoding="utf8"),ensure_ascii=False,indent=0)
print(round(T,2)," ".join(f"{w['w']}@{w['s']}" for w in words))
