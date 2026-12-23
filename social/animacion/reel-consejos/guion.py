import json,re,sys
F=["¿La cota de nieve es lo mismo que la iso cero?","No.","La iso cero es la altura donde el aire está justo a cero grados.","Pero el copo no se derrite al cruzarla.","Aguanta unos trescientos metros más abajo.","Ahí ya es lluvia. Esa altura es la cota de nieve.","Y si el aire es seco, el copo se enfría al caer y llega todavía más abajo.","Por eso puede nevar con dos grados.","En Cota Pirineo la calculamos con temperatura y humedad.","Guárdalo para la próxima nevada."]
t=.25;P=[];I=[]
for f in F:
    I.append(round(t,2))
    for w in f.split():
        d=.115+.046*len(re.sub(r'\W','',w));P.append([w,round(t,2),round(t+d,2)]);t+=d+(.28 if w[-1] in '.?' else .13 if w[-1]==',' else 0)
    t+=.45 if f=='No.' else .08
json.dump({'pal':P,'i':I,'fin':round(t+1.6,2)},open('iso.json','w'),ensure_ascii=False);print(I,t+1.6)
