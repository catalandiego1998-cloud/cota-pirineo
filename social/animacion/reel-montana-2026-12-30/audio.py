import json,subprocess,sys
D=json.load(open('datos.json'));I=D['I'];d=D['fin'];R='/home/claude/cota-pirineo/';S=R+'.claude/skills/sound-effects/sfx/impact/';A=R+'social/animacion/audio/'
f='aresample=44100,aformat=channel_layouts=stereo';m=lambda t:int(t*1000)
fl=f"[1:a]loudnorm=I=-27:TP=-8,{f},afade=t=in:d=0.4,afade=t=out:st={d-1.8}:d=1.8[m];[2:a]{f},volume=.30,adelay={m(I['broma'])}:all=1[a1];[3:a]{f},volume=.22,adelay={m(I['paq'])}:all=1[a2];[4:a]loudnorm=I=-15:TP=-2,{f},adelay=120:all=1[v];[m][a1][a2][v]amix=inputs=4:normalize=0:duration=longest,alimiter=limit=0.7:level=false,apad[a]"
subprocess.run(['ffmpeg','-v','error','-y','-i','v.mp4','-stream_loop','-1','-i',A+sys.argv[2],'-i',S+'fs-222517-dramatic-hit.ogg','-i',S+'fs-222517-dramatic-hit.ogg','-i','voz.mp3','-filter_complex',fl,'-map','0:v','-map','[a]','-t',str(d),'-c:v','copy','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[1]],check=True)
