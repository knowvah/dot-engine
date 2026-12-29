---
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
description: Pakkaa klusterit tai piirrä puukartta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage ja patchwork: suorakulmiot

Kumpikin katsoo klustereita eikä kaaria. osage sijoittaa solmut ja klusterit vierekkäin.
patchwork täyttää neliön suorakulmioilla, joiden pinta-alat sinä valitset.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Kaaret piirretään, mutta suoraan kaiken yli. Sen, miten suorakulmiot järjestetään, voi asettaa
attribuuteilla [`pack`](./packing#pack), [`packmode`](./packing#packmode) ja
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Puukartta (treemap). Jokainen solmu on suorakulmio, oli sen `shape` mikä tahansa, eikä
`width` ja `height` vaikuta. Kaaret jätetään pois.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Kuinka suuri solmu on muihin verrattuna. Klusterilla sen solmujen pinta-alat lasketaan yhteen;
sen omaa `area`-arvoa käytetään vain, kun se on tyhjä. Arvolla `0` tai pienemmällä solmu saa
arvon `1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Tyhjä tila klusterin reunan sisäpuolella, jotta näet, mistä se alkaa.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
