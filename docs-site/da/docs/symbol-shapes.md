---
description: Tegn en fil, en database eller en komponent
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symboler: filer, databaser, komponenter

Nogle former står for en ting, hvilket hjælper i tegninger af software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

De er knuder som alle andre: de tager en farve, og du kan give dem en
[størrelse](./node-size).

## Papir og mapper {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Et ark med et ombøjet hjørne, en side med en fane til venstre og en mappe med fanen til
højre.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Data og programmer {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

En cylinder er det sædvanlige tegn for en database. Komponenten er den fra UML. `box3d` er
et rektangel med dybde.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

En cylinder har altid ét omrids her. I Graphviz giver `peripheries=2` den et ekstra.
