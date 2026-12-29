---
description: Make an edge longer, shorter or straighter
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Edge length and weight

dot and the engines with springs measure an edge in different ways, so each has its
own attribute.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| You use | For the length | For the pull |
|---|---|---|
| dot | [`minlen`](#minlen), in ranks | [`weight`](#weight) |
| neato, fdp | [`len`](#len), in inches | [`weight`](#weight) |

In the other engines you cannot set the length of an edge.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

The least number of ranks between the two nodes. With `0` they may be on the same
rank. A fraction is cut off: `1.7` is `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

It is a minimum: the edge gets longer if other edges push the nodes apart.

## len {#len}

<KeywordFacts ids="attribute:len" />

The length that the engine tries to give the edge, from the centre of one node to
that of the other. It seldom fits exactly, because the edges pull at each other.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

How important the edge is. In **dot**, an edge with a high weight becomes shorter
and straighter. Here it puts `c` straight below `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

In dot, it must be a whole number; `0` also works, and means that the edge does not
matter for the layout.

In **fdp**, a higher weight pulls the nodes to the distance that `len` asks for. In
**neato**, this is so only with [`mode=KK`](./neato#mode). In its other modes, and in circo, osage
and sfdp, `weight` does nothing.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

In **twopi**, an edge with `weight=0` does not count when the engine looks for the
way to the centre.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/weight/), licensed under
the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
