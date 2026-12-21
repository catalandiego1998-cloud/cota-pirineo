// Reel de paquetón de Cota Pirineo (1080×1920). Plantilla: todo lo que cambia de un paquetón a otro está en datos.js;
// los tiempos de cada escena salen de las frases del guion (D.frases) buscadas en palabras.js (voz o subtítulos).
// Datos: guion semana-voz-2026-12-14 (previsión de cotapirineo.pages.dev del 13/12/2026, nieve nueva en cota alta, lun 14 – dom 20).
import { PALABRAS } from './palabras.js';
import { D } from './datos.js';
const W = 1080, H = 1920, V = D.voz ? 0.5 : 0;   // con voz, la voz entra a los 0,5 s
const C = { bg: '#F6FAFD', ice: '#E2F3FD', ice2: '#BEE1F4', ice3: '#92C6E5', navy: '#0C2140', navy2: '#1E3B61', muted: '#546271', line: '#D9E3EA',
  on: '#EFF6FB', on2: '#AEC8DC', snow: '#006AC0', sun: '#EFB146', white: '#FFFFFF', rockL: '#3A5A86', rockD: '#22406A' };
const FD = 'Rethink', FB = 'Onest';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const pr = (a, b, t) => clamp((t - a) / (b - a));
const sp = x => x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 4);
const rnd = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const w = word => PALABRAS.find(p => p[0].startsWith(word))[1] + V;   // momento en que suena una palabra

// ---------- línea de tiempo (atada a los subtítulos) ----------
const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
// Modo «copo» (D.copon, solo para nevadas muy gordas): la frase 0 es «¡Alerta! ¡Viene un paquetón!», en pantalla «VIENE UN PAQUETÓN DEL…»
// y cae un copo de nieve gigante que tapa la pantalla. Se deja una pausa de PAUSA s tras la frase 0 para que se vea el copo.
const PAUSA = D.copon ? 1.6 : 0; let CUT = null;
if (PAUSA) { const f1 = norm(D.frases[1].split(/\s+/)[0]); const k = PALABRAS.findIndex((p, i) => i > 0 && norm(p[0]) === f1);
  if (k > 0) { CUT = (PALABRAS[k - 1][2] + PALABRAS[k][1]) / 2; for (let i = k; i < PALABRAS.length; i++) { PALABRAS[i][1] += PAUSA; PALABRAS[i][2] += PAUSA; } } }
const START = (() => { const out = []; let k = 0;   // inicio de cada frase del guion: su primera palabra, en orden
  for (const f of D.frases) { const first = norm(f.split(/\s+/)[0]); while (k < PALABRAS.length && norm(PALABRAS[k][0]) !== first) k++; out.push(k < PALABRAS.length ? k : out.length ? out[out.length - 1] : 0); k++; } return out; })();
const L0 = i => PALABRAS[START[i]][1] + V;
// momento en que suena una palabra dentro de una frase (o, si no aparece, el inicio de la frase más un poco)
const wIn = (word, i, extra = .4) => { const a = START[i], b = i + 1 < START.length ? START[i + 1] : PALABRAS.length, n = norm(word.split(' ')[0]);
  for (let k = a; k < b; k++) if (norm(PALABRAS[k][0]).startsWith(n)) return PALABRAS[k][1] + V; return L0(i) + extra; };
const T = { hook: L0(0), dias: L0(1), baq: L0(2), ara: L0(3), cota: L0(4), campana: L0(5), end: L0(6) - .3, dur: PALABRAS[PALABRAS.length - 1][2] + V + 2.2,
  pan1: [L0(2) - .6, L0(2) + .2], pan2: [L0(3) - .5, L0(3) + .3] };
T.snow = [T.baq + .3, T.baq + 2.6]; T.agarrate = T.hook;
const EV = [{ t: 0, type: 'wind', dur: T.cota }, ...(D.voz ? (CUT == null ? [{ t: 0, type: 'voz', at: V }] : [{ t: 0, type: 'voz', at: V, hasta: CUT }, { t: 0, type: 'voz', at: V + CUT + PAUSA, desde: CUT }]) : [])];
[T.dias, T.baq, T.ara, T.cota, T.campana - .3].forEach(t0 => EV.push({ t: t0 - .12, type: 'whoosh', dur: .4 })); EV.push({ t: T.end, type: 'whoosh', dur: .7 });

const CAM1 = 900, CAM2 = 3100;
const camY = t => 0;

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
      ctx.save(); ctx.globalAlpha = clamp(k * 2) * (1 - out); ctx.fillStyle = col;
      ctx.translate(x + ws[i] / 2, o.y + (1 - k) * (o.rise ?? 60) - out * (140 + i * 3)); const s = .6 + .4 * Math.min(k, 1.15); ctx.scale(s, s); ctx.fillText(ch, -ws[i] / 2, 0); ctx.restore();
    }
    x += ws[i];
  });
}

