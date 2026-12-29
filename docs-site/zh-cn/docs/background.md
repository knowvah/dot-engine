---
description: 在图的后面绘制您自己的形状
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 在背景上绘制

您可以在图的后面绘制线条和形状，所用命令来自输出格式 `xdot` 使用的语言。

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

它只用在图上。位置是完成后的布局中的位置，以磅为单位，
`0 0` 在左下角。因此您必须知道节点在哪里：先运行布局，再[从输出中读取它们](./results)。

图形不会为这些形状扩大。超出的部分会被裁掉。

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

如果命令中有错误，则什么都不绘制，并给出警告。

## 绘图命令 {#type-xdot}

<KeywordFacts ids="type:xdot" />

| 命令 | 绘制内容 |
|---|---|
| `E x y w h`、`e x y w h` | 以 `x y` 为中心的椭圆；`w` 是其宽度的一半，`h` 是其高度的一半；`E` 为填充 |
| `P n …`、`p n …` | 有 `n` 个角的多边形，每个角是一个 `x` 和一个 `y`；`P` 为填充 |
| `L n …` | 经过 `n` 个点的线 |
| `b n …`、`B n …` | 有 `n` 个控制点的曲线；`b` 为填充 |
| `C n -…` | 设置填充颜色 |
| `c n -…` | 设置线条颜色 |
| `S n -…` | 设置线条的[样式](./line-styles#style) |

对于最后三个命令，`n` 是 `-` 之后的字母个数。

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

文本，即命令 `T`，不会被绘制。Graphviz 也是如此。

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/outputs/canon/#xdot)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
