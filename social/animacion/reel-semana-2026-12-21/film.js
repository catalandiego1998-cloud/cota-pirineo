// Reel del lunes 21/12/2026 «¿Viene nieve esta semana?», hecho en el chat (Opus) con el motor de la animación del 14/12
// (lienzo continuo, muelles, viento, subtítulos palabra a palabra). Cada escena arranca cuando la voz dice su palabra.
import { PALABRAS } from './palabras.js';
import { D } from './datos.js';
const W = 1080, H = 1920, V = 0.5;   // la voz entra a los 0,5 s
const C = { bg: '#F6FAFD', ice: '#E2F3FD', ice2: '#BEE1F4', ice3: '#92C6E5', navy: '#0C2140', navy2: '#1E3B61', muted: '#546271', line: '#D9E3EA',
  on: '#EFF6FB', on2: '#AEC8DC', snow: '#006AC0', sun: '#EFB146', white: '#FFFFFF', green: '#2FA36B', greenBg: 'rgba(47,163,107,.22)', red: '#E0574C' };
const FD = 'Rethink', FB = 'Onest';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const pr = (a, b, t) => clamp((t - a) / (b - a));
const sp = x => x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 4);
const rnd = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// momento en que suena una palabra (la primera que empieza así a partir de la posición `from`)
const w = (word, from = 0) => { const i = PALABRAS.findIndex((p, k) => k >= from && p[0].startsWith(word)); return PALABRAS[i][1] + V; };
const iw = (word, from = 0) => PALABRAS.findIndex((p, k) => k >= from && p[0].startsWith(word));

// ---------- línea de tiempo ----------
const T = {
  hook: V, gran: w('gran'), ar: w('Aragón'), metro: w('metro'),
  llega: w('llega'), manana: w('mañana', iw('llega')), reabren: w('reabren'), estrenan: w('estrenan'), cerler: w('Cerler'), c28: w('28'),
  andorra: w('Andorra'), cat: w('Cataluña'), del: w('Del'), tregua: w('tregua'), jueves: w('jueves'), sol: w('sol'),
  dom: w('domingo'), fin: w('fin'), gorda: w('gorda'), end: w('Mira') - .25,
};
T.dur = PALABRAS[PALABRAS.length - 1][2] + V + 2.6;
// la cifra de cada estación sale cuando la voz la dice: la primera palabra con número después de su nombre
const numAt = (name, from = 0) => { const i = iw(name.split(' ')[0], from); const j = PALABRAS.findIndex((p, k) => k > i && /\d/.test(p[0])); return PALABRAS[j][1] + V; };
D.aragon.forEach(e => e.push(numAt(e[0])));
D.resto.forEach(([, L]) => L.forEach(e => e.push(numAt(e[0], iw('Andorra')))));
// cambios de escena (la anterior sube y sale, la nueva entra desde abajo)
const CUTS = [T.ar - .35, T.llega - .3, T.andorra - .35, T.del - .3, T.dom - .3, T.end];
const EV = [{ t: 0, type: 'voz', at: V }, { t: 0, type: 'wind', dur: T.ar + .5 }];
CUTS.forEach(c => EV.push({ t: c - .1, type: 'whoosh', dur: .7 }));
// salida y entrada de una escena: 0 = en su sitio
const enter = (t, t0) => 1 - eo(pr(t0, t0 + .55, t));
const exit = (t, t1) => eio(pr(t1, t1 + .5, t));
const slide = (t, t0, t1) => enter(t, t0) * 260 - exit(t, t1) * 520;
const alpha = (t, t0, t1) => clamp(1 - enter(t, t0)) * (1 - exit(t, t1));

