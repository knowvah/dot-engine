---
description: 由左至右繪製
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 方向

dot 由上往下繪製。對於很長的名稱，或依時間順序的步驟，
由左至右通常比較好。

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

第一個字母是圖形開始的位置，第二個是結束的位置：
`T` 是上，`B` 是下，`L` 是左，`R` 是右。

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

需要知道的事：

- 它作用於整張圖。在叢集中不會有任何作用。
- 字母請寫大寫。任何其他值都視為 `TB`，且不會有警告。
- 使用 `LR` 和 `RL` 時，[記錄](./records)的欄位會由上往下排列，
  而不是由左至右。
- 節點的寬度和高度維持不變，`n`、`e`、`s`、`w` 這幾個
  [側邊](./ports)也一樣。
- [`nodesep`](./spacing#nodesep) 一律是同一階層節點之間的間距，
  而 [`ranksep`](./spacing#ranksep) 是階層之間的間距。
