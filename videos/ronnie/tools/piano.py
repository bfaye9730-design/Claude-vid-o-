# Soft emotional piano loop (synthesized), Am - F - C - G, arpeggios.
import numpy as np, wave, sys
SR=44100; dur=float(sys.argv[1]) if len(sys.argv)>1 else 80; out=sys.argv[2] if len(sys.argv)>2 else "piano.wav"
def f(n): return 440*2**((n-69)/12)
def note(n, length, vel):
    t=np.arange(int(SR*length))/SR
    s=sum((0.6**k)*np.sin(2*np.pi*f(n)*(k+1)*t*(1+0.0004*k)) for k in range(5))
    env=np.exp(-t*2.2)*(1-np.exp(-t*300))
    return vel*s*env
chords=[[57,60,64],[53,57,60],[48,55,60],[55,59,62]]  # Am F C G
bass=[45,41,36,43]
beat=0.5; bar=8*beat
y=np.zeros(int(SR*(dur+4)))
t0=0; i=0
while t0<dur:
    c=chords[i%4]; b=bass[i%4]
    def add(n,at,L,v):
        s=int(at*SR); seg=note(n,L,v); y[s:s+len(seg)]+=seg[:len(y)-s]
    add(b,t0,4,0.5); add(b+12,t0,3,0.25)
    pat=[c[0]+12,c[1]+12,c[2]+12,c[1]+12+12-12+12, c[2]+12, c[1]+12, c[0]+24, c[2]+12]
    for k,n in enumerate(pat): add(n,t0+k*beat,2.5,0.22 if k else 0.3)
    t0+=bar; i+=1
y=y[:int(SR*dur)]
fade=int(SR*2); y[-fade:]*=np.linspace(1,0,fade)
y=y/np.max(np.abs(y))*0.8
# simple reverb
d=int(0.09*SR); r=y.copy()
for k,g in [(1,0.35),(2,0.22),(3,0.14),(5,0.08)]: r[k*d:]+=g*y[:-k*d]
r=r/np.max(np.abs(r))*0.8
st=np.stack([r,np.roll(r,int(0.012*SR))],1)
w=wave.open(out,"w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
