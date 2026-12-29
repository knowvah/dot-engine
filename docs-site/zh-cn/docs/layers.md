---
description: 显示图形的某些部分，或让节点画在边之上
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 图层和绘制顺序

使用图层时，一个图可以给出几张能够相互叠合的图形。
每张只显示一部分，所有东西都保持原位。

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

把这个示例中的 `layerselect` 改为 `machines`，即可看到另一个图层。

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

图层的名称，从下到上。图上没有这个列表时，`layer` 不起任何作用。

SVG 中每个图层有一个组，类名为 `layer`，因此脚本可以显示和隐藏它们。
浏览器会把它们全部显示出来，一层叠一层。
每层都有自己的背景，因此要设置 `bgcolor=transparent`
才能看到最后一层以外的内容。

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

节点、边或簇所在的图层。值可以是：

- 一个名称，或它在列表中的序号（从 1 开始）
- 一个范围，如 `one:three`
- 一个列表，如 `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

请在每个节点上单独设置：像 `node [layer=one]` 这样的默认值
在 dot-engine 中尚不起作用。在 Graphviz 中可以。

没有 `layer` 的东西出现在所有图层上。有一个例外：
如果一个节点的所有边都在其他图层上，该节点会被省略。
簇内的节点不会继承簇的图层。

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

要绘制哪些图层，写法与 `layer` 相同。其他图层根本不会出现在 SVG 中。

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep 和 layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

名称之间使用的其他分隔符号，以备名称本身含有空格、冒号或逗号。
`layersep` 用于 `layers` 和范围，`layerlistsep` 用于列表。

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

先绘制什么。后绘制的会盖住先绘制的。

- **`breadthfirst`** 在遍历图的过程中，先画一个节点，再画它的边。
- **`nodesfirst`** 把边画在所有节点之上。
- **`edgesfirst`** 把节点画在所有边之上。
  适合拥挤图形中的已填充节点。

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attr-types/layerRange/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
