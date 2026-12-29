---
description: Read positions and sizes from the output
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# What the layout writes back

The formats [`dot`, `xdot` and `json`](./formats) contain the graph and the results of
the layout, as attributes. You do not set them; you read them.

Positions are in points, with `0,0` at the bottom left and `y` upwards. An SVG counts
downwards. Widths and heights are in inches.

| Attribute | Written on |
|---|---|
| [`pos`](./positions#pos) | Nodes: the centre. Edges: the points of the line |
| `width`, `height` | Nodes: the size after the layout |

The `pos` of an edge can start with `e,x,y`, the tip of the arrow at the head, or
`s,x,y`, the tip at the tail. Then come the points of a curve: one to begin with, and
three more for each piece.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

The box around the drawing or a cluster: left, bottom, right, top. In the input, only
[`coords`](./fdp#coords) takes such a box.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth and lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

The centre of a label, and its size. For the labels of the graph, clusters and edges;
the size is not written for edges.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp and tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

The centres of the other labels: of an [`xlabel`](./label-position#xlabel), a
`headlabel` and a `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

The boxes of the fields of a [record](./records), one after the other, with spaces
between them.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

The corners of the shape of a node. Graphviz fills them in for each node if one of
them has `vertices=""`. dot-engine does not.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

How many corners stand for a circle or an ellipse in an [image map](./image-maps),
from 4 to 60. Graphviz also uses it for `overlap=voronoi`; dot-engine does not.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
