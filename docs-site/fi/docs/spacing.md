---
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
description: Levitä solmut erilleen tai jätä marginaali piirroksen ympärille
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Välit

Nämä kaikki ovat tuumina. Tuuma on 72 pistettä eli 96 pikseliä selaimessa.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neatossa, fdp:ssä ja sfdp:ssä ei ole asetettavia välejä. Niissä kaarten pituus ratkaisee:
katso [Kaarten pituus ja paino](./edge-length) ja [Päällekkäisyyksien poistaminen](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Saman tason kahden solmun pienin väli.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

**dotissa** kahden tason pienin väli, yhden alareunasta toisen yläreunaan. Lisää sana
`equally`, niin kaikkien tasojen keskikohtien etäisyys on sama solmujen korkeudesta
riippumatta:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

**twopissa** se on etäisyys ympyrästä seuraavaan. Tässä voit kirjoittaa luettelon, jossa
lukujen välissä on `:`. Ensimmäinen koskee sisintä ympyrää, ja viimeinen koskee kaikkia sen
jälkeen tulevia:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot ottaa luettelosta vain ensimmäisen luvun.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Tyhjä tila piirroksen ympärillä. Kahdesta luvusta, kuten `"1,0.2"`, ensimmäinen koskee vasenta
ja oikeaa puolta, toinen ylä- ja alapuolta.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

Myös graafin `margin` lisää tilaa, mutta se jää taustan ulkopuolelle.
