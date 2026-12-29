---
description: 从左到右绘制
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 方向

dot 从上到下绘制。对于较长的名称，或按时间先后排列的步骤，
从左到右往往更好。

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

第一个字母是图形开始的位置，第二个是结束的位置：
`T` 为上，`B` 为下，`L` 为左，`R` 为右。

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

需要知道的几点：

- 它作用于整个图。写在簇中不起任何作用。
- 字母要大写。任何其他值都按 `TB` 处理，且没有警告。
- 使用 `LR` 和 `RL` 时，[记录](./records)的字段从上到下排列，
  而不是从左到右。
- 节点的宽度和高度保持不变，[各侧](./ports) `n`、`e`、`s` 和 `w` 也是如此。
- [`nodesep`](./spacing#nodesep) 始终是同一层级节点之间的间距，
  [`ranksep`](./spacing#ranksep) 是层级之间的间距。
