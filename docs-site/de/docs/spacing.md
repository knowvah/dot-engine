---
description: Knoten weiter auseinandersetzen oder einen Rand um die Zeichnung lassen
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Abstände

Alle diese Angaben sind in Zoll. Ein Zoll sind 72 Punkt (pt) oder 96 Pixel in einem Browser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp und sfdp haben keine Abstände zum Einstellen. Dort entscheidet die Länge der Kanten:
siehe [Länge und Gewicht von Kanten](./edge-length) und
[Überlappungen entfernen](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Der Mindestabstand zwischen zwei Knoten desselben Rangs.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

In **dot** der Mindestabstand zwischen zwei Rängen, von der Unterseite des einen zur Oberseite
des anderen. Fügen Sie das Wort `equally` hinzu, um zwischen den Mitten aller Ränge denselben
Abstand zu bekommen, unabhängig von der Höhe der Knoten:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

In **twopi** ist es der Abstand von einem Kreis zum nächsten. Hier können Sie eine Liste
schreiben, mit `:` zwischen den Zahlen. Die erste gilt für den innersten Kreis, und die letzte
gilt für alle folgenden:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot nimmt nur die erste Zahl einer Liste.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Der leere Platz um die Zeichnung. Bei zwei Zahlen, wie in `"1,0.2"`, ist die erste für links und
rechts, die zweite für oben und unten.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` am Graphen fügt ebenfalls Platz hinzu, aber der bleibt außerhalb des Hintergrunds.
