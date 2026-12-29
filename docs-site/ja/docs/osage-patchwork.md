---
description: クラスターを詰めて並べるか、ツリーマップを描きます
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage と patchwork: 長方形

どちらもエッジではなくクラスターを見ます。osage はノードとクラスターを横に並べて
置きます。patchwork は、面積を自分で指定する長方形で正方形を埋めます。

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

エッジは描かれますが、すべてを横切る直線になります。長方形の配置の仕方は、
[`pack`](./packing#pack)、[`packmode`](./packing#packmode)、
[`sortv`](./packing#sortv) で設定します。

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

ツリーマップです。`shape` が何であっても、すべてのノードは長方形になり、
`width` と `height` は考慮されません。エッジは省かれます。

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

ほかと比べたノードの大きさです。クラスターでは、中のノードの面積が合計されます。
クラスター自身の `area` は、クラスターが空の場合にだけ考慮されます。`0` 以下を
指定したノードには `1` が使われます。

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

クラスターの枠線の内側の空きです。クラスターの始まりがわかるようになります。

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
