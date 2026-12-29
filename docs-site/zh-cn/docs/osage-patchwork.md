---
description: 紧凑排列簇，或绘制矩形树图
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage 和 patchwork：矩形

两者都只看簇，不看边。osage 把节点和簇并排放置。
patchwork 用面积由您指定的矩形填满一个正方形。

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

边会被绘制，但直接横穿一切。矩形的排列方式用
[`pack`](./packing#pack)、[`packmode`](./packing#packmode) 和
[`sortv`](./packing#sortv) 设置。

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

矩形树图。无论 `shape` 是什么，每个节点都是一个矩形，
`width` 和 `height` 不起作用。边被省略。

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

一个节点与其他节点相比有多大。
对于簇，其节点的面积相加；簇自身的 `area` 只在它为空时才计入。
值为 `0` 或更小时，节点按 `1` 计。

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

簇边框内侧的空白，让您能看出簇从哪里开始。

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
