---
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
description: Pidä solmut siinä järjestyksessä, jossa kirjoitit ne
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Järjestys tason sisällä

dot etsii järjestyksen, jossa mahdollisimman harvat kaaret risteävät. Jos niitä on useampi kuin
yksi, ratkaisee järjestys, jossa kirjoitit solmut. Nimeä ne siis ensin haluamassasi
järjestyksessä:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Olet ehkä lukenut, että näkymättömät kaaret saman tason solmujen välillä panevat ne
järjestykseen. Ne eivät käännä järjestystä, jonka dot on jo löytänyt. Näin on myös Graphvizissä
versiosta 16.1.1 alkaen; aiemmin se toimi.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Arvolla `out` solmusta lähtevien kaarten pitäisi kulkea vasemmalta oikealle siinä
järjestyksessä, jossa kirjoitit ne. Arvolla `in` tämä koskee saapuvia kaaria.

Usein se ei toimi: se ei pysty kääntämään järjestystä, jonka dot on jo löytänyt, ei myöskään
Graphvizissä versiosta 16.1.1 alkaen. Nimeä sen sijaan solmut haluamassasi järjestyksessä, kuten
yllä.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Graafissa se koskee kaikkia solmuja. Solmussa se koskee vain sitä solmua. Se voi lisätä
risteävien kaarten määrää.

## group {#group}

<KeywordFacts ids="attribute:group" />

Saman ryhmän solmujen väliset kaaret pidetään suorina ja muut asiat poissa niiden tieltä. Arvo
on mikä tahansa haluamasi sana.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Jos haluat suoristaa kaaren ilman ryhmää, käytä attribuuttia [`weight`](./edge-length#weight).

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/ordering/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
