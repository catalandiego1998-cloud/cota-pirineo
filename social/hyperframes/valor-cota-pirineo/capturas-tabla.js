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
  const info = await p.evaluate(() => { const s = document.querySelector('#fcScroll'), r = s.getBoundingClientRect(), t = document.querySelector('#fc'); const th = t.querySelector('th, td'); return { left: r.left, top: r.top + scrollY, cw: s.clientWidth, ch: s.clientHeight, sw: s.scrollWidth, lab: th.getBoundingClientRect().width }; });
  console.log(JSON.stringify(info));
  const el = await p.$('#fcScroll'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const steps = []; for (let x = 0; x < info.sw - info.cw; x += 264) steps.push(x); steps.push(info.sw - info.cw);
  for (const [i, x] of steps.entries()) { const real = await p.evaluate(v => { const e = document.querySelector('#fcScroll'); e.style.scrollSnapType = 'none'; e.style.scrollBehavior = 'auto'; e.scrollLeft = v; return e.scrollLeft; }, x); await p.waitForTimeout(250); steps[i] = real; await el.screenshot({ path: `/tmp/claude-0/hf/shots/tt${i}.png` }); }
  info.steps = steps;
  fs.writeFileSync('/tmp/claude-0/hf/shots/tabla-info.json', JSON.stringify(info));
  await b.close();
})();