function popText(ctx, t, segs, o) {
  ctx.font = `${o.weight || 800} ${o.size}px ${o.font || FD}`; ctx.letterSpacing = '0px';
  const chars = []; for (const [s, c] of segs) for (const ch of s) chars.push([ch, c]);
  const ws = chars.map(([ch]) => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0);
  let x = o.align === 'left' ? o.x : o.x - tot / 2;
  const out = o.out != null ? eio(pr(o.out, o.out + .4, t)) : 0;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  chars.forEach(([ch, col], i) => {
    const k = sp(t - o.t0 - i * (o.stagger ?? .022));
    if (k > 0 && out < 1) {
      ctx.save(); ctx.globalAlpha = clamp(k * 2) * (1 - out) * (o.alpha ?? 1); ctx.fillStyle = col;
      ctx.translate(x + ws[i] / 2, o.y + (1 - k) * (o.rise ?? 60) - out * (140 + i * 3)); const s = .6 + .4 * Math.min(k, 1.15); ctx.scale(s, s); ctx.fillText(ch, -ws[i] / 2, 0); ctx.restore();
    }
    x += ws[i];
  });
}
function pill(ctx, x, y, text, o) {   // etiqueta redondeada centrada en (x, y)
  ctx.font = `${o.weight || 700} ${o.size || 30}px ${o.font || FB}`; const tw = ctx.measureText(text).width + (o.pad || 44), h = (o.size || 30) * 1.75;
  ctx.fillStyle = o.bg; rr(ctx, x - tw / 2, y - h / 2, tw, h, h / 2); ctx.fill();
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = o.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 2); return tw;
}

// ---------- fondo: cielo, estrellas, sol y montañas que se nievan ----------
const R0 = rnd(4);
const STARS = Array.from({ length: 150 }, () => [R0() * W, R0() * 1500, .6 + R0() * 1.6, R0() * 6]);
const FLAKES = Array.from({ length: 190 }, () => [R0() * W, R0() * H, 1.2 + R0() * 3.4, .4 + R0() * .9, R0() * 6]);
const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
const day = t => eio(pr(T.del, T.del + 1.2, t)) * (1 - eio(pr(T.dom - .4, T.dom + .8, t)));   // 0 noche · 1 día (la tregua)
function background(ctx, t) {
  const k = day(t), g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix('#071630', '#2F78C4', k)); g.addColorStop(.6, mix('#0C2140', '#7DB8E6', k)); g.addColorStop(1, mix('#1E3B61', '#CFE6F7', k));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, ph] of STARS) { ctx.globalAlpha = (.35 + .35 * Math.sin(t * 2 + ph)) * (1 - k); ctx.fillStyle = C.on; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  // el sol sale el jueves
  const ks = eo(pr(T.jueves - .3, T.sol + .6, t)) * (1 - eio(pr(T.dom - .4, T.dom + .6, t)));
  if (ks > 0) { const sy = lerp(1500, 240, ks); ctx.save(); ctx.globalAlpha = .9;
    const hg = ctx.createRadialGradient(935, sy, 20, 935, sy, 260); hg.addColorStop(0, 'rgba(255,214,120,.55)'); hg.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(935, sy, 260, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#FFD478'; ctx.beginPath(); ctx.arc(935, sy, 78, 0, 7); ctx.fill(); ctx.restore(); }
}
const BACK = [[-60, 1560], [90, 1440], [210, 1500], [330, 1380], [460, 1470], [600, 1360], [760, 1450], [900, 1370], [1140, 1480], [1140, 1920], [-60, 1920]];
const FRONT = [[-60, 1700], [120, 1560], [260, 1640], [420, 1500], [560, 1610], [720, 1530], [880, 1640], [1140, 1560], [1140, 1920], [-60, 1920]];
const poly = (ctx, pts, dy = 0) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy)); ctx.closePath(); };
function snowCap(ctx, pts, level, col) {   // nieve desde la cima hasta `level` (y), con borde irregular
  ctx.save(); poly(ctx, pts); ctx.clip(); const r = rnd(9); ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-100, level);
  for (let x = -100; x <= 1180; x += 30) ctx.lineTo(x, level + (r() - .5) * 34 + Math.sin(x / 55) * 12);
  ctx.lineTo(1180, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function mountains(ctx, t) {
  const k = day(t), snowK = eio(pr(T.gran, T.metro + 1.5, t));   // se nieva con la gran nevada
  ctx.fillStyle = mix('#16305A', '#5E86B5', k); poly(ctx, BACK); ctx.fill();
  snowCap(ctx, BACK, lerp(1400, 1560, snowK), mix('#9FC0DC', '#F2F8FD', k));
  ctx.fillStyle = mix('#22406A', '#4A72A3', k); poly(ctx, FRONT); ctx.fill();
  snowCap(ctx, FRONT, lerp(1510, 1760, snowK), mix('#C9E0F2', '#FFFFFF', k));
}
function flakes(ctx, t, amt) {
  if (amt <= 0) return; ctx.fillStyle = C.on;
  for (const [x0, y0, r, v, ph] of FLAKES) {
    let y = (y0 + t * 170 * v) % H; const x = (x0 + Math.sin(t * .8 + ph) * 26 + t * 30 * v + W * 4) % W;
    ctx.globalAlpha = (.35 + .4 * (r / 4.6)) * amt; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// cuánta nieve cae en cada momento: mucha al principio, nada en la tregua, algo el domingo
const snowAmt = t => 1.6 * (1 - pr(T.llega, T.llega + 1.5, t)) + .5 * pr(T.llega, T.llega + 1.5, t) * (1 - pr(T.del - .3, T.del + .6, t)) + .9 * pr(T.dom, T.dom + .8, t) * (1 - pr(T.end, T.end + .8, t));
// viento al principio
const R1 = rnd(21);
const field = (x, y) => [1, .32 * Math.sin(x / 230 + y / 170) + .18 * Math.cos(y / 90 - x / 400)];
const LINES = Array.from({ length: 220 }, () => {
  let x = -260 + R1() * 300, y = 200 + R1() * 1200; const pts = [[x, y]];
  for (let s = 0; s < 260; s++) { const [u, v] = field(x, y), n = Math.hypot(u, v); x += u / n * 6; y += v / n * 6; pts.push([x, y]); if (x > W + 60) break; }
  return { pts, off: R1() * pts.length, sp: 70 + R1() * 50, len: 14 + Math.floor(R1() * 16), w: .8 + R1() * 1.6 };
});
function wind(ctx, t) {
  const a = 1 - pr(T.ar, T.ar + 1, t); if (a <= 0) return;
  ctx.lineCap = 'round'; ctx.strokeStyle = C.on2;
  for (const L of LINES) {
    const n = L.pts.length, head = (L.off + t * L.sp) % (n + L.len), i0 = Math.max(0, Math.floor(head - L.len)), i1 = Math.min(n - 1, Math.floor(head)); if (i1 - i0 < 2) continue;
    ctx.globalAlpha = a * (.18 + .3 * (L.w / 2.4)); ctx.lineWidth = L.w;
    ctx.beginPath(); for (let k = i0; k <= i1; k++) { const [x, y] = L.pts[k]; k === i0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------- iconos ----------
function flake(ctx, x, y, r, col, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = r * .16; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * .55); ctx.lineTo(-r * .28, -r * .8); ctx.moveTo(0, -r * .55); ctx.lineTo(r * .28, -r * .8); ctx.stroke(); }
  ctx.restore();
}
function sunIcon(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .4); ctx.strokeStyle = C.sun; ctx.lineWidth = r * .16; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.lineTo(0, -r * 1.45); ctx.stroke(); }
  ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, 7); ctx.fill(); ctx.restore();
}
function cloudIcon(ctx, x, y, r, col) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.beginPath();
  ctx.arc(-r * .55, r * .15, r * .5, 0, 7); ctx.arc(0, -r * .15, r * .65, 0, 7); ctx.arc(r * .6, r * .15, r * .5, 0, 7); ctx.fill(); rr(ctx, -r * 1.05, r * .1, r * 2.1, r * .55, r * .27); ctx.fill(); ctx.restore();
}

