---
description: Rita en fil, en databas eller en komponent
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symboler: filer, databaser, komponenter

Vissa former står för en sak, vilket hjälper i ritningar av programvara.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

De är noder som alla andra: de kan få en färg, och du kan ge dem en
[storlek](./node-size).

## Papper och mappar {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Ett ark med vikt hörn, en sida med en flik till vänster, och en mapp med fliken till höger.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Data och program {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

En cylinder är det vanliga tecknet för en databas. Komponenten är den från UML. `box3d` är en
rektangel med djup.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

En cylinder har alltid en kontur här. I Graphviz ger `peripheries=2` den en andra.
