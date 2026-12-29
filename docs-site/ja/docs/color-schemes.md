---
description: 相性のよい色を使います
sourceHash: 5d2f9e3329cd7bf87b3b18d69a8ebc190afb03e157c51a39461afc70a9d93089
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 配色

配色は、相性がよくなるように選んだ色の組です。配色を 1 つ選び、名前の代わりに
番号を使います。

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

これらは、地図向けに作られた ColorBrewer の配色です。名前は 2 つの部分から
できています。系統の名前と、必要な色の数で、色の数は 3 から 8、9、11、または
12 までです。つまり `blues3` には青が 3 色、`blues9` には 9 色あります。足りる
範囲でいちばん小さいものを選んでください。その色がいちばん見分けやすく
なります。

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

ノード、エッジ、クラスター、またはグラフのすべての色に使う配色です。番号を使う
場所で設定してください。グラフに指定しても、ノードとエッジには適用されません。

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` は、別の配色から 1 色を取ります。`red` のような名前も、番号と併せて
使えます。配色にない番号は黒になり、警告が出ます。

## 1 色の濃淡 {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

量を表すのに使います。濃いほど多いことを示します。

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

## 2 色または 3 色の濃淡 {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

これも量を表すのに使います。文字は色を表します。`bugn` は青から緑へ、`ylorrd` は
黄からオレンジを経て赤へ変わります。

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

### ほかにもあります {#purd}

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

## ある色から別の色へ {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

通常より「少ない」と「多い」のように、中央を持つ値に使います。中央が明るく、
両端が暗くなります。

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

### ほかにもあります {#rdgy}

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

## 異なるもの {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

順序のないグループに使います。`paired` では、色が明るい色と暗い色の 2 つ組に
なっています。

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

### ほかにもあります {#pastel2}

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

この製品には、Cynthia Brewer が開発した色の仕様とデザインが含まれています
（<http://colorbrewer.org/>）。Copyright © 2002 Cynthia Brewer, Mark Harrower, and The
Pennsylvania State University.
