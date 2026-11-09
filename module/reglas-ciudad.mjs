/**
 * Paquete de reglas «La Ciudad» (hacks del libro «La ciudad y la ciudad» de Walhalla Ediciones).
 * Funciones puras: no tocan Foundry. Dos ciudades superpuestas (A y B) cuyos habitantes se enseñan a «desver»
 * lo de la otra; el Clivaje mide cuánta tensión perceptiva hay en una escena al aire libre.
 *
 * Niveles de Clivaje: 1 (tráfico extraordinario y reclamos de las dos ciudades) … 5 (apenas nada),
 * 6 = espacio íntegro (sin mezcla). 0 = sin definir.
 */

const n = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** Penalizador a las habilidades de DES y PER en la ciudad propia (en el 6, bonificador). */
const PENALIZADOR = { 1: -4, 2: -3, 3: -2, 4: -1, 5: 0, 6: 1 };
export const NIVELES_CLIVAJE = {
  1: "Entramado con tráfico extraordinario y reclamos visuales de ambas ciudades",
  2: "Entramado con tráfico extraordinario o reclamos de ambas ciudades (no las dos cosas)",
  3: "Entramado con tráfico habitual y reclamos de ambas ciudades",
  4: "Entramado con tráfico habitual o reclamos de ambas ciudades (no las dos cosas)",
  5: "Entramado sin apenas tráfico ni distracciones",
  6: "Espacio íntegro"
};

/** Tirada de Clivaje: 1D al empezar cada escena al aire libre. */
export const nivelClivaje = dado => Math.min(6, Math.max(1, n(dado, 1)));

/**
 * Modificador a las tiradas de habilidad de DES y PER. En la ciudad ajena se suman 3 puntos de penalización
 * (y en un espacio íntegro desaparece el bonificador). `exento`: ya ha disciplinado la mirada (Simulación 12
 * o talento) y no sufre penalizadores.
 */
export function modificadorClivaje({ nivel, ajena = false, exento = false }) {
  const l = n(nivel);
  if (PENALIZADOR[l] === undefined) return 0;
  let m = PENALIZADOR[l];
  if (ajena) m = l === 6 ? 0 : m - 3;
  return exento && m < 0 ? 0 : m;
}

/** Atributos cuyas tiradas sufren el Clivaje: DES y PER (CAR no). */
export const ATRIBUTOS_CLIVAJE = ["des", "per"];

/** Habilidades que obligan a una tirada de desver tras tirarse: todas las de CAR, DES y PER. */
export const ATRIBUTOS_DESVER = ["car", "des", "per"];

/** Umbral de pifia de la tirada de desver: todos los dados por debajo o igual. Nivel 6: no hay tirada. */
export const umbralPifiaDesver = nivel => ({ 1: 2, 2: 2, 3: 1, 4: 1, 5: 1 })[n(nivel)] ?? 0;
export const hayTiradaDesver = nivel => umbralPifiaDesver(nivel) > 0;
/** En Clivaje 5 la primera repetición de una pifia es gratuita; la segunda cuesta una proeza. */
export const repeticionGratuitaDesver = nivel => n(nivel) === 5;

/** ¿Es pifia una tirada de desver? Todos los dados valen `umbral` o menos. */
export const esPifiaDesver = (caras, nivel) => {
  const u = umbralPifiaDesver(nivel);
  return u > 0 && caras.length > 0 && caras.every(c => c <= u);
};

/** Dificultad de la segunda tirada de una vulneración del desver, según la habilidad. null = no aplica. */
export function dificultadVulneracion(habilidad, aplomoPnj = 0) {
  switch (habilidad) {
    case "entorno": case "informacion": case "observacion": return 15;
    case "oido": return 12;
    case "rastreo": return 18;
    case "psicologia": return n(aplomoPnj) + 5;
    default: return null;
  }
}
export const HABILIDADES_VULNERACION = ["entorno", "informacion", "observacion", "oido", "rastreo", "psicologia"];

/** Dificultades de las tiradas de Simulación del hack: vulnerar, disciplinar la mirada, presenciar una brecha ajena. */
export const SIMULACION = { vulnerar: 14, disciplinar: 12, testigo: 10 };

/** Resultado del 1D tras una brecha: 1-3 La Brecha interviene al instante; 4-6 no ha sido detectada. */
export const brechaInterviene = dado => n(dado) <= 3;

/* ------------------------------------------------------------------ */
/* Erosión perceptiva                                                 */
/* ------------------------------------------------------------------ */

