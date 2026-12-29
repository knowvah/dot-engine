---
description: Linien gestrichelt, dick oder gar nicht zeichnen
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linien und Ecken

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Wie die Linien und das Innere aussehen. Für mehr als einen Stil schreiben Sie eine Liste mit
Kommas und Anführungszeichen.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Eine neue Liste ersetzt die alte. Nach `node [style=filled]` ist `a [style=bold]` fett, aber
  nicht gefüllt.
- Am Graphen gilt ein Stil für seine Cluster, nicht für Knoten und Kanten.
- Bei einem Wort, das es nicht kennt, gibt es eine Warnung.

Die Wörter, die eine Form füllen, stehen auf der Seite
[Füllungen und Farbverläufe](./fills#filled).

## solid, dashed und dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` ist der Standardwert. Sie brauchen ihn nur, um einen anderen Stil aufzuheben.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

Dasselbe wie `penwidth=2`. Es ändert den Text nicht; dafür siehe
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Die Dicke der Linien, in Punkt (pt). Mit `0` zeichnet ein Browser keine Linie. Es hat Vorrang vor
`bold` und `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis und invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Wird nicht gezeichnet, aber der Platz bleibt leer. Eine unsichtbare Kante zählt trotzdem für die
[Ränge](./ranks), sodass Sie mit ihr einen Knoten unter einen anderen setzen können.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

An einer Kante schreiben Sie `invis`: Mit `invisible` bleibt die Pfeilspitze, auch in Graphviz.
An einem Cluster verschwindet nur der Kasten; seine Knoten bleiben.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Runde Ecken, für Knoten mit Ecken und für Cluster.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Für Kanten mit Ecken benutzen Sie [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Eine kurze Linie über jede Ecke. Nur für Knoten.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Eine Kante, die von ihrem Anfang zu ihrem Ende dünner wird. `penwidth` ist die Breite am Anfang.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Mit `dir=back` ist das dicke Ende am Kopf. Mit `dir=both` oder `none` ist sie in der Mitte dick.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Die alte Art, [`penwidth`](#penwidth) zu schreiben, als Teil des Stils. Sie braucht
Anführungszeichen.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
