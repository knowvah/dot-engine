---
description: ページ上の SVG の見た目を整えます
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG、CSS、ID

SVG は Web ページと同じように、要素でできています。ページに埋め込めば、
CSS で見た目を整え、スクリプトからすべてのノードを操作できます。

## svg {#svg}

<KeywordFacts ids="format:svg" />

通常の出力です。各ノード、エッジ、クラスターは、`id`、`class`、`<title>` を
持つグループです。

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

タイトルはノードの名前です。エッジでは `a->b` です。ブラウザーはこれを
ツールチップとして表示します。SVG の取得方法は
[他の形式へのレンダリング](/ja/guide/render-formats) のページにあります。

## id {#id}

<KeywordFacts ids="attribute:id" />

`node1` の代わりに使う、独自の `id` です。それぞれ 1 つのページで一度だけ
使ってください。グラフの `id` は、自分で設定していないすべての ID の前にも
付くので、1 つのページの 2 つの図が混ざりません。

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

CSS 用のクラスで、1 つ以上を空白で区切って指定します。`node`、`edge`、
`cluster`、`graph` に追加されます。

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

ノードの大きさは CSS が適用される前に決まるので、CSS でテキストを大きく
しないでください。

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

単独で開く SVG ファイル向けの、CSS ファイルのアドレスです。ページ内では、
ページの CSS を使ってください。

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`<svg>` 要素自体の `id` です。内側の ID は変わりません。

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
