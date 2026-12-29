---
description: 名前のない多角形を描きます
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 自分で作る多角形

[名前の付いた形状](./shapes) のどれも合わない場合は、`shape=polygon` を
設定して、辺の数を指定します。傾けたり、一方の端を狭めたり、回転させたり
することもできます。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

これらの設定のうち `sides`、`skew`、`distortion` の 3 つは、
`shape=polygon` で **のみ** 効きます。そのほかはほとんどの形状で効きます。

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

辺の数です。`0`、`1`、`2` では楕円になります。

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

多角形を傾けます。正の数では右に、負の数では左に傾きます。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

一方の端をもう一方より幅広にします。正の数では上が、負の数では下が
幅広になります。

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

ノードを反時計回りに、度の単位で回転させます。テキストは水平のままです。
`star`、`cylinder`、`plaintext`、レコードには効かず、円と楕円にも
効きません。

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

**グラフ** では、同じ名前が別の働きをします。`orientation=landscape` は図
全体を 90 度回転させます。`l` で始まる値は、どれでもそうなります。

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

すべての辺を同じ長さにします。ノードの高さは幅と同じになります。

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

`regular=true` では、長方形は正方形に、楕円は円になります。

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

輪郭の数です。`0` は輪郭をなくします。

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

クラスターの輪郭は 1 本かなしのどちらかで、大きい数を指定しても 1 本だけ
描かれます。レコードの輪郭は常に 1 本です。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/shapes.html)をもとにしています。*
