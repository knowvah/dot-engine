---
description: Keep nodes in the order you wrote them
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Order within a rank

dot looks for the order in which the fewest edges cross. If there is more than one,
the order in which you wrote the nodes counts. So name them first, in the order you
want:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

You may have read that invisible edges between nodes of one rank put them in order.
They do not turn around an order that dot has already found. This is so in Graphviz
since version 16.1.1 too; before, it worked.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

With `out`, the edges that leave a node should go from left to right in the order in
which you wrote them. With `in`, this is so for the edges that come in.

Often it does not work: it cannot turn around an order that dot has already found, in
Graphviz since version 16.1.1 too. Name the nodes in the order you want instead, as
above.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

On the graph, it counts for all nodes. On a node, it counts for that one. It can
make more edges cross.

## group {#group}

<KeywordFacts ids="attribute:group" />

Edges between nodes of the same group are kept straight, and other things out of
their way. The value is any word you like.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

To make an edge straighter without a group, use [`weight`](./edge-length#weight).

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/ordering/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
