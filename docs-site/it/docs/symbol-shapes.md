---
description: Disegna un file, un database o un componente
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Simboli: file, database, componenti

Alcune forme rappresentano una cosa, il che aiuta nei disegni di software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Sono nodi come tutti gli altri: accettano un colore, e puoi dare loro una
[dimensione](./node-size).

## Carta e cartelle {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Un foglio con un angolo piegato, una pagina con una linguetta a sinistra e una cartella con
la sua linguetta a destra.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Dati e programmi {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Un cilindro è il segno consueto per un database. Il componente è quello di UML. `box3d` è un
rettangolo con profondità.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Qui un cilindro ha sempre un solo contorno. In Graphviz, `peripheries=2` gliene dà un
secondo.
