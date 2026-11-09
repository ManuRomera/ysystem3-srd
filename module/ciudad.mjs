/**
 * Paquete de reglas «La Ciudad»: estado de la escena (Clivaje), modificadores a las tiradas, tirada de desver,
 * brechas, deuda y erosión perceptivas, pánico y huida de La Brecha. Las cifras viven en reglas-ciudad.mjs.
 * Cada regla se activa por separado (o todas con el ajuste «Paquete La Ciudad» o con la ambientación
 * «La ciudad y la ciudad»); desactivadas no hacen nada.
 */
import { ID, HACKS_CIUDAD } from "./config.mjs";
import * as C from "./reglas-ciudad.mjs";
import { contexto, ciudadNombres } from "./ajustes.mjs";
import { publicar, guardar, registrarVista, registrarAccion } from "./chat.mjs";
import { pedirDatos } from "./dialogos.mjs";
import { lanzarPanico, mostrar, publicarPersecucion } from "./flujos.mjs";

const n = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const esc = foundry.utils.escapeHTML;
const sig = v => (v > 0 ? `+${v}` : `${v}`);
const aGM = () => ChatMessage.getWhisperRecipients("GM").map(u => u.id);

export const hack = clave => Boolean(contexto().opciones[clave]);
export const ciudadActiva = () => HACKS_CIUDAD.some(hack);

/* ------------------------------------------------------------------ */
/* Estado de la escena                                                */
/* ------------------------------------------------------------------ */

/** {nivel 0-6, ciudad "A"|"B"|"", lugar, fijo "pabellon"|"camara"|""} */
export const estadoClivaje = () => ({ nivel: 0, ciudad: "", lugar: "", fijo: "", ...(game.settings.get(ID, "clivaje") ?? {}) });
const guardarClivaje = datos => game.settings.set(ID, "clivaje", datos);

const nombreCiudad = c => ciudadNombres()[c] ?? "";
const ajenaPara = (actor, st) => Boolean(actor.system.ciudad?.adscripcion && st.ciudad && actor.system.ciudad.adscripcion !== st.ciudad);

/** Resumen legible del estado (panel del DJ). */
export function resumenClivaje() {
  const st = estadoClivaje();
  if (!st.nivel) return { texto: "Sin definir", nivel: 0 };
  const lugar = st.lugar ? `${st.lugar} · ` : "";
  return { nivel: st.nivel, texto: `${lugar}${st.nivel === 6 ? "Espacio íntegro" : `Clivaje ${st.nivel}`}${st.ciudad ? ` · ${nombreCiudad(st.ciudad)}` : ""}` };
}

function lineasNivel(nivel) {
  if (!nivel) return [];
  const pen = C.modificadorClivaje({ nivel });
  const ajena = C.modificadorClivaje({ nivel, ajena: true });
  const l = [{ texto: `DES y PER: <b>${sig(pen)}</b> en la ciudad propia, <b>${sig(ajena)}</b> en la ajena. CAR no cambia.`, icono: "fa-solid fa-eye" }];
  if (C.hayTiradaDesver(nivel)) {
    const u = C.umbralPifiaDesver(nivel);
    l.push({ texto: `Tirada de desver: pifia con ${u === 2 ? "1 o 2" : "1"} en el dado${C.repeticionGratuitaDesver(nivel) ? "; la primera repetición es gratis" : ""}.`, icono: "fa-solid fa-triangle-exclamation" });
  } else l.push({ texto: "No hay tiradas de desver.", icono: "fa-solid fa-triangle-exclamation" });
  return l;
}

async function limpiarExenciones() {
  for (const a of game.actors) if (a.type === "personaje" && a.system.ciudad?.exento) await a.update({ "system.ciudad.exento": false });
}

/** El DJ fija el espacio de la escena (nivel, ciudad y lugar) y lo anuncia en el chat. */
export async function fijarEspacio({ nivel, ciudad = "", lugar = "", fijo = "" }) {
  const datos = { nivel: n(nivel), ciudad, lugar, fijo };
  await guardarClivaje(datos);
  await limpiarExenciones();
  const l = datos.nivel;
  await publicar({
    tono: l === 6 ? "exito" : l >= 5 ? "aviso" : "pifia", icono: "fa-solid fa-city", etiqueta: "Clivaje",
    subtitulo: [lugar, ciudad && nombreCiudad(ciudad)].filter(Boolean).join(" · ") || undefined,
    titulo: l === 6 ? "Espacio íntegro" : l ? `Clivaje ${l}` : "Sin Clivaje", resultado: l ? String(l) : "—",
    texto: l ? C.NIVELES_CLIVAJE[l] : "Interior ordinario: no hay penalizadores ni tiradas de desver.", lineas: lineasNivel(l)
  }, { alias: "DJ" });
}

