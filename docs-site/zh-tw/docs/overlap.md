---
description: 避免節點互相遮住
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 消除重疊

neato、circo 和 twopi 不在意節點是否互相遮住。通常的原因是標籤太大。`overlap=false` 會把節點移開。

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** 讓節點留在原處。
- **`false`** 或 **`prism`** 把它們移開，並保持圖形的樣貌。對大多數的圖是最佳選擇。
- **`scale`** 放大所有距離，直到沒有任何重疊。
  **`scalexy`** 則對寬度和高度分別這麼做。
- **`compress`** 在不重疊的前提下，讓圖形盡可能小。
- **`vpsc`** 和 **`ortho`** 只在必要範圍內移動節點，左右或上下移動。
- **`voronoi`** 給每個節點一塊自己的區域。速度快，但會失去原有的樣貌。

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot 不需要它，會忽略它。未知的字詞會發出警告，並視為 `false`。

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

消除重疊時，每個節點周圍要留多少空間。寫一個 `+` 和點 (pt) 數。兩個數字（例如 `"+20,5"`）分別用於左右兩側與上下方。

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

沒有 `+` 時，數字表示節點要放大多少：
`0.5` 會增加一半的大小。使用 `overlap=false` 時，沒有 `+` 的數字沒有任何作用。

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

節點與繞過它的邊之間的空間，寫法和 `sep` 相同。請讓它小於 `sep`，否則邊找不到可通過的路。它需要 [`splines`](./routing#splines)。

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

在消除重疊之前，將距離乘上倍數。節點大小不變。兩個數字（例如 `"2,1"`）分別用於寬度和高度。

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

用於 `prism`，它會先縮放圖形，再消除重疊。大於零的數字本身就是縮放比例。小於零的數字會乘上節點的平均大小。設為 `0` 時不做任何縮放，結果較緊湊。

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

在 `prism` 之後，圖形會縮到盡可能小。
`false` 會省略這個步驟。

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

用於 `voronoi`：圖形周圍的區域在每一步擴大多少。
`0.05` 是百分之五。

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/overlap/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
