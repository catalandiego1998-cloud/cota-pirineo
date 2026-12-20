"""Prepara el guion (textos y cifras) de una publicación a partir de datos.json.

Uso: python3 guion.py datos.json TIPO salida.json
TIPO: finde-reel (reel del jueves), finde (carrusel del finde, ya no se usa el jueves), semana (reel del lunes), nieve (carrusel «nieve a la vista»),
      caida (carrusel «así ha quedado»), paqueton ID (reel de paquetón de la estación ID)

Las cifras salen tal cual de la web (cm por día en cota alta). Los textos son una base: quien publica puede retocarlos
en el JSON antes de dibujar, sin cambiar las cifras.
"""
import json, os, sys, datetime as dt

DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
ZONA = {'ara': 'Aragón', 'cat': 'Cataluña', 'and': 'Andorra'}
CORTO = {'Baqueira Beret': 'Baqueira', 'Vall de Núria': 'Núria', 'Ordino Arcalís': 'Arcalís'}

D = json.load(open(sys.argv[1]))
tipo = sys.argv[2]
HOY = dt.date.fromisoformat(D['hoy'])
EST = [e for e in D['estaciones'] if not e.get('error')]

def f(d): return dt.date.fromisoformat(d)
def nom_dia(d): return DIAS[f(d).weekday()]
def fecha_txt(d): x = f(d); return f'{x.day} de {MESES[x.month - 1]}'
def cm(e, dias, cota='alta'): return round(sum(x.get(cota, 0) for x in e['dias'] if x['d'] in dias))
def estado(e):
    p = e.get('parte') or {}
    return 'abierta' if p.get('abierta') is True else 'cerrada' if p.get('abierta') is False else None
def rango(n): return [(HOY + dt.timedelta(days=i)).isoformat() for i in range(n)]
def nota(dias):
    lejos = any((f(d) - HOY).days >= 7 for d in dias)
    return 'Previsión de cotapirineo.com, cm en cota alta' + (' · a más de 7 días es solo una tendencia' if lejos else '')
CIERRE = {'titulo': 'Toda la previsión, estación a estación', 'texto': 'Nieve, tiempo, partes y carreteras de las 17 estaciones, a 15 días: mañana, tarde y noche.', 'boton': 'Enlace en el perfil', 'icono': 'logo'}
CIERRE_PAQ = {'titulo': '¿Viene un paquetón? Te avisamos', 'texto': 'Activa la campana de tu estación en la web y te llega un aviso al móvil cuando se espere una gran nevada.', 'boton': 'Enlace en el perfil', 'icono': 'campana'}

def icono(cielo):
    c = (cielo or '').lower()
    if 'niev' in c or 'nevad' in c or 'aguaniev' in c: return 'nieve'
    if 'niebla' in c: return 'niebla'
    if 'despejado' in c: return 'sol'
    if 'poco nuboso' in c or 'claros' in c: return 'solnube'
    return 'nube'

def dia_celda(e, d):
    """Celda de un día: nieve nueva si la hay; si no, el cielo y la temperatura de la tarde en zona media."""
    c = cm(e, [d])
    x = next((y for y in e['dias'] if y['d'] == d), {})
    t = x.get('tiempo') or {}
    cielo = (t.get('cielo') or [None, None])[1]; temp = (t.get('temp') or [None, None])[1]
    if temp is None: return '–'
    return {'icon': 'nieve' if c >= 1 else icono(cielo), 'txt': f'{round(temp)}°', 'cls': 'tp'}

def nueva(e, dias):
    c = cm(e, dias)
    return {'icon': 'nieve', 'txt': f'{c} cm', 'cls': 'nv'} if c >= 1 else '–'

def esp(e):
    p = e.get('parte') or {}; a, b = p.get('espMin'), p.get('espMax')
    if not a and not b: return '–'
    return f'{a}–{b} cm' if a is not None and b is not None and a != b else f'{a if a is not None else b} cm'

def zonas(dias, cols, nieve=True):
    out = []
    for z in ('ara', 'cat', 'and'):
        if nieve:
            filas = [{'n': CORTO.get(e['n'], e['n']), 'v': [cm(e, [d]) for d in dias]} for e in EST if e['zona'] == z]
            out.append({'kicker': 'Estación a estación', 'titulo': ZONA[z], 'cols': cols, 'cabecera': 'cm arriba', 'filas': filas})
        else:
            filas = [{'n': CORTO.get(e['n'], e['n']), 'v': [dia_celda(e, d) for d in dias] + [nueva(e, dias)]} for e in EST if e['zona'] == z]
            out.append({'kicker': 'El fin de semana, estación a estación', 'titulo': ZONA[z], 'cols': cols + ['Nieve nueva'], 'cabecera': 'Tiempo por la tarde', 'filas': filas,
                        'nota': 'Previsión de cotapirineo.com: tiempo de la tarde en zona media; nieve nueva del fin de semana en cota alta'})
    return out

