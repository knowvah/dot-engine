---
description: ノードを大きく、小さく、またはすべて同じ大きさにします
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# ノードの大きさ

ノードはテキストに必要な大きさになりますが、`width` と `height` より小さくはなりません。すべてのノードを同じ大きさにするには、どのテキストも収まる大きさをこれらに設定します。

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

大きさは **インチ** で指定し、1 インチは 72 ポイントです。これはノードの場合で、クラスターの一部の設定はポイントを使います。

## width と height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

ノードが取る最小の大きさです。テキストがもっと場所を必要とすれば、ノードはそれでも大きくなります。小さいノードにするには、テキストも小さくするか、
`label=""` でテキストをなくします。

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

円、正方形、そのほかの正多角形の形状は、2 つのうち大きいほうを両方に使います。

クラスターでは、fdp で中に何もないクラスターにだけ意味があります。その場合の単位はポイントです。

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

`true` にすると、テキストが収まらなくても、ノードは設定した大きさそのものになります。その場合テキストははみ出し、警告が出ます。

`fixedsize=shape` でも輪郭はちょうどその大きさになりますが、レイアウトはテキストのための場所を残します。長い名前を持つ小さな記号に使ってください。警告は出ません。

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

テキストと輪郭の間の余白です。数値 1 つは、すべての辺に適用されます。
`"0.5,0.1"` のように 2 つ指定すると、1 つ目は左右、2 つ目は上下の余白です。

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

余白を小さくした効果は、`width` と `height` が許す場合にだけ現れます。そのため `c` には `width=0` を設定しています。

ほかの場所では、意味も単位も異なります。

- **クラスター:** ノードと枠線の間の余白で、単位はポイントです。使うのは
  dot と fdp だけで、1 つ目の数値だけが有効です。
- **グラフ:** 図の周りの空白で、単位はインチです。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/fixedsize/)をもとにしています。*
