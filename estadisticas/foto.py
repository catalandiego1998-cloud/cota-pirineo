#!/usr/bin/env python3
"""Guarda una «foto» de las estadísticas de Cota Pirineo en estadisticas/historico.json.

Cloudflare solo guarda un mes de visitas y Meta no da la evolución de seguidores,
así que este histórico es lo que permite enseñar luego cómo ha crecido el proyecto
(por ejemplo, en un dossier para escuelas de esquí o estaciones).

Uso (desde la raíz del repositorio):
  IG_CLAVE=<clave del puente> python3 -I estadisticas/foto.py diario    -> una fila por día (seguidores, visitas de ayer, campanitas)
  IG_CLAVE=<clave del puente> python3 -I estadisticas/foto.py semanal   -> una fila con los últimos 7 días (se lanza los lunes)
Sin IG_CLAVE se guarda igual, pero sin seguidores de Instagram.
Si ya existe la fila de ese día o de esa semana, se sustituye (se puede repetir sin duplicar).
"""
import json, os, sys, urllib.request, datetime as dt
from zoneinfo import ZoneInfo

WEB = 'https://cotapirineo.pages.dev'
RUTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'historico.json')
ZONAS = {
    'Aragón': ['astun', 'candanchu', 'formigal', 'panticosa', 'cerler'],
    'Cataluña': ['baqueira', 'masella', 'lamolina', 'boitaull', 'portaine', 'espot', 'vallter', 'nuria', 'portdelcomte'],
    'Andorra': ['grandvalira', 'palarinsal', 'ordinoarcalis'],
}
PROPIAS = {'cotapirineo.com', 'www.cotapirineo.com', 'cotapirineo.pages.dev'}


def leer(ruta, cabeceras=None):
    req = urllib.request.Request(WEB + ruta, headers={'User-Agent': 'cota-estadisticas', **(cabeceras or {})})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def lista(x, clave):
    return {i[clave]: i for i in (x or [])} if isinstance(x, list) else {}


def resumen_visitas(e):
    rutas = lista(e.get('ruta'), 'ruta')
    por_est = {}
    for est in sum(ZONAS.values(), []):
        v = rutas.get('/' + est, {}).get('visitas', 0)
        if v:
            por_est[est] = v
    por_zona = {z: sum(por_est.get(s, 0) for s in ests) for z, ests in ZONAS.items()}
    disp = lista(e.get('dispositivo'), 'tipo')
    tot_disp = sum(d.get('visitas', 0) for d in disp.values()) or 1
    origen = {}
    for o in e.get('origen') or []:
        w = o.get('web', '')
        if w in PROPIAS or not o.get('visitas'):
            continue
        k = ('instagram' if 'instagram' in w else 'google' if 'google' in w else 'facebook' if 'facebook' in w
             else 'directo' if w == '(directo)' else 'otras')
        origen[k] = origen.get(k, 0) + o['visitas']
    paises = {p.get('pais'): p.get('visitas', 0) for p in (e.get('pais') or [])[:6]}
    return {
        'visitas': (e.get('total') or {}).get('visitas'),
        'paginas': (e.get('total') or {}).get('paginas'),
        'movilPct': round(100 * disp.get('mobile', {}).get('visitas', 0) / tot_disp),
        'origen': origen, 'paises': paises,
        'porZona': por_zona,
        'porEstacion': dict(sorted(por_est.items(), key=lambda kv: -kv[1])),
        'aproximado': bool(e.get('aviso')),
    }


def main():
    modo = (sys.argv[1:] or ['diario'])[0]
    hoy = dt.datetime.now(ZoneInfo('Europe/Madrid')).date()
    h = json.load(open(RUTA)) if os.path.exists(RUTA) else {'_info': __doc__.strip().split('\n')[0], 'dias': [], 'semanas': []}
    seguidores = None
    if os.environ.get('IG_CLAVE'):
        try:
            seguidores = leer('/api/ig/estado', {'x-clave': os.environ['IG_CLAVE']}).get('seguidores')
        except Exception as ex:
            print('Aviso: no he podido leer los seguidores:', ex)
    av = leer('/api/avisos/revisar?ver=1').get('apuntados') or {}
    campanitas = {'total': av.get('total'), 'porEstacion': {k: v for k, v in (av.get('porEstacion') or {}).items() if v}}

    if modo == 'diario':
        ayer = (hoy - dt.timedelta(days=1)).isoformat()
        e = leer('/api/estadisticas?dias=2')
        dia = next((d for d in e.get('porDia') or [] if d.get('fecha') == ayer), {})
        fila = {'fecha': hoy.isoformat(), 'seguidores': seguidores, 'visitasAyer': dia.get('visitas'), 'campanitas': campanitas}
        # Espesor de los partes oficiales (16/12/2026): sirve al carrusel «Así ha quedado el Pirineo» para comparar antes y después de una nevada.
        try:
            pe = (leer('/api/parte').get('estaciones') or {})
            fila['espesor'] = {k: [v.get('espMin'), v.get('espMax'), v.get('emitido')] for k, v in pe.items() if v.get('espMax') is not None}
        except Exception as ex:
            print('Aviso: no he podido leer el espesor de los partes:', ex)
        # Veces que se compartió ayer la previsión desde la web (23/12/2026).
        try:
            fila['compartidosAyer'] = next(({k: v for k, v in d.items() if k != 'fecha'} for d in leer('/api/compartido?dias=2').get('porDia') or [] if d.get('fecha') == ayer), None)
        except Exception as ex:
            print('Aviso: no he podido leer los compartidos:', ex)
        h['dias'] = [d for d in h['dias'] if d['fecha'] != fila['fecha']] + [fila]
    elif modo == 'semanal':
        e = leer('/api/estadisticas?dias=7')
        periodo = f"{str(e.get('desde', ''))[:10]}/{str(e.get('hasta', ''))[:10]}"
        fila = {'semana': periodo, 'guardado': hoy.isoformat(),
                'seguidores': seguidores, 'campanitas': campanitas, **resumen_visitas(e)}
        h['semanas'] = [s for s in h['semanas'] if s['semana'] != fila['semana']] + [fila]
    else:
        sys.exit('Modo desconocido: usa «diario» o «semanal»')
    with open(RUTA, 'w') as f:
        json.dump(h, f, ensure_ascii=False, indent=1)
    print(json.dumps(fila, ensure_ascii=False))


if __name__ == '__main__':
    main()
