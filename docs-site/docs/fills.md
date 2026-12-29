---
description: Fill a node, a cluster or the background
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fills and gradients

A shape is filled only if you ask for it with `style=filled`. This is the usual
reason why a `fillcolor` does not show.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

The [colour](./colors) inside a shape, or a list of colours for a
[gradient](#gradient), [stripes](#striped) or [wedges](#wedged). On an edge, it is
the colour of the arrow.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled and unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` paints the inside with `fillcolor`. If there is none, it takes `color`, and
if there is no `color` either, light grey.

`unfilled` is the default. It cannot take back a `filled` in the same list.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

The background of the whole drawing, or of a cluster. It needs no `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

For a cluster with `style=filled`, `fillcolor` counts instead.

## Gradients {#gradient}

<KeywordFacts ids="color:gradient" />

Two colours with a `:` between them. One runs into the other, from left to right. A
third colour is ignored, with a warning.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Turns the gradient, in degrees against the clock. With `90` it goes from the bottom
to the top, with `270` from the top to the bottom.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

A gradient from the centre outwards. It fills the shape by itself, so you do not
need `filled`. On the graph, it is for `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Parts of different sizes {#weighted}

<KeywordFacts ids="color:weighted" />

A number after a colour, with a `;`, says how large its part is, from 0 to 1. What
is left is shared by the colours without a number.

In a gradient, this gives two parts with a sharp border. On an edge, it cuts the
line into pieces, one after the other:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

One stripe for each colour. Only for clusters and for nodes that are boxes. Other
shapes are not filled, and there is a warning.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

A pie. Only for nodes that are circles or ellipses.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attr-types/colorList/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
