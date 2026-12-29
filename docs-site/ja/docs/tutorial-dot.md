---
description: 2 つのノードからクラスターとレコードまで、一歩ずつ進みます
sourceHash: 8151eba56ffa05247974a7837a13ed750b35c63b1973b6acd3babeb783323d2f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# チュートリアル: 最初の図

このチュートリアルは 2 つのノードから始まり、クラスター、表、大きな図で
終わります。DOT の知識は何も要りません。読み進めながらサンプルを
書き換えてください。図が追従し、 **リセット** でサンプルが元に戻ります。

## 最初のグラフ

手順、呼び出し、依存関係の図には向きがあるので、「directed graph」
（有向グラフ）を表す `digraph` で始めます。矢印は、あるノードから別の
ノードへのエッジを作ります。

```dot sample
digraph {
  write -> test
  test -> release
}
```

何をどこに置くかは指定していません。それはレイアウトエンジンの dot が
決めました。dot はエッジの始点を終点より上に置きます。ノードは、名前を
書いた時点で存在します。

連なりで書けば入力の手間が省け、波かっこで複数のノードへ一度につなげます。

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

最後の行は始まりへ戻ります。dot は段を求める間はこのようなエッジを
逆向きにし、矢印は正しい向きに描きます。ファイルに書けるものについて
詳しくは [グラフ、ノード、エッジ](./graphs) を参照してください。

## 名前とラベル

名前は 1 つの単語か、引用符で囲んだテキストです。`label` を設定しない
限り、図には名前が表示されます。ラベルを使えば名前は短くでき、2 つの
ノードに同じテキストを表示することもできます。

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

`label` のような属性は、ノードやエッジの後ろの角かっこに書きます。
ラベル内の `\n` で改行します。そのほかは [ラベル](./labels) を参照して
ください。

## 形状と色

`shape` は輪郭を、`style` は描き方を、`color` は色を変えます。同じ
角かっこに複数書けます。

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

すべてのノードに何かを設定するには `node [...]` を、すべてのエッジには
`edge [...]` を書きます。これはその行より **後** に書くものに効きます。
ここでは `下書き` が先に現れたため、長方形になりませんでした。

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

色は少なめにし、変更は一度に 1 つにします。濃い塗りつぶしの上では
`fontcolor=white` のほうが読みやすくなります。選べるものの一覧は
[ノードの形状](./shapes)、[線と角](./line-styles)、[矢じり](./arrows)、
[色](./colors) にあります。

## 左から右へ

単独の行に書いた属性は、グラフ全体に効きます。`rankdir=LR` は図を右向きに
します。長いラベルにはこのほうが合うことがよくあります。

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## 同じ段のノード

dot はノードを、ランクと呼ばれる段に置きます。ノードを横に並べるには、
`rank=same` と一緒に波かっこに入れます。年表はこの方法で作れます。
年を連なりにして、各出来事をその年と同じランクにします。

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

詳しくは [ランク](./ranks) を参照してください。

## クラスター

いくつかのノードを枠で囲むには、名前が `cluster` で始まる `subgraph` に
入れます。ほかの名前では枠は付きません。`labeljust=l` はタイトルを左に
寄せて、エッジの邪魔にならないようにします。

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

エッジは枠で終わらせることもできます。`compound=true` を設定し、エッジを
内側のノードへ向けて、`lhead` にクラスターの名前を指定します。

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

詳しくは [クラスター](./clusters) と [クラスターへのエッジ](./cluster-edges)
を参照してください。

## フィールドを持つノード

`shape=record` のノードは、ラベル内の `|` ごとに区切られます。フィールドに
`<…>` で名前を付けると、エッジをそこで終わらせられます。ノード、コロン、
フィールドの順に書きます。

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` は、ノードをテキストが許す限り低くします。個々のセルに色を
付けたり、複数の行にまたがるセルを作ったりするには、代わりにラベルを
[表](./html-tables) として書きます。[レコード](./records) と
[エッジがノードに接する場所](./ports) も参照してください。

## 図が大きくなったら

これは、クラスター、そろえた見た目、部分どうしを結ぶエッジを持つ、少し
大きなグラフです。

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> order -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

図が混み合ってきたら、次の方法が役立ちます。

- **間隔。** `nodesep` はノード間の、`ranksep` はランク間の間隔です。
  [間隔](./spacing) を参照してください。
- **まっすぐな主線。** `weight` の大きいエッジは、短くまっすぐに保たれます。
  [エッジの長さと重み](./edge-length#weight) を参照してください。
- **線を減らす。** `concentrate=true` は、並んで走るエッジをまとめます。
  [平行なエッジと共有するエッジ](./parallel-edges#concentrate) を
  参照してください。
- **固定の大きさ。** `size="6,4"` は、それより大きい図をテキストごと
  縮小します。[図の大きさ](./drawing-size#size) を参照してください。

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

少しずつ変えて、そのたびに図を確認してください。dot は指定が少ないときに
最もうまく働き、エッジを 1 本足すだけで全体が動くこともあります。dot は
4 つの手順で動きます。これを知ると、属性で何ができるかがわかります。

1. 各ノードにランクを割り当てます。ここでは `rank`、`minlen`、
   `constraint` が関係します。
2. エッジの交差が少なくなるように、各ランクのノードを並べます。
3. 位置を決め、エッジを短く保ちます。ここでは `weight` と `nodesep` が
   関係します。
4. ノードをよけてエッジを描きます。描き方は `splines` で指定します。

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
がこれらを詳しく説明しています。

## 次に読むページ

- ネットワークなど、向きのないものには
  [neato のチュートリアル](./tutorial-neato) に進んでください。
- キーワードを探すには [キーワード A〜Z](./a-z) を参照してください。
- 自分のサイトに図を載せるには [プラグインを選ぶ](./plugins) を、自分の
  コードで図を作るには [はじめに](/ja/guide/getting-started) を参照して
  ください。

*このチュートリアルは、Emden R. Gansner、Eleftherios Koutsofios、Stephen North
による [Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) をもとに
しています。これは Graphviz のドキュメントの一部で、
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されています。*
