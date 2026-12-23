"""Prueba con la voz y los datos del 14/12."""
import json,re,subprocess
import pathlib;AQUI=str(pathlib.Path(__file__).resolve());R=str(pathlib.Path(AQUI).parents[3])
exec(open(R+'/social/animacion/reel-paqueton-v2/ej.py').read().split('al=dict(')[0])
OFF=.12
P=[[a,round(b+OFF,3),round(c+OFF,3)] for a,b,c in json.loads(re.search(r'=\s*(\[.*\]);',open(R+'/social/animacion/reel-semana-2026-12-14-v3/palabras.js').read(),re.S)[1])]
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?…')==w][n][1]
DN=['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];cm=[0,0,0,9,6,22,71];ic=['claros','sol','claros']+['nieve']*4
ts=[i('Lunes'),i('martes'),i('miércoles'),i('jueves'),i('nevar'),i('Aragón')+.25,i('domingo')];fs=[i('martes'),i('miércoles'),i('El')-.1,i('nevar'),i('Aragón')+.2,i('y',1)+.2,99]
t=[0,i('Lunes')-.2,i('En',0)-.18,i('Candanchú')-.18,i('En',1)-.18,i('Lo')-.15,i('Enlace')-.15]
D=dict(modo='nieve',off=OFF,foto=foto('formigal'),titulo=[dict(t='¿Viene',c='#fff',y=520,w=620,max=250,nv=22),dict(t='nieve',c='#a9d2ff',y=835,w=940,nv=34),dict(t='esta semana?',c='#fff',y=1030,w=900,nv=16)],respuesta='Agárrate.',tr=i('Agárrate')-.03,cinta=dict(y=1290),
 semana=dict(est='Astún, cota alta. Nieve nueva por día, en cm',dias=[dict(d=DN[k],n=str(14+k),cm=cm[k],ic=ic[k],t=ts[k],f=fs[k]) for k in range(7)],fases=[dict(tx=['Lun, mar y mié,','tranquilos'],t=0),dict(tx=['El jueves','empieza a nevar'],t=i('El')-.05),dict(tx=['El domingo,','¡lo gordo!'],t=i('domingo')-.1,am=1)]),
 hero=dict(zona='Aragón',antes='+1 m',n='Astún',cm=108,t=i('Astún')-.04,sub='de nieve nueva arriba,<br>en toda la semana'),max=108,
 esc=[dict(k='semana'),dict(k='hero'),
  dict(k='zona',n='Aragón',sub='Nieve nueva arriba, esta semana',filas=[dict(n='Astún',cm=108,s='71 cm, el domingo',t=t[3]+.1),dict(n='Candanchú',cm=104,s='62 cm, el domingo',t=i('Candanchú')),dict(n='Formigal',cm=91,s='57 cm, el domingo',t=i('Formigal')-.05)]),
  dict(k='zona',n='Cataluña',sub='Llega menos, pero también llega',filas=[dict(n='Baqueira',cm=37,s='28 cm, el domingo',t=i('Baqueira')-.05),dict(n='Espot',cm=25,s='12 cm, el domingo',t=i('Espot')-.05),dict(n='Boí Taüll',cm=21,s='9 cm, el sábado',t=i('Boí')-.05)]),
  dict(k='web',tx=['El domingo','puede cambiar'],tx2=['Míralo','cada día'],t2=i('míralo')-.1),dict(k='fin')],
 t=[round(x,2) for x in t],fin=39.4,pal=P)
json.dump(D,open('nieve.json','w'),ensure_ascii=False,indent=1);print(D['t'])

# semana sin nieve: ejemplo inventado, solo para ver el diseño (sin voz)
import copy;E=copy.deepcopy(D);tx=['3°','5°','6°','7°','8°','9°','4°'];ic=['nube','claros','sol','sol','sol','sol','nube']
E.update(modo='seco',respuesta='Toca sol.',pal=[],foto=foto('astun'));E['titulo'][1]['nv']=0;E['titulo'][0]['nv']=E['titulo'][2]['nv']=0
E['semana'].update(est='Ejemplo. Máxima arriba, a mediodía',fases=[dict(tx=['Sol casi','toda la semana'],t=0),dict(tx=['El sábado,','el mejor día'],t=9.1,am=1)]);
for k,d in enumerate(E['semana']['dias']):d.update(cm=0,tx=tx[k],ic=ic[k])
E['hero']=dict(zona='Tu día',n='Sábado',sub='Sol, poco viento y 9° arriba',t=0)
for z,F in ((2,['Sol, 9°','Sol, 8°','Sol, 8°']),(3,['Sol, 6°','Claros, 7°','Sol, 7°'])):
    E['esc'][z]['sub']='Así estará el sábado'
    for f,x in zip(E['esc'][z]['filas'],F):f.update(tx=x,s='')
E['esc'][4].update(tx=['¿Y la nieve?','Sin fecha aún'])
json.dump(E,open('seco.json','w'),ensure_ascii=False,indent=1)

def variante(nm,cielo,ft,resp,ics,txs,f1,f2,hero,cab,fil,web):
    V=copy.deepcopy(E);V.update(cielo=cielo,respuesta=resp,foto=foto(ft));V['semana']['est']='Ejemplo. '+cab
    V['semana']['fases'][0]['tx']=f1;V['semana']['fases'][1]['tx']=f2;V['hero']=hero
    for d,i_,x in zip(V['semana']['dias'],ics,txs):d.update(ic=i_,tx=x)
    if hero['n']=='Sábado':V['semana']['dias'][5]['f']=99;V['semana']['dias'][6]['f']=0
    for z,F in zip((2,3),fil):
        V['esc'][z]['sub']='Así estará el '+hero['n'].lower()
        for f,x in zip(V['esc'][z]['filas'],F):f['tx']=x
    V['esc'][4]['tx']=web;json.dump(V,open(nm+'.json','w'),ensure_ascii=False,indent=1)
variante('gris','gris','candanchu','Ni nieve ni sol.',['nube','nube','claros','nube','nube','claros','nube'],['1°','2°','4°','2°','1°','3°','2°'],['Nubes, nubes','y más nubes'],['El sábado','se abre un poco'],dict(zona='Si subes,',n='Sábado',sub='Claros por la mañana y 3° arriba',t=0),'Máxima arriba',(['Claros, 3°','Claros, 2°','Nubes, 2°'],['Nubes, 1°','Claros, 3°','Nubes, 2°']),['¿Y la nieve?','Sin fecha aún'])
variante('lluvia','lluvia','baqueira','Paraguas.',['nube','lluvia','lluvia','lluvia','nube','claros','claros'],['0','6','14','9','0','0','0'],['Hasta el jueves,','agua'],['El domingo,','tregua'],dict(zona='Espera al',n='Domingo',fs=250,sub='Sin lluvia, con claros y 4° arriba',t=0),'Lluvia arriba por día, en mm',(['Claros, 4°','Claros, 3°','Nubes, 3°'],['Claros, 2°','Claros, 4°','Claros, 3°']),['¿Y la nieve?','Sin fecha aún'])
variante('viento','viento','formigal','Agarra el gorro.',['claros','viento','viento','viento','viento','sol','claros'],['2°','0°','-1°','-2°','0°','2°','3°'],['De martes a','viernes, viento'],['El sábado','se calma'],dict(zona='Tu día',n='Sábado',sub='Sol y viento flojo',t=0),'Máxima arriba',(['Sol, 2°','Sol, 1°','Sol, 1°'],['Sol, 0°','Claros, 2°','Sol, 1°']),['¿Y la nieve?','Sin fecha aún'])

# semana que cambia: empieza con sol y acaba nevando (mismos datos del 14/12)
for c0 in ('sol','lluvia'):
    V=copy.deepcopy(D);V.update(cielo0=c0,cambio=D['semana']['fases'][1]['t']+.2);json.dump(V,open('cambia-'+c0+'.json','w'),ensure_ascii=False,indent=1)
