---
description: Die Engine finden, die zu einem Graphen passt
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eine Layout-Engine wählen

Eine Layout-Engine entscheidet, wohin alles kommt. Derselbe Graph sieht mit einer anderen ganz
anders aus.

| Ihr Graph | Engine |
|---|---|
| Hat eine Richtung: Schritte, eine Hierarchie, Abhängigkeiten | [`dot`](./dot) |
| Ist ein Netzwerk ohne Richtung, bis zu einigen hundert Knoten | [`neato`](./neato) |
| Ist ein Netzwerk mit Clustern | [`fdp`](./fdp) |
| Ist ein Netzwerk mit Tausenden von Knoten | [`sfdp`](./sfdp) |
| Besteht aus Ringen | [`circo`](./circo-twopi#circo) |
| Hat ein Zentrum, von dem alles ausgeht | [`twopi`](./circo-twopi#twopi) |
| Ist eine Menge von Rechtecken, die nebeneinander stehen sollen | [`osage`](./osage-patchwork#osage) |
| Zeigt Größen als Flächen | [`patchwork`](./osage-patchwork#patchwork) |
| Hat schon Positionen | [`nop`](./positions#nop) |

Wenn Sie es nicht wissen, beginnen Sie mit `dot`. Wie genau jede Engine Graphviz folgt, steht
auf der Seite [Layout-Engines](/de/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Wählt die Engine im Graphen selbst. Es hat Vorrang vor der Engine, die das Programm verlangt.
Ein unbekannter Name ist ein Fehler.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
