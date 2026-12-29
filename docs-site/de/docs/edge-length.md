---
description: Eine Kante länger, kürzer oder gerader machen
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Länge und Gewicht von Kanten

dot und die Engines mit Federn messen eine Kante auf unterschiedliche Weise, daher hat jede ihr
eigenes Attribut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Sie benutzen | Für die Länge | Für den Zug |
|---|---|---|
| dot | [`minlen`](#minlen), in Rängen | [`weight`](#weight) |
| neato, fdp | [`len`](#len), in Zoll | [`weight`](#weight) |

In den anderen Engines können Sie die Länge einer Kante nicht festlegen.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Die Mindestzahl von Rängen zwischen den beiden Knoten. Mit `0` dürfen sie auf demselben Rang
liegen. Ein Bruchteil wird abgeschnitten: `1.7` ist `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Es ist ein Minimum: Die Kante wird länger, wenn andere Kanten die Knoten auseinanderschieben.

## len {#len}

<KeywordFacts ids="attribute:len" />

Die Länge, die die Engine der Kante zu geben versucht, von der Mitte des einen Knotens zu der des
anderen. Sie passt selten genau, weil die Kanten aneinander ziehen.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Wie wichtig die Kante ist. In **dot** wird eine Kante mit hohem Gewicht kürzer und gerader. Hier
setzt es `c` senkrecht unter `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

In dot muss es eine ganze Zahl sein; `0` geht auch und bedeutet, dass die Kante für das Layout
keine Rolle spielt.

In **fdp** zieht ein höheres Gewicht die Knoten auf den Abstand, den `len` verlangt. In
**neato** ist das nur mit [`mode=KK`](./neato#mode) so. In seinen anderen Modi und in circo,
osage und sfdp bewirkt `weight` nichts.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

In **twopi** zählt eine Kante mit `weight=0` nicht, wenn die Engine den Weg zum Zentrum sucht.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/weight/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
