---
description: 让节点变大、变小或全部一样大
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 节点的大小

节点的大小取决于文字的需要，但不会小于 `width` 和 `height`。要让所有节点大小相同，请把这两个值设得足够大，使每段文字都能放下。

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

尺寸以**英寸**为单位，1 英寸等于 72 磅 (pt)。节点的尺寸如此；簇的某些设置使用磅。

## width 和 height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

节点至少占用的大小。当文字需要更多空间时，它仍会变大。要得到小节点，请同时把文字也设小，或者用 `label=""` 去掉文字。

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

圆、正方形和其他正多边形在两个方向上都采用两者中较大的值。

对于簇，只有在 fdp 中且簇内什么都没有时，这两个属性才起作用。在那里它们的单位是磅。

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

取 `true` 时，节点的大小严格等于您设置的值，即使文字放不下。这时文字会超出节点，并产生警告。

设为 `fixedsize=shape` 时，轮廓的大小也严格等于该值，但布局会为文字留出空间。可以把它用于名称很长的小符号。此时没有警告。

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

文字与轮廓之间的空间。一个数字适用于所有边。如果给两个数字，如 `"0.5,0.1"`，第一个用于左右，第二个用于上下。

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

只有当 `width` 和 `height` 允许时，较小的边距才看得出来，因此 `c` 设置了 `width=0`。

在其他地方，它有别的含义和单位：

- **在簇上：** 簇内节点与簇边框之间的空间，单位为磅。只有 dot 和 fdp 使用它，且只有第一个数字起作用。
- **在图上：** 图形周围的空白，单位为英寸。

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/docs/attrs/fixedsize/)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
