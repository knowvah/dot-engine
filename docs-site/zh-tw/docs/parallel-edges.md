---
description: 在兩個節點之間畫多條邊，或合併它們
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 平行邊與共用邊

一條邊寫兩次，就會有兩條邊。若只要一條，請使用
[`strict`](./graphs#syntax-strict)。

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

邊的名稱。如果用相同的 `key` 再寫一次邊，
它就是同一條邊，您是在修改它。
沒有 `key` 的話，它會是第二條邊。

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

它必須寫在邊本身上；寫在 `edge [key=x]` 中不會有任何作用。
在 `strict` 圖中，它無法產生第二條邊。

## 一條邊畫成多條線 {#parallel}

<KeywordFacts ids="color:parallel" />

用 `:` 分隔的顏色清單，會為每個顏色並排畫一條線。
箭頭使用第一個顏色。

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` 會留下空隙，形成雙線。

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

合併有一段路走向相同的邊。在 dot 中，它們共用那一段。

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

在所有引擎中，相同兩個節點之間的兩條邊會變成一條，
並保留第一條的顏色。在 dot 中，`a -> b` 和 `b -> a`
會變成一條有兩個箭頭的線。
在 dot 中，標籤不同的邊會保持分開。

## samehead 和 sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

`samehead` 相同的邊在結束處會合於一點，
`sametail` 相同的邊從一點出發。值可以是任何您喜歡的字詞。

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

它會取代該端的[連接埠](./ports)。
