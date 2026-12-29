---
description: Die Zeichnung in einen Platz einpassen
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Größe der Zeichnung

Die Zeichnung ist so groß, wie das Layout es braucht. In einer Webseite ist es oft am
einfachsten, sie so zu lassen und die Größe des SVG in CSS festzulegen: Ein SVG lässt sich
skalieren.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Die größte Breite und Höhe, in Zoll. Eine Zeichnung, die größer ist, wird als Ganzes verkleinert,
mit ihrem Text. Eine Zahl gilt für beide.

Eine kleinere Zeichnung bleibt, wie sie ist, außer am Ende steht ein `!`. Dann wächst sie, bis
eines der beiden Maße erreicht ist:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Die Höhe geteilt durch die Breite. Eine Zahl schiebt die Knoten auseinander, bis die Zeichnung
diese Form hat. Die Knoten selbst wachsen nicht.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Es gibt auch einige Wörter, die ein [`size`](#size) brauchen:

- **`fill`** schiebt die Knoten auseinander, bis die Zeichnung die Form von `size` hat.
- **`expand`** tut das nur, wenn die Zeichnung kleiner als `size` ist, und füllt es aus. In dot
  tut dot-engine das noch nicht; Graphviz tut es.
- **`compress`** und **`auto`** sind für Zeichnungen, die größer als `size` sind, und ändern
  selten etwas.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Zeigt nur einen Teil der Zeichnung. Der Wert ist `"width,height,zoom,centre"`. Breite und Höhe
sind die des Ergebnisses, in Punkt (pt). Die Mitte ist der Name eines Knotens in einfachen
Anführungszeichen oder zwei Zahlen. Ohne die letzten beiden gibt es keinen Zoom, und die Mitte
ist die der Zeichnung.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi und resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Zwei Namen für dieselbe Sache: wie viele Pixel ein Zoll hat. Mit `144` ist das SVG doppelt so
groß. Wenn Sie beide setzen, zählt `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Rundet Breite und Höhe jedes Knotens auf ein Vielfaches dieser Zahl auf, in Zoll. Knoten mit
etwa gleich langen Labels haben dann dieselbe Größe.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/ratio/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
