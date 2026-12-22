// Parte de nieve oficial de las cinco estaciones, leído de las webs de 100K (Astún y Candanchú)
// y de Aramón (Formigal-Panticosa y Cerler). Se guarda 15 minutos en caché para no cargar sus webs.
const UA = 'Mozilla/5.0 (compatible; CotaPirineo/1.0; +https://cotapirineo.com)';
const TTL = 900;

const clean = s => (s || '').replace(/&nbsp;/g, ' ').replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í')
  .replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú').replace(/&ntilde;/g, 'ñ').replace(/&Uacute;/g, 'Ú').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const toNum = s => { if (s == null) return null; const m = String(s).replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null; };
const text = html => clean(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '));

/* Algunos partes no son del día: 100K publica a veces la "previsión para el fin de semana" y Aramón la
   "previsión de apertura para mañana". En ese caso el estado no vale para hoy: se deja abierta = null (la web
   usa entonces el estado de respaldo de datos.json) y se guarda lo previsto en "futuro". */
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hoyMadrid = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid'}).format(new Date());
const masDias = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/* fecha (AAAA-MM-DD) de un texto como "a las 16:38 h del 10 de diciembre de 2026"; null si no la trae */
const isoDeTexto = s => { const m = String(s || '').toLowerCase().match(/(\d{1,2})\s+de\s+([a-zé]+)\s+de\s+(\d{4})/); const i = m ? MESES.indexOf(m[2]) : -1; return i < 0 ? null : `${m[3]}-${String(i + 1).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`; };
const textoFecha = iso => { const d = new Date(iso + 'T12:00:00Z'); return `${DOW[d.getUTCDay()]} ${d.getUTCDate()}`; };
function aFuturo(x, fecha){
  if (!x || !fecha || fecha <= hoyMadrid()) return x;
  return {...x, futuro: {fecha, texto: textoFecha(fecha), abierta: x.abierta, km: x.km}, abierta: null};
}

/* ---------- 100K: Astún y Candanchú (mismo parte) ---------- */
export function parse100k(html){
  const byId = name => { const m = html.match(new RegExp('id="[^"]*?' + name + '"[^>]*>([\\s\\S]*?)<\\/span>')); return m ? clean(m[1].replace(/<[^>]+>/g, ' ')) : null; };
  const emitido = byId('LabFechaEmision');
  const prevision = byId('LabPrevisionApertura');
  const one = (suf, estadoId) => {
    const estado = byId(estadoId);
    if (!estado) return null;
    return {
      abierta: /abierta/i.test(estado) && !/cerrada/i.test(estado),
      estado,
      km: toNum(byId('lblMovilKm' + suf)),
      pistas: toNum(byId('LabDatoPistasR' + suf)),
      remontes: toNum(byId('LabDatoRemontesR' + suf)),
      espMin: toNum(byId('lblMovilEspesorMin' + suf)),
      espMax: toNum(byId('lblMovilEspesorMax' + suf)),
      nieve24: toNum(byId('lblMovilPrecipitaciones' + suf)),
      riesgo: byId('lblMovilRiesgo' + suf),
      accesos: byId('lblMovilAccesos' + suf),
      emitido, prevision,
      fuente: 'https://tienda.astuncandanchu.com/partenieve/partenieve'
    };
  };
  const pm = (prevision || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  const fecha = pm ? `${pm[3]}-${pm[2].padStart(2, '0')}-${pm[1].padStart(2, '0')}` : null;
  const astun = aFuturo(one('', 'LabEstadoDeLaEstacion'), fecha);
  const candanchu = aFuturo(one('Can', 'LabEstadoDeLaEstacionCan'), fecha);
  const causa = byId('LabDatoCausaCierre');
  if (astun && causa) astun.aviso = causa;
  const causaCan = byId('LabDatoCausaCierreCan');
  if (candanchu && causaCan) candanchu.aviso = causaCan;
  return {astun, candanchu};
}

/* ---------- Aramón: Formigal-Panticosa y Cerler ---------- */
export function parseAramon(html, fuente){
  const t = text(html);
  const em = html.match(/intro-page__desc[^>]*>([^<]*Emitido[^<]*)</);
  const emitido = em ? clean(em[1]).replace(/^Emitido\s*/i, '') : (t.match(/Emitido ([^.]{5,60}?\d{4})/) || [])[1] || null;
  const prevision = /Previsión de apertura para mañana/i.test(t);
  const stats = {};
  for (const m of html.matchAll(/item-stats__value[^>]*>([^<]*)<[\s\S]{0,400}?item-stats__label[^>]*>([^<]*)</g)) stats[clean(m[2]).toLowerCase()] = clean(m[1]);
  const cerrada = /Estación cerrada/i.test(t) && !stats['kilómetros esquiables'];
  const tot = re => { const m = t.match(re); return m ? [+m[1], +m[2]] : [null, null]; };
  const [pA, pT] = tot(/Pistas\s+(\d+)\s*\/\s*(\d+)/);
  const [rA, rT] = tot(/Remontes\s+(\d+)\s*\/\s*(\d+)/);
  const esp = (stats['espesor de la nieve'] || stats['espesor de nieve'] || '').match(/(\d+)\s*\/\s*(\d+)/);
  const com = t.match(/Comunicado oficial:?\s*(https?:\/\/\S+)/);
  /* "mañana" es el día siguiente a la emisión del parte, no a hoy: el parte de la tarde sigue publicado de madrugada */
  const fPrev = prevision ? masDias(isoDeTexto(emitido) || hoyMadrid(), 1) : null;
  /* previsión de un día ya pasado: no sirve para hoy, la web usa el estado de respaldo */
  const caducado = fPrev && fPrev < hoyMadrid();
  return aFuturo({
    abierta: caducado ? null : !cerrada && (toNum(stats['kilómetros esquiables']) || 0) > 0,
    estado: cerrada ? 'Cerrada' : 'Abierta',
    km: cerrada ? 0 : toNum(stats['kilómetros esquiables']),
    pistas: cerrada ? 0 : (pA ?? toNum(stats['pistas abiertas'])), pistasTot: pT,
    remontes: cerrada ? 0 : (rA ?? toNum(stats['remontes abiertos'])), remontesTot: rT,
    espMin: esp ? +esp[1] : null, espMax: esp ? +esp[2] : null,
    temp: toNum(stats['temperatura']),
    emitido, prevision: fPrev ? fPrev.split('-').reverse().join('/') : null,
    aviso: com ? 'Comunicado oficial: ' + com[1] : null,
    fuente
  }, fPrev);
}

/* ---------- ATUDEM: parte de las estaciones del Pirineo catalán (lo publican a partir de los partes de cada estación) ---------- */
export const ATUDEM_URL = 'https://www.atudem.es/20151009/Partes-nieve.aspx';
const ATUDEM_IDS = {'baqueira beret': 'baqueira', 'masella': 'masella', 'la molina': 'lamolina', 'boi taull': 'boitaull', 'port aine': 'portaine', 'espot esqui': 'espot', 'vallter': 'vallter', 'vall de nuria': 'nuria'};
const sinTildes = x => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export function parseAtudem(html){
  const out = {};
  const upd = (html.match(/[ÚU]ltima actualizaci[oó]n\s*([0-2]?\d:[0-5]\d)/i) || [])[1] || null;
  for (const m of html.matchAll(/<tr>\s*<td><b><div[^>]*title="(Abierta|Cerrada|[^"]*)"[^>]*><\/div>([\s\S]*?)<\/b><\/td>([\s\S]*?)<\/tr>/g)){
    const nombre = clean(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s*\([^)]*\)\s*$/, '');
    const id = ATUDEM_IDS[sinTildes(nombre)]; if (!id) continue;
    const td = [...m[3].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => clean(x[1].replace(/<[^>]+>/g, ' ')));
    if (td.length < 9) continue;
    const n = i => toNum(td[i]);
    /* el título del cuadradito de color: Abierta, Cerrada o Información no disponible */
    const abierta = /^abierta$/i.test(m[1]) ? true : /^cerrada$/i.test(m[1]) ? false : null;
    out[id] = {
      abierta, estado: abierta === true ? 'Abierta' : abierta === false ? 'Cerrada' : 'Sin información',
      remontes: n(0), remontesTot: n(1), pistas: n(2), pistasTot: n(3), km: n(4), kmTot: n(5),
      espMin: n(6) || null, espMax: n(7) || null, calidad: td[8] && !/^n-?a$/i.test(td[8]) ? td[8] : null, aviso: td[9] || null,
      emitido: upd ? `hoy a las ${upd} (ATUDEM)` : 'ATUDEM', prevision: null,
      fuente: ATUDEM_URL, fuenteNombre: 'ATUDEM'
    };
  }
  return out;
}

