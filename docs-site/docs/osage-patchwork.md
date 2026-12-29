---
description: Pack clusters, or draw a treemap
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage and patchwork: boxes

Both look at the clusters and not at the edges. osage puts nodes and clusters side by
side. patchwork fills a square with boxes whose areas you choose.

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

Edges are drawn, but straight across everything. How the boxes are arranged is set
with [`pack`](./packing#pack), [`packmode`](./packing#packmode) and
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

A treemap. Every node is a rectangle, whatever its `shape` is, and `width` and
`height` do not count. Edges are left out.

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

How large a node is, compared with the others. For a cluster, the areas of its nodes
are added up; its own `area` counts only when it is empty. With `0` or less, a node
gets `1`.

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

Empty space inside the border of a cluster, so that you can see where it begins.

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