def ranking(dias, n=5):
    r = sorted(EST, key=lambda e: -cm(e, dias))[:n]
    return [{'n': CORTO.get(e['n'], e['n']), 'cm': cm(e, dias), 'nota': ZONA[e['zona']]} for e in r if cm(e, dias) >= 1]

G = {'tipo': tipo, 'hoy': D['hoy']}
if tipo in ('finde', 'nieve', 'caida'):
    if tipo == 'finde':
        sab = next(d for d in rango(8) if f(d).weekday() == 5); dias = [sab, (f(sab) + dt.timedelta(days=1)).isoformat()]
        cols = ['Sáb', 'Dom']
    elif tipo == 'nieve':
        dias = rango(3); cols = [nom_dia(d)[:3].capitalize() for d in dias]
    else:
        dias = []; cols = []
    if tipo == 'caida':
        r = sorted(EST, key=lambda e: -e['cotas']['alta']['nieve48'])
        top = r[0]
        # Espesor MEDIDO en los partes oficiales (Diego, 16/12/2026): antes de la nevada (el más bajo de los 7 días anteriores,
        # guardado cada día por estadisticas/foto.py) y ahora. Solo se da si el parte de hoy es nuevo y el espesor ha subido.
        try: HIS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'estadisticas', 'historico.json'), encoding='utf-8')).get('dias') or []
        except Exception: HIS = []
        lim = (HOY - dt.timedelta(days=7)).isoformat()
        def medido(e):
            p = e.get('parte') or {}; ahora = p.get('espMax')
            if ahora is None: return None
            prev = [x['espesor'][e['id']] for x in HIS if lim <= x.get('fecha', '') < HOY.isoformat() and e['id'] in (x.get('espesor') or {})]
            antes = min((v[1] for v in prev if v[1] is not None), default=None)
            nuevo = all(v[2] != p.get('emitido') for v in prev) if prev else True
            if antes is None or not nuevo or ahora <= antes: return None
            return {'antes': antes, 'ahora': ahora}
        filas = []
        for e in r[:5]:
            if e['cotas']['alta']['nieve48'] < 1: continue
            m = medido(e)
            nota = ZONA[e['zona']] + (f" · espesor {m['antes']} → {m['ahora']} cm" if m else '')
            filas.append({'n': CORTO.get(e['n'], e['n']), 'cm': round(e['cotas']['alta']['nieve48']), 'nota': nota, 'medido': m})
        G['medidos'] = {CORTO.get(e['n'], e['n']): medido(e) for e in r[:8] if medido(e)}
        G['portada'] = {'kicker': 'Nieve de las últimas 48 horas', 'titulo': 'Así ha quedado el Pirineo', 'sub': 'La nevada de estos días, estación a estación.',
                        'dato': {'valor': str(round(top['cotas']['alta']['nieve48'])), 'unidad': 'cm', 'texto': f"en {CORTO.get(top['n'], top['n'])}, arriba"}}
        G['ranking'] = {'kicker': 'Lo que ha caído', 'titulo': 'Dónde ha nevado más', 'sub': 'Nieve nueva estimada en las últimas 48 horas, cota alta.', 'filas': filas}
        G['zonas'] = []
        G['nota'] = 'Barras: estimación de cotapirineo.com con los modelos meteorológicos. Espesor: medido por cada estación en su parte oficial.' if G['medidos'] else 'Estimación de cotapirineo.com con los modelos meteorológicos, no medida en pista'
    else:
        rk = ranking(dias); top = rk[0] if rk else None
        hay = bool(top and top['cm'] >= 5)
        if tipo == 'finde':
            txt_dias = f'sábado {f(dias[0]).day} y domingo {f(dias[1]).day}'
            if hay:
                # «Dónde esquiar» solo si la estación con más nieve no está cerrada (p. ej. cerrada a la espera de nevadas)
                top_e = next((e for e in EST if CORTO.get(e['n'], e['n']) == top['n']), None)
                titulo = 'Dónde nevará este fin de semana' if top_e and estado(top_e) == 'cerrada' else 'Dónde esquiar este fin de semana'
                G['portada'] = {'kicker': 'Este fin de semana en el Pirineo', 'titulo': titulo, 'sub': f'La nieve prevista para el {txt_dias} en las 17 estaciones.',
                                'dato': {'valor': str(top['cm']), 'unidad': 'cm', 'texto': f"en {top['n']} entre sábado y domingo"}}
            else:
                tardes = [icono(((next((y for y in e['dias'] if y['d'] == d), {}).get('tiempo') or {}).get('cielo') or [None, None])[1]) for e in EST for d in dias]
                sol = sum(1 for x in tardes if x in ('sol', 'solnube')) >= len(tardes) * 0.6
                G['portada'] = {'kicker': 'Este fin de semana en el Pirineo', 'titulo': 'Fin de semana de sol en la nieve' if sol else 'Así viene el fin de semana',
                                'sub': f'Sin nevadas a la vista para el {txt_dias}. El tiempo en las 17 estaciones.'}
        else:
            G['portada'] = {'kicker': 'Próximos 3 días', 'titulo': 'Nieve a la vista', 'sub': 'Lo que se espera en las 17 estaciones del Pirineo.',
                            'dato': {'valor': str(top['cm']), 'unidad': 'cm', 'texto': f"en {top['n']} en tres días"}} if top else None
        if hay:
            G['ranking'] = {'kicker': 'Nieve nueva prevista', 'titulo': 'Dónde caerá más', 'sub': ('Sábado y domingo' if tipo == 'finde' else 'Próximos 3 días') + ', cota alta.', 'filas': rk}
        G['zonas'] = zonas(dias, cols, tipo != 'finde')
        G['nota'] = nota(dias)
    G['cierre'] = CIERRE

