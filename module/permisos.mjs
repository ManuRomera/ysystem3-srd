/**
 * Qué puede cambiar un jugador en una tarjeta que no es suya, a través del GM. Módulo puro (sin globals de Foundry).
 *
 * - `esDueno(uuid)`: ¿es suyo ese actor o token?
 * - `esAtacante`: ¿es suyo el personaje que publicó la tarjeta?
 * Devuelve el estado que se guarda, o null si no le corresponde.
 */
const IDENTIDAD = ["actorUuid", "objetivoUuid", "tokenUuid", "nombre", "objetivo", "clase", "ataque", "original"];

/** Actor o token al que pertenece cada tipo de tarjeta. El resto solo las lleva el GM. */
const TITULAR = {
  tirada: ["actorUuid"],
  efecto: ["tokenUuid", "objetivoUuid"],
  umbrales: ["actorUuid"],
  persecucion: ["actorUuid"],
  brecha: ["actorUuid"],
  desver: ["actorUuid"],
  huida: ["actorUuid"]
};

export function estadoPermitido({ tipo, actual, nuevo, esDueno, esAtacante = false }) {
  if (!actual || !nuevo || typeof nuevo !== "object" || Array.isArray(nuevo) || !Object.hasOwn(TITULAR, tipo)) return null;
  if (TITULAR[tipo].some(k => actual[k] && esDueno(actual[k]))) {
    // Puede avanzar su tarjeta, pero no cambiar de quién es ni a quién apunta.
    const limpio = { ...nuevo };
    for (const k of IDENTIDAD) if (k in actual) limpio[k] = actual[k]; else delete limpio[k];
    return limpio;
  }
  // Quien repite un ataque y ya no impacta retira el daño que había publicado.
  if (tipo === "efecto" && esAtacante && actual.estado === "pendiente" && nuevo.estado === "cancelado") {
    return { ...actual, estado: "cancelado", texto: String(nuevo.texto ?? "").slice(0, 300) };
  }
  return null;
}
