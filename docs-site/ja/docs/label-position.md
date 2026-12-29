---
description: 図の上にタイトルを、ノードの横にラベルを置きます
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# ラベルの位置

グラフのラベルは図の下に、クラスターのラベルはその内側の上に、ノードの
ラベルは中央にあります。どれも移動できます。

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

エッジのラベルについては [エッジのラベル](./edge-labels) を参照して
ください。

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

上下の位置です。`t` は上、`b` は下、`c` は中央で、中央はノードにだけ
あります。ノードでは、高さがテキストより大きいときに効果が現れます。

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

グラフがこの属性を先に設定すると、クラスターはグラフから引き継ぎます。

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

グラフとクラスターのラベルの左右の位置で、`l`、`c`、`r` です。ノードでは
何もしません。ノードについては [改行](./labels#syntax-escape-newline) を
参照してください。

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

ノードやエッジの **横** に置く 2 つ目のラベルです。レイアウトが終わった後、
空いている場所に配置されるので、何も動かしません。どちら側に置くかは
選べません。

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

場所がないときに `xlabel` をどうするかを指定します。デフォルトでは、ほかの
ものに重ねてでも描かれます。`false` にすると省かれ、警告が出ます。

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

確かめるには、`false` を `true` に変えてください。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/labelloc/)をもとにしています。*
