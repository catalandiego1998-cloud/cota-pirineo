"""python3 audio_voz.py VIDEO SALIDA datos.json voz.mp3 FONDO.mp3 INICIO_FONDO — voz entera delante; fondo lento muy bajo; un golpe al empezar y barridos suaves"""
import sys,json,subprocess,pathlib
A=pathlib.Path(__file__).resolve().parent.parent
v,o,dj,vz,bg,ss=sys.argv[1:7];D=json.load(open(dj));d=D['fin'];cs=D['t'][1:]
S=str(A.parent.parent)+'/.claude/skills/sound-effects/sfx/impact/fs-177242-cinematic-impact.ogg';W=str(A/'audio/barrido.mp3');n=len(cs)
fl=f"[1:a]loudnorm=I=-15:TP=-2,aresample=44100,aformat=channel_layouts=stereo,adelay={int(D['off']*1000)}:all=1[v];[2:a]loudnorm=I=-31:TP=-8,aresample=44100,aformat=channel_layouts=stereo,afade=t=in:d=0.6,afade=t=out:st={d-1.8}:d=1.8[m];[3:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.35[i];[4:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.07,asplit={n}"+''.join(f'[w{k}]' for k in range(n))+';'+';'.join(f'[w{k}]adelay={int((c-.28)*1000)}:all=1[z{k}]' for k,c in enumerate(cs))+';[v][m][i]'+''.join(f'[z{k}]' for k in range(n))+f'amix=inputs={n+3}:normalize=0:duration=longest,alimiter=limit=0.85,apad[a]'
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-i',vz,'-ss',ss,'-t',str(d),'-i',bg,'-i',S,'-i',W,'-filter_complex',fl,'-map','0:v','-map','[a]','-t',str(d),'-c:v','copy','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart',o],check=True)
