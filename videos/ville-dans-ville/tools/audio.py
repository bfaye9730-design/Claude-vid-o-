# 12 voice takes placed on a 55-frame grid + a synthesised marimba loop + zoom whooshes -> assets/audio/mix.wav, tools/captions.ass
import numpy as np, subprocess, wave, json
SR=44100; T=55/30; NP=33; DUR=NP*T; n=int(DUR*SR)
def load(f,af="anull"): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-af",af,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,"float32").copy()
W=["Et","dans","cette","ville,","y'a","une","ville."]
# phrase start (Et) and word offsets, seconds, read from the Fish timings and the envelope
A=[(0.12,[None,.0,.14,.38,.70,.92,1.08]),(1.60,None),(3.30,None),(5.05,None),(6.78,None),(8.49,None)]
B=[(0.10,None),(2.02,None),(4.12,None),(6.24,None),(8.32,None),(10.36,None)]
def take(a,s,e,rate):
    # trim silence at both ends, then set the tempo
    x=a[int(s*SR):int(e*SR)]; h=441; r=np.sqrt(np.mean(x[:len(x)//h*h].reshape(-1,h)**2,1)); on=np.where(r>.02)[0]; x=x[max(0,on[0]-1)*h:min(len(r),on[-1]+4)*h].copy()
    f=300; x[:f]*=np.linspace(0,1,f); x[-1500:]*=np.linspace(1,0,1500)
    p=subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af",f"rubberband=tempo={rate}","-f","f32le","-"],input=x.astype("float32").tobytes(),capture_output=True).stdout
    return np.frombuffer(p,"float32").copy()
a,b=load("vo/a.mp3"),load("vo/b.mp3"); la,lb=len(a)/SR,len(b)/SR
def cut(x,L,tot): return [(s,(L[i+1][0]-.02 if i<5 else tot)) for i,(s,_) in enumerate(L)]
TA=[(a,)+c for c in cut(a,A,la)]; TB=[(b,)+c for c in cut(b,B,lb)]
def dur(t): return len(take(*t,1.0))/SR
takes=[]
for t in TA+TB:
    d=dur(t); rate=d/1.66; rate=min(1.12,max(.9,rate)); takes.append(take(*t,rate)); print(round(d,2),round(rate,3),round(len(takes[-1])/SR,2))
v=np.zeros(n+SR); order=[0]+[1,7,2,8,3,9,4,10,5,11,6]*3; order=order[:NP]; LEAD=.22; caps=[]
# word starts as fractions of the phrase (mean of the Fish timings)
FR=[0,.09,.2,.36,.565,.70,.79]; F0=[None,0,.12,.28,.54,.68,.77]
for i,o in enumerate(order):
    y=takes[o]; y=y/np.sqrt(np.mean(y**2))*.13; s=max(0.05,i*T-LEAD) if i else .10; k=int(s*SR); v[k:k+len(y)]+=y; d=len(y)/SR
    fr=F0 if i==0 else FR
    for w,f in zip(W,fr):
        if f is not None: caps.append([s+f*d,(w if i or w!="dans" else "Dans")])
v=v[:n]
# music: 131 BPM, 4 beats per city, one key step up every 11 cities stays loopable (same chords each lap)
m=np.zeros((n+3*SR,2)); hz=lambda q:440*2**((q-69)/12); r=np.random.default_rng(4)
def note(f,t,L,g,pan=.5,kind="mar"):
    k=int(t*SR); N=int(L*SR); x=np.arange(N)/SR
    if kind=="mar": y=np.sin(2*np.pi*f*x)*np.exp(-x*7)+.35*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*22)
    elif kind=="bass": y=(np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x))*np.exp(-x*4.5)
    else: y=np.sin(2*np.pi*f*x)*np.exp(-x*3.2)+.2*np.sin(2*np.pi*f*2.76*x)*np.exp(-x*8)
    y*=1-np.exp(-x*900); y[-400:]*=np.linspace(1,0,400); m[k:k+N,0]+=g*y*(1-pan); m[k:k+N,1]+=g*y*pan
CH=[[48,64,67,72],[45,60,64,69],[41,60,65,69],[43,59,62,67]]; PRO=[0,1,2,3,0,1,2,3,0,2,3]; B4=T/4
for i in range(NP):
    c=CH[PRO[i%11]]; t0=i*T
    for q,p in enumerate([1,2,3,2,1,3,2,3]): note(hz(c[p]+(12 if q==5 else 0)),t0+q*B4/2,.5,.17 if q%2 else .24,.3+.4*(q%3)/2)
    note(hz(c[0]-0),t0,.8,.36,.5,"bass"); note(hz(c[0]+7 if i%2 else c[0]),t0+2*B4,.7,.26,.5,"bass")
    note(hz(c[3]+12),t0+3*B4,1.2,.10,.62,"bell")
    # shaker
    for q in range(8):
        k=int((t0+q*B4/2)*SR); N=int(.05*SR); y=np.diff(r.standard_normal(N+1))*np.exp(-np.arange(N)/SR*90)*(.035 if q%2 else .018); m[k:k+N]+=y[:,None]
    # whoosh that peaks when we plunge into the next city
    N=int(1.1*SR); k=int((t0+T-.62)*SR); x=np.arange(N)/N; z=r.standard_normal(N); Z=np.fft.rfft(z); fq=np.fft.rfftfreq(N,1/SR); Z*=np.exp(-((np.log(fq+1)-np.log(700))/.75)**2); z=np.fft.irfft(Z,N); z/=np.abs(z).max(); m[k:k+N]+=(z*np.sin(np.pi*x**1.4)**2*.11)[:,None]
tail=m[n:].copy(); m=m[:n]; m[:len(tail)]+=tail  # the ring-out wraps to the start: seamless loop
duck=np.convolve(np.abs(v),np.ones(2205)/2205,"same"); m*=(1-.45*np.clip(duck/.08,0,1))[:,None]
mix=v[:,None]*1.0+m*.55; mix=np.tanh(mix*1.5)/1.5
w=wave.open("vo/mix_raw.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype("<i2").tobytes()); w.close()
subprocess.run(["ffmpeg","-v","error","-y","-i","vo/mix_raw.wav","-af","loudnorm=I=-14:TP=-1.5:LRA=11:linear=true","-ar",str(SR),"assets/audio/mix.wav"],check=True)
ts=lambda t:f"{int(t//3600)}:{int(t//60)%60:02d}:{t%60:05.2f}"
S=dict(zip(["ET","DANS","CETTE","VILLE,","Y'A","UNE","VILLE."],[84,94,108,112,84,88,132]))
o="[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment\nStyle: C,Lilita One,100,&H0028F5FF,&H00101010,&H80000000,0,1,9,4,5\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n"
for i,(t,w_) in enumerate(caps):
    e=caps[i+1][0] if i+1<len(caps) else DUR; w_=w_.upper(); o+=f"Dialogue: 0,{ts(t)},{ts(e)},C,{{\\pos(540,1235)\\fs{S[w_]}\\fscx78\\fscy78\\t(0,70,\\fscx108\\fscy108)\\t(70,130,\\fscx100\\fscy100)}}{w_}\n"
open("tools/captions.ass","w").write(o); print(len(caps),"words",DUR)
