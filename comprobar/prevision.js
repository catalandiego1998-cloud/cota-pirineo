// Comprueba que la copia de reserva (functions/api/prevision.js) pide a Open-Meteo exactamente lo mismo que index.html.
// Uso: node comprobar/prevision.js
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..');
(async () => {
  const web = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const trozo = web.slice(web.indexOf('function url(s){'), web.indexOf('const median ='));
  const { url, urlModels } = new Function(trozo + '; return {url, urlModels};')();
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'prev-'));
  fs.mkdirSync(tmp + '/functions/api', {recursive: true}); fs.mkdirSync(tmp + '/lib'); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
  for (const f of ['functions/api/prevision.js', 'lib/paqueton.js', 'lib/avisos.js', 'lib/webpush.js']) fs.copyFileSync(path.join(raiz, f), path.join(tmp, f));
  const { urls } = await import(tmp + '/functions/api/prevision.js'), { ESTACIONES } = await import(tmp + '/lib/paqueton.js');
  let mal = 0, n = 0;
  for (const m of web.matchAll(/\bid:'(\w+)',(?: zona:'\w+',)? n:(?:'[^']*'|"[^"]*")[^\n]*?lat:([\d.]+), lon:(-?[\d.]+), base:(\d+), alta:(\d+)/g)){
    const s = {id: m[1], lat: +m[2], lon: +m[3], base: +m[4], alta: +m[5]}; s.media = Math.round((s.base + s.alta) / 2 / 10) * 10; n++;
    const e = ESTACIONES.find(x => x.id === s.id), [a, b] = e ? urls(e) : [];
    if (a !== url(s) || b !== urlModels(s)){ mal++; console.log('DISTINTA', s.id, '\n ', url(s), '\n ', a); }
  }
  fs.rmSync(tmp, {recursive: true}); console.log(n, 'estaciones,', mal, 'distintas'); process.exit(mal || n !== 17 ? 1 : 0);
})();
