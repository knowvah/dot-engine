---
description: 调整分层图形
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot：层次

dot 把节点放在不同的层次上，使各条边指向同一个方向。
它分四步工作：确定每个节点的[层级](./ranks)，
确定每个层级内的[顺序](./node-order)，设置位置，然后绘制边。

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

您首先会想改的内容在这些页面上：[方向](./direction)、
[层级](./ranks)、[间距](./spacing)和
[边的走线](./routing)。下面的设置决定 dot 要花多大力气。
您很少需要它们。

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

dot 花多长时间寻找交叉较少的顺序。
设为 `2` 时，尝试的时间是原来的两倍；设为较小的数时，它会提前停止：

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot 先对每个簇内的节点排序，然后再对整个图处理一遍。
设为 `false` 时，省略第二部分。

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot 以小步骤逐步改进层级和位置。
这个值是每一步之前它要比较多少种可能。
数值越大，边可能越短，耗时也越长。

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit 和 nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

按图中每个节点计算的最大步数：
`nslimit` 用于位置，`nslimit1` 用于层级。
默认没有限制。如果很大的图耗时过长，请设置一个值。

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

在某一步之后停止：`1` 在确定层级之后，`2` 在确定顺序之后，
`3` 在确定位置之后。这是给想了解 dot 如何工作的人用的。
设为 `1` 和 `2` 时，所有节点都在同一个点上；
设为 `3` 时，只缺少边。

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## 了解更多

该方法的说明见
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
（1993）。
