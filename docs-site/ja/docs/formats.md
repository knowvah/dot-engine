---
description: 位置と描画の手順をテキストとして取得します
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# データ形式

SVG のほかに、dot-engine はほかのプログラム向けの形式も書き出します。
コードで形式を選ぶ方法は
[他の形式へのレンダリング](/ja/guide/render-formats) のページにあります。
JavaScript ではめったに必要ありません。
[`getLayout`](/ja/guide/geometry) が位置をオブジェクトとして返します。

このページの例は、次のグラフの出力です。

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

グラフ自体に、位置と大きさを追加したものです。エンジン
[`nop`](./positions#nop) で再び描けます。追加された属性の意味は
[レイアウトが書き出すもの](./results) のページにあります。

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

`dot` と同じ内容に、各要素を描く手順を加えたもので、自分で描画する
プログラム向けです。読み方は
[xdot による独自レンダリング](/ja/guide/xdot-drawops) で、文字の意味は
[背景に描く](./background#type-xdot) で説明しています。

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

`xdot` を読む古いプログラム向けです。たとえば `1.2` では、グラデーションは
単色として書き出されます。

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json と json0 {#json}

<KeywordFacts ids="format:json format:json0" />

同じ内容を JSON にしたものです。`json` には `xdot` の描画の手順があり、
`json0` にはありません。中の名前の順序は Graphviz と異なることがあります。

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain と plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

要素ごとに 1 行で、小さなスクリプトで簡単に読めます。数値の単位はインチ
です。`plain-ext` はエッジの [ポート](./ports) も出力します。

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

行は次のとおりです。

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

`dot` と `xdot` の出力で、長いテキストを折り返す位置を文字数で指定します。
`0` はまったく折り返さないという意味です。それ以外の 60 未満の数は無視
されます。

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/outputs/plain/)をもとにしています。*
