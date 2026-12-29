---
description: Put nodes on the same level
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranks

dot puts every node on a level, called a rank. An edge leads from its rank to a
lower one. With these attributes you can change where a node goes.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Write it in a [subgraph](./attributes#syntax-subgraph) with the nodes that it is
for; `{ … }` is enough. On a node it does nothing.

- **`same`**: these nodes are on one rank.
- **`min`**, **`max`**: on the first rank, or on the last.
- **`source`**, **`sink`**: the same, but on a rank that no other node is on.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

If two of the nodes are in different clusters, set [`newrank`](#newrank) too.

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

With `false`, the edge is drawn but does not decide on the ranks. Without it, `c`
would be below `b` here:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

By default, dot finds the ranks of each cluster by itself. A `rank=same` with nodes
of two clusters then pulls a node out of its cluster. With `newrank=true`, it finds
the ranks for the whole graph at once, and the nodes stay in.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Where to put a node that has a choice. With `min`, a node that no edge leads to
goes to the first rank. With `max`, a node that no edge starts from goes to the
last.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attr-types/rankType/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
