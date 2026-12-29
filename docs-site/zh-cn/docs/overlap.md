---
description: 让节点不再相互遮盖
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 消除重叠

neato、circo 和 twopi 并不在意节点是否相互遮盖。通常的原因是标签太大。`overlap=false` 会把节点移开。

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** 让节点留在原处。
- **`false`** 或 **`prism`** 把它们移开，并保持图形的形状。对大多数图来说是最佳选择。
- **`scale`** 把所有距离放大，直到没有任何重叠。
  **`scalexy`** 则对宽度和高度分别进行。
- **`compress`** 使图形在没有重叠的前提下尽可能小。
- **`vpsc`** 和 **`ortho`** 尽量少地左右或上下移动节点。
- **`voronoi`** 给每个节点分配一块自己的区域。速度快，但会丢失形状。

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot 不需要它，并忽略它。未知的词会产生警告，并按 `false` 处理。

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

消除重叠时每个节点周围要留多少空间。写一个 `+` 和一个以磅为单位的数。写两个数时（如 `"+20,5"`），分别用于左右两侧和上下方。

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

不带 `+` 时，该数表示节点放大多少：`0.5` 增加其一半大小。使用 `overlap=false` 时，不带 `+` 的数不起任何作用。

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

节点与绕过它的边之间的空间，写法与 `sep` 相同。它应小于 `sep`，否则边找不到通过的路。它需要 [`splines`](./routing#splines)。

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

在消除重叠之前把距离乘以该值。节点保持原有大小。写两个数时（如 `"2,1"`），分别用于宽度和高度。

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

用于 `prism`，它先缩放图形，然后消除重叠。大于零的数本身就是缩放比例。小于零的数会乘以节点的平均大小。设为 `0` 时不做任何缩放，结果更紧凑。

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

在 `prism` 之后，图形会被尽可能缩小。`false` 则省略这一步。

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

用于 `voronoi`：图形周围的区域在每一步中扩大多少。
`0.05` 表示百分之五。

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/overlap/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
