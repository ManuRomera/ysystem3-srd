# Historial de cambios — YSYSTEM3 SRD para Foundry VTT

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue la convención [Keep a Changelog](https://keepachangelog.com/es/1.0.0/).
El versionado sigue [Semantic Versioning](https://semver.org/lang/es/).

---

## [1.2.2] - 2026-12-28

### Corregido
- **Los permisos de la mesa ya no se pueden saltar.** Un jugador solo puede cambiar a través del DJ las tarjetas de chat de su propio personaje: ya no puede anular el daño de otros ni redirigirlo.

## [1.2.1] - 2026-12-16

### Corregido

- Con el candado abierto, el clic en los puntos de una habilidad vuelve a cambiar los dados (PJ y PNJ) en lugar de abrir la tirada.

## [1.2.0] — 2026-11-09

### Añadido
- **Ambientación «La ciudad y la ciudad»** (Walhalla Ediciones) con su estilo propio (granate, azul acero y arena, y cabecera partida en dos ciudades) y sus reglas recomendadas.
- **Paquete de reglas «La Ciudad»**, activable de golpe o regla a regla en cualquier ambientación (todo desactivado de forma predefinida): tirada de Clivaje y espacio de la escena, vulneración del desver, tiradas de desver (con repetición por proeza), deuda perceptiva, erosión perceptiva (marcador privado del DJ), pánico ante La Brecha y huida de La Brecha con acciones especiales y ventaja ontológica.
- Sección **La Ciudad** en el Panel del DJ y adscripción, «Disciplinar la mirada» y erosión (solo DJ) en la ficha del PJ.
- Talentos con efecto: «Experto del desver» y «Transgresora del desver».
- Lupa también en las imágenes de los diarios.

---

## [1.1.5] — 2026-10-25

### Cambiado
- **Asistente de creación libre sin intercambios automáticos:** se puede poner cualquier valor en atributos y habilidades. Lo que esté mal (bonificadores repetidos o sin usar, habilidades a 3D/2D que no suman, idioma) se lista bajo el reparto, los atributos repetidos se marcan en rojo y «Siguiente» no deja avanzar hasta corregirlo.

## [1.1.4] — 2026-10-23

### Cambiado
- Asistente de creación: aviso más claro del reparto de bonificadores (uno por atributo, como manda el SRD) y un mensaje breve cuando dos atributos intercambian el suyo.

## [1.1.3] — 2026-10-23

### Corregido
- **Asistente de creación libre:** al elegir el valor de un atributo solo se intercambia con el atributo que ya lo tenía. Antes se reprocesaban todos los atributos del formulario, así que el 0 «no se dejaba cambiar» o el intercambio se deshacía, y una ficha vacía (todo a 0) arrancaba con valores repetidos. Ahora siempre se parte de un reparto válido.

## [1.1.2] — 2026-10-23

### Corregido
- **Pánico: una sola tirada para todos.** El DJ lanza el pánico una vez y la misma tirada se compara con el Aplomo de cada personaje, todo en una única tarjeta.
- **Proezas ilimitadas:** cada jugador puede gastar tantas proezas como tenga en su Aplomo (el diálogo lo indica y se puede repetir); la tarjeta muestra el Aplomo de cada uno.
- **El refuerzo de un jugador ya se aplica bien:** el cambio viaja al GM como una modificación sobre el estado vigente, de modo que dos jugadores que refuerzan a la vez no se pisan.

## [1.1.1] — 2026-10-13

### Corregido
- El botón del Panel del DJ (corona, en los controles de escena) no hacía nada cuando el mundo no tenía una escena activa, porque Foundry ignora entonces las herramientas. Ahora abre el panel también sin escena.

## [1.1.0] — 2026-10-13

### Añadido
- **Pánico del DJ con selector de personajes:** el diálogo lista a los PJ (con su Aplomo) y marca a quién afecta, sin tener que señalarlos antes en la escena. Cada uno recibe su carta, con la tirada contra su Aplomo y el refuerzo por proezas.
- **Modo oscuro propio** para fichas, diálogos y tarjetas (Accesibilidad y Ajustes), independiente del tema de Foundry.
- **Lupa:** al pasar el cursor sobre un retrato o imagen se muestra en grande (ajuste de cada navegador).
- Empaquetado por `scripts/zip.mjs` (igual en local y en la publicación), que comprueba que el zip lleva el sistema y todos los compendios.

## [1.0.3] — 2026-10-05

- Añadido el botón «Créditos» en los ajustes del paquete (Manu Romera · Digital RPG Design). No cambia el juego.

## [1.0.2] — 2026-10-04

Corrige la compilación de compendios en la publicación automática (sin cambios funcionales).

## [1.0.0] — 2026-10-04

Reescritura completa. El sistema pasa de ser una copia V1 del sistema IMSERSO con maquillaje del SRD a implementar de verdad Ysystem3 y sus variantes. Detalle de cada fallo corregido en [`docs/AUDITORIA.md`](docs/AUDITORIA.md).

### Añadido
- **Dos ediciones** (Ysystem3 y Edición Revisada) con sus cifras propias, seleccionables por mundo.
- **Nueve ambientaciones** más la base: las de YayoSystem (IMSERSO, Dungeons & Yayos) cambian atributos, habilidades, valores fijos y daños; el Anexo Pulp es completo (umbral 16, +1D en Resistencias, proezas de sesión, tabla de salvación); los géneros activan los «hacks» del libro.
- Combate completo: apuntar, noquear, ráfagas, cobertura, desenfundar, ataques combinados, explosivos, defensa completa, inmovilizar, zafarse, huir; iniciativa con desempate y acción extra.
- Pánico con tarjeta de estado, habituación y duración de la crisis; pánico de PNJ; tortura; duelos; persecuciones con distancias y tabla de sucesos de 2D.
- Nueva sesión, nuevo día y nueva aventura; Experiencia y «Mejorar»; Poder y habilidad de Magia/Psiónica; punto de guion; talentos con efecto mecánico.
- **Panel del DJ**, asistente de creación (libre, plantilla o azar) y PNJ rápidos del anexo del SRD.
- Compendios nuevos generados desde el SRD público (CC BY 4.0): reglas, talentos, armas, protecciones, plantillas, poderes, PNJ, tablas y macros.
- Accesibilidad en todas las ventanas, encuadre del retrato, memoria de ventanas, modo compacto.
- Tests de las reglas, `npm run check` y CI; publicación por etiqueta.

### Cambiado
- ApplicationV2 + DataModels (sin `template.json`); `compat.mjs` para Foundry 13 y 14. Mínimo 13, sin máximo.
- Los **defectos los activa el DJ** sobre una tirada ya sacada (antes eran casillas del jugador).
- Crítico: duplica solo el daño fijo (Ysystem3) en lugar de todos los dados.
- Umbrales de Salud y Estabilidad 16-11-7-4-2 también en IMSERSO y Dungeons & Yayos (estaban corridos un punto).
- Rediseño visual completo y diálogos de dos columnas.
- Instalación desde las releases (`releases/latest/download/system.json`).

### Corregido
- Los umbrales de Resistencia no se reiniciaban nunca entre sesiones.
- Defensa activa e «inconsciente a 1 de Salud» (reglas de IMSERSO) aplicados al SRD.
- Dungeons & Yayos calculaba Nervio y Bemoles cruzados.
- Una Resistencia fallida no se revertía al repetirla con éxito.
- Etiquetas sin tilde y descripciones erróneas de protecciones.

### Retirado
- Compendio de reglas copiado del PDF de pago y PJ/PNJ de una aventura comercial: sustituidos por contenido del SRD público.
- Siembra de compendios en el mundo y archivos de desarrollo del ZIP.

### Migración
- Las rutas `system.*` no cambian. Los módulos `ysystem3-cuervos` e `ysystem3-imserso` conservan sus datos, pero su interfaz usa hooks de hojas V1 y necesita adaptarse.

## [0.3.22] — 2026-06-14

### Corregido
- Se han restringido los selectores de la hoja de estilo de la variante IMSERSO (`ysystem3-imserso.css`) para que los fondos, colores de texto, botones y campos no se apliquen de forma global en diálogos nativos o ajenos de Foundry VTT (como el de gestión de módulos), corrigiendo los problemas de bajo contraste y legibilidad.

## [0.3.21] — 2026-06-14

### Añadido
- Integrada la variante de ambientación `IMSERSO to the Limit` de forma nativa en el sistema.
- Se ha añadido la ayuda contextual adaptada a IMSERSO para todos los atributos y habilidades clásicas de la variante.
- El generador de jubilados y PNJs del viaje utiliza ahora tablas de datos estáticos en el creador.
- Se implementaron botones dinámicos en el directorio de actores ("Crear jubilado" / "Crear PNJ del viaje") bajo esta variante.

## [0.3.20] — 2026-06-08

### Cambiado
- `Dungeons & Yayos` usa las etiquetas propias `Antigua profesion (+3)`, `Alineamiento`, `Raza`, `Gracejo`, `Presteza` y `Achaques`.
- La hoja de `Dungeons & Yayos` oculta la estabilidad, la resistencia mental de umbrales y los estados heredados de YSYSTEM3.
- La pestaña de notas de `Dungeons & Yayos` incluye un recuadro para la explicacion del talento.
- El creador guiado y los PJ pregenerados de `Dungeons & Yayos` separan raza y alineamiento en sus campos correspondientes.

## [0.3.19] — 2026-06-03

### Corregido
- `Dungeons & Yayos` calcula ahora `Yayopoints` como `(CAC + ROB) / 2 + 2`, `Bemoles` como `CAC + 7` y `Nervio` como `3 x dados de Atletismo + PRE`.
- El creador guiado de PJ en `Dungeons & Yayos` pide 6 habilidades a 2D, no las 8 de YSYSTEM3.
- Los PJ pregenerados y la ayuda contextual de `Dungeons & Yayos` usan las formulas correctas de la variante.
- Las fichas de `Dungeons & Yayos` creadas con la formula antigua recuperan automaticamente el valor derivado correcto cuando el valor manual coincide con el calculo previo erroneo.

## [0.3.18] — 2026-06-03

### Añadido
- El creador guiado de PJ y PNJ genera nombres, perfiles, motivaciones, descripciones y roles segun la variante activa.
- `Dungeons & Yayos` incorpora generacion propia con razas, alineamientos y edades ancianas adaptadas a cada raza.
- Añadido el logotipo especifico de `Dungeons & Yayos` a las hojas de la variante.

### Cambiado
- `Dungeons & Yayos` ya no ofrece arquetipos SRD en el creador guiado.
- El tema visual de `Dungeons & Yayos` pasa a una paleta de pergamino, rojo oscuro y dorado inspirada en fichas fantasticas.
- La hoja A4 muestra `Raza / alineamiento` y `Años` cuando esta activa la variante `Dungeons & Yayos`.

## [0.3.17] — 2026-06-02

### Corregido
- El creador de PJ en `Dungeons & Yayos` usa ahora cuatro atributos y valida el reparto `0, +2, +4 y +6`, evitando el bloqueo heredado de YSYSTEM3.
- Las habilidades de `Dungeons & Yayos` se muestran ordenadas alfabeticamente y con sus nombres propios: Atletismo, Memoria y Oido ya no heredan etiquetas de IMSERSO.
- La hoja `Dungeons & Yayos` oculta el punto de guion y permite editar manualmente Bemoles y Nervio desde la zona de Valores.
- El calculo inicial de Yayopoints en `Dungeons & Yayos` usa una reserva mas acorde a la variante.
- La paleta de `Dungeons & Yayos` reduce el dominante marron y ajusta la sombra 3D a un verde propio de la variante.

## [0.3.16] — 2026-06-02

### Corregido
- Las ventanas nativas de Foundry para selección de archivos e imágenes recuperan contraste legible cuando una apariencia de YSYSTEM está activa.
- Los estilos de variante ya no se aplican a todos los diálogos de Foundry, solo a los diálogos propios del sistema.

## [0.3.15] — 2026-06-02

### Añadido
- Integrada la variante `Dungeons & Yayos` como apariencia/reglas seleccionables desde la configuración del mundo.
- Añadidos atributos, habilidades, valores, armas, protecciones, hechizos y PJ pregenerados de `Forgotten Pills` en compendios sembrados automáticamente.
- Añadida ayuda contextual específica para Cacumen, Gracia, Prestancia, Robustez y las habilidades propias de Dungeons & Yayos.

### Cambiado
- Las tiradas, ataques, defensas activas, resistencias, botones de chat y objetos usan la terminología de la variante activa: Yayopoints, Bemoles, Nervio y Jamacuco cuando corresponde.
- En Dungeons & Yayos la iniciativa no aplica modificadores de arma, no se usan armas de fuego y el daño suma ROB completo.

## [0.3.14] — 2026-05-25

### Cambiado
- Los dialogos de tirada, ataque y persecucion se compactan para consumir menos pantalla: el cuerpo hace scroll cuando hace falta y los botones quedan pegados al contenido real.
- Dialogos, tarjetas de chat, ayuda contextual, fichas de objeto y creador guiado adoptan los colores y sombras de la apariencia/variante activa.
- Las fichas de objeto abiertas se refrescan tambien al cambiar de variante.

## [0.3.13] — 2026-05-25

### Corregido
- Al cambiar la apariencia/variante se actualizan también las hojas abiertas, por lo que cambian al momento la sombra 3D y el texto de ambientación.
- La cabecera pasa a mostrar `YSYSTEM 3` junto a la ambientación elegida en lugar de `YSYSTEM SRD actualizado`.

## [0.3.12] — 2026-05-25

### Corregido
- La sombra 3D de las tarjetas de sección cambia ahora con la ambientación seleccionada también dentro de las ventanas de hoja ya abiertas.
- El logo de YSYSTEM en la cabecera deja de mostrar un marco exterior negro.
- Las tarjetas de `Rasgos` y `Defectos y recuerdo` se estiran a la misma altura cuando comparten fila.

### Confirmado
- La configuración por defecto sigue siendo hoja optimizada para Foundry y apariencia `YSYSTEM3 SRD`.

## [0.3.11] — 2026-05-25

### Añadido
- Creador guiado de PJ desde el directorio de actores, con creación libre, por arquetipo o aleatoria adaptada a YSYSTEM3 SRD.
- Creador guiado de PNJ desde el directorio de actores, con generación rápida de rol, bando, atributos, habilidades, salud y valores derivados.

### Cambiado
- Los controles de Proezas y Punto de guion quedan en la parte inferior de cada tarjeta para no cortar las etiquetas ni los valores.
- Los botones rápidos de la barra azul se integran visualmente como acciones de pestaña, con margen superior e inferior.
- Las sombras de tarjetas y del creador usan colores diferenciados por variante visual.

## [0.3.10] — 2026-05-25

### Corregido
- Los compendios LevelDB usan las claves internas que Foundry VTT 13 espera (`!items!`, `!actors!`, `!journal!`, `!tables!`) para que sus documentos aparezcan en la interfaz.
- Las páginas de diarios del compendio de reglas se guardan como documentos embebidos indexables por Foundry.

### Cambiado
- Los botones rápidos de iniciativa, ataque, daño, curación, RF y RM pasan a la barra azul de pestañas para liberar espacio en la cabecera y en las secciones.
- La cabecera usa una imagen de personaje más grande y proporcionada, y el bloque de marca queda más centrado y sin marco añadido.
- Los controles de Proezas y Punto de guion se integran dentro de sus tarjetas; el refuerzo de valores queda junto al título de `Valores`.
- El diálogo de ataque manual se ensancha y usa una disposición en rejilla para evitar cortes y reducir altura.
- La sombra de las tarjetas usa un color propio por variante visual.

## [0.3.9] — 2026-05-25

### Corregido
- Reconstruidos limpiamente todos los compendios LevelDB desde sus JSON fuente para eliminar entradas obsoletas y recuperar armas, objetos, reglas, actores y tablas.
- El bloque de acciones de la pestaña Combate se adapta mejor al ancho disponible y evita que los botones se salgan de la tarjeta.

## [0.3.8] — 2026-05-25

### Corregido
- La pestaña Combate aprovecha mejor el ancho de la hoja y reduce espacio vertical desperdiciado.
- El inventario rápido de combate permite borrar items sin pasar por la pestaña Equipo.
- Las descripciones de items de compendio se guardan como texto limpio para evitar etiquetas HTML visibles.
- Añadido respaldo de renderizado para que las páginas del compendio de reglas muestren su contenido si Foundry deja `text.enriched` vacío.

## [0.3.7] — 2026-05-25

### Corregido
- El ZIP de release vuelve a incluir los ficheros `*.log` necesarios para los compendios LevelDB regenerados.

## [0.3.6] — 2026-05-25

### Corregido
- Las acciones vinculadas a token ya no bloquean la tirada si no hay token seleccionado o tarjeteado: avisan de la limitación y permiten resolver con datos manuales cuando hace falta.
- Los campos de defecto leve y defecto grave del resumen aceptan scroll vertical para leer textos largos.
- Las secciones vacías del equipo ya no muestran cajas de `Sin elementos`.

### Cambiado
- El ataque e iniciativa se calculan desde el arma equipada; si no hay arma equipada, el actor ataca como desarmado.
- Retirada la configuración manual de combate de la hoja de PJ y sustituida por un resumen del ataque activo.
- El compendio de reglas se ha regenerado desde el PDF de Ysystem3 con entradas de Journal paginadas y mejor formato visual.
- Mejoradas las descripciones de armas y protecciones de compendio para que describan el objeto y su uso, no solo su equivalencia técnica.

### Añadido
- Nueva arma de compendio: `Desarmado (Artes Marciales)`.

## [0.3.5] — 2026-05-25

### Corregido
- La hoja de PJ ya no guarda campos numéricos críticos como vacío al cerrar, evitando que desaparezcan Salud, Resistencias y Estabilidad al reabrir.
- Las tiradas de habilidad ya no pierden dados por una Salud vacía guardada accidentalmente.
- Mejora de contraste en fichas de items y poderes; el título deja de mostrarse blanco sobre fondo claro.

### Cambiado
- Rediseñadas las fichas de objetos para usar una cabecera clara, campos más compactos y descripciones legibles sin cortes innecesarios.
- Retirado del manifest el compendio de aventura.
- Desactivada la creación automática del compendio de mundo `Reglas y ayudas`; si existe de versiones anteriores, el sistema intenta eliminarlo al arrancar como GM.

## [0.3.4] — 2026-05-25

### Corregido
- Regenerado el compendio de reglas con registros de páginas de Journal compatibles con Foundry VTT 13; las entradas ya no aparecen vacías.
- Los botones de Resistencia física y mental de la pestaña Estado usan el estilo visual del sistema.

### Cambiado
- La hoja recuerda el tamaño asignado por usuario al cerrarla y lo recupera al abrirla de nuevo.
- Las ayudas contextuales de habilidades usan descripciones ampliadas tomadas del markdown de reglas.

### Añadido
- Nuevos compendios de Talentos, Poderes, Armas, Protecciones, PJ pregenerados, PNJ, Aventura Sangre en el agua y Tablas, generados desde `Ysystem3_compendios_codex.md`.

## [0.3.3] — 2026-05-24

### Cambiado
- Movido el Punto de guion al bloque de Valores como recurso consumible junto a Proezas.
- Reubicadas las etiquetas de umbral `RF`, `RM`, `-1D`, `-2D` y `-3D` en el espacio entre campos y casillas de Salud/Estabilidad.
- La llave inglesa de habilidades conserva el modo edición activo tras varias modificaciones hasta desactivarla o cerrar la hoja.
- Mejoradas las tarjetas de tirada del chat con resultado más visible, estados por color y color especial cuando una proeza convierte la tirada en éxito.
- Ampliado el tiempo de espera de la ayuda contextual al pasar el ratón por la ficha.

### Añadido
- Compendio de reglas `Reglas YSYSTEM3 SRD` con entradas de Journal generadas desde el markdown de reglas.
- Textos de ayuda contextual más completos para las reglas principales.

## [0.3.2] — 2026-05-24

### Cambiado
- Compactado el bloque de Valores en la hoja de resumen para ocupar una altura equivalente al bloque de Atributos.
- Separadas las marcas de umbral `RF`, `RM`, `-1D`, `-2D` y `-3D` de los campos y etiquetas de Salud/Estabilidad para evitar solapes visuales.
- La edición de dados de habilidades en el resumen queda bloqueada por defecto y se activa con un botón de llave inglesa.

### Añadido
- Campo de Punto de guion en la ficha de PJ, con valor actual, máximo, estado de uso, nota y ayuda contextual.

## [0.3.1] — 2026-05-24

### Corregido
- Se corrige la lectura de dados de habilidad en las tiradas desde la hoja. Si una ficha antigua no tiene `system.habilidades.<habilidad>.dados` persistido, la tirada usa 1D por defecto en lugar de quedarse en 0D y sumar solo atributo.
- Se añade reparación automática al abrir el mundo para completar las 24 habilidades de PJ/PNJ con valores legales de 1D a 3D, preservando los rangos ya existentes.
- Las tarjetas de tirada muestran la reserva base de la habilidad en el texto de la tirada para facilitar la comprobación en mesa.

## [0.3.0] — 2026-05-24

### Corregido
- Ajustadas las tiradas de habilidad al SRD: oposicion automatica contra Agilidad, Aplomo o Perspicacia del objetivo tarjeteado cuando procede.
- Las proezas de repeticion vuelven a estar disponibles tambien en Resistencia fisica y mental, y ya no pueden generar criticos en la repeticion.
- El dano extra por proezas en combate usa dados explosivos, como indica el SRD.
- Las protecciones aplican penalizadores SRD: armadura `floor(nivel/2)` y escudo `nivel`, solo a habilidades de DES y FUE.
- Los PNJ tambien reciben penalizadores por perdida de Salud.
- Las plantillas de arquetipo dejan de escribir campos heredados de otros sistemas y usan atributos, habilidades, Proezas y Resistencias de Ysystem3 SRD.

### Cambiado
- Manifiesto actualizado a Foundry VTT `verified: 13.351` y descarga de release `v0.3.0`.

## [0.2.1] — 2026-05-24

### Corregido
- Se actualiza el manifiesto `system.json` para apuntar al asset de descarga `v0.2.1`.
- Se corrige el workflow de publicación para generar un ZIP instalable por Foundry VTT.
- El ZIP de release empaqueta el sistema dentro de la carpeta `ysystem3-srd/`, que es el formato esperado para instalación manual o mediante manifiesto.
- Se añade ejecución manual del workflow (`workflow_dispatch`) para poder regenerar el release sin crear un tag localmente.

---

## [0.2.0] — 2026-05-24

### Primera publicación pública

Esta es la primera versión publicada en GitHub del sistema YSYSTEM3 SRD para Foundry VTT.

#### Añadido
- Hojas de personaje (PJ) y de PNJ optimizadas para pantalla, con pestañas por secciones.
- Modo clásico A4 seleccionable desde la configuración del mundo.
- Tiradas automatizadas: habilidades, Salud, Estabilidad, Resistencia física, Resistencia mental, Proezas, iniciativa y combate.
- Tipos de item: armas, armaduras, escudos, objetos, poderes, talentos y arquetipos.
- Compendio de reglas y ayudas de juego.
- Identidad visual del SRD: carátula «SRD actualizado» e icono oficial.
- Selector de apariencia/variante temática en configuración del mundo.
- Compatibilidad verificada con Foundry VTT v11–v13.

---

## Versiones futuras

Las nuevas versiones se publicarán como [Releases en GitHub](https://github.com/ManuRomera/ysystem3-srd/releases).
Foundry VTT comprobará actualizaciones automáticamente si instalaste el sistema mediante la URL del manifiesto.
