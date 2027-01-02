"use strict";

/* ---------- Ejercicios ---------- */

// Descanso entre series (segundos) y segundos por repetición, por bloque.
const DESCANSO = [10, 20, 45, 45, 35, 35, 40, 50, 30, 45, 30, 5];
const SEG_REP = [3, 2.5, 3, 3, 2.5, 2.5, 3, 4, 3, 8, 3, 3];
const BLOQUES_MOVIMIENTO = [1, 4, 5, 9, 10];
const B = { CAL: 0, COO: 1, S2: 2, S1: 3, ARR: 4, FRE: 5, BAL: 6, FUE: 7, TRO: 8, CIR: 9, PAR: 10, EST: 11 };
const POTENCIA = [B.S2, B.S1, B.ARR, B.FRE, B.BAL];
const DESPUES = [B.FUE, B.TRO, B.CIR];

function leerDosis(dosis, bloque, id) {
  let series = 1;
  let resto = dosis;
  const m = dosis.match(/^(\d+) × (.+)$/);
  if (m) {
    series = Number(m[1]);
    resto = m[2];
  }
  const n = parseInt(resto, 10);
  const lados = /pierna y dirección/.test(resto) ? 4 : /por (pierna|lado)/.test(resto) ? 2 : 1;
  let trabajo;
  let expandida = false;
  if (/minuto/.test(resto)) {
    trabajo = n * 60;
  } else if (/segundo/.test(resto)) {
    trabajo = n * lados;
  } else if (!m && /ronda/.test(resto)) {
    series = n;
    expandida = true;
    trabajo = 20;
  } else if (!m && (BLOQUES_MOVIMIENTO.includes(bloque) || /pasada|vuelta|idas/.test(resto))) {
    series = n;
    expandida = true;
    trabajo = 8 * lados;
  } else if (/pasada|vuelta|idas/.test(resto)) {
    trabajo = n * 8;
  } else {
    trabajo = n * lados * SEG_REP[bloque];
  }
  let saltos = 0;
  if (id in SALTOS_FIJOS) {
    saltos = SALTOS_FIJOS[id];
  } else if (bloque === B.S2 || bloque === B.S1) {
    saltos = /segundo/.test(resto) ? Math.round(trabajo * 1.5) : n * lados;
  }
  return {
    series,
    resto,
    expandida,
    unidad: resto.replace(/^\d+\s*/, ""),
    trabajo,
    saltos,
  };
}

const EJ = FILAS.map((f, i) => {
  const id = i + 1;
  const d = leerDosis(f[4], f[0], id);
  return {
    id,
    bloque: f[0],
    nombre: f[1],
    como: f[2],
    pasos: PASOS[i],
    efecto: f[3],
    dosis: f[4],
    nivel: f[5],
    impacto: f[6],
    material: f[7] ? f[7].split(", ") : [],
    seriesBase: d.series,
    resto: d.resto,
    expandida: d.expandida,
    unidad: d.unidad,
    trabajo: d.trabajo,
    saltosSerie: d.saltos,
  };
});
const porId = (id) => EJ[id - 1];

function textoDosis(e, series) {
  if (e.expandida) return `${series} ${e.unidad}`;
  if (series === 1) return e.resto;
  return `${series} × ${e.resto}`;
}
function minutosItem(it) {
  const e = porId(it.id);
  return (it.series * (e.trabajo + DESCANSO[e.bloque])) / 60 + 0.3;
}
function saltosItem(it) {
  return it.series * porId(it.id).saltosSerie;
}

/* ---------- Estado ---------- */

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const ENFASIS = ["Salto y arranque", "Una pierna y cambio de dirección", "Coordinación y potencia repetida"];
const NIVELES = ["Principiante", "Intermedio", "Avanzado"];
// Saltos por sesión: hasta "ok" es adecuado, hasta "max" es alto, por encima es demasiado.
const LIMITES = { 1: { ok: 80, max: 100, altos: 1 }, 2: { ok: 100, max: 120, altos: 3 }, 3: { ok: 120, max: 140, altos: 4 } };
const CLAVE = "powerugby-v1";

function sesionesDeBateria(n) {
  return BATERIAS[n].sesiones.map((s) => ({ dia: s.dia, enfasis: s.enfasis, items: s.items.map(([id, series]) => ({ id, series })) }));
}
const idsDeBateria = (n) => new Set(BATERIAS[n].sesiones.flatMap((s) => s.items.map(([id]) => id)));

function estadoInicial() {
  return {
    vista: "semana",
    perfilActivo: 0,
    perfiles: [
      { nombre: "Persona 1", nivel: 1, bajo: false },
      { nombre: "Persona 2", nivel: 1, bajo: true },
    ],
    tope: 40,
    balonMax: 1,
    material: MATERIALES.slice(),
    bateria: 0,
    semana: sesionesDeBateria(0),
    filtro: { texto: "", bateria: "0", bloque: "", nivel: "", impacto: "", material: "" },
    abiertos: {},
  };
}

let S = estadoInicial();
try {
  const guardado = JSON.parse(localStorage.getItem(CLAVE));
  if (guardado && Array.isArray(guardado.semana)) {
    const base = estadoInicial();
    S = Object.assign(base, guardado, { filtro: Object.assign(base.filtro, guardado.filtro, guardado.bateria === undefined ? { bateria: "0" } : {}) });
    S.semana.forEach((s) => {
      s.items = s.items.filter((it) => porId(it.id));
    });
  }
} catch (err) {
  /* sin datos guardados */
}
function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(S));
  } catch (err) {
    /* almacenamiento no disponible */
  }
}

const perfil = () => S.perfiles[S.perfilActivo];
function limites(p) {
  const l = LIMITES[p.nivel];
  const f = p.bajo ? 0.5 : 1;
  return { ok: Math.round(l.ok * f), max: Math.round(l.max * f), altos: Math.max(1, Math.floor(l.altos * f)) };
}
const tieneMaterial = (e) => e.material.every((m) => S.material.includes(m));
const BALON = "Balón medicinal";
const usaBalon = (s) => s.items.some((it) => porId(it.id).material.includes(BALON));
const plantillaConBalon = (p) => p.items.some(([id]) => porId(id).material.includes(BALON));

