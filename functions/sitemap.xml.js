// Mapa del sitio para Google, con la fecha de hoy: la previsión de cada estación cambia cada día.
const IDS = ['astun', 'candanchu', 'formigal', 'panticosa', 'cerler', 'baqueira', 'masella', 'lamolina', 'boitaull', 'portaine', 'espot', 'vallter', 'nuria', 'portdelcomte', 'grandvalira', 'palarinsal', 'ordinoarcalis'];
export async function onRequestGet() {
  const hoy = new Date().toISOString().slice(0, 10);
  const url = (ruta, pri) => `  <url><loc>https://cotapirineo.com/${ruta}</loc><lastmod>${hoy}</lastmod><changefreq>daily</changefreq><priority>${pri}</priority></url>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[url('', '1.0'), ...IDS.map(id => url(id, '0.8'))].join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
