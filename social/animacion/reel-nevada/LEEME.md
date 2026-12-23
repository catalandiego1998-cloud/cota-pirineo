# Reel «Así ha quedado el Pirineo» (tras una nevada), sin voz
Diego (23/12/2026): sustituye al carrusel `caida` de ese día. Estaca de nieve fija; la nieve sube del espesor de antes al de hoy; luego, las 17 estaciones.
1. `prepara.py`: partes de hoy + histórico → `datos.json` (revisar a mano qué estaciones salen, su «antes» y la fecha; solo si las 17 están abiertas vale el título «Las 17, abiertas»).
2. Fotos `<id>.jpg` desde `/fotos/<id>-d.webp`, fuentes `rethink-600/700/800.ttf`. `render.py fotos` para revisar y `render.py v` para filmar (cortes: 2.5,5.5,7.5,9.5,11.5,13.5,15.5,21.5).
3. Música: `social/auto/musica.py mus11.wav 25.2 120 2.5,15.5,21.5 11` (otra semilla, otra canción); `audio.py` mezcla; `loudnorm` a -15.

## Música (Diego, 23/12/2026)
No le convence la hecha por código (`musica.py`): usar **música de estudio** con licencia para redes y cortes al ritmo. Entre cuatro eligió la A, «House Vibez» (Lily J, Mixkit nº 745, 122 bpm). `musica_estudio.py` la ajusta a los cortes (sustituye al paso 3).
Otra vía: canciones de la biblioteca de Instagram con `/api/publicar/musica?q=…` y `audio: {id}` al programar (sin elegir el segundo de inicio ni vista previa).
