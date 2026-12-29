---
description: フォント、その大きさと色を変えます
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# フォント

指定しない限り、テキストは黒で、高さは 14 ポイント、フォントは Times です。

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

グラフ、ノード、エッジは別々に設定します。すべてに同じフォントを使うには、
3 回設定します。

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

ラベルの一部だけを変えるには、
[HTML ライクなテキスト](./html-text#font) を参照してください。

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

フォントの名前です。フォントは図に含まれません。図を見る人がそのフォントを
持っていないと、別のフォントで表示されます。候補を並べるには、CSS のように
名前をコンマで区切ります。最初に見つかったものが使われます。

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

ハイフンの後の `Bold`、`Italic`、`Oblique` は、どの PostScript プリンターも
持つフォントで使えます。Times、Helvetica、Courier などです。そのほかの
フォントでは、`<B>` や `<I>` を使った
[HTML ライクなラベル](./html-text) を使ってください。

ノードの大きさは、そのフォントでのテキストの幅に合わせて決まります。
dot-engine の計測方法は [テキスト計測](/ja/guide/text-measurement) で説明
しています。

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

ポイント単位の大きさです。ノードはこれに合わせて大きくなります。1 以上を
指定してください。Graphviz はこれより小さい数を 1 とみなしますが、
dot-engine はまだそうしません。

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

テキストだけの色です。`blue` のような名前か、`#3366cc` のようなコードを
使います。

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

ここでは動作が異なる値が 2 つあります。`none` は黒いテキストになりますが、
Graphviz はテキストをまったく描きません。色のリストも黒いテキストになり、
警告が出ます。

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

3 つの古いフォント Times、Helvetica、Courier の名前を、SVG にどう書くかを
指定します。`svg` では、Helvetica は `sans-Serif` に、Courier は
`monospace` になります。指定しない場合や `ps`、`gd` の場合は、名前を
保ったまま、総称の名前が追加されます。`Helvetica,sans-Serif` のように
なります。ほかのフォントは変わりません。

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

必要になることはほとんどありません。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/fontname/)をもとにしています。*
