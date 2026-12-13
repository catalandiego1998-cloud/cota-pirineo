const { chromium, devices } = require('playwright');
const fs = require('fs');
const EST = process.argv[2] || 'cerler', OUT = '/tmp/claude-0/hf/shotsC/';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  await c.route(/wikimedia|cloudflareinsights|googleapis|gstatic/, r => r.abort());
  const p = await c.newPage();
  await p.goto('https://cotapirineo.pages.dev/' + EST, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(12000);
  await p.click('#cotaSel button[data-c="alta"]'); await p.waitForTimeout(800);
  // días con nieve: el primer día con chip de cm > 0 (si lo hay)
  const info = await p.evaluate(() => {
    const s = document.querySelector('#fcScroll');
    const pos = Object.fromEntries(['stBell','stack','camH','cams','daysH','fcScroll','parteH','viasH','aludH','newsH'].map(id => { const e = document.getElementById(id); const r = e.getBoundingClientRect(); return [id, [Math.round(r.top + scrollY), Math.round(r.height), Math.round(r.left)]]; }));
    const th = s.querySelector('th, td');
    return { pos, cw: s.clientWidth, ch: s.clientHeight, sw: s.scrollWidth, lab: th.getBoundingClientRect().width, total: document.documentElement.scrollHeight, err: document.body.innerText.includes('No se ha podido cargar') };
  });
  console.log(JSON.stringify(info));
  await p.screenshot({ path: OUT + 'pagina.png', fullPage: true });
  // tabla por tramos
  const el = await p.$('#fcScroll'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const steps = []; for (let x = 0; x < info.sw - info.cw; x += 264) steps.push(x); steps.push(info.sw - info.cw);
  for (const [i, x] of steps.entries()) { steps[i] = await p.evaluate(v => { const e = document.querySelector('#fcScroll'); e.style.scrollSnapType = 'none'; e.style.scrollBehavior = 'auto'; e.scrollLeft = v; return e.scrollLeft; }, x); await p.waitForTimeout(250); await el.screenshot({ path: OUT + `tt${i}.png` }); }
  info.steps = steps; fs.writeFileSync(OUT + 'info.json', JSON.stringify(info));
  await b.close();
})();
