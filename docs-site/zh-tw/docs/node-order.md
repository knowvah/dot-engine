---
description: 讓節點維持您撰寫的順序
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 階層內的順序

dot 會尋找邊交叉最少的順序。
如果這樣的順序不只一種，就以您撰寫節點的順序為準。
所以請先依您想要的順序列出節點名稱：

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

您可能讀過，在同一階層的節點之間加上隱形邊可以排定順序。
它們無法翻轉 dot 已經找到的順序。
Graphviz 自 16.1.1 版起也是如此；在那之前是有效的。

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

設為 `out` 時，從節點出發的邊應依您撰寫的順序由左至右排列。
設為 `in` 時，進入節點的邊也是如此。

它常常不起作用：它無法翻轉 dot 已經找到的順序，
Graphviz 自 16.1.1 版起也是如此。
請改為像上面那樣，依您想要的順序列出節點名稱。

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

設在圖上時，對所有節點有效。
設在節點上時，只對該節點有效。
它可能使更多的邊交叉。

## group {#group}

<KeywordFacts ids="attribute:group" />

同一群組的節點之間的邊會保持筆直，
其他東西會避開它們。值可以是任何您喜歡的字詞。

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

若要在不使用群組的情況下讓邊更直，請使用
[`weight`](./edge-length#weight)。

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/ordering/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