/** Tirada de Clivaje: 1D al empezar la escena al aire libre. */
export async function tirarClivaje({ ciudad = "", lugar = "" } = {}) {
  const roll = await new Roll("1d6").evaluate();
  await mostrar(roll);
  return fijarEspacio({ nivel: C.nivelClivaje(roll.total), ciudad, lugar });
}

/** Diálogo del DJ: tirar el Clivaje o elegir un espacio fijo. */
export async function dialogoEspacio() {
  const nom = ciudadNombres();
  const st = estadoClivaje();
  const d = await pedirDatos({
    titulo: "Espacio de la escena", intro: "<p>Al aire libre se tira 1D de Clivaje; el Pabellón y la Cámara Conjuntiva tienen nivel fijo; interiores y espacios íntegros no tienen penalizadores.</p>",
    filas: [
      { nombre: "modo", tipo: "sel", etiqueta: "Espacio", valor: "tirar", opciones: [{ valor: "tirar", etiqueta: "Al aire libre: tirar 1D de Clivaje" }, ...Object.entries(C.ESPACIOS_FIJOS).map(([k, e]) => ({ valor: k, etiqueta: e.etiqueta }))] },
      { nombre: "ciudad", tipo: "sel", etiqueta: "Ciudad en la que transcurre la escena", valor: st.ciudad, opciones: [{ valor: "", etiqueta: "Ninguna en concreto" }, { valor: "A", etiqueta: nom.A }, { valor: "B", etiqueta: nom.B }] },
      { nombre: "lugar", tipo: "texto", etiqueta: "Lugar (opcional)", valor: st.lugar }
    ],
    ok: "Fijar"
  });
  if (!d) return;
  if (d.modo === "tirar") return tirarClivaje({ ciudad: d.ciudad, lugar: d.lugar });
  const e = C.ESPACIOS_FIJOS[d.modo];
  return fijarEspacio({ nivel: e.nivel, ciudad: d.ciudad, lugar: d.lugar || e.etiqueta, fijo: e.fijo });
}

/* ------------------------------------------------------------------ */
/* Modificadores a las tiradas de habilidad                           */
/* ------------------------------------------------------------------ */

/** Modificador y notas que el Clivaje y la erosión aplican a esta tirada de un PJ. */
export function ajusteTirada(actor, clave, atributo) {
  const r = { mod: 0, notas: [] };
  if (!actor.esPJ || !ciudadActiva()) return r;
  const st = estadoClivaje();
  if (!st.nivel) return r;
  const c = actor.system.ciudad ?? {};
  if (hack("ciudadClivaje") && C.ATRIBUTOS_CLIVAJE.includes(atributo)) {
    const ajena = ajenaPara(actor, st);
    const m = C.modificadorClivaje({ nivel: st.nivel, ajena, exento: c.exento });
    if (m) { r.mod += m; r.notas.push(`${st.nivel === 6 ? "Espacio íntegro" : `Clivaje ${st.nivel}`}${ajena ? " (ciudad ajena)" : ""}: ${sig(m)}`); }
    else if (c.exento) r.notas.push("Mirada disciplinada: sin penalizadores de Clivaje");
  }
  if (hack("ciudadErosion") && st.nivel >= 1 && st.nivel <= 5) {
    const ef = C.efectosErosion(c.erosion);
    const m = clave === "simulacion" ? ef.simulacion : clave === "observacion" ? ef.observacion : 0;
    if (m) { r.mod += m; r.notas.push(`Fatiga perceptiva: ${sig(m)}`); }
  }
  return r;
}

/** ¿Obliga esta habilidad a una tirada de desver cuando acaba de tirarse? */
export function exigeDesver(actor, atributo) {
  if (!actor.esPJ || !hack("ciudadDesver")) return false;
  return C.hayTiradaDesver(estadoClivaje().nivel) && C.ATRIBUTOS_DESVER.includes(atributo);
}

/* ------------------------------------------------------------------ */
/* Brecha y tirada de desver                                          */
/* ------------------------------------------------------------------ */

