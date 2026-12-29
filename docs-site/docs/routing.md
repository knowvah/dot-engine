---
description: Draw edges curved, straight or with right angles
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Edge routing

One attribute of the graph decides how all the edges run.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Value | Edges |
|---|---|
| `true`, `spline` | Curves that go around the nodes |
| `polyline` | Straight pieces that go around the nodes |
| `ortho` | Pieces that go only up, down, left and right |
| `line`, `false` | One straight line, also through nodes |
| `curved` | One curve, also through nodes |
| `none`, `""` | No edges are drawn |

dot starts with `true`, the other engines with `line`. This is what a drawing of
neato gains from `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Good to know:

- **`ortho`** ignores [ports](./ports), and makes no room for labels: use
  [`xlabel`](./label-position#xlabel) instead of `label`.
- Except in dot, curves around the nodes need nodes that do not overlap.
- **`compound`** is for fdp: edges that also go around clusters.
- In twopi, the edges of a cycle may be curves where Graphviz draws straight lines.
- For a value that it does not know, there is a warning, and nothing changes.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Rounds the corners of an edge, in points. It works only with `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) on an edge does the same, with a radius of 12, but also writes a
warning.
