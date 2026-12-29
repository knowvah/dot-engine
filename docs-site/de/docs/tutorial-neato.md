---
description: Netzwerke zeichnen und Längen und Überlappungen Schritt für Schritt korrigieren
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: Netzwerke zeichnen

Computer in einem Netzwerk oder Menschen, die einander kennen, haben kein Oben und kein Unten.
Für solche Graphen gibt es neato. Dieses Tutorial zeigt, wie man es benutzt und wie man ihm
hilft, wenn eine Zeichnung noch nicht gut ist. Wenn DOT neu für Sie ist, beginnen Sie mit
[Ihren ersten Zeichnungen](./tutorial-dot).

## Ein Graph ohne Pfeile

Schreiben Sie `graph` statt `digraph` und `--` statt `->`. `layout=neato` wählt die Engine.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Labels, Formen, Farben und Schriften funktionieren wie in dot. Es gibt keine Ebenen, daher
bewirken `rankdir` und `rank` nichts.

Sie können `layout` auch weglassen und die Engine dort wählen, wo Sie den Graphen zeichnen, wie
es die Beispiele unten tun. [Eine Layout-Engine wählen](./engines) erklärt, wie das geht.

## Federn

neato stellt sich zwischen je zwei Knoten eine Feder vor. Je mehr Kanten man braucht, um vom
einen zum anderen zu gelangen, desto länger ist die Feder. Dann verschiebt es die Knoten, bis
die Federn so entspannt sind, wie sie sein können. Knoten, die im Graphen nah beieinander
liegen, liegen also auch in der Zeichnung nah beieinander, und die Kanten haben etwa die
gleiche Länge.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Längere und kürzere Kanten

`len` ist die Länge, die eine Kante haben soll, in Zoll. Ohne diese Angabe ist sie `1`. Hier ist
eine Kante doppelt so lang wie die anderen:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato kommt so nah heran, wie es kann, aber die anderen Federn ziehen ebenfalls.

Eine Kante mit `style=invis` wird nicht gezeichnet, aber ihre Feder ist da. Benutzen Sie eine,
um zwei Knoten zusammen oder auseinander zu halten. Das `weight` einer Kante bewirkt hier
nichts, außer Sie setzen auch `mode=KK`. Siehe [Länge und Gewicht von Kanten](./edge-length).

## Ein anderer Start

neato startet von Stellen, die zufällig aussehen, aber jedes Mal dieselben sind. Derselbe Text
ergibt also dieselbe Zeichnung. Wenn sich Kanten kreuzen, die es nicht müssten, probieren Sie
einen anderen Start: eine Zahl oder `self`, das zuerst ein schnelles Layout berechnet. Nehmen
Sie hier `start=self` heraus, und zwei Kanten kreuzen sich:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

Es ist normal, einige Zahlen auszuprobieren und die beste Zeichnung zu behalten.
[Mehr über `start`](./positions#start).

## Feste Plätze

`pos` sagt, wo ein Knoten ist, in Zoll, zuerst nach rechts und dann nach oben. Mit einem `!`
am Ende bleibt der Knoten dort. neato findet Plätze für die anderen.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Benutzen Sie das für eine Landkarte oder um die wichtigen Knoten dort zu halten, wo Leser sie
erwarten. [Eigene Positionen](./positions) hat mehr dazu.

## Knoten übereinander

neato betrachtet die Mitte jedes Knotens, nicht seine Größe. Große Labels können sich dann
gegenseitig verdecken. `overlap=false` schiebt die Knoten anschließend auseinander, und `sep`
sagt, wie viel Platz um sie herum bleiben soll.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Überlappungen entfernen](./overlap) nennt die anderen Wege.

## Kanten um Knoten herum

Kanten sind gerade Linien, auch dort, wo ein Knoten im Weg ist. Mit `splines=true` führen sie um
ihn herum. Dafür dürfen sich die Knoten nicht überlappen: Wenn sie es tun, setzen Sie auch
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Kantenführung](./routing) zeigt die anderen Arten von Linien.

## Alles zusammen

Diese Zeichnung zeigt, was eine Schule in ihrer Datenbank speichert: Rechtecke sind Dinge,
Ellipsen sind das, was über sie bekannt ist, und Rauten sagen, wie sie zusammengehören.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Wie es weitergeht

- **Mehr als ein paar hundert Knoten?** [sfdp](./sfdp) ist für große Graphen gemacht.
- **Ein Ring oder Ringe um ein Zentrum?** Siehe [circo und twopi](./circo-twopi).
- **Feinere Steuerung:** [neato](./neato) hat die Einstellungen dafür, wie es sucht und wann es
  aufhört.
- **Auf Ihrer eigenen Website:** [Ein Plugin wählen](./plugins).

Die Methode ist beschrieben in
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Dieses Tutorial ist eine Bearbeitung von
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf) von Stephen C. North,
einem Teil der Graphviz-Dokumentation, lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
