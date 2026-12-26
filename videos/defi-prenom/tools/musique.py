# tools/musique.py <durée> — fond « jeu télé » synthétisé (libre de droits), 124 bpm -> assets/audio/piano.wav
import numpy as np, sys, wave
SR=44100; L=float(sys.argv[1]); N=int(SR*L); out=np.zeros(N); rg=np.random.default_rng(1); B=60/124
def put(t,s,v):
    i=int(t*SR); s=s[:max(0,N-i)]; out[i:i+len(s)]+=v*s
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def kick(): t=T(.22); return np.sin(2*np.pi*(48*t+5.5*(1-np.exp(-t*32))))*np.exp(-t*15)
def hat(): t=T(.05); x=rg.normal(size=len(t)); return np.diff(x,prepend=0)*np.exp(-t*90)
def clap(): t=T(.13); return rg.normal(size=len(t))*np.exp(-t*32)*.7
def pluck(m,d=.3): t=T(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+3*k)) for k,a in[(1,1),(2,.5),(3,.25),(4,.12)])
def bass(m): t=T(B*.45); f=hz(m); return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-t*5)*np.minimum(1,(t[-1]-t)*90)
ch=[(45,[57,60,64,69]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
arp=[0,2,3,1,2,3,1,2]
b=0
while b*B<L:
    r,n=ch[(b//4)%4]; t=b*B
    put(t,kick(),.8); put(t+B/2,hat(),.16); put(t+B/4,hat(),.07); put(t+3*B/4,hat(),.07)
    if b%2: put(t,clap(),.22)
    for q in(0,.5): put(t+q*B,bass(r-(0 if q==0 else -12)),.24)
    for q in(0,1): put(t+q*B/2,pluck(n[arp[(b*2+q)%8]]+12),.26)
    b+=1
out/=np.abs(out).max(); out*=.8; f=int(.02*SR); out[:f]*=np.linspace(0,1,f)
with wave.open("assets/audio/piano.wav","wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype("<i2").tobytes())
