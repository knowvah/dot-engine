---
description: 從輸出中讀取位置與大小
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 版面配置寫出的內容

[`dot`、`xdot` 和 `json`](./formats) 格式包含圖以及
版面配置的結果，以屬性表示。這些不是由您設定，而是供您讀取。

位置以點 (pt) 為單位，`0,0` 在左下角，`y` 向上為正。
SVG 則是向下計算。寬度和高度以英吋為單位。

| 屬性 | 寫在何處 |
|---|---|
| [`pos`](./positions#pos) | 節點：中心。邊：線條上的各點 |
| `width`、`height` | 節點：版面配置後的大小 |

邊的 `pos` 可以用 `e,x,y`（頭端箭頭的尖端）或
`s,x,y`（尾端的尖端）開頭。接著是曲線上的點：
先有一個起點，之後每個曲線段再加三個點。

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

圖形或叢集周圍的方框：左、下、右、上。
在輸入中，只有 [`coords`](./fdp#coords) 接受這樣的方框。

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp、lwidth 和 lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

標籤的中心及其大小。用於圖、叢集和邊的標籤；
邊的標籤不寫出大小。

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp、head_lp 和 tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

其他標籤的中心：[`xlabel`](./label-position#xlabel)、
`headlabel` 和 `taillabel` 的中心。

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

[記錄](./records)各欄位的方框，一個接一個，以空格分隔。

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

節點形狀的各個角。只要有一個節點設了 `vertices=""`，
Graphviz 就會為每個節點填入。dot-engine 不會。

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

在[圖像地圖](./image-maps)中用多少個角代表圓或橢圓，
範圍為 4 到 60。Graphviz 在 `overlap=voronoi`
時也會使用它；dot-engine 不會。

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
