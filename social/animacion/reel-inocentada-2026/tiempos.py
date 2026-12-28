import json,re,os,sys
T="¡Alerta! ¡Última hora! La previsión del Pirineo acaba de cambiar por completo. Una ciclogénesis polar se va a quedar atascada encima de la cordillera. De sábado a martes, cuatro metros de nieve en todas las estaciones. Algo así no se ha visto nunca. Compártelo con el inocente con el que vas a subir."
if os.path.exists('palabras.json'):P=[[a,round(b+.12,3),round(c+.12,3)] for a,b,c in json.load(open('palabras.json'))]
else:
    t=.12;P=[]
    for w in T.split():
        d=.13+.047*len(re.sub(r'\W','',w));P.append([w,round(t,2),round(t+d,2)]);t+=d+(.34 if w[-1] in '.!' else .16 if w[-1]==',' else 0)
i=lambda w,n=0:[p for p in P if p[0].strip('.,;:¡!¿?…')==w][n][1]
I=dict(prev=i('La')-.1,ciclo=i('Una')-.15,atasc=i('atascada'),sab=i('De')-.15,cuatro=i('cuatro'),todas=i('todas')-.25,algo=i('Algo')-.15,comp=i('Compártelo')-.12)
D=dict(I=I,pal=P,fin=round(P[-1][2]+1.6,2),off=.12,modo='nieve',banda='ÚLTIMA HORA',real=os.environ.get('REAL','Astún, 89 cm en cota alta hasta el domingo'),t=[0,I['ciclo'],I['sab'],I['todas'],I['algo'],I['comp']])
json.dump(D,open('datos.json','w'),ensure_ascii=False);print(I,D['fin'])
