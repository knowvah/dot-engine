---
description: Nakreslite súbor, databázu alebo komponent
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symboly: súbory, databázy, komponenty

Niektoré tvary predstavujú nejakú vec, čo pomáha pri kresbách softvéru.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Sú to uzly ako všetky ostatné: môžu mať farbu a môžete im nastaviť
[veľkosť](./node-size).

## Papier a priečinky {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

List so zahnutým rohom, strana so záložkou vľavo a priečinok so záložkou vpravo.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Údaje a programy {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Valec je zvyčajná značka pre databázu. Komponent je ten z UML. `box3d` je obdĺžnik s hĺbkou.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Valec tu má vždy jeden obrys. V Graphvize mu `peripheries=2` pridá druhý.
