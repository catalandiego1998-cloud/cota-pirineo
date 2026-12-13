# Referencias de animación (revisadas antes de guardarlas)

- `ClaudeAnimationBase/` (John Heibel, MIT, guardado el 13/12/2026): kit para animar personajes pintados a pincel con p5.js + p5.brush, 31 emociones y una guía de animación (`ANIMATION_GUIDE.md`: ritmo, transiciones, «algo pasa en cada escena», revisión con hojas de fotogramas).
  - Revisado: solo lanza Chrome sin ventana y ffmpeg para renderizar; sin scripts de instalación ni llamadas a internet (salvo una fuente de Google Fonts en `studio.html`, que aquí está bloqueada).
  - Para Cota Pirineo: usar la guía y las técnicas en los reels explicativos con muñecos. NO usar el personaje Clawd (es la mascota de Claude, no nuestra): diseñar un personaje propio.
  - Su estilo pide «sin texto»; en nuestros reels de datos las cifras y los subtítulos mandan, así que esa regla no se aplica.
  - Para probarlo: `npm install` dentro de la carpeta (p5, p5.brush, puppeteer-core) y `node render.mjs --clip --out=out/video.mp4` con `CHROME_PATH` apuntando al Chromium de Playwright.
