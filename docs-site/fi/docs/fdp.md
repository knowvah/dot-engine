---
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
description: Piirrä verkko, jossa on klustereita
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: jouset ja klusterit

fdp vetää solmuja yhteen kaaria pitkin ja työntää kaikki muut erilleen. Verkkoja varten
tehdyistä moottoreista se on ainoa, joka pitää [klusterit](./clusters) koossa.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Solmut eivät mene päällekkäin. fdp:ssä kaari voi myös [päättyä klusteriin](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Pituus, joka kaarella pitäisi olla, tuumina, jos sillä ei ole omaa
[`len`](./edge-length#len)-arvoa. Suurempi `K` työntää myös kaikkia solmuja kauemmas
toisistaan, joten muutkin kaaret pitenevät. Se koskee koko graafia; klusterissa se ei tee
mitään.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Kuinka pitkälle solmu voi liikkua ensimmäisellä askeleella. Matka lyhenee joka askeleella,
kuten jonkin jäähtyessä. Jos piirros näyttää sotkuiselta, kokeile suurempaa lukua.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), askelten määrä, toimii myös fdp:ssä.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Kiinnittää klusterin kehyksen: vasen, ala, oikea ja ylä, pisteinä.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Lue lisää

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
