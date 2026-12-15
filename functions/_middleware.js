// Títulos, descripciones y datos estructurados propios para cada ficha de estación (/formigal, /baqueira…),
// para que Google vea cada página como la respuesta a «nieve <estación>». Solo toca las páginas HTML de las
// estaciones; todo lo demás (portada, /api/…, archivos) pasa tal cual. Si algo falla, se sirve la página original.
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

export async function onRequest(ctx) {
  if (oculta(new URL(ctx.request.url).pathname)) return new Response('No encontrado', { status: 404 });
  const res = await ctx.next();
  try {
    const id = new URL(ctx.request.url).pathname.replace(/^\/+|\/+$/g, '');
    const e = EST[id];
    if (!e || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    const [n, v, prov, lat, lon, pais = 'ES'] = e, url = BASE + id;
    const title = `${n}: previsión de nieve a 15 días por cotas | Cota Pirineo`;
    const desc = `Previsión de nieve en ${n} (${v}, ${prov}) a 15 días en cota alta, media y base, con el parte oficial de hoy, carreteras, peligro de aludes y webcams en directo. Gratis y sin anuncios.`;
    const ld = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url, inLanguage: 'es',
      isPartOf: { '@type': 'WebSite', name: 'Cota Pirineo', url: BASE },
      about: { '@type': 'SkiResort', name: n, geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lon },
        address: { '@type': 'PostalAddress', addressRegion: prov, addressCountry: pais } },
    }).replace(/</g, '\\u003c');
    return new HTMLRewriter()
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
