---
description: Einen Knoten, einen Cluster oder den Hintergrund füllen
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Füllungen und Farbverläufe

Eine Form wird nur gefüllt, wenn Sie es mit `style=filled` verlangen. Das ist der übliche Grund,
warum ein `fillcolor` nicht erscheint.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

Die [Farbe](./colors) im Inneren einer Form oder eine Liste von Farben für einen
[Farbverlauf](#gradient), [Streifen](#striped) oder [Sektoren](#wedged). An einer Kante ist es
die Farbe des Pfeils.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled und unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` malt das Innere mit `fillcolor` aus. Wenn es keines gibt, nimmt es `color`, und wenn es
auch kein `color` gibt, Hellgrau.

`unfilled` ist der Standardwert. Es kann ein `filled` in derselben Liste nicht zurücknehmen.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Der Hintergrund der ganzen Zeichnung oder eines Clusters. Er braucht kein `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Bei einem Cluster mit `style=filled` zählt stattdessen `fillcolor`.

## Farbverläufe {#gradient}

<KeywordFacts ids="color:gradient" />

Zwei Farben mit einem `:` dazwischen. Die eine geht in die andere über, von links nach rechts.
Eine dritte Farbe wird ignoriert, mit einer Warnung.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Dreht den Farbverlauf, in Grad gegen den Uhrzeigersinn. Mit `90` geht er von unten nach oben, mit
`270` von oben nach unten.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Ein Farbverlauf von der Mitte nach außen. Er füllt die Form von selbst, Sie brauchen also kein
`filled`. Am Graphen gilt er für `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Teile unterschiedlicher Größe {#weighted}

<KeywordFacts ids="color:weighted" />

Eine Zahl nach einer Farbe, mit einem `;`, sagt, wie groß ihr Teil ist, von 0 bis 1. Was übrig
bleibt, teilen sich die Farben ohne Zahl.

In einem Farbverlauf ergibt das zwei Teile mit einer scharfen Grenze. An einer Kante zerschneidet
es die Linie in Stücke, eines nach dem anderen:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Ein Streifen für jede Farbe. Nur für Cluster und für Knoten, die Rechtecke sind. Andere Formen
werden nicht gefüllt, und es gibt eine Warnung.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Ein Kreisdiagramm. Nur für Knoten, die Kreise oder Ellipsen sind.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attr-types/colorList/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
