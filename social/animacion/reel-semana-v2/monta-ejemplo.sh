set -e
cd CARPETA_DE_TRABAJO; python3 prepara28.py candanchu; export DATOS=datos28.json
N=$(python3 -c "import json;print(int(json.load(open('datos28.json'))['fin']*30))"); M=$((N/2)); C=$(python3 -c "import json;print(','.join(map(str,json.load(open('datos28.json'))['t'][1:])))")
python3 render.py v a.mp4 0 $M $C & python3 render.py v b.mp4 $M $N $C & wait
printf "file a.mp4\nfile b.mp4\n">l.txt; ffmpeg -y -loglevel error -f concat -i l.txt -c copy v.mp4
A=RAIZ_DEL_REPO/social/animacion; python3 $A/reel-semana-v2/audio_voz.py v.mp4 cota-pirineo-lunes-28.mp4 datos28.json voz.mp3 $A/audio/fondo-calma.mp3 0
ffprobe -v error -show_entries format=duration,size -of csv=p=0 cota-pirineo-lunes-28.mp4
