"""Reel del lunes 28/12: escenas y cifras. Tiempos: palabras.json (voz real)."""
import json,re,pathlib,sys
R='/home/claude/cota-pirineo';AQUI=R+'/social/animacion/reel-paqueton-v2/ej.py'
exec(open(AQUI).read().split('al=dict(')[0])
OFF=.12;P=[[a,round(b+OFF,3),round(c+OFF,3)] for a,b,c in json.load(open('palabras.json'))]
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?…')==w][n][1]
DN=['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];NU=[28,29,30,31,1,2,3];cm=[0,0,5,16,19,49,16];ic=['nube','sol']+['nieve']*5
m,mi,co,sa,de=i('Mañana'),i('miércoles'),i('copos'),i('sábado'),i('De')
f=i('fuerte');ts=[m-.1,m+.2,mi,mi+.75,mi+1.25,f-.25,sa+.1];fs=[m+.2,mi-.1,mi+.7,mi+1.2,f-.3,99,sa+.5]
t=[0,m-.2,i('domingo')-.2,i('Candanchú')-.2,i('Baqueira')-.2,i('Aún')-.18,i('activa')-.35,i('Con')-.2]
D=dict(modo='nieve',cielo0='sol',cambio=mi-.1,off=OFF,foto=foto(sys.argv[1] if len(sys.argv)>1 else 'candanchu'),
 titulo=[dict(t='¿Viene',c='#fff',y=520,w=620,max=250,nv=22),dict(t='nieve',c='#a9d2ff',y=835,w=940,nv=34),dict(t='esta semana?',c='#fff',y=1030,w=900,nv=16)],respuesta='Sí, y va a más.',tr=i('Sí')-.03,cinta=dict(y=1290),
 semana=dict(est='Astún, cota alta, en cm. Previsión del 28/12',dias=[dict(d=DN[k],n=str(NU[k]),cm=cm[k],ic=ic[k],t=round(ts[k],2),f=round(fs[k],2)) for k in range(7)],
  fases=[dict(tx=['Mañana, sol','en el Pirineo'],t=0),dict(tx=['El miércoles','empieza a nevar'],t=i('El')-.05),dict(tx=['El sábado,','lo más fuerte'],t=i('y',1)-.1 if False else f-.4,am=1)]),
 hero=dict(zona='Hasta el domingo',antes='',n='Astún',cm=105,t=i('Astún')-.04,sub='de nieve nueva arriba,<br>de aquí al domingo'),max=105,
 esc=[dict(k='semana'),dict(k='hero'),
  dict(k='zona',n='Aragón',sub='Nieve nueva arriba, hasta el domingo',filas=[dict(n='Candanchú',cm=95,s='44 cm, el sábado',t=i('Candanchú')-.05),dict(n='Formigal',cm=93,s='44 cm, el sábado',t=i('Formigal')-.05),dict(n='Panticosa',cm=71,s='35 cm, el sábado',t=i('Panticosa')-.05),dict(n='Cerler',cm=18,s='6 cm, el sábado',t=i('Panticosa')+.35)]),
  dict(k='zona',n='Cataluña y Andorra',fs=112,sub='El resto de Cataluña, menos de 20 cm',filas=[dict(n='Baqueira',cm=50,s='23 cm, el sábado',t=i('Baqueira')-.05),dict(n='Ordino Arcalís',cm=32,s='12 cm, el domingo',t=i('Andorra')-.05),dict(n='Grandvalira',cm=29,s='12 cm, el sábado',t=i('Andorra')+.15),dict(n='Pal Arinsal',cm=26,s='11 cm, el sábado',t=i('Andorra')+.35)]),
  dict(k='web',tx=['Aún puede','cambiar'],tx2=['Míralo','cada día'],t2=i('míralo')-.1),
  dict(k='campana',tx=['Activa','la campana'],toque=i('estación')-.1,aviso=i('paquetón')-.1,notif='Viene un paquetón en Astún'),dict(k='fin')],
 pie='Previsión del 28 de diciembre',t=[round(x,2) for x in t],fin=round(P[-1][2]+1.5,2),pal=P)
json.dump(D,open('datos28.json','w'),ensure_ascii=False,indent=1);print(D['t'],D['fin'])
