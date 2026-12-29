---
description: Kirjoita graafi ja opi, mitä DOT-tiedostossa on
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graafit, solmut ja kaaret

DOT-tiedosto kuvaa yhden graafin. Nimeät solmut ja kerrot, mitkä niistä on yhdistetty.
Asettelumoottori päättää, mihin kaikki tulee.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Solmua ei tarvitse ilmoittaa ennen käyttöä: se on olemassa heti, kun nimeät sen.
Rivinvaihdoilla ja välilyönneillä ei ole merkitystä, eikä puolipisteelläkään lauseen
lopussa.

## Suunnattu vai suuntaamaton {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Jokainen tiedosto alkaa toisella kahdesta sanasta. `digraph`-graafissa kaarilla on suunta,
ne kirjoitetaan `->` ja ne saavat nuolenkärjen. `graph`-graafissa niillä ei ole suuntaa,
ja ne kirjoitetaan `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Näitä kahta ei voi sekoittaa: `->` `graph`-graafissa on virhe, samoin `--`
`digraph`-graafissa.

Graafille voi antaa nimen, kuten `digraph family { … }`. Nimi ei näy piirroksessa. Nämä
sanat voi kirjoittaa isoilla kirjaimilla tai ilman. Solmujen nimiä ei: `a` ja `A` ovat
kaksi solmua.

## Solmut {#syntax-node}

<KeywordFacts ids="syntax:node" />

Yksinään oleva nimi on solmu. Nimi on myös sen teksti, ellet anna sille
[nimiötä](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Solmun nimeäminen uudelleen ei tee toista solmua. Se on sama solmu, ja voit lisätä siihen.

Sanoilla `node`, `edge`, `graph`, `digraph`, `subgraph` ja `strict` on oma merkityksensä.
Jos haluat käyttää jotakin niistä nimenä,
[kirjoita se lainausmerkkeihin](./names#syntax-quoted-string).

## Useita solmuja kerralla {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Kun solmujen välissä on pilkut, niiden jälkeen tulevat attribuutit koskevat kaikkia näitä
solmuja. Graphvizin dokumentaatio ei mainitse tätä.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kaaret {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Kaari yhdistää kaksi solmua. Kun sen kirjoittaa kahdesti, se piirretään kahdesti;
`strict` estää tämän. Kaari voi myös alkaa ja päättyä samaan solmuun.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Ketjut {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Rivi solmuja, joiden jokaisen parin välissä on operaattori, tekee kaikki kaaret yhdessä
lauseessa. Lopussa olevat attribuutit koskevat ketjun jokaista kaarta.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Ryhmät {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Aaltosulkeet tarkoittavat jokaista niissä olevaa solmua. Kaari ryhmästä ryhmään yhdistää
ensimmäisen jokaisen solmun toisen jokaiseen solmuun.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Sallii kahden solmun välille yhden kaaren kumpaankin suuntaan. Kun kirjoitat kaaren
uudelleen, sen attribuutit annetaan jo olemassa olevalle kaarelle. Tästä on apua, kun
ohjelma kirjoittaa tiedoston ja saattaa toistaa itseään.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Tyhjä graafi {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Graafi, jossa ei ole mitään, on sallittu. Piirroskin on tyhjä. Aloita kirjoittamalla nimi
aaltosulkeiden väliin.

```dot sample
graph {
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/lang.html), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
