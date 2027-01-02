import json
P=[[a,round(b+.12,3),round(c+.12,3)] for a,b,c in json.load(open('palabras.json'))]
def i(w,n=0):return [p for p in P if p[0].strip('.,;:¡!¿?')==w][n][1]
I=dict(paq=i('paquetón')-.05,baq=i('Baqueira')-.05,ord=i('Ordino')-.05,sab=i('De')-.14,cua=i('cuarenta')-.1,ses=i('sesenta')-.1,con=i('con')-.1,mol=i('En')-.14,mas=i('Masella')-.05,cuatro=i('cuatro')-.05,por=i('Por')-.14,porq=i('Porque')-.1,atl=i('Atlántico')-.05,choca=i('choca')-.05,norte=i('norte')-.1,desc=i('descarga')-.05,cerd=i('A')-.14,seca=i('seca')-.05,alli=i('Allí')-.14,entran=i('entran')-.05,viento=i('viento')-.1,lev=i('levante')-.05,act=i('Activa')-.14,camp=i('campana')-.05,web=i('web')-.05,prox=i('próximo')-.05)
D=dict(I=I,pal=P,fin=round(P[-1][2]+2.2,2),baq=45,ord=63,mol=4,mas=4,bb=23,ob=43,banda='ALERTA DE PAQUETÓN')
json.dump(D,open('datos.json','w'),ensure_ascii=False);print(I,D['fin'])
