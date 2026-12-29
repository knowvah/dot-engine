---
description: 讓節點變大、變小或全都一樣大
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 節點的大小

節點會依照文字的需要決定大小，但不會小於 `width` 和 `height`。要讓所有節點一樣大，請把這兩個值設得夠大，使每段文字都放得下。

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

大小以**英吋**為單位，一英吋是 72 點 (pt)。節點是如此；叢集的某些設定則使用點。

## width 與 height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

節點至少佔用的大小。當文字需要更多空間時，它仍會變大。要得到小節點，請把文字也縮小，或用 `label=""` 去掉文字。

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

圓形、正方形和其他正多邊形，兩個方向都採用兩者中較大的值。

在叢集上，它們只對 fdp 中裡面什麼都沒有的叢集有作用。此時單位是點。

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

設為 `true` 時，節點的大小就是您設定的大小，即使文字放不下。文字會超出節點，並產生警告。

設為 `fixedsize=shape` 時，輪廓的大小也正是該大小，但版面配置會為文字保留空間。適合用於名稱很長的小符號。不會有警告。

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

文字與輪廓之間的空間。一個數字適用於所有邊。給兩個數字時，例如 `"0.5,0.1"`，第一個用於左右，第二個用於上下。

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

較小的邊距只有在 `width` 和 `height` 允許時才看得出來，所以 `c` 設定了 `width=0`。

在其他地方，它有不同的意義和單位：

- **在叢集上**：叢集中的節點與框線之間的空間，單位是點。只有 dot 和 fdp 使用它，而且只有第一個數字有作用。
- **在圖上**：圖形周圍的空白，單位是英吋。

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/docs/attrs/fixedsize/)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
