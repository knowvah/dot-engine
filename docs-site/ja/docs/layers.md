---
description: 図の一部を表示したり、エッジの上にノードを描いたりします
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# レイヤーと描画の順序

レイヤーを使うと、1 つのグラフから、重ね合わせられる複数の図ができます。各図には
一部だけが表示され、すべてのものは同じ位置にあります。

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

このサンプルの `layerselect` を `machines` に変えると、もう一方のレイヤーが
表示されます。

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

レイヤーの名前を、下から上の順に指定します。グラフにこのリストがないと、
`layer` は何もしません。

SVG には、レイヤーごとに `layer` クラスの付いたグループが 1 つあるので、
スクリプトで表示と非表示を切り替えられます。ブラウザーはすべてのレイヤーを
重ねて表示します。各レイヤーには背景があるため、最後のレイヤー以外も見えるように
するには、`bgcolor=transparent` を設定してください。

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

ノード、エッジ、クラスターが属するレイヤーです。値には次のものを指定できます。

- 名前、またはリスト内の番号（1 から始まる）
- `one:three` のような範囲
- `"one,three"` のようなリスト
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

各ノードに指定してください。`node [layer=one]` のようなデフォルトは、dot-engine
ではまだ働きません。Graphviz では働きます。

`layer` のないものは、すべてのレイヤーにあります。例外が 1 つあります。ノードの
エッジがすべて別のレイヤーにある場合、そのノードは省かれます。クラスターの
ノードは、クラスターのレイヤーを引き継ぎません。

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

描くレイヤーを指定します。書き方は `layer` と同じです。ほかのレイヤーは SVG に
まったく含まれません。

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep と layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

名前そのものに空白、コロン、コンマが含まれる場合に、名前の間に使う別の記号を
指定します。`layersep` は `layers` と範囲に、`layerlistsep` はリストに使います。

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

何を先に描くかを指定します。後から描くものが、先に描いたものを覆います。

- **`breadthfirst`** は、グラフをたどりながら、ノードを描き、次にそのエッジを
  描きます。
- **`nodesfirst`** は、すべてのノードの上にエッジを描きます。
- **`edgesfirst`** は、すべてのエッジの上にノードを描きます。混み合った図で
  塗りつぶしたノードを使う場合に適しています。

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attr-types/layerRange/)をもとにしています。*
