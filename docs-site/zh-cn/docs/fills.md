---
description: 填充节点、簇或背景
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 填充和渐变

只有当您用 `style=filled` 要求时，形状才会被填充。
这是 `fillcolor` 不显示的通常原因。

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

形状内部的[颜色](./colors)，或者用于
[渐变](#gradient)、[条纹](#striped)或[扇形](#wedged)的颜色列表。
在边上，它是箭头的颜色。

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled 和 unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` 用 `fillcolor` 涂满内部。如果没有它，就用 `color`；
如果连 `color` 也没有，则用浅灰色。

`unfilled` 是默认值。它无法撤销同一列表中的 `filled`。

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

整个图形或某个簇的背景。它不需要 `style`。

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

对于带 `style=filled` 的簇，则以 `fillcolor` 为准。

## 渐变 {#gradient}

<KeywordFacts ids="color:gradient" />

两种颜色，中间用 `:` 分隔。一种颜色从左到右过渡到另一种。
第三种颜色会被忽略，并给出警告。

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

按逆时针方向旋转渐变，以度为单位。
设为 `90` 时从下到上，设为 `270` 时从上到下。

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

从中心向外的渐变。它自行填充形状，因此不需要 `filled`。
在图上，它用于 `bgcolor`。

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## 大小不同的部分 {#weighted}

<KeywordFacts ids="color:weighted" />

颜色后面用 `;` 接一个数，表示它那部分有多大，从 0 到 1。
剩余部分由没有写数的颜色分享。

在渐变中，这样得到边界分明的两部分。
在边上，它把线切成前后相接的几段：

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

每种颜色一条条纹。仅用于簇和矩形节点。
其他形状不会被填充，并给出警告。

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

饼图。仅用于圆形或椭圆形节点。

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attr-types/colorList/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
