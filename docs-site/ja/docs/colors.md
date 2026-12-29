---
description: 色を指定します
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 色

どの色も同じ方法で書けます。名前、赤・緑・青、または色相・彩度・明度です。

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| 色を付けるもの | 使うもの |
|---|---|
| 線と矢印 | [`color`](#color) |
| ノードやクラスターの内側 | [`fillcolor`](./fills#fillcolor) |
| 背景 | [`bgcolor`](./fills#bgcolor) |
| 文字 | [`fontcolor`](./fonts#fontcolor) |

知らない色の場合、dot-engine は黒を使い、警告を出力します。

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

線の色です。ノードやクラスターの輪郭と、エッジの線と矢印に使われます。
`fillcolor` がない場合、塗りつぶす形状もこの色を使います。

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

エッジには[複数の色](./parallel-edges#parallel)を指定できます。ノードや
クラスターでは、リストの最初の色だけが使われます。

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

クラスターの輪郭を `color` と別の色にする必要がある場合に使います。`color` は
`style=filled` のクラスターの塗りつぶしにも使われるため、この属性があります。

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## 赤、緑、青 {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

CSS と同じです。`#` の後に、赤、緑、青をそれぞれ 2 桁で、`00` から `ff` まで
指定します。短い形の `#f80` も使えます。さらに 2 桁を加えると不透明度に
なります。`80` は半透明です。グラフ全体の背景では、不透明度は失われます。

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

引用符で囲んでください。引用符のない名前では `#` を使えないためです。

## 色相、彩度、明度 {#hsv}

<KeywordFacts ids="color:hsv" />

0 から 1 までの 3 つの数値を、空白またはコンマで区切って書きます。プログラムが
色を選ぶ場合に便利です。最初の数値だけを変えると、虹の色を一巡します。

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

色がまったくありません。後ろにあるものが見えます。`none` も同じ意味です。

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

グラフの背景は白です。別の色のページに置くには、`bgcolor=transparent` を
使います。

## 名前 {#x11}

<KeywordFacts ids="color:x11 color:svg" />

名前のリストは 2 つあります。別のリストを指定しないかぎり、**X11** の名前が
使われます。これには `gray50` や `blue3` のような番号付きの濃淡があります。
**SVG** には CSS の名前があります。大文字と小文字は区別されませんが、空白は
使えません。

リストを選ぶには、前に `/svg/` または `/x11/` を書きます。次の 5 つの名前は両方に
ありますが、色が異なります。`gray`、`grey`、`green`、`maroon`、`purple` です。

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

前にリストを指定しないと、これらの 5 つは名前のまま SVG に書き込まれるため、
ブラウザーは CSS の色を表示します。これは Graphviz でも同じです。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attr-types/color/)をもとにしています。*
