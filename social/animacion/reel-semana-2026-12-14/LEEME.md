# Reel de la semana (14/12/2026), versión con animación nueva

Plano continuo en Canvas (cielo con viento → semana en tarjetas → montaña que se nieva → tarjeta de la web con barras por estación), sincronizado con las marcas por palabra de la voz de ElevenLabs ya generada (guion `social/auto/guiones/semana-voz-2026-12-14.json`). Sonido: solo la voz, un viento suave al principio y un barrido discreto en cada movimiento de cámara (Diego no quiere más efectos, y nada de tintineos).

Para volver a renderizar: copiar la voz como `voz.mp3` y las fuentes de @fontsource (rethink-sans y onest, OFL) a `assets/`, servir la carpeta en el puerto 8767 (`python3 -m http.server 8767`) y ejecutar `node render.mjs video`, `python3 audio.py events.json audio.wav` y unir vídeo y audio con ffmpeg.
