---
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
description: Säädä tasoihin perustuvaa piirrosta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: tasot

dot sijoittaa solmut tasoille niin, että kaaret osoittavat samaan suuntaan. Se toimii neljässä
vaiheessa: etsii kunkin solmun [tason](./ranks), etsii [järjestyksen](./node-order) kunkin tason
sisällä, asettaa sijainnit ja piirtää kaaret.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Se, mitä haluat muuttaa ensin, on näillä sivuilla: [Suunta](./direction),
[Tasot (rank)](./ranks), [Välit](./spacing) ja [miten kaaret kulkevat](./routing). Alla olevat
asetukset kertovat, kuinka kovasti dot yrittää. Niitä tarvitaan harvoin.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Kuinka kauan dot etsii järjestystä, jossa on vähän risteämiä. Arvolla `2` se yrittää kaksi
kertaa niin kauan, ja pienellä luvulla se lopettaa aikaisin:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot järjestää ensin kunkin klusterin solmut ja käy sitten koko graafin vielä kerran läpi.
Arvolla `false` se jättää toisen osan pois.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot parantaa tasoja ja sijainteja pienin askelin. Tämä on se, montako mahdollisuutta se vertaa
ennen kutakin askelta. Suurempi luku voi antaa lyhyemmät kaaret ja vie enemmän aikaa.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit ja nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Askelten enimmäismäärä graafin kutakin solmua kohti: `nslimit` sijainneille, `nslimit1`
tasoille. Oletuksena rajaa ei ole. Aseta raja, jos hyvin suuri graafi vie liian kauan.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Pysähtyy vaiheen jälkeen: `1` tasojen jälkeen, `2` järjestyksen jälkeen, `3` sijaintien
jälkeen. Tämä on niille, jotka haluavat nähdä, miten dot toimii. Arvoilla `1` ja `2` kaikki
solmut ovat samassa pisteessä; arvolla `3` vain kaaret puuttuvat.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Lue lisää

Menetelmä on kuvattu julkaisussa
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
