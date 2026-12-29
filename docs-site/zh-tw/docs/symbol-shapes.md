---
description: 繪製檔案、資料庫或元件
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 符號：檔案、資料庫、元件

有些形狀代表某種事物，在軟體相關的圖形中很有用。

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

它們和其他節點一樣：可以上色，也可以指定
[大小](./node-size)。

## 紙張與資料夾 {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

摺角的紙張、左側帶標籤頁的頁面，以及右側帶標籤頁的資料夾。

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## 資料與程式 {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

圓柱是資料庫的常用符號。元件形狀來自 UML。
`box3d` 是有深度的矩形。

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

在這裡，圓柱永遠只有一層輪廓。在 Graphviz 中，`peripheries=2`
會給它第二層輪廓。
