---
description: 让边更长、更短或更直
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 边的长度和权重

dot 和使用弹簧的引擎以不同的方式度量边，
因此各有自己的属性。

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| 您使用的引擎 | 控制长度 | 控制拉力 |
|---|---|---|
| dot | [`minlen`](#minlen)，以层级为单位 | [`weight`](#weight) |
| neato、fdp | [`len`](#len)，以英寸为单位 | [`weight`](#weight) |

在其他引擎中，您无法设置边的长度。

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

两个节点之间最少相隔的层级数。
设为 `0` 时，它们可以在同一层级上。
小数部分会被舍去：`1.7` 就是 `1`。

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

这是一个最小值：如果其他边把节点推开，这条边会变得更长。

## len {#len}

<KeywordFacts ids="attribute:len" />

引擎尽量赋予边的长度，从一个节点的中心量到另一个节点的中心。
由于各条边相互拉扯，实际长度很少恰好吻合。

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

边的重要程度。在 **dot** 中，权重高的边会变得更短、更直。
在这里，它把 `c` 放在 `a` 的正下方：

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

在 dot 中，它必须是整数；`0` 也可以，表示这条边对布局无关紧要。

在 **fdp** 中，较高的权重把节点拉向 `len` 所要求的距离。
在 **neato** 中，只有使用 [`mode=KK`](./neato#mode) 时才是如此。
在它的其他模式中，以及在 circo、osage 和 sfdp 中，
`weight` 不起任何作用。

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

在 **twopi** 中，引擎寻找通向中心的路径时，
带 `weight=0` 的边不计在内。

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/weight/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
