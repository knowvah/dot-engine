---
description: Von zwei Knoten zu Clustern und Records, Schritt für Schritt
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: Ihre ersten Zeichnungen

Dieses Tutorial beginnt mit zwei Knoten und endet mit Clustern, Tabellen und einer großen
Zeichnung. Sie müssen nichts über DOT wissen. Ändern Sie unterwegs die Beispiele: Die
Zeichnung folgt, und **Zurücksetzen** holt das Beispiel zurück.

## Ein erster Graph

Eine Zeichnung von Schritten, Aufrufen oder Abhängigkeiten hat eine Richtung, deshalb beginnt
sie mit `digraph`, für „directed graph“ (gerichteter Graph). Ein Pfeil erzeugt eine Kante von
einem Knoten zu einem anderen.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Sie haben nicht gesagt, wo etwas hinkommt. Das hat die Layout-Engine dot erledigt: Sie setzt
den Anfang einer Kante über ihr Ende. Ein Knoten existiert, sobald Sie ihn nennen.

Eine Kantenkette spart Tipparbeit, und geschweifte Klammern führen zu mehreren Knoten auf
einmal:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Die letzte Zeile führt zurück zum Anfang. dot dreht eine solche Kante um, während es die
Ebenen sucht, und zeichnet den Pfeil richtig herum. Mehr dazu, was eine Datei enthalten kann:
[Graphen, Knoten und Kanten](./graphs).

## Namen und Labels

Ein Name ist ein Wort oder ein Text in Anführungszeichen. Die Zeichnung zeigt den Namen, es
sei denn, Sie setzen ein `label`. Dann kann der Name kurz sein, und zwei Knoten können
denselben Text zeigen.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attribute wie `label` stehen in eckigen Klammern, hinter einem Knoten oder einer Kante. `\n`
in einem Label beginnt eine neue Zeile. Den Rest finden Sie unter [Labels](./labels).

## Formen und Farben

`shape` ändert den Umriss, `style` die Art, wie er gezeichnet wird, und `color` die Farbe.
Schreiben Sie mehrere davon in dieselben Klammern.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Um etwas für alle Knoten festzulegen, schreiben Sie `node [...]`, und für alle Kanten
`edge [...]`. Das gilt für das, was **danach** kommt: Hier kam `Entwurf` zu früh, um ein
Rechteck zu sein.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Verwenden Sie wenige Farben, und ändern Sie immer nur eines auf einmal. Auf einer dunklen
Füllung ist `fontcolor=white` leichter zu lesen. Die gesamte Auswahl:
[Knotenformen](./shapes), [Linien und Ecken](./line-styles), [Pfeilspitzen](./arrows) und
[Farben](./colors).

## Von links nach rechts

Ein Attribut auf einer eigenen Zeile gilt für den ganzen Graphen. `rankdir=LR` lässt die
Zeichnung nach rechts laufen, was oft zu langen Labels passt.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Knoten auf einer Ebene

dot setzt Knoten auf Ebenen, die Ränge heißen. Damit Knoten nebeneinander stehen, setzen Sie
sie mit `rank=same` in geschweifte Klammern. Eine Zeitleiste funktioniert so: Die Jahre
bilden eine Kantenkette, und jedes Ereignis teilt sich den Rang mit seinem Jahr.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Mehr dazu unter [Ränge](./ranks).

## Cluster

Um einen Kasten um einige Knoten zu zeichnen, setzen Sie sie in einen `subgraph`, dessen Name
mit `cluster` beginnt. Bei jedem anderen Namen gibt es keinen Kasten. `labeljust=l` setzt die
Titel nach links, aus dem Weg der Kante.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Eine Kante kann auch am Kasten enden. Setzen Sie `compound=true`, führen Sie die Kante zu
einem Knoten darin, und nennen Sie den Cluster in `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Mehr dazu: [Cluster](./clusters) und [Kanten zu Clustern](./cluster-edges).

## Knoten mit Feldern

Ein Knoten mit `shape=record` wird an jedem `|` seines Labels geteilt. Geben Sie einem Feld
in `<…>` einen Namen, dann kann eine Kante dort enden: Schreiben Sie den Knoten, einen
Doppelpunkt und das Feld.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` macht die Knoten so niedrig, wie ihr Text es erlaubt. Für Farben in einzelnen
Zellen oder Zellen, die sich über mehrere Zeilen erstrecken, schreiben Sie das Label
stattdessen als [Tabelle](./html-tables). Siehe auch [Records](./records) und
[Wo Kanten einen Knoten berühren](./ports).

## Wenn die Zeichnung wächst

Dies ist ein größerer Graph, mit Clustern, einem gemeinsamen Aussehen und Kanten zwischen den
Teilen:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Diese helfen, wenn eine Zeichnung voll wird:

- **Platz.** `nodesep` ist der Abstand zwischen Knoten, `ranksep` der Abstand zwischen
  Rängen. Siehe [Abstände](./spacing).
- **Gerade Hauptlinien.** Eine Kante mit hohem `weight` wird kurz und gerade gehalten. Siehe
  [Länge und Gewicht von Kanten](./edge-length#weight).
- **Weniger Linien.** `concentrate=true` verbindet Kanten, die nebeneinander laufen. Siehe
  [Parallele und gemeinsame Kanten](./parallel-edges#concentrate).
- **Eine Höchstgröße.** Mit `size="6,4"` wird eine größere Zeichnung verkleinert, bis sie in
  6 mal 4 Zoll passt, samt Text. Siehe [Größe der Zeichnung](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Ändern Sie wenig, und sehen Sie sich jedes Mal die Zeichnung an. dot arbeitet am besten mit
wenigen Regeln, und eine Kante mehr kann alles verschieben. Es arbeitet in vier Schritten,
was zu sehen hilft, was ein Attribut bewirken kann:

1. Es gibt jedem Knoten einen Rang. Hier zählen `rank`, `minlen` und `constraint`.
2. Es ordnet die Knoten jedes Rangs so, dass sich wenige Kanten kreuzen.
3. Es findet die Plätze und hält die Kanten kurz. Hier zählen `weight` und `nodesep`.
4. Es zeichnet die Kanten um die Knoten herum. `splines` sagt, wie.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
erklärt sie vollständig.

## Wie es weitergeht

- Für Netzwerke oder alles ohne Richtung machen Sie mit
  [dem neato-Tutorial](./tutorial-neato) weiter.
- Um ein Schlüsselwort zu finden, siehe [Schlüsselwörter von A bis Z](./a-z).
- Um Zeichnungen auf Ihre eigene Website zu setzen, siehe [Ein Plugin wählen](./plugins). Um
  sie in Ihrem eigenen Code zu erzeugen, siehe [Erste Schritte](/de/guide/getting-started).

*Dieses Tutorial ist eine Bearbeitung von
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) von Emden R. Gansner,
Eleftherios Koutsofios und Stephen North, einem Teil der Graphviz-Dokumentation, lizenziert
unter der [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