elif tipo == 'semana':
    dias = rango(8)[1:]                               # de mañana a dentro de 7 días
    porDia = [{'d': d, 'dn': nom_dia(d)[:3].capitalize(), 'cm': max(cm(e, [d]) for e in EST)} for d in dias]
    rk = ranking(dias)
    tot = rk[0]['cm'] if rk else 0
    mejor = max(porDia, key=lambda x: x['cm'])
    filas = sorted(EST, key=lambda e: -cm(e, dias))
    filas = [{'n': CORTO.get(e['n'], e['n']), 'zona': ZONA[e['zona']], 'cm': cm(e, dias), 'dias': [cm(e, [d]) for d in dias]} for e in filas if cm(e, dias) >= 3][:7]
    G.update({'gancho': ['¿Viene', 'NIEVE', 'esta semana?'],
              'dias': porDia, 'ranking': rk, 'estaciones': filas,
              'veredicto': (f"La gran nevada, el {nom_dia(mejor['d'])}" if mejor['cm'] >= 15 else f"Algo de nieve el {nom_dia(mejor['d'])}" if mejor['cm'] >= 3 else 'Semana tranquila'),
              'sub': ('Hasta ' + str(tot) + ' cm arriba en ' + rk[0]['n']) if rk and tot >= 3 else 'Sin nevadas importantes a la vista',
              'nota': nota(dias)})

