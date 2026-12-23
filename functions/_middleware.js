// Títulos, descripciones y datos estructurados propios para cada ficha de estación (/formigal, /baqueira…),
// para que Google vea cada página como la respuesta a «nieve <estación>». Solo toca las páginas HTML de las
// estaciones; todo lo demás (portada, /api/…, archivos) pasa tal cual. Si algo falla, se sirve la página original.
import { leeResumen } from './api/prevision.js';
const BASE = 'https://cotapirineo.com/';
const EST = {
  astun: ['Astún', 'Valle del Aragón', 'Huesca', 42.809, -0.506],
  candanchu: ['Candanchú', 'Valle del Aragón', 'Huesca', 42.788, -0.528],
  formigal: ['Formigal', 'Valle de Tena', 'Huesca', 42.775, -0.372],
  panticosa: ['Panticosa', 'Valle de Tena', 'Huesca', 42.722, -0.285],
  cerler: ['Cerler', 'Valle de Benasque', 'Huesca', 42.575, 0.555],
  baqueira: ['Baqueira Beret', "Val d'Aran", 'Lleida', 42.699, 0.947],
  masella: ['Masella', 'Cerdanya', 'Girona', 42.351, 1.902],
  lamolina: ['La Molina', 'Cerdanya', 'Girona', 42.344, 1.956],
  boitaull: ['Boí Taüll', 'Alta Ribagorça', 'Lleida', 42.478, 0.871],
  portaine: ['Port Ainé', 'Pallars Sobirà', 'Lleida', 42.428, 1.212],
  espot: ['Espot', 'Pallars Sobirà', 'Lleida', 42.551, 1.081],
  vallter: ['Vallter', 'Ripollès', 'Girona', 42.427, 2.265],
  nuria: ['Vall de Núria', 'Ripollès', 'Girona', 42.398, 2.156],
  portdelcomte: ['Port del Comte', 'Solsonès', 'Lleida', 42.173, 1.562],
  grandvalira: ['Grandvalira', 'Canillo y Encamp', 'Andorra', 42.578, 1.668, 'AD'],
  palarinsal: ['Pal Arinsal', 'La Massana', 'Andorra', 42.548, 1.487, 'AD'],
  ordinoarcalis: ['Ordino Arcalís', 'Ordino', 'Andorra', 42.630, 1.497, 'AD'],
};

// Las carpetas ocultas del repositorio (.claude con las referencias de animación, etc.) no son parte de la web:
// cualquier ruta con un tramo que empiece por «.» da 404, salvo /.well-known (estándar para verificaciones).
function oculta(pathname) {
  let p = pathname;
  try { p = decodeURIComponent(pathname); } catch (err) {}
  if (/^\/estadisticas(\/|$)/i.test(p)) return true; // histórico privado de estadísticas (estadisticas/historico.json)
  return p.split('/').some((s) => s.startsWith('.') && s !== '.well-known');
}

/* ---- Cifras escritas en el HTML ----
   La web dibuja sus datos con JavaScript, y muchos buscadores e IA no lo ejecutan: solo verían «Cargando…». Aquí se escriben las mismas
   cifras en dos huecos que la propia web rellena al abrirse (#daytxt en las fichas y #cmp en la portada). Con JavaScript nunca se ven:
   «.js .srv» las oculta hasta que la web pinta los suyos encima. Todo sale de copias ya guardadas: si no están o son viejas, no se escribe nada.
   Las cifras no se calculan aquí a propósito (es trabajo de /api/prevision?calienta): una visita nunca debe esperar por ellas. */
