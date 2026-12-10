// Parte de nieve oficial de las cinco estaciones, leído de las webs de 100K (Astún y Candanchú)
// y de Aramón (Formigal-Panticosa y Cerler). Se guarda 15 minutos en caché para no cargar sus webs.
const UA = 'Mozilla/5.0 (compatible; CotaPirineo/1.0; +https://cotapirineo.pages.dev)';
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
  return aFuturo({
    abierta: !cerrada && (toNum(stats['kilómetros esquiables']) || 0) > 0,
    estado: cerrada ? 'Cerrada' : 'Abierta',
    km: cerrada ? 0 : toNum(stats['kilómetros esquiables']),
    pistas: cerrada ? 0 : (pA ?? toNum(stats['pistas abiertas'])), pistasTot: pT,
    remontes: cerrada ? 0 : (rA ?? toNum(stats['remontes abiertos'])), remontesTot: rT,
    espMin: esp ? +esp[1] : null, espMax: esp ? +esp[2] : null,
    temp: toNum(stats['temperatura']),
    emitido, prevision: prevision ? 'mañana' : null,
    aviso: com ? 'Comunicado oficial: ' + com[1] : null,
    fuente
  }, prevision ? masDias(hoyMadrid(), 1) : null);
}

async function get(url){
  const r = await fetch(url, {headers: {'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9'}, cf: {cacheTtl: 300}});
  if (!r.ok) throw new Error(url + ' → HTTP ' + r.status);
  return r.text();
}

export async function onRequestGet(ctx){
  const cache = caches.default, key = new Request(new URL('/api/parte', ctx.request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  const out = {leido: new Date().toISOString(), estaciones: {}, errores: []};
  const FP = 'https://www.aramon.com/formigal-panticosa/partes/parteNieve', CE = 'https://www.aramon.com/cerler/partes/parteNieve';
  const jobs = [
    get('https://tienda.astuncandanchu.com/partenieve/partenieve').then(h => { const r = parse100k(h); if (r.astun) out.estaciones.astun = r.astun; if (r.candanchu) out.estaciones.candanchu = r.candanchu; }),
    get(FP).then(h => { const r = parseAramon(h, FP); out.estaciones.formigal = r; out.estaciones.panticosa = {...r, conjunto: true}; }),
    get(CE).then(h => { out.estaciones.cerler = parseAramon(h, CE); })
  ];
  (await Promise.allSettled(jobs)).forEach(j => { if (j.status === 'rejected') out.errores.push(String(j.reason && j.reason.message || j.reason)); });
  const res = new Response(JSON.stringify(out), {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${TTL}`, 'Access-Control-Allow-Origin': '*'}});
  if (Object.keys(out.estaciones).length) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
