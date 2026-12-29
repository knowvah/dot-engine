---
description: Ein geschichtetes Layout anpassen
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: Ebenen

dot setzt die Knoten auf Ebenen, sodass die Kanten in dieselbe Richtung zeigen. Es arbeitet in
vier Schritten: den [Rang](./ranks) jedes Knotens bestimmen, die
[Reihenfolge](./node-order) innerhalb jedes Rangs bestimmen, die Positionen setzen und die
Kanten zeichnen.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Was Sie zuerst ändern wollen werden, steht auf diesen Seiten: [Richtung](./direction),
[Ränge](./ranks), [Abstände](./spacing) und
[Wie Kanten verlaufen](./routing). Die Einstellungen unten sagen, wie sehr sich dot anstrengt.
Sie brauchen sie selten.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Wie lange dot nach einer Reihenfolge mit wenigen Kreuzungen sucht. Mit `2` versucht es das
doppelt so lange, und mit einer kleinen Zahl hört es früh auf:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordnet zuerst die Knoten jedes Clusters und geht dann noch einmal über den ganzen Graphen.
Mit `false` lässt es den zweiten Teil weg.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot verbessert die Ränge und die Positionen in kleinen Schritten. Dies ist die Zahl der
Möglichkeiten, die es vor jedem Schritt vergleicht. Eine größere Zahl kann kürzere Kanten
ergeben und dauert länger.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit und nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Die höchste Zahl von Schritten, je Knoten des Graphen: `nslimit` für die Positionen, `nslimit1`
für die Ränge. Standardmäßig gibt es keine Grenze. Setzen Sie eine, wenn ein sehr großer Graph
zu lange braucht.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Hört nach einem Schritt auf: `1` nach den Rängen, `2` nach der Reihenfolge, `3` nach den
Positionen. Das ist für Leute, die sehen wollen, wie dot arbeitet. Mit `1` und `2` liegen alle
Knoten auf einem Fleck; mit `3` fehlen nur die Kanten.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Mehr dazu

Die Methode ist beschrieben in
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