/* ---------- Evaluación ---------- */

function lista(nombres) {
  const u = [...new Set(nombres)];
  if (u.length <= 1) return u.join("");
  return u.slice(0, -1).join(", ") + " y " + u[u.length - 1];
}

function evaluarSesion(s) {
  const p = perfil();
  const lim = limites(p);
  const ejs = s.items.map((it) => porId(it.id));
  const min = s.items.reduce((a, it) => a + minutosItem(it), 0);
  const saltos = s.items.reduce((a, it) => a + saltosItem(it), 0);
  const altos = ejs.filter((e) => e.impacto === 2);
  const avisos = [];
  const r = { min, saltos, altos: altos.length, avisos, estadoSaltos: "ok", estadoMin: "ok" };
  if (!s.items.length) return r;

  if (min > S.tope + 0.5) {
    r.estadoMin = "rojo";
    avisos.push(["rojo", `Dura unos ${Math.round(min)} minutos y el tope es ${S.tope}. Sobran unos ${Math.round(min - S.tope)}: quita un ejercicio o baja series.`]);
  }
  if (saltos > lim.max) {
    r.estadoSaltos = "rojo";
    avisos.push(["rojo", `Demasiados saltos: ${saltos}, y el máximo orientativo para este perfil es ${lim.max}. Baja series en los bloques de saltos.`]);
  } else if (saltos > lim.ok) {
    r.estadoSaltos = "ambar";
    avisos.push(["ambar", `Volumen de saltos alto: ${saltos}. Lo adecuado para este perfil es hasta ${lim.ok}.`]);
  }
  if (altos.length > lim.altos) {
    avisos.push(["ambar", `Hay ${altos.length} ejercicios de impacto alto y lo razonable para este perfil es ${lim.altos}: ${lista(altos.map((e) => e.nombre))}.`]);
  }
  const dificiles = ejs.filter((e) => e.nivel > p.nivel);
  if (dificiles.length) {
    avisos.push(["ambar", `Por encima del nivel de este perfil: ${lista(dificiles.map((e) => e.nombre))}.`]);
  }
  const sinMaterial = ejs.filter((e) => !tieneMaterial(e));
  if (sinMaterial.length) {
    avisos.push(["ambar", `Falta material para: ${lista(sinMaterial.map((e) => e.nombre))}.`]);
  }

  // Orden
  const bloques = ejs.map((e) => e.bloque);
  if (bloques[0] !== B.CAL) {
    avisos.push(["ambar", "La sesión no empieza con calentamiento."]);
  }
  const ultimaPotencia = Math.max(...bloques.map((b, i) => (POTENCIA.includes(b) ? i : -1)));
  const antes = ejs.filter((e, i) => DESPUES.includes(e.bloque) && i < ultimaPotencia);
  if (antes.length) {
    avisos.push(["ambar", `Saltos, arranques y lanzamientos se hacen sin fatiga. Pasa al final: ${lista(antes.map((e) => e.nombre))}.`]);
  }
  const primerEst = bloques.indexOf(B.EST);
  if (primerEst === -1) {
    avisos.push(["info", "No hay estiramientos al final."]);
  } else if (bloques.slice(primerEst).some((b) => b !== B.EST)) {
    avisos.push(["ambar", "Los estiramientos sostenidos van al final; antes del trabajo restan algo de potencia."]);
  }
  const fuerza = bloques.filter((b) => b === B.FUE).length;
  if (fuerza < 1) {
    avisos.push(["info", "No hay ningún ejercicio de fuerza de piernas."]);
  }
  if (!bloques.some((b) => POTENCIA.includes(b))) {
    avisos.push(["info", "No hay trabajo de potencia: ni saltos, ni arranques, ni lanzamientos."]);
  }
  const repetidos = ejs.filter((e, i) => ejs.findIndex((x) => x.id === e.id) !== i);
  if (repetidos.length) {
    avisos.push(["info", `Repetido en la misma sesión: ${lista(repetidos.map((e) => e.nombre))}.`]);
  }
  if (min < 20) {
    avisos.push(["info", `Dura unos ${Math.round(min)} minutos; hay margen hasta ${S.tope}.`]);
  }
  return r;
}

