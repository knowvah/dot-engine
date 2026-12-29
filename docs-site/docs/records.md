---
description: Split a node into fields
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Records

A record is a box that is split into fields, all written in one label. It is short
to write, which makes it good for simple tables and data structures.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

For colours, borders or text styles in single fields, use a
[table](./html-tables) instead. It can do all that a record can, and more.

## record and Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

The two differ only in the corners, which are round in an `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

A record is always this box. `sides`, `peripheries` and the other
[polygon settings](./polygons) do nothing.

## Fields {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` separates two fields.
- `{ … }` turns the direction. Fields next to each other come to stand on top of
  each other, and the other way round. You can put braces inside braces.
- `<name>` at the start of a field gives it a name. Edges can then go to it, as
  `node:name`. The name does not show.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

With [`rankdir=LR`](./direction), everything is turned: fields start on top of each other.

To write one of the characters `| { } < >` as text, put a `\` in front of it.
Several spaces count as one, unless each has a `\` in front. If a brace is
missing, there is an error, and the node shows its name instead. Graphviz's `dot`
command then draws nothing.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/shapes.html#record),
licensed under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
