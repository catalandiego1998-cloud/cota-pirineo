// Reel del martes «¿Dónde miras la nieve?» (por qué Cota Pirineo), rehecho con la animación nueva y la voz ya generada.
// Plano continuo: cielo (apps genéricas → los cinco modelos en el viento) → montaña (AROME 1,5 km, nieve en tres alturas, 15 días)
// → la web en un móvil (parte, carreteras, aludes, webcams) → aviso de paquetón → pantalla de inicio → cierre.
import { PALABRAS } from './palabras.js';
const W = 1080, H = 1920, V = 0.45;
const C = { bg: '#F6FAFD', ice: '#E2F3FD', ice2: '#BEE1F4', ice3: '#92C6E5', navy: '#0C2140', navy2: '#1E3B61', muted: '#546271', line: '#D9E3EA',
  on: '#EFF6FB', on2: '#AEC8DC', snow: '#006AC0', sun: '#EFB146', white: '#FFFFFF', rockL: '#3A5A86', rockD: '#22406A' };
const FD = 'Rethink', FB = 'Onest';
const MODELS = [['Europeo', 'ECMWF', '#5B8DEF', 'europeo'], ['Alemán', 'ICON', '#E86A7A', 'alemán'], ['Americano', 'GFS', '#4DBE86', 'americano'], ['Francés', 'Météo-France', '#A57BE0', 'francés'], ['Británico', 'UKMO', '#F0A04B', 'británico']];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const pr = (a, b, t) => clamp((t - a) / (b - a));
const sp = x => x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 4);
const rnd = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// momento (en el vídeo) en que suena una palabra; `after` busca a partir de otra palabra
const w = (word, after = 0) => { const i = PALABRAS.findIndex((p, k) => k >= after && p[0].toLowerCase().startsWith(word.toLowerCase())); return PALABRAS[i][1] + V; };
const idx = word => PALABRAS.findIndex(p => p[0].toLowerCase().startsWith(word.toLowerCase()));

const T = {
  apps: w('cualquier'), cruz: w('Para'), mejor: w('mejor'), s2: w('Cota') - .3, solo: w('solo'), cinco: w('cinco'),
  models: MODELS.map(m => w(m[3])), medio: w('queda'), pan1: [w('Y', idx('medio')) - .35, w('Y', idx('medio')) + .45],
  h48: w('48'), arome: w('AROME'), km: w('1,5'), montes: w('montañas'), lines: [w('arriba'), w('medio', idx('arriba')), w('base')], d15: w('15'),
  pan2: [w('cada') - .15, w('cada') + .7], hasta: w('hasta'), misma: w('misma'), parte: w('parte'), carr: w('carreteras'), alud: w('aludes'), cams: w('82'),
  paq: w('paquetón'), campana: w('campanita'), movil: w('móvil'), inicio: w('pantalla', idx('añádela')), app: w('app.'), gratis: w('Gratis'), anuncios: w('anuncios'),
  end: w('17') - .3, cota: w('Cota', idx('Andorra.')), dur: 48.9,
};
const EV = [{ t: 0, type: 'voz', at: V }, { t: 0, type: 'wind', dur: T.pan1[1] }];
[T.pan1, T.pan2].forEach(p => EV.push({ t: p[0], type: 'whoosh', dur: p[1] - p[0] })); EV.push({ t: T.end, type: 'whoosh', dur: .7 });

const CAM1 = 900, CAM1b = 1150, CAM2 = 3100;
const camY = t => lerp(0, CAM1, eio(pr(...T.pan1, t))) + lerp(0, CAM1b - CAM1, eio(pr(T.lines[0] - .7, T.lines[0] - .05, t))) + lerp(0, CAM2 - CAM1b, eio(pr(...T.pan2, t)));

function popText(ctx, t, segs, o) {
  ctx.font = `${o.weight || 800} ${o.size}px ${o.font || FD}`; ctx.letterSpacing = '0px';
  const chars = []; for (const [s, c] of segs) for (const ch of s) chars.push([ch, c]);
  const ws = chars.map(([ch]) => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0);
  let x = o.align === 'left' ? o.x : o.x - tot / 2;
  const out = o.out != null ? eio(pr(o.out, o.out + .4, t)) : 0;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const base = ctx.globalAlpha;
  chars.forEach(([ch, col], i) => {
    const k = sp(t - o.t0 - i * (o.stagger ?? .022));
    if (k > 0 && out < 1) { ctx.save(); ctx.globalAlpha = base * clamp(k * 2) * (1 - out) * (o.alpha ?? 1); ctx.fillStyle = col;
      ctx.translate(x + ws[i] / 2, o.y + (1 - k) * (o.rise ?? 60) - out * (140 + i * 3)); const s = .6 + .4 * Math.min(k, 1.15); ctx.scale(s, s); ctx.fillText(ch, -ws[i] / 2, 0); ctx.restore(); }
    x += ws[i];
  });
}

// ---------- fondo (cielo, estrellas, montaña, suelo claro de la web) ----------
const R0 = rnd(4);
const STARS = Array.from({ length: 160 }, () => [R0() * W, R0() * 2700, .6 + R0() * 1.6, R0() * 6]);
const FLAKES = Array.from({ length: 150 }, () => [R0() * W, R0() * H, 1.2 + R0() * 3.2, .4 + R0() * .9, R0() * 6]);
const MT = [[-80, 2950], [60, 2500], [190, 2280], [300, 2020], [400, 1830], [470, 1720], [560, 1560], [640, 1680], [720, 1760], [820, 1950], [930, 2120], [1040, 2300], [1160, 2560], [1160, 2950]];
const SPINE = [[560, 1560], [535, 1800], [575, 2050], [520, 2350], [560, 2650], [520, 2950]];
const BACK = [[-60, 1900], [80, 1700], [180, 1760], [260, 1640], [330, 1700], [760, 1690], [860, 1600], [960, 1720], [1140, 1650], [1140, 2300], [-60, 2300]];
const poly = (ctx, pts, dy) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y - dy) : ctx.moveTo(x, y - dy)); ctx.closePath(); };
function snowEdge(ctx, y, dy) { const r = rnd(9); ctx.beginPath(); ctx.moveTo(-100, -5000); ctx.lineTo(-100, y - dy);
  for (let x = -100; x <= 1180; x += 36) ctx.lineTo(x, y - dy + (r() - .5) * 46 + Math.sin(x / 60) * 14); ctx.lineTo(1180, -5000); ctx.closePath(); }