function vistaBrecha(s) {
  const botones = [];
  if (s.dado === undefined) botones.push({ accion: "brecha-tirar", etiqueta: "Tirar 1D", icono: "fa-solid fa-dice-d6", quien: "dueno", uuid: s.actorUuid, principal: true });
  const interviene = s.dado !== undefined && C.brechaInterviene(s.dado);
  return {
    tono: s.dado === undefined ? "aviso" : interviene ? "pifia" : "exito", icono: "fa-solid fa-eye-slash", etiqueta: "Brecha", subtitulo: s.nombre,
    resultado: s.dado === undefined ? "Brecha" : interviene ? "La Brecha interviene" : "No detectada",
    titulo: s.dado === undefined ? "Ha mirado donde no debía" : undefined,
    conTotal: s.dado !== undefined, dados: s.dado !== undefined ? [{ v: s.dado, c: "n" }] : [], total: s.dado,
    lineas: [
      { texto: esc(s.motivo) },
      s.dado === undefined ? { texto: "1D: con 1, 2 o 3 La Brecha está lo bastante alerta para actuar de inmediato; con 4, 5 o 6 no lo ha detectado (el DJ puede hacérselo pagar más adelante)." }
        : { texto: interviene ? "Unas figuras de uniforme gris oscuro se aproximan desde varios ángulos. Una descarga, y todo se vuelve negro: el PJ se ha ido. A efectos de juego, es como si hubiera muerto… o tal vez no." : "La vulneración ha ocurrido pero no se ha detectado. Eso no significa que La Brecha no acabe sabiéndolo." }
    ],
    botones
  };
}
registrarVista("brecha", vistaBrecha);

export const publicarBrecha = (actor, motivo) => {
  const estado = { actorUuid: actor.uuid, nombre: actor.name, motivo };
  return publicar(vistaBrecha(estado), { actor, flujo: { tipo: "brecha", estado } });
};

registrarAccion("brecha-tirar", async ({ mensaje, estado: s }) => {
  if (s.dado !== undefined) return;
  const roll = await new Roll("1d6").evaluate();
  await mostrar(roll);
  s.dado = roll.total;
  await guardar(mensaje, s);
});

function vistaDesver(s) {
  const pifia = s.fase !== "ok";
  const maxRep = s.nivel === 5 ? 2 : 1;
  const botones = [];
  if (s.fase === "pifia") {
    if (s.repeticiones < maxRep) {
      const gratis = C.repeticionGratuitaDesver(s.nivel) && s.repeticiones === 0;
      botones.push({ accion: "desver-repetir", etiqueta: gratis ? "Repetir la tirada (gratis)" : "Repetir la tirada (1 proeza)", icono: "fa-solid fa-rotate-right", quien: "dueno", uuid: s.actorUuid, principal: true });
      botones.push({ accion: "desver-brecha", etiqueta: "Asumir la brecha", icono: "fa-solid fa-eye-slash", quien: "dueno", uuid: s.actorUuid });
    } else botones.push({ accion: "desver-brecha", etiqueta: "Brecha: tirar 1D", icono: "fa-solid fa-eye-slash", quien: "dueno", uuid: s.actorUuid, principal: true });
  }
  const u = C.umbralPifiaDesver(s.nivel);
  const interviene = s.dado !== undefined && C.brechaInterviene(s.dado);
  const lineas = [{ texto: `Clivaje ${s.nivel}: pifia con ${u === 2 ? "1 o 2" : "1"} en todos los dados.${s.repeticiones ? ` Repeticiones: ${s.repeticiones}.` : ""}` }];
  if (s.fase === "brecha") lineas.push({ texto: s.dado === undefined ? "Ha mirado donde no debía." : interviene ? "1D: La Brecha interviene al instante." : "1D: la vulneración no ha sido detectada." });
  return {
    tono: !pifia ? "exito" : s.fase === "pifia" ? "aviso" : interviene || s.dado === undefined ? "pifia" : "exito", icono: "fa-solid fa-eye", etiqueta: "Desver", subtitulo: s.nombre,
    resultado: s.fase === "ok" ? "Mirada firme" : s.fase === "pifia" ? "Distracción" : s.dado === undefined ? "Brecha" : interviene ? "La Brecha interviene" : "No detectada",
    conTotal: true, dados: s.caras.map(v => ({ v, c: v <= u ? "k" : "n" })), total: s.fase === "brecha" && s.dado !== undefined ? s.dado : undefined,
    lineas, botones
  };
}
registrarVista("desver", vistaDesver);

async function lanzarDesver(actor) {
  const dados = Math.max(1, n(actor.system.efectivos?.habilidades?.observacion?.dados, 1) - n(actor.system.penalizadorDados));
  const roll = await new Roll(`${dados}d6`).evaluate();
  await mostrar(roll);
  return roll.dice[0].results.map(r => r.result);
}

/** Tirada de desver: Observación sin dificultad; solo cuenta la pifia. Devuelve la tarjeta publicada. */
export async function tiradaDesver(actor) {
  const nivel = estadoClivaje().nivel;
  if (!C.hayTiradaDesver(nivel)) return null;
  const caras = await lanzarDesver(actor);
  const pifia = C.esPifiaDesver(caras, nivel);
  const estado = { actorUuid: actor.uuid, nombre: actor.name, nivel, caras, fase: pifia ? "pifia" : "ok", repeticiones: 0 };
  return publicar(vistaDesver(estado), { actor, flujo: { tipo: "desver", estado } });
}

