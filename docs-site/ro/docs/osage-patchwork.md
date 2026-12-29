---
description: Împachetați clustere sau desenați o hartă arborescentă
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage și patchwork: dreptunghiuri

Amândouă se uită la clustere și nu la muchii. osage pune nodurile și clusterele unele lângă
altele. patchwork umple un pătrat cu dreptunghiuri ale căror arii le alegeți dumneavoastră.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Muchiile sunt desenate, dar drept peste tot. Felul în care sunt aranjate dreptunghiurile se
stabilește cu [`pack`](./packing#pack), [`packmode`](./packing#packmode) și
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

O hartă arborescentă (treemap). Fiecare nod este un dreptunghi, oricare ar fi atributul lui `shape`,
iar `width` și `height` nu contează. Muchiile sunt omise.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Cât de mare este un nod, în comparație cu celelalte. Pentru un cluster, se adună ariile
nodurilor lui; propriul lui atribut `area` contează numai când este gol. Cu `0` sau mai puțin, un
nod primește `1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Spațiu gol în interiorul bordurii unui cluster, ca să vedeți unde începe.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