/* ---------- FGC (Pirineu365): parte oficial de La Molina, Vall de Núria, Vallter, Espot, Port Ainé y Boí Taüll ---------- */
export const FGC = {lamolina: [15, 'lamolina'], nuria: [16, 'valldenuria'], vallter: [17, 'vallter'], espot: [18, 'espotesqui'], portaine: [19, 'portaine'], boitaull: [20, 'boitaull']};
const FGC_API = id => `https://api.pirineu365.cat/api/v1/web/stations/${id}/report?days_offset=0&format=json&language=es`;
export function parseFgc(j, slug){
  const d = j && j.success && j.data; if (!d || !d.is_winter) return null;
  const st = d.skislopes?.stats || {}, li = d.skilifts?.stats || {}, km = d.kilometers || {}, sn = d.snow || {};
  /* abierta para esquiar: la estación abierta y con alguna pista o kilómetro (Núria abre el cremallera aunque no se esquíe) */
  const abierta = !!d.is_open && ((st.open || 0) > 0 || (km.open || 0) > 0);
  const upd = (d.updated || '').match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}:\d{2})/);
  return {
    abierta, estado: abierta ? 'Abierta' : 'Cerrada',
    km: toNum(km.open), kmTot: toNum(km.total), pistas: toNum(st.open), pistasTot: toNum(st.total), remontes: toNum(li.open), remontesTot: toNum(li.total),
    espMin: toNum(sn.min) || null, espMax: toNum(sn.max) || null, calidad: sn.quality && !/no aplica/i.test(sn.quality) ? sn.quality : null, riesgo: sn.avalanche_risk || null,
    emitido: upd ? `${+upd[1]}/${+upd[2]} a las ${upd[4]}` : (d.updated || null), prevision: null,
    fuente: `https://pirineu365.cat/${slug}/en-directe/infoneu/`, fuenteNombre: 'FGC'
  };
}

