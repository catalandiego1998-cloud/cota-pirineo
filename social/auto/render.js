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
  /* Historias (desde el 22/12/2026): foto de la estación a pantalla completa. «seguimiento.html» usa la misma plantilla. */
  let hoja = plantilla;
  if (/(historia|seguimiento)\.html$/.test(plantilla)) {
    hoja = path.join(__dirname, 'plantillas/historia.html');
    const limpio = t => String(t || '').replace(/<[^>]+>/g, '');
    if (guion.filas) Object.assign(guion, {etiqueta: 'nieve', kicker: limpio(guion.sub), estacion: '', titulo: `${limpio(guion.titulo)} ${guion.palabra || ''}`.trim(),
      texto: limpio(guion.nota), nota: 'Previsión de Cota Pirineo', pill: guion.pill && guion.pill.length <= 14 ? guion.pill : 'Paquetón',
      lista: guion.filas.map(([nombre, zona, antes, valor]) => ({nombre, zona, antes, valor}))});
    /* foto, crédito y encuadre salen de la ficha de la estación en index.html: así el crédito nunca falta */
    const web = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8'), F = {};
    for (const m of web.matchAll(/\bid:'(\w+)',(?: zona:'\w+',)? n:(?:'|\")([^'\"]*)['\"](?:(?!\bid:')[\s\S])*?foto:(?:"[^"]*"|'[^']*'), autor:'([^']*)', lic:'([^']*)'/g)) F[m[1]] = {n: m[2], autor: m[3], lic: m[4]};
    if (Object.keys(F).length !== 17) throw new Error('No he podido leer las 17 fotos de index.html');
    const llano = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const busca = t => { const e = Object.entries(F).map(([id, f]) => [id, llano(t).indexOf(llano(f.n).replace(' beret', ''))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]; return e && e[0]; };
    guion.foto = guion.foto || busca(guion.estacion) || busca(guion.titulo) || busca(guion.lista && guion.lista.length ? [...guion.lista].sort((a, b) => b.valor - a.valor)[0].nombre : '');
    if (!F[guion.foto]) throw new Error('Falta «foto» en el guion: pon el id de una estación (' + Object.keys(F).join(', ') + ')');
    const f = F[guion.foto];
    guion.credito = `Foto: ${f.autor}, Wikimedia Commons, ${f.lic}`;
  }
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1080, height: 1920}});
  await p.addInitScript(g => { window.GUION = g; }, guion);
  await p.goto('file://' + path.resolve(hoja));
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
    let wav = path.join(out, 'musica.wav');
    // con "audio": <ruta a un .wav> en el guion (voz en off y efectos ya montados) se usa ese sonido en vez de la música
    if (guion.audio) wav = path.resolve(path.dirname(guionF), guion.audio);
    // si no, siempre la misma canción; con "musica": <número> en el guion se puede pedir una variante
    else execFileSync('python3', [path.join(__dirname, 'musica.py'), wav, String(info.dur), String(info.bpm), info.golpes.join(','), ...(guion.musica != null ? [String(guion.musica)] : [])]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(fr, 'f%04d.png'), '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', path.join(out, 'reel.mp4')]);
    fs.rmSync(fr, {recursive: true}); console.log('video', info.dur, 's');
  }
  await b.close();
})();
