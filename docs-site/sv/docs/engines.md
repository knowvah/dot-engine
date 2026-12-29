---
description: Hitta den motor som passar en graf
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Välja en layoutmotor

En layoutmotor bestämmer var allting hamnar. Samma graf ser helt annorlunda ut med en annan.

| Din graf | Motor |
|---|---|
| Har en riktning: steg, en hierarki, beroenden | [`dot`](./dot) |
| Är ett nätverk utan riktning, upp till några hundra noder | [`neato`](./neato) |
| Är ett nätverk med kluster | [`fdp`](./fdp) |
| Är ett nätverk med tusentals noder | [`sfdp`](./sfdp) |
| Består av ringar | [`circo`](./circo-twopi#circo) |
| Har ett centrum som allt utgår från | [`twopi`](./circo-twopi#twopi) |
| Är en uppsättning rektanglar att ställa bredvid varandra | [`osage`](./osage-patchwork#osage) |
| Visar storlekar som ytor | [`patchwork`](./osage-patchwork#patchwork) |
| Har redan positioner | [`nop`](./positions#nop) |

Om du inte vet, börja med `dot`. Hur nära varje motor följer Graphviz står på sidan
[Layoutmotorer](/sv/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Väljer motorn i själva grafen. Den går före den motor som programmet ber om. Ett okänt namn
är ett fel.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