const h = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nf = (n) => new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(Math.round(n) || 0);
const fechaL = (iso) => new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso + 'T12:00:00Z'));
const horaL = (ms) => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(ms));
const cm = (v) => (v == null ? 'sin datos' : v < 0.2 ? '0 cm' : v < 1 ? 'menos de 1 cm' : `${nf(v)} cm`);
async function partes(origen, K) {
  const k = origen + '/api/parte', r = (await caches.default.match(new Request(k))) || (await caches.default.match(new Request(k + '?reserva')));
  if (r) return r.json();
  return K ? K.get('parte', { type: 'json', cacheTtl: 600 }) : null;
}
/* si el parte ya es la previsión de otra fecha (muchas estaciones publican por la tarde el de mañana), se dice de qué día es */
function estado(x) {
  if (x?.futuro && typeof x.futuro.abierta === 'boolean' && x.futuro.fecha) {
    const f = x.futuro;
    return `Previsión de la estación para el ${fechaL(f.fecha)}: ${f.abierta ? 'abierta' : 'cerrada'}${f.abierta && f.km ? `, ${nf(f.km)} km` : ''}`;
  }
  if (!x || typeof x.abierta !== 'boolean' || x.futuro) return '';
  const d = !x.abierta ? [] : [x.km ? `${x.kmAprox ? 'unos ' : ''}${nf(x.km)} km` : '', x.pistas ? `${nf(x.pistas)}${x.pistasTot ? ` de ${nf(x.pistasTot)}` : ''} pistas` : '',
    x.espMax ? `${x.espMin === x.espMax || x.espMin == null ? nf(x.espMax) : `${nf(x.espMin)}–${nf(x.espMax)}`} cm de espesor` : ''].filter(Boolean);
  return (x.abierta ? 'Abierta' : 'Cerrada') + (d.length ? `: ${d.join(', ')}` : '');
}
const cotaTx = (c) => (c[0] === c[1] ? `${nf(c[0])} m` : `de ${nf(c[0])} a ${nf(c[1])} m`);
function ficha(n, p, x, r) {
  const e = estado(x), out = [];
  if (e) out.push(`<p><b>¿Está abierta ${h(n)}?</b> ${h(e)}, según su parte oficial (leído el ${horaL(Date.parse(p.leido))}).</p>`);
  if (r) {
    const N = ['Cota alta', 'Media montaña', 'Base'];
    out.push(`<p><b>¿Cuánta nieve hay prevista en ${h(n)}?</b> En las próximas 72 horas: ${r.c.map((c, i) => `${N[i].toLowerCase()}, ${cm(c[1])}`).join('; ')}. En las últimas 48 horas han caído: ${r.c.map((c, i) => `${N[i].toLowerCase()}, ${cm(c[0])}`).join('; ')}. Es una estimación de los modelos.</p>`,
      r.d[0] && 'cn' in r.d[0] ? `<p><b>¿Cuál es la cota de nieve en ${h(n)} hoy?</b> ${r.d[0].cn ? cotaTx(r.d[0].cn).replace(/^d/, 'D') : 'Hoy no se espera precipitación'}.${(() => { const q = r.d.slice(1).find((d) => d.cn); return q ? ` La próxima precipitación prevista es el ${fechaL(q.f)}, con la cota ${q.cn[0] === q.cn[1] ? `en ${cotaTx(q.cn)}` : cotaTx(q.cn)}.` : ''; })()}</p>` : '',
      `<table><caption>Previsión de nieve en ${h(n)}, día a día</caption><thead><tr><th>Día</th><th>Nieve en cota alta</th><th>Nieve en la base</th><th>Mínima y máxima a media montaña</th><th>Racha máxima arriba</th>${'cn' in (r.d[0] || {}) ? '<th>Cota de nieve</th>' : ''}</tr></thead><tbody>${r.d.map((d) => `<tr><th>${fechaL(d.f)}</th><td>${cm(d.a)}</td><td>${cm(d.b)}</td><td>${d.min == null ? '–' : `${nf(d.min)} y ${nf(d.max)} °C`}</td><td>${d.g == null ? '–' : `${nf(d.g)} km/h`}</td>${'cn' in d ? `<td>${d.cn ? cotaTx(d.cn) : 'sin precipitación'}</td>` : ''}</tr>`).join('')}</tbody></table>`,
      `<p>Previsión calculada el ${horaL(r.t)}.</p>`);
  }
  return out.length ? `<div class="srv">${out.join('')}</div>` : '';
}
async function escrita(ctx, id, n) {
  try {
    const origen = new URL(ctx.request.url).origin;
    const [p, r] = await Promise.all([partes(origen, ctx.env.AVISOS).catch(() => null), n ? leeResumen(ctx.env, origen, id).catch(() => null) : null]);
    if (n) {
      return ficha(n, p, p?.estaciones?.[id], r);
    }
    const l = Object.entries(EST).map(([k, e]) => [k, e[0], estado(p?.estaciones?.[k])]).filter((x) => x[2]);
    return l.length ? `<div class="srv"><p><b>Estado de las estaciones de esquí del Pirineo</b> (partes oficiales leídos el ${horaL(Date.parse(p.leido))})</p><ul>${l.map((x) => `<li><a href="/${x[0]}">${h(x[1])}</a>. ${h(x[2])}</li>`).join('')}</ul></div>` : '';
  } catch (err) {
    return '';
  }
}

export async function onRequest(ctx) {
  if (oculta(new URL(ctx.request.url).pathname)) return new Response('No encontrado', { status: 404 });
  /* una sola dirección para Google: www lleva a la buena */
  const dir = new URL(ctx.request.url);
  if (dir.hostname === 'www.cotapirineo.com') return Response.redirect(BASE.slice(0, -1) + dir.pathname + dir.search, 301);
  const res = await ctx.next();
  try {
    const id = new URL(ctx.request.url).pathname.replace(/^\/+|\/+$/g, '');
    const e = EST[id];
    if ((!e && id !== '') || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    const txt = ctx.request.method === 'GET' ? await escrita(ctx, id, e && e[0]) : '';
    if (!e) return txt ? new HTMLRewriter().on('div#cmp', { element(el) { el.setInnerContent(txt, { html: true }); } }).transform(res) : res;
    const [n, v, prov, lat, lon, pais = 'ES'] = e, url = BASE + id;
    const title = `Nieve en ${n}: previsión a 15 días y parte de hoy | Cota Pirineo`;
    const desc = `Cuánto va a nevar en ${n} (${v}, ${prov}): previsión a 15 días en cota alta, media y base, cota de nieve, parte de nieve de hoy, carreteras, aludes y webcams en directo.`;
    const ld = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url, inLanguage: 'es',
      isPartOf: { '@type': 'WebSite', name: 'Cota Pirineo', url: BASE },
      about: { '@type': 'SkiResort', name: n, geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lon },
        address: { '@type': 'PostalAddress', addressRegion: prov, addressCountry: pais } },
    }).replace(/</g, '\\u003c');
    return new HTMLRewriter()
      .on('div#daytxt', { element(el) { if (txt) el.setInnerContent(txt, { html: true }); } })
      .on('title', { element(el) { el.setInnerContent(title); } })
      .on('h1#stName', { element(el) { el.setInnerContent(n); } })
      .on('meta[name="description"]', { element(el) { el.setAttribute('content', desc); } })
      .on('meta[property="og:title"]', { element(el) { el.setAttribute('content', title); } })
      .on('meta[property="og:description"]', { element(el) { el.setAttribute('content', desc); } })
      .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', url); } })
      .on('link[rel="canonical"]', { element(el) { el.setAttribute('href', url); } })
      .on('head', { element(el) { el.append(`<script type="application/ld+json">${ld}</script>`, { html: true }); } })
      .transform(res);
  } catch (err) {
    return res;
  }
}
