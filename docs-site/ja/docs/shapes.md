---
description: ノードの形状を選びます
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# ノードの形状

指定しない限り、ノードは楕円です。`shape` を 1 つのノードに設定するか、
`node [shape=box]` ですべてのノードに設定します。

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

そのほかの形状は専用のページにあります。
[ファイル、データベース、部品](./symbol-shapes)、
[合成生物学](./biology-shapes)、[多角形](./polygons)、
[レコード](./records)、[表](./html-tables) です。

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

ノードは、テキストが輪郭の内側に収まるまで大きくなります。そのため、三角形や
星のように辺が斜めの形状は、同じテキストを持つ長方形よりずっと大きく
なります。これを変える方法は [ノードの大きさ](./node-size) で説明して
います。

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

名前はここにあるとおりに書いてください。`Box` は `box` ではありません。
存在しない名前を指定すると、長方形になり、警告が出ます。

## 長方形 {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`、`rect`、`rectangle` は、1 つの形状の 3 つの名前です。`square` は
辺の長さが等しいので、高さはテキストの幅と同じになります。

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## 丸い形状 {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` は `ellipse` の別名です。`egg` は下のほうが幅広です。

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## 三角形とひし形 {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

名前の中の `inv` は上下が逆という意味です。ひし形は判断を表すのによく
使われます。

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## 斜めの辺を持つ四角形 {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

フローチャートでは、平行四辺形は入力と出力によく使われます。

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## 5 角形から 8 角形 {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

辺をもっと増やすか、傾いた多角形にするには、
[自分で作る多角形](./polygons) を参照してください。

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## 家と星 {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## 輪郭なし {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` と `none` は同じです。テキストだけで、その周りには長方形が持つ
のと同じ余白があります。`plain` は周りの余白がまったくないので、エッジは
テキストのすぐそばまで来ます。[表](./html-tables) にはこれを使います。
`underline` は下に線を 1 本引きます。

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

輪郭が戻る場合が 1 つあります。[`style=filled`](./fills#filled) を指定すると、
背景が塗りつぶした長方形になります。

## point {#point}

<KeywordFacts ids="shape:point" />

小さな点で、エッジが集まる場所やグラフが始まる場所に使います。ラベルは
表示しません。大きくするには `width` を設定します。`height` も設定した
場合は、2 つのうち小さいほうが使われます。

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## 複数の輪郭 {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

状態遷移図では、終了状態に二重の円を使います。ほかの形状に 2 本目の輪郭を
付けるには [`peripheries`](./polygons#peripheries) を使います。

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## 線が加わった輪郭 {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

これらの名前は大文字の `M` で始まります。

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/shapes.html)をもとにしています。*
