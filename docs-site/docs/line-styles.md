---
description: Draw lines dashed, thick or not at all
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lines and corners

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

How the lines and the inside look. For more than one style, write a list with commas
and quotes.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- A new list replaces the old one. After `node [style=filled]`,
  `a [style=bold]` is bold, but not filled.
- On the graph, a style counts for its clusters, not for nodes and edges.
- For a word that it does not know, there is a warning.

The words that fill a shape are on the page
[Fills and gradients](./fills#filled).

## solid, dashed and dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` is the default. You need it only to undo another style.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

The same as `penwidth=2`. It does not change the text; for that, see
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

The thickness of the lines, in points. With `0`, a browser draws no line. It wins
over `bold` and `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis and invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Not drawn, but its place stays empty. An invisible edge still counts for the
[ranks](./ranks), so you can use one to put a node below another.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

On an edge, write `invis`: with `invisible` the arrowhead stays, in Graphviz too. On a
cluster, only the box disappears; its nodes stay.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Round corners, for nodes with corners and for clusters.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

For edges with corners, use [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

A short line across each corner. Only for nodes.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

An edge that gets thinner from its start to its end. `penwidth` is the width at the
start.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

With `dir=back`, the thick end is at the head. With `dir=both` or `none`, it is
thick in the middle.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

The old way to write [`penwidth`](#penwidth), as part of the style. It needs quotes.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
