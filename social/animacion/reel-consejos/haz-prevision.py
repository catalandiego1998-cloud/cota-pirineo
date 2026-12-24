s=open('page.html').read()
cab,js=s.split('<div id="v">')[0],s.split('<script>')[1]
comun=js[js.index('const clamp='):js.index('const NC=')]+js[js.index('function tx('):js.index('async function monta')]+js[js.index('const MT='):js.index('function ficha(')]
comun=comun.replace('AN=[],W0;','AN=[];')
cab=cab.replace("</style>","#fr{left:0;top:0;z-index:5}#logo{z-index:4}#cap{z-index:7}.tt{z-index:4}</style>")
cuerpo='''<div id="v"><canvas id="c" width="1080" height="1920"></canvas><div id="tel"><div><img id="im" src="prev.jpg"></div></div><div class="an" id="an0" style="left:244px;top:1094px;width:568px;height:92px;border-radius:50px"></div>
<div id="T"></div><canvas id="fr" width="1080" height="1920"></canvas>
<div id="logo"><svg viewBox="0 0 244 102" width="92" height="38"><path fill="#fff" d="M156 39 118 0 65 52 0 102 123 39 134 49z"/><path fill="#8dbcec" d="M244 96 181 36 54 96z"/></svg><div><b>COTA</b><s>PIRINEO</s></div></div><div id="cap"></div></div><script>
'''
propio=r'''
const FD='#0c2140',HI='#8fcbff';
async function monta(){D=await(await fetch(new URLSearchParams(location.search).get('d'))).json();I=D.i;x=$('c').getContext('2d');
 TX=[[['¿Un metro','de nieve?'],-9,I.b,186],[['Antes, mira','3 cosas'],I.b,I.c-.1,164],
 [['Cuántos días','faltan'],I.c+.45,I.d,140],[['¿Nieva o no?','Los cm, luego'],I.d,I.e-.15,132],
 [['A qué altura'],I.e+.45,I.f,150],[['Arriba nieve,','abajo lluvia'],I.f,I.g-.15,136],
 [['Si mañana','sigue ahí'],I.g+.45,I.h,156],[['Se repite:','va en serio'],I.h,I.i-.1,156],
 [['Por alturas','y a 15 días'],I.i,I.j,150],[['Guárdalo'],I.j,99,206]];
 $('T').outerHTML=TX.map((q,i)=>`<div class="tt" id="t${i}" style="font-size:${q[3]}px;color:${q[4]||'#fff'}">${q[0].map(l=>`<div class="ln"><span>${l}</span></div>`).join('')}</div>`).join('');
 let g=[];for(const w of D.pal){g.push(w);if(g.length>=4||/[.,:?]$/.test(w[0])||g.map(q=>q[0]).join(' ').length>22){G.push(g);g=[]}}if(g.length)G.push(g);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;PA=[...Array(130)].map(()=>({x:r()*1080,y:r(),z:.45+r()*.9,f:r()*6.3}));
 await Promise.all([...document.images].map(i=>i.decode()));await Promise.all(['600','700','800'].map(p=>document.fonts.load(p+' 40px R')));window.LISTO={dur:D.fin}}
function sombra(b=36,o=12){x.shadowColor='rgba(4,12,26,.35)';x.shadowBlur=b;x.shadowOffsetY=o}function sinS(){x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0}
/* 0 · portada: la nieve sube hasta el metro, con regla */
function sPort(t){cielo('#12386c','#2f6aa8','#8dbce4');x.save();x.translate(0,470);montana(1500,.55);x.restore();
 const k=lerp(.86,1,eo(t/1.1)),K=6.9,yb=1500,H=100*K*k,Y=yb-H,sale=eio(seg(t,I.b+.05,I.b+.75)),n=Math.round(100*k);copos(t,.9);
 x.save();x.translate(-760*sale,0);let g=x.createLinearGradient(0,Y,0,yb);g.addColorStop(0,'#fff');g.addColorStop(1,'#bcd5ec');x.fillStyle=g;x.beginPath();x.moveTo(-20,yb+500);x.lineTo(-20,Y+20);x.bezierCurveTo(180,Y-34,330,Y+30,540,Y);x.lineTo(540,yb+500);x.closePath();x.fill();
 x.strokeStyle='rgba(110,155,200,.45)';x.lineWidth=5;for(let i=1;i<7;i++){const y=lerp(Y,yb+60,i/7);x.beginPath();x.moveTo(-20,y+10);x.bezierCurveTo(180,y-12,330,y+22,540,y);x.stroke()}
 sombra(26);rr(430,yb-112*K,70,112*K+90,16,'#f5b700');sinS();x.fillStyle=FD;for(let c=10;c<=110;c+=10)x.fillRect(430,yb-c*K-3,c%50?24:44,6);x.restore();
 x.save();x.globalAlpha=1-eo(seg(t,I.b,I.b+.35));sombra();tx(n,790,1060,300,'#fff');tx('cm',790,1235,110,'#fff');x.restore();
 // las tres cosas
 const Q=[['Días que faltan',I.b+.95],['A qué altura',I.b+1.25],['Si se repite',I.b+1.55]];Q.forEach(([q,ti],i)=>{const p=spring(t-ti+.35,11,.74);if(p<=0)return;const y=740+i*270;x.save();x.globalAlpha=clamp(p*2);x.translate((1-p)*500,0);sombra();rr(80,y-100,920,212,58,'rgba(255,255,255,.96)');sinS();x.fillStyle=AM;x.beginPath();x.arc(196,y+6,70,0,7);x.fill();tx(i+1,193,y+12,92,FD);tx(q,300,y+10,98,FD,'left');x.restore()})}
/* 1 · cinco modelos que se abren según pasan los días */
const FIN=[104,72,46,28,10],CO=['#ffffff','#bfe0ff','#8fcbff','#5fa8ea','#d9e8f7'];
const val=(i,d)=>{const w=Math.pow(clamp(d/7),1.7);return 42+(FIN[i]-42)*w+(4+10*w)*Math.sin(d*1.9+i*2.1)*clamp(d/1.2)*(1-.6*clamp((d-6)/1))};
function sDias(t){cielo('#0b2348','#1f4c82','#5c93c7');copos(t,.25);const X0=130,X1=950,Yb=1400,K=6.1,px=d=>lerp(X0,X1,d/7),py=v=>Yb-v*K;
 const en=eo(seg(t,I.c+.25,I.c+.9)),d=7*eio(seg(t,I.c+.75,I.d+.7)),q=eio(seg(t,I.d+1.35,I.d+2.1));x.save();x.globalAlpha=en;
 x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=4;x.beginPath();x.moveTo(X0,Yb);x.lineTo(X1,Yb);x.stroke();
 for(let i=0;i<=7;i++){const on=clamp(1-Math.abs(d-i));x.save();x.globalAlpha=en*(i<=d+.5?1:.45);tx(i?'+'+i:'Hoy',px(i),Yb+58,lerp(36,50,on),on>.5?AM:'#fff');x.restore()}tx('días que faltan',540,Yb+122,38,'#dbe9f8','center',-.01);
 // abanico
 const N=60,lo=j=>Math.min(...FIN.map((_,i)=>val(i,j))),hi=j=>Math.max(...FIN.map((_,i)=>val(i,j)));
 if(d>.05){x.save();x.fillStyle=`rgba(255,200,30,${.16+.0*q})`;x.beginPath();for(let k=0;k<=N;k++)x.lineTo(px(d*k/N),py(hi(d*k/N)));for(let k=N;k>=0;k--)x.lineTo(px(d*k/N),py(lo(d*k/N)));x.fill();x.restore();
  FIN.forEach((_,i)=>{x.globalAlpha=en*(1-.72*q);x.strokeStyle=CO[i];x.lineWidth=9;x.lineCap='round';x.lineJoin='round';x.beginPath();for(let k=0;k<=N;k++)x.lineTo(px(d*k/N),py(val(i,d*k/N)));x.stroke();x.fillStyle=CO[i];x.beginPath();x.arc(px(d),py(val(i,d)),15,0,7);x.fill()});x.globalAlpha=en;
  // llave con el margen
  const a=hi(d),b=lo(d),xx=Math.min(px(d)+46,1000),o=clamp(d-1.2)*(1-clamp(q*3));if(o>0){x.save();x.globalAlpha=en*o;const f=Math.round(b),h=Math.round(a);sombra(30,10);const lx=clamp(px(d)-250,330,640),ly=700;rr(lx-250,ly-72,500,150,46,'#fff');sinS();tx(`${f} a ${h} cm`,lx,ly+6,88,FD);x.restore()}}
 x.restore();
 if(q>0){const p=spring(t-I.d-1.4,10,.7);x.save();x.globalAlpha=clamp(p*2);x.translate(540,970);x.scale(clamp(p,0,1.12),clamp(p,0,1.12));sombra(60,20);rr(-330,-250,660,500,90,'#fff');sinS();x.save();const R=92;x.strokeStyle='#2f7fd0';x.translate(0,-86);x.rotate(t*.35);x.lineWidth=17;x.lineCap='round';for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-R);x.moveTo(-28,-R*.94);x.lineTo(0,-R*.64);x.lineTo(28,-R*.94);x.stroke()}x.restore();tx('Nieva: sí',0,112,118,FD);x.restore();
  const c=spring(t-I.d-2.7,11,.7);if(c>0){x.save();x.globalAlpha=clamp(c*2);x.translate(540,1315);x.scale(clamp(c,0,1.1),clamp(c,0,1.1));sombra();rr(-300,-66,600,132,66,FD);sinS();tx('¿10 o 100 cm?',0,5,78,'#9fbcd9');const l=eio(seg(t,I.d+3,I.d+3.45));x.strokeStyle=AM;x.lineWidth=13;x.lineCap='round';if(l>0){x.beginPath();x.moveTo(-262,6);x.lineTo(lerp(-262,262,l),6);x.stroke()}x.restore()}}
 x.globalAlpha=en;tx('Ejemplo',540,1840,28,'#e6f1fb','center',0);x.globalAlpha=1}
/* 2 · la misma nube deja nieve arriba y lluvia en la base */
function sAlt(t){const ll=eio(seg(t,I.f+1.3,I.f+2.3));cielo('#1a3a63','#476f9c','#9dbad6');const cota=1290;x.save();x.translate(0,150);montana(cota,1);x.restore();
 // nube
 x.save();x.globalAlpha=.96;const nx=30*Math.sin(t*.5);sombra(50,16);x.fillStyle='#e4edf6';x.beginPath();for(const[a,b,r]of[[240,790,95],[390,755,115],[560,740,130],[730,758,115],[880,795,90]]){x.moveTo(a+nx+r,b);x.arc(a+nx,b,r,0,Math.PI*2)}x.roundRect(150+nx,770,815,118,59);x.fill();sinS();x.restore();
 // precipitación: copo arriba, gota al cruzar la cota
 const o=eo(seg(t,I.e+.5,I.e+1.2));for(let i=0;i<64;i++){const f=PA[i],X=190+f.x*.74,u=(f.y+t*(.2+.1*f.z))%1,Y=880+u*840,k=clamp((Y-(cota+95))/130);x.globalAlpha=o*clamp(u*8)*clamp((1-u)*6);copo(X,Y,16+15*f.z,t*.8+f.f,k)}x.globalAlpha=1;
 const c=eo(seg(t,I.e+.9,I.e+1.6));if(c>0){x.save();x.strokeStyle=AM;x.lineWidth=9;x.lineCap='round';x.setLineDash([2,24]);x.beginPath();x.moveTo(40,cota+150);x.lineTo(lerp(40,1040,c),cota+150);x.stroke();x.restore()}
 const et=(ti,X,Y,a,b,col)=>{const p=spring(t-ti,11,.72);if(p<=0)return;x.save();x.globalAlpha=clamp(p*2);x.translate(X,Y);x.scale(clamp(p,0,1.1),clamp(p,0,1.1));sombra();rr(-215,-105,430,210,54,col?FD:'#fff');sinS();tx(a,0,-48,48,col?HI:'#4a6484','center',-.02);tx(b,0,36,104,col?'#fff':FD);x.restore()};
 et(I.f+.35,300,1080,'Arriba','50 cm',0);et(I.f+2.0,760,1450,'En la base','Lluvia',1);tx('Ejemplo',540,1840,28,'#e6f1fb','center',0)}
/* 3 · dos previsiones para el mismo sábado: la que baila y la que se repite */
const FA=[80,15,0,40],FB=[60,55,65,60],DD=['Lun','Mar','Mié','Jue'];
function sRep(t){cielo('#0b2348','#1f4c82','#5c93c7');copos(t,.25);const b=eio(seg(t,I.h-.15,I.h+.45));
 const fila=(V,t0,paso,ok,o)=>{if(o<=0)return;x.save();x.globalAlpha=o;V.forEach((v,i)=>{const p=Math.max(0,spring(t-t0-i*paso,11,.74));const X=165+i*250,W=220,yb=1330,H=v*5.2*clamp(p,0,1.08);x.save();x.globalAlpha=o*eo(seg(t,I.g+.1,I.g+.5));rr(X-W/2,740,W,yb-740+18,44,'rgba(255,255,255,.13)');x.save();x.beginPath();x.roundRect(X-W/2,740,W,yb-740+18,44);x.clip();const g=x.createLinearGradient(0,yb-H,0,yb);g.addColorStop(0,'#fff');g.addColorStop(1,'#bcd5ec');x.fillStyle=g;x.beginPath();x.moveTo(X-W/2,yb+30);x.lineTo(X-W/2,yb-H+10);x.bezierCurveTo(X-40,yb-H-16,X+40,yb-H+18,X+W/2,yb-H);x.lineTo(X+W/2,yb+30);x.fill();x.restore();
   x.save();x.globalAlpha=o*clamp(p*2);tx(v,X,yb-H-62,100,ok?'#fff':AM);x.restore();tx(DD[i],X,yb+70,50,'#fff');x.restore()});
   x.strokeStyle=ok?'#7fe0a0':AM;x.lineWidth=10;x.lineCap='round';x.lineJoin='round';x.restore()};
 fila(FA,I.g+.55,.24,0,1-b);fila(FB,I.h+.25,.2,1,b);
 x.globalAlpha=eo(seg(t,I.g+.5,I.g+.9));tx('Lo que daban para el sábado, en cm',540,670,46,'#dbe9f8','center',-.02);tx('Ejemplo',540,1840,28,'#e6f1fb','center',0);x.globalAlpha=1;
 const s=(ti,q,col,o)=>{const p=spring(t-ti,11,.66);if(p<=0||o<=0)return;x.save();x.globalAlpha=o*clamp(p*2);x.translate(540,1490);x.scale(clamp(p,0,1.12),clamp(p,0,1.12));sombra();rr(-330,-64,660,128,64,col);sinS();tx(q,0,5,76,FD);x.restore()};
 s(I.g+1.65,'Baila: espera',AM,1-b);s(I.h+1.55,'Cuatro veces igual','#8fe3ae',b)}
function sTel(t){cielo('#12386c','#2f6aa8','#8dbce4');x.save();x.translate(0,470);montana(1500,.8);x.restore();copos(t,.5);const p=spring(t-I.j-.15,9,.62);if(p>0){}}
/* paso de escena: el número crece desde el centro, llena la pantalla de amarillo y se abre a la siguiente */
const PASO=()=>[[I.c,1],[I.e,2],[I.g,3]];
function frente(t){const y=$('fr').getContext('2d');y.clearRect(0,0,1080,1920);const x0=x;x=y;
 for(const[ti,n]of PASO()){const a=t-(ti-.32);if(a<0||a>1.15)continue;const e=eio(seg(a,0,.34)),s=eio(seg(a,.62,1.1));x.save();if(s>0){x.beginPath();x.rect(0,0,1080,1920);x.moveTo(540+1160*s,960);x.arc(540,960,1160*s,0,Math.PI*2,true);x.clip('evenodd')}x.fillStyle=AM;x.beginPath();x.arc(540,960,1160*e,0,7);x.fill();const p=spring(a-.12,13,.62);x.globalAlpha=clamp(p*2)*(1-seg(a,.62,.8));x.translate(540,980);x.scale(Math.max(.01,p)*(1+.5*s),Math.max(.01,p)*(1+.5*s));tx(n,-14,0,760,FD);x.restore()}
 // sello de guardar
 const g=spring(t-I.j-.25,10,.58);if(g>0){x.save();x.translate(540,1060);x.scale(clamp(g,0,1.2),clamp(g,0,1.2));sombra(70,24);rr(-210,-210,420,420,110,'#fff');sinS();const f=eio(seg(t,I.j+.75,I.j+1.1));x.lineWidth=24;x.lineJoin='round';x.strokeStyle=FD;const m=()=>{x.beginPath();x.moveTo(-84,-118);x.lineTo(84,-118);x.lineTo(84,122);x.lineTo(0,52);x.lineTo(-84,122);x.closePath()};x.save();m();x.clip();x.fillStyle=AM;x.fillRect(-120,lerp(150,-140,f),240,320);x.restore();m();x.stroke();x.restore()}
 x=x0}
window.seek=t=>{x.clearRect(0,0,1080,1920);const C=[I.c+.02,I.e+.02,I.g+.02];if(t<C[0])sPort(t);else if(t<C[1])sDias(t);else if(t<C[2])sAlt(t);else if(t<I.i+.45)sRep(t);
 const ci=eio(seg(t,I.i-.15,I.i+.4));if(ci>0){x.save();x.translate(0,1920*(1-ci));x.beginPath();x.roundRect(0,0,1080,2100,90*(1-ci));x.clip();sTel(t);x.restore()}
 {const p=spring(t-I.i-.1,8,.85),q=eo(seg(t,I.j-.1,I.j+.4)),u=$('tel');u.style.display=p>0?'':'none';u.style.transform=`translateY(${(1-p)*1400+q*110}px) scale(${1-.04*q})`;u.style.filter=q?`brightness(${1-.4*q})`:'';const w=$('an0'),z=spring(t-I.i-1.05,10,.6);w.style.display=z>0?'block':'none';w.style.transform=`scale(${lerp(1.3,1,clamp(z,0,1.15))})`;w.style.opacity=clamp(z*2)*(1-q)}
 frente(t);
 TX.forEach((q,i)=>{const e=$('t'+i);e.style.display=t>=q[1]-.05&&t<q[2]+.02?'':'none';[...e.querySelectorAll('span')].forEach((s,j)=>{const p=q[1]<0?1:spring(t-q[1]-j*.07,10,.9),o=ei(seg(t,q[2]-.24,q[2]));s.style.transform=`translateY(${(1-p)*118-o*122}%)`})});
 const gp=G.find((g,i)=>t>=g[0][1]-.06&&t<Math.min(g[g.length-1][2]+.35,G[i+1]?G[i+1][0][1]-.06:1e9));$('cap').innerHTML=gp?`<span>${gp.map(w=>t>=w[1]-.03&&t<w[2]+.08?`<b style="color:#ffcb2e;font-weight:800">${w[0]}</b>`:w[0]).join(' ')}</span>`:''};
monta().then(()=>seek(0));
</script></html>'''
open('prevision.html','w').write(cab+cuerpo+comun+propio)
