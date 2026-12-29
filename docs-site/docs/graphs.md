---
description: Write a graph, and learn what is in a DOT file
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphs, nodes and edges

A DOT file describes one graph. You name the nodes and say which ones are joined.
The layout engine decides where everything goes.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

You do not have to announce a node before you use it: it exists as soon as you
name it. Line breaks and spaces mean nothing, and neither does a semicolon at
the end of a statement.

## Directed or undirected {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Every file starts with one of two words. In a `digraph` edges have a direction,
are written `->`, and get an arrowhead. In a `graph` they have none, and are
written `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

The two do not mix: `->` in a `graph` is an error, and so is `--` in a `digraph`.

You can give the graph a name, as in `digraph family { … }`. The name does not
show in the drawing. These words can be in capitals or not. Names of nodes
cannot: `a` and `A` are two nodes.

## Nodes {#syntax-node}

<KeywordFacts ids="syntax:node" />

A name on its own is a node. The name is also its text, unless you give it a
[label](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Naming a node again does not make another one. It is the same node, and you can
add to it.

`node`, `edge`, `graph`, `digraph`, `subgraph` and `strict` have a meaning of
their own. To use one as a name, [put it in quotes](./names#syntax-quoted-string).

## Several nodes at once {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

With commas between them, the attributes that follow go to all of the nodes. The
Graphviz documentation does not mention this.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Edges {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

An edge joins two nodes. Writing it twice draws it twice; `strict` prevents that.
An edge can also start and end at the same node.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Chains {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

A row of nodes with an operator between each two makes all of the edges in one
statement. Attributes at the end go to every edge in the chain.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Groups {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Braces stand for every node in them. An edge from a group to a group joins each
node of the one to each node of the other.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Allows one edge between two nodes, in each direction. When you write the edge
again, its attributes go to the edge that is there. That helps when a program
writes the file and may repeat itself.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## An empty graph {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

A graph with nothing in it is allowed. The drawing is empty too. Type a name
between the braces to start.

```dot sample
graph {
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/lang.html), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
