---
description: 绘制数千个节点
sourceHash: 060b27abafc9f21a8db0adc96fc9f7ef2e426e69fffb956a1ddfe71656e727d5
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp：大型图

sfdp 的工作方式与 fdp 类似，但它先绘制一个更简单的图，
再补上其余部分。这使它速度很快。它不绘制簇的方框。

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

对于大型图，请使用 [`point`](./shapes#point) 之类的小节点，并且不加标签。
数值上的微小差异可能使图形旋转或镜像，
因此它看起来可能与 Graphviz 的图形不同。

控制边长度的 [`K`](./fdp#k) 在这里同样有效。

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

相距较远的节点相互推开的力度。数值越大，图形越不宽。

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

在最后再移动一次节点，使它们分布得更均匀。
各个值是实现这一点的不同方法；请试试哪种看起来最好。

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

把挂在同一个中心上的节点均匀地排成一圈。

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

将完成的图形按逆时针方向旋转，以度为单位。文字保持正立。

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

以多高的精确度累加相距较远的节点之间的力。
`fast` 更快但精确度较低，`none` 计算每一对节点，速度很慢。

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

它最多先绘制多少个更简单的图。数量少时速度较慢。

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

用于以节点形式绘制的边标签。
名称以 `|edgelabel|` 开头的节点视为标签。
设为 `3` 或 `4` 时，它移到它所在其间的两个节点的中间。
`1` 和 `2` 只是把它往那里拉，往往不起任何作用。

在 dot-engine 中，如果同时设置了 `overlap=prism`，
`1` 和 `3` 会以错误停止。Graphviz 则会崩溃。

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## 了解更多

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
（2005）
