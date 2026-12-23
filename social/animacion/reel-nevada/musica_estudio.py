import librosa,numpy as np,soundfile as sf,subprocess
B='/home/claude/skills-revision/Vincentwei1021__video-shotcraft/assets/audio/bgm/'
SR=44100;N=int(25.2*SR);X=np.zeros(N)
import wave
def L(f):
    w=wave.open(f);c=w.getnchannels();return np.frombuffer(w.readframes(-1),np.int16).reshape(-1,c).mean(1)/32768
def s(n,t,g):
    x=L(f'../reel-hoy2/sx-{n}.wav');x=x/abs(x).max()*g;i=int(t*SR)-int(np.argmax(abs(x)));j=max(0,-i);i=max(0,i);x=x[j:][:N-i];X[i:i+len(x)]+=x
for t in(2.45,15.4,21.4):s('whoosh',t,.13)
for n,a,b in(('house-vibez',58,70),('cat-walk',26,36)):
    y,sr=librosa.load(B+n+'.mp3',sr=22050);_,bt=librosa.beat.beat_track(y=y,sr=sr,units='time');p=np.polyfit(np.arange(len(bt)),bt,1);bpm=60/p[0];bpm=round(bpm)
    # rejilla fina: fase que maximiza la energía grave en el golpe
    lo=librosa.effects.preemphasis(y,coef=-.95);e=librosa.onset.onset_strength(y=lo,sr=sr,hop_length=256,fmax=200);tt=librosa.frames_to_time(np.arange(len(e)),sr=sr,hop_length=256);P=60/bpm
    fs=np.linspace(0,P,60,endpoint=False);ph=max(fs,key=lambda f:np.interp(np.arange(a-10+f-((a-10)%P)*0,b+15,P),tt,e).sum())
    g=np.arange(a-10+ph,b,P);g=g[g>=a]
    en=lambda t0,t1:np.sqrt((y[int(t0*sr):int(t1*sr)]**2).mean())
    d=max(g,key=lambda t:en(t,t+2*P)/ (en(t-2*P,t)+.01));k=120/bpm;print(n,bpm,'golpe',d,'ritmo x',k)
    ini=d-2.5*k;subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{ini:.4f}','-t',str(25.4*k+.5),'-i',B+n+'.mp3','-af',f'atempo={k:.5f}','-ar',str(SR),'-ac','2','t.wav'],check=True)
    m,_=sf.read('t.wav');m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N];m=m/abs(m).max()*.8;f=int(1.3*SR);m[-f:]*=np.linspace(1,0,f)[:,None]**1.5;m[:2000]*=np.linspace(0,1,2000)[:,None]
    o=m+X[:,None];sf.write('mx.wav',o/abs(o).max()*.95,SR)
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i','l.txt','-i','mx.wav','-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',f'musica-{n}.mp4'],check=True)
