---
description: Draw thousands of nodes
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: large graphs

sfdp works like fdp, but it first draws a simpler graph and then fills in the rest.
That makes it fast. It leaves out the boxes of clusters.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

For large graphs, use small nodes such as [`point`](./shapes#point), and no labels.
Small differences in the numbers can turn or mirror the drawing, so it can look
different from that of Graphviz.

[`K`](./fdp#k), the length of the edges, works here as well.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

How strongly nodes that are far apart push each other away. A larger number makes
the drawing less wide.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Moves the nodes once more at the end, so that they are spread more evenly. The values
are different ways to do so; try which one looks best.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Puts the nodes that hang on one centre in an even circle around it.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Turns the finished drawing, in degrees against the clock. The text stays upright.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

How exactly it adds up the forces between nodes that are far apart. `fast` is
quicker and less exact, `none` counts every pair and is slow.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

How many simpler graphs it draws first, at most. With few, it is slower.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

For edge labels that you draw as nodes. A node counts as a label if its name starts
with `|edgelabel|`. With `3` or `4`, it goes to the middle between the two nodes that
it stands between. `1` and `2` only pull it there, and often do nothing.

Do not use `1` or `3` together with `overlap=prism`: dot-engine then stops with an
error, and Graphviz crashes.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Read more

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
