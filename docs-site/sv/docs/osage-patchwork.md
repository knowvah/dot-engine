---
description: Packa ihop kluster, eller rita en treemap
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage och patchwork: rektanglar

Båda ser till klustren och inte till kanterna. osage ställer noder och kluster bredvid
varandra. patchwork fyller en kvadrat med rektanglar vars ytor du väljer.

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

Kanter ritas, men rakt över allting. Hur rektanglarna ordnas anges med
[`pack`](./packing#pack), [`packmode`](./packing#packmode) och [`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

En treemap (trädkarta). Varje nod är en rektangel, vilken `shape` den än har, och `width` och
`height` räknas inte. Kanter utelämnas.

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

Hur stor en nod är, jämfört med de andra. För ett kluster läggs nodernas ytor ihop; dess eget
`area` räknas bara när det är tomt. Med `0` eller mindre får en nod `1`.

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

Tomt utrymme innanför ramen runt ett kluster, så att du kan se var det börjar.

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
