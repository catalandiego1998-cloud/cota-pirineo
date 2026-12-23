// Comprueba que las cifras que escribe el servidor (lib/resumen.js) son las mismas que pinta la web con los mismos datos.
// Uso: node comprobar/resumen.js   (lee la previsión de https://cotapirineo.pages.dev/api/prevision; necesita playwright)
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), raiz = path.join(__dirname, '..');
(async () => {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'res-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}'); fs.copyFileSync(raiz + '/lib/resumen.js', tmp + '/r.js');
  const { resumen } = await import(tmp + '/r.js'), html = fs.readFileSync(raiz + '/index.html');
  const srv = http.createServer((q, r) => { if (q.url.startsWith('/api/')) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': 'text/html'}); r.end(html); }).listen(0), base = 'http://127.0.0.1:' + srv.address().port;
  const ids = [...html.toString().matchAll(/\bid:'(\w+)',(?: zona:'\w+',)? n:/g)].map(m => m[1]), b = await chromium.launch(); let mal = 0, n = 0;
  for (const id of ids){
    const [a, m] = (await (await fetch('https://cotapirineo.pages.dev/api/prevision?id=' + id)).text()).split('\n');
    const c = await b.newContext({timezoneId: 'Europe/Madrid', viewport: {width: 1200, height: 900}}), p = await c.newPage(), cab = {'access-control-allow-origin': '*', 'content-type': 'application/json'};
    await c.route(u => u.hostname !== '127.0.0.1', r => r.request().url().includes('open-meteo') ? r.fulfill({headers: cab, body: r.request().url().includes('models=') ? m : a}) : r.abort());
    await p.goto(`${base}/${id}`); await p.waitForFunction(() => /cm/.test(document.querySelector('#stack .cm.ya')?.textContent || '') && document.querySelectorAll('#fc .dh').length > 6);
    const R = resumen(JSON.parse(a), JSON.parse(m)), t0 = await p.evaluate(() => [...document.querySelectorAll('#stack button')].map(b => [...b.querySelectorAll('.cm')].map(x => parseInt(x.textContent.replace('.', '')))));
    const r0 = R.c.map(x => x.map(v => v < 1 ? 0 : Math.round(v))), dias = {};
    for (const [k, q] of [['a', 'alta'], ['m', 'media'], ['b', 'base']]){ await p.click(`#cotaSel button[data-c=${q}]`); await p.waitForTimeout(250); dias[k] = await p.evaluate(() => [...document.querySelectorAll('#fc .dh')].slice(0, 7).map(x => parseInt((x.querySelector('.tot')?.textContent || '0').replace('.', '')))); }
    const rd = Object.fromEntries(['a', 'm', 'b'].map(k => [k, R.d.map(d => d[k] >= 1 ? Math.round(d[k]) : 0)]));
    await p.click('#cotaSel button[data-c=media]'); await p.waitForTimeout(250);
    const c0 = await p.evaluate(() => { const v = [...document.querySelectorAll('#fc .cnc')].slice(0, 21).map(x => /\d/.test(x.textContent) ? +x.textContent.replace(/\D/g, '') : null); return [0, 1, 2, 3, 4, 5, 6].map(d => { const q = v.slice(d * 3, d * 3 + 3).filter(y => y != null); return q.length ? [Math.min(...q), Math.max(...q)] : null; }); }), c1 = R.d.map(d => d.cn);
    if (JSON.stringify(c0) !== JSON.stringify(c1)){ mal++; console.log('COTA DISTINTA', id, JSON.stringify(c0), JSON.stringify(c1)); }
    n++; if (JSON.stringify(t0) !== JSON.stringify(r0) || JSON.stringify(dias) !== JSON.stringify(rd)){ mal++; console.log('DISTINTO', id, JSON.stringify(t0), JSON.stringify(r0), JSON.stringify(dias), JSON.stringify(rd)); }
    await c.close();
  }
  await b.close(); srv.close(); fs.rmSync(tmp, {recursive: true}); console.log(n, 'estaciones,', mal, 'distintas'); process.exit(mal || n !== 17 ? 1 : 0);
})();
