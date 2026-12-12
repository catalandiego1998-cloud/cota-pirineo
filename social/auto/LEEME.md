# Publicaciones automáticas de Instagram (@cotapirineo)

Todo lo que hay aquí sirve para preparar publicaciones con los datos reales de la web. Las historias (las de la tarea diaria y las de avisos de los partes, como aperturas y cierres) se publican solas (`autoPublish: true`). Los carruseles y reels se dejan en Metricool en modo aviso y Diego los aprueba desde la app de Metricool.

## Preparar el entorno (una vez por sesión)

```
cd social/auto && npm install --silent
```

Playwright y Chromium ya vienen en el entorno. Hace falta `ffmpeg` y `python3` con `numpy` para los reels.

## Pasos

1. **Datos:** `node datos.js /tmp/datos.json`. Abre la web (cotapirineo.pages.dev) y lee, para las 14 estaciones, los cm de nieve por día en cota alta, media y base, la nieve de las últimas 48 h, el parte (abierta, km, espesor) y la última revisión del detector de paquetones. Tarda menos de un minuto.
2. **Guion:** `python3 guion.py /tmp/datos.json TIPO /tmp/guion.json`, con TIPO:
   - `finde`: carrusel del jueves (sábado y domingo). Si no se espera nieve, cambia solo a «Finde para disfrutar la nieve que hay», con el espesor y las estaciones abiertas.
   - `semana`: reel del lunes (los próximos 7 días).
   - `nieve`: carrusel «Nieve a la vista» (próximos 3 días).
   - `caida`: carrusel «Así ha quedado el Pirineo» (nieve de las últimas 48 h).
   - `paqueton ID`: reel de paquetón de la estación ID (astun, formigal…).
   El guion es un JSON con textos y cifras. Los textos se pueden retocar a mano; las cifras no se tocan.
   Para una historia, se escribe el guion a mano: `{"kicker", "titulo", "texto", "dato": {"valor", "unidad", "texto"}, "color": "hot", "nota", "boton"}`.
3. **Dibujar:**
   - Carrusel: `node render.js plantillas/carrusel.html /tmp/guion.json SALIDA/` → `1.png`, `2.png`…
   - Reels: `node render.js plantillas/reel-semana.html /tmp/guion.json SALIDA/ --video` (o `reel-paqueton.html`) → `reel.mp4`, con música propia (musica.py, sin derechos de terceros).
   - Historia: `node render.js plantillas/historia.html /tmp/guion.json SALIDA/` → `1.png`.
   - Revisar fotogramas sueltos de un reel: `--fotos 2,6,11`.
4. **Subir:** copiar los archivos a `social/publicaciones/AAAA-MM-DD-tipo/`, hacer commit y push a `main`. A los 1-2 minutos están en `https://cotapirineo.pages.dev/social/publicaciones/...`, que es la dirección que se pasa a Metricool.
5. **Programar en Metricool** (marca 8765909, solo Instagram) con `autoPublish: false`: a la hora indicada a Diego le llega una notificación de la app de Metricool para revisar y publicar.
6. **Apuntar** lo publicado en `historial.json` para no repetir.

## Normas de contenido

- Solo cifras de la web. A partir del día 8 la previsión es una tendencia, y así se dice.
- Hablar de nieve y en positivo; no abrir con lluvia ni mal tiempo. Si no va a nevar, decirlo con honestidad («finde tranquilo, la nieve que hay se mantiene»).
- Datos de ejemplo, solo con la palabra «Ejemplo» visible.
- No usar imágenes de webcams ni fotos de prensa. Fotos solo de Diego o con permiso.
- Textos de 3 a 6 líneas, de 3 a 5 hashtags, y una llamada a la acción (guardar, compartir con quien sube contigo, activar la campana).
