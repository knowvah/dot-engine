---
description: Regrouper des clusters, ou dessiner un treemap
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage et patchwork : rectangles

Tous deux regardent les clusters et non les arêtes. osage place les nœuds et les clusters
côte à côte. patchwork remplit un carré avec des rectangles dont vous choisissez les surfaces.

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

Les arêtes sont dessinées, mais tout droit à travers tout. La façon dont les rectangles sont
disposés se règle avec [`pack`](./packing#pack), [`packmode`](./packing#packmode) et
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Un treemap. Chaque nœud est un rectangle, quelle que soit sa `shape`, et `width` et `height`
ne comptent pas. Les arêtes sont omises.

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

La taille d’un nœud, comparée aux autres. Pour un cluster, les surfaces de ses nœuds sont
additionnées ; son propre `area` ne compte que lorsqu’il est vide. Avec `0` ou moins, un nœud
reçoit `1`.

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

Un espace vide à l’intérieur de la bordure d’un cluster, pour que vous voyiez où il commence.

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
