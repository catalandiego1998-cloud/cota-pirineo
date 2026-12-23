import json,subprocess,sys
R='/home/claude/cota-pirineo'
src=open(R+'/social/animacion/reel-nevada/prepara.py').read()
import re
s=open(R+'/index.html',encoding='utf-8').read()
def cred(i):
    m=re.search(r"id: ?'%s'.*?autor: ?'([^']*)'.*?lic: ?'([^']*)'"%i,s,re.S) or re.search(r"\b%s: ?\{.*?autor: ?'([^']*)'.*?lic: ?'([^']*)'"%i,s,re.S);return f'{m[1]}, {m[2]}'
X=dict(cerler=560,candanchu=560,formigal=250,ordinoarcalis=820,astun=640,grandvalira=1050,baqueira=800)
def foto(i):
    subprocess.run(['convert',f'{R}/fotos/{i}-d.webp','-resize','x1440','-quality','92',i+'.jpg'],check=True);w=int(subprocess.run(['identify','-format','%w',i+'.jpg'],capture_output=True,text=True).stdout)*4//3;return dict(id=i,x=min(X.get(i,(w-1080)//2),w-1080),autor=cred(i))
al=dict(nivel='alerta',t=[0,2.5,5.5,9.5,14.5,18.5],fin=22,faltan=3,titulo=[dict(t='Viene un',c='#b9d8f6',y=560,max=190),dict(t='paquetón',c='#f5b700',y=800)],sub0=['Del domingo','al martes'],titDias=['Tres días','nevando fuerte'],dias=[['DOM','20'],['LUN','21'],['MAR','22']],
 hero=dict(n='Astún',cm=171,sub='de nieve nueva arriba, en tres días'),titLista=['Y en el resto'],lista=[dict(n=a,z=z,cm=c) for a,z,c in (('Formigal','Aragón',170),('Candanchú','Aragón',157),('Panticosa','Aragón',134),('Baqueira Beret','Cataluña',116),('Ordino Arcalís','Andorra',109))],cota='entre 700 y 1.800 m',nota='Es casi seguro: todos los modelos coinciden.',notif='Astún: 171 cm arriba, del domingo al martes',
 fotos=[foto('astun'),foto('formigal'),foto('candanchu')],fn=[1,1,0,2,2,1],cap=[['¡Alerta! Viene un paquetón.',.15,2.2],['Del domingo al martes nieva fuerte.',2.8,5.2],['En Astún, 171 centímetros.',5.8,9.1],['Formigal 170, Candanchú 157…',9.8,12],['Baqueira 116 y Arcalís 109.',12,14.1],['Faltan tres días.',14.8,16.3],['Activa la campana y te avisamos.',16.4,18.1],['¿Con quién subes? Pásaselo.',18.8,21.7]])
av=dict(nivel='aviso',t=[0,2.5,6,10.5,14.5,19],fin=22.5,faltan=5,titulo=[dict(t='Paquetón',c='#8dc3f7',y=570),dict(t='a la vista',c='#d3e6fa',y=790)],sub0=['En cinco días'],titDias=['Domingo 20','y lunes 21'],dias=[['DOM','20'],['LUN','21']],tira=[['MAR','15'],['MIÉ','16'],['JUE','17'],['VIE','18'],['SÁB','19'],['DOM','20'],['LUN','21'],['MAR','22']],
 hero=dict(n='Candanchú',cm=85,min=60,max=110,sub='de nieve nueva arriba, si se cumple'),titLista=['Y también'],lista=[dict(n=a,z=z,cm=c) for a,z,c in (('Astún','Aragón',82),('Formigal','Aragón',63),('Panticosa','Aragón',45),('Baqueira Beret','Cataluña',44))],cota='entre 1.000 y 1.250 m',nota='Aún puede cambiar. Te lo confirmamos en cuanto sea casi seguro.',notif='Paquetón a la vista en Candanchú: domingo y lunes',
 fotos=[foto('candanchu'),foto('baqueira'),foto('astun')],fn=[1,1,0,2,2,1],cap=[['Paquetón a la vista en el Pirineo.',.15,2.2],['Podría caer el domingo y el lunes.',2.8,5.7],['En Candanchú, unos 85 centímetros.',6.3,10.1],['Astún 82, Formigal 63…',10.8,12.5],['Panticosa 45 y Baqueira 44.',12.5,14.2],['Faltan cinco días y puede cambiar.',14.8,16.8],['Te lo confirmamos aquí.',16.9,18.7],['¿Con quién subes? Pásaselo.',19.3,22.2]])
json.dump(al,open('alerta.json','w'),ensure_ascii=False,indent=1);json.dump(av,open('aviso.json','w'),ensure_ascii=False,indent=1)
