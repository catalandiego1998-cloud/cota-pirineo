// Copia de reserva de la previsión: la web pide los datos a Open-Meteo desde el móvil de cada visitante y, si Open-Meteo
// no contesta (o su conexión ha agotado el cupo diario, que es por conexión), usa esta copia.
//   /api/prevision?id=cerler            -> las dos respuestas de Open-Meteo (una por línea): previsión y modelos
//   /api/prevision?id=cerler&calienta=1 -> no devuelve datos; renueva la copia por detrás si tiene más de 2 horas
// Se guarda en el KV de avisos, en una sola entrada por estación: con sus cifras aparte: como mucho 34 escrituras cada 2 horas (408 al día; el tope gratuito es 1.000).
import { ESTACIONES } from '../../lib/paqueton.js';
import { resumen } from '../../lib/resumen.js';
const FRESCA = 2 * 3600e3, MAX = 12 * 3600e3;
const MODELOS = ['ecmwf_ifs025', 'icon_seamless', 'gfs_seamless', 'meteofrance_seamless', 'ukmo_seamless', 'meteofrance_arome_france_hd'];

/* mismas consultas que index.html (url y urlModels): si se cambian allí, hay que cambiarlas aquí (lo vigila comprobar/prevision.js) */
export function urls(s){
  const media = Math.round((s.alta + s.base) / 20) * 10;
  const p = {latitude: [s.lat, s.lat, s.lat].join(','), longitude: [s.lon, s.lon, s.lon].join(','), elevation: [s.alta, media, s.base].join(',')};
  return [
    {...p, hourly: 'temperature_2m,relative_humidity_2m,precipitation,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code', past_days: '2', forecast_days: '16', timezone: 'Europe/Madrid'},
    {...p, hourly: 'precipitation', models: MODELOS.join(','), past_days: '2', forecast_days: '10', timezone: 'Europe/Madrid'}
  ].map(q => 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams(q));
}
const pide = async u => {
  const r = await fetch(u, {signal: AbortSignal.timeout(9000)}), t = r.ok ? (await r.text()).trim() : '';
  if (!t.startsWith('[') || !t.includes('"hourly"') || t.includes('\n')) throw new Error('Open-Meteo ' + r.status);
  return t;
};
async function renueva(K, s){
  const t = (await Promise.all(urls(s).map(pide))).join('\n'), cuando = Date.now();
  /* si el almacén falla (cupo de escrituras), la previsión se sirve igual */
  if (K) await K.put('prev:' + s.id, t, {metadata: {t: cuando}, expirationTtl: 86400}).catch(() => {});
  return {t, cuando};
}
/* cifras de la estación ya calculadas, para escribirlas en el HTML de su ficha (functions/_middleware.js). Se calculan aquí,
   por detrás, y no en cada visita, para no retrasar la página. Sin almacén (vistas previas) se guardan en la caché. */
const claveRes = (origen, id) => new Request(origen + '/api/prevision?resumen=' + id);
async function guardaResumen(env, origen, id, t, cuando){
  const [h, m] = t.split('\n'), v = JSON.stringify(resumen(JSON.parse(h), m ? JSON.parse(m) : null, cuando));
  if (env.AVISOS) await env.AVISOS.put('res:' + id, v, {expirationTtl: 86400});
  else await caches.default.put(claveRes(origen, id), new Response(v, {headers: {'cache-control': 'public, max-age=21600'}}));
}
export async function leeResumen(env, origen, id){
  const v = env.AVISOS ? await env.AVISOS.get('res:' + id, {type: 'json', cacheTtl: 600}) : await (await caches.default.match(claveRes(origen, id)))?.json();
  return v && Date.now() - v.t < 6 * 3600e3 ? v : null;
}
/* renueva la copia y las cifras si tienen más de 2 horas; con una marca de 30 min por centro de datos para no repetirlo en cada visita */
export async function calienta(env, origen, id){
  const s = ESTACIONES.find(x => x.id === id), K = env.AVISOS, cache = caches.default, marca = new Request(origen + '/api/prevision?marca=' + id);
  if (!s || await cache.match(marca)) return;
  await cache.put(marca, new Response('1', {headers: {'cache-control': 'public, max-age=1800'}}));
  let r = null;
  if (K){
    const g = await K.getWithMetadata('prev:' + id), viejo = !(Date.now() - g.metadata?.t < FRESCA);
    /* el resumen también se rehace si la previsión se renovó por otra vía después de calcularlo, o si es de antes de llevar la cota de nieve */
    if (!viejo){ const v = await K.get('res:' + id, 'json'); if (v && v.t >= g.metadata.t && 'cn' in (v.d?.[0] || {})) return; }
    if (!viejo) r = {t: g.value, cuando: g.metadata.t};
  }
  r ??= await renueva(K, s);
  await guardaResumen(env, origen, id, r.t, r.cuando);
}
const mal = (m, e) => new Response(JSON.stringify({error: m}), {status: e, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}});

export async function onRequestGet({ request, env, waitUntil }){
  const q = new URL(request.url).searchParams, s = ESTACIONES.find(x => x.id === q.get('id'));
  if (!s) return mal('Estación desconocida', 404);
  const cache = caches.default, key = new Request(new URL('/api/prevision?id=' + s.id, request.url).toString());
  try {
    const K = env.AVISOS || null;   /* en las vistas previas no hay almacén: se pide a Open-Meteo y se guarda solo en la caché */
    if (q.has('calienta')){
      waitUntil(calienta(env, new URL(request.url).origin, s.id).catch(() => {}));
      return new Response(null, {status: 204, headers: {'cache-control': 'no-store'}});
    }
    const hit = await cache.match(key);
    if (hit) return hit;
    const g = K ? await K.getWithMetadata('prev:' + s.id).catch(() => ({})) : {}, edad = g.value ? Date.now() - (g.metadata?.t || 0) : Infinity;
    let r = edad < MAX ? {t: g.value, cuando: g.metadata.t} : null;
    if (!(edad < FRESCA)) try { r = await renueva(K, s); } catch (e) { if (!r) throw e; }
    const res = new Response(r.t, {headers: {'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=600', 'x-cuando': String(r.cuando), 'x-robots-tag': 'noindex'}});
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) { return mal(String(e.message || e), 503); }
}
