---
description: ノードが互いに覆い隠さないようにします
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 重なりを取り除く

neato、circo、twopi は、ノードが互いに覆い隠しても気にしません。よくある原因は大きなラベルです。`overlap=false` はノードを引き離します。

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** は、ノードをそのままの位置に残します。
- **`false`** または **`prism`** は、ノードを引き離し、図の形を保ちます。ほとんどのグラフで最良の選択です。
- **`scale`** は、何も重ならなくなるまで、すべての距離を大きくします。
  **`scalexy`** は、幅と高さについて別々に行います。
- **`compress`** は、重なりのない状態でできるだけ小さい図にします。
- **`vpsc`** と **`ortho`** は、ノードを必要な分だけ、横方向または上下方向に動かします。
- **`voronoi`** は、各ノードに専用の領域を与えます。高速ですが、形は失われます。

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot には必要がないため、無視されます。未知の単語は警告となり、`false` とみなされます。

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

重なりを取り除くときに、各ノードの周りにどれだけの場所を空けるかを指定します。
`+` とポイント数を書きます。`"+20,5"` のように 2 つの数値を書くと、左右と上下の指定になります。

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

`+` を付けない場合、数値はノードをどれだけ大きくするかを表します。`0.5` は大きさの半分を足します。`overlap=false` では、`+` を付けない数値は何もしません。

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

ノードと、その周りを回るエッジとの間の場所で、`sep` と同じ書き方をします。
`sep` より小さくしてください。そうしないと、エッジが通り抜ける道を見つけられません。[`splines`](./routing#splines) が必要です。

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

重なりを取り除く前に、距離に掛ける倍率です。ノードの大きさは変わりません。
`"2,1"` のように 2 つの数値を書くと、幅と高さの指定になります。

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

まず図を拡大縮小してから重なりを取り除く `prism` 向けです。0 より大きい数値は、そのまま倍率になります。0 未満の数値には、ノードの平均の大きさを掛けます。`0` では何も拡大縮小せず、より詰まった結果になります。

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

`prism` の後、図はできるだけ小さくされます。`false` はこれを省きます。

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

`voronoi` 向けです。図の周りの領域が、各ステップでどれだけ広がるかを指定します。
`0.05` は 5 パーセントです。

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/overlap/)をもとにしています。*
