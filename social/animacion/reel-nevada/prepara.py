import json,re,urllib.request
P=json.load(urllib.request.urlopen(urllib.request.Request('https://cotapirineo.pages.dev/api/parte',headers={'user-agent':'cota'})))['estaciones']
H={d['fecha']:d.get('espesor') for d in json.load(open('/home/claude/cota-pirineo/estadisticas/historico.json'))['dias']}
s=open('/home/claude/cota-pirineo/index.html',encoding='utf-8').read()
def cred(i):
    m=re.search(r"id: ?'%s'.*?autor: ?'([^']*)'.*?lic: ?'([^']*)'"%i,s,re.S) or re.search(r"\b%s: ?\{.*?autor: ?'([^']*)'.*?lic: ?'([^']*)'"%i,s,re.S);return f'{m[1]}, {m[2]}'
X=dict(cerler=560,candanchu=560,formigal=250,ordinoarcalis=820,astun=640,grandvalira=1050,baqueira=800)
def b(i,**k):return dict(foto=i,x=X[i],autor=cred(i),**k)
def ant(i,f):return H[f][i][1]
top=[('candanchu','Candanchú','2026-12-20','17 dic'),('formigal','Formigal','2026-12-22','Ayer por la mañana'),('ordinoarcalis','Ordino Arcalís','2026-12-22','Ayer por la mañana'),('astun','Astún','2026-12-20','17 dic'),('grandvalira','Grandvalira','2026-12-22','Ayer por la mañana'),('baqueira','Baqueira Beret','2026-12-22','Ayer por la mañana')]
D=dict(fecha='23 de diciembre',inicio=b('cerler'),fin=b('cerler'),top=[b(i,n=n,antes=ant(i,f),hoy=P[i]['espMax'],cuando=c) for i,n,f,c in top],
 lista=[dict(z=z,e=[dict(n=n,min=P[i]['espMin'],max=P[i]['espMax']) for i,n in l]) for z,l in (
 ('Aragón',[('candanchu','Candanchú'),('formigal','Formigal'),('panticosa','Panticosa'),('astun','Astún'),('cerler','Cerler')]),
 ('Cataluña',[('baqueira','Baqueira Beret'),('boitaull','Boí Taüll'),('lamolina','La Molina'),('masella','Masella'),('portdelcomte','Port del Comte'),('portaine','Port Ainé'),('nuria','Vall de Núria'),('espot','Espot'),('vallter','Vallter')]),
 ('Andorra',[('ordinoarcalis','Ordino Arcalís'),('grandvalira','Grandvalira'),('palarinsal','Pal Arinsal')]))])
assert all(P[i]['abierta'] for i in P) and len(P)==17
json.dump(D,open('datos.json','w'),ensure_ascii=False,indent=1);print(json.dumps(D['top'],ensure_ascii=False),D['inicio'])