function background(ctx, t, cy) {
  const g = ctx.createLinearGradient(0, -cy, 0, 2900 - cy); g.addColorStop(0, '#071630'); g.addColorStop(.6, C.navy); g.addColorStop(1, C.navy2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, ph] of STARS) { const sy = y - cy; if (sy < -10 || sy > H) continue; ctx.globalAlpha = .35 + .35 * Math.sin(t * 2 + ph); ctx.fillStyle = C.on; ctx.beginPath(); ctx.arc(x, sy, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function drawMountain(ctx, cy) {
  ctx.fillStyle = '#16305A'; poly(ctx, BACK, cy); ctx.fill(); ctx.fillStyle = C.rockD; poly(ctx, MT, cy); ctx.fill();
  ctx.save(); poly(ctx, MT, cy); ctx.clip(); ctx.fillStyle = C.rockL; poly(ctx, [[-200, 3000], ...SPINE, [520, 3000]], cy); ctx.fill();
  ctx.save(); snowEdge(ctx, 2050, cy); ctx.clip(); ctx.fillStyle = C.ice2; poly(ctx, MT, cy); ctx.fill(); ctx.fillStyle = C.on; poly(ctx, [[-200, 3000], ...SPINE, [520, 3000]], cy); ctx.fill(); ctx.restore();
  ctx.restore();
}
function mountain(ctx, t, cy) {
  if (!(1550 - cy > H || 2950 - cy < 0)) drawMountain(ctx, cy);
  if (2950 - cy > H) return;
  ctx.fillStyle = C.bg; ctx.beginPath(); ctx.moveTo(0, 2930 - cy);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 2930 - cy + Math.sin(x / 130) * 18); ctx.lineTo(W, H + 4000); ctx.lineTo(0, H + 4000); ctx.closePath(); ctx.fill();
}
function flakes(ctx, t, cy, amt = 1) {
  ctx.fillStyle = C.on;
  for (const [x0, y0, r, v, ph] of FLAKES) {
    let y = (y0 + t * 140 * v - cy * .35) % H; if (y < 0) y += H;
    const x = (x0 + Math.sin(t * .8 + ph) * 24 + W) % W; if (y + cy > 2900) continue;
    ctx.globalAlpha = (.35 + .4 * (r / 4.4)) * amt; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// viento: cada línea es de un modelo y se enciende cuando la voz lo nombra; al «quedarse con el del medio» todas se vuelven blancas
const R1 = rnd(21);
const field = (x, y) => [1, .32 * Math.sin(x / 230 + y / 170) + .18 * Math.cos(y / 90 - x / 400) - .55 * Math.exp(-Math.pow((y - 1500) / 200, 2)) * Math.exp(-Math.pow((x - 560) / 380, 2))];
const LINES = Array.from({ length: 330 }, (_, i) => {
  let x = -260 + R1() * 300, y = 380 + R1() * 1200; const pts = [[x, y]];
  for (let s = 0; s < 260; s++) { const [u, v] = field(x, y), n = Math.hypot(u, v); x += u / n * 6; y += v / n * 6; pts.push([x, y]); if (x > W + 60) break; }
  return { pts, m: i % 5, off: R1() * pts.length, sp: 55 + R1() * 40, len: 14 + Math.floor(R1() * 16), w: .8 + R1() * 1.8 };
});
function wind(ctx, t, cy) {
  if (cy > 1700) return; const wt = eio(pr(T.medio, T.medio + .8, t));
  ctx.lineCap = 'round';
  for (const L of LINES) {
    const on = pr(T.models[L.m] - .1, T.models[L.m] + .5, t), a = lerp(.25, 1, on);
    const n = L.pts.length, head = (L.off + t * L.sp) % (n + L.len);
    const i0 = Math.max(0, Math.floor(head - L.len)), i1 = Math.min(n - 1, Math.floor(head)); if (i1 - i0 < 2) continue;
    ctx.strokeStyle = mixc(on > 0 ? MODELS[L.m][2] : C.on2, C.on, wt); ctx.globalAlpha = a * (.22 + .4 * (L.w / 2.6)); ctx.lineWidth = L.w;
    ctx.beginPath(); for (let k = i0; k <= i1; k++) { const [x, y] = L.pts[k]; k === i0 ? ctx.moveTo(x, y - cy) : ctx.lineTo(x, y - cy); } ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------- iconos y piezas ----------
function cloudIcon(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - 18 * s, y + 4 * s, 16 * s, 0, 7); ctx.arc(x + 4 * s, y - 8 * s, 22 * s, 0, 7); ctx.arc(x + 22 * s, y + 6 * s, 14 * s, 0, 7); ctx.fill(); ctx.fillRect(x - 18 * s, y + 4 * s, 40 * s, 16 * s); }
// tres apps del tiempo genéricas (ninguna marca real): sol y nube en azul, copo en rojo, nube con lluvia en morado
function appIcon(ctx, i) {
  const bgs = [['#3FA2F7', '#1766C9'], ['#F0524A', '#C2231E'], ['#6E5BD6', '#3B2C8F']];
  const g = ctx.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, bgs[i][0]); g.addColorStop(1, bgs[i][1]);
  ctx.fillStyle = g; rr(ctx, -80, -80, 160, 160, 38); ctx.fill();
  if (i === 0) {
    ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.arc(-20, -22, 30, 0, 7); ctx.fill();
    ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let a = 0; a < 8; a++) { const r = a * Math.PI / 4; ctx.beginPath(); ctx.moveTo(-20 + Math.cos(r) * 40, -22 + Math.sin(r) * 40); ctx.lineTo(-20 + Math.cos(r) * 50, -22 + Math.sin(r) * 50); ctx.stroke(); }
    cloudIcon(ctx, 12, 16, 1.25, '#FFFFFF');
  } else if (i === 1) {
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let a = 0; a < 6; a++) { const r = a * Math.PI / 3 - Math.PI / 2, cx = Math.cos(r), sy = Math.sin(r);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx * 52, sy * 52); ctx.stroke();
      for (const sg of [-1, 1]) { const r2 = r + sg * .7; ctx.beginPath(); ctx.moveTo(cx * 30, sy * 30); ctx.lineTo(cx * 30 + Math.cos(r2) * 18, sy * 30 + Math.sin(r2) * 18); ctx.stroke(); } }
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
  } else {
    cloudIcon(ctx, 0, -18, 1.35, '#FFFFFF');
    ctx.strokeStyle = '#9FD4FF'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    [-30, 0, 30].forEach((x, k) => { ctx.beginPath(); ctx.moveTo(x + 6, 30 + (k % 2) * 8); ctx.lineTo(x - 4, 52 + (k % 2) * 8); ctx.stroke(); });
  }
}
function logoShape(ctx, cx, cy, s, k1 = 1, k2 = 1) {
  if (k1 > 0) { ctx.fillStyle = C.on; ctx.beginPath(); const y = cy + (1 - k1) * 260; ctx.moveTo(cx - 131 * s, y + 52 * s); ctx.lineTo(cx + 131 * s, y + 52 * s); ctx.lineTo(cx + 73 * s, y - 52 * s); ctx.lineTo(cx - 73 * s, y - 52 * s); ctx.closePath(); ctx.fill(); }
  if (k2 > 0) { ctx.fillStyle = C.ice3; ctx.beginPath(); const y = cy - (1 - k2) * 300; ctx.moveTo(cx, y - 178 * s); ctx.lineTo(cx + 64 * s, y - 66 * s); ctx.lineTo(cx - 64 * s, y - 66 * s); ctx.closePath(); ctx.fill(); }
}
function chip(ctx, x, y, s, name, tag, col, fill = 'rgba(12,33,64,.82)', txt = C.on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `700 34px ${FB}`; ctx.letterSpacing = '0px'; const w1 = ctx.measureText(name).width; ctx.font = `600 22px ${FB}`; const w2 = tag ? ctx.measureText(tag).width + 18 : 0;
  const w_ = 54 + w1 + w2 + 26, h = 72;
  ctx.fillStyle = fill; rr(ctx, -w_ / 2, -h / 2, w_, h, 36); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-w_ / 2 + 34, 0, 9, 0, 7); ctx.fill();
  ctx.fillStyle = txt; ctx.font = `700 34px ${FB}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, -w_ / 2 + 54, 2);
  if (tag) { ctx.globalAlpha = .7; ctx.font = `600 22px ${FB}`; ctx.fillText(tag, -w_ / 2 + 54 + w1 + 14, 4); }
  ctx.restore();
}
function pill(ctx, x, y, s, text, bg, fg, size = 34, font = FB, weight = 700) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `${weight} ${size}px ${font}`; ctx.letterSpacing = '0px';
  const tw = ctx.measureText(text).width + size * 1.4, h = size * 1.9; ctx.fillStyle = bg; rr(ctx, -tw / 2, -h / 2, tw, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * .06); ctx.restore();
}

// ---------- escenas ----------
function scene1(ctx, t, cy) {
  if (t > T.s2 + .5) return;
  const out = T.s2 - .35;
  popText(ctx, t, [['¿Miras la nieve en', C.on]], { x: 540, y: 520, size: 76, t0: .2, out });
  popText(ctx, t, [['cualquier app?', C.sun]], { x: 540, y: 620, size: 92, t0: .55, out });
  // tres apps genéricas, tachadas
  const ex = eio(pr(T.mejor - .1, T.mejor + .3, t));
  [-1, 0, 1].forEach((d, i) => { const k = sp(t - T.apps - i * .12); if (k <= 0 || ex >= 1) return;
    ctx.save(); ctx.translate(540 + d * 200, 880 + ex * 60); ctx.scale(k * (1 - ex), k * (1 - ex)); ctx.globalAlpha = 1 - ex;
    appIcon(ctx, i); ctx.restore(); });
  const kx = eo(pr(T.cruz, T.cruz + .35, t));
  if (kx > 0 && ex < 1) { ctx.save(); ctx.globalAlpha = 1 - ex; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(300, 930); ctx.lineTo(300 + 480 * kx, 830); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = '#E8553D'; ctx.lineWidth = 13; ctx.stroke(); ctx.restore(); }
  // «hay algo mejor»: el logo se monta
  const k1 = sp(t - T.mejor - .05), k2 = sp(t - T.mejor - .25), lo = eio(pr(out, out + .4, t));
  if (k1 > 0 && lo < 1) { ctx.save(); ctx.globalAlpha = 1 - lo; logoShape(ctx, 540, 950 - lo * 100, .9, k1, k2); ctx.restore(); }
}
// gráfica de los modelos: una curva por modelo cuando la voz lo nombra; al final, la del medio (mediana) en grueso
const CH = [60, 640, 960, 560], NPT = 15;
const MCURVES = MODELS.map((m, i) => { const r = rnd(31 + i * 7); return Array.from({ length: NPT }, (_, k) => clamp(.18 + .55 * Math.max(0, Math.sin((k - 3.2) / 2.1 + i * .35)) * (.75 + .5 * r()) + .12 * (r() - .5) + (k > 9 ? .25 * Math.sin(k * .9 + i) : 0), .02, .98)); });
const MEDIAN = Array.from({ length: NPT }, (_, k) => MCURVES.map(c => c[k]).sort((a, b) => a - b)[2]);
const LONE = MCURVES[1];
function curve(ctx, pts, prog, x0, y0, w_, h_) {
  const n = pts.length - 1, upto = prog * n; ctx.beginPath();
  for (let k = 0; k <= Math.ceil(upto); k++) { const kk = Math.min(k, upto), i = Math.floor(kk), f = kk - i, v = lerp(pts[i], pts[Math.min(i + 1, n)], f);
    const x = x0 + w_ * kk / n, y = y0 + h_ * (1 - v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
}
function scene2(ctx, t, cy) {
  if (t < T.s2 || cy > 1400) return;
  const o = -cy, gone2 = eio(pr(T.pan1[0], T.pan1[0] + .3, t)); if (gone2 >= 1) return; ctx.save(); ctx.globalAlpha = 1 - gone2;
  popText(ctx, t, [['No se fía de', C.on]], { x: 540, y: 410 + o, size: 74, t0: T.s2 });
  popText(ctx, t, [['un solo modelo', C.sun]], { x: 540, y: 500 + o, size: 74, t0: T.solo - .2 });
  const kp = eo(pr(T.solo - .3, T.solo + .2, t)); if (kp <= 0) { ctx.restore(); return; }
  const [x, y0, w_, h_] = CH, y = y0 + o + (1 - kp) * 80, px = x + 50, py = y + 110, pw = w_ - 100, ph = h_ - 190;
  ctx.save(); ctx.globalAlpha *= kp; ctx.fillStyle = 'rgba(12,33,64,.78)'; rr(ctx, x, y, w_, h_, 34); ctx.fill(); ctx.strokeStyle = 'rgba(174,200,220,.25)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(174,200,220,.14)'; ctx.lineWidth = 1.5; for (let g = 0; g <= 4; g++) { ctx.beginPath(); ctx.moveTo(px, py + ph * g / 4); ctx.lineTo(px + pw, py + ph * g / 4); ctx.stroke(); }
  ctx.fillStyle = C.on2; ctx.font = `600 24px ${FB}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Nieve prevista ↑', px, py + ph + 44); ctx.textAlign = 'right'; ctx.fillText('15 días →', px + pw, py + ph + 44);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // «un solo modelo»: una línea sola, tachada
  const lone = eio(pr(T.solo - .1, T.solo + .9, t)), loneOut = pr(T.cinco - .5, T.cinco - .1, t);
  if (lone > 0 && loneOut < 1) { ctx.save(); ctx.globalAlpha *= 1 - loneOut; ctx.strokeStyle = C.on2; ctx.lineWidth = 6; curve(ctx, LONE, lone, px, py, pw, ph);
    const kx = sp(t - T.solo - .6); if (kx > 0) { ctx.translate(px + pw / 2, py + ph / 2); ctx.scale(kx, kx); ctx.strokeStyle = '#E8553D'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, 60); ctx.moveTo(60, -60); ctx.lineTo(-60, 60); ctx.stroke(); } ctx.restore(); }
  const k5 = sp(t - T.cinco), k5o = pr(T.models[0] - .3, T.models[0], t);
  if (k5 > 0 && k5o < 1) { ctx.save(); ctx.globalAlpha *= 1 - k5o; ctx.translate(px + pw / 2, py + ph / 2); ctx.scale(k5, k5); ctx.fillStyle = C.sun; ctx.font = `800 170px ${FD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('×5', 0, 0); ctx.restore(); }
  // los cinco modelos
  const med = eio(pr(T.medio, T.medio + .9, t));
  MODELS.forEach(([n, tag, col], i) => { const d = eio(pr(T.models[i] - .05, T.models[i] + .75, t)); if (d <= 0) return;
    ctx.save(); ctx.globalAlpha *= lerp(1, .28, eio(pr(T.medio - .1, T.medio + .3, t))); ctx.strokeStyle = col; ctx.lineWidth = 5; curve(ctx, MCURVES[i], d, px, py, pw, ph); ctx.restore();
    const k = sp(t - T.models[i]); if (k > 0) { ctx.save(); ctx.globalAlpha *= 1 - .5 * med; ctx.translate(px + 10 + i * 178, y + 52 - 12); ctx.scale(k, k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(10, -8, 9, 0, 7); ctx.fill();
      ctx.fillStyle = C.on; ctx.font = `700 24px ${FB}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n, 26, 0); ctx.restore(); } });
  if (med > 0) { ctx.save(); ctx.shadowColor = 'rgba(239,177,70,.7)'; ctx.shadowBlur = 24; ctx.strokeStyle = C.white; ctx.lineWidth = 11; curve(ctx, MEDIAN, med, px, py, pw, ph); ctx.restore(); }
  ctx.restore();
  const km = sp(t - T.medio - .5); if (km > 0) pill(ctx, 540, y0 + h_ + 70 + o, km, 'Se queda con el del medio', C.sun, C.navy, 34, FD, 800);
  ctx.restore();
}
// AROME como un radar: mapa de relieve con la nieve prevista en colores de radar; primero el modelo global a cuadros,
// luego el barrido del radar descubre el detalle de AROME (1,5 km), que sigue las montañas
const RW = 960, RH = 720, RX = 60, RY = 420;
let RAD = null;
function buildRadar() {
  const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1), su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(a, b, su), lerp(c, d, su), sv); };
  const ridge = (x, y) => { let v = 0, amp = .55, fr = 1 / 85; for (let k = 0; k < 5; k++) { const n = 1 - Math.abs(vn(x * fr, y * fr) * 2 - 1); v += n * n * amp; amp *= .5; fr *= 2.1; } return v; };
  const GW = 320, GH = 240, Hm = new Float32Array(GW * GH), P = new Float32Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const band = Math.exp(-Math.pow((y - GH * .48) / (GH * .3), 2)); const h = ridge(x + 20, y + 450) * (.3 + .8 * band); Hm[y * GW + x] = h;
    P[y * GW + x] = clamp((h - .32) * 2.4 + (vn(x / 30, y / 30) - .5) * .5 + (vn(x / 9, y / 9) - .5) * .25); }
  const RAMP = [[0, [0, 0, 0, 0]], [.12, [127, 211, 255, 150]], [.35, [46, 139, 255, 200]], [.55, [38, 194, 129, 215]], [.75, [246, 215, 67, 225]], [1, [240, 138, 36, 235]]];
  const ramp = v => { for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) { const [a, A] = RAMP[i - 1], [b, B] = RAMP[i], f = (v - a) / (b - a); return A.map((q, k) => q + (B[k] - q) * f); } return RAMP[RAMP.length - 1][1]; };
  const mk = (coarse) => { const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH; const g = cv.getContext('2d'), im = g.createImageData(GW, GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x, h = Hm[i], sh = clamp(.5 + (Hm[i] - Hm[Math.max(0, i - GW - 1)]) * 6);
      let base = [14 + 40 * h + 30 * sh, 30 + 60 * h + 34 * sh, 56 + 70 * h + 40 * sh];
      let p = P[i]; if (coarse) { const bx = Math.floor(x / 26) * 26, by = Math.floor(y / 26) * 26; let s = 0, n = 0; for (let yy = by; yy < Math.min(GH, by + 26); yy += 3) for (let xx = bx; xx < Math.min(GW, bx + 26); xx += 3) { s += P[yy * GW + xx]; n++; } p = s / n * .9; }
      const c = ramp(p), a = c[3] / 255; im.data[i * 4] = base[0] * (1 - a) + c[0] * a; im.data[i * 4 + 1] = base[1] * (1 - a) + c[1] * a; im.data[i * 4 + 2] = base[2] * (1 - a) + c[2] * a; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return cv; };
  RAD = { coarse: mk(true), fine: mk(false) };
}
function radar(ctx, t, cy) {
  const kin = eo(pr(T.h48 - .5, T.h48 + .1, t)), kout = eio(pr(T.lines[0] - .9, T.lines[0] - .45, t)); if (kin <= 0 || kout >= 1) return;
  if (!RAD) buildRadar();
  const y = RY + (1 - kin) * 120 - kout * 80;
  ctx.save(); ctx.globalAlpha = kin * (1 - kout);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24; ctx.fillStyle = '#081A33'; rr(ctx, RX, y, RW, RH, 34); ctx.fill(); ctx.restore();
  ctx.save(); rr(ctx, RX, y, RW, RH, 34); ctx.clip();
  const zoom = 1 + .35 * eio(pr(T.montes - .2, T.montes + 1.2, t)), zx = RX + RW * .55, zy = y + RH * .5;
  ctx.translate(zx, zy); ctx.scale(zoom, zoom); ctx.translate(-zx, -zy);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(RAD.coarse, RX, y, RW, RH);
  // barrido del radar: lo ya barrido muestra AROME
  const cx = RX + RW / 2, cyy = y + RH / 2, sw = pr(T.arome, T.arome + 2.4, t), ang = -Math.PI / 2 + sw * Math.PI * 2;
  if (sw > 0) { ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cyy); ctx.arc(cx, cyy, 900, -Math.PI / 2, ang); ctx.closePath(); ctx.clip(); ctx.drawImage(RAD.fine, RX, y, RW, RH); ctx.restore(); }
  ctx.restore(); ctx.save(); rr(ctx, RX, y, RW, RH, 34); ctx.clip();
  ctx.strokeStyle = 'rgba(160,255,200,.22)'; ctx.lineWidth = 2; for (const r of [120, 240, 360, 480]) { ctx.beginPath(); ctx.arc(cx, cyy, r, 0, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(cx - 600, cyy); ctx.lineTo(cx + 600, cyy); ctx.moveTo(cx, cyy - 600); ctx.lineTo(cx, cyy + 600); ctx.stroke();
  if (sw > 0 && sw < 1) { for (let k = 0; k < 24; k++) { const a0 = ang - k * .035; ctx.fillStyle = `rgba(120,255,170,${.22 * (1 - k / 24)})`; ctx.beginPath(); ctx.moveTo(cx, cyy); ctx.arc(cx, cyy, 900, a0 - .035, a0); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = 'rgba(170,255,200,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cyy); ctx.lineTo(cx + Math.cos(ang) * 900, cyy + Math.sin(ang) * 900); ctx.stroke(); }
  ctx.restore();
  // etiquetas: modelo global → AROME
  const lg = 1 - pr(T.arome + .4, T.arome + .8, t); if (lg > 0) { ctx.save(); ctx.globalAlpha *= lg; pill(ctx, RX + 200, y + 56, 1, 'Modelo global', 'rgba(8,26,51,.85)', C.on2, 28); ctx.restore(); }
  if (t >= T.arome) { const s = 'AROME', n = Math.floor(pr(T.arome, T.arome + .9, t) * 5), r = rnd(Math.floor(t * 20)); let txt = '';
    for (let i = 0; i < 5; i++) txt += i < n ? s[i] : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r() * 26)];
    ctx.fillStyle = C.sun; ctx.font = `800 150px ${FD}`; ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, 540, y - 40); ctx.letterSpacing = '0px'; }
  const kk = sp(t - T.km); if (kk > 0) pill(ctx, RX + RW - 230, y + RH - 56, kk, 'AROME · 1,5 km', C.sun, C.navy, 30, FD, 800);
  // leyenda de colores
  const lx = RX + 40, ly = y + RH - 70; ctx.fillStyle = 'rgba(8,26,51,.8)'; rr(ctx, lx - 16, ly - 34, 300, 70, 20); ctx.fill();
  ['#7FD3FF', '#2E8BFF', '#26C281', '#F6D743', '#F08A24'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(lx + i * 34, ly - 6, 34, 16); });
  ctx.fillStyle = C.on2; ctx.font = `600 20px ${FB}`; ctx.textAlign = 'left'; ctx.fillText('Nieve: poca → mucha', lx, ly - 12);
  pill(ctx, RX + RW - 190, y + 56, sp(t - T.h48), 'Primeras 48 horas', C.on, C.navy, 28);
  ctx.restore();
}
const ALT = [['Arriba', 1850], ['En medio', 2150], ['Base', 2450]];
function scene3(ctx, t, cy) {
  if (cy < 300 || cy > 2900 || t < T.pan1[0]) return;
  radar(ctx, t, cy);
  const o = -cy;
  popText(ctx, t, [['La nieve en ', C.on], ['3 alturas', C.sun]], { x: 540, y: CAM1b + 250 + o, size: 80, t0: T.lines[0] - .45, out: T.pan2[0] - .2 });
  ALT.forEach(([lab, wy], i) => {
    const d = eo(pr(T.lines[i], T.lines[i] + .55, t)); if (d <= 0) return; const y = wy + o;
    ctx.save(); ctx.strokeStyle = C.sun; ctx.lineWidth = 4; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(40 + 1000 * d, y); ctx.stroke(); ctx.restore();
    const k = sp(t - T.lines[i] - .05); if (k > 0) { ctx.save(); ctx.translate(60, y - 34); ctx.scale(k, k); ctx.font = `700 32px ${FB}`; const tw = ctx.measureText(lab).width + 40;
      ctx.fillStyle = C.navy; rr(ctx, 0, -28, tw, 56, 28); ctx.fill(); ctx.fillStyle = C.on; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lab, 20, 1); ctx.restore(); }
  });
}
// el móvil con la web de verdad (captura de Cerler del 13/12) y luego la pantalla de bloqueo y la de inicio
const PH = [130, 330, 560, 1030], PAGE = new Image(); PAGE.src = 'assets/pagina.jpg'; const ICON = new Image(); ICON.src = 'assets/icon-512.png'; const TAB = new Image(); TAB.src = 'assets/tabla-dias.jpg'; const LAB = new Image(); LAB.src = 'assets/tabla-lab.png';
export const ready = Promise.all([PAGE, ICON, TAB, LAB].map(i => i.decode()));
const STOPS = [[T.parte, 5040], [T.carr, 5880], [T.alud, 6520]];
function phoneFrame(ctx, x, y, w, h) {
  ctx.save(); ctx.shadowColor = 'rgba(12,33,64,.25)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24; ctx.fillStyle = '#0A1426'; rr(ctx, x - 18, y - 18, w + 36, h + 36, 70); ctx.fill(); ctx.restore();
}
function scene4(ctx, t, cy) {
  if (cy < 1900 || t > T.end + 1) return;
  const o = CAM2 - cy, [x, y0, w, h] = PH, y = y0 + o, kp = eo(pr(T.pan2[1] - .4, T.pan2[1] + .4, t)), py = y + (1 - kp) * 400;
  popText(ctx, t, [['Hasta ', C.navy], ['15 días', C.snow]], { x: 540, y: 220 + o, size: 74, t0: T.hasta - .25, out: T.misma - .45 });
  popText(ctx, t, [['Todo en una pantalla', C.navy]], { x: 540, y: 220 + o, size: 70, t0: T.misma, out: T.paq - .4 });
  { const k = sp(t - T.d15), g = pr(T.parte - .4, T.parte, t); if (k > 0 && g < 1) { ctx.save(); ctx.globalAlpha = 1 - g; ctx.translate(860, 620 + o); ctx.scale(k, k);
    ctx.fillStyle = C.sun; rr(ctx, -110, -80, 220, 160, 36); ctx.fill(); ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = `800 96px ${FD}`; ctx.fillText(Math.round(15 * eo(pr(T.d15, T.d15 + .7, t))), 0, 26); ctx.font = `700 30px ${FB}`; ctx.fillText('días', 0, 64); ctx.restore(); } }
  phoneFrame(ctx, x, py, w, h);
  ctx.save(); rr(ctx, x, py, w, h, 52); ctx.clip();
  // 1) la web
  const sc = w / 780; let src = 4700;
  STOPS.forEach(([s, yy], i) => { src = lerp(src, yy, eio(pr(s - .25, s + .35, t))); });
  const tk = 1 - eio(pr(T.parte - .4, T.parte + .05, t));   // la tabla de 15 días sube y deja paso a la página
  if (PAGE.complete) ctx.drawImage(PAGE, 0, src, 780, h / sc, x, py + tk * h, w, h);
  if (tk > 0) { const ty = py - (1 - tk) * h; ctx.fillStyle = C.white; ctx.fillRect(x, ty, w, h);
    ctx.fillStyle = C.navy; ctx.font = `800 40px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Próximos 15 días', x + 28, ty + 78);
    const s2 = (h - 150) / 1032, lw = 184 * s2, vis = w - lw, scr = eio(pr(T.hasta - .1, T.hasta + 2.0, t)) * (5404 * s2 - vis), tY = ty + 120;
    ctx.drawImage(TAB, scr / s2, 0, vis / s2, 1032, x + lw, tY, vis, 1032 * s2); ctx.drawImage(LAB, x, tY, lw, 1032 * s2);
    ctx.fillStyle = 'rgba(12,33,64,.08)'; ctx.fillRect(x + lw, tY, 3, 1032 * s2); }
  // 68 webcams: velo azul sobre la web con la cifra (sin imágenes de webcams)
  const kc = eo(pr(T.cams - .2, T.cams + .3, t));
  if (kc > 0) { ctx.fillStyle = `rgba(12,33,64,${.92 * kc})`; ctx.fillRect(x, py, w, h);
    const n = Math.round(82 * eo(pr(T.cams, T.cams + 1, t))), k = sp(t - T.cams);
    ctx.save(); ctx.translate(x + w / 2, py + h / 2 - 40); ctx.scale(k, k); ctx.fillStyle = C.on;
    ctx.strokeStyle = C.on; ctx.lineWidth = 8; rr(ctx, -70, -150, 110, 76, 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(40, -130); ctx.lineTo(80, -150); ctx.lineTo(80, -74); ctx.lineTo(40, -94); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = C.sun; ctx.font = `800 200px ${FD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n, 0, 110);
    ctx.fillStyle = C.on; ctx.font = `700 40px ${FB}`; ctx.fillText('webcams en directo', 0, 180); ctx.restore(); }
  // 2) pantalla de bloqueo con el aviso de paquetón
  const kl = eo(pr(T.paq - .45, T.paq + .05, t));
  if (kl > 0) { ctx.save(); ctx.globalAlpha = kl; const g = ctx.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, '#0B2147'); g.addColorStop(1, '#2C5A8C'); ctx.fillStyle = g; ctx.fillRect(x, py, w, h);
    ctx.fillStyle = C.on; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = `600 150px ${FD}`; ctx.fillText('19:30', x + w / 2, py + 260);
    ctx.fillStyle = 'rgba(239,246,251,.35)'; for (const [mx, mh] of [[60, 140], [210, 90], [330, 170], [470, 110]]) { ctx.beginPath(); ctx.moveTo(x + mx - 120, py + h); ctx.lineTo(x + mx, py + h - mh - 120); ctx.lineTo(x + mx + 120, py + h); ctx.fill(); }
    const kn = sp(t - T.campana); if (kn > 0) { const ny = lerp(py - 200, py + 330, Math.min(kn, 1.04));
      ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(ctx, x + 24, ny, w - 48, 180, 34); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x + 92, ny + 90, 42, 0, 7); ctx.fillStyle = C.sun; ctx.fill(); ctx.fillStyle = C.navy; ctx.beginPath(); ctx.moveTo(x + 76, ny + 102); ctx.quadraticCurveTo(x + 76, ny + 72, x + 92, ny + 72); ctx.quadraticCurveTo(x + 108, ny + 72, x + 108, ny + 102); ctx.lineTo(x + 112, ny + 106); ctx.lineTo(x + 72, ny + 106); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(x + 92, ny + 113, 6, 0, 7); ctx.fill(); ctx.restore();
      ctx.textAlign = 'left'; ctx.fillStyle = C.muted; ctx.font = `600 22px ${FB}`; ctx.fillText('COTA PIRINEO · ahora', x + 152, ny + 56);
      ctx.fillStyle = C.navy; ctx.font = `800 36px ${FD}`; ctx.fillText('¡Paquetón a la vista!', x + 152, ny + 104); ctx.fillStyle = C.navy2; ctx.font = `500 24px ${FB}`; ctx.fillText('Más de 40 cm arriba el sábado', x + 152, ny + 144);
      ctx.fillStyle = 'rgba(239,246,251,.75)'; ctx.font = `500 24px ${FB}`; ctx.textAlign = 'center'; ctx.fillText('Aviso de ejemplo', x + w / 2, ny + 220); } ctx.restore(); }
  // 3) pantalla de inicio: el icono de Cota Pirineo entra en su hueco
  const kh = eo(pr(T.inicio - .3, T.inicio + .2, t));
  if (kh > 0) { ctx.save(); ctx.globalAlpha = kh; const g = ctx.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, '#163a6b'); g.addColorStop(1, '#6E9BC7'); ctx.fillStyle = g; ctx.fillRect(x, py, w, h);
    const cols = 4, cell = (w - 60) / cols, iz = cell * .7; let k = 0;
    for (let r = 0; r < 5; r++) for (let c = 0; c < cols; c++, k++) { const ix = x + 30 + c * cell + (cell - iz) / 2, iy = py + 110 + r * (cell + 30);
      if (k === 9) { const ki = sp(t - T.inicio - .2); if (ki > 0 && ICON.complete) { ctx.save(); ctx.translate(ix + iz / 2, iy + iz / 2 - (1 - Math.min(ki, 1)) * 300); ctx.scale(ki * 1.0, ki * 1.0); rr(ctx, -iz / 2, -iz / 2, iz, iz, iz * .24); ctx.clip(); ctx.drawImage(ICON, -iz / 2, -iz / 2, iz, iz); ctx.restore();
        ctx.fillStyle = C.white; ctx.font = `600 20px ${FB}`; ctx.textAlign = 'center'; ctx.globalAlpha = kh * clamp(ki); ctx.fillText('Cota Pirineo', ix + iz / 2, iy + iz + 30); ctx.globalAlpha = kh; } continue; }
      ctx.fillStyle = 'rgba(255,255,255,.22)'; rr(ctx, ix, iy, iz, iz, iz * .24); ctx.fill(); }
    ctx.restore(); }
  ctx.restore();
  // etiquetas al lado del móvil, sincronizadas con la voz
  const labs = [[T.parte, 'Parte oficial', 560], [T.carr, 'Carreteras', 680], [T.alud, 'Aludes', 800]], gone = eio(pr(T.cams - .2, T.cams + .2, t));
  labs.forEach(([s, l, ly], i) => { const k = sp(t - s); if (k > 0 && gone < 1) { ctx.save(); ctx.globalAlpha = 1 - gone; pill(ctx, 860, ly + o, k, l, C.navy, C.on, 30); ctx.restore(); } });
  popText(ctx, t, [['Ejemplo real: Cerler, 13/12/2026', C.muted]], { x: 540, y: 282 + o, size: 26, weight: 500, font: FB, t0: T.pan2[1], stagger: .006, rise: 20, out: T.cams - .2 });
  const pk = [[T.paq - .1, 'Si viene un paquetón,', C.navy, 240], [T.campana - .3, 'te avisamos al móvil', C.snow, 320]];
  pk.forEach(([s, txt, col, yy]) => popText(ctx, t, [[txt, col]], { x: 540, y: yy + o - 40, size: 62, t0: s, out: T.inicio - .5 }));
  popText(ctx, t, [['Como una app', C.navy]], { x: 540, y: 230 + o, size: 74, t0: T.inicio - .2, out: T.end - .3 });
  const kg = sp(t - T.gratis), ka = sp(t - T.anuncios);
  if (kg > 0) pill(ctx, 860, 620 + o, kg, 'Gratis', C.sun, C.navy, 38, FD, 800);
  if (ka > 0) pill(ctx, 860, 760 + o, ka * .85, 'Sin anuncios', C.sun, C.navy, 38, FD, 800);
}
function scene5(ctx, t) {
  const k = eo(pr(T.end, T.end + .7, t)); if (k <= 0) return;
  const top = lerp(H, 0, k);
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H); ctx.clip(); ctx.fillStyle = C.navy; ctx.fillRect(0, top, W, H);
  for (const [x, y, r, ph] of STARS) { if (y > 1500) continue; ctx.globalAlpha = .3 + .3 * Math.sin(t * 2 + ph); ctx.fillStyle = C.on; ctx.beginPath(); ctx.arc(x, y + top * .3, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.ice3; poly(ctx, [[-20, 1920], [-20, 1640], [160, 1500], [300, 1600], [470, 1430], [640, 1590], [820, 1470], [1100, 1620], [1100, 1920]], -top * .2); ctx.fill();
  ctx.fillStyle = C.on; poly(ctx, [[-20, 1920], [-20, 1740], [220, 1610], [420, 1720], [700, 1580], [900, 1690], [1100, 1650], [1100, 1920]], -top * .1); ctx.fill();
  flakes(ctx, t, 0, .8);
  popText(ctx, t, [['17 estaciones', C.sun]], { x: 540, y: 330 + top, size: 90, t0: T.end + .3 });
  popText(ctx, t, [['de Aragón, Cataluña y Andorra', C.on2]], { x: 540, y: 400 + top, size: 44, weight: 600, font: FB, t0: w('Aragón', idx('17')) - .1, stagger: .012 });
  logoShape(ctx, 540, 700 + top, 1.05, sp(t - T.cota + .5), sp(t - T.cota + .3));
  popText(ctx, t, [['Cota Pirineo', C.on]], { x: 540, y: 920 + top, size: 120, t0: T.cota - .1, stagger: .03 });
  const ku = sp(t - T.cota - .6);
  if (ku > 0) pill(ctx, 540, 1070 + top, ku, 'cotapirineo.com', C.sun, C.navy, 46, FD, 800);
  ctx.restore();
}
// subtítulos: palabra a palabra, la que suena en amarillo, grupos de hasta 4 palabras, abajo (y ≈ 1450)
const GROUPS = (() => { const g = []; let cur = [];
  PALABRAS.forEach((p, i) => { cur.push(p); const end = /[.,:?!…]$/.test(p[0]), next = PALABRAS[i + 1]; if (cur.length === 4 || end || !next || next[1] - p[2] > .45) { g.push(cur); cur = []; } }); return g; })();
function subs(ctx, t) {
  const tv = t - V, gi = GROUPS.findIndex((gr, i) => tv >= gr[0][1] - .05 && tv < (GROUPS[i + 1]?.[0][1] ?? gr[gr.length - 1][2] + .6) - .05);
  if (gi < 0) return; const g = GROUPS[gi]; if (tv > g[g.length - 1][2] + .6) return;
  ctx.font = `800 52px ${FD}`; ctx.letterSpacing = '0px'; const sp_ = ctx.measureText(' ').width, ws = g.map(p => ctx.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0) + sp_ * (g.length - 1);
  const k = sp(tv - g[0][1] + .05);
  ctx.save(); ctx.translate(540, 1460); const s = .9 + .1 * Math.min(k, 1.1); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(7,22,48,.82)'; rr(ctx, -tot / 2 - 30, -52, tot + 60, 88, 26); ctx.fill();
  let x = -tot / 2; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  g.forEach((p, i) => { ctx.fillStyle = tv >= p[1] - .03 && tv < (g[i + 1]?.[1] ?? p[2] + .5) ? C.sun : C.on; ctx.fillText(p[0], x, 10); x += ws[i] + sp_; });
  ctx.restore();
}

export function setup(canvas) {
  const ctx = canvas.getContext('2d');
  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cy = camY(t);
    background(ctx, t, cy); wind(ctx, t, cy); mountain(ctx, t, cy); flakes(ctx, t, cy);
    scene1(ctx, t, cy); scene2(ctx, t, cy); scene3(ctx, t, cy); scene4(ctx, t, cy); scene5(ctx, t); subs(ctx, t);
  }
  return { dur: T.dur, ev: EV, render };
}
