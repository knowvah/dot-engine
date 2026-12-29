---
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
description: Päätä kaari klusterin reunaan
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kaaret klustereihin

Kaari yhdistää aina kaksi solmua. Jotta se näyttäisi yhdistävän kaksi klusteria, piirrä se
kummankin solmun välille ja anna dotin katkaista se reunoihin.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Siihen tarvitaan kolme asiaa:

1. `compound=true` graafiin.
2. Kaari kahden oikean solmun välille, yksi kummassakin klusterissa.
3. `lhead`, `ltail` tai molemmat tälle kaarelle, arvona klusterin **nimi**. Nimi on tässä
   `cluster_bank`; `Pankki` on vain sen nimiö.

Vain dot-moottori tekee tämän. Muut piirtävät kaaren solmuun asti.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Kytkee katkaisun päälle koko graafille. Ilman sitä `lhead` ja `ltail` eivät tee mitään, eikä
varoitusta tule. Poista tästä esimerkistä ensimmäinen rivi, niin näet kaaren jatkuvan solmuun
`b` asti.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klusteri, johon kaari päättyy. Nuolenkärki siirtyy sen reunaan. Kaaren kärjessä olevan solmun
täytyy olla tässä klusterissa, eikä alussa oleva solmu saa olla siinä.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Jos nimi on väärä tai solmu ei ole klusterissa, dot piirtää kaaren solmuun asti ja kirjoittaa
varoituksen.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klusteri, josta kaari alkaa. Kaaren alussa olevan solmun täytyy olla tässä klusterissa, eikä
kärjessä oleva solmu saa olla siinä.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Suuntaamattomassa graafissa alku on solmu, jonka kirjoitat ensin: merkinnässä `a -- b` se on
`a`.

## Valitse solmu huolella

Kaaren asettelu lasketaan ensin kahden solmun välille, ja se katkaistaan vasta jälkeenpäin.
Valitsemasi solmu ratkaisee siis, missä kaari kohtaa reunan. Leveässä klusterissa ota solmu
keskeltä. Tässä molemmat kaaret päättyvät samaan klusteriin mutta eri kohtiin.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/compound/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
