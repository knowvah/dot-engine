---
description: Style the SVG on your page
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS and ids

An SVG is made of elements, like a web page. If you put it into your page, you can
style it with CSS and reach every node from a script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

The usual output. Each node, edge and cluster is a group with an `id`, a `class` and
a `<title>`:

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

The title is the name of the node. For an edge it is `a->b`. Browsers show it as a
tooltip. How to get an SVG is on the page
[Render to other formats](/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

An `id` of your own, instead of `node1`. Use each only once on a page. An `id` on the
graph also goes in front of all the ids that you do not set, so that two drawings on
a page do not mix.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

One or more classes for CSS, with spaces between them. They are added to `node`,
`edge`, `cluster` or `graph`.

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

The size of a node is fixed before CSS comes in, so do not make the text larger with
it.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

The address of a CSS file, for an SVG file that is opened by itself. In a page, use
the CSS of the page.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

The `id` of the `<svg>` element itself. The ids inside it stay as they are.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
