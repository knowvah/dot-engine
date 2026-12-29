---
description: Desenați un fișier, o bază de date sau o componentă
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Simboluri: fișiere, baze de date, componente

Unele forme reprezintă un lucru, ceea ce ajută în desenele despre software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Sunt noduri ca oricare altele: primesc o culoare și le puteți da o
[dimensiune](./node-size).

## Hârtie și dosare {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

O foaie cu un colț îndoit, o pagină cu o ureche în stânga și un dosar cu urechea în dreapta.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Date și programe {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Un cilindru este semnul obișnuit pentru o bază de date. Componenta este cea din UML. `box3d`
este un dreptunghi cu adâncime.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Aici un cilindru are întotdeauna un singur contur. În Graphviz, `peripheries=2` îi dă un al
doilea.
