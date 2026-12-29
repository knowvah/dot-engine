---
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
description: Teiknaðu tengslanet sem hefur klasa
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: gormar með klösum

fdp togar hnúta saman eftir leggjunum og ýtir öllum öðrum í sundur. Af vélunum fyrir tengslanet
er það eina vélin sem heldur [klösum](./clusters) saman.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Hnútar skarast ekki. Í fdp getur leggur líka [endað á klasa](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Lengdin sem leggur á að hafa, í tommum, ef hann hefur ekki sitt eigið
[`len`](./edge-length#len). Stærra `K` ýtir líka öllum hnútum lengra í sundur, svo að hinir
leggirnir lengjast líka. Eigindin gildir fyrir allt grafið; í klasa gerir hún ekkert.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Hve langt hnútur má færast í fyrsta skrefinu. Það minnkar með hverju skrefi, eins og þegar
eitthvað kólnar. Ef teikning virðist flækt skaltu prófa hærri tölu.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), fjöldi skrefa, virkar líka í fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Festir ramma klasa: vinstri, neðri, hægri og efri brún, í punktum.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Lesa meira

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
