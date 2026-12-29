---
description: Pak clustere sammen, eller tegn et treemap
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage og patchwork: rektangler

Begge ser på clusterne og ikke på kanterne. osage sætter knuder og clustere side om side.
patchwork fylder et kvadrat med rektangler, hvis arealer du vælger.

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

Kanter tegnes, men lige tværs over alting. Hvordan rektanglerne arrangeres, indstilles med
[`pack`](./packing#pack), [`packmode`](./packing#packmode) og [`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Et treemap (trækort). Hver knude er et rektangel, uanset hvad dens `shape` er, og `width` og
`height` tæller ikke. Kanter udelades.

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

Hvor stor en knude er, sammenlignet med de andre. For et cluster lægges arealerne af dets
knuder sammen; dets egen `area` tæller kun, når det er tomt. Med `0` eller mindre får en knude
`1`.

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

Tom plads inden for rammen om et cluster, så du kan se, hvor det begynder.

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
