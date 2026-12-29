---
description: Piirrä tiedosto, tietokanta tai komponentti
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Symbolit: tiedostot, tietokannat, komponentit

Jotkin muodot edustavat jotakin asiaa, mistä on apua ohjelmistoja kuvaavissa piirroksissa.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Ne ovat solmuja siinä missä muutkin: niille voi antaa värin ja [koon](./node-size).

## Paperit ja kansiot {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Arkki, jossa on taitettu kulma, sivu, jossa on välilehti vasemmalla, ja kansio, jonka
välilehti on oikealla.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Tiedot ja ohjelmat {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Lieriö on tavallinen tietokannan merkki. Komponentti on UML:stä. `box3d` on suorakulmio,
jolla on syvyyttä.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Lieriöllä on tässä aina yksi ääriviiva. Graphvizissä `peripheries=2` antaa sille toisen.