function evaluarSemana() {
  const lim = limites(perfil());
  const sesiones = S.semana.map((s, i) => ({ s, i, ev: evaluarSesion(s) })).filter((x) => x.s.items.length);
  const avisos = [];
  if (!sesiones.length) return { avisos, sesiones };

  // Descanso entre sesiones con saltos
  const cargadas = sesiones.filter((x) => x.ev.saltos > lim.ok * 0.4 || x.ev.altos > 0);
  const vistos = new Set();
  for (const a of cargadas) {
    for (const b of cargadas) {
      if (a.i >= b.i) continue;
      const d = Math.abs(a.s.dia - b.s.dia);
      const clave = `${a.i}-${b.i}`;
      if (vistos.has(clave)) continue;
      if (d === 0) {
        vistos.add(clave);
        avisos.push(["rojo", `Las sesiones ${a.i + 1} y ${b.i + 1} caen el mismo día.`]);
      } else if (d === 1 || d === 6) {
        vistos.add(clave);
        avisos.push(["ambar", `Las sesiones ${a.i + 1} y ${b.i + 1} tienen saltos y van en días seguidos. Conviene dejar al menos un día libre entre ellas.`]);
      }
    }
  }

  // Volumen semanal y reparto
  const total = sesiones.reduce((a, x) => a + x.ev.saltos, 0);
  if (sesiones.length > 1) {
    if (total > lim.ok * sesiones.length) {
      avisos.push(["ambar", `Saltos de la semana: ${total}. Supera lo adecuado para ${sesiones.length} sesiones (${lim.ok * sesiones.length}).`]);
    }
    const orden = sesiones.slice().sort((a, b) => b.ev.saltos - a.ev.saltos);
    const mayor = orden[0];
    const menor = orden[orden.length - 1];
    if (mayor.ev.saltos > lim.ok * 0.6 && mayor.ev.saltos > 2 * menor.ev.saltos + 10) {
      avisos.push(["info", `Los saltos están mal repartidos: ${mayor.ev.saltos} en la sesión ${mayor.i + 1} y ${menor.ev.saltos} en la ${menor.i + 1}. Pasa un ejercicio de saltos de una a otra.`]);
    }
    const tiempos = sesiones.map((x) => x.ev.min);
    if (Math.max(...tiempos) - Math.min(...tiempos) > 12) {
      avisos.push(["info", "Las sesiones duran muy distinto entre sí (más de 12 minutos de diferencia)."]);
    }
  }

  // Sesiones que necesitan balón
  const conBalon = sesiones.filter((x) => usaBalon(x.s));
  if (conBalon.length > S.balonMax) {
    avisos.push(["ambar", `El balón hace falta en ${conBalon.length} sesiones (${lista(conBalon.map((x) => String(x.i + 1)))}) y el máximo elegido es ${S.balonMax} por semana.`]);
  }

  // Cobertura de la semana
  const presentes = new Set(sesiones.flatMap((x) => x.s.items.map((it) => porId(it.id).bloque)));
  const grupos = [
    ["saltos", [B.S2, B.S1]],
    ["arranque o carrera corta", [B.ARR, B.FRE, B.CIR]],
    ["fuerza de piernas", [B.FUE]],
  ];
  const faltan = grupos.filter(([, bs]) => !bs.some((b) => presentes.has(b))).map(([n]) => n);
  if (faltan.length) {
    avisos.push(["info", `En toda la semana no aparece: ${lista(faltan)}.`]);
  }

  // Fuerza de piernas semanal
  const seriesFuerza = sesiones.reduce((a, x) => a + x.s.items.filter((it) => porId(it.id).bloque === B.FUE).reduce((c, it) => c + it.series, 0), 0);
  if (seriesFuerza < 2 * sesiones.length) {
    avisos.push(["info", `Fuerza de piernas: ${seriesFuerza} series en la semana. Conviene llegar al menos a ${2 * sesiones.length}.`]);
  }

  // Variedad
  if (sesiones.length > 1) {
    const principales = (x) => x.s.items.map((it) => porId(it.id)).filter((e) => e.bloque !== B.CAL && e.bloque !== B.EST).map((e) => e.id);
    const enTodas = principales(sesiones[0]).filter((id) => sesiones.every((x) => principales(x).includes(id)));
    if (enTodas.length > 2) {
      avisos.push(["info", `Se repiten en todas las sesiones: ${lista(enTodas.map((id) => porId(id).nombre))}. Cambiar alguno da un estímulo más variado.`]);
    }
    const enf = sesiones.map((x) => x.s.enfasis);
    if (new Set(enf).size === 1) {
      avisos.push(["info", "Todas las sesiones tienen el mismo énfasis."]);
    }
  }
  if (sesiones.length < 2) {
    avisos.push(["info", "Solo hay una sesión con ejercicios. La semana se evalúa mejor con dos o tres."]);
  }
  return { avisos, sesiones, total, seriesFuerza };
}

/* ---------- Generador ---------- */

const ESQUEMAS = [
  [[B.COO, 1], [B.S2, 2], [B.ARR, 2], [B.BAL, 1], [B.FUE, 2], [B.TRO, 1], [B.CIR, 1]],
  [[B.COO, 1], [B.S1, 2], [B.FRE, 2], [B.BAL, 1], [B.FUE, 2], [B.TRO, 1], [B.CIR, 1]],
  [[B.COO, 2], [B.S2, 1], [B.S1, 1], [B.ARR, 1], [B.BAL, 1], [B.FUE, 2], [B.TRO, 1], [B.CIR, 2]],
];
const CALENTAMIENTO = [1, 2, 4, 8, 9];
const ESTIRAMIENTOS = [110, 111, 112, 113];

