import json
P=[[a,round(b+.12,3),round(c+.12,3)] for a,b,c in json.load(open('palabras.json'))]
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?')==w][n][1]
I=dict(en=i('En')-.14,diez=i('diez')-.05,otros=i('otros')-.05,ses=i('sesenta')-.05,nos=i('Nosotros')-.14,cinc=i('cincuenta')-.1,hasta=i('hasta')-.1,ycasi=i('casi')-.3,cuar=i('cuarenta')-.1,porque=i('porque')-.1,conv=i('convertido')-.1,nieve=i('nieve')-.05,tu=i('Tú')-.14,d2=i('diez',1)-.05,s2=i('sesenta',1)-.05,dej=i('Déjalo')-.14,man=i('mañana',1)-.1)
# arriba, desde las 18 h del sábado hasta el domingo por la noche (h3.mjs, 18:00 del 2/1/2027)
D=dict(I=I,pal=P,fin=round(P[-1][2]+2.3,2),mod=[['Alemán',12],['Europeo',21],['Británico',21],['Americano',49],['Francés',62]],alta=51,base=39)
json.dump(D,open('datos.json','w'),ensure_ascii=False);print(I,D['fin'])
