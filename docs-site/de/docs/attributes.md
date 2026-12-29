---
description: Setzen Sie ein Attribut für eine Sache oder für alles, was folgt
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Attribute setzen

Alles am Aussehen eines Graphen ist ein Attribut: ein Name und ein Wert. Sie können eines für
einen einzelnen Knoten oder eine einzelne Kante setzen, für alle, die folgen, oder für den
ganzen Graphen.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Ein Attribut, das Graphviz nicht kennt, wird ohne Warnung ignoriert. Wenn nichts passiert,
prüfen Sie die Schreibweise. Bei Namen von Attributen zählt Groß- und Kleinschreibung:
`color` funktioniert, `Color` nicht.

## Für einen Knoten oder eine Kante {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Schreiben Sie die Attribute in eckigen Klammern hinter den Knoten oder die Kante. Zwischen
ihnen steht ein Komma, ein Semikolon oder nur ein Leerzeichen.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Wenn Sie dasselbe Attribut zweimal setzen, zählt das letzte.

## Mehrere Listen {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Eine Liste nach der anderen bewirkt dasselbe wie eine lange Liste. Programme, die DOT
schreiben, haben es so leichter.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Für alles, was folgt {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` setzt Attribute für alle Knoten, `edge [ … ]` für alle Kanten und `graph [ … ]`
für den Graphen und seine Cluster.

Sie gelten **ab dieser Zeile**. Knoten und Kanten, die schon da sind, ändern sich nicht. Hier
entsteht `a` vor der Zeile und bleibt, wie es war.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Was Sie für einen Knoten oder eine Kante setzen, geht dem vor, was Sie für alle setzen.

## Für den Graphen selbst {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Ohne eckige Klammern gehört ein Attribut zum Graphen oder zu dem Cluster, in dem Sie es
schreiben.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Ein Cluster übernimmt die Attribute, die der Graph hat, wenn der Cluster beginnt. Deshalb
färbt `color=red` ganz oben auch die Rahmen der Cluster darunter.

## Nur in einem Teil {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Was Sie innerhalb eines `subgraph` für alle setzen, endet an seiner schließenden
geschweiften Klammer. Verwenden Sie einen, um einige der Knoten zu gestalten. Er selbst
zeichnet nichts, es sei denn, er ist ein [Cluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Das Wort `subgraph` und ein Name sind optional: `{ node [shape=box]; a; b }` bewirkt
dasselbe. Ein Knoten, der schon da ist, behält sein Aussehen, wenn Sie ihn in einem Teilgraphen
noch einmal nennen.

## Ja oder nein {#type-bool}

<KeywordFacts ids="type:bool" />

Attribute, die ein- oder ausgeschaltet sind, nehmen `true` und `false`. `yes`, `no` und ganze
Zahlen funktionieren auch, wobei `0` aus bedeutet. Alles andere, etwa `on`, zählt als
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/lang.html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
