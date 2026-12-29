---
description: 図を決まった場所に収めます
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 図の大きさ

図は、レイアウトに必要な大きさになります。Web ページでは、そのままにして、
SVG の大きさを CSS で設定するのがいちばん簡単なことが多いです。SVG は拡大縮小
できます。

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

幅と高さの最大値で、単位はインチです。これより大きい図は、文字も含めて全体が
縮小されます。数値が 1 つの場合は、両方に適用されます。

これより小さい図はそのままです。ただし末尾に `!` がある場合は別です。その場合は、
2 つのうち一方に達するまで拡大されます。

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

高さを幅で割った値です。数値を指定すると、図がその形になるまでノードを引き離し
ます。ノード自体は大きくなりません。

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

単語もいくつかあります。これらには [`size`](#size) が必要です。

- **`fill`** は、図が `size` の形になるまでノードを引き離します。
- **`expand`** は、図が `size` より小さい場合にだけこれを行い、それを
  埋めます。dot では、dot-engine はまだこれを行いません。Graphviz は行います。
- **`compress`** と **`auto`** は、`size` より大きい図向けで、何かが変わることは
  めったにありません。

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

図の一部だけを表示します。値は `"width,height,zoom,centre"` です。幅と高さは
結果のもので、単位はポイントです。中心は、単一引用符で囲んだノードの名前か、
2 つの数値です。最後の 2 つがない場合、ズームはせず、中心は図の中心です。

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi と resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

同じものを指す 2 つの名前です。1 インチあたりのピクセル数を指定します。`144`
では、SVG が 2 倍の大きさになります。両方を設定した場合は、`dpi` が使われます。

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

すべてのノードの幅と高さを、この数値の倍数に切り上げます。単位はインチです。
これにより、ラベルの長さがほぼ同じノードは、同じ大きさになります。

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/ratio/)をもとにしています。*