function elegir(bloque, n, usados, sinBalon) {
  const p = perfil();
  let cand = EJ.filter((e) => e.bloque === bloque && e.nivel <= p.nivel && tieneMaterial(e) && !(sinBalon && e.material.includes(BALON)));
  if (p.bajo) {
    const suaves = cand.filter((e) => e.impacto < 2);
    if (suaves.length) cand = suaves;
  }
  cand = cand
    .map((e) => ({ e, r: Math.random() + (usados.has(e.id) ? 10 : 0) }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.e);
  const out = cand.slice(0, n);
  out.forEach((e) => usados.add(e.id));
  return out;
}

function generarSesion(s, usados, sinBalon) {
  const lim = limites(perfil());
  let items = [];
  CALENTAMIENTO.forEach((id) => items.push({ id, series: porId(id).seriesBase }));
  ESQUEMAS[s.enfasis].forEach(([b, n]) => {
    elegir(b, n, usados, sinBalon).forEach((e) => items.push({ id: e.id, series: e.seriesBase }));
  });
  ESTIRAMIENTOS.filter((id) => tieneMaterial(porId(id))).forEach((id) => items.push({ id, series: 1 }));

  const total = () => items.reduce((a, it) => a + minutosItem(it), 0);
  const saltos = () => items.reduce((a, it) => a + saltosItem(it), 0);
  const esSalto = (it) => porId(it.id).saltosSerie > 0 && porId(it.id).bloque !== B.CAL;
  const quitarUno = (bloque, minimo) => {
    const delBloque = items.filter((it) => porId(it.id).bloque === bloque);
    if (delBloque.length <= minimo) return false;
    items.splice(items.lastIndexOf(delBloque[delBloque.length - 1]), 1);
    return true;
  };

  // Ajuste de saltos
  let vueltas = 0;
  while (saltos() > lim.ok && vueltas++ < 40) {
    const cand = items.filter((it) => esSalto(it) && it.series > 2).sort((a, b) => saltosItem(b) - saltosItem(a));
    if (cand.length) {
      cand[0].series -= 1;
    } else {
      const deSalto = items.filter(esSalto).sort((a, b) => saltosItem(b) - saltosItem(a));
      if (deSalto.length <= 1) break;
      items.splice(items.indexOf(deSalto[0]), 1);
    }
  }
  // Ajuste de tiempo
  const bajarSeries = (bloques) => () => {
    const largos = items.filter((it) => it.series > 2 && bloques.includes(porId(it.id).bloque));
    if (!largos.length) return false;
    largos.forEach((it) => (it.series -= 1));
    return true;
  };
  const pasos = [
    bajarSeries([B.FUE, B.TRO]),
    () => quitarUno(B.CIR, 1),
    bajarSeries([B.CIR, B.BAL]),
    () => quitarUno(B.COO, 1),
    () => quitarUno(B.EST, 3),
    () => quitarUno(B.BAL, 0),
    () => quitarUno(B.ARR, 1) || quitarUno(B.FRE, 1) || quitarUno(B.S2, 1) || quitarUno(B.S1, 1),
    () => quitarUno(B.COO, 0),
    () => quitarUno(B.TRO, 0),
    () => quitarUno(B.CIR, 0),
  ];
  for (const paso of pasos) {
    if (total() <= S.tope) break;
    paso();
  }
  s.items = items;
}

function cargarPlantilla(s, n) {
  const p = PLANTILLAS_SESION[n];
  s.enfasis = p.enfasis;
  s.items = p.items.map(([id, series]) => ({ id, series }));
}

function cargarSemana(n) {
  S.semana = PLANTILLAS_SEMANA[n].sesiones.map(([p, dia]) => {
    const s = { dia, enfasis: 0, items: [] };
    cargarPlantilla(s, p);
    return s;
  });
}

function generarSemana() {
  const usados = new Set();
  const libres = [0, 1, 2];
  // El balón solo entra en las últimas sesiones, hasta el máximo elegido en Ajustes.
  S.semana.forEach((s, i) => {
    s.enfasis = libres[i % 3];
    generarSesion(s, usados, i < S.semana.length - S.balonMax);
  });
}

/* ---------- Vistas ---------- */

const $ = (sel) => document.querySelector(sel);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const opciones = (arr, sel, vacio) =>
  (vacio !== undefined ? `<option value="">${vacio}</option>` : "") +
  arr.map((t, i) => `<option value="${i}" ${String(sel) === String(i) ? "selected" : ""}>${esc(t)}</option>`).join("");
const ICONO = { rojo: "Demasiado", ambar: "Atención", info: "Sugerencia", verde: "Bien" };

function htmlAvisos(avisos, vacio) {
  if (!avisos.length) return vacio ? `<ul class="avisos"><li class="verde"><b>${ICONO.verde}</b> ${vacio}</li></ul>` : "";
  const orden = { rojo: 0, ambar: 1, info: 2 };
  return (
    `<ul class="avisos">` +
    avisos
      .slice()
      .sort((a, b) => orden[a[0]] - orden[b[0]])
      .map(([t, txt]) => `<li class="${t}"><b>${ICONO[t]}</b> ${esc(txt)}</li>`)
      .join("") +
    `</ul>`
  );
}

function htmlFicha(e) {
  return `<div class="ficha">
    <p><b>Posición inicial.</b> ${esc(e.pasos[0])}</p>
    <p><b>Movimiento.</b> ${esc(e.pasos[1])}</p>
    <p><b>Clave.</b> ${esc(e.pasos[2])}</p>
    <p><b>Para qué sirve.</b> ${esc(e.efecto)}</p>
    <p class="meta">Dosis orientativa: ${esc(e.dosis)} · Nivel ${e.nivel} · Impacto ${IMPACTOS[e.impacto].toLowerCase()}${e.material.length ? " · " + esc(e.material.join(", ")) : ""}</p>
  </div>`;
}

function selectorPerfil() {
  return `<div class="perfil-bar">
    <label>Evaluar para
      <select data-cambio="perfil">${opciones(S.perfiles.map((p) => p.nombre), S.perfilActivo)}</select>
    </label>
    <span class="meta">${NIVELES[perfil().nivel - 1]}${perfil().bajo ? ", bajo impacto" : ""} · hasta ${limites(perfil()).ok} saltos por sesión</span>
  </div>`;
}

function vistaSemana() {
  const sem = evaluarSemana();
  const hay = sem.sesiones.length > 0;
  const graves = sem.sesiones.some((x) => x.ev.avisos.some((a) => a[0] === "rojo"));
  let h = selectorPerfil();
  h += `<section class="panel">
    <div class="fila-titulo"><h2>Semana</h2>
      <div class="acciones">
        <button data-accion="generar-semana" class="principal">Generar semana</button>
        <button data-accion="pdf">PDF para imprimir</button>
        <button data-accion="jpg">Imagen JPG</button>
        <button data-accion="copiar">Copiar como texto</button>
      </div>
    </div>`;
  h += `<div class="bateria">
    <label>Batería <select data-cambio="bateria">${opciones(BATERIAS.map((b) => `${b.nombre} · ${b.semanas.toLowerCase()}`), S.bateria)}</select></label>
    <button data-accion="cargar-bateria">Cargar sus sesiones</button>
    <p class="meta">${esc(BATERIAS[S.bateria].nota)}</p>
  </div>
  <div class="controles">
    <label>Plantilla de semana <select data-cambio="plantilla-semana">${opciones(PLANTILLAS_SEMANA.map((p) => { const n = p.sesiones.filter(([i]) => plantillaConBalon(PLANTILLAS_SESION[i])).length; return `${p.nombre} · ${n ? n + " con balón" : "sin balón"}`; }), "", "Elegir…")}</select></label>
  </div>`;
  if (hay) {
    h += `<table class="resumen"><thead><tr><th>Sesión</th><th>Día</th><th>Minutos</th><th>Saltos</th><th>Impacto alto</th><th>Balón</th></tr></thead><tbody>`;
    sem.sesiones.forEach((x) => {
      h += `<tr><td>${x.i + 1}</td><td>${DIAS[x.s.dia]}</td><td class="${x.ev.estadoMin}">${Math.round(x.ev.min)}</td><td class="${x.ev.estadoSaltos}">${x.ev.saltos}</td><td>${x.ev.altos}</td><td>${usaBalon(x.s) ? "Sí" : "No"}</td></tr>`;
    });
    h += `<tr class="total"><td colspan="2">Total</td><td>${Math.round(sem.sesiones.reduce((a, x) => a + x.ev.min, 0))}</td><td>${sem.total}</td><td>${sem.sesiones.reduce((a, x) => a + x.ev.altos, 0)}</td><td>${sem.sesiones.filter((x) => usaBalon(x.s)).length}</td></tr></tbody></table>`;
    h += `<h3>Evaluación entre sesiones</h3>`;
    h += htmlAvisos(sem.avisos, graves ? "Entre sesiones no hay conflictos; revisa los avisos de cada sesión." : "La semana está equilibrada: descansos, reparto y cobertura correctos.");
  } else {
    h += `<p class="vacio">Todavía no hay sesiones. Elige una plantilla de semana, pulsa «Generar semana» para una propuesta al azar, o añade ejercicios desde la enciclopedia.</p>`;
  }
  h += `</section>`;

  S.semana.forEach((s, i) => {
    const ev = evaluarSesion(s);
    h += `<section class="panel sesion">
      <div class="fila-titulo"><h2>Sesión ${i + 1}</h2>
        <div class="acciones">
          <button data-accion="generar" data-s="${i}">Generar</button>
          <button data-accion="anadir" data-s="${i}">Añadir ejercicio</button>
          <button data-accion="vaciar" data-s="${i}">Vaciar</button>
          ${S.semana.length > 1 ? `<button data-accion="quitar-sesion" data-s="${i}" title="Quitar la sesión">Quitar</button>` : ""}
        </div>
      </div>
      <div class="controles">
        <label>Día <select data-cambio="dia" data-s="${i}">${opciones(DIAS, s.dia)}</select></label>
        <label>Énfasis <select data-cambio="enfasis" data-s="${i}">${opciones(ENFASIS, s.enfasis)}</select></label>
        <label>Plantilla <select data-cambio="plantilla" data-s="${i}">${opciones(PLANTILLAS_SESION.map((p) => p.nombre + (plantillaConBalon(p) ? " · con balón" : "")), "", "Cargar…")}</select></label>
      </div>`;
    if (s.items.length) {
      h += `<div class="chips">
        <span class="chip ${ev.estadoMin}">${Math.round(ev.min)} min de ${S.tope}</span>
        <span class="chip ${ev.estadoSaltos}">${ev.saltos} saltos</span>
        <span class="chip">${ev.altos} de impacto alto</span>
        <span class="chip">${s.items.length} ejercicios</span>
        <span class="chip">${usaBalon(s) ? "con balón" : "sin balón"}</span>
      </div>`;
      h += htmlAvisos(ev.avisos, "Sesión dentro de los límites y en buen orden.");
      h += `<ol class="items">`;
      s.items.forEach((it, k) => {
        const e = porId(it.id);
        const abierto = S.abiertos[`${i}-${k}`];
        h += `<li>
          <div class="item">
            <button class="nombre" data-accion="abrir" data-s="${i}" data-k="${k}" aria-expanded="${abierto ? "true" : "false"}">
              <span class="tag b${e.bloque}">${BLOQUES[e.bloque]}</span>
              <span>${esc(e.nombre)}</span>
              ${e.impacto === 2 ? `<span class="alto">impacto alto</span>` : ""}
            </button>
            <div class="dosis">
              <button data-accion="menos" data-s="${i}" data-k="${k}" aria-label="Una serie menos">−</button>
              <span>${esc(textoDosis(e, it.series))}</span>
              <button data-accion="mas" data-s="${i}" data-k="${k}" aria-label="Una serie más">+</button>
            </div>
            <div class="mover">
              <button data-accion="subir" data-s="${i}" data-k="${k}" aria-label="Subir" ${k === 0 ? "disabled" : ""}>↑</button>
              <button data-accion="bajar" data-s="${i}" data-k="${k}" aria-label="Bajar" ${k === s.items.length - 1 ? "disabled" : ""}>↓</button>
              <button data-accion="cambiar" data-s="${i}" data-k="${k}" title="Cambiar por otro del mismo bloque">⟳</button>
              <button data-accion="borrar" data-s="${i}" data-k="${k}" aria-label="Quitar">✕</button>
            </div>
          </div>
          ${abierto ? htmlFicha(e) : ""}
        </li>`;
      });
      h += `</ol>`;
    } else {
      h += `<p class="vacio">Sesión vacía.</p>`;
    }
    h += `</section>`;
  });
  if (S.semana.length < 4) {
    h += `<button data-accion="nueva-sesion" class="ancho">Añadir sesión</button>`;
  }
  return h;
}

function vistaEnciclopedia() {
  const f = S.filtro;
  const txt = f.texto.trim().toLowerCase();
  const enBateria = f.bateria === "" ? null : idsDeBateria(Number(f.bateria));
  const res = EJ.filter(
    (e) =>
      (!enBateria || enBateria.has(e.id)) &&
      (f.bloque === "" || e.bloque === Number(f.bloque)) &&
      (f.nivel === "" || e.nivel === Number(f.nivel) + 1) &&
      (f.impacto === "" || e.impacto === Number(f.impacto)) &&
      (f.material === "" || (f.material === "0" ? e.material.length === 0 : e.material.includes(MATERIALES[Number(f.material) - 1]))) &&
      (!txt || (e.nombre + " " + e.pasos.join(" ") + " " + e.efecto).toLowerCase().includes(txt))
  ).sort((a, b) => a.bloque - b.bloque || a.nivel - b.nivel);
  let h = `<section class="panel">
    <div class="fila-titulo"><h2>Enciclopedia</h2><span class="meta" id="cuenta">${res.length} de ${EJ.length} ejercicios</span></div>
    <div class="filtros">
      <input type="search" placeholder="Buscar por nombre o efecto" value="${esc(f.texto)}" data-filtro="texto" aria-label="Buscar">
      <select data-filtro="bateria" aria-label="Batería">${opciones(BATERIAS.map((b) => `Solo ${b.nombre.toLowerCase()}`), f.bateria, "Toda la enciclopedia")}</select>
      <select data-filtro="bloque" aria-label="Bloque">${opciones(BLOQUES, f.bloque, "Todos los bloques")}</select>
      <select data-filtro="nivel" aria-label="Nivel">${opciones(["Nivel 1", "Nivel 2", "Nivel 3"], f.nivel, "Todos los niveles")}</select>
      <select data-filtro="impacto" aria-label="Impacto">${opciones(IMPACTOS.map((x) => "Impacto " + x.toLowerCase()), f.impacto, "Cualquier impacto")}</select>
      <select data-filtro="material" aria-label="Material">${opciones(["Sin material"].concat(MATERIALES), f.material, "Cualquier material")}</select>
    </div>
  </section>
  <div id="lista">${htmlLista(res)}</div>`;
  return h;
}

function htmlLista(res) {
  if (!res.length) return `<p class="vacio">Ningún ejercicio coincide con los filtros.</p>`;
  return res
    .map(
      (e) => `<article class="panel ej">
      <h3><span class="tag b${e.bloque}">${BLOQUES[e.bloque]}</span> ${esc(e.nombre)} ${e.impacto === 2 ? `<span class="alto">impacto alto</span>` : ""}</h3>
      ${htmlFicha(e)}
      <div class="acciones">${S.semana.map((s, i) => `<button data-accion="sumar" data-s="${i}" data-id="${e.id}">+ Sesión ${i + 1}</button>`).join("")}</div>
    </article>`
    )
    .join("");
}

function vistaAjustes() {
  let h = `<section class="panel"><h2>Perfiles</h2>
    <p class="meta">La semana es la misma para los dos; cambia el límite con el que se evalúa. Los nombres se guardan solo en este dispositivo.</p>`;
  S.perfiles.forEach((p, i) => {
    const l = limites(p);
    h += `<div class="perfil">
      <label>Nombre <input type="text" value="${esc(p.nombre)}" data-perfil="nombre" data-p="${i}" maxlength="20"></label>
      <label>Nivel <select data-perfil="nivel" data-p="${i}">${opciones(NIVELES, p.nivel - 1)}</select></label>
      <label class="check"><input type="checkbox" data-perfil="bajo" data-p="${i}" ${p.bajo ? "checked" : ""}> Bajo impacto (mitad de saltos)</label>
      <p class="meta">Saltos por sesión: adecuado hasta ${l.ok}, demasiado por encima de ${l.max}. Ejercicios de impacto alto por sesión: ${l.altos}.</p>
    </div>`;
  });
  h += `</section>
  <section class="panel"><h2>Sesión</h2>
    <label>Tope de minutos por sesión <select data-cambio="tope">${[30, 35, 40, 45].map((m) => `<option ${m === S.tope ? "selected" : ""}>${m}</option>`).join("")}</select></label>
    <label>Sesiones con balón por semana, como máximo <select data-cambio="balonMax">${[0, 1, 2, 3, 4].map((m) => `<option ${m === S.balonMax ? "selected" : ""}>${m}</option>`).join("")}</select></label>
    <h3>Material disponible</h3>
    <div class="checks">${MATERIALES.map((m, i) => `<label class="check"><input type="checkbox" data-material="${i}" ${S.material.includes(m) ? "checked" : ""}> ${m}</label>`).join("")}</div>
  </section>
  <section class="panel"><h2>Cómo se calcula</h2>
    <ul class="notas">
      <li><b>Saltos.</b> Se cuentan los contactos con el suelo de cada ejercicio de salto. Los límites por sesión (80 a 100 en principiantes, 100 a 120 en intermedios, 120 a 140 en avanzados) son los rangos que usan las guías de preparación física. Son orientación de entrenadores, no cifras exactas demostradas en ensayos.</li>
      <li><b>Bajo impacto.</b> Reduce esos límites a la mitad. Es la opción prudente con más peso corporal, tras un tiempo sin entrenar o si las articulaciones lo piden.</li>
      <li><b>Minutos.</b> Estimación a partir de las series, el tiempo de trabajo y un descanso típico por bloque. El tiempo real varía.</li>
      <li><b>Orden.</b> Saltos, arranques y lanzamientos van antes que la fuerza y los circuitos, porque la potencia se entrena sin fatiga.</li>
      <li><b>Entre sesiones.</b> Se revisa que haya al menos un día libre entre sesiones con saltos, el reparto de saltos, qué bloques faltan en la semana y las series de fuerza de piernas.</li>
      <li><b>Cuándo parar.</b> Dolor articular o agudo, mareo, dolor en el pecho o falta de aire desproporcionada. Eso se consulta con un médico; la aplicación no lo evalúa.</li>
    </ul>
    <button data-accion="reiniciar">Borrar todo y empezar de cero</button>
  </section>`;
  return h;
}

function pintar() {
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("activa", b.dataset.vista === S.vista));
  const main = $("#app");
  main.innerHTML = S.vista === "semana" ? vistaSemana() : S.vista === "enciclopedia" ? vistaEnciclopedia() : vistaAjustes();
  guardar();
}

