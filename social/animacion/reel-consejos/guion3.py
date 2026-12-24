import json,re
L=[("a","¿Un metro de nieve en la previsión?"),("b","Antes de reservar, mira tres cosas.",.25),
("c","Una: cuántos días faltan."),("d","A una semana vista, fíjate en si nieva, no en los centímetros.",.3),
("e","Dos: a qué altura."),("f","Arriba puede caer medio metro, y en la base, lluvia.",.35),
("g","Tres: si mañana sigue ahí."),("h","Si la previsión se repite un día tras otro, va en serio.",.35),
("i","En Cota Pirineo la tienes por alturas y a quince días."),("j","Guárdalo para la próxima nevada.")]
t=.25;P=[];I={}
for q in L:
    I[q[0]]=round(t,2)
    for w in q[1].split():
        d=.115+.046*len(re.sub(r'\W','',w));P.append([w,round(t,2),round(t+d,2)]);t+=d+(.3 if w[-1] in '.?' else .15 if w[-1] in ',:' else 0)
    t+=q[2] if len(q)>2 else .1
json.dump({'k':'prev','pal':P,'i':I,'fin':round(t+1.7,2)},open('prevision.json','w'),ensure_ascii=False);print(I,round(t+1.7,2))
