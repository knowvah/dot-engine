---
description: Cluster packen oder eine Treemap zeichnen
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage und patchwork: Rechtecke

Beide betrachten die Cluster und nicht die Kanten. osage setzt Knoten und Cluster nebeneinander.
patchwork füllt ein Quadrat mit Rechtecken, deren Flächen Sie wählen.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Kanten werden gezeichnet, aber gerade über alles hinweg. Wie die Rechtecke angeordnet werden,
legen Sie mit [`pack`](./packing#pack), [`packmode`](./packing#packmode) und
[`sortv`](./packing#sortv) fest.

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Eine Treemap. Jeder Knoten ist ein Rechteck, wie auch immer seine `shape` ist, und `width` und
`height` zählen nicht. Kanten werden weggelassen.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Wie groß ein Knoten im Vergleich zu den anderen ist. Bei einem Cluster werden die Flächen seiner
Knoten addiert; sein eigenes `area` zählt nur, wenn er leer ist. Mit `0` oder weniger bekommt ein
Knoten `1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Leerer Platz innerhalb des Rahmens eines Clusters, damit man sieht, wo er beginnt.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