registrarAccion("desver-repetir", async ({ mensaje, estado: s }) => {
  if (s.fase !== "pifia") return;
  const actor = await fromUuid(s.actorUuid);
  const gratis = C.repeticionGratuitaDesver(s.nivel) && s.repeticiones === 0;
  if (!gratis && !(await actor.gastarProeza(1))) return;
  s.caras = await lanzarDesver(actor);
  s.repeticiones += 1;
  s.fase = C.esPifiaDesver(s.caras, s.nivel) ? "pifia" : "ok";
  await guardar(mensaje, s);
});

registrarAccion("desver-brecha", async ({ mensaje, estado: s }) => {
  if (s.fase === "ok" || s.dado !== undefined) return;
  s.fase = "brecha";
  const roll = await new Roll("1d6").evaluate();
  await mostrar(roll);
  s.dado = roll.total;
  await guardar(mensaje, s);
});

/* ------------------------------------------------------------------ */
/* Vulnerar el desver y disciplinar la mirada                         */
/* ------------------------------------------------------------------ */

/**
 * Antes de mirar lo de la otra ciudad: Simulación a 14. Devuelve {dificultad} para la tirada real, o null si
 * falla (entonces ya se ha publicado la brecha).
 */
export async function vulnerar(actor, clave, objetivo) {
  let dificultad = C.dificultadVulneracion(clave, objetivo?.valorFijo?.("aplomo") ?? 0);
  if (!dificultad) return { dificultad: null };
  // «Transgresora del desver»: la Simulación es de solo 9 y la segunda tirada, 5 puntos más fácil.
  const transgresora = Boolean(actor.fx?.transgresoraDesver);
  if (transgresora) dificultad = Math.max(1, dificultad - 5);
  const res = await actor.tirarHabilidad("simulacion", { dificultad: transgresora ? 9 : C.SIMULACION.vulnerar, notas: [transgresora ? "Vulnerar el desver (Transgresora del desver: Simulación 9)" : "Vulnerar el desver: aparentar que no mira"], omitirDesver: true });
  if (!res) return null;
  if (!res.resultado.exito) {
    await publicarBrecha(actor, "La Simulación ha fallado: el PJ ha vulnerado el desver al intentar ver lo de la otra ciudad.");
    return null;
  }
  return { dificultad };
}

/** Disciplinar la mirada: Simulación 12 (o proeza con el talento «Experto del desver») y sin penalizadores en la escena. */
export async function disciplinar(actor) {
  if (actor.fx?.expertoDesver) {
    if (!(await actor.gastarProeza(1))) return;
    await actor.update({ "system.ciudad.exento": true });
    return publicar({ tono: "exito", icono: "fa-solid fa-eye", etiqueta: "Desver", titulo: `${actor.name} domina el entramado`, texto: "Experto del desver: gasta una proeza y no sufre penalizadores de Clivaje durante la escena. Las tiradas de desver siguen siendo obligatorias." }, { actor });
  }
  const res = await actor.tirarHabilidad("simulacion", { dificultad: C.SIMULACION.disciplinar, notas: ["Disciplinar la mirada durante toda la escena"], omitirDesver: true });
  if (!res) return;
  if (res.resultado.exito) {
    await actor.update({ "system.ciudad.exento": true });
    return publicar({ tono: "exito", icono: "fa-solid fa-eye", etiqueta: "Desver", titulo: `${actor.name} disciplina la mirada`, texto: "Sin penalizadores de Clivaje durante la escena. Las tiradas de desver siguen siendo obligatorias." }, { actor });
  }
  await publicarBrecha(actor, "Ha fallado al disciplinar la mirada: no ha sabido apartar la vista de lo que no debía ver.");
}

/* ------------------------------------------------------------------ */
/* Deuda perceptiva                                                   */
/* ------------------------------------------------------------------ */

