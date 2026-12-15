/* Comprueba lo que ve un visitante en la portada de Cota Pirineo:
   qué estación recomienda «¿Dónde esquiar…?» y qué estaciones marca como abiertas,
   en Aragón, Cataluña y Andorra, para «Hoy» y «Mañana».
   Uso: node comprobar/portada.js [url]   → imprime JSON
   Necesita Playwright (preinstalado en el entorno). */
const {chromium, devices} = require('playwright');
const URL = process.argv[2] || 'https://cotapirineo.pages.dev/';
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const z of ['ara', 'cat', 'and']) {
    const ctx = await b.newContext({...devices['Pixel 7']});
    await ctx.addInitScript(z => { try { localStorage.setItem('cp:zona', z); } catch (_) {} }, z);
    const p = await ctx.newPage();
    await p.route(/googletagmanager|google-analytics|fonts\.g|cloudflareinsights|wikimedia/, r => r.abort());
    await p.goto(URL, {waitUntil: 'domcontentloaded', timeout: 60000});
    const leer = () => p.evaluate(() => {
      const rec = document.getElementById('rec');
      const recomendada = rec.querySelector('b')?.innerText.trim() || null;
      const tarjetas = [...document.querySelectorAll('#cmp a')].map(a => ({
        estacion: (a.querySelector('.n, .nm, b, strong')?.innerText || a.innerText).split('\n')[0].trim(),
        abierta: !a.classList.contains('off')
      }));
      return {recomendada, texto: rec.innerText.trim(), tarjetas};
    });
    const listo = async () => {
      for (let i = 0; i < 40; i++) {
        const t = await p.evaluate(() => document.getElementById('rec')?.innerText || '');
        if (t && !/Calculando/.test(t)) return true;
        await p.waitForTimeout(1500);
      }
      return false;
    };
    out[z] = {};
    for (const [k, w] of [['hoy', 'hoy'], ['manana', 'man']]) {
      await p.click(`#seg button[data-w="${w}"]`).catch(() => {});
      const ok = await listo();
      out[z][k] = ok ? await leer() : {error: 'La portada no termina de cargar (sigue en «Calculando…»)'};
    }
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.log(JSON.stringify({error: String(e)})); process.exit(1); });
