---
description: Zeichnen Sie ein Polygon, das keinen Namen hat
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eigene Polygone

Wenn keine der [benannten Formen](./shapes) passt, setzen Sie `shape=polygon` und geben an,
wie viele Seiten Sie möchten. Sie können es auch neigen, ein Ende schmaler machen oder es
drehen.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Drei dieser Einstellungen, `sides`, `skew` und `distortion`, funktionieren **nur** mit
`shape=polygon`. Die anderen funktionieren mit den meisten Formen.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Die Anzahl der Seiten. Mit `0`, `1` oder `2` erhalten Sie eine Ellipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Neigt das Polygon: bei einer positiven Zahl nach rechts, bei einer negativen nach links.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Macht ein Ende breiter als das andere: bei einer positiven Zahl das obere, bei einer
negativen das untere.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Dreht einen Knoten, in Grad, gegen den Uhrzeigersinn. Der Text bleibt waagerecht. Es bewirkt
nichts bei `star`, `cylinder`, `plaintext` und Records, auch nicht bei einem Kreis oder
einer Ellipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Beim **Graphen** bewirkt derselbe Name etwas anderes: `orientation=landscape` dreht die ganze
Zeichnung um 90 Grad. Jeder Wert, der mit einem `l` beginnt, tut das.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Macht alle Seiten gleich lang. Der Knoten wird so hoch, wie er breit ist.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Mit `regular=true` ist ein Rechteck ein Quadrat und eine Ellipse ein Kreis.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Die Anzahl der Umrisse. `0` entfernt den Umriss.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Ein Cluster kann einen Umriss oder keinen haben; bei einer größeren Zahl wird trotzdem einer
gezeichnet. Records haben immer einen.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/shapes.html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
