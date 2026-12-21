#!/usr/bin/env python3
"""Publica en @cotapirineo directamente en Instagram (sin Metricool), a través del puente /api/publicar de la web.

Pasos de una publicación:
  1. python3 -I social/auto/publicar.py jpg CARPETA            -> convierte los PNG de la carpeta a JPEG (Meta no acepta PNG)
  2. IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py TIPO ARCHIVO [ARCHIVO…] --texto-archivo texto.txt [--portada-ms 2800]
       TIPO: imagen | carrusel | reel | historia
     Sube los archivos al almacenamiento R2 de la web (/medios/publicaciones/<carpeta>/<archivo>; se borran solos a los 30 días),
     prepara el contenedor en Meta, espera a que lo procese y publica. No hace falta hacer push del archivo para publicarlo
     (los vídeos ya NO se suben al repositorio; las imágenes sí, para el historial).
     --desde-web: en vez de subirlos a R2, usa los que sirve la web en /social/… (hay que haber hecho push antes).
     Escribe una línea JSON con {ok, publicacion, enlace} o {ok: false, error}. Sale con código 0 solo si se ha publicado.
     --ensayo: lo hace todo menos el último paso (deja el contenedor preparado, sin publicar).
     --a-las "AAAA-MM-DD HH:MM" (hora de Madrid) --ref NOMBRE: no publica ahora, la deja en la cola y el reloj
       de la web la publica a esa hora (con margen de 1-2 minutos). La ref evita meter dos veces la misma pieza.

  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py cola          -> piezas en la cola y su estado
  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py cancelar ID   -> cancela una pieza que aún no ha salido
  IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py pausa si|no   -> parada de emergencia: con «si» no sale nada hasta poner «no»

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


def subir(archivo):
    carpeta = os.path.basename(os.path.dirname(os.path.abspath(archivo))).lower()
    clave = f'publicaciones/{carpeta}/{os.path.basename(archivo).lower()}'
    with open(archivo, 'rb') as f: datos = f.read()
    req = urllib.request.Request(BASE + '/api/medios/' + urllib.request.quote(clave), method='PUT', data=datos,
                                 headers={'x-clave': os.environ.get('IG_PUBLICAR_CLAVE', ''), 'content-type': 'application/octet-stream', 'user-agent': 'cota-publicar'})
    for intento in range(3):
        try:
            with urllib.request.urlopen(req, timeout=300) as r: return json.loads(r.read())['url']
        except urllib.error.HTTPError as e:
            if e.code < 500: salir({'ok': False, 'paso': 'subir', 'archivo': archivo, 'error': e.read().decode(errors='replace')[:300]}, 1)
        except Exception: pass
        time.sleep(10)
    salir({'ok': False, 'paso': 'subir', 'archivo': archivo, 'error': 'No se ha podido subir a R2'}, 1)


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
    if a[0] == 'pausa':
        s, d = api('pausa', {'activa': a[1] == 'si'}); salir(d, 0 if s == 200 else 1)
    if a[0] == 'cancelar':
        s, d = api('cancelar', {'id': a[1]}); salir(d, 0 if s == 200 else 1)
    tipo, resto = a[0], a[1:]
    texto, portada, ensayo, archivos, a_las, ref, desde_web = '', None, False, [], None, '', False

    i = 0
    while i < len(resto):
        x = resto[i]
        if x == '--texto-archivo': texto = open(resto[i + 1], encoding='utf-8').read().strip(); i += 2
        elif x == '--portada-ms': portada = int(resto[i + 1]); i += 2
        elif x == '--ensayo': ensayo = True; i += 1
        elif x == '--a-las': a_las = resto[i + 1]; i += 2
        elif x == '--ref': ref = resto[i + 1]; i += 2
        elif x == '--desde-web': desde_web = True; i += 1
        else: archivos.append(x); i += 1
    if tipo not in ('imagen', 'carrusel', 'reel', 'historia') or not archivos: print(__doc__); sys.exit(2)
    for f in archivos:
        if not os.path.isfile(f): salir({'ok': False, 'error': f'No existe {f}'}, 2)
        if f.lower().endswith('.png'): salir({'ok': False, 'error': f'{f} es PNG: conviértelo con «publicar.py jpg CARPETA» y súbelo'}, 2)
    if desde_web:
        urls = [url_de(f) for f in archivos]
        for f, u in zip(archivos, urls):
            if not esperar_web(u, os.path.getsize(f)): salir({'ok': False, 'error': f'La web no sirve todavía {u} (¿hiciste push?)'}, 1)
    else:
        urls = [subir(f) for f in archivos]
        for f, u in zip(archivos, urls):
            if not esperar_web(u, os.path.getsize(f), 2): salir({'ok': False, 'error': f'No se puede descargar {u} después de subirlo'}, 1)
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
