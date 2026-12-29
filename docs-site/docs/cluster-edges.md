---
description: End an edge at the border of a cluster
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Edges to clusters

An edge always joins two nodes. To make it look as if it joins two clusters,
draw it between a node in each, and let dot cut it off at the borders.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

It takes three things:

1. `compound=true` on the graph.
2. An edge between two real nodes, one in each cluster.
3. `lhead`, `ltail` or both on that edge, with the **name** of the cluster. The
   name is `cluster_bank` here; `Bank` is only its label.

Only the dot engine does this. The others draw the edge up to the node.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Switches cutting on for the whole graph. Without it, `lhead` and `ltail` do
nothing, and there is no warning. Take the first line out of this sample to see
the edge run on to `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

The cluster where the edge ends. The arrowhead moves to its border. The node at
the head of the edge must be in that cluster, and the node at the tail must not.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

If the name is wrong, or the node is not in the cluster, dot draws the edge up to
the node and writes a warning.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

The cluster where the edge starts. The node at the tail of the edge must be in
that cluster, and the node at the head must not.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

In an undirected graph, the tail is the node you write first: in `a -- b` it is
`a`.

## Choose the node with care

The edge is laid out between the two nodes first, and cut afterwards. So the node
you choose decides where the edge meets the border. In a wide cluster, take one
in the middle. Here both edges end at the same cluster, but in different places.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/compound/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
