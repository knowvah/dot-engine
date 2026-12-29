---
description: 排列不連通圖的各個部分
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 排列分開的部分

一張圖可能有沒有任何邊相連的部分。dot 把它們並排放置。
其他引擎先各自為每個部分計算版面配置，再把它們推在一起。

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

設為 `true` 時，dot 也會緊密排列這些部分。
數字是每個部分周圍的空間，以點 (pt) 為單位，
同時也會開啟緊密排列。

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

各部分如何組合在一起。在 dot 中，它也會開啟緊密排列。

- **`node`** 讓各部分的形狀彼此嵌合。
- **`clust`** 同時保持叢集完整。
- **`graph`** 把每個部分當作一個矩形。
- **`array`** 把各部分放進一個表格。

`"node"` 和 `"graph"` 請加引號，因為這兩個是關鍵字。

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

在 `array_` 之後可以寫字母，再寫一個數字：

| 符號 | 意義 |
|---|---|
| 一個數字 | 欄 (column) 數；有 `c` 時為列 (row) 數 |
| `c` | 逐欄填入表格 |
| `t`、`b` | 對齊列的頂端或底端 |
| `l`、`r` | 對齊欄的左側或右側 |
| `u` | 使用 `sortv` 的順序 |
| `i` | 保持輸入的順序 |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

在表格中的位置，用於 `packmode=array_u`。
數字小的排在前面。在 osage 中，請寫在節點和叢集上。

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attr-types/packMode/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
