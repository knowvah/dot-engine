---
description: 使用彼此搭配的顏色
sourceHash: 5d2f9e3329cd7bf87b3b18d69a8ebc190afb03e157c51a39461afc70a9d93089
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 配色

配色是一組經過挑選、彼此搭配的顏色。
您選定一個配色，然後用數字代替名稱。

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

這些是為地圖製作的 ColorBrewer 配色。名稱分兩部分：
色系的名稱，以及您要幾種顏色，從 3 到 8、9、11 或 12。
所以 `blues3` 有三種藍色，`blues9` 有九種。
請選數量足夠的最小者：它的顏色最容易區分。

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

用於節點、邊、叢集或圖的所有顏色的配色。
請設在您使用數字的地方：設在圖上時，
不作用於節點和邊。

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` 從另一個配色取一種顏色。
`red` 之類的名稱仍可與數字並用。
配色中沒有的數字會得到黑色和一個警告。

## 單一顏色，由淺到深 {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

用於數量：越深代表越多。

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

## 兩種或三種顏色，由淺到深 {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

同樣用於數量。字母代表顏色：`bugn` 由藍到綠，
`ylorrd` 由黃經橙到紅。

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

### 更多此類配色 {#purd}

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

## 從一種顏色到另一種 {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

用於有中間值的資料，例如比平常「少」和「多」：
中間淺，兩端深。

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

### 更多此類配色 {#rdgy}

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

## 不同的事物 {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

用於沒有順序的群組。在 `paired` 中，顏色成對出現，
一淺一深。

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

### 更多此類配色 {#pastel2}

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

本產品包含由 Cynthia Brewer 開發的顏色規格與設計
（<http://colorbrewer.org/>）。Copyright © 2002 Cynthia Brewer、
Mark Harrower 與 The Pennsylvania State University。
