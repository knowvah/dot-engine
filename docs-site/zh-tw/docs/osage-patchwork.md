---
description: 緊密排列叢集，或繪製矩形樹狀圖
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage 和 patchwork：矩形

兩者看的都是叢集，而不是邊。osage 把節點和叢集並排放置。
patchwork 用面積由您決定的矩形填滿一個正方形。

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

邊會畫出來，但直接橫越一切。矩形的排列方式用
[`pack`](./packing#pack)、[`packmode`](./packing#packmode) 和
[`sortv`](./packing#sortv) 設定。

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

矩形樹狀圖。不論 `shape` 為何，每個節點都是矩形，
而 `width` 和 `height` 不列入考量。邊會省略。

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

節點相對於其他節點有多大。叢集的面積是其節點面積的總和；
它自己的 `area` 只有在叢集是空的時候才算數。
設為 `0` 或更小時，節點會得到 `1`。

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

叢集框線內側的空白，讓您看得出它從哪裡開始。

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
