---
description: Say where nodes go, and only draw
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Your own positions

You can fix some nodes and let the engine place the others. Or you can give all
positions, and dot-engine only draws.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Where the centre of a node is: `x,y`, with `y` upwards. The unit depends on the
engine.

- In **neato** and **fdp**, it is inches. The node starts there, but moves. With a
  `!` at the end it stays.
- In **nop**, it is points, and the node never moves.

The other engines ignore it. The drawing is moved so that it starts at the bottom
left, so only the distances matter.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

On an edge, `pos` holds the points of its line. Only `nop2` reads that.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

The same as the `!`, but for many nodes at once.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

How many of your units make an inch. With `72` you can write points.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop and nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Two names for one engine. It keeps all nodes where they are and only finds the lines
for the edges. Use it for a graph that already has a layout, as in the output of
[`dot`](./formats#dot). If a node has no `pos`, that is an error.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

The same in Graphviz is `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Also keeps the lines of the edges and the places of the labels, if the graph has
them. The same as `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Leaves the numbers as they are instead of moving the drawing to the bottom left. In
dot-engine it works only with `nop`. In Graphviz it works with neato as well. You see
it in the text formats, where the positions are.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Where the nodes are before the engine begins. Another start can give another
drawing. If yours looks tangled, try some numbers.

- **A number** scatters the nodes. The same number gives the same drawing.
- **`regular`** puts them on a circle.
- **`self`** makes neato find a start by itself.
- **`random`**: in Graphviz, another drawing each time. In dot-engine, it is always
  the same one.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Turns the drawing so that the first edge lies flat, with the first node on the left.
A number is the angle that the edge gets instead.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim and dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

How many dimensions the layout has. With `3`, the engine has more room to untangle
the graph, and you see the result from above. `dimen` is how many of them are kept
for the output. If you set only `dimen`, it counts for both.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

The third coordinate, for `dim=3`. It is written to the output, but a drawing does not
show it.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attrs/pos/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
