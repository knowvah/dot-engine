---
description: Draw a box around some nodes
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clusters

A cluster is a part of the graph with a box around it, and with nothing in it that
does not belong there.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

These engines draw clusters: dot, neato, fdp, osage and patchwork. In neato, the
nodes of a cluster do not stay together; use fdp for that. circo, twopi and sfdp
leave the boxes out.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

A [subgraph](./attributes#syntax-subgraph) is a cluster if its name starts with
`cluster`, in small or large letters. The name does not show. For a title, set
`label`.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- A cluster can be inside another, but two clusters cannot share a node. The node
  stays in the first one.
- An edge also puts its two nodes in the cluster, if they are new. So write edges
  that leave the cluster outside the braces.
- dot does not draw a cluster without nodes.
- An edge cannot end at a cluster, only [look as if it does](./cluster-edges).

Colour the box with [`style`](./line-styles#style), `color` and
[`fillcolor`](./fills#fillcolor), and set the room inside it with
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Makes a cluster of a subgraph whatever its name is. It cannot do the opposite: with
a name that starts with `cluster`, `cluster=false` changes nothing.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Turns clusters off. `global` and `none` do the same: the box is gone, and the nodes
no longer stay together.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
