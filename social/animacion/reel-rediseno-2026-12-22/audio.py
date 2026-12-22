import numpy as np,wave
SR=44100;N=int(27.8*SR)
def L(f,mono=True):
    w=wave.open(f);c=w.getnchannels();a=np.frombuffer(w.readframes(-1),np.int16).reshape(-1,c)/32768;return a.mean(1) if mono else a
m=L('mus.wav',False);m=np.repeat(m,2,1) if m.shape[1]==1 else m;m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N].copy()
v=L('voz.wav');W=np.zeros(N)
SEG=[(0,1.62,.35),(1.70,5.50,2.14),(5.52,8.70,6.07),(8.70,11.38,9.44),(11.38,13.10,12.33),(13.10,14.41,14.24),(14.41,17.95,15.83),(18.0,19.61,19.62),(19.61,24.03,21.48)]
for a,b,t in SEG:
    x=v[int(a*SR):int(b*SR)].copy();k=int(.012*SR);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(t*SR);W[i:i+len(x)]+=x[:N-i]
W*=.16/np.sqrt((W[abs(W)>.02]**2).mean())
e=np.convolve(abs(W),np.ones(4410)/4410,'same');d=1-.66*np.clip(e/.03,0,1);d=np.convolve(d,np.ones(6615)/6615,'same')
m*=.105/np.sqrt((m**2).mean());m*=d[:,None]
X=np.zeros(N)
def s(n,t,g,pico=False):
    x=L(f'sx-{n}.wav');x=x/abs(x).max()*g;i=int((t-(np.argmax(abs(x))/SR if pico else 0))*SR);j=max(0,-i);i=max(0,i);x=x[j:];X[i:i+len(x)]+=x[:N-i]
for t,g in((1.95,.2),(2.5,.1),(4.45,.12),(6.25,.2),(9.2,.2),(12.25,.2),(14.2,.18),(15.82,.18),(19.75,.2),(21.6,.16)):s('whoosh' if g>.13 else 'fs-683101-quick-woosh',t,g,True)
for t in(14.34,14.58,14.82,16.08,16.82,17.62,23.14):s('pop',t,.13)
s('click',8.62,.28)
for i in range(3):s('tick',4.85+i*.3,.09)
for i in range(17):s('tick',6.26+i*.052,.045)
s('impact',19.86,.15,True)
o=m+(W+X)[:,None];o[-int(.7*SR):]*=np.linspace(1,0,int(.7*SR))[:,None];o=np.clip(o/max(1,abs(o).max()/.97),-1,1)
w=wave.open('mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype(np.int16).tobytes())
