# Plantilla del reel de los lunes (v2) — PENDIENTE DEL VISTO BUENO DE DIEGO
- Estilo del paquetón v3: foto real solo en portada, montañas ilustradas, la voz marca los tiempos, fondo lento muy bajo. Sin campana en portada (reservada al paquetón).
- Portada: siempre «¿Viene nieve esta semana?» desde el fotograma 0; la respuesta corta cambia cada semana (`respuesta`, cinta ámbar).
- Escenas (`esc`): semana (7 columnas) · hero · zona (una por comunidad) · web (captura real, `shot.mjs <estación>`) · fin.
- `modo`: `nieve` o `seco` (sin nieve: sol, temperaturas y mejor día). `seco.json` lleva datos inventados, solo de ejemplo.
- `prepara.py` monta la prueba con voz y datos del 14/12; `fotos` revisa fotogramas; ver `render.py` para el vídeo y `audio_voz.py` para el audio.
- No sustituir la tarea del lunes por esta plantilla hasta que Diego la apruebe.
- Semanas sin nieve (`modo:'seco'`): `cielo` = `sol` · `gris` · `lluvia` · `viento`; se elige el que mande la semana (días mezclados: el dominante, con cada día y su icono). Respuestas de ejemplo: «Toca sol.», «Ni nieve ni sol.», «Paraguas.», «Agarra el gorro.»; variarlas. Con viento, sin km/h: al esquiador le importa qué tiempo hace, no la racha.
- El día destacado de las columnas debe ser el mismo que dice el título (`f:99` en ese día).
