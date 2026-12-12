# Monta el sonido de un reel con voz en off: una frase por escena + efectos de sonido sintetizados (sin derechos de terceros).
# Uso: python3 montar_audio.py guion.json carpeta_voz salida.wav
#   carpeta_voz tiene s0.wav, s1.wav… (una frase por escena, en orden).
#   El guion trae "base" (inicios de escena con los que está diseñada la animación, y el final)
#   y "efectos": [[segundo_en_base, "pop"|"whoosh"|"teclas"|"campana"|"gota"], …].
#   Escribe en el guion "tiempos" (inicios reales de cada escena según la voz, y el final) y "audio".
import json, sys, os, subprocess, wave
import numpy as np

SR = 44100
gf, vd, out = sys.argv[1], sys.argv[2], sys.argv[3]
G = json.load(open(gf))
BASE = G['base']
n = len(BASE) - 1
rng = np.random.default_rng(5)

def leer(f):
    tmp = f + '.44k.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f, '-ac', '1', '-ar', str(SR), '-af',
                    'silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse',
                    tmp], check=True)
    with wave.open(tmp) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    os.remove(tmp)
    return a

ENTRADA, HUECO, FINAL = .45, .5, 1.6
if os.path.isfile(vd):
    # Una sola pista de voz (p. ej. de ElevenLabs) y "inicios_voz": segundo en que empieza a decirse cada escena
    # dentro de esa pista (sale de las marcas de tiempo por palabra). La voz empieza a sonar a los ENTRADA segundos.
    tmp = vd + '.44k.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', vd, '-ac', '1', '-ar', str(SR), tmp], check=True)
    with wave.open(tmp) as w:
        pista = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    os.remove(tmp)
    iv = G['inicios_voz']
    tiempos = [0.0] + [round(ENTRADA + x - .25, 3) for x in iv[1:]]
    dur = ENTRADA + G.get('fin_voz', len(pista) / SR) + FINAL
    tiempos.append(round(dur, 3))
    voz, inicios = [pista], [ENTRADA]
else:
    voz = [leer(os.path.join(vd, f's{i}.wav')) for i in range(n)]
    t, tiempos, inicios = 0.0, [], []
    for i, a in enumerate(voz):
        tiempos.append(round(t, 3)); inicios.append(t + ENTRADA)
        t += ENTRADA + len(a) / SR + (HUECO if i < n - 1 else FINAL)
    tiempos.append(round(t, 3))
    dur = t

def a_real(b):  # segundo de la animación base -> segundo real
    i = 0
    while i < n - 1 and b >= BASE[i + 1]: i += 1
    return tiempos[i] + (b - BASE[i]) * (tiempos[i + 1] - tiempos[i]) / (BASE[i + 1] - BASE[i])

def env(N, ataque, caida):
    x = np.arange(N) / SR
    return np.minimum(1, x / max(ataque, 1e-4)) * np.exp(-x / caida)

def pop():
    N = int(.09 * SR); x = np.arange(N) / SR
    f = 520 + 900 * x / x[-1]
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(N, .003, .025) * .9

def whoosh():
    N = int(.55 * SR); ruido = rng.standard_normal(N)
    # filtro paso banda que sube: suavizado móvil de distinta anchura
    o = np.zeros(N)
    for k, ancho in enumerate(np.linspace(40, 6, 10)):
        a, b = k * N // 10, (k + 1) * N // 10
        seg = np.convolve(ruido, np.ones(int(ancho)) / ancho, 'same')[a:b]
        o[a:b] = seg
    o -= np.convolve(o, np.ones(200) / 200, 'same')
    x = np.linspace(0, 1, N)
    return o * np.sin(np.pi * x) ** 2 * 2.2

def teclas(d=.95):
    N = int(d * SR); o = np.zeros(N); p = 0
    while p < N - 2000:
        M = int(.012 * SR)
        click = rng.standard_normal(M) * env(M, .0005, .003)
        click -= np.convolve(click, np.ones(8) / 8, 'same')
        o[p:p + M] += click * rng.uniform(.45, .9)
        p += int(rng.uniform(.055, .12) * SR)
    return o * .9

def campana():
    N = int(1.6 * SR); x = np.arange(N) / SR
    o = sum(a * np.sin(2 * np.pi * 1568 * r * x) * np.exp(-x / d) for r, a, d in [(1, 1, .9), (2.76, .45, .35), (5.4, .25, .18), (8.9, .1, .1)])
    return o * env(N, .002, 10) * .5

def gota():
    N = int(.12 * SR); x = np.arange(N) / SR
    f = 700 + 1600 * (x / x[-1]) ** .5
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(N, .002, .03) * .8

SFX = {'pop': (pop, .30), 'whoosh': (whoosh, .22), 'teclas': (teclas, .22), 'campana': (campana, .28), 'gota': (gota, .35)}
mix = np.zeros(int((dur + .5) * SR))
def poner(a, t, vol):
    p = int(t * SR); q = min(len(mix), p + len(a)); mix[p:q] += a[:q - p] * vol

# viento suave de fondo (hasta la escena final)
ruido = np.convolve(rng.standard_normal(len(mix)), np.ones(60) / 60, 'same')
lento = np.interp(np.arange(len(mix)), np.linspace(0, len(mix), 40), rng.uniform(.5, 1, 40))
corte = int(tiempos[n - 1] * SR)
viento = ruido * lento; viento[corte:] *= np.linspace(1, 0, len(viento) - corte) ** 4
mix += viento / (np.abs(viento).max() + 1e-9) * .05

for b, tipo in G['efectos']:
    f, vol = SFX[tipo]; poner(f(), a_real(b), vol)
for a, t0 in zip(voz, inicios):
    poner(a / (np.abs(a).max() + 1e-9) * .85, t0, 1)

mix = mix / max(1, np.abs(mix).max() / .95)
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
G['tiempos'] = tiempos
G['audio'] = os.path.relpath(os.path.abspath(out), os.path.dirname(os.path.abspath(gf)))
json.dump(G, open(gf, 'w'), ensure_ascii=False, indent=1)
print('audio', round(dur, 2), 's · escenas', tiempos)
