"""Audio del reel de paquetón: la voz (voz.mp3, si D.voz) delante y, por debajo, un viento suave, un barrido en cada cambio
de escena y un golpe grave en los impactos. Nada de tintineos. Uso: python3 audio.py events.json audio.wav"""
import json, sys, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR = 48000
ev = json.load(open(sys.argv[1])); N = int((ev['dur'] + .2) * SR); fx = np.zeros(N); V = np.zeros(N); rng = np.random.default_rng(5)
def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def put(buf, x, t, g): i = int(t * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += x * g
for e in ev['ev']:
    d = e.get('dur', 0); t = np.arange(int(d * SR)) / SR
    if e['type'] == 'voz' and os.path.exists('voz.mp3'):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voz.mp3', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
        x = np.frombuffer(raw, np.int16).astype(float) / 32768; i0 = int(e.get('desde', 0) * SR); i1 = int(e['hasta'] * SR) if 'hasta' in e else len(x)
        put(V, x[i0:i1], e['at'], 1)
    elif e['type'] == 'wind': put(fx, filt(rng.standard_normal(len(t)), 500, 'lowpass') * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.2).clip(0), e['t'], 1)
    elif e['type'] == 'thud':
        tt = np.arange(int(.35 * SR)) / SR; put(fx, np.sin(2 * np.pi * 55 * tt * (1 + .8 * np.exp(-tt / .04))) * np.exp(-tt / .09), e['t'], 2.2)
    elif e['type'] == 'whoosh': put(fx, filt(rng.standard_normal(len(t)), [250, 1800], 'bandpass') * np.sin(np.pi * t / d) ** 2, e['t'], 1.1)
rms = lambda x: np.sqrt((x[np.abs(x) > 1e-4] ** 2).mean()) if (np.abs(x) > 1e-4).any() else 0
if rms(V) > 0: fx *= rms(V) / rms(fx) * 10 ** (-16 / 20); mix = V + fx; mix *= 10 ** (-17 / 20) / rms(mix)
else: mix = fx * 10 ** (-24 / 20) / rms(fx)
mix = np.tanh(mix * 1.1) / 1.1; mix *= min(1, .89 / np.abs(mix).max())
wavfile.write(sys.argv[2], SR, (np.stack([mix, mix], 1) * 32767).astype(np.int16)); print('ok')
