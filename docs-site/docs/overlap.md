---
description: Stop nodes from covering each other
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Removing overlaps

neato, circo and twopi do not mind if nodes cover each other. Large labels are the
usual cause. `overlap=false` moves the nodes apart.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** leaves the nodes where they are.
- **`false`** or **`prism`** moves them apart and keeps the shape of the drawing. The
  best choice for most graphs.
- **`scale`** makes all distances larger until nothing overlaps. **`scalexy`** does so
  for width and height separately.
- **`compress`** makes the drawing as small as it can be without overlaps.
- **`vpsc`** and **`ortho`** move nodes as little as needed, sideways or up and down.
- **`voronoi`** gives each node an area of its own. Fast, but it loses the shape.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot has no need for it and ignores it. An unknown word gives a warning and counts as
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

How much room to leave around each node when the overlaps are removed. Write a `+`
and a number of points. Two numbers, as in `"+20,5"`, are for the sides and for above
and below.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Without the `+`, the number says by how much the nodes are made larger: `0.5` adds
half their size. With `overlap=false`, a number without the `+` does nothing.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

The room between a node and the edges that go around it, written like `sep`. Keep it
smaller than `sep`, or the edges find no way through. It needs
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Multiplies the distances, before overlaps are removed. The nodes keep their size. Two
numbers, as in `"2,1"`, are for width and height.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

For `prism`, which first scales the drawing and then removes the overlaps. A number
above zero is the scale itself. One below zero is multiplied by the average size of a
node. With `0` nothing is scaled, which gives a tighter result.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

After `prism`, the drawing is made as small as it can be. `false` leaves that out.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

For `voronoi`: how much the area around the drawing grows in each step. `0.05` is
five per cent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/overlap/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
