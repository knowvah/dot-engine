---
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
description: Rajzoljon fájlt, adatbázist vagy komponenst
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Szimbólumok: fájlok, adatbázisok, komponensek

Néhány alakzat egy-egy dolgot jelképez, ami a szoftverekről készült rajzokon segít.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Ugyanolyan csúcsok, mint a többi: színt kaphatnak, és [méretet](./node-size) is adhat nekik.

## Papírlapok és mappák {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Behajtott sarkú lap, bal oldalon füllel ellátott lap és jobb oldalon füles mappa.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Adatok és programok {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

A henger az adatbázis szokásos jele. A komponens az UML-ből ismert. A `box3d` térbeli
téglalap.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

A hengernek itt mindig egy körvonala van. A Graphvizben a `peripheries=2` második körvonalat ad
neki.
