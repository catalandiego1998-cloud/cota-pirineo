# Reel de la semana con la animación nueva (desde el 14/12/2026)

Plano continuo en Canvas, sincronizado con las marcas por palabra de la voz: cielo con viento («¿Viene nieve esta semana? Agárrate.») → siete tarjetas con los días de la primera estación → montaña que se nieva («+1 metro») → tarjeta con el estilo de la web, una barra por estación que crece cuando la voz dice su cifra, con el domingo en amarillo → cierre con el logo y la web. Diego prefiere este estilo (13/12/2026): animaciones fluidas y **pocos efectos de sonido** (solo la voz, un viento suave al principio y un barrido discreto en cada movimiento de cámara; nada de tintineos, campanitas ni pops).

Archivos:
- `datos.js`: las 6 estaciones (3 de Aragón y 3 de Cataluña, en el orden en que las dice la voz), cm por día de lunes a domingo, total y una `marca` opcional junto al tramo del domingo; `NOTA` con la fecha de la previsión.
- `palabras.js`: las palabras de la voz con su inicio y fin en segundos (marcas por palabra de ElevenLabs). El momento en que crece cada barra sale solo: la primera palabra con número tras el nombre de la estación.
- `film.js`: la animación. Los momentos de cada escena se atan a palabras del guion (`w('Agárrate')`, `w('Lunes')`, `w('miércoles')`, `w('domingo')`, `w('gordo')`, `w('metro')`, `w('arriba')`, `w('Cataluña')`, `w('casi')`, `w('Lo')`, `w('Cota')`). Si el guion cambia de palabras, hay que ajustar esas llamadas y los textos fijos («Aragón: +1 metro», «¡Lo gordo!», «El domingo aún puede cambiar») para que digan lo mismo que la voz.
- `audio.py`: mezcla `voz.mp3` con el viento y los barridos (efectos 18 dB por debajo de la voz, −14 LUFS).
- `assets/`: fuentes de la web (Rethink Sans y Onest, licencia OFL).

Renderizar (Playwright y ffmpeg ya están en el entorno):
1. Poner la voz como `voz.mp3` en esta carpeta.
2. `python3 -m http.server 8767 --bind 127.0.0.1 &` desde esta carpeta.
3. `NODE_PATH=$(npm root -g) node render.mjs stills 3,10,14,27,36` y mirar los fotogramas (carpeta `stills/`): nada cortado ni solapado, cifras correctas.
4. `NODE_PATH=$(npm root -g) node render.mjs video` (crea `video.mp4` y `events.json`), `python3 audio.py events.json audio.wav` y `ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest reel.mp4`.
(`render.mjs` busca Playwright en /home/claude/.npm-global; si no está ahí, cambia esa ruta.)