/** El DJ elige a los PJ que presencian una brecha ajena: cada uno tira Simulación a 10 o contrae una deuda. */
export async function brechaAjena() {
  const pjs = game.actors.filter(a => a.type === "personaje" && a.isOwner);
  if (!pjs.length) return ui.notifications.warn("No hay personajes jugadores.");
  const d = await pedirDatos({
    titulo: "Brecha ajena presenciada",
    intro: "<p>Cada testigo supera Simulación a 10 para mantener su desvisión. Quien falla acusa recibo y acumula una deuda perceptiva.</p>",
    filas: [
      { nombre: "texto", tipo: "texto", etiqueta: "Qué han visto", valor: "" },
      ...pjs.map(a => ({ nombre: `pj_${a.id}`, tipo: "check", etiqueta: a.name, valor: true }))
    ],
    ok: "Tirar"
  });
  if (!d) return;
  const lineas = [];
  for (const a of pjs.filter(x => d[`pj_${x.id}`])) {
    const res = await a.tirarHabilidad("simulacion", { dificultad: C.SIMULACION.testigo, dialogo: false, datos: {}, notas: ["Testigo de una brecha ajena"], omitirDesver: true });
    if (!res) continue;
    if (res.resultado.exito) lineas.push({ texto: `<strong>${esc(a.name)}</strong>: ha absorbido el impacto, no ha visto nada.`, icono: "fa-solid fa-shield-heart" });
    else {
      const deudas = [...(a.system.ciudad.deudas ?? []), { texto: d.texto || "Brecha presenciada", dia: n(game.settings.get(ID, "dias")) }];
      await a.update({ "system.ciudad.deudas": deudas });
      lineas.push({ texto: `<strong>${esc(a.name)}</strong>: acusa recibo. Deuda perceptiva anotada.`, icono: "fa-solid fa-scale-unbalanced" });
    }
  }
  await publicar({ tono: "aviso", icono: "fa-solid fa-scale-unbalanced", etiqueta: "Deuda perceptiva", titulo: d.texto || "Una brecha ajena", lineas }, { alias: "DJ", whisper: aGM() });
}

/** Resolver o convertir una deuda (el DJ decide cómo). */
export async function resolverDeuda(actor, indice, como) {
  const deudas = [...(actor.system.ciudad.deudas ?? [])];
  const deuda = deudas[indice];
  if (!deuda) return;
  deudas.splice(indice, 1);
  await actor.update({ "system.ciudad.deudas": deudas });
  const texto = {
    denuncia: "Denuncia activa: la deuda queda resuelta (puede traer complicaciones si el autor es alguien cercano).",
    reciproca: "Denuncia recíproca: pasa a ser un caso abierto que La Brecha gestiona a su criterio.",
    cita: "La Brecha detecta la deuda: funcionarios de la Cámara Conjuntiva citan al PJ para una declaración inmediata.",
    complice: "El plazo ha vencido: se trata al PJ a todos los efectos como cómplice, tan grave como la brecha original."
  }[como];
  await publicar({ tono: como === "complice" ? "pifia" : "aviso", icono: "fa-solid fa-scale-unbalanced", etiqueta: "Deuda perceptiva", subtitulo: actor.name, titulo: deuda.texto || "Brecha presenciada", texto }, { alias: "DJ", whisper: aGM() });
}

/* ------------------------------------------------------------------ */
/* Erosión perceptiva (privada del DJ)                                */
/* ------------------------------------------------------------------ */

const pjsDeLaMesa = () => game.actors.filter(a => a.type === "personaje");

/** Fin de una escena entramado: suma erosión a cada PJ según el nivel y su ciudad. */
export async function finDeEscena() {
  if (!hack("ciudadErosion")) return ui.notifications.warn("La regla «Erosión perceptiva» no está activa.");
  const st = estadoClivaje();
  const pjs = pjsDeLaMesa();
  const d = await pedirDatos({
    titulo: "Fin de escena: erosión perceptiva", intro: `<p>Espacio actual: <b>${esc(resumenClivaje().texto)}</b>. Marca quién ha estado en la escena.</p>`,
    filas: pjs.map(a => ({ nombre: `pj_${a.id}`, tipo: "check", etiqueta: a.name, valor: true })), ok: "Aplicar"
  });
  if (!d) return;
  const lineas = [];
  for (const a of pjs.filter(x => d[`pj_${x.id}`])) {
    const suma = C.erosionDeEscena({ nivel: st.nivel, ajena: ajenaPara(a, st), fijo: st.fijo });
    if (!suma) continue;
    const total = n(a.system.ciudad.erosion) + suma;
    await a.update({ "system.ciudad.erosion": total, "system.ciudad.noches": 0 });
    lineas.push({ texto: `<strong>${esc(a.name)}</strong>: +${suma} → ${total}${C.efectosErosion(total).fatiga ? " · Fatiga de ciudad" : ""}` });
  }
  await publicar({ tono: "aviso", icono: "fa-solid fa-battery-quarter", etiqueta: "Erosión (solo DJ)", titulo: "Fin de escena", lineas: lineas.length ? lineas : [{ texto: "Nadie acumula erosión en este espacio." }] }, { alias: "DJ", whisper: aGM() });
}

