---
description: 绘制没有名称的多边形
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 自定义多边形

如果[有名称的形状](./shapes)都不合用，请设置 `shape=polygon`，
并说明需要多少条边。您还可以让它倾斜、让一端变窄或旋转它。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

这些设置中有三个，即 `sides`、`skew` 和 `distortion`，**只**在
`shape=polygon` 时有效。其余设置对大多数形状都有效。

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

边数。取 `0`、`1` 或 `2` 时得到椭圆。

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

让多边形倾斜：正数向右倾，负数向左倾。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

让一端比另一端宽：正数时上端较宽，负数时下端较宽。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

按角度逆时针旋转节点。文字保持水平。它对 `star`、`cylinder`、
`plaintext` 和记录不起作用，对圆和椭圆也不起作用。

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

在**图**上，同一个名称有别的作用：`orientation=landscape`
把整个图形旋转 90 度。任何以 `l` 开头的值都有此效果。

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

让所有边长度相等。节点的高度等于宽度。

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

设置 `regular=true` 时，矩形变成正方形，椭圆变成圆。

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

轮廓的数目。`0` 表示去掉轮廓。

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

簇只能有一条轮廓或没有轮廓；更大的数字仍只画一条。
记录总是有一条。

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/shapes.html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
