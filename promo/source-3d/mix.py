import numpy as np,subprocess
SR=44100;N=56*SR
raw=subprocess.run(['ffmpeg','-v','error','-i','voix.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32)
cc=[(7.55,.2),(14.1,.2),(16.1,.3),(20.2,.9),(25.24,.9),(27.15,.9),(29.65,.9),(37.5,.4),(40.1,.3),(43,.2)]
cuts=[c[0] for c in cc]
S=lambda t:t+sum(d for c,d in cc if c<=t)
out=np.zeros(N);pos=0;pr=0
for i,c in enumerate(cuts+[len(v)/SR]):
    seg=v[int(pr*SR):int(c*SR)].copy();f=200;seg[:f]*=np.linspace(0,1,f);seg[-f:]*=np.linspace(1,0,f)
    a=int((pr+sum(d for _,d in cc[:i]))*SR);out[a:a+len(seg)]+=seg;pr=c
fx=np.zeros(N);rng=np.random.default_rng(1)
def add(t,s,g):
    a=int(t*SR);s=s[:max(0,N-a)];fx[a:a+len(s)]+=s*g
def whoosh():
    n=int(.4*SR);x=rng.normal(size=n);x=np.convolve(x,np.ones(14)/14,'same');return x*np.sin(np.linspace(0,np.pi,n))**2
def tone(f,d,k):
    t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*f*t)*np.exp(-k*t)
def thud():
    t=np.arange(int(.35*SR))/SR;return np.sin(2*np.pi*(55*t+6*(1-np.exp(-18*t))))*np.exp(-11*t)
for t in [3.28,7.84,16.32,20.48,25.356,27.356,29.916,33.036,37.756,40.316,43.196]: add(S(t)-.3,whoosh(),.4)
add(1.95,whoosh(),.6);add(2.35,thud(),.6)
for i in range(6): add(.1+i*1.15/6,tone(1100,.05,80),.3);add(S(3.28)+.12+i*.07,tone(500+60*i,.08,45),.16);add(S(21.23)+i/6,tone(1100,.05,80),.28);add(S(30.816)+i*.95/6,tone(1100,.05,80),.3)
for t in [6.32,10.8,31.996,31.996,39.036,41.7]: add(S(t),thud(),.6)
for t in [12.56,13.35,33.45,34.75,36.1]: add(S(t),tone(620,.18,18),.25)
for t in [20.05,25.35,40.99]: add(S(t),tone(1500,.06,70),.3)
for t in [26.42,28.95,15.36]: add(S(t),tone(880,.3,12),.16);add(S(t)+.09,tone(1320,.45,9),.16)
b=np.sign(tone(150,.35,3))*np.exp(-6*np.arange(int(.35*SR))/SR);add(S(31.996),b,.14)
for i in range(12): add(S(34.7)+i*.1,tone(2200,.03,120),.12)
add(S(44.3),tone(1046,.3,12),.16);add(S(44.3)+.12,tone(1568,.5,8),.16);add(52.55,thud(),.5)
# fond musical discret
t=np.arange(N)/SR;m=np.zeros(N);ch=[(110,130.8,164.8),(87.3,110,130.8),(130.8,164.8,196),(98,123.5,146.8)];bar=60/96*4
for b in range(int(56/bar)+1):
    a=int(b*bar*SR);e=min(N,int((b+1)*bar*SR));
    if a>=N:break
    x=np.arange(e-a)/SR;env=np.minimum(1,x/.3)*np.minimum(1,(x[-1]-x)/.3)
    for f in ch[b%4]: m[a:e]+=env*(np.sin(2*np.pi*f*x)+.4*np.sin(2*np.pi*2.003*f*x))*.09
    for k in range(8):
        y=tone(ch[b%4][0]/1,.25,14);p=a+int(k*bar/8*SR);y=y[:max(0,N-p)];m[p:p+len(y)]+=y*(.22 if k%2==0 else .11)
sp=np.convolve(np.abs(out),np.ones(4410)/4410,'same');m*=np.where(sp>.02,.32,.6) if False else .35
mix=out*.85+fx*.6+m;mix[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR))
np.clip(mix/np.abs(mix).max()*.9,-1,1).astype('<f4').tofile('mix.f32')
