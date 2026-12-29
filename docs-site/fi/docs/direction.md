---
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
description: Piirrä vasemmalta oikealle
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Suunta

dot piirtää ylhäältä alas. Pitkille nimille tai ajassa eteneville vaiheille vasemmalta oikealle
on usein parempi.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

Ensimmäinen kirjain on se, mistä piirros alkaa, ja toinen se, mihin se päättyy: `T` on ylä,
`B` ala, `L` vasen ja `R` oikea.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Hyvä tietää:

- Se koskee koko graafia. Klusterissa se ei tee mitään.
- Kirjoita kirjaimet isoina. Mikä tahansa muu arvo tulkitaan arvoksi `TB`, ilman varoitusta.
- Arvoilla `LR` ja `RL` [tietueen](./records) kentät kulkevat ylhäältä alas eivätkä vasemmalta
  oikealle.
- Solmun leveys ja korkeus pysyvät ennallaan, samoin [sivut](./ports) `n`, `e`, `s` ja `w`.
- [`nodesep`](./spacing#nodesep) on aina saman tason solmujen välinen tila, ja
  [`ranksep`](./spacing#ranksep) tasojen välinen tila.
