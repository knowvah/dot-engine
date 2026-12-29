---
description: From two nodes to clusters and records, step by step
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: your first drawings

This tutorial starts with two nodes and ends with clusters, tables and a large
drawing. You need to know nothing about DOT. Change the samples as you go: the
drawing follows, and **Reset** brings the sample back.

## A first graph

A drawing of steps, calls or dependencies has a direction, so it starts with
`digraph`, for "directed graph". An arrow makes an edge from one node to another.

```dot sample
digraph {
  write -> test
  test -> release
}
```

You did not say where anything goes. The layout engine, dot, did that: it puts the
start of an edge above its end. A node exists as soon as you name it.

A chain saves typing, and braces lead to several nodes at once:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

The last line leads back to the start. dot turns such an edge around while it looks
for the levels, and draws the arrow the right way. More on what a file can hold:
[Graphs, nodes and edges](./graphs).

## Names and labels

A name is one word, or a text in quotes. The drawing shows the name, unless you set a
`label`. Then the name can be short, and two nodes can show the same text.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attributes such as `label` go in square brackets, after a node or an edge. `\n` in a
label starts a new line. See [Labels](./labels) for the rest.

## Shapes and colours

`shape` changes the outline, `style` how it is drawn, and `color` the colour. Put
several in the same brackets.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

To set something for all nodes, write `node [...]`, and for all edges `edge [...]`.
That is for what comes **after** it: here, `draft` came too early to be a box.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Use few colours, and change one thing at a time. On a dark fill, `fontcolor=white`
is easier to read. All there is to choose from: [Node shapes](./shapes),
[Lines and corners](./line-styles), [Arrowheads](./arrows) and [Colours](./colors).

## From left to right

An attribute on a line of its own is for the whole graph. `rankdir=LR` makes the
drawing run to the right, which often suits long labels.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Nodes on one level

dot puts nodes on levels, called ranks. To have nodes side by side, put them in
braces with `rank=same`. A timeline works this way: the years make a chain, and each
event shares the rank of its year.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

More about this in [Ranks](./ranks).

## Clusters

To draw a box around some nodes, put them in a `subgraph` whose name starts with
`cluster`. With any other name, there is no box. `labeljust=l` puts the titles on the
left, out of the way of the edge.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

An edge can also end at the box. Set `compound=true`, lead the edge to a node inside,
and name the cluster in `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

More: [Clusters](./clusters) and [Edges to clusters](./cluster-edges).

## Nodes with fields

A node with `shape=record` is split at each `|` of its label. Give a field a name in
`<…>`, and an edge can end at it: write the node, a colon and the field.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` makes the nodes as low as their text allows. For colours in single cells,
or cells that span rows, write the label as [a table](./html-tables) instead. See also
[Records](./records) and [Where edges touch a node](./ports).

## When the drawing grows

This is a larger graph, with clusters, a common look and edges between the parts:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

These help when a drawing gets crowded:

- **Space.** `nodesep` is the room between nodes, `ranksep` the room between ranks.
  See [Spacing](./spacing).
- **Straight main lines.** An edge with a high `weight` is kept short and straight. See
  [Edge length and weight](./edge-length#weight).
- **Fewer lines.** `concentrate=true` joins edges that run side by side. See
  [Parallel and shared edges](./parallel-edges#concentrate).
- **A largest size.** With `size="6,4"`, a larger drawing is made smaller until it
  fits in 6 by 4 inches, text included. See
  [Size of the drawing](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Change little, and look at the drawing each time. dot works best with few rules, and
one more edge can move everything. It works in four steps, which helps to see what an
attribute can do:

1. It gives each node a rank. `rank`, `minlen` and `constraint` matter here.
2. It orders the nodes of each rank so that few edges cross.
3. It finds the places, and keeps edges short. `weight` and `nodesep` matter here.
4. It draws the edges around the nodes. `splines` says how.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
explains them in full.

## Where to go next

- For networks, or anything without a direction, go on with
  [the neato tutorial](./tutorial-neato).
- To find a keyword, see [Keywords A–Z](./a-z).
- To put drawings on your own site, see [Choosing a plugin](./plugins). To make them in
  your own code, see [Getting started](/guide/getting-started).

*This tutorial is adapted from
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) by Emden R. Gansner,
Eleftherios Koutsofios and Stephen North, part of the Graphviz documentation, licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
