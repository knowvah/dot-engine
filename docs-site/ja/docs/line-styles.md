---
description: 線を破線や太線にするか、描かないようにします
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 線と角

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

線と内側の見た目です。複数のスタイルを指定する場合は、コンマで区切った
リストを引用符で囲んで書きます。

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- 新しいリストは古いリストを置き換えます。`node [style=filled]` の後の
  `a [style=bold]` は太線になりますが、塗りつぶされません。
- グラフに指定したスタイルは、そのクラスターに適用され、ノードとエッジには
  適用されません。
- 知らない単語の場合は、警告が出ます。

形状を塗りつぶす単語は、[塗りつぶしとグラデーション](./fills#filled)のページに
あります。

## solid、dashed、dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` がデフォルトです。必要になるのは、ほかのスタイルを取り消すときだけです。

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

`penwidth=2` と同じです。文字は変わりません。文字については
[`fontname`](./fonts#fontname) を参照してください。

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

線の太さで、単位はポイントです。`0` では、ブラウザーは線を描きません。
`bold` や `setlinewidth` より優先されます。

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis と invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

描かれませんが、その場所は空いたままになります。見えないエッジも
[ランク](./ranks)の決定には数えられるため、あるノードを別のノードの下に置くのに
使えます。

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

エッジには `invis` と書いてください。`invisible` では矢じりが残ります。これは
Graphviz でも同じです。クラスターでは、枠だけが消え、ノードは残ります。

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

角のあるノードとクラスターの角を丸くします。

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

角のあるエッジには [`radius`](./routing#radius) を使います。

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

各角を横切る短い線です。ノードにだけ使えます。

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

始点から終点に向かって細くなるエッジです。`penwidth` は始点での幅です。

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

`dir=back` では、太い端が頭の側になります。`dir=both` または `none` では、
中央が太くなります。

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

[`penwidth`](#penwidth) をスタイルの一部として書く古い方法です。引用符が
必要です。

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
