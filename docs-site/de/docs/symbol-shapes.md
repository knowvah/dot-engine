---
description: Zeichnen Sie eine Datei, eine Datenbank oder eine Komponente
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symbole: Dateien, Datenbanken, Komponenten

Einige Formen stehen für eine Sache, was in Zeichnungen von Software hilft.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Sie sind Knoten wie alle anderen: Sie nehmen eine Farbe an, und Sie können ihnen eine
[Größe](./node-size) geben.

## Papier und Ordner {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Ein Blatt mit umgeknickter Ecke, eine Seite mit einer Lasche links und ein Ordner mit seiner
Lasche rechts.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Daten und Programme {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Ein Zylinder ist das übliche Zeichen für eine Datenbank. Die Komponente ist die aus UML.
`box3d` ist ein Rechteck mit Tiefe.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Ein Zylinder hat hier immer einen Umriss. In Graphviz gibt ihm `peripheries=2` einen zweiten.
