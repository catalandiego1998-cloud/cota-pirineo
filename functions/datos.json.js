// /datos.json sale del repositorio de GitHub (rama main), no del despliegue: así las tareas pueden cambiarlo
// (estado de respaldo, noticias, aludes, correcciones «forzar») sin gastar un despliegue de Cloudflare cada vez.
// Se guarda 60 s en la caché de Cloudflare. Si GitHub falla, se sirve la copia del último despliegue.
const RAW = 'https://raw.githubusercontent.com/catalandiego1998-cloud/cota-pirineo/main/datos.json';
export async function onRequestGet(ctx) {
  try {
    const minuto = Math.floor(Date.now() / 60000);
    const r = await fetch(`${RAW}?m=${minuto}`, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (r.ok) {
      const txt = await r.text();
      JSON.parse(txt);                        // si llega roto, mejor la copia del despliegue
      return new Response(txt, { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60', 'x-origen': 'github' } });
    }
  } catch (e) {}
  return ctx.env.ASSETS.fetch(ctx.request);
}
