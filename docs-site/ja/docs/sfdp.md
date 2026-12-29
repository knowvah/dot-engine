---
description: 数千のノードを描きます
sourceHash: 060b27abafc9f21a8db0adc96fc9f7ef2e426e69fffb956a1ddfe71656e727d5
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: 大きなグラフ

sfdp は fdp と同じように働きますが、まず簡略化したグラフを描き、その後で残りを
埋めます。そのため高速です。クラスターの枠は省きます。

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

大きなグラフでは、[`point`](./shapes#point) のような小さいノードを使い、
ラベルは付けないでください。数値のわずかな違いで図が回転したり反転したりする
ことがあるため、Graphviz の図とは違って見える場合があります。

エッジの長さを指定する [`K`](./fdp#k) は、ここでも使えます。

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

遠く離れたノードが互いに押し離す強さです。数値を大きくすると、図の広がりが
小さくなります。

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

最後にノードをもう一度動かして、より均等に散らばるようにします。値はそれぞれ
異なる方法です。どれがいちばん良く見えるか試してください。

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

1 つの中心にぶら下がるノードを、その周りに等間隔の円に並べます。

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

完成した図を、反時計回りに度単位で回転します。文字は正立したままです。

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

遠く離れたノード間の力をどれだけ正確に合計するかを指定します。`fast` は速くて
精度が低く、`none` はすべての組を計算するので遅くなります。

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

最初に描く簡略化したグラフの数の上限です。少ないと遅くなります。

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

ノードとして描くエッジのラベル向けです。名前が `|edgelabel|` で始まるノードは、
ラベルとみなされます。`3` または `4` では、そのノードは、間にはさまれる
2 つのノードの中間に移ります。`1` と `2` はそこへ引き寄せるだけで、何も
起こらないこともよくあります。

dot-engine では、`overlap=prism` も設定すると、`1` と `3` はエラーで停止します。
Graphviz はクラッシュします。

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## 詳しくは

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
（2005 年）
