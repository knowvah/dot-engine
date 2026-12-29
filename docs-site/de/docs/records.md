---
description: Teilen Sie einen Knoten in Felder
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Records

Ein Record ist ein Rechteck, das in Felder geteilt ist, alle in einem Label geschrieben. Er
ist kurz zu schreiben und eignet sich deshalb gut für einfache Tabellen und
Datenstrukturen.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Für Farben, Rahmen oder Textstile in einzelnen Feldern verwenden Sie stattdessen eine
[Tabelle](./html-tables). Sie kann alles, was ein Record kann, und mehr.

## record und Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Die beiden unterscheiden sich nur in den Ecken, die bei einem `Mrecord` rund sind.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Ein Record ist immer dieses Rechteck. `sides`, `peripheries` und die anderen
[Polygon-Einstellungen](./polygons) bewirken nichts.

## Felder {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` trennt zwei Felder.
- `{ … }` dreht die Richtung. Felder, die nebeneinander standen, stehen nun übereinander, und
  umgekehrt. Sie können geschweifte Klammern in geschweifte Klammern setzen.
- `<name>` am Anfang eines Feldes gibt ihm einen Namen. Kanten können dann dorthin gehen, als
  `node:name`. Der Name wird nicht angezeigt.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Mit [`rankdir=LR`](./direction) ist alles gedreht: Felder beginnen übereinander.

Um eines der Zeichen `| { } < >` als Text zu schreiben, setzen Sie ein `\` davor. Mehrere
Leerzeichen zählen als eines, es sei denn, vor jedem steht ein `\`. Fehlt eine geschweifte
Klammer, gibt es einen Fehler, und der Knoten zeigt stattdessen seinen Namen. Der Befehl
`dot` von Graphviz zeichnet dann nichts.

*Teile dieser Seite sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/doc/info/shapes.html#record), lizenziert unter
der [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
