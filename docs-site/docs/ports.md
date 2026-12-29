---
description: Start or end an edge at a side or a field
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Where edges touch a node

An edge points to the centre of a node and stops at its border. You can lead it to
one side instead, or to a field of a [record](./records) or a cell of a
[table](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port and node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Write the place after the name of the node, with a colon:

- **`a:e`**, a side: `n`, `e`, `s` and `w` for top, right, bottom and left, and
  `ne`, `se`, `sw` and `nw` for the corners.
- **`a:x`**, a field or a cell, by the name it has there.
- **`a:x:e`**, a side of a field or a cell.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Two more signs take the place of a side. `c` is the centre. With `_`, which is the
default, the edge goes to the nearest free side of a field, or to the centre of the
node.

A side keeps its place when you turn the drawing with [`rankdir`](./direction): `n` is always the
top. If there is no such port, there is a warning, and the edge goes to the node.

With [`splines=ortho`](./routing#splines), edges do not go to ports and sides.

## headport and tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

The same as attributes: `headport` is where the edge ends, `tailport` where it
starts. Use them to set the side for many edges at once.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Without the node, a field and a side are `headport="x:e"`. If an edge has both,
`headport` wins over the side after the name.

## headclip and tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

With `false`, the edge is not cut off at the border, but goes on to the centre of
the node.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

It does nothing at an end where you chose a side.
