---
description: Tune a drawing of a network
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: springs

neato treats every pair of nodes as if there were a spring between them. The more
edges lie between two nodes, the longer their spring. Then it looks for the drawing
in which the springs are under the least tension.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Nodes may lie on top of each other. To prevent this, set
[`overlap=false`](./overlap). How long an edge should be is set with
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

How it looks for the best drawing.

- **`major`** is the usual way.
- **`KK`** is an older way, and slower. `Damping` works only here.
- **`sgd`** is a newer way.
- **`hier`** makes the edges point down, more or less, as dot does.
- **`ipsep`** is for [`diredgeconstraints`](#diredgeconstraints), and can also keep
  nodes apart, with `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

An unknown value gives a warning and counts as `major`. Capitals matter: it is `KK`,
not `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

How it finds the distance between two nodes.

- **`shortpath`**: along the shortest way over the edges.
- **`circuit`**: more ways between two nodes bring them closer together, as with
  electrical resistance.
- **`subset`**: edges are longer between nodes that have many neighbours, and few of
  them in common.
- **`mds`**: takes your `len` as the real distance. Each edge should have one.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

With `2`, short distances matter more than long ones. With `1` the difference is
smaller. Other numbers give a warning.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Works with `mode=ipsep`. With `diredgeconstraints=true`, edges point down. With
`diredgeconstraints=hier`, nodes are also put on levels. In dot-engine, that value can
put a node a few points away from where Graphviz has it.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

The least distance between two levels, for `mode=hier` and for
`diredgeconstraints`, in inches.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

When to stop, at the latest. A small number shows how the drawing comes about:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Stops when a step makes a smaller difference than this. A larger number is faster
and less exact.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

How far a node moves in each step. Only for `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

The distance between nodes that no edges connect, in inches. Only for `mode=KK`. The
other modes [pack](./packing) the parts of a graph, whatever this says.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Read more

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), for `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), for `mode=KK`

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/model/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