/** Una noche de descanso: en la ciudad propia resta 2 (dos seguidas la borran); en la ajena no hace nada. */
export async function nocheDescanso() {
  if (!hack("ciudadErosion")) return ui.notifications.warn("La regla «Erosión perceptiva» no está activa.");
  const pjs = pjsDeLaMesa();
  const nom = ciudadNombres();
  const d = await pedirDatos({
    titulo: "Noche de descanso", intro: "<p>Una noche completa en un espacio íntegro o entramado de su propia ciudad resta 2 puntos; dos noches seguidas la borran. En la otra ciudad no se reduce.</p>",
    filas: pjs.map(a => ({ nombre: `pj_${a.id}`, tipo: "sel", etiqueta: a.name, valor: "propia", opciones: [{ valor: "propia", etiqueta: `Duerme en su ciudad (${nom[a.system.ciudad.adscripcion] ?? "sin definir"})` }, { valor: "ajena", etiqueta: "Duerme en la otra ciudad" }, { valor: "no", etiqueta: "No descansa" }] })), ok: "Aplicar"
  });
  if (!d) return;
  const lineas = [];
  for (const a of pjs) {
    const donde = d[`pj_${a.id}`];
    if (donde === "no") { await a.update({ "system.ciudad.noches": 0 }); continue; }
    const r = C.descansoErosion({ erosion: a.system.ciudad.erosion, seguidas: a.system.ciudad.noches, enPropia: donde === "propia" });
    await a.update({ "system.ciudad.erosion": r.erosion, "system.ciudad.noches": r.seguidas });
    lineas.push({ texto: `<strong>${esc(a.name)}</strong>: erosión ${r.erosion}` });
  }
  await publicar({ tono: "exito", icono: "fa-solid fa-moon", etiqueta: "Erosión (solo DJ)", titulo: "Noche de descanso", lineas }, { alias: "DJ", whisper: aGM() });
}

/* ------------------------------------------------------------------ */
/* La Brecha: pánico y huida                                          */
/* ------------------------------------------------------------------ */

/** La Brecha se presenta: pánico de 3D a todos los que la perciben (5D al que es su objetivo directo). */
export async function panicoBrecha() {
  const pjs = pjsDeLaMesa().filter(a => a.isOwner);
  if (!pjs.length) return ui.notifications.warn("No hay personajes jugadores.");
  const d = await pedirDatos({
    titulo: "La Brecha hace acto de presencia", intro: "<p>Los PJ que puedan percibirla tiran pánico de <b>3D</b>. Si actúa directamente contra alguno, su tirada es de <b>5D</b>. Cualquier acción para obstaculizar a La Brecha es una brecha de máxima gravedad.</p>",
    filas: [
      ...pjs.map(a => ({ nombre: `pj_${a.id}`, tipo: "check", etiqueta: a.name, valor: true })),
      { nombre: "objetivo", tipo: "sel", etiqueta: "¿Actúa directamente contra…?", valor: "", opciones: [{ valor: "", etiqueta: "Nadie en concreto" }, ...pjs.map(a => ({ valor: a.id, etiqueta: a.name }))] }
    ], ok: "Lanzar"
  });
  if (!d) return;
  const dianas = pjs.filter(a => d[`pj_${a.id}`] || a.id === d.objetivo);
  const directo = dianas.find(a => a.id === d.objetivo);
  const resto = dianas.filter(a => a !== directo);
  if (resto.length) await lanzarPanico(resto, { dados: C.dadosPanicoBrecha(false) });
  if (directo) await lanzarPanico([directo], { dados: C.dadosPanicoBrecha(true) });
}

