---
description: Jaa solmu kenttiin
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tietueet (record)

Tietue on kenttiin jaettu suorakulmio, joka kirjoitetaan kokonaan yhteen nimiöön. Se on
lyhyt kirjoittaa, joten se sopii hyvin yksinkertaisiin taulukoihin ja tietorakenteisiin.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Jos haluat yksittäisiin kenttiin värejä, reunoja tai tekstityylejä, käytä sen sijaan
[taulukkoa](./html-tables). Se pystyy kaikkeen, mihin tietuekin, ja enempään.

## record ja Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Nämä kaksi eroavat vain kulmiltaan, jotka ovat `Mrecord`-muodossa pyöreät.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Tietue on aina tämä suorakulmio. `sides`, `peripheries` ja muut
[monikulmion asetukset](./polygons) eivät tee mitään.

## Kentät {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` erottaa kaksi kenttää.
- `{ … }` kääntää suunnan. Vierekkäin olevat kentät asettuvat päällekkäin ja päinvastoin.
  Aaltosulkeita voi olla aaltosulkeiden sisällä.
- `<name>` kentän alussa antaa sille nimen. Kaaret voivat sitten mennä siihen muodossa
  `node:name`. Nimi ei näy.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Kun käytössä on [`rankdir=LR`](./direction), kaikki kääntyy: kentät ovat aluksi
päällekkäin.

Jos haluat kirjoittaa jonkin merkeistä `| { } < >` tekstinä, pane sen eteen `\`. Useat
välilyönnit lasketaan yhdeksi, ellei jokaisen edessä ole `\`. Jos aaltosulje puuttuu,
tulee virhe, ja solmu näyttää sen sijaan nimensä. Graphvizin `dot`-komento ei silloin piirrä
mitään.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/shapes.html#record), jonka lisenssi
on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
