// Detector de paquetones de Cota Pirineo.
// Misma física que la web (bulbo húmedo, fracción de nieve, densidad) y mismos modelos (AROME HD + 5 globales).
// Reglas acordadas con Diego (10/12/2026):
//   - arriba (cota alta) >= 30 cm en 24 h, o >= 40 cm en 48 h
//   - abajo (base) >= 10 cm en esa misma ventana
//   - abajo 100 % nieve: ningún modelo con lluvia ni aguanieve en la base durante la ventana (peor caso, tolerancia 0,3 mm)
//   - la mayoría de modelos globales tiene que ver la nevada (no basta con uno que se pase)
//   - "alerta" si empieza en las próximas 48 h; "a la vista" si empieza entre 48 h y 5 días; más allá, nada.

export const ESTACIONES = [
  {id: 'astun', n: 'Astún', lat: 42.809, lon: -0.506, base: 1658, alta: 2300},
  {id: 'candanchu', n: 'Candanchú', lat: 42.788, lon: -0.528, base: 1530, alta: 2400},
  {id: 'formigal', n: 'Formigal', lat: 42.775, lon: -0.372, base: 1510, alta: 2250},
  {id: 'panticosa', n: 'Panticosa', lat: 42.722, lon: -0.285, base: 1150, alta: 2220},
  {id: 'cerler', n: 'Cerler', lat: 42.575, lon: 0.555, base: 1500, alta: 2630},
  {id: 'baqueira', n: 'Baqueira Beret', lat: 42.699, lon: 0.947, base: 1500, alta: 2610},
  {id: 'masella', n: 'Masella', lat: 42.351, lon: 1.902, base: 1600, alta: 2535},
  {id: 'lamolina', n: 'La Molina', lat: 42.344, lon: 1.956, base: 1667, alta: 2537},
  {id: 'boitaull', n: 'Boí Taüll', lat: 42.478, lon: 0.871, base: 2020, alta: 2751},
  {id: 'portaine', n: 'Port Ainé', lat: 42.428, lon: 1.212, base: 1650, alta: 2440},
  {id: 'espot', n: 'Espot', lat: 42.551, lon: 1.081, base: 1500, alta: 2500},
  {id: 'vallter', n: 'Vallter', lat: 42.427, lon: 2.265, base: 2000, alta: 2535},
  {id: 'portdelcomte', n: 'Port del Comte', lat: 42.173, lon: 1.562, base: 1700, alta: 2400},
  {id: 'nuria', n: 'Vall de Núria', lat: 42.398, lon: 2.156, base: 1964, alta: 2252},
  {id: 'grandvalira', n: 'Grandvalira', lat: 42.578, lon: 1.668, base: 1710, alta: 2640},
  {id: 'palarinsal', n: 'Pal Arinsal', lat: 42.548, lon: 1.487, base: 1550, alta: 2560},
  {id: 'ordinoarcalis', n: 'Ordino Arcalís', lat: 42.630, lon: 1.497, base: 1940, alta: 2625}
];
export const REGLAS = {alta24: 30, alta48: 40, base: 10, lluviaBase: 0.3, acuerdo: 0.75, alertaH: 48, vistaH: 120};

const GLOBALES = ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless', 'meteofrance_seamless', 'ukmo_seamless'];
const AROME = 'meteofrance_arome_france_hd', PESO_AROME = 0.7;
const MODELOS = [...GLOBALES, AROME];

