---
description: 在您的页面上为 SVG 设置样式
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG、CSS 和 ID

SVG 和网页一样由元素组成。如果把它放进您的页面，
就可以用 CSS 设置它的样式，并用脚本访问每个节点。

## svg {#svg}

<KeywordFacts ids="format:svg" />

常用的输出格式。每个节点、边和簇都是一个组，带有 `id`、`class`
和 `<title>`：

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

标题是节点的名称。对于边，它是 `a->b`。浏览器把它显示为工具提示。
如何获得 SVG，见[渲染为其他格式](/zh-cn/guide/render-formats)页面。

## id {#id}

<KeywordFacts ids="attribute:id" />

您自己指定的 `id`，代替 `node1`。每个值在一个页面上只使用一次。
图上的 `id` 还会加在所有未由您设置的 id 前面，
因此一个页面上的两个图形不会混淆。

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

供 CSS 使用的一个或多个类，之间用空格分隔。它们添加到
`node`、`edge`、`cluster` 或 `graph` 之后。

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

节点的大小在 CSS 生效之前就已确定，因此不要用 CSS 把文字变大。

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

CSS 文件的地址，用于单独打开的 SVG 文件。
在页面中，请使用页面的 CSS。

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`<svg>` 元素本身的 `id`。其内部的 id 保持不变。

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
