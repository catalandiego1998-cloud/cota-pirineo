// Reel del lunes «Se viene semana de nieve», rehecho con la animación nueva (plano continuo, muelles, viento) y la voz ya generada.
// Datos: guion semana-voz-2026-12-14 (previsión de cotapirineo.pages.dev del 13/12/2026, nieve nueva en cota alta, lun 14 – dom 20).
import { PALABRAS } from './palabras.js';
const W = 1080, H = 1920, V = 0.5;   // la voz entra a los 0,5 s
const C = { bg: '#F6FAFD', ice: '#E2F3FD', ice2: '#BEE1F4', ice3: '#92C6E5', navy: '#0C2140', navy2: '#1E3B61', muted: '#546271', line: '#D9E3EA',
  on: '#EFF6FB', on2: '#AEC8DC', snow: '#006AC0', sun: '#EFB146', white: '#FFFFFF', rockL: '#3A5A86', rockD: '#22406A' };
const FD = 'Rethink', FB = 'Onest';

const DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const CAND = [0, 0, 6, 27, 7, 28, 57];
const EST = [
  { n: 'Candanchú', d: [0, 0, 6, 27, 7, 28, 57], cm: 125, t: 15.05, z: 'ara' },
  { n: 'Formigal', d: [0, 0, 5, 25, 8, 24, 58], cm: 120, t: 18.89, z: 'ara' },
  { n: 'Astún', d: [0, 0, 0, 7, 8, 20, 50], cm: 85, t: 20.73, z: 'ara' },
  { n: 'Baqueira', d: [0, 0, 0, 1, 1, 2, 38], cm: 42, t: 25.53, z: 'cat' },
  { n: 'Boí Taüll', d: [0, 0, 0, 7, 2, 8, 14], cm: 31, t: 28.85, z: 'cat' },
  { n: 'Espot', d: [0, 0, 0, 4, 0, 4, 18], cm: 26, t: 30.57, z: 'cat' },
];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const pr = (a, b, t) => clamp((t - a) / (b - a));
const sp = x => x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 4);
const rnd = s => { let a = s | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const w = word => PALABRAS.find(p => p[0].startsWith(word))[1] + V;   // momento en que suena una palabra

// ---------- línea de tiempo (atada a la voz) ----------
const T = {
  hook: V + .45, agarrate: w('Agárrate'), week: w('Lunes') - .2, mie: w('miércoles'), dom: w('domingo'), gordo: w('gordo'),
  pan1: [w('gordo') + .6, w('gordo') + 1.4], metro: w('metro'), pan2: [w('arriba') + .3, w('arriba') + 1.0],
  cat: w('Cataluña'), casi: w('casi'), end: w('Lo') - .1, cambiar: w('cambiar'), cota: w('Cota'), dur: 39.6,
};
T.snow = [T.metro - .6, T.metro + 1.4];
const EV = [{ t: 0, type: 'voz', at: V }, { t: 0, type: 'wind', dur: T.pan1[1] }];
[T.pan1, T.pan2].forEach(p => EV.push({ t: p[0], type: 'whoosh', dur: p[1] - p[0] })); EV.push({ t: T.end, type: 'whoosh', dur: .7 });

const CAM1 = 900, CAM2 = 3100;
const camY = t => lerp(0, CAM1, eio(pr(...T.pan1, t))) + lerp(0, CAM2 - CAM1, eio(pr(...T.pan2, t)));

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

// ---------- escenas ----------
function sceneHook(ctx, t) {
  if (t > T.week + .6) return;
  popText(ctx, t, [['¿Viene nieve', C.on]], { x: 540, y: 700, size: 100, t0: T.hook, out: T.week - .3 });
  popText(ctx, t, [['esta semana?', C.on]], { x: 540, y: 820, size: 100, t0: T.hook + .45, out: T.week - .25 });
  popText(ctx, t, [['Agárrate.', C.sun]], { x: 540, y: 1030, size: 150, t0: T.agarrate, stagger: .035, out: T.week - .2 });
}
// la semana en siete tarjetas (Candanchú, cota alta)
function sceneWeek(ctx, t, cy) {
  if (t < T.week || cy > 1500) return;
  const ex = eio(pr(T.pan1[0], T.pan1[0] + .45, t)); if (ex >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - ex;
  const o = -cy - ex * 180, cw = 132, gap = 9, x0 = (W - 7 * cw - 6 * gap) / 2, y0 = 760 + o, ch = 470;
  popText(ctx, t, [['La semana', C.on]], { x: 540, y: 520 + o, size: 92, t0: T.week });
  popText(ctx, t, [['Candanchú · cota alta · cm de nieve nueva', C.on2]], { x: 540, y: 590 + o, size: 30, weight: 600, font: FB, t0: T.week + .2, stagger: .008 });
  DN.forEach((d, i) => {
    const k = sp(t - T.week - .15 - i * .07); if (k <= 0) return;
    const x = x0 + i * (cw + gap), isDom = i === 6, hot = isDom ? sp(t - T.dom) : 0;
    const when = i < 2 ? T.week : i === 2 ? T.mie : i < 6 ? T.mie + .5 + (i - 3) * .35 : T.dom;
    const g = eo(pr(when, when + .7, t)), v = CAND[i] * g;
    ctx.save(); ctx.translate(x + cw / 2, y0 + ch / 2 + (1 - k) * 120); const sc = 1 + .1 * hot; ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 2) * (1 - ex);
    ctx.fillStyle = isDom && hot > 0 ? `rgba(239,177,70,${.18 * clamp(hot)})` : 'rgba(30,59,97,.55)'; rr(ctx, -cw / 2, -ch / 2, cw, ch, 22); ctx.fill();
    ctx.strokeStyle = isDom && hot > 0 ? C.sun : 'rgba(174,200,220,.28)'; ctx.lineWidth = isDom && hot > 0 ? 4 : 2; ctx.stroke();
    ctx.fillStyle = C.on; ctx.font = `700 32px ${FB}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(d, 0, -ch / 2 + 52);
    if (CAND[i] === 0) moon(ctx, 0, -ch / 2 + 112, 22); else flake(ctx, 0, -ch / 2 + 112, 24, isDom ? C.sun : C.on, t * .6 + i);
    const bh = v / 57 * 250, by = ch / 2 - 70;
    if (bh > 1) { ctx.fillStyle = isDom ? C.sun : C.ice3; rr(ctx, -cw / 2 + 30, by - bh, cw - 60, bh, [10, 10, 0, 0]); ctx.fill(); }
    ctx.fillStyle = isDom ? C.sun : C.on; ctx.font = `800 ${isDom ? 44 : 36}px ${FD}`; ctx.fillText(Math.round(v), 0, ch / 2 - 22);
    ctx.restore();
  });
  const kt = sp(t - T.gordo);
  if (kt > 0) { const x = x0 + 6 * (cw + gap) + cw / 2; ctx.save(); ctx.translate(x - 70, y0 - 50); ctx.scale(kt, kt); ctx.font = `800 34px ${FD}`; const s = '¡Lo gordo!', tw = ctx.measureText(s).width + 40;
    ctx.fillStyle = C.sun; rr(ctx, -tw / 2, -30, tw, 60, 30); ctx.fill(); ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 2); ctx.restore(); }
  ctx.restore();
}
function sceneMetro(ctx, t, cy) {
  if (cy < 300 || cy > 2900) return;
  const o = CAM1 - cy;
  popText(ctx, t, [['Aragón:', C.on]], { x: 540, y: 300 + o, size: 80, t0: T.metro - 1.2 });
  popText(ctx, t, [['+1 metro', C.sun]], { x: 540, y: 470 + o, size: 170, t0: T.metro - .2, stagger: .04 });
  popText(ctx, t, [['de nieve nueva arriba', C.on]], { x: 540, y: 550 + o, size: 52, weight: 700, t0: T.metro + .2, stagger: .012 });
}
// gráfico de la semana: barras apiladas, el domingo en amarillo
const CARD = [50, 360, 980, 1010];
function sceneChart(ctx, t, cy) {
  if (cy < 1900) return;
  const o = CAM2 - cy, [x, y0, cw, chh] = CARD, kc = eo(pr(T.pan2[1] - .3, T.pan2[1] + .3, t));
  popText(ctx, t, [['Nieve de la semana', C.navy]], { x: 540, y: 245 + o, size: 76, t0: T.pan2[1] - .3 });
  popText(ctx, t, [['Cota alta · lunes 14 – domingo 20', C.muted]], { x: 540, y: 300 + o, size: 30, weight: 600, font: FB, t0: T.pan2[1] - .1, stagger: .008 });
  if (kc <= 0) return;
  const y = y0 + o + (1 - kc) * 200;
  ctx.save(); ctx.globalAlpha = kc; ctx.shadowColor = 'rgba(12,33,64,.12)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fillStyle = C.white; rr(ctx, x, y, cw, chh, 32); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
  // leyenda
  ctx.font = `600 24px ${FB}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = C.snow; rr(ctx, x + 560, y + 42, 22, 22, 6); ctx.fill(); ctx.fillStyle = C.muted; ctx.fillText('Lun – Sáb', x + 592, y + 54);
  ctx.fillStyle = C.sun; rr(ctx, x + 752, y + 42, 22, 22, 6); ctx.fill(); ctx.fillStyle = C.muted; ctx.fillText('Domingo', x + 784, y + 54);
  const zones = [['Aragón', y + 70, 0, T.pan2[1]], ['Cataluña', y + 555, 3, T.cat]];
  for (const [zn, zy, i0, zt] of zones) {
    const kz = sp(t - zt); if (kz <= 0) continue;
    ctx.save(); ctx.globalAlpha = kc * clamp(kz * 2); ctx.fillStyle = C.navy; ctx.font = `800 42px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(zn, x + 40, zy + (1 - kz) * 30); ctx.restore();
    for (let j = 0; j < 3; j++) {
      const e = EST[i0 + j], ry = zy + 30 + j * 128, ks = sp(t - (e.t + V) + .9); if (ks <= 0) continue;
      ctx.save(); ctx.globalAlpha = kc * clamp(ks * 2);
      ctx.fillStyle = C.navy; ctx.font = `700 36px ${FD}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(e.n, x + 40, ry + 46);
      const g = eo(pr(e.t + V - .8, e.t + V + .1, t)), full = 860, sc = full / 125, bx = x + 40, by = ry + 66, bh = 44;
      ctx.fillStyle = C.ice; rr(ctx, bx, by, full, bh, 22); ctx.fill();
      const rest = (e.cm - e.d[6]) * sc * g, domW = e.d[6] * sc * g;
      if (rest > 1) { ctx.fillStyle = C.snow; rr(ctx, bx, by, rest + 22, bh, [22, 0, 0, 22]); ctx.fill(); }
      if (domW > 1) { ctx.fillStyle = C.sun; rr(ctx, bx + rest, by, domW, bh, rest > 1 ? [0, 22, 22, 0] : 22); ctx.fill(); }
      const val = Math.round(e.cm * g); ctx.fillStyle = C.navy; ctx.font = `800 48px ${FD}`; ctx.textAlign = 'right'; ctx.fillText(`${val}`, x + cw - 92, ry + 48);
      ctx.font = `700 28px ${FD}`; ctx.fillText('cm', x + cw - 40, ry + 48);
      // «casi todo el domingo»: se señala el tramo amarillo de Baqueira
      if (e.n === 'Baqueira') { const kd = sp(t - T.casi); if (kd > 0) { ctx.save(); ctx.translate(bx + rest + domW + 24, by + bh / 2); ctx.scale(kd, kd);
        ctx.font = `700 26px ${FB}`; const s = '38 cm, el domingo', tw = ctx.measureText(s).width + 32; ctx.fillStyle = C.sun; rr(ctx, 0, -24, tw, 48, 24); ctx.fill();
        ctx.fillStyle = C.navy; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, 16, 1); ctx.restore(); } }
      ctx.restore();
    }
  }
  ctx.restore();
  popText(ctx, t, [['Previsión de cotapirineo.pages.dev del 13/12', C.muted]], { x: 540, y: y0 + chh - 22 + o, size: 24, weight: 500, font: FB, t0: T.pan2[1] + .4, stagger: .006, rise: 20 });
}
function logo(ctx, t, cx, cy, s) {
  const k1 = sp(t - T.end - .55), k2 = sp(t - T.end - .75);
  if (k1 > 0) { ctx.fillStyle = C.on; ctx.beginPath(); const y = cy + (1 - k1) * 260; ctx.moveTo(cx - 131 * s, y + 52 * s); ctx.lineTo(cx + 131 * s, y + 52 * s); ctx.lineTo(cx + 73 * s, y - 52 * s); ctx.lineTo(cx - 73 * s, y - 52 * s); ctx.closePath(); ctx.fill(); }
  if (k2 > 0) { ctx.fillStyle = C.ice3; ctx.beginPath(); const y = cy - (1 - k2) * 300; ctx.moveTo(cx, y - 178 * s); ctx.lineTo(cx + 64 * s, y - 66 * s); ctx.lineTo(cx - 64 * s, y - 66 * s); ctx.closePath(); ctx.fill(); }
}
function sceneEnd(ctx, t) {
  const k = eo(pr(T.end, T.end + .7, t)); if (k <= 0) return;
  const top = lerp(H, 0, k);
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H); ctx.clip(); ctx.fillStyle = C.navy; ctx.fillRect(0, top, W, H);
  for (const [x, y, r, ph] of STARS) { if (y > 1500) continue; ctx.globalAlpha = .3 + .3 * Math.sin(t * 2 + ph); ctx.fillStyle = C.on; ctx.beginPath(); ctx.arc(x, y + top * .3, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.ice3; poly(ctx, [[-20, 1920], [-20, 1640], [160, 1500], [300, 1600], [470, 1430], [640, 1590], [820, 1470], [1100, 1620], [1100, 1920]], -top * .2); ctx.fill();
  ctx.fillStyle = C.on; poly(ctx, [[-20, 1920], [-20, 1740], [220, 1610], [420, 1720], [700, 1580], [900, 1690], [1100, 1650], [1100, 1920]], -top * .1); ctx.fill();
  flakes(ctx, t, 0, .8);
  const kc = sp(t - T.end - .2);
  if (kc > 0) { ctx.save(); ctx.translate(540, 330 + top); ctx.scale(kc, kc); ctx.font = `700 32px ${FB}`; const s = 'El domingo aún puede cambiar', tw = ctx.measureText(s).width + 50;
    ctx.strokeStyle = C.sun; ctx.lineWidth = 3; rr(ctx, -tw / 2, -34, tw, 68, 34); ctx.stroke(); ctx.fillStyle = C.sun; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 2); ctx.restore(); }
  logo(ctx, t, 540, 620 + top, 1.1);
  popText(ctx, t, [['Míralo cada día en', C.on2]], { x: 540, y: 820 + top, size: 46, weight: 600, font: FB, t0: T.end + 1.0, stagger: .012 });
  popText(ctx, t, [['Cota Pirineo', C.on]], { x: 540, y: 950 + top, size: 120, t0: T.cota - .15, stagger: .03 });
  const ku = sp(t - T.cota - .7);
  if (ku > 0) { ctx.save(); ctx.translate(540, 1090 + top); ctx.scale(ku, ku); ctx.font = `800 46px ${FD}`; const tw = ctx.measureText('cotapirineo.pages.dev').width + 80;
    ctx.fillStyle = C.sun; rr(ctx, -tw / 2, -46, tw, 92, 46); ctx.fill(); ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('cotapirineo.pages.dev', 0, 3); ctx.restore(); }
  ctx.restore();
}
// subtítulos: palabra a palabra, la que suena en amarillo, grupos de hasta 4 palabras, franja de abajo (y ≈ 1430)
const GROUPS = (() => { const g = []; let cur = [];
  PALABRAS.forEach((p, i) => { cur.push(p); const end = /[.,:?!…]$/.test(p[0]), next = PALABRAS[i + 1]; if (cur.length === 4 || end || !next || next[1] - p[2] > .45) { g.push(cur); cur = []; } }); return g; })();
function subs(ctx, t) {
  const tv = t - V, g = GROUPS.find(gr => tv >= gr[0][1] - .05 && tv < (GROUPS[GROUPS.indexOf(gr) + 1]?.[0][1] ?? gr[gr.length - 1][2] + .6) - .05);
  if (!g || tv > g[g.length - 1][2] + .6) return;
  ctx.font = `800 52px ${FD}`; ctx.letterSpacing = '0px'; const sp_ = ctx.measureText(' ').width, ws = g.map(p => ctx.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0) + sp_ * (g.length - 1);
  const k = sp(tv - g[0][1] + .05), y = 1450;
  ctx.save(); ctx.translate(540, y); ctx.scale(.9 + .1 * Math.min(k, 1.1), .9 + .1 * Math.min(k, 1.1));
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
    background(ctx, t, cy); wind(ctx, t, cy); mountain(ctx, t, cy);
    flakes(ctx, t, cy, 1 + .8 * pr(T.agarrate, T.agarrate + .5, t) * (1 - pr(T.week, T.week + 1, t)) + .8 * (t > T.snow[0] && t < T.snow[1] + .5 ? 1 : 0));
    sceneHook(ctx, t); sceneWeek(ctx, t, cy); sceneMetro(ctx, t, cy); sceneChart(ctx, t, cy); sceneEnd(ctx, t); subs(ctx, t);
  }
  return { dur: T.dur, ev: EV, render };
}
