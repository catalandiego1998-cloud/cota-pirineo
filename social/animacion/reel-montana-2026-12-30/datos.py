import json
P=[[a,round(b+.12,3),round(c+.12,3)] for a,b,c in json.load(open('palabras.json'))];C=json.load(open('cifras.json'))
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?')==w][n][1]
I=dict(arr=i('Arriba')-.1,mucho=i('nevar')-.1,broma=i('no')-.05,de=i('De')-.12,metro=i('un'),en=i('en')-.12,est=[i(k) for k in('Astún','Candanchú','Formigal','Panticosa')],pero=i('Pero')-.12,paq=i('paquetón')+.1,porque=i('porque')-.1,lluvia=i('lluvia'),mira=i('Mira')-.12,wa=i('arriba'),wb=i('abajo',1),act=i('Y')-.12,esa=i('esa')-.1,nieva=i('nieva')-.05,abajo=i('abajo',2),pasa=i('Pásaselo')-.12)
ot=sorted([v for k,v in C.items() if k not in('astun','candanchu','formigal','panticosa')],key=lambda v:-v['a'])[:8]
D=dict(I=I,pal=P,fin=round(P[-1][2]+2.7,2),off=.12,modo='nieve',est=[[C[k]['n'],C[k]['a'],C[k]['b']] for k in('astun','candanchu','formigal','panticosa')],otras=[[v['n'].replace(' Beret',''),v['a']] for v in ot],t=[0,I['arr'],I['de'],I['en'],I['pero'],I['mira'],I['act'],I['pasa']])
json.dump(D,open('datos.json','w'),ensure_ascii=False);print(I,D['fin'],D['est'],D['otras'])
