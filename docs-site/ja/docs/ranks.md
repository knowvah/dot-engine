---
description: ノードを同じ段に置きます
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# ランク

dot はすべてのノードを段に置きます。この段をランクと呼びます。エッジは、
自分のランクから下のランクへ向かいます。次の属性で、ノードの置き場所を
変えられます。

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

対象のノードを含む[サブグラフ](./attributes#syntax-subgraph)に書きます。
`{ … }` で十分です。ノードに指定しても何もしません。

- **`same`**：これらのノードは同じランクになります。
- **`min`**、**`max`**：最初のランク、または最後のランクになります。
- **`source`**、**`sink`**：同じですが、ほかのノードがないランクになります。

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

対象のノードのうち 2 つが別々のクラスターにある場合は、
[`newrank`](#newrank) も設定してください。

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

`false` では、エッジは描かれますが、ランクの決定には関わりません。
これがないと、次の例の `c` は `b` より下になります。

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

デフォルトでは、dot はクラスターごとに別々にランクを求めます。このとき、
2 つのクラスターのノードを含む `rank=same` は、ノードをそのクラスターから
引き出してしまいます。`newrank=true` では、グラフ全体のランクを一度に求め、
ノードはクラスター内にとどまります。

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

置き場所を選べるノードをどこに置くかを指定します。`min` では、どのエッジも
向かってこないノードは最初のランクに置かれます。`max` では、どのエッジも
出ていかないノードは最後のランクに置かれます。

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attr-types/rankType/)をもとにしています。*
