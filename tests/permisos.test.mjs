import test from "node:test";
import assert from "node:assert/strict";
import { estadoPermitido } from "../module/permisos.mjs";

const mio = uuid => uuid === "Actor.mio";

test("el dueño avanza su tarjeta, pero no la cambia de personaje ni de objetivo", () => {
  const actual = { objetivoUuid: "Actor.mio", estado: "pendiente", cantidad: 4, original: 4 };
  assert.deepEqual(estadoPermitido({ tipo: "efecto", actual, nuevo: { ...actual, estado: "aplicado", objetivoUuid: "Actor.jefe", tokenUuid: "Scene.x.Token.y", original: 99 }, esDueno: mio }),
    { ...actual, estado: "aplicado" });
});

test("las tarjetas ajenas no se tocan", () => {
  const actual = { objetivoUuid: "Actor.jefe", estado: "pendiente", cantidad: 4 };
  assert.equal(estadoPermitido({ tipo: "efecto", actual, nuevo: { ...actual, estado: "cancelado", objetivoUuid: "Actor.mio" }, esDueno: mio }), null);
  assert.equal(estadoPermitido({ tipo: "tirada", actual: { actorUuid: "Actor.otro" }, nuevo: { actorUuid: "Actor.mio" }, esDueno: mio }), null);
  assert.equal(estadoPermitido({ tipo: "duelo", actual: { fin: null }, nuevo: { fin: "gano yo" }, esDueno: () => true }), null);
  assert.equal(estadoPermitido({ tipo: "constructor", actual: {}, nuevo: {}, esDueno: () => true }), null);
});

test("quien ataca solo puede retirar el daño pendiente", () => {
  const actual = { objetivoUuid: "Actor.jefe", estado: "pendiente", cantidad: 4 };
  const pide = nuevo => estadoPermitido({ tipo: "efecto", actual, nuevo, esDueno: mio, esAtacante: true });
  assert.deepEqual(pide({ estado: "cancelado", cantidad: 99, texto: "Ya no impacta." }), { ...actual, estado: "cancelado", texto: "Ya no impacta." });
  assert.equal(pide({ ...actual, cantidad: 99 }), null);
});
