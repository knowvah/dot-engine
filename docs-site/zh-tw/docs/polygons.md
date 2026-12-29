---
description: 繪製沒有名稱的多邊形
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 自訂多邊形

如果[有名稱的形狀](./shapes)都不合用，請設定 `shape=polygon`，
並指定您要幾條邊。還可以讓它傾斜、把一端收窄，或旋轉它。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

在這些設定中，`sides`、`skew` 和 `distortion` 這三項**只**在
`shape=polygon` 時有作用。其他設定對大多數形狀有效。

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

邊的數目。設為 `0`、`1` 或 `2` 時，您會得到橢圓。

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

讓多邊形傾斜：正數向右傾，負數向左傾。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

讓一端比另一端寬：正數是頂端較寬，負數是底部較寬。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

以度為單位逆時針旋轉節點。文字保持水平。它對 `star`、`cylinder`、
`plaintext` 和記錄沒有作用，對圓形或橢圓也沒有作用。

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

在**圖**上，同一名稱的作用不同：`orientation=landscape`
把整張圖形旋轉 90 度。任何以 `l` 開頭的值都會如此。

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

讓所有邊等長。節點的高度會與寬度相同。

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

使用 `regular=true` 時，矩形是正方形，橢圓是圓形。

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

輪廓的數目。`0` 會拿掉輪廓。

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

叢集可以有一層輪廓或沒有；更大的數字仍然只畫一層。記錄永遠有一層。

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/shapes.html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
