---
description: Find den motor, der passer til en graf
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vælge en layoutmotor

En layoutmotor bestemmer, hvor alting skal stå. Den samme graf ser helt anderledes ud med en
anden.

| Din graf | Motor |
|---|---|
| Har en retning: trin, et hierarki, afhængigheder | [`dot`](./dot) |
| Er et netværk uden retning, op til nogle hundrede knuder | [`neato`](./neato) |
| Er et netværk med clustere | [`fdp`](./fdp) |
| Er et netværk med tusindvis af knuder | [`sfdp`](./sfdp) |
| Består af ringe | [`circo`](./circo-twopi#circo) |
| Har et centrum, som alting udgår fra | [`twopi`](./circo-twopi#twopi) |
| Er et sæt rektangler, der skal stå side om side | [`osage`](./osage-patchwork#osage) |
| Viser størrelser som arealer | [`patchwork`](./osage-patchwork#patchwork) |
| Har allerede positioner | [`nop`](./positions#nop) |

Hvis du ikke ved det, så begynd med `dot`. Hvor tæt hver motor følger Graphviz, står på siden
[Layoutmotorer](/da/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Vælger motoren i selve grafen. Den vinder over den motor, programmet beder om. Et ukendt navn
er en fejl.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
