import test from "node:test";
import assert from "node:assert/strict";
import * as C from "../module/reglas-ciudad.mjs";

test("Clivaje: penalizadores de DES y PER en la ciudad propia y en la ajena", () => {
  const propia = [1, 2, 3, 4, 5, 6].map(nivel => C.modificadorClivaje({ nivel }));
  assert.deepEqual(propia, [-4, -3, -2, -1, 0, 1]);
  const ajena = [1, 2, 3, 4, 5, 6].map(nivel => C.modificadorClivaje({ nivel, ajena: true }));
  assert.deepEqual(ajena, [-7, -6, -5, -4, -3, 0]);
  assert.equal(C.modificadorClivaje({ nivel: 0 }), 0);
});

test("Clivaje: quien disciplina la mirada no sufre penalizadores pero conserva el bonificador", () => {
  assert.equal(C.modificadorClivaje({ nivel: 1, ajena: true, exento: true }), 0);
  assert.equal(C.modificadorClivaje({ nivel: 6, exento: true }), 1);
});

test("Tirada de desver: umbral de pifia por nivel", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(C.umbralPifiaDesver), [2, 2, 1, 1, 1, 0]);
  assert.equal(C.esPifiaDesver([2, 1, 2], 1), true);
  assert.equal(C.esPifiaDesver([2, 1, 3], 1), false);
  assert.equal(C.esPifiaDesver([2], 3), false);
  assert.equal(C.esPifiaDesver([1, 1], 5), true);
  assert.equal(C.esPifiaDesver([1], 6), false);
  assert.equal(C.repeticionGratuitaDesver(5), true);
  assert.equal(C.repeticionGratuitaDesver(4), false);
});

test("Vulneración del desver: dificultades por habilidad", () => {
  assert.equal(C.dificultadVulneracion("entorno"), 15);
  assert.equal(C.dificultadVulneracion("oido"), 12);
  assert.equal(C.dificultadVulneracion("rastreo"), 18);
  assert.equal(C.dificultadVulneracion("psicologia", 9), 14);
  assert.equal(C.dificultadVulneracion("lucha"), null);
  assert.equal(C.brechaInterviene(3), true);
  assert.equal(C.brechaInterviene(4), false);
});

test("Erosión perceptiva: acumulación por escena", () => {
  assert.equal(C.erosionDeEscena({ nivel: 1 }), 1);
  assert.equal(C.erosionDeEscena({ nivel: 2 }), 1);
  assert.equal(C.erosionDeEscena({ nivel: 3 }), 0);
  assert.equal(C.erosionDeEscena({ nivel: 4, ajena: true }), 1);
  assert.equal(C.erosionDeEscena({ nivel: 5, ajena: true }), 0);
  assert.equal(C.erosionDeEscena({ nivel: 6, ajena: true }), 0);
  assert.equal(C.erosionDeEscena({ nivel: 6, fijo: "pabellon" }), 1);
  assert.equal(C.erosionDeEscena({ nivel: 0 }), 0);
});

test("Erosión perceptiva: efectos y descanso", () => {
  assert.deepEqual(C.efectosErosion(2), { simulacion: 0, observacion: 0, fatiga: false });
  assert.deepEqual(C.efectosErosion(3), { simulacion: -1, observacion: 0, fatiga: false });
  assert.deepEqual(C.efectosErosion(5), { simulacion: -2, observacion: -2, fatiga: false });
  assert.equal(C.efectosErosion(7).fatiga, true);
  assert.deepEqual(C.descansoErosion({ erosion: 6, seguidas: 0, enPropia: true }), { erosion: 4, seguidas: 1 });
  assert.deepEqual(C.descansoErosion({ erosion: 4, seguidas: 1, enPropia: true }), { erosion: 0, seguidas: 2 });
  assert.deepEqual(C.descansoErosion({ erosion: 4, seguidas: 1, enPropia: false }), { erosion: 4, seguidas: 0 });
  assert.equal(C.puedeNotarErosion({ erosionAjena: 5, perspicacia: 10 }), true);
  assert.equal(C.puedeNotarErosion({ erosionAjena: 4, perspicacia: 12 }), false);
});

test("La Brecha: pánico y huida", () => {
  assert.equal(C.dadosPanicoBrecha(false), 3);
  assert.equal(C.dadosPanicoBrecha(true), 5);
  assert.equal(C.ciudadAgentes(3), "A");
  assert.equal(C.ciudadAgentes(4), "B");
  assert.equal(C.agentesEsperan(3), true);
  assert.equal(C.agentesEsperan(4), false);
  assert.equal(C.agentesEsperan(2, { critico: true }), false);
  assert.equal(C.agentesEsperan(1, { critico: true }), true);
  assert.equal(C.bonoEntornoHuida({}), 3);
  assert.equal(C.bonoEntornoHuida({ critico: true }), 5);
  assert.equal(C.bonoEntornoHuida({ pifia: true }), -2);
});
