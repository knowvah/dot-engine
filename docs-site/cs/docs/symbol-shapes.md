---
description: Nakreslete soubor, databázi nebo komponentu
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symboly: soubory, databáze, komponenty

Některé tvary zastupují určitou věc, což pomáhá v kresbách softwaru.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Jsou to uzly jako všechny ostatní: přijímají barvu a můžete jim dát
[velikost](./node-size).

## Papír a složky {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

List se zahnutým rohem, stránka s ouškem vlevo a složka s ouškem vpravo.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Data a programy {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Válec je obvyklá značka pro databázi. Komponenta je ta z UML. `box3d` je obdélník s
hloubkou.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Válec zde má vždy jeden obrys. V Graphvizu mu `peripheries=2` přidá druhý.
