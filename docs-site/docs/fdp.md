---
description: Draw a network that has clusters
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: springs with clusters

fdp pulls nodes together along the edges and pushes all others apart. Of the engines
for networks, it is the only one that keeps [clusters](./clusters) together.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Nodes do not overlap. In fdp, an edge can also
[end at a cluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

The length that an edge should have, in inches, if it has no
[`len`](./edge-length#len) of its own. A larger `K` also pushes all nodes further
apart, so that the other edges get longer too. It is for the whole graph; in a
cluster it does nothing.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

How far a node may move in the first step. It gets less with every step, as when
something cools down. If a drawing looks tangled, try a larger number.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), the number of steps, works in fdp as well.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fixes the box of a cluster: left, bottom, right and top, in points.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Read more

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
