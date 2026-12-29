---
description: Clusters dicht bijeen plaatsen, of een treemap tekenen
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage en patchwork: rechthoeken

Beide kijken naar de clusters en niet naar de kanten. osage zet knopen en clusters naast
elkaar. patchwork vult een vierkant met rechthoeken waarvan u de oppervlakten kiest.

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

Kanten worden getekend, maar recht dwars over alles heen. Hoe de rechthoeken gerangschikt
worden, stelt u in met [`pack`](./packing#pack), [`packmode`](./packing#packmode) en
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Een treemap. Elke knoop is een rechthoek, wat zijn `shape` ook is, en `width` en `height`
tellen niet mee. Kanten worden weggelaten.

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

Hoe groot een knoop is, vergeleken met de andere. Voor een cluster worden de oppervlakten
van zijn knopen opgeteld; zijn eigen `area` telt alleen als het leeg is. Met `0` of minder
krijgt een knoop `1`.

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

Lege ruimte binnen de rand van een cluster, zodat u kunt zien waar het begint.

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
