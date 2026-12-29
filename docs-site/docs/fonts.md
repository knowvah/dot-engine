---
description: Change the font, its size and its colour
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fonts

Text is black, 14 points high, and in Times, unless you say otherwise.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

The graph, nodes and edges are set apart from each other. To use one font
everywhere, set it three times:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

To change only a part of a label, see [HTML-like text](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

The name of a font. It is not part of the drawing: whoever looks at it must have
the font, or they see another one. For a list, put commas between the names, as in
CSS. The first one that is there is used.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` and `Oblique` after a hyphen work for the fonts that every
PostScript printer has: Times, Helvetica and Courier among them. For other fonts,
use an [HTML-like label](./html-text) with `<B>` or `<I>`.

Nodes are sized for the width of the text in that font. How dot-engine measures it
is in [Text measurement](/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

The size in points. Nodes grow with it. Use 1 or more: Graphviz takes a smaller
number as 1, and dot-engine does not yet.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

The colour of the text only. Use a name, such as `blue`, or a code, such as
`#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Two values work differently here. `none` gives black text, where Graphviz draws no
text at all. A list of colours gives black text too, with a warning.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

How the names of three old fonts are written into the SVG: Times, Helvetica and
Courier. With `svg`, Helvetica becomes `sans-Serif` and Courier `monospace`.
Without it, or with `ps` or `gd`, the name is kept, and a general one is added:
`Helvetica,sans-Serif`. Other fonts do not change.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

You rarely need it.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/fontname/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
