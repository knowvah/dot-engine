---
description: Put a picture in a node
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../.vitepress/theme/sample-images';
</script>

# Images in nodes

A node can show a picture, with or without a text on top of it.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

The value is the address of the picture, written into the SVG as it is. Two things
to know when you use dot-engine on your own page:

- dot-engine does not open the picture, so your program has to say how large it is.
  Otherwise there is a warning, and no picture.
- Whoever opens the SVG must be able to reach that address.

The guide shows how to do both: [Images](/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

The node grows to fit the picture and keeps its shape. The label is drawn over the
picture; `label=""` leaves it out. In a round node, the corners of the picture
stick out. Records and points show no picture.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

To put the text beside the picture, use a table with an
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

What happens to the picture in a node that is larger. By default it keeps its
size. With `true` it grows as far as it can without changing its proportions.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

With `width`, `height` or `both` as the value, only the space for the picture grows:
in its width, its height, or both. An SVG does not stretch a picture, so it may end up
at the top or at the left of that space. This is so in Graphviz too. Use `true`.

In a node with [`fixedsize=true`](./node-size#fixedsize) that is too small, the
picture always shrinks. With `imagescale=true` it is also centred.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Where the picture goes in a node that is larger: `t`, `m` or `b` for top, middle or
bottom, then `l`, `c` or `r` for left, centre or right.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Together with [`labelloc`](./label-position#labelloc), it puts the text under the
picture:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

A list of directories in which Graphviz looks for a picture if `image` is only the
name of a file, without a `/`. dot-engine opens no files, so this does nothing here:
write the whole address in `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile and custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

The older way. `shapefile` makes the picture the shape of the node: a box as large
as the picture, whatever `shape` says. It also wins over `image`.

It does so by setting `shape=custom`. On its own, that shape is an empty box, and
there is a warning.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

A shape for pictures in PostScript. An SVG cannot show them, so nothing is drawn
where the node is. Edges go to its centre. In Graphviz they end at its border.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
