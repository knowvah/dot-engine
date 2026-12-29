---
description: グラフを書き、DOT ファイルの中身を知ります
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# グラフ、ノード、エッジ

DOT ファイルは 1 つのグラフを記述します。ノードに名前を付け、どれとどれが
つながるかを書きます。何をどこに置くかはレイアウトエンジンが決めます。

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

ノードは使う前に宣言する必要はありません。名前を書いた時点で存在します。
改行と空白には意味がなく、文の末尾のセミコロンにも意味はありません。

## 有向か無向か {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

どのファイルも 2 つの単語のどちらかで始まります。`digraph` ではエッジに
向きがあり、`->` と書き、矢じりが付きます。`graph` ではエッジに向きがなく、
`--` と書きます。

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

この 2 つは混ぜられません。`graph` の中の `->` はエラーで、`digraph` の中の
`--` もエラーです。

`digraph family { … }` のように、グラフに名前を付けられます。名前は図に
表示されません。これらの単語は大文字でも小文字でもかまいません。ノードの
名前はそうではなく、`a` と `A` は 2 つのノードです。

## ノード {#syntax-node}

<KeywordFacts ids="syntax:node" />

名前だけを書くとノードになります。[ラベル](./labels) を指定しない限り、
名前がそのままノードのテキストになります。

```dot sample
graph {
  apple; pear
  plum
}
```

同じノードの名前をもう一度書いても、ノードは増えません。同じノードであり、
内容を追加できます。

`node`、`edge`、`graph`、`digraph`、`subgraph`、`strict` には固有の意味が
あります。これらを名前として使うには、
[引用符で囲みます](./names#syntax-quoted-string)。

## 複数のノードを一度に {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

コンマで区切って並べると、後ろに続く属性がすべてのノードに付きます。
Graphviz のドキュメントはこの書き方に触れていません。

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## エッジ {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

エッジは 2 つのノードを結びます。2 回書けば 2 本描かれ、`strict` はそれを
防ぎます。エッジは同じノードで始まって終わることもできます。

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## 連なり {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

ノードを並べて、隣り合う 2 つの間に演算子を置くと、1 つの文ですべての
エッジが作られます。末尾の属性は、連なりのすべてのエッジに付きます。

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## グループ {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

波かっこは、その中のすべてのノードを表します。グループからグループへの
エッジは、一方の各ノードともう一方の各ノードを結びます。

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

2 つのノードの間には、各方向に 1 本のエッジだけを許します。同じエッジを
もう一度書くと、その属性はすでにあるエッジに付きます。プログラムが
ファイルを書いていて、同じ内容を繰り返す可能性があるときに役立ちます。

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## 空のグラフ {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

中に何もないグラフも書けます。図も空になります。波かっこの間に名前を
入力して始めてください。

```dot sample
graph {
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/lang.html)をもとにしています。*
