---
description: Ajage sõlmed laiali või jätke joonise ümber veeris
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vahed

Kõik need on tollides. Toll on 72 punkti ehk 96 pikslit brauseris.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato-l, fdp-l ja sfdp-l pole vahesid, mida määrata. Seal otsustab servade pikkus: vaadake
lehti [Serva pikkus ja kaal](./edge-length) ja [Kattuvuste eemaldamine](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Väikseim vahe sama astme kahe sõlme vahel.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

**dot**-is väikseim vahe kahe astme vahel, ühe alumisest servast teise ülemiseni. Lisage sõna
`equally`, et saada kõigi astmete keskpunktide vahele sama kaugus, sõlmede kõrgusest
olenemata:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

**twopi**-s on see kaugus ühest ringist järgmiseni. Siin saate kirjutada loendi, arvude vahel
`:`. Esimene on sisemise ringi jaoks ja viimane kehtib kõigi järgnevate kohta:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot võtab loendist ainult esimese arvu.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Tühi ruum joonise ümber. Kahe arvu puhul, nagu `"1,0.2"`, on esimene vasaku ja parema,
teine üla- ja alaosa jaoks.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

Ka graafi `margin` lisab ruumi, kuid see jääb taustast välja.
