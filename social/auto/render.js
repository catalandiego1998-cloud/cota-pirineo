// Dibuja una plantilla con un guion y guarda las imágenes o el vídeo.
//   node render.js plantillas/carrusel.html guion.json salida/          -> salida/1.png, 2.png…
//   node render.js plantillas/historia.html guion.json salida/          -> salida/1.png
//   node render.js plantillas/reel-semana.html guion.json salida/ --video   -> salida/reel.mp4 (duración y golpes de música los da la plantilla)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [,, plantilla, guionF, out, modo, momentos] = process.argv;   // --fotos 1.5,4,9 = fotogramas sueltos de un reel, para revisarlo
(async () => {
  fs.mkdirSync(out, {recursive: true});
  const guion = JSON.parse(fs.readFileSync(guionF, 'utf8'));
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1080, height: 1920}});
  await p.addInitScript(g => { window.GUION = g; }, guion);
  await p.goto('file://' + path.resolve(plantilla));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => window.LISTO);
  if (modo === '--fotos') {
    const el = await p.$('#v'); const ts = momentos.split(',').map(Number);
    for (let i = 0; i < ts.length; i++) { await p.evaluate(t => window.seek(t), ts[i]); await el.screenshot({path: path.join(out, `t${i + 1}.png`)}); }
    console.log('fotogramas', ts.length);
  } else if (modo !== '--video') {
    const els = await p.$$('.s, #v');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({path: path.join(out, `${i + 1}.png`)});
    console.log('imagenes', els.length);
  } else {
    const info = await p.evaluate(() => window.LISTO);   // {dur, bpm, golpes}
    const fr = path.join(out, 'fr'); fs.mkdirSync(fr, {recursive: true});
    const el = await p.$('#v'); const n = Math.round(info.dur * 30);
    for (let i = 0; i < n; i++) { await p.evaluate(t => window.seek(t), i / 30); await el.screenshot({path: path.join(fr, `f${String(i).padStart(4, '0')}.png`)}); }
    const wav = path.join(out, 'musica.wav');
    const semilla = String(guion.musica ?? Math.floor(Math.random() * 100000));   // canción distinta en cada reel salvo que el guion fije una
    execFileSync('python3', [path.join(__dirname, 'musica.py'), wav, String(info.dur), String(info.bpm), info.golpes.join(','), semilla]);
    console.log('musica', semilla);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(fr, 'f%04d.png'), '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', path.join(out, 'reel.mp4')]);
    fs.rmSync(fr, {recursive: true}); console.log('video', info.dur, 's');
  }
  await b.close();
})();
