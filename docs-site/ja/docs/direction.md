---
description: 左から右へ描きます
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 向き

dot は上から下へ描きます。長い名前や、時間を追う手順には、左から右のほうが
適していることがよくあります。

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

最初の文字は図が始まる側、2 番目の文字は終わる側です。`T` は上、`B` は下、
`L` は左、`R` は右です。

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

知っておくべきこと:

- グラフ全体に対する指定です。クラスター内では何もしません。
- 文字は大文字で書いてください。それ以外の値は、警告なしに `TB` とみなされます。
- `LR` と `RL` では、[レコード](./records)のフィールドは、左から右ではなく
  上から下へ並びます。
- ノードの幅と高さは変わりません。[側面](./ports) `n`、`e`、`s`、`w` も
  同じです。
- [`nodesep`](./spacing#nodesep) は常に同じランクのノード間の間隔で、
  [`ranksep`](./spacing#ranksep) はランク間の間隔です。
