// Archivos de Instagram (imágenes y vídeos) guardados en R2 (bucket «cota-medios», enlace MEDIOS), servidos en /medios/…
// Meta los descarga de aquí al publicar. R2 los borra solos a los 30 días (regla del bucket).
const TIPOS = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
export async function onRequest({ request, env, params }) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Método no permitido', { status: 405 });
  if (!env.MEDIOS) return new Response('Sin almacenamiento', { status: 503 });
  const clave = (params.ruta || []).join('/');
  const obj = await env.MEDIOS.get(clave, { range: request.headers, onlyIf: request.headers });
  if (!obj) return new Response('No encontrado', { status: 404 });
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('etag', obj.httpEtag);
  h.set('content-type', TIPOS[clave.split('.').pop().toLowerCase()] || 'application/octet-stream');
  h.set('cache-control', 'public, max-age=86400');
  h.set('accept-ranges', 'bytes');
  h.set('x-robots-tag', 'noindex');
  if (!('body' in obj)) return new Response(null, { status: 304, headers: h });
  let status = 200;
  if (obj.range && request.headers.get('range')) {
    const { offset = 0, length = obj.size - offset } = obj.range;
    h.set('content-range', `bytes ${offset}-${offset + length - 1}/${obj.size}`); h.set('content-length', String(length)); status = 206;
  } else h.set('content-length', String(obj.size));
  return new Response(request.method === 'HEAD' ? null : obj.body, { status, headers: h });
}
