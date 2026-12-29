---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Divergencias conocidas respecto a C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine aspira a la mayor fidelidad posible con la implementación canónica
en C. El código fuente en C es la especificación; una diferencia que no figura en la lista
se trata como un defecto, no como un comportamiento aceptado.

> **Qué significa «coincidir» aquí.** El veredicto de paridad del corpus llamado
> `conformant` es una **tolerancia determinista estricta**, *no* una igualdad literal,
> byte a byte, del SVG: las coordenadas numéricas y los trazados deben coincidir dentro
> de **±0.01** y todo el contenido no numérico (etiquetas, colores, texto) debe ser
> exactamente igual (`compareSvg(…, 'deterministic')`). En este documento, «coincidir» y
> «conforme» se refieren a ese veredicto de tolerancia. Definición completa:
> [Conformidad](./conformance.md).

Cuando la salida *sí* difiere, encaja exactamente en una de cuatro clases:

1. **Deltas aceptados**: diferencias que hemos investigado, entendemos hasta la causa
   raíz y hemos **decidido deliberadamente no hacer conformes**. Cada una está acotada,
   caracterizada y justificada más abajo. No son errores y no se «arreglarán» sin un
   motivo específico y de alcance separado.
2. **Cola larga con seguimiento**: carencias conocidas que *se* cerrarán, cada una con
   una corrección fijada por el oráculo. Viven, con recuentos en vivo, en
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **No objetivos**: límites de alcance intencionados (formatos y mecanismos que nunca
   nos propusimos reproducir).
4. **Correcciones upstream incorporadas (serie U)**: un defecto upstream del oráculo que
   hemos corregido y presentado como merge request de graphviz. La compilación del oráculo
   incorpora la corrección como parche, así que el port y el oráculo coinciden. Consulta
   [Correcciones upstream incorporadas](#u-series).

Los registros autorizados y actualizados de forma continua son
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(panel de paridad por entrada frente a `dot` nativo) y
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventario del estado del port a nivel de algoritmo).

La fuente de verdad **legible por máquina** sobre qué grafos están *aceptados* (la clase 1
de arriba) es
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Las herramientas lo combinan en el momento de generar el informe: `PARITY-dot.md` separa los
**deltas aceptados** del *backlog* con seguimiento, y la puerta de reglas obtiene de él su
lista de permitidos. Las secciones en prosa de abajo explican cada entrada (A1 está
vigente; A2, A3, A6b y A8 están cerradas y se conservan como historia; A10 no tiene ninguna
entrada vigente desde que graphviz 16.1.3 sacó sus ids de los recorridos). Dos pruebas de CI
impiden que esta lista se pudra en silencio: `accepted-divergences.test.ts` exige que
todo grafo aceptado siga divergiendo, y `registry-staleness.test.ts` falla cuando una
entrada de un registro por motor ya no coincide con su fila de recorrido confirmada.

---

## Deltas aceptados (deliberadamente no los hacemos conformes) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Aceptamos un delta, en lugar de perseguir la paridad byte a byte, solo cuando se cumplen
**todas** las condiciones siguientes:

- La causa raíz es una **restricción de portabilidad** (algo que el entorno de ejecución
  JavaScript/navegador no puede reproducir con exactitud), no un error lógico del port.
- La diferencia es **subperceptible** y demostrablemente **acotada**.
- Corregirla tendría un **coste y un radio de impacto desproporcionados** frente a la
  recompensa (por lo general: tocaría una primitiva compartida que usan cientos de grafos
  ya conformes, con riesgo de regresiones a cambio de una ganancia de una fracción de
  píxel).

Cuando aceptamos un delta lo caracterizamos aquí para que los consumidores nunca se lleven
una sorpresa. Los grafos afectados por un delta aceptado se validan con un listón
**estructural / de tolerancia** en lugar de un listón de bytes.

### A1. Determinismo en coma flotante (motores dirigidos por fuerzas) {#a1-floating-point-determinism-force-directed-engines}

**Afectados:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (los motores iterativos de
modelo de muelles). El *diseño* del motor `dot` **no** se ve afectado por este
determinismo del modelo iterativo; los antiguos deltas de coma flotante en el
enrutamiento de splines de `dot` (A3, A8) están cerrados y se conservan abajo como historia.

> **Alcance: históricamente una salvedad sin medir, ahora medida en parte.** El
> **sondeo SVG principal del motor dot** (`test/corpus/survey.ts`) sigue siendo
> **solo de dot**: el oráculo nativo se ejecuta con `GVBINDIR=/tmp/ghl1613-carried`, que enlaza
> simbólicamente **solo** los complementos `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` recorre exactamente `core dot_layout`:
> no hay ningún complemento de diseño `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`), y
> tanto el oráculo como el port se invocan con el motor `dot`. Así, los ids del corpus como
> `*_neato` / `*_circo` / `root_twopi` son *nombres de archivo* dispuestos con
> `dot` en ese sondeo, no con su motor nativo, y A1 no coincide con **ningún**
> grafo allí: no porque los motores estén demostrados conformes, sino porque
> ese sondeo en concreto nunca los ejercita.
>
> **Pero los seis motores de A1 tienen ya su propio sondeo con el motor nativo**, mediante
> `test/corpus/engine-walk.ts` + `parity-report.ts` (independiente de `GVBINDIR`:
> cada uno lanza directamente `dot -K <engine> -Txdot`), con dos niveles de rigor
> distintos documentados por separado más abajo: `circo`/`twopi`/`osage` se ejecutan con la
> misma tolerancia **determinista de ±0.01** que el sondeo de dot, con triaje de causa raíz
> por id («Aceptación en la pista del motor», más abajo); `neato`/`fdp`/`sfdp` se ejecutan con
> una tolerancia de **caracterización de ±0.5** más laxa, con atribución por id
> («Caracterización de los motores iterativos», más abajo). Cifras actuales entre motores:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Caracterización.** Estos motores ejecutan diseños numéricos iterativos cuyos resultados
dependen del redondeo en coma flotante, en concreto de la multiplicación-suma fusionada
(FMA) y de `Math.pow`, que pueden diferir entre motores de JavaScript y arquitecturas de
CPU. El port reproduce el orden de operaciones de C donde puede (`src/common/fma.ts`,
`src/common/arm-pow.ts`); p. ej., `sfdp` se ajusta a ~6 cifras significativas frente al
oráculo nativo con un PRNG equivalente y `fma`; pero la reproducción exacta, con
coordenadas idénticas, **no está garantizada entre plataformas**. La topología se conserva;
la posible divergencia está en las coordenadas finas de los nodos.

**Por qué se acepta.** Es una restricción dura de ejecutar en JS, no una decisión de
diseño: de la misma familia que las sensibilidades de `hypot`/FMA de A3/A8 (desde entonces cerradas). No hay manera de
garantizar resultados trascendentes/FMA idénticos al bit en todos los entornos de ejecución
de destino, así que un listón de bytes sería imposible de probar y no solo costoso.
**Evaluar A1** (en lugar de limitarse a advertir de ella) exigió una pista de paridad con el
motor nativo, construida el 2026-07-11 como `test/corpus/engine-walk.ts` + `parity-report.ts`,
que sondea cada entrada con su propio motor en lugar de `dot`. El techo honesto de ese
trabajo es **acotar** A1 a «ninguna divergencia activa en la plataforma de referencia»,
nunca eliminar la salvedad entre plataformas; los resultados hasta ahora (más abajo) se
mantienen dentro de ese techo: `circo`/`twopi`/`osage` han hecho aflorar y han
causa-raizado cada uno un puñado de casos genuinos de A1/A9, y `neato`/`fdp`/`sfdp` están
ahora en 100/98.6/69.4% dentro de 0.5pt del nativo sobre el universo de 955 elementos
(graphviz 16.1.3), lo que significa que la aritmética portada (`fma.ts`, `arm-pow.ts`,
PRNG equivalente) se sostiene en la mayoría de los grafos, y cada id divergente del
universo de 955 elementos se atribuye individualmente por inyección (deriva del
solucionador frente a defecto del port) en lugar de quedar como deriva sin triar. Véase la
caracterización de los motores iterativos más abajo.