function aviso(txt) {
  const t = $("#toast");
  t.textContent = txt;
  t.classList.add("ver");
  clearTimeout(aviso.t);
  aviso.t = setTimeout(() => t.classList.remove("ver"), 2200);
}

function semanaComoTexto() {
  return S.semana
    .filter((s) => s.items.length)
    .map((s) => {
      const ev = evaluarSesion(s);
      const lineas = s.items.map((it, k) => `${k + 1}. ${porId(it.id).nombre}: ${textoDosis(porId(it.id), it.series)}`);
      return `${DIAS[s.dia]} · ${ENFASIS[s.enfasis]} (${Math.round(ev.min)} min, ${ev.saltos} saltos)\n${lineas.join("\n")}`;
    })
    .join("\n\n");
}

/* ---------- Exportar ---------- */

function sesionesConDatos() {
  return S.semana.map((s, i) => ({ s, i, ev: evaluarSesion(s) })).filter((x) => x.s.items.length);
}

// Hoja para imprimir o guardar como PDF desde el diálogo de impresión.
function hojaHTML() {
  return (
    `<h1>Powerugby: semana de entrenamiento</h1>` +
    sesionesConDatos()
      .map(
        ({ s, i, ev }) => `<section>
      <h2>Sesión ${i + 1} · ${DIAS[s.dia]} · ${ENFASIS[s.enfasis]}</h2>
      <p class="meta">${Math.round(ev.min)} minutos aproximados · ${ev.saltos} saltos · ${s.items.length} ejercicios</p>
      <table><thead><tr><th>N.º</th><th>Ejercicio</th><th>Dosis</th><th>Cómo se hace</th></tr></thead><tbody>
      ${s.items
        .map((it, k) => {
          const e = porId(it.id);
          return `<tr><td>${k + 1}</td><td><b>${esc(e.nombre)}</b><br><span class="bl">${BLOQUES[e.bloque]}</span></td><td>${esc(textoDosis(e, it.series))}</td><td>${esc(e.pasos[0])} ${esc(e.pasos[1])} <i>${esc(e.pasos[2])}</i></td></tr>`;
        })
        .join("")}
      </tbody></table></section>`
      )
      .join("")
  );
}

