---
description: 绘制环，或围绕中心的圆
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo 和 twopi：圆形

circo 绘制环。twopi 把一个节点画在中心，其他节点画在围绕它的圆上。

## circo {#circo}

<KeywordFacts ids="engine:circo" />

图中节点之间有不止一条通路相连的每个部分都成为一个环。
例如，适合绘制计算机网络。

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

节点之间的最小距离，以英寸为单位。数值越小，环越小。
不要低于 0：否则 dot-engine 会取 `1`，Graphviz 会取 `0`。

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

把所有节点放在一个环上。

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

与中心有一条边相连的节点在第一个圆上，
相隔两条边的在第二个圆上，依此类推。
圆与圆之间的距离是 [`ranksep`](./spacing#ranksep)。

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

twopi 的中心节点，以及 circo 的起始节点。
不设置时，引擎会寻找一个合适的节点。
设在图上时，给出节点的名称；设在节点上时，写 `root=true`。

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

如果没有这样的节点，引擎会自己选一个。
在 Graphviz 中，twopi 还会写出一条警告。

## 了解更多

- 关于 circo：[A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  和 [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  （1999）
- 关于 twopi：[NicheWorks](https://doi.org/10.1080/10618600.1999.10474810)（1999）
