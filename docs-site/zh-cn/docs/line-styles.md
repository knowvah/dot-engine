---
description: 把线画成虚线、粗线或完全不画
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 线条和角

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

线条和内部的外观。要使用多种样式，请写成带引号、用逗号分隔的列表。

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- 新列表会替换旧列表。在 `node [style=filled]` 之后，
  `a [style=bold]` 是粗线，但不填充。
- 在图上，样式作用于它的簇，而不作用于节点和边。
- 对于它不认识的词，会给出警告。

用于填充形状的词见[填充和渐变](./fills#filled)页面。

## solid、dashed 和 dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` 是默认值。只有在撤销另一种样式时才需要它。

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

与 `penwidth=2` 相同。它不改变文字；文字请参见
[`fontname`](./fonts#fontname)。

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

线条的粗细，以磅为单位。设为 `0` 时，浏览器不画线。
它优先于 `bold` 和 `setlinewidth`。

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis 和 invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

不绘制，但它的位置仍然空着。不可见的边仍然参与决定[层级](./ranks)，
因此可以用它把一个节点放在另一个节点下方。

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

在边上请写 `invis`：写 `invisible` 时箭头仍然存在，
Graphviz 也是如此。在簇上，只有方框消失；它的节点仍然保留。

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

圆角，用于带角的节点和簇。

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

带拐角的边请使用 [`radius`](./routing#radius)。

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

在每个角上画一条短线。仅用于节点。

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

从起点到终点逐渐变细的边。`penwidth` 是起点处的宽度。

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

使用 `dir=back` 时，粗的一端在头部。
使用 `dir=both` 或 `none` 时，中间最粗。

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

书写 [`penwidth`](#penwidth) 的旧方式，作为样式的一部分。它需要加引号。

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
