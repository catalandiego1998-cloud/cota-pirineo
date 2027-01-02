set -e
cd /home/claude/alerta; N=$(python3 -c "import json;print(int(json.load(open('datos.json'))['fin']*30))"); M=$((N/2)); C=3.65,11.5,26.1
python3 render.py v a.mp4 0 $M $C & python3 render.py v b.mp4 $M $N $C & wait
printf "file a.mp4\nfile b.mp4\n">l.txt; ffmpeg -y -loglevel error -f concat -i l.txt -c copy v.mp4; python3 audio.py cota-pirineo-alerta.mp4 fondo-alerta.mp3
