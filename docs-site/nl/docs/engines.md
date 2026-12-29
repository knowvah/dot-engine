---
description: Vind de lay-out-engine die bij een graaf past
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Een lay-out-engine kiezen

Een lay-out-engine bepaalt waar alles komt te staan. Dezelfde graaf ziet er met een andere
heel anders uit.

| Uw graaf | Engine |
|---|---|
| Heeft een richting: stappen, een hiërarchie, afhankelijkheden | [`dot`](./dot) |
| Is een netwerk zonder richting, tot enkele honderden knopen | [`neato`](./neato) |
| Is een netwerk met clusters | [`fdp`](./fdp) |
| Is een netwerk met duizenden knopen | [`sfdp`](./sfdp) |
| Bestaat uit ringen | [`circo`](./circo-twopi#circo) |
| Heeft een middelpunt waar alles van uitgaat | [`twopi`](./circo-twopi#twopi) |
| Is een verzameling rechthoeken om naast elkaar te zetten | [`osage`](./osage-patchwork#osage) |
| Toont groottes als oppervlakten | [`patchwork`](./osage-patchwork#patchwork) |
| Heeft al posities | [`nop`](./positions#nop) |

Als u het niet weet, begin dan met `dot`. Hoe nauwkeurig elke lay-out-engine Graphviz volgt,
staat op de pagina [Lay-out-engines](/nl/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Kiest de lay-out-engine in de graaf zelf. Het gaat vóór de lay-out-engine waar het
programma om vraagt. Een onbekende naam is een fout.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
