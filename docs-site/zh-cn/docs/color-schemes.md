---
description: 使用彼此协调的颜色
sourceHash: 5d2f9e3329cd7bf87b3b18d69a8ebc190afb03e157c51a39461afc70a9d93089
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 配色方案

配色方案是一组经过挑选、彼此协调的颜色。
您选定一个方案，然后用数字代替名称。

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

这些是 ColorBrewer 的方案，原本为地图制作。
名称由两部分组成：色系名称，以及您需要的颜色数量，
从 3 起，最多到 8、9、11 或 12。
因此 `blues3` 有三种蓝色，`blues9` 有九种。
请选用数量够用的最小方案：它的颜色最容易区分。

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

用于节点、边、簇或图的所有颜色的方案。
请在您使用数字的地方设置它：设在图上时，对节点和边不生效。

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` 从另一个方案中取一种颜色。
`red` 之类的名称仍可与数字并用。
方案中没有的数字会得到黑色和一条警告。

## 单一颜色，由浅到深 {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

用于表示数量：颜色越深，数量越多。

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## 两种或三种颜色，由浅到深 {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

同样用于表示数量。字母代表颜色：`bugn` 从蓝到绿，
`ylorrd` 从黄经橙到红。

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### 更多同类方案 {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## 从一种颜色过渡到另一种 {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

用于有中间值的数据，例如比通常“少”和“多”：
中间浅，两端深。

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### 更多同类方案 {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## 不同的类别 {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

用于没有顺序的分组。在 `paired` 中，颜色成对出现，一浅一深。

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### 更多同类方案 {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

本产品包含由 Cynthia Brewer 开发的配色规格与设计
（<http://colorbrewer.org/>）。Copyright © 2002 Cynthia Brewer, Mark Harrower, and The
Pennsylvania State University.
