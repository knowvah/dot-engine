---
description: Wählen Sie eine Form für einen Knoten
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Knotenformen

Ein Knoten ist eine Ellipse, solange Sie nichts anderes sagen. Setzen Sie `shape` für einen
Knoten oder mit `node [shape=box]` für alle.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Weitere Formen haben eigene Seiten:
[Dateien, Datenbanken und Komponenten](./symbol-shapes),
[synthetische Biologie](./biology-shapes), [Polygone](./polygons), [Records](./records) und
[Tabellen](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Der Knoten wächst, bis sein Text in den Umriss passt. Formen mit schrägen Seiten, etwa ein
Dreieck oder ein Stern, werden deshalb viel größer als ein Rechteck mit demselben Text.
[Größe der Knoten](./node-size) zeigt, wie Sie das ändern.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Schreiben Sie die Namen genau so, wie sie hier stehen: `Box` ist nicht `box`. Für einen
Namen, den es nicht gibt, erhalten Sie ein Rechteck und eine Warnung.

## Rechtecke {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` und `rectangle` sind drei Namen für eine Form. Ein `square` hat gleich lange
Seiten, es wird also so hoch, wie sein Text breit ist.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Runde Formen {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` ist ein anderer Name für `ellipse`. Ein `egg` ist unten breiter.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Dreiecke und Rauten {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` in einem Namen bedeutet auf dem Kopf stehend. Eine Raute wird oft für eine
Entscheidung verwendet.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Vier schräge Seiten {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

In Flussdiagrammen wird ein Parallelogramm oft für Eingabe und Ausgabe verwendet.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Fünf bis acht Seiten {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Für mehr Seiten oder ein Polygon, das sich neigt, siehe [Eigene Polygone](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Häuser und Sterne {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Ohne Umriss {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` und `none` sind dasselbe: nur der Text, mit dem Platz darum, den ein Rechteck
hätte. `plain` hat gar keinen Platz darum, sodass Kanten bis direkt an den Text reichen.
Verwenden Sie es für [Tabellen](./html-tables). `underline` zeichnet eine Linie darunter.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Der Umriss kommt in einem Fall zurück: Mit [`style=filled`](./fills#filled) ist der
Hintergrund ein gefülltes Rechteck.

## point {#point}

<KeywordFacts ids="shape:point" />

Ein kleiner Punkt, für eine Stelle, an der sich Kanten treffen oder ein Graph beginnt. Er
zeigt sein Label nicht. Setzen Sie `width`, um ihn größer zu machen. Wenn Sie auch `height`
setzen, zählt der kleinere der beiden Werte.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Mehrere Umrisse {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagramme von Zustandsautomaten verwenden einen doppelten Kreis für das Ende. Um einer
anderen Form einen zweiten Umriss zu geben, verwenden Sie
[`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Umrisse mit zusätzlichen Linien {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Diese beginnen mit einem großen `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/shapes.html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
