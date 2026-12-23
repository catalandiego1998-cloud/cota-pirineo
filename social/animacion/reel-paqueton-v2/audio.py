import sys,subprocess
v,o,m,d,cs=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),[float(x) for x in sys.argv[5].split(',')]
f,k,g={'epica':('/home/claude/musica-libre/Epic Blockbuster 2.mp3',1.0004,17.62),'house':('/home/claude/skills-revision/Vincentwei1021__video-shotcraft/assets/audio/bgm/house-vibez.mp3',120/122,63.41803)}[m]
w='/home/claude/reel-hoy2/sx-whoosh.wav';n=len(cs)
fl=f'[1:a]atempo={k:.5f},afade=t=out:st={d-1.4}:d=1.4,volume=.85[m];[2:a]volume=.22,asplit={n}'+''.join(f'[w{i}]' for i in range(n))+';'+';'.join(f'[w{i}]adelay={int((c-.28)*1000)}:all=1[z{i}]' for i,c in enumerate(cs))+';[m]'+''.join(f'[z{i}]' for i in range(n))+f'amix=inputs={n+1}:normalize=0,loudnorm=I=-14:TP=-1.5[a]'
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-ss',f'{g-2.5*k:.4f}','-t',str(d*k+.3),'-i',f,'-i',w,'-filter_complex',fl,'-map','0:v','-map','[a]','-t',str(d),'-c:v','copy','-ar','44100','-ac','2','-c:a','aac','-b:a','192k','-movflags','+faststart',o],check=True)
