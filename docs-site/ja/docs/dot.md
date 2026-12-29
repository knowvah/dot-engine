---
description: 層状の図を調整します
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: 段

dot はノードを段に置き、エッジが同じ方向を向くようにします。処理は 4 つの段階です。
各ノードの[ランク](./ranks)を決め、各ランク内の[順序](./node-order)を決め、
位置を定め、エッジを描きます。

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

最初に変えたくなる設定は、次のページにあります。[向き](./direction)、
[ランク](./ranks)、[間隔](./spacing)、[エッジの通り方](./routing)です。
下の設定は、dot がどれだけ手間をかけるかを指定します。
必要になることはめったにありません。

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

交差の少ない順序を dot がどれだけ長く探すかを指定します。`2` では 2 倍の時間
探し、小さい数値では早く打ち切ります。

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot はまず各クラスターのノードを並べ、その後でもう一度グラフ全体を処理します。
`false` では、この 2 番目の処理を省きます。

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot はランクと位置を少しずつ改善します。これは、各ステップの前にいくつの候補を
比較するかを指定します。数を大きくするとエッジが短くなることがあり、
時間は長くかかります。

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit と nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

グラフのノードあたりの最大ステップ数です。`nslimit` は位置に、`nslimit1` は
ランクに適用されます。デフォルトでは上限はありません。非常に大きなグラフに
時間がかかりすぎる場合に設定してください。

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

ある段階の後で停止します。`1` はランクの後、`2` は順序の後、`3` は位置の後です。
dot の仕組みを見たい人のための設定です。`1` と `2` では、すべてのノードが
1 点に重なります。`3` では、エッジだけがありません。

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## 詳しくは

この手法は
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
（1993 年）で説明されています。
