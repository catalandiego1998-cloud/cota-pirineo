set -e
cd /home/claude/modelos2; N=$(python3 -c "import json;print(int(json.load(open('datos.json'))['fin']*30))"); M=$((N/2))
python3 render.py v a.mp4 0 $M 3.85,8.0,11.9,15.95 & python3 render.py v b.mp4 $M $N 3.85,8.0,11.9,15.95 & wait
printf "file a.mp4\nfile b.mp4\n">l.txt; ffmpeg -y -loglevel error -f concat -i l.txt -c copy v.mp4; python3 audio.py cota-pirineo-modelos.mp4 fondo-calma.mp3
