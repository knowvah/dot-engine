---
description: Teken een bestand, een database of een component
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symbolen: bestanden, databases, componenten

Sommige vormen staan voor een ding, wat helpt in tekeningen van software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Het zijn knopen zoals alle andere: ze nemen een kleur aan, en u kunt ze een
[grootte](./node-size) geven.

## Papier en mappen {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Een vel met een omgevouwen hoek, een pagina met een tab links, en een map met zijn tab
rechts.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Gegevens en programma's {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Een cilinder is het gebruikelijke teken voor een database. De component is die uit UML.
`box3d` is een rechthoek met diepte.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Een cilinder heeft hier altijd één omtrek. In Graphviz geeft `peripheries=2` hem een tweede.
