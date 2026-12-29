---
description: Draw several edges between two nodes, or merge them
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Parallel and shared edges

Write an edge twice, and there are two edges. To have only one, use
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

The name of an edge. If you write an edge again with the same `key`, it is the same
edge, and you change it. Without a `key` it would be a second one.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

It must be on the edge itself; in `edge [key=x]` it does nothing. In a `strict`
graph it cannot make a second edge.

## Several lines for one edge {#parallel}

<KeywordFacts ids="color:parallel" />

A list of colours, with `:` between them, draws one line for each, side by side.
The arrow has the first colour.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` leaves a gap, which gives a double line.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Merges edges that go the same way for a while. In dot, they share that part.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

In all engines, two edges between the same nodes become one, and it keeps the
colour of the first. In dot, `a -> b` and `b -> a` become one line with two arrows.
There, edges with different labels stay apart.

## samehead and sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Edges with the same `samehead` meet at one point where they end, and those with the
same `sametail` start at one point. The value is any word you like.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

It takes the place of a [port](./ports) at that end.
