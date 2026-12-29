---
description: 把节点放在同一层次上
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 层级

dot 把每个节点放在一个层次上，称为层级。
一条边从它所在的层级通向更低的层级。
使用这些属性可以改变节点的去处。

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

把它写在一个[子图](./attributes#syntax-subgraph)中，
连同它所针对的节点一起；`{ … }` 就够了。写在节点上不起任何作用。

- **`same`**：这些节点在同一层级上。
- **`min`**、**`max`**：在第一个层级上，或在最后一个层级上。
- **`source`**、**`sink`**：同上，但所在层级上没有其他节点。

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

如果其中两个节点位于不同的簇中，还要设置 [`newrank`](#newrank)。

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

设为 `false` 时，边照常绘制，但不参与决定层级。
如果不设置它，这里的 `c` 会位于 `b` 下方：

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

默认情况下，dot 单独确定每个簇的层级。
这时，包含两个簇中节点的 `rank=same` 会把某个节点拉出它的簇。
设置 `newrank=true` 后，它一次性确定整个图的层级，节点会留在簇内。

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

有选择余地的节点应放在哪里。
设为 `min` 时，没有任何边指向的节点放到第一个层级。
设为 `max` 时，没有任何边从它出发的节点放到最后一个层级。

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attr-types/rankType/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
