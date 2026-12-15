// Boletín de peligro de aludes del Pirineo catalán (Val d'Aran incluida), del Institut Cartogràfic i Geològic de Catalunya (ICGC).
// El ICGC permite reutilizar sus datos citando la fuente («Institut Cartogràfic i Geològic de Catalunya») y la fecha.
// Devuelve, por zona: nivel (0 = solo información nivológica, sin grado de peligro), fechas y el texto en castellano.
const TTL = 1800;
const NOMBRE = ['', 'Débil', 'Limitado', 'Notable', 'Fuerte', 'Muy fuerte'];
export const ICGC_WEB = 'https://bpa.icgc.cat/?lg=es&em=1';

export function parseIcgc(arr){
  if (!Array.isArray(arr) || !arr.length) return null;
  const zonas = {};
  for (const z of arr){
    const n1 = parseInt(z.grau_perill_primari, 10) || 0, n2 = parseInt(z.grau_perill_secundari, 10) || 0;
    zonas[z.id_zona] = {
      nombre: z.nom_zona, nivel: Math.max(n1, n2), nombreNivel: NOMBRE[Math.max(n1, n2)] || null,
      desde: z.databutlleti, hasta: z.datavalidesabutlleti,
      texto: (z.perill_text || z.nota_text || '').replace(/\s+/g, ' ').trim() || null
    };
  }
  return zonas;
}

/* Andorra: boletín del Servei Meteorològic Nacional (meteo.ad), con tres zonas (norte, centro y sur).
   No tiene datos abiertos: se lee el número del icono de peligro de cada zona en su página. */
export const ANDORRA_WEB = 'https://www.meteo.ad/en/snowstate';
const ZONA_AD = {north: 'Norte', centre: 'Centro', center: 'Centro', south: 'Sur'};
const fechaAd = t => { const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };
export function parseMeteoAd(html){
  const zonas = {};
  for (const m of html.matchAll(/class="zona_p">\s*([^<]*?)\s*<\/p>[\s\S]{0,600}?ico-risque\/(\d)\.png/g)){
    const k = (m[1].toLowerCase().match(/north|centre|center|south/) || [])[0]; if (!k) continue;
    const n = +m[2];
    zonas[ZONA_AD[k]] = {nivel: n, nombreNivel: NOMBRE[n] || null};
  }
  if (!Object.keys(zonas).length) return null;
  const prep = html.match(/Prepared on ([^,<]*),\s*valid until ([^<]*?)\s*</i);
  return {zonas, nivel: Math.max(...Object.values(zonas).map(z => z.nivel)), desde: prep ? fechaAd(prep[1]) : null, hasta: prep ? fechaAd(prep[2]) : null,
    fuente: 'Servei Meteorològic Nacional d’Andorra', web: ANDORRA_WEB};
}
async function leerAndorra(){
  try {
    const r = await fetch(ANDORRA_WEB, {headers: {'User-Agent': 'Mozilla/5.0 (compatible; CotaPirineo/1.0; +https://cotapirineo.com)'}, cf: {cacheTtl: 900}, signal: AbortSignal.timeout(10000)});
    if (!r.ok) throw new Error('meteo.ad HTTP ' + r.status);
    return parseMeteoAd(await r.text()) || {error: 'meteo.ad: boletín no reconocido'};
  } catch (e) { return {error: String(e.message || e)}; }
}

export async function onRequestGet({ request, waitUntil }){
  const cache = caches.default, key = new Request(new URL('/api/aludes', request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  const hoy = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid'}).format(new Date());
  let out;
  const andorra = leerAndorra();
  try {
    const r = await fetch(`https://bpa.icgc.cat/api/apiext/butlletiglobal?id=512&values=${hoy};2`, {headers: {'User-Agent': 'CotaPirineo/1.0 (+https://cotapirineo.com)'}, cf: {cacheTtl: 900}, signal: AbortSignal.timeout(10000)});
    if (!r.ok) throw new Error('ICGC HTTP ' + r.status);
    const zonas = parseIcgc(await r.json());
    if (!zonas) throw new Error('ICGC: boletín vacío');
    out = {leido: new Date().toISOString(), fuente: 'Institut Cartogràfic i Geològic de Catalunya (ICGC)', web: ICGC_WEB, zonas, error: null};
  } catch (e) {
    out = {leido: new Date().toISOString(), zonas: null, error: String(e.message || e)};
  }
  out.andorra = await andorra;
  const res = new Response(JSON.stringify(out), {headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${out.error ? 60 : TTL}`}});
  if (!out.error) waitUntil(cache.put(key, res.clone()));
  return res;
}