elif tipo == 'finde-reel':
    # Reel del jueves (desde el 13/12/2026 sustituye al carrusel): sábado y domingo, estaciones abiertas primero.
    sab = next(d for d in rango(8) if f(d).weekday() == 5); dias = [sab, (f(sab) + dt.timedelta(days=1)).isoformat()]
    def celda(e, d):
        c = cm(e, [d])
        if c >= 1: return {'icon': 'nieve', 'txt': f'{c} cm', 'cls': 'nv'}
        return dia_celda(e, d)
    def cielo_dia(d):
        ics = [celda(e, d) for e in EST]; ics = [x['icon'] for x in ics if isinstance(x, dict)]
        return max(set(ics), key=ics.count) if ics else 'nube'
    porDia = [{'d': d, 'dn': nom_dia(d).capitalize(), 'num': f(d).day, 'cm': max(cm(e, [d]) for e in EST), 'icon': cielo_dia(d)} for d in dias]
    rk = ranking(dias); tot = rk[0]['cm'] if rk else 0
    abiertas = [e for e in EST if estado(e) == 'abierta']
    orden = sorted(EST, key=lambda e: (estado(e) != 'abierta', -cm(e, dias)))[:7]
    filas = [{'n': CORTO.get(e['n'], e['n']), 'zona': ZONA[e['zona']], 'estado': estado(e), 'esp': esp(e) if estado(e) == 'abierta' else '',
              'dias': [celda(e, d) for d in dias], 'cm': cm(e, dias)} for e in orden]
    n1, n2 = porDia[0]['cm'], porDia[1]['cm']
    if tot >= 5:
        veredicto = 'Nieve todo el finde' if min(n1, n2) >= 5 else f"Nieve el {'sábado' if n1 >= n2 else 'domingo'}"
    else:
        sol = all(x['icon'] in ('sol', 'solnube') for x in porDia)
        veredicto = 'Finde de sol en la nieve' if sol else 'Finde tranquilo'
    G.update({'gancho': ['¿Cómo viene', 'EL FINDE', 'en la nieve?'], 'dias': porDia, 'veredicto': veredicto,
              'sub': (f"Hasta {tot} cm arriba en {rk[0]['n']}" if tot >= 3 else 'La nieve que hay se mantiene'),
              'titulo_est': 'Dónde esquiar este finde' if abiertas else 'Cómo viene cada estación',
              'sub_est': (f"{len(abiertas)} {'estación abierta' if len(abiertas) == 1 else 'estaciones abiertas'} · tiempo de la tarde" if abiertas else 'Tiempo de la tarde y nieve nueva'),
              'estaciones': filas,
              'nota': 'Previsión de cotapirineo.com: tiempo de la tarde en zona media, nieve en cota alta'})

