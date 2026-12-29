---
description: Put a title above the drawing, or a label beside a node
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Where labels go

The label of the graph is below the drawing, that of a cluster is at the top
inside it, and that of a node is in its middle. You can move all of them.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

For labels on edges, see [Edge labels](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Up or down: `t` is the top, `b` the bottom, and `c` the middle, which only nodes
have. On a node it shows when the node is higher than its text.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

A cluster takes this over from the graph if the graph sets it first.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Left or right, for the labels of the graph and of clusters: `l`, `c` or `r`. It
does nothing on a node. For that, see [new lines](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

A second label, **beside** the node or edge. It is placed after the layout is
done, wherever there is room, so it does not move anything. You cannot choose the
side.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

What to do with an `xlabel` when there is no room. By default it is drawn anyway,
on top of something else. With `false`, it is left out, with a warning.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Change `false` to `true` to see it.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/labelloc/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
