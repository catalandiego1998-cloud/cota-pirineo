import numpy as np,wave
SR=44100;N=int(25.2*SR)
def L(f):
    w=wave.open(f);c=w.getnchannels();return np.frombuffer(w.readframes(-1),np.int16).reshape(-1,c).mean(1)/32768
m=L('mus11.wav');m=np.pad(m,(0,max(0,N-len(m))))[:N];X=np.zeros(N)
def s(n,t,g):
    x=L(f'../reel-hoy2/sx-{n}.wav');x=x/abs(x).max()*g;i=int(t*SR)-int(np.argmax(abs(x)));j=max(0,-i);i=max(0,i);x=x[j:][:N-i];X[i:i+len(x)]+=x
for t in(2.45,15.4,21.4):s('whoosh',t,.22)
for t in(5.45,7.45,9.45,11.45,13.45):s('fs-683101-quick-woosh',t,.10)
o=m*.8+X;o=o/abs(o).max()*.9
w=wave.open('mix.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32767).astype(np.int16).tobytes())
