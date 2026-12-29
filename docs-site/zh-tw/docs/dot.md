---
description: 調整分層圖形
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot：層次

dot 把節點放在不同層次上，讓邊指向同一個方向。
它分四個步驟進行：找出每個節點的[階層](./ranks)、
找出每個階層內的[順序](./node-order)、設定位置，
然後畫出邊。

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

您首先會想改變的設定在這些頁面上：
[方向](./direction)、[階層](./ranks)、[間距](./spacing)
和[邊如何行進](./routing)。
下面的設定控制 dot 要多努力嘗試。您很少會需要它們。

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

dot 花多久尋找交叉較少的順序。
設為 `2` 時，它嘗試的時間是兩倍；
設為很小的數字時，它會提早停止：

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot 先排定每個叢集內節點的順序，然後再對整張圖做一遍。
設為 `false` 時，它會省略第二部分。

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot 以小步驟逐步改善階層和位置。
這是它在每一步之前要比較多少種可能性。
較大的數字可以得到較短的邊，但耗時較久。

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit 和 nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

對圖中每個節點而言的最多步數：`nslimit` 用於位置，
`nslimit1` 用於階層。預設沒有上限。
如果非常大的圖花費太久時間，請設定一個。

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

在某個步驟之後停止：`1` 是在階層之後，`2` 是在順序之後，
`3` 是在位置之後。這是給想看 dot 如何運作的人使用的。
使用 `1` 和 `2` 時，所有節點都位於同一點；
使用 `3` 時，只缺少邊。

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## 深入了解

這個方法在
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
（1993）中有說明。
