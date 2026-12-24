"""python3 prepara.py datos.json [palabras.json] → finde.json. Sin palabras usa tiempos calculados (borrador sin voz).
El guion y los textos de pantalla se revisan a mano cada jueves con los datos del día."""
import json,sys,re,subprocess,pathlib
AQUI=pathlib.Path(__file__).resolve().parent;R=AQUI.parents[2]
Z=json.load(open(sys.argv[1]));DIAS=['2026-12-26','2026-12-27'];CAB=[['Sábado','26 dic'],['Domingo','27 dic']]
GUION='''¿Subes este fin de semana? Busca tu estación. Aragón. El sábado, sol en todas. El domingo cambia: vuelve la nieve, aunque poca, y en Cerler soplará fuerte. Cataluña. El sábado, sol también. El domingo se nubla: en Baqueira nieva un poco, y en Masella hará mucho viento. Andorra. Sábado de sol. El domingo, nieve en las tres. Si puedes elegir, sube el sábado. ¿Con quién subes? Pásaselo.'''
RESP='Busca tu estación.'
CORTO={'Vall de Núria':'Núria','Baqueira Beret':'Baqueira'}
def cel(d):
    T=d['tiempo'];c=T['cielo'][:2];v=max(T['racha'][:2]);x=' '.join(c)
    ic='nieve' if d['alta']>=1 or re.search('[Nn]iev',x) else 'lluvia' if re.search('[Ll]luv',x) else 'sol' if c[1].startswith('Despejado') else 'claros' if c[1].startswith('Poco') else 'nube'
    return dict(ic=ic,t=round(T['temp'][1]),cm=d['alta'] if d['alta']>=1 else 0,v=v>=70)
def filas(z):return [dict(id=e['id'],n=CORTO.get(e.get('nombre') or e.get('n'),e.get('nombre') or e.get('n')),x='' if e['parte'].get('abierta') else 'Cerrada hoy',d=[cel(next(q for q in e['dias'] if q['d']==k)) for k in DIAS]) for e in Z['estaciones'] if e.get('zona')==z]
if len(sys.argv)>2:P=json.load(open(sys.argv[2]))
else:
    P=[];t=.15
    for w in GUION.split():
        d=.13+.047*len(w.strip('.,:¿?¡!'));P.append([w,round(t,2),round(t+d,2)]);t+=d+.05+(.42 if w[-1] in '.?!' else .2 if w[-1] in ',:' else 0)
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?').lower()==w][n][1]
S=[i('sábado',k) for k in range(3)];O=[i('domingo',k) for k in range(3)]
t=[0,i('aragón')-.2,i('cataluña')-.2,i('andorra')-.2,i('si')-.2,i('con')-.2]
G=dict(AQUI=str(AQUI.parent/'reel-paqueton-v2/ej.py'));exec(open(G['AQUI']).read().split('al=dict(')[0],G)
fin=round(P[-1][2]+1.9,2)
D=dict(modo='nieve',off=0 if len(sys.argv)<3 else .12,foto=G['foto']('candanchu'),cab=CAB,titulo=[dict(t='¿Subes',c='#fff',y=510,w=640,max=230,nv=20),dict(t='este fin de',c='#fff',y=705,w=800,max=230,nv=16),dict(t='semana?',c='#a9d2ff',y=985,w=960,nv=30)],
 respuesta=RESP,tr=round(i('busca')-.03,2),cinta=dict(y=1290),semana=dict(dias=[dict(d=c[0].upper(),n=c[1].split()[0],cm=0) for c in CAB]),hero={},
 cielos=[[0,'sol'],[O[0]-.1,'nieve'],[t[2],'sol'],[O[1]-.1,'gris'],[t[3],'sol'],[O[2]-.1,'nieve'],[t[4],'sol']],
 esc=[dict(k='reg',n='Aragón',rh=184,filas=filas('ara'),col=[[S[0],0],[O[0],1]],foc=[[i('cerler')-.1,t[2]-.35,['cerler']]]),
  dict(k='reg',n='Cataluña',rh=104,filas=filas('cat'),col=[[S[1],0],[O[1],1]],foc=[[i('baqueira')-.1,i('masella')-.25,['baqueira']],[i('masella')-.1,t[3]-.35,['masella']]]),
  dict(k='reg',n='Andorra',rh=236,filas=filas('and'),col=[[S[2],0],[O[2],1]]),
  dict(k='dia',pre='Si puedes elegir,',n='Sábado.',sub='Sol en todo el Pirineo.<br>El domingo se complica.'),dict(k='fin')],
 t=[round(x,2) for x in t],fin=fin,pal=P)
json.dump(D,open(AQUI/'finde.json','w'),ensure_ascii=False,indent=1);print(D['t'],fin)