// ---------- fondo ----------
const R0 = rnd(4);
const STARS = Array.from({ length: 160 }, () => [R0() * W, R0() * 2700, .6 + R0() * 1.6, R0() * 6]);
const FLAKES = Array.from({ length: 170 }, () => [R0() * W, R0() * H, 1.2 + R0() * 3.2, .4 + R0() * .9, R0() * 6]);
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
function mountain(ctx, t, cy) {
  if (!(1550 - cy > H || 2950 - cy < 0)) {
    ctx.fillStyle = '#16305A'; poly(ctx, BACK, cy); ctx.fill(); ctx.fillStyle = C.rockD; poly(ctx, MT, cy); ctx.fill();
    ctx.save(); poly(ctx, MT, cy); ctx.clip(); ctx.fillStyle = C.rockL; poly(ctx, [[-200, 3000], ...SPINE, [520, 3000]], cy); ctx.fill();
    const sy = lerp(1620, 2600, eio(pr(...T.snow, t)));
    ctx.save(); snowEdge(ctx, sy, cy); ctx.clip(); ctx.fillStyle = C.ice2; poly(ctx, MT, cy); ctx.fill(); ctx.fillStyle = C.on; poly(ctx, [[-200, 3000], ...SPINE, [520, 3000]], cy); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  if (2950 - cy > H) return;
  ctx.fillStyle = C.bg; ctx.beginPath(); ctx.moveTo(0, 2930 - cy);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 2930 - cy + Math.sin(x / 130) * 18); ctx.lineTo(W, H + 4000); ctx.lineTo(0, H + 4000); ctx.closePath(); ctx.fill();
}
function flakes(ctx, t, cy, amt) {
  ctx.fillStyle = C.on;
  for (const [x0, y0, r, v, ph] of FLAKES) {
    let y = (y0 + t * 140 * v - cy * .35) % H; if (y < 0) y += H;
    const x = (x0 + Math.sin(t * .8 + ph) * 24 + W) % W; if (y + cy > 2900) continue;
    ctx.globalAlpha = (.35 + .4 * (r / 4.4)) * amt; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// viento: líneas de corriente que cruzan el cielo
const R1 = rnd(21);
const field = (x, y) => [1, .32 * Math.sin(x / 230 + y / 170) + .18 * Math.cos(y / 90 - x / 400) - .55 * Math.exp(-Math.pow((y - 1500) / 200, 2)) * Math.exp(-Math.pow((x - 560) / 380, 2))];
const LINES = Array.from({ length: 260 }, () => {
  let x = -260 + R1() * 300, y = 300 + R1() * 1300; const pts = [[x, y]];
  for (let s = 0; s < 260; s++) { const [u, v] = field(x, y), n = Math.hypot(u, v); x += u / n * 6; y += v / n * 6; pts.push([x, y]); if (x > W + 60) break; }
  return { pts, off: R1() * pts.length, sp: 55 + R1() * 40, len: 14 + Math.floor(R1() * 16), w: .8 + R1() * 1.6 };
});
function wind(ctx, t, cy) {
  if (cy > 1700) return; const a = .55 + .45 * eo(pr(T.agarrate, T.agarrate + .6, t));
  ctx.lineCap = 'round'; ctx.strokeStyle = C.on2;
  for (const L of LINES) {
    const n = L.pts.length, head = (L.off + t * L.sp * (1 + .6 * pr(T.agarrate, T.agarrate + .5, t))) % (n + L.len);
    const i0 = Math.max(0, Math.floor(head - L.len)), i1 = Math.min(n - 1, Math.floor(head)); if (i1 - i0 < 2) continue;
    ctx.globalAlpha = a * (.18 + .3 * (L.w / 2.4)); ctx.lineWidth = L.w;
    ctx.beginPath(); for (let k = i0; k <= i1; k++) { const [x, y] = L.pts[k]; k === i0 ? ctx.moveTo(x, y - cy) : ctx.lineTo(x, y - cy); } ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---------- iconos ----------
function moon(ctx, x, y, r) { ctx.save(); ctx.fillStyle = C.on2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x + r * .45, y - r * .3, r * .85, 0, 7); ctx.fill(); ctx.restore(); }
function flake(ctx, x, y, r, col, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = r * .16; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * .55); ctx.lineTo(-r * .28, -r * .8); ctx.moveTo(0, -r * .55); ctx.lineTo(r * .28, -r * .8); ctx.stroke(); }
  ctx.restore();
}

const RANK = D.ranking;   // [id, nombre, cm, zona]; el primero es el protagonista
const TOP = RANK[0], MAXCM = Math.max(...RANK.map(r => r[2]));
const RED = '#E8553D';

function bell(ctx, x, y, r, ang, bg = C.sun, fg = C.navy) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.rotate(ang); ctx.fillStyle = fg; const s = r / 40;
  ctx.beginPath(); ctx.moveTo(-20 * s, 12 * s); ctx.quadraticCurveTo(-20 * s, -22 * s, 0, -22 * s); ctx.quadraticCurveTo(20 * s, -22 * s, 20 * s, 12 * s); ctx.lineTo(25 * s, 17 * s); ctx.lineTo(-25 * s, 17 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 22 * s, 6 * s, 0, 7); ctx.fill(); ctx.fillRect(-3 * s, -28 * s, 6 * s, 7 * s); ctx.restore();
}
function pill(ctx, x, y, s, text, bg, fg, size = 34, font = FB, weight = 700) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `${weight} ${size}px ${font}`; ctx.letterSpacing = '0px';
  const tw = ctx.measureText(text).width + size * 1.4, h = size * 1.9; ctx.fillStyle = bg; rr(ctx, -tw / 2, -h / 2, tw, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * .06); ctx.restore();
}
// ---------- ritmo: entradas/salidas rápidas, golpes con temblor y destello ----------
const SC = { hook: [T.hook, T.dias], days: [T.dias, T.baq], gauge: [T.baq, T.ara], map: [T.ara, T.cota], bars: [T.cota, T.campana] };
const vis = (k, t) => { const [a, b] = SC[k], i = eo(pr(a - .05, a + .3, t)), o = eio(pr(b - .25, b + .05, t)); return { a: i * (1 - o), dy: (1 - i) * 260 - o * 260, on: t > a - .1 && t < b + .1 }; };
const HITS = [];
function shake(t) { let x = 0, y = 0; for (const h of HITS) { const d = t - h; if (d > 0 && d < .45) { const e = Math.exp(-d * 9) * 22; x += Math.sin(d * 97) * e; y += Math.cos(d * 83) * e; } } return [x, y]; }
function flash(ctx, t) { let a = 0; for (const h of HITS) { const d = t - h; if (d > 0 && d < .25) a = Math.max(a, .35 * (1 - d / .25)); } if (a > 0) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H); } }
function streaks(ctx, t) {   // líneas de velocidad en cada cambio de escena
  for (const k in SC) { const d = t - SC[k][0]; if (d > -.15 && d < .3) { const a = 1 - Math.abs(d - .07) / .23; ctx.save(); ctx.globalAlpha = clamp(a) * .5; ctx.strokeStyle = C.on; ctx.lineWidth = 3; const r = rnd(Math.floor(SC[k][0] * 10));
      for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, l = 120 + r() * 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + l); ctx.stroke(); } ctx.restore(); } }
}
// 1) alerta con banda de peligro
function hazard(ctx, t, y, k) {
  ctx.save(); ctx.translate(540, y); ctx.rotate(-.07); ctx.translate(lerp(-1400, 0, eo(k)), 0);
  ctx.fillStyle = C.sun; ctx.fillRect(-900, -46, 1800, 92); ctx.beginPath(); ctx.rect(-900, -46, 1800, 92); ctx.clip();
  ctx.fillStyle = C.navy; ctx.font = `800 52px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '4px';
  const txt = (D.nivel === 'alerta' ? 'ALERTA DE PAQUETÓN' : 'PAQUETÓN A LA VISTA') + '   ·   ', tw = ctx.measureText(txt).width, off = -((t * 160) % tw);
  for (let x = -900 + off; x < 900; x += tw) ctx.fillText(txt, x, 3);
  ctx.letterSpacing = '0px'; ctx.restore();
}
// tiempos del copo
const TC = (() => { if (!D.copon) return null; const p = wIn('paquetón', 0, .9); const del = p + .55, cae = del + .45; return { viene: wIn('viene', 0, .3), paq: p, del, cae, toca: cae + .42, sale: T.dias - .3 }; })();
function sceneCopo(ctx, t) {
  if (t < T.hook - .1 || t > T.dias + .3) return;
  hazard(ctx, t, 300, pr(T.hook + .05, T.hook + .5, t)); hazard(ctx, t + 3, 1250, pr(T.hook + .2, T.hook + .65, t));
  const fuera = pr(TC.sale, TC.sale + .35, t);
  ctx.save(); ctx.globalAlpha = (1 - fuera) * (1 - .8 * pr(TC.toca - .1, TC.toca + .1, t)); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const linea = (txt, y, size, col, t0, glow) => { const k = sp(t - t0); if (k <= 0) return; ctx.save(); ctx.translate(540, y); const s = lerp(1.8, 1, Math.min(1, eo(pr(t0, t0 + .18, t)))) * Math.min(k, 1.15); ctx.scale(s, s);
    ctx.font = `800 ${size}px ${FD}`; ctx.fillStyle = col; if (glow) { ctx.shadowColor = 'rgba(239,177,70,.6)'; ctx.shadowBlur = 40; } ctx.fillText(txt, 0, 0); ctx.restore(); };
  linea('VIENE UN', 720, 96, C.on, TC.viene, false);
  linea('PAQUETÓN', 890, 168, C.sun, TC.paq, true);
  linea('DEL…', 1060, 168, C.on, TC.del, false);
  ctx.restore();
  // el copo gigante: cae desde arriba girando, golpea, se queda y sale hacia la cámara
  if (t > TC.cae) {
    const kf = eio(pr(TC.cae, TC.toca, t)), y = lerp(-900, 960, kf), rot = (t - TC.cae) * .5 + (1 - kf) * 1.4;
    const zoom = 1 + 2.2 * eio(fuera), a = 1 - fuera;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y); ctx.scale(zoom, zoom);
    ctx.shadowColor = 'rgba(146,198,229,.9)'; ctx.shadowBlur = 80;
    flake(ctx, 0, 0, 860, C.white, rot);
    ctx.shadowBlur = 0; ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fill();
    ctx.restore();
  }
}
function sceneHook(ctx, t) {
  if (D.copon) return sceneCopo(ctx, t);
  const v = vis('hook', t); if (!v.on || v.a <= 0) return; ctx.save(); ctx.globalAlpha = v.a; ctx.translate(0, v.dy);
  for (let k = 0; k < 3; k++) { if (t < T.hook) break; const ph = ((t - T.hook) * .9 + k / 3) % 1; ctx.strokeStyle = `rgba(232,85,61,${.6 * (1 - ph)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(540, 560, 120 + ph * 300, 0, 7); ctx.stroke(); }
  const kb = sp(t - T.hook), wig = Math.sin((t - T.hook) * 26) * .45 * Math.exp(-(t - T.hook - .2) * 1.2) * (t > T.hook + .2 ? 1 : 0);
  if (kb > 0) { ctx.save(); ctx.translate(540, 560); ctx.scale(kb * 1.1, kb * 1.1); bell(ctx, 0, 0, 120, wig); ctx.restore(); }
  hazard(ctx, t, 300, pr(T.hook + .2, T.hook + .7, t)); hazard(ctx, t + 3, 1250, pr(T.hook + .35, T.hook + .85, t));
  const kp = pr(T.hook + .9, T.hook + 1.05, t);
  if (kp > 0) { ctx.save(); ctx.translate(540, 900); const s = lerp(2.6, 1, eo(kp)) * (1 + .04 * Math.sin((t - T.hook) * 6)); ctx.scale(s, s);
    ctx.fillStyle = C.sun; ctx.font = `800 170px ${FD}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(239,177,70,.6)'; ctx.shadowBlur = 40; ctx.fillText(D.nivel === 'alerta' ? '¡ALERTA!' : '¡PAQUETÓN!', 0, 0); ctx.restore(); }
  popText(ctx, t, [[D.nivel === 'alerta' ? 'de paquetón' : 'a la vista', C.on]], { x: 540, y: 1010, size: 70, weight: 800, t0: T.hook + 1.4 });
  ctx.restore();
}
// 2) los días, a golpe
function sceneDays(ctx, t) {
  const v = vis('days', t); if (!v.on || v.a <= 0) return; ctx.save(); ctx.globalAlpha = v.a; ctx.translate(0, v.dy);
  popText(ctx, t, [['Nieva fuerte', C.on]], { x: 540, y: 380, size: 96, t0: T.dias - .1 });
  D.dias.forEach(([d, n], i) => { const t0 = wIn(n, 1, .6 + i * .8); const k = pr(t0 - .05, t0 + .12, t); if (k <= 0) return;
    ctx.save(); ctx.translate(540, 780 + i * 420); const s = lerp(2.2, 1, eo(k)); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(30,59,97,.85)'; rr(ctx, -380, -170, 760, 340, 48); ctx.fill(); ctx.strokeStyle = C.sun; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = C.sun; ctx.font = `800 260px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(n, -330, 100);
    ctx.fillStyle = C.on; ctx.font = `800 64px ${FD}`; ctx.fillText(d, 40, -10); ctx.fillStyle = C.on2; ctx.font = `700 34px ${FB}`; ctx.fillText('diciembre', 40, 50);
    flake(ctx, 290, 100, 34, C.on, t * .8 + i); ctx.restore(); });
  ctx.restore();
}
// 3) el medidor: la nieve sube hasta 113 cm, con una persona de 1,75 m al lado para dar escala
function skier(ctx, x, base, hpx) {
  const u = hpx / 175; ctx.save(); ctx.fillStyle = RED; ctx.strokeStyle = '#2B3B55'; ctx.lineCap = 'round';
  ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(x, base - 165 * u, 11 * u, 0, 7); ctx.fill(); ctx.fillStyle = RED;   // cabeza con casco
  rr(ctx, x - 17 * u, base - 152 * u, 34 * u, 62 * u, 12 * u); ctx.fill();                      // chaqueta
  ctx.lineWidth = 14 * u; ctx.beginPath(); ctx.moveTo(x - 7 * u, base - 92 * u); ctx.lineTo(x - 10 * u, base - 4 * u); ctx.moveTo(x + 7 * u, base - 92 * u); ctx.lineTo(x + 10 * u, base - 4 * u); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 9 * u; ctx.beginPath(); ctx.moveTo(x - 15 * u, base - 140 * u); ctx.lineTo(x - 34 * u, base - 92 * u); ctx.moveTo(x + 15 * u, base - 140 * u); ctx.lineTo(x + 34 * u, base - 92 * u); ctx.stroke();
  ctx.strokeStyle = C.on2; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x - 34 * u, base - 92 * u); ctx.lineTo(x - 44 * u, base); ctx.moveTo(x + 34 * u, base - 92 * u); ctx.lineTo(x + 44 * u, base); ctx.stroke();
  ctx.fillStyle = C.sun; rr(ctx, x - 13 * u, base - 172 * u, 26 * u, 7 * u, 3 * u); ctx.fill(); ctx.restore();
}
function sceneGauge(ctx, t) {
  const v = vis('gauge', t); if (!v.on || v.a <= 0) return; ctx.save(); ctx.globalAlpha = v.a; ctx.translate(0, v.dy);
  const base = 1360, cmPx = Math.min(5.4, 640 / TOP[2]), top = base - TOP[2] * cmPx, g = eio(pr(T.baq + .5, T.baq + 3.0, t)), lvl = base - TOP[2] * cmPx * g;
  popText(ctx, t, [[TOP[1].toUpperCase(), C.on]], { x: 540, y: 300, size: 96, t0: T.baq - .05, stagger: .03 });
  pill(ctx, 540, 370, sp(t - T.baq - .3), `Cota alta · ${D.ventana}`, 'rgba(12,33,64,.85)', C.on2, 28);
  // estaca de medir
  const sx = 900; for (let c = 0; c < Math.ceil((TOP[2] + 15) / 10) * 10; c += 10) { const y0 = base - (c + 10) * cmPx; ctx.fillStyle = (c / 10) % 2 ? C.on : RED; ctx.fillRect(sx - 18, y0, 36, 10 * cmPx); }
  ctx.fillStyle = C.on2; ctx.font = `700 24px ${FB}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; for (let c = 0; c <= TOP[2] + 10; c += 20) ctx.fillText(c, sx + 30, base - c * cmPx);
  skier(ctx, 230, base, 175 * cmPx);
  // la nieve sube
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, lvl);
  for (let x = 0; x <= W; x += 30) ctx.lineTo(x, lvl + Math.sin(x / 70 + t * 2) * 8 * g + Math.sin(x / 23) * 4 * g); ctx.lineTo(W, H); ctx.closePath();
  const gr = ctx.createLinearGradient(0, lvl, 0, base); gr.addColorStop(0, C.white); gr.addColorStop(1, C.ice2); ctx.fillStyle = gr; ctx.fill(); ctx.restore();
  ctx.fillStyle = C.ice; ctx.fillRect(0, base, W, H - base);
  // cifra junto a la línea de nieve
  if (g > 0) { const n = Math.round(TOP[2] * g); ctx.save(); ctx.translate(620, 560); ctx.fillStyle = C.sun; ctx.font = `800 150px ${FD}`; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 20; ctx.fillText(n, 0, 0); ctx.font = `800 56px ${FD}`; ctx.textAlign = 'left'; ctx.fillText('cm', 12, 0); ctx.restore();
    ctx.strokeStyle = C.sun; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(60, lvl); ctx.lineTo(sx - 20, lvl); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
// 4) mapa del temporal: el frente cruza de oeste a este y las estaciones se encienden
const GEO = { astun: [42.809, -0.506], candanchu: [42.788, -0.528], formigal: [42.775, -0.372], panticosa: [42.722, -0.285], cerler: [42.575, 0.555], baqueira: [42.699, 0.947], boitaull: [42.478, 0.871], espot: [42.551, 1.081], portaine: [42.428, 1.212], masella: [42.351, 1.902], lamolina: [42.344, 1.956], vallter: [42.427, 2.265], nuria: [42.398, 2.156], portdelcomte: [42.173, 1.562], grandvalira: [42.578, 1.668], palarinsal: [42.548, 1.487], ordinoarcalis: [42.630, 1.497] };
const MAP = [40, 330, 1000, 900], LON = [Math.min(...RANK.map(r => GEO[r[0]][1])) - .3, Math.max(...RANK.map(r => GEO[r[0]][1])) + .25], LAT = [Math.max(...RANK.map(r => GEO[r[0]][0])) + .1, Math.min(...RANK.map(r => GEO[r[0]][0])) - .2],
  proj = (la, lo) => [MAP[0] + 60 + (lo - LON[0]) / (LON[1] - LON[0]) * (MAP[2] - 120), MAP[1] + 90 + (LAT[0] - la) / (LAT[0] - LAT[1]) * (MAP[3] - 180)];
const BUB = RANK.map(([id, n, cm], i) => [id, n, cm, i ? wIn(n, 3, .5 + i * .45) : 0]);
// etiquetas: huecos fijos alrededor del mapa; cada estación va al hueco libre más cercano a su punto
const SLOTS = [[70, 400], [380, 400], [700, 400], [70, 720], [380, 760], [700, 1000], [70, 1000], [700, 700]];
let STORM = null;
function sceneMap(ctx, t) {
  const v = vis('map', t); if (!v.on || v.a <= 0) return; ctx.save(); ctx.globalAlpha = v.a; ctx.translate(0, v.dy);
  popText(ctx, t, [['Llega el temporal', C.on]], { x: 540, y: 250, size: 84, t0: T.ara - .05 });
  const [mx, my, mw, mh] = MAP; ctx.save(); ctx.fillStyle = '#081A33'; rr(ctx, mx, my, mw, mh, 36); ctx.fill(); rr(ctx, mx, my, mw, mh, 36); ctx.clip();
  // frente de nieve en colores de radar, de oeste a este
  if (!STORM) { STORM = document.createElement('canvas'); STORM.width = 200; STORM.height = 180; }
  const sg = STORM.getContext('2d'), im = sg.createImageData(200, 180), fx = lerp(-60, 150, eo(pr(T.ara - .4, T.cota - .4, t)));
  for (let y = 0; y < 180; y++) for (let x = 0; x < 200; x++) {
    const dx = x - fx, band = Math.exp(-(dx * dx) / 3200) + .55 * Math.exp(-((x - fx + 45) ** 2) / 900), wob = .5 + .5 * Math.sin(x / 9 + y / 7 + t * 2) * Math.cos(y / 11 - t);
    const p = clamp(band * (.55 + .6 * wob) * Math.exp(-((y - 70) ** 2) / 5000)), i = (y * 200 + x) * 4;
    const ramp = [[127, 211, 255], [46, 139, 255], [38, 194, 129], [246, 215, 67], [240, 138, 36]], q = p * 4.999, a = Math.floor(q), f = q - a, c0 = ramp[Math.min(a, 4)], c1 = ramp[Math.min(a + 1, 4)];
    im.data[i] = lerp(c0[0], c1[0], f); im.data[i + 1] = lerp(c0[1], c1[1], f); im.data[i + 2] = lerp(c0[2], c1[2], f); im.data[i + 3] = p > .12 ? 115 * clamp((p - .12) * 3) : 0; }
  sg.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(STORM, mx, my, mw, mh);
  // divisoria del Pirineo
  const RIDGE = [[43.05, -1.0], [42.86, -0.5], [42.8, 0.0], [42.72, 0.6], [42.75, 1.0], [42.6, 1.45], [42.46, 2.0], [42.44, 2.6]];
  ctx.strokeStyle = 'rgba(174,200,220,.5)'; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.beginPath(); RIDGE.forEach(([la, lo], i) => { const [x, y] = proj(la, lo); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(174,200,220,.45)'; ctx.font = `700 26px ${FB}`; ctx.textAlign = 'left'; ctx.fillText('FRANCIA', mx + 60, my + 70); ctx.fillText('ARAGÓN', mx + 60, my + mh - 60); ctx.textAlign = 'right'; ctx.fillText('CATALUÑA', mx + mw - 60, my + mh - 60);
  for (const id in GEO) { const [x, y] = proj(...GEO[id]); ctx.fillStyle = C.on2; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
  // estaciones: punto que late en su sitio real y una etiqueta grande con los cm, unida con una línea
  const used = new Set(), TAG = {}; RANK.forEach(([id]) => { const [x, y] = proj(...GEO[id]); let best = -1, bd = 1e9; SLOTS.forEach(([sx, sy], j) => { if (used.has(j)) return; const d = Math.hypot(sx + 135 - x, sy + 65 - y); if (d < bd) { bd = d; best = j; } }); used.add(best); TAG[id] = SLOTS[best]; });
  BUB.forEach(([id, n, cm, t0]) => { const st = t0 || T.ara + .2, k = sp(t - st); if (k <= 0) return; const [x, y] = proj(...GEO[id]), hot = id === TOP[0];
    const pulse = ((t - st) * .9) % 1; ctx.strokeStyle = `rgba(239,177,70,${.7 * (1 - pulse)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 14 + pulse * 46, 0, 7); ctx.stroke();
    ctx.fillStyle = hot ? C.sun : C.white; ctx.beginPath(); ctx.arc(x, y, 12 * Math.min(k, 1.2), 0, 7); ctx.fill();
    const [tx, ty] = TAG[id], tw = 270, th = 130, cx = tx + tw / 2, cyy = ty + th / 2;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = 'rgba(239,246,251,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(Math.max(tx, Math.min(tx + tw, x)), y < ty ? ty : y > ty + th ? ty + th : cyy); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(cx, cyy); ctx.scale(k, k); ctx.fillStyle = hot ? C.sun : 'rgba(255,255,255,.96)'; rr(ctx, -tw / 2, -th / 2, tw, th, 28); ctx.fill();
    ctx.fillStyle = C.navy; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = `700 28px ${FB}`; ctx.fillText(n, -tw / 2 + 22, -th / 2 + 40);
    const v = Math.round(cm * eo(pr(st, st + .8, t))); ctx.font = `800 76px ${FD}`; ctx.fillText(v, -tw / 2 + 20, th / 2 - 18); const vw = ctx.measureText(String(v)).width;
    ctx.font = `800 34px ${FD}`; ctx.fillText('cm', -tw / 2 + 28 + vw, th / 2 - 22); ctx.restore(); });
  ctx.fillStyle = 'rgba(174,200,220,.75)'; ctx.font = `600 22px ${FB}`; ctx.textAlign = 'center'; ctx.fillText(`Nieve nueva en cota alta · ${D.ventana}`, mx + mw / 2, my + mh - 24);
  ctx.restore();
  ctx.restore();
}
// 5) carrera de barras con la cota de nieve
function sceneBars(ctx, t) {
  const v = vis('bars', t); if (!v.on || v.a <= 0) return; ctx.save(); ctx.globalAlpha = v.a; ctx.translate(0, v.dy);
  popText(ctx, t, [[D.titulo48 || 'Nieve en 48 h', C.on]], { x: 540, y: 300, size: 84, t0: T.cota - .05 });
  RANK.forEach(([id, n, cm, z], i) => { const y = 400 + i * 120, g = eo(pr(T.cota + .05 * i, T.cota + .9 + .05 * i, t)), wmax = 780; ctx.font = `800 36px ${FD}`; const wmin = 32 + ctx.measureText(n).width + 24 + 70 + 28, wv = Math.max(wmin, cm / MAXCM * wmax * g);
    const gr = ctx.createLinearGradient(80, 0, 80 + wv, 0); gr.addColorStop(0, i ? '#0B5CA8' : '#C98A1E'); gr.addColorStop(1, i ? '#2E8BFF' : C.sun);
    ctx.fillStyle = gr; rr(ctx, 80, y, wv, 92, 46); ctx.fill();
    ctx.fillStyle = C.white; ctx.font = `800 36px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(n, 112, y + 48);
    ctx.fillStyle = i ? C.on : C.navy; ctx.textAlign = 'right'; ctx.font = `800 44px ${FD}`; ctx.fillText(Math.round(cm * g), 80 + wv - 28, y + 48); });
  // cota de nieve
  const kq = sp(t - wIn('cota', 4, .3) + .1); if (kq > 0) { ctx.save(); ctx.translate(540, 1210); ctx.scale(kq, kq); ctx.fillStyle = 'rgba(12,33,64,.9)'; rr(ctx, -400, -70, 800, 140, 36); ctx.fill(); ctx.strokeStyle = C.ice3; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = C.on2; ctx.font = `700 28px ${FB}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('Cota de nieve', 0, -14); ctx.fillStyle = C.on; ctx.font = `800 44px ${FD}`; ctx.fillText(D.cota, 0, 40); ctx.restore(); }
  ctx.restore();
}
// 4) aviso al móvil
function sceneBell(ctx, t) {
  const d = eio(pr(T.campana - .3, T.campana + .1, t)); if (d <= 0 || t > T.end + 1) return;
  ctx.fillStyle = `rgba(7,22,48,${.9 * d})`; ctx.fillRect(0, 0, W, H);
  popText(ctx, t, [['Activa la campana', C.sun]], { x: 540, y: 430, size: 78, t0: wIn('activa', 5, .4) - .2 });
  popText(ctx, t, [['y te avisamos al móvil', C.on]], { x: 540, y: 520, size: 56, weight: 700, t0: wIn('avisamos', 5, 1.2) - .3 });
  const k = sp(t - T.campana - .2); if (k > 0) { const y = lerp(-300, 700, Math.min(k, 1.05));
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; ctx.fillStyle = C.white; rr(ctx, 70, y, 940, 230, 40); ctx.fill(); ctx.restore();
    const wig = Math.sin((t - T.campana) * 26) * .4 * Math.exp(-(t - T.campana - .5) * 2) * (t > T.campana + .5 ? 1 : 0); bell(ctx, 170, y + 115, 58, wig);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.muted; ctx.font = `600 24px ${FB}`; ctx.fillText('COTA PIRINEO · ahora', 262, y + 70);
    ctx.fillStyle = C.navy; ctx.font = `800 46px ${FD}`; ctx.fillText(D.nivel === 'alerta' ? '¡Alerta de paquetón!' : '¡Paquetón a la vista!', 262, y + 128);
    ctx.fillStyle = C.navy2; ctx.font = `500 30px ${FB}`; ctx.fillText(D.notif, 262, y + 176); }
  pill(ctx, 540, 1060, sp(t - L0(5)), D.faltan, 'rgba(239,177,70,.18)', C.sun, 30);
}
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
  for (const [x, y, r, ph] of STARS) { if (y > 1500) continue; ctx.globalAlpha = .3 + .3 * Math.sin(t * 2 + ph); ctx.fillStyle = C.on; ctx.beginPath(); ctx.arc(x, y + top * .3, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.ice3; poly(ctx, [[-20, 1920], [-20, 1640], [160, 1500], [300, 1600], [470, 1430], [640, 1590], [820, 1470], [1100, 1620], [1100, 1920]], -top * .2); ctx.fill();
  ctx.fillStyle = C.on; poly(ctx, [[-20, 1920], [-20, 1740], [220, 1610], [420, 1720], [700, 1580], [900, 1690], [1100, 1650], [1100, 1920]], -top * .1); ctx.fill();
  flakes(ctx, t, 0, 1.2);
  logo(ctx, t, 540, 620 + top, 1.1);
  popText(ctx, t, [['COTA PIRINEO', C.on]], { x: 540, y: 880 + top, size: 92, t0: T.end + .5, stagger: .03 });
  const ku = sp(t - T.end - 1.2); if (ku > 0) pill(ctx, 540, 1020 + top, ku, 'cotapirineo.com', C.sun, C.navy, 46, FD, 800);
  ctx.restore();
}
// subtítulos (mismo estilo que los reels con voz)
const GROUPS = (() => { const g = []; let cur = [];
  PALABRAS.forEach((p, i) => { cur.push(p); const end = /[.,:?!…]$/.test(p[0]), next = PALABRAS[i + 1]; if (cur.length === 4 || end || !next || next[1] - p[2] > .45) { g.push(cur); cur = []; } }); return g; })();
function subs(ctx, t) {
  if (D.copon && t < T.dias) return;   // en el copo, el texto grande ya es el titular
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
  HITS.push(...(D.copon ? [T.hook, TC.toca, TC.toca + .08] : [T.hook, T.hook + .95]), ...D.dias.map(([d, n], i) => wIn(n, 1, .6 + i * .8)), T.baq + 3.0); HITS.forEach(h => EV.push({ t: h, type: 'thud' }));
  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const [sx, sy] = shake(t); ctx.translate(sx, sy);
    background(ctx, t, 0); wind(ctx, t, 0); if (t < T.baq || t > T.campana) mountain(ctx, t, 0);
    flakes(ctx, t, 0, 1.7);
    sceneHook(ctx, t); sceneDays(ctx, t); sceneGauge(ctx, t); sceneMap(ctx, t); sceneBars(ctx, t); sceneBell(ctx, t); sceneEnd(ctx, t);
    streaks(ctx, t); flash(ctx, t); ctx.setTransform(1, 0, 0, 1, 0, 0); subs(ctx, t);
  }
  return { dur: T.dur, ev: EV, render };
}
