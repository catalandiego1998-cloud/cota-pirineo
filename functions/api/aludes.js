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

export async function onRequestGet({ request, waitUntil }){
  const cache = caches.default, key = new Request(new URL('/api/aludes', request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  const hoy = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid'}).format(new Date());
  let out;
  try {
    const r = await fetch(`https://bpa.icgc.cat/api/apiext/butlletiglobal?id=512&values=${hoy};2`, {headers: {'User-Agent': 'CotaPirineo/1.0 (+https://cotapirineo.pages.dev)'}, cf: {cacheTtl: 900}, signal: AbortSignal.timeout(10000)});
    if (!r.ok) throw new Error('ICGC HTTP ' + r.status);
    const zonas = parseIcgc(await r.json());
    if (!zonas) throw new Error('ICGC: boletín vacío');
    out = {leido: new Date().toISOString(), fuente: 'Institut Cartogràfic i Geològic de Catalunya (ICGC)', web: ICGC_WEB, zonas, error: null};
  } catch (e) {
    out = {leido: new Date().toISOString(), zonas: null, error: String(e.message || e)};
  }
  const res = new Response(JSON.stringify(out), {headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${out.error ? 60 : TTL}`}});
  if (!out.error) waitUntil(cache.put(key, res.clone()));
  return res;
}
