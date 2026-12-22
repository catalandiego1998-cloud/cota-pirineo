import numpy as np,wave
SR=44100;N=int(26.6*SR)
def L(f,mono=True):
    w=wave.open(f);c=w.getnchannels();a=np.frombuffer(w.readframes(-1),np.int16).reshape(-1,c)/32768;return a.mean(1) if mono else a
m=L('mus.wav',False);m=np.repeat(m,2,1) if m.shape[1]==1 else m;m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N].copy()
v=L('voz.wav');W=np.zeros(N)
i=int(.38*SR);W[i:i+len(v)]=v[:N-i]   # la voz va entera, sin cortes
W*=.16/np.sqrt((W[abs(W)>.02]**2).mean())
e=np.convolve(abs(W),np.ones(4410)/4410,'same');d=1-.66*np.clip(e/.03,0,1);d=np.convolve(d,np.ones(6615)/6615,'same')
m*=.105/np.sqrt((m**2).mean());m*=d[:,None]
X=np.zeros(N)
def s(n,t,g,pico=False):
    x=L(f'sx-{n}.wav');x=x/abs(x).max()*g;i=int((t-(np.argmax(abs(x))/SR if pico else 0))*SR);j=max(0,-i);i=max(0,i);x=x[j:];X[i:i+len(x)]+=x[:N-i]
for t,g in((1.85,.18),(3.75,.11),(8.72,.13),(18.4,.15),(20.15,.1)):s('whoosh' if g>.14 else 'fs-683101-quick-woosh',t,g,True)
for t in(4.74,5.08,5.46,6.14,8.42):s('click',t,.24)
for t in(20.16,21.64):s('pop',t,.14)
for t in(12.12,12.66,13.16):s('fs-683101-quick-woosh',t,.06,True)
for t in(17.3,17.6,17.9):s('tick',t,.1)
o=m+(W+X)[:,None];o[-int(.7*SR):]*=np.linspace(1,0,int(.7*SR))[:,None];o=np.clip(o/max(1,abs(o).max()/.97),-1,1)
w=wave.open('mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype(np.int16).tobytes())
