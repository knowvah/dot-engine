---
description: Eine Farbe benennen
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Farben

Jede Farbe kann auf dieselben Arten geschrieben werden: mit dem Namen, als Rot, Grün und Blau
oder als Farbton, Sättigung und Helligkeit.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Was gefärbt wird | Benutzen Sie |
|---|---|
| Linien und Pfeile | [`color`](#color) |
| Das Innere eines Knotens oder Clusters | [`fillcolor`](./fills#fillcolor) |
| Der Hintergrund | [`bgcolor`](./fills#bgcolor) |
| Text | [`fontcolor`](./fonts#fontcolor) |

Bei einer Farbe, die es nicht kennt, benutzt dot-engine Schwarz und schreibt eine Warnung.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Die Farbe der Linien: der Umriss eines Knotens oder Clusters sowie die Linie und der Pfeil einer
Kante. Wenn es kein `fillcolor` gibt, nimmt auch eine gefüllte Form sie.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Eine Kante kann [mehrere Farben](./parallel-edges#parallel) haben. Bei einem Knoten oder Cluster
zählt nur die erste einer Liste.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Der Umriss eines Clusters, wenn er eine andere Farbe als `color` haben soll. Es gibt ihn, weil
`color` bei einem Cluster mit `style=filled` auch die Füllung bestimmt.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rot, Grün, Blau {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Wie in CSS: `#` und je zwei Ziffern für Rot, Grün und Blau, von `00` bis `ff`. Die Kurzform
`#f80` geht auch. Zwei weitere Ziffern sind die Deckkraft: `80` ist halb durchsichtig. Beim
Hintergrund des ganzen Graphen geht die Deckkraft verloren.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Benutzen Sie Anführungszeichen, weil `#` in einem Namen ohne sie nicht erlaubt ist.

## Farbton, Sättigung, Helligkeit {#hsv}

<KeywordFacts ids="color:hsv" />

Drei Zahlen von 0 bis 1, mit Leerzeichen oder Kommas dazwischen. Das ist praktisch, wenn ein
Programm die Farben auswählt: Ändern Sie nur die erste Zahl, um einmal durch den Regenbogen zu
gehen.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Gar keine Farbe: Man sieht, was dahinter ist. `none` bedeutet dasselbe.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Ein Graph hat einen weißen Hintergrund. Um ihn auf eine Seite einer anderen Farbe zu setzen,
benutzen Sie `bgcolor=transparent`.

## Namen {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Es gibt zwei Listen von Namen. Sie bekommen die Namen von **X11**, wenn Sie nicht andere
verlangen; sie hat Abstufungen mit Zahlen, etwa `gray50` und `blue3`. **SVG** hat die Namen von
CSS. Klein- und Großbuchstaben sind gleich, aber Leerzeichen sind nicht erlaubt.

Schreiben Sie `/svg/` oder `/x11/` davor, um eine Liste zu wählen. Fünf Namen stehen in beiden,
aber mit einer anderen Farbe: `gray`, `grey`, `green`, `maroon` und `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Ohne eine Liste davor werden diese fünf mit ihrem Namen ins SVG geschrieben, sodass ein Browser
die Farbe von CSS zeigt. Das ist auch in Graphviz so.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attr-types/color/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
