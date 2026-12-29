---
description: 把線畫成虛線、粗線，或完全不畫
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 線條與角

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

線條和內部的外觀。若要多於一種樣式，
請寫成以逗號分隔並加引號的清單。

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- 新清單會取代舊清單。在 `node [style=filled]` 之後，
  `a [style=bold]` 是粗線，但沒有填滿。
- 設在圖上的樣式作用於它的叢集，不作用於節點和邊。
- 遇到不認得的字詞時，會發出警告。

用來填滿形狀的字詞在
[填滿與漸層](./fills#filled)頁面上。

## solid、dashed 和 dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` 是預設值。只有在要取消另一種樣式時才需要它。

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

和 `penwidth=2` 相同。它不改變文字；文字請參閱
[`fontname`](./fonts#fontname)。

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

線條的粗細，以點 (pt) 為單位。設為 `0` 時，瀏覽器不畫線。
它優先於 `bold` 和 `setlinewidth`。

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis 和 invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

不會畫出來，但它的位置保持空著。
隱形的邊仍會計入[階層](./ranks)，
所以可以用它把一個節點放到另一個節點下方。

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

在邊上請寫 `invis`：使用 `invisible` 時箭頭形狀會留著，
Graphviz 也是如此。在叢集上，只有方框消失；節點仍然保留。

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

圓角，用於有角的節點和叢集。

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

有轉角的邊，請使用 [`radius`](./routing#radius)。

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

在每個角上畫一條短的斜線。只用於節點。

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

從起點到終點逐漸變細的邊。`penwidth` 是起點的寬度。

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

使用 `dir=back` 時，粗的一端在頭端。
使用 `dir=both` 或 `none` 時，中間較粗。

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

把 [`penwidth`](#penwidth) 寫在樣式中的舊方式。需要加引號。

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
