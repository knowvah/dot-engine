---
description: Tune a layered drawing
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: levels

dot puts the nodes on levels, so that the edges point the same way. It works in four
steps: find the [rank](./ranks) of each node, find the
[order](./node-order) within each rank, set the positions, and draw the edges.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

What you will want to change first is on these pages: [Direction](./direction),
[Ranks](./ranks), [Spacing](./spacing) and
[How edges run](./routing). The settings below say how hard dot tries. You seldom
need them.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

How long dot looks for an order with few crossings. With `2` it tries for twice as
long, and with a small number it stops early:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot first orders the nodes of each cluster, and then goes over the whole graph once
more. With `false`, it leaves out the second part.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot improves the ranks and the positions in small steps. This is how many
possibilities it compares before each step. A larger number can give shorter edges,
and takes longer.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit and nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

The most steps, for each node of the graph: `nslimit` for the positions, `nslimit1`
for the ranks. There is no limit by default. Set one if a very large graph takes too
long.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Stops after a step: `1` after the ranks, `2` after the order, `3` after the
positions. This is for people who want to see how dot works. With `1` and `2`, all
nodes lie on one spot; with `3`, only the edges are missing.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Read more

The method is described in
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
