---
description: ノードを書いた順に並べます
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# ランク内の順序

dot は、エッジの交差がいちばん少なくなる順序を探します。そのような順序が複数ある
場合は、ノードを書いた順序が効きます。そのため、望む順序でノードの名前を先に
書いてください。

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

同じランクのノード間に見えないエッジを置くと順に並ぶ、という説明を読んだことが
あるかもしれません。しかし、見えないエッジは、dot がすでに見つけた順序を
ひっくり返しません。Graphviz でもバージョン 16.1.1 以降は同じです。
それより前は、この方法が使えました。

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

`out` では、ノードから出るエッジは、書いた順に左から右へ並ぶはずです。
`in` では、入ってくるエッジについて同じことが言えます。

うまくいかないことも多くあります。dot がすでに見つけた順序はひっくり返せません。
これは Graphviz でもバージョン 16.1.1 以降は同じです。代わりに、上のように、
望む順序でノードの名前を書いてください。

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

グラフに指定すると、すべてのノードに適用されます。ノードに指定すると、
そのノードに適用されます。エッジの交差が増えることがあります。

## group {#group}

<KeywordFacts ids="attribute:group" />

同じグループのノード間のエッジはまっすぐに保たれ、ほかのものはその通り道から
よけられます。値には好きな単語を使えます。

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

グループを使わずにエッジをよりまっすぐにするには、
[`weight`](./edge-length#weight) を使います。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/ordering/)をもとにしています。*
