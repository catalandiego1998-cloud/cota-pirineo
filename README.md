# Cota Pirineo

Previsión del tiempo y de la nieve, por cotas y a 15 días, para las estaciones de esquí del Pirineo aragonés: Astún, Candanchú, Formigal, Panticosa y Cerler.

Web: https://cotapirineo.pages.dev

## Cómo está hecha

- `index.html`: toda la web en un solo archivo. La previsión se pide en directo a Open-Meteo (mediana de cinco modelos para la precipitación).
- `functions/api/parte.js`: función de Cloudflare que lee los partes oficiales de 100K (Astún y Candanchú) y Aramón (Formigal-Panticosa y Cerler). Caché de 15 minutos.
- `functions/api/carreteras.js`: función de Cloudflare que lee las incidencias de la DGT (DATEX II, datos abiertos) en los accesos. Caché de 10 minutos.
- `functions/api/estadisticas.js`: estadísticas de visitas (Cloudflare Web Analytics). Consulta: https://cotapirineo.pages.dev/api/estadisticas?dias=7 (de 1 a 31 días). Usa las variables `CF_API_TOKEN` (secreta, solo «Account Analytics: Read») y `CF_ACCOUNT_ID` del proyecto de Pages. Caché de 10 minutos.
- `datos.json`: lo actualiza una tarea programada dos veces al día. Guarda el boletín de aludes de AEMET, las noticias y un estado de respaldo por si los partes no se pueden leer. `parteHoy` es una copia del parte del día (la guarda la tarea a las 7:30 y 11:30): hasta las 18:30 la web la usa si la estación ya ha publicado la previsión de otro día. `forzar` permite corregir a mano el estado de una estación (por ejemplo, Panticosa cuando el parte conjunto no la distingue).
- Avisos de paquetón: la campanita de cada estación (`index.html`) suscribe el móvil con Web Push; `functions/api/avisos/` (clave, suscribir, revisar) y `lib/` (detector `paqueton.js`, envío `avisos.js`, librería `webpush.js`). Se guarda todo en el KV `AVISOS` del proyecto de Pages (sin datos personales). Reglas: arriba ≥30 cm en 24 h o ≥40 cm en 48 h, base ≥10 cm, ningún modelo con lluvia en la base, mayoría de modelos de acuerdo; «alerta» a ≤48 h y «a la vista» a 2–5 días. Comprobar reglas sin enviar: /api/avisos/revisar?simular=1; última revisión: /api/avisos/revisar?ver=1.
- `manifest.webmanifest`, `sw.js` e iconos: para instalarla en el móvil. Botón «Añadir a la pantalla de inicio» en la portada y en cada estación: en Android/Chrome abre la instalación; en iPhone explica los pasos de Safari.
- `functions/_middleware.js`: da a cada ficha de estación (/formigal, /baqueira…) su propio título, descripción, dirección canónica y datos estructurados (SkiResort) para Google. No toca la portada ni /api.

Datos meteorológicos: Open-Meteo (CC BY 4.0). Fotos: Wikimedia Commons, con autor y licencia indicados en cada una.
