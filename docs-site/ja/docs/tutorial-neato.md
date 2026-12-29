---
description: ネットワークを描き、長さや重なりを一歩ずつ直します
sourceHash: bb8398ffa5e433f35bab0f55fe18a2cf1a2bb5db8babb89251f78a6d9142a239
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# チュートリアル: ネットワークを描く

ネットワーク上のコンピューターや、互いに知り合いの人々には、上も下もありません。
このようなグラフには neato を使います。このチュートリアルでは、neato の使い方と、
図がまだうまくできないときの助け方を説明します。DOT が初めての場合は、
[最初の図](./tutorial-dot)から始めてください。

## 矢印のないグラフ

`digraph` の代わりに `graph` を、`->` の代わりに `--` を書きます。
`layout=neato` でエンジンを選びます。

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

ラベル、形状、色、フォントは dot と同じように使えます。段はないので、
`rankdir` と `rank` は何もしません。

`layout` を省いて、下のサンプルのように、グラフを描くところでエンジンを
選ぶこともできます。方法は[レイアウトエンジンを選ぶ](./engines)で説明しています。

## ばね

neato は、2 つのノードの組すべての間にばねがあると考えます。一方から他方へ行くのに
必要なエッジが多いほど、ばねは長くなります。そして、ばねができるだけ緩むまで
ノードを動かします。そのため、グラフの上で近いノードは図の上でも近くなり、
エッジはほぼ同じ長さになります。

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## 長いエッジと短いエッジ

`len` はエッジが持つべき長さで、単位はインチです。指定しなければ `1` です。
次の例では、1 本のエッジがほかの 2 倍の長さです。

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato はできるだけ近づけますが、ほかのばねも引っぱります。

`style=invis` のエッジは描かれませんが、そのばねは存在します。2 つのノードを
まとめたり、離したりするのに使えます。エッジの `weight` は、`mode=KK` も
設定しないかぎり、ここでは何もしません。
[エッジの長さと重み](./edge-length)を参照してください。

## 別の開始位置

neato はランダムに見える位置から始めますが、その位置は毎回同じです。そのため、
同じテキストからは同じ図ができます。交差しなくてもよいエッジが交差する場合は、
別の開始位置を試してください。数値か、先に簡易なレイアウトを作る `self` を
指定します。ここで `start=self` を外すと、2 本のエッジが交差します。

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

いくつか数値を試して、いちばん良い図を残すのが普通のやり方です。
[`start` の詳細](./positions#start)。

## 固定した位置

`pos` はノードの位置を指定します。単位はインチで、最初が右方向、次が上方向です。
末尾に `!` を付けると、ノードはそこにとどまります。ほかのノードの位置は
neato が決めます。

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

地図を描くときや、重要なノードを読み手が期待する場所に置くときに使います。
詳しくは[位置を自分で決める](./positions)を参照してください。

## ノードの重なり

neato が見るのは各ノードの中心で、大きさではありません。そのため、大きなラベルは
互いに覆い隠すことがあります。`overlap=false` は後からノードを引き離し、
`sep` はノードの周りにどれだけの場所を空けるかを指定します。

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

ほかの方法は[重なりを取り除く](./overlap)にまとめています。

## ノードを避けるエッジ

エッジは、途中にノードがあっても直線です。`splines=true` を指定すると、
ノードを避けて通ります。それにはノードが重なっていないことが必要です。
重なっている場合は、`overlap=false` も設定してください。

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

ほかの種類の線は[エッジの経路](./routing)で紹介しています。

## すべてをまとめて

次の図は、ある学校がデータベースに保持している内容を示しています。長方形は事物、
楕円はその事物についてわかっていること、ひし形は事物どうしの関係です。

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## 次に読むページ

- **ノードが数百を超えますか？** [sfdp](./sfdp) は大きなグラフ向けです。
- **環や、中心を囲む複数の環ですか？**
  [circo と twopi](./circo-twopi) を参照してください。
- **さらに細かく制御するには:** [neato](./neato) に、探索の方法と停止する時点の
  設定があります。
- **自分のサイトで使うには:** [プラグインを選ぶ](./plugins)。

この手法は
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
で説明されています。

*このチュートリアルは、Stephen C. North による
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf)
（Graphviz のドキュメントの一部）をもとにしており、
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されています。*
