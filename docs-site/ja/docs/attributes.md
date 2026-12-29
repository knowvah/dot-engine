---
description: 1 つのものに、またはそれ以降のすべてに属性を設定します
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 属性の設定

グラフの見た目に関することはすべて属性で、名前と値の組です。1 つのノードや
エッジに、それ以降のすべてに、またはグラフ全体に設定できます。

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Graphviz が知らない属性は、警告なしに無視されます。何も起こらないときは
綴りを確認してください。属性の名前は大文字と小文字を区別します。`color` は
効きますが、`Color` は効きません。

## 1 つのノードやエッジに {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

属性は、ノードやエッジの後ろの角かっこに書きます。属性の間には、コンマ、
セミコロン、または空白だけを置きます。

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

同じ属性を 2 回設定すると、最後のものが有効になります。

## 複数のリスト {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

リストを続けて書くと、1 つの長いリストと同じになります。DOT を書き出す
プログラムには、このほうが簡単です。

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## それ以降のすべてに {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` はすべてのノードに、`edge [ … ]` はすべてのエッジに、
`graph [ … ]` はグラフとそのクラスターに属性を設定します。

これらは **その行以降** に有効です。すでにあるノードとエッジは変わりません。
ここでは `a` はその行より前に作られたので、元のままです。

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

1 つのノードやエッジに設定したものは、すべてに設定したものより優先されます。

## グラフ自体に {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

角かっこを付けない属性は、グラフ、またはそれを書いたクラスターのものに
なります。

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

クラスターは、クラスターが始まる時点でグラフが持っている属性を引き継ぎます。
そのため、先頭の `color=red` は、それより下のクラスターの枠線にも色を
付けます。

## 一部分だけに {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

`subgraph` の中ですべてに対して設定したものは、閉じ波かっこで効力を
失います。一部のノードの見た目を整えるのに使います。
[クラスター](./clusters) でない限り、それ自体は何も描きません。

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

`subgraph` という単語と名前は省略できます。`{ node [shape=box]; a; b }` は
同じ結果になります。すでにあるノードは、サブグラフでもう一度名前を書いても
見た目が変わりません。

## はいかいいえか {#type-bool}

<KeywordFacts ids="type:bool" />

オンかオフかの属性は `true` と `false` を取ります。`yes`、`no`、整数も
使え、`0` はオフです。`on` などそれ以外のものは `false` とみなされます。

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/lang.html)をもとにしています。*
