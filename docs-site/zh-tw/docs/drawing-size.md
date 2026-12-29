---
description: 讓圖形符合某個空間
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 圖形的大小

圖形的大小依版面配置的需要而定。在網頁中，
通常最簡單的做法是維持原樣，再用 CSS 設定 SVG 的大小：
SVG 可以縮放。

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

最大寬度和高度，以英吋為單位。超過的圖形會連同文字整個縮小。
只給一個數字時，它同時用於兩者。

較小的圖形維持原樣，除非結尾有 `!`。
此時它會放大，直到達到兩者其中之一：

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

高度除以寬度。給數字時，節點會被移開，直到圖形呈現該比例。
節點本身不會變大。

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

另外還有幾個字詞，它們需要 [`size`](#size)：

- **`fill`** 把節點移開，直到圖形呈現 `size` 的比例。
- **`expand`** 只在圖形小於 `size` 時才這麼做，並填滿它。
  在 dot 中，dot-engine 尚未實作；Graphviz 有。
- **`compress`** 和 **`auto`** 用於大於 `size` 的圖形，
  而且很少改變任何東西。

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

只顯示圖形的一部分。值為 `"width,height,zoom,centre"`。
寬度和高度是結果的寬高，以點 (pt) 為單位。
中心是一個用單引號括起的節點名稱，或兩個數字。
沒有後兩項時，不縮放，中心就是圖形的中心。

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi 和 resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

同一件事的兩個名稱：一英吋有多少像素。
設為 `144` 時，SVG 會是兩倍大。兩者都設定時，以 `dpi` 為準。

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

把每個節點的寬度和高度向上取整為此數字的倍數，以英吋為單位。
這樣一來，標籤長度大致相同的節點就會有相同的大小。

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/ratio/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
