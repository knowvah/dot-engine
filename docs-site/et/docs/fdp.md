---
description: Joonistage klastritega võrk
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: vedrud klastritega

fdp tõmbab sõlmi mööda servi kokku ja lükkab kõik teised lahku. Võrkude mootoritest on ta
ainus, mis hoiab [klastreid](./clusters) koos.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Sõlmed ei kattu. fdp-s võib serv ka [lõppeda klastri juures](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Pikkus, mis serval peaks olema, tollides, kui sellel pole oma atribuuti
[`len`](./edge-length#len). Suurem `K` lükkab ka kõik sõlmed üksteisest kaugemale, nii et ka
teised servad muutuvad pikemaks. See kehtib kogu graafi kohta; klastris ei tee see midagi.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Kui kaugele sõlm võib esimesel sammul liikuda. Iga sammuga see väheneb, nagu siis, kui miski
jahtub. Kui joonis näib sassis, proovige suuremat arvu.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), sammude arv, toimib ka fdp-s.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fikseerib klastri raami: vasak, alumine, parem ja ülemine serv, punktides.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Loe lisaks

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
