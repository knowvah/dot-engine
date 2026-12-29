---
description: 一步一步绘制网络，并修正长度和重叠
sourceHash: bb8398ffa5e433f35bab0f55fe18a2cf1a2bb5db8babb89251f78a6d9142a239
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 教程：绘制网络

网络中的计算机，或者彼此认识的人，没有上下之分。
neato 就是为这类图准备的。本教程介绍如何使用它，
以及当图形还不够好时如何帮它改进。
如果您还不熟悉 DOT，请先阅读[您的第一批图形](./tutorial-dot)。

## 没有箭头的图

写 `graph` 而不是 `digraph`，写 `--` 而不是 `->`。
`layout=neato` 用于选择引擎。

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

标签、形状、颜色和字体的用法与在 dot 中相同。
这里没有层次，因此 `rankdir` 和 `rank` 不起任何作用。

您也可以不写 `layout`，而在绘制图时选择引擎，
下面的示例就是这样做的。具体方法见[选择布局引擎](./engines)。

## 弹簧

neato 假想每两个节点之间都有一根弹簧。
从一个节点到另一个节点要经过的边越多，弹簧就越长。
然后它移动节点，直到弹簧尽可能放松。
因此，在图中相近的节点在图形中也相近，各条边的长度大致相同。

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## 更长和更短的边

`len` 是一条边应有的长度，以英寸为单位。不设置时为 `1`。
在这里，有一条边的长度是其他边的两倍：

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato 会尽量接近这个长度，但其他弹簧也在拉扯。

带 `style=invis` 的边不会被绘制，但它的弹簧仍然存在。
您可以用它让两个节点靠在一起，或者分开。
边的 `weight` 在这里不起任何作用，除非您同时设置 `mode=KK`。
参见[边的长度和权重](./edge-length)。

## 换一个起点

neato 从看似随机、但每次都相同的位置开始。
因此，相同的文本会得到相同的图形。
如果出现了本不必有的交叉，请换一个起点试试：
一个数字，或者 `self`，后者会先做一次快速布局。
去掉这里的 `start=self`，就会有两条边交叉：

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

通常的做法是尝试几个数字，保留最好的图形。
[关于 `start` 的更多内容](./positions#start)。

## 固定的位置

`pos` 指定节点的位置，以英寸为单位，先向右，再向上。
末尾带 `!` 时，节点会固定在那里。其他节点的位置由 neato 确定。

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

可以用它来画地图，或者把重要的节点放在读者预期的位置。
更多内容见[自定义位置](./positions)。

## 节点相互重叠

neato 只看每个节点的中心，不看它的大小。
因此，大的标签可能相互遮盖。
`overlap=false` 会在事后把节点移开，
`sep` 指定节点周围要留多少空间。

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[消除重叠](./overlap)列出了其他方法。

## 绕过节点的边

即使中间有节点挡着，边也是直线。
设置 `splines=true` 后，边会绕过节点。
这要求节点互不重叠：如果有重叠，还要设置 `overlap=false`。

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[边的走线](./routing)展示了其他类型的线。

## 综合示例

这张图展示了一所学校在数据库中保存的内容：
矩形是事物，椭圆是关于事物的已知信息，
菱形表示这些事物之间的关系。

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## 下一步

- **超过几百个节点？** [sfdp](./sfdp) 是为大型图设计的。
- **一个环，或者围绕中心的多个圆环？** 参见 [circo 和 twopi](./circo-twopi)。
- **更精细的控制：** [neato](./neato) 中有关于它如何搜索、
  何时停止的设置。
- **在您自己的网站上：** [选择插件](./plugins)。

该方法的说明见
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)。

*本教程改编自 Stephen C. North 的
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf)，
该文是 Graphviz 文档的一部分，以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
