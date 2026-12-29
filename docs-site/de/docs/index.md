---
description: Jedes Schlüsselwort von Graphviz, mit Beispielen zum Bearbeiten
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz-Dokumentation

Graphviz zeichnet Graphen aus Text. Sie schreiben in einer Sprache namens DOT, was womit
verbunden ist, und eine Layout-Engine findet für alles einen Platz. Diese Seiten beschreiben
alles davon so, wie dot-engine es im Browser ausführt.

Ändern Sie den Text links, und die Zeichnung folgt:

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

Suchen Sie ein bestimmtes Schlüsselwort? Siehe [Schlüsselwörter von A bis Z](./a-z). Um
dot-engine aus Ihrem eigenen Code aufzurufen, lesen Sie
[Erste Schritte](/de/guide/getting-started).

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## Über diese Seiten {#about}

dot-engine und diese Dokumentation sind unabhängig vom Graphviz-Projekt. Die Schlüsselwörter
und ihr Verhalten sind aus dem Quellcode von Graphviz gelesen und mit Zeichnungen von
Graphviz selbst verglichen. Wo sich beide unterscheiden, sagt die Seite das.

Manche Texte sind eine Bearbeitung der
[Graphviz-Dokumentation](https://graphviz.org/docs/), lizenziert unter der
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/). Diese Seiten sagen das am Ende.