const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;
function wetBulb(t, rh){
  if (t == null) return null; if (rh == null || t < -20) return t;
  rh = Math.min(99, Math.max(5, rh));
  return t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) + Math.atan(t + rh) - Math.atan(rh - 1.676331) + 0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) - 4.686035;
}
const snowFrac = tw => tw == null ? 0 : tw <= 0 ? 1 : tw >= 2 ? 0 : 1 - tw / 2;
const ratio = t => t <= -6 ? 1.3 : t <= -2 ? 1.0 : t <= -0.5 ? 0.8 : 0.7;
const median = a => { a = a.filter(v => v != null).sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const centro = a => { a = a.filter(v => v != null); return a.length ? (median(a) + a.reduce((s, v) => s + v, 0) / a.length) / 2 : null; };

const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fechaTxt = iso => { const d = new Date(iso.slice(0, 10) + 'T12:00:00Z'); return `${DOW[d.getUTCDay()]} ${d.getUTCDate()}`; };
const franjaTxt = h => h < 7 ? 'de madrugada' : h < 13 ? 'por la mañana' : h < 19 ? 'por la tarde' : 'por la noche';

function urlModelos(s){
  const p = new URLSearchParams({
    latitude: [s.lat, s.lat].join(','), longitude: [s.lon, s.lon].join(','), elevation: [s.alta, s.base].join(','),
    hourly: 'temperature_2m,relative_humidity_2m,precipitation', models: MODELOS.join(','),
    forecast_days: '7', timezone: 'Europe/Madrid'
  });
  return 'https://api.open-meteo.com/v1/forecast?' + p;
}

/* por cada modelo y hora: nieve (cm) y lluvia (mm) */
function porModelo(h){
  const out = {};
  for (const m of MODELOS){
    const P = h['precipitation_' + m], T = h['temperature_2m_' + m], R = h['relative_humidity_2m_' + m];
    if (!P || !T) continue;
    const sn = [], lq = [];
    for (let i = 0; i < h.time.length; i++){
      const p = num(P[i]), t = num(T[i]);
      if (p == null || t == null){ sn.push(null); lq.push(null); continue; }
      const fs = snowFrac(wetBulb(t, num(R?.[i])));
      sn.push(p * fs * ratio(t)); lq.push(p * (1 - fs));
    }
    out[m] = {sn, lq};
  }
  return out;
}
/* nieve combinada de una hora: AROME pesa un 70 % donde llega; si no, punto medio entre la mediana y la media de los globales (igual que index.html) */
function mezcla(M, i){
  const v = GLOBALES.map(m => M[m]?.sn[i] ?? null), g = median(v), a = M[AROME]?.sn[i] ?? null;
  if (a != null) return g == null ? a : PESO_AROME * a + (1 - PESO_AROME) * g;
  return centro(v);
}
const suma = (arr, i0, n) => { let s = 0, ok = 0; for (let i = i0; i < i0 + n && i < arr.length; i++){ if (arr[i] != null){ s += arr[i]; ok++; } } return ok >= n * 0.9 ? s : null; };

const espera = ms => new Promise(ok => setTimeout(ok, ms));

export async function detectar(s, ahora = new Date(), fetchImpl = fetch){
  /* Open-Meteo responde 429 si le llegan muchas peticiones seguidas: se reintenta dos veces con pausa */
  let r;
  for (const pausa of [0, 3000, 8000]){
    if (pausa) await espera(pausa);
    r = await fetchImpl(urlModelos(s), {cf: {cacheTtl: 900}});
    if (r.status !== 429) break;
  }
  if (!r.ok) throw new Error(`Open-Meteo ${r.status}`);
  const j = await r.json(), [A, B] = Array.isArray(j) ? j : [j];
  if (!A?.hourly || !B?.hourly) throw new Error('respuesta incompleta');
  const time = A.hourly.time, MA = porModelo(A.hourly), MB = porModelo(B.hourly);
  const nA = time.map((_, i) => mezcla(MA, i)), nB = time.map((_, i) => mezcla(MB, i));
  /* hora actual en Madrid, con el mismo formato que Open-Meteo (AAAA-MM-DDTHH:00) */
  const pr = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'}).formatToParts(ahora);
  const g = t => pr.find(x => x.type === t).value, ahoraKey = `${g('year')}-${g('month')}-${g('day')}T${g('hour')}:00`;
  const i0 = Math.max(0, time.findIndex(t => t >= ahoraKey));

  const candidatas = [];
  for (let i = i0; i < time.length; i++){
    const hora = +time[i].slice(11, 13); if (hora % 6) continue;           /* ventanas que empiezan a las 0, 6, 12 y 18 h */
    const lead = i - i0; if (lead > REGLAS.vistaH) break;
    for (const [n, umbral] of [[24, REGLAS.alta24], [48, REGLAS.alta48]]){
      const alta = suma(nA, i, n), base = suma(nB, i, n); if (alta == null || base == null) continue;
      const lluvias = MODELOS.map(m => MB[m] ? suma(MB[m].lq, i, n) : null).filter(v => v != null);
      const lluviaMax = lluvias.length ? Math.max(...lluvias) : null;
      const glob = GLOBALES.map(m => MA[m] ? suma(MA[m].sn, i, n) : null).filter(v => v != null);
      const deAcuerdo = glob.filter(v => v >= umbral * REGLAS.acuerdo).length;
      const ok = alta >= umbral && base >= REGLAS.base && lluviaMax != null && lluviaMax <= REGLAS.lluviaBase
        && glob.length >= 2 && deAcuerdo >= Math.min(3, glob.length);
      candidatas.push({ok, inicio: time[i], horas: n, lead, alta, base, lluviaMax, rango: glob.length ? [Math.min(...glob), Math.max(...glob)] : null, deAcuerdo, modelos: glob.length});
    }
  }
  const buenas = candidatas.filter(c => c.ok);
  /* la primera nevada que cumple; si hay varias ventanas ese día, la de más nieve arriba */
  let ev = null;
  if (buenas.length){
    const dia = buenas[0].inicio.slice(0, 10);
    ev = buenas.filter(c => c.inicio.slice(0, 10) === dia).sort((a, b) => b.alta - a.alta)[0];
  }
  const cerca = candidatas.filter(c => !c.ok).sort((a, b) => b.alta - a.alta)[0] || null;  /* para depurar: la ventana con más nieve que no llegó */
  if (!ev) return {id: s.id, n: s.n, hay: false, masCerca: cerca && resumen(cerca)};
  const nivel = ev.lead <= REGLAS.alertaH ? 'alerta' : 'vista';
  return {id: s.id, n: s.n, hay: true, nivel, fecha: ev.inicio.slice(0, 10), ...resumen(ev), texto: mensaje(s, nivel, ev)};
}
function resumen(c){
  return {inicio: c.inicio, horas: c.horas, alta: Math.round(c.alta), base: Math.round(c.base), lluviaBaseMax: c.lluviaMax == null ? null : Math.round(c.lluviaMax * 10) / 10,
    rangoAlta: c.rango && c.rango.map(Math.round), modelosDeAcuerdo: `${c.deAcuerdo} de ${c.modelos}`};
}
function mensaje(s, nivel, ev){
  const ini = fechaTxt(ev.inicio), hIni = +ev.inicio.slice(11, 13);
  const finD = new Date(new Date(ev.inicio + ':00Z').getTime() + (ev.horas - 1) * 3600e3).toISOString();
  const cuando = ev.horas === 24 && hIni === 0 ? `el ${ini}` : `del ${ini} ${franjaTxt(hIni)} al ${fechaTxt(finD)}`;
  /* una sola cifra, la misma que calcula la web (Diego, 29/12/2026): el intervalo entre el modelo más bajo y el más alto era tan amplio que no decía nada */
  const r = `unos ${Math.round(ev.alta / 5) * 5} cm`;
  const url = '/' + s.id;
  if (nivel === 'alerta') return {
    title: `❄️🚨 ¡Alerta de Paquetón en ${s.n}! 🚨❄️`,
    body: `Se esperan ${r} arriba y nieve hasta la base, ${cuando}. ¡Prepara los esquís! 🎿`, url, tag: `paqueton-${s.id}-${ev.inicio.slice(0, 10)}`
  };
  return {
    title: `🌨️ Paquetón a la vista en ${s.n}`,
    body: `Pinta muy bien: ${r} arriba y nieve hasta abajo, ${cuando}. Aún puede moverse: te avisamos en cuanto se confirme. 👀❄️`, url, tag: `paqueton-${s.id}-${ev.inicio.slice(0, 10)}`
  };
}

/* Revisa todas las estaciones de tres en tres (las 14 a la vez hacían saltar el límite de Open-Meteo).
   Devuelve lo mismo que Promise.allSettled, en el orden de ESTACIONES. */
export async function detectarTodas(ahora = new Date(), fetchImpl = fetch, lote = 3){
  const out = [];
  for (let i = 0; i < ESTACIONES.length; i += lote){
    out.push(...await Promise.allSettled(ESTACIONES.slice(i, i + lote).map(s => detectar(s, ahora, fetchImpl))));
  }
  return out;
}
