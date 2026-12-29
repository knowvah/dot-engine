---
description: 為節點選擇形狀
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 節點的形狀

除非您另行指定，節點就是橢圓。可以在單一節點上設定 `shape`，
或用 `node [shape=box]` 為所有節點設定。

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

更多形狀有各自的頁面：
[檔案、資料庫與元件](./symbol-shapes)、
[合成生物學](./biology-shapes)、[多邊形](./polygons)、
[記錄](./records)和[表格](./html-tables)。

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

節點會一直變大，直到文字能放進輪廓內。因此邊是斜的形狀，
例如三角形或星形，會比文字相同的矩形大得多。
[節點的大小](./node-size)說明如何改變這一點。

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

名稱要完全按照此處的寫法：`Box` 不是 `box`。
不存在的名稱會得到一個矩形和一個警告。

## 矩形 {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`、`rect` 和 `rectangle` 是同一種形狀的三個名稱。`square` 的各邊
長度相等，所以它的高度會與文字的寬度一樣。

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## 圓形類 {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` 是 `ellipse` 的另一個名稱。`egg` 下方較寬。

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## 三角形與菱形 {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

名稱中的 `inv` 表示上下顛倒。菱形常用來表示判斷。

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## 四條斜邊 {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

在流程圖中，平行四邊形常用來表示輸入和輸出。

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## 五到八條邊 {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

若需要更多邊，或傾斜的多邊形，請見[自訂多邊形](./polygons)。

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## 房子與星形 {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## 沒有輪廓 {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` 和 `none` 相同：只有文字，周圍保留矩形本應有的空間。
`plain` 周圍完全沒有空間，所以邊會一直接到文字旁。
它適合用於[表格](./html-tables)。`underline` 在下方畫一條線。

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

有一種情況輪廓會回來：使用 [`style=filled`](./fills#filled) 時，
背景是一個已填滿的矩形。

## point {#point}

<KeywordFacts ids="shape:point" />

一個小圓點，用於邊交會或圖開始的地方。它不顯示標籤。
設定 `width` 可以讓它變大。如果也設定了 `height`，
以兩者中較小的為準。

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## 多重輪廓 {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

狀態機的圖用雙圓表示結束。要為其他形狀加上第二層輪廓，
請使用 [`peripheries`](./polygons#peripheries)。

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## 帶額外線條的輪廓 {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

這些名稱以大寫 `M` 開頭。

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/shapes.html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
