---
description: 找出適合某張圖的引擎
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 選擇版面配置引擎

版面配置引擎決定所有東西放在哪裡。
同一張圖換一個引擎，看起來會很不一樣。

| 您的圖 | 引擎 |
|---|---|
| 有方向性：步驟、階層結構、相依關係 | [`dot`](./dot) |
| 是沒有方向性的網路，節點最多數百個 | [`neato`](./neato) |
| 是含有叢集的網路 | [`fdp`](./fdp) |
| 是含有數千個節點的網路 | [`sfdp`](./sfdp) |
| 由多個環組成 | [`circo`](./circo-twopi#circo) |
| 有一個中心，一切從那裡出發 | [`twopi`](./circo-twopi#twopi) |
| 是一組要並排放置的矩形 | [`osage`](./osage-patchwork#osage) |
| 以面積表示大小 | [`patchwork`](./osage-patchwork#patchwork) |
| 已經有位置 | [`nop`](./positions#nop) |

如果您不確定，請從 `dot` 開始。
各引擎與 Graphviz 的吻合程度，請見
[版面配置引擎](/zh-tw/guide/engines)頁面。

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

在圖本身中選擇引擎。它的優先順序高於程式所要求的引擎。
未知的名稱是錯誤。

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
