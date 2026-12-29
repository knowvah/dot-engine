---
description: Label an edge, or only its ends
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Edge labels

The [`label`](./labels#label) of an edge is beside the middle of it. There can also
be one at each end.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot makes room for `label`. It makes none for the labels at the ends, nor for an
[`xlabel`](./label-position#xlabel), so these may cover other things.

## headlabel and taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

The text where the edge ends and where it starts. Keep it short.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance and labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Move the labels at the ends. `labeldistance` is how far they are from the node: `2`
is twice as far as usual. `labelangle` turns them around the end of the edge, in
degrees against the clock; `0` is on the line.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

If only some edges of a dot drawing set these, a label of another edge may be cut
off at the border of the drawing. Set them for all edges to avoid that. In Graphviz
this does not happen.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

The font of the labels at the ends. The `label` in the middle keeps the one from
[`fontname`](./fonts#fontname), `fontsize` and `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Lets the label lie on top of other edges and nodes. The drawing can then be
narrower.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Underlines the label and joins it to its edge with a line, so that it is clear
which edge it belongs to.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Writes the label along the edge. It works for `label` only, and not for HTML-like
labels. The Graphviz documentation does not mention it.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
