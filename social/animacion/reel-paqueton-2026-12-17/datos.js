// Datos del reel de paquetón del 17/12/2026 (previsión de cotapirineo.pages.dev leída el 17/12/2026 a las 6:42).
// frases: el guion, frase a frase, en este orden fijo (cada escena arranca cuando empieza su frase):
//   0 enganche · 1 días · 2 estación protagonista y sus cm · 3 las demás estaciones · 4 cota de nieve · 5 cuánto falta + campana · 6 cierre
// ranking: [id de la web, nombre, cm en cota alta en la ventana, zona]; el primero es el protagonista (máx. 6).
// Protagonista: Ordino Arcalís, la que más cm suma entre las que cumplen el criterio de alerta (4 de 4 modelos, sin lluvia en la base).
export const D = {
  voz: true,
  nivel: 'alerta',
  dias: [['DOMINGO', '20'], ['MARTES', '22']],
  ventana: 'del domingo 20 al martes 22',
  ranking: [['ordinoarcalis', 'Ordino Arcalís', 109, 'and'], ['astun', 'Astún', 171, 'ara'], ['formigal', 'Formigal', 170, 'ara'], ['candanchu', 'Candanchú', 157, 'ara'], ['panticosa', 'Panticosa', 134, 'ara'], ['baqueira', 'Baqueira', 116, 'cat']],
  titulo48: 'Nieve en 3 días',
  cota: 'entre 700 y 1.800 m',
  notif: 'Ordino Arcalís: 109 cm arriba dom–mar',
  faltan: 'Faltan 3 días',
  frases: [
    '¡Alerta! Viene un paquetón al Pirineo.',
    'Del domingo 20 al martes 22 nieva fuerte.',
    'En Ordino Arcalís, en Andorra, 109 centímetros arriba en tres días.',
    'Y también: en Aragón, Astún 171, Formigal 170, Candanchú 157, Panticosa 134; en Cataluña, Baqueira 116.',
    'Con la cota de nieve entre 700 y 1.800 metros.',
    'Faltan tres días: activa la campana y te avisamos.',
    'Cota Pirineo. Enlace en el perfil.',
  ],
};
