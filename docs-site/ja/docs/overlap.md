---
description: ノードが互いに覆い隠さないようにします
sourceHash: 6646524e01b5ca0eca67dbbc04d3053f56b5a866752b8ae166878fa8fb88902b
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 重なりを取り除く

neato、circo、twopi は、ノードが互いに覆い隠しても気にしません。よくある原因は
大きなラベルです。`overlap=false` はノードを引き離します。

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
- **`false`** または **`prism`** は、ノードを引き離し、図の形を保ちます。
  ほとんどのグラフで最良の選択です。
- **`scale`** は、何も重ならなくなるまで、すべての距離を大きくします。
  **`scalexy`** は、幅と高さについて別々に行います。
- **`compress`** は、重なりのない状態でできるだけ小さい図にします。
- **`vpsc`** と **`ortho`** は、ノードを必要な分だけ、横方向または上下方向に
  動かします。
- **`voronoi`** は、各ノードに専用の領域を与えます。高速ですが、形は
  失われます。

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot には必要がないため、無視されます。未知の単語は警告となり、`false` と
みなされます。

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

重なりを取り除くときに、各ノードの周りにどれだけの場所を空けるかを指定します。
`+` とポイント数を書きます。`"+20,5"` のように 2 つの数値を書くと、左右と上下の
指定になります。

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

`+` を付けない場合、数値はノードをどれだけ大きくするかを表します。`0.5` は
大きさの半分を足します。この場合、`overlap=false` はこの指定を無視します。

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

ノードと、その周りを回るエッジとの間の場所で、`sep` と同じ書き方をします。
`sep` より小さくしてください。そうしないと、エッジが通り抜ける道を見つけられ
ません。[`splines`](./routing#splines) が必要です。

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

`prism` 向けです。開始前の図の大きさを指定します。0 未満では、その数値に
ノードの平均の大きさを掛けます。0 より大きいと、図を拡大縮小します。`0` では
何も拡大縮小せず、より詰まった結果になります。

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
