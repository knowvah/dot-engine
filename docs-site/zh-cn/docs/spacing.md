---
description: 让节点散开，或在边缘留出空间
sourceHash: 42d07fb79e651af7f505125fe49979e6f89139db0163b91ff8c50bfccf744735
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 间距

这些设置都以英寸为单位。一英寸是 72 磅，在浏览器中是 96 像素。

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato、fdp 和 sfdp 没有可设置的间距。在这些引擎中，由边的长度决定：
参见[边的长度和权重](./edge-length)和[消除重叠](./overlap)。

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

同一层级的两个节点之间的最小间距。

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

在 **dot** 中，是两个层级之间的最小间距，
从一个层级的底部量到另一个层级的顶部。
加上 `equally` 这个词，可使所有层级的中心之间距离相同，
无论节点高度如何：

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

在 **twopi** 中，是一个圆到下一个圆的距离。
这里可以写一个列表，数与数之间用 `:` 分隔。
第一个用于最内层的圆，最后一个对其后的所有圆都生效：

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot 只取列表中的第一个数。

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

图形周围的空白。写两个数时（如 `"1,0.2"`），
第一个用于左右，第二个用于上下。

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

图上的 `margin` 也会增加空间，但那部分位于背景之外。
