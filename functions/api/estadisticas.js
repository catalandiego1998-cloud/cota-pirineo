// Estadísticas de visitas de la web, desde Cloudflare Web Analytics (API GraphQL).
// Necesita dos variables en el proyecto de Pages: CF_API_TOKEN (secreta, permiso "Account Analytics: Read") y CF_ACCOUNT_ID.
// Opcional: STATS_KEY; si existe, hay que llamar con ?clave=<STATS_KEY>.
// Uso: /api/estadisticas?dias=7 (de 1 a 31). Solo devuelve totales agregados, nada de visitantes concretos.
const GQL = 'https://api.cloudflare.com/client/v4/graphql';
const HOST = 'cotapirineo.pages.dev';
const TTL = 600;

const grupo = (alias, dim, orden, limite) =>
  `${alias}: rumPageloadEventsAdaptiveGroups(limit: ${limite}, filter: $f, orderBy: [${orden}]) { count sum { visits } avg { sampleInterval } dimensions { ${dim} } }`;

const QUERY = `query ($acc: String!, $f: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject) {
  viewer { accounts(filter: { accountTag: $acc }) {
    ${grupo('dia', 'date', 'date_ASC', 100)}
    ${grupo('origen', 'refererHost', 'sum_visits_DESC', 15)}
    ${grupo('pais', 'countryName', 'sum_visits_DESC', 10)}
    ${grupo('dispositivo', 'deviceType', 'sum_visits_DESC', 5)}
    ${grupo('navegador', 'userAgentBrowser', 'sum_visits_DESC', 8)}
    ${grupo('ruta', 'requestPath', 'sum_visits_DESC', 10)}
  } }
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

  const dias = Math.min(31, Math.max(1, parseInt(url.searchParams.get('dias') || '7', 10) || 7));
  const cacheKey = new Request(`https://${HOST}/api/estadisticas?dias=${dias}`);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit && !env.STATS_KEY) return hit;

  const hasta = new Date(), desde = new Date(hasta.getTime() - dias * 86400000);
  const f = { AND: [{ datetime_geq: desde.toISOString(), datetime_leq: hasta.toISOString() }, { requestHost: HOST }] };

  /* a veces Cloudflare devuelve algunos apartados vacíos y otros llenos: se repite la consulta hasta 3 veces */
  const GRUPOS = ['dia', 'origen', 'pais', 'dispositivo', 'navegador', 'ruta'];
  const completo = a => { const llenos = GRUPOS.filter(g => (a[g] || []).length).length; return llenos === 0 || llenos === GRUPOS.length; };
  /* además, Cloudflare a veces muestrea (1 de cada N visitas) y da cifras redondeadas: se busca la consulta con muestreo 1 */
  const muestreo = a => Math.max(1, ...GRUPOS.flatMap(g => (a[g] || []).map(x => x.avg?.sampleInterval || 1)));
  let a = null, ok = false, best = null;
  for (let intento = 0; intento < 4 && !(ok && muestreo(a) <= 1); intento++) {
    let r, body;
    try {
      r = await fetch(GQL, {
        method: 'POST',
        headers: { 'authorization': `Bearer ${env.CF_API_TOKEN}`, 'content-type': 'application/json' },
        body: JSON.stringify({ query: QUERY, variables: { acc: env.CF_ACCOUNT_ID, f } })
      });
      body = await r.json();
    } catch (e) {
      return json({ error: 'No se ha podido consultar Cloudflare', detalle: String(e) }, 502);
    }
    if (!r.ok || body.errors?.length) return json({ error: 'Cloudflare ha devuelto un error', detalle: body.errors || r.status }, 502);
    a = body.data?.viewer?.accounts?.[0];
    if (!a) return json({ error: 'La cuenta no tiene datos o el CF_ACCOUNT_ID no es correcto' }, 502);
    ok = completo(a);
    if (ok && (!best || muestreo(a) < muestreo(best))) best = a;
  }
  if (best) { a = best; ok = true; }
  const estimado = ok && muestreo(a) > 1;

  const lista = (g, k) => (a[g] || []).map(x => ({ [k]: x.dimensions[Object.keys(x.dimensions)[0]] || '(directo)', visitas: x.sum.visits, paginas: x.count }));
  const porDia = lista('dia', 'fecha');
  const out = {
    web: HOST,
    desde: desde.toISOString(), hasta: hasta.toISOString(), dias,
    total: { visitas: porDia.reduce((s, x) => s + x.visitas, 0), paginas: porDia.reduce((s, x) => s + x.paginas, 0) },
    porDia,
    origen: lista('origen', 'web'),
    pais: lista('pais', 'pais'),
    dispositivo: lista('dispositivo', 'tipo'),
    navegador: lista('navegador', 'navegador'),
    ruta: lista('ruta', 'ruta'),
    nota: 'Visitas = sesiones que entran desde fuera; páginas = cargas de página. Las fichas de estación (#astun, #cerler…) no cuentan como páginas aparte.',
    leido: new Date().toISOString()
  };
  if (estimado) out.aviso = `Cifras estimadas por Cloudflare (muestreo 1 de cada ${Math.round(muestreo(a))}): pueden variar un poco al volver a consultar.`;
  if (!ok) out.aviso = 'Cloudflare ha devuelto datos incompletos; vuelve a consultar en unos minutos.';
  const res = json(out, 200, ok && !estimado ? TTL : 0);
  if (ok && !estimado && !env.STATS_KEY) waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
