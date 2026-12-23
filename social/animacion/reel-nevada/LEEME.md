# Reel «Así ha quedado el Pirineo» (tras una nevada), sin voz
Sustituye al carrusel `caida` (Diego, 23/12/2026; el primero salió ese día). Una estaca de nieve fija y la nieve sube del espesor de antes al de hoy, estación a estación; luego, las 17; cierre «¿A cuál subes? Pásaselo a tu gente.»
Solo cifras MEDIDAS (espesor máximo de los partes oficiales), nunca estimaciones. Hacerlo después de las 9:15 para tener los partes del día.
1. `python3 prepara.py AAAA-MM-DD /tmp/nev` (la fecha es el último día antes de que empezara a nevar). Elige las 4-6 estaciones con más espesor de las que han subido 5 cm o más, y escribe el título: «Las 17, abiertas» o «Así están hoy». Revisar lo que imprime. Si sale con código 3, no hay subidas suficientes: no se hace reel.
2. En `/tmp/nev`: `python3 render.py fotos r.jpg 1.5,5,9,13,15.2,19,24.5 7` y mirar la hoja. Después filmar en dos mitades a la vez, con los cortes y fotogramas que imprimió el paso 1: `python3 render.py v a.mp4 0 378 CORTES & python3 render.py v b.mp4 378 756 CORTES & wait`, y unir con ffmpeg concat (`-c copy`).
3. `python3 musica_estudio.py unido.mp4 reel.mp4 DURACION CORTES`.

## Música (Diego, 23/12/2026)
No le convence la hecha por código (`musica.py`): usar **música de estudio** con licencia para redes y cortes al ritmo. Entre cuatro eligió «House Vibez» (Lily J, Mixkit nº 745).
Otra vía: canciones de la biblioteca de Instagram con `/api/publicar/musica?q=…` y `audio: {id}` al programar (sin elegir el segundo de inicio ni vista previa).
