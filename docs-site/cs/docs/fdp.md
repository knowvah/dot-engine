---
description: Nakreslete síť, která má clustery
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: pružiny s clustery

fdp přitahuje uzly k sobě podél hran a všechny ostatní od sebe odtlačuje. Z modulů pro sítě je
jediný, který drží [clustery](./clusters) pohromadě.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Uzly se nepřekrývají. Ve fdp může hrana také [končit u clusteru](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Délka, kterou má mít hrana v palcích, pokud nemá vlastní [`len`](./edge-length#len). Větší `K`
také odsune všechny uzly dál od sebe, takže se prodlouží i ostatní hrany. Platí pro celý graf;
v clusteru nedělá nic.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Jak daleko se uzel může posunout v prvním kroku. S každým krokem se to zmenšuje, jako když
něco chladne. Pokud kresba vypadá zamotaně, zkuste větší číslo.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), počet kroků, funguje i ve fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Pevně určí rámeček clusteru: levý, dolní, pravý a horní okraj, v bodech.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Více informací

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