/* ---------- Port del Comte: su propia web ---------- */
export const PDC_URL = 'https://portdelcomte.net/pistes/';
export function parsePortDelComte(html){
  const t = text(html);
  const tancat = /ESTACI[ÓO]\s+TANCAT/i.test(t), obert = /ESTACI[ÓO]\s+OBERT/i.test(t);
  if (!tancat && !obert) return null;
  const km = toNum((t.match(/KM\.?\s*ESQUIABLES\s*([\d.,]+)\s*km/i) || [])[1]);
  const pistas = toNum((t.match(/TOTAL PISTES OBERTES:?\s*(\d+)/i) || [])[1]);
  const gMax = toNum((t.match(/GRUIX M[ÀA]XIM\s*(\d+)\s*cm/i) || [])[1]), gMin = toNum((t.match(/GRUIX M[ÍI]NIM\s*(\d+)\s*cm/i) || [])[1]);
  const upd = (t.match(/[ÚU]LTIMA ACTUALITZACI[ÓO]:?\s*(\d{2}\/\d{2}\/\d{2}\s*\([^)]*\))/i) || [])[1] || null;
  const abierta = obert && !tancat && (km || 0) > 0;
  return {abierta, estado: abierta ? 'Abierta' : 'Cerrada', km: abierta ? km : 0, pistas: abierta ? pistas : 0, espMin: gMin || null, espMax: gMax || null,
    emitido: upd, prevision: null, fuente: PDC_URL, fuenteNombre: 'Port del Comte'};
}

