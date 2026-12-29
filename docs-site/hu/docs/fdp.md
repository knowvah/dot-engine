---
description: Rajzoljon klasztereket tartalmazó hálózatot
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: rugók klaszterekkel

Az fdp az élek mentén összehúzza a csúcsokat, a többit pedig széttolja. A hálózatokhoz való
motorok közül ez az egyetlen, amely a [klasztereket](./clusters) együtt tartja.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

A csúcsok nem fedik át egymást. Az fdp motorban egy él
[klaszteren is végződhet](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Az a hossz, amilyennek egy élnek lennie kell, hüvelykben, ha nincs saját
[`len`](./edge-length#len) attribútuma. A nagyobb `K` minden csúcsot is távolabb tol
egymástól, így a többi él is hosszabb lesz. Az egész gráfra vonatkozik; klaszterben nem
csinál semmit.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Mennyit mozdulhat egy csúcs az első lépésben. Ez minden lépéssel kevesebb lesz, mint amikor
valami lehűl. Ha egy rajz kuszának látszik, próbáljon nagyobb számot.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

A [`maxiter`](./neato#maxiter), a lépések száma, az fdp motorban is működik.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Rögzíti egy klaszter keretét: bal, alsó, jobb és felső oldal, pontban.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## További információ

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
