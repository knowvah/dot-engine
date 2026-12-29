---
description: 填滿節點、叢集或背景
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 填滿與漸層

只有用 `style=filled` 要求時，形狀才會被填滿。
這是 `fillcolor` 沒有顯示的常見原因。

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

形狀內部的[顏色](./colors)，或用於[漸層](#gradient)、
[條紋](#striped)或[扇形](#wedged)的顏色清單。
在邊上，它是箭頭的顏色。

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled 和 unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` 用 `fillcolor` 塗滿內部。如果沒有，就使用 `color`；
如果連 `color` 也沒有，則用淺灰色。

`unfilled` 是預設值。它無法取消同一清單中的 `filled`。

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

整張圖形或某個叢集的背景。它不需要 `style`。

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

對於 `style=filled` 的叢集，則以 `fillcolor` 為準。

## 漸層 {#gradient}

<KeywordFacts ids="color:gradient" />

兩個顏色之間用 `:` 分隔。一個顏色由左至右漸變為另一個。
第三個顏色會被忽略，並發出警告。

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

逆時針旋轉漸層，以度為單位。設為 `90` 時由下往上，
設為 `270` 時由上往下。

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

從中心向外的漸層。它本身就會填滿形狀，
所以不需要 `filled`。在圖上時，它用於 `bgcolor`。

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## 大小不同的部分 {#weighted}

<KeywordFacts ids="color:weighted" />

顏色後面用 `;` 接一個數字，表示它所占的部分有多大，
從 0 到 1。剩下的部分由沒有數字的顏色分享。

在漸層中，這會形成兩個界線分明的部分。
在邊上，它把線切成一段接一段的數段：

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

每個顏色一條條紋。只用於叢集和矩形節點。
其他形狀不會填滿，並會發出警告。

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

圓餅圖。只用於圓形或橢圓形的節點。

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attr-types/colorList/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
