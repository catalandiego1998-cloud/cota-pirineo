// Lee de la propia web (cotapirineo.pages.dev) la previsión de nieve de las 17 estaciones, tal como la muestra la página:
// cm por día en cota alta, media y base, nieve de las últimas 48 h, estado del parte y avisos de paquetón.
// Uso: node datos.js salida.json   (necesita playwright y @fontsource no; las fuentes no hacen falta para leer datos)
const { chromium } = require('playwright');
const fs = require('fs');
const WEB = 'https://cotapirineo.pages.dev';
const ST = [
  ['astun','Astún','ara'],['candanchu','Candanchú','ara'],['formigal','Formigal','ara'],['panticosa','Panticosa','ara'],['cerler','Cerler','ara'],
  ['baqueira','Baqueira Beret','cat'],['masella','Masella','cat'],['lamolina','La Molina','cat'],['boitaull','Boí Taüll','cat'],['portaine','Port Ainé','cat'],
  ['espot','Espot','cat'],['vallter','Vallter','cat'],['nuria','Vall de Núria','cat'],['portdelcomte','Port del Comte','cat'],
  ['grandvalira','Grandvalira','and'],['palarinsal','Pal Arinsal','and'],['ordinoarcalis','Ordino Arcalís','and']];
async function leer(ctx, [id, n, zona]) {
  const p = await ctx.newPage();
  for (let intento = 0; intento < 2; intento++) {
    try {
      await p.goto(`${WEB}/${id}`, {waitUntil: 'domcontentloaded', timeout: 60000});
      await p.waitForFunction(() => document.querySelectorAll('#fc th.dh .tot, #fc th.dh').length > 3 && /cm/.test(document.querySelector('#stack .cm.ya')?.textContent || ''), null, {timeout: 60000});
      const out = {id, n, zona, cotas: {}, dias: {}};
      for (const c of ['alta', 'media', 'base']) {
        await p.click(`#cotaSel button[data-c="${c}"]`);
        await p.waitForTimeout(700);
        const r = await p.evaluate(c => ({
          m: (document.querySelector(`#cotaSel button[aria-pressed="true"] small`) || {}).textContent || '',
          p48: (document.querySelector(`#stack button[data-c="${c}"] .cm.ya`) || {}).textContent || '',   /* «Caída, últimas 48 h» de esa cota */
          d: [...document.querySelectorAll('#fc th.dh button')].map(b => ({d: b.dataset.d, dn: b.querySelector('.dn')?.textContent, cm: b.querySelector('.tot')?.textContent || ''}))
        }), c);
        /* si la web cambia de sitio este dato, que falle en vez de dar una cifra absurda */
        const n48 = /<|menos/.test(r.p48) ? 0.5 : parseFloat(r.p48.replace(',', '.'));
        if (!/cm/.test(r.p48) || !(n48 >= 0 && n48 < 350)) throw new Error('nieve 48 h ilegible: «' + r.p48 + '»');
        out.cotas[c] = {m: +r.m.replace(/\D/g, ''), nieve48: n48};
        if (c === 'media') {   // tiempo de cada día en zona media: cielo, temperatura y rachas de mañana, tarde y noche
          const t = await p.evaluate(() => { const fila = sel => [...document.querySelectorAll(`#fc tr td.${sel}`)].map(x => x.textContent.trim().replace(/\s+/g, ' '));
            return {cielo: fila('sky'), temp: [...document.querySelectorAll('#fc tr td.tmp:not(.feel)')].map(x => parseFloat(x.textContent.replace('−', '-'))), racha: fila('wnd').map(x => parseFloat(x))}; });
          r.d.forEach((x, j) => { (out.dias[x.d] ??= {dn: x.dn}).tiempo = {cielo: t.cielo.slice(3 * j, 3 * j + 3), temp: t.temp.slice(3 * j, 3 * j + 3), racha: t.racha.slice(3 * j, 3 * j + 3)}; });
        }
        for (const x of r.d) { (out.dias[x.d] ??= {dn: x.dn})[c] = x.cm.includes('<') ? 0.5 : (parseFloat(x.cm) || 0); }
      }
      out.dias = Object.entries(out.dias).map(([d, v]) => ({d, ...v}));
      await p.close();
      return out;
    } catch (e) { if (intento) { await p.close(); return {id, n, zona, error: String(e.message || e).slice(0, 200)}; } await p.waitForTimeout(20000); }
  }
}
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport: {width: 1200, height: 1400}, locale: 'es-ES', timezoneId: 'Europe/Madrid'});
  await ctx.route(/fonts\.googleapis|fonts\.gstatic|cloudflareinsights|wikimedia|feratel|ipcamlive|roundshot|candanchu\.com\/api|turismefgc|projecte4estacions|masella\.com|baqueira-static/, r => r.abort());
  const est = [];
  for (let i = 0; i < ST.length; i += 3) est.push(...await Promise.all(ST.slice(i, i + 3).map(s => leer(ctx, s))));
  const get = async u => { try { const r = await ctx.request.get(WEB + u, {timeout: 60000}); return await r.json(); } catch (e) { return {error: String(e)}; } };
  const parte = await get('/api/parte'), avisos = await get('/api/avisos/revisar?ver=1');
  for (const e of est) { const x = parte.estaciones?.[e.id]; if (x) e.parte = {abierta: x.abierta, km: x.km, pistas: x.pistas, espMin: x.espMin ?? null, espMax: x.espMax ?? null, futuro: x.futuro || null, aviso: x.aviso || null}; }
  const hoy = new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid'}).format(new Date());
  fs.writeFileSync(process.argv[2] || 'datos.json', JSON.stringify({leido: new Date().toISOString(), hoy, estaciones: est, avisos: avisos.ultima || avisos}, null, 1));
  await b.close();
  console.log('ok', est.filter(e => e.error).map(e => e.id + ': ' + e.error));
})();
