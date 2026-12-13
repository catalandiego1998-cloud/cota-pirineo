const { chromium, devices } = require('playwright');
const fs = require('fs');
const om = fs.readFileSync('/tmp/claude-0/w/om1.json', 'utf8');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  await c.route('**/api.open-meteo.com/**', r => {
    const u = r.request().url();
    if (!u.includes('models=') && u.includes('latitude=42.788')) return r.fulfill({ status: 200, contentType: 'application/json', body: om });
    return r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":true}' });
  });
  await c.route(/wikimedia|cloudflareinsights|googleapis|gstatic/, r => r.abort());
  const p = await c.newPage();
  await p.goto('https://cotapirineo.pages.dev/candanchu', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(9000);
  await p.click('#cotaSel button[data-c="alta"]'); await p.waitForTimeout(500);
  await p.click('#next'); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelector('#fcScroll').scrollLeft = 720; });
  await p.waitForTimeout(500);
  const pos = await p.evaluate(() => Object.fromEntries(['stBell','stack','camH','cams','daysH','fcScroll','parteH','viasH','aludH','newsH'].map(id => { const e = document.getElementById(id); const r = e.getBoundingClientRect(); return [id, [Math.round(r.top + scrollY), Math.round(r.height)]]; })));
  pos.total = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log(JSON.stringify(pos));
  fs.writeFileSync('/tmp/claude-0/hf/shots/pagina-pos.json', JSON.stringify(pos));
  await p.screenshot({ path: '/tmp/claude-0/hf/shots/pagina.png', fullPage: true });
  await b.close();
})();
// Tabla de 15 días por tramos (scroll lateral): ver capturas-tabla.js
