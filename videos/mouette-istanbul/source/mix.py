import numpy as np,subprocess,wave
SR=44100;N=int(60*SR);rng=np.random.default_rng(3)
v=np.frombuffer(subprocess.run("ffmpeg -v error -i take.mp3 -af highpass=f=70 -ac 1 -ar 44100 -f f32le -".split(),capture_output=True).stdout,np.float32)
V=np.zeros(N);V[:min(N,len(v))]=v[:N];V/=abs(V).max()
b=np.zeros((N,2))
def add(x,t,g,pan=0):
    i=int(t*SR);x=x/abs(x).max()*g;n=min(len(x),N-i)
    if i<0:x=x[-i:];n+=i;i=0
    b[i:i+n,0]+=x[:n]*(1-max(0,pan));b[i:i+n,1]+=x[:n]*(1+min(0,pan))
def band(n,lo,hi):
    F=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-(np.log(np.maximum(f,1)/np.sqrt(lo*hi))/np.log(hi/lo))**2*3);return np.fft.irfft(F,n)
def whoosh(d,lo=250,hi=2500):
    n=int(d*SR);u=np.arange(n)/n;e=np.sin(np.pi*u**.8)**2.5
    x=band(n,lo,hi*.5)*(1-u)+band(n,hi*.3,hi)*u;return x*e
def pop(f=520):
    t=np.arange(int(.11*SR))/SR;return np.sin(2*np.pi*(f*t+900*t*t*2))*np.exp(-t*42)*np.minimum(1,t*600)
def thud(f=85,d=.35):
    t=np.arange(int(d*SR))/SR;x=np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*30))/30))*np.exp(-t*14);k=band(len(t),700,3500);return x+.35*k/abs(k).max()*np.exp(-t*90)
def heart():
    t=np.arange(int(.5*SR))/SR;f=lambda t0,a:np.where(t>=t0,a*np.sin(2*np.pi*58*(t-t0))*np.exp(-np.maximum(0,t-t0)*17),0);return f(0,1)+f(.2,.7)
def chime(fs,d=1.6):
    t=np.arange(int(d*SR))/SR;return sum(np.where(t>=i*.07,np.sin(2*np.pi*f*(t-i*.07))*np.exp(-np.maximum(0,t-i*.07)*3.2),0) for i,f in enumerate(fs))*np.minimum(1,t*200)
def neg():
    t=np.arange(int(.22*SR))/SR;return np.sin(2*np.pi*(260-350*t)*t)*np.exp(-t*14)*np.minimum(1,t*400)
W=lambda t,d=.55,g=.16:add(whoosh(d),t-d*.5,g)
add(thud(),.48,.5);W(.45,.5,.22);W(4.4,.8,.24);add(whoosh(2.6,150,1300),5.6,.2)
for t in(11.5,14.3,16.9,18.65,20.1,23.55,26.4,31.2,34.4,37.5,40.95,42.35,44.9,47.9,50.9,54.7):W(t,.5,.13)
add(thud(120,.25),14.2,.32);add(thud(),16.1,.55)
add(whoosh(1.1,200,1500)[::-1],17,.12);add(thud(60,.4),18.2,.3)
for t,f in((5.6,430),(7.6,500),(10.75,560),(24.1,500),(25.4,580),(34.5,520),(41.2,600),(45.5,480),(55.6,500),(57.1,640)):add(pop(f),t,.2)
for t in(24.55,55.95):add(neg(),t,.2)
add(chime([1320,1760],.7),25.75,.09)
t=19.6;
while t<40.7:
    if t<20.3 or t>26.6:add(heart(),t,.34 if t>34 else .26)
    t+=.86 if t<34 else .74
for k in range(5):add(pop(900),34.9+k*.5,.05)
add(chime([784,988,1175,1568]),40.98,.17);add(chime([659,784,988,1319],2.4),57.1,.13)
add(whoosh(3,150,1200),55.4,.16)
bed=band(N,120,900);bed/=abs(bed).max()
env=np.convolve(np.abs(V),np.ones(4410)/4410,'same');duck=1-.45*np.clip(env/.12,0,1)
out=b*duck[:,None]*.9+V[:,None]*.8+(bed*.012)[:,None]
f=np.ones(N);f[-int(.35*SR):]=np.linspace(1,0,int(.35*SR));out*=f[:,None]
subprocess.run("ffmpeg -v error -y -f f64le -ar 44100 -ac 2 -i - -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 mix.wav".split(),input=out.tobytes())
