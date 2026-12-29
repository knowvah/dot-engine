---
description: Choose a shape for a node
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Node shapes

A node is an ellipse until you say otherwise. Set `shape` on one node, or on all
of them with `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

More shapes are on pages of their own:
[files, databases and components](./symbol-shapes),
[synthetic biology](./biology-shapes), [polygons](./polygons),
[records](./records) and [tables](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

The node grows until its text fits inside the outline. So shapes with slanted
sides, such as a triangle or a star, get much larger than a box with the same
text. [Node size](./node-size) shows how to change that.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Write the names exactly as they are here: `Box` is not `box`. For a name that
does not exist you get a box and a warning.

## Boxes {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` and `rectangle` are three names for one shape. A `square` has sides
of equal length, so it gets as high as its text is wide.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Round shapes {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` is another name for `ellipse`. An `egg` is wider at the bottom.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Triangles and diamonds {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` in a name means upside down. A diamond is often used for a decision.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Four slanted sides {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

In flow charts, a parallelogram is often used for input and output.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Five to eight sides {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

For more sides, or a polygon that leans, see [your own polygons](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Houses and stars {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## No outline {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` and `none` are the same: only the text, with the room around it that a
box would have. `plain` has no room around it at all, so edges come right up to
the text. Use it for [tables](./html-tables). `underline` draws one line below.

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

The outline comes back in one case: with [`style=filled`](./fills#filled), the background is a
filled box.

## point {#point}

<KeywordFacts ids="shape:point" />

A small dot, for a place where edges meet or a graph begins. It does not show its
label. Set `width` to make it larger. If you set `height` too, the smaller of the
two counts.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Several outlines {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagrams of state machines use a double circle for the end. To give another shape
a second outline, use [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Outlines with extra lines {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

These start with a capital `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/shapes.html), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
