"""Audio del reel: la voz de ElevenLabs ya generada (voz.mp3), un viento suave al principio y un barrido discreto en cada
movimiento de cámara. Nada más. Uso: python3 audio.py events.json audio.wav"""
import json, sys, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 48000
ev = json.load(open(sys.argv[1])); dur = ev['dur']; N = int((dur + .2) * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'voz.mp3', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
voz = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
rng = np.random.default_rng(5); fx = np.zeros(N)
def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x)
def put(buf, x, t, g):
    i = int(t * SR); x = x[: max(0, N - i)]; buf[i:i + len(x)] += x * g
at = next(e['at'] for e in ev['ev'] if e['type'] == 'voz')
V = np.zeros(N); put(V, voz, at, 1.)
for e in ev['ev']:
    if e['type'] == 'wind':
        d = e['dur']; t = np.arange(int(d * SR)) / SR; x = filt(rng.standard_normal(len(t)), 500, 'lowpass')
        put(fx, x * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.2).clip(0), e['t'], .5)
    elif e['type'] == 'whoosh':
        d = e['dur']; t = np.arange(int(d * SR)) / SR; x = filt(rng.standard_normal(len(t)), [250, 1800], 'bandpass')
        put(fx, x * np.sin(np.pi * t / d) ** 2, e['t'], .55)
# voz delante; efectos unos 18 dB por debajo de la voz
rv = np.sqrt((V[np.abs(V) > 1e-3] ** 2).mean()); rf = np.sqrt((fx[np.abs(fx) > 1e-4] ** 2).mean())
fx *= rv / rf * 10 ** (-18 / 20)
mix = V + fx
mix *= 10 ** (-17 / 20) / np.sqrt((mix[np.abs(mix) > 1e-3] ** 2).mean())
mix = np.tanh(mix * 1.1) / 1.1; mix *= min(1, .89 / np.abs(mix).max())
st = np.stack([mix, mix], 1)
wavfile.write(sys.argv[2], SR, (st * 32767).astype(np.int16)); print('ok')
