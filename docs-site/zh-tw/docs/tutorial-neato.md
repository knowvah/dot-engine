---
description: 一步一步繪製網路，並調整邊長與重疊
sourceHash: bb8398ffa5e433f35bab0f55fe18a2cf1a2bb5db8babb89251f78a6d9142a239
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 教學：繪製網路

網路中的電腦，或是彼此認識的人，並沒有上下之分。
這類的圖適合用 neato。本教學說明如何使用它，
以及當圖形還不理想時如何幫它一把。
如果您還不熟悉 DOT，請先閱讀
[您的第一批圖形](./tutorial-dot)。

## 沒有箭頭的圖

寫 `graph` 而不是 `digraph`，寫 `--` 而不是 `->`。
`layout=neato` 用來選擇引擎。

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

標籤、形狀、顏色和字型的用法和在 dot 中相同。
這裡沒有層次，所以 `rankdir` 和 `rank` 不會有任何作用。

您也可以不寫 `layout`，改在繪製圖的地方選擇引擎，
下面的範例就是這樣做的。[選擇版面配置引擎](./engines)
說明了方法。

## 彈簧

neato 假想每兩個節點之間都有一條彈簧。
從一個節點走到另一個節點需要經過的邊越多，彈簧就越長。
接著它移動節點，直到彈簧盡可能放鬆為止。
因此在圖中相近的節點，在圖形中也相近，
而且各條邊的長度大致相同。

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## 較長與較短的邊

`len` 是邊應有的長度，以英吋為單位。沒有指定時為 `1`。
這裡有一條邊的長度是其他邊的兩倍：

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato 會盡量接近這個長度，但其他彈簧也在拉扯。

`style=invis` 的邊不會被畫出來，但它的彈簧仍然存在。
可以用它讓兩個節點保持靠近，或保持距離。
邊的 `weight` 在這裡沒有作用，除非您同時設定 `mode=KK`。
請參閱[邊的長度與權重](./edge-length)。

## 另一個起點

neato 從看似隨機、但每次都相同的位置開始。
所以相同的文字會得到相同的圖形。
如果有些邊其實不必交叉卻交叉了，請試試另一個起點：
一個數字，或是 `self`，它會先快速做一次版面配置。
在這裡拿掉 `start=self`，就會有兩條邊交叉：

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

試幾個數字、留下最好的圖形，是很平常的做法。
[關於 `start` 的更多說明](./positions#start)。

## 固定的位置

`pos` 指定節點的位置，以英吋為單位，先向右、再向上。
結尾加上 `!`，節點就會留在該處。
neato 會替其他節點找位置。

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

可以用它來畫地圖，或是把重要的節點放在讀者預期的位置。
[自訂位置](./positions)有更多說明。

## 節點彼此重疊

neato 只看每個節點的中心，不看它的大小。
因此較大的標籤可能會互相遮住。
`overlap=false` 會在事後把節點移開，
而 `sep` 指定節點周圍要留多少空間。

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[消除重疊](./overlap)列出了其他方法。

## 繞過節點的邊

邊是直線，即使有節點擋住也一樣。
設定 `splines=true` 後，邊會繞過節點。
這需要節點彼此不重疊：如果有重疊，請同時設定
`overlap=false`。

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[邊的走線](./routing)展示了其他種類的線條。

## 全部組合起來

這張圖形呈現一所學校在資料庫中保存的內容：
矩形是事物，橢圓是關於事物的已知資訊，
菱形則說明它們之間如何關聯。

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## 下一步

- **超過幾百個節點？** [sfdp](./sfdp) 是為大型圖打造的。
- **一個環，或是圍繞中心的多個環？** 請參閱
  [circo 和 twopi](./circo-twopi)。
- **更細緻的控制：** [neato](./neato) 列出了它如何搜尋、
  何時停止的設定。
- **在您自己的網站上：** [選擇外掛](./plugins)。

這個方法在
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
中有說明。

*本教學改編自 Stephen C. North 所著的
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf)，
該文件是 Graphviz 文件的一部分，以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
