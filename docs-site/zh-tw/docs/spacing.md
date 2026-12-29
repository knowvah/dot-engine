---
description: 把節點分散開來，或在邊緣留出空間
sourceHash: 42d07fb79e651af7f505125fe49979e6f89139db0163b91ff8c50bfccf744735
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 間距

這些設定全部以英吋為單位。一英吋是 72 點 (pt)，
在瀏覽器中是 96 像素。

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato、fdp 和 sfdp 沒有可設定的間距。在那裡由邊的長度決定：
請參閱[邊的長度與權重](./edge-length)和[消除重疊](./overlap)。

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

同一階層的兩個節點之間的最小間距。

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

在 **dot** 中，它是兩個階層之間的最小間距，
從一個階層的底端量到另一個階層的頂端。
加上 `equally` 這個字，不論節點高度如何，
所有階層中心之間的距離都會相同：

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

在 **twopi** 中，它是從一個圓到下一個圓的距離。
這裡可以寫一個清單，數字之間用 `:` 分隔。
第一個用於最內層的圓，最後一個用於之後所有的圓：

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot 只取清單中的第一個數字。

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

圖形周圍的空白。給兩個數字時（例如 `"1,0.2"`），
第一個用於左右，第二個用於上下。

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

圖上的 `margin` 也會增加空間，但該空間位於背景之外。
