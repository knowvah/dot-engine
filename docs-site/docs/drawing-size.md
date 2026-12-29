---
description: Fit the drawing in a space
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Size of the drawing

The drawing is as large as the layout needs. In a web page, it is often easiest to
leave it that way and to set the size of the SVG in CSS: an SVG can be scaled.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

The largest width and height, in inches. A drawing that is larger is made smaller
as a whole, with its text. One number counts for both.

A smaller drawing stays as it is, unless there is a `!` at the end. Then it grows
until one of the two is reached:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

The height divided by the width. A number moves the nodes apart until the drawing
has that shape. The nodes themselves do not grow.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

There are also some words, which need a [`size`](#size):

- **`fill`** moves the nodes apart until the drawing has the shape of `size`.
- **`expand`** does this only if the drawing is smaller than `size`, and fills it.
  In dot, dot-engine does not do it yet; Graphviz does.
- **`compress`** and **`auto`** are for drawings larger than `size`, and seldom
  change anything.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Shows only a part of the drawing. The value is `"width,height,zoom,centre"`. Width
and height are those of the result, in points. The centre is the name of a node in
single quotes, or two numbers. Without the last two, there is no zoom, and the
centre is that of the drawing.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi and resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Two names for one thing: how many pixels an inch has. With `144`, the SVG is twice
as large. If you set both, `dpi` counts.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Rounds the width and height of every node up to a multiple of this number, in
inches. Nodes with labels of about the same length then have the same size.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/ratio/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
