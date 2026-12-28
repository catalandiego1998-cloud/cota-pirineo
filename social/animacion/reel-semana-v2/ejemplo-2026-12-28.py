"""Reel del lunes 28/12: escenas y cifras. Tiempos: palabras.json (voz real)."""
import json,re,pathlib,sys
R='/home/claude/cota-pirineo';AQUI=R+'/social/animacion/reel-paqueton-v2/ej.py'
exec(open(AQUI).read().split('al=dict(')[0])
OFF=.12;P=[[a,round(b+OFF,3),round(c+OFF,3)] for a,b,c in json.load(open('palabras.json'))]
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?…')==w][n][1]
# cifras de la web, cota alta: cm por día (lun-dom) y total
CF=json.load(open('cifras.json'))
dd=['el lunes','el martes','el miércoles','el jueves','el viernes','el sábado','el domingo']
def fila(n,t):
    c=CF[n];k=max(range(7),key=lambda q:c['d'][q]);return dict(n=n,cm=c['t'],s=f"{c['d'][k]} cm, {dd[k]}",t=round(t,2))
DN=['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];NU=[28,29,30,31,1,2,3];cm=CF['Astún']['d'];ic=['nube','sol']+['nieve']*5
m,mi,co,sa=i('Mañana'),i('miércoles'),i('copos'),i('sábado');f=i('fuerte');pa=i('Panticosa');an=i('Andorra')
ts=[m-.1,m+.2,mi,mi+.75,mi+1.25,f-.25,sa+.1];fs=[m+.2,mi-.1,mi+.7,mi+1.2,f-.3,99,sa+.5]
t=[0,m-.2,i('domingo')-.2,pa-.75,i('Baqueira')-.2,i('Aún')-.18,i('activa')-.35,i('Con')-.2]
D=dict(modo='nieve',cielo0='sol',cambio=mi-.1,off=OFF,foto=foto(sys.argv[1] if len(sys.argv)>1 else 'candanchu'),
 titulo=[dict(t='¿Viene',c='#fff',y=520,w=620,max=250,nv=22),dict(t='nieve',c='#a9d2ff',y=835,w=940,nv=34),dict(t='esta semana?',c='#fff',y=1030,w=900,nv=16)],respuesta='Sí, y va a más.',tr=i('Sí')-.03,cinta=dict(y=1290),
 semana=dict(est='Astún, cota alta, en cm. Previsión del 28/12',dias=[dict(d=DN[k],n=str(NU[k]),cm=cm[k],ic=ic[k],t=round(ts[k],2),f=round(fs[k],2)) for k in range(7)],
  fases=[dict(tx=['Mañana, sol','en el Pirineo'],t=0),dict(tx=['El miércoles','empieza a nevar'],t=i('El')-.05),dict(tx=['El sábado,','lo más fuerte'],t=f-.4,am=1)]),
 hero=dict(zona='Hasta el domingo',antes='',n='Astún',cm=CF['Astún']['t'],t=i('Astún')-.04,sub=f"de nieve nueva arriba<div style='font:800 62px/1.18 R;letter-spacing:-.03em;color:#fff;margin-top:22px'>Candanchú, {CF['Candanchú']['t']}<br>Formigal, {CF['Formigal']['t']}</div>"),max=max(CF[k]['t'] for k in ('Candanchú','Formigal')),
 esc=[dict(k='semana'),dict(k='hero'),
  dict(k='zona',n='Aragón',sub='Nieve nueva arriba, hasta el domingo',filas=[fila('Candanchú',pa-.6),fila('Formigal',pa-.45),fila('Panticosa',pa-.05),fila('Cerler',pa+.4)]),
  dict(k='zona',n='Cataluña y Andorra',fs=112,sub='El resto de Cataluña, menos de 20 cm',filas=[fila('Baqueira',i('Baqueira')-.05),fila('Ordino Arcalís',an-.05),fila('Grandvalira',an+.15),fila('Pal Arinsal',an+.35)]),
  dict(k='web',tx=['Aún puede','cambiar'],tx2=['Míralo','cada día'],t2=i('míralo')-.1),
  dict(k='campana',tx=['Activa','la campana'],toque=i('estación')-.1,aviso=i('paquetón')-.1,notif='Viene un paquetón en Astún'),dict(k='fin')],
 pie='Previsión del 28 de diciembre',t=[round(x,2) for x in t],fin=round(P[-1][2]+1.5,2),pal=P)
json.dump(D,open('datos28.json','w'),ensure_ascii=False,indent=1);print(D['t'],D['fin'])
