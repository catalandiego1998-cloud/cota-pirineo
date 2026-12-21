#!/usr/bin/env python3
"""Publica en @cotapirineo directamente en Instagram (sin Metricool), a través del puente /api/publicar de la web.

Pasos de una publicación:
  1. python3 -I social/auto/publicar.py jpg CARPETA            -> convierte los PNG de la carpeta a JPEG (Meta no acepta PNG)
  2. git add + commit + push                                   -> los archivos tienen que estar publicados en la web
  3. IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py TIPO ARCHIVO [ARCHIVO…] --texto-archivo texto.txt [--portada-ms 2800]
       TIPO: imagen | carrusel | reel | historia
     Espera a que la web sirva los archivos, prepara el contenedor en Meta, espera a que lo procese y publica.
     Escribe una línea JSON con {ok, publicacion, enlace} o {ok: false, error}. Sale con código 0 solo si se ha publicado.
     --ensayo: lo hace todo menos el último paso (deja el contenedor preparado, sin publicar).
     --a-las "AAAA-MM-DD HH:MM" (hora de Madrid) --ref NOMBRE: no publica ahora, la deja en la cola y el reloj
       de la web la publica a esa hora (con margen de 1-2 minutos). La ref evita meter dos veces la misma pieza.

  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py cola          -> piezas en la cola y su estado
  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py cancelar ID   -> cancela una pieza que aún no ha salido

  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py estado     -> cuenta, cupo y si el token puede publicar
  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py ultimas    -> últimas publicaciones

Nunca reintenta la publicación a ciegas: si el último paso falla, mira `ultimas` antes de volver a lanzar.
"""
import json, os, subprocess, sys, time, urllib.request, urllib.error

BASE = 'https://cotapirineo.pages.dev'
RAIZ = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()


def salir(d, codigo):
    print(json.dumps(d, ensure_ascii=False)); sys.exit(codigo)


def api(ruta, datos=None):
    clave = os.environ.get('IG_PUBLICAR_CLAVE')
    if not clave: salir({'ok': False, 'error': 'Falta IG_PUBLICAR_CLAVE'}, 2)
    req = urllib.request.Request(BASE + '/api/publicar/' + ruta, method='POST' if datos is not None else 'GET',
                                 data=json.dumps(datos).encode() if datos is not None else None,
                                 headers={'x-clave': clave, 'content-type': 'application/json', 'user-agent': 'cota-publicar'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        try: return e.code, json.loads(e.read())
        except Exception: return e.code, {'error': f'HTTP {e.code}'}


def url_de(archivo):
    p = os.path.relpath(os.path.abspath(archivo), RAIZ).replace(os.sep, '/')
    if not p.startswith('social/'): salir({'ok': False, 'error': f'{archivo} no está dentro de social/'}, 2)
    return BASE + '/' + urllib.request.quote(p)


def esperar_web(url, tam, minutos=10):
    fin = time.time() + minutos * 60
    while time.time() < fin:
        try:
            with urllib.request.urlopen(urllib.request.Request(url, method='HEAD', headers={'user-agent': 'cota-publicar'}), timeout=30) as r:
                if r.status == 200 and int(r.headers.get('content-length') or tam) == tam: return True
        except Exception: pass
        time.sleep(20)
    return False


def jpg(carpeta):
    from PIL import Image
    hechos = []
    for f in sorted(os.listdir(carpeta)):
        if f.lower().endswith('.png'):
            o = os.path.join(carpeta, f[:-4] + '.jpg')
            Image.open(os.path.join(carpeta, f)).convert('RGB').save(o, quality=92, optimize=False)
            hechos.append(o)
    salir({'ok': True, 'jpg': hechos}, 0)


def main():
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(2)
    if a[0] == 'jpg': jpg(a[1])
    if a[0] in ('estado', 'ultimas', 'cola'):
        s, d = api(a[0]); salir(d, 0 if s == 200 else 1)
    if a[0] == 'cancelar':
        s, d = api('cancelar', {'id': a[1]}); salir(d, 0 if s == 200 else 1)
    tipo, resto = a[0], a[1:]
    texto, portada, ensayo, archivos, a_las, ref = '', None, False, [], None, ''

    i = 0
    while i < len(resto):
        x = resto[i]
        if x == '--texto-archivo': texto = open(resto[i + 1], encoding='utf-8').read().strip(); i += 2
        elif x == '--portada-ms': portada = int(resto[i + 1]); i += 2
        elif x == '--ensayo': ensayo = True; i += 1
        elif x == '--a-las': a_las = resto[i + 1]; i += 2
        elif x == '--ref': ref = resto[i + 1]; i += 2
        else: archivos.append(x); i += 1
    if tipo not in ('imagen', 'carrusel', 'reel', 'historia') or not archivos: print(__doc__); sys.exit(2)
    for f in archivos:
        if not os.path.isfile(f): salir({'ok': False, 'error': f'No existe {f}'}, 2)
        if f.lower().endswith('.png'): salir({'ok': False, 'error': f'{f} es PNG: conviértelo con «publicar.py jpg CARPETA» y súbelo'}, 2)
    urls = [url_de(f) for f in archivos]
    for f, u in zip(archivos, urls):
        if not esperar_web(u, os.path.getsize(f)): salir({'ok': False, 'error': f'La web no sirve todavía {u} (¿hiciste push?)'}, 1)
    if a_las:
        from datetime import datetime
        from zoneinfo import ZoneInfo
        try: cuando = datetime.strptime(a_las, '%Y-%m-%d %H:%M').replace(tzinfo=ZoneInfo('Europe/Madrid'))
        except ValueError: salir({'ok': False, 'error': 'Formato de --a-las: "AAAA-MM-DD HH:MM"'}, 2)
        s, d = api('programar', {'tipo': tipo, 'medios': urls, 'texto': texto, 'portada_ms': portada, 'cuando': cuando.isoformat(), 'ref': ref})
        salir({'ok': s == 200, 'programado': True, **d}, 0 if s == 200 else 1)
    s, d = api('preparar', {'tipo': tipo, 'medios': urls, 'texto': texto, 'portada_ms': portada})
    if s != 200: salir({'ok': False, 'paso': 'preparar', **d}, 1)
    c = d['contenedor']
    fin = time.time() + 15 * 60
    while True:
        s, e = api('contenedor?id=' + c)
        est = e.get('estado')
        if est == 'FINISHED': break
        if est in ('ERROR', 'EXPIRED') or s != 200 or time.time() > fin:
            salir({'ok': False, 'paso': 'procesar', 'contenedor': c, **e}, 1)
        time.sleep(10)
    if ensayo: salir({'ok': True, 'ensayo': True, 'contenedor': c, 'nota': 'Preparado en Meta, sin publicar'}, 0)
    s, d = api('publicar', {'contenedor': c, 'texto': texto})
    salir({'ok': s == 200, 'contenedor': c, **d}, 0 if s == 200 else 1)


if __name__ == '__main__':
    main()
