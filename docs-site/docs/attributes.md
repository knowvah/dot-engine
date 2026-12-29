---
description: Set an attribute on one thing, or on everything that follows
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Setting attributes

Everything about the look of a graph is an attribute: a name and a value. You can
set one on a single node or edge, on all that follow, or on the whole graph.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

An attribute that Graphviz does not know is ignored, without a warning. If
nothing happens, check the spelling. Names of attributes are case-sensitive:
`color` works, `Color` does not.

## On one node or edge {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Put the attributes in square brackets after the node or edge. Between them goes a
comma, a semicolon or only a space.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

When you set the same attribute twice, the last one counts.

## Several lists {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

One list after another does the same as one long list. Programs that write DOT
find this easier.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## On everything that follows {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` sets attributes for all nodes, `edge [ … ]` for all edges, and
`graph [ … ]` for the graph and its clusters.

They count **from that line on**. Nodes and edges that are already there do not
change. Here `a` is made before the line, and stays as it was.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

What you set on one node or edge goes before what you set for all.

## On the graph itself {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Without brackets, an attribute belongs to the graph, or to the cluster you write
it in.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

A cluster takes over the attributes that the graph has when the cluster begins.
So `color=red` at the top also colours the borders of the clusters below it.

## Only in one part {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

What you set for all inside a `subgraph` stops at its closing brace. Use one to
style some of the nodes. It draws nothing itself, unless its name starts with
`cluster`.

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

The word `subgraph` and a name are optional: `{ node [shape=box]; a; b }` does
the same. A node that is already there keeps its look when you name it again in
a subgraph.

## Yes or no {#type-bool}

<KeywordFacts ids="type:bool" />

Attributes that are on or off take `true` and `false`. `yes`, `no` and whole
numbers work too, where `0` is off. Anything else, such as `on`, counts as
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/lang.html), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