**Aceptación en la pista del motor: la familia de flechas de twopi.** <a id="a1-twopi-arrows-family"></a>
El bloque de cita de arriba describe el sondeo SVG del motor dot, en el que A1 no coincide
con ningún grafo; la **pista xdot de motor** independiente de `twopi` (`parity-twopi.json`,
oráculo nativo `dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) *sí* se ejecuta con su
motor nativo y hace aflorar una instancia concreta y verificada de A1 en 9 ids del corpus:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows` y
(añadido el 2026-07-28, nuevo en el universo de 905 elementos) el hermano de directed/
`tree-graphs-directed-oldarrows`, cada uno divergiendo en una única arista dominante
(`Z->I` o `i->Z`; 12–64 diferencias de operaciones de dibujo). El A/B por inyección (diario
de decisiones, 2026-07-10, entrada «injection A/B verdicts:
twopi arrows family EXONERATED...») demostró el mecanismo directamente:
volcar el `ND_pos` de entrada de `spline_edges` nativo e inyectarlo en el
`splineEdgesShifted` del port produce una salida **totalmente conforme** en
`graphs-arrows` (`Z->I` pasa a ser idéntica byte a byte a la del oráculo, con el mismo
spline de 7/14 puntos); por tanto, la divergencia es al 100% una deriva de la posición de
los nodos previa al enrutamiento procedente del solucionador de eliminación de solapamientos
PRISM de `twopi`, y el enrutamiento/emisión de splines del port queda exonerado. El síntoma
visible en 6 de los 8 ids es un cambio en el número de puntos de la bézier
(`unfilled_bezier[ptCount]: 8 vs 14`): el número de piezas ajustado por `Proutespline` es
sensible al lado de un límite de obstáculo en el que cae la posición derivada del nodo, así
que una diferencia de posición inferior a un ULP aguas abajo de la resolución iterativa de
PRISM cambia el número de segmentos del spline ajustado (los otros 2 ids,
`graphs-arrowsize`/`nshare-arrows_dot`, muestran la misma deriva como un delta menor solo
de posición, sin cambio en el número de piezas). Aceptado a nivel de pista del motor
mediante `test/corpus/accepted-divergences-engines.json`, que `parity-report.ts` combina en
`PARITY-twopi.md`: la misma combinación que `accepted.ts` hace para el
`PARITY-dot.md` de la pista dot. Los nueve ids indican ahora `oracle-nondeterministic`
en la pista xdot de twopi, porque el propio nativo varía en ellos: véase el párrafo de la
decisión más abajo.

El análisis de causa raíz de `oldarrows` (2026-07-28) fijó el punto exacto del cambio que
provoca el síntoma del número de puntos de la familia. Su abanico `i`–`Z`–`I` es colineal
sobre un diámetro del anillo, y el `intersect()` de `directVis` de pathplan bloquea una
línea de visión cuando un vértice de obstáculo está «sobre» el segmento, donde la
tolerancia de colinealidad de 1e-4 de `wind()` hace que incluso un nodo a 270pt del segmento
cuente como colineal, y `inBetween()` (que da por supuesta la colinealidad) degenera
entonces en comprobar solo la **proyección x**: el vértice bloquea si y solo si su x cae
estrictamente dentro del intervalo, ancho de un ULP, entre las coordenadas x de los dos
extremos. Cuál de las dos aristas radiales espejadas se dobla depende, pues, del orden en
el último ULP de tres valores x nominalmente iguales salidos de la resolución de PRISM: C
dobla `Z->I` (el vértice del eje del nodo `i` cae dentro de su intervalo), el port dobla
`i->Z` (el vértice del nodo `I` cae dentro del suyo). Replicar `directVis` fuera de línea
sobre el conjunto de obstáculos volcado de cada lado reproduce exactamente la decisión de
cada uno, e inyectar en el port el `ND_pos` previo al enrutamiento del oráculo da 0
diferencias (`attribution-twopi.json`): el enrutamiento y la emisión son fieles al byte.

**El nativo repite estas aristas desde [U13](#u13) (2026-12-26).** Antes, el nativo
dibujaba `Z->I` e `i->Z` de dos o tres maneras según la ejecución, porque GTS ordena las
aristas por dirección de memoria y la eliminación de solapamientos de twopi triangula
mediante `lib/neatogen/overlap.c:call_tri`. Por eso los nueve ids indican
`oracle-nondeterministic` en la pista xdot de twopi, cinco de ellos mediante una fijación
(*pin*) en `test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Ahora 40 de 40 ejecuciones dan
una sola salida para cada id. El port dibuja `i->Z` como lo hace el nativo desde #336, y
enruta `Z->I` donde el nativo la dibuja recta: 10, 20 o 36 diferencias de operaciones de
dibujo, todas en esa arista. Inyectar las posiciones previas al enrutamiento del nativo da
0 diferencias en los nueve (`attribution-twopi.json`), así que el mecanismo anterior sigue
siendo válido; solo han cambiado la arista que difiere y el lado que la dobla. Las
fijaciones ya no están, y las nueve entradas de `accepted-divergences-engines.json`
aceptan las filas.

**Fijaciones (*pins*).** La lista de fijaciones está vacía. Una fijación marca una fila cuya
salida nativa varía de una forma que las tres extracciones adicionales del recorrido suelen
pasar por alto; el comentario del archivo explica cómo medir una. El registro que el propio
recorrido lleva de esas extracciones se guarda por cada compilación nativa
(`oracle-env.ts:oracleBuildSig`), porque un parche incorporado puede acabar con la
variación.

<a id="a1-fdp-b143-json"></a>`graphs-b143` en fdp `json` también estaba fijado: el nativo
daba dos conjuntos de posiciones de etiquetas de arista. Desde [U13](#u13) da uno solo (40
de 40 ejecuciones), y el port es igual a él.

`1855` es la variante **espejo** radial/estrella del mismo mecanismo de coma flotante de
PRISM previo al enrutamiento (aceptada el 2026-07-11): sus 31 hojas son exactamente
cocirculares, así que el diseño en estrella es simétrico por reflexión y la eliminación de
solapamientos de PRISM se asienta en un equilibrio inestable por simetría; una diferencia de
1 ULP entre el `cos`/`sin` de V8 y el de libm en 5 ángulos de hoja en el `setAbsolutePos`
de `circleLayout` selecciona la cuenca de espejo opuesta, y todo el diseño radial queda
como el espejo exacto en el eje x del del oráculo (desplazamiento máximo de nodo 6.04pt,
bb conservado). El A/B por inyección demostró ambas direcciones: alimentar el PRISM del
port con las posiciones exactas de `circleLayout` de C reproduce el oráculo nodo a nodo
(3e-14), y restaurar solo las 5 posiciones de hoja que divergen en un ULP devuelve todo el
diseño al espejo del port. Análisis de causa raíz completo:
`.agent-notes/twopi-radial-drift-rca.md` (diario de decisiones 2026-07-11).

La misma estrella divergía en la pista de `circo` (aceptado el 2026-10-16, 599
diferencias de operaciones de dibujo, como máximo 0.71pt) hasta [U13](#u13), y pasa desde
entonces: la triangulación ya no depende de las direcciones de memoria. A continuación se
conserva el registro. El port reproduce la
contracción FMA y el orden de evaluación de clang en `circpos.c`, de modo que 31
de las 32 posiciones que entran en PRISM son exactas al bit. La última difiere
en 1 ULP, porque V8 y la libm de Apple redondean `cos`/`sin` de forma distinta
en tres ángulos de hijos en `positionChildren`. La triangulación de Delaunay de
PRISM invierte entonces una diagonal casi cocircular en el eje de simetría.
Inyección A/B: con los valores nativos de `cos`/`sin`, el port coincide con el
oráculo. Con los valores de V8, la compilación nativa produce el layout del
oráculo en 22 de 30 ejecuciones y el del port en las otras 8, porque GTS ordena
sus aristas por dirección de asignación.

**Caracterización de los motores iterativos: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
A diferencia de las pistas de motor `circo`/`twopi`/`osage` de arriba, que se mantienen en ±0.01,
`neato`/`fdp`/`sfdp` se comparan a ±0.5pt, y cada uno de sus id divergentes está atribuido,
como se describe más abajo: `engine-walk.ts` registra un campo `tolerance: 0.5`
para estos tres y `parity-report.ts` los muestra en una sección aparte,
«Iterative engines (±0.5 characterization)», de
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
explícitamente **no** comparable con los porcentajes de acierto deterministas de ±0.01 del
resto de este documento. Recuentos actuales frente a graphviz 16.1.3 (universo de 955
elementos; el % de aciertos deja fuera las entradas que el oráculo en C no puede
renderizar y las entradas cuya salida nativa varía de una ejecución a otra, según
[Conformidad](./conformance.md)):

| motor | sondeados | dentro de ±0.5pt | no conformes | error del port / timeout | error del oráculo | oráculo no determinista |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Ya no hay ninguna entrada no determinista. La salida del nativo variaba de una ejecución a
otra hasta que graphviz empezó a triangular sin GTS ([U13](#u13)). `share-b51` y
`graphs-b143` en `fdp`, y `linux.x86-neatosplines_neato1` en `sfdp`, dan ahora lo mismo en
cada extracción, y pasan. `2620` y `windows-proc3d` en `fdp` también (40 de 40 ejecuciones,
2026-12-26), y divergen por deriva del solucionador. `1879` en `fdp` (`splines=compound`)
era un error del port hasta que se portó el enrutamiento de aristas que evita clusters
([#354](https://github.com/knowvah/dot-engine/issues/354)); ahora diverge solo por deriva
del solucionador. Cuatro de los seis errores del oráculo de `fdp` son la
[omisión del renderizado](#render-skip-16-1-2) en el propio `fdp`.

(El universo se redujo de 957 a 955 el 2026-12-25: `2783` y `2784` salieron de los
recorridos de estos motores, `circo` y `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(El fdp nativo se caía con `2239` y, en algunas ejecuciones, con `2620`. El parche
`0011` ([U8](#u8)) acaba con los dos fallos. `2239` se renderiza ahora igual cada vez y el
port difiere solo por deriva del solucionador; lo mismo ocurre con `2620` desde
[U13](#u13).)

(El universo creció de 942 a 957 con los recorridos completos del 2026-12-16 al 12-18:
15 ids entraron en el conjunto conformant del sondeo de `dot`, entre ellos `2783` y `2784`.)

(El universo creció de 933 a 942 en graphviz 16.1.3 sin ningún cambio en el port. 11 ids entraron en el conjunto conformant del sondeo de `dot`: `1367` (entrada fiel byte a byte, `678646ad`), los cinco ids de #314 cuyas imágenes el nativo ahora encuentra, y cinco entradas que admitió #298. `2783` y `2784` salieron de él.)

(El universo creció de 898 a 933 en graphviz 16.1.2 sin ningún cambio en el port: 53 ids que correcciones anteriores del port ya habían vuelto conformant entraron en los recorridos cuando se volvió a ejecutar el sondeo de `dot`, y los 18 ids con omisión del renderizado salieron.)

(La tasa de aciertos de `fdp` subió desde el 77.5% porque el recorrido confirmado
anterior era previo al estado del port de la misión anterior.
La tasa de aciertos de `neato` subió desde el 90.5% cuando los kernels de stress
fusionados del desensamblado de 16.1 llegaron a la ruta kD de producción (seguimientos
posteriores a 16.1, parte 5, T15): 83 ids que divergían por deriva del solucionador
ahora pasan, entre ellos el residuo por id aceptado anteriormente `2619_2`, cuya
aceptación se retira; en graphviz 16.1.2 los dos ids de `neato` fuera de ±0.5pt eran `2784` (A10) y `2371` (deriva A1); en graphviz 16.1.3 `2784` está fuera de los recorridos hasta el próximo sondeo de `dot` (#358) y `2371` es el único.)

(El primer barrido, el 2026-07-11 con 762 elementos, midió 263/311/260 dentro de
±0.5pt; el salto a las tasas actuales vino de correcciones por id aplicadas desde entonces,
principalmente el manejo de `user_pos`/`P_SET` de neato que no estaba portado, la
consolidación de la inicialización de motores y la corrección de `setEdgeType` entre macro y
función.)

A diferencia del primer barrido, todas las filas divergentes del universo de 955 elementos
están atribuidas individualmente frente a graphviz 16.1.3: el arnés de inyección
(`test/corpus/attribute-divergence.ts`) alimenta el `ND_pos` previo al enrutamiento del
oráculo nativo al port y vuelve a comparar, y cada id divergente es `drift-exonerated` (el
enrutamiento y la emisión del port reproducen exactamente el oráculo una vez eliminada la
deriva del solucionador). Los últimos en atribuirse fueron los recién llegados de sfdp
`2753` y `2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) y `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), el 2026-12-26. `1436` de fdp
era una excepción hasta [#211](https://github.com/knowvah/dot-engine/issues/211), y `2717`
de fdp hasta que [#303](https://github.com/knowvah/dot-engine/issues/303) portó el `mapc`
de 16.1.2 (véase [Ports de 16.1.2](#pending-16-1-2-ports)): el port da ahora el diseño
mayoritario del nativo. En graphviz 16.1.2, la propia salida nativa de `2717` variaba entre
dos diseños (el mayoritario en entre 13 y 18 de 20 extracciones, según el formato); 16.1.3
da solo el diseño mayoritario, y `2717` pasa en todos los recorridos. `1436`, `2760`,
`2768`, `2768_1`, `2768_2`, `2769`, `2769_1` y `2769_2` de fdp eran un mismo defecto
determinista ([#224](https://github.com/knowvah/dot-engine/issues/224)) y pasan en todos
los recorridos desde que se corrigió: dos clústeres, o un clúster y un nodo, con un mismo
nombre comparten un nodo derivado en el `deriveGraph` nativo, y el port construía dos. Si
una arista sale del primero de dos clústeres hermanos con un mismo nombre, el nativo sufre
un fallo de segmentación (`agedge` sobre un nodo de otro grafo); el port dibuja el grafo e
ignora esa arista mientras coloca los nodos del clúster. Uno era un residuo por id aceptado por separado: la deriva de `pow` de la libm del host en `241_0` de sfdp
(rediagnosticada por T28; su fila de inyección indica `drift-exonerated` desde `12dddc48`).
Está por debajo de 0.01 pt desde [#450](https://github.com/knowvah/dot-engine/issues/450) y
su aceptación está retirada. El layout con NaN de `2556` de sfdp era un segundo residuo; coincide con el nativo desde [#208](https://github.com/knowvah/dot-engine/issues/208) y su aceptación está retirada ([A6b](#a6b-degenerate-nan-layout)). `241_0` de fdp pasa desde
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (véase el párrafo de fdp en A9). `2471` de fdp y `2371` de
sfdp conservaban posiciones de etiquetas de arista (`lp`) que diferían tras la
inyección, es decir, el colocador de xlabels elegía otro candidato. `2471` quedó
resuelto cuando el `dotneato_closest` del port pasó a redondear como la evaluación de De
Casteljau fusionada y el DIST2 de clang: los anclajes de las etiquetas de arista
diferían en 1–2 ULP, lo que inclinaba la prueba estricta de inclusión del colocador.
`2371` quedó resuelto cuando el árbol R del port pasó a copiar los rectángulos por
valor, como hace C. El layout nativo de fdp de `2471` varía de una ejecución a otra, por
lo que su fila registra una sola ejecución. (`42` de sfdp es deriva A1, véase
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
La aceptación de clase de abajo formaliza el conjunto exonerado; recuentos en vivo en
los paneles de cada motor
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Dónde empieza la deriva del solucionador de sfdp (parte 10, T2).** Un sfdp nativo instrumentado, trazado frente al port en ids pequeños, difiere por primera vez en el último bit de `pow(dist, 1-p)` en la fuerza de repulsión (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). En `flatedge`, `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` da `...8811p+2` en nativo y `...8812p+2` en el port; `graphs-p` y `1767` empiezan igual. El enfriamiento adaptativo amplifica ese bit: llega a `x[0]` en la iteración 5, `max|dx|` es 2.4e-9 en la iteración 100 y 3.9e-5 en la 200, y el paso cambia en la iteración 244. Dos ejecuciones controladas lo confirman. Con los bits del nativo en exactamente esas 8 llamadas, la traza de 62090 líneas de `flatedge` es idéntica, y con el `pow` real de macOS detrás de un addon Node-API, 288 de los 292 ids que no pasaban tienen trazas idénticas bit a bit (los otros 4, todos `overlap=false`, solo difieren en `xfinal`). Se descartaron el orden de operaciones y la fusión en el solucionador, el multinivel, el quadtree y el código disperso. Es la libm del host, aceptada bajo A1 (véase el elemento `pow` en la lista de huecos conocidos más abajo); `src/` no cambió, así que los recuentos siguen en 632 de 929. El experimento solo de macOS llegó a unos 923 de 929; eso mide el `pow` del oráculo y no es algo que la biblioteca pueda hacer en cualquier host. `Math.pow` en la fuerza de repulsión pasa 153 de los 292 pero hace retroceder 6 ids que hoy pasan, por lo que no se aplicó. La fila sfdp de la tabla es igual a la de [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 divergentes más 291 aceptados dan los 294 con graphviz 16.1.3, y un id (`linux.x86-neatosplines_neato1`) figura allí como no determinista del oráculo.

**Aceptación de la clase A1-drift (motores iterativos, pertenencia calculada).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
lleva una entrada de **clase** `"A1-drift"` por cada motor iterativo (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` —, distinta de las
entradas por id que usan las pistas `circo`/`twopi`/`osage` de arriba (D2,
`plans/iterative-parity-campaign/decisions.md`). A diferencia de una entrada por id, la
pertenencia a la clase nunca se enumera a mano en el registro: `parity-report.ts`
la calcula en el momento del informe a partir del `attribution-<engine>.json` correspondiente
(el arnés de atribución por inyección de T1, `test/corpus/attribute-divergence.ts`):
todo id divergente cuyo `ND_pos` nativo previo al enrutamiento se inyectó en el
port y, al volver a comparar, es conforme a ±0.5 recibe `verdict: 'drift-exonerated'` en
ese archivo, lo que significa que los solucionadores iterativos de ambos motores convergieron a
diseños numéricamente distintos pero cada uno internamente coherente (una diferencia de
acumulación en coma flotante según la caracterización de A1 de arriba, no un error de
enrutamiento ni de emisión del port). La evidencia por id (forma del cubo, recuento de
diferencias base frente a inyectado, detección de traslación uniforme/espejo) vive en el
propio artefacto de atribución, sin duplicarse en este documento ni en el registro (D2). Un id
que más adelante pase a acertar sin más, o cuya reatribución cambie de veredicto,
sale de la clase automáticamente en la siguiente regeneración del informe: no hace falta
editar una aceptación obsoleta ni falla ninguna prueba de guarda. Los motores cuyo
`attribution-<engine>.json` aún no se ha generado muestran la clase como
«attribution pending» con cero miembros, igual que si no tuvieran ninguna aceptación:
la entrada de clase puede preceder a sus datos (véase
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Medición de texto (métricas de fuente) → diseño dirigido por etiquetas — CERRADA <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Estado (2026-07-01): cerrada.** Ningún id del corpus está aceptado ya bajo esta clase;
la sección se conserva como documentación histórica del mecanismo y del punto de
extensión inyectable `TextMeasurer` que lo neutralizó.
Las sucesivas correcciones de medición de texto (el cambio a `EstimateTextMeasurer`,
las métricas verticales sensibles a la fuente, la corrección de bytes UTF-8 no ASCII)
resolvieron casi todas las divergencias de diseño dirigidas por etiquetas que antes vivían
aquí. **`proc3d`**, el antiguo ejemplo canónico de A2, es plenamente **`conformant`** en los
tres directorios del corpus (`graphs-`/`share-`/`windows-proc3d`): bbox coincidente, cero
diferencias en los datos de trazado, cero diferencias en los anclajes de etiqueta.

**Los últimos miembros retirados (2026-07-01).** La **familia `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) se arrastró aquí mucho después de que la
geometría de sus nodos ya coincidiera exactamente con C (76/76 puntos de referencia). Su
verdadero residuo —8 extremos de aristas rectas en cuatro pares de 2-ciclos opuestos
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) desplazados 6–14 pt— se rediagnosticó y resultó no ser
**en absoluto un efecto de métricas de fuente**, sino dos defectos del port en el
enrutamiento de multiaristas de dot (misión `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Orden de carriles en pares opuestos.** El port reordenaba cada grupo de aristas
   paralelas por su seq de creación original antes de asignar los desplazamientos de
   carril de Multisep; C asigna los carriles en el orden recogido por edgecmp (primero el
   representante directo de MAINGRAPH, después el miembro invertido de AUXGRAPH:
   `dotsplines.c:419`, `make_regular_edge:1885-1907`). Un 2-ciclo cuyo miembro invertido se
   declaraba primero dibujaba cada arista en el corredor de 18 pt de la otra.
2. **Adyacencia plana espuria en aristas fusionadas entre rangos.** `markAdjacent`
   marcaba entradas de `ND_other` sin la guarda de mismo rango de C
   (`flat.c:272-276`), lo que dejaba que el cortocircuito de adyacencia plana de
   `groupSize` se tragara los cortes de grupo de portcmp.

Con ambos arreglados fielmente, la familia es **`conformant`** en los tres
directorios (por elemento: 0 nodos y 0 aristas distintos), y el mismo mecanismo
cerró `42`, `clust2`, `ngk10_4` (structural-match → conformant) y movió
`b124` de diverged a structural-match, todos ellos sobre pares de 2-ciclos/paralelos.

**Ambos lados del sondeo ejecutan el mismo estimador: la medición queda neutralizada.**
El oráculo `dot` nativo se ejecuta con un `GVBINDIR` sin interfaz gráfica
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) que enlaza simbólicamente solo los
complementos `core` y `dot_layout`: ningún complemento de maquetación de texto
`gd`/`pango`/`quartz`.
Con esa ranura vacía, graphviz recurre a su `estimate_textspan_size` incorporado.
El `EstimateTextMeasurer` del port en TypeScript
(`src/common/textmeasure.ts`) es un port fiel de la misma rutina y es
el predeterminado en Node, resuelto por `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Por tanto, ambos lados de cada comparación de
paridad miden el texto con el mismo estimador**: los avances de glifo reales de
FreeType/pango nunca entran en la comparación. Por eso una regresión de veredicto aquí
apunta al código de diseño y no a una fuente, y por eso corregir los propios errores del
estimador (recuento de bytes UTF-8, sensibilidad a la fuente de las métricas verticales)
cerró casi toda esta clase de golpe en lugar de limitarse a estrechar una brecha de
métricas de fuente.

**El punto de extensión inyectable `TextMeasurer`.** Esta neutralización solo es posible
porque la medición de texto es un punto de extensión deliberado, no algo cableado en
ninguno de los dos motores. `TextMeasurer` es una interfaz de un solo método (`measure(text, font, size,
flags) → {w, h, …}`) inyectada como dependencia en cada punto de dimensionado de
etiquetas —`polyInit`, `recordInit`, `initEdgeLabels` y `makeNodeLabel` reciben el
medidor como parámetro—; nada mide texto a través de un global. Se fija para pruebas/CI
mediante `setTextMeasurer(...)` o `GV_TEXT_MEASURER=estimate`.
Este punto de extensión también permite *demostrar* que un residuo es solo de medición:
dar al port los anchos exactos que midió C (capturados del oráculo) y comprobar si el
diseño reproduce entonces C exactamente. Ese experimento fue lo que originalmente
justificó el veredicto A2 para `proc3d` (véase el apéndice histórico más abajo); la técnica
sigue siendo válida. Su inverso retiró la clase: como la medición estaba
demostrablemente neutralizada en ambos lados del sondeo, el residuo de aristas de `NaN` no
podía ser un efecto de métricas de fuente, lo que forzó el rediagnóstico que encontró los
dos defectos de enrutamiento de arriba.

::: details Análisis histórico (superado el 2026-06-30) — se conserva como registro
El material siguiente describe un estado anterior de esta clase, antes de que el
cambio a `EstimateTextMeasurer`, las métricas verticales sensibles a la fuente y la
corrección de bytes UTF-8 no ASCII cerraran la mayor parte de ella. Ya no describe el
comportamiento actual: se conserva solo para no perder el razonamiento que condujo hasta
aquí. En particular: (1) las cifras de anchura de «C nativo» de la tabla de medición de
abajo son valores de **FreeType** de una ruta de renderizado con fuente real; el sondeo de
paridad nunca ejercita esa ruta (ambos lados ejecutan `estimate_textspan_size`; véase
arriba), de modo que la tabla no refleja cómo se mide la paridad actualmente; (2)
las figuras de superposición y los renderizados golden/ours de abajo muestran un `proc3d`
**ajeno al corpus** (`graphs/directed/proc3d.gv`, ~2620 pt) que no forma parte del
sondeo de paridad; las variantes de `proc3d` del corpus son ahora conformes con cero
diferencias, así que no hay superposición que mostrar para ellas; (3) la narrativa del
desplazamiento x de nodos de `NaN`/`ratio=compress` de abajo está superada: la medición
actual muestra que los 76 puntos de nodo coinciden exactamente, así que la cadena error de
anchura → desplazamiento de nodo que describe ya no se sostiene para `NaN`.

**`NaN` con `ratio=compress` (histórico).** La familia
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) era un caso de
A2 cuyo veredicto de entonces caía en *diverged* y no en
*structural-match*. La ruta de simplex de red en x de compress era fiel: todas las
entradas de restricciones coincidían con C (valor de la restricción de anchura, minlens de
`containNodes`, recuento de aristas auxiliares 471/peso 1612, `lrBalance` y órdenes de
rango, todo idéntico)
*salvo* las medias anchuras de 9 nodos, que el medidor daba 0.5–1.03 pt
más anchas que C. El empaquetado de peso 1000 de `ratio=compress` hacía **vinculantes** las
restricciones de separación de izquierda a derecha, normalmente holgadas, de modo que ese
error subpíxel de anchura —invisible sin compress— afloraba como un desplazamiento x
interior de −3..−5 pt. Ese desplazamiento empujaba el spline recto `Target<->TThread` 0.55 pt
más allá de la pared de la caja de un nodo, así que el enrutador lo doblaba en una pieza
bézier extra (7
puntos frente a los 4 de C): un delta *estructural*, de ahí *diverged*. Forzar los 9 anchos
a los valores de C reproducía C exactamente (x de nodos 53/76→0/76 desviados; spline 7→4 puntos),
lo que confirmaba que el residuo era al 100% de métricas de fuente aguas arriba, y no del
código de compress ni de splines, **para esa antigua divergencia**. Evidencia completa (con un
lado a lado visual golden frente a ours + la superposición del delta de spline de 4 frente a 7 puntos):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (texto en prosa:
`…/nan-compress-xcoord.md`).

**Ejemplo de medición de métricas de fuente (histórico: FreeType frente a estimate).**
Graphviz nativo, ejecutado con un complemento real de maquetación de texto (no el oráculo
sin interfaz gráfica que usa el sondeo de paridad), mide el texto con los avances de
glifo de FreeType/libgd. El `EstimateTextMeasurer` del port no replica un rasterizador de
glifos. Para la mayoría de las cadenas ambos coinciden exactamente; para algunas, difieren
en una fracción de punto. Ejemplo medido: Times-Roman 14 pt, la cadena
`"/home/ek/work/src/lefty/lefty.c"` (31 caracteres):

| | anchura |
|---|---|
| C nativo (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimate) | 176.75 pt |
| delta | **+0.75 pt (+0.43%)** |

La otra línea de etiqueta del mismo nodo, `"93736-32246"`, se midió **idéntica**
(96.00 pt en ambos): el error depende de la cadena y se acumula por glifo, no es un
factor de escala uniforme. Esta brecha FreeType frente a estimate es real pero
**no** es lo que mide el sondeo de paridad (ambos lados ejecutan `estimate`); solo
importaría si la salida de @knowvah/dot-engine se comparara con un renderizado en C con
fuente real fuera de este sondeo.

**Efecto aguas abajo en la antigua divergencia de `proc3d` (histórico).** La anchura de la
etiqueta alimenta el tamaño del nodo, que alimenta el diseño:

1. Una etiqueta más ancha → una caja de nodo algo más ancha (en un nodo *elipse*, la
   anchura se escala además por √2, así que +0.75 pt de texto → +0.53 pt de media anchura).
2. Las medias anchuras de los nodos fijan las restricciones de separación de izquierda a
   derecha del simplex de red de coordenadas x; esas restricciones se redondean con
   `ROUND()` a enteros, de modo que un cambio subpíxel de anchura puede hacer pasar una
   restricción de *N* a *N+1*.
3. El simplex de red selecciona entonces una asignación entera de x distinta, pero igual
   de óptima, desplazando algunas posiciones x de nodos 1–2 unidades.

Para el `proc3d.gv` ajeno al corpus (`graphs/directed/proc3d.gv`, ~2620 pt, que no es
miembro del sondeo de paridad), eso produjo una diferencia de **≤ 3.55 pt** en la extensión
x (**0.13%**), superpuesta abajo: **verde = `dot` nativo de C (golden), rojo =
@knowvah/dot-engine (ours)**:

![Superposición golden frente a ours de proc3d: verde = C, rojo = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Ampliado, el borde aparecía casi por completo en las largas etiquetas ovaladas con rutas
de archivo:

![Superposición de proc3d, ampliada sobre los óvalos anchos con rutas: verde = C, rojo = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — `dot` nativo | Ours — @knowvah/dot-engine |
|---|---|
| ![proc3d renderizado por C Graphviz](/img/proc3d-golden.svg) | ![proc3d renderizado por @knowvah/dot-engine](/img/proc3d-ours.svg) |

El análisis independiente (causa raíz, números por métrica, comando de reproducción)
está en su propia página:
[**proc3d — la divergencia canónica A2 de métricas de fuente (histórica)**](/es/divergences-proc3d-a2).
Esa página describe una divergencia resuelta en una entrada ajena al corpus; las
variantes actuales de `proc3d` del corpus son conformes.

**Por qué se aceptó en su momento.** Igualar al byte los avances por glifo de FreeType en
todas las fuentes y cadenas habría exigido replicar sus tablas de métricas, el *hinting* y
el redondeo: algo grande, frágil y aun así sin garantía de exactitud. El medidor de texto
es una primitiva compartida: toda etiqueta del corpus pasa por él, así que una corrección
dirigida a una cadena arriesgaba regresiones en otras a cambio de una recompensa
subperceptible.
:::

### A3. Desempate de `hypot` en el enrutamiento de splines (`dot`) — CERRADA {#a3-hypot-tie-break-in-spline-routing-dot}

**Estado (2026-10-12): cerrada.** Ningún id del corpus se acepta ya bajo esta clase; la
sección se conserva como documentación histórica del mecanismo. Los antiguos miembros
(`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`, `graphs-decorate`,
`2371`) son todos **`conformant`** en el barrido nuevo
(`test/corpus/parity-probe.json`).

**Mecanismo y qué lo cerró.** El ajustador de splines (`Proutespline` -> `findMaxDev`,
`src/pathplan/route.ts`) divide una bézier ajustada en el punto de ruta interior de
máxima desviación. En un canal geométricamente simétrico las desviaciones candidatas
difieren en ~1 ULP, así que el ganador lo decide la aritmética del último bit. Al port
se le había atribuido una brecha irreducible («la `hypot` de Apple no coincide con
ninguna `hypot` portable») y la compensaba con un desempate tolerante y equivariante
por traslación. Esa atribución quedó refutada: el empate lo decide la aritmética
*exacta* de C, que es reproducible. El commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) la portó: la
`hypot` de libm para la distancia (`route.c:448`), la comparación estricta `>` de C
(`route.c:139`) y la fusión `fp-contract` de clang en la evaluación de la bézier
(`route.c:137-138`), los determinantes de `mkspline` (`route.c:181-183`), `dot` (459),
`normv` (413), `B01` (488) y `B23` (494). El desempate tolerante ha desaparecido; el
nudo de `241_0` queda fijado en el marco de enrutamiento de C, porque C no es
equivariante por traslación en tales empates. Esto cerró `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` y `graphs-decorate`. En graphviz 16.1.1 `2368` volvió a divergir por un motivo ajeno, el cambio de `flat_reorder` del nativo ([#158](#pending-16-1-1-ports)); vuelve a ser conformant ahora que el cambio está portado.

`241_1` no era un empate de `hypot`: lo cerró `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C agrupa todas
las aristas planas adyacentes que comparten una arista principal en una sola llamada a
`make_flat_adj_edges` y comprueba la presencia de puertos en todo el grupo, de modo que
una arista hermana sin puerto de una arista con puerto se enruta por el grafo auxiliar.
El port dividía el grupo según la presencia de puertos y enrutaba la hermana por
`makeSimpleFlat`, cuyo recorte cae en otro punto de `bezier_clip` (54.28 frente a 54.46
nativo).

Ambas correcciones se verificaron con barridos nuevos del corpus sin regresiones (filas
del diario «T5 land» y «T6 land», `plans/plantuml-tracker-2/decision-journal.md`).

**Evidencia previa a la corrección (histórica).** `2368` era el miembro de referencia.
Su arco `376->76` se dividía hacia la esquina opuesta a la de C; el grafo y los
trazados de C y del port previos a la corrección de ese arco se conservan como registro.

::: details Definición del grafo (`2368.dot`)
```dot
digraph G {
  compound=true;
  concentrate=true;
  node[shape=box,fontsize="8",color="#909090",height="0.1"];
  edge[style="dashed",fontsize="8",color="#808080",arrowsize="0.5"];
  line7[label="#7"];
  {rank=same; line7;136;}
  line7 -> 136[style=invis];
  line11[label="#11"];
  line7 -> line11[weight=100,style=invis];
  {rank=same; line11;16;}
  line11 -> 16[style=invis];
  line16[label="#16"];
  line11 -> line16[weight=100,style=invis];
  {rank=same; line16;76;376;256;196;436;316;}
  line16 -> 316[style=invis];
  316 -> 76[style=invis];
  76 -> 376[style=invis];
  376 -> 256[style=invis];
  256 -> 196[style=invis];
  196 -> 436[style=invis];
  76 -> 376[label="from1"];
  376 -> 76[label="to1"];
  16 -> 76[label="ignore"];
  196 -> 376[label="from2"];
  376 -> 196[label="to2"];
  136 -> 196[label="ignore"];
  256 -> 436[label="to2"];
  256 -> 376[label="to1"];
  256 -> 316[label="as"];
  436 -> 256[label="from2"];
  376 -> 256[label="from1"];
}
```
:::

```
C    376->76 : M273.31,-4.56 C268.33,-3.14 263.11,-1.9  258.11,-1.15 250.49,0     242.34,-0.98 234.83,-2.8
port 376->76 : M277.29,-4.51 C268.27,-1.69 257.65,0.32  247.89,-1.15 244.92,-1.59 241.88,-2.21 238.85,-2.94
```

### A4. Oráculo en un estado reconocidamente roto (la familia init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Desde graphviz 16.1.2 el oráculo no escribe nada para esta familia.** `dot`
> omite ahora el renderizado cuando el layout informa de un error, así que
> `1939`, `2470`, `2471` y `2796` son errores del oráculo en el sondeo, no filas
> conformant ni diverged; `1435` no se ve afectado. El port sigue renderizándolos
> como se describe abajo. Véase
> [omisión del renderizado en 16.1.2](#render-skip-16-1-2). El texto de abajo
> describe el estado hasta graphviz 16.1.1.
>
> **`graphs-structs` ya no es miembro.** Un error de redondeo ponía el punto final
> de su arista de puerto de registro fuera del polígono de enrutamiento. El oráculo
> con parches acepta ese punto desde graphviz!5265 ([U12](#u12)): enruta la arista,
> y el port es igual a él desde [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` y `2825` ya no son miembros.** Cada uno tiene un nodo en un clúster y en
> un conjunto de rango declarado después, lo que rompía los rangos del clúster.
> graphviz!5195 corrigió esa causa ([U2](#u2)). El oráculo con parches incorpora la
> corrección y el port la sigue desde
> [#376](https://github.com/knowvah/dot-engine/issues/376): ambos grafos calculan el
> diseño sin error, y el port es igual al nativo. Lo que se dice de ellos más abajo
> es el estado anterior a esa corrección.


**Afectados (barrido de graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 en un
punto de control de spline; era 503 frente al oráculo 15.x: la caída no se bisecó) y
`1581` (diverged: recuento de hijos de nivel superior 39 frente a 22, maxΔ 0). Los
miembros de la familia `1939` y `2825` son **conformes** y no llevan entrada, y `2470`
y `graphs-structs` se les unieron el 2026-07-11 (ambos pasaron a conformes
tras aplicarse las correcciones de adyacencia-derrame/chancmpid de ortho, de `polylineMidpoint` con fmadd
y de redondeo de empates a par: el port reproduce ahora exactamente la salida de recuperación
del oráculo, incluidas las mismas aristas perdidas); sus
entradas de aceptación están retiradas. **`2796` y `2471` se les unieron en graphviz
16.1** (ambos `conformant` en el barrido nuevo, entradas de aceptación retiradas): el
port y el oráculo 16.1 coinciden ahora en la salida de recuperación de `init_rank`,
incluidas las aristas perdidas. La causa no se aisló con una bisección (los candidatos
son el port de dotgen de 16.1 `3cfbf55c` y la corrección del consumo de aristas perdidas
`5b6b9bfc`); la descripción de `init_rank` de abajo se conserva como mecanismo de la
clase, y los dos ids quedan fijados como conformes por el barrido de paridad.

`1581` y `2825` eran casos de recuperación ante fallos (misión fix-element-count-bucket):
entradas de fuzzer/degeneradas en las que las pruebas upstream afirman **solo**
que dot no se cuelgue (`test_1581`: sin violación de ASan; `test_2825`: sin
cuelgue cuando `rebuild_vlists` devuelve -1). C choca con un `Error:` interno
(`install_in_rank` / `rebuild_vlists: lead is null`) y su recuperación
descarta contenido del diseño; el port llega a las **mismas decisiones de
eliminación de rankset** (paridad de advertencias verificada: los mismos nombres de nodo/grafo
en las advertencias «already in a rankset» de `mark_clusters`, cluster.c:317-320).

`2825` está ahora totalmente cerrada. La misión fix-2825-rebuild-vlists (posterior a 1581)
cerró primero la brecha una capa: el port llega al estado de error interno *exacto* de C
(stderr idéntico byte a byte, incluido el orden de los mensajes
(`Error: rebuild_vlists: lead is null for rank 1` y luego la continuación sin prefijo de
`agerr(AGPREV, ...)`, `concentrate=true may not work
correctly.`), con `dotLayoutPipeline` propagando correctamente
el fallo de `dot_position` para omitir `dot_splines`/`dotneato_postprocess`,
igual que el `dotLayout` de C (`if (r != 0) return r;` tras `dot_position`,
dotinit.c:322-325). Un seguimiento (parte 2) cerró después la brecha restante de la
capa de renderizado: el `emit_node` de C condiciona cada nodo a `node_in_box(n,
job->clip)` (emit.c:1806-1809), y en esta ruta de aborto `job->clip` es
degenerado porque `GD_bb` nunca se fijó con `set_aspect` (dentro de la cola omitida de
`dot_position`), así que C emite *cero* nodos, solo los marcos de clúster (también
degenerados). El port portó esa misma guarda `node_in_box`
(`src/gvc/device.ts:renderNode`, usando `job.bb`/`job.pad` como equivalente de página
única de `job->clip`) y dejó de recalcular un bbox
plausible a partir de las posiciones vivas de los nodos cuando `g.info.bb` no está definido
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` literalmente, reflejando el
`gvc->bb = GD_bb(g)` de `init_gvc`, emit.c:3272): todo motor de diseño
fija ya `g.info.bb` por sí mismo antes de que se ejecute `render()` en cualquier ruta que
no sea de aborto, de modo que esto es idéntico al byte en grafos sanos y solo cambia la salida
en esta ruta de aborto. `2825` es ahora `conformant` (salida de 4 elementos,
idéntica al byte a la del oráculo). Véase
`.agent-notes/2825-rebuild-vlists-abort.md` para el rastro completo del mecanismo
de ambas partes. `1581` nunca llega al estado inconsistente (un
error *distinto* de ventana de clúster upstream, no `rebuild_vlists`), así que
dispone en su totalidad el grafo que sobrevive; esa brecha se cerró con
[#376](https://github.com/knowvah/dot-engine/issues/376). La salida del
oráculo en `1581` son escombros de recuperación sin semántica definida upstream. Evidencia:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). En
todas estas entradas es el **oráculo en C** el que está roto, según la propia
cuenta de graphviz: `2471`, `1939` y `1435` son
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (incidencias
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), cf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); el único intento
de arreglo, el [MR en borrador !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
sigue siendo un borrador sin fusionar (última edición 2026-03-20). `graphs-structs` era la
antigua clase de pérdida de enrutamiento de registros (#102/#242/#274/#1323) que la versión
estable graphviz 15.0.0 renderiza correctamente: una regresión del oráculo de la compilación
de desarrollo, corregida por graphviz!5265 ([U12](#u12)).

**Qué hace C.** En los miembros de `init_rank` (`2796`, `2471`, `1939`),
el grafo auxiliar de coordenadas x de dot nativo cierra un ciclo dirigido a través de
aristas de restricción de pared de clúster; su
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
no puede recorrer todos los nodos, imprime `Error: trouble in init_rank`, y el
diseño continúa desde ese estado de recuperación: en `2471`/`2796` acaba
en escombros de triangulación de `Pshortestpath` y aristas perdidas. En `1435` y
`graphs-structs` la etapa rota es la propia pathplan (callejones sin salida de la
triangulación por recorte de orejas; una arista de puerto de registro perdida).

**Entradas verificadas y luego hechas fieles (esta es la parte sustancial).**
La misión `verify-oracle-bug-family`
([resumen](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
volcó, línea a línea, el grafo de restricciones que ambos lados dan al simplex de red,
para cada miembro de la familia, y descubrió que el comportamiento «limpio» anterior del port en
esta familia procedía de **cuatro defectos genuinos del port**, todos corregidos:

1. `flatEdges` omitía la llamada a
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   de C, dejando obsoletas las ventanas de rango de clúster tras la inserción de vnodos de
   etiquetas planas (solo esto hacía que el port perdiera **9** aristas en `2471` donde C
   pierde 6).
2. La penalización de arista del mismo `group` se disparaba en bucles propios en vez de en
   extremos del mismo grupo no vacío
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` usaba el valor 100 de `_WIN32` de C; la plataforma del oráculo usa 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Un callejón sin salida de triangulación abortaba `Pshortestpath` en lugar del
   avisar-y-continuar de C + retroceso a línea recta
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Tras las correcciones, los volcados de restricciones de NS de la familia son **idénticos línea a línea**
a los de C (253 llamadas a rank2 en `2471`; todas las llamadas en `1939`/`1435`/`graphs-structs`),
y el port sigue a C a lo largo de la recuperación reconocidamente rota: las mismas
aristas perdidas (`3->16` en 2796; las mismas 6 en 2471), los mismos árboles de elementos.
`1939` pasó a ser totalmente conforme. Los deltas numéricos residuales (y los escombros
de pathplan distintos de 1435) son comportamiento *dentro* del estado de recuperación, que
la política del proyecto deliberadamente no persigue.

**`2723` (fallo de segmentación; fijada, no perseguida).** `dot` nativo falla por segmentación (salida 139)
con `tests/2723.dot` (no dirigido, grupos `rank=same`, aristas etiquetadas), así que C no
tiene salida con la que coincidir. La
[incidencia #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) upstream está abierta y
`tests/test_regression.py:test_2723` es `xfail`. El port lanza
`InternalError` (`INTERNAL_ERROR`, con una causa `TypeError` de
`src/layout/dot/flat.ts:flatLabelYpos`, donde `rank[r-1]` es undefined). Sin
un oráculo correcto, el fallo honesto se mantiene y el port no se cambia;
`src/layout/dot/flat-2723.test.ts` lo fija. Actualiza esa prueba si upstream corrige
la incidencia.

**Nota de política.** La postura anterior de A4 («el port cumple las expectativas de la
incidencia; no replicar») se basaba en la creencia de que el grafo auxiliar acíclico del port
procedía de una variante local benigna. No era así: procedía
del defecto (1), que demostrablemente extravió `2471`. La fidelidad al código fuente de
C se impuso: el port reproduce ahora los resultados reconocidamente rotos de C a partir de
entradas verificadas como idénticas, y cada entrada de aquí debe **volver a medirse
cuando upstream corrija la incidencia correspondiente** (la salida del oráculo
cambiará; cabe esperar que estos ids se enciendan como regresiones en esa actualización: eso
es por diseño, no podredumbre).

**Evidencia.** Páginas de comparación por id (renderizados lado a lado + registros de
evidencia):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(línea base previa a la corrección conservada en
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Artefactos de diagnóstico: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Bytes de entrada no válidos (representación de la codificación) {#a5-invalid-input-bytes-encoding-representation}

**Afectados:** ninguno en el sondeo desde #207. `1367` era la única entrada (diverged,
maxΔ 0, una diferencia estructural); ahora es **conforme** y su aceptación está retirada.
Lo que permanece bajo A5 es el límite propio de la API de cadenas y los dos párrafos que
hay más abajo.

**Qué difería.** `1367` contiene un byte de continuación UTF-8 desnudo (`0x80`) dentro de
un nombre de nodo. C trata los bytes de continuación desnudos 0x80–0xBF como «caracteres
válidos que se representan a sí mismos» (`lib/common/utils.c:htmlEntityUTF8`, sin
advertencia), y el texto `<title>` del nombre de nodo se salta por completo la conversión
de juego de caracteres (los bytes de `agnameof` fluyen directamente a `gvputs_xml`). Por
tanto, el SVG del oráculo contiene el byte en bruto y **no es UTF-8 válido** pese a su
codificación declarada. El arnés del corpus solía decodificar un archivo así como Latin-1
(`0x80 → U+0080`), de modo que el port emitía UTF-8 bien formado (`\xc2\x80`).

**Cómo se cerró.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
da al port el modelo de bytes de C. `parse` recibe los bytes del archivo como un
`Uint8Array`; un byte que no forma parte de ninguna secuencia UTF-8 bien formada se lleva
como un sustituto bajo desparejado (U+DC00 + byte), se mide como un byte y `encodeBytes`
lo vuelve a escribir como ese byte. Los workers del corpus leen y escriben ahora bytes, así
que el mismo cambio cerró el resto de la familia: `1472` (anchuras de etiqueta, el recuento
de bytes `T` de xdot y las dos advertencias de retroceso a Latin-1; idéntico byte a byte al
nativo en `-Tdot` y `-Txdot`), las filas `plain` de `graphs-b56` en siete motores, y las
filas `json` de `share-Latin1` y `windows-Latin1`.

**Lo que una cadena sigue sin poder hacer.** `renderSvg`, `tryRenderSvg` y
`renderSvgAsync` reciben una cadena, y `parse(string)` también. Una cadena no puede decir
«el byte `0x80`»: U+0080 es la secuencia válida de dos bytes `C2 80`, y eso es lo que el
port mide y escribe para ella. Quien necesite el resultado del nativo para un archivo que
no es UTF-8 válido debe dar a `parse` los bytes. Este es el contrato de la API, no una
divergencia en ninguna fila del corpus. Los demás casos residuales se enumeran en
ADR-0005: una secuencia multibyte bien formada en una entrada de bytes con
`charset=latin1` (C la convierte byte a byte, el port conserva el carácter) y las
etiquetas de tipo HTML que contienen bytes no válidos.

**Las advertencias de `SIDES` en HTML muestran un byte como un carácter.** `sidesfn`
(`lib/common/htmllex.c`) advierte una vez por cada byte del valor que no sea `l`,
`t`, `r` ni `b`. Imprime el byte con `%c` y su valor `char` con signo con `%d`. Para
una letra no ASCII (`é` es `0xC3 0xA9`), la versión nativa escribe dos bytes
sueltos, por lo que su stderr tampoco es UTF-8 válido. El port imprime las mismas
dos advertencias con los mismos números (`-61`, `-87`). Como sus advertencias son
cadenas de JS, muestra cada byte como el carácter con ese punto de código Latin-1
(`Ã`, `©`). #207 dejó esto como estaba (fuera de su alcance).

**Algunas referencias numéricas de carácter en etiquetas conservan su carácter.** `htmlEntityUTF8` (`lib/common/utils.c`) escribe por sí mismo el valor de una referencia como uno a tres bytes. Para `&#127;`, `&#2047;`, un sustituto (`&#55296;` a `&#57343;`) y cualquier valor por encima de `0xFFFF` (`&#128512;` da `FF 98 80`), esos bytes no son UTF-8 válido, y la versión nativa los escribe tal cual. El port escribe el carácter que nombra la referencia (U+FFFD para un sustituto). El ancho del texto se estima por byte, así que el ancho de la etiqueta también puede diferir. Las etiquetas HTML no se ven afectadas: expat decodifica sus referencias a UTF-8 válido. El modelo de bytes podría contener ahora los bytes del nativo, pero escribirlos cambiaría la salida para la entrada de cadena, lo que la decisión sobre #207 excluyó; la cuestión es [#339](https://github.com/knowvah/dot-engine/issues/339).

**Un DEL en bruto con `charset=latin1` conserva su único byte.** `latin1ToUTF8`
(`lib/common/utils.c`) escribe un valor como un solo byte únicamente cuando es menor que
`0x7F`, así que en un grafo con `charset=latin1` el nativo escribe el byte `7F` como
`C1 BF`, que no es UTF-8 válido. El port conserva U+007F, como hace con `&#127;`, tanto en
entrada de cadena como de bytes; es la misma cuestión, #339.

**Evidencia.** Para `1367`, el estado previo a #207:
[página de comparación](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(renderizado lado a lado + registro de evidencia). Para el cierre: la tabla de filas
alcanzadas en
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
y las 45 sondas de oráculo que reproduce `src/common/html-entities.bytes.test.ts`.

---

### A6. Desbordamiento del lienzo con `unsigned int` ante entrada degenerada {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Afectados:** ninguno. sfdp `2556` (un diseño NaN) coincide con el nativo desde [#208](https://github.com/knowvah/dot-engine/issues/208); véase [A6b](#a6b-degenerate-nan-layout). `1314`
—una entrada derivada de un fuzzer (`fontsize="991836031967s8"`) cuyo absurdo tamaño de
fuente hincha el dibujo hasta ~2.75e11 pt— es **conforme** en graphviz 16.1 y su
aceptación está retirada: el port estrecha ahora el tamaño de página como lo hace la
conversión `ROUND` nativa (`47f3165d`) y construye el recorte de página en el orden de
`setup_page` (`da6c4a53`). Los párrafos de mecanismo de abajo describen la diferencia
original.

**Qué ocurre.** C almacena `job->width` / `job->height` como **`unsigned int`**
(`gvcjob.h:327-328`). El `ROUND(...)` del enorme tamaño en puntos (`emit.c:1249-1250`)
desborda 32 bits y da la vuelta módulo 2³², y el backend SVG lo emite con un `%d`
**con signo** (`gvrender_core_svg.c:258-259`), así que C imprime
`height="-425618343"`. El port conserva el valor matemáticamente coherente (sin vuelta).
Todos los demás valores —`cx/cy/rx/ry` de la elipse del nodo, el `translate` raíz, el
polígono, el `font-size` del texto— son idénticos byte a byte; solo difieren el ancho/alto
del `<svg>` de nivel superior.

**Por qué no lo perseguimos.** Replicar el desbordamiento de enteros de 32 bits de C no es un
comportamiento de diseño que valga la pena portar, y la entrada es degenerada. Se revisará si upstream
corrige el desbordamiento (p. ej. ensanchando el campo o acotando el tamaño).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Diseño degenerado con NaN (`sfdp`, `repulsiveforce` patológico) — CERRADA {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Estado (2026-11-30): cerrada.** `2556` coincide con el nativo en `plain`,
`plain-ext`, `dot`, `xdot`, `svg` y `json` desde
[#208](https://github.com/knowvah/dot-engine/issues/208), y su aceptación está
retirada. La sección se conserva como documentación histórica.

**Clase.** `repulsiveforce=100` (⇒ la fuerza repulsiva usa `pow(dist, 101)`) lleva
al solucionador de muelles-electrostático a **NaN en ambos motores**. El propio
oráculo nativo emite posiciones de nodos y aristas todas `nan` y un cuadro
delimitador degenerado. Lo único que difería era cómo escribía cada lado ese
diseño.

**Mecanismo.** Esta sección decía antes que C redondea `NaN` a `int`. Eso era
incorrecto. `compute_bb` inicia su cuadro en `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) y lo amplía con `fmin` /
`fmax` (`expandbp` y `expandbbf`, `lib/common/geomprocs.h:45-66`), que devuelven
el otro operando cuando uno es NaN. Ningún cuadro de nodo ni punto de spline entra
en el cuadro, de modo que conserva sus valores iniciales, y la traslación por la
esquina inferior izquierda da `bb="0,0,-4.295e+09,-4.295e+09"`. El port empezaba
en ±Infinity, ampliaba el cuadro con `Math.min` / `Math.max` (que devuelven NaN) y
recurría a un cuadro cero.

**Cerrada ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Las dos
copias de `compute_bb` del port usan los valores iniciales de C y `fmin` / `fmax`,
y comparan las etiquetas como lo hace `addLabelBB` (`src/common/compute-bb.ts`);
`plain` imprime `nan`, `inf` y `-0` como lo hace `%.5g` de C
(`lib/common/output.c:71`). Las operaciones de dibujo de aristas que esta sección
también enumeraba ya no diferían cuando empezó #208: `xdot` difería solo en `bb` y
en el polígono de fondo. El mismo cambio da el diseño NaN del nativo para neato
`mode=sgd` cuando los dos nodos de un término coinciden
(`lib/neatogen/sgd.c:223-225` no tiene prueba de cero; el port solía omitir el
término).
Una diferencia en un diseño así sigue abierta y no está aceptada: cuando todos los
puntos de una arista con etiqueta son NaN, el nativo aborta en `polylineMidpoint`
(`lib/common/splines.c:1224`) y el port devuelve salida
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Correcciones del port que hicieron esto alcanzable (no descartadas: errores reales).** Antes de
ellas, el port ni siquiera podía llegar al estado degenerado: (1) `armPow`
(`src/common/arm-pow.ts`) lanzaba una excepción ante cualquier argumento que no fuera de ruta rápida; ahora porta la rama completa de casos especiales de `pow.c` de ARM, de modo que
`pow(NaN, y) = NaN` como en libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) entraba en un bucle infinito con puntos de control NaN
porque su prueba de convergencia era la negación ingenua del `while (ABS > .5)` de C
(equivalente para valores finitos, no para NaN); ahora refleja a C exactamente y
termina con NaN. Ambas son fieles a C y afectan solo a entradas NaN.

---

### A7. Límite de redondeo de la pared de caja con `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Afectados:** `graphs-honda-tokoro` y (añadido el 2026-07-28, nuevo en el universo de 905
elementos) su hermano de `graphs/directed/` `tree-graphs-directed-honda-tokoro`
(ambos structural-match, maxΔ ≈ 1 pt en la única arista `n012->n011`). El
hermano difiere solo por los atributos `samearrowhead`, que no tocan el enrutamiento de este par:
su geometría de `n012->n011` es idéntica byte a byte a la del id aceptado
tanto en el port como en el oráculo, así que el mecanismo de abajo se transfiere tal cual.

**Qué difiere.** La pared de la caja del corredor de cabeza de `maximal_bbox` cae en
x=90 interna en C frente a x=89 en el port, para el puerto `samehead` compartido de las dos
paralelas `n012->n011`. La construcción de puerto compartido (`buildSharedPort`) y la
agrupación de paralelas son ambas conformes byte a byte con C; la brecha de 1 px es puramente un
artefacto del límite de redondeo de `round()`: ~1e-14 de ruido de coma flotante aguas arriba
empuja un valor situado exactamente sobre un límite `.5` al entero vecino. La
fórmula de `maximal_bbox` del port ya refleja exactamente la de C.

**Por qué no lo perseguimos.** `round()` es una primitiva por la que pasa cada arista enrutada del
corpus; empujar su comportamiento en el límite para igualar este único caso es un
riesgo de regresión en todo el corpus por 1 px en 2 aristas: la misma restricción de primitiva compartida
que el redondeo del casco de control señalado en
`bbox-class-control-hull-vs-curve`. Diagnóstico completo:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Redondeo `fp-contract`/FMA frente a IEEE estricto (`dot`) — CERRADA {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Estado (2026-10-12): cerrada.** Ningún id del corpus se acepta ya bajo esta clase; la
sección se conserva como documentación histórica. Las dos instancias conocidas son
**`conformant`**: `2620` (2026-07-11) y `2646` (2026-10-12).

**Decidido en cada sitio (2026-12-13, #336).** La salida del compilador del propio
oráculo enumera cada multiplicación-suma que clang contrae. Para cada una en una función
de C que el port tiene, un registro (`plans/issue-336-fma-contraction/harness/ledger/`)
indica qué hace el port: la fusiona mediante `fma()` (`src/common/fma.ts`), la deja
simple porque el producto es exacto, o la deja sin fusionar donde lo hace el bucle
vectorial principal del oráculo. Las llamadas a `fmin`/`fmax` pasan por
`src/common/libm-fminmax.ts`. `poly_init` ya se fusionaba antes de #336. Lo que sigue es
historia.

**Clase.** clang arm64 compila el binario del oráculo con `-ffp-contract=on`,
fusionando ciertas secuencias de multiplicación-suma en instrucciones FMA únicas;
el port se ejecuta en V8, que aplica el redondeo estricto de IEEE-754. Con entradas
idénticas al bit, ambos discrepan en 1-2 ULP en la expresión que el compilador eligió
contraer. Se conocían dos instancias, en dos sitios distintos, con dos mecanismos de
amplificación distintos:

- **2646**: el ULP surgía dentro de la resolución cúbica `points2coeff`/`solve3` de
  `Proutespline` y cambiaba directamente el recuento de raíces del ajustador de splines.
- **2620**: el ULP surgía en el bucle de extensión de vértices del polígono de `poly_init`
  (dimensionado de nodos) y lo amplificaba aguas abajo la truncación entera fiel por relajación de `ortho`
  hasta producir un cambio de empate de corredor de laberinto de igual coste.

**Cerrada: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tres tramos largos en modo smode (`edge2575`, `edge3905`,
`edge15467`) terminan en una pared de barrera con tangente paralela, de modo que la
cúbica de intersección de `splinefits` tiene una raíz casi doble. `points2coeff`
construye esa cúbica mediante una cancelación catastrófica; el oráculo fusiona
`route.c:397-398` y `solvers.c:43`, así que el port con IEEE estricto obtenía otro
recuento de raíces de `solve3`, un cruce espurio y una división a la mitad extra de `a`
(maxΔ 42.09). La conclusión anterior de que esto era irreducible («emulación FMA por
software en todo el ajustador de splines», con una corrección parcial refutada) quedó
refutada: los puntos de contracción son finitos y enumerables. El port refleja ahora
cada contracción de `points2coeff` (`route.c:397-398`), `splineintersectsline`
(371-372, 374, 360-361, 383-384), `solve3` (`solvers.c:41, 43, 46`) y su `solve2`
integrado (80, 85), y `solve3`/`solve2`/`solve1` se han vuelto a portar a la forma de C.
Las 42 432 llamadas capturadas a `Proutespline` de `2646` son idénticas al bit a las del
oráculo (fila del diario «T7 land»). Diagnóstico original (aún válido para el
mecanismo): `plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Afectados (histórico):** `2620` (era structural-match, maxΔ 585; 423 diferencias
en 24 trazados de aristas + 22 puntas de flecha). **Pasó a conforme el 2026-07-11**:
el port fiel del desbordamiento del búfer de adyacencia de `sgraph` + la contención bidireccional de
`chancmpid` (véase `.agent-notes/ortho-maze-circo-rca.md`) eliminó la
divergencia; la entrada de aceptación está retirada y esta sección se conserva como
documentación de la clase A8.

**Qué difiere.** La tubería de `ortho` (`splines=ortho`) es conforme byte a byte
con C dadas entradas idénticas, como se demostró inyectando la entrada exacta del laberinto
de C (coordenadas, `xsize`/`ysize`) en la etapa ortho del port: 378/378 segmentos enrutados
salen idénticos byte a byte, así que nada en `src/ortho` tiene la culpa.
La divergencia real son 1-2 ULP en la *entrada* del laberinto: el `ysize` del nodo (y, por
acumulación dentro del rango, `ND_coord.y`) calculado en el bucle de extensión de vértices del polígono de
`poly_init` de C (`shapes.c`), que con
`-ffp-contract=on` fusiona `R.x += sidelength*cosx` en una FMA que es ~1
ULP mayor que la aritmética IEEE estricta del port (ambos lados implementan la
expresión aritméticamente idéntica). `2620` tiene 173 nodos poligonales de anchura
fraccionaria; todos muestran C ≥ port en 1-2 ULP. Ese ULP lo amplifica —no lo
introduce— la relajación de Dijkstra de `ortho`, que trunca fielmente su
distancia acumulada en cada paso (`sgraph.c:165`, reflejado en el port como
`Math.trunc`) sobre pesos derivados de las extensiones de celda en bruto
(`maze.c:257`). La geometría desplazada un ULP invierte un empate de corredor de igual coste
en 4 aristas enrutadas (trazados + sus puntas de flecha); las diferencias restantes son
renumeración de ±1 pista como efecto en cadena de esos 4 cambios.

**Por qué se aceptó entonces (mostrado con un experimento controlado; historia).** Un
arnés de C independiente que variaba solo `-ffp-contract` reprodujo ambos lados en
el vértice hexagonal divergente: `-ffp-contract=on` → `310.29250168188713`
(coincide con el oráculo), `-ffp-contract=off` → `310.29250168188707` (coincide con
el port), con la operación divergente aislada en el vértice `i=3`
(`R.x=-0.50000000000000011` fusionado frente a `-0.5` sin fusionar). Un segundo
experimento de inyección de entrada (única variable: los valores de entrada de ortho) confirmó
el amplificador: dar al propio `orthoEdges` del port los `coord`/`xsize`/`ysize` exactos de C
reduce a 0 las 4 divergencias de corredor: el
código de ortho no tiene ningún defecto, simplemente es sensible (como lo es el propio
enrutamiento por coste de laberinto de C) a un desplazamiento de 1-2 ULP en su entrada.
En su momento se aceptó como un artefacto de compilación; ahora el port lo fusiona.
Diagnóstico completo: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Excepción emulada (no aceptada): `visibility.c:area2`.** Un sitio de contracción
SÍ se reproduce bit a bit en lugar de aceptarse: el `area2` de pathplan se compila a
`fnmul`+`fmadd` (primer producto exacto − segundo redondeado), de modo que su signo no es 0
para todos los puntos de un segmento, ni siquiera para un punto de consulta igual al bit a
un extremo del segmento. `src/pathplan/visibility.ts` fusiona el mismo producto, y
`src/pathplan/triang.ts:area2Sign` toma el signo: la diferencia simple decide donde los
signos simple y fusionado coinciden demostrablemente, y el valor fusionado lo hace en los
casos cercanos a cero. Hasta graphviz!5265 ([U12](#u12)) la función era `triang.c:ccw`, y
`Pshortestpath` fallaba cuando ese signo dejaba un punto final fuera de todos los
triángulos («destination point not in any triangle»): `makeMultiSpline` recurría entonces al
enrutamiento simple para cada 2-ciclo fusionado. Desde
[#450](https://github.com/knowvah/dot-engine/issues/450), un punto final a menos de 1e-6
por fuera toma el triángulo más cercano, en ambos lados.

---

### A9. Trigonometría de libm con 1 ULP → cambio de empate cocircular de CDT (multispline de `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Clase.** `Math.sin`/`Math.cos` de V8 no son idénticos al bit a `sin`/`cos` de la libm de Apple
(demostrado: discrepancia de 1 ULP en `2π·4.5/8`, uno de los ocho ángulos de esquina del
obstáculo elíptico). El redondeo trigonométrico de V8 también depende de la CPU y de la versión de Node: en ese ángulo, Node 22–26 en arm64 devuelven el valor desviado 1 ULP, mientras que Node 26 en x64 y Node 20 en arm64 devuelven el valor correctamente redondeado. Los recorridos y los RCA de este registro se ejecutaron junto al oráculo en su host macOS arm64. Las esquinas del octógono circunscrito de `makeObstacle`
heredan ese ULP, de modo que las coordenadas de entrada del enrutador de triángulos difieren de
las del oráculo en ≤6e-14. Los diseños simétricos (nodos del mismo tamaño en un rango/anillo) hacen
que los cuadriláteros del enrutador sean **exactamente cocirculares** en aritmética real, de modo que el
predicado exacto del incírculo queda en el filo de la navaja: el ULP de entrada invierte su signo,
la diagonal de Delaunay restringida cambia, y el polígono de corredor que fallaba en
`Pshortestpath` en el oráculo («destination point not in any triangle» →
retroceso a spline simple) tenía éxito en el port (o viceversa). Las splines resultantes
diferían en ~0.2–0.5pt. Desde graphviz!5265 ([U12](#u12)) un corredor ya no falla porque el
redondeo deje un vértice fuera, así que este efecto de la clase ha desaparecido; una
diagonal invertida aún puede elegir otro corredor. Hermana de las (ya cerradas) **A3**/**A8**: una restricción irreducible de portabilidad de
coma flotante por debajo de la semántica del código fuente de C: igualarla
exigiría reproducir en JS el redondeo exacto de `sin`/`cos` de la libm de Apple.

**Nueva línea base de 16.1.** A la geometría del corredor de multispline le faltaba la
contracción FMA de clang (el radicando de la esquina de elipse, `mkCtrlPts`, `DIST` =
sqrt(fmadd), el producto escalar de `line_intersect`); `f66ac638` (`fix(neato): mirror
fma contraction in multispline routing geometry`) la reflejó. `241_0` de twopi y de
neato —que esta clase había atribuido al empate cocircular de abajo— pasaron a
**conformes** (aceptaciones retiradas), y `42` de sfdp resultó no tener ningún empate
(es deriva A1, véase [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` de fdp pasó después a ser **conforme**, tras una segunda corrección de la triangulación en el port (el orden de los vértices de las caras tras un intercambio de aristas; véase el párrafo de fdp más abajo). `241_0` de circo pasó a ser **conforme** con `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: en arm64, el `Math.sin(9π/8)` de V8 queda a 1 ULP del valor de libm
correctamente redondeado, lo que movía una esquina de cada obstáculo elíptico e invertía
el corredor (aceptación retirada). El port ahora lee los nueve valores de esquina de una tabla de la libm del host, de modo que el resultado ya no depende del `Math.sin` del entorno de ejecución. `241_0` de sfdp fue rediagnosticado por la misma tarea y
ahora es A1 (véase el párrafo de sfdp más abajo).

**Afectados:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 diferencias de posición de etiqueta de arista cada uno: el ULP de libm surge en
la trigonometría de vértices unitarios de `poly_init` (`hypot`/`atan2`/`sin`), pone la
altura calculada de un nodo un ULP más allá del mínimo que el oráculo alcanza
exactamente, y se propaga a través de `floor()` en la carga del R-tree de xlabel hasta un
único cambio de etiqueta candidata. Se probó y REFUTÓ una corrección con `hypot` correctamente redondeado:
arregló `2343` pero hizo regresar `2168_3`, cuyo dimensionado de octógono
pasa por la misma llamada en la que el valor del oráculo NO es el correctamente
redondeado: ninguna política determinista de `hypot` coincide con el oráculo en ambos).
`2168_1` estaba originalmente en esta clase pero pasó a ser
conforme cuando el port emuló el `ccw` con fp-contract del oráculo
(`triang.ts` de pathplan): su fallo de corredor lo gobierna el rechazo de extremos en vértice de
`pointintri` con FMA, que el port reproduce ahora
bit a bit, así que el empate de ULP de la diagonal de CDT ya no aflora ahí. Desde
graphviz!5265 ([U12](#u12)) el corredor no falla en ninguno de los dos lados, y `2168_1`
es igual al nativo en neato, circo, fdp y sfdp.

**Por qué se acepta (irreducibilidad demostrada con un experimento controlado).** La
propia CDT queda exonerada: el `mkSurface` del port es un port fiel de la inserción
incremental de GTS 0.7.6 (`cdt.c`: división 1→3 + `swap_if_in_circle` recursivo,
aristas de restricción creadas de antemano e inintercambiables,
imposición de restricciones con `remove_intersected_*` + `triangulate_polygon`), y
un arnés de C independiente que enlaza la **biblioteca GTS real** y recibe las entradas
exactas al bit del enrutador del port reproduce la triangulación del port cara por cara
(2168_1: 22/22; 241_0: 185/185). La evaluación exacta en racionales del determinante del incírculo
sobre los dos conjuntos de entrada confirma el cambio de signo (+1 con las entradas del
port, −1 con las del oráculo). La variable residual, la diferencia de 1 ULP en
trigonometría, se aisló comparando directamente los patrones de bits de `Math.sin`/`sin`.

**Aceptación en la pista de motor (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> Las **pistas xdot de motor** de twopi/circo
(`parity-twopi.json` / `parity-circo.json`, oráculo nativo `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, comparación semántica de operaciones de dibujo a
±0.01; véase `test/golden/compare-xdot.ts`) hacen aflorar este mismo mecanismo
con independencia del sondeo SVG del motor dot citado arriba: twopi `2239` (1
diferencia de operación de dibujo: el cambio de posición del texto de etiqueta de arista `_ldraw_`, el mismo
ULP de trigonometría de vértices unitarios de `poly_init` propagándose por la cadena de R-tree de
xlabel con `floor()`; `2343`, `share-b29` y `windows-b29`, aceptados originalmente
bajo esta entrada, se *corrigieron* el 2026-07-11 con la contracción fmadd fiel en
`polylineMidpoint`; véase el párrafo de la familia b29 más abajo) y circo `241_0` (41
diferencias de operaciones de dibujo, Δ≈0.2pt en la bézier enrutada de la arista `1->2`: el mismo
cambio de corredor por diagonal de CDT; diario de decisiones, entrada de 2026-07-10 «CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed»; **retirado el 2026-10-23**: conforme desde que el port toma `cos`/`sin` de la libm
del host para el octógono del obstáculo, véase la nueva línea base de 16.1 de arriba). Aceptado a nivel de pista de motor mediante
`test/corpus/accepted-divergences-engines.json`, combinado en
`PARITY-twopi.md`/`PARITY-circo.md` por `parity-report.ts`: la misma combinación
que `accepted.ts` hace para el `PARITY-dot.md` de la pista dot.

**circo `2475_2` y `2095_1`: empate de `hypot` cocircular en closestNode
(corregido).** En un componente de 28 nodos de este grafo de 10762 nodos, el
`getRotation` de circo (`circpos.c:73-92`) elige el nodo del bloque más cercano
al origen del diseño mediante `hypot` para decidir la rotación del subbloque.
Dos nodos cocirculares son prácticamente equidistantes; el `Math.hypot`
correctamente redondeado de V8 y el `hypot` de la libm de Apple redondean esa
distancia con 2 ULP de diferencia, lo que invierte el `<` estricto, selecciona
otro nodo y rota/refleja el subbloque ~20° (se mueven 18 nodos, máx. 296.7pt;
los otros 10744 nodos son idénticos al bit, igual que el árbol de bloques, el
orden circular y cada `centerAngle`). `2095_1` caía en el mismo empate (2197
diferencias de operaciones de dibujo, tres rotaciones rígidas de bloques). Ambos
estuvieron aceptados hasta el 2026-10-16, cuando la búsqueda del nodo más
cercano pasó a usar el modelo exacto al bit del `hypot` de Apple en el port
(`src/common/libm-hypot.ts`); ahora ambos son conformes. Reproducción
independiente: `.agent-notes/circo-2475-590-repro.dot`; análisis de causa raíz
completo: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470`: ULP de coordenada radial amplificado por el R-tree de xlabel.**
(Historial desde graphviz 16.1.2: `2470` salió de todos los recorridos de motor con
[la omisión del renderizado](#render-skip-16-1-2), y sus entradas de registro están
retiradas. El `twopi` nativo sigue renderizándolo.)

2470 es un grafo de 140 aristas cuyas etiquetas de arista HTML `<table>` se agrupan en
anclajes radiales casi coincidentes. En la familia neato, las etiquetas de arista se colocan
como etiquetas externas con el colocador voraz de xlabel (`label/xlabels.c`),
que elige la esquina candidata con menos solapamiento mediante un R-tree ordenado por Hilbert.
Las splines y las coordenadas de nodos del port coinciden con el oráculo con la precisión de
emisión (cero diferencias de spline/nodo/bbox incluso a 1e-7), pero la `ND_coord.y` radial de un nodo
difiere en ~2 ULP (`sin`/`cos` de la libm de Apple frente a `Math` de V8), muy
por debajo del listón de conformidad, aunque cae a horcajadas sobre el límite de
`floor(pos.y − sz.y/2)` exactamente en 0 en `objplpmks`, invirtiendo el rectángulo de R-tree de ese objeto
en una unidad. El cambio del orden de Hilbert/agrupación del árbol hace que `RTreeSearch` pode
una rama distinta, así que ~140 etiquetas saltan cada una a la esquina candidata vecina
(cada diferencia es un paso fijo de (+anchura, −altura de línea)). El colocador, el orden de objetos,
el redondeo de rectángulos, `CombineRect` (que refleja fielmente la rareza de mín-mín de C)
y la clave de Hilbert de int32 se verificaron fieles cada uno; la
divergencia es el ULP de trigonometría radial aguas arriba, irreducible por la misma razón
que twopi `1855`. Aceptado el 2026-07-11; análisis de causa raíz completo:
`.agent-notes/twopi-2470-rca.md` (que documenta además que el «acierto» matinal
del id fue un artefacto de un binario de oráculo obsoleto, no una regresión
del port).

**osage `1855`: borrón de fp-contract en los vértices de obstáculo (osage, corregido).** Distinto de la entrada de espejo
radial de twopi `1855` de arriba: con osage, los centros de nodos son exactos al bit
respecto al oráculo, y las 110 diferencias de operaciones de dibujo son tres aristas enrutadas
por obstáculos colocadas en el lado espejo de una fila de nodos (X exacta al bit, Y espejada). Los
vértices del octógono de obstáculo obtenidos de
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) difieren
de C en 3–4 ULP porque el `-ffp-contract=on` de clang fusiona las cadenas `a·b±c`
de `ellipse_tangent_slope`/`line_intersection` en FMA de un solo redondeo,
mientras que V8 redondea cada operación: el redondeo fusionado de C colapsa una columna de canal
de valores x de esquina en un único doble idéntico al bit (exactamente colineal),
mientras que el del port la divide en dos valores separados 1 ULP. Eso invierte la prueba de
tangencia `clear()` de visibilidad —el canal ya no está bloqueado—, añadiendo ~20
aristas de visibilidad, y Dijkstra resuelve el empate de homotopía arriba/abajo hacia el
lado espejo. Experimento controlado: inyectar las coordenadas exactas de obstáculos de C
en el port, por lo demás intacto, da **cero** aristas divergentes,
exonerando por completo la cadena de disposición legal, visibilidad, Dijkstra y splines;
inyectar solo el `cos`/`sin` de libm de C no tiene efecto. Aceptado el
2026-07-11; análisis de causa raíz completo: `.agent-notes/osage-spline-family-rca.md`.
Corregido por `af7e291b`, que modela las multiplicaciones-sumas fusionadas del oráculo: el
barrido del 2026-12-16 tiene `1855` de osage pasando en xdot, json y plain, así que sus
entradas de motores, json y plain están retiradas. El mismo barrido retira las entradas json
de `2183`, `56` y `graphs-viewport` de fdp, que ahora son conformes.

**Familia b29 (twopi, corregida).** Las cuatro variantes b29 compartían un único filo de
navaja: la etiqueta de arista `EqmtTyp` (`Node14732->Node14731`) caía en un empate
exacto de selección de lado de placeLabels cuyo resultado dependía de la deriva de 1 ULP
del diseño de twopi en los objetos circundantes. Con la contracción fmadd fiel en
`polylineMidpoint` (corrección de la familia states, 2026-07-11), el anclaje de etiqueta
del port pasó a ser idéntico al bit al del oráculo, pero el empate aún se resolvía al
revés en dos de las cuatro variantes (`graphs-b29`, `linux.i386-b29`) mientras que las
otras dos (`share-b29`, `windows-b29`) ya eran conformes, y la diferencia de etiqueta A9
aceptada de `2343` desapareció por completo. Cota: 1 operación de dibujo, Δ12pt en la y
de la etiqueta. El 2026-10-20 toda evaluación de Bézier en el port pasó a realizarse
mediante un único `bezier()` fusionado, igual que clang contrae el `Bezier` de graphviz
(`e37e72f0`). Eso eliminó la deriva aguas arriba: `graphs-b29` y `linux.i386-b29` ahora
también son conformes y sus aceptaciones quedan retiradas. Análisis de causa raíz
completo: `.agent-notes/twopi-states-rca.md`.

El mismo filo de navaja de placeLabels afloró en la pista de **osage** (aceptado el
2026-07-11, análisis de causa raíz completo: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` y `share-b29` (2 diferencias de operaciones de dibujo cada uno: el
anclaje x de una etiqueta de arista cae en 878.28 frente a 841.06, colocada
simétricamente respecto al punto medio de la spline, idéntico al bit, 859.67, es decir,
±la mitad del ancho de la etiqueta; las dos variantes son espejo una de otra) y `1652`
(2 diferencias de operaciones de dibujo: dos aristas invierten cada una un anclaje de
etiqueta respecto a un punto medio idéntico, una en x y otra en y, con splines y puntas
de flecha idénticas al bit; el oráculo renderiza por completo, así que esto no es la
conocida intermitencia de timeout nativo). En todos los casos la geometría de las
aristas era exacta al bit y solo el empate de selección de lado de la etiqueta se
resolvía al revés con el entorno desplazado 1 ULP. El `bezier()` fusionado del
2026-10-20 (`e37e72f0`) eliminó también esa deriva: los tres ahora son conformes, al
igual que el `2371` de osage no aceptado, y sus aceptaciones quedan retiradas.

La pista de osage lleva el triple `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; aceptado el 2026-07-11, análisis de causa raíz completo en
`.agent-notes/patchwork-tail-rca.md`): la única operación divergente es el
`cos(π+θ)` trascendente desnudo en un vértice de cuadrilátero distorsionado con orientación 180:
el `Math.cos` de V8 está correctamente redondeado mientras que el `cos` de la libm de Apple conlleva un
error de ±1 ULP dependiente del argumento (así que solo con libm se cumple `|cos(π+θ)| ≠
|cos(θ)|`); el delta de 1 ULP en el tamaño del nodo alimenta el `GRID`/`ceil` de pack, rompe un
empate de perímetro, y qsort coloca dos componentes en las celdas de empaquetado del otro:
un intercambio rígido de nodos enteros sin error de forma ni de enrutamiento. Ninguna
reescritura determinista puede reproducir una función trascendente de libm no correctamente
redondeada: la forma de manual de A9.

El mismo mecanismo se confirmó el 2026-07-28 en el hermano mayor
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nuevo en el
universo de 905 elementos; 112 diferencias de operaciones de dibujo, solo osage). La operación divergente
es el mismo sitio de 1 ULP de `cos(π+θ)` del nodo `9004` (los valores `bb.x` de C y del port
coinciden con el análisis de causa raíz original byte a byte), pero en esta entrada de 76 nodos la
propagación pasa por `arrayRects` de osage: `acmpf` ordena las celdas de empaquetado
por la suma en bruto `width+height`, y la anchura un ULP mayor de libm hace que
`9004` se ordene estrictamente antes que sus hermanos rotados `9000/9002/9006`, mientras
que el valor correctamente redondeado de V8 deja un empate exacto a 4 bandas que el
qsort inestable ordena de otro modo: celdas distintas en orden de filas, un intercambio
`9002`/`9006` y una cascada de `fmax` de anchura de columna que desplaza 8 vecinos en x.
Dar al propio `arrayRects` del port los tamaños de nodo de C frente a los tamaños de nodo del port
reproduce los 10 nodos movidos del barrido con deltas de x coincidentes al byte,
cerrando la cadena causal.

Se rastrearon hasta su causa raíz y se aceptaron otras dos instancias de pista de motor el 2026-07-11
(análisis de causa raíz completo: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 diferencias de operaciones de dibujo:
atribuido entonces al mismo empate cocircular de incírculo de CDT que la entrada de circo
de arriba; **retirado en graphviz 16.1**: es conforme desde `f66ac638`, así que el
cambio de corredor de 14 puntos frente a 8 puntos era la contracción FMA sin reflejar,
no un empate) y circo
`windows-tree` (10 diferencias de operaciones de dibujo en una arista de abanico: la trigonometría de colocación de circo
deja `node2.y` un único ULP por encima de `node8.y` en torno al
valor exactamente simétrico 18.0, y la selección de puerto de cabeza dyna de `closestSide` cambia TOP/BOTTOM en
ese empate exacto; las posiciones y cajas de nodos son por lo demás idénticas al bit a las del
oráculo; **retirado el 2026-10-18**: es conforme desde que el DIST2 del port usa la forma fusionada de clang, que resuelve ese empate exacto como C).

**Pista de motor sfdp: `241_0` (reclasificado de A9 a A1, 2026-10-23; retirado el
2026-12-24).** No tiene ninguna diferencia por encima de 0.01 pt desde graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): la deriva de abajo sigue ahí y solo mueve los
últimos dígitos, porque ambos lados enrutan ahora todos los corredores del grafo (el nativo
pasa cuatro puntos finales por la rama nueva). El resto de este párrafo es historia.
<a id="a9-sfdp-fp-ties"></a> La pista xdot de motor de sfdp (`parity-sfdp.json`,
`dot -Ksfdp -Txdot` nativo, ±0.5) incluía aquí `241_0` como el empate cocircular de
incírculo de CDT. `fix(T28)` lo rediagnosticó con un sfdp nativo instrumentado:

- `241_0`: 7 diferencias de operaciones de dibujo en la arista 1->2 (`ptCount 8 vs 20`).
  El layout deriva desde el primer término de fuerza repulsiva, donde `pow(dist, 2)` de la
  libm de macOS devuelve 1 ULP por debajo del redondeo correcto (nivel más grueso,
  iteración 22; véase la entrada de `pow` de la libm del host en las carencias de fidelidad
  de diseño), y el enfriamiento adaptativo lo amplifica hasta posiciones al filo de la
  navaja en las que la arista 1->2 se enruta de otra forma. Inyectar los valores nativos de
  `pow` hace idénticas todas las líneas de traza y el xdot final. El residuo de
  enrutamiento visto con posiciones inyectadas era en parte un artefacto de la inyección y
  en parte el `Math.sin(9π/8)` de V8 (1 ULP desviado en arm64) en el octógono del obstáculo, que el port ahora toma
  de la libm del host (la corrección que también hizo conforme `241_0` de circo). Lo que
  quedaba era deriva A1.

> **`42` de sfdp reclasificado de A9 a deriva A1 (sincronización con graphviz 16.1).**
> Aparecía aquí como un empate de incírculo de CDT/libm. La misión encontró otra cosa
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): el antiguo cambio de corredor
> era un error de port de FMA en la geometría del corredor de multispline, corregido por
> `f66ac638` (`fix(neato): mirror fma contraction in multispline routing geometry`); con
> las posiciones nativas inyectadas, el port reproduce ahora exactamente el xdot nativo.
> El residuo restante (desplazamientos de nodos de 0.06-0.65 pt) es deriva iterativa
> sembrada por un desacuerdo de 1 ULP entre `pow(dist, 2)` de la libm de Apple y el `pow`
> ARM del port en el nivel más grueso, amplificado por los niveles más finos: A1
> (véase [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` reclasificada de A9 a A1-drift (2026-07-22).** Antes figuraba
> aquí como «el hermano de hypot» (deriva inferior a 0.7pt en las aristas de un
> nodo de nombre vacío `""->"4"`). Ese residuo era un **artefacto del arnés**: la expresión regular
> `GVTS_POS` del inyector de atribución exigía ≥1 carácter de nombre, así que el nodo de nombre `""` nunca
> se inyectaba y arrastraba sus dos aristas incidentes. Con el inyector corregido para aceptar
> nombres vacíos (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), `2095` de sfdp
> se inyecta con **0 residuo**: pura deriva de fuerzas, cubierta por la clase A1-drift
> calculada, no un empate de coma flotante en el enrutamiento. Su aceptación por id se eliminó de
> `accepted-divergences-engines.json`. (Mismo hallazgo que `2095` de fdp, abajo.)

**Nuevo experimento controlado (2026-07-21).** Una sonda de `hypot` nativo frente a V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): compilar el
`hypot` de C del sistema y compararlo con `Math.hypot` de Node en entradas representativas
de desviación de arista plana muestra una discrepancia de 1 ULP en 2 de 6 (Δ 7.1e-15 y
5.7e-14): el filo de navaja del umbral de división que cambia el recuento de subdivisiones.
Irreducible: ningún `hypot` portable reproduce la libm de Apple (el precedente de
`arm-pow.ts` para el mismo límite). `sfdp.241_0`, aceptado en su día bajo esta clase,
fue deriva A1 desde T28 y está retirado (véase arriba). `sfdp.42` **no** forma parte de esta clase: su
entrada de registro es A1 (`comparisons/sfdp-42.md`) y la sonda de arriba no la explicó.

La pista xdot de motor de **fdp** (`parity-fdp.json`, `dot -Kfdp -Txdot` nativo,
±0.5) antes mostraba el mismo grafo, `241_0`, como parte de esta clase: con las
posiciones exactas previas al enrutamiento del oráculo inyectadas, quedaban 11
diferencias numéricas de `unfilled_bezier` en una arista (`0->1#0`, maxΔ 3.39pt),
y se atribuían al empate cocircular de incírculo. Esa atribución era errónea.
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) halló un error de port: `swap_if_in_circle` de GTS construye sus
dos caras nuevas como `gts_face_new(en, e5, e2)` y `gts_face_new(en, e3, e4)`
(`cdt.c:509-511`), y `gts_triangle_vertices` lee una cara según el orden de sus
aristas, así que el nativo las lista como (v3, v4, v2) y (v4, v3, v1); el port
guardaba ambas rotadas una posición, y `triCenter` del enrutador de multispline
sumaba los vértices en ese orden. Con el orden corregido, `241_0` de fdp coincide
con el nativo en todas las pistas (xdot pasa, json conforme, plain y stderr
iguales), y sus entradas de `accepted-divergences-engines.json` y
`accepted-divergences-json.json` están retiradas. `2095` de fdp, en cambio, es **A1-drift, no A9**: inyectar el
único nodo de nombre vacío (tras corregir el inyector de atribución para aceptar
nodos de nombre `""`) reduce su residuo a cero: la anterior «cola A9» era el
nodo vacío sin inyectar arrastrando sus aristas incidentes. La aceptación de `2095` de sfdp fue
el mismo punto ciego: una nueva regeneración de la atribución de sfdp (2026-07-22) con el
inyector corregido confirmó que también se inyecta a 0, y su aceptación se eliminó (véase la
nota `2095 reclassified` de arriba).

**sfdp `2168_3` — `sin` de libm de Apple a 1 ULP en `poly_init` (resuelto el 2026-12-24).** Desde graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) ambos lados enrutan la arista y no imprimen nada, y el xdot es igual byte a byte; la diferencia de `sin` sigue ahí y no cambia ninguna salida. El resto de este párrafo es historia. **Afectado:** sfdp `2168_3` (solo stderr: el port emite una advertencia `Pshortestpath` adicional; el recorrido de la pista xdot pasa, porque ambos lados recurren a líneas rectas). **Qué difiere:** `shapes.c:2329` calcula `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); para gamma = 1.0092081171617377, la libm de macOS devuelve 0.8464104077694533 y V8 el valor correctamente redondeado 0.8464104077694532 (1 ULP). La diferencia llega al enrutador multispline (`neatosplines.c:428,444` → `multispline.c:598`) como punto 10/18 del enrutador, y 28.391789367446776 frente a …78; el trapecio cocircular (puntos 9, 10, 15, 16) se triangula entonces con otra diagonal de Delaunay, de modo que el polígono de corredor de la arista 1 difiere y `Pshortestpath` falla en el polígono del port. **Por qué se acepta:** un experimento controlado que inyecta solo ese valor de `sin` deja stderr, triángulos, polígonos y xdot idénticos al nativo (`atan2` solo no basta); las posiciones de sfdp son idénticas bit a bit, y se descartaron el predicado incircle, pathplan, el hypot de `makeObstacle` y el orden aritmético del anillo de contorno. Igualarlo exige un modelo exacto al bit del `sin` de Apple, cuyo código fuente no es público; ningún código portable puede reproducirlo (misma frontera que el precedente `arm-pow.ts`). **Evidencia:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), fila 2026-10-20 T13.

---

### A10. Límite de tamaño de `Map` de V8 en el empaquetado de poliominós (`2784`, cinco motores basados en empaquetado) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Estado en graphviz 16.1.3: vigente, pero fuera de los recorridos y sin entradas desde el
2026-12-25** (último párrafo de esta sección). 16.1.3 satura el tamaño de página
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), y el port también, así que `2783` y `2784` son
conformes en el sondeo de `dot`. El límite en sí no cambia. El port lanza
`Map maximum size exceeded` en ambos ids, en los cinco motores, en xdot, `json` e imagemap
(30 de 30 ejecuciones, 2026-12-14). El oráculo 16.1.3 con parches sí termina: en `2783` con
`circo` imprime step 2147483647 y 2 011 656 764 celdas, los mismos números a los que llega
el port, con 68.4 GB residentes (2026-12-15).

El resto de esta sección describe graphviz 16.1.2.

**Afectados:** `2784` y `2783` en `circo`, `twopi`, `neato`, `fdp` y `sfdp`. El port
lanza un error en los recorridos xdot, `json` e imagemap de los cinco motores. En los
recorridos `plain`, el propio oráculo nativo no termina dentro del presupuesto de 300 s
del recorrido, así que esas filas son errores del oráculo (la excepción es `2783` en
`sfdp` `plain-ext`: el nativo termina y el port lanza un error). El nativo tarda de 180
a 410 s en estas entradas, así que una fila `json` o imagemap también puede aparecer
como error del oráculo cuando la máquina está cargada. En `dot`, `osage` y `patchwork`
pasan ambos.

`2783` tiene la misma forma que `2784` y entró en los recorridos en graphviz 16.1.2. En
16.1.2 sus 15 filas de error del port no tenían entrada de registro, así que los paneles las
mostraban como errores del port no aceptados, y lo mismo ocurría con las filas `json` de
`2784` en `twopi`, `neato`, `fdp` y `sfdp`. Desde `1ac8efd5` hasta las entradas de 16.1.3 de
arriba, ninguna de las 30 filas tuvo una.

**Qué ocurre.** `lib/pack/pack.c` registra en un `PointSet` las celdas que ocupa un
componente. Para `2784` (un único nodo de 3e16 pt de alto, `splines="ortho"`) la
aritmética entera fiel de `step`/colocación necesita 2 011 656 764 celdas; el nativo
16.1.0 termina en 482 s usando 67.3 GB residentes (101 GB de pico). El `PointSet` del
port es un `Map` de JavaScript, que V8 limita a 2^24 entradas, así que lanza
`Map maximum size exceeded`.

**Por qué se acepta.** Un límite del entorno de ejecución por debajo del código, no una
laguna lógica; la causa es la aritmética fiel de `97fcccd8` (antes el port calculaba un
diseño pequeño y erróneo y nunca llegaba al límite). El resultado aceptado es un error
lanzado en lugar de un veredicto `diverged`, así que hasta el 2026-12-26 las entradas de
`accepted-divergences-engines.json`, `accepted-divergences-json.json` y
`accepted-divergences-map.json` declaraban `verdict: "port-error"` con
`errIncludes: "Map maximum size exceeded"`. Evidencia:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Excluidos de los recorridos desde el 2026-12-25.** Ambos ids están en
`test/corpus/engine-exclusions.json` para estos cinco motores: el nativo necesita minutos y
unos 65 GB cada vez para confirmar este límite. Sus entradas de registro están retiradas.
Un fallo distinto en estos ids ya no aparecería en los recorridos.

### A11. Orden de caras de Delaunay en GTS con entrada degenerada — CERRADA {#a11-gts-delaunay-face-order-on-degenerate-input}

Cerrada por [U13](#u13): el oráculo triangula sin GTS y da sus caras en un orden fijo que el port sigue ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS numeraba las caras según el orden de una tabla indexada por puntero, así que el propio orden del nativo cambiaba entre ejecuciones: 60 ejecuciones sobre una entrada degenerada dieron 22 salidas. `test/triangulation/oracle.test.ts` compara las caras con las de C, en orden.

### A12. Sin prefijo `<stdin>: ` en los errores del lexer {#a12-no-stdin-prefix-on-lexer-errors}

**Afectados:** Errores de sintaxis de DOT que informa el lexer (`aagerror`) por stderr.

**Qué difiere.** La CLI nativa `dot`, al leer la entrada estándar, imprime `<stdin>: syntax error in line N …`; el port imprime el mismo mensaje sin el prefijo `<stdin>: `.

**Por qué se acepta.** `aagerror` (`lib/cgraph/scan.l:157`) añade `InputFile: ` solo cuando `InputFile` está establecido. La CLI lo fija en `<stdin>` al leer la entrada estándar; el punto de entrada de biblioteca `agmemread`, que el port refleja, lo deja sin establecer y no imprime prefijo. El port no tiene CLI, así que no hay ningún `InputFile` que informar. La sonda de stderr normaliza el prefijo al comparar.

### A13. Color de relleno liberado en la reproducción de `_background` (svg) — CERRADA {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 libera los colores de parada de un `bgcolor` de degradado después de que `emit_xdot` haya reproducido las operaciones de dibujo del grafo, no antes (incidencia upstream [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Una operación sin color de relleno propio imprime ahora la primera parada del degradado también en la salida nativa, como siempre hizo el port. `src/gvc/emit-xdot.test.ts` y `draw-replay-a13` comparan ambos exactamente.

### A14. Una arista auxiliar por cada par de clusters hermanos (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Afectados:** `2475_1` en `dot`, un grafo de 5 711 clusters hermanos. Con el heap predeterminado de V8 (4 192 MB en la máquina de referencia) el renderizado del port termina en `JavaScript heap out of memory`, así que el sondeo de dot da a este único id un heap mayor (`PORT_HEAP_MB` en `test/corpus/survey.ts`).

**Qué ocurre.** `separate_subclust` (`lib/dotgen/position.c:454`) añade al grafo de restricciones de la coordenada x una arista auxiliar por cada par de clusters hermanos cuyos intervalos de `rank` se solapan, y todas permanecen asignadas hasta `remove_aux_edges`. En `2475_1` se solapan todos los pares: 16 304 905 aristas. El nativo 16.1.0 gasta unos 423 B en cada una y alcanza un pico de 8.41 GB residentes. El port construye las mismas aristas en el mismo orden (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Por qué se acepta.** El crecimiento es propio del algoritmo en C, cuadrático en el número de clusters hermanos, y el pico del nativo por sí solo es el doble del heap predeterminado de V8. La parte propia del port ha desaparecido: una arista auxiliar costaba 995 B, porque cada una llevaba además dos objetos `Port` y un `Map` de atributos vacío; ahora cuesta 458 B. En la tabla, `cN` son los primeros N clusters de `2475_1`, y cada celda da el pico de memoria residente y el tiempo de ejecución.

| Entrada | Pares de clusters | Nativo 16.1.0 | Port antes de la corrección | Port |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Evidencia: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Cadenas de color escapadas en svg `fill=` y `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Afectados:** Salida svg para una lista de colores cuyo primer elemento es un nombre de color conocido y cuyos elementos posteriores contienen `"`, `&`, `<` o `>`, en el relleno de un nodo de punto o en el relleno de una punta de flecha, por ejemplo `fillcolor="red:\" onclick=\"x"`.

**Qué difiere.** En svg, un nombre de color conocido conserva la cadena completa de la lista, y el nativo la escribe sin procesar en el atributo (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), de modo que `"` cierra el atributo y `onclick="x"` pasa a ser un atributo propio: `<ellipse fill="red:" onclick="x" …>`. El port escapa la cadena como XML: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. El relleno del texto (`svg_textspan`) se escapa igual. Una cadena de color sin esos cuatro caracteres se escribe byte a byte como la escribe el nativo.

**Por qué se acepta.** Es una corrección de seguridad, tomada por decisión del mantenedor (#319, 2026-12-11) en lugar de la regla de ADR-0003 según la cual solo una corrección upstream incorporada puede cambiar el comportamiento del port: la salida del nativo permite que DOT no confiable añada atributos, como manejadores de eventos, al SVG. Issue upstream: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fija la salida escapada para la sonda `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Un carácter parcial al final de una cadena xdot se descarta {#a16-partial-character-in-an-xdot-string}

**Afectados:** texto xdot escrito a mano o por otra herramienta, cuando el recuento de bytes de una cadena termina dentro de un carácter multibyte. Ese texto viene de tres sitios: `_background`, un atributo de dibujo almacenado que `-Tjson` vuelve a leer (por ejemplo `_tldraw_`), y uno que `getDrawOps` lee porque el renderizador no lo sustituyó (por ejemplo `_draw_` en un nodo invisible). Graphviz nunca escribe un recuento así. No se conoce ninguna entrada del corpus que lo contenga.

**Qué difiere.** La cadena termina en su último carácter completo. El nativo (`lib/xdot/xdot.c:parseString`) conserva además los primeros bytes del siguiente, que no son UTF-8 válido: `T 1 2 0 5 1 -ÿ` tiene el texto `""` en el port y el único byte `C3` en el nativo. Un mensaje que nombre la cadena cambia con ella: para `S 5 -bold中` el nativo advierte que el estilo `bold` + `E4` no se admite, y el port lee el estilo admitido `bold` y no imprime nada. El número de operaciones y el indicador de error de análisis son los mismos: ambos se detienen en el recuento y descartan las operaciones siguientes, sin advertencia.

**Por qué se acepta.** Decisión del mantenedor sobre [#330](https://github.com/knowvah/dot-engine/issues/330): el flujo de operaciones sigue a C, y el carácter parcial se descarta. `src/xdot/parse-string-bytes.test.ts` lo fija contra la salida de libxdot.

### A17. Ojo de pez topológico: posiciones finitas donde C divide por cero {#a17-topological-fisheye}

**Afectados:** solo `@knowvah/dot-engine/topfish`, para un grafo de un nodo, uno cuyos nodos están todos en un mismo lugar o sobre una misma línea, o uno con tantos nodos en un mismo lugar que una vecindad entera (hasta 41 elementos) no tiene extensión.

**Qué difiere.** El `rescale_layout_polar` de Smyrna (`lib/topfish/rescale_layout.c`) divide por la altura del diseño y por la longitud media de arista alrededor de cada elemento, y da NaN o infinito cuando alguna es 0. El port siempre da posiciones finitas dentro del área. Además muestra el foco como un elemento propio cuando hay más de `fineNodes` nodos sobre él, donde C puede fusionarlo. Cuatro cosas no influyen en qué imágenes son correctas, pero hacen que las del port difieran de una ejecución concreta de Smyrna: el orden de los vecinos (el de C sigue direcciones de memoria), la elección entre dos diagonales de puntos sobre un círculo, los números aleatorios (fijos aquí) y el área, que no se recorta a números enteros.

**Por qué se acepta.** Un visor no puede dibujar un nodo en NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) enumera cada diferencia con su motivo. `test/topfish/oracle.test.ts` compara cada paso con los de C y fija para qué grafos C no da ninguna posición finita; `src/topfish/topfish.test.ts` comprueba las del port en los mismos grafos.

### A18. Eliminación de solapamientos: las aristas de Delaunay de puntos sobre un círculo — CERRADA {#a18-delaunay-edges}

Cerrada por [U13](#u13): el oráculo sigue ahora las mismas reglas que el port ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), y las 14 filas xdot aceptadas pasan, igual que sus filas `json`, imagemap y `plain`. No queda ninguna entrada. Desde el 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) hasta entonces, el port tomaba la diagonal desde el de menor número de cuatro puntos sobre un círculo, donde el nativo tomaba la que GTS alcanzaba por casualidad, y el port conservaba aristas de la envolvente convexa que GTS omitía. La [página de comparación](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) conserva el registro.

---

## Correcciones upstream incorporadas (serie U) {#u-series}

El oráculo de conformidad es graphviz 16.1.3 más los parches de
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
La corrección de U1 se fusionó upstream después de la etiqueta 16.1.3, como `e0c59b69a`
(graphviz 17.0.0). El parche incorporado es ahora ese commit fusionado, aplicado con
cherry-pick sobre la etiqueta 16.1.3.
Una fila entra en la serie U solo cuando su merge request upstream está presentado
(ADR-0003, D2); a partir de entonces se incorpora el parche, y el port sigue la corrección
de C. Una corrección que solo existe como rama o incidencia del fork se queda donde está
(por ejemplo, bajo A15 o la parte 10). Una entrada de la serie U no es un delta aceptado:
el port y el oráculo con parches coinciden, y el parche se descarta cuando la corrección
llega a una versión que fijemos.

U2 a U4 se incorporaron el 2026-12-12, por delante del port
([#374](https://github.com/knowvah/dot-engine/issues/374)). El port sigue U2 desde
[#376](https://github.com/knowvah/dot-engine/issues/376), U3 desde
[#377](https://github.com/knowvah/dot-engine/issues/377) y U4 desde
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Corrección | Upstream (MR/incidencia) | Parche | Estado | Descartar cuando |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` en `-Tplain` y `-Tplain-ext` ya no lee memoria liberada cuando imprime una etiqueta que no necesita comillas ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | fusionado upstream (17.0.0), incorporado sobre 16.1.3 | al mover la versión fijada a una que contenga `e0c59b69a` |
| U2 {#u2} | Un nodo que está a la vez en un clúster y en un conjunto de rango sale del clúster sea cual sea el que aparezca primero en la entrada, así que los clústeres y los conjuntos de rango ya no se unen: `rank.c:collapse_sets` procesa los conjuntos de rango antes que los clústeres. Cambia 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 y 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | fusionado upstream, incorporado sobre 16.1.3; el port lo sigue desde [#376](https://github.com/knowvah/dot-engine/issues/376) | al mover la versión fijada a una que contenga la corrección fusionada |
| U3 {#u3} | Un conjunto restringido a la vez al primer y al último rango se queda en el primero, con una advertencia, en lugar de formar un ciclo (`trouble in init_rank`): `rank.c:minmax_edges`. Un conjunto está en el primer rango como `min` o `source`, y en el último como `max` o `sink`. Cambia 1328 y 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | fusionado upstream, incorporado sobre 16.1.3; el port lo sigue desde [#377](https://github.com/knowvah/dot-engine/issues/377) | al mover la versión fijada a una que contenga la corrección fusionada |
| U4 {#u4} | `concentrate=true`: las cabezas de las aristas fusionadas se recortan a su propio nodo, las aristas repetidas hacia y desde clústeres se dibujan una sola vez, y las aristas a puertos distintos de un nodo ya no se pierden. Cambia 2764, 2764_1, 2765, 2765_1 y graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | fusionado upstream, incorporado sobre 16.1.3; el port lo sigue desde [#378](https://github.com/knowvah/dot-engine/issues/378) | al mover la versión fijada a una que contenga la corrección fusionada |
| U5 {#u5} | neato ya no libera un polígono dos veces, ni tiene fugas de memoria, cuando falla el enrutamiento de una sola arista: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` sin su subida de revisión de plugin, `842a7cf1f`, `54fcdfaab`) | fusionado upstream, incorporado sobre 16.1.3; solo memoria, nada que portar | al mover la versión fijada a una que contenga la corrección fusionada |
| U6 {#u6} | `mode=hier` con más dimensiones que nodos ya no escribe fuera de los vectores de dirección: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | fusionado upstream, incorporado sobre 16.1.3; el port lo sigue | al mover la versión fijada a una que contenga la corrección fusionada |
| U7 {#u7} | `mode=KK` con `model=circuit` o `model=mds` indexa sus matrices por id de nodo, no por número de secuencia. `model=circuit` da ahora un diseño de circuito en un grafo conexo; antes siempre advertía y usaba los caminos más cortos: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | fusionado upstream, incorporado sobre 16.1.3; el port lo sigue | al mover la versión fijada a una que contenga la corrección fusionada |
| U8 {#u8} | fdp limpia los punteros a nodos derivados cuando libera el grafo derivado, y lo libera cuando falla el diseño de un clúster: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | fusionado upstream, incorporado sobre 16.1.3; el port también los limpia, sin cambios en la salida | al mover la versión fijada a una que contenga la corrección fusionada |
| U9 {#u9} | `gvpack` mantiene sus clones de clúster fuera de los registros de entrada, y se detiene solo ante errores, no ante advertencias | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | fusionado upstream, incorporado sobre 16.1.3; `gvpack` no está portado | al mover la versión fijada a una que contenga la corrección fusionada |
| U10 {#u10} | `TB_balance` suma los pesos de las aristas en 64 bits: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | fusionado upstream, incorporado sobre 16.1.3; nada que portar: el port suma los pesos como doubles, que no dan la vuelta | al mover la versión fijada a una que contenga la corrección fusionada |
| U11 {#u11} | La eliminación de solapamientos prism considera que dos nodos se solapan solo cuando es así. Desde Graphviz 12.0.0 contaban dos nodos cualesquiera a una altura parecida, por muy separados que estuvieran, así que prism los mantenía apartados y no podía encoger un diseño que tenía espacio. Una posición NaN ya no hace fallar el barrido: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | presentado | se fije una versión que lo contenga |
| U12 {#u12} | Un punto final de arista que un error de redondeo deja justo fuera del polígono de enrutamiento (a menos de 1e-6) ya no hace fallar `Pshortestpath`: lo toma el triángulo más cercano. Antes, dot perdía la arista, y los demás motores la dibujaban, junto con las aristas paralelas, en un único camino de reserva: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` pasa a ser `area2`. Cambia graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record y tree-graphs-directed-structs en dot, y algunos de 2168_1 a 2168_4, 241_0, 241_1, 42 y tree-graphs-undirected-ngk10_4 en circo, twopi, neato, fdp y sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | presentado; el port lo sigue desde [#450](https://github.com/knowvah/dot-engine/issues/450) | se fije una versión que lo contenga |
| U13 {#u13} | La triangulación de Delaunay ya no usa GTS. Es exacta, toma la diagonal desde el de menor número de los puntos que están en un mismo círculo, y da el mismo resultado en cada ejecución. Sirve a la eliminación de solapamientos prism, al `smoothing` de sfdp y al enrutamiento de aristas alrededor de obstáculos, donde otros triángulos pueden dar otra ruta: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nuevos `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Pone fin a A11 y A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` a `0036` | presentados (los tres últimos como borradores); el port lo sigue desde [#433](https://github.com/knowvah/dot-engine/issues/433) | se fije una versión que lo contenga |

**Historia de U1.** Hasta el parche 0001, la etiqueta liberada era un error del oráculo
aceptado (clase A4, «canon() use-after-free»). `canon` (`lib/common/output.c`) liberaba la
referencia obtenida con `agstrdup` antes de devolver la cadena, así que el nativo imprimía
una etiqueta vacía o basura para textos como `\N` seguido de otro texto. El port imprimía el
texto correcto. El oráculo con parches imprime también ese texto. De las 64 entradas `plain`
aceptadas que dependían de ello, 57 están retiradas: todos los ids de todos los motores
excepto `graphs-b56`. Las 7 entradas de `graphs-b56` se mantuvieron, con un motivo nuevo: el
nativo escribe el byte Latin-1 en bruto de esa etiqueta con `charset=latin1`, y el port
imprimía UTF-8. #207 retiró también esas 7: con entrada de bytes, el port escribe el mismo
byte en bruto ([A5](#a5-invalid-input-bytes-encoding-representation)). Upstream corrigió el
defecto en su origen: el commit fusionado `e0c59b69a` hace que `agstrcanon`
(`lib/cgraph/write.c`) devuelva siempre el búfer de quien llama, y en 16.1.3 ese commit
sustituyó al parche original de `output.c`.

---

## Ports pendientes de 16.1.1 {#pending-16-1-1-ports}

El oráculo pasó de graphviz 16.1.0 a 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Cada cambio upstream de abajo aleja algunos ids del port, que ahí sigue todavía 16.1.0, hasta que el cambio se porte. Los recuentos proceden de la clasificación de la re-línea base (`plans/graphviz-16-1-1-rebaseline/classification/`), que rastreó hasta una causa cada cambio de veredicto entre los dos oráculos. No son deltas aceptados: cada uno es trabajo abierto en su issue.

| issue | cambio upstream | ids que se movieron en 16.1.1 | motores |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` omite un rango cuyas aristas planas entrantes están restringidas | 34 ids del survey conformant → diverged (23) o structural-match (11), entre ellos `2368` y `2592`; `2854_1` y `2855` ya no se cuelgan en el nativo y ahora son conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` y 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; los 34 ids también salen de cada recorrido de motor, que toma los ids conformant del survey |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutación de segmentos ortho a partir de `rand()` de libc | 6: circo `1658` (ahora un error del oráculo), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` escribe las aristas después de los nodos de un cuerpo, en orden de creación | 2: `1514`, `1581` | `-Tdot`, `-Txdot` salida |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | hacer fallar el layout cuando una arista auxiliar es demasiado larga | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` cuenta las aristas `other` etiquetadas no adyacentes para el rango abomination | 1: `2723` (el nativo fallaba en 16.1.0; ahora sale con 1 y un SVG, que el port aún no produce) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | rechazar un camino cuyas cajas son todas degeneradas | 1: `2778` (mismo patrón que `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | se elimina el atributo no documentado `compact` | ningún id del corpus; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | el resto de los cambios de comportamiento de 16.1.1 | ninguno en el corpus ni en los goldens | — |


Las entradas que alcanzan cada cambio se siguen en [#148](https://github.com/knowvah/dot-engine/issues/148).

**Estado en graphviz 16.1.2:** todos los issues de esta tabla están cerrados y su cambio está portado. La tabla se conserva como historial. Los 34 ids de #158, los 4 de #160, `2783` (#164) y 14 entradas que añadió 16.1.1 vuelven a ser conformant en `dot` y están de nuevo en todos los recorridos.

## Ports de 16.1.2 {#pending-16-1-2-ports}

El oráculo pasó de graphviz 16.1.1 a 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
La clasificación de la nueva línea base (`plans/graphviz-16-1-2-rebaseline/classification/`)
rastreó cada resultado que cambió hasta una causa. Solo dos cambios upstream mueven un
resultado del corpus: la omisión del renderizado, descrita en la sección siguiente, y el
cambio de `mapc`. Ninguno es un delta aceptado. El cambio de `mapc` está portado
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` busca ahora el nombre del
extremo de una arista en el mapa de clústeres y conserva el clúster cuando se cumple
`is_a_cluster`, de modo que un extremo que nombra un clúster `cluster=true` o con distinta
capitalización pasa a ser una arista de clúster, como en el nativo. Su único id del corpus,
`2717` de fdp (el nativo se caía en 16.1.1 y renderiza en 16.1.2), tenía un nodo de más,
`domestic_cats`; ahora es igual al diseño mayoritario del nativo en svg, xdot, `-Tdot`,
`plain` y `json`, y el imagemap ya era conforme. El `2717` del nativo no es determinista: en
20 extracciones por formato da uno de dos diseños, el mayoritario en entre 13 (`plain`) y 18
(`json`) de ellas (`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). La omisión del
renderizado no está portada ([#299](https://github.com/knowvah/dot-engine/issues/299)): el
port conserva el comportamiento de libgvc y renderiza después de un error del diseño. Sus 26
ids del sondeo de `dot` y 5 ids de motor son errores del oráculo, y sus 3 goldens conservan
su referencia de 16.1.1; véase
[omisión del renderizado en 16.1.2](#render-skip-16-1-2).

Graphviz 16.1.2 añade siete entradas. [#298](https://github.com/knowvah/dot-engine/issues/298)
admitió seis de ellas en el corpus: `2745`, `2762`, `2762_1`, `2764`, `2764_1` y `2870_3`.
`2762`, `2762_1`, `2764` y `2764_1` son conformes en svg, xdot, `-Tdot`, `plain`, `json` y el
imagemap; `2745` fue una omisión del renderizado hasta que el oráculo con parches tomó
graphviz!5211 ([U3](#u3)). `2764` y `2764_1` son las entradas upstream del retroceso de
`conc_slope` cuando un nodo no tiene aristas de entrada o de salida, que
[#301](https://github.com/knowvah/dot-engine/issues/301) portó: en esas dos entradas, el port
restringía entonces la pendiente final de una arista como hace 16.1.2, y el dibujo era el
mismo, porque el tramo de la ruta al que da forma esa pendiente queda dentro del nodo de
cabeza. Ninguna salida se movió entonces en las 21 entradas `concentrate=true` del corpus
(126 filas de id y formato en `dot`), las suyas incluidas. Desde graphviz!5212
([U4](#u4)), la arista repetida que llegaba al retroceso no se enruta, así que ninguna de las
dos entradas llega ya a él. `2870_3` lanzaba un error en el port hasta que
[#300](https://github.com/knowvah/dot-engine/issues/300) portó el cambio que lo corregía en el
nativo (`flat_edges` omite los autobucles en el escaneo `other`, así que un bucle etiquetado
de rango 0 ya no añade un rango vacío); ahora es conforme en los mismos seis formatos. La
séptima, `2760`, se puso en cuarentena como `oracle-crash`: el 16.1.2 nativo muere con un
fallo de segmentación con ella, y upstream marca su prueba como fallo esperado. El oráculo
16.1.3 con parches la renderiza ([U2](#u2)), y el port es igual a él en los mismos seis
formatos desde [#376](https://github.com/knowvah/dot-engine/issues/376), así que
[#357](https://github.com/knowvah/dot-engine/issues/357) la admitió. El 16.1.3 sin parches
sigue muriendo con un fallo de segmentación.

[#298](https://github.com/knowvah/dot-engine/issues/298) admitió también seis entradas que
estaban en cuarentena como `oracle-crash` pero que no hacen caer al oráculo: `2746`, `2761`,
`2761_1` y tres archivos de fuera de `tests/`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` y `tree-graphs-directed-structs`. El 16.1.2 nativo termina con 1
en cada una con un error del diseño, así que las seis eran omisiones del renderizado; `2761`
y `2761_1` se renderizan desde que el oráculo incorpora [U2](#u2), y los tres ids `tree-*`
desde que incorpora [U12](#u12).

**Estado en graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
y [#314](https://github.com/knowvah/dot-engine/issues/314) están cerrados y portados, y
[#299](https://github.com/knowvah/dot-engine/issues/299) está cerrado como no portado (la
omisión del renderizado, siguiente sección).

## Ports de 16.1.3 {#pending-16-1-3-ports}

El oráculo pasó de graphviz 16.1.2 a 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
La clasificación de la nueva línea base (`plans/graphviz-16-1-3-rebaseline/classification/`)
rastreó cada resultado que cambió hasta una causa: un cambio de 16.1.3, un commit del port en
main, un registro obsoleto o varianza nativa. Dos cambios upstream mueven un resultado del
corpus. Ninguno es un delta aceptado; cada uno es trabajo abierto en su issue, seguido desde
[#363](https://github.com/knowvah/dot-engine/issues/363), salvo que su fila diga que está
portado.

| issue | cambio upstream | ids que se movieron en 16.1.3 | motores |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` e `init_job_pagination` saturan (`f9c0849b3`, `9602a6669`) | 2: `2783` y `2784`, conformant → structural-match en el sondeo de `dot`. Ambos salieron de todos los recorridos (56 filas). Portado: ambos vuelven a ser iguales al nativo en `dot`, y las tablas cambian en el próximo sondeo | `dot`; todos los recorridos de motor los pierden |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` y `genPorts` de fdp ordenan los nodos por `ND_id` (`eb0eda57c`, upstream 2879) | 10 filas en 7 ids, todos no deterministas en el oráculo en 16.1.2 y deterministas ahora. `1652`, `2108`, `2371` y `2475_2` pasan; `2475_1` diverge por deriva del solver; en `json`, `share-b124` es conformant y `tree-doc-infosrc-plugins` está aceptado. El port ya ordena por creación, como 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturación de pesos en `basic_merge` (#359: portado, con el resto de `basic_merge` y `merge_oneway`. Un grafo cuyos pesos fusionados pasaban de INT_MAX lanzaba un error y ahora se dibuja. Las demás sumas de pesos dan la vuelta como en el nativo desde [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, el factor `group` y el `merge` de newrank. Una suma que da la vuelta hasta un peso negativo lanza el error del límite de 32 bits, donde el nativo se cae o termina con 1; véase [#397](https://github.com/knowvah/dot-engine/issues/397)); operaciones de texto `_background`; `parseString` con barras invertidas escapadas (#361: el análisis está portado, con [#330](https://github.com/knowvah/dot-engine/issues/330); las operaciones de texto que alimenta en `_background` no se dibujan hasta #360); `pack` lee `sortv` sin signo (#365: portado. Un `sortv` negativo ahora da la vuelta y ordena su componente al final, como hace el nativo; el port solía leerlo como 0 y ordenarlo el primero. La lectura sigue a la libc de macOS, que lee como máximo 512 caracteres del número, cosa que glibc no hace, así que un oráculo compilado en Linux lee de otro modo un `sortv` más largo. Los componentes de dot solo reciben un `sortv` de un subgrafo `_cc_<n>` del usuario, que el port aún no reutiliza, [#349](https://github.com/knowvah/dot-engine/issues/349)) | ninguno en los recorridos del corpus ni en los goldens | `dot`; xdot; xdot; `pack` |

### Entradas de 16.1.3 {#inputs-16-1-3}

Graphviz 16.1.3 añade siete entradas: `2750`, `2753`, `2754`, `2879`, `2880`, `xdot_span` y
`xdot_slash_span`. Estuvieron en cuarentena como `pending-input` hasta que
[#357](https://github.com/knowvah/dot-engine/issues/357) las admitió, junto con `2760`
(sección anterior).

- **Conformes en `dot`:** seis de ellas y `2760` son iguales al 16.1.3 nativo con parches en
  svg, xdot, `-Tdot`, `plain`, `json` y el imagemap.
  - `2753` y `2754` son una misma entrada dos veces: `flat_edges` con `nslimit1=0`.
  - `2880` usa `splines=ortho`.
  - `xdot_span` y `xdot_slash_span` no dibujan ninguna operación `T` en ninguno de los dos
    lados. El segundo paso de upstream para `xdot_slash_span` (`neato -n1`) espera a
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` en `dot`:** el nativo termina con 1 sin salida. La salida viene de la biblioteca,
  no de la omisión del renderizado del comando `dot` (sección siguiente):
  `lib/common/ns.c:x_cutval` informa `Error: overflow when computing edge weight sum` y
  termina. El port imprime la misma línea y lanza un `RenderError`
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Así que su fila del sondeo dice
  `oracle-error`.
- **Otros motores:** en los otros siete motores, los ocho ids son iguales al nativo en los
  mismos seis formatos, salvo estos:

| ids | motor | diferencia | causa | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | el triángulo se dibuja con otra orientación | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` en `spring_electrical_embedding` redondea un casi empate de forma distinta en la libm de macOS y en el `pow` del port; `pcp_rotate` convierte la deriva en una rotación | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | las posiciones derivan como máximo 0.037 pt | A1, el mismo casi empate de `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Los ocho ids aún no tienen filas en el sondeo ni en los recorridos. Entran en el sondeo y en
los recorridos en la próxima ejecución completa del mantenedor. La clasificación es
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Omisión del renderizado en 16.1.2 (no portada, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 mantiene la omisión; los recuentos de esta sección son de 16.1.3.

Desde graphviz 16.1.2 el comando `dot` no renderiza cuando el layout informó de un error
(commit upstream `19b33b581`, `cmd/dot/dot.c:main`): termina con 1 y no escribe nada.
Graphviz 16.1.1 también terminaba con 1, pero escribía el documento a medio maquetar. El
port sigue renderizando estas entradas, como hacía 16.1.1.

El mantenedor decidió sobre [#299](https://github.com/knowvah/dot-engine/issues/299): no se
porta. Ante un error del diseño (`agerr` a nivel de error), el `dot` 16.1.2 nativo no escribe
nada y termina con 1. El port renderiza el dibujo e informa del error mediante
`console.error`, o a un manejador definido con `agseterrf`, como hace el `gvLayout` de libgvc
seguido de `gvRender`. Un dibujo renderizado después de un error notificado procede de un
diseño que falló a medias, así que puede estar incompleto.

Un programa que quiera la omisión de `dot` puede construirla a partir del aviso de error:
instala un manejador con `agseterrf`, renderiza, restaura el manejador anterior (la llamada
lo devuelve) y descarta el dibujo cuando el manejador haya recibido el fragmento `"Error"`.
Cada mensaje llega al manejador en fragmentos: el nivel (`"Error"` o `"Warning"`), luego
`": "` y luego el texto. El manejador es único para todo el proceso, no por renderizado, y
sustituye a la consola: sin manejador, los errores van a `console.error` y las advertencias a
`console.warn`.

- El cambio upstream está en el comando, no en la biblioteca. En `cmd/dot/dot.c:main` (líneas
  70-77 en 16.1.2), el bucle sobre los grafos de entrada llama a `agreseterrors()` después de
  `gvLayoutJobs` y llama a `gvRenderJobs` solo cuando devuelve 0. La rama `-P`
  (`gvPluginsGraph`, líneas 61-63) sigue calculando el diseño y renderizando sin la
  comprobación. `agreseterrors` (`lib/cgraph/agerror.c:185`) devuelve el nivel de error más
  alto que `agerr` vio desde el último reinicio y lo borra, así que una advertencia no omite
  el renderizado y un error sí.
- Ninguna función de biblioteca llama a `agreseterrors`. En 16.1.2 la llaman `dot`
  (`cmd/dot/dot.c:71` y `:75`) y la interfaz gráfica Qt `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), dos programas.
- Así que un programa que enlaza libgvc y llama a `gvLayout` y luego a `gvRender` sigue
  obteniendo el dibujo después de un error del diseño. El port es una biblioteca y hace lo
  que hace libgvc.

La sonda es `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| compilación | salida | resultado | aviso de error |
|---|---|---|---|
| `dot` 16.1.2 nativo con parches, `-Tsvg` | 1 | 0 bytes | stderr `Error: ordering 'bogus' not recognized.` |
| `dot` 16.1.1 nativo con parches, `-Tsvg` | 1 | 1306 bytes | la misma línea |
| port, `renderSvg(src, 'dot')` | n/a | 1294 bytes, 2 nodos | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, con un manejador definido por `agseterrf` | n/a | el dibujo | el manejador recibe `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Sin documento nativo no hay nada que comparar, así que cada fila de abajo es un error del
oráculo, no una divergencia ni un delta aceptado. No toda fila `oracle-error` es una omisión
del renderizado: la salida nativa de `2750` viene de la biblioteca
([entradas de 16.1.3](#inputs-16-1-3)), así que no está en esta tabla.

**Sondeo de `dot`, 26 ids**, por el primer error que informa el diseño. 25 estaban en el
sondeo en 16.1.1 (todos conformes salvo `2781` y `2781_1`, que eran structural-match). El
otro lo admitió [#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. La
repetición del sondeo en 16.1.3 lo registra como error del oráculo.

| primer error | ids |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470` |
| `in routesplines, Proutespline failed` | `2746` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` |

Otros cuatro ids, `1581`, `2761`, `2761_1` y `2825`, estuvieron en la tabla
(`install_in_rank` y `rebuild_vlists: lead is null for rank 1`) hasta que el oráculo con
parches tomó graphviz!5195 ([U2](#u2)). El nativo renderiza ahora los cuatro, y el port es
igual a él desde [#376](https://github.com/knowvah/dot-engine/issues/376). Sus filas del
sondeo siguen siendo errores del oráculo hasta el próximo sondeo completo. En `2761` y
`2761_1` el port solía lanzar un error, porque el diseño de un componente empaquetado ignora
un paso fallido de minimización de cruces
([#235](https://github.com/knowvah/dot-engine/issues/235)). Esa carencia sigue abierta en el
código, pero ninguna entrada conocida llega ya a ella.

Otros dos ids, `1328` y `2745`, estuvieron en la fila `trouble in init_rank` hasta que el
oráculo con parches tomó graphviz!5211 ([U3](#u3)). El nativo renderiza ahora ambos, con una
advertencia, y el port es igual a él desde
[#377](https://github.com/knowvah/dot-engine/issues/377). Sus filas del sondeo siguen siendo
errores del oráculo hasta el próximo sondeo completo.

Otros cuatro ids, `graphs-structs`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` y
`tree-graphs-directed-structs`, estuvieron en la fila `Pshortestpath failed` hasta que el
oráculo con parches tomó graphviz!5265 ([U12](#u12)). El nativo enruta ahora su arista de
puerto de registro, y el port es igual a él desde
[#450](https://github.com/knowvah/dot-engine/issues/450). Sus filas del sondeo siguen siendo
errores del oráculo hasta el próximo sondeo completo. `1332` y `2470` siguen fallando, en
ambos lados: primero aparece `triangulation failed`, y los triángulos creados hasta entonces
quedan a 9.8 y 450 pt del punto final.

Desde [#302](https://github.com/knowvah/dot-engine/issues/302), el port informa del
`in routesplines, Proutespline failed` y del `lost 00 1 edge` de `2746` como lo hace el
nativo, y sigue escribiendo un documento donde el nativo no escribe ninguno (la omisión del
renderizado, no portada, [#299](https://github.com/knowvah/dot-engine/issues/299)); la prueba
es `src/layout/dot/proutespline-fail-2746.test.ts`.

Otros cinco ids, `1879`, `2619`, `2821_0`, `2821_1` y `2821_2`, figuraban en la fila de
imágenes hasta [#314](https://github.com/knowvah/dot-engine/issues/314): el arnés ejecutaba
el nativo desde la raíz del repositorio, donde no se encuentran las imágenes que nombran sus
entradas. El nativo se ejecuta ahora desde la raíz del corpus, como hace la batería de
pruebas de upstream, y los workers del port dimensionan las imágenes como lo hace el nativo
(`test/corpus/corpus-image-sizer.ts`). La repetición del sondeo en 16.1.3 encontró conformes
los cinco, y volvieron a todos los recorridos.

**Todos los demás recorridos.** Los recorridos `-Tdot`, xdot, `json`, imagemap y `plain` y
los siete recorridos de motor toman sus ids del conjunto conformant del sondeo. De los 29 ids
sondeados que dejaron de renderizarse en 16.1.2 (los 25 de arriba, más `1328`, `1581`, `2825`
y `graphs-structs`, que vuelven a renderizarse), 16 estaban en ese conjunto, así que esos 16
ya no se recorren en ningún motor ni formato: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`,
`1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` y
`graphs-structs`. Sus entradas aceptadas en los registros de cada motor están retiradas. La
mayoría de ellos aún se renderiza en nativo en los demás motores (89 de los 112 pares de id y
motor), así que los motores pierden cobertura que podrían conservar.
`1879` y `2619` también estuvieron fuera de los recorridos hasta #314, y volvieron a ellos en
la repetición de 16.1.3; `1328`, `1581`, `2825` y `graphs-structs` vuelven a ellos en el
próximo sondeo completo.

**En el propio motor, 5 ids** (filas xdot, `json`, imagemap y `plain`, todas aprobadas en
16.1.1):

| motor | ids | error |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (el port aún no imprime este, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Los registros de errores del oráculo etiquetan estos cinco como `native-crash`, porque el
clasificador no tiene otra clase para «todos los intentos fallaron»; el nativo termina con 1
sin salida y no se cae.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` y `pt-issue-31-zuduxu` conservan su
referencia de graphviz 16.1.1, porque 16.1.2 y 16.1.3 no escriben ninguna
(`test/golden/inputs/PROVENANCE.md`).

## Cola larga con seguimiento (atributos y casos límite de `dot`) {#tracked-long-tail-dot-attribute-edge-case}

Con los **valores predeterminados**, el motor `dot` coincide con el binario de C dentro de una
tolerancia determinista estricta en el corpus golden (el veredicto `conformant`; véase la nota
del principio). Las diferencias restantes son la **cola larga de atributos y
casos límite**, la parte históricamente difícil de cualquier port de Graphviz. A diferencia de los
deltas aceptados de arriba, estas *se* cerrarán; se siguen en vivo, con
recuentos, en
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Categoría | Qué difiere |
|---|---|
| **path-structure** | Enrutamiento de splines de aristas en configuraciones concretas (p. ej. algunos casos de aristas planas y de corredores densos). |
| **element-count** | Una característica que emite más o menos elementos SVG que C en ciertos grafos. |
| **color-stroke** | Diferencias de emisión de trazo/relleno para atributos de estilo concretos. |
| **parser-gap** | Un pequeño número de entradas DOT que el analizador aún no acepta del todo. |

Si tu grafo usa solo atributos comunes y el motor `dot`, casi con seguridad estás en la ruta de
coincidencia por tolerancia determinista. Si un diseño parece incorrecto, consulta `PARITY-dot.md` para
esa clase de entrada: es probable que sea un elemento con seguimiento y una misión de corrección fijada por el oráculo,
no una incógnita.

> **Nota sobre los casos dirigidos por etiquetas.** La clase de medición de texto (A2) está cerrada:
> ningún grafo `dot` está aceptado ya bajo ella. Un grafo que hoy se queda en
> structural-match es una carencia con seguimiento, no un delta de métricas de fuente.

### Puntas de flecha de aristas opuestas con `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Cuando `concentrate=true` fusiona un par antiparalelo (`A->B; B->A`) en una sola
arista superviviente, esa arista debe dibujar una punta de flecha en **ambos** extremos. Esto está ahora
portado (la rama `conc_opp_flag` de `arrow_flags`; véase
`src/common/splines-clip.ts:arrowFlags`), de modo que `graphs-b135`, `167` y `2087`
coinciden (la divergencia `element-count` de punta de flecha ausente y su efecto secundario de `@d`
de spline sin recortar han desaparecido).

Algunos grafos con concentrate **conservan un residuo aparte, preexistente**, que la
corrección de la punta de flecha **no** resuelve: es un delta de posición de **coordenada x**
de nodos (simplex de red en x / puertos de brújula), no un defecto de punta de flecha:

- **`graphs-b15`, `graphs-b69`**: los grandes grafos de registros/clústeres «tipo ascensor».
  Concentrate se activa y fusiona correctamente; el residuo es un delta de ~1pt en la x de los nodos
  que se amplifica hasta una diferencia de `element-count`/`@d` de spline. La emisión de la
  punta de flecha en sí es ahora correcta (b69 recupera sus polígonos de punta de flecha ausentes). Véase
  la nota de agente `b69-concentrate-undermerge` para la causa raíz de la coordenada x.
- **`1453`**: sigue divergiendo por una causa de `element-count` de nivel superior sin relación
  con la punta de flecha de conc_opp_flag.
- **`2825`**: en el momento de esta corrección de la punta de flecha, divergía por una causa de
  `element-count` de nivel superior sin relación con conc_opp_flag (allí no se dispara
  ninguna fusión de pares opuestos); desde entonces se cerró con la misión fix-2825-rebuild-vlists,
  véase A4 arriba. Calcula el diseño sin error desde #376.

Estos son elementos de coordenada x / estructurales con seguimiento, **no** errores de puntas de flecha.

### Carencias de fidelidad de diseño de la misión de fidelidad 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

La misión de fidelidad 2.0 hizo que los valores de atributo no portados fallaran de forma ruidosa (véase la
tabla de `UNSUPPORTED_FEATURE` en
[Errores y excepciones](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Dejó lo siguiente, registrado en `plans/v2-fidelity/decision-journal.md`.

**Ruidoso.** Solo `label_scheme=1` y `3` de sfdp con `overlap=prism` o `false`, con los
que el nativo se cae ([más abajo](#native-crashes-port-gaps)).

**Carencias conocidas, aún silenciosas.** El port renderiza estos casos sin error y
difiere de Graphviz nativo. Descubiertas por la misión `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); no son deltas aceptados.

- **No se emite la advertencia «Unrecognized overlap value» de `getAdjustMode`.**
- **Los vértices de polígonos rotados pueden diferir del nativo en los últimos bits
  (irreducible: biblioteca matemática del host).** `poly_init` orienta cada vértice con
  `atan2`, `hypot`, `sin` y `cos`. Con entradas idénticas al bit, la libm de macOS y
  V8 devuelven últimos bits distintos (p. ej. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` en el vértice siguiente:
  libm `…fffd`, V8 `…fffe`), así que una caja con `orientation=20` obtiene la y de vértice
  `-18` en el port y `-17.999999999999996` en nativo. El propio Graphviz nativo
  varía con la libm de la plataforma, y un navegador no puede llamarla. La aritmética propia del port
  coincide con la de C (orden de `RADIANS` fijado; 776 de 1664 coordenadas de vértice
  muestreadas son idénticas al bit, el resto difieren solo por libm). Efecto:
  los veredictos de `polyOverlap` de contacto exacto pueden cambiar; con vértices nativos todos los
  veredictos coinciden.
- **sfdp puede diferir del nativo en macOS (irreducible: `pow` de libm del host).**
  Diagnosticado con un sfdp nativo instrumentado: las posiciones se mantienen idénticas al bit
  hasta que un término de fuerza repulsiva, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, así que `pow(x, 2)`), devuelve 1 ulp menos que `x*x` desde la libm de macOS
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, correctamente redondeado
  `…396`; en macOS `pow(v, 2) != v*v` para 20 de 16201 `v` muestreados). Eso cambia
  el `Fnorm` de la iteración en el último bit; el enfriamiento adaptativo de sfdp lo amplifica
  hasta un diseño distinto (a menudo espejado). El `armPow` del port es el `pow` de las
  optimized-routines de ARM (glibc ≥ 2.28), es decir, lo que calcula Graphviz en Linux;
  el oráculo de macOS es el valor atípico. Descartado: la semilla (los valores explícitos de `start=`
  coinciden), `pcp_rotate` (la misma entrada da la misma salida), las posiciones y el
  término atractivo (idénticos al bit). Ejemplo: un triángulo solitario `a--b; a--c; b--c`
  con la semilla predeterminada.
- **fdp puede diferir del nativo por el `cos`/`sin` de libm del host.** fdp
  sigue a Graphviz posterior a 15.0.0 (repulsión por distancia hypot, `Mlimit`),
  con el `hypot` de la libm anfitriona reproducido bit a bit
  (`src/common/libm-hypot.ts`, 0 discrepancias en 400k muestras). `atan2` en los
  puntos de puerto de clúster (`layout.c:getEdgeList`,
  `tlayout.c:initPositions`) se calcula con redondeo correcto
  (`src/common/libm-atan2.ts`, 0 fallos en 100k muestras), lo que coincide con
  la libm de macOS salvo en las raras entradas donde macOS no redondea
  correctamente (cerca del 0,4 % de las entradas aleatorias; `windows-KW91` y
  `share-b106` dan con una). El `conc_slope` de dot (`splines.c`, con
  `concentrate=true`; en el port, `concSlope`) llama al mismo modelo en sus
  cuatro llamadas a `atan2` desde
  [#370](https://github.com/knowvah/dot-engine/issues/370); todas las demás
  llamadas a `atan2` usan `Math.atan2`. `cos`/`sin` en la colocación de puertos
  (`T_Wd * cos(alpha)`) no se modelan (decisión sobre #209), y una diferencia de
  1 ulp allí entre la libm de macOS y `Math.cos`/`Math.sin` de V8 sigue moviendo
  el diseño: en macOS, `cos(-2.3840764867756761)` está a 1 ulp del valor de V8,
  y el bucle de fuerzas de fdp lo amplifica a unas 3 pulgadas. La entrada golden
  `parallel-cluster-ldbxtried` y las filas del corpus `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` y
  `tree-doc-dotguide-compound` (un `bb` de clúster desplazado 1.6e-14) difieren
  solo por eso: con los valores de macOS inyectados igualan al nativo (graphviz
  16.1.3).
- **El orden de empates de VPSC sigue el orden de creación, no la dirección de heap.** El `IncVPSC::splitBlocks` nativo recorre un `std::set<Block*>` ordenado por dirección de heap mientras inserta en él, y `CmpNodePos` desempata posiciones por dirección, así que la salida nativa de `overlap=vpsc|ipsep` y de `mode=ipsep` con restricciones varía de una ejecución a otra cuando hay empates de posición (un caso dio 21 resultados distintos en 300 ejecuciones). El port ordena los empates por orden de creación y siempre visita los bloques nuevos, por lo que su salida es determinista. Los empates de eventos de barrido siguen a libc++: el port incluye un port de su `std::sort`, por lo que el orden de empates coincide con el nativo. Coincide con una ejecución nativa muestreada en los casos de empate comprobados. El caso de 40 nodos (`dir1 n40`), que antes no coincidía con ninguno de 29 resultados nativos muestreados, queda explicado: en 332 ejecuciones nativas, la `libvpsc.a` del oráculo dio 17 salidas distintas, mientras que una copia nativa que ordena solo `Blocks` por índice de creación dio 1 en 332, y el port es igual a esa salida bit a bit. El orden por dirección de los bloques es toda la diferencia en ese caso; la afirmación está medida solo en `dir1 n40` (seguimiento 110).

### `dim`, `dimen` y `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato y sfdp calculan el diseño en `dim` dimensiones en todos los modos, limitadas al `MAXDIM` (10) de C. `dim=3` solo diseña en 3-D pero imprime 2 coordenadas; `dimen=3` solo fija `dim` en 3 e imprime 3; `dim=11 dimen=11` imprime 10. La coordenada z solo está disponible mediante los atributos `pos` y `z`; `getLayout` no cambia. fdp, circo, twopi, osage y patchwork siguen en 2-D, como obliga C. `mode=hier` por encima de 2-D parte de un diseño de (`dim`-1) dimensiones mediante `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), que está portado; un grafo `mode=hier` sin arista dirigida o sin jerarquía ahora se renderiza en lugar de lanzar un error. `mode=major start=self` sigue lanzando un error. La rama del renderizador `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) no está portada: necesita un dispositivo que dibuje z, y aquí ninguno lo hace.

### Fallos nativos y variación por direcciones del heap (parte 10) {#native-crashes-and-heap-address-variation-part-10}

Cada elemento indica qué hace el nativo y qué hace el port.

- **`mode=hier dim=3` con `len=0.001`.** El nativo muere por señal: 3 de 8 ejecuciones con 19 nodos (SIGBUS) y 8 de 8 con 27 nodos (SIGBUS, SIGSEGV, SIGTRAP). La pila es `mfm_alloc` bajo `stress_majorization_kD_mkernel`, lo que muestra corrupción del heap; el sitio exacto no está probado. El port renderiza, y donde el nativo sobrevive (19 nodos, 5 de 8 ejecuciones) es idéntico byte a byte.
- **Los segundos diseños de fdp sobre un mismo grafo varían con las direcciones del heap en el nativo.** `deriveGraph` y `genPorts` comparan punteros de nodos (`lib/fdpgen/layout.c:466,501,637`). En 12 ejecuciones nativas cada uno, el renderizado 2 de `graphs-fdp` como `plain` cae en 2 clases (1 y 11 ejecuciones) y `1581` como `dot` en 2 clases (8 y 4 ejecuciones); el port es idéntico byte a byte a la clase de 1 ejecución de `plain` y queda a menos de 5e-13 de la clase de 4 ejecuciones de `dot`. Un nativo recompilado con esas tres comparaciones sobre `ND_id` se repite 8 de 8 y es idéntico byte a byte al port en `plain`. Una decisión solo del port: el `attach_attrs` nativo termina con `undoClusterEdges` (`lib/common/output.c:403-404`). Los escritores `json` y `json0` del port deshacen los proxies antes de escribir, como hace C; sus escritores `dot` y `xdot` leen los proxies `__0:`, así que para ellos el deshacer se ejecuta en el siguiente diseño, no al renderizar. Incidencia del fork: https://gitlab.com/knowvah/graphviz/-/work_items/4 (rama `fix/fdp-pointer-compare`).
- **neato sobre un subgrafo.** El nativo salió con 139 al diseñar ambos subgrafos del único grafo probado, un subgrafo simple y un clúster. El port devuelve una salida.
- **`sep` o `esep` sin un número.** Con un valor vacío, espacios o un `+` solo, `sscanf`
  devuelve EOF, que `parseFactor` (`lib/neatogen/adjust.c:1019`) toma por éxito: el
  nativo sigue con dos números sin inicializar. El port no lee ningún margen del
  atributo, así que se aplica el margen predeterminado.

### Fallos y cuelgues nativos en los ports de 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` o `3` con `overlap=prism` o `false` (sfdp).** El nativo se cae en
  cada ejecución: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) deja `x00` nulo
  para estos esquemas, y `StressMajorizationSmoother_smooth` lo lee. El port lanza
  `UNSUPPORTED_FEATURE`. Los esquemas `2` y `4` se renderizan, pero el propio nativo variaba
  entre ejecuciones en algunos grafos cuando se midió por última vez, con GTS ([U13](#u13)).
- **`splines=compound` con una arista que empieza dentro de otro nodo (fdp).** El nativo no
  termina nunca: `Pobspath` (`lib/pathplan/cvt.c`) retrocede desde un nodo que no tiene
  predecesor y lee `dad[-1]`. El port pone fin a ese recorrido y dibuja la arista.
- **Pesos de arista cuyos valores de corte pasan de 2147483647 (dot).** El nativo suma los
  valores de corte en un `int` (`treeupdate`, `lib/common/ns.c`). Cuando una de esas sumas
  da la vuelta, el nativo a menudo entra en un bucle infinito o se cae. El port conserva la
  suma exacta y dibuja el grafo. Donde el nativo también dibuja uno, los dos eran iguales
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` con etiquetas de arista en `neato -n2` o `-n3`.** El nativo lee texto de
  etiqueta que ya ha liberado, y se cae. El port conserva las etiquetas.

### Resultados de la parte 11 {#part-11-outcomes}

- **Cadenas largas en la salida `xdot` y `dot` (cerrado).** El nativo parte un valor entre comillas con una barra invertida final tras 128 columnas, o tras el `linelength` del grafo raíz cuando es 0 o al menos 60 (`lib/cgraph/write.c:160-195,670-677`). El port ahora parte las cadenas de la familia `_draw_` igual, idénticas byte a byte al nativo.
- **fdp `json` y `json0` con aristas hacia clusters (cerrado).** El nativo deshace los proxies de aristas de cluster antes de escribir json (`lib/common/output.c:403`); el port imprimía los proxies `__0:` y ahora los deshace primero. El fdp nativo 16.1.1 terminaba con 139 en `2717` en todos los formatos; 16.1.2 lo renderiza, y desde [#303](https://github.com/knowvah/dot-engine/issues/303) el `json` del port es igual al diseño mayoritario del nativo (el `2717` del nativo variaba entre dos en 16.1.2; 16.1.3 da solo ese).
- **`mode=sgd` en 2-D (aceptado, A1).** El port modela el `hypot` de libm de macOS en `lib/neatogen/sgd.c:223` con `src/common/libm-hypot.ts`. El diseño sigue difiriendo del nativo en el último bit de `exp` (`sgd.c:216`), como máximo en 0,01 puntos en el grafo probado. No está previsto un modelo de `exp` de macOS (#133, PR 119). Cuando los dos nodos de un término coinciden, el diseño es NaN, igual que el del nativo ([#208](https://github.com/knowvah/dot-engine/issues/208); véase [A6b](#a6b-degenerate-nan-layout)).
- **Un subgrafo renderizado antes que su raíz, en fdp y osage (cerrado).** El nativo imprime los valores de atributo almacenados (un renderizado posterior conserva `_draw_`, `_ldraw_` y `xdotversion` de uno anterior), imprime `inf` y `nan` como el printf de C y prueba la caja de spline de cada arista contra el recorte de página (`edge_in_box`, `lib/common/emit.c:2692`). El port ahora hace las tres cosas e iguala al nativo, salvo un valor del bounding box de un cluster en la deriva propia de fdp (1.6e-11 frente a -3.3e-11). El fdp nativo varía por sí mismo con las direcciones de heap (`lib/fdpgen/layout.c:466,501,637`), incluido el primer renderizado de `graphs-fdp`, por lo que la comparación usa el nativo sin esas comparaciones. Como efecto secundario, `1581` en svg gana dos grupos `<g id="edgeN">` vacíos para bucles propios con etiqueta, como los tiene el nativo.

---

## Deliberadamente no portado (no objetivos) {#intentionally-not-ported-non-goals}

Son límites de alcance deliberados, no errores. La biblioteca apunta a **SVG**
(más los formatos de texto intermedios `json` / `xdot` / `dot` / `plain` / mapa de imagen).

- **Otros formatos de salida.** Los formatos ráster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  y los backends gráficos/interactivos quedan fuera de alcance. Usa la salida SVG y convierte
  después si necesitas un ráster.
- **Paginación con `page=` para SVG.** El `dot` nativo tampoco pagina SVG (el
  dispositivo SVG no activa ningún indicador de paginación), así que `page=` no hace nada en esta ruta en ambas
  implementaciones; se documenta aquí solo porque es un punto habitual de
  confusión.
- **`gvpr`** (el lenguaje de scripting para procesar grafos): fuera de alcance.
- **Envoltorios de conveniencia para C++** (`cgraph++`, `gvc++`): primero se porta la API de C;
  una capa de conveniencia idiomática en TypeScript, si se quisiera, sería un
  paquete aparte.
- **`fontnames=svg|ps` en la medición de texto del navegador.** En un navegador, el
  medidor de canvas construye su fuente a partir de la lista de familias `fontnames=native`
  del alias de PostScript (`Times-Roman` → `Times, serif`), la misma
  tipografía que el emisor de SVG renderiza por defecto. `TextMeasurer` no lleva
  contexto de grafo, así que los grafos que fijan `fontnames=svg` o `fontnames=ps` se miden
  con la lista nativa mientras que el SVG nombra la familia svg/ps. Los pesos de alias
  que CSS no define (`book`, `demi`, `light`, `medium`, `roman`)
  se emiten literalmente, como en C; los navegadores los ignoran y renderizan en
  peso normal, y el medidor mide en peso normal para coincidir. La salida de Node
  no se ve afectada (nunca usa el medidor de canvas).
- **Entrada con varios grafos y el `NULL` de la entrada vacía.** `parse` y `renderSvg`
  leen una cadena DOT como lo hace `agmemread` de cgraph. Tras la llave de cierre del
  primer grafo, `endgraph` (`lib/cgraph/grammar.y`) llama a `aglexeof`
  (`lib/cgraph/scan.l`), que devuelve un token de fin de archivo, de modo que nada
  después de esa llave se analiza léxicamente: el texto final, las cadenas o comentarios
  sin terminar y los grafos adicionales se ignoran sin error ni advertencia. En cambio,
  la CLI de `dot` vuelve a llamar a `agread` y renderiza todos los grafos de un archivo,
  de modo que un archivo con dos grafos da allí dos documentos SVG y aquí uno (el
  renderizado del port coincide con el primer documento de la CLI en los archivos del
  corpus con varios grafos `1845`, `2835` y `graphs-multi`, que siguen en cuarentena).
  Para renderizar varios grafos, divida el origen y llame a `renderSvg` una vez por
  grafo. Para una entrada vacía o solo con comentarios, `agmemread` devuelve `NULL` y la
  CLI no imprime nada; `parse` devuelve en su lugar un grafo no dirigido vacío y
  `renderSvg` lo renderiza, porque la API devuelve un `Graph` y un SVG por llamada.
- **Omitir el renderizado después de un error del diseño.** Desde graphviz 16.1.2, el
  comando `dot` no escribe nada y termina con 1 cuando el diseño informa de un error.
  Ninguna función de biblioteca hace esto, así que el port renderiza como lo hacen el
  `gvLayout` y el `gvRender` de libgvc e informa del error mediante `console.error` o
  `agseterrf` ([omisión del renderizado en 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Mecanismos solo nativos** sustituidos por equivalentes seguros para el navegador: la carga dinámica de
  complementos (`dlopen`) se sustituye por el registro estático de motores/renderizadores;
  las lecturas del sistema de archivos (fuentes, imágenes, configuración) se sustituyen por
  callbacks aportados por quien llama (p. ej. `setImageSizer`). El comportamiento se conserva; el mecanismo difiere.

- **Tipo de imagen y advertencias de `imagepath`.** Una imagen conocida solo a través de `setImageSizer` (sin bytes del resolver) no tiene tipo, por lo que no imprime la advertencia `No loadimage plugin`; el nativo siempre lee el archivo y por tanto siempre conoce el tipo. `GV_FILE_PATH` y `SERVER_NAME` no se respetan, y nunca se pide al host el nombre `<dir>/<name>` de `imagepath`.

---

## Informar de una divergencia {#reporting-a-divergence}

Si encuentras una salida que difiere de C y **no** es un delta aceptado de los de arriba,
no figura en `PARITY-dot.md` y no es un no objetivo, es un error que merece un informe: el código
fuente de C es la especificación, y las divergencias no listadas se tratan como defectos, no como
comportamiento aceptado.
