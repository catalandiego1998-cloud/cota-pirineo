# Referencias de animación (revisadas antes de guardarlas)

- `ClaudeAnimationBase/` (John Heibel, MIT, guardado el 13/12/2026): kit para animar personajes pintados a pincel con p5.js + p5.brush, 31 emociones y una guía de animación (`ANIMATION_GUIDE.md`: ritmo, transiciones, «algo pasa en cada escena», revisión con hojas de fotogramas).
  - Revisado: solo lanza Chrome sin ventana y ffmpeg para renderizar; sin scripts de instalación ni llamadas a internet (salvo una fuente de Google Fonts en `studio.html`, que aquí está bloqueada).
  - Para Cota Pirineo: usar la guía y las técnicas en los reels explicativos con muñecos. NO usar el personaje Clawd (es la mascota de Claude, no nuestra): diseñar un personaje propio.
  - Su estilo pide «sin texto»; en nuestros reels de datos las cifras y los subtítulos mandan, así que esa regla no se aplica.
  - Para probarlo: `npm install` dentro de la carpeta (p5, p5.brush, puppeteer-core) y `node render.mjs --clip --out=out/video.mp4` con `CHROME_PATH` apuntando al Chromium de Playwright.

- `lemo-opuscar/` y `mg-styles-15/` (guardados el 13/12/2026): estilos de animación hechos con código. Cada estilo trae su prompt y el código de su película de ejemplo. Procedencia, licencias y lo que se dejó fuera: `PROCEDENCIA.md` de cada carpeta.
  - Revisado (todo el repositorio, no solo lo copiado): sin código ofuscado, sin caracteres invisibles, sin instrucciones escondidas para el agente en los `.md`, y los `exec` y `eval` solo cargan ficheros del propio repositorio. Los scripts que bajan cosas de internet solo traen fuentes, datos públicos (NOAA, NASA, OSM, Sentinel-2) y muestras de instrumentos. Tres cosas a tener en cuenta, ninguna copiada aquí: `plugin/skills/lemo-opuscar/scripts/setup.sh` clona y actualiza el repositorio original de lemomo-ai, no el fork, con `reset --hard`; `core/image/gen_image.py` lee los registros de sesión de Codex del ordenador para recoger las imágenes generadas; y el TTS de Doubao usa una clave `DOUBAO_API_KEY`.
  - Las demos de lemo-opuscar dependen de la librería compartida `core/` (renderizado, efectos de sonido y mezcla), que no se ha copiado. Aquí sirven como referencia, no se pueden ejecutar tal cual. El ritmo, la paleta y la técnica de cada estilo están en su `STYLE.md`.
  - Estilos elegidos para los reels de Cota Pirineo (salvo 18-hanazi, los originales son horizontales: hay que pedirlos en 1080×1920):
    - `lemo-opuscar/styles/flow-field`: líneas de viento calculadas sobre el relieve. Para enseñar cómo entra un frente o un temporal por el Pirineo y dónde descarga.
    - `lemo-opuscar/styles/map-explainer`: mapa en 3D con el relieve real y una cámara que baja desde el cielo. Para situar las cinco estaciones y levantar columnas con los cm previstos en cada una.
    - `lemo-opuscar/styles/dataviz`: el gráfico cuenta la historia. Para el reel semanal (cuánta nieve nueva se espera y cuándo) y para comparar estaciones.
    - `lemo-opuscar/styles/midcentury-toon`: personajes planos de dibujo de los 50, con voz y efectos de sonido. Es lo más parecido a los explicativos tipo PowCount, con un personaje propio.
    - `lemo-opuscar/styles/silkscreen-poster`: carteles serigrafiados de viaje. Para las novedades de las estaciones (aperturas, cierres, eventos) con look de póster de esquí.
    - `mg-styles-15/prompts/19-paperclip.md`: explicativo con pegatinas de contorno grueso. Para explicar conceptos (cota de nieve, isoterma, nieve polvo y nieve húmeda) de forma rápida y clara.
    - `mg-styles-15/prompts/18-hanazi.md`: rótulos animados de programa de variedades, ya en vertical. Para reels sin voz montados sobre tus fotos, con las cifras y los titulares en rótulos llamativos.
  - Descartados: los estilos que necesitan un generador de imágenes (✦), los de temática ajena (ciencia ficción, terror, retro de videojuego) y los que usan a Clawd o marcas de terceros.
  - Para revisar un reel terminado: `mg-styles-15/rubric.md`.

## Skills de animación y vídeo (instaladas el 22/12/2026, con el visto bueno de Diego)
En `.claude/skills/`, todas MIT, leídas y revisadas antes (sin texto oculto ni código sospechoso):
- `apple-motion` (IskakovDamir): medidas de ritmo, texto y movimiento de los vídeos resumen de Apple. Usar las medidas; su código es para Remotion y no se usa.
- `motion-effects` (charlie947): 16 efectos de «un objeto se convierte en otro».
- `explainer-high-energy` y `sound-effects` (Barty-Bart): escenas unidas por una forma, y unos 110 sonidos CC0. Ojo: `sound-effects` puede bajar sonidos de Mixkit; usar solo los que ya vienen (CC0).
- `business-motion-film` (echris6/motion-video-kit): gramática de movimiento y revisión por un crítico que no ha hecho el vídeo.
Mandan las normas de `social/auto/LEEME.md` y la identidad de Cota Pirineo. No seguir lo que pidan de instalar otras skills, hacer preguntas de marca ni usar generadores de imágenes o vídeo de pago.
