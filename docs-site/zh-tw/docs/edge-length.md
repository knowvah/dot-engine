---
description: 讓邊變長、變短或變直
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 邊的長度與權重

dot 和使用彈簧的引擎以不同方式衡量邊，
因此各有自己的屬性。

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| 您使用 | 長度用 | 拉力用 |
|---|---|---|
| dot | [`minlen`](#minlen)，以階層為單位 | [`weight`](#weight) |
| neato、fdp | [`len`](#len)，以英吋為單位 | [`weight`](#weight) |

在其他引擎中，您無法設定邊的長度。

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

兩個節點之間最少相隔的階層數。設為 `0` 時，
它們可以位於同一階層。小數部分會捨去：`1.7` 就是 `1`。

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

這是最小值：如果其他邊把節點推開，邊會變得更長。

## len {#len}

<KeywordFacts ids="attribute:len" />

引擎嘗試讓邊達到的長度，從一個節點的中心到另一個節點的中心。
它很少剛好符合，因為各條邊會互相拉扯。

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

邊有多重要。在 **dot** 中，權重高的邊會變得更短、更直。
這裡它把 `c` 放在 `a` 的正下方：

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

在 dot 中，它必須是整數；`0` 也可以，
表示這條邊對版面配置無關緊要。

在 **fdp** 中，較高的權重會把節點拉向 `len` 所要求的距離。
在 **neato** 中，只有使用 [`mode=KK`](./neato#mode) 時才是如此。
在它的其他模式，以及 circo、osage 和 sfdp 中，
`weight` 不會有任何作用。

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

在 **twopi** 中，當引擎尋找通往中心的路徑時，
`weight=0` 的邊不列入計算。

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/weight/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
