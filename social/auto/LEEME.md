# Publicaciones automáticas de Instagram (@cotapirineo)

Todo lo que hay aquí sirve para preparar publicaciones con los datos reales de la web. Las historias y el carrusel del jueves de las estaciones abiertas (las de la tarea diaria y las de avisos de los partes, como aperturas y cierres) se publican solas (`autoPublish: true`). Los demás carruseles y los reels se dejan en Metricool en modo aviso y Diego los aprueba desde la app de Metricool.

## Preparar el entorno (una vez por sesión)

```
cd social/auto && npm install --silent
```

Playwright y Chromium ya vienen en el entorno. Hace falta `ffmpeg` y `python3` con `numpy` para los reels.

## Pasos

1. **Datos:** `node datos.js /tmp/datos.json`. Abre la web (cotapirineo.pages.dev) y lee, para las 17 estaciones (14 españolas y 3 de Andorra: Grandvalira, Pal Arinsal y Ordino Arcalís, zona «and»), los cm de nieve por día en cota alta, media y base, la nieve de las últimas 48 h, el parte (abierta, km, espesor) y la última revisión del detector de paquetones. Tarda menos de un minuto.
2. **Guion:** `python3 guion.py /tmp/datos.json TIPO /tmp/guion.json`, con TIPO:
   - `abiertas` (desde el 16/12/2026 lleva al final una diapositiva «Cerradas hoy · Les llega nieve» con las estaciones cerradas que reciben ≥5 cm el fin de semana, sin invitar a ir): carrusel del jueves (desde el 13/12/2026), plantilla `carrusel.html`, **se publica solo** (`autoPublish: true`, Diego no quiere autorizarlo). Estructura fija: portada, una imagen por estación abierta hoy (km, pistas y espesor del parte; sábado y domingo con cielo y temperatura de la tarde, nieve nueva y rachas; una frase), ordenadas por nieve nueva, como mucho 8 (las de más km), y cierre. Si no hay ninguna abierta, sale `"vacio": true` y no se publica.
   - `finde-reel`: reel del fin de semana, plantilla `reel-finde.html` (probado el 13/12/2026, de momento no se usa).
   - `finde`: el antiguo carrusel del jueves (ya no se usa).
   - `semana`: reel del lunes (los próximos 7 días).
   - `nieve`: carrusel «Nieve a la vista» (próximos 3 días). Diego lo quitó de la tarea diaria el 13/12/2026.
   - `caida`: YA NO se usa el carrusel. Tras cada nevada sale el reel de `social/animacion/reel-nevada` (ver su LEEME), sin voz y con música de estudio; uno por nevada, el día que para de nevar (Diego, 23/12/2026).
   - `paqueton ID`: reel de paquetón de la estación ID (astun, formigal…).
   El guion es un JSON con textos y cifras. Los textos se pueden retocar a mano; las cifras no se tocan.
   Para una historia (diseño con foto, aprobado por Diego el 22/12/2026), se escribe el guion a mano: `{"foto", "etiqueta", "pill", "kicker", "estacion", "titulo", "fecha", "texto", "datos": [{"valor", "unidad", "texto"}], "lista": [{"nombre", "zona", "valor", "unidad", "antes"}], "nota", "boton"}`.
   - `foto`: id de la estación cuya foto sale de fondo (astun, formigal…). Si no se pone, la busca sola por el nombre; en una noticia general hay que ponerla. Usa la de la estación de la que habla la historia, nunca la de otra. El crédito de la foto se añade solo: no lo escribas.
   - `pill` (opcional): texto de la pastilla si no vale el de la etiqueta («Paquetón», «Reapertura»); como mucho 14 letras.
   - `lista` (opcional, en lugar de `datos`): de 2 a 4 estaciones con su cifra, de más a menos; `antes` solo si se compara con la cifra anterior.
   - ANTES DEL PARTE DEL DÍA (Diego, 22/12/2026): si el parte de hoy aún no ha salido, los km y las pistas son una previsión de la estación: escribe «previstos»/«previstas» («95 pistas previstas»), nunca «abiertas hoy». Solo se dice «abiertos» con el parte de hoy publicado.
   - `etiqueta`: `apertura` (verde), `cierre` (rojo), `temporal` (amarillo), `nieve` (azul), `aviso` o `noticia`. Da la pastilla de arriba y el color.
   - `kicker`: comarca o valle y provincia («Val d'Aran · Lleida»). `estacion`: el nombre, que sale en grande (o «Port Ainé y Espot»).
   - `titulo`: la noticia en 2 a 4 palabras, sin repetir la estación: «Arranca la temporada», «Ya se esquía», «Cerrada hoy por viento», «Llegan 40 cm». Tiene que ser una frase con verbo que se entienda sola, como si se dijera en voz alta: «Abren mañana», «Reabren el martes». Nunca titulares telegráficos ni con coma colgada como «Esquí mañana, martes» (a Diego le parece que no tiene sentido, 21/12/2026). El día concreto va en `fecha`, no en el titular.
   - `fecha`: `["SÁB","19","DIC"]` solo si la noticia es para un día concreto que no es hoy.
   - `texto`: como mucho dos frases cortas (unas 20 palabras) que respondan a «¿y a mí qué?». Nunca «ha anunciado que», «según sus partes oficiales» ni la fuente: eso va en `nota`.
   - `datos`: de 0 a 3 cifras con su unidad y 2-4 palabras de texto («6 km · en Port Ainé»). Una sola cifra sale más grande.
   - `nota`: solo la fuente, corta («Fuente: parte oficial de Astún»). La web ya sale sola abajo; no la repitas.
   - `boton`: «Enlace en el perfil» salvo que haya algo mejor y corto («Nuevo reel en el perfil»).
   Los guiones antiguos (`dato`, `color: "hot"`) siguen funcionando, pero ya no se usan.
3. **Dibujar:**
   - Carrusel: `node render.js plantillas/carrusel.html /tmp/guion.json SALIDA/` → `1.png`, `2.png`…
   - Reels: `node render.js plantillas/reel-semana.html /tmp/guion.json SALIDA/ --video` (o `reel-finde.html`, `reel-paqueton.html`) → `reel.mp4`, con música propia (musica.py, sin derechos de terceros).
   - Historia: `node render.js plantillas/historia.html /tmp/guion.json SALIDA/` → `1.png`.
   - Revisar fotogramas sueltos de un reel: `--fotos 2,6,11`.
4. **Subir:** copiar los archivos a `social/publicaciones/AAAA-MM-DD-tipo/`, hacer commit y push a `main`. A los 1-2 minutos están en `https://cotapirineo.pages.dev/social/publicaciones/...`, que es la dirección que se pasa a Metricool.
5. **Programar en Metricool** (marca 8765909, solo Instagram) con `autoPublish: false`: a la hora indicada a Diego le llega una notificación de la app de Metricool para revisar y publicar.
6. **Apuntar** lo publicado en `historial.json` para no repetir.

## Normas de contenido

- PAQUETÓN (Diego, 23/12/2026; anula todo lo anterior sobre reels de paquetón automáticos): NINGÚN reel ni historia de paquetón sale solo. Hay dos formatos: **aviso** (unos 5 días antes, «paquetón a la vista») y **alerta** (2-3 días antes, casi seguro). La tarea «Cota Pirineo: reel de paquetón» solo vigila y le avisa cuando se acerca una nevada que puede encajar; Diego decide en el chat, caso por caso, si se hace uno, dos o ninguno, y el formato (también el del copo). Valen estaciones abiertas y cerradas. Al hacer uno: plantilla `social/animacion/reel-paqueton-v2` (aprobada el 23/12; la voz nombra 2 o 3 estaciones, unos 25 s), enseñarle el guion antes de gastar créditos de voz y el vídeo antes de programarlo. Lo de la campanita de la web no cambia.
- HISTORIAS DE CARRETERAS Y ALUDES (Diego, 23/12/2026): solo avisos MUY relevantes; las prepara la tarea «avisos de las estaciones».
  - Carretera: cierre NUEVO, por nieve o aludes, de un acceso principal a una estación o de un puerto que la gente usa para llegar (también frontera), o cadenas obligatorias a la vez en los accesos de 4 estaciones o más en víspera, fin de semana o festivo. No cuentan obras, cortes de temporada, retenciones ni «nevando».
  - Aludes: el boletín oficial (AEMET, ICGC o Servei Meteorològic Nacional d'Andorra) sube a nivel 4 o 5 en la zona de una estación. Decir siempre la zona, el nivel con su nombre, hasta cuándo vale y que es para la montaña fuera de pistas. Nunca dar a entender que un sitio es seguro ni aconsejar rutas; remitir al boletín.
  - Una sola historia por episodio (se repite solo si sube de 4 a 5 o si se reabre una carretera importante) y como mucho una al día de cada tipo.

- Solo cifras de la web. A partir del día 8 la previsión es una tendencia, y así se dice.
- Hablar de nieve y en positivo; no abrir con lluvia ni mal tiempo. Si no va a nevar, decirlo con honestidad («finde tranquilo, la nieve que hay se mantiene»).
- Datos de ejemplo, solo con la palabra «Ejemplo» visible.
- No usar imágenes de webcams ni fotos de prensa. Fotos solo las de la web (`/fotos`, de licencia libre y siempre con su crédito), de Diego o con permiso.
- Textos de 3 a 6 líneas, de 3 a 5 hashtags, y una llamada a la acción (guardar, compartir con quien sube contigo, activar la campana).

## Reels explicativos con voz en off (desde el 12/12/2026)

- Plantilla `plantillas/reel-explica.html` (animación con muñecos) + `montar_audio.py` (voz + efectos de sonido sintetizados: whoosh, pop, teclas, campana, gota y viento). Sin música.
- Voz: ElevenLabs (conector «Elevenlabs MCP»), voz «Gabriel Blanco» (`RwzBDEn5f6FIgpAjH9YN`), modelo `eleven_v4`. El audio se descarga de elevenlabsusercontent.com (dominio permitido).
- **Una sola toma por vídeo** (`generations_count: 1`) para gastar menos créditos (Diego, 12/12/2026). Todo el guion en una sola generación; las marcas de tiempo por palabra dan `inicios_voz` para sincronizar las escenas.
- Datos comprobados en fuentes fiables (AEMET…) y fuentes visibles en la última escena. Marcar `isAiGenerated: true` y poner «Voz: ElevenLabs» en el texto mientras la cuenta de ElevenLabs sea gratuita.
- **Subtítulos siempre** en los reels con voz en off (Diego, 13/12/2026; el de Formigal vs Baqueira no los lleva): palabra a palabra, la que suena en amarillo, en grupos de hasta 4 palabras, en la franja de abajo (hacia y = 1430 px) que no tapa Instagram. Los tiempos salen de las marcas por palabra de ElevenLabs; las cifras se escriben con número (48, 1,5 km, 16).
- **Plantilla y tipo** «cara a cara» (`plantillas/reel-vs.html`, guion en `guiones/vs-formigal-baqueira.json`): dos estaciones por rondas (kilómetros, altura, après-ski, ambiente) y pregunta final para comentar.

## Reels con HyperFrames (desde el 13/12/2026, en pruebas)

- HyperFrames (HeyGen, código abierto Apache 2.0) convierte una página HTML animada con GSAP en vídeo. Se instala con `npm install hyperframes@0.10.41` en una carpeta temporal (necesita Node ≥ 22.19 y ffmpeg; no hace falta cuenta de HeyGen). Cada proyecto vive en `social/hyperframes/<nombre>/`: `index.html` (composición), `assets/` (capturas, audio, `gsap.min.js` y fuentes en local, porque cdn.jsdelivr.net y Google Fonts están bloqueados) y `capturas.js` (cómo se sacaron las capturas de la web).
- Comandos, desde la carpeta del proyecto: `npx hyperframes check` (sin errores antes de renderizar), `npx hyperframes snapshot --at 1,5,9` (fotogramas para revisar) y, para renderizar sin que se corte: `bash -c 'set -m; HYPERFRAMES_RENDER_DETACHED=1 npx hyperframes render -q standard -o salida.mp4 < /dev/null > render.log 2>&1 &'` (unos 2 minutos para 48 s).
- No usar `hyperframes init` sin `--skip-skills` ni tocar variables de telemetría.
- Capturas de la web: Playwright con `devices['iPhone 13']`, bloqueando wikimedia/Google Fonts/cloudflareinsights. Si Open-Meteo da «límite diario», se puede servir a la página una respuesta real descargada ese mismo día (ver `capturas.js`) e indicar en el vídeo «Ejemplo real: <estación>, previsión del <fecha>».
- Audio: `montar_audio.py` (voz + efectos) con `base` = `tiempos` y efectos en segundos reales; la voz entra a los 0,45 s.
- Skills instaladas en el proyecto (`.claude/skills/`, 13/12/2026, revisadas antes de guardarlas): las oficiales de GSAP (`gsap-core`, `gsap-timeline`, `gsap-performance`, `gsap-plugins`, `gsap-utils`; MIT, GreenSock) para animar mejor en HyperFrames, y `watch` (bradautomates/claude-video, MIT, sin su hook) para revisar cada reel antes de enseñarlo: `python3 .claude/skills/watch/scripts/watch.py reel.mp4 --engine local --no-whisper` y mirar los fotogramas. Siempre en local: nada de Gemini/Groq/OpenAI salvo que Diego lo pida.
- Primer reel: «Por qué mirar la nieve en Cota Pirineo» (`social/hyperframes/valor-cota-pirineo/`), guardado sin publicar en `social/borradores/2026-12-13-valor-cota-pirineo/reel.mp4`. Diego decide cuándo se publica.

## Comentarios de Instagram (desde el 14/12/2026)
- Puente privado en la web: `functions/api/ig/[[ruta]].js` (`/api/ig/estado`, `/api/ig/comentarios`, `/api/ig/responder`, `/api/ig/ocultar`). Va contra la API oficial de Meta con el token del usuario del sistema «Cota Pirineo comentarios» del porfolio Cota Pirineo · Nieve (no caduca; solo comentarios y estadísticas de @cotapirineo). Secretos en Cloudflare: `IG_TOKEN` e `IG_PUENTE_KEY`. La clave del puente vive solo en Cloudflare y en la tarea programada, nunca en el repositorio.
- Tarea «Cota Pirineo: respuestas a comentarios» (cada 2 h, de 9 a 23 h): contesta sola a TODOS los comentarios (Diego, 14/12/2026) con un tono distinto según el caso (elogio, deseo de nieve, emojis, pregunta, escéptico, crítica, colaboración), salvo los que solo mencionan a un amigo y el spam o los insultos (estos se avisan a Diego). Nunca escribe «enlace en el perfil». La API no permite dar «me gusta» a comentarios.


## Historia de seguimiento del paquetón (diseño del 16/12/2026)
Para las historias de «actualización del paquetón» se sigue pidiendo `plantillas/seguimiento.html` (desde el 22/12/2026 `render.js` la dibuja con el diseño con foto de `historia.html`; la foto es la de la estación con más cm): `node render.js plantillas/seguimiento.html guion.json salida/`.
Guion: `{"pill": "Actualización del paquetón", "titulo": "La previsión", "palabra": "sube" | "baja" | "se mantiene", "flecha": "sube" | "baja" | "", "sub": "Domingo 20 · cota alta · <b>ayer → hoy</b>", "filas": [["Formigal", "Aragón", 34, 65], …] (hasta 4; ayer puede ser null), "nota": "una frase con <b>cifras</b>"}`.
Cuando ya ha nevado: `palabra` «ha caído», `flecha` "", `sub` «Nieve caída en 48 h · cota alta» y `filas` con ayer null.
Diego quiere que llame la atención: titular enorme y cifras grandes, en positivo. El 16/12 se publicó el primero (Formigal 34→65, Baqueira 22→60, Astún 49→72, Candanchú 56→69, domingo 20, cota alta).


## Estilo «copo» aprobado (16/12/2026)
Diego aprobó el reel del copo para el episodio que empieza el domingo 20/12/2026 (hasta el 22-23/12; en Candanchú pueden caer más de 2 m arriba). La tarea del reel de paquetón lo activa sola (`copon: true`) si el reel es de ese episodio. Para cualquier otro episodio, el copo sigue necesitando el visto bueno de Diego.

## Aperturas anunciadas (16/12/2026)
El carrusel del jueves es la previsión del FIN DE SEMANA: una estación cerrada hoy que abre el sábado o el domingo sale como abierta, con la etiqueta «Abre el sábado 19» y la fecha de apertura en vez de km y pistas. Para eso, `historial.json` tiene `aperturasAnunciadas` ({"id": "AAAA-MM-DD"}). Cuando un parte oficial o una noticia comprobada anuncie la fecha de apertura de temporada de una estación, cualquier tarea que lo vea (avisos, Instagram diario) la apunta ahí. Ahora: Baqueira, 2026-12-19.

## Espesor medido en «Así ha quedado el Pirineo» (16/12/2026)
La foto diaria de estadísticas (`estadisticas/foto.py diario`, la lanza cada mañana la tarea de comentarios) guarda también el espesor de los partes oficiales de cada estación. El carrusel `caida` compara el espesor de hoy con el más bajo de los 7 días anteriores y, si el parte es nuevo y ha subido, lo pone bajo cada estación («Aragón · espesor 0 → 180 cm»): es nieve MEDIDA por la estación, no estimada. En el texto de la publicación, si hay espesores medidos, dalos como dato principal («Candanchú pasa de 0 a 180 cm de espesor según su parte»). Las barras siguen siendo la estimación de los modelos.

## Historias a mano (16/12/2026, hasta nuevo aviso)
Queda poco cupo en Metricool: NINGUNA historia se programa en Metricool. Las tareas la preparan, la suben como `historia.png` a su carpeta de `social/publicaciones/` y mandan a Diego una notificación con el enlace y la hora; él la sube a mano. Carruseles y reels siguen yendo por Metricool.

## Reel del lunes (Diego, 23/12/2026; sustituye a lo anterior)
Plantilla `social/animacion/reel-semana-v2` (ver su LEEME). NADA AUTOMÁTICO: la tarea de los lunes (9:23) mira cómo viene la semana, escribe el guion y espera; la voz se graba cuando Diego aprueba el guion y se programa a las 19:30 cuando aprueba el vídeo. Cada semana se decide: fijo solo el arranque, el estilo y el cierre. Ya no se usan `reel-semana.html` ni `voz_reel.py`.

## Identidad visual (21/12/2026)
Logo nuevo del manual de identidad (archivos en `marca/`): isotipo de arista azul marino #0C2140 (blanca sobre fondo oscuro) y triángulo azul hielo #6CA0D6, con COTA en negrita encima de PIRINEO, en mayúsculas. Ya está en todas las plantillas de `plantillas/`, en los finales de `animacion/reel-paqueton` y `animacion/reel-semana-2026-12-21`, en og.jpg y en la web. Las plantillas nuevas usan el mismo isotipo: nada del triángulo antiguo.

## Publicar en Instagram sin Metricool (desde el 21/12/2026)
Publicador propio: `functions/api/publicar/[[ruta]].js` (API oficial de Meta) + cola en el KV `cota-publicar` + Worker `cota-reloj` que cada minuto llama a `/api/publicar/tic` y publica lo que toca. Los archivos van a R2 (bucket `cota-medios`, servidos en `/medios/…`, se borran solos a los 30 días; topes: 4 GB, 1 GB y 60 subidas al día, para no salir nunca del plan gratuito). Clave: variable `IG_PUBLICAR_CLAVE` (vive en Cloudflare y en las tareas, nunca en el repositorio).
1. Imágenes en JPEG (Meta no acepta PNG): `python3 -I social/auto/publicar.py jpg CARPETA` convierte los PNG de la carpeta.
2. Programar (sube los archivos a R2 él solo, no hace falta push para publicar): `IG_PUBLICAR_CLAVE=… python3 -I social/auto/publicar.py TIPO ARCHIVOS… --texto-archivo texto.txt [--portada-ms N] --a-las "AAAA-MM-DD HH:MM" --ref TIPO-AAAA-MM-DD` (hora de Madrid; TIPO: imagen, carrusel, reel, historia; las historias no llevan texto). Sin `--a-las` publica en el momento. La `--ref` impide meter dos veces la misma pieza. Tiene que devolver `"ok": true`.
3. Comprobar: `… publicar.py cola` (pendiente, procesando, publicado, error) y `… publicar.py cancelar ID`. PARADA DE EMERGENCIA (si Diego lo pide): `… publicar.py pausa si` (no sale nada) y `… publicar.py pausa no`.
4. Repositorio: las imágenes y el guion se siguen guardando en `social/publicaciones/…` para el historial; los VÍDEOS ya no (pesan mucho): quedan en R2 30 días. Los cambios en `social/`, `estadisticas/`, `datos.json` y `.claude/` ya no despliegan la web (ahorro de despliegues); `/datos.json` lo lee la web directamente de GitHub, así que sus cambios se ven en un minuto.
Las historias ya NO se suben a mano: se programan igual que el resto.

## Jueves: reel del fin de semana en lugar del carrusel (Diego, 21 y 22/12/2026)
Desde el jueves 24/12/2026 el carrusel `abiertas` del jueves YA NO se hace: lo sustituye el reel con voz «La previsión del fin de semana en Cota Pirineo». La tarea «Instagram diario» no prepara ninguna pieza de perfil del fin de semana los jueves.
Normas del reel (Diego, 22/12/2026). Responde a UNA sola pregunta: «¿qué tiempo hará este fin de semana en mi estación?». Nada más.
- Se hace el MISMO JUEVES, voz incluida, con los datos leídos ese día.
- Sin nieve ya caída, ni espesores, ni kilómetros: ni en la voz ni en pantalla. La nieve solo sale si se espera para el sábado o el domingo.
- Pantalla: una por región (Aragón, Cataluña, Andorra) con TODAS sus estaciones; cada una con el sábado y el domingo: cielo, temperatura, viento y nieve prevista. Tiene que dar tiempo a encontrar la propia. Las cerradas, marcadas como «Cerrada».
- Voz: frases cortas, como se lo contarías a un amigo. En cada región, el sábado y el domingo, nombrando 2 o 3 estaciones donde el tiempo sea distinto. No se generaliza lo que no se cumple en todas.
- Las cifras van en pantalla; en la voz, casi ninguna, y si hay alguna va con su unidad («rachas de 60 kilómetros por hora», nunca «rachas de casi 60»). Leer el guion en voz alta antes de darlo por bueno.
- Unos 25 segundos. Apertura: «¿Subes este fin de semana? Busca tu estación.» Cierre: «¿Con quién subes? Pásaselo.»
- Hora: 19:30. El 24/12/2026, a las 13:00 por Nochebuena, salvo que Diego diga otra cosa.
- **24/12/2026: NO programar ni publicar sin el visto bueno de Diego** (lo pidió el 23/12 y anula el «sin esperar otra aprobación» del recordatorio). Por la mañana se le manda el vídeo y el texto; se programa a las 13:00 solo cuando diga que sí. Si no contesta, no sale.
- Música de estudio, no la hecha por código (Diego, 23/12/2026; ver `social/animacion/reel-nevada/LEEME.md`).

## Vídeos: lo aprendido con Diego (22/12/2026)
- El protagonista es el contenido (el diseño de la web, el tiempo), no la animación: la web se ve grande y nítida casi todo el vídeo; los rótulos, pequeños.
- La voz va ENTERA, tal como se generó: nunca partirla para cuadrar escenas (se nota a trompicones). Es la imagen la que se ajusta a la voz.
- Las cifras que se vean en capturas tienen que ser las reales de esa estación y ese día: nunca datos guardados de otra.

## Arranque del reel de los lunes (Diego, 23/12/2026)
Diego prefiere el arranque del 14/12 («¿Viene nieve esta semana? Agárrate.») al del 21/12 («Hoy y mañana, la gran nevada»). Desde el 28/12: abre SIEMPRE con la pregunta «¿Viene nieve esta semana?», en voz y en pantalla, y justo detrás una respuesta corta y con gracia que cambia cada semana según la previsión (honesta: si no viene nieve, se dice).
La pregunta tiene que estar ya escrita en el PRIMER fotograma: los dos reeles anteriores empezaban con casi un segundo de pantalla vacía.
Datos al 23/12: el del 14 llegó a 15.652 personas (53,7 % lo pasó en los 3 primeros segundos); el del 21, a 6.425 en dos días (48,4 %). Comparar en adelante el alcance a los 7 días y ese porcentaje.

## Jueves: plantilla nueva (23/12/2026)
La plantilla es `social/animacion/reel-finde-v2` (sustituye a `reel-finde`). El 24/12 se actualizan los datos y el guion, se graba la voz y se le enseña a Diego antes de programar.
