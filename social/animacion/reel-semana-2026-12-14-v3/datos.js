// Datos del reel (cm de nieve nueva en cota alta, de lunes a domingo). Los 3 primeros son Aragón y los 3 últimos Cataluña.
// La primera estación es la de las tarjetas de la semana. `marca`: etiqueta opcional junto al tramo del domingo.
// Previsión de cotapirineo.pages.dev leída el lunes 14/12/2026 a las 8:20.
export const DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const EST = [
  { n: 'Astún', d: [0, 0, 0, 9, 6, 22, 71], cm: 108 },
  { n: 'Candanchú', d: [0, 0, 0, 11, 6, 25, 62], cm: 104 },
  { n: 'Formigal', d: [0, 0, 0, 7, 6, 21, 57], cm: 91 },
  { n: 'Baqueira', d: [0, 0, 0, 4, 0, 5, 28], cm: 37, marca: '28 cm, el domingo' },
  { n: 'Espot', d: [0, 0, 0, 7, 0, 6, 12], cm: 25 },
  { n: 'Boí Taüll', d: [0, 0, 0, 8, 0, 9, 4], cm: 21 },
];
export const NOTA = 'Previsión de cotapirineo.pages.dev del 14/12';
