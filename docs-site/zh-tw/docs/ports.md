---
description: 讓邊從某一側或某個欄位開始或結束
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 邊與節點相接的位置

邊指向節點的中心，並停在它的框線上。
您也可以把它引到某一側，或引到[記錄](./records)的欄位、
[表格](./html-table-looks#table-port)的儲存格。

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port 和 node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

在節點名稱之後寫上位置，用冒號分隔：

- **`a:e`**，某一側：`n`、`e`、`s`、`w` 分別是上、右、下、左，
  `ne`、`se`、`sw`、`nw` 是四個角。
- **`a:x`**，某個欄位或儲存格，用它在該處的名稱。
- **`a:x:e`**，某個欄位或儲存格的某一側。

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

另外有兩個符號可以取代側邊。`c` 是中心。
`_` 是預設值，使用它時，邊會走到欄位最近的空閒側邊，
或節點的中心。

用 [`rankdir`](./direction) 旋轉圖形時，側邊位置不變：
`n` 一律是上方。如果沒有這個連接埠，會發出警告，
邊則連到節點。

使用 [`splines=ortho`](./routing#splines) 時，
邊不會連到連接埠和側邊。

## headport 和 tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

同樣的功能，但寫成屬性：`headport` 是邊結束的位置，
`tailport` 是邊開始的位置。
可以用它們一次設定許多邊的側邊。

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

不含節點時，欄位加側邊寫成 `headport="x:e"`。
如果一條邊兩者都有，`headport` 優先於名稱後面的側邊。

## headclip 和 tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

設為 `false` 時，邊不會在框線處截斷，
而是一直延伸到節點的中心。

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

在您已指定側邊的那一端，它不會有任何作用。
