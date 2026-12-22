// Fotos de cabecera de las estaciones: /foto/1280/<archivo> y /foto/1920/<archivo>.
// Las trae de Wikimedia Commons una vez y las guarda en la caché de Cloudflare, para que carguen rápido y no
// dependan del límite de peticiones de Wikimedia. Solo sirve fotos que aparecen en la propia web (campo «foto»).
export async function onRequestGet(ctx) {
  const [ancho, ...resto] = ctx.params.ruta || [];
  if (!['1280', '1920'].includes(ancho) || resto.length !== 1) return new Response('No encontrado', { status: 404 });
  let nombre;
  try { nombre = decodeURIComponent(resto[0]).replace(/_/g, ' '); } catch (e) { return new Response('No encontrado', { status: 404 }); }
  const cache = caches.default, clave = new Request(new URL(ctx.request.url).origin + '/foto/' + ancho + '/' + encodeURIComponent(nombre));
  const guardada = await cache.match(clave);
  if (guardada) return guardada;
  const html = await (await ctx.env.ASSETS.fetch(new URL('/', ctx.request.url))).text();
  if (!html.includes(`foto:'${nombre}'`) && !html.includes(`foto:"${nombre}"`)) return new Response('No encontrado', { status: 404 });
  const r = await fetch(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(nombre.replace(/ /g, '_'))}?width=${ancho}`,
    { headers: { 'User-Agent': 'CotaPirineo/1.0 (https://cotapirineo.com)' }, cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 2592000, '400-599': 0 } } });
  if (!r.ok || !(r.headers.get('content-type') || '').startsWith('image/')) return new Response('Foto no disponible', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  const res = new Response(r.body, { headers: { 'Content-Type': r.headers.get('content-type'), 'Cache-Control': 'public, max-age=2592000' } });
  ctx.waitUntil(cache.put(clave, res.clone()));
  return res;
}
