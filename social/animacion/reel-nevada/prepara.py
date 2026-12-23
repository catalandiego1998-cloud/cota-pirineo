"""python3 prepara.py AAAA-MM-DD CARPETA  -> CARPETA con datos.json, fotos, fuentes y página, lista para filmar.
La fecha es el último día ANTES de la nevada (de ahí sale el espesor «antes», del histórico). Imprime lo que saldrá: REVISARLO.
Sale con código 3 si hay menos de 4 estaciones a las que les haya subido el espesor 5 cm o más (entonces no hay reel)."""
import json,re,sys,os,glob,shutil,subprocess,urllib.request
from datetime import date,timedelta
R=subprocess.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True,cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
AN,C=sys.argv[1],sys.argv[2];os.makedirs(C,exist_ok=True);hoy=date.fromisoformat(os.environ['HOY']) if 'HOY' in os.environ else date.today()
MES='ene feb mar abr may jun jul ago sep oct nov dic'.split()
P=json.load(urllib.request.urlopen(urllib.request.Request('https://cotapirineo.pages.dev/api/parte',headers={'user-agent':'cota'})))['estaciones']
H={d['fecha']:d['espesor'] for d in json.load(open(R+'/estadisticas/historico.json'))['dias'] if d.get('espesor')}
N=dict(candanchu='Candanchú',formigal='Formigal',panticosa='Panticosa',astun='Astún',cerler='Cerler',baqueira='Baqueira Beret',boitaull='Boí Taüll',lamolina='La Molina',masella='Masella',portdelcomte='Port del Comte',portaine='Port Ainé',nuria='Vall de Núria',espot='Espot',vallter='Vallter',ordinoarcalis='Ordino Arcalís',grandvalira='Grandvalira',palarinsal='Pal Arinsal')
Z=(('Aragón',5),('Cataluña',9),('Andorra',3))
X=dict(cerler=560,candanchu=560,formigal=250,ordinoarcalis=820,astun=640,grandvalira=1050,baqueira=800)   # encuadre horizontal; el resto, centrado
s=open(R+'/index.html',encoding='utf-8').read()
def cred(i):
    m=re.search(r"id: ?'%s'.*?autor: ?'([^']*)'.*?lic: ?'([^']*)'"%i,s,re.S) or re.search(r"\b%s: ?\{.*?autor: ?'([^']*)'.*?lic: ?'([^']*)'"%i,s,re.S);return f'{m[1]}, {m[2]}'
def foto(i):
    subprocess.run(['convert',f'{R}/fotos/{i}-d.webp','-resize','x1440','-quality','92',f'{C}/{i}.jpg'],check=True)
    w=int(subprocess.run(['identify','-format','%w',f'{C}/{i}.jpg'],capture_output=True,text=True).stdout)*1920//1440
    return dict(foto=i,x=min(X.get(i,(w-1080)//2),w-1080),autor=cred(i))
def cuando(f,t):   # fecha del parte guardado, no la del día en que se guardó
    m=re.search(r'(\d{1,2}) (?:de )?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)',t or '');n=re.search(r'\b(\d{1,2})/(\d{1,2})\b',t or '');b=date.fromisoformat(f)
    if m:d,me=int(m[1]),'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split().index(m[2])+1
    elif n:d,me=int(n[1]),int(n[2])
    else:d,me=b.day,b.month
    y=b.year-(1 if me>b.month else 0);return 'Ayer' if date(y,me,d)==hoy-timedelta(1) else f'{d} {MES[me-1]}'
f=max(k for k in H if k<=AN);top=[]
for i,p in P.items():
    a=H[f].get(i)
    if a and a[1] is not None and p.get('espMax') and p['espMax']-a[1]>=5 and i!='panticosa':top.append((p['espMax'],i,a[1],cuando(f,a[2])))
top=sorted(top,reverse=True)[:6]
if len(top)<4:print('Pocas subidas medidas:',top);sys.exit(3)
ab=[i for i in N if (P.get(i) or {}).get('abierta')];it=iter(N);usa={t[1] for t in top};ini='cerler' if 'cerler' not in usa else next(i for i in N if i not in usa)
li=[dict(z=z,e=sorted([dict(n=N[i],min=P[i].get('espMin') or 0,max=P[i].get('espMax') or 0,ab=i in ab) for i in [next(it) for _ in range(k)]],key=lambda e:-e['max'])) for z,k in Z]
D=dict(fecha=str(hoy),titulo='Las 17, abiertas' if len(ab)==17 else 'Así están hoy',inicio=foto(ini),fin=foto(ini),top=[dict(foto(i),n=N[i],antes=a,hoy=h,cuando=c) for h,i,a,c in top],lista=li)
json.dump(D,open(C+'/datos.json','w'),ensure_ascii=False,indent=1)
aqui=os.path.dirname(os.path.abspath(__file__))
for x in('page.html','render.py'):shutil.copy(f'{aqui}/{x}',C)
for w in(600,700,800):shutil.copy(f'{aqui}/rethink-{w}.ttf',C)
print('antes =',f);[print(t[1],t[2],'→',t[0],t[3]) for t in top];print(D['titulo'],len(ab),'abiertas');dur=2.5+3+2*(len(top)-1)+6+3.7;print('duración',dur,'fotogramas',round(dur*30))
c=[2.5]+[5.5+2*k for k in range(len(top))];print('cortes',','.join(map(str,c+[c[-1]+6])))
