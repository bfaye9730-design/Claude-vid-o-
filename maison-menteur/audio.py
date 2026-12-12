import numpy as np, json, subprocess, wave
SR=44100
W=json.load(open('words.json')); D=W[-1]['e']+1.2
N=int(D*SR); mus=np.zeros(N); sfx=np.zeros(N)
def note(f,t,dur=2.2,amp=0.18):
    n=int(dur*SR); tt=np.arange(n)/SR
    s=sum(a*np.sin(2*np.pi*f*h*tt) for h,a in [(1,1),(2,0.45),(3,0.18),(4,0.08)])
    env=np.exp(-tt*2.4)*np.minimum(1,tt/0.008)
    i=int(t*SR); j=min(N,i+n); mus[i:j]+=amp*(s*env)[:j-i]
mid=lambda m:440*2**((m-69)/12)
# progression C G Am F  (soft arpeggios), 84 bpm
prog=[[48,55,60,64,67],[43,55,59,62,67],[45,57,60,64,69],[41,53,57,60,65]]
beat=60/84; t=0; k=0
while t<D-1:
    ch=prog[(k//8)%4]; pat=[0,2,3,4,3,2,1,3]
    note(mid(ch[pat[k%8]]+12),t,amp=0.13 if k%2 else 0.17)
    if k%8==0: note(mid(ch[0]),t,dur=3.5,amp=0.2)
    t+=beat/2; k+=1
# fade out
fo=int(1.5*SR); mus[-fo:]*=np.linspace(1,0,fo)
def ws(i): return W[i]['s']
def add(sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); sfx[i:j]+=g*sig[:j-i]
def boing(dur=0.6):
    tt=np.arange(int(dur*SR))/SR; f=180+260*np.exp(-tt*5)*(1+0.35*np.sin(2*np.pi*14*tt)); ph=2*np.pi*np.cumsum(f)/SR
    return 0.5*np.sin(ph)*np.exp(-tt*4)
def thud(dur=0.7):
    tt=np.arange(int(dur*SR))/SR; f=90*np.exp(-tt*3)+35; ph=2*np.pi*np.cumsum(f)/SR
    rng=np.random.default_rng(1); n=rng.standard_normal(len(tt))*np.exp(-tt*18)*0.3
    return (0.8*np.sin(ph)*np.exp(-tt*5)+n)
def whoosh(dur=0.9,up=True):
    rng=np.random.default_rng(2); n=rng.standard_normal(int(dur*SR)); tt=np.arange(len(n))/SR
    # simple moving-average lowpass varying
    out=np.convolve(n,np.ones(30)/30,'same'); env=np.sin(np.pi*tt/dur)**2
    return 0.35*out*env
def rumble(dur=1.2):
    rng=np.random.default_rng(3); n=rng.standard_normal(int(dur*SR)); out=np.convolve(n,np.ones(200)/200,'same')*6
    tt=np.arange(len(n))/SR; return 0.5*out*np.minimum(1,tt*4)*np.exp(-np.maximum(0,tt-0.6)*4)
def pop():
    tt=np.arange(int(0.12*SR))/SR; return 0.25*np.sin(2*np.pi*(900-3000*tt)*tt)*np.exp(-tt*35)
def ding():
    tt=np.arange(int(1.0*SR))/SR; return 0.22*(np.sin(2*np.pi*1320*tt)+0.5*np.sin(2*np.pi*1980*tt))*np.exp(-tt*5)
# events
add(whoosh(0.6),1.8,0.6)        # hook house rises
add(boing(),ws(103)-0.05)        # boing
add(thud(),ws(115)-0.02,0.9)     # boum
add(rumble(1.4),ws(140),0.8)     # sol a tremblé
for i in (181,183,184): add(whoosh(0.5),ws(i),0.5)
add(whoosh(1.0),ws(276),0.9)     # bondi 20m
add(whoosh(0.6),ws(294),0.6)
add(thud(),ws(366)+0.25,0.6); add(whoosh(0.5),ws(378),0.4); add(whoosh(0.5),ws(397),0.4)
add(thud(0.5),ws(410)+1.5,0.35)
add(pop(),ws(456)+0.6); add(ding(),ws(456)+0.95)
# rain bed
rng=np.random.default_rng(9); r0,r1=ws(185),ws(333)
n=rng.standard_normal(int((r1-r0)*SR)); n=np.convolve(n,np.ones(6)/6,'same')*0.05
env=np.minimum(1,np.arange(len(n))/SR/1.5)*np.minimum(1,(len(n)/SR-np.arange(len(n))/SR)/1.0)
add(n*env,r0)
def wr(a,f):
    a=np.clip(a,-1,1); w=wave.open(f,'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
wr(mus/np.abs(mus).max()*0.9,'vo/music.wav'); wr(sfx/np.abs(sfx).max()*0.9,'vo/sfx.wav')
print(D)
