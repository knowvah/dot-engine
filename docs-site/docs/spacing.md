---
description: Spread nodes out, or leave a margin around the drawing
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Spacing

All of these are in inches. An inch is 72 points, or 96 pixels in a browser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp and sfdp have no spaces to set. There, the length of the edges decides:
see [Edge length and weight](./edge-length) and [Removing overlaps](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

The least space between two nodes of the same rank.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

In **dot**, the least space between two ranks, from the bottom of one to the top of
the other. Add the word `equally` to get the same distance between the centres of
all ranks, whatever the height of the nodes:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

In **twopi**, it is the distance from one circle to the next. Here you can write a
list, with `:` between the numbers. The first is for the innermost circle, and the
last one counts for all that follow:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot takes only the first number of a list.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

The empty space around the drawing. With two numbers, as in `"1,0.2"`, the first is
for the left and right, the second for the top and bottom.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` on the graph adds space as well, but that stays outside the background.
