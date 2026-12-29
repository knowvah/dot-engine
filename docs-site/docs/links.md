---
description: Make nodes and edges clickable
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Links and tooltips

Nodes, edges, clusters and the whole drawing can be links, and can show a text when
the pointer is over them.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

A browser follows these links only if the SVG is part of the page, or opened by
itself. In an `<img>` they do nothing; use an [image map](./image-maps) there.

A link is written to the SVG as it is, also one that starts with `javascript:`. If
the graph comes from somebody else, clean the SVG before you show it. `renderSvgInto`
[does that by itself](/guide/browser).

## URL and href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Two names for the same thing. If both are there, `href` counts. In the address, `\N`
is the name of the node, and `\T` and `\H` are the two ends of an edge.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

On an edge, the link is on the line and on all its labels.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

The text that appears when the pointer rests on something. It works without a link,
too. A link without a `tooltip` shows the label.

On your own page, a node without a fill only has a tooltip on its text and its
outline. Fill it with [`style=filled`](./fills), or add this CSS to the page:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Where the link opens. `_blank` is a new tab. It does nothing without a link.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Parts of an edge {#edge-parts}

An edge has four parts that can each be a link: the line, its label, and the labels
at its two ends. What you do not set for a part comes from `URL`, `tooltip` and
`target`.

### The line {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### The label {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### The head {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

These are for the [`headlabel`](./edge-labels#headlabel). Without one, there is
nothing to click on.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### The tail {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

The same for the `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
