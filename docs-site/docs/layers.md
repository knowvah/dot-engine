---
description: Show parts of a drawing, or draw nodes over edges
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Layers and drawing order

With layers, one graph gives several drawings that fit on top of each other. Each
shows only a part, and everything keeps its place.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Change `layerselect` to `machines` in this sample to see the other layer.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

The names of the layers, from the bottom to the top. Without this list on the graph,
`layer` does nothing.

The SVG has one group for each layer, with the class `layer`, so a script can show
and hide them. A browser shows them all, one on top of the other. Each has its own
background, so set `bgcolor=transparent` to see more than the last one.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

The layer that a node, an edge or a cluster is on. The value can be:

- a name, or its number in the list, starting with 1
- a range, as in `one:three`
- a list, as in `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Set it on each node: a default, as in `node [layer=one]`, does not work in
dot-engine yet. In Graphviz it does.

What has no `layer` is on all of them. There is one exception: a node is left out if
all its edges are on other layers. The nodes of a cluster do not take over its
layer.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Which layers to draw, written in the same way as `layer`. The others are not in the
SVG at all.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep and layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Other signs between the names, in case the names themselves contain a space, a colon
or a comma. `layersep` is for `layers` and ranges, `layerlistsep` for lists.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

What is drawn first. What comes later covers it.

- **`breadthfirst`** draws a node, then its edges, as it goes through the graph.
- **`nodesfirst`** draws the edges on top of all nodes.
- **`edgesfirst`** draws the nodes on top of all edges. Good for filled nodes in a
  crowded drawing.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attr-types/layerRange/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
