---
description: 在您的頁面上設定 SVG 的樣式
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG、CSS 與 ID

SVG 和網頁一樣由元素組成。如果把它放進您的頁面，
就可以用 CSS 設定樣式，並從指令稿存取每個節點。

## svg {#svg}

<KeywordFacts ids="format:svg" />

常用的輸出格式。每個節點、邊和叢集都是一個群組，
帶有 `id`、`class` 和 `<title>`：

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

標題是節點的名稱。邊的標題是 `a->b`。瀏覽器把它顯示為工具提示。
如何取得 SVG，請見
[轉譯為其他格式](/zh-tw/guide/render-formats)頁面。

## id {#id}

<KeywordFacts ids="attribute:id" />

使用您自己的 `id` 來取代 `node1`。每個 id 在一個頁面上只能使用一次。
圖上的 `id` 還會加在所有您未設定的 id 前面，
使同一頁面上的兩張圖形不會混在一起。

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

供 CSS 使用的一個或多個類別，以空格分隔。它們會加到 `node`、
`edge`、`cluster` 或 `graph` 之後。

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

節點的大小在 CSS 介入之前就已固定，所以不要用 CSS 把文字放大。

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

CSS 檔案的位址，供單獨開啟的 SVG 檔案使用。在頁面中，
請使用頁面的 CSS。

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`<svg>` 元素本身的 `id`。其內部的 id 維持原樣。

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
