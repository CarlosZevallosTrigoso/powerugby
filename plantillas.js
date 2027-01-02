// Plantillas prearmadas. Cada ejercicio va como [número de ejercicio, series].
const PLANTILLAS_SESION = [
  {
    nombre: "Inicio A: aterrizar y arrancar",
    nota: "Nivel 1. Aprender a caer bien y primeras salidas.",
    enfasis: 0,
    items: [[1, 1], [2, 1], [4, 1], [8, 2], [9, 1], [10, 3], [21, 2], [22, 3], [46, 4], [47, 5], [74, 2], [78, 2], [86, 2], [95, 2], [110, 1], [111, 1], [112, 1]],
  },
  {
    nombre: "Inicio B: una pierna y frenado",
    nota: "Nivel 1. Equilibrio, saltos laterales con pausa y frenar con la cadera baja.",
    enfasis: 1,
    items: [[1, 1], [2, 1], [3, 1], [8, 2], [9, 1], [13, 4], [35, 2], [36, 2], [55, 5], [57, 2], [76, 2], [77, 2], [87, 2], [96, 2], [110, 1], [113, 1], [114, 1]],
  },
  {
    nombre: "Inicio C: coordinación y balón",
    nota: "Nivel 1. Pies rápidos, lanzamientos y pocos saltos.",
    enfasis: 2,
    items: [[1, 1], [2, 1], [4, 1], [6, 2], [9, 1], [14, 3], [16, 3], [23, 2], [49, 3], [65, 2], [67, 3], [74, 2], [80, 2], [88, 2], [96, 2], [111, 1], [112, 1], [115, 1]],
  },
  {
    nombre: "Potencia A: salto máximo y arranque",
    nota: "Nivel 2. Saltos a máxima intención y salidas desde el suelo.",
    enfasis: 0,
    items: [[1, 1], [2, 1], [4, 1], [8, 2], [9, 1], [12, 3], [24, 3], [25, 3], [50, 3], [53, 3], [51, 2], [75, 2], [83, 2], [90, 2], [95, 2], [110, 1], [111, 1], [112, 1]],
  },
  {
    nombre: "Potencia B: lateral y cambio de dirección",
    nota: "Nivel 2. Saltos laterales continuos, zigzag y amague.",
    enfasis: 1,
    items: [[1, 1], [2, 1], [3, 1], [8, 2], [9, 1], [15, 3], [38, 1], [39, 2], [61, 3], [62, 3], [77, 2], [78, 2], [87, 2], [100, 2], [110, 1], [113, 1], [114, 1]],
  },
  {
    nombre: "Sesión corta de 20 minutos",
    nota: "Nivel 1. Lo esencial cuando hay poco tiempo.",
    enfasis: 0,
    items: [[1, 1], [4, 1], [8, 2], [9, 1], [22, 3], [47, 4], [74, 2], [86, 2], [95, 2], [110, 1], [111, 1]],
  },
  {
    nombre: "En pareja",
    nota: "Nivel 1. Reacción, pases y trabajo compartido.",
    enfasis: 2,
    items: [[1, 1], [2, 1], [4, 1], [9, 1], [103, 4], [22, 3], [104, 5], [105, 3], [106, 3], [76, 2], [78, 2], [86, 2], [96, 2], [110, 1], [111, 1], [112, 1]],
  },
  {
    nombre: "Sin saltos: balón y fuerza",
    nota: "Nivel 1. Potencia con lanzamientos, sin impacto. Para días de piernas cargadas.",
    enfasis: 2,
    items: [[1, 1], [2, 1], [4, 1], [7, 1], [18, 3], [65, 3], [66, 3], [67, 3], [68, 3], [74, 3], [76, 2], [88, 2], [97, 2], [111, 1], [112, 1], [114, 1]],
  },
  {
    nombre: "Bajo impacto",
    nota: "Nivel 1. Aterrizajes, equilibrio y fuerza, casi sin saltos.",
    enfasis: 0,
    items: [[1, 1], [2, 1], [4, 1], [7, 1], [10, 3], [13, 3], [21, 2], [34, 2], [46, 4], [55, 4], [74, 2], [78, 2], [88, 2], [96, 2], [110, 1], [111, 1], [112, 1]],
  },
];

// Cada sesión va como [posición en PLANTILLAS_SESION, día (0 lunes ... 6 domingo)].
const PLANTILLAS_SEMANA = [
  { nombre: "Inicio, 3 sesiones", sesiones: [[0, 0], [1, 2], [2, 4]] },
  { nombre: "Inicio, 2 sesiones", sesiones: [[0, 1], [1, 4]] },
  { nombre: "Potencia, 3 sesiones", sesiones: [[3, 0], [4, 2], [2, 4]] },
  { nombre: "Potencia, 2 sesiones", sesiones: [[3, 1], [4, 4]] },
  { nombre: "Bajo impacto, 3 sesiones", sesiones: [[8, 0], [7, 2], [5, 4]] },
  { nombre: "En pareja, 2 sesiones", sesiones: [[6, 1], [0, 4]] },
];
