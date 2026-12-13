// Datos del reel (cm de nieve nueva en cota alta, de lunes a domingo). Los 3 primeros son Aragón y los 3 últimos Cataluña.
// La primera estación es la de las tarjetas de la semana. `marca`: etiqueta opcional junto al tramo del domingo.
export const DN = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const EST = [
  { n: 'Candanchú', d: [0, 0, 6, 27, 7, 28, 57], cm: 125 },
  { n: 'Formigal', d: [0, 0, 5, 25, 8, 24, 58], cm: 120 },
  { n: 'Astún', d: [0, 0, 0, 7, 8, 20, 50], cm: 85 },
  { n: 'Baqueira', d: [0, 0, 0, 1, 1, 2, 38], cm: 42, marca: '38 cm, el domingo' },
  { n: 'Boí Taüll', d: [0, 0, 0, 7, 2, 8, 14], cm: 31 },
  { n: 'Espot', d: [0, 0, 0, 4, 0, 4, 18], cm: 26 },
];
export const NOTA = 'Previsión de cotapirineo.pages.dev del 13/12';