/* ---------- Grandvalira Resorts (Andorra): Grandvalira, Pal Arinsal y Ordino Arcalís, misma plataforma ---------- */
export const ANDORRA = {
  grandvalira: 'https://www.grandvalira.com/es/estacion/estado-pistas',
  palarinsal: 'https://www.palarinsal.com/es/estacion/parte-nieve',
  ordinoarcalis: 'https://www.ordinoarcalis.com/es/estacion/estado-pistas'
};
/* Pal Arinsal y Ordino Arcalís no publican km abiertos: se estiman con la proporción de pistas abiertas (se marca como aproximado) */
const KM_TOTAL = {palarinsal: 63, ordinoarcalis: 30.5};
export function parseNevasa(html, fuente, id){
  const prog = id => { const m = html.match(new RegExp('<progress id="' + id + '"[^>]*max="(\\d+)"[^>]*value="(\\d+)"')); return m ? [+m[2], +m[1]] : [null, null]; };
  const [pistas, pistasTot] = prog('slopes-progress');
  if (pistasTot == null) return null;
  const [remontes, remontesTot] = prog('facilities-progress');
  let [km, kmTot] = prog('skiable-kms-progress'), kmAprox = false;
  if (km == null && KM_TOTAL[id] && pistas != null){ kmTot = KM_TOTAL[id]; km = Math.round(kmTot * pistas / pistasTot); kmAprox = true; }
  /* pares «Mín. / Máx.»: los de cm son el espesor y los de ºC la temperatura */
  const vals = [...html.matchAll(/<span class="label">\s*(M[íá]n|M[áa]x)\.?\s*<\/span>\s*<span class="value">([^<]*)<\/span>/g)].map(m => [m[1].toLowerCase(), clean(m[2])]);
  const cm = vals.filter(([, v]) => /cm/i.test(v)).map(([k, v]) => [k, toNum(v)]);
  const espMin = (cm.find(([k]) => k.startsWith('mí') || k.startsWith('mi')) || [])[1] ?? null, espMax = (cm.find(([k]) => k.startsWith('má') || k.startsWith('ma')) || [])[1] ?? null;
  /* carreteras de la estación y fronteras: «Carretera Pal = Abierto», «Frontera España = Abierto» */
  const acc = [...html.matchAll(/badge__label">\s*((?:Carretera|Frontera)[^<]*?)\s*<\/span>\s*<span class="badge__icon[^"]*"[^>]*aria-label="([^"]*)"/g)]
    .map(m => [clean(m[1]), /abiert|open/i.test(m[2]) ? 'abierta' : /cerrad|close/i.test(m[2]) ? 'cerrada' : clean(m[2]).toLowerCase()]);
  const accesos = acc.length ? [...new Map(acc).entries()].map(([n, e]) => `${n.replace(/^Frontera /, 'Frontera con ')}: ${e}`).join(' · ') : null;
  const accesoCerrado = acc.some(([, e]) => e === 'cerrada');
  const upd = (html.match(/ltima actualizaci[oó]n:?\s*([^<]*)</i) || [])[1];
  const abierta = (pistas || 0) > 0 || (km || 0) > 0;
  return {
    abierta, estado: abierta ? 'Abierta' : 'Cerrada',
    km, kmTot, kmAprox, pistas, pistasTot, remontes, remontesTot,
    espMin: espMin || null, espMax: espMax || null,
    accesos, aviso: accesoCerrado ? 'Según la estación, ahora mismo está cerrado: ' + acc.filter(([, e]) => e === 'cerrada').map(([n]) => n.replace(/^Frontera /, 'frontera con ').replace(/^Carretera /, 'carretera de ')).join(', ') + '.' : null,
    emitido: upd ? clean(upd).replace(/^\w+,\s*/, '').replace(' - ', ' a las ') : null, prevision: null,
    fuente, fuenteNombre: 'Grandvalira Resorts'
  };
}

async function get(url){
  const r = await fetch(url, {headers: {'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9'}, cf: {cacheTtl: 300}, signal: AbortSignal.timeout(10000)});
  if (!r.ok) throw new Error(url + ' → HTTP ' + r.status);
  return r.text();
}

/* ¿el aviso anuncia el cierre de TODA la estación? (no el de una pista o un remonte) */
export function avisaCierre(t){
  t = String(t || '');
  if (!t || /^Comunicado/.test(t)) return false;
  if (/en espera de (las )?(próximas|nuevas) nevadas/i.test(t)) return true;
  if (/(estaci[oó]n|Ast[uú]n|Candanch[uú]|Formigal|Panticosa|Cerler)[^.]{0,60}(permanecer[áa]|estar[áa]|seguir[áa]|continuar[áa]|se mantendr[áa])\s+cerrad[ao]/i.test(t)) return true;
  if (/(estaci[oó]n|Ast[uú]n|Candanch[uú]|Formigal|Panticosa|Cerler)[^.]{0,30}\s(cerrad[ao]|cierra)\s+(hoy|hasta|indefinidamente|temporalmente)/i.test(t)) return true;
  return false;
}

/* Leer todos los partes tarda unos 7 s. Para que nadie espere, además de la copia de 15 minutos se guarda otra de reserva
   (2 horas): si la primera ha caducado, se entrega la reserva al momento y se vuelve a leer por detrás.
   La web mira «leido» y, si la copia es vieja, pide el parte otra vez a los pocos segundos. */
const RESERVA = 2 * 3600;
export async function onRequestGet(ctx){
  const cache = caches.default, key = new Request(new URL('/api/parte', ctx.request.url).toString()), keyR = new Request(key.url + '?reserva');
  const hit = await cache.match(key); if (hit) return hit;
  const vieja = await cache.match(keyR);
  if (vieja){
    ctx.waitUntil(leerPartes(cache, key, keyR, f => ctx.waitUntil(f), ctx.env.AVISOS).catch(() => {}));
    return new Response(vieja.body, {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*'}});
  }
  return leerPartes(cache, key, keyR, f => ctx.waitUntil(f), ctx.env.AVISOS);
}
/* la caché es de cada centro de datos; esta copia común la usan las fichas para escribir el estado en el HTML (functions/_middleware.js).
   Como mucho una escritura cada 30 minutos (48 al día) */
async function copiaComun(K, txt){
  const g = await K.getWithMetadata('parte', 'stream'); g.value?.cancel();
  if (!(Date.now() - g.metadata?.t < 30 * 60e3)) await K.put('parte', txt, {metadata: {t: Date.now()}, expirationTtl: 6 * 3600});
}
async function leerPartes(cache, key, keyR, espera, K){
  const out = {leido: new Date().toISOString(), estaciones: {}, errores: []};
  let atu = {};
  const FP = 'https://www.aramon.com/formigal-panticosa/partes/parteNieve', CE = 'https://www.aramon.com/cerler/partes/parteNieve';
  const jobs = [
    get('https://tienda.astuncandanchu.com/partenieve/partenieve').then(h => { const r = parse100k(h); if (r.astun) out.estaciones.astun = r.astun; if (r.candanchu) out.estaciones.candanchu = r.candanchu; }),
    get(FP).then(h => { const r = parseAramon(h, FP); out.estaciones.formigal = r; out.estaciones.panticosa = {...r, conjunto: true}; }),
    get(CE).then(h => { out.estaciones.cerler = parseAramon(h, CE); }),
    get(ATUDEM_URL).then(h => { atu = parseAtudem(h); if (!Object.keys(atu).length) throw new Error('ATUDEM: no se reconoce ninguna estación'); }),
    ...Object.entries(FGC).map(([id, [n, slug]]) => get(FGC_API(n)).then(t => { const r = parseFgc(JSON.parse(t), slug); if (!r) throw new Error(`FGC ${id}: parte no reconocido`); out.estaciones[id] = r; })),
    get(PDC_URL).then(h => { const r = parsePortDelComte(h); if (!r) throw new Error('Port del Comte: no se reconoce el parte'); out.estaciones.portdelcomte = r; }),
    ...Object.entries(ANDORRA).map(([id, u]) => get(u).then(h => { const r = parseNevasa(h, u, id); if (!r) throw new Error(`${id}: no se reconoce el parte`); out.estaciones[id] = r; }))
  ];
  (await Promise.allSettled(jobs)).forEach(j => { if (j.status === 'rejected') out.errores.push(String(j.reason && j.reason.message || j.reason)); });
  /* ATUDEM para Baqueira y Masella, y de respaldo para las de FGC si su servicio falla */
  for (const [id, r] of Object.entries(atu)) if (!out.estaciones[id]) out.estaciones[id] = r;
  /* si una estación no ha contestado esta vez, se conserva su último parte leído (como mucho 2 horas) y se reintenta antes */
  const ahora = Date.now(); let faltaba = false;
  for (const x of Object.values(out.estaciones)) x.leido = ahora;
  if (out.errores.length) try {
    const ant = await (await cache.match(keyR))?.json();
    for (const [id, x] of Object.entries(ant?.estaciones || {})) if (!out.estaciones[id] && ahora - (x.leido || 0) < RESERVA * 1000) { out.estaciones[id] = x; faltaba = true; }
  } catch (e) {}
  /* red de seguridad: si el aviso de la estación anuncia que está cerrada, no se da por abierta aunque el estado diga otra cosa */
  for (const r of Object.values(out.estaciones)) if (r && r.abierta === true && avisaCierre(r.aviso)) { r.abierta = false; r.cierrePorAviso = true; }
  const con = seg => new Response(JSON.stringify(out), {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${seg}`, 'Access-Control-Allow-Origin': '*'}});
  const res = con(faltaba || Object.keys(out.estaciones).length < 17 ? 300 : TTL);
  if (Object.keys(out.estaciones).length) espera(Promise.all([cache.put(key, res.clone()), cache.put(keyR, con(RESERVA))]));
  if (K && Object.keys(out.estaciones).length >= 15) espera(copiaComun(K, JSON.stringify(out)).catch(() => {}));
  return res;
}
