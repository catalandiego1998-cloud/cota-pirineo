// node render.mjs stills 1,3,5   → stills/t1.jpg …   |   node render.mjs video → frames por la tubería a ffmpeg (video.mp4 sin audio) + events.json
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
const [mode, arg] = process.argv.slice(2), URL = 'http://127.0.0.1:8770/index.html', FPS = 30;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('console', m => { if (m.type() === 'error') console.log('page:', m.text()); }); p.on('pageerror', e => console.log('pageerror:', e.message));
await p.goto(URL); await p.waitForFunction(() => window.READY, null, { timeout: 60000 });
const grab = t => p.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .93).split(',')[1]; }, t);
if (mode === 'stills') { fs.mkdirSync('stills', { recursive: true }); for (const t of arg.split(',').map(Number)) fs.writeFileSync(`stills/t${t}.jpg`, Buffer.from(await grab(t), 'base64')); }
else {
  const dur = await p.evaluate(() => window.DUR); fs.writeFileSync('events.json', JSON.stringify({ dur, ev: await p.evaluate(() => window.EV) }, null, 1));
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', 'video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(dur * FPS);
  for (let i = 0; i < n; i++) { const buf = Buffer.from(await grab(i / FPS), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('frames', n, 'dur', dur);
}
await b.close();