elif tipo == 'abiertas':
    # Carrusel del jueves (Diego, 13/12/2026): una imagen por estación abierta, siempre con la misma estructura.
    VALLE = {'astun': 'Valle del Aragón', 'candanchu': 'Valle del Aragón', 'formigal': 'Valle de Tena', 'panticosa': 'Valle de Tena', 'cerler': 'Valle de Benasque',
             'baqueira': "Val d'Aran", 'masella': 'La Cerdanya', 'lamolina': 'La Cerdanya', 'boitaull': 'Vall de Boí', 'portaine': 'Pallars Sobirà',
             'espot': 'Pallars Sobirà', 'vallter': 'Ripollès', 'nuria': 'Ripollès', 'portdelcomte': 'Solsonès',
             'grandvalira': 'Canillo y Encamp', 'palarinsal': 'La Massana', 'ordinoarcalis': 'Ordino'}
    PROV = {'astun': 'Huesca', 'candanchu': 'Huesca', 'formigal': 'Huesca', 'panticosa': 'Huesca', 'cerler': 'Huesca', 'portdelcomte': 'Lleida',
            'baqueira': 'Lleida', 'boitaull': 'Lleida', 'portaine': 'Lleida', 'espot': 'Lleida', 'masella': 'Girona', 'lamolina': 'Girona', 'vallter': 'Girona', 'nuria': 'Girona',
            'grandvalira': 'Andorra', 'palarinsal': 'Andorra', 'ordinoarcalis': 'Andorra'}
    sab = next(d for d in rango(8) if f(d).weekday() == 5); dias = [sab, (f(sab) + dt.timedelta(days=1)).isoformat()]
    ab = [e for e in EST if estado(e) == 'abierta' and not any(w in ((e.get('parte') or {}).get('aviso') or '').lower() for w in ('cierr', 'cerrad'))]
    # Aperturas anunciadas para el fin de semana (Diego, 16/12/2026): salen como abiertas, con «Abre el sábado 19».
    # Se leen de `aperturasAnunciadas` de historial.json ({id: 'AAAA-MM-DD'}) y de la variable ABREN («id:AAAA-MM-DD,…»).
    try: AN = dict((json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'historial.json'), encoding='utf-8')).get('aperturasAnunciadas') or {}))
    except Exception: AN = {}
    for x in filter(None, os.environ.get('ABREN', '').split(',')): k, _, v = x.partition(':'); AN[k.strip()] = v.strip()
    abre = {e['id']: AN[e['id']] for e in EST if e not in ab and AN.get(e['id']) and AN[e['id']] <= dias[1] and AN[e['id']] >= HOY.isoformat()}
    nab = 8 - len(abre)
    if len(ab) > nab: ab = sorted(ab, key=lambda e: -((e.get('parte') or {}).get('km') or 0))[:nab]
    ab += [e for e in EST if e['id'] in abre]
    ab = sorted(ab, key=lambda e: (-cm(e, dias), -((e.get('parte') or {}).get('km') or 0)))
    def dia_f(e, d):
        x = next((y for y in e['dias'] if y['d'] == d), {}); t = x.get('tiempo') or {}
        cielo = (t.get('cielo') or [None, None])[1]; temp = (t.get('temp') or [None, None])[1]; racha = (t.get('racha') or [None, None])[1]
        c = cm(e, [d])
        return {'dn': nom_dia(d).capitalize(), 'num': f(d).day, 'icon': 'nieve' if c >= 1 else icono(cielo), 'cielo': cielo,
                'temp': None if temp is None else round(temp), 'racha': None if racha is None else round(racha), 'cm': c}
    fichas = []
    for e in ab:
        p = e.get('parte') or {}; ds = [dia_f(e, d) for d in dias]; tot = sum(x['cm'] for x in ds)
        if tot >= 10 and min(x['cm'] for x in ds) >= 5: frase = 'Nieve fresca todo el fin de semana'
        elif tot >= 5: frase = f"Nieve fresca el {max(ds, key=lambda x: x['cm'])['dn'].lower()}"
        elif tot >= 1: frase = 'Algo de nieve nueva'
        elif all(x['icon'] in ('sol', 'solnube') for x in ds): frase = 'Fin de semana de sol'
        else: frase = 'Sin nevadas a la vista'
        if e['id'] in abre:
            fa = abre[e['id']]; txt = f"Abre el {nom_dia(fa)} {f(fa).day}"
            fichas.append({'id': e['id'], 'n': e['n'], 'valle': VALLE.get(e['id'], ''), 'prov': PROV.get(e['id'], ''), 'abre': txt,
                           'km': None, 'pistas': None, 'esp': '–', 'dias': ds, 'frase': frase}); continue
        fichas.append({'id': e['id'], 'n': e['n'], 'valle': VALLE.get(e['id'], ''), 'prov': PROV.get(e['id'], ''), 'km': p.get('km'), 'pistas': p.get('pistas'),
                       'esp': esp(e), 'dias': ds, 'frase': frase})
    # Cerradas a las que les llega nieve el fin de semana (Diego, 16/12/2026): una diapositiva al final, sin invitar a ir.
    ce = [e for e in EST if e not in ab and e['id'] not in abre and estado(e) != 'abierta' and cm(e, dias) >= 5]
    ce = sorted(ce, key=lambda e: -cm(e, dias))[:8]
    cerr = [{'kicker': 'Cerradas hoy', 'titulo': 'Les llega nieve', 'cabecera': 'cm arriba',
             'cols': [f"{nom_dia(d)[:3].capitalize()} {f(d).day}" for d in dias],
             'filas': [{'n': CORTO.get(e['n'], e['n']), 'estado': 'cerrada', 'v': [cm(e, [d]) for d in dias]} for e in ce],
             'nota': 'Nieve nueva prevista en cota alta (cotapirineo.com). Estado: parte oficial de hoy.'}] if ce else []
    G.update({'vacio': not fichas and not ce, 'zonas': cerr,
              'portada': {'kicker': f"Sábado {f(dias[0]).day} y domingo {f(dias[1]).day}", 'titulo': 'El fin de semana en las estaciones abiertas',
                          'sub': f"{len(ab)} {'estación abierta' if len(ab) == 1 else 'estaciones abiertas'} el fin de semana según los partes oficiales. Desliza y busca la tuya."},
              'fichas': fichas,
              'nota': 'Previsión de cotapirineo.com: tiempo de la tarde en zona media y nieve nueva en cota alta. Estado, km y espesor: parte oficial de hoy.',
              'cierre': CIERRE})

elif tipo == 'paqueton':
    sid = sys.argv[4] if len(sys.argv) > 4 else None
    A = D.get('avisos') or {}
    est = next(x for x in A.get('estaciones', []) if x.get('id') == sid)
    e = next(x for x in EST if x['id'] == sid)
    dias = rango(6)
    G.update({'estacion': CORTO.get(e['n'], e['n']), 'zona': ZONA[e['zona']], 'nivel': est.get('nivel'),
              'dias': [{'d': d, 'dn': nom_dia(d)[:3].capitalize(), 'cm': cm(e, [d])} for d in dias],
              'total': cm(e, dias), 'base': cm(e, dias, 'base'), 'texto': est.get('texto'), 'nota': nota(dias)})

json.dump(G, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
print(json.dumps(G, ensure_ascii=False)[:1500])
