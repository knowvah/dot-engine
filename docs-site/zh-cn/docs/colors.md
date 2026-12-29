---
description: 指定颜色
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 颜色

每种颜色都可以用相同的几种方式书写：按名称，
按红、绿、蓝，或者按色相、饱和度和亮度。

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| 着色对象 | 使用 |
|---|---|
| 线条和箭头 | [`color`](#color) |
| 节点或簇的内部 | [`fillcolor`](./fills#fillcolor) |
| 背景 | [`bgcolor`](./fills#bgcolor) |
| 文字 | [`fontcolor`](./fonts#fontcolor) |

对于它不认识的颜色，dot-engine 使用黑色，并写出一条警告。

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

线条的颜色：节点或簇的轮廓，以及边的线和箭头。
如果没有 `fillcolor`，已填充的形状也使用它。

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

一条边可以有[多种颜色](./parallel-edges#parallel)。
对于节点或簇，只有列表中的第一个生效。

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

簇的轮廓颜色（当它需要与 `color` 不同时）。
之所以有它，是因为在 `style=filled` 时 `color` 也会填充簇。

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## 红、绿、蓝 {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

与 CSS 中相同：`#` 后跟红、绿、蓝各两位数字，从 `00` 到 `ff`。
简写形式 `#f80` 也可以。再加两位数字表示不透明度：
`80` 为半透明。在整个图的背景上，不透明度会丢失。

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

请使用引号，因为不带引号的名称中不允许出现 `#`。

## 色相、饱和度、亮度 {#hsv}

<KeywordFacts ids="color:hsv" />

三个 0 到 1 之间的数，之间用空格或逗号分隔。
当由程序选取颜色时这很方便：只改变第一个数就能走遍彩虹色。

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

完全没有颜色：您看到的是它后面的东西。`none` 含义相同。

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

图的背景是白色的。要把它放到其他颜色的页面上，请使用
`bgcolor=transparent`。

## 颜色名称 {#x11}

<KeywordFacts ids="color:x11 color:svg" />

有两套名称列表。除非您指定其他列表，否则得到的是 **X11** 的名称；
它有带数字的色调，如 `gray50` 和 `blue3`。
**SVG** 列表包含 CSS 的名称。大小写不区分，但不允许有空格。

在前面写 `/svg/` 或 `/x11/` 来选择列表。
有五个名称在两个列表中都有，但颜色不同：
`gray`、`grey`、`green`、`maroon` 和 `purple`。

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

前面不写列表时，这五个颜色按名称写入 SVG，
因此浏览器显示的是 CSS 的颜色。Graphviz 也是如此。

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attr-types/color/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
