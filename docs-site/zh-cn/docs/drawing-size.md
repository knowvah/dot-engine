---
description: 让图形适应给定的空间
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 图形的大小

图形的大小由布局的需要决定。
在网页中，通常最简单的做法是保持原样，
用 CSS 设置 SVG 的大小：SVG 是可以缩放的。

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

最大宽度和高度，以英寸为单位。
超过此大小的图形连同文字整体缩小。写一个数时对两者都生效。

较小的图形保持原样，除非末尾带 `!`。
这时它会放大，直到宽或高之一达到限值：

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

高度除以宽度。写一个数时，节点会被移开，直到图形具有该形状。
节点本身不会变大。

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

还有一些词可用，它们需要设置 [`size`](#size)：

- **`fill`** 移开节点，直到图形具有 `size` 的形状。
- **`expand`** 仅当图形小于 `size` 时这样做，并填满它。
  在 dot 中，dot-engine 尚不支持；Graphviz 支持。
- **`compress`** 和 **`auto`** 用于大于 `size` 的图形，很少改变什么。

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

只显示图形的一部分。值为 `"width,height,zoom,centre"`。
宽度和高度是结果的宽高，以磅为单位。
中心是单引号中的节点名称，或两个数。
不写最后两项时，不缩放，中心为图形的中心。

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi 和 resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

同一事物的两个名称：一英寸有多少像素。
设为 `144` 时，SVG 放大到两倍。如果两者都设置，以 `dpi` 为准。

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

把每个节点的宽度和高度向上取整为该数的倍数，以英寸为单位。
这样，标签长度相近的节点大小相同。

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/ratio/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
