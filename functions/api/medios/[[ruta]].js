// Subida de archivos de Instagram a R2 (enlace MEDIOS), para que no tengan que ir al repositorio ni gastar despliegues.
//   PUT /api/medios/publicaciones/AAAA-MM-DD-tipo/archivo.jpg   (cabecera x-clave: IG_PUBLICAR_KEY; cuerpo: el archivo, hasta 100 MB)
//   -> {ok, url}: https://cotapirineo.pages.dev/medios/publicaciones/…
// TOPES para no pasar NUNCA del plan gratuito de R2 (10 GB, 1 millón de escrituras y 10 millones de lecturas al mes):
//   como mucho 4 GB guardados (contando 31 días, que es lo que dura cada archivo), 1 GB y 60 subidas al día.
//   Las lecturas no pueden pasarse: /medios va por una función y el plan gratuito de funciones corta en 100.000 al día (3 millones al mes).
const TOPE_TOTAL = 4 * 1024 ** 3, TOPE_DIA = 1024 ** 3, TOPE_SUBIDAS_DIA = 60;
const TIPOS = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
function igual(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
export async function onRequestPut({ request, env, params }) {
  if (!env.MEDIOS || !env.IG_PUBLICAR_KEY) return json({ error: 'Falta el almacenamiento MEDIOS o la clave' }, 503);
  if (!igual(request.headers.get('x-clave') || '', env.IG_PUBLICAR_KEY)) return json({ error: 'Falta la clave' }, 401);
  const clave = (params.ruta || []).join('/');
  const ext = clave.split('.').pop().toLowerCase();
  if (!/^publicaciones\/[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*\.(jpe?g|png|mp4)$/i.test(clave) || clave.includes('..')) return json({ error: 'Ruta no válida: publicaciones/<carpeta>/<archivo>.jpg|png|mp4' }, 400);
  const tam = +(request.headers.get('content-length') || 0);
  if (!tam || tam > 100 * 1024 * 1024) return json({ error: 'Tamaño no válido (hasta 100 MB)' }, 400);
  if (!env.PUBLICAR) return json({ error: 'Falta el KV PUBLICAR para llevar la cuenta de lo subido' }, 503);
  const dia = d => new Date(Date.now() - d * 86400e3).toISOString().slice(0, 10);
  const cuentas = await Promise.all(Array.from({ length: 31 }, (_, d) => env.PUBLICAR.get('medios:dia:' + dia(d), 'json')));
  const hoy = cuentas[0] || { bytes: 0, n: 0 }, total = cuentas.reduce((a, c) => a + (c?.bytes || 0), 0);
  if (hoy.n >= TOPE_SUBIDAS_DIA) return json({ error: `Tope de ${TOPE_SUBIDAS_DIA} subidas al día alcanzado` }, 429);
  if (hoy.bytes + tam > TOPE_DIA) return json({ error: 'Tope de 1 GB subido al día alcanzado' }, 429);
  if (total + tam > TOPE_TOTAL) return json({ error: 'Tope de 4 GB guardados alcanzado (se libera solo a medida que caducan)' }, 429);
  await env.PUBLICAR.put('medios:dia:' + dia(0), JSON.stringify({ bytes: hoy.bytes + tam, n: hoy.n + 1 }), { expirationTtl: 32 * 86400 });
  const obj = await env.MEDIOS.put(clave, request.body, { httpMetadata: { contentType: TIPOS[ext] } });
  return json({ ok: true, url: `https://cotapirineo.pages.dev/medios/${clave}`, bytes: obj.size });
}