// Imagen JPG de la semana, dibujada en un lienzo vertical pensado para el teléfono.
function exportarJPG() {
  const W = 1080;
  const M = 56;
  const FUENTE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const lienzo = document.createElement("canvas");
  const c = lienzo.getContext("2d");
  const partir = (texto, ancho) => {
    const lineas = [];
    let actual = "";
    texto.split(" ").forEach((p) => {
      const prueba = actual ? actual + " " + p : p;
      if (c.measureText(prueba).width > ancho && actual) {
        lineas.push(actual);
        actual = p;
      } else {
        actual = prueba;
      }
    });
    if (actual) lineas.push(actual);
    return lineas;
  };
  // Se recorre dos veces: la primera mide el alto y la segunda dibuja.
  const trazar = (dibujar) => {
    let y = M;
    const texto = (t, x, tam, color, peso, alinear) => {
      if (!dibujar) return;
      c.font = `${peso || 400} ${tam}px ${FUENTE}`;
      c.fillStyle = color;
      c.textAlign = alinear || "left";
      c.textBaseline = "top";
      c.fillText(t, x, y);
    };
    texto("Powerugby", M, 54, "#14532d", 700);
    y += 70;
    texto("Semana de entrenamiento: potencia y velocidad", M, 28, "#5b6663");
    y += 60;
    sesionesConDatos().forEach(({ s, i, ev }) => {
      if (dibujar) {
        c.fillStyle = "#14532d";
        c.fillRect(M, y, W - 2 * M, 64);
      }
      y += 14;
      texto(`Sesión ${i + 1} · ${DIAS[s.dia]}`, M + 20, 32, "#ffffff", 700);
      texto(`${Math.round(ev.min)} min · ${ev.saltos} saltos`, W - M - 20, 26, "#ffffff", 400, "right");
      y += 62;
      texto(ENFASIS[s.enfasis], M, 26, "#5b6663");
      y += 44;
      let bloque = -1;
      s.items.forEach((it, k) => {
        const e = porId(it.id);
        if (e.bloque !== bloque) {
          bloque = e.bloque;
          y += 10;
          texto(BLOQUES[bloque].toUpperCase(), M, 20, "#14532d", 700);
          y += 32;
        }
        const dosis = textoDosis(e, it.series);
        c.font = `400 26px ${FUENTE}`;
        const anchoDosis = c.measureText(dosis).width;
        c.font = `400 28px ${FUENTE}`;
        const lineas = partir(`${k + 1}. ${e.nombre}`, W - 2 * M - anchoDosis - 30);
        texto(dosis, W - M, 26, "#1c2321", 600, "right");
        lineas.forEach((l) => {
          texto(l, M, 28, "#1c2321");
          y += 38;
        });
        if (dibujar) {
          c.fillStyle = "#dde1dc";
          c.fillRect(M, y + 2, W - 2 * M, 1);
        }
        y += 10;
      });
      y += 40;
    });
    return y + M - 40;
  };
  lienzo.width = W;
  lienzo.height = 10;
  const alto = trazar(false);
  lienzo.height = alto;
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, W, alto);
  trazar(true);
  lienzo.toBlob(
    (blob) => {
      if (!blob) return aviso("No se pudo crear la imagen.");
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(blob);
      enlace.download = "powerugby-semana.jpg";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 2000);
      aviso("Imagen descargada.");
    },
    "image/jpeg",
    0.92
  );
}

