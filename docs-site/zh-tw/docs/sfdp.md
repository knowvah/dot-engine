---
description: 繪製數千個節點
sourceHash: 060b27abafc9f21a8db0adc96fc9f7ef2e426e69fffb956a1ddfe71656e727d5
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp：大型圖

sfdp 的運作方式類似 fdp，但它先畫一張較簡單的圖，
再填入其餘部分。這讓它速度很快。它不畫叢集的方框。

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

對於大型圖，請使用 [`point`](./shapes#point) 之類的小節點，
並且不要使用標籤。數值上的微小差異可能使圖形旋轉或鏡射，
因此它看起來可能與 Graphviz 的圖形不同。

代表邊長度的 [`K`](./fdp#k) 在這裡同樣有作用。

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

相距很遠的節點互相推開的力道有多強。
較大的數字會讓圖形較窄。

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

在最後再移動一次節點，讓它們分布得更均勻。
各個值代表不同的做法；請試試哪一種看起來最好。

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

把掛在同一個中心上的節點，均勻地環繞在它周圍。

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

以逆時針方向旋轉完成的圖形，以度為單位。文字保持正立。

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

它加總相距很遠的節點之間的力時有多精確。
`fast` 較快但較不精確，`none` 計算每一對節點，速度很慢。

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

它最多先畫幾張較簡單的圖。數量少時速度較慢。

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

用於您當作節點繪製的邊標籤。名稱以 `|edgelabel|`
開頭的節點就視為標籤。設為 `3` 或 `4` 時，
它會移到所介於的兩個節點的中間。
`1` 和 `2` 只是把它往那裡拉，而且常常沒有任何作用。

在 dot-engine 中，如果您同時設定 `overlap=prism`，
`1` 和 `3` 會以錯誤停止。Graphviz 則會當機。

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## 深入了解

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
（2005）
