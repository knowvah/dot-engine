---
description: Joonistage fail, andmebaas või komponent
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sümbolid: failid, andmebaasid, komponendid

Mõned kujud tähistavad mingit asja, mis aitab tarkvara joonistel.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Need on sõlmed nagu kõik teisedki: need võtavad värvi ja neile saab anda
[suuruse](./node-size).

## Paber ja kaustad {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Volditud nurgaga leht, vasakul sakiga lehekülg ja paremal sakiga kaust.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Andmed ja programmid {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Silinder on andmebaasi tavaline märk. Komponent on see, mis pärineb UML-ist. `box3d` on
sügavusega ristkülik.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Silindril on siin alati üks kontuur. Graphvizis annab `peripheries=2` sellele teise.
