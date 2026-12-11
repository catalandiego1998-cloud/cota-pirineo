# Música de fondo para los reels: base electrónica sencilla, compuesta por código (sin derechos de terceros).
# Uso: python3 musica.py salida.wav duracion_s bpm golpes   (golpes = segundos de los cambios fuertes, separados por comas;
# el ritmo completo va del primer golpe al último, con una subida antes de cada golpe intermedio)
import numpy as np, wave, sys

SR = 44100
DUR = float(sys.argv[2])
BPM = float(sys.argv[3])
HITS = [float(x) for x in sys.argv[4].split(',')]
A, Z = HITS[0], HITS[-1]
B = 60 / BPM                      # beat = 0.5 s
N = int(SR * DUR)
SEMILLA = int(sys.argv[5]) if len(sys.argv) > 5 else 3          # cada semilla da una canción distinta
rng = np.random.default_rng(SEMILLA)
V = np.random.default_rng(SEMILLA + 1000)
PROG = [  # progresiones (acordes como notas MIDI de la tríada, raíz del bajo)
    ([[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], [45, 41, 48, 43]),   # Am F C G
    ([[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], [48, 43, 45, 41]),   # C G Am F
    ([[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]], [50, 46, 53, 48]),   # Dm Bb F C
    ([[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], [40, 48, 43, 50]),   # Em C G D
    ([[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53]], [41, 48, 50, 46])]   # F C Dm Bb
ARPS = [[0, 1, 2, 1], [0, 2, 1, 2], [2, 1, 0, 1], [0, 1, 2, 0], [0, 0, 2, 1]]
chords, roots = PROG[V.integers(len(PROG))]
FIJA = len(sys.argv) <= 5      # sin semilla: siempre la misma canción (la del primer reel)
TR = 0 if FIJA else int(V.integers(-2, 3)); chords = [[m + TR for m in c] for c in chords]; roots = [r + TR for r in roots]
ARP = ARPS[0] if FIJA else ARPS[V.integers(len(ARPS))]
BAJO_OCT = True if FIJA else bool(V.integers(2))        # bajo saltando de octava o fijo
HAT_ABIERTO = True if FIJA else bool(V.integers(2))     # charles abierto en contratiempo o todo cerrado
PLUCK_DEC = 9.0 if FIJA else float(V.uniform(6, 12))
if FIJA: chords, roots = PROG[0]

def t_(d): return np.arange(int(SR * d)) / SR
def add(buf, x, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(x))
    if i < N: buf[i:j] += g * x[:j - i]
def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x): return np.diff(x, prepend=0)
def note(m): return 440 * 2 ** ((m - 69) / 12)

def kick():
    t = t_(0.4); f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) + 0.3 * np.exp(-t * 300) * rng.standard_normal(len(t)) * 0.2
def clap():
    t = t_(0.25); n = rng.standard_normal(len(t))
    env = np.exp(-t * 18) * (1 + 0.6 * np.exp(-((t - 0.012) ** 2) / 1e-5))
    return hp(hp(n)) * env * 0.35
def hat(open_=False):
    t = t_(0.25 if open_ else 0.05); n = hp(hp(rng.standard_normal(len(t))))
    return n * np.exp(-t * (12 if open_ else 80)) * 0.12
def saw(f, d, det=0.0):
    t = t_(d); x = 0
    for k in (-det, 0, det):
        ph = (t * f * (1 + k)) % 1; x = x + (2 * ph - 1)
    return x / 3
def pluck(f, d=0.35):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * PLUCK_DEC)


drums = np.zeros(N); bass = np.zeros(N); pad = np.zeros(N); lead = np.zeros(N); fx = np.zeros(N)
bars = int(DUR / (4 * B)) + 1
for bar in range(bars):
    t0 = bar * 4 * B; ch = chords[bar % 4]; r = roots[bar % 4]
    # pad: whole bar, soft attack
    p = sum(saw(note(m), 4 * B, 0.004) for m in ch) / 3
    env = np.minimum(1, t_(4 * B) / 0.25) * np.minimum(1, (4 * B - t_(4 * B)) / 0.1 + 0.0)
    add(pad, onepole_lp(p * env, 1800), t0)
    for s in range(16):                               # 16ths
        ts = t0 + s * B / 4
        if ts >= DUR: break
        if ts < Z:
            arp = ch[ARP[s % 4]] + 12 + (12 if s % 8 >= 6 else 0)
            add(lead, pluck(note(arp)), ts, 0.22 if ts >= A else 0.16)
    for e in range(8):                                # 8ths
        te = t0 + e * B / 2
        if te >= DUR: break
        if A <= te < Z:
            m = r + (12 if e % 2 and BAJO_OCT else 0)
            b = saw(note(m), B / 2 * 0.9); b *= np.exp(-t_(B / 2 * 0.9) * 6)
            add(bass, onepole_lp(b, 700), te, 0.55)
            add(drums, hat(open_=(e % 2 == 1 and HAT_ABIERTO)), te, 1.0)
    for k in range(4):                                # beats
        tb = t0 + k * B
        if A <= tb < Z:
            add(drums, kick(), tb, 0.95)
            if k in (1, 3): add(drums, clap(), tb, 1.0)

# riser into the paquetón drop (9 -> 10 s)
tr = t_(1.2); nz = rng.standard_normal(len(tr))
cut = 200 + 6000 * (tr / 1.2) ** 2
riser = np.empty_like(nz); s = 0.0
for i, v in enumerate(nz):
    a = np.exp(-2 * np.pi * cut[i] / SR); s = (1 - a) * v + a * s; riser[i] = v - s
for h in HITS[1:-1]: add(fx, riser * (tr / 1.2) ** 2 * 0.35, h - 1.2)
# impacts: 0 s, 2 s, 10 s, 14 s
for at, g in [(h, 0.9) for h in HITS]:
    t = t_(2.0); crash = hp(rng.standard_normal(len(t))) * np.exp(-t * 2.2) * 0.18
    add(fx, crash, at, g); add(fx, kick(), at, 1.0 * g)
# final chord tail after 14 s
add(pad, onepole_lp(sum(saw(note(m), 3.6, .004) for m in [57, 60, 64, 69]) / 4 * np.exp(-t_(3.6) * 0.8), 2200), Z, 1.2)

# sidechain pump on pad and bass
pump = np.ones(N)
for k in range(int(DUR / B)):
    tb = k * B
    if A <= tb < Z:
        i = int(tb * SR); L = int(0.3 * SR); j = min(N, i + L)
        pump[i:j] = np.minimum(pump[i:j], 0.35 + 0.65 * (np.arange(j - i) / L) ** 0.6)

mix = drums + bass * pump + pad * pump * 0.55 + lead + fx
fade = np.ones(N); fs = int(1.2 * SR); fade[-fs:] = np.linspace(1, 0, fs)
mix = np.tanh(mix * 1.2) * fade
mix /= np.max(np.abs(mix)) * 1.05
st = np.stack([mix, mix], axis=1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
