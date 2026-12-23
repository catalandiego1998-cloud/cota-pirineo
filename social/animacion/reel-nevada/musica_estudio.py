"""python3 musica_estudio.py VIDEO_SIN_AUDIO.mp4 SALIDA.mp4 DURACION CORTES
«House Vibez» (Lily J, Mixkit 745, licencia gratuita para redes), a 120 bpm y con su golpe en el primer corte (2,5 s)."""
import sys,subprocess,os
v,o,d,c=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]
m='/tmp/vs/assets/audio/bgm/house-vibez.mp3'   # no se guarda en nuestro repositorio: se baja al usarla
if not os.path.exists(m):subprocess.run(['git','clone','-q','--depth','1','https://github.com/Vincentwei1021/video-shotcraft','/tmp/vs'],check=True)
k=120/122;ini=63.41803-2.5*k
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-ss',f'{ini:.4f}','-t',str(d*k+.3),'-i',m,'-filter_complex',f'[1:a]atempo={k:.5f},afade=t=out:st={d-1.3}:d=1.3,loudnorm=I=-14:TP=-1.5[a]','-map','0:v','-map','[a]','-t',str(d),'-c:v','copy','-ar','44100','-ac','2','-c:a','aac','-b:a','192k','-movflags','+faststart',o],check=True)
