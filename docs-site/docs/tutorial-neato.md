---
description: Draw networks, and fix lengths and overlaps, step by step
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: drawing networks

Computers in a network, or people who know each other, have no top and no bottom.
For such graphs there is neato. This tutorial shows how to use it, and how to help it
when a drawing is not good yet. If DOT is new to you, begin with
[your first drawings](./tutorial-dot).

## A graph without arrows

Write `graph` instead of `digraph`, and `--` instead of `->`. `layout=neato` chooses
the engine.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Labels, shapes, colours and fonts work as they do in dot. There are no levels, so
`rankdir` and `rank` do nothing.

You can also leave `layout` out and choose the engine where you draw the graph, as the
samples below do. [Choosing an engine](./engines) says how.

## Springs

neato imagines a spring between every two nodes. The more edges it takes to get from
one to the other, the longer the spring. Then it moves the nodes until the springs are
as relaxed as they can be. So nodes that are close in the graph are close in the
drawing, and edges have about the same length.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Longer and shorter edges

`len` is the length that an edge should have, in inches. Without it, that is `1`. Here,
one edge is twice as long as the others:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato comes as close as it can, but the other springs pull as well.

An edge with `style=invis` is not drawn, but its spring is there. Use one to hold two
nodes together, or apart. The `weight` of an edge does nothing here, unless you also
set `mode=KK`. See [Edge length and weight](./edge-length).

## Another start

neato starts from places that look random, but are the same each time. So the same
text gives the same drawing. If edges cross that need not, try another start: a number,
or `self`, which makes a quick layout first. Take `start=self` out here, and two edges
cross:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

It is normal to try a few numbers and to keep the best drawing.
[More on `start`](./positions#start).

## Fixed places

`pos` says where a node is, in inches, first to the right and then up. With a `!`
at the end the node stays there. neato finds places for the others.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Use it for a map, or to keep the important nodes where readers expect them.
[Your own positions](./positions) has more.

## Nodes on top of each other

neato looks at the middle of each node, not at its size. Large labels can then cover
each other. `overlap=false` moves the nodes apart afterwards, and `sep` says how much
room to leave around them.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Removing overlaps](./overlap) lists the other ways.

## Edges around nodes

Edges are straight lines, also where a node is in the way. With `splines=true` they go
around it. That needs nodes that do not overlap: if they do, set `overlap=false` as
well.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Edge routing](./routing) shows the other kinds of lines.

## All of it together

This drawing shows what a school keeps in its database: boxes are things, ellipses are
what is known about them, and diamonds say how they belong together.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Where to go next

- **More than a few hundred nodes?** [sfdp](./sfdp) is made for large graphs.
- **A ring, or rings around a centre?** See [circo and twopi](./circo-twopi).
- **Finer control:** [neato](./neato) has the settings for how it searches, and when it
  stops.
- **On your own site:** [Choosing a plugin](./plugins).

The method is described in
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*This tutorial is adapted from
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) by Stephen C.
North, part of the Graphviz documentation, licensed under the
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
