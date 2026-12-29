---
description: Sagen, wo Knoten hinkommen, und nur zeichnen
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eigene Positionen

Sie können einige Knoten festlegen und die Engine die anderen platzieren lassen. Oder Sie geben
alle Positionen an, und dot-engine zeichnet nur.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Wo die Mitte eines Knotens ist: `x,y`, mit `y` nach oben. Die Einheit hängt von der Engine ab.

- In **neato** und **fdp** ist es Zoll. Der Knoten startet dort, bewegt sich aber. Mit einem `!`
  am Ende bleibt er.
- In **nop** sind es Punkt (pt), und der Knoten bewegt sich nie.

Die anderen Engines ignorieren es. Die Zeichnung wird so verschoben, dass sie unten links
beginnt, daher zählen nur die Abstände.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

An einer Kante enthält `pos` die Punkte ihrer Linie. Nur `nop2` liest das.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Dasselbe wie das `!`, aber für viele Knoten auf einmal.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Wie viele Ihrer Einheiten einen Zoll ergeben. Mit `72` können Sie Punkt (pt) schreiben.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop und nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Zwei Namen für eine Engine. Sie behält alle Knoten dort, wo sie sind, und bestimmt nur die
Linien für die Kanten. Benutzen Sie sie für einen Graphen, der schon ein Layout hat, wie in der
Ausgabe von [`dot`](./formats#dot). Wenn ein Knoten kein `pos` hat, ist das ein Fehler.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Dasselbe ist in Graphviz `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Behält auch die Linien der Kanten und die Plätze der Labels, wenn der Graph sie hat. Dasselbe
wie `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Lässt die Zahlen, wie sie sind, statt die Zeichnung nach unten links zu verschieben. In
dot-engine funktioniert es nur mit `nop`. In Graphviz funktioniert es auch mit neato. Man sieht
es in den Textformaten, in denen die Positionen stehen.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Wo die Knoten sind, bevor die Engine beginnt. Ein anderer Start kann eine andere Zeichnung
ergeben. Wenn Ihre verheddert aussieht, probieren Sie einige Zahlen.

- **Eine Zahl** verstreut die Knoten. Dieselbe Zahl ergibt dieselbe Zeichnung.
- **`regular`** setzt sie auf einen Kreis.
- **`self`** lässt neato selbst einen Start finden.
- **`random`**: in Graphviz jedes Mal eine andere Zeichnung. In dot-engine ist es immer
  dieselbe.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Dreht die Zeichnung so, dass die erste Kante waagerecht liegt, mit dem ersten Knoten links. Eine
Zahl ist stattdessen der Winkel, den die Kante bekommt.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim und dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Wie viele Dimensionen das Layout hat. Mit `3` hat die Engine mehr Platz, den Graphen zu
entwirren, und Sie sehen das Ergebnis von oben. `dimen` ist, wie viele davon für die Ausgabe
behalten werden. Wenn Sie nur `dimen` setzen, zählt es für beide.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

Die dritte Koordinate, für `dim=3`. Sie wird in die Ausgabe geschrieben, aber eine Zeichnung
zeigt sie nicht.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/pos/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
