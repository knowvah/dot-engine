---
description: Die Zeichnung eines Netzwerks anpassen
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: Federn

neato behandelt jedes Knotenpaar so, als wäre eine Feder zwischen den beiden. Je mehr Kanten
zwischen zwei Knoten liegen, desto länger ist ihre Feder. Dann sucht es die Zeichnung, in der
die Federn unter der geringsten Spannung stehen.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Knoten können übereinander liegen. Um das zu verhindern, setzen Sie
[`overlap=false`](./overlap). Wie lang eine Kante sein soll, legen Sie mit
[`len`](./edge-length#len) fest.

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Wie es nach der besten Zeichnung sucht.

- **`major`** ist der übliche Weg.
- **`KK`** ist ein älterer und langsamerer Weg. `Damping` wirkt nur hier.
- **`sgd`** ist ein neuerer Weg.
- **`hier`** lässt die Kanten mehr oder weniger nach unten zeigen, wie dot es tut.
- **`ipsep`** ist für [`diredgeconstraints`](#diredgeconstraints) und kann mit `overlap=ipsep`
  auch Knoten auseinanderhalten.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Ein unbekannter Wert ergibt eine Warnung und zählt als `major`. Groß- und Kleinschreibung zählt:
Es heißt `KK`, nicht `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Wie es den Abstand zwischen zwei Knoten bestimmt.

- **`shortpath`**: entlang dem kürzesten Weg über die Kanten.
- **`circuit`**: Mehr Wege zwischen zwei Knoten bringen sie näher zusammen, wie beim
  elektrischen Widerstand.
- **`subset`**: Kanten sind länger zwischen Knoten, die viele Nachbarn haben und wenige davon
  gemeinsam.
- **`mds`**: nimmt Ihr `len` als den wirklichen Abstand. Jede Kante sollte eines haben.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Mit `2` zählen kurze Abstände mehr als lange. Mit `1` ist der Unterschied kleiner. Andere Zahlen
ergeben eine Warnung.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Funktioniert mit `mode=ipsep`. Mit `diredgeconstraints=true` zeigen Kanten nach unten. Mit
`diredgeconstraints=hier` werden Knoten außerdem auf Ebenen gesetzt. In dot-engine kann dieser
Wert einen Knoten einige Punkte (pt) entfernt von der Stelle setzen, an der Graphviz ihn hat.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

Der Mindestabstand zwischen zwei Ebenen, für `mode=hier` und für `diredgeconstraints`, in Zoll.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Wann spätestens Schluss ist. Eine kleine Zahl zeigt, wie die Zeichnung entsteht:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Hört auf, wenn ein Schritt einen kleineren Unterschied als diesen bewirkt. Eine größere Zahl ist
schneller und weniger genau.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Wie weit sich ein Knoten in jedem Schritt bewegt. Nur für `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

Der Abstand zwischen Knoten, die keine Kanten verbinden, in Zoll. Nur für `mode=KK`. Die anderen
Modi [packen](./packing) die Teile eines Graphen, was auch immer hier steht.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Mehr dazu

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), für `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), für `mode=KK`

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/model/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
