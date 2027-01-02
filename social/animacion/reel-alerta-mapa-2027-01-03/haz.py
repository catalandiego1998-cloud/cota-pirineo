import os
os.chdir('/home/claude/puente');g=open('haz.py').read()
s=open('../lunes28/page.html').read();p=open('/home/claude/cota-pirineo/social/animacion/reel-paqueton-v2/page.html').read();cab=s[:s.index('<div id="v">')]
def cut(q,a,b):i=q.index(a);return q[i:q.index(b,i)]
com=cut(s,'const clamp=','const CAMP=')+cut(s,'const ola=','function monton')+cut(s,'function sierra()','function cinta')+cut(p,'function campana(','function portada(')
cam2=g[g.index('function campana2('):g.index('monta().then')]
copos=cut(g,'function copos(','function agua(')
os.chdir('/home/claude/alerta')
js=r'''
let GR=[],D,Q,$={},cx,fx,FL,LAY=[],AM='#ffc81e',SOM,MO;const Y0=1500;
const L=(tx,st,id)=>`<div class="a" id="${id}" style="left:80px;${st}">${tx.map(q=>`<div class="ln"><span>${q}</span></div>`).join('')}</div>`;
const H=(n=150)=>`top:240px;font-size:${n}px;line-height:.98;text-shadow:0 6px 30px rgb(8 24 50/.55)`,Y=q=>`<span style="color:${AM}">${q}</span>`;
'''+copos+cam2+r'''
async function monta(){D=await(await fetch(new URLSearchParams(location.search).get('d'))).json();Q=D.I;
 let g=[];for(const w of D.pal){g.push(w);if(g.length>=4||/[.,:?!]$/.test(w[0])||g.map(q=>q[0]).join(' ').length>21){GR.push(g);g=[]}}if(g.length)GR.push(g);
 const v=document.getElementById('v');
 v.innerHTML=`<div class="bg" id="b0" style="z-index:2"><img src="foto.jpg" style="left:-330px;top:0;transform-origin:45% 60%"><i style="background:linear-gradient(180deg,rgb(40 8 20/.84),rgb(16 26 58/.5) 52%,rgb(20 8 24/.84))"></i></div><canvas id="f" width="1080" height="1920" style="position:absolute;z-index:1"></canvas><canvas id="c" width="1080" height="1920" style="position:absolute;z-index:50"></canvas>
 <div class="a" id="tit" style="left:0;width:1080px;top:905px;text-align:center;z-index:61;text-shadow:0 14px 44px rgb(4 12 26/.65)"><div id="ti0" style="font-size:88px;line-height:1;letter-spacing:-.03em">Alerta de</div><div id="ti1" style="font-size:222px;line-height:1.08;letter-spacing:-.06em;color:${AM}">paquetón</div><div id="ti2" style="display:flex;justify-content:center;gap:24px;margin-top:34px;text-shadow:none"><span class="pi">Baqueira</span><span class="pi">Ordino Arcalís</span></div></div>
 <div id="E" class="a" style="inset:0;z-index:60">${L(['Paquetón de','sábado a lunes'],H(140),'h1')}${L(['Y nieve hasta','la base'],H(),'h2')}${L(['¿Y en la','Cerdanya?'],H(168),'h3')}${L(['¿Por qué?'],H(216),'p1')}${L(['La nieve llega','del Atlántico'],H(146),'e1')}${L(['Choca y',Y('descarga ahí')],H(158),'e2')}${L(['A la Cerdanya',Y('llega seca')],H(146),'e3')}${L(['¿Cuándo le','toca a ella?'],H(158),'e4')}${L(['Con viento',Y('de levante')],H(168),'e5')}${L(['Activa la','campana'],H(178),'c1')}
 <div class="a" id="bt" style="left:80px;top:1215px;width:920px;height:156px;border-radius:99px;background:#fff;color:#0c2140;display:flex;align-items:center;justify-content:center;font:800 62px/1 R;letter-spacing:-.03em;box-shadow:0 24px 70px rgb(4 12 26/.5)">¡Avísame si viene un paquetón!</div><div class="a" id="wb" style="left:0;width:1080px;top:1432px;text-align:center;font:800 62px/1 R;letter-spacing:-.03em">cotapirineo.com</div></div>
 <div id="logo"><svg viewBox="0 0 244 102"><polygon points="156,39 118,0 65,52 0,102 123,39 134,49" fill="#fff"/><polygon points="244,96 181,36 54,96" fill="#8dbcec"/></svg><div><b>COTA</b><s>PIRINEO</s></div></div><div id="cap"></div><div id="cr"></div>`;
 v.querySelectorAll('[id]').forEach(e=>$[e.id]=e);$.pi=[...v.querySelectorAll('.pi')];$.pi.forEach(e=>e.style.cssText='background:#fff;color:#0c2140;border-radius:99px;padding:20px 40px 22px;font:800 62px/1 R;letter-spacing:-.035em;box-shadow:0 14px 40px rgb(4 12 26/.45)');
 await Promise.all([...document.images].map(i=>i.decode()));await Promise.all(['600','700','800'].map(q=>document.fonts.load(q+' 40px R')));fx=$.f.getContext('2d');cx=$.c.getContext('2d');sierra();mapa();let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;FL=[...Array(300)].map(()=>({x:r(),y:r(),z:.3+r()*r()*1.5,f:r()*6.3}));window.LISTO={dur:D.fin}}
/* el mapa: cordillera en tres filas; las dos de atrás van detrás de Baqueira y Ordino, la de delante los tapa un poco */
function mapa(){let s=23;const r=()=>(s=(s*16807)%2147483647)/2147483647;const mk=()=>{const c=document.createElement('canvas');c.width=1480;c.height=1920;const x=c.getContext('2d');x.translate(200,0);return[c,x]};
 const pico=(x,X,B,h,w,nv,C)=>{const a=(r()-.5)*w*.18;x.fillStyle=C[0];x.beginPath();x.moveTo(X-w,B);x.lineTo(X+a,B-h);x.lineTo(X+w*.18,B);x.fill();x.fillStyle=C[1];x.beginPath();x.moveTo(X+a,B-h);x.lineTo(X+w,B);x.lineTo(X+w*.02,B);x.lineTo(X+a+w*.1,B-h*.5);x.fill();
   x.fillStyle='#fff';x.beginPath();x.moveTo(X+a,B-h);x.lineTo(X+a-(w+a)*nv,B-h*(1-nv));x.lineTo(X+a-(w+a)*nv*.55,B-h*(1-nv*.82));x.lineTo(X+a-(w)*nv*.25,B-h*(1-nv*1.18));x.lineTo(X+a+w*.05*nv*3,B-h*(1-nv*.9));x.fill();x.fillStyle='#c5dcf1';x.beginPath();x.moveTo(X+a,B-h);x.lineTo(X+a+w*.05*nv*3,B-h*(1-nv*.9));x.lineTo(X+a+(w-a)*nv*.55,B-h*(1-nv*1.12));x.lineTo(X+a+(w-a)*nv,B-h*(1-nv));x.fill()};
 const A=mk(),F=mk(),S=mk();
 for(let i=0;i<9;i++){const X=-170+i*178+r()*50;pico(A[1],X,1180+X*.05,300+r()*120,190+r()*50,.34,['#5d82aa','#41648e'])}
 for(let i=0;i<8;i++){const X=-110+i*190+r()*50;pico(A[1],X,1235+X*.05,220+r()*90,180+r()*40,.28,['#4b6f97','#335480'])}
 {const x=F[1];for(let i=0;i<9;i++){const X=-200+i*172+r()*40;pico(x,X,1290+X*.05,105+r()*55,165+r()*40,.24,['#3a5b83','#2a486f'])}const g=x.createLinearGradient(0,1230,0,1920);g.addColorStop(0,'#274469');g.addColorStop(.5,'#1d3759');g.addColorStop(1,'#152a48');x.fillStyle=g;x.beginPath();x.moveTo(-200,1268);x.lineTo(1280,1340);x.lineTo(1280,1920);x.lineTo(-200,1920);x.fill();for(let i=0;i<16;i++){const X=-200+r()*1480,Yy=1350+r()*420;x.fillStyle='rgba(120,160,205,.10)';x.beginPath();x.moveTo(X-150,Yy);x.quadraticCurveTo(X,Yy-70-r()*40,X+150,Yy);x.fill()}}
 MO=[A[0],F[0]]}
const fr=v=>v-Math.floor(v);
/* nube: la misma durante toda la historia; c = cuánta nieve lleva (1 cargada y oscura, 0 vacía) */
const BO=[[-190,30,88],[-105,-22,112],[10,-52,138],[128,-12,112],[212,34,84],[-60,46,104],[70,52,108],[150,56,80],[-140,58,76]];
function nube(x,X,Y,z,c,t,al=1,tono=0){if(al<=0||z<=0)return;const C=document.nubeC||(document.nubeC=Object.assign(document.createElement('canvas'),{width:900,height:520})),n=C.getContext('2d');n.setTransform(1,0,0,1,0,0);n.globalCompositeOperation='source-over';n.clearRect(0,0,900,520);n.translate(450,250);const res=i=>1+.045*Math.sin(t*2.1+i*1.9);n.fillStyle='#fff';BO.forEach(([a,b,r],i)=>{n.beginPath();n.arc(a*1.25+6*Math.sin(t*1.3+i),b,r*res(i),0,7);n.fill()});n.globalCompositeOperation='source-atop';const g=n.createLinearGradient(0,-180,0,170);const m=(p,q)=>`rgb(${p.map((v,i)=>Math.round(lerp(v,q[i],c))).join(',')})`;g.addColorStop(0,m([236,243,250],[246,250,255]));g.addColorStop(.5,m([214,228,241],[176,201,226]));g.addColorStop(1,m([196,214,232],[84,118,156]));n.fillStyle=g;n.fillRect(-450,-250,900,520);BO.slice(0,5).forEach(([a,b,r],i)=>{n.fillStyle='rgba(255,255,255,.28)';n.beginPath();n.arc(a*1.25-r*.16+6*Math.sin(t*1.3+i),b-r*.2,r*.74*res(i),0,7);n.fill()});x.save();x.globalAlpha=al;x.shadowColor=`rgba(4,12,26,${.4*al})`;x.shadowBlur=40;x.shadowOffsetY=18;x.translate(X,Y);x.scale(z,z);x.drawImage(C,-450,-250);x.restore()}
function descarga(x,X,Y,W,Y1,t,k,n=90){if(k<=0)return;x.fillStyle='#fff';for(let i=0;i<n;i++){if(i/n>k)break;const a=fr(Math.sin(i*12.99)*43758.5),b=fr(Math.sin(i*78.2)*12543.7),u=fr(b+t*(.75+.5*a)),yy=Y+u*(Y1-Y);x.globalAlpha=.95*Math.min(1,u*8)*Math.min(1,(1-u)*6);x.beginPath();x.arc(X+(a-.5)*W+14*Math.sin(t*2+i)-20*u,yy,3.5+5*fr(a*7+b),0,7);x.fill()}x.globalAlpha=1}
/* líneas de viento que siguen un camino */
function viento(x,P,t,k,col='255,255,255'){if(k<=0)return;const pt=u=>{const v=1-u;return[v*v*P[0]+2*v*u*P[2]+u*u*P[4],v*v*P[1]+2*v*u*P[3]+u*u*P[5]]};x.lineCap='round';for(let j=0;j<5;j++)for(let i=0;i<3;i++){const u0=fr(t*.55+i/3+j*.21),L=.13;if(u0>k)continue;x.strokeStyle=`rgba(${col},${.75*Math.sin(Math.PI*u0)})`;x.lineWidth=7-Math.abs(j-2);x.beginPath();for(let q=0;q<=6;q++){const[a,b]=pt(Math.min(1,u0+L*q/6));const o=(j-2)*46;q?x.lineTo(a,b+o):x.moveTo(a,b+o)}x.stroke()}}
/* medidor de nieve */
function tubo(x,o){const{X,W,B,E,T,lv,t,al=1,am=1,vel=5,tic=1}=o;if(al<=0)return;const x0=X-W/2,top=B-T*E,R=W*.2;x.save();x.globalAlpha=al;x.fillStyle='rgba(8,26,56,.55)';x.shadowColor='rgba(4,12,26,.45)';x.shadowBlur=34;x.shadowOffsetY=12;x.beginPath();x.roundRect(x0,top,W,B-top,R);x.fill();x.shadowColor='transparent';x.save();x.beginPath();x.roundRect(x0,top,W,B-top,R);x.clip();
 const y=B-lv*E;if(lv>.05){const sf=(q,a)=>a*(Math.sin(q*.016+X+t*1.3)+.5*Math.sin(q*.04+X*2-t*1.9));let g=x.createLinearGradient(0,y,0,B);if(am){g.addColorStop(0,'#ffd950');g.addColorStop(1,AM)}else{g.addColorStop(0,'#fff');g.addColorStop(1,'#c4dbf0')}x.fillStyle=g;x.beginPath();x.moveTo(x0,B);for(let q=0;q<=W;q+=8)x.lineTo(x0+q,y+sf(q,vel));x.lineTo(x0+W,y);x.lineTo(x0+W,B);x.fill();if(am&&lv>1){const gr=Math.min(20,W*.05+lv*.2);x.fillStyle='#fff';x.beginPath();for(let q=0;q<=W;q+=8)x.lineTo(x0+q,y-gr*.4+sf(q,vel));for(let q=W;q>=0;q-=8)x.lineTo(x0+q,y+gr+sf(q,vel*.6));x.fill()}}
 if(tic)for(let c=10;c<T;c+=10){x.fillStyle=c<lv-2?'rgba(12,33,64,.5)':'rgba(255,255,255,.6)';const l=W*(c%20?.08:.14);x.fillRect(x0+W-l,B-c*E-2.5,l,5)}x.restore();x.strokeStyle='rgba(255,255,255,.92)';x.lineWidth=Math.max(4,W*.014);x.beginPath();x.roundRect(x0,top,W,B-top,R);x.stroke();x.restore()}
function txt(x,s,X,Y,sz,col,al=1,w=800,sp=-.045){if(al<=0)return;x.save();x.globalAlpha=al;x.font=`${w} ${sz}px R`;x.letterSpacing=(sp*sz)+'px';x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=col;x.fillText(s,X+sp*sz/2,Y);x.restore()}
function pastilla(x,s,X,Y,sz,al,es=1){if(al<=0)return;x.save();x.globalAlpha=al;x.translate(X,Y);x.scale(es,es);x.font=`800 ${sz}px R`;x.letterSpacing=(-.03*sz)+'px';const w=x.measureText(s).width+sz*1.1,h=sz*1.62;x.shadowColor='rgba(4,12,26,.4)';x.shadowBlur=22;x.shadowOffsetY=8;x.fillStyle='#fff';x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.fill();x.shadowColor='transparent';x.fillStyle='#0c2140';x.textAlign='center';x.textBaseline='middle';x.fillText(s,-.015*sz,sz*.05);x.restore()}
function lin(el,t,a,b,st=.06){el.style.display=t>=a-.05&&t<b+.02?'':'none';[...el.querySelectorAll('.ln>span')].forEach((s,i)=>{const q=spring(t-a-i*st,11,.88),o=ei(seg(t,b-.2,b));s.style.transform=`translateY(${(1-q)*118-o*122}%)`})}
const sh=(e,o,d='')=>{e.style.display=o?d:'none'},pul=(t,a,k=.2)=>{const d=t-a;return d<0?0:k*Math.exp(-7*d)*Math.cos(d*15)};
window.seek=t=>{const x=cx,f=fx;x.clearRect(0,0,1080,1920);f.setTransform(1,0,0,1,0,0);x.textBaseline='alphabetic';
 // ---- 0 · alerta. La nieve sube desde abajo, tapa la foto y deja los dos medidores
 const sube=eio(seg(t,Q.sab-.5,Q.sab-.02)),abre=eio(seg(t,Q.sab-.02,Q.sab+.55)),s0=t<Q.sab;sh($.b0,s0);sh($.tit,s0);
 if(s0){const lu=.5+.5*Math.sin(t*9+1),g=x.createRadialGradient(540,560,100,540,560,1200);g.addColorStop(0,`rgba(229,32,43,${.42*lu})`);g.addColorStop(1,'rgba(229,32,43,0)');x.fillStyle=g;x.fillRect(0,0,1080,1920);copos(x,t+2,.9,1.9);const te=Math.exp(-t*5)*16*Math.sin(t*80);x.save();x.translate(te,0);banda(x,292,-.055,1,t,0);banda(x,1455,-.055,-1,t,0);campana(x,540,610,205,Math.sin(t*12+.9)*(.2+.34*Math.exp(-t*.8)),t);x.restore();
  $.b0.firstChild.style.transform=`scale(${1.05+.03*t})`;$.ti1.style.transform=`scale(${1+pul(t,Q.paq,.1)})`;$.pi.forEach((e,i)=>{const at=i?Q.ord:Q.baq,k=clamp((t-at)*9);e.style.transform=`scale(${1+pul(t,at,.16)})`;e.style.background=k>.5?AM:'#fff'});
  if(sube>0){x.fillStyle='#fff';x.beginPath();x.moveTo(0,1920);const y=lerp(2000,-60,sube);for(let q=0;q<=1080;q+=12)x.lineTo(q,y+34*Math.sin(q*.009+t*3)+18*Math.sin(q*.023-t*4));x.lineTo(1080,1920);x.fill()}$.c.style.zIndex=sube>0?62:50}else $.c.style.zIndex=50;
 if(t>=Q.sab-.03){
  const al=eio(seg(t,Q.con+1.35,Q.mol+.45)); // de los dos medidores grandes al mapa
  // cámara del mapa
  const fin=eio(seg(t,Q.act-.25,Q.act+.45));
  const zN=eio(seg(t,Q.porq,Q.choca))*(1-eio(seg(t,Q.cerd-.1,Q.seca))),zS=eio(seg(t,Q.cerd,Q.seca))*(1-eio(seg(t,Q.act-.2,Q.act+.4)));
  const Z=1+.045*zN+.05*zS,ox=lerp(540,lerp(300,830,zS),Math.max(zN,zS)),oy=1120,tem=10*Math.exp(-5*Math.max(0,t-Q.choca-.1))*(t>Q.choca+.1?Math.sin((t-Q.choca)*60):0);
  f.save();const g=f.createLinearGradient(0,0,0,1500);g.addColorStop(0,'#0f2f5f');g.addColorStop(.55,'#2f6aa8');g.addColorStop(1,'#8fbbe2');f.fillStyle=g;f.fillRect(0,0,1080,1920);
  if(al<1){f.globalAlpha=1-al;for(const[c,v]of LAY)f.drawImage(c,-(500+20*(t-Q.sab))*v,0);f.fillStyle='rgba(12,36,72,.28)';f.fillRect(0,0,1080,1920);f.globalAlpha=1}
  f.translate(ox+tem,oy+tem*.5);f.scale(Z,Z);f.translate(-ox,-oy);
  const my=(1-al)*900;if(al>0){f.globalAlpha=1;f.drawImage(MO[0],-200,my)}
  // niveles
  const rel=(a,b)=>t<Q.por?a:lerp(a,0,eio(seg(t,Q.por,Q.por+.6)));
  const sub1=spring(t-Q.cua,5,.72)*(t>Q.cua?1:0),sub2=spring(t-Q.ses,5,.72)*(t>Q.ses?1:0);
  let nb=rel(D.baq*sub1),no=rel(D.ord*sub2),nm=rel(D.mol*clamp(spring(t-Q.cuatro,8,.8))*(t>Q.cuatro?1:0));
  if(t>Q.porq){nb=D.baq*eio(seg(t,Q.choca+.2,Q.desc+.5));no=D.ord*eio(seg(t,Q.desc-.1,Q.cerd+.25));nm=D.mol*eo(seg(t,Q.seca,Q.seca+.5))}
  const lev=eio(seg(t,Q.viento-.1,Q.act-.35));const nl=lerp(nm,52,lev);
  const vb=5+18*Math.exp(-3*Math.max(0,t-Q.cua-.2))*(t>Q.cua&&t<Q.por?1:0),vo=5+18*Math.exp(-3*Math.max(0,t-Q.ses-.2))*(t>Q.ses&&t<Q.por?1:0);
  const nace=abre,TB={X:lerp(290,205,al),W:lerp(lerp(540,420,nace),160,al),B:lerp(lerp(1960,1430,nace),1145,al),E:lerp(lerp(30,10.3,nace),4.3,al),T:72},TO={X:lerp(790,545,al),W:lerp(lerp(540,420,nace),160,al),B:lerp(lerp(1960,1430,nace),1172,al),E:lerp(lerp(30,10.3,nace),4.3,al),T:72};
  const arc=-90*Math.sin(Math.PI*al);TB.B+=arc;TO.B+=arc*.6;
  for(const[T,n,v]of[[TB,nb,vb],[TO,no,vo]]){tubo(f,{...T,lv:n,t,vel:v*lerp(1,.5,al)});if(nace<1){f.globalAlpha=1-nace;f.fillStyle='#fff';f.beginPath();f.roundRect(T.X-T.W/2-2,T.B-T.T*T.E-2,T.W+4,T.T*T.E+4,T.W*.2*nace);f.fill();f.globalAlpha=1}
   const u=clamp((n-6)/8),sz=lerp(236,88,al);if(n>6){const yn=Math.min(T.B-n*T.E+sz*1.02,T.B-sz*.5);txt(f,Math.min(Math.round(n),T===TB?D.baq:D.ord),T.X,yn,sz,'#0c2140',u);txt(f,'cm',T.X,yn+sz*.36,sz*.3,'#0c2140',u)}}
  // base
  {const k=clamp(spring(t-Q.con-.15,11,.65),0,1.2),o=1-seg(t,Q.con+1.3,Q.con+1.5);if(t>Q.con+.1&&o>0){pastilla(f,`Base: ${D.bb} cm`,290,1362,48,o,k);pastilla(f,`Base: ${D.ob} cm`,790,1362,48,o,clamp(spring(t-Q.con-.3,11,.65),0,1.2))}}
  // el mapa de delante y la Cerdanya
  if(al>0)f.drawImage(MO[1],-200,my);
  const na=eo(seg(t,Q.sab+.3,Q.sab+.7));const np=(s,T,ym)=>pastilla(f,s,T.X,lerp(1500,ym,al),lerp(54,36,al),na);np('Baqueira',TB,1188);np('Ordino Arcalís',TO,1216);
  const pm=[['Masella',745,Q.mol+.95,Q.mas],['La Molina',935,Q.mol+.05,Q.mol+.2]];for(const[s,X,,at]of pm){const p=spring(t-at,10,.68);if(t<at||p<=0)continue;const B=1462+(1-p)*260;tubo(f,{X,W:160,B,E:4.3,T:72,lv:nl,t,vel:3,am:lev>.02?0:1,al:clamp(p*2)});pastilla(f,s,X,B+44,36,clamp(p*2));const n=Math.round(nm);if(lev<.02&&nm>.5){txt(f,n,X-26,B-nm*4.3-34,118*(1+pul(t,Q.cuatro,.3)),'#fff',clamp(nm/2));txt(f,'cm',X+38,B-nm*4.3-34,40,'#fff',clamp(nm/2))}}
  // vientos y nubes
  const atl=eo(seg(t,Q.porq-.1,Q.porq+.4))*(1-seg(t,Q.cerd,Q.cerd+.5));if(atl>0){f.globalAlpha=atl;viento(f,[-220,560,60,620,420,800],t,1);f.globalAlpha=1;}
  if(t>Q.porq-.1&&t<Q.alli+.6){const a=eio(seg(t,Q.porq-.1,Q.choca+.12)),b=eio(seg(t,Q.choca+.75,Q.desc+.55)),c=eio(seg(t,Q.cerd-.15,Q.seca+.1)),reb=t>Q.choca+.1?-34*Math.exp(-4*(t-Q.choca-.1))*Math.sin((t-Q.choca-.1)*11):0;let X=lerp(-330,222,a)+reb,Yy=lerp(700,775,a);X=lerp(X,500,b);Yy=lerp(Yy,790,b);X=lerp(X,845,c);Yy=lerp(Yy,985,c)-70*Math.sin(Math.PI*c);const car=1-.5*seg(t,Q.choca+.2,Q.desc)-.5*seg(t,Q.desc,Q.cerd+.3),z=lerp(.86,.42,1-car)*(1+.07*Math.exp(-5*Math.max(0,t-Q.choca-.1))*(t>Q.choca+.1?1:0)),fu=1-eo(seg(t,Q.seca+.25,Q.alli+.5));
    const d1=seg(t,Q.choca+.1,Q.choca+.5)*(1-seg(t,Q.cerd-.1,Q.cerd+.35));descarga(f,X,Yy+50,330*z,1110,t,d1,130);const d2=seg(t,Q.seca-.05,Q.seca+.15)*(1-seg(t,Q.seca+.35,Q.seca+.8))*.06;descarga(f,X,Yy+20,150,1400,t,d2,90);nube(f,X,Yy,z,car,t,fu*lerp(1,.8,c));pastilla(f,'Atlántico',X,Yy+8,46,eo(seg(t,Q.porq+.35,Q.porq+.6))*(1-seg(t,Q.desc-.3,Q.desc)),1+pul(t,Q.atl,.2))}
  if(t>Q.entran-.15){const vi=eo(seg(t,Q.entran-.15,Q.entran+.4))*(1-fin);f.globalAlpha=vi;viento(f,[1330,700,1080,760,760,960],t,1);f.globalAlpha=1;const a=eio(seg(t,Q.entran,Q.viento+.25)),X=lerp(1420,872,a),Yy=lerp(840,935,a);descarga(f,X,Yy+50,360,1430,t,seg(t,Q.viento,Q.viento+.5)*(1-fin),130);nube(f,X,Yy,.72,1-.35*lev,t,1-fin);pastilla(f,'Mediterráneo',X,Yy+6,42,vi*eo(seg(t,Q.entran+.3,Q.entran+.55)),1+pul(t,Q.lev,.15))}
  f.restore();
  if(al>0)copos(x,t,.22*al*(1-fin),.8);else copos(x,t,.7,1.4);
  // ---- campana
  const s5=t>=Q.act-.3;if(s5){f.fillStyle=`rgba(10,28,58,${.94*fin})`;f.fillRect(0,0,1080,1920);copos(x,t,.5*fin,1.1);const ap=Q.camp+.25,su=t-ap-.08,p=spring(t-Q.act-.05,10,.66);x.save();x.translate(540,905+(1-p)*900);const e=1+(su>0?.14*Math.exp(-4*su)*Math.abs(Math.cos(su*9)):0);x.scale(e,e);campana2(x,215,su>0?Math.sin(su*24)*(.16+.3*Math.exp(-su*1.3)):.03*Math.sin(t*2),su);x.restore();
   const b=spring(t-Q.act-.2,10,.72),pr=seg(t,ap-.1,ap)*(1-seg(t,ap+.04,ap+.16));$.bt.style.transform=`translateY(${(1-b)*900}px) scale(${1-.06*pr+pul(t,ap+.1,.05)})`;const on=t>ap;$.bt.style.background=on?AM:'#fff';$.bt.textContent=on?'Campana activada':'¡Avísame si viene un paquetón!';$.wb.style.opacity=eo(seg(t,Q.web-.1,Q.web+.2));$.wb.style.transform=`scale(${1+pul(t,Q.web,.12)})`}
  sh($.bt,s5,'flex');sh($.wb,s5);
  // estela blanca del cambio
  if(abre<.5){f.fillStyle=`rgba(255,255,255,${1-abre*2})`;f.fillRect(0,0,1080,1920)}
 }else{sh($.bt,0);sh($.wb,0)}
 lin($.h1,t,Q.sab+.15,Q.con);lin($.h2,t,Q.con+.05,Q.mol-.1);lin($.h3,t,Q.mol,Q.por-.02);lin($.p1,t,Q.por+.02,Q.porq);lin($.e1,t,Q.porq+.05,Q.choca);lin($.e2,t,Q.choca+.05,Q.cerd);lin($.e3,t,Q.cerd+.05,Q.alli);lin($.e4,t,Q.alli+.05,Q.viento-.02);lin($.e5,t,Q.viento+.03,Q.act-.05);lin($.c1,t,Q.act+.05,99);
 const gp=GR.find((g,i)=>t>=g[0][1]-.06&&t<Math.min(g[g.length-1][2]+.35,GR[i+1]?GR[i+1][0][1]-.06:1e9));$.cap.innerHTML=gp?`<span>${gp.map(w=>t>=w[1]-.03&&t<w[2]+.08?`<b style="color:#ffcb2e;font-weight:800">${w[0]}</b>`:w[0]).join(' ')}</span>`:'';
 $.cr.textContent=t<Q.sab-.3?'Foto: Cantabrucu, CC0':t<Q.sab?'':t>=Q.alli&&t<Q.act?'Ejemplo de una nevada de levante. No es una previsión.':'Previsión del 2 de enero, del sábado 2 al lunes 4, en cota alta. Puede cambiar.'};
monta().then(()=>seek(0));
</script></html>'''
open('page.html','w').write(cab+'<div id="v"></div><script>\n'+com+js)
