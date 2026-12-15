// Datos del reel de paquetón. La tarea diaria los rellena con la previsión del día (cotapirineo.pages.dev).
// frases: el guion, frase a frase, en este orden fijo (cada escena arranca cuando empieza su frase):
//   0 enganche · 1 días · 2 estación protagonista y sus cm · 3 las demás estaciones · 4 cota de nieve · 5 cuánto falta + campana · 6 cierre
// ranking: [id de la web, nombre, cm en cota alta en la ventana, 'ara'|'cat'], de más a menos; el primero es el protagonista (máx. 6).
export const D = {
  voz: true,                        // true si hay voz.mp3 (entonces palabras.js viene de la transcripción de la voz)
  nivel: 'vista',                   // 'vista' (de 2 a 5 días) o 'alerta' (menos de 48 h)
  dias: [['DOMINGO', '20'], ['LUNES', '21']],
  ventana: 'domingo 20 y lunes 21',
  ranking: [['candanchu', 'Candanchú', 85, 'ara'], ['astun', 'Astún', 82, 'ara'], ['formigal', 'Formigal', 63, 'ara'], ['panticosa', 'Panticosa', 45, 'ara'], ['baqueira', 'Baqueira', 44, 'cat'], ['espot', 'Espot', 16, 'cat']],
  titulo48: 'Nieve en 48 h',
  cota: 'entre 1.000 y 1.250 m',
  notif: 'Candanchú: 85 cm arriba dom–lun',
  faltan: 'Faltan 5 días: puede cambiar',
  frases: [
    '¡Atención! Viene un paquetón al Pirineo.',
    'El domingo 20 y el lunes 21 nieva fuerte.',
    'En Candanchú, 85 centímetros arriba en 48 horas.',
    'Y también: Astún 82, Formigal 63, Panticosa 45; en Cataluña, Baqueira 44, Espot 16.',
    'Con la cota de nieve entre 1.000 y 1.250 metros.',
    'Faltan 5 días y puede cambiar: activa la campana y te avisamos.',
    'Cota Pirineo. Enlace en el perfil.',
  ],
};
