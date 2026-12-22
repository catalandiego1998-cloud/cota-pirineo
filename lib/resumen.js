// Resumen en pocas cifras de la previsión de una estación, para escribirlo en el HTML de su ficha (lo leen buscadores e IA,
// que no ejecutan la web). Son las MISMAS cuentas que index.html (wetBulb, ratio, blend, agg, caida48, porCaer): si se cambian allí,
// hay que cambiarlas aquí. Lo vigila comprobar/resumen.js, que compara estas cifras con las que pinta la web.
const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
const MODELOS = ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless', 'meteofrance_seamless', 'ukmo_seamless'], AROME = 'meteofrance_arome_france_hd', PESO_AROME = 0.7;
const median = a => { a = a.filter(v => v != null).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
function wetBulb(t, rh){
  if (t == null) return null; if (rh == null || t < -20) return t;
  rh = Math.min(99, Math.max(5, rh));
  return t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) + Math.atan(t + rh) - Math.atan(rh - 1.676331) + 0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) - 4.686035;
}
const snowFrac = tw => tw == null ? 0 : tw <= 0 ? 1 : tw >= 2 ? 0 : 1 - tw / 2;
const ratio = t => t <= -6 ? 1.3 : t <= -2 ? 1.0 : t <= -0.5 ? 0.8 : 0.7;
/* «AAAA-MM-DDTHH» de Madrid, con las horas de diferencia que se pidan */
const FM = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit'});
const horaMadrid = (ms, mas = 0) => FM.format(new Date(ms + mas * 3600e3)).replace(' ', 'T').slice(0, 13);

function cota(h, m){
  const at = m && m.time ? new Map(m.time.map((t, i) => [t, i])) : null, sn = [], w = [], lq = [];
  for (let i = 0; i < h.time.length; i++){
    let p = num(h.precipitation[i]); const j = at ? at.get(h.time[i]) : null;
    if (j != null){ const md = median(MODELOS.map(k => num(m['precipitation_' + k]?.[j]))), a = num(m['precipitation_' + AROME]?.[j]); p = a != null ? (md == null ? a : PESO_AROME * a + (1 - PESO_AROME) * md) : md ?? p; }
    p ??= 0; const t = num(h.temperature_2m[i]), fs = snowFrac(wetBulb(t, num(h.relative_humidity_2m?.[i])));
    w.push(p * fs); lq.push(p * (1 - fs)); sn.push(p * fs * ratio(t ?? 0));
  }
  return {time: h.time, sn, w, lq, h};
}
const suma = (c, desde, n) => { const i = c.time.indexOf(desde); if (i < 0) return null; let s = 0; for (let k = i; k < Math.min(c.time.length, i + n); k++) s += c.sn[k]; return s; };
/* nieve de una franja, con la misma regla que la tabla: si casi todo es lluvia, no se cuenta */
function franja(c, desde, n){
  const i = c.time.indexOf(desde); if (i < 0) return null; let s = 0, w = 0, l = 0;
  for (let k = i; k < Math.min(c.time.length, i + n); k++){ s += c.sn[k]; w += c.w[k]; l += c.lq[k]; }
  return w + l > 0 && w / (w + l) > 0.25 ? s : 0;
}
export function resumen(previ, modelos, ahora = Date.now()){
  const P = [0, 1, 2].map(i => cota(previ[i].hourly, modelos?.length === 3 ? modelos[i].hourly : null));
  const nk = horaMadrid(ahora) + ':00', bk = horaMadrid(ahora, -48) + ':00', dias = [];
  for (let d = 0; d < 7; d++){
    const f = horaMadrid(Date.parse(nk.slice(0, 10) + 'T12:00:00Z'), 24 * d).slice(0, 10);
    const dia = c => [[7, 6], [13, 6], [19, 12]].reduce((a, [h, n]) => a + (franja(c, `${f}T${String(h).padStart(2, '0')}:00`, n) ?? 0), 0);
    const h = P[1].h, i = h.time.indexOf(f + 'T07:00'); if (i < 0) break;
    const T = h.temperature_2m.slice(i, i + 12).map(num).filter(v => v != null), G = P[0].h.wind_gusts_10m.slice(i, i + 12).map(num).filter(v => v != null);
    dias.push({f, a: +dia(P[0]).toFixed(2), m: +dia(P[1]).toFixed(2), b: +dia(P[2]).toFixed(2), min: T.length ? Math.min(...T) : null, max: T.length ? Math.max(...T) : null, g: G.length ? Math.max(...G) : null});
  }
  return {t: ahora, c: P.map(c => [suma(c, bk, 48), suma(c, nk, 72)].map(v => v == null ? null : +v.toFixed(2))), d: dias};
}
