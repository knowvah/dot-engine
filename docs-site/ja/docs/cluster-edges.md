---
description: エッジをクラスターの枠線で終わらせます
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# クラスターへのエッジ

エッジは常に 2 つのノードを結びます。2 つのクラスターを結んでいるように見せるには、
それぞれの中のノード間にエッジを引き、dot に枠線のところで切り取らせます。

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

必要なものは 3 つです。

1. グラフに `compound=true` を指定する。
2. 各クラスターに 1 つずつある、2 つの実在するノードの間のエッジ。
3. そのエッジの `lhead`、`ltail`、またはその両方に、クラスターの **名前** を
   指定する。ここでの名前は `cluster_bank` で、`銀行` はラベルにすぎません。

これを行うのは dot エンジンだけです。ほかのエンジンは、ノードまでエッジを
描きます。

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

グラフ全体で切り取りを有効にします。これがないと、`lhead` と `ltail` は何もせず、
警告も出ません。このサンプルから最初の行を取り除くと、エッジが `b` まで
伸びるのがわかります。

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

エッジが終わるクラスターです。矢じりはその枠線に移ります。エッジの頭のノードは
そのクラスター内になければならず、尾のノードはそのクラスター内にあっては
いけません。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

名前が間違っている場合や、ノードがクラスター内にない場合、dot はノードまで
エッジを描き、警告を出力します。

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

エッジが始まるクラスターです。エッジの尾のノードはそのクラスター内になければ
ならず、頭のノードはそのクラスター内にあってはいけません。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

無向グラフでは、尾は最初に書いたノードです。`a -- b` では `a` です。

## ノードは慎重に選ぶ

エッジはまず 2 つのノードの間にレイアウトされ、その後で切り取られます。そのため、
どのノードを選ぶかによって、エッジが枠線に接する場所が決まります。幅の広い
クラスターでは、中央のノードを選んでください。次の例では、2 本のエッジが
同じクラスターで終わりますが、場所は異なります。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/compound/)をもとにしています。*
