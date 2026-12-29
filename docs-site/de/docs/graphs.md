---
description: Schreiben Sie einen Graphen und erfahren Sie, was in einer DOT-Datei steht
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphen, Knoten und Kanten

Eine DOT-Datei beschreibt einen Graphen. Sie nennen die Knoten und sagen, welche verbunden
sind. Die Layout-Engine entscheidet, wo alles hinkommt.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Sie müssen einen Knoten nicht ankündigen, bevor Sie ihn verwenden: Er existiert, sobald Sie
ihn nennen. Zeilenumbrüche und Leerzeichen bedeuten nichts, ein Semikolon am Ende einer
Anweisung ebenso wenig.

## Gerichtet oder ungerichtet {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Jede Datei beginnt mit einem von zwei Wörtern. In einem `digraph` haben Kanten eine Richtung,
werden `->` geschrieben und bekommen eine Pfeilspitze. In einem `graph` haben sie keine und
werden `--` geschrieben.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Die beiden lassen sich nicht mischen: `->` in einem `graph` ist ein Fehler, ebenso `--` in
einem `digraph`.

Sie können dem Graphen einen Namen geben, wie in `digraph family { … }`. Der Name erscheint
nicht in der Zeichnung. Diese Wörter können groß oder klein geschrieben sein. Namen von
Knoten nicht: `a` und `A` sind zwei Knoten.

## Knoten {#syntax-node}

<KeywordFacts ids="syntax:node" />

Ein Name für sich allein ist ein Knoten. Der Name ist auch sein Text, es sei denn, Sie geben
ihm ein [Label](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Einen Knoten erneut zu nennen erzeugt keinen weiteren. Es ist derselbe Knoten, und Sie können
ihm etwas hinzufügen.

`node`, `edge`, `graph`, `digraph`, `subgraph` und `strict` haben eine eigene Bedeutung. Um
eines als Namen zu verwenden, [setzen Sie es in Anführungszeichen](./names#syntax-quoted-string).

## Mehrere Knoten auf einmal {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Stehen Kommas zwischen ihnen, gelten die folgenden Attribute für alle diese Knoten. Die
Graphviz-Dokumentation erwähnt das nicht.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kanten {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Eine Kante verbindet zwei Knoten. Schreiben Sie sie zweimal, wird sie zweimal gezeichnet;
`strict` verhindert das. Eine Kante kann auch am selben Knoten beginnen und enden.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Kantenketten {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Eine Reihe von Knoten mit einem Operator zwischen je zweien erzeugt alle Kanten in einer
Anweisung. Attribute am Ende gelten für jede Kante der Kette.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Gruppen {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Geschweifte Klammern stehen für jeden Knoten darin. Eine Kante von einer Gruppe zu einer
Gruppe verbindet jeden Knoten der einen mit jedem Knoten der anderen.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Erlaubt nur eine Kante zwischen zwei Knoten, in jeder Richtung. Wenn Sie die Kante noch einmal
schreiben, gehen ihre Attribute an die Kante, die schon da ist. Das hilft, wenn ein Programm
die Datei schreibt und sich wiederholen kann.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Ein leerer Graph {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Ein Graph ohne Inhalt ist erlaubt. Die Zeichnung ist dann auch leer. Tippen Sie zum Start
einen Namen zwischen die geschweiften Klammern.

```dot sample
graph {
}
```

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/lang.html), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
