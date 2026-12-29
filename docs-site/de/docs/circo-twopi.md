---
description: Ringe oder Kreise um ein Zentrum zeichnen
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo und twopi: Kreise

circo zeichnet Ringe. twopi zeichnet einen Knoten in die Mitte und die anderen auf Kreise darum.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Jeder Teil des Graphen, in dem Knoten auf mehr als eine Weise verbunden sind, wird zu einem Ring.
Gut zum Beispiel für Netzwerke von Computern.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Der Mindestabstand zwischen Knoten, in Zoll. Eine kleinere Zahl ergibt kleinere Ringe. Gehen Sie
nicht unter 0: dot-engine nimmt dann `1` und Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Setzt alle Knoten auf einen Ring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Die Knoten mit einer Kante zum Zentrum liegen auf dem ersten Kreis, die zwei Kanten entfernten
auf dem zweiten und so weiter. Der Abstand zwischen den Kreisen ist
[`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Der Knoten im Zentrum für twopi und der, bei dem circo beginnt. Ohne das sucht die Engine einen
guten. Am Graphen geben Sie den Namen des Knotens an; an einem Knoten schreiben Sie `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Wenn es keinen solchen Knoten gibt, wählt die Engine selbst einen. In Graphviz schreibt twopi
außerdem eine Warnung.

## Mehr dazu

- Für circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  und [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Für twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
