// Estadísticas de visitas de la web, desde Cloudflare Web Analytics (API GraphQL).
// Necesita dos variables en el proyecto de Pages: CF_API_TOKEN (secreta, permiso "Account Analytics: Read") y CF_ACCOUNT_ID.
// Opcional: STATS_KEY; si existe, hay que llamar con ?clave=<STATS_KEY>.
// Uso: /api/estadisticas?dias=7 (de 1 a 31). Solo devuelve totales agregados, nada de visitantes concretos.
const GQL = 'https://api.cloudflare.com/client/v4/graphql';
const HOST = 'cotapirineo.pages.dev';
// Visitas de todas las direcciones de la web (cotapirineo.com desde el 15/12/2026; la de pages.dev sigue funcionando).
const HOSTS = ['cotapirineo.com', 'www.cotapirineo.com', 'cotapirineo.pages.dev'];
const TTL = 600;

const grupo = (alias, dim, orden, limite) =>
  `${alias}: rumPageloadEventsAdaptiveGroups(limit: ${limite}, filter: $f, orderBy: [${orden}]) { count sum { visits } avg { sampleInterval } dimensions { ${dim} } }`;

/* una consulta por apartado: las consultas pequeñas suelen salir sin muestreo (cifras exactas) */
const APARTADOS = [['dia', 'date', 'date_ASC', 100], ['hora', 'datetimeHour', 'datetimeHour_ASC', 200], ['origen', 'refererHost', 'sum_visits_DESC', 15], ['pais', 'countryName', 'sum_visits_DESC', 10],
  ['dispositivo', 'deviceType', 'sum_visits_DESC', 5], ['navegador', 'userAgentBrowser', 'sum_visits_DESC', 8], ['ruta', 'requestPath', 'sum_visits_DESC', 10]];
const consulta = ([alias, dim, orden, limite]) => `query ($acc: String!, $f: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject) {
  viewer { accounts(filter: { accountTag: $acc }) { ${grupo(alias, dim, orden, limite)} } }
}`;

const json = (obj, status = 200, cache = 0) => new Response(JSON.stringify(obj, null, 1), {
  status, headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': cache ? `public, max-age=${cache}` : 'no-store',
    'x-robots-tag': 'noindex'
  }
});

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  if (env.STATS_KEY && url.searchParams.get('clave') !== env.STATS_KEY) return json({ error: 'Falta la clave' }, 401);
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) return json({ error: 'Faltan las variables CF_API_TOKEN o CF_ACCOUNT_ID en el proyecto de Pages' }, 500);

  /* ?kv=1: operaciones del almacén (KV) por hora, para vigilar el tope gratuito de 1.000 escrituras al día, que se pone a cero a las 00:00 UTC */
  if (url.searchParams.has('kv')) try {
    const r = await fetch(GQL, { method: 'POST', headers: { 'authorization': `Bearer ${env.CF_API_TOKEN}`, 'content-type': 'application/json' },
      body: JSON.stringify({ query: `query ($acc: String!, $d: Time!) { viewer { accounts(filter: { accountTag: $acc }) { kvOperationsAdaptiveGroups(limit: 2000, filter: { datetime_geq: $d }, orderBy: [datetimeHour_ASC]) { sum { requests } dimensions { datetimeHour actionType namespaceId } } } } }`,
        variables: { acc: env.CF_ACCOUNT_ID, d: new Date(Date.now() - 3 * 86400000).toISOString() } }) }), b = await r.json();
    if (!r.ok || b.errors?.length) throw new Error(JSON.stringify(b.errors || r.status));
    return json({ horasUTC: (b.data?.viewer?.accounts?.[0]?.kvOperationsAdaptiveGroups || []).map(x => ({ hora: x.dimensions.datetimeHour, tipo: x.dimensions.actionType, almacen: String(x.dimensions.namespaceId).slice(-4), n: x.sum.requests })) });
  } catch (e) { return json({ error: 'No se ha podido consultar Cloudflare', detalle: String(e.message || e) }, 502); }

  const dias = Math.min(31, Math.max(1, parseInt(url.searchParams.get('dias') || '7', 10) || 7));
  const cacheKey = new Request(`https://${HOST}/api/estadisticas?dias=${dias}`);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit && !env.STATS_KEY) return hit;

  const hasta = new Date(), desde = new Date(hasta.getTime() - dias * 86400000);
  const f = { AND: [{ datetime_geq: desde.toISOString(), datetime_leq: hasta.toISOString() }, { requestHost_in: HOSTS }] };

  const muestreo = filas => Math.max(1, ...filas.map(x => x.avg?.sampleInterval || 1));
  /* cada apartado se pide por separado y se repite (hasta 3 veces) si sale muestreado; se queda con el de menor muestreo */
  async function pedir(ap){
    let mejor = null;
    for (let intento = 0; intento < 3; intento++) {
      const r = await fetch(GQL, {
        method: 'POST',
        headers: { 'authorization': `Bearer ${env.CF_API_TOKEN}`, 'content-type': 'application/json' },
        body: JSON.stringify({ query: consulta(ap), variables: { acc: env.CF_ACCOUNT_ID, f } })
      });
      const body = await r.json();
      if (!r.ok || body.errors?.length) throw new Error(JSON.stringify(body.errors || r.status));
      const acc = body.data?.viewer?.accounts?.[0];
      if (!acc) throw new Error('La cuenta no tiene datos o el CF_ACCOUNT_ID no es correcto');
      const filas = acc[ap[0]] || [];
      if (!mejor || muestreo(filas) < muestreo(mejor)) mejor = filas;
      if (muestreo(mejor) <= 1) break;
    }
    return mejor;
  }
  let a = {};
  try {
    const res = await Promise.all(APARTADOS.map(pedir));
    APARTADOS.forEach((ap, i) => { a[ap[0]] = res[i]; });
  } catch (e) {
    return json({ error: 'No se ha podido consultar Cloudflare', detalle: String(e.message || e) }, 502);
  }
  const m = Math.max(...APARTADOS.map(ap => muestreo(a[ap[0]])));
  const ok = true, estimado = Math.round(m) > 1;

  const lista = (g, k) => (a[g] || []).map(x => ({ [k]: x.dimensions[Object.keys(x.dimensions)[0]] || '(directo)', visitas: x.sum.visits, paginas: x.count }));
  const porDia = lista('dia', 'fecha');
  const out = {
    web: HOST,
    desde: desde.toISOString(), hasta: hasta.toISOString(), dias,
    total: { visitas: porDia.reduce((s, x) => s + x.visitas, 0), paginas: porDia.reduce((s, x) => s + x.paginas, 0) },
    porDia,
    porHora: lista('hora', 'hora').map(x => ({...x, hora: new Date(x.hora).toLocaleString('es-ES', {timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})})),
    origen: lista('origen', 'web'),
    pais: lista('pais', 'pais'),
    dispositivo: lista('dispositivo', 'tipo'),
    navegador: lista('navegador', 'navegador'),
    ruta: lista('ruta', 'ruta'),
    nota: 'Visitas = sesiones que entran desde fuera; páginas = cargas de página. Las fichas de estación (#astun, #cerler…) no cuentan como páginas aparte.',
    leido: new Date().toISOString()
  };
  if (estimado) out.aviso = `Cifras estimadas por Cloudflare (muestreo 1 de cada ${Math.round(m)}): pueden variar un poco al volver a consultar.`;
  if (!ok) out.aviso = 'Cloudflare ha devuelto datos incompletos; vuelve a consultar en unos minutos.';
  const res = json(out, 200, ok && !estimado ? TTL : 0);
  if (ok && !estimado && !env.STATS_KEY) waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
