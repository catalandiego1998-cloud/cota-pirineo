import json,subprocess,os,sys
D=json.load(open('datos.json'));I=D['I'];d=D['fin'];R='/home/claude/cota-pirineo/';S=R+'.claude/skills/sound-effects/sfx/impact/';A=R+'social/animacion/audio/'
voz=os.path.exists('voz.mp3');lv=-26 if voz else -17
ins=['-i','v.mp4','-t',str(d),'-i',A+'fondo-alerta.mp3','-i',S+'fs-177242-cinematic-impact.ogg','-i',S+'fs-222517-dramatic-hit.ogg']+(['-i','voz.mp3'] if voz else [])
f='aresample=44100,aformat=channel_layouts=stereo';n=I['cuatro']
# la música se corta en seco al llegar el 28 de diciembre y vuelve con «¡Inocente!»
fl=f"[1:a]loudnorm=I={lv}:TP=-6,{f},afade=t=out:st={d-1.4}:d=1.4[m];[2:a]{f},volume=.45,asplit=2[i0][i1];[i1]adelay={int(I['atasc']*1000)}:all=1,volume=.7[j1];[3:a]{f},volume=.4,adelay={int(n*1000)}:all=1[h]"
mx='[m][i0][j1][h]';k=4
if voz:fl+=f";[4:a]loudnorm=I=-15:TP=-2,{f},adelay=120:all=1[v]";mx+='[v]';k=5
fl+=f";{mx}amix=inputs={k}:normalize=0:duration=longest,alimiter=limit=0.7:level=false,apad[a]"
subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fl,'-map','0:v','-map','[a]','-t',str(d),'-c:v','copy','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[1]],check=True)
