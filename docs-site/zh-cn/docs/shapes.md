---
description: 为节点选择形状
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 节点的形状

在您另行指定之前，节点是椭圆。可以在单个节点上设置 `shape`，
也可以用 `node [shape=box]` 为所有节点设置。

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

更多形状另有专页：
[文件、数据库和组件](./symbol-shapes)、
[合成生物学](./biology-shapes)、[多边形](./polygons)、
[记录](./records)和[表格](./html-tables)。

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

节点会不断变大，直到文字能放进轮廓内。因此在文字相同时，
三角形或星形这类带斜边的形状会比矩形大得多。
[节点的大小](./node-size)说明了如何改变这一点。

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

名称必须与这里写的完全一致：`Box` 不是 `box`。
对于不存在的名称，您会得到一个矩形和一个警告。

## 矩形 {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`、`rect` 和 `rectangle` 是同一种形状的三个名称。
`square` 各边长度相等，因此文字有多宽，它就有多高。

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## 圆形类形状 {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` 是 `ellipse` 的另一个名称。`egg` 的下部较宽。

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## 三角形和菱形 {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

名称中的 `inv` 表示上下颠倒。菱形常用于表示判断。

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## 四条斜边 {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

在流程图中，平行四边形常用于表示输入和输出。

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## 五到八条边 {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

如需更多边数，或倾斜的多边形，请参阅[自定义多边形](./polygons)。

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## 房屋和星形 {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## 无轮廓 {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` 和 `none` 相同：只有文字，周围留有矩形应有的空间。
`plain` 周围完全不留空间，因此边会一直到达文字。
请在[表格](./html-tables)中使用它。`underline` 在下方画一条线。

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

有一种情况下轮廓会重新出现：使用
[`style=filled`](./fills#filled) 时，背景是一个已填充的矩形。

## point {#point}

<KeywordFacts ids="shape:point" />

一个小圆点，用于表示边的汇合处或图的起始处。
它不显示自己的标签。设置 `width` 可以让它变大。
如果同时设置了 `height`，以两者中较小的为准。

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## 多重轮廓 {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

状态机图用双圆表示终止状态。要给其他形状加第二条轮廓，
请使用 [`peripheries`](./polygons#peripheries)。

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## 带额外线条的轮廓 {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

这些形状的名称以大写字母 `M` 开头。

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/shapes.html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
