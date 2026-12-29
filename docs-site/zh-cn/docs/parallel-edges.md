---
description: 在两个节点之间画多条边，或将它们合并
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 平行边和共用边

一条边写两次，就有两条边。要只保留一条，请使用
[`strict`](./graphs#syntax-strict)。

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

边的名称。如果用相同的 `key` 再写一次某条边，
它就是同一条边，您是在修改它。不写 `key` 时，它就是第二条边。

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

它必须写在边本身上；写在 `edge [key=x]` 中不起任何作用。
在 `strict` 图中，它无法产生第二条边。

## 一条边画多条线 {#parallel}

<KeywordFacts ids="color:parallel" />

用 `:` 分隔的颜色列表，为每种颜色画一条线，并排排列。
箭头使用第一种颜色。

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` 留出一段空隙，从而形成双线。

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

把在一段路上走向相同的边合并起来。在 dot 中，它们共用那一段。

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

在所有引擎中，相同两个节点之间的两条边合为一条，
并保留第一条的颜色。在 dot 中，`a -> b` 和 `b -> a`
变成一条带两个箭头的线。在 dot 中，标签不同的边保持分开。

## samehead 和 sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

`samehead` 相同的边在终点处汇于一点，
`sametail` 相同的边从同一点出发。值可以是任意一个词。

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

它取代该端的[端口](./ports)。
