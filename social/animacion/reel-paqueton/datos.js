// Datos del reel de paquetón. La tarea diaria los rellena con la previsión del día (cotapirineo.pages.dev).
// frases: el guion, frase a frase, en este orden fijo (cada escena arranca cuando empieza su frase):
//   0 enganche · 1 días · 2 estación protagonista y sus cm · 3 las demás estaciones · 4 cota de nieve · 5 cuánto falta + campana · 6 cierre
// ranking: [id de la web, nombre, cm en cota alta en la ventana, 'ara'|'cat'], de más a menos; el primero es el protagonista (máx. 6).
export const D = {
  voz: false,                       // true si hay voz.mp3 (entonces palabras.js viene de la transcripción de la voz)
  nivel: 'vista',                   // 'vista' (de 2 a 5 días) o 'alerta' (menos de 48 h)
  dias: [['LUNES', '21'], ['MARTES', '22']],
  ventana: 'lunes 21 y martes 22',
  ranking: [['baqueira', 'Baqueira', 113, 'cat'], ['formigal', 'Formigal', 110, 'ara'], ['candanchu', 'Candanchú', 103, 'ara'], ['astun', 'Astún', 103, 'ara'], ['panticosa', 'Panticosa', 77, 'ara'], ['espot', 'Espot', 60, 'cat']],
  titulo48: 'Nieve en 48 h',
  cota: 'por debajo de las bases',
  notif: 'Baqueira: 113 cm arriba lun–mar',
  faltan: 'Queda una semana: puede cambiar',
  frases: [
    '¡Atención! Viene un paquetón al Pirineo.',
    'El lunes 21 y el martes 22 nieva fuerte.',
    'En Baqueira, hasta 113 centímetros arriba en 48 horas.',
    'Y en Aragón también: Formigal 110, Candanchú y Astún 103.',
    'Con la cota de nieve por debajo de las bases.',
    'Aún queda una semana y puede cambiar: activa la campana y te avisamos.',
    'Cota Pirineo. Enlace en el perfil.',
  ],
};
