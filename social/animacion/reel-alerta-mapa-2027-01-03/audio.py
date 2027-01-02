import json,subprocess,sys
D=json.load(open('datos.json'));I=D['I'];d=D['fin'];R='/home/claude/cota-pirineo/';X=R+'.claude/skills/sound-effects/sfx/';A=R+'social/animacion/audio/'
f='aresample=44100,aformat=channel_layouts=stereo';m=lambda t:int(max(0,t)*1000)
ev=[(I['paq'],'h',.26),(I['cua'],'h',.2),(I['ses'],'h',.24),(I['choca']+.1,'h',.3),(I['sab']-.45,'w',.14),(I['mol']-.2,'w',.1),(I['cerd']+.1,'w',.07),(I['act']-.2,'w',.1)]
nh=sum(e[1]=='h' for e in ev);nw=len(ev)-nh
fl=f"[1:a]loudnorm=I=-27:TP=-8,{f},afade=t=in:d=0.2,afade=t=out:st={d-1.8}:d=1.8[m];[2:a]loudnorm=I=-15:TP=-2,{f},adelay=120:all=1[v];[3:a]{f},asplit={nh}"+''.join(f'[h{i}]' for i in range(nh))+f";[4:a]{f},asplit={nw}"+''.join(f'[w{i}]' for i in range(nw))+';'
c={'h':0,'w':0};o=''
for t,k,v in ev:
    n=c[k];c[k]+=1;fl+=f"[{k}{n}]volume={v},adelay={m(t)}:all=1[{k}o{n}];";o+=f'[{k}o{n}]'
fl+=f"[m]{o}[v]amix=inputs={len(ev)+2}:normalize=0:duration=longest,alimiter=limit=0.7:level=false,apad[a]"
subprocess.run(['ffmpeg','-v','error','-y','-i','v.mp4','-stream_loop','-1','-i',A+sys.argv[2],'-i','voz.mp3','-i',X+'impact/fs-222517-dramatic-hit.ogg','-i',X+'whoosh/fs-683101-quick-woosh.ogg','-filter_complex',fl,'-map','0:v','-map','[a]','-t',str(d),'-c:v','copy','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[1]],check=True)
