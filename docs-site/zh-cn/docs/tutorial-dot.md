---
description: 从两个节点到簇和记录，一步一步来
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 教程：您的第一批图形

本教程从两个节点开始，到簇、表格和一幅大图结束。您无需对 DOT 有任何了解。请边读边修改示例：图形会随之更新，**重置** 可以恢复示例。

## 第一个图

描述步骤、调用或依赖关系的图形是有方向的，因此它以
`digraph` 开头，即 “directed graph”（有向图）。箭头表示从一个节点到另一个节点的一条边。

```dot sample
digraph {
  write -> test
  test -> release
}
```

您没有说明任何东西应该放在哪里。这件事是布局引擎 dot
完成的：它把边的起点放在终点的上方。节点只要被命名就存在了。

链式写法可以省去重复输入，花括号则可以一次连到多个节点：

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

最后一行连回起点。dot 在寻找层级时会把这样的边掉转方向，然后按正确的方向画出箭头。关于文件中可以包含什么，详见：
[图、节点和边](./graphs)。

## 名称和标签

名称是一个单词，或者是引号中的一段文字。图形显示的是名称，除非您设置了 `label`。这样名称就可以很短，而两个节点可以显示相同的文字。

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

`label` 这样的属性写在方括号中，放在节点或边的后面。标签中的 `\n` 表示换行。其余内容请参阅[标签](./labels)。

## 形状和颜色

`shape` 改变轮廓，`style` 改变轮廓的画法，
`color` 改变颜色。可以在同一对方括号中写多个属性。

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

要为所有节点做设置，写 `node [...]`；要为所有边做设置，写
`edge [...]`。它只对写在它**后面**的内容起作用：在这里，`草稿` 出现得太早，所以没有变成矩形。

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

颜色要少用，而且一次只改一处。在深色填充上，
`fontcolor=white` 更容易阅读。所有可选项见：
[节点的形状](./shapes)、[线条和角](./line-styles)、
[箭头](./arrows)和[颜色](./colors)。

## 从左到右

单独占一行的属性作用于整个图。`rankdir=LR`
让图形向右展开，这通常适合较长的标签。

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## 同一层级上的节点

dot 把节点放在一层一层上，这些层称为层级。要让节点并排，请把它们和 `rank=same` 一起放进花括号。时间线就是这样做的：年份组成一条边链，每个事件与它的年份处于同一层级。

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

更多内容见[层级](./ranks)。

## 簇

要在一些节点周围画一个方框，请把它们放进名称以 `cluster`
开头的 `subgraph` 中。如果用其他名称，就不会有方框。
`labeljust=l` 把标题放在左侧，避开边。

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

边也可以在方框处结束。设置 `compound=true`，让边指向框内的一个节点，并在 `lhead` 中写出簇的名称：

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

更多内容：[簇](./clusters)和[连到簇的边](./cluster-edges)。

## 带字段的节点

`shape=record` 的节点会在标签的每个 `|` 处分割。在 `<…>` 中给字段命名，边就可以在该字段处结束：依次写节点名、冒号和字段名。

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` 让节点矮到文字所允许的最低程度。如果要给单个单元格上色，或让单元格跨多行，请改用
[表格](./html-tables)来编写标签。另见[记录](./records)和
[边与节点相接的位置](./ports)。

## 当图形变大时

这是一个较大的图，包含簇、统一的外观以及各部分之间的边：

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

当图形变得拥挤时，下面这些方法会有帮助：

- **空间。** `nodesep` 是节点之间的空间，`ranksep`
  是层级之间的空间。参阅[间距](./spacing)。
- **笔直的主线。** `weight` 高的边会保持短而直。参阅
  [边的长度和权重](./edge-length#weight)。
- **更少的线。** `concentrate=true` 把并行的边合在一起。参阅
  [平行边和共用边](./parallel-edges#concentrate)。
- **最大尺寸。** 使用 `size="6,4"` 时，更大的图形会被缩小，直到能放进 6 × 4 英寸，文字也包括在内。参阅[图形的大小](./drawing-size#size)。

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

每次只做少量修改，并且每次都看一看图形。规则越少，dot
的效果越好，而多加一条边就可能让一切移位。它分四步工作，了解这些步骤有助于看清某个属性能做什么：

1. 为每个节点分配层级。这里起作用的是 `rank`、`minlen`
   和 `constraint`。
2. 对每个层级中的节点排序，使交叉的边尽量少。
3. 确定位置，并让边保持较短。这里起作用的是 `weight`
   和 `nodesep`。
4. 绕开节点绘制边。画法由 `splines` 决定。

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
对这些步骤做了完整的说明。

## 下一步

- 对于网络，或任何没有方向的内容，请继续阅读
  [neato 教程](./tutorial-neato)。
- 要查找某个关键字，请参阅[关键字 A–Z](./a-z)。
- 要把图形放到您自己的网站上，请参阅[选择插件](./plugins)。要在您自己的代码中生成图形，请参阅[快速开始](/zh-cn/guide/getting-started)。

*本教程改编自 Emden R. Gansner、Eleftherios Koutsofios 和 Stephen North 的
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf)，该文是 Graphviz 文档的一部分，以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
