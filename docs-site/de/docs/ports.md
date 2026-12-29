---
description: Eine Kante an einer Seite oder einem Feld beginnen oder enden lassen
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wo Kanten einen Knoten berühren

Eine Kante zeigt auf die Mitte eines Knotens und hält an seinem Rahmen an. Sie können sie
stattdessen zu einer Seite führen oder zu einem Feld eines [Records](./records) oder einer Zelle
einer [Tabelle](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port und node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Schreiben Sie die Stelle nach dem Namen des Knotens, mit einem Doppelpunkt:

- **`a:e`**, eine Seite: `n`, `e`, `s` und `w` für oben, rechts, unten und links, und
  `ne`, `se`, `sw` und `nw` für die Ecken.
- **`a:x`**, ein Feld oder eine Zelle, mit dem Namen, den es dort hat.
- **`a:x:e`**, eine Seite eines Felds oder einer Zelle.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Zwei weitere Zeichen stehen anstelle einer Seite. `c` ist die Mitte. Mit `_`, dem Standardwert,
geht die Kante zur nächsten freien Seite eines Felds oder zur Mitte des Knotens.

Eine Seite behält ihren Platz, wenn Sie die Zeichnung mit [`rankdir`](./direction) drehen: `n`
ist immer oben. Wenn es keinen solchen Port gibt, gibt es eine Warnung, und die Kante geht zum
Knoten.

Mit [`splines=ortho`](./routing#splines) gehen Kanten nicht zu Ports und Seiten.

## headport und tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Dasselbe als Attribute: `headport` ist, wo die Kante endet, `tailport`, wo sie beginnt. Benutzen
Sie sie, um die Seite für viele Kanten auf einmal festzulegen.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Ohne den Knoten sind ein Feld und eine Seite `headport="x:e"`. Wenn eine Kante beides hat, hat
`headport` Vorrang vor der Seite nach dem Namen.

## headclip und tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Mit `false` wird die Kante nicht am Rahmen abgeschnitten, sondern geht weiter bis zur Mitte des
Knotens.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

An einem Ende, an dem Sie eine Seite gewählt haben, bewirkt es nichts.
