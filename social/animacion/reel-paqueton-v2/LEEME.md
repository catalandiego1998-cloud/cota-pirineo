# Reel de paquetón, diseño nuevo (v3, 23/12/2026) — PENDIENTE del visto bueno de Diego
`page.html` con dos tonos según `nivel`: `aviso` (unos 5 días antes, fondo azul claro, rango mínimo-máximo) y `alerta` (2-3 días antes, noche y ventisca).
Escenas: portada → días → estación con más nieve, con una persona de 1,75 m a escala → resto de estaciones → cota de nieve → cuánto falta → «Activa tu alerta» (botón real de la web y notificación) → «¿Con quién subes? Pásaselo.»

## Lo que ha pedido Diego (23/12)
- PORTADA: campana gigante moviéndose, bandas y «¡ALERTA!» o «¡PAQUETÓN!» en grande, sobre foto real, todo desde el primer fotograma. Es lo que engancha (los dos reels con campana: 42 % y 45 % de abandono en 3 s, de los más bajos).
- Foto real SOLO en la portada; el resto, montañas ilustradas.
- Escena propia para activar la alerta en la web, y que la voz también lo diga.
- La música rápida aceleraba el vídeo: manda la VOZ. Los tiempos de `t`, `filas` y los subtítulos (`pal`) salen de la voz real, que va entera. Debajo, un fondo lento y muy bajo.

## Hacerlo
1. Guion → Diego lo aprueba → voz (Gabriel Blanco, una toma) → `palabras.js` con `../reel-paqueton/palabras.py`.
2. Copiar `ej2.py` y cambiar todos los datos (cifras de la web ese día, `min`/`max` del modelo que menos y el que más da). El rango 60-110 del ejemplo del aviso es INVENTADO.
3. `DATOS=alerta.json python3 render.py fotos r.jpg 0,1,4,8,18,25,28,31,34 9`; `render.py v` en dos mitades y concat; `audio_voz.py` (fondos CC0 de freepd: «The Ice Giants» para la alerta, «Infinite Wonder» desde 0:30 para el aviso).
4. Diego ve el vídeo antes de programarlo.
Guion más corto que los de la semana pasada: con 5 estaciones leídas una a una, la lista dura 13 s. Nombrar 2 o 3 y dejar el resto en pantalla.