// ---------- 1 · hoy y mañana, la gran nevada ----------
function sceneHook(ctx, t) {
  if (t > CUTS[0] + .6) return;
  const out = CUTS[0];
  popText(ctx, t, [['Hoy y mañana', C.on]], { x: 540, y: 560, size: 96, t0: T.hook + .05, out });
  popText(ctx, t, [['la gran', C.sun]], { x: 540, y: 760, size: 190, t0: T.gran - .1, stagger: .035, out: out + .05 });
  popText(ctx, t, [['nevada', C.sun]], { x: 540, y: 950, size: 190, t0: T.gran + .2, stagger: .035, out: out + .1 });
  popText(ctx, t, [['de la semana', C.on2]], { x: 540, y: 1060, size: 60, weight: 700, t0: T.gran + .7, stagger: .015, out: out + .15 });
}
// ---------- 2 · Aragón: tres columnas que pasan del metro ----------
function sceneAragon(ctx, t) {
  if (t < CUTS[0] || t > CUTS[1] + .6) return;
  const dy = slide(t, CUTS[0], CUTS[1]), a = alpha(t, CUTS[0], CUTS[1]); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  popText(ctx, t, [['Aragón', C.on]], { x: 540, y: 330, size: 120, t0: T.ar });
  popText(ctx, t, [['nieve nueva arriba · hoy y mañana', C.on2]], { x: 540, y: 400, size: 34, weight: 600, font: FB, t0: T.ar + .3, stagger: .008 });
  const base = 1250, maxH = 640, sc = 520 / 100, xs = [210, 540, 870], bw = 210;
  // línea del metro
  const km = sp(t - T.metro + .15);
  if (km > 0) { const y = base - 100 * sc; ctx.save(); ctx.globalAlpha = clamp(km * 2); ctx.setLineDash([18, 14]); ctx.strokeStyle = C.sun; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lerp(540, 60, eo(clamp(km))), y); ctx.lineTo(lerp(540, 1020, eo(clamp(km))), y); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(965, y - 44); ctx.scale(Math.min(km, 1.1), Math.min(km, 1.1)); pill(ctx, 0, 0, '1 metro', { bg: C.sun, fg: C.navy, size: 30, font: FD, weight: 800 }); ctx.restore(); ctx.restore(); }
  D.aragon.forEach(([n, cm, at], i) => {
    const kin = sp(t - T.ar - .25 - i * .12); if (kin <= 0) return;
    const g = eo(pr(at - .9, at + .15, t)), h = cm * sc * g, x = xs[i];
    ctx.save(); ctx.globalAlpha *= clamp(kin * 2);
    ctx.fillStyle = 'rgba(174,200,220,.14)'; rr(ctx, x - bw / 2, base - maxH, bw, maxH, 26); ctx.fill();
    if (h > 2) { const gr = ctx.createLinearGradient(0, base - h, 0, base); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, C.ice3);
      ctx.fillStyle = gr; rr(ctx, x - bw / 2, base - h, bw, h, [26, 26, 10, 10]); ctx.fill(); }
    ctx.fillStyle = C.on; ctx.font = `800 ${cm >= 100 ? 76 : 66}px ${FD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(Math.round(cm * g), x, base - h - 58);
    ctx.font = `700 30px ${FB}`; ctx.fillStyle = C.on2; ctx.fillText('cm', x, base - h - 20);
    ctx.fillStyle = C.on; ctx.font = `800 44px ${FD}`; ctx.fillText(n, x, base + 62 + (1 - kin) * 40);
    ctx.restore();
  });
  ctx.restore();
}
// ---------- 3 · mañana abre todo Aragón ----------
function sceneOpen(ctx, t) {
  if (t < CUTS[1] || t > CUTS[2] + .6) return;
  const dy = slide(t, CUTS[1], CUTS[2]), a = alpha(t, CUTS[1], CUTS[2]); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  popText(ctx, t, [['¡Justo a tiempo!', C.sun]], { x: 540, y: 330, size: 104, t0: T.llega - .1, stagger: .028 });
  popText(ctx, t, [['Mañana abre todo Aragón', C.on]], { x: 540, y: 420, size: 54, weight: 700, t0: T.manana, stagger: .014 });
  const rows = [...D.abren.map(([n, tipo], i) => ({ n, tipo, tin: T.llega + .3 + i * .12, flip: tipo === 'Reabre' ? T.reabren : T.estrenan })),
    { n: 'Cerler', tipo: 'Abierta', tin: T.cerler - .2, flip: T.cerler - .2, extra: `+${D.cerler} cm`, tx: T.c28 }];
  rows.forEach((r, i) => {
    const k = sp(t - r.tin); if (k <= 0) return;
    const y = 520 + i * 150, x = 90, cw = 900, ch = 124;
    ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.translate((1 - Math.min(k, 1)) * 220, 0);
    const kf = sp(t - r.flip), on = kf > 0;
    ctx.fillStyle = on ? 'rgba(47,163,107,.16)' : 'rgba(30,59,97,.6)'; rr(ctx, x, y, cw, ch, 30); ctx.fill();
    ctx.strokeStyle = on ? 'rgba(80,200,140,.55)' : 'rgba(174,200,220,.25)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.on; ctx.font = `800 52px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(r.n, x + 40, y + ch / 2 + 2);
    // la etiqueta da la vuelta: de «Cerrada» a «Reabre mañana» / «Estreno mañana»
    const flipK = clamp(kf), sx = Math.abs(Math.cos(Math.PI * Math.min(flipK, 1) * (on ? 1 : 0)));
    const label = !on || flipK < .5 ? 'Cerrada' : r.tipo === 'Reabre' ? 'Reabre mañana' : r.tipo === 'Estreno' ? 'Estrena temporada' : 'Abierta';
    const bg = !on || flipK < .5 ? 'rgba(224,87,76,.22)' : C.green, fg = !on || flipK < .5 ? '#FFB3AC' : C.white;
    ctx.save(); ctx.translate(x + cw - 190, y + ch / 2); ctx.scale(r.tipo === 'Abierta' ? 1 : Math.max(sx, .02) * (1 + .12 * clamp(kf - 1, 0, .2) * 5), 1);
    pill(ctx, 0, 0, label, { bg, fg, size: 30, weight: 700 }); ctx.restore();
    if (r.extra) { const ke = sp(t - r.tx + .1); if (ke > 0) { ctx.save(); ctx.translate(x + 390, y + ch / 2); ctx.scale(ke, ke); pill(ctx, 0, 0, r.extra, { bg: C.sun, fg: C.navy, size: 32, font: FD, weight: 800 }); ctx.restore(); } }
    ctx.restore();
  });
  ctx.restore();
}
// ---------- 4 · Andorra y Cataluña ----------
function sceneResto(ctx, t) {
  if (t < CUTS[2] || t > CUTS[3] + .6) return;
  const dy = slide(t, CUTS[2], CUTS[3]), a = alpha(t, CUTS[2], CUTS[3]); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  const x = 60, cw = 960, y = 380, ch = 840, kc = eo(pr(CUTS[2], CUTS[2] + .5, t));
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; ctx.fillStyle = C.white; rr(ctx, x, y, cw, ch, 36); ctx.fill(); ctx.restore();
  popText(ctx, t, [['Nieve nueva arriba', C.navy]], { x: 540, y: y + 100, size: 64, t0: CUTS[2] + .15 });
  popText(ctx, t, [['hoy y mañana', C.muted]], { x: 540, y: y + 152, size: 30, weight: 600, font: FB, t0: CUTS[2] + .35, stagger: .01 });
  const max = 70, full = 640; let ry = y + 240;
  D.resto.forEach(([zona, L], zi) => {
    const zt = zi ? T.cat : T.andorra, kz = sp(t - zt + .1);
    if (kz > 0) { ctx.save(); ctx.globalAlpha *= clamp(kz * 2); ctx.fillStyle = C.snow; ctx.font = `800 46px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(zona, x + 50, ry + (1 - Math.min(kz, 1)) * 30); ctx.restore(); }
    ry += 30;
    L.forEach(([n, cm, at]) => {
      const ks = sp(t - at + .9); if (ks > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(ks * 2);
        ctx.fillStyle = C.navy; ctx.font = `700 40px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n, x + 50, ry + 52);
        const g = eo(pr(at - .7, at + .2, t)), bx = x + 50, by = ry + 74, bh = 50;
        ctx.fillStyle = C.ice; rr(ctx, bx, by, full, bh, 25); ctx.fill();
        const bwid = cm / max * full * g; if (bwid > 2) { ctx.fillStyle = C.snow; rr(ctx, bx, by, Math.max(bwid, 50), bh, 25); ctx.fill(); }
        ctx.fillStyle = C.navy; ctx.font = `800 64px ${FD}`; ctx.textAlign = 'right'; ctx.fillText(Math.round(cm * g), x + cw - 110, by + 46);
        ctx.font = `700 30px ${FD}`; ctx.fillText('cm', x + cw - 50, by + 46); ctx.restore();
      }
      ry += 150;
    });
    ry += 40;
  });
  ctx.restore();
}
// ---------- 5 · la tregua: sale el sol el jueves ----------
function sceneTregua(ctx, t) {
  if (t < CUTS[3] || t > CUTS[4] + .6) return;
  const dy = slide(t, CUTS[3], CUTS[4]), a = alpha(t, CUTS[3], CUTS[4]); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  popText(ctx, t, [['Tregua', C.white]], { x: 540, y: 470, size: 180, t0: T.tregua - .15, stagger: .04 });
  popText(ctx, t, [['del miércoles al sábado', C.white]], { x: 540, y: 560, size: 50, weight: 700, t0: T.del + .1, stagger: .012 });
  const days = [['Mié', 'cloud'], ['Jue', 'sun'], ['Vie', 'cloud'], ['Sáb', 'cloud']], cw = 210, gap = 26, x0 = (W - 4 * cw - 3 * gap) / 2, y0 = 700, ch = 330;
  days.forEach(([d, ic], i) => {
    const k = sp(t - T.del - .2 - i * .1); if (k <= 0) return;
    const hot = ic === 'sun' ? sp(t - T.jueves) : 0, x = x0 + i * (cw + gap);
    ctx.save(); ctx.translate(x + cw / 2, y0 + ch / 2 + (1 - k) * 120); const s = 1 + .14 * clamp(hot); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 2);
    ctx.fillStyle = hot > 0 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.28)'; rr(ctx, -cw / 2, -ch / 2, cw, ch, 30); ctx.fill();
    if (hot > 0) { ctx.strokeStyle = C.sun; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.fillStyle = hot > 0 ? C.navy : C.white; ctx.font = `800 46px ${FD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(d, 0, -ch / 2 + 74);
    if (ic === 'sun') sunIcon(ctx, 0, 40, 52, t); else cloudIcon(ctx, 0, 40, 62, 'rgba(255,255,255,.9)');
    ctx.restore();
  });
  const kj = sp(t - T.sol + .1);
  if (kj > 0) { ctx.save(); ctx.translate(540, 1160); ctx.scale(Math.min(kj, 1.1), Math.min(kj, 1.1)); pill(ctx, 0, 0, 'Jueves: sol sobre la nieve nueva', { bg: C.sun, fg: C.navy, size: 40, font: FD, weight: 800, pad: 70 }); ctx.restore(); }
  ctx.restore();
}
// ---------- 6 · domingo y fin de año ----------
function sceneNext(ctx, t) {
  if (t < CUTS[4] || t > CUTS[5] + .8) return;
  const dy = slide(t, CUTS[4], 99), a = alpha(t, CUTS[4], 99); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, dy);
  const kd = sp(t - T.dom);
  if (kd > 0) { ctx.save(); ctx.globalAlpha *= clamp(kd * 2); ctx.translate(540, 430 + (1 - Math.min(kd, 1)) * 80);
    ctx.fillStyle = 'rgba(30,59,97,.65)'; rr(ctx, -380, -90, 760, 180, 40); ctx.fill(); ctx.strokeStyle = 'rgba(174,200,220,.3)'; ctx.lineWidth = 2; ctx.stroke();
    flake(ctx, -270, 0, 46, C.on, t * .6); ctx.fillStyle = C.on; ctx.font = `800 64px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Domingo', -190, -22);
    ctx.fillStyle = C.on2; ctx.font = `600 38px ${FB}`; ctx.fillText('vuelve a nevar flojo', -190, 40); ctx.restore(); }
  popText(ctx, t, [['Fin de año', C.on]], { x: 540, y: 760, size: 120, t0: T.fin - .1, stagger: .03 });
  popText(ctx, t, [['otra nevada', C.sun]], { x: 540, y: 930, size: 140, t0: T.fin + .9, stagger: .03 });
  popText(ctx, t, [['gorda', C.sun]], { x: 540, y: 1100, size: 190, t0: T.gorda - .15, stagger: .05 });
  const kt = sp(t - T.fin - .4);
  if (kt > 0) { ctx.save(); ctx.translate(540, 1210); ctx.scale(Math.min(kt, 1.1), Math.min(kt, 1.1)); pill(ctx, 0, 0, 'Tendencia · 30 dic – 1 ene', { bg: 'rgba(0,0,0,0)', stroke: C.on2, fg: C.on, size: 32, weight: 700, pad: 60 }); ctx.restore(); }
  ctx.restore();
}
// ---------- 7 · cierre ----------
function logo(ctx, t, cx, cy, s) {
  // isotipo nuevo (manual de identidad, 21/12/2026): arista blanca y triángulo azul hielo
  const k1 = sp(t - T.end - .55), k2 = sp(t - T.end - .75), z = 1.45 * s, ox = cx - 122 * z, oy = cy - 51 * z;
  const draw = (pts, dy) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, ox + x * z, oy + y * z + dy)); ctx.closePath(); ctx.fill(); };
  if (k2 > 0) { ctx.fillStyle = '#6CA0D6'; draw([[244, 96], [181, 36], [54, 96]], (1 - k2) * 260); }
  if (k1 > 0) { ctx.fillStyle = '#FFFFFF'; draw([[156, 39], [118, 0], [65, 52], [0, 102], [123, 39], [134, 49]], -(1 - k1) * 300); }
}
function sceneEnd(ctx, t) {
  const k = eo(pr(T.end, T.end + .7, t)); if (k <= 0) return;
  const top = lerp(H, 0, k);
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H); ctx.clip(); ctx.fillStyle = C.navy; ctx.fillRect(0, top, W, H);
  for (const [x, y, r, ph] of STARS) { ctx.globalAlpha = .3 + .3 * Math.sin(t * 2 + ph); ctx.fillStyle = C.on; ctx.beginPath(); ctx.arc(x, y + top * .3, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.ice3; poly(ctx, [[-20, 1920], [-20, 1640], [160, 1500], [300, 1600], [470, 1430], [640, 1590], [820, 1470], [1100, 1620], [1100, 1920]], -top * .2); ctx.fill();
  ctx.fillStyle = C.on; poly(ctx, [[-20, 1920], [-20, 1740], [220, 1610], [420, 1720], [700, 1580], [900, 1690], [1100, 1650], [1100, 1920]], -top * .1); ctx.fill();
  flakes(ctx, t, .8);
  logo(ctx, t, 540, 560 + top, 1.1);
  popText(ctx, t, [['Mira tu estación, día a día', C.on2]], { x: 540, y: 780 + top, size: 50, weight: 600, font: FB, t0: T.end + .3, stagger: .012 });
  popText(ctx, t, [['COTA PIRINEO', C.on]], { x: 540, y: 920 + top, size: 92, t0: T.end + .8, stagger: .03 });
  const ku = sp(t - T.end - 1.4);
  if (ku > 0) { ctx.save(); ctx.translate(540, 1070 + top); ctx.scale(Math.min(ku, 1.1), Math.min(ku, 1.1)); pill(ctx, 0, 0, 'cotapirineo.com', { bg: C.sun, fg: C.navy, size: 50, font: FD, weight: 800, pad: 90 }); ctx.restore(); }
  ctx.restore();
}
// ---------- subtítulos: palabra a palabra, la que suena en amarillo ----------
const GROUPS = (() => { const g = []; let cur = [];
  PALABRAS.forEach((p, i) => { cur.push(p); const end = /[.,:;?!…]$/.test(p[0]), next = PALABRAS[i + 1]; if (cur.length === 4 || end || !next || next[1] - p[2] > .45) { g.push(cur); cur = []; } }); return g; })();
function subs(ctx, t) {
  const tv = t - V, gi = GROUPS.findIndex((gr, i) => tv >= gr[0][1] - .05 && tv < (GROUPS[i + 1]?.[0][1] ?? gr[gr.length - 1][2] + .6) - .05);
  if (gi < 0) return; const g = GROUPS[gi]; if (tv > g[g.length - 1][2] + .6) return;
  ctx.font = `800 54px ${FD}`; ctx.letterSpacing = '0px'; const spc = ctx.measureText(' ').width, ws = g.map(p => ctx.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0) + spc * (g.length - 1);
  const k = sp(tv - g[0][1] + .05), y = 1590;
  ctx.save(); ctx.translate(540, y); ctx.scale(.9 + .1 * Math.min(k, 1.1), .9 + .1 * Math.min(k, 1.1));
  ctx.fillStyle = 'rgba(7,22,48,.85)'; rr(ctx, -tot / 2 - 30, -54, tot + 60, 90, 28); ctx.fill();
  let x = -tot / 2; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  g.forEach((p, i) => { ctx.fillStyle = tv >= p[1] - .03 && tv < (g[i + 1]?.[1] ?? p[2] + .5) ? C.sun : C.on; ctx.fillText(p[0], x, 10); x += ws[i] + spc; });
  ctx.restore();
}

export function setup(canvas) {
  const ctx = canvas.getContext('2d');
  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    background(ctx, t); wind(ctx, t); mountains(ctx, t); flakes(ctx, t, snowAmt(t));
    sceneHook(ctx, t); sceneAragon(ctx, t); sceneOpen(ctx, t); sceneResto(ctx, t); sceneTregua(ctx, t); sceneNext(ctx, t); sceneEnd(ctx, t);
    if (t < T.end + .3) subs(ctx, t);
  }
  return { dur: T.dur, ev: EV, render };
}
