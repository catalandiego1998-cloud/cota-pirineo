"""Añade voz en off y subtítulos a un reel ya renderizado (reel del lunes y, más adelante, el del jueves).
Uso: python3 voz_reel.py reel.mp4 voz.mp3 words.json frases.txt salida.mp4
 - words.json: transcripción de ElevenLabs Scribe ({"words": [{"text","start","end","type"}]} o la lista).
 - frases.txt: el guion de la voz tal como debe salir en los subtítulos (cifras en número: «60 centímetros»).
El vídeo se alarga (último fotograma congelado) si la voz dura más; la música del reel queda de fondo, bajita.
Subtítulos (Diego, 13/12/2026): palabra a palabra, la que suena en amarillo, en grupos de hasta 4, hacia y = 1430 px."""
import json, re, subprocess, sys, unicodedata, os, tempfile

reel, voz, wj, frases_f, salida = sys.argv[1:6]
norm = lambda x: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', x.lower()).encode('ascii', 'ignore').decode())
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())

guion = open(frases_f, encoding='utf-8').read().split()
d = json.load(open(wj, encoding='utf-8')); ws = d['words'] if isinstance(d, dict) else d
ws = [w for w in ws if w.get('type', 'word') == 'word']
pal, k = [], 0
for i, g in enumerate(guion):                       # mismo emparejado que reel-paqueton/palabras.py
    if k >= len(ws): break
    if re.search(r'\d', g):                          # «60» que la voz dice «sesenta»: junta palabras hasta la siguiente del guion
        nxt = norm(guion[i + 1]) if i + 1 < len(guion) else None; a = k
        while k < len(ws) and (k == a or norm(ws[k]['text']) != nxt): k += 1
        pal.append([g, ws[a]['start'], ws[k - 1]['end']])
    else:
        j = next((j for j in range(k, min(k + 4, len(ws))) if norm(ws[j]['text']) == norm(g)), k)
        pal.append([g, ws[j]['start'], ws[j]['end']]); k = j + 1

# grupos de hasta 4 palabras, cortando en fin de frase
grupos, g = [], []
for p in pal:
    g.append(p)
    if len(g) == 4 or p[0][-1:] in '.!?:;':
        grupos.append(g); g = []
if g: grupos.append(g)

t = lambda s: f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
esc = lambda s: s.replace('{', '(').replace('}', ')')
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: S,Inter Display,72,&H00FFFFFF,&H00FFFFFF,&H00301A0B,&H99000000,-1,0,0,0,100,100,0,0,1,7,0,2,80,80,430,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for gi, g in enumerate(grupos):
    fin_g = grupos[gi + 1][0][1] if gi + 1 < len(grupos) else g[-1][2] + 0.6
    for wi, (w, a, b) in enumerate(g):
        fin = g[wi + 1][1] if wi + 1 < len(g) else fin_g
        txt = ' '.join(('{\\c&H2CD3FF&}' + esc(x) + '{\\c&HFFFFFF&}') if xi == wi else esc(x) for xi, (x, _, _) in enumerate(g))
        ass.append(f"Dialogue: 0,{t(a)},{t(max(fin, a + 0.05))},S,,0,0,0,,{txt}")

tmp = tempfile.mkdtemp()
subs = os.path.join(tmp, 's.ass'); open(subs, 'w', encoding='utf-8').write('\n'.join(ass) + '\n')
INICIO = 0.4                                            # la voz entra a los 0,4 s
vd, ad = dur(reel), dur(voz)
T = max(vd, INICIO + ad + 0.9)
filtro = (f"[0:v]tpad=stop_mode=clone:stop_duration={T - vd + 0.1:.2f},subtitles={subs}[v];"
          f"[0:a]apad,volume=0.22[m];[1:a]adelay={int(INICIO * 1000)}|{int(INICIO * 1000)},apad[vz];"
          f"[m][vz]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
# los tiempos de los subtítulos van desplazados lo mismo que la voz
if INICIO:
    txt = open(subs, encoding='utf-8').read()
    txt = re.sub(r'(\d+):(\d\d):(\d\d\.\d\d)', lambda m: t(int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]) + INICIO), txt)
    open(subs, 'w', encoding='utf-8').write(txt)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', reel, '-i', voz, '-filter_complex', filtro, '-map', '[v]', '-map', '[a]',
                '-t', f'{T:.2f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', salida], check=True)
print(f'{len(pal)} palabras de {len(guion)}; vídeo {T:.1f} s')
