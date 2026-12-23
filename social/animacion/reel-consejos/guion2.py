import json,re
R={'aludes':[
("a","¿Con qué nivel de aludes muere más gente?"),("b","¿Con el cinco?"),("c","No. Con el tres.",.35),
("d","Cerca de la mitad de las muertes son con nivel tres."),
("e","El cuatro y el cinco son más peligrosos, pero salen muy pocos días."),
("f","El tres sale casi uno de cada tres días de invierno."),
("g","Y suena a nivel medio. Pero en una pala empinada, basta una persona para soltar la placa."),
("h","Si sales de pista, mira el boletín. Y lleva ARVA, pala y sonda."),
("i","Lo tienes en la ficha de tu estación."),("j","Pásaselo a quien sale de pista contigo.")],
'queda':[
("a","Daban ochenta centímetros."),("b","Y en la pista hay cuarenta."),("c","¿Ha fallado la previsión?"),("d","No siempre.",.3),
("e","Una cosa es lo que nieva y otra lo que se queda."),
("f","La nieve nueva pesa, y se aplasta sola."),("g","El viento se la lleva de un sitio y la deja en otro."),("h","Y si sube la temperatura, se funde."),
("i","Por eso mira las dos cosas: lo que va a caer, y el espesor que hay."),
("j","¿Quién se queja siempre de la previsión? Pásaselo.")]}
for k,L in R.items():
    t=.25;P=[];I={}
    for q in L:
        I[q[0]]=round(t,2)
        for w in q[1].split():
            d=.115+.046*len(re.sub(r'\W','',w));P.append([w,round(t,2),round(t+d,2)]);t+=d+(.28 if w[-1] in '.?' else .13 if w[-1] in ',:' else 0)
        t+=q[2] if len(q)>2 else .08
    json.dump({'k':k,'pal':P,'i':I,'fin':round(t+1.6,2)},open(k+'.json','w'),ensure_ascii=False);print(k,I,round(t+1.6,2))
