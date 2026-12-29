---
description: Die ganze Zeichnung drehen
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Drehung

Dreht die fertige Zeichnung mit ihrem Text um 90 Grad gegen den Uhrzeigersinn. Das ist für
Papier: Eine breite Zeichnung passt dann auf eine Seite.

Damit ein Graph von links nach rechts verläuft, mit Text, den man lesen kann, benutzen Sie
stattdessen [`rankdir`](./direction).

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Nur `90` bewirkt etwas. Jede andere Zahl wird ignoriert.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

Dasselbe wie `rotate=90`. Ebenso `orientation=landscape` am Graphen. Eines davon genügt.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
