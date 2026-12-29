---
description: Choose the ends of an edge
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Arrowheads

In a `digraph`, every edge ends in an arrow. You can choose its shape and size, and
put one at the other end too.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Which ends have an arrow. It changes only the drawing: in `a -> b`, `a` is still
above `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

An undirected `graph` has no arrows until you set `dir`.

## arrowhead and arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

The shape at the end and at the start of the edge. `arrowtail` shows only with
`dir=both` or `dir=back`: this is the usual reason why it seems to do nothing.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

The names are in small letters. For a name that it does not know, dot-engine draws
the normal arrow. Graphviz draws none, and writes a warning.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Makes the arrows larger or smaller: `2` is twice as large. They also grow with a
thick line.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Triangles {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

The normal arrow, and the same the other way round. `empty` and `invempty` are
older names for `onormal` and `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Boxes, dots and lines {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Points and curves {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` is an older name for `vee`. `crow` is the sign for "many" in a diagram of a
database.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## No arrow {#none}

<KeywordFacts ids="arrow:none" />

The line goes up to the node. Within a [sequence](#multiple), `none` is a
short piece of plain line.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Open and half shapes {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Letters in front of a name:

- `o` leaves the shape empty. For `normal`, `inv`, `box`, `diamond` and `dot`.
- `l` draws only the left half, `r` only the right, as seen along the edge. For
  every shape except `dot`.

You can use both: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Always write a shape after them. A letter alone means the normal arrow in
Graphviz, but dot-engine ignores it.

## Older letters {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` is the same as `o`, and `half` the same as `l`. You may see them in old files,
as `ediamond` and `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Several shapes {#multiple}

<KeywordFacts ids="arrow:multiple" />

Write up to four names after each other. The first is the one next to the node.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/arrows.html), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