/**
 * Puntos de erosión que se acumulan al terminar una escena. `fijo`: "pabellon" o "camara" (siempre como un
 * Clivaje 1-2). Interiores y espacios íntegros (nivel 6 o 0) no erosionan.
 */
export function erosionDeEscena({ nivel, ajena = false, fijo = false }) {
  if (fijo) return 1;
  const l = n(nivel);
  if (l < 1 || l > 5) return 0;
  return ajena ? (l <= 4 ? 1 : 0) : (l <= 2 ? 1 : 0);
}

/** Efectos acumulados: penalizador a Simulación (y Observación desde 5) y el defecto Fatiga de ciudad (7). */
export function efectosErosion(puntos) {
  const p = n(puntos);
  return { simulacion: p >= 5 ? -2 : p >= 3 ? -1 : 0, observacion: p >= 5 ? -2 : 0, fatiga: p >= 7 };
}

/**
 * Descanso: cada noche completa en un espacio íntegro o entramado de la ciudad propia resta 2 puntos; dos noches
 * seguidas la borran. Una noche en la ciudad ajena no la reduce. Devuelve {erosion, seguidas}.
 */
export function descansoErosion({ erosion, seguidas = 0, enPropia }) {
  if (!enPropia) return { erosion: n(erosion), seguidas: 0 };
  const s = n(seguidas) + 1;
  return { erosion: s >= 2 ? 0 : Math.max(0, n(erosion) - 2), seguidas: s };
}

/** A partir de 5 puntos, quien tenga Perspicacia 10+ puede notar algo raro en otro PJ (Psicología 12). */
export const puedeNotarErosion = ({ erosionAjena, perspicacia }) => n(erosionAjena) >= 5 && n(perspicacia) >= 10;

/* ------------------------------------------------------------------ */
/* Pánico y huida de La Brecha                                        */
/* ------------------------------------------------------------------ */

/** Pánico ante La Brecha: 3D, o 5D si actúa directamente contra el PJ. */
export const dadosPanicoBrecha = directo => (directo ? 5 : 3);

/** Valores fijos de los agentes en una persecución. */
export const AGENTES_BRECHA = { agilidad: 14, perspicacia: 15 };

/** 1D secreto al empezar la huida en un espacio entramado: 1-3 los agentes son de la ciudad A, 4-6 de la B. */
export const ciudadAgentes = dado => (n(dado) <= 3 ? "A" : "B");

/** Escape con ventaja ontológica: dificultad de Entorno y de las dos tiradas de Atletismo o Conducir. */
export const VENTAJA_ONTOLOGICA = { entorno: 11, huida: 14, tiradasHuida: 2 };

/** Tras escapar a un espacio íntegro, 1D: 1-3 hay agentes esperando (persecución a distancia media); 4-6 escapa. */
export const agentesEsperan = (dado, { critico = false } = {}) => (critico ? n(dado) === 1 : n(dado) <= 3);

/** Dificultades de las acciones especiales de la huida. */
export const HUIDA = { ocultacion: AGENTES_BRECHA.perspicacia, sigilo: 15, entorno: 12, conducir: 12 };

/** Bonificador de Entorno en la huida: +3 a Atletismo/Conducir (+5 con crítico); −2 durante tres turnos con pifia. */
export const bonoEntornoHuida = ({ critico = false, pifia = false }) => (pifia ? -2 : critico ? 5 : 3);

/* ------------------------------------------------------------------ */
/* Espacios fijos                                                     */
/* ------------------------------------------------------------------ */

/** Espacios con Clivaje fijo (sin tirada): el Pabellón Cópula y la Cámara Conjuntiva. */
export const ESPACIOS_FIJOS = {
  pabellonInterior: { etiqueta: "Interior del Pabellón (nave central: íntegro)", nivel: 1, fijo: "pabellon" },
  pabellonNave: { etiqueta: "Nave central del Pabellón (espacio íntegro)", nivel: 6, fijo: "pabellon" },
  pabellonExterior: { etiqueta: "Inmediaciones del Pabellón", nivel: 2, fijo: "pabellon" },
  camaraInterior: { etiqueta: "Interior de la Cámara Conjuntiva", nivel: 1, fijo: "camara" },
  camaraExterior: { etiqueta: "Inmediaciones de la Cámara Conjuntiva", nivel: 2, fijo: "camara" },
  integro: { etiqueta: "Espacio íntegro (sin Clivaje)", nivel: 6, fijo: "" },
  interior: { etiqueta: "Interior ordinario (sin penalizadores)", nivel: 0, fijo: "" }
};
