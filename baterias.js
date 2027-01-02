// Baterías: el programa avanza con una batería nueva cada dos semanas.
// Cada ejercicio va como [número de ejercicio, series].
const BATERIAS = [
  {
    nombre: "Batería 1",
    semanas: "Semanas 1 y 2",
    nota: "Aprender a caer bien, saltos bajos y arranques cortos. Dos sesiones simples, de unos 25 minutos.",
    sesiones: [
      { dia: 0, enfasis: 0, items: [[1, 1], [2, 1], [118, 1], [22, 2], [119, 2], [120, 2], [37, 2], [77, 2], [121, 3], [122, 1]] },
      { dia: 2, enfasis: 1, items: [[1, 1], [2, 1], [11, 3], [22, 2], [36, 2], [47, 5], [55, 5], [74, 2], [95, 2], [122, 1]] },
    ],
  },
];
