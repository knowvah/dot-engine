---
description: ノード、クラスター、背景を塗りつぶします
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 塗りつぶしとグラデーション

形状が塗りつぶされるのは、`style=filled` で指定した場合だけです。`fillcolor` が
表示されない原因は、たいていこれです。

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

形状の内側の[色](./colors)、または[グラデーション](#gradient)、[縞](#striped)、
[扇形](#wedged)に使う色のリストです。エッジでは、矢印の色になります。

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled と unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` は内側を `fillcolor` で塗ります。指定がなければ `color` を使い、
`color` もなければ薄いグレーになります。

`unfilled` がデフォルトです。同じリスト内の `filled` を取り消すことは
できません。

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

図全体、またはクラスターの背景です。`style` は必要ありません。

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

`style=filled` のクラスターでは、代わりに `fillcolor` が使われます。

## グラデーション {#gradient}

<KeywordFacts ids="color:gradient" />

2 つの色を `:` で区切ります。左から右へ、一方の色が他方の色に変わります。
3 番目の色は無視され、警告が出ます。

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

グラデーションを回転します。単位は反時計回りの度です。`90` では下から上へ、
`270` では上から下へ変化します。

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

中心から外側へ向かうグラデーションです。これだけで形状を塗りつぶすので、
`filled` は必要ありません。グラフでは `bgcolor` に適用されます。

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## 大きさの異なる部分 {#weighted}

<KeywordFacts ids="color:weighted" />

色の後に `;` を付けて数値を書くと、その部分の大きさを 0 から 1 で指定できます。
残りは、数値のない色で分け合います。

グラデーションでは、境目のはっきりした 2 つの部分になります。エッジでは、線が
順に並ぶ区間に分かれます。

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

色ごとに 1 本の縞になります。クラスターと、長方形のノードにだけ使えます。
ほかの形状は塗りつぶされず、警告が出ます。

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

円グラフです。円または楕円のノードにだけ使えます。

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attr-types/colorList/)をもとにしています。*
