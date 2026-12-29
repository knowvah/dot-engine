---
description: いくつかのノードを枠で囲みます
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# クラスター

クラスターは、グラフの一部を枠で囲んだもので、そこに属さないものは
中に入りません。

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

クラスターを描くエンジンは、dot、neato、fdp、osage、patchwork です。neato では
クラスターのノードはまとまったままになりません。そのためには fdp を使います。
circo、twopi、sfdp は枠を省きます。

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[サブグラフ](./attributes#syntax-subgraph)の名前が `cluster` で始まると、
クラスターになります。大文字でも小文字でもかまいません。名前は表示されません。
タイトルには `label` を設定します。

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- クラスターは別のクラスターの中に入れられますが、2 つのクラスターが同じノードを
  共有することはできません。ノードは最初のクラスターにとどまります。
- エッジの 2 つのノードが新しいノードの場合、エッジもそれらをクラスターに
  入れます。そのため、クラスターから外に出るエッジは波かっこの外に書いて
  ください。
- dot は、ノードのないクラスターを描きません。
- エッジはクラスターで終わることはできません。
  [そう見せること](./cluster-edges)だけができます。

枠には [`style`](./line-styles#style)、`color`、[`fillcolor`](./fills#fillcolor) で
色や見た目を付けます。枠の内側の場所は
[`margin`](./node-size#margin) で設定します。

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

名前に関係なく、サブグラフをクラスターにします。逆はできません。名前が
`cluster` で始まる場合、`cluster=false` を指定しても何も変わりません。

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

クラスターを無効にします。`global` と `none` は同じ働きです。枠はなくなり、
ノードもまとまったままではなくなります。

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
