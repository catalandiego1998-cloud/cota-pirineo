import os
os.chdir('/home/claude/puente');g=open('haz.py').read()
s=open('../lunes28/page.html').read();cab=s[:s.index('<div id="v">')]
def cut(q,a,b):i=q.index(a);return q[i:q.index(b,i)]
com=cut(s,'const clamp=','const CAMP=')+cut(s,'const ola=','function monton')+cut(s,'function sierra()','function cinta')
piezas=cut(g,'const L=(tx','async function monta()').replace("const Y0=1500,NV=true;","")
os.chdir('/home/claude/modelos')
js="let GR=[],D,Q,$={},cx,fx,FL,LAY=[],AM='#ffc81e',MT;const Y0=1500,NV=true;\n"+piezas+r'''
const CM=x=>`${x}<small style="font-size:.36em;letter-spacing:-.02em;margin-left:.06em">cm</small>`;
async function monta(){D=await(await fetch(new URLSearchParams(location.search).get('d'))).json();Q=D.I;
 let g=[];for(const w of D.pal){g.push(w);if(g.length>=4||/[.,:?!]$/.test(w[0])||g.map(q=>q[0]).join(' ').length>21){GR.push(g);g=[]}}if(g.length)GR.push(g);
 const v=document.getElementById('v');
 v.innerHTML=`<canvas id="f" width="1080" height="1920" style="position:absolute;z-index:1"></canvas><canvas id="c" width="1080" height="1920" style="position:absolute;z-index:50"></canvas>
 <div id="E" class="a" style="inset:0;z-index:60">${L(['¿10 o 60?'],'top:236px;font-size:212px;line-height:1;text-shadow:0 8px 40px rgb(8 24 50/.6)','t0')}${L(['Nieve en Astún: los modelos','no se ponen de acuerdo'],'top:468px;font-size:62px;line-height:1.14;letter-spacing:-.03em;text-shadow:0 4px 24px rgb(8 24 50/.6)','t1')}
 <div class="a" id="n1" style="left:92px;width:440px;top:1000px;text-align:center;font:800 262px/1 R;letter-spacing:-.07em;text-shadow:0 10px 50px rgb(8 24 50/.5)">${CM(10)}</div><div class="a" id="n2" style="left:550px;width:440px;top:1000px;text-align:center;font:800 262px/1 R;letter-spacing:-.07em;color:#0c2140">${CM(60)}</div>
 ${L(['Astún, según','cada modelo'],H.replace('150','142'),'a1')}<div class="a" id="sub" style="left:84px;top:584px;font:700 44px/1.1 R;letter-spacing:-.02em;color:#dbe9f8">Nieve arriba, de esta tarde a mañana noche</div>${D.mod.map((m,i)=>`<div class="a mo" style="left:${64+i*194}px;width:176px;top:0;text-align:center"><div class="a mn" style="left:0;width:176px;font:800 112px/1 R;letter-spacing:-.06em"></div><div class="a ml" style="left:-20px;width:216px;top:1512px;font:700 36px/1 R;letter-spacing:-.03em;color:#0c2140">${m[0]}</div></div>`).join('')}
 ${L(['Nosotros','esperamos'],H,'b1')}<div class="a gl ca" id="ka" style="left:80px;top:625px;border-radius:52px;padding:30px 44px 34px"><div style="font:700 48px/1 R;letter-spacing:-.02em">Arriba</div><div id="va" style="font:800 220px/1 R;letter-spacing:-.065em;margin-top:6px"></div></div>
 ${L(['En la base,','casi 40'],H,'b2')}<div class="a gl ca" id="kb" style="left:80px;top:625px;border-radius:52px;padding:30px 44px 34px"><div style="font:700 48px/1 R;letter-spacing:-.02em">Base</div><div id="vb" style="font:800 220px/1 R;letter-spacing:-.065em;margin-top:6px"></div></div>
 ${L(['La lluvia ya','es nieve'],H,'b3')}
 ${L(['¿Tú qué','dices?'],'top:240px;font-size:200px;line-height:.96;text-shadow:0 6px 30px rgb(8 24 50/.5)','q1')}
 <div class="a bo" id="o1" style="left:80px;top:760px;width:446px;height:446px;border-radius:84px;display:flex;align-items:center;justify-content:center;font:800 232px/1 R;letter-spacing:-.07em">${CM(10)}</div><div class="a bo" id="o2" style="left:554px;top:760px;width:446px;height:446px;border-radius:84px;display:flex;align-items:center;justify-content:center;font:800 232px/1 R;letter-spacing:-.07em">${CM(60)}</div>
 <div class="a" id="co" style="left:80px;top:1290px;width:920px;height:140px;border-radius:99px;background:#fff;color:#0c2140;display:flex;align-items:center;padding:0 20px 0 54px;justify-content:space-between;box-shadow:0 20px 60px rgb(4 12 26/.45)"><span id="tx" style="font:700 54px/1 R;letter-spacing:-.025em"></span><span style="width:104px;height:104px;border-radius:99px;background:${AM};display:flex;align-items:center;justify-content:center"><svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#0c2140" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4M5 11l7-7 7 7"/></svg></span></div>
 ${L(['Mañana vemos',`<span style="color:${AM}">quién acierta</span>`],H.replace('150','138'),'z1')}<div class="a" id="wb" style="left:0;width:1080px;top:1478px;text-align:center;font:700 46px/1 R;letter-spacing:-.02em">Tu estación, en cotapirineo.com</div></div>
 <div id="logo"><svg viewBox="0 0 244 102"><polygon points="156,39 118,0 65,52 0,102 123,39 134,49" fill="#fff"/><polygon points="244,96 181,36 54,96" fill="#8dbcec"/></svg><div><b>COTA</b><s>PIRINEO</s></div></div><div id="cap"></div><div id="cr"></div>`;
 v.querySelectorAll('[id]').forEach(e=>$[e.id]=e);$.mo=[...v.querySelectorAll('.mo')].map(e=>[e.querySelector('.mn'),e.querySelector('.ml'),e]);
 await Promise.all(['600','700','800'].map(q=>document.fonts.load(q+' 40px R')));fx=$.f.getContext('2d');cx=$.c.getContext('2d');sierra();montana();let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;FL=[...Array(300)].map(()=>({x:r(),y:r(),z:.3+r()*r()*1.5,f:r()*6.3}));window.LISTO={dur:D.fin}}
function lin(el,t,a,b,st=.06){el.style.display=t>=a-.05&&t<b+.02?'':'none';[...el.querySelectorAll('.ln>span')].forEach((s,i)=>{const q=a<0?1:spring(t-a-i*st,11,.88),o=ei(seg(t,b-.2,b));s.style.transform=`translateY(${(1-q)*118-o*122}%)`})}
const sh=(e,o)=>{e.style.display=o?(e.id==='o1'||e.id==='o2'||e.id==='co'?'flex':''):'none'};
function cielo(x,cam,k=.25){const g=x.createLinearGradient(0,0,0,1600);g.addColorStop(0,'#0f2f5f');g.addColorStop(.5,'#2b64a2');g.addColorStop(1,'#9cc5ea');x.fillStyle=g;x.fillRect(0,0,1080,1920);for(const[c,v]of LAY)x.drawImage(c,-cam*v,0);x.fillStyle=`rgba(12,36,72,${k})`;x.fillRect(0,0,1080,1920)}
function masa(x,X,W,Y,t,fa){x.beginPath();x.moveTo(X,1930);for(let i=0;i<=W;i+=10)x.lineTo(X+i,Y+13*Math.sin((X+i)*.012+fa+t*.5)+7*Math.sin((X+i)*.031+fa));x.lineTo(X+W,1930);x.closePath();const g=x.createLinearGradient(0,Y,0,1920);g.addColorStop(0,'#fff');g.addColorStop(.6,'#dbe9f6');g.addColorStop(1,'#bcd4ea');x.fillStyle=g;x.fill()}
/* baliza de nieve: el palo marcado que se clava para medir */
function baliza(x,X,Yb,esc){x.save();for(let c=0;c<80;c+=10){x.fillStyle=(c/10)%2?'#fff':'#e5202b';x.fillRect(X-17,Yb-(c+10)*esc,34,10*esc)}x.fillStyle='#0c2140';x.beginPath();x.roundRect(X-24,Yb-80*esc-16,48,20,8);x.fill();x.restore()}
window.seek=t=>{const x=cx,f=fx;x.clearRect(0,0,1080,1920);x.textBaseline='alphabetic';
 // 0 · duelo: la misma baliza con 10 y con 60
 const s0=t<Q.en;if(s0){const o=ei(seg(t,Q.en-.25,Q.en));cielo(f,300+22*t,.18);f.fillStyle='rgba(8,26,56,.34)';f.fillRect(0,0,540,1920);copos(x,t+3,1,1.7);const e=11,Yb=1640,cre=.86+.14*eo(t/1.1);baliza(f,62,Yb,e);baliza(f,1018,Yb,e);masa(f,0,540,Yb-10*e*cre,t,1);masa(f,540,540,Yb-60*e*cre,t,3);
  f.save();f.fillStyle=AM;f.shadowColor='rgba(4,12,26,.5)';f.shadowBlur=30;f.fillRect(535,700+(1-eo(t/.5))*200,10,1300);f.restore();
  const z=1+.05*Math.sin(t*3.2);$.n1.style.transform=`translateY(${170+o*900}px) scale(${1+.05*Math.sin(t*3.2+3.1)})`;$.n2.style.transform=`translateY(${170+o*900}px) scale(${z})`;$.n1.style.top='870px';$.n2.style.top='960px'}
 sh($.n1,s0);sh($.n2,s0);lin($.t0,t,-1,Q.en);lin($.t1,t,-1,Q.en);
 // 1 · los cinco modelos
 const s1=t>=Q.en&&t<Q.nos;if(s1){cielo(f,760+22*(t-Q.en),.34);copos(x,t,.7,1.3);const o=ei(seg(t,Q.nos-.25,Q.nos)),E=10.6,Yb=1480;f.fillStyle='#eef5fb';f.fillRect(0,Yb,1080,440);
  D.mod.forEach((m,i)=>{const a=Q.en+.15+i*.13,k=spring(t-a,8,.78),h=Math.max(0,m[1]*E*k*(1-o)),X=64+i*194,on=(i===0&&t>Q.diez&&t<Q.otros)||(i===4&&t>Q.ses),dim=((t>Q.diez&&t<Q.otros&&i!==0)||(t>Q.ses&&i!==4))?1:0;f.save();f.globalAlpha=1-.42*dim;f.shadowColor='rgba(4,12,26,.35)';f.shadowBlur=30;f.shadowOffsetY=10;const g=f.createLinearGradient(0,Yb-h,0,Yb);if(on){g.addColorStop(0,'#ffd84f');g.addColorStop(1,AM)}else{g.addColorStop(0,'#fff');g.addColorStop(1,'#cfe1f3')}f.fillStyle=g;f.beginPath();f.moveTo(X,Yb);f.lineTo(X,Yb-h+18);for(let q=0;q<=176;q+=8)f.lineTo(X+q,Yb-h+7*Math.sin(q*.05+i*2+t*1.2));f.lineTo(X+176,Yb);f.closePath();f.fill();f.restore();
   const n=$.mo[i][0];n.textContent=Math.round(m[1]*clamp(k));const p=i===0?spring(t-Q.diez,13,.5):i===4?spring(t-Q.ses,13,.5):0,at=i===0?Q.diez:i===4?Q.ses:99;n.style.top=`${Yb-h-124}px`;n.style.transform=`scale(${t>at&&on?1+.28*clamp(p,0,1.3):1})`;n.style.transformOrigin='50% 100%';n.style.opacity=clamp(k*2)*(1-.45*dim)*(1-o);n.style.color=on?AM:'#fff';$.mo[i][1].style.opacity=(1-.4*dim)})}
 $.mo.forEach(m=>sh(m[2],s1));lin($.a1,t,Q.en,Q.nos);sh($.sub,s1);if(s1)$.sub.style.opacity=eo(seg(t,Q.en+.3,Q.en+.6))*(1-seg(t,Q.nos-.2,Q.nos));
 // 2 · nuestra cifra: de la cima a la base, y la lluvia que pasa a nieve
 const s2=t>=Q.nos&&t<Q.tu;if(s2){const u=eio(seg(t,Q.ycasi-.25,Q.cuar+.3)),cam=lerp(-640,1080,u)+14*(t-Q.nos),cam0=cam,w=seg(u,.5,1)*(1-eio(seg(t,Q.conv-.1,Q.nieve+.25))),ln=lerp(2050,3500,eio(seg(t,Q.porque+.35,Q.nieve+.35)));const llu=u*eo(seg(t,Q.porque-.35,Q.porque))*(1-eio(seg(t,Q.conv-.1,Q.nieve+.2)));escena(f,t,cam0,1.05,u<.02?2050:ln,.8*llu);velo(f,.16+.5*u);copos(x,t,1-.85*llu,1.6);agua(x,t,llu)}
 lin($.b1,t,Q.nos,Q.ycasi+.05);lin($.b2,t,Q.ycasi+.1,Q.porque);lin($.b3,t,Q.porque+.05,Q.tu);
 {const o=ei(seg(t,Q.ycasi-.12,Q.ycasi+.1)),s=t>=Q.nos&&t<Q.ycasi+.12;sh($.ka,s);if(s){const p=spring(t-Q.cinc+.25,10,.75);$.ka.style.transform=`translateX(${(1-p)*-900-o*1100}px)`;$.va.innerHTML=CM(Math.round(D.alta*eo(seg(t,Q.cinc-.1,Q.cinc+.6))))}
  const o2=ei(seg(t,Q.tu-.22,Q.tu)),sb=t>=Q.ycasi&&t<Q.tu;sh($.kb,sb);if(sb){const p=spring(t-Q.cuar+.3,10,.75);$.kb.style.transform=`translateX(${(1-p)*-900-o2*1100}px)`;$.vb.innerHTML=CM(Math.round(D.base*eo(seg(t,Q.cuar-.1,Q.cuar+.6))))}}
 // 3 · vota
 const s3=t>=Q.tu;if(s3){escena(f,t,-1060+16*(t-Q.tu),1.06,2700);f.fillStyle='rgba(12,34,68,.46)';f.fillRect(0,0,1080,1920);copos(x,t,.75,1.2)}
 lin($.q1,t,Q.tu,Q.man);lin($.z1,t,Q.man+.02,99);sh($.o1,s3);sh($.o2,s3);sh($.co,s3);sh($.wb,s3);$.wb.style.opacity=eo(seg(t,Q.man,Q.man+.4));
 if(s3){const bot=(e,i,at)=>{const p=spring(t-Q.tu-.12-i*.08,10,.72),d=t-at,to=d>0?Math.exp(-5*d):0,al=t>Q.dej?(Math.floor((t-Q.dej)/.62)%2===i?1:0):(d>0&&(i===1||t<Q.s2)?1:0);e.style.transform=`translateY(${(1-p)*1300}px) scale(${1-.1*to*Math.sin(Math.min(d,.5)*12)+.035*al})`;e.style.background=al?AM:'rgb(255 255 255/.20)';e.style.color=al?'#0c2140':'#fff';e.style.boxShadow=al?'0 24px 70px rgb(4 12 26/.5)':'inset 0 0 0 4px rgb(255 255 255/.5)'};bot($.o1,0,Q.d2);bot($.o2,1,Q.s2);
  const p=spring(t-Q.dej-.02,10,.78);$.co.style.transform=`translateY(${(1-p)*800}px)`;const T='Escribe 10 o 60',n=Math.round(T.length*seg(t,Q.dej+.3,Q.dej+1.05));$.tx.innerHTML=T.slice(0,n)+(Math.floor(t*2.6)%2?'<span style="color:#1b6fd0;font-weight:600">|</span>':'')}
 for(const c of[Q.en,Q.nos,Q.tu]){const u=(t-c)/.24;if(Math.abs(u)<1){f.fillStyle=`rgba(214,230,246,${.8*Math.pow(1-Math.abs(u),.7)})`;f.fillRect(0,0,1080,1920)}}
 const gp=GR.find((g,i)=>t>=g[0][1]-.06&&t<Math.min(g[g.length-1][2]+.35,GR[i+1]?GR[i+1][0][1]-.06:1e9));$.cap.innerHTML=gp?`<span>${gp.map(w=>t>=w[1]-.03&&t<w[2]+.08?`<b style="color:#ffcb2e;font-weight:800">${w[0]}</b>`:w[0]).join(' ')}</span>`:'';
 $.cr.style.color=s1?'#0c2140':'';$.cr.textContent=t>=Q.en?'Previsión del 2 de enero a las 18 h. Puede cambiar.':''};
monta().then(()=>seek(0));
</script></html>'''
open('page.html','w').write(cab+'<div id="v"></div><script>\n'+com+js)
