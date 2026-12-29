---
description: 從兩個節點到叢集與記錄，一步一步來
sourceHash: 8151eba56ffa05247974a7837a13ed750b35c63b1973b6acd3babeb783323d2f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 教學：您的第一批圖形

本教學從兩個節點開始，到叢集、表格和一張大型圖形結束。
您不需要懂任何 DOT。一邊閱讀一邊修改範例：
圖形會跟著變化，而 **重設** 可以讓範例恢復原狀。

## 第一張圖

描述步驟、呼叫或相依關係的圖形是有方向的，
所以要以 `digraph` 開頭，意思是「directed graph」，也就是有向圖。
箭頭會從一個節點建立一條通往另一個節點的邊。

```dot sample
digraph {
  write -> test
  test -> release
}
```

您沒有指定任何東西要放在哪裡。這件事由版面配置引擎 dot 完成：
它把邊的起點放在終點的上方。節點只要一寫出名稱就存在了。

邊鏈可以少打一些字，大括號則可以一次連到多個節點：

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

最後一行連回起點。dot 在尋找層次時會把這樣的邊反轉，
繪製時箭頭方向仍然正確。關於檔案中可以寫什麼，請參閱
[圖、節點與邊](./graphs)。

## 名稱與標籤

名稱是一個單字，或是加引號的文字。除非您設定了 `label`，
否則圖形上顯示的就是名稱。設定之後，名稱就可以很短，
而且兩個節點可以顯示相同的文字。

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

像 `label` 這樣的屬性寫在方括號中，放在節點或邊的後面。
標籤中的 `\n` 會換行。其他內容請參閱[標籤](./labels)。

## 形狀與顏色

`shape` 改變輪廓，`style` 改變繪製方式，`color` 改變顏色。
可以在同一組方括號中放入多個屬性。

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

要為所有節點做設定，寫 `node [...]`；要為所有邊做設定，寫 `edge [...]`。
設定只作用於它**之後**的內容：在這裡，
`草稿` 出現得太早，所以不是矩形。

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

顏色少用一些，一次只改一樣東西。在深色的填滿上，
`fontcolor=white` 比較容易閱讀。所有可用的選項請見：
[節點的形狀](./shapes)、[線條與角](./line-styles)、[箭頭](./arrows)
和[顏色](./colors)。

## 由左到右

單獨寫在一行的屬性作用於整張圖。`rankdir=LR` 讓圖形向右延伸，
這通常很適合長標籤。

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## 同一層次的節點

dot 把節點放在一個個層次上，稱為階層。要讓節點並排，
請用大括號把它們括起來，並加上 `rank=same`。時間軸就是這樣做的：
年份串成一條邊鏈，每個事件與它的年份位於同一階層。

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

更多內容請見[階層](./ranks)。

## 叢集

要在某些節點周圍繪製方框，請把它們放進名稱以 `cluster` 開頭的
`subgraph`。名稱若不是這樣開頭，就不會有方框。`labeljust=l`
把標題放在左側，避開邊經過的地方。

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

邊也可以在方框處結束。設定 `compound=true`，把邊連到方框內的某個節點，
並在 `lhead` 中指定叢集名稱：

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

更多內容：[叢集](./clusters)與[連到叢集的邊](./cluster-edges)。

## 有欄位的節點

`shape=record` 的節點會在標籤中每個 `|` 的位置分隔開。
在 `<…>` 中為欄位命名，邊就可以在該欄位結束：
寫出節點、一個冒號，再寫欄位名稱。

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` 讓節點降到文字所允許的最低高度。
若要為個別儲存格上色，或讓儲存格跨越多列，
請改用[表格](./html-tables)來撰寫標籤。另請參閱
[記錄](./records)和[邊與節點相接的位置](./ports)。

## 圖形變大時

這是一張較大的圖，有叢集、一致的外觀，以及連接各部分的邊：

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> order -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

當圖形變得擁擠時，以下幾點很有幫助：

- **空間。** `nodesep` 是節點之間的空間，`ranksep` 是階層之間的空間。
  請見[間距](./spacing)。
- **筆直的主線。** `weight` 高的邊會保持短而直。請見
  [邊的長度與權重](./edge-length#weight)。
- **減少線條。** `concentrate=true` 會把並行的邊合併。請見
  [平行邊與共用邊](./parallel-edges#concentrate)。
- **固定大小。** `size="6,4"` 會把超過這個大小的圖形連同文字一起縮小。請見
  [圖形的大小](./drawing-size#size)。

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

一次只改一點，每次都看看圖形。dot 在規則少的時候表現最好，
多一條邊就可能讓所有東西移動。它分四個步驟運作，
了解這些步驟有助於看出某個屬性能做什麼：

1. 為每個節點指定階層。`rank`、`minlen` 和 `constraint` 在此起作用。
2. 排列每個階層中節點的順序，讓交叉的邊盡量少。
3. 找出位置，並讓邊保持簡短。`weight` 和 `nodesep` 在此起作用。
4. 繞過節點繪製邊。`splines` 決定如何繪製。

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
完整說明了這些步驟。

## 下一步

- 若是網路，或任何沒有方向的內容，請繼續閱讀
  [neato 教學](./tutorial-neato)。
- 要查找關鍵字，請見[關鍵字 A–Z](./a-z)。
- 要把圖形放到您自己的網站上，請見[選擇外掛](./plugins)。
  要在自己的程式碼中產生圖形，請見[快速入門](/zh-tw/guide/getting-started)。

*本教學改編自
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf)，作者為 Emden R. Gansner、
Eleftherios Koutsofios 與 Stephen North，屬於 Graphviz 文件的一部分，
以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
