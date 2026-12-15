"""Crea palabras.js para los subtítulos a partir de la transcripción de la voz (words de ElevenLabs Scribe) y del guion
de datos.js (D.frases, con las cifras en número). Lo que la voz dice en letra («ciento trece») se junta en la palabra con
número del guion («113»). Uso: python3 palabras.py words.json   (lee datos.js de esta carpeta y escribe palabras.js)"""
import json, re, sys, unicodedata
norm = lambda x: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', x.lower()).encode('ascii', 'ignore').decode())
src = open('datos.js', encoding='utf-8').read()
frases = re.findall(r"'((?:[^'\\]|\\.)*)'", src[src.index('frases: ['):])
guion = ' '.join(frases).split()
d = json.load(open(sys.argv[1], encoding='utf-8')); ws = d['words'] if isinstance(d, dict) else d
ws = [w for w in ws if w.get('type', 'word') == 'word']
out, k = [], 0
for i, g in enumerate(guion):
    if k >= len(ws): break
    if re.search(r'\d', g):   # cifra: consumir palabras hasta la siguiente palabra del guion
        nxt = norm(guion[i + 1]) if i + 1 < len(guion) else None; a = k
        while k < len(ws) and (k == a or norm(ws[k]['text']) != nxt): k += 1
        out.append([g, ws[a]['start'], ws[k - 1]['end']])
    else:
        # la palabra del guion tiene que coincidir; si no, se busca unas posiciones más adelante
        j = next((j for j in range(k, min(k + 4, len(ws))) if norm(ws[j]['text']) == norm(g)), k)
        out.append([g, ws[j]['start'], ws[j]['end']]); k = j + 1
open('palabras.js', 'w', encoding='utf-8').write('export const PALABRAS = ' + json.dumps([[a, round(b, 3), round(c, 3)] for a, b, c in out], ensure_ascii=False) + ';\n')
print(len(out), 'palabras;', 'faltan' if len(out) < len(guion) else 'completo')
