---
description: Name a colour
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Colours

Every colour can be written in the same ways: by name, as red, green and blue, or as
hue, saturation and brightness.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| To colour | Use |
|---|---|
| Lines and arrows | [`color`](#color) |
| The inside of a node or a cluster | [`fillcolor`](./fills#fillcolor) |
| The background | [`bgcolor`](./fills#bgcolor) |
| Text | [`fontcolor`](./fonts#fontcolor) |

For a colour that it does not know, dot-engine uses black and writes a warning.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

The colour of the lines: the outline of a node or a cluster, and the line and the
arrow of an edge. If there is no `fillcolor`, a filled shape takes it as well.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

An edge can have [several colours](./parallel-edges#parallel). For a node or a
cluster, only the first of a list counts.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

The outline of a cluster, if it has to be another colour than `color`. It is there
because `color` also fills a cluster with `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Red, green, blue {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

As in CSS: `#` and two digits each for red, green and blue, from `00` to `ff`. The
short form `#f80` works too. Two more digits are the opacity: `80` is half
transparent. On the background of the whole graph, the opacity is lost.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Use quotes, because `#` is not allowed in a name without them.

## Hue, saturation, brightness {#hsv}

<KeywordFacts ids="color:hsv" />

Three numbers from 0 to 1, with spaces or commas between them. This is handy when a
program picks the colours: change only the first number to go around the rainbow.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

No colour at all: you see what is behind it. `none` means the same.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

A graph has a white background. To put it on a page of another colour, use
`bgcolor=transparent`.

## Names {#x11}

<KeywordFacts ids="color:x11 color:svg" />

There are two lists of names. You get the names of **X11** unless you ask for
others; it has shades with numbers, such as `gray50` and `blue3`. **SVG** has the
names of CSS. Small and large letters are the same, but spaces are not allowed.

Write `/svg/` or `/x11/` in front to choose a list. Five names are in both, but with
another colour: `gray`, `grey`, `green`, `maroon` and `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Without a list in front, these five are written into the SVG by name, so a browser
shows the colour of CSS. This is so in Graphviz too.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attr-types/color/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
