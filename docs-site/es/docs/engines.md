---
description: Encuentra el motor adecuado para un grafo
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Elegir un motor de diseño

Un motor de diseño decide dónde va cada cosa. El mismo grafo se ve muy distinto con otro
motor.

| Tu grafo | Motor |
|---|---|
| Tiene una dirección: pasos, una jerarquía, dependencias | [`dot`](./dot) |
| Es una red sin dirección, de hasta unos cientos de nodos | [`neato`](./neato) |
| Es una red con clústeres | [`fdp`](./fdp) |
| Es una red con miles de nodos | [`sfdp`](./sfdp) |
| Está formado por anillos | [`circo`](./circo-twopi#circo) |
| Tiene un centro del que parte todo | [`twopi`](./circo-twopi#twopi) |
| Es un conjunto de cajas que colocar una junto a otra | [`osage`](./osage-patchwork#osage) |
| Muestra tamaños como áreas | [`patchwork`](./osage-patchwork#patchwork) |
| Ya tiene posiciones | [`nop`](./positions#nop) |

Si no lo sabes, empieza con `dot`. En la página [Motores de diseño](/es/guide/engines) se
explica con cuánta fidelidad sigue cada motor a Graphviz.

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Elige el motor en el propio grafo. Tiene prioridad sobre el motor que pida el programa.
Un nombre desconocido es un error.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
