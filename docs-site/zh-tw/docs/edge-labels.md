---
description: 為邊加上標籤，或只標示它的兩端
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 邊的標籤

邊的 [`label`](./labels#label) 位於邊中段的旁邊。
兩端也可以各有一個。

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot 會為 `label` 留空間。它不為兩端的標籤留空間，
也不為 [`xlabel`](./label-position#xlabel) 留，
因此這些標籤可能遮住其他東西。

## headlabel 和 taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

邊結束處和開始處的文字。請保持簡短。

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance 和 labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

移動兩端的標籤。`labeldistance` 是它們與節點的距離：
`2` 是平常的兩倍遠。`labelangle` 讓它們繞著邊的端點旋轉，
以逆時針度數計算；`0` 是在線上。

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

如果 dot 圖形中只有部分邊設定了這些屬性，
另一條邊的標籤可能在圖形的框線處被裁掉。
為所有邊都設定即可避免。在 Graphviz 中不會發生這種情況。

## labelfontname、labelfontsize、labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

兩端標籤的字型。中間的 `label` 沿用
[`fontname`](./fonts#fontname)、`fontsize` 和 `fontcolor`
所設定的字型。

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

讓標籤可以疊在其他邊和節點之上。圖形因此可以更窄。

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

在標籤下加底線，並用一條線把它連到它的邊，
讓人清楚知道它屬於哪一條邊。

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

沿著邊書寫標籤。它只對 `label` 有作用，
對類 HTML 標籤無效。Graphviz 文件沒有提到它。

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
