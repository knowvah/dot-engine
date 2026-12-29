---
description: Aseta attribuutti yhdelle asialle tai kaikelle, mikä tulee sen jälkeen
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Attribuuttien asettaminen

Kaikki graafin ulkoasuun liittyvä on attribuutteja: nimi ja arvo. Attribuutin voi asettaa
yhdelle solmulle tai kaarelle, kaikille sen jälkeen tuleville tai koko graafille.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Attribuutti, jota Graphviz ei tunne, ohitetaan ilman varoitusta. Jos mitään ei tapahdu,
tarkista kirjoitusasu. Attribuuttien nimissä isot ja pienet kirjaimet erotetaan: `color`
toimii, `Color` ei.

## Yhdelle solmulle tai kaarelle {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Kirjoita attribuutit hakasulkeisiin solmun tai kaaren perään. Niiden väliin tulee pilkku,
puolipiste tai pelkkä välilyönti.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Kun sama attribuutti asetetaan kahdesti, viimeinen ratkaisee.

## Useita luetteloita {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Peräkkäiset luettelot tekevät saman kuin yksi pitkä luettelo. DOT-kieltä kirjoittaville
ohjelmille tämä on helpompaa.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Kaikelle, mikä tulee jälkeen {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` asettaa attribuutteja kaikille solmuille, `edge [ … ]` kaikille kaarille ja
`graph [ … ]` graafille ja sen klustereille.

Ne ovat voimassa **siitä rivistä eteenpäin**. Jo olemassa olevat solmut ja kaaret eivät
muutu. Tässä `a` on tehty ennen riviä, ja se pysyy ennallaan.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Yhdelle solmulle tai kaarelle asettamasi arvo menee kaikille asettamiesi edelle.

## Itse graafille {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Ilman sulkeita attribuutti kuuluu graafille tai sille klusterille, johon kirjoitat sen.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Klusteri perii ne attribuutit, jotka graafilla on klusterin alkaessa. Niinpä alussa oleva
`color=red` värjää myös sen alapuolella olevien klusterien reunat.

## Vain yhdessä osassa {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Se, mitä asetat kaikille `subgraph`-lauseen sisällä, päättyy sen sulkevaan aaltosulkeeseen.
Käytä aligraafia joidenkin solmujen tyylittelyyn. Se ei itse piirrä mitään, ellei se ole
[klusteri](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Sana `subgraph` ja nimi ovat valinnaisia: `{ node [shape=box]; a; b }` tekee saman. Jo
olemassa oleva solmu säilyttää ulkoasunsa, kun nimeät sen uudelleen aligraafissa.

## Kyllä vai ei {#type-bool}

<KeywordFacts ids="type:bool" />

Attribuutit, jotka ovat päällä tai pois päältä, saavat arvot `true` ja `false`. Myös `yes`,
`no` ja kokonaisluvut kelpaavat, ja `0` tarkoittaa pois päältä. Kaikki muu, kuten `on`,
lasketaan arvoksi `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/lang.html), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
