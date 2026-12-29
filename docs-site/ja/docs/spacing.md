---
description: ノードを広げたり、端に場所を残したりします
sourceHash: 42d07fb79e651af7f505125fe49979e6f89139db0163b91ff8c50bfccf744735
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 間隔

これらの単位はすべてインチです。1 インチは 72 ポイント、ブラウザーでは
96 ピクセルです。

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato、fdp、sfdp には、設定できる間隔がありません。これらではエッジの長さで
決まります。[エッジの長さと重み](./edge-length)と
[重なりを取り除く](./overlap)を参照してください。

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

同じランクの 2 つのノード間の最小の間隔です。

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

**dot** では、2 つのランク間の最小の間隔で、一方の下端から他方の上端までです。
`equally` という単語を加えると、ノードの高さにかかわらず、すべてのランクの
中心間の距離が同じになります。

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

**twopi** では、1 つの円から次の円までの距離です。ここでは、数値を `:` で
区切ったリストを書けます。最初の数値はいちばん内側の円に使われ、最後の数値は
それ以降のすべてに適用されます。

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot はリストの最初の数値だけを使います。

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

図の周りの空きです。`"1,0.2"` のように 2 つの数値を書くと、最初が左右、2 番目が
上下の指定になります。

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

グラフの `margin` も場所を追加しますが、それは背景の外側になります。
