---
description: Make nodes larger, smaller or all the same
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Node size

A node is as large as its text needs, but not smaller than `width` and `height`.
To give all nodes the same size, set these so large that every text fits.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Sizes are in **inches**, and an inch is 72 points. That holds for the nodes; some
settings for clusters use points.

## width and height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

The least that the node takes. It still grows when its text needs more. To get a
small node, make the text small too, or leave it out with `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

A circle, a square and other regular shapes use the larger of the two for both.

On a cluster, they only matter for one with nothing in it, in fdp. There they are
in points.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

With `true`, the node has exactly the size you set, even if the text does not
fit. It then sticks out, with a warning.

With `fixedsize=shape`, the outline has exactly that size too, but the layout leaves
room for the text. Use it for small symbols with long names. There is no warning.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

The room between the text and the outline. One number counts for all sides. With
two, as in `"0.5,0.1"`, the first is for the left and right, and the second for
the top and bottom.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

A smaller margin only shows if `width` and `height` allow it, which is why `c` sets
`width=0`.

It means something else, in other units, elsewhere:

- **On a cluster:** the room between its nodes and its border, in points. Only
  dot and fdp use it, and only the first number counts.
- **On the graph:** empty space around the drawing, in inches.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/fixedsize/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
