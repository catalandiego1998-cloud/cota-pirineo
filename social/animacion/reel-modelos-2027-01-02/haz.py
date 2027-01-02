import os
os.chdir('/home/claude/puente');g=open('haz.py').read()
s=open('../lunes28/page.html').read();cab=s[:s.index('<div id="v">')]
def cut(q,a,b):i=q.index(a);return q[i:q.index(b,i)]
com=cut(s,'const clamp=','const CAMP=')+cut(s,'const ola=','function monton')+cut(s,'function sierra()','function cinta')
piezas=cut(g,'const L=(tx','async function monta()').replace("const Y0=1500,NV=true;","")
os.chdir('/home/claude/modelos2')
js="let CC,GR=[],D,Q,$={},cx,fx,FL,LAY=[],AM='#ffc81e',MT;const Y0=1500,NV=true;\n"+piezas+r'''
const CM=x=>`${x}<small style="font-size:.36em;letter-spacing:-.02em;margin-left:.06em">cm</small>`;
async function monta(){D=await(await fetch(new URLSearchParams(location.search).get('d'))).json();Q=D.I;
 let g=[];for(const w of D.pal){g.push(w);if(g.length>=4||/[.,:?!]$/.test(w[0])||g.map(q=>q[0]).join(' ').length>21){GR.push(g);g=[]}}if(g.length)GR.push(g);
 const v=document.getElementById('v');
 v.innerHTML=`<canvas id="f" width="1080" height="1920" style="position:absolute;z-index:1"></canvas><canvas id="c" width="1080" height="1920" style="position:absolute;z-index:50"></canvas>
 <div id="W" class="a" style="inset:0;z-index:55">${D.mod.map((m,i)=>`<div class="a mn" style="left:0;top:0;font:800 262px/1 R;letter-spacing:-.065em;white-space:nowrap"><span></span><small style="position:absolute;left:100%;bottom:.16em;margin-left:.04em;font-size:.36em;line-height:1;letter-spacing:-.02em">cm</small></div>`).join('')}<div class="a" id="mv" style="left:80px;width:300px;text-align:center;font:800 200px/1 R;letter-spacing:-.065em;color:#0c2140"></div><div class="a" id="mc" style="left:80px;width:300px;text-align:center;font:800 64px/1 R;letter-spacing:-.03em;color:#0c2140">cm</div></div><div id="ch" class="a gl" style="left:80px;top:664px;width:300px;height:98px;border-radius:99px;overflow:hidden;z-index:58"><div id="cz" style="font:800 54px/98px R;letter-spacing:-.025em;text-align:center">Arriba<br>Base</div></div>
 <div id="E" class="a" style="inset:0;z-index:60">${L(['¿10 o 60?'],'top:236px;font-size:212px;line-height:1;text-shadow:0 8px 40px rgb(8 24 50/.6)','t0')}${L(['Nieve en Astún: los modelos','no se ponen de acuerdo'],'top:468px;font-size:62px;line-height:1.14;letter-spacing:-.03em;text-shadow:0 4px 24px rgb(8 24 50/.6)','t1')}
 ${L(['Astún, según','cada modelo'],H.replace('150','142'),'a1')}<div class="a" id="sub" style="left:84px;top:584px;font:700 44px/1.1 R;letter-spacing:-.02em;color:#dbe9f8">Nieve arriba, de esta tarde a mañana noche</div>${D.mod.map((m,i)=>`<div class="a ml" style="left:${44+i*194}px;width:216px;top:1512px;text-align:center;font:700 36px/1 R;letter-spacing:-.03em;color:#0c2140">${m[0]}</div>`).join('')}
 ${L(['Nosotros','esperamos'],H,'b1')}${L(['En la base,','casi 40'],H,'b2')}${L(['La lluvia ya','es nieve'],H,'b3')}
 ${L(['¿Tú qué','dices?'],'top:240px;font-size:200px;line-height:.96;text-shadow:0 6px 30px rgb(8 24 50/.5)','q1')}
 <div class="a bo" id="o1" style="overflow:hidden;display:flex;align-items:center;justify-content:center;font:800 232px/1 R;letter-spacing:-.07em"><span>${CM(10)}</span></div><div class="a bo" id="o2" style="overflow:hidden;display:flex;align-items:center;justify-content:center;font:800 232px/1 R;letter-spacing:-.07em"><span>${CM(60)}</span></div>
 <div class="a" id="co" style="left:80px;top:1290px;width:920px;height:140px;border-radius:99px;background:#fff;color:#0c2140;display:flex;align-items:center;padding:0 20px 0 54px;justify-content:space-between;box-shadow:0 20px 60px rgb(4 12 26/.45)"><span id="tx" style="font:700 54px/1 R;letter-spacing:-.025em"></span><span style="width:104px;height:104px;border-radius:99px;background:${AM};display:flex;align-items:center;justify-content:center"><svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#0c2140" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4M5 11l7-7 7 7"/></svg></span></div>
 ${L(['Mañana vemos',`<span style="color:${AM}">quién acierta</span>`],H.replace('150','138'),'z1')}<div class="a" id="wb" style="left:0;width:1080px;top:1478px;text-align:center;font:700 46px/1 R;letter-spacing:-.02em">Tu estación, en cotapirineo.com</div></div>
 <div id="logo"><svg viewBox="0 0 244 102"><polygon points="156,39 118,0 65,52 0,102 123,39 134,49" fill="#fff"/><polygon points="244,96 181,36 54,96" fill="#8dbcec"/></svg><div><b>COTA</b><s>PIRINEO</s></div></div><div id="cap"></div><div id="cr"></div>`;
 v.querySelectorAll('[id]').forEach(e=>$[e.id]=e);$.mn=[...v.querySelectorAll('.mn')];$.ml=[...v.querySelectorAll('.ml')];CC=document.createElement('canvas');CC.width=1080;CC.height=1920;
 await Promise.all(['600','700','800'].map(q=>document.fonts.load(q+' 40px R')));fx=$.f.getContext('2d');cx=$.c.getContext('2d');sierra();montana();let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;FL=[...Array(300)].map(()=>({x:r(),y:r(),z:.3+r()*r()*1.5,f:r()*6.3}));window.LISTO={dur:D.fin}}
function lin(el,t,a,b,st=.06){el.style.display=t>=a-.05&&t<b+.02?'':'none';[...el.querySelectorAll('.ln>span')].forEach((s,i)=>{const q=a<0?1:spring(t-a-i*st,11,.88),o=ei(seg(t,b-.2,b));s.style.transform=`translateY(${(1-q)*118-o*122}%)`})}
const sh=(e,o)=>{e.style.display=o?(e.id==='o1'||e.id==='o2'||e.id==='co'?'flex':''):'none'};
function cielo(x,cam,k=.25){const g=x.createLinearGradient(0,0,0,1600);g.addColorStop(0,'#0f2f5f');g.addColorStop(.5,'#2b64a2');g.addColorStop(1,'#9cc5ea');x.fillStyle=g;x.fillRect(0,0,1080,1920);for(const[c,v]of LAY)x.drawImage(c,-cam*v,0);x.fillStyle=`rgba(12,36,72,${k})`;x.fillRect(0,0,1080,1920)}
function masa(x,X,W,Y,t,fa){x.beginPath();x.moveTo(X,1930);for(let i=0;i<=W;i+=10)x.lineTo(X+i,Y+13*Math.sin((X+i)*.012+fa+t*.5)+7*Math.sin((X+i)*.031+fa));x.lineTo(X+W,1930);x.closePath();const g=x.createLinearGradient(0,Y,0,1920);g.addColorStop(0,'#fff');g.addColorStop(.6,'#dbe9f6');g.addColorStop(1,'#bcd4ea');x.fillStyle=g;x.fill()}
/* baliza de nieve: el palo marcado que se clava para medir */
function baliza(x,X,Yb,esc){x.save();for(let c=0;c<80;c+=10){x.fillStyle=(c/10)%2?'#fff':'#e5202b';x.fillRect(X-17,Yb-(c+10)*esc,34,10*esc)}x.fillStyle='#0c2140';x.beginPath();x.roundRect(X-24,Yb-80*esc-16,48,20,8);x.fill();x.restore()}

const E=10.6,Yb=1480,TX=80,TW=300,mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k)),rgba=c=>`rgba(${c.map((v,i)=>i<3?Math.round(v):v.toFixed(3)).join(',')})`;
/* polvo de nieve al aterrizar */
function polvo(x,X,W,Y,d,n=14,f=1){if(d<0||d>.75)return;const u=d/.75;x.fillStyle='#fff';for(let i=0;i<n;i++){const fr=v=>v-Math.floor(v),a=fr(Math.sin(i*12.9898+W)*43758.5),b=fr(Math.sin(i*78.233+X+3)*12543.7),sx=(a-.5)*2;x.globalAlpha=(1-u)*(1-u)*.95;x.beginPath();x.arc(X+a*W+sx*130*f*eo(u),Y-(60+150*b)*f*u*3.1*(1-u)-10+90*u*u,(4+8*b)*(1-.5*u),0,7);x.fill()}x.globalAlpha=1}
/* un bloque de nieve: blanco o ámbar, con la superficie viva */
function bloque(x,X,W,Y,B,t,fa,am,al,amp,rad=0){if(B-Y<1||al<=0)return;x.save();x.globalAlpha=al;const R=Math.min(rad,(B-Y)/2,W/2);x.beginPath();x.moveTo(X,B-R);x.lineTo(X,Y);const n=Math.max(8,Math.round(W/9));for(let i=0;i<=n;i++){const q=W*i/n;x.lineTo(X+q,Y+amp*(Math.sin((X*.3+q)*.016+fa+t*1.1)+.5*Math.sin(q*.04+fa*2-t*1.7)))}x.lineTo(X+W,B-R);x.quadraticCurveTo(X+W,B,X+W-R,B);x.lineTo(X+R,B);x.quadraticCurveTo(X,B,X,B-R);x.closePath();let g=x.createLinearGradient(0,Y,0,Math.max(B,Y+10));g.addColorStop(0,'#fff');g.addColorStop(.6,'#deebf7');g.addColorStop(1,'#bfd6eb');x.fillStyle=g;x.fill();if(am>0){x.globalAlpha=al*am;g=x.createLinearGradient(0,Y,0,Math.max(B,Y+10));g.addColorStop(0,'#ffd950');g.addColorStop(1,AM);x.fillStyle=g;x.fill()}x.restore()}
const suav=(fn,t,d=.14)=>{let s=0;for(let i=0;i<8;i++)s+=fn(t-d*i/7);return s/8};
const pulso=(t,a,k=.22)=>{const d=t-a;return d<0?0:k*Math.exp(-7*d)*Math.cos(d*15)};
window.seek=t=>{const x=cx,f=fx;x.clearRect(0,0,1080,1920);f.setTransform(1,0,0,1,0,0);x.textBaseline='alphabetic';
 const mA=eio(seg(t,Q.en-.34,Q.en+.36)),mC=eio(seg(t,Q.nos-.3,Q.nos+.42)),hayB=t<Q.nos+.45,hayM=t>=Q.nos-.32;
 const tuC=1080+14*(Q.tu-Q.nos),sub=eio(seg(t,Q.tu-.12,Q.tu+.85));
 // montaña: una sola cámara, sin cortes, desde la cima a la base y vuelta arriba
 if(hayM){const u=eio(seg(t,Q.ycasi-.3,Q.cuar+.35)),llu=u*eo(seg(t,Q.porque-.35,Q.porque))*(1-eio(seg(t,Q.conv-.1,Q.nieve+.2)));let cam=lerp(lerp(-1750,-640,eo(seg(t,Q.nos-.3,Q.nos+.75))),1080,u)+14*Math.max(0,Math.min(t,Q.tu)-Q.nos);cam=lerp(cam,-1060,sub)+16*Math.max(0,t-Q.tu-.85);const ln=u<.02?2050:lerp(2050,3500,eio(seg(t,Q.porque+.35,Q.nieve+.35)));escena(f,t,cam,1.05,ln,.8*llu);velo(f,(.16+.5*u)*(1-sub));if(sub>0){f.fillStyle=`rgba(12,34,68,${.46*sub})`;f.fillRect(0,0,1080,1920)}copos(x,t,(1-.85*llu)*(hayB?mC:1),1.6);agua(x,t,llu)}
 if(hayB){const c=CC.getContext('2d');c.globalAlpha=1;cielo(c,300+26*t+420*mA,.18+.14*mA);f.globalAlpha=1-eio(seg(t,Q.nos-.2,Q.nos+.3));f.drawImage(CC,0,0);f.globalAlpha=1;
  if(mA<1){f.fillStyle=`rgba(8,26,56,${.34*(1-mA)})`;f.fillRect(0,0,540*(1-mA),1920)}copos(x,t+3,(1-mC)*.95,1.6)}
 // ---- la nieve: dos montones -> cinco barras -> un medidor
 const on0=q=>q>Q.diez&&q<Q.otros?1:0,on4=q=>q>Q.ses&&q<Q.nos-.15?1:0,a0=suav(on0,t),a4=suav(on4,t),dimv=[a4,Math.max(a0,a4),Math.max(a0,a4),Math.max(a0,a4),a0];
 // empuje de cámara hacia la barra de la que se habla
 {const k=(eio(seg(t,Q.diez-.15,Q.diez+.35))*(1-.35*eio(seg(t,Q.otros-.1,Q.otros+.3)))*.045+.04*eio(seg(t,Q.ses-.1,Q.ses+.3)))*(1-mC),ox=lerp(260,900,eio(seg(t,Q.otros-.1,Q.ses+.15))),tr=`scale(${1+k})`;for(const e of[$.f,$.W]){e.style.transformOrigin=`${ox}px 1500px`;e.style.transform=tr}}
 const crece=.55+.45*spring(t+.1,7,.62),YB0=1640;
 if(t<Q.en+.4){const baja=ei(seg(t,Q.en-.42,Q.en-.02))*1250;if(baja<1240){baliza(f,62,YB0+baja,11);baliza(f,1018,YB0+baja,11)}}
 if(hayB){const gy=lerp(lerp(1935,Yb,mA)-3*(mA<1?1:0),1990,eio(seg(t,Q.nos-.3,Q.nos+.25)));
  const est=D.mod.map((m,i)=>{let X,W,Y,B,al=1,am=i===0?a0:i===4?a4:0,amp=5,rad=0,cx,cy,s,col=[255,255,255,1],cmO=0,nO=1;const X1=64+i*194;
   if(i===0||i===4){const Y0c=i?YB0-660*crece:YB0-110*crece,sal=18*Math.sin(Math.PI*seg(t,Q.en-.5,Q.en-.3));X=lerp(i?540:0,X1,mA);W=lerp(540,176,mA);Y=lerp(Y0c+sal,Yb-m[1]*E,mA);B=lerp(1935,Yb,mA);amp=lerp(13,5,mA)+22*Math.exp(-5*t)*(mA<.1?1:0);cx=lerp(i?718:252,X1+88,mA);cy=lerp(i?Y0c+300:1185+10*Math.sin(t*2.6),Yb-m[1]*E-66,mA)-70*Math.sin(Math.PI*mA);s=lerp(1+(i?pulso(t,.35,.06):0),.43,mA);if(i)col=mix([12,33,64,1],[255,255,255,1],seg(mA,.35,.7));cmO=1-seg(mA,0,.35)}
   else{const a=Q.en+.06+(i-1)*.1,k=t<a?0:spring(t-a,9,.66);X=X1;W=176;B=Yb;Y=Yb-m[1]*E*Math.max(0,k);cx=X1+88;cy=Y-66;s=.43;nO=clamp(k*2.5);amp=5+14*Math.exp(-6*Math.max(0,t-a-.2))}
   const val=i===0?Math.round(lerp(10,12,mA)):i===4?Math.round(lerp(60,62,mA)):Math.round(m[1]*clamp((Yb-Y)/(m[1]*E)));
   if(mC>0){const q=eio(seg(t,Q.nos-.3+Math.abs(i-1)*.035,Q.nos+.3+Math.abs(i-1)*.035));X=lerp(X,TX,q);W=lerp(W,TW,q);Y=lerp(Y,Yb-7*E,q);B=Yb;am=Math.max(am,seg(q,.35,.95));al=i===1?1:1-seg(q,.9,1);rad=56*q;cy=Y-66;cx=X+W/2;nO*=1-seg(q,0,.45);s*=1-.5*q}
   return{X,W,Y,B,al:al*(1-.45*dimv[i]*(1-mC)),am,amp,rad,cx,cy,s:s*(1+(i===0?pulso(t,Q.diez):i===4?pulso(t,Q.ses):0)+.12*(i===0?a0:i===4?a4:0)*(1-mC)),col:mix(col,[255,200,30,1],(i===0?a0:i===4?a4:0)),cmO,nO:nO*(1-.5*dimv[i]),val}});
  if(mA>0){f.fillStyle='#eef5fb';f.fillRect(-100,gy,1280,600)}
  f.save();for(const i of[2,1,3,0,4]){const e=est[i];if((i>0&&i<4)&&t<Q.en)continue;f.shadowColor=`rgba(4,12,26,${.32*mA*(1-mC)})`;f.shadowBlur=28*mA;f.shadowOffsetY=8*mA;bloque(f,e.X,e.W,e.Y,e.B,t,i*1.7,e.am,e.al,e.amp,e.rad)}f.restore();
  if(t<Q.en+.1){const u=ei(seg(t,Q.en-.45,Q.en-.1)),y0=700+(1-eo(t/.45))*240;f.fillStyle=AM;f.fillRect(535,lerp(y0,1930,u),10,1300)}
  for(const i of[1,2,3])polvo(x,64+i*194,176,Yb-D.mod[i][1]*E,t-(Q.en+.06+(i-1)*.1)-.2,9,.8);polvo(x,64,176,Yb-12*E,t-Q.en-.33,10,.9);polvo(x,840,176,Yb-62*E,t-Q.en-.33,12,1);polvo(x,540,540,YB0-660,t-.12,26,1.3);
  est.forEach((e,i)=>{const n=$.mn[i],v=(i===0||i===4||t>Q.en)&&e.nO>.01&&mC<1;sh(n,v);if(!v)return;n.firstChild.textContent=e.val;n.lastChild.style.opacity=e.cmO;n.style.color=rgba(e.col);n.style.opacity=e.nO;n.style.transform=`translate(${e.cx}px,${e.cy}px) translate(-50%,-50%) scale(${e.s})`;n.style.textShadow=`0 10px 50px rgb(8 24 50/${i===4&&mA<.5?0:.45})`});
  $.ml.forEach((e,i)=>{const p=eo(seg(t,Q.en+.12+i*.06,Q.en+.4+i*.06)),o=ei(seg(t,Q.nos-.35,Q.nos-.1));sh(e,t>Q.en&&o<1);e.style.opacity=p*(1-o)*(1-.45*dimv[i]);e.style.transform=`translateY(${(1-p)*30+o*60}px)`})}else{$.mn.forEach(e=>sh(e,0));$.ml.forEach(e=>sh(e,0))}
 lin($.t0,t,-1,Q.en-.1);lin($.t1,t,-1,Q.en-.14);
 lin($.a1,t,Q.en-.02,Q.nos-.06);const s1=t>=Q.en&&t<Q.nos;sh($.sub,s1);if(s1)$.sub.style.opacity=eo(seg(t,Q.en+.3,Q.en+.6))*(1-seg(t,Q.nos-.3,Q.nos-.1));
 // ---- el medidor: se llena hasta 51, baja a 39 con la cámara
 const hm=t>=Q.nos-.05&&t<Q.tu+.12;let nivel=0;{const k=t<Q.cinc-.38?0:spring(t-Q.cinc+.38,5.5,.72),b=t<Q.ycasi+.12?0:spring(t-Q.ycasi-.12,5,.68);nivel=lerp(lerp(7,D.alta,k),D.base,b);}
 if(hm){const vis=eo(seg(t,Q.nos+.1,Q.nos+.45))*(1-seg(t,Q.tu-.12,Q.tu+.08)),T=Yb-64*E,Y=Yb-nivel*E;f.save();f.globalAlpha=vis;f.fillStyle='rgba(10,30,62,.34)';f.beginPath();f.roundRect(TX-14,T-14,TW+28,Yb-T+28,70);f.fill();f.strokeStyle='rgba(255,255,255,.85)';f.lineWidth=5;f.stroke();f.restore();
  const vel=6+20*Math.exp(-3.2*Math.max(0,t-Q.cinc+.1))*(t>Q.cinc-.38?1:0)+18*Math.exp(-3*Math.max(0,t-Q.cuar))*(t>Q.ycasi?1:0);if(t>=Q.nos+.4||!hayB){if(t<Q.tu-.01)bloque(f,TX,TW,Y,Yb,t,1.7,1,1,vel,56);/* capa de nieve sobre el nivel */ if(t<Q.tu-.01&&nivel>9){f.save();f.globalAlpha=.95*clamp((nivel-9)/8);f.beginPath();for(let q=0;q<=TW;q+=8)f.lineTo(TX+q,Y-14+vel*(Math.sin((TX*.3+q)*.016+1.7+t*1.1)+.5*Math.sin(q*.04+3.4-t*1.7)));for(let q=TW;q>=0;q-=8)f.lineTo(TX+q,Y+20+vel*.6*Math.sin(q*.03+t));f.closePath();f.fillStyle='#fff';f.fill();f.restore()}}
  f.save();f.globalAlpha=vis*.8;for(let c=10;c<=60;c+=10){const y=Yb-c*E,dn=c<nivel-2;f.fillStyle=dn?'rgba(12,33,64,.55)':'rgba(255,255,255,.8)';f.fillRect(TX+TW-(c%20?34:54),y-3,c%20?34:54,6)}f.restore();
  polvo(x,TX,TW,Yb-51*E,t-Q.cinc-.02,18,1.1);
  const no=eo(seg(t,Q.cinc-.15,Q.cinc+.1))*(1-seg(t,Q.tu-.12,Q.tu+.02));sh($.mv,no>0);sh($.mc,no>0);$.mv.textContent=Math.round(clamp(nivel,0,t>Q.cinc+.3&&t<Q.ycasi?D.alta:99));$.mv.style.opacity=$.mc.style.opacity=no;const yy=Math.min(Y+44,Yb-290);$.mv.style.top=yy+'px';$.mc.style.top=yy+186+'px'}else{sh($.mv,0);sh($.mc,0)}
 {const v=t>=Q.nos+.2&&t<Q.tu+.1;sh($.ch,v);if(v){const p=spring(t-Q.nos-.25,10,.72),o=ei(seg(t,Q.tu-.15,Q.tu+.08));$.ch.style.transform=`translateX(${(1-p)*-520-o*520}px)`;$.cz.style.transform=`translateY(${-98*eio(seg(t,Q.ycasi+.05,Q.ycasi+.45))}px)`}}
 lin($.b1,t,Q.nos+.1,Q.ycasi+.02);lin($.b2,t,Q.ycasi+.15,Q.porque);lin($.b3,t,Q.porque+.05,Q.tu-.02);
 // ---- el medidor se parte en los dos botones
 const s3=t>=Q.tu-.01;lin($.q1,t,Q.tu+.12,Q.man);lin($.z1,t,Q.man+.02,99);sh($.o1,s3);sh($.o2,s3);sh($.co,s3&&t>Q.dej-.05);sh($.wb,s3);$.wb.style.opacity=eo(seg(t,Q.man,Q.man+.4));
 if(s3){const alt=i=>q=>q<Q.d2?0:q<Q.s2?(i?0:1):q<Q.dej?(i?1:0):(Math.floor((q-Q.dej)/.62)%2===i?1:0);
  [[$.o1,80,Q.d2],[$.o2,554,Q.s2]].forEach(([e,X,at],i)=>{const p=spring(t-Q.tu-i*.05,8,.7),c=clamp(p),k=Math.max(suav(alt(i),t),1-eio(seg(t,Q.tu+.4,Q.tu+.72))),pu=pulso(t,at,.13);const w=lerp(TW,446,p),h=lerp(D.base*E,446,p),xx=lerp(TX,X,p),yy=lerp(Yb-D.base*E,760,p)-90*i*Math.sin(Math.PI*c);e.style.left=xx+'px';e.style.top=yy+'px';e.style.width=w+'px';e.style.height=h+'px';e.style.borderRadius=lerp(56,84,c)+'px';e.style.zIndex=i?1:2;e.style.transform=`scale(${1+pu+.035*suav(alt(i),t)})`;e.style.background=rgba(mix([255,255,255,.18],[255,200,30,1],k));e.style.color=rgba(mix([255,255,255,1],[12,33,64,1],k));e.style.boxShadow=`inset 0 0 0 4px rgb(255 255 255/${.5*(1-k)}),0 24px 70px rgb(4 12 26/${.5*k})`;const n=e.firstChild;n.style.opacity=eo(seg(t,Q.tu+.22+i*.06,Q.tu+.5+i*.06));n.style.transform=`scale(${.6+.4*spring(t-Q.tu-.22-i*.06,11,.6)})`});
  const p=spring(t-Q.dej-.02,10,.7),env=pulso(t,Q.dej+1.15,.5);$.co.style.transform=`translateY(${(1-p)*800}px)`;$.co.lastChild.style.transform=`scale(${1-.3*seg(t,Q.dej+1.05,Q.dej+1.15)*(1-seg(t,Q.dej+1.15,Q.dej+1.25))+env*.5})`;const T='Escribe 10 o 60',n=Math.round(T.length*seg(t,Q.dej+.3,Q.dej+1.0));$.tx.innerHTML=T.slice(0,n)+(Math.floor(t*2.6)%2?'<span style="color:#1b6fd0;font-weight:600">|</span>':'')}
 const gp=GR.find((g,i)=>t>=g[0][1]-.06&&t<Math.min(g[g.length-1][2]+.35,GR[i+1]?GR[i+1][0][1]-.06:1e9));$.cap.innerHTML=gp?`<span>${gp.map(w=>t>=w[1]-.03&&t<w[2]+.08?`<b style="color:#ffcb2e;font-weight:800">${w[0]}</b>`:w[0]).join(' ')}</span>`:'';
 $.cr.style.color=s1&&mC<.3?'#0c2140':'';$.cr.textContent=t>=Q.en?'Previsión del 2 de enero a las 18 h. Puede cambiar.':''};
monta().then(()=>seek(0));
</script></html>'''
open('page.html','w').write(cab+'<div id="v"></div><script>\n'+com+js)
