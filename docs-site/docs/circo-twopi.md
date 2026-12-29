---
description: Draw rings, or circles around a centre
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo and twopi: circles

circo draws rings. twopi draws one node in the centre and the others on circles
around it.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Every part of the graph in which nodes are connected in more than one way becomes a
ring. Good for networks of computers, for example.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

The least distance between nodes, in inches. A smaller number makes smaller rings.
Do not go below 0: dot-engine then takes `1`, and Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Puts all nodes on one ring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

The nodes with an edge to the centre are on the first circle, those that are two
edges away on the second, and so on. The distance between the circles is
[`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

The node in the centre for twopi, and the one where circo starts. Without it, the
engine looks for a good one. On the graph, give the name of the node; on a node,
write `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

If there is no such node, the engine chooses one itself. In Graphviz, twopi also
writes a warning.

## Read more

- For circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  and [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- For twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