/** Huida de La Brecha: persecución con agentes de Agilidad 14 y una tarjeta con las acciones especiales. */
export async function huidaBrecha() {
  const pjs = pjsDeLaMesa().filter(a => a.isOwner);
  if (!pjs.length) return ui.notifications.warn("No hay personajes jugadores.");
  const nom = ciudadNombres();
  const st = estadoClivaje();
  const d = await pedirDatos({
    titulo: "Huir de La Brecha", intro: "<p>Persecución con agentes de Agilidad 14 y Perspicacia 15. Si empieza en un espacio entramado, el DJ tira 1D en secreto para saber de qué ciudad son los agentes.</p>",
    filas: [
      { nombre: "pj", tipo: "sel", etiqueta: "Quién huye", valor: pjs[0].id, opciones: pjs.map(a => ({ valor: a.id, etiqueta: a.name })) },
      { nombre: "vehiculo", tipo: "check", etiqueta: "Huye a bordo de un vehículo (Conducir)", valor: false },
      { nombre: "entramado", tipo: "check", etiqueta: "La persecución empieza en un espacio entramado", valor: st.nivel >= 1 && st.nivel <= 5 },
      { nombre: "ciudadPj", tipo: "sel", etiqueta: "Ciudad en la que está el PJ", valor: st.ciudad, opciones: [{ valor: "", etiqueta: "La suya" }, { valor: "A", etiqueta: nom.A }, { valor: "B", etiqueta: nom.B }] }
    ], ok: "Empezar"
  });
  if (!d) return;
  const actor = game.actors.get(d.pj);
  const miCiudad = d.ciudadPj || actor.system.ciudad?.adscripcion || "";
  let ventaja = false;
  if (d.entramado) {
    const roll = await new Roll("1d6").evaluate();
    const agentes = C.ciudadAgentes(roll.total);
    ventaja = Boolean(miCiudad && agentes !== miCiudad);
    await ChatMessage.create({
      content: `<p><b>Huida de La Brecha (solo DJ):</b> 1D = ${roll.total}. Los agentes están adscritos a <b>${esc(nombreCiudad(agentes))}</b>. ${ventaja ? "El PJ está en la ciudad contraria: <b>tiene ventaja ontológica</b> y puede escapar a un espacio íntegro de la suya." : "Están en la misma ciudad (o no consta la adscripción): sin ventaja ontológica."}</p>`,
      whisper: aGM(), speaker: { alias: "DJ" }
    });
  }
  await panicoBrechaA(actor);
  await publicarPersecucion(actor, { objetivo: "los agentes de La Brecha", agilidad: C.AGENTES_BRECHA.agilidad, perseguidor: false });
  const estado = { actorUuid: actor.uuid, nombre: actor.name, vehiculo: Boolean(d.vehiculo), ventaja, entornoUsado: false, bono: 0, pasoVentaja: 0 };
  return publicar(vistaHuida(estado), { actor, flujo: { tipo: "huida", estado } });
}

const panicoBrechaA = actor => lanzarPanico([actor], { dados: C.dadosPanicoBrecha(false) });

function vistaHuida(s) {
  const botones = [];
  if (!s.vehiculo) botones.push({ accion: "huida-ocultacion", etiqueta: `Ocultarse (Ocultación ${C.HUIDA.ocultacion})`, icono: "fa-solid fa-user-secret", quien: "dueno", uuid: s.actorUuid });
  if (!s.entornoUsado) botones.push({ accion: "huida-entorno", etiqueta: `Usar el terreno (Entorno ${C.HUIDA.entorno})`, icono: "fa-solid fa-map-location-dot", quien: "dueno", uuid: s.actorUuid });
  if (s.ventaja) botones.push({ accion: "huida-ventaja", etiqueta: s.pasoVentaja === 0 ? `Ventaja ontológica: Entorno ${C.VENTAJA_ONTOLOGICA.entorno}` : `Ventaja ontológica: Atletismo o Conducir ${C.VENTAJA_ONTOLOGICA.huida} (${s.pasoVentaja}/2)`, icono: "fa-solid fa-door-open", quien: "dueno", uuid: s.actorUuid, principal: true });
  return {
    tono: "aviso", icono: "fa-solid fa-person-running", etiqueta: "Huir de La Brecha", subtitulo: s.nombre, titulo: "Acciones especiales",
    lineas: [
      { texto: `Agentes: Agilidad ${C.AGENTES_BRECHA.agilidad}, Perspicacia ${C.AGENTES_BRECHA.perspicacia}. Cada vez que La Brecha se presenta hay pánico de 3D (5D si actúa contra ti).` },
      ...(s.ventaja ? [{ texto: "Ventaja ontológica: estás en la ciudad contraria a la de los agentes. Una tirada de Entorno a 11 y después dos de Atletismo o Conducir a 14, en turnos sucesivos, te hacen desaparecer en un espacio íntegro de tu ciudad." }] : []),
      ...(s.bono ? [{ texto: `Entorno: ${s.bono > 0 ? "+" : ""}${s.bono} a las tiradas de Atletismo o Conducir durante la persecución.` }] : [])
    ],
    botones
  };
}
registrarVista("huida", vistaHuida);

registrarAccion("huida-ocultacion", async ({ mensaje, estado: s }) => {
  const actor = await fromUuid(s.actorUuid);
  const res = await actor.tirarHabilidad("ocultacion", { dificultad: C.HUIDA.ocultacion, omitirDesver: true, notas: ["Huida de La Brecha: esconderse"] });
  if (!res) return;
  const { exito, critico, pifia } = res.resultado;
  await publicar({
    tono: pifia ? "pifia" : exito ? "exito" : "aviso", icono: "fa-solid fa-user-secret", etiqueta: "Ocultación", subtitulo: actor.name,
    titulo: pifia ? "Error grave al esconderse" : exito ? "Los agentes pierden el rastro" : "Sigue a la vista",
    texto: pifia ? "Los efectivos de La Brecha lo localizan de inmediato: la persecución se reanuda a distancia corta."
      : exito ? `La persecución se interrumpe. Al final de cada turno el DJ tira 1D en secreto: con 1 se le localiza y se reanuda a distancia corta${critico ? " (con el crítico, no tira durante los tres primeros turnos)" : ""}. Mientras tanto puede intentar Sigilo a 15 para alejarse; cada éxito sube la distancia dos niveles y la pifia la baja uno.` : "No se esconde y la persecución sigue."
  }, { actor });
});

