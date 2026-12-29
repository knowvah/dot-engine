---
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
description: Tee kaaresta pidempi, lyhyempi tai suorempi
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kaarten pituus ja paino

dot ja jousia käyttävät moottorit mittaavat kaarta eri tavoin, joten kummallakin on oma
attribuuttinsa.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Käytät | Pituuteen | Vetoon |
|---|---|---|
| dot | [`minlen`](#minlen), tasoina | [`weight`](#weight) |
| neato, fdp | [`len`](#len), tuumina | [`weight`](#weight) |

Muissa moottoreissa kaaren pituutta ei voi asettaa.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Kahden solmun välisten tasojen vähimmäismäärä. Arvolla `0` ne voivat olla samalla tasolla.
Murto-osa katkaistaan pois: `1.7` on `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Se on vähimmäisarvo: kaari pitenee, jos muut kaaret työntävät solmuja erilleen.

## len {#len}

<KeywordFacts ids="attribute:len" />

Pituus, jonka moottori yrittää antaa kaarelle, yhden solmun keskipisteestä toisen
keskipisteeseen. Se toteutuu harvoin tarkasti, koska kaaret vetävät toisiaan.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Kuinka tärkeä kaari on. **dotissa** kaaresta, jolla on suuri paino, tulee lyhyempi ja suorempi.
Tässä se sijoittaa solmun `c` suoraan solmun `a` alle:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

dotissa arvon täytyy olla kokonaisluku; myös `0` toimii ja tarkoittaa, että kaarella ei ole
merkitystä asettelulle.

**fdp:ssä** suurempi paino vetää solmuja kohti etäisyyttä, jota `len` pyytää. **neatossa** näin
on vain asetuksella [`mode=KK`](./neato#mode). Sen muissa tiloissa sekä circossa, osagessa ja
sfdp:ssä `weight` ei tee mitään.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

**twopissa** kaarta, jolla on `weight=0`, ei lasketa, kun moottori etsii reittiä keskipisteeseen.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/weight/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
