---
description: 指定节点的位置，只做绘制
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 自定义位置

您可以固定一些节点，让引擎放置其他节点。
也可以给出所有位置，让 dot-engine 只做绘制。

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

节点中心的位置：`x,y`，`y` 向上为正。单位取决于引擎。

- 在 **neato** 和 **fdp** 中，单位是英寸。节点从那里开始，但会移动。
  末尾带 `!` 时则固定不动。
- 在 **nop** 中，单位是磅，节点从不移动。

其他引擎忽略它。图形会被平移，使其从左下角开始，
因此只有距离才重要。

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

在边上，`pos` 保存边的线条上的点。只有 `nop2` 会读取它。

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

与 `!` 相同，但可以一次用于多个节点。

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

您的多少个单位相当于一英寸。设为 `72` 时，您可以用磅来书写。

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop 和 nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

同一个引擎的两个名称。它让所有节点留在原处，只确定边的线条。
用于已经有布局的图，例如 [`dot`](./formats#dot) 的输出。
如果某个节点没有 `pos`，那就是错误。

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

在 Graphviz 中与之相同的是 `neato -n`。

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

还保留边的线条和标签的位置（如果图中有的话）。
与 `neato -n2` 相同。

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

让数值保持原样，而不把图形移到左下角。
在 dot-engine 中只有 `nop` 会这样做；neato 忽略它，
但 Graphviz 中的 neato 不忽略。在文本格式中可以看到这一点，
位置就写在那里。

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

引擎开始之前节点所在的位置。
换一个起点可能得到另一张图形。
如果您的图形看起来缠成一团，请试几个数。

- **一个数**会把节点打散。相同的数得到相同的图形。
- **`regular`** 把它们放在一个圆上。
- **`self`** 让 neato 自己寻找起点。
- **`random`**：在 Graphviz 中，每次得到不同的图形。
  在 dot-engine 中，始终是同一张。

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

旋转图形，使第一条边水平，第一个节点在左侧。
如果写一个数，则它是这条边改为取得的角度。

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim 和 dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

布局有多少个维度。设为 `3` 时，引擎有更多空间来解开图的缠绕，
您看到的是从上方俯视的结果。
`dimen` 是为输出保留多少个维度。如果只设置 `dimen`，它对两者都生效。

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

第三个坐标，用于 `dim=3`。它会写入输出，但图形中不显示它。

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/pos/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
