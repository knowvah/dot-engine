---
description: 出力から位置と大きさを読み取ります
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# レイアウトが書き出すもの

[`dot`、`xdot`、`json`](./formats) の各形式には、グラフと、レイアウトの結果が
属性として含まれます。これらは設定するものではなく、読み取るものです。

位置の単位はポイントで、`0,0` は左下、`y` は上向きです。SVG は下向きに数えます。
幅と高さの単位はインチです。

| 属性 | 書き込まれる場所 |
|---|---|
| [`pos`](./positions#pos) | ノード: 中心。エッジ: 線の点 |
| `width`、`height` | ノード: レイアウト後の大きさ |

エッジの `pos` は、頭側の矢印の先端を表す `e,x,y`、または尾側の先端を表す
`s,x,y` で始まることがあります。その後に曲線の点が続きます。最初に 1 つ、
続いて区間ごとに 3 つずつです。

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

図またはクラスターを囲む長方形です。左、下、右、上の順です。入力でこのような
長方形を受け取るのは、[`coords`](./fdp#coords) だけです。

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp、lwidth、lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

ラベルの中心と大きさです。グラフ、クラスター、エッジのラベルに対するものです。
エッジでは大きさは書き込まれません。

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp、head_lp、tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

その他のラベルの中心です。[`xlabel`](./label-position#xlabel)、`headlabel`、
`taillabel` のものです。

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

[レコード](./records)のフィールドの長方形を、空白で区切って順に並べたものです。

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

ノードの形状の角です。Graphviz は、ノードの 1 つに `vertices=""` があると、
各ノードについてこれを書き込みます。dot-engine は書き込みません。

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

[イメージマップ](./image-maps)で、円や楕円を表す角の数です。4 から 60 まで
指定できます。Graphviz は `overlap=voronoi` にもこれを使いますが、dot-engine は
使いません。

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