/* ---------- Eventos ---------- */

document.addEventListener("click", (ev) => {
  const nav = ev.target.closest("nav button");
  if (nav) {
    S.vista = nav.dataset.vista;
    pintar();
    window.scrollTo(0, 0);
    return;
  }
  const b = ev.target.closest("[data-accion]");
  if (!b) return;
  const a = b.dataset.accion;
  const s = S.semana[Number(b.dataset.s)];
  const k = Number(b.dataset.k);
  if (a === "generar-semana") {
    if (S.semana.some((x) => x.items.length) && !confirm("Se reemplazan las sesiones actuales. ¿Continuar?")) return;
    generarSemana();
    S.abiertos = {};
  } else if (a === "cargar-bateria") {
    if (S.semana.some((x) => x.items.length) && !confirm("Se reemplazan las sesiones actuales por las de la batería. ¿Continuar?")) return;
    S.semana = sesionesDeBateria(S.bateria);
    S.filtro.bateria = String(S.bateria);
    S.abiertos = {};
  } else if (a === "generar") {
    const usados = new Set(S.semana.filter((x) => x !== s).flatMap((x) => x.items.map((it) => it.id)));
    const otrasConBalon = S.semana.filter((x) => x !== s && usaBalon(x)).length;
    generarSesion(s, usados, otrasConBalon >= S.balonMax);
    S.abiertos = {};
  } else if (a === "vaciar") {
    s.items = [];
  } else if (a === "quitar-sesion") {
    if (s.items.length && !confirm("¿Quitar esta sesión con sus ejercicios?")) return;
    S.semana.splice(Number(b.dataset.s), 1);
    S.abiertos = {};
  } else if (a === "nueva-sesion") {
    const usadosDias = S.semana.map((x) => x.dia);
    const dia = [0, 2, 4, 5, 1, 3, 6].find((d) => !usadosDias.includes(d)) || 0;
    S.semana.push({ dia, enfasis: S.semana.length % 3, items: [] });
  } else if (a === "anadir") {
    S.vista = "enciclopedia";
    window.scrollTo(0, 0);
  } else if (a === "abrir") {
    const c = `${b.dataset.s}-${k}`;
    S.abiertos[c] = !S.abiertos[c];
  } else if (a === "mas") {
    if (s.items[k].series < 8) s.items[k].series += 1;
  } else if (a === "menos") {
    if (s.items[k].series > 1) s.items[k].series -= 1;
  } else if (a === "subir" || a === "bajar") {
    const j = a === "subir" ? k - 1 : k + 1;
    [s.items[k], s.items[j]] = [s.items[j], s.items[k]];
    S.abiertos = {};
  } else if (a === "borrar") {
    s.items.splice(k, 1);
    S.abiertos = {};
  } else if (a === "cambiar") {
    const actual = porId(s.items[k].id);
    const enUso = new Set(S.semana.flatMap((x) => x.items.map((it) => it.id)));
    const otras = S.semana.filter((x) => x !== s && usaBalon(x)).length;
    const yaUsa = s.items.some((it, j) => j !== k && porId(it.id).material.includes(BALON));
    const nuevo = elegir(actual.bloque, 1, enUso, !yaUsa && otras >= S.balonMax)[0];
    if (nuevo && nuevo.id !== actual.id) {
      s.items[k] = { id: nuevo.id, series: nuevo.seriesBase };
    } else {
      aviso("No hay otro ejercicio de ese bloque para este perfil.");
    }
  } else if (a === "sumar") {
    const e = porId(Number(b.dataset.id));
    const pos = s.items.findIndex((it) => porId(it.id).bloque > e.bloque);
    const nuevo = { id: e.id, series: e.seriesBase };
    if (pos === -1) s.items.push(nuevo);
    else s.items.splice(pos, 0, nuevo);
    guardar();
    aviso(`Añadido a la sesión ${Number(b.dataset.s) + 1}.`);
    return;
  } else if (a === "copiar") {
    const texto = semanaComoTexto();
    if (!texto) return aviso("No hay sesiones que copiar.");
    (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(
      () => aviso("Semana copiada."),
      () => aviso("No se pudo copiar en este navegador.")
    );
    return;
  } else if (a === "pdf") {
    if (!S.semana.some((x) => x.items.length)) return aviso("No hay sesiones que exportar.");
    $("#hoja").innerHTML = hojaHTML();
    window.print();
    return;
  } else if (a === "jpg") {
    if (!S.semana.some((x) => x.items.length)) return aviso("No hay sesiones que exportar.");
    exportarJPG();
    return;
  } else if (a === "reiniciar") {
    if (!confirm("Se borran las sesiones y los ajustes guardados. ¿Continuar?")) return;
    S = estadoInicial();
    S.vista = "ajustes";
  }
  pintar();
});

document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.dataset.cambio) {
    const c = t.dataset.cambio;
    if (c === "plantilla-semana" || c === "plantilla") {
      if (t.value === "") return;
      const n = Number(t.value);
      if (c === "plantilla-semana") {
        if (S.semana.some((x) => x.items.length) && !confirm("Se reemplazan las sesiones actuales. ¿Continuar?")) return pintar();
        cargarSemana(n);
      } else {
        const s = S.semana[Number(t.dataset.s)];
        if (s.items.length && !confirm("Se reemplazan los ejercicios de esta sesión. ¿Continuar?")) return pintar();
        cargarPlantilla(s, n);
        aviso(PLANTILLAS_SESION[n].nota);
      }
      S.abiertos = {};
    } else if (c === "perfil") S.perfilActivo = Number(t.value);
    else if (c === "tope" || c === "balonMax" || c === "bateria") S[c] = Number(t.value);
    else S.semana[Number(t.dataset.s)][c] = Number(t.value);
    pintar();
  } else if (t.dataset.perfil) {
    const p = S.perfiles[Number(t.dataset.p)];
    if (t.dataset.perfil === "nombre") p.nombre = t.value.trim() || `Persona ${Number(t.dataset.p) + 1}`;
    else if (t.dataset.perfil === "nivel") p.nivel = Number(t.value) + 1;
    else p.bajo = t.checked;
    pintar();
  } else if (t.dataset.material !== undefined) {
    const m = MATERIALES[Number(t.dataset.material)];
    S.material = t.checked ? S.material.concat(m) : S.material.filter((x) => x !== m);
    pintar();
  } else if (t.dataset.filtro && t.dataset.filtro !== "texto") {
    S.filtro[t.dataset.filtro] = t.value;
    pintar();
  }
});

document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.dataset.filtro === "texto") {
    S.filtro.texto = t.value;
    guardar();
    // Se repinta solo la lista para no perder el foco del buscador.
    const tmp = document.createElement("div");
    tmp.innerHTML = vistaEnciclopedia();
    $("#lista").innerHTML = tmp.querySelector("#lista").innerHTML;
    $("#cuenta").textContent = tmp.querySelector("#cuenta").textContent;
  }
});

pintar();
