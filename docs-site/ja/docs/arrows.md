---
description: エッジの両端を選びます
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 矢じり

`digraph` では、すべてのエッジが矢印で終わります。その形状と大きさを選べ、
反対側の端にも付けられます。

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

どの端に矢印を付けるかを指定します。変わるのは描き方だけです。`a -> b` では、
`a` はやはり `b` より上にあります。

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

無向の `graph` には、`dir` を設定するまで矢印がありません。

## arrowhead と arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

エッジの終わりと始まりの形状です。`arrowtail` は `dir=both` または `dir=back` の
場合にだけ表示されます。何もしないように見える原因は、たいていこれです。

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

名前は小文字です。dot-engine は、知らない名前には通常の矢印を描きます。
Graphviz は何も描かず、警告を出力します。

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

矢印を大きく、または小さくします。`2` は 2 倍の大きさです。線が太い場合も
大きくなります。

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## 三角形 {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

通常の矢印と、その向きを逆にしたものです。`empty` と `invempty` は、`onormal` と
`oinv` の古い名前です。

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## 四角、点、線 {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## とがった形と曲線 {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` は `vee` の古い名前です。`crow` は、データベースの図で「多」を表す
記号です。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## 矢印なし {#none}

<KeywordFacts ids="arrow:none" />

線がノードまで伸びます。[並び](#multiple)の中では、`none` はただの短い線に
なります。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## 白抜きと半分の形状 {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

名前の前に付ける文字です。

- `o` は形状を白抜きにします。`normal`、`inv`、`box`、`diamond`、`dot` で
  使えます。
- `l` は左半分だけ、`r` は右半分だけを描きます。左右はエッジに沿って見た向き
  です。`dot` 以外のすべての形状で使えます。

両方を使うこともできます。`olbox` のように書きます。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

これらの後には必ず形状を書いてください。文字だけの場合、Graphviz では通常の
矢印を意味しますが、dot-engine は無視します。

## 古い文字 {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` は `o` と同じで、`half` は `l` と同じです。古いファイルでは、`ediamond` や
`halfopen` として見かけることがあります。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## 複数の形状 {#multiple}

<KeywordFacts ids="arrow:multiple" />

名前を最大 4 つまで続けて書きます。最初のものがノードの隣になります。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/arrows.html)をもとにしています。*
