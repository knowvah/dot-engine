---
description: Ändern Sie die Schrift, ihre Größe und ihre Farbe
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Schriften

Text ist schwarz, 14 Punkt (pt) hoch und in Times, solange Sie nichts anderes sagen.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Der Graph, die Knoten und die Kanten werden getrennt voneinander eingestellt. Um überall eine
Schrift zu verwenden, setzen Sie sie dreimal:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Um nur einen Teil eines Labels zu ändern, siehe [HTML-artiger Text](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Der Name einer Schrift. Sie ist nicht Teil der Zeichnung: Wer sie ansieht, muss die Schrift
haben, sonst sieht er eine andere. Für eine Liste setzen Sie Kommas zwischen die Namen, wie in
CSS. Die erste, die vorhanden ist, wird verwendet.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` und `Oblique` nach einem Bindestrich funktionieren bei den Schriften, die
jeder PostScript-Drucker hat: darunter Times, Helvetica und Courier. Für andere Schriften
verwenden Sie ein [HTML-artiges Label](./html-text) mit `<B>` oder `<I>`.

Die Größe der Knoten richtet sich nach der Breite des Textes in dieser Schrift. Wie dot-engine
sie misst, steht in [Textvermessung](/de/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Die Größe in Punkt (pt). Die Knoten wachsen mit ihr. Verwenden Sie 1 oder mehr: Graphviz
nimmt eine kleinere Zahl als 1, und dot-engine tut das noch nicht.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Nur die Farbe des Textes. Verwenden Sie einen Namen wie `blue` oder einen Code wie `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Zwei Werte funktionieren hier anders. `none` ergibt schwarzen Text, wo Graphviz gar keinen
Text zeichnet. Eine Liste von Farben ergibt ebenfalls schwarzen Text, mit einer Warnung.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Wie die Namen dreier alter Schriften in die SVG-Ausgabe geschrieben werden: Times, Helvetica
und Courier. Mit `svg` wird Helvetica zu `sans-Serif` und Courier zu `monospace`. Ohne das,
oder mit `ps` oder `gd`, bleibt der Name erhalten, und ein allgemeiner wird angefügt:
`Helvetica,sans-Serif`. Andere Schriften ändern sich nicht.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Sie brauchen das selten.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/attrs/fontname/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
