---
description: Draw a polygon that has no name
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Your own polygons

If none of the [named shapes](./shapes) will do, set `shape=polygon` and say how
many sides you want. You can also make it lean, narrow one end, or turn it.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Three of these settings, `sides`, `skew` and `distortion`, work **only** with
`shape=polygon`. The others work with most shapes.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

The number of sides. With `0`, `1` or `2` you get an ellipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Makes the polygon lean: to the right with a positive number, to the left with a
negative one.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Makes one end wider than the other: the top with a positive number, the bottom
with a negative one.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Turns a node, in degrees, against the clock. The text stays level. It does nothing
for `star`, `cylinder`, `plaintext` and records, nor for a circle or an ellipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

On the **graph**, the same name does something else: `orientation=landscape`
turns the whole drawing by 90 degrees. Any value that begins with an `l` does.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Makes all sides equally long. The node gets as high as it is wide.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

With `regular=true`, a box is a square and an ellipse is a circle.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

The number of outlines. `0` takes the outline away.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

A cluster can have one outline or none; a larger number still draws one. Records
always have one.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/shapes.html), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
