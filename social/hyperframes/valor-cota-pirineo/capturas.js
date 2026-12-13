const { chromium, devices } = require('playwright');
const fs = require('fs');
const om = fs.readFileSync('/tmp/claude-0/w/om1.json', 'utf8');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'] });
  await c.route('**/api.open-meteo.com/**', r => {
    const u = r.request().url();
    if (!u.includes('models=') && u.includes('latitude=42.788')) return r.fulfill({ status: 200, contentType: 'application/json', body: om });
    return r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":true}' });
  });
  await c.route(/wikimedia|cloudflareinsights|googleapis|gstatic/, r => r.abort());
  const p = await c.newPage(); const S = '/tmp/claude-0/hf/shots/';
  await p.goto('https://cotapirineo.pages.dev/candanchu', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(8000);
  await p.click('#cotaSel button[data-c="alta"]'); await p.waitForTimeout(500);
  await p.click('#next'); await p.waitForTimeout(700); await p.evaluate(()=>{document.querySelector('#fcScroll').scrollLeft=720}); await p.waitForTimeout(400);
  const e = await p.$('#fcScroll'); await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await e.screenshot({ path: S + 'tabla3.png' });
  const r = await p.evaluate(() => { const s = document.querySelector('#fcScroll'); return {sl: s.scrollLeft, sw: s.scrollWidth, cw: s.clientWidth}; });
  console.log(JSON.stringify(r));
  await b.close();
})();