registrarAccion("huida-entorno", async ({ mensaje, estado: s }) => {
  const actor = await fromUuid(s.actorUuid);
  const res = await actor.tirarHabilidad("entorno", { dificultad: C.HUIDA.entorno, omitirDesver: true, notas: ["Huida de La Brecha: aprovechar el terreno"] });
  if (!res) return;
  const { exito, critico, pifia } = res.resultado;
  s.entornoUsado = true;
  if (exito) s.bono = C.bonoEntornoHuida({ critico });
  else if (pifia) s.bono = C.bonoEntornoHuida({ pifia: true });
  await publicar({
    tono: pifia ? "pifia" : exito ? "exito" : "aviso", icono: "fa-solid fa-map-location-dot", etiqueta: "Entorno", subtitulo: actor.name,
    titulo: exito ? `+${s.bono} a Atletismo o Conducir` : pifia ? "Se ha desorientado" : "No encuentra una ruta",
    texto: exito ? "Una ruta de escape que La Brecha no anticipa, durante el resto de la persecución." : pifia ? "−2 a todas sus tiradas de Atletismo o Conducir durante los tres turnos siguientes." : "Solo puede intentarlo una vez por persecución."
  }, { actor });
  await guardar(mensaje, s);
});

registrarAccion("huida-ventaja", async ({ mensaje, estado: s }) => {
  const actor = await fromUuid(s.actorUuid);
  if (s.pasoVentaja === 0) {
    const res = await actor.tirarHabilidad("entorno", { dificultad: C.VENTAJA_ONTOLOGICA.entorno, omitirDesver: true, notas: ["Ventaja ontológica: ubicar el acceso íntegro más cercano"] });
    if (!res) return;
    if (!res.resultado.exito) {
      await publicar({ tono: "pifia", icono: "fa-solid fa-door-closed", etiqueta: "Ventaja ontológica", subtitulo: actor.name, titulo: "No localiza el acceso", texto: res.resultado.pifia ? "Calcula mal y pierde el turno buscando: la distancia baja un nivel." : "No sabe dónde está el espacio íntegro más cercano." }, { actor });
      return;
    }
    s.pasoVentaja = 1;
    s.criticoEntorno = Boolean(res.resultado.critico);
    if (res.resultado.critico) s.pasoVentaja = 2;
  } else {
    const clave = s.vehiculo ? "conducir" : "atletismo";
    const res = await actor.tirarHabilidad(clave, { dificultad: C.VENTAJA_ONTOLOGICA.huida, omitirDesver: true, notas: [`Ventaja ontológica: correr hasta el espacio íntegro (${s.pasoVentaja}/2)`] });
    if (!res) return;
    if (!res.resultado.exito) {
      await publicar({ tono: "pifia", icono: "fa-solid fa-door-closed", etiqueta: "Ventaja ontológica", subtitulo: actor.name, titulo: res.resultado.pifia ? "Lo alcanzan" : "No llega a tiempo", texto: res.resultado.pifia ? "Una pifia: es alcanzado automáticamente." : "No llega al acceso: la huida continúa." }, { actor });
      return;
    }
    s.pasoVentaja += 1;
    s.criticoHuida ||= Boolean(res.resultado.critico);
    if (s.pasoVentaja > 2) {
      const dado = await new Roll("1d6").evaluate();
      await mostrar(dado);
      const esperan = C.agentesEsperan(dado.total, { critico: Boolean(s.criticoHuida || s.criticoEntorno) });
      await publicar({
        tono: esperan ? "aviso" : "exito", icono: "fa-solid fa-door-open", etiqueta: "Ventaja ontológica", subtitulo: actor.name, titulo: "Desaparece en un espacio íntegro",
        texto: `Los agentes lo ven desaparecer y no pueden seguirlo. 1D = ${dado.total}: ${esperan ? "La Brecha ha coordinado a otros efectivos: hay agentes esperando en las inmediaciones y la persecución se reanuda a distancia media." : "ha escapado, aunque La Brecha seguirá buscándolo."}`
      }, { actor });
      s.ventaja = false;
    }
  }
  await guardar(mensaje, s);
});
