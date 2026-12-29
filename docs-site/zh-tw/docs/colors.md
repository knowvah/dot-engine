---
description: 指定顏色
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 顏色

每種顏色都能用相同的幾種方式書寫：用名稱、用紅綠藍，
或用色相、飽和度和亮度。

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| 要上色的對象 | 使用 |
|---|---|
| 線條與箭頭 | [`color`](#color) |
| 節點或叢集的內部 | [`fillcolor`](./fills#fillcolor) |
| 背景 | [`bgcolor`](./fills#bgcolor) |
| 文字 | [`fontcolor`](./fonts#fontcolor) |

遇到不認得的顏色時，dot-engine 使用黑色並寫出警告。

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

線條的顏色：節點或叢集的輪廓，以及邊的線條和箭頭。
如果沒有 `fillcolor`，已填滿的形狀也會使用它。

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

邊可以有[多種顏色](./parallel-edges#parallel)。
節點或叢集則只採用清單中的第一個。

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

叢集的輪廓，當它需要與 `color` 不同的顏色時使用。
之所以有這個屬性，是因為在 `style=filled` 時，
`color` 也會填滿叢集。

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## 紅、綠、藍 {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

和 CSS 相同：`#` 之後紅、綠、藍各兩位數，從 `00` 到 `ff`。
簡寫 `#f80` 也可以。再加兩位數是不透明度：`80` 是半透明。
在整張圖的背景上，不透明度會遺失。

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

請加引號，因為不加引號的名稱中不允許 `#`。

## 色相、飽和度、亮度 {#hsv}

<KeywordFacts ids="color:hsv" />

三個 0 到 1 的數字，以空格或逗號分隔。
當由程式挑選顏色時這很方便：
只要改變第一個數字，就能繞彩虹一圈。

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

完全沒有顏色：您會看到它後面的東西。`none` 意思相同。

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

圖的背景是白色。若要把它放在其他顏色的頁面上，
請使用 `bgcolor=transparent`。

## 名稱 {#x11}

<KeywordFacts ids="color:x11 color:svg" />

有兩份名稱清單。除非您指定其他清單，否則取得的是 **X11**
的名稱；它有帶數字的色階，例如 `gray50` 和 `blue3`。
**SVG** 則是 CSS 的名稱。大小寫視為相同，但不允許空格。

在前面寫 `/svg/` 或 `/x11/` 以選擇清單。
有五個名稱兩份清單都有，但顏色不同：
`gray`、`grey`、`green`、`maroon` 和 `purple`。

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

前面沒有指定清單時，這五個名稱會以名稱寫入 SVG，
因此瀏覽器顯示的是 CSS 的顏色。Graphviz 也是如此。

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attr-types/color/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
